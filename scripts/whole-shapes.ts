/**
 * The shapes the Canyon's whole waves come in with (`src/wave/wholeShapes.ts`), made by running the wanted waves backwards: a wave that keeps its form on the shelf starts
 * there and runs OUT to sea over the same floor, and the water that passes the tank's edge is written down. Turned round in time it is what the edge must send for that wave to arrive on
 * the shelf whole: until a wave breaks the sea's equations know no direction of time. docs/research/whole-waves-2027-01-01/README.md.
 *
 *   OUT=<file> [ADDRESS=<the page's address, a file>] node whole-shapes.mjs
 */
import './stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { BoussinesqSolver } from '../src/wave/BoussinesqSolver';
import { canyonTerraceStart, createSpot } from '../src/wave/Bathymetry';
import { tankDepth, tankLayout, type SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { relaxationRamp } from '../src/wave/ShallowWaterSolver';
import { SEA_SETS } from '../src/wave/seaSets';
import { solitaryShape } from '../src/wave/steadyWave';
import { configOf } from './timing-ride';

/** Where each size's row is wanted whole, z, m: past the surfer's place, a little before its white begins; its highest waves, which the sea would break there, at the surfer's. */
export const WANTED = { big: [-190, -225], medium: [-180, -215], small: [-150, -160] } as const;
/** From which height to which, over the day's, the place moves. */
const HIGH = [1, 1.5] as const;
/** The rows' heights there, over the day's significant height. */
export const LEVELS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.8] as const;
/** How long before and after its crest a shape is told, in the time between two waves of a set: ahead of a wave run the short ripples it takes up on its way in. */
export const BEFORE = 2.25, AFTER = 1;
/** Seconds between two samples of a shape, nearly, and at how many lines of the zone that feeds the tank it is told, from the tank's edge out to the zone's far end. */
export const SAMPLE = 0.4, LINES = 5;

export interface EdgeShape {
  /** The wave's height where the surfer waits, m. */
  height: number;
  /** From its crest at the tank's edge to its crest at the surfer, s, and how fast its water runs over the zone that feeds the tank, m/s. */
  way: number; speed: number;
  /**
   * The water of one wave over its own crest's time at the edge, from −`BEFORE` to `AFTER`, mm, at each line (there at the time the edge's comes from): its surface, and its flux to
   * the beach over the speed. What a wave carries in, `shapeOf` lets run out again between it and its neighbours.
   */
  eta: number[][]; flux: number[][];
}

const period = (T: number) => SEA_SETS.pace * T;

/**
 * One wave alone, `height` m high at `at`, run out to sea over `depthAt`; what it is between `edge` and `far`, and at `place`. In a set every P s brings one, and what their crests
 * carry in runs back out between them: the wave runs on that lower water and against that current.
 */
