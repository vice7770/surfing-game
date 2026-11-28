/**
 * **3.6o's library: gains chosen on the measured board** (README §0). Only the LQR gains move: a candidate is a set of
 * log-multipliers on his address's `stateScale` (8) and ρ, per stance; the plant the design is built on, the filter,
 * the predictor, the steady-turn aim, the stick, the delay, the muscles and every bound stay as they ship.
 *
 * - `baseDesign(s, d, r)` is his address's design at a schedule knot (`design()` on `hisPlant`, equal to
 *   `scheduledDesign(s, d, r, HIS)` bit for bit, `check.ts`). A candidate's design is that design with its gain K
 *   replaced by `dlqr` on the same Φ, Γ with the candidate's Q and R, built exactly as `design()` builds them, so with
 *   today's weights it is today's K bit for bit (checked).
 * - **The fitted picture** is 3.6e's chosen fit, set (c): the registered (LTI) fit for Compress and standing tall, the
 *   speed-following fit for the tuck (Crouch), as 3.6m uses them. Each speed knot takes its stance's bin by that
 *   stance's edges; every rail knot takes the same multipliers; between rail knots the plant is blended with the
 *   controller's own rail weights (`blendOf`'s). The estimator stays on today's picture.
 * - `runOn` is 3.6l's `run` with the true plant chosen: today's picture (the controller's own blend) or the fitted one.
 *
 * Signs and times are 3.6l's (`lean-speed/tools/lib.ts`): every reported angle and rate is toward the steer; x_k is
 * the state k / 60 s after the stick goes full.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  closedLoop, design, dlqr, leastDamping, railLimit, senseMatrix, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS,
  type Design, type DesignWeights, type Mat,
} from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';
import { buildPlant, binOf, discreteOf, type Mult } from '../../board-fit/fitLib';
import {
  ANKLE, G, H, HIS, Replica, SPEEDS, STANCES, TWIST, askSeries, blendOf, designOf, hisPlant, measure, scheduleRail,
  type Any, type Controller, type Ctx, type Factory, type Measures, type Trace,
} from '../../lean-speed/tools/lib';
import { readout } from '../../response/analyse';
import { ARGS_PRE, OI, closeOn, group, median, stack, type KBaseRow, type KickRow } from '../../response/responseLib';

export { ANKLE, G, H, HIS, SPEEDS, STANCES, TWIST, median };
export type { Any, Measures };
export const DEG = 180 / Math.PI;
export const CAP = (12 * Math.PI) / 180;
export const STEPS = 6;
export const NAMES = ['φ', 'φ̇', 'θ', 'θ̇', 'r', 'β', 'θ_t', 'ω_u', 'ρ'];
export const LIMIT = Math.log(8);
export type StanceName = 'tall' | 'Compress' | 'tuck';
export const DEPTH: Record<StanceName, number> = { tall: 0, Compress: 0.3, tuck: 0.45 };

// ---------------------------------------------------------------------------------------------------------------
// Weights: log-multipliers per stance, at the depth knots.
// ---------------------------------------------------------------------------------------------------------------
/** Nine log-multipliers: stateScale[0..7], then ρ. */
export type Logs = number[];
export const ZERO: Logs = new Array<number>(9).fill(0);
export interface Sets { tall: Logs; Compress: Logs; tuck: Logs }
export const same = (l: Logs): Sets => ({ tall: l, Compress: l, tuck: l });
/**
 * The log-multipliers at a depth knot (README §0.2): tall at 0, Compress at 0.30, the tuck at 0.45; the 0.195 knot
 * interpolates between tall's and Compress's in log space at its own depth (0.195 / 0.30 = 0.65 of the way).
 */
export function logsAt(sets: Sets, depth: number): Logs {
  if (depth <= 0) return sets.tall;
  if (depth >= 0.45) return sets.tuck;
  if (depth >= 0.3) { const f = (depth - 0.3) / 0.15; return sets.Compress.map((v, i) => v + f * (sets.tuck[i] - v)); }
  const f = depth / 0.3;
  return sets.tall.map((v, i) => v + f * (sets.Compress[i] - v));
}
export function weightsOf(l: Logs, base: DesignWeights = HIS): DesignWeights {
  return { ...base, stateScale: base.stateScale.map((v, i) => (i < 8 ? v * Math.exp(l[i]) : v)), rho: base.rho * Math.exp(l[8]) };
}

