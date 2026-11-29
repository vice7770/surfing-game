/**
 * **3.6r's harness** (README §0): the balance closed on a linear board at a constant speed on flat water, with the
 * board separate from the controller (3.6m's `runOn`), over the pictures this round trusts, reports or controls, and the
 * two arms.
 *
 * - **Pictures (boards):** `todayF` (his plant, `scheduledDesign` with his weights), `r1F` (3.6n's frozen R1, placed by
 *   3.6m's rule: every rail the same multipliers), `fitF` (3.6e's chosen fit, `src`'s `picture: 'measured'`), and the
 *   arm `picture`'s own `fadeF` (R1 at rail 0 fading to every multiplier 1 at the 12° cap).
 * - **Arms:** `filter` (his weights with the filter's noises × 14 multipliers; and, labelled, the LQR's 8 state scales
 *   and ρ × 9 more), built by `filterDesign` — `design()`'s own arithmetic on today's Φ, Γ, with K reused when the LQR's
 *   weights are his (checked bit for bit against `scheduledDesign`); `picture` (`fadeF`, `designOf` with his weights).
 * - **The measures** are 3.6l's `measure` plus the twist's clamp (3.6m's `measureM`), and `loopDamping`.
 *
 * Signs, frames and times are 3.6l's: the model's state order; every reported angle and rate toward the steer (−1 × the
 * model's); x_k at k / 60 s after the stick goes full; ψ the trapezoidal integral of the board's yaw rate r.
 */
import {
  ANKLE, D, HIS, Replica, TWIST, askSeries, blendOf, designOf, factory, loopDamping, measure, scheduleRail, shipped, steadyTurn,
  type Any, type Controller, type Factory, type Measures, type RunSpec, type Trace, type Ctx,
} from '../../lean-speed/tools/lib';
import { CONTROL_STEP, dlqr, kalman, scale, scheduledDesign, senseMatrix, zeros, type Design, type DesignWeights, type Mat } from '../../../../../src/physics/predictiveBalance';
import { buildPlant, WATER, type Mult } from '../../board-fit/fitLib';
import { loadPicture, multAt, pictureFactory, type PicTable } from '../../physical-refit/design/picture';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const S = -1;
export const TODAY: DesignWeights = HIS;
export const CAP = (12 * Math.PI) / 180;
/** 3.6n's frozen fits (run from the worktree's root, or set `R1_DIR`). */
export const FIT_DIR = 'docs/research/stability/physical-refit/results/fit';

// ---------------------------------------------------------------------------------------------------------------
// The pictures.
// ---------------------------------------------------------------------------------------------------------------
export const todayF: Factory = factory(TODAY);
export const R1: PicTable = loadPicture(process.env.R1_DIR ?? FIT_DIR, 'R1');
/** 3.6n's R1 at every knot, every rail the same multipliers (its design check's factory; also a board). */
export const r1F: Factory = pictureFactory(R1);
/** 3.6e's chosen fit (`src`'s `picture: 'measured'`): a board, reported only. */
export const FIT: DesignWeights = { ...HIS, picture: 'measured' };
export const fitF: Factory = factory(FIT);

/** The fade (README §0.2): f = min(rail / 12°, 1); water scales linear in value, the rest (`kt`, `ct`) in ln. */
export const fadeOf = (rail: number): number => Math.max(0, Math.min(1, Math.abs(rail) / CAP));
const LINEAR = new Set(WATER);
export function fadeMult(m: Mult, f: number): Mult {
  if (f <= 0) return { ...m };
  const out: Mult = {};
  for (const k of Object.keys(m)) out[k] = f >= 1 ? 1 : LINEAR.has(k) ? m[k] + f * (1 - m[k]) : Math.exp((1 - f) * Math.log(m[k]));
  return out;
}
/** The arm `picture`'s design factory: `designOf(buildPlant(knot, fade(R1 at the knot's speed and depth, the knot's rail)), his weights)`. */
export function fadeFactory(t: PicTable = R1): Factory {
  const cache = new Map<string, Design>();
  return (s, d, r) => {
    const k = `${s}|${d}|${Math.round(r * 1e6)}`;
    let x = cache.get(k);
    if (!x) { const p = buildPlant(s, d, r, fadeMult(multAt(t, s, d), fadeOf(r))); x = designOf(p.y, p.t, HIS); cache.set(k, x); }
    return x;
  };
}
export const fadeF: Factory = fadeFactory();

