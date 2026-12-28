/**
 * Is it the same wave? The sea several times side by side on the card, from one state shortly before today's rule takes its steps in two parts (dev only; opened by
 * `scripts/browser/water-parts-card.mjs --apart`). Nobody in the water; the whole game's step, so that the roller, the lip and the steep wall are there to compare.
 *
 * `today`: today's rule, what the others are held against. `one`: `?waterSteps=one`. And two harmless things beside it: `digit`: today's rule, the last digit of each cell's height
 * (single precision) one up or down by chance after each step; `two`: today's rule with every step in two parts at least.
 *
 * A row for each stretch and each of the three: its largest values over the seconds from the state on.
 */
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import type { BoussinesqSolver } from '../src/wave/BoussinesqSolver';
import { GpuBoussinesq } from '../src/wave/gpu/GpuBoussinesq';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from '../src/wave/rollerTable';
import { SurfZoneSimulation, type SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import type { SurfZoneState } from '../src/wave/surfZoneState';
import { frictionOf, keptShare, type Sea } from './water-parts-card';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Inner = any;
const STEP = 1 / 60;
const ARMS = ['today', 'one', 'digit', 'two'] as const;

async function sea(config: SurfZoneConfig, arm: string): Promise<Inner> {
  const sim = new SurfZoneSimulation(config, 'warm') as Inner, s = sim.solver as Inner;
  sim.device = await GpuBoussinesq.create(s as BoussinesqSolver);
  if (!sim.device) throw new Error('No WebGPU for this sea');
  if (arm === 'one') s.frictionByCell = true;
  if (arm === 'two') { const parts = s.stepParts; s.stepParts = function (this: Inner, dt: number) { return Math.max(2, parts.call(this, dt)); }; }
  return sim;
}

const bits = new Float32Array(1), word = new Uint32Array(bits.buffer);
let chance = 1;
/** Each cell's height one step of single precision up or down. */
function lastDigit(s: Inner): void {
  const { h } = s;
  for (let i = 0; i < h.length; i += 1) {
    if (!(h[i] > 0)) continue;
    chance = (Math.imul(chance, 1664525) + 1013904223) >>> 0;
    bits[0] = h[i]; word[0] += chance & 0x80000000 ? 1 : -1; h[i] = bits[0];
  }
  s.markAllWater();
}

/** The shortest wave the grid holds, in the white water: the root mean square of a quarter of (left - 2 x here + right), along each axis, for the height (m) and the flow across shore (m2/s). */
function zigzag(s: Inner): number[] {
  const { nx, nz, h, bed, qz, breakingStrength: white } = s, sum = [0, 0, 0, 0]; let n = 0;
  for (let iz = 1; iz < nz - 1; iz += 1) for (let ix = 1; ix < nx - 1; ix += 1) {
    const i = iz * nx + ix;
    if (!(white[i] > 0) || !(h[i] > 0.3)) continue;
    const eta = (j: number) => h[j] + bed[j]; n += 1;
    sum[0] += (eta(i - 1) - 2 * eta(i) + eta(i + 1)) ** 2; sum[1] += (eta(i - nx) - 2 * eta(i) + eta(i + nx)) ** 2;
    sum[2] += (qz[i - 1] - 2 * qz[i] + qz[i + 1]) ** 2; sum[3] += (qz[i - nx] - 2 * qz[i] + qz[i + nx]) ** 2;
  }
  return sum.map((v) => Math.sqrt(v / Math.max(1, n)) / 4);
}

type Pair = [number, number];
/** What is held against today's sea; every pair is today's and this sea's. */
interface Apart {
  /** Steps in two parts; how many of them had a cell without the dispersive terms (or beside one) over the old limit, the most its friction number was, and where (x, z, depth). */
  parts: number; near: number; nearMost: number; nearAt: number[];
  /** The height apart, m: the largest, where, and the usual (root mean square) where the water of either stands or lies more than half a metre off the still level, in its worst moment. */
  most: number; where: Pair; usual: number;
  /** The highest water at the moment it differs most, m. */
  high: Pair;
  /** White cells of today's and those white in one sea alone; columns whose seaward end of the white differs by over 1.5 m (or stands in one sea alone) and those that have one: each at its worst moment. */
  white: number; alone: number; edge: Pair;
  /** Breaks that began in both and in one sea alone; how far apart in time, s: the usual (median), 95 of 100, how many more than 0.1 s; and how far apart across shore, m, those within 0.1 s: the usual, 95 of 100. */
  breaks: number; breaksAlone: number; breakTimes: number[]; breakPlaces: number[];
  /** Over all moments: the columns with a lip in both, and in one sea alone; how far apart its crest stands across shore, and its height, m: the usual, 95 of 100; the columns with a tube. */
  lips: number; lipsAlone: number; lipPlaces: number[]; lipHeights: number[]; tubes: Pair;
  /** Summed over all moments: the roller's area over the columns, m2; how much of the steep wall stands, in columns. */
  roller: Pair; wall: Pair;
  /** The moments it differs by over a column: sea second, today's, this one's. */
  walls: number[][];
  /** `zigzag` of this sea over today's, for the height along and across shore and the flow the same: over all moments together, and in the worst one; and today's largest for the height, m. */
  zigAll: number[]; zig: number[]; zigToday: number;
}
interface Break { column: number; at: number; place: number }
interface Gathered { breaks: Break[]; last: Float64Array; places: number[]; heights: number[]; zig: Pair[] }
const nothing = (): Apart => ({
  parts: 0, near: 0, nearMost: 0, nearAt: [], most: 0, where: [0, 0], usual: 0, high: [0, 0], white: 0, alone: 0, edge: [0, 0], breaks: 0, breaksAlone: 0, breakTimes: [], breakPlaces: [],
  lips: 0, lipsAlone: 0, lipPlaces: [], lipHeights: [], tubes: [0, 0], roller: [0, 0], wall: [0, 0], walls: [], zigAll: [], zig: [0, 0, 0, 0], zigToday: 0,
});
const share = (values: number[], q: number) => { const v = values.slice().sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : 0; };
const spread = (values: number[]) => [share(values, 0.5), share(values, 0.95)];
/** The pair that is further apart. */
const further = (old: Pair, now: Pair): Pair => (Math.abs(now[0] - now[1]) >= Math.abs(old[0] - old[1]) ? now : old);
const plus = (sum: Pair, a: number, b: number): Pair => [sum[0] + a, sum[1] + b];

function roller(sim: Inner, into: Float32Array): number {
  into.fill(0); sim.writeRoller(into);
  let area = 0;
  for (let i = 0; i < into.length; i += ROLLER_STRIDE) area += into[i + ROLLER_FIELD.scale] * into[i + ROLLER_FIELD.length] * into[i + ROLLER_FIELD.thickness];
  return area;
}

/** How much of the steep wall stands: the share of each column's wave that stands up as the face, over the columns. */
function standing(sim: Inner): number {
  let sum = 0;
  for (let c = 0; c < sim.solver.nx; c += 1) { const crest = sim.curl.crest[c]; if (crest === crest) sum += sim.steep.stripAt(sim.solver.xCenters[c], crest); }
  return sum;
}

function compare(a: Inner, b: Inner, o: Apart, g: Gathered, tables: [Float32Array, Float32Array]): void {
  const s = a.solver, t = b.solver, { nx } = s, level = s.restLevel;
  let sum = 0, n = 0, high = -9, highB = -9, white = 0, alone = 0, edges = 0, off = 0;
  for (let i = 0; i < s.h.length; i += 1) {
    const x = s.h[i] + s.bed[i], y = t.h[i] + t.bed[i], d = Math.abs(x - y);
    if (!(d < 1e9)) { o.most = Infinity; return; }
    if (d > o.most) { o.most = d; o.where = [s.xCenters[i % nx], s.zCenters[Math.floor(i / nx)]]; }
    if (s.h[i] > 0.05) high = Math.max(high, x); if (t.h[i] > 0.05) highB = Math.max(highB, y);
    if (s.h[i] > 0.05 && Math.max(Math.abs(x - level), Math.abs(y - level)) > 0.5) { sum += d * d; n += 1; }
    const w = s.breakingStrength[i] > 0, v = t.breakingStrength[i] > 0;
    if (w) white += 1; if (w !== v) alone += 1;
  }
  o.usual = Math.max(o.usual, Math.sqrt(sum / Math.max(1, n)));
  o.high = further(o.high, [high, highB]);
  if (alone >= o.alone) { o.alone = alone; o.white = white; }
  for (let c = 0; c < nx; c += 1) {
    const p = a.outerBreak[c], q = b.outerBreak[c];
    if (p < Infinity || q < Infinity) { edges += 1; if (!(Math.abs(p - q) <= 1.5)) off += 1; }
  }
  if (off >= o.edge[0]) o.edge = [off, edges];
  if (a.curl) for (let c = 0; c < nx; c += 1) {
    const p = a.curl, q = b.curl, d = Math.abs(p.crest[c] - q.crest[c]);
    // For a moment a column's youngest wave can be the one behind in one sea and the one before in the other: a lip in one sea alone.
    if (d < 20) { o.lips += 1; g.places.push(d); if (Number.isFinite(p.height[c] - q.height[c])) g.heights.push(Math.abs(p.height[c] - q.height[c])); } else if (p.crest[c] === p.crest[c] || q.crest[c] === q.crest[c]) o.lipsAlone += 1;
    o.tubes = plus(o.tubes, p.tube[c] ? 1 : 0, q.tube[c] ? 1 : 0);
  }
  o.roller = plus(o.roller, roller(a, tables[0]), roller(b, tables[1]));
  if (a.steep && a.curl) {
    const p = standing(a), q = standing(b);
    o.wall = plus(o.wall, p, q);
    if (Math.abs(p - q) > 1) o.walls.push([a.seaTime, p, q]);
  }
  const z = zigzag(s), y = zigzag(t);
  z.forEach((v, k) => { g.zig[k] = plus(g.zig[k], v, y[k]); if (v > 0) o.zig[k] = Math.max(o.zig[k], y[k] / v); });
  o.zigToday = Math.max(o.zigToday, z[0], z[1]);
}

/** Notes the breaks that began in the last step. */
function begins(sim: Inner, g: Gathered): void {
  for (let c = 0; c < g.last.length; c += 1) { const at = sim.lastOnset[c]; if (at > g.last[c]) { g.last[c] = at; g.breaks.push({ column: c, at, place: sim.outerBreak[c] }); } }
}
/** Pairs the breaks of two seas, column by column: the nearest in time within 3 s. */
function pairBreaks(o: Apart, today: Break[], here: Break[]): void {
  const rest = here.slice(), times: number[] = [], places: number[] = [];
  for (const { column, at, place } of today) {
    let best = -1;
    rest.forEach((b, k) => { if (b.column === column && Math.abs(b.at - at) < 3 && (best < 0 || Math.abs(b.at - at) < Math.abs(rest[best].at - at))) best = k; });
    if (best < 0) { o.breaksAlone += 1; continue; }
    const [found] = rest.splice(best, 1), d = Math.abs(found.at - at);
    times.push(d); if (d <= 0.1 && Math.abs(found.place - place) < 1e3) places.push(Math.abs(found.place - place));
  }
  o.breaks = times.length; o.breaksAlone += rest.length; o.breakTimes = [...spread(times), times.filter((v) => v > 0.1).length]; o.breakPlaces = spread(places);
}

/** The seas side by side for `seconds` from `state` on. */
async function side(config: SurfZoneConfig, state: SurfZoneState, seconds: number, out: (row: object) => void, name: object): Promise<void> {
  const seas: Record<string, Inner> = {}, found: Record<string, Apart> = {}, gathered: Record<string, Gathered> = {};
  for (const arm of ARMS) {
    seas[arm] = await sea(config, arm); seas[arm].importState(structuredClone(state));
    found[arm] = nothing(); gathered[arm] = { breaks: [], last: Float64Array.from(seas[arm].lastOnset), places: [], heights: [], zig: [[0, 0], [0, 0], [0, 0], [0, 0]] };
  }
  const size = ROLLER_SLOTS * seas.today.solver.nx * ROLLER_STRIDE, tables: [Float32Array, Float32Array] = [new Float32Array(size), new Float32Array(size)], from = seas.today.seaTime, bySecond: number[] = [], kept = keptShare(seas.today.solver);
  chance = 1;
  for (let k = 1; k <= seconds * 60; k += 1) {
    for (const arm of ARMS) {
      const sim = seas[arm], o = found[arm], friction = arm === 'one' && sim.solver.stepParts(STEP) > 1 ? frictionOf(sim.solver, STEP, kept) : undefined;
      await sim.stepAsync(STEP);
      if (sim.device.lastSubsteps > 1) o.parts += 1;
      if (friction) { const near = Math.max(...friction.near); if (near > 0.2) o.near += 1; if (near > o.nearMost) { o.nearMost = near; o.nearAt = friction.nearAt; } }
      if (arm === 'digit') lastDigit(sim.solver);
      begins(sim, gathered[arm]);
    }
    if (k % 20 === 0) for (const arm of ARMS) if (arm !== 'today') {
      const o = found[arm], before = o.most, where = o.where;
      o.most = 0; compare(seas.today, seas[arm], o, gathered[arm], tables);
      if (k % 60 === 0 && arm === 'one') bySecond.push(Number(o.most.toFixed(3)));
      if (before > o.most) { o.most = before; o.where = where; }
    }
  }
  for (const arm of ARMS) {
    const o = found[arm];
    if (arm !== 'today') {
      pairBreaks(o, gathered.today.breaks, gathered[arm].breaks); o.lipPlaces = spread(gathered[arm].places); o.lipHeights = spread(gathered[arm].heights); o.zigAll = gathered[arm].zig.map(([a, b]) => b / a);
      out({ apart: name, from, seconds, arm, partsToday: found.today.parts, ...o, ...(arm === 'one' ? { bySecond } : {}) });
    }
    seas[arm].device.dispose();
  }
}

/** Runs a sea by today's rule, and side by side from the last state before each stretch of steps in two parts, at most `sea.save` times. */
export async function apart(wave: Sea, out: (row: object) => void): Promise<void> {
  const settings = physicalSettingsFor(wave.spot, { swell: wave.size, tide: wave.tide ?? 'mid', wind: wave.wind ?? 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = surfZoneConfigFor(settings, wave.seed, false), sim = await sea(config, 'today');
  await sim.spinUp();
  let state = sim.exportState() as SurfZoneState, last = -1e9, done = -(wave.skip ?? 0);
  for (let second = 0; second < wave.seconds && done < (wave.save ?? 2); second += 1) {
    if (second % 4 === 0) state = sim.exportState();
    let two = 0; const from = sim.seaTime;
    for (let k = 0; k < 60; k += 1) { await sim.stepAsync(STEP); if (sim.device.lastSubsteps > 1) two += 1; }
    if (two > 0 && from - last > 20) { if (done >= 0) await side(config, state, wave.length ?? 24, out, { spot: wave.spot, size: wave.size, seed: wave.seed }); done += 1; last = from; }
  }
  sim.device.dispose();
}
