import type { SeaState } from './SeaState';
import type { ShallowWaterSolver } from './ShallowWaterSolver';
import { arrivingWater, wavesOf } from './arrivingWaves';
import { BoussinesqSolver } from './BoussinesqSolver';
import { GRAVITY } from './dispersion';
import { SeaStateBoundary } from './SeaStateBoundary';
import { SEA_SETS, setsCycle } from './seaSets';
import { WHOLE_SHAPES } from './wholeShapes';

/**
 * The Canyon's waves as whole waves (`?swellForm=whole`, docs/research/whole-waves-2027-01-01/README.md). The random sea is a sum of sines, and in water as shallow as the tank's
 * a sine is no wave that lasts: on the way to the surfer it falls apart into a high crest and smaller ones behind it, and the floor's two steps split it again. Here the same waves
 * (the sea's own, one by one, each with its height and its time at the surfer) enter in the shape from which the floor makes one whole wave: the wanted wave was run backwards, from
 * the shelf out to sea, and the water it made at the tank's edge written down (`scripts/whole-shapes.ts`, `wholeShapes.ts`).
 */
export interface WholeWave {
  /** Sea time its crest is at the tank's edge (`WholeSea.referenceZ`), s, and how long it then runs to the surfer. */
  at: number; way: number;
  /** Its height where the surfer waits, m. */
  height: number;
  /** Its crest's speed at the edge, m/s. */
  speed: number;
}

/**
 * One wave's water over its crest's time at the edge, every `step` s from −`before` s to `after` s, at a few lines from the edge (the first) to the far end of the zone that feeds the
 * tank (the last), each at the time the edge's comes from there: surface, m, and the flux toward the beach over the wave's speed, m.
 */
interface Shape { way: number; speed: number; before: number; after: number; step: number; eta: Float64Array[]; flux: Float64Array[] }
const LISTS = ['eta', 'flux'] as const;

export const WHOLE = {
  /** Two crests nearer than this at the surfer, in peak periods, are one wave too many: the lower goes. */
  apart: 0.7,
  /** And lower than this, over the day's height, is none. */
  least: 0.1,
  /**
   * For the sizes of `WHOLE_SHAPES` (small, medium, big), measured on the strip (README): how high a wave really comes to the surfer over what `arrivingWater` tells, which makes
   * the quick beats of a short swell steepen too much.
   */
  told: [0.81, 0.9, 0.94],
  /**
   * How high a shape comes among its neighbours, by size, measured on the strip (README): [it comes, the shape's own height, both over the day's; how many times as high it goes in;
   * how much sooner it comes than it was told, s], straight between. A shape is one wave's alone. Among others, each in its own hollow, it comes lower, the highest most, so it goes in
   * a little louder. Not much: a low shape told twice as loud comes as high as a high one, but with more water than such a wave holds, and leaves the rest behind it as a second crest.
   */
  comes: [
    [[0.16, 0.15, 1, 0.4], [0.3, 0.3, 1, 0.5], [0.435, 0.45, 1, 0.5], [0.565, 0.6, 1, 0.42], [0.79, 0.8, 1.15, 0.44], [1.085, 1, 1.3, 0.75], [1.19, 1.2, 1.3, 0.7], [1.32, 1.2, 1.5, 1.2], [1.39, 1.2, 1.7, 1.8], [1.45, 1.5, 1.8, 2]],
    [[0.265, 0.15, 1.3, 0.25], [0.422, 0.3, 1.3, 0.31], [0.598, 0.45, 1.3, 0.33], [0.784, 0.6, 1.3, 0.38], [1.017, 0.8, 1.3, 0.46], [1.233, 1, 1.3, 0.57], [1.431, 1.2, 1.3, 0.7], [1.558, 1.2, 1.5, 1.03], [1.689, 1.2, 1.7, 1.37]],
    [[0.2, 0.15, 1, -0.2], [0.33, 0.3, 1, 0.1], [0.49, 0.45, 1, 0.1], [0.7, 0.64, 1.1, 0.15], [0.93, 0.86, 1.1, 0.1], [1.01, 1, 1.1, 0.2], [1.14, 1.25, 1.1, 0.3], [1.33, 1.5, 1.3, 0.65], [1.5, 1.8, 1.5, 1]],
  ],
  /** What a wave carries in runs out again on the way to its neighbours on either side, at most over so many times the time between two waves of a set. */
  widest: 1.6,
  /** A sea without a cycle of its own is told for so long and then comes again, s. */
  round: 3600,
} as const;
/** Seconds between two samples of a shape as it is read, at most. */
const SAMPLE = 0.1;
/** How long the column that fills the tank runs before, and its step, s. */
const SETTLE = 75, FILL_STEP = 0.05;

