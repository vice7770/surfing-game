/**
 * Dev only: states of the steep wall drawn at random, and how far the cheap answers of `PhysicalSurfWater` (`steepCell`) are from the exact ones in them
 * (`docs/research/m1-30fps-2026-12-25/TWO-WAVES.md`, "No answer far off"). A state is a sea of a solver's own cells with one, two or three waves on it whose walls
 * lie over each other, and a step of a body in it: some forty places, asked at moments from a sixtieth of a second back to now.
 *
 * One number makes a state (`steepState`), so whoever finds a bad one can name it. Every answer is held against the exact one (`strays`). In the same seas `longWays` asks of each cell what lies
 * furthest from its first place.
 */
import { PhysicalSurfWater, STEEP_CELL } from '../physics/PhysicalSurfWater';
import { createWaterSample, type WaterSample } from '../physics/SurfWater';
import { ShallowWaterSolver, uniformEdges } from '../wave/ShallowWaterSolver';
import type { SteepFaceTracker } from '../wave/SteepFaceTracker';
import { SteepOrder } from '../wave/steepOrder';
import { STEEP_AHEAD, STEEP_BACK, STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, emptyLane, ownShare, steepForward, writeLane, type SteepLane } from '../wave/steepMap';
import { seededRandom } from '../wave/random';

const STEP = 1 / 60, FIRST = -((STEEP_LANES - 1) / 2) * STEEP_LANE_SPACING;
const limit = (v: number, low: number, high: number): number => Math.min(high, Math.max(low, v));

/** One wave: its lane's numbers at x 0 and now, how they change along the shore, per metre, and with time, a second. */
interface Wave { at: SteepLane; along: SteepLane; since: SteepLane; bends: number }
/** What a place asks, and when: `far` for another asker's; or a push on the water. */
interface Question { x: number; y: number; z: number; time: number; felt: boolean; push?: [number, number] }
export interface SteepState {
  seed: number;
  waves: Wave[];
  /** Which slot each wave has. */
  slots: number[];
  pace: 'own' | 'half' | 'face';
  cell: number;
  /** The body's speed, which the cells go with, m/s; and how it is asked. */
  goes: { x: number; y: number; z: number };
  way: string;
  water: PhysicalSurfWater;
  /** A second water on the same sea, which works every place out. */
  exact: PhysicalSurfWater;
  questions: Question[];
}

/** The lane of a wave at x, `t` s from now, within what a lane can hold. */
function laneOf({ at, along, since, bends }: Wave, x: number, t: number, out: SteepLane): SteepLane {
  for (const key of ['L', 'm', 'top', 'low', 'g'] as const) out[key] = at[key] + along[key] * x + since[key] * t;
  out.zc = at.zc + along.zc * x + 0.5 * bends * x * x + (since.zc + along.c * x) * t;
  out.L = limit(out.L, 2.5, 16);
  out.m = limit(out.m, 0.22, 0.72) * out.L;
  out.top = Math.max(out.top, out.low + 0.3);
  out.g = limit(out.g, 0, 1);
  out.c = limit(since.zc + along.c * x, 3, 9);
  out.d = 0;
  return out;
}