// ---------------------------------------------------------------------------------------------------------------
// Designs.
// ---------------------------------------------------------------------------------------------------------------
const bases = new Map<string, Design>();
const keyOf = (s: number, d: number, r: number) => `${s}|${d}|${Math.round(r * 1e6)}`;
/** His address's design at a knot (cached; `design()` on `hisPlant`). */
export function baseDesign(s: number, d: number, r: number): Design {
  const k = keyOf(s, d, r);
  let x = bases.get(k);
  if (!x) { const p = hisPlant(s, d, r); x = design(p.y, p.t, HIS); bases.set(k, x); }
  return x;
}
/** The LQR gain for weights on a design's own Φ, Γ, with Q and R exactly as `design()` builds them (no turnFree, feetReach, capture). */
export function gainOf(d: Design, w: DesignWeights): Mat {
  const n = d.phi.length;
  const q: Mat = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < 8; i += 1) q[i][i] = 1 / (w.stateScale[i] * w.stateScale[i]);
  const qd = q.map((row) => row.map((v) => v * H));
  const rd = [[(w.rho * H) / (w.commandScale[0] ** 2), 0], [0, (w.rho * H) / (w.commandScale[1] ** 2)]];
  return dlqr(d.phi, d.gamma, qd, rd);
}
/** A candidate's factory: today's design at each knot with the candidate's gain (a local cache per candidate). */
export function candFactory(sets: Sets): Factory {
  const cache = new Map<string, Design>();
  return (s, d, r) => {
    const k = keyOf(s, d, r);
    let x = cache.get(k);
    if (!x) { const b = baseDesign(s, d, r); x = { ...b, k: gainOf(b, weightsOf(logsAt(sets, d))) }; cache.set(k, x); }
    return x;
  };
}
/** Today's gains (the base designs themselves). */
export const todayFactory: Factory = (s, d, r) => baseDesign(s, d, r);
/** A2's gains (3.6l's C1 cost: turnFree, the felt-relative bank, the ankle spring's deflection), on today's design otherwise. */
export const A2W: DesignWeights = { ...HIS, turnFree: true };
export const a2Knobs = {
  q: (q: number[][], y: Any) => {
    const sb = HIS.stateScale[2], sr = HIS.stateScale[0];
    q[2][2] = 0; q[0][0] = 0;
    const eb = new Array<number>(q.length).fill(0); eb[2] = 1; eb[4] = -y.speed / G;
    const ea = new Array<number>(q.length).fill(0); ea[2] = 1; ea[0] = -1; ea[8] = -1;
    for (let i = 0; i < q.length; i += 1) for (let j = 0; j < q.length; j += 1) q[i][j] += (eb[i] * eb[j]) / (sb * sb) + (ea[i] * ea[j]) / (sr * sr);
  },
};
export function a2Factory(): Factory {
  const cache = new Map<string, Design>();
  return (s, d, r) => {
    const k = keyOf(s, d, r);
    let x = cache.get(k);
    if (!x) { const p = hisPlant(s, d, r, A2W); const a = designOf(p.y, p.t, A2W, a2Knobs); x = { ...baseDesign(s, d, r), k: a.k }; cache.set(k, x); }
    return x;
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The fitted picture.
// ---------------------------------------------------------------------------------------------------------------
const FIT_FILE: Record<StanceName, string> = { tall: 'fit/fit-tall.json', Compress: 'fit/fit-Compress.json', tuck: 'fit-ltv/fit-tuck.json' };
/** Run from the worktree's root (the fits are read relative to it). */
const fitRoot = join(process.env.ROOT ?? process.cwd(), 'docs/research/stability/board-fit/results');
const fits = new Map<StanceName, { edges: [number, number]; mult: Mult[] }>();
export function fitOf(st: StanceName): { edges: [number, number]; mult: Mult[] } {
  let f = fits.get(st);
  if (!f) {
    const j = JSON.parse(readFileSync(join(fitRoot, FIT_FILE[st]), 'utf8'));
    f = { edges: j.edges, mult: j.bins.map((b: Any) => b.nested.c.mult) };
    fits.set(st, f);
  }
  return f;
}
export interface Disc { phi: Mat; gamma: Mat }
const fitted = new Map<string, Disc>();
/** The fitted plant at a knot (its stance's bin at the knot's speed; every rail the same multipliers). */
export function fittedKnot(st: StanceName, s: number, r: number, mult?: Mult): Disc {
  const f = fitOf(st);
  const m = mult ?? f.mult[binOf(s, f.edges)];
  const k = `${st}|${keyOf(s, DEPTH[st], r)}|${mult ? 'x' : ''}`;
  let x = fitted.get(k);
  if (!x) { x = discreteOf(buildPlant(s, DEPTH[st], r, m)); if (!mult) fitted.set(k, x); }
  return x;
}
/** The controller's rail weights at a speed (`blend`'s): the two knots and the share of the upper one. */
export function railShare(v: number, rail: number): { r0: number; r1: number; fr: number } {
  const rails = SCHEDULE_RAILS;
  const a = Math.max(0, Math.min(railLimit(v), Math.abs(rail)));
  let k = 0;
  while (k < rails.length - 2 && a > rails[k + 1]) k += 1;
  const fr = Math.max(0, Math.min(1, (a - rails[k]) / (rails[k + 1] - rails[k])));
  return { r0: rails[k], r1: rails[k + 1], fr };
}
/** The fitted plant at a gate point's speed (a knot) and any rail, blended between the rail knots as the controller blends. */
export function fittedAt(st: StanceName, v: number, rail: number): Disc {
  const { r0, r1, fr } = railShare(v, rail);
  const a = fittedKnot(st, v, r0);
  if (fr === 0) return a;
  const b = fittedKnot(st, v, r1);
  const mix = (x: Mat, y: Mat) => x.map((row, i) => row.map((u, j) => (1 - fr) * u + fr * y[i][j]));
  return { phi: mix(a.phi, b.phi), gamma: mix(a.gamma, b.gamma) };
}

// ---------------------------------------------------------------------------------------------------------------
// The loop's damping, and the runs.
// ---------------------------------------------------------------------------------------------------------------
export function dampingOf(plant: Disc, d: Design): { damping: number; frequency: number; maxRadius: number } {
  const ev = eigenvalues(closedLoop(plant.phi, plant.gamma, STEPS, d), { balance: true, maxIterations: 600 });
  const ld = leastDamping(ev);
  return { damping: ld.damping, frequency: ld.frequency, maxRadius: Math.max(...ev.map((z) => Math.hypot(z.re, z.im))) };
}
export type Picture = 'today' | 'fitted';
export interface RunOut { m: Measures; twistTicks: number; diverged: boolean }
/** 3.6l's `run` (bench's ask, 600 ticks) with the true plant chosen; plus the twist's clamp ticks. */
export function runOn(st: StanceName, v: number, rail: 'zero' | 'schedule', pic: Picture, make: Factory, ticks = 600): RunOut {
  const depth = DEPTH[st];
  const ctl: Controller = new Replica(make);
  const { ask, target, steer } = askSeries('bench', v, ticks);
  const xs: number[][] = [], us: number[][] = [], raws: number[][] = [], rails: number[] = [];
  let x = new Array<number>(10).fill(0);
  const C = senseMatrix(10);
  let twistTicks = 0, diverged = false;
  for (let k = 0; k < ticks; k += 1) {
    xs.push(x.slice());
    const r = rail === 'zero' ? 0 : scheduleRail(v, ask[k]);
    rails.push(r);
    const sense = C.map((row) => row.reduce((s, c, j) => s + c * x[j], 0));
    const c: Ctx = { k, speed: v, depth, rail: r, ask: ask[k], target: target[k], steer: steer[k], prevAsk: k > 0 ? ask[k - 1] : 0, askSeries: ask };
    const u = [...ctl.tick(sense, c, { ankle: ANKLE, twist: TWIST })];
    us.push(u); raws.push([...ctl.raw]);
    if (Math.abs(ctl.raw[1]) > TWIST + 1e-9) twistTicks += 1;
    const p = pic === 'today' ? ctl.design() : fittedAt(st, v, r);
    x = p.phi.map((row, i) => row.reduce((s, q, j) => s + q * x[j], 0) + p.gamma[i][0] * u[0] + p.gamma[i][1] * u[1]);
    if (!x.every(Number.isFinite) || Math.abs(x[2]) > 1e3) { diverged = true; x = x.map((q) => (Number.isFinite(q) ? Math.max(-1e3, Math.min(1e3, q)) : 1e3)); }
  }
  xs.push(x.slice());
  const tr: Trace = { x: xs, u: us, raw: raws, ask, rail: rails, spec: { depth, speed: v, ask: 'bench', rail } };
  return { m: measure(tr), twistTicks, diverged };
}

// ---------------------------------------------------------------------------------------------------------------
// One stance's gate row (checks 1, 3, 4, 5; README §0.3), against today's.
// ---------------------------------------------------------------------------------------------------------------
export interface PointRow {
  v: number;
  zF: [number, number]; zP: [number, number];
  /** The fitted loop's largest |z| at rail 0 and 12° (Amendment 1; read by the merit only). */
  rF?: [number, number];
  runs: Record<string, { bank05: number; minYaw05: number; minHead05: number; ankle: number; twist: number; feet: number; diverged: boolean }>;
}
export interface StanceRow { st: StanceName; points: PointRow[] }
const RUNKEYS: [Picture, 'zero' | 'schedule'][] = [['today', 'zero'], ['today', 'schedule'], ['fitted', 'zero'], ['fitted', 'schedule']];
export function stanceRow(st: StanceName, make: Factory, withRuns = true): StanceRow {
  const depth = DEPTH[st];
  const points: PointRow[] = [];
  for (const v of SPEEDS) {
    const dz = blendOf(make, v, depth, 0), dc = blendOf(make, v, depth, CAP);
    const lf0 = dampingOf(fittedAt(st, v, 0), dz), lf1 = dampingOf(fittedAt(st, v, CAP), dc);
    const zF: [number, number] = [lf0.damping, lf1.damping];
    const zP: [number, number] = [dampingOf(dz, dz).damping, dampingOf(dc, dc).damping];
    const runs: PointRow['runs'] = {};
    if (withRuns) for (const [pic, rail] of RUNKEYS) {
      const o = runOn(st, v, rail, pic, make);
      runs[`${pic}|${rail}`] = { bank05: o.m.bank['0.5'], minYaw05: o.m.minYaw05, minHead05: o.m.minHead05, ankle: o.m.clampTicks, twist: o.twistTicks, feet: o.m.overBound, diverged: o.diverged };
    }
    points.push({ v, zF, zP, rF: [lf0.maxRadius, lf1.maxRadius], runs });
  }
  return { st, points };
}
/** The registered tolerances (README §0.3). */
export const TOL = { lean: 0.01, yaw: 0.05, head: 0.005 };
/** The normalising scales of the search's merit (README §0.2). */
export const SCALE = { zeta: 0.05, lean: 0.5, yaw: 1, head: 0.1, ticks: 1 };
export interface Verdict { c1: boolean; c3: boolean; c4: boolean; c5: boolean; pass: boolean; zFleast: number; margin: number; fails: string[] }
/** Checks 1, 3, 4 and 5 for a stance, case by case against today's row (the same stance). */
export function verdict(r: StanceRow, t: StanceRow): Verdict {
  let c1 = true, c3 = true, c4 = true, c5 = true, margin = Infinity, zFleast = Infinity;
  const fails = new Set<string>();
  const m = (x: number, s: number) => { margin = Math.min(margin, x / s); return x >= 0; };
  r.points.forEach((p, i) => {
    const q = t.points[i];
    for (let j = 0; j < 2; j += 1) {
      zFleast = Math.min(zFleast, p.zF[j]);
      const need = Math.max(0.15, 2 * q.zF[j]);
      if (!m(p.zF[j] - need, SCALE.zeta)) { c1 = false; fails.add('1'); }
      if (!m(p.zP[j] - 0.3, SCALE.zeta)) { c3 = false; fails.add('3'); }
    }
    for (const key of Object.keys(p.runs)) {
      const a = p.runs[key], b = q.runs[key];
      if (!m(a.bank05 - (b.bank05 - TOL.lean), SCALE.lean)) { c4 = false; fails.add('4l'); }
      if (!m(a.minYaw05 - (b.minYaw05 - TOL.yaw), SCALE.yaw)) { c4 = false; fails.add('4y'); }
      if (!m(a.minHead05 - (b.minHead05 - TOL.head), SCALE.head)) { c4 = false; fails.add('4h'); }
      if (!m(b.ankle - a.ankle, SCALE.ticks)) { c5 = false; fails.add('5a'); }
      if (!m(b.twist - a.twist, SCALE.ticks)) { c5 = false; fails.add('5t'); }
      if (!m(b.feet - a.feet, SCALE.ticks)) { c5 = false; fails.add('5f'); }
    }
  });
  if (!Number.isFinite(zFleast)) zFleast = Number.NaN;
  if (Number.isNaN(margin)) margin = -Infinity;
  return { c1, c3, c4, c5, pass: c1 && c3 && c4 && c5, zFleast, margin, fails: [...fails] };
}

// ---------------------------------------------------------------------------------------------------------------
// Check 2: 3.6d's measured board (S0), as 3.6l's `board.ts` closes it.
// ---------------------------------------------------------------------------------------------------------------
export interface S0Base { script: string; Gg: Float64Array[][]; frozen: { speed: number; depth: number; rail: number } }
export function loadS0(dir: string): S0Base[] {
  const kicks: KickRow[] = [], kbases: KBaseRow[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.jsonl')).sort()) {
    for (const line of readFileSync(join(dir, f), 'utf8').split('\n')) {
      if (line.startsWith('{"kind":"kick"')) { const r = JSON.parse(line); delete r.e; kicks.push(r); }
      else if (line.startsWith('{"kind":"kbase"')) kbases.push(JSON.parse(line));
    }
  }
  const g = group(kicks, kbases);
  const keys = new Map<string, { kb: KBaseRow; open: Any }>();
  for (const s of g.sets) {
    if (s.mode !== 'open') continue;
    const k = `${s.base}|${s.at}`;
    const kb = g.kbase.get(k);
    if (!kb || !kb.design) continue;
    const e = keys.get(k) ?? { kb, open: {} };
    e.open[s.channel] = s;
    keys.set(k, e);
  }
  const out: S0Base[] = [];
  for (const [, e] of keys) {
    const oa = e.open.ankle, ot = e.open.twist;
    if (!oa || !ot || !oa.pass90 || !ot.pass90) continue;
    const kb = e.kb;
    const i = Math.max(0, Math.min(kb.args.speed.length - 1, ARGS_PRE));
    out.push({ script: kb.script, Gg: stack(oa.g, ot.g), frozen: { speed: kb.args.speed[i] as number, depth: kb.args.depth[i] as number, rail: kb.args.rail[i] as number } });
  }
  return out;
}
export const S0_STANCE: Record<string, StanceName> = { 'compress:straight': 'Compress', 'crouch:straight': 'tuck', 'none:straight': 'tall' };
function pertOf(make: Factory, a: { speed: number; depth: number; rail: number }) {
  const c = new Replica(make);
  const lim = { ankle: 10, twist: 1e4 };
  const ctx: Ctx = { k: 0, speed: a.speed, depth: a.depth, rail: a.rail, ask: 0, target: 0, steer: 0, prevAsk: 0, askSeries: [] };
  for (let k = -12; k < 0; k += 1) c.tick([0, 0, 0, 0, 0, 0, 0], ctx, lim);
  return (_m: number, y: ArrayLike<number>): [number, number] => { const u = c.tick([y[0], y[1], y[2], y[3], y[4], y[5], y[6]], ctx, lim); return [u[0], u[1]]; };
}
/** The median Prony ζ of Ω's response per stance (n = bases × 2 channels), for a factory. */
export function s0Of(bases: S0Base[], make: Factory, only?: StanceName): Partial<Record<StanceName, { zeta: number; n: number }>> {
  const res: Partial<Record<StanceName, number[]>> = {};
  for (const b of bases) {
    const st = S0_STANCE[b.script];
    if (!st || (only && st !== only)) continue;
    for (const ch of [0, 1] as const) {
      const { y } = closeOn(b.Gg, ch, pertOf(make, b.frozen));
      (res[st] ??= []).push(readout(y.map((q) => q[OI.Om])).zeta);
    }
  }
  return Object.fromEntries(Object.entries(res).map(([k, v]) => [k, { zeta: median(v as number[]) ?? Number.NaN, n: (v as number[]).length }]));
}

// ---------------------------------------------------------------------------------------------------------------
// Small helpers.
// ---------------------------------------------------------------------------------------------------------------
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const f = (x: number, n = 3) => (Number.isFinite(x) ? x.toFixed(n) : '—');
export const mults = (l: Logs) => l.map((v) => Math.exp(v));
export { SCHEDULE_DEPTHS_DEEP, SCHEDULE_SPEEDS };