/** A day between two sizes takes its shapes from both: which two, and how much of the second. */
function between(height: number): { from: number; part: number } {
  let from = 0;
  while (from < WHOLE_SHAPES.length - 2 && height > WHOLE_SHAPES[from + 1].height) from += 1;
  const low = WHOLE_SHAPES[from].height, high = WHOLE_SHAPES[from + 1].height;
  return { from, part: Math.min(1, Math.max(0, (height - low) / (high - low))) };
}

/** A list of samples read at a fraction of it, as a smooth line through them (Catmull and Rom). */
function smooth(v: readonly number[], f: number): number {
  const i = Math.floor(f), p = f - i, at = (k: number) => v[k] ?? 0;
  const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
  return b + 0.5 * p * (c - a + p * (2 * a - 5 * b + 4 * c - d + p * (3 * (b - c) + d - a)));
}

/**
 * The shape of a wave `height` m high at the surfer on a day of significant height `day` whose waves follow each other every `pace` s. Between two heights of the list it is a mix of
 * both, crest on crest; a wave lower than the lowest is that one made lower. No wave brings water along: what it carries in runs out again in a wide, low hollow from the wave before
 * it to the wave after it (`gaps`, s), which in a row of waves is one level stream. `louder`: all of it so many times as high.
 */
export function shapeOf(height: number, day: number, pace: number, gaps: readonly [number, number] = [pace, pace], louder = 1): Shape {
  const { from, part } = between(day), { shapes: [{ eta: { length: lines } }] } = WHOLE_SHAPES[from], [ahead, behind] = gaps.map((g) => Math.min(WHOLE.widest * pace, g));
  const before = Math.max(WHOLE_SHAPES[from].before * pace, ahead), after = Math.max(WHOLE_SHAPES[from].after * pace, behind), size = Math.ceil((before + after) / SAMPLE), step = (before + after) / size;
  const list = () => Array.from({ length: lines }, () => new Float64Array(size + 1)), out = { eta: list(), flux: list() };
  let way = 0, speed = 0;
  for (const [table, much] of [[WHOLE_SHAPES[from], 1 - part], [WHOLE_SHAPES[from + 1], part]] as const) {
    if (much === 0) continue;
    const { shapes } = table, share = table.height / day, wanted = height * share;
    let k = 0;
    while (k < shapes.length - 2 && wanted > shapes[k + 1].height) k += 1;
    const low = shapes[k], high = shapes[k + 1], mix = (wanted - low.height) / (high.height - low.height), up = Math.min(1.25, Math.max(0, mix));
    const less = mix < 0 ? wanted / low.height : 1, scale = (louder * much * less) / (1000 * share), told = (low.eta[0].length - 1) / ((table.before + table.after) * pace), late = table.before * pace - before;
    way += much * (low.way + (high.way - low.way) * up);
    speed += much * (low.speed + (high.speed - low.speed) * up);
    for (const name of LISTS) for (let l = 0; l < lines; l += 1) for (let i = 0; i <= size; i += 1) out[name][l][i] += scale * ((1 - up) * smooth(low[name][l], (i * step + late) * told) + up * smooth(high[name][l], (i * step + late) * told));
  }
  const hollow = Float64Array.from({ length: size + 1 }, (_, i) => { const off = i * step - before, far = Math.abs(off) / (off < 0 ? ahead : behind); return far < 1 ? 1 + Math.cos(Math.PI * far) : 0; }), all = hollow.reduce((sum, e) => sum + e, 0);
  for (const name of LISTS) for (const v of out[name]) {
    const over = v.reduce((sum, e) => sum + e, 0) / all;
    for (let i = 0; i < v.length; i += 1) v[i] -= over * hollow[i];
  }
  return { way, speed, before, after, step, ...out };
}

