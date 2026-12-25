/**
 * The game's own sea on one of the floors at the Canyon's reef, nothing drawn: the steep wall at each white's end, every crest over the map, and the water at the surfer's start.
 * Env: ADDRESS (a file with the whole address), FLOOR ('' today, 'edge', 'edge14'), SWELL (big), SEED, FROM, TO (s), PARTS=film (24 wave parts, as the films' page; else the game's 64), OUT.
 * Rows: config; 'wall' (20 a second, one a wave with a wall: t, id, the white's end x, the crest's z there, how far the white itself lies from it, and at 0, 2, 4 and 8 m ahead of it height, share, steepest angle);
 * 'crests' (4 a second: every 5 m along the beach its crests: z, height over the low water ahead, height over the sea's level, white 0 to 1, still depth); 'start' (one a second, 20 values each: the water's height, m, its speed along x and toward the beach, m/s).
 * x is the game's.
 */
import '../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../src/wave/SurfZoneSimulation';
import { emptyLane, steepHeight, steepPlace, type SteepPoint } from '../../../src/wave/steepMap';

const E = process.env, OUT = E.OUT!, STEP = 1 / 60, DEG = 180 / Math.PI, FROM = Number(E.FROM ?? 20), TO = Number(E.TO ?? 140);
(globalThis as any).location = { search: `${readFileSync(E.ADDRESS!, 'utf8').trim()}${E.FLOOR ? `&canyonReef=${E.FLOOR}` : ''}` };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), E.PARTS !== 'film'), compute: 'cpu', dx: 1 };
if ((config.canyonReef ?? '') !== (E.FLOOR ?? '')) throw new Error('not the floor asked for');
const sim: any = new SurfZoneSimulation(config, 'warm'), s: any = sim.solver, tracker: any = sim.steep;
if (!tracker) throw new Error('no steep wall here');
const { nx, nz, dx, xCenters, zCenters } = s, { map } = tracker;
const r = (v: number, n = 2) => (Number.isFinite(v) ? Math.round(v * 10 ** n) / 10 ** n : null);
const emit = (o: unknown) => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
const xs: number[] = []; for (let x = -120; x <= 160; x += 5) xs.push(x);
const START = { x: 105, z: -225 }, AHEAD = [0, 2, 4, 8];
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', floor: config.canyonReef ?? 'today', swell: E.SWELL ?? 'big', seed: config.seed, parts: config.componentCount, hs: config.significantHeight, tp: config.peakPeriod, face: config.canyonFace, pace: config.steepPace, xs, ahead: AHEAD, start: START, bed: [-45, -30, -14, 0, 20, 55].map((x) => [x, ...[-200, -150, -120, -110, -100, -90, -80, -70, -60, -50].map((z) => r(sim.spot.depthAt(x, z)))]) })}\n`);

// The sea as the follower reads it.
let sea: any; { const own = tracker.update; tracker.update = function (v: any, ...rest: any[]) { sea = v; return own.call(this, v, ...rest); }; }
const NODES = 80, nodes = new Float64Array(NODES), lane = emptyLane(), point: SteepPoint = { z: 0, q: 0, w: 0 };
/** The drawn wall at x: how high, its share of the shape, and its steepest place over 10 cm of the way in. */
function section(slot: number, x: number): (number | null)[] {
  if (!map.laneAt(slot, x, lane)) return [null, 0, null, null];
  const z0 = sea.nodeZ + Math.floor(lane.zc - 20 - sea.nodeZ); sea.column(x, z0, nodes);
  const eta = (z: number) => { const g = Math.min(NODES - 3, Math.max(1, z - z0)), i = Math.min(NODES - 3, Math.floor(g)), t = g - i, a = nodes[i - 1], b = nodes[i], c = nodes[i + 1], d = nodes[i + 2]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
  let steep = 0; const P: number[][] = [];
  for (let u = 0; u <= lane.L; u += 0.05) { steepPlace(lane, u, point); P.push([point.z, steepHeight(lane, point, eta(lane.zc + u))]); }
  for (let i = 2; i < P.length; i += 1) steep = Math.max(steep, Math.atan2(P[i - 2][1] - P[i][1], P[i][0] - P[i - 2][0]) * DEG);
  return [r(lane.top - lane.low), r(lane.g), r(steep, 1), r(lane.L, 1)];
}
const first: number = s.rowBelow(sim.tank.fineFrom + 1), colAt = (x: number) => Math.min(nx - 1, Math.max(0, Math.round((x - xCenters[0]) / dx)));
const eta = (i: number) => s.h[i] + s.bed[i] - s.restLevel;
/** The crests down one column: 0.25 m and more over the low water ahead, 0.15 m over the water behind. */
function crests(c: number): (number | null)[][] {
  const out: (number | null)[][] = [];
  for (let k = first + 4; k < nz - 4; k += 1) {
    const i = k * nx + c, v = eta(i); if (!(s.h[i] > 0.05)) break;
    let top = true; for (let q = -4; q <= 4; q += 1) if (eta((k + q) * nx + c) > v) { top = false; break; } if (!top) continue;
    let low = v; for (let q = k + 1; q < Math.min(nz, k + 45); q += 1) { const j = q * nx + c; if (!(s.h[j] > 0.05)) break; const e = eta(j); if (e > v) break; low = Math.min(low, e); }
    let back = v; for (let q = k - 1; q > Math.max(first, k - 45); q -= 1) { const e = eta(q * nx + c); if (e > v) break; back = Math.min(back, e); }
    if (v - low < 0.25 || v - back < 0.15) continue;
    let white = 0; for (let q = Math.max(first, k - 3); q <= Math.min(nz - 1, k + 9); q += 1) white = Math.max(white, s.breakingStrength[q * nx + c]);
    // The top between the cells: a parabola through the crest's three heights.
    const a = eta(i - nx), b = eta(i + nx), t = a + b - 2 * v < -1e-9 ? 0.5 * (a - b) / (a + b - 2 * v) : 0;
    out.push([r(zCenters[k] + t * (zCenters[k + 1] - zCenters[k])), r(v - low), r(v), r(white), r(s.restLevel - s.bed[i])]);
  }
  return out;
}
const at = (field: Float32Array | Float64Array) => s.sampleCentered(field, START.x, START.z);
let start: any = { eta: [], u: [], w: [] }, n = 0; const began = Date.now();
while (s.time < TO - 1e-9) {
  sim.step(STEP); if (s.time < FROM) continue;
  n += 1; const t = s.time;
  if (n % 3 === 0) {
    for (const wave of tracker.waves) if (wave.slot >= 0 && map.count(wave.slot) > 0) {
      const beside = AHEAD.map((a) => section(wave.slot, wave.front + wave.way * a)), has = map.laneAt(wave.slot, wave.front, lane);
      emit({ kind: 'wall', t: r(t, 3), id: wave.id, x: r(wave.front), z: has ? r(lane.zc) : null, white: r((wave.lead - wave.front) * wave.way, 1), at: beside });
    }
    const h = at(s.h); start.eta.push(r(h + at(s.bed) - s.restLevel, 3)); start.u.push(r(at(s.qx) / h, 3)); start.w.push(r(at(s.qz) / h, 3));
    if (start.eta.length === 20) { emit({ kind: 'start', t: r(t, 3), ...start }); start = { eta: [], u: [], w: [] }; }
  }
  if (n % 15 === 0) emit({ kind: 'crests', t: r(t, 3), cols: xs.map((x) => crests(colAt(x))) });
}
emit({ kind: 'done', steps: n, ms: r((Date.now() - began) / n) });