export function backwardShape(depthAt: (z: number) => number, far: number, edge: number, place: number, at: number, height: number, P: number): EdgeShape {
  const sea = far - 420, depth = depthAt(at), zEdges = Float64Array.from({ length: at + 260 - sea + 1 }, (_, i) => sea + i);
  let form = solitaryShape(height, depth), rest = 0, back = 0;
  for (let i = 0; i < 4; i += 1) {
    let mass = 0;
    form.eta.forEach((e, k) => { mass += (k ? 2 : 1) * e * form.step; });
    back = mass / P;
    rest = mass / (form.speed - back / depth) / P;
    form = solitaryShape(height, depth - rest);
  }
  const out = new BoussinesqSolver({ nx: 1, xMin: -0.5, dx: 1, xBoundary: 'periodic', zEdges }, (_x, z) => depthAt(Math.min(z, at)) - rest, { sharpCrests: true, manning: 0 });
  const sponge = new Float64Array(out.nz);
  for (let iz = 0; iz < out.nz; iz += 1) {
    const z = out.zCenters[iz], off = Math.abs(z - at) / form.step, k = Math.floor(off), eta = k + 1 < form.eta.length ? form.eta[k] + (form.eta[k + 1] - form.eta[k]) * (off - k) : 0;
    out.h[iz] += eta;
    out.qz[iz] = back - (form.speed - back / (depth - rest)) * eta;
    sponge[iz] = z < sea + 300 ? 0.15 * relaxationRamp((sea + 300 - z) / 300) : z > at + 120 ? 0.15 * relaxationRamp((z - at - 120) / 140) : 0;
  }
  out.addRelaxationZone({ weights: sponge, target: (_x, _z, _t, o) => { o.eta = 0; o.qx = 0; o.qz = back; } });
  const every = 0.1, steps = Math.round(((at - far) / 7 + (BEFORE + 0.75) * P) / every), cell = (z: number) => Math.round(z - 0.5 - sea);
  const lines = Array.from({ length: LINES }, (_, l) => edge + ((far - edge) * l) / (LINES - 1)), places = [...lines, place].map((z) => ({ i: cell(z), eta: [] as number[], q: [] as number[] }));
  for (let n = 0; n <= steps; n += 1) {
    for (const p of places) { p.eta.push(0.5 * (out.surfaceAt(p.i) + out.surfaceAt(p.i + 1))); p.q.push(0.5 * (out.qz[p.i] + out.qz[p.i + 1]) - back); }
    out.step(every);
  }
  const read = (v: number[], s: number) => { const f = s / every, i = Math.floor(f); return i < 0 || i + 1 >= v.length ? 0 : v[i] + (v[i + 1] - v[i]) * (f - i); };
  const crest = (v: number[]) => {
    const best = v.indexOf(Math.max(...v)), [a, b, c] = [v[best - 1], v[best], v[best + 1]];
    return { s: (best + (a - c) / (2 * (a - 2 * b + c) || 1)) * every, top: v[best] };
  };
  // A wave that starts at the surfer's place, or on the sea's side of it, never comes by there: its crest is there as long before the start as it takes over the rest of the shelf.
  const atEdge = crest(places[0].eta), atPlace = at > place + 1 ? crest(places[LINES].eta) : { s: (at - place) / form.speed, top: height }, size = Math.round(((BEFORE + AFTER) * P) / SAMPLE);
  // The zone's two ends show nearly the same water, this many seconds apart.
  let lag = 0, best = Infinity;
  for (let l = (edge - far) / 12; l <= (edge - far) / 7; l += 0.02) {
    let off = 0;
    for (let s = -P / 2; s < P / 2; s += every) off += (read(places[LINES - 1].eta, atEdge.s + s + l) - read(places[0].eta, atEdge.s + s)) ** 2;
    if (off < best) { best = off; lag = l; }
  }
  const speed = (edge - far) / lag;
  const one = (v: number[], sign: number, late: number) => Array.from({ length: size + 1 }, (_, k) => {
    // In time as it will be sent, −s; both ends fade out.
    const tau = (-BEFORE + ((BEFORE + AFTER) * k) / size) * P, past = tau < 0 ? 1 - (tau + BEFORE * P) / (0.5 * P) : 1 - (AFTER * P - tau) / (0.5 * P);
    return 1000 * sign * read(v, atEdge.s + late - tau) * 0.5 * (1 + Math.cos(Math.PI * Math.min(1, Math.max(0, past))));
  });
  return { height: atPlace.top, way: atEdge.s - atPlace.s, speed, eta: lines.map((_, l) => one(places[l].eta, 1, (lag * l) / (LINES - 1)).map(Math.round)), flux: lines.map((_, l) => one(places[l].q, -1, (lag * l) / (LINES - 1)).map((q) => Math.round(q / speed))) };
}

const env = process.env;
if (env.OUT) {
  const address = env.ADDRESS ? readFileSync(env.ADDRESS, 'utf8').trim() : '', tables: string[] = [];
  for (const swell of ['small', 'medium', 'big'] as const) {
    const config = configOf(address, swell as 'big', 1) as SurfZoneConfig, tank = tankLayout(config), { x, out } = canyonTerraceStart(config.significantHeight), P = period(config.peakPeriod);
    const spot = createSpot('canyon', 1, { canyonBed: config.canyonBed, canyonMiddle: config.canyonMiddle, canyonLine: config.canyonLine, canyonHeight: config.significantHeight });
    const wanted = (level: number) => WANTED[swell][0] + (WANTED[swell][1] - WANTED[swell][0]) * Math.min(1, Math.max(0, (level - HIGH[0]) / (HIGH[1] - HIGH[0])));
    const shapes = LEVELS.map((level) => backwardShape((z) => tankDepth(spot, tank.edgeDepth, x, z, tank), tank.offshore, tank.zoneInner, -out, wanted(level), level * config.significantHeight, P));
    for (const s of shapes) console.log(`${swell} | at the surfer ${s.height.toFixed(2)} m, way ${s.way.toFixed(2)} s, ${s.speed.toFixed(2)} m/s | ${[0, LINES - 1].map((l) => `${l ? 'far end' : 'edge'} ${(Math.max(...s.eta[l]) / 1000).toFixed(2)} to ${(Math.min(...s.eta[l]) / 1000).toFixed(2)} m, flux ${(Math.max(...s.flux[l]) / 1000).toFixed(2)}`).join(' | ')}`);
    const told = (lists: number[][]) => `[${lists.map((v) => `\n        [${v.join(',')}],`).join('')}\n      ]`;
    tables.push(`  { height: ${config.significantHeight}, before: ${BEFORE}, after: ${AFTER}, shapes: [\n${shapes.map((s) => `    { height: ${s.height.toFixed(3)}, way: ${s.way.toFixed(3)}, speed: ${s.speed.toFixed(3)},\n      eta: ${told(s.eta)},\n      flux: ${told(s.flux)} },`).join('\n')}\n  ] },`);
  }
  writeFileSync(env.OUT, `/** Made by \`scripts/whole-shapes.ts\`: not by hand. Each size's whole waves at the tank's edge, one list a height (\`EdgeShape\`, \`wholeSea.ts\`). */\nexport const WHOLE_SHAPES = [\n${tables.join('\n')}\n];\n`);
}
