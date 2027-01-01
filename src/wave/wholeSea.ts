import type { SeaState } from './SeaState';
import type { ShallowWaterSolver } from './ShallowWaterSolver';
import { GRAVITY, groupSpeed } from './dispersion';
import { SEA_SETS, linearWaves, setsCycle } from './seaSets';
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
  /**
   * How the sea of sines has the waves of the linear sea where the surfer waits (the strip: README): its good ones as high, the highest, from `high` times the day's height on, less and
   * less, down to `least` of it, and their crests some seconds sooner.
   */
  high: [1.2, 1.9], least: 0.82,
  /**
   * For the sizes of `WHOLE_SHAPES`, measured on the strip: how much higher than a wave alone one must be told to come as high among its neighbours (at 0.6 of the day's height and
   * at the whole of it), and how many seconds before the linear sea's its crest is told at the surfer, to be there when today's is.
   */
  more: [[1.06, 1.22], [1.04, 1.04], [1.1, 1.1]], ahead: [1, 1, 2],
  /** What a wave carries in runs out again on the way to its neighbours on either side, at most over so many times the time between two waves of a set. */
  widest: 1.6,
  /** A sea without a cycle of its own is told for so long and then comes again, s. */
  round: 3600,
} as const;
/** Seconds between two samples of a shape as it is read, at most. */
const SAMPLE = 0.1;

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
 * it to the wave after it (`gaps`, s), which in a row of waves is one level stream.
 */