// ---------------------------------------------------------------------------------------------------------------
// The arm `rail` (amendment 1): 3.6q's rail picture Q at the 0.30 m knots, today's elsewhere.
// ---------------------------------------------------------------------------------------------------------------
export const RAIL_REF = 12 / (180 / Math.PI);
/** 3.6q's `multAtRail` (`origin/claude/rail-picture` `tools/railLib.ts`), verbatim: R1's m0 at 0, the fitted m12 at 12° and beyond, log-linear between (the sign is m0's). */
export function multAtRail(m0: Mult, m12: Mult, rail: number): Mult {
  let f = Math.min(1, Math.abs(rail) / RAIL_REF);
  if (f > 1 - 1e-12) f = 1;
  if (f === 0) return m0;
  const out: Mult = { ...m0 };
  for (const k of WATER) {
    const a = m0[k] ?? 1, b = m12[k] ?? a;
    out[k] = f === 1 || a === b ? b : Math.sign(a) * Math.exp((1 - f) * Math.log(Math.abs(a)) + f * Math.log(Math.abs(b)));
  }
  return out;
}
export interface QStance { edges: [number, number]; m0: Mult[]; m12: Mult[] }
let qCompress: QStance | undefined;
/** Q's Compress table from the frozen rail fits (`Q_DIR`), as 3.6q's `design/picture.ts` `loadPicture('Q')` builds it. */
export function qTable(): QStance {
  if (!qCompress) {
    const j = JSON.parse(readFileSync(join(process.env.Q_DIR ?? '', 'fit-Compress.json'), 'utf8'));
    const m0: Mult[] = j.m0.map((m: Mult) => ({ ...m }));
    const m12: Mult[] = m0.map((m) => ({ ...m }));
    for (const g of j.groups as { bins: number[]; fit: { m12: Mult } }[]) for (const b of g.bins) for (const k of WATER) m12[b][k] = g.fit.m12[k];
    qCompress = { edges: [8.7, 10.1], m0, m12 };
  }
  return qCompress;
}
const qBin = (v: number, e: [number, number]) => (v < e[0] ? 0 : v < e[1] ? 1 : 2);
/** Q's design at a 0.30 m knot (also Q as a board there). Without `designOf`'s continuous plant (a, b), which the controller never reads, so the blend can mix it with today's designs (amendment 2). */
const qCache = new Map<string, Design>();
export function qDesign(s: number, r: number): Design {
  const k = `${s}|${Math.round(r * 1e6)}`;
  let x = qCache.get(k);
  if (!x) { const q = qTable(); const b = qBin(s, q.edges); const p = buildPlant(s, 0.3, r, multAtRail(q.m0[b], q.m12[b], r)); const full = designOf(p.y, p.t, HIS); const { a: _a, b: _b, ...rest } = full as Design & { a?: Mat; b?: Mat }; void _a; void _b; x = rest; qCache.set(k, x); }
  return x;
}
/** The arm `rail`: Q's design at the 0.30 m knots, today's at every other. */
export const railF: Factory = (s, d, r) => (d === 0.3 ? qDesign(s, r) : todayF(s, d, r));
/** Q as a board (Compress's 0.30 m knots only). */
export const qBoardF: Factory = (s, d, r) => { if (d !== 0.3) throw new Error('Q is a board at the 0.30 m knots only'); return qDesign(s, r); };

