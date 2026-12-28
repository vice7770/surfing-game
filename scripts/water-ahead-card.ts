/**
 * `?waterAhead=one` on the card (dev only; the page `scripts/browser/water-ahead-card.mjs` opens; docs/research/m1-30fps-2026-12-25/WATER-AHEAD.md).
 *
 * Side by side (`side`): the Canyon's sea five times from one state, with a surfer who is put standing on a steep clean face again a second after each fall. He rides `today`, and each of his pushes is
 * given to the other seas too, in the same step: `ahead`, the real way with the switch, whose water gets them a step later; and beside it three seas by today's rule: `digit`, the last
 * digit of each cell's height (single precision) one up or down by chance after each step; `two`, every step in two parts at least; `still`, without his pushes. And `calm`: with the switch and without his pushes, which must be `still` bit for bit (`hash`).
 * A row for each stretch and sea: its largest values against `today`. The measures are those of `claude/one-water`'s scripts/water-apart-card.ts.
 *
 * Alone (`alone`): the game's own runner two steps at a time with the switch (or without: `off`), the surfer on it: what the water does over a long time, and whether every water sent ahead was used.
 */
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor, type SwellSize, type TideLevel, type WindKind } from '../src/game/SurfConditions';
import type { BoussinesqSolver } from '../src/wave/BoussinesqSolver';
import { GpuBoussinesq } from '../src/wave/gpu/GpuBoussinesq';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from '../src/wave/rollerTable';
import { SurfZoneRunner, type RideRequest } from '../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, type SurfZoneConfig } from '../src/wave/SurfZoneSimulation';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Inner = any;
const STEP = 1 / 60;
const ARMS = ['ahead', 'digit', 'two', 'still', 'calm'];
export interface Sea {
  size: SwellSize; seed: number; tide?: TideLevel; wind?: WindKind; tier?: boolean;
  /** The seconds of sea before it begins, and how many it lasts. */
  from: number; seconds: number;
  /** Side by side: other seas than the four; `digit1`, `digit2` ...: the last digit with other chances; `holds`, `pushes`: by today's way, the one or the other alone a step late. */
  arms?: string[];
  /** Alone: without the switch. */
  off?: boolean;
}
const idle: RideRequest = { paddle: false, popUp: false, steer: 0, retry: false };
const configOf = (sea: Sea): SurfZoneConfig => {
  const settings = physicalSettingsFor('canyon', { swell: sea.size, tide: sea.tide ?? 'mid', wind: sea.wind ?? 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  return surfZoneConfigFor(settings, sea.seed, sea.tier ?? false);
};
async function card(solver: BoussinesqSolver): Promise<GpuBoussinesq> {
  const device = await GpuBoussinesq.create(solver);
  if (!device) throw new Error('No WebGPU for this sea');
  return device;
}
async function ridden(config: SurfZoneConfig): Promise<SurfZoneRunner> {
  const runner = SurfZoneRunner.forWorker(config, { rider: true, renderSpacing: 2 }, 'warm');
  await runner.useDevice(card); await runner.spinUp();
  return runner;
}

/** A steep clean face with white water beside it, and which way to go: as long.mjs's stand.mjs looks for it (docs/research/m1-30fps-2026-12-25). */
function face(sim: Inner): { x: number; z: number; way: number } | undefined {
  const s = sim.solver, eta = (x: number, z: number) => s.sampleCentered(s.h, x, z) + s.sampleCentered(s.bed, x, z), white = (x: number, z: number) => s.sampleCentered(sim.whitewaterStrength, x, z);
  let best: { x: number; z: number; way: number } | undefined, most = 0;
  for (let x = -110; x <= 110; x += 2) for (let z = -170; z <= -35; z += 1) {
    const slope = (eta(x, z - 1) - eta(x, z + 1)) / 2;
    if (!(slope > 0.36 && slope < 0.85) || white(x, z) > 0.12) continue;
    let top = -9, low = 9; for (let k = -6; k <= 6; k += 1) { const h = eta(x, z + k); top = Math.max(top, h); low = Math.min(low, h); }
    if (!(top - low > 1)) continue;
    for (const way of [1, -1]) {
      let beside = 0; for (let m = 5; m <= 14; m += 1) for (const k of [-3, 0, 3]) beside = Math.max(beside, white(x - way * m, z + k));
      const score = (top - low) * slope * (beside > 0.5 ? 2 : 0.4) * (white(x + way * 10, z) < 0.2 ? 1 : 0.2) * (1 - Math.abs((eta(x, z) - low) / (top - low) - 0.5));
      if (score > most) { most = score; best = { x, z, way }; }
    }
  }
  return best;
}
/** The surfer's next request: he goes straight along the face, and is put on another a second after he stood last. */
function surfer(runner: SurfZoneRunner): { next(): RideRequest; stood: number; placed: number } {
  let last = -9, put = -9;
  const one = {
    stood: 0, placed: 0,
    next(): RideRequest {
      const now = runner.simulation.seaTime;
      if (runner.session!.phase === 'standing') { last = now; one.stood += STEP; return idle; }
      if (now < Math.max(last, put) + 1) return idle;
      put = now; const f = face(runner.simulation);
      if (!f) return idle;
      one.placed += 1;
      return { ...idle, place: { x: f.x, z: f.z, heading: (f.way * Math.PI) / 3, speed: 6.9, phase: 'standing', followSurface: true, posture: 'plumb' } };
    },
  };
  return one;
}

const bits = new Float32Array(1), word = new Uint32Array(bits.buffer);
/** Each cell's height one step of single precision up or down. */
function lastDigit(s: Inner, chances: { now: number }): void {
  const { h } = s;
  for (let i = 0; i < h.length; i += 1) {
    if (!(h[i] > 0)) continue;
    chances.now = (Math.imul(chances.now, 1664525) + 1013904223) >>> 0;
    bits[0] = h[i]; word[0] += chances.now & 0x80000000 ? 1 : -1; h[i] = bits[0];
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
  /** Steps in two parts. */
  parts: number;
  /** The height apart within 6 m of the board, m: the largest while somebody stands. */
  board: number;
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
  /** The moments a column's lip stands over 2 m apart: how many, and each second's (sea second: columns, from which x to which). */
  lipsFar: number; far: Record<string, number[]>;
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
  parts: 0, board: 0, most: 0, where: [0, 0], usual: 0, high: [0, 0], white: 0, alone: 0, edge: [0, 0], breaks: 0, breaksAlone: 0, breakTimes: [], breakPlaces: [],
  lips: 0, lipsAlone: 0, lipPlaces: [], lipHeights: [], tubes: [0, 0], lipsFar: 0, far: {}, roller: [0, 0], wall: [0, 0], walls: [], zigAll: [], zig: [0, 0, 0, 0], zigToday: 0,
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
    if (d > 2) { o.lipsFar += 1; const f = (o.far[Math.floor(a.seaTime)] ??= [0, 1e9, -1e9]); f[0] += 1; f[1] = Math.min(f[1], s.xCenters[c]); f[2] = Math.max(f[2], s.xCenters[c]); }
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

/** One number for the water, the foam and the board, bit for bit. */
const hash = (values: Float64Array[]): string => { let a = 0x811c9dc5; for (const v of values) { const words = new Uint32Array(v.buffer, v.byteOffset, v.length * 2); for (let i = 0; i < words.length; i += 1) a = Math.imul(a ^ words[i], 0x01000193); } return (a >>> 0).toString(16); };

/** The seas that send their next water ahead. */
const goes = (arm: string): boolean => arm === 'ahead' || arm === 'calm';
type Push = [cell: number, dqx: number, dqz: number];
const give = (s: Inner, pushes: Push[]): void => { for (const [cell, dqx, dqz] of pushes) if (s.h[cell] > 0.01) { s.beforePush(cell, dqx, dqz); s.qx[cell] += dqx; s.qz[cell] += dqz; s.markWater(cell); } };
export async function side(where: Sea, out: (row: object) => void): Promise<void> {
  const config = configOf(where), runner = await ridden(config), today = runner.simulation as Inner, man = surfer(runner), arms = where.arms ?? ARMS;
  for (let k = 0; k < where.from * 60; k += 1) await runner.advanceAsync(1, idle);
  const state = today.exportState(), seas: Record<string, Inner> = {}, found: Record<string, Apart> = {}, gathered: Record<string, Gathered> = {};
  const late: Record<string, Push[]> = {};
  const gather = (sim: Inner): Gathered => ({ breaks: [], last: Float64Array.from(sim.lastOnset), places: [], heights: [], zig: [[0, 0], [0, 0], [0, 0], [0, 0]] });
  // A sea taken over begins some of what is drawn afresh (the lip, the steep wall): today's as well, so that all begin alike.
  today.importState(structuredClone(state));
  for (const arm of arms) {
    const sim = new SurfZoneSimulation(goes(arm) ? { ...config, waterAhead: 'one' } : config, 'warm') as Inner, s = sim.solver;
    sim.device = await card(s); sim.importState(structuredClone(state));
    if (goes(arm)) { sim.enableSoloWaterPrefetch(); if (!sim.sendsAhead) throw new Error('This sea sends nothing ahead'); }
    if (arm === 'two') { const most = s.maxStableStep; s.maxStableStep = function (this: Inner) { return Math.min(STEP / 1.5, most.call(this)); }; }
    if (arm === 'holds' || arm === 'pushes') {
      const { step } = sim.device, { holdBreak } = s; let told: [number, boolean][] = []; late[arm] = [];
      if (arm === 'holds') s.holdBreak = (cell: number, held: boolean) => { told.push([cell, held]); };
      sim.device.step = async (dt: number) => { const now = told, given = late[arm]; told = []; late[arm] = []; await step.call(sim.device, dt); for (const [cell, held] of now) holdBreak.call(s, cell, held); give(s, given); };
    }
    seas[arm] = sim; found[arm] = nothing(); gathered[arm] = gather(sim);
  }
  const mine = gather(today), size = ROLLER_SLOTS * today.solver.nx * ROLLER_STRIDE, tables: [Float32Array, Float32Array] = [new Float32Array(size), new Float32Array(size)], from = today.seaTime, bySecond: number[] = [];
  let pushes: Push[] = [], given = 0; const { beforePush } = today.solver;
  today.solver.beforePush = function (this: Inner, cell: number, dqx: number, dqz: number) { pushes.push([cell, dqx, dqz]); beforePush.call(this, cell, dqx, dqz); };
  const chances = Object.fromEntries(arms.map((arm) => [arm, { now: Number(arm.slice(5) || 0) * 7919 + 1 }]));
  for (let k = 1; k <= where.seconds * 60; k += 1) {
    pushes = []; await runner.advanceAsync(1, man.next()); begins(today, mine); given += pushes.length;
    for (const arm of arms) {
      const sim = seas[arm], s = sim.solver;
      await sim.stepAsync(STEP, goes(arm));
      if (sim.device.lastSubsteps > 1) found[arm].parts += 1;
      if (arm === 'pushes') late[arm] = pushes; else if (arm !== 'still' && arm !== 'calm') give(s, pushes);
      if (goes(arm)) sim.finishStep();
      if (arm.startsWith('digit')) lastDigit(s, chances[arm]);
      begins(sim, gathered[arm]);
    }
    if (k % 20 === 0) for (const arm of arms) {
      const o = found[arm], before = o.most, { where: place } = o;
      o.most = 0; compare(today, seas[arm], o, gathered[arm], tables);
      if (k % 60 === 0 && arm === 'ahead') bySecond.push(Number(o.most.toFixed(3)));
      if (before > o.most) { o.most = before; o.where = place; }
      if (runner.session!.phase === 'standing') {
        const { x, z } = runner.board!.position, a = today.solver, b = seas[arm].solver;
        for (let dx = -6; dx <= 6; dx += 1) for (let dz = -6; dz <= 6; dz += 1) if (dx * dx + dz * dz <= 36) o.board = Math.max(o.board, Math.abs(a.sampleCentered(a.h, x + dx, z + dz) - b.sampleCentered(b.h, x + dx, z + dz)));
      }
    }
  }
  for (const arm of arms) {
    const o = found[arm];
    pairBreaks(o, mine.breaks, gathered[arm].breaks); o.lipPlaces = spread(gathered[arm].places); o.lipHeights = spread(gathered[arm].heights); o.zigAll = gathered[arm].zig.map(([a, b]) => (a > 0 ? b / a : 0));
    out({ side: { size: where.size, seed: where.seed }, from, seconds: where.seconds, arm, pushes: given, placed: man.placed, stood: man.stood, ...o, hash: hash([seas[arm].solver.h, seas[arm].solver.qx, seas[arm].solver.qz, seas[arm].solver.breakingStrength, seas[arm].foam.dense]), ...(arm === 'ahead' ? { bySecond } : {}) });
    await seas[arm].discardWaterPrefetch(); seas[arm].device.dispose();
  }
  today.device.dispose();
}

/** The game's own runner for a long time. */
export async function alone(where: Sea, out: (row: object) => void): Promise<void> {
  const runner = await ridden({ ...configOf(where), waterAhead: where.off ? undefined : 'one' }), sim = runner.simulation as Inner, s = sim.solver as Inner, man = surfer(runner);
  runner.enableSoloWaterPrefetch(); runner.drawnOnce = true;
  if (!where.off && !sim.sendsAhead) throw new Error('This sea sends nothing ahead');
  let steps = 0, own = 0, two = 0, high = -9, fast = 0, bad = 0, zig = 0, held = 0;
  const step = sim.device.step.bind(sim.device); sim.device.step = (dt: number) => { own += 1; return step(dt); };
  const { holdBreak } = s; s.holdBreak = function (this: Inner, cell: number, hold: boolean) { held += 1; holdBreak.call(this, cell, hold); };
  for (let k = 0; k < where.from * 30; k += 1) await runner.advanceAsync(2, idle);
  const from = sim.seaTime;
  for (let k = 0; k < where.seconds * 30 && !bad; k += 1) {
    await runner.advanceAsync(2, man.next()); steps += 2; if (sim.device?.lastSubsteps > 1) two += 1;
    if (k % 10 === 0) {
      for (let i = 0; i < s.h.length; i += 1) {
        const h = s.h[i];
        if (!(h >= 0) || !Number.isFinite(s.qx[i]) || !Number.isFinite(s.qz[i])) { bad += 1; continue; }
        if (h > 0.05) { high = Math.max(high, h + s.bed[i] - s.restLevel); fast = Math.max(fast, Math.hypot(s.qx[i], s.qz[i]) / h); }
      }
      const z = zigzag(s); zig = Math.max(zig, z[0], z[1]);
    }
  }
  out({ alone: { size: where.size, seed: where.seed, tide: where.tide, wind: where.wind, tier: where.tier, off: where.off }, from, steps, own, onCard: sim.device !== undefined, two, high, fast, bad, zig, held, caps: s.froudeCaps, capsDeep: s.froudeCapsInWater, placed: man.placed, stood: man.stood, hash: hash([s.h, s.qx, s.qz, s.breakingStrength, sim.foam.dense, sim.foam.residual, Float64Array.from([...runner.board!.position.toArray(), ...runner.board!.velocity.toArray()])]) });
  await sim.discardWaterPrefetch(); sim.device?.dispose();
}

const rows: string[] = [];
(globalThis as Inner).waterRows = rows;
const out = (row: object) => rows.push(JSON.stringify(row, (_key, value) => (typeof value === 'number' ? Number(value.toFixed(4)) : value)));
(globalThis as Inner).waterRun = async (seas: Sea[], how: 'side' | 'alone'): Promise<string> => { for (const sea of seas) await (how === 'side' ? side(sea, out) : alone(sea, out)); return 'done'; };