/** The whole waves of one cycle, and their water near the line they are told at. */
export class WholeSea {
  private readonly shapes: readonly Shape[];
  /** How long before its crest and after it a wave's water may still be felt, s. */
  private readonly before: number;
  private readonly after: number;

  /** `waves` in the order they come, the first again `cycle` s later. `edgeDepth`: how deep it is at `referenceZ`, m; `zone`: how long the zone that feeds the tank is, m. */
  constructor(readonly waves: readonly WholeWave[], shapes: readonly Shape[], readonly cycle: number, readonly referenceZ: number, readonly edgeDepth: number, private readonly zone: number) {
    this.shapes = shapes;
    this.before = Math.max(0, ...shapes.map((s) => s.before));
    this.after = Math.max(0, ...shapes.map((s) => s.after));
  }

  /** The waves whose water is at the edge between the sea times `from` and `to`, each with the round of the cycle it is in: [which, its crest's time there]. */
  between(from: number, to: number): [number, number][] {
    const out: [number, number][] = [];
    this.waves.forEach((wave, i) => {
      for (let round = Math.ceil((from - this.after - wave.at) / this.cycle); wave.at + round * this.cycle <= to + this.before; round += 1) out.push([i, wave.at + round * this.cycle]);
    });
    return out;
  }

  /** The waves that are with the surfer between the sea times `from` and `to`, in the order they come: when, s, and how high, m. */
  arriving(from: number, to: number): { crest: number; height: number }[] {
    const came = this.between(from - 60, to).map(([i, at]) => ({ crest: at + this.waves[i].way, height: this.waves[i].height }));
    return came.filter(({ crest }) => crest >= from && crest <= to).sort((a, b) => a.crest - b.crest);
  }

  /** Wave `i`'s water `since` s after its crest, added to `out`: `far` of the way from the edge to the zone's far end. */
  add(i: number, since: number, far: number, out: { eta: number; q: number }): void {
    const shape = this.shapes[i], f = (since + shape.before) / shape.step, k = Math.floor(f);
    if (k < 0 || k + 1 >= shape.eta[0].length) return;
    const line = far * (shape.eta.length - 1), l = Math.min(shape.eta.length - 2, Math.floor(line)), on = line - l, p = f - k;
    const read = (v: readonly Float64Array[]) => (1 - on) * (v[l][k] + (v[l][k + 1] - v[l][k]) * p) + on * (v[l + 1][k] + (v[l + 1][k + 1] - v[l + 1][k]) * p);
    out.eta += read(shape.eta);
    out.q += shape.speed * read(shape.flux);
  }

  /** The surface over the still water at z and sea time `t`, m, and the flux toward the beach with it, m²/s: each wave at its own speed on the edge's depth. */
  at(z: number, t: number, out: { eta: number; q: number }, waves = this.between(t - 60, t + 60)): { eta: number; q: number } {
    out.eta = 0;
    out.q = 0;
    const far = Math.min(1, Math.max(0, (this.referenceZ - z) / this.zone));
    for (const [i, at] of waves) this.add(i, t - at - (z - this.referenceZ) / this.waves[i].speed, far, out);
    return out;
  }