// ---------------------------------------------------------------------------------------------------------------
// The arm `filter`: his weights with the noises (and, labelled, the LQR's weights) scaled.
// ---------------------------------------------------------------------------------------------------------------
/** 14 noise multipliers: processNoise[0..4], senseNoise[0..6], bias[0..1]; 9 LQR multipliers: stateScale[0..7], ρ. */
export const NOISE_NAMES = ['pn.φ̇', 'pn.θ̇', 'pn.r', 'pn.β', 'pn.ωu', 'sn.θ', 'sn.θ̇', 'sn.ωhead', 'sn.θt', 'sn.θ̇t', 'sn.ankle', 'sn.anklė', 'bias.ankle', 'bias.twist'];
export const LQR_NAMES = ['ss.φ', 'ss.φ̇', 'ss.θ', 'ss.θ̇', 'ss.r', 'ss.β', 'ss.θt', 'ss.ωu', 'ρ'];
export function weightsOf(noise: readonly number[], lqr?: readonly number[] | null): DesignWeights {
  const w: DesignWeights = {
    ...HIS,
    processNoise: HIS.processNoise.map((v, i) => (noise[i] === 1 ? v : v * noise[i])),
    senseNoise: HIS.senseNoise.map((v, i) => (noise[5 + i] === 1 ? v : v * noise[5 + i])),
    bias: HIS.bias.map((v, i) => (noise[12 + i] === 1 ? v : v * noise[12 + i])),
  };
  if (lqr) { w.stateScale = HIS.stateScale.map((v, i) => (lqr[i] === 1 ? v : v * lqr[i])); w.rho = lqr[8] === 1 ? HIS.rho : HIS.rho * lqr[8]; }
  return w;
}
/**
 * `design()`'s own filter (and LQR) arithmetic on today's design at the knot, for weights `w` (the search's fast path):
 * Φ, Γ, C, Φe, Γe, Ce, Φᴺ and the predictor are today's (they do not depend on the weights); L from `kalman` with `w`'s
 * noises exactly as `design()` builds G and V; K today's when `lqr` is not given, else `dlqr` with `w`'s Q and R exactly
 * as `design()` builds them. `control` checks it equals `scheduledDesign(·, w)` bit for bit.
 */