/** The lanes of all the waves `t` s from now, as the tracker writes them. */
function lanesAt(waves: Wave[], slots: number[], t: number, order?: SteepOrder): Float32Array {
  const data = new Float32Array(STEEP_FLOATS), lane = emptyLane();
  waves.forEach((wave, k) => {
    const head = slots[k] * STEEP_SLOT_FLOATS;
    let from = Infinity, to = -Infinity;
    for (let n = 0; n < STEEP_LANES; n += 1) {
      laneOf(wave, FIRST + n * STEEP_LANE_SPACING, t, lane);
      if (n < 3 || n > STEEP_LANES - 4) lane.g = 0;
      lane.d = steepForward(lane, 1);
      writeLane(data, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
      if (lane.g > 0) { from = Math.min(from, lane.zc - STEEP_BACK); to = Math.max(to, lane.zc + lane.L + STEEP_AHEAD); }
    }
    if (from < to) data.set([FIRST, STEEP_LANES, from, to, FIRST + 18, 1, k + 1], head);
    else data.fill(0, head, head + STEEP_SLOT_FLOATS);
  });
  order?.rank(data);
  return data;
}

function shuffle<T>(of: T[], random: () => number): void {
  for (let n = of.length - 1; n > 0; n -= 1) { const k = Math.floor(random() * (n + 1)); [of[n], of[k]] = [of[k], of[n]]; }
}

/**
 * The state of that number. `plain`: one wave, the same along the whole shore but for how its crest slants, whole, that neither grows nor turns; its shape, its height, its pace and the body are drawn
 * as ever, and nobody pushes or asks in between.
 */
export function steepState(seed: number, plain?: { slant: number }): SteepState {
  const random = seededRandom(seed, 0x57ee9), between = (a: number, b: number): number => a + (b - a) * random(), either = (share: number): boolean => random() < share;
  const pick = <T>(...of: T[]): T => of[Math.min(of.length - 1, Math.floor(random() * of.length))];
  /** Nothing in one of three, else up to `most` either way. */
  const some = (most: number): number => (plain || either(1 / 3) ? 0 : between(-most, most));
  const count = plain ? 1 : pick(1, 2, 2, 2, 3), waves: Wave[] = [];
  let crest = -90 + between(-0.5, 0.5);
  for (let k = 0; k < count; k += 1) {
    const at = emptyLane(), along = emptyLane(), since = emptyLane(), share = plain ? 1 : pick(1, between(0.3, 1), between(0.02, 0.3), between(0, 0.05));
    at.L = between(2.5, 14);
    // A wave's face ends where the back of the one before it begins, or further out.
    if (k > 0) crest -= at.L + between(0.5, 12);
    at.zc = crest; at.m = between(0.22, 0.72); at.low = k > 0 ? waves[0].at.low + between(-0.1, 0.1) : between(-0.4, 0.3); at.top = at.low + between(0.5, 3); at.g = share;
    along.zc = k > 0 && either(0.5) ? waves[0].along.zc + some(0.2) : some(1);
    along.L = some(0.4); along.m = some(0.02); along.low = some(0.05); along.top = along.low + some(0.15); along.g = some(0.1);
    since.zc = between(3, 9); along.c = some(0.25);
    since.L = some(3); since.m = some(0.3); since.low = some(0.5); since.top = since.low + some(1); since.g = some(1);
    if (plain) along.zc = plain.slant;
    waves.push({ at, along, since, bends: some(0.05) });
  }
  const slots = [0, 1, 2];
  shuffle(slots, random);
  slots.length = count;

  // The sea's own water under them: each wave's face as its lane tells it, a longer back, and a small swell. It runs in with the waves, and each cell of it a little otherwise.
  const depth = between(2, 5), solver = new ShallowWaterSolver({ nx: 60, xMin: -30, dx: 1, zEdges: uniformEdges(-150, -50, 100), xBoundary: 'open' }, () => depth), lane = emptyLane();
  const rough = pick(0, 0.3, 0.6), swell = between(0, 0.1);
  for (let row = 0, i = 0; row < solver.nz; row += 1) for (let n = 0; n < solver.nx; n += 1, i += 1) {
    const x = solver.xCenters[n], z = solver.zCenters[row];
    laneOf(waves[0], x, 0, lane);
    let eta = lane.low + swell * Math.sin(0.8 * x + 0.5 * z), qz = 0;
    for (const wave of waves) {
      laneOf(wave, x, 0, lane);
      const u = z - lane.zc, high = (lane.top - lane.low) * (u > 0 ? ownShare(u, lane.L, lane.m) : 1 / Math.cosh(u / 2.5) ** 2);
      eta += high; qz += lane.c * high;
    }
    solver.h[i] = depth + eta;
    solver.qz[i] = qz + rough * (random() - 0.5) * depth;
    solver.qx[i] = rough * (random() - 0.5) * depth;
  }
  const pace = pick('half', 'half', 'own', 'face') as SteepState['pace'];
  const steep = { live: true, lanes: lanesAt(waves, slots, 0, new SteepOrder()), before: lanesAt(waves, slots, -STEP), earlier: lanesAt(waves, slots, -0.2), since: STEP, past: 0.2, steps: 1, halfPace: pace !== 'own', facePace: pace === 'face' } as unknown as SteepFaceTracker;
  const options = { peakPeriod: 12, breaking: new Float64Array(solver.h.length), steep }, water = new PhysicalSurfWater(solver, options), exact = new PhysicalSurfWater(solver, options);
  exact.steepCell = 0;
  const cell = water.steepCell = pick(STEEP_CELL.riding, STEEP_CELL.fallen);

  // The body: near a crest, on a wall, or anywhere about, a little over the water to a metre and a half under it.
  const on = pick(...waves), x0 = between(-7, 7), sample = createWaterSample();
  laneOf(on, x0, 0, lane);
  lane.d = steepForward(lane, 1);
  const z0 = lane.zc + lane.d + pick(between(-0.8, 1.2), between(0, 0.7 * lane.L), between(-3, lane.L + 4)), deep = pick(between(-0.15, 0.3), between(-0.2, 0.7), between(0, 1.5));
  exact.sampleAt(x0, exact.surfaceAt(x0, z0), z0, sample);
  const way = pick('with the water', 'with the water', 'against the water', 'standing', 'any way');
  const goes = way === 'with the water' ? { x: sample.flowX, y: sample.flowY, z: sample.flowZ } : way === 'against the water' ? { x: -sample.flowX, y: -sample.flowY, z: -sample.flowZ }
    : way === 'standing' ? { x: 0, y: 0, z: 0 } : { x: between(-9, 9), y: between(-4, 4), z: between(-3, 9) };
  water.steepGoesWith(goes);
  const places = Array.from({ length: 6 }, () => ({ x: x0 + between(-0.7, 0.7), z: z0 + between(-0.5, 0.5), under: deep + between(-0.1, 0.1) }))
    .map(({ x, z, under }) => ({ x, y: exact.surfaceAt(x, z) - under, z })), moments = Array.from({ length: 8 }, (_, n) => (either(0.5) ? -STEP + (n * STEP) / 8 : -STEP * random())).sort((a, b) => a - b);
  moments[moments.length - 1] = 0;
  const near = 0.5 * cell, asker = either(0.5), questions: Question[] = [];
  for (const time of moments) {
    for (const { x, y, z } of places) questions.push({ x: x + goes.x * time + between(-near, near), y: y + goes.y * time + between(-near, near), z: z + goes.z * time + between(-near, near), time, felt: asker });
    // Another asker: somebody else on the same wall, or on the wave behind.
    if (!plain && either(0.25)) {
      const x = x0 + pick(8, -8, 3, 0.3), other = pick(...waves);
      laneOf(other, x, 0, lane);
      const z = lane.zc + between(0, 0.8 * lane.L);
      questions.push({ x, y: exact.surfaceAt(x, z) - between(0, 0.3), z, time: pick(time, 0), felt: false });
    }
  }
  // As a step asks them, one moment after the other; the last first; or in no order.
  const order = plain ? 0 : pick(0, 0, 1, 2);
  if (order === 1) questions.reverse();
  if (order === 2) shuffle(questions, random);
  if (!plain && either(0.25)) {
    laneOf(on, x0, 0, lane);
    questions.splice(Math.floor(between(1, questions.length)), 0, { ...pick({ x: x0, y: 0, z: z0 }, { x: x0, y: 0, z: lane.zc + lane.L + lane.d }), time: 0, felt: false, push: [between(-200, 200), between(-400, 400)] });
  }
  return { seed, waves, slots, pace, cell, goes, way, water, exact, questions };
}

/**
 * The sea of the state of that number, and in it a fast body whose cells are each asked for the furthest that can be asked of them: first at the step's beginning in the one corner and last at its
 * end in the other, on the way that the body goes as the wave sees it; now and then with other places in between. It goes 8 to 12 m/s: out against the wave, up over it, along it, or any way.
 */
export function longWays(seed: number): SteepState {
  const state = steepState(seed), { waves, exact, water, cell } = state, random = seededRandom(seed, 0x10a6), between = (a: number, b: number): number => a + (b - a) * random(), either = (share: number): boolean => random() < share;
  const pick = <T>(...of: T[]): T => of[Math.min(of.length - 1, Math.floor(random() * of.length))], lane = emptyLane();
  const way = pick('out against the wave', 'out against the wave', 'up over it', 'along it', 'any way'), fast = between(8, 12), turned = between(-0.6, 0.6);
  const heads = way === 'out against the wave' ? [Math.sin(turned), between(-0.2, 0.2), -Math.cos(turned)] : way === 'up over it' ? [turned, between(0.3, 1), -between(0.3, 1)]
    : way === 'along it' ? [pick(-1, 1), between(-0.2, 0.2), between(-0.5, 0.5)] : [between(-1, 1), between(-1, 1), between(-1, 1)];
  const by = fast / Math.hypot(...heads), goes = { x: by * heads[0], y: by * heads[1], z: by * heads[2] }, felt = either(0.5), questions: Question[] = [];
  water.steepGoesWith(goes);
  for (let n = 0; n < 24; n += 1) {
    const on = pick(...waves), x = between(-7, 7), last = either(0.7) ? 0 : -0.5 * STEP * random(), first = either(0.7) ? -STEP : between(-STEP, last);
    laneOf(on, x, last, lane);
    lane.d = steepForward(lane, 1);
    const z = lane.zc + lane.d + pick(between(-0.8, 1.2), between(0, 0.7 * lane.L), between(-3, lane.L + 4)), y = exact.surfaceAt(x, z) - pick(between(-0.15, 0.3), between(-0.2, 0.7), between(0, 1.5));
    // The cell that the last place is in, and its two corners: the way goes from the one to the other.
    const corner = [x - goes.x * last, y - goes.y * last, z - goes.z * last].map((v) => Math.floor(v / cell)), ahead = [goes.x > 0, goes.y > 0, goes.z > on.since.zc];
    const at = (time: number, share: (axis: number) => number): Question => ({ x: goes.x * time + (corner[0] + share(0)) * cell, y: goes.y * time + (corner[1] + share(1)) * cell, z: goes.z * time + (corner[2] + share(2)) * cell, time, felt });
    const far = [0, 1, 2].map(() => (either(0.7) ? 0.98 : between(0.5, 0.98)));
    questions.push(at(first, (axis) => (ahead[axis] ? 1 - far[axis] : far[axis])));
    for (let k = pick(0, 0, 2); k > 0; k -= 1) questions.push(at(between(first, last), () => random()));
    questions.push(at(last, (axis) => (ahead[axis] ? far[axis] : 1 - far[axis])));
  }
  return { ...state, goes, way, questions };
}

/** What a state is, in a line: for whoever has to find it again. */
export function told({ seed, waves, slots, pace, cell, goes, way }: SteepState): string {
  const f = (v: number, n = 2) => v.toFixed(n);
  return `state ${seed}: ${waves.map(({ at, along, since }, k) => `wave ${k} in slot ${slots[k]} (share ${f(at.g)}${since.g ? ` growing ${f(since.g)} a second` : ''}, slant ${f(along.zc)}, ${f(at.top - at.low)} m high, face ${f(at.L)} m, half way at ${f(at.m)}, crest at ${f(at.zc)}, ${f(since.zc, 1)} m/s)`).join(', ')}; pace ${pace}, cells of ${f(100 * cell, 0)} cm, the body ${way} (${f(goes.x, 1)}, ${f(goes.y, 1)}, ${f(goes.z, 1)} m/s)`;
}

/** Whether every number that a body reads of an answer is one. */
export const allNumbers = (s: WaterSample): boolean => Number.isFinite(s.surfaceY + s.normalX + s.normalY + s.normalZ + s.flowX + s.flowY + s.flowZ + (s.flowAccelX ?? 0) + (s.flowAccelY ?? 0) + (s.flowAccelZ ?? 0) + (s.buoyancyNormal ?? 0));

/** How far an answer is off: how deep, m, square to the surface; its tilt, degrees; the water, m/s; and what holds a thing up there, times its weight. One that is not a number is the furthest of all. */
export interface Stray { deep: number; tilt: number; water: number; holds: number }
const DEG = 180 / Math.PI;
export function stray(a: WaterSample, b: WaterSample, y: number): Stray {
  if (!allNumbers(a) || !allNumbers(b)) return { deep: Infinity, tilt: Infinity, water: Infinity, holds: Infinity };
  // Nothing of an answer is felt where the place is well over the water, by both.
  if (y - a.surfaceY > 0.15 && y - b.surfaceY > 0.15) return { deep: 0, tilt: 0, water: 0, holds: 0 };
  return {
    deep: Math.abs(a.surfaceY - b.surfaceY) * b.normalY,
    tilt: Math.acos(Math.min(1, a.normalX * b.normalX + a.normalY * b.normalY + a.normalZ * b.normalZ)) * DEG,
    water: Math.hypot(a.flowX - b.flowX, a.flowY - b.flowY, a.flowZ - b.flowZ),
    holds: Math.abs((a.buoyancyNormal ?? 1 / a.normalY) - (b.buoyancyNormal ?? 1 / b.normalY)),
  };
}

/** Asks a state's questions in turn, each of both waters, and tells how far off each cheap answer is. `within`: an answer further off than this is held against the exact ones a millimetre to each side too. */
export function strays(state: SteepState, tell: (off: Stray, question: Question, cheap: WaterSample, exact: WaterSample, beside: boolean) => void, within: Stray): void {
  const { water, exact, questions } = state, a = createWaterSample(), b = createWaterSample(), c = createWaterSample();
  const over = (off: Stray): number => Math.max(off.deep / within.deep, off.tilt / within.tilt, off.water / within.water, off.holds / within.holds);
  for (const question of questions) {
    const { x, y, z, time, felt, push } = question;
    if (push) { water.addReaction(x, z, push[0], 0, push[1]); exact.addReaction(x, z, 0, 0, 0); continue; }
    water.setSampleTime(time); exact.setSampleTime(time);
    if (felt) { water.feltAt(x, y, z, a); exact.feltAt(x, y, z, b); } else { water.sampleAt(x, y, z, a); exact.sampleAt(x, y, z, b); }
    let off = stray(a, b, y), beside = false;
    if (over(off) > 1) for (let n = 0; n < 6; n += 1) {
      const by = n % 2 ? 1e-3 : -1e-3, axis = n >> 1;
      exact.sampleAt(x + (axis === 0 ? by : 0), y + (axis === 1 ? by : 0), z + (axis === 2 ? by : 0), c);
      const its = stray(a, c, y);
      if (over(its) < over(off) - 0.5 || (over(its) <= 1 && over(off) > 1)) { off = its; beside = true; }
    }
    tell(off, question, a, b, beside);
  }
  water.setSampleTime(0); exact.setSampleTime(0);
}