  /**
   * Fill the tank with the water these waves have made in it by sea time `seaTime`: one column of it over `depthAt` runs the `settle` s before that, fed as the tank is, and every
   * column takes its water. The ripples that run ahead of a wave not yet in, and the lower level its neighbours leave, are in it: without them the first set's first wave came with a
   * hump before it. `sea`: the linear sea they come from.
   */
  fill(solver: ShallowWaterSolver, sea: SeaState, seaTime: number, depthAt: (z: number) => number, settle: number = SETTLE): void {
    solver.markAllWater();
    const { nx, nz, zCenters, dz } = solver, zEdges = Float64Array.from({ length: nz + 1 }, (_, i) => (i < nz ? zCenters[i] - dz[i] / 2 : zCenters[nz - 1] + dz[nz - 1] / 2));
    const column = new BoussinesqSolver({ nx: 1, xMin: -0.5, dx: 1, xBoundary: 'periodic', zEdges }, (_x, z) => depthAt(z), { sharpCrests: true });
    column.addRelaxationZone(new SeaStateBoundary(column, sea, column.zoneWeightsAlongZ(this.referenceZ, this.referenceZ - this.zone), seaTime - settle, this));
    for (let n = Math.round(settle / FILL_STEP); n > 0; n -= 1) column.step(FILL_STEP);
    for (let iz = 0; iz < nz; iz += 1) {
      const eta = column.surfaceAt(iz) - column.restLevel, q = column.qz[iz];
      for (let ix = 0; ix < nx; ix += 1) {
        const i = iz * nx + ix, depth = solver.restLevel - solver.bed[i], total = depth > 0.05 ? Math.max(0, depth + Math.min(0.6 * depth, eta)) : Math.max(0, depth), wet = depth > 0.05 && total > 1e-4;
        solver.h[i] = total;
        solver.qx[i] = 0;
        solver.qz[i] = wet ? q : 0;
      }
    }
  }
}

/** How fast a wave `height` m high runs over `depth` m, m/s. */
export const speedOf = (height: number, depth: number) => Math.sqrt(GRAVITY * (Math.max(0.3, depth) + Math.min(0.8 * Math.max(0.3, depth), height)));

/** The line of `WHOLE.comes` for a wave that is to come `height` high, over the day's: what it takes, its own height, how many times as high it goes in, and how much sooner it comes, s. */
function comesAs(size: number, height: number): readonly number[] {
  const list = WHOLE.comes[size];
  let k = 0;
  while (k < list.length - 2 && height > list[k + 1][0]) k += 1;
  const part = Math.min(1, (height - list[k][0]) / (list[k + 1][0] - list[k][0]));
  return list[k].map((low, i) => (part < 0 ? (i === 1 ? (low * height) / list[k][0] : low) : low + (list[k + 1][i] - low) * part));
}

/**
 * The sea's waves one by one: every wave that the sum of sines brings to the surfer's place (`arrivingWater`), as high as it has it there and at the same moment, but whole, told at
 * the tank's edge. `day`: the day's significant height as it is set, m.
 */
export function wholeSeaOf(
  sea: SeaState, depthAt: (z: number) => number, referenceZ: number, zone: number, place: { x: number; z: number }, peakPeriod: number, day: number, inSets: boolean,
): WholeSea {
  const cycle = inSets ? setsCycle(peakPeriod, sea.components.length) : WHOLE.round, pace = SEA_SETS.pace * peakPeriod, { from, part } = between(day), of = (at: (size: number) => number) => at(from) + (at(from + 1) - at(from)) * part;
  const come = of((size) => WHOLE.told[size]), round = wavesOf(arrivingWater(sea, depthAt, referenceZ, place, cycle), cycle, WHOLE.apart * peakPeriod, peakPeriod / 2, WHOLE.least * day);
  const heights = round.map((wave) => come * wave.height), gap = (i: number) => (round[(i + 1) % round.length].crest - round[i].crest + cycle) % cycle || cycle;
  const fed = heights.map((height) => [1, 2, 3].map((k) => of((size) => comesAs(size, height / day)[k])));
  const shapes = fed.map(([own, louder], i) => shapeOf(own * day, day, pace, [gap((i + round.length - 1) % round.length), gap(i)], louder));
  const waves = round.map(({ crest }, i): WholeWave => ({ at: crest + fed[i][2] - shapes[i].way, way: shapes[i].way - fed[i][2], height: heights[i], speed: shapes[i].speed }));
  return new WholeSea(waves, shapes, cycle, referenceZ, sea.depth, zone);
}