export function shapeOf(height: number, day: number, pace: number, gaps: readonly [number, number] = [pace, pace]): Shape {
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
    const less = mix < 0 ? wanted / low.height : 1, scale = (much * less) / (1000 * share), told = (low.eta[0].length - 1) / ((table.before + table.after) * pace), late = table.before * pace - before;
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

/** The sea's parts at one place on a floor that only changes across shore: as `transformedSea`, without a tank. */
export function seaAtPlace(sea: SeaState, depthAt: (z: number) => number, referenceZ: number, place: { x: number; z: number }): { omega: Float64Array; amplitude: Float64Array; phase: Float64Array } {
  const count = sea.components.length, omega = new Float64Array(count), amplitude = new Float64Array(count), phase = new Float64Array(count);
  const steps = Math.max(1, Math.ceil(place.z - referenceZ)), step = (place.z - referenceZ) / steps;
  sea.components.forEach((c, i) => {
    const flux = groupSpeed(sea.waveNumberAt, c.omega, sea.depth) * (c.kz / c.k);
    let before = c.kz, turned = c.kx * place.x + c.kz * referenceZ + c.phase, last = flux;
    for (let n = 1; n <= steps; n += 1) {
      const depth = depthAt(referenceZ + n * step), k = sea.waveNumberAt(c.omega, depth), kz = Math.sqrt(Math.max(0, k * k - c.kx * c.kx));
      turned += 0.5 * (before + kz) * step;
      before = kz;
      if (n === steps) last = groupSpeed(sea.waveNumberAt, c.omega, depth) * (kz / k);
    }
    omega[i] = c.omega;
    amplitude[i] = c.kz > 0 ? c.amplitude * Math.sqrt(flux / Math.max(1e-6, last)) : 0;
    phase[i] = turned;
  });
  return { omega, amplitude, phase };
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
   * Fill the tank with the waves that are in it at sea time `seaTime`, as `warmStart` does with the linear sea: each where it has run to along `depthAt`, as a wave alone as high as
   * it is there. The time before a ride settles them, and the ride's own waves all come in over the edge.
   */
  fill(solver: ShallowWaterSolver, seaTime: number, depthAt: (z: number) => number, placeZ: number): void {
    solver.markAllWater();
    const { nx, nz, zCenters } = solver, on: { z: number; height: number }[] = [], waves = this.between(seaTime - 60, seaTime);
    for (const [i, at] of waves) {
      const wave = this.waves[i], share = (seaTime - at) / wave.way;
      if (share <= 0) continue;
      // As far as its way to the surfer says, and on at the speed of its height.
      let z = this.referenceZ, t = 0;
      const pace = wave.way / timeOver(wave.height, depthAt, this.referenceZ, placeZ);
      while (t < seaTime - at && z < -5) { t += pace / speedOf(wave.height, depthAt(z + 0.5)); z += 1; }
      if (z < -5) on.push({ z, height: wave.height * Math.min(1, (this.edgeDepth / Math.max(1, depthAt(z))) ** 0.5 * (depthAt(placeZ) / this.edgeDepth) ** 0.5) });
    }
    const here = { eta: 0, q: 0 };
    for (let iz = 0; iz < nz; iz += 1) {
      const z = zCenters[iz], outside = z <= this.referenceZ;
      if (outside) this.at(z, seaTime, here, waves);
      for (let ix = 0; ix < nx; ix += 1) {
        const i = iz * nx + ix, depth = solver.restLevel - solver.bed[i];
        let eta = outside ? here.eta : 0, q = outside ? here.q : 0;
        if (!outside && depth > 0.05) {
          for (const wave of on) {
            const height = Math.min(0.6 * depth, wave.height), turn = Math.sqrt((3 * height) / (4 * depth ** 3)) * (z - wave.z);
            if (Math.abs(turn) > 9) continue;
            const value = height / Math.cosh(turn) ** 2;
            eta += value;
            q += value * speedOf(height, depth);
          }
        }
        const total = Math.max(0, solver.restLevel + eta - solver.bed[i]), wet = total > 1e-4;
        solver.h[i] = total;
        solver.qx[i] = 0;
        solver.qz[i] = wet ? q : 0;
      }
    }
  }
}

/** How high the water has a wave at the surfer over the linear sea's, whose height is `height` times the day's. */
export function shareOf(height: number): number {
  const [from, to] = WHOLE.high, part = Math.min(1, Math.max(0, (height - from) / (to - from)));
  return 1 - (1 - WHOLE.least) * part;
}

/** How fast a wave `height` m high runs over `depth` m, m/s. */
export const speedOf = (height: number, depth: number) => Math.sqrt(GRAVITY * (Math.max(0.3, depth) + Math.min(0.8 * Math.max(0.3, depth), height)));
/** How long it takes from `from` to `to` at that speed, s. */
function timeOver(height: number, depthAt: (z: number) => number, from: number, to: number): number {
  let time = 0;
  for (let z = from + 0.5; z < to; z += 1) time += 1 / speedOf(height, depthAt(z));
  return time;
}

/**
 * The sea's waves one by one: every wave of the linear sea where the surfer waits (`place`), as high there as the sea of sines has it and with its crest there at the same moment,
 * told at the tank's edge. `day`: the day's significant height as it is set, m.
 */
export function wholeSeaOf(
  sea: SeaState, depthAt: (z: number) => number, referenceZ: number, zone: number, place: { x: number; z: number }, peakPeriod: number, day: number, inSets: boolean,
): WholeSea {
  const parts = seaAtPlace(sea, depthAt, referenceZ, place), cycle = inSets ? setsCycle(peakPeriod, sea.components.length) : WHOLE.round, pace = SEA_SETS.pace * peakPeriod;
  const { from, part } = between(day), of = (list: readonly number[]) => list[from] + (list[from + 1] - list[from]) * part, ahead = of(WHOLE.ahead);
  const more = (height: number) => { const [low, high] = [0, 1].map((k) => of(WHOLE.more.map((m) => m[k]))); return low + (high - low) * Math.min(1, Math.max(0, (height / day - 0.6) / 0.4)); };
  const all: { crest: number; height: number }[] = [];
  for (const wave of linearWaves(parts.omega, parts.amplitude, parts.phase, 0, cycle + 2 * peakPeriod)) {
    const last = all.at(-1);
    if (last && wave.crest - last.crest < WHOLE.apart * peakPeriod) { if (wave.height > last.height) all[all.length - 1] = wave; continue; }
    all.push(wave);
  }
  // One round of the cycle: the first wave comes again at its end.
  const round = all.filter((w) => w.crest < all[0].crest + cycle - 0.5 * WHOLE.apart * peakPeriod), heights = round.map((w) => w.height * shareOf(w.height / day)), gap = (i: number) => (round[(i + 1) % round.length].crest - round[i].crest + cycle) % cycle;
  const shapes = heights.map((height, i) => shapeOf(more(height) * height, day, pace, [gap((i + round.length - 1) % round.length), gap(i)]));
  const waves = round.map(({ crest }, i): WholeWave => ({ at: crest - ahead - shapes[i].way, way: shapes[i].way, height: heights[i], speed: shapes[i].speed }));
  return new WholeSea(waves, shapes, cycle, referenceZ, sea.depth, zone);
}