export function filterDesign(base: Design, w: DesignWeights, lqr: boolean): Design {
  const n = base.phi.length, ne = base.phiE.length, step = CONTROL_STEP;
  const g = zeros(ne, ne);
  const at = [1, 3, 4, 5, 7];
  for (let i = 0; i < at.length; i += 1) g[at[i]][at[i]] = w.processNoise[i] ** 2 * step;
  if (base.bias) { g[n][n] = w.bias[0] ** 2 * step; g[n + 1][n + 1] = w.bias[1] ** 2 * step; }
  for (let i = 0; i < ne; i += 1) g[i][i] += 1e-10;
  const p = base.c.length;
  const v = zeros(p, p);
  for (let i = 0; i < p; i += 1) v[i][i] = w.senseNoise[i] ** 2;
  const l = kalman(base.phiE, base.cE, g, v);
  let k: Mat = base.k;
  if (lqr) {
    const q = zeros(n, n);
    for (let i = 0; i < 8; i += 1) q[i][i] = 1 / (w.stateScale[i] * w.stateScale[i]);
    const qd = scale(q, step);
    const rd = [[(w.rho * step) / (w.commandScale[0] ** 2), 0], [0, (w.rho * step) / (w.commandScale[1] ** 2)]];
    k = dlqr(base.phi, base.gamma, qd, rd);
  }
  return { ...base, l, k };
}
/** The fast factory for an arm `filter` candidate (cached per knot, per candidate). */
export function filterFactory(noise: readonly number[], lqr?: readonly number[] | null): Factory {
  const w = weightsOf(noise, lqr);
  const cache = new Map<string, Design>();
  return (s, d, r) => {
    const key = `${s}|${d}|${Math.round(r * 1e6)}`;
    let x = cache.get(key);
    if (!x) { x = filterDesign(todayF(s, d, r), w, !!lqr); cache.set(key, x); }
    return x;
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The runs and the measures.
// ---------------------------------------------------------------------------------------------------------------
/** The 'tan' steady turn for the lean asked (toward the steer, rad), as `PredictiveController.tick` builds it. */
export function tanTurn(d: Design, ask: number): { x: number[]; u: number[] } {
  const bank = S * ask;
  let ref = steadyTurn(d.phi, d.gamma, bank, 0);
  if (Math.abs(bank) > 1e-6) {
    const t = steadyTurn(d.phi, d.gamma, Math.tan(bank), 0);
    const f = bank / Math.tan(bank);
    ref = { x: t.x.map((v, i) => (i === 0 || i === 2 || i === 8 ? v * f : v)), u: [t.u[0] * f, t.u[1]] };
  }
  return ref;
}
export const today = (): Controller => shipped(TODAY);
export const armOf = (make: Factory): Controller => new Replica(make);

/** 3.6m's `runOn` (3.6l's `run` with the board separate): the true plant each tick is `board`'s blend at the tick's speed, depth and rail. */
export function runOn(spec: RunSpec, ctl: Controller, board: Factory): Trace {
  const ticks = spec.ticks ?? 600;
  const { ask, target, steer } = askSeries(spec.ask, spec.speed, ticks, spec.rate, spec.step);
  const xs: number[][] = [], us: number[][] = [], raws: number[][] = [], rails: number[] = [];
  let x = new Array<number>(10).fill(0);
  const C = senseMatrix(10);
  let bd: Design | undefined;
  for (let k = 0; k < ticks; k += 1) {
    xs.push(x.slice());
    const rail = spec.rail === 'zero' ? 0 : scheduleRail(spec.speed, ask[k]);
    rails.push(rail);
    const sense = C.map((row) => row.reduce((s, v, j) => s + v * x[j], 0));
    const c: Ctx = { k, speed: spec.speed, depth: spec.depth, rail, ask: ask[k], target: target[k], steer: steer[k], prevAsk: k > 0 ? ask[k - 1] : 0, askSeries: ask };
    const u = [...ctl.tick(sense, c, { ankle: ANKLE, twist: TWIST })];
    us.push(u); raws.push([...ctl.raw]);
    bd = blendOf(board, spec.speed, spec.depth, rail, bd);
    const d = bd;
    x = d.phi.map((row, i) => row.reduce((s, v, j) => s + v * x[j], 0) + d.gamma[i][0] * u[0] + d.gamma[i][1] * u[1]);
    // A run that diverges keeps its numbers, clamped (3.6o's rule), so the measures stay finite.
    if (x.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e3)) x = x.map((v) => (Number.isFinite(v) ? Math.max(-1e3, Math.min(1e3, v)) : 1e3));
  }
  xs.push(x.slice());
  return { x: xs, u: us, raw: raws, ask, rail: rails, spec };
}
export type MeasuresM = Measures & { twistClampTicks: number; maxTwist: number };
export function measureM(tr: Trace): MeasuresM {
  const m = measure(tr) as MeasuresM;
  let n = 0, mx = 0;
  for (const r of tr.raw) { mx = Math.max(mx, Math.abs(r[1])); if (Math.abs(r[1]) > TWIST + 1e-12) n += 1; }
  m.twistClampTicks = n; m.maxTwist = mx;
  return m;
}
/** The least damping of the arm's blend closed on a board's blend (Φ, Γ) at a rail, with the 0.1 s line. */
export function zetaOn(arm: Factory, board: Factory, v: number, depth: number, rail: number): { damping: number; frequency: number; radius: number; maxRadius: number } {
  const dA = blendOf(arm, v, depth, rail), dB = blendOf(board, v, depth, rail);
  return loopDamping(dA, dB.phi, dB.gamma);
}
export const f = (x: number, n = 1): string => (Number.isFinite(x) ? x.toFixed(n) : (Number.isNaN(x) ? 'NaN' : (x > 0 ? '+∞' : '−∞')));
export { D, HIS, blendOf, factory, scheduledDesign, type Any, type Factory };
