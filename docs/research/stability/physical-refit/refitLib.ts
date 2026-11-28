/**
 * **3.6n's library: the physical refit** (README §0). The pictures R1–R3 as bounded parameter vectors on 3.6e's
 * `buildPlant` (`board-fit/fitLib.ts`), the speed-following open-loop response (3.6e's `ltvResp`, unchanged), a
 * box-constrained Levenberg–Marquardt in log space, the sign branches of R2, the set-block bootstrap (one
 * box-constrained Gauss–Newton step per resample), the scaled conditioning, and R3's 14-state plant for its identity
 * check. One library, read by the known-plant control (`known.ts`), the fit (`refit.ts`), the held-out reader
 * (`heldout.ts`) and the design check (`picture.ts`), so the control tests the very code that fits the game.
 *
 * Model signs throughout (3.6d's): x = [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u, δ, τ_a]; the eight mechanical states are its first
 * eight; a response is per unit model-sign command.
 */
import { bodyInertiaAt, boardInertiaAt, continuousPlant, discretise, plantAt, stanceAt, TWIST_DAMPING, TWIST_STIFFNESS } from '../../../../src/physics/predictiveBalance';
import { ARGS_PRE, W_OPEN, WATER, disc, ltvResp, openResp, scalesOf, solve, symEig, type Disc, type FitSet, type Mult } from '../board-fit/fitLib';

// ---------------------------------------------------------------------------------------------------------------
// The pictures (README §0.2).
// ---------------------------------------------------------------------------------------------------------------
/** A free parameter: θ ∈ [lo, hi] is ln |multiplier|; the multiplier is sign · e^θ. */
export interface Param { name: string; lo: number; hi: number; sign: 1 | -1 }
export const WATER_BOX: [number, number] = [Math.log(0.25), Math.log(4)];
export const TWIST_BOX: [number, number] = [Math.log(0.5), Math.log(2)];
/** R1's fourteen free parameters: the water's twelve scales in [0.25, 4] with the table's sign, kt and ct in [0.5, 2]. */
export function r1Params(): Param[] {
  return [
    ...WATER.map((name): Param => ({ name, lo: WATER_BOX[0], hi: WATER_BOX[1], sign: 1 })),
    { name: 'kt', lo: TWIST_BOX[0], hi: TWIST_BOX[1], sign: 1 },
    { name: 'ct', lo: TWIST_BOX[0], hi: TWIST_BOX[1], sign: 1 },
  ];
}
/** Held at their physical values in every picture (multiplier 1): the board's inertias, the body's, the legs' and the trunk's. */
export const HELD = ['Ix', 'Iz', 'J', 'lower', 'upper'];
/**
 * R2's flagged terms (README §0.2): per stance and bin (3.6e's bins), the water scales that may take the other sign,
 * because 3.6e's term table (§1, `board-fit/results/fit/fit-<stance>.json` `q1`) measured the moment of the other sign
 * at that speed: game coefficient's sign ≠ the model's, |coefficient| ≥ 2 cluster-robust standard errors, the
 * regression read (scaled κ ≤ 1e3, VIF ≤ 30). The term table's moment per state maps to the lab's scale of the same
 * moment and state (yaw per roll → rollN; roll per yaw rate → yawK; yaw per roll rate → rateN).
 */
export const R2_FLAGS: Record<string, string[][]> = {
  Compress: [['rollN', 'yawK', 'rateN'], [], []],
  tuck: [['yawK', 'rateN'], [], []],
  tall: [['rateN'], [], []],
};
/** The sign branches of R2 in a bin: every assignment of + / − to its flagged scales (2^k). */
export function r2Branches(flags: string[]): Param[][] {
  const out: Param[][] = [];
  for (let mask = 0; mask < 1 << flags.length; mask += 1) {
    out.push(r1Params().map((p) => {
      const i = flags.indexOf(p.name);
      return i >= 0 && (mask >> i) & 1 ? { ...p, sign: -1 as const } : p;
    }));
  }
  return out;
}
export const multOfP = (ps: Param[], th: ArrayLike<number>): Mult => Object.fromEntries(ps.map((p, i) => [p.name, p.sign * Math.exp(th[i])]));
/** θ for a start multiplier: |m| projected into the box; a multiplier of the other sign (or 0) goes to the box's low end. */
export function thetaOfP(ps: Param[], m: Mult): number[] {
  return ps.map((p) => {
    const v = (m[p.name] ?? 1) * p.sign;
    const t = v > 0 ? Math.log(v) : p.lo;
    return Math.min(p.hi, Math.max(p.lo, t));
  });
}

// ---------------------------------------------------------------------------------------------------------------
// The residuals: 3.6e's objective, the speed-following response (README §0.3).
// ---------------------------------------------------------------------------------------------------------------
export const N8 = 8;
const BLOCK = W_OPEN * N8;
/**
 * The model's speed-following response at a set: 3.6e's `ltvResp` rule (x[1] = Γ(v₀) e, x[m + 1] = Φ(v_m) x[m], the
 * depth and the rail held at the kick tick's, Φ and Γ linear in the speed between discretisations at the multiples of
 * 0.25 m/s), computed as (1 − f) Φ_lo x + f Φ_hi x instead of building the interpolated matrix (the same arithmetic up to
 * rounding; checked against `ltvResp` in `known.ts`, which reports the largest relative difference).
 */
export function respL(s: FitSet, m: Mult, cache: Map<string, Disc> = new Map()): Float64Array[] {
  const NODE = 0.25;
  const node = (v: number) => { const k = `${v}|${s.depth}|${s.rail}`; let d = cache.get(k); if (!d) { d = disc(v, s.depth, s.rail, m); cache.set(k, d); } return d; };
  const speed = (k: number) => s.kb.args.speed[Math.max(0, Math.min(s.kb.args.speed.length - 1, ARGS_PRE + k))] as number;
  const out: Float64Array[] = [new Float64Array(10)];
  const v0 = speed(0);
  const lo0 = Math.floor(v0 / NODE) * NODE, f0 = (v0 - lo0) / NODE;
  const g0 = node(lo0).gamma;
  let x = new Float64Array(10);
  if (f0 < 1e-12) for (let i = 0; i < 10; i += 1) x[i] = g0[i][s.channel];
  else { const g1 = node(lo0 + NODE).gamma; for (let i = 0; i < 10; i += 1) x[i] = g0[i][s.channel] + f0 * (g1[i][s.channel] - g0[i][s.channel]); }
  for (let k = 1; k <= W_OPEN; k += 1) {
    out.push(x);
    const v = speed(k);
    const lo = Math.floor(v / NODE) * NODE, f = (v - lo) / NODE;
    const a = node(lo).phi;
    const nx = new Float64Array(10);
    if (f < 1e-12) {
      for (let i = 0; i < 10; i += 1) { let sum = 0; const r = a[i]; for (let j = 0; j < 10; j += 1) sum += r[j] * x[j]; nx[i] = sum; }
    } else {
      const b = node(lo + NODE).phi;
      for (let i = 0; i < 10; i += 1) { let sum = 0; const r = a[i], q = b[i]; for (let j = 0; j < 10; j += 1) sum += (r[j] + f * (q[j] - r[j])) * x[j]; nx[i] = sum; }
    }
    x = nx;
  }
  return out;
}
/** 3.6e's own `ltvResp`, for the check of `respL` and for 3.6e's frozen speed-following fits. */
export { ltvResp };
/** The model held at the kick tick (3.6e's registered response), for the references. */
export const respH = (s: FitSet, m: Mult): Float64Array[] => openResp(disc(s.v, s.depth, s.rail, m), s.channel);
/** Which plant a fit runs on: the ten-state `buildPlant` (R1, R2) or the fourteen-state one (R3). */
export const PLANT = { states: 10 as 10 | 14 };
export function residOf(sets: FitSet[], m: Mult, sig: number[][]): Float64Array {
  const r = new Float64Array(sets.length * BLOCK);
  const cache = new Map<string, Disc>();
  sets.forEach((s, i) => {
    const G = PLANT.states === 14 ? respL14(s, m) : respL(s, m, cache);
    const sg = sig[s.channel];
    for (let k = 1; k <= W_OPEN; k += 1) for (let o = 0; o < N8; o += 1) r[i * BLOCK + (k - 1) * N8 + o] = (G[k][o] - s.x[k][o]) / sg[o];
  });
  return r;
}
/** ‖g / σ‖² over the sets (the denominator of the relative residual). */
export function denomOf(sets: FitSet[], sig: number[][]): number {
  let den = 0;
  for (const s of sets) for (let m = 1; m <= W_OPEN; m += 1) for (let o = 0; o < N8; o += 1) den += (s.x[m][o] / sig[s.channel][o]) ** 2;
  return den;
}
export { scalesOf };

// ---------------------------------------------------------------------------------------------------------------
// The box-constrained Levenberg–Marquardt (README §0.3).
// ---------------------------------------------------------------------------------------------------------------
const dot = (a: ArrayLike<number>, b: ArrayLike<number>): number => { let s = 0; for (let i = 0; i < a.length; i += 1) s += a[i] * b[i]; return s; };
const sumsq = (a: ArrayLike<number>): number => dot(a, a);
export type ResidFn = (th: number[]) => Float64Array;
/** Central differences, step 1e-5 in θ (the model is defined outside the box, so a bound needs no one-sided step). */
export function jacobianOf(f: ResidFn, th: number[]): Float64Array[] {
  return th.map((x, j) => {
    const h = 1e-5;
    const tp = th.slice(); tp[j] += h;
    const tm = th.slice(); tm[j] -= h;
    const rp = f(tp), rm = f(tm);
    const col = new Float64Array(rp.length);
    for (let i = 0; i < rp.length; i += 1) col[i] = (rp[i] - rm[i]) / (2 * h);
    return col;
  });
}
const clampTo = (th: number[], lo: number[], hi: number[]) => th.map((x, i) => Math.min(hi[i], Math.max(lo[i], x)));
const AT_EPS = 1e-9;
/** The parameters a step would push out of the box (at a bound, the gradient pointing outward): held for the step. */
function activeSet(th: number[], g: number[], lo: number[], hi: number[]): boolean[] {
  return th.map((x, i) => (x <= lo[i] + AT_EPS && g[i] > 0) || (x >= hi[i] - AT_EPS && g[i] < 0));
}
export interface PlmResult { theta: number[]; cost: number; cost0: number; iters: number; converged: boolean; lambda: number }
/**
 * Levenberg–Marquardt on the box lo ≤ θ ≤ hi: at each iteration the parameters at a bound whose gradient points out
 * are held, the damped Gauss–Newton step is solved on the rest, and the new point is projected onto the box; a step is
 * taken only if it lowers the cost. Stops at a relative cost change below `tol` (1e-10), when no damping up to 1e14
 * finds a lower cost, or at `maxIter` (200).
 */
export function plm(f: ResidFn, th0: number[], lo: number[], hi: number[], opts: { maxIter?: number; tol?: number } = {}): PlmResult {
  const maxIter = opts.maxIter ?? 200, tol = opts.tol ?? 1e-10;
  let th = clampTo(th0, lo, hi);
  let r = f(th);
  let cost = sumsq(r);
  const cost0 = cost;
  let lambda = 1e-3;
  let it = 0, converged = false;
  for (; it < maxIter; it += 1) {
    const J = jacobianOf(f, th);
    const p = th.length;
    const A = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => dot(J[i], J[j])));
    const g = J.map((c) => dot(c, r));
    const act = activeSet(th, g, lo, hi);
    const free = act.map((a, i) => (a ? -1 : i)).filter((i) => i >= 0);
    if (!free.length) { converged = true; break; }
    let accepted = false;
    while (lambda < 1e14) {
      const M = free.map((i) => free.map((j) => (i === j ? A[i][j] + lambda * Math.max(A[i][i], 1e-12) : A[i][j])));
      const st = solve(M, free.map((i) => -g[i]));
      const tn = th.slice();
      free.forEach((i, q) => { tn[i] += st[q]; });
      const tc = clampTo(tn, lo, hi);
      const rn = f(tc);
      const cn = sumsq(rn);
      if (Number.isFinite(cn) && cn < cost) {
        const rel = (cost - cn) / cost;
        th = tc; r = rn; cost = cn; lambda = Math.max(1e-9, lambda / 3); accepted = true;
        if (rel < tol) converged = true;
        break;
      }
      lambda *= 4;
    }
    if (!accepted) { converged = true; break; }
    if (converged) break;
  }
  return { theta: th, cost, cost0, iters: it + 1, converged, lambda };
}

export interface BoundedFit {
  params: Param[]; theta: number[]; mult: Mult; cost: number; cost0: number; iters: number; converged: boolean;
  relResidual: number; start: number; startCosts: number[]; branch?: string;
}
/** The fit of one parameter vector on the sets from each start; the lowest cost is kept. */
export function fitBounded(sets: FitSet[], ps: Param[], sig: number[][], starts: Mult[], opts: { maxIter?: number } = {}): BoundedFit {
  const f: ResidFn = (th) => residOf(sets, multOfP(ps, th), sig);
  const lo = ps.map((p) => p.lo), hi = ps.map((p) => p.hi);
  const den = denomOf(sets, sig);
  let best: BoundedFit | undefined;
  const costs: number[] = [];
  starts.forEach((st, k) => {
    const r = plm(f, thetaOfP(ps, st), lo, hi, opts);
    costs.push(r.cost);
    if (!best || r.cost < best.cost) best = { params: ps, theta: r.theta, mult: multOfP(ps, r.theta), cost: r.cost, cost0: r.cost0, iters: r.iters, converged: r.converged, relResidual: Math.sqrt(r.cost / den), start: k, startCosts: [] };
  });
  best!.startCosts = costs;
  return best!;
}

// ---------------------------------------------------------------------------------------------------------------
// Uncertainty and conditioning (README §0.3).
// ---------------------------------------------------------------------------------------------------------------
/**
 * min ½ δᵀAδ + gᵀδ on lo ≤ δ ≤ hi (A symmetric, positive semi-definite): projected Newton with an active set, at
 * most 60 rounds; a ridge of 1e-12 trace keeps a singular A solvable.
 */
export function boxQP(A: number[][], g: number[], lo: number[], hi: number[]): number[] {
  const p = g.length;
  let tr = 0;
  for (let i = 0; i < p; i += 1) tr += A[i][i];
  const ridge = 1e-12 * Math.max(tr, 1e-300);
  let d = new Array<number>(p).fill(0);
  let fixed = new Array<boolean>(p).fill(false);
  for (let round = 0; round < 60; round += 1) {
    const grad = g.map((gi, i) => gi + A[i].reduce((s, a, j) => s + a * d[j], 0));
    const act = d.map((x, i) => (x <= lo[i] + 1e-14 && grad[i] > 0) || (x >= hi[i] - 1e-14 && grad[i] < 0));
    const free = act.map((a, i) => (a ? -1 : i)).filter((i) => i >= 0);
    const same = act.every((a, i) => a === fixed[i]);
    if (round > 0 && same) break;
    fixed = act;
    if (!free.length) break;
    // Solve on the free set with the others at their current (bound) values.
    const M = free.map((i) => free.map((j) => A[i][j] + (i === j ? ridge : 0)));
    const rhs = free.map((i) => -(g[i] + A[i].reduce((s, a, j) => s + (fixed[j] ? a * d[j] : 0), 0)));
    const x = solve(M, rhs);
    const nd = d.slice();
    free.forEach((i, q) => { nd[i] = x[q]; });
    d = nd.map((v, i) => Math.min(hi[i], Math.max(lo[i], v)));
  }
  return d;
}
export interface Uncertainty { cond: number; singular: number[]; atBound: { name: string; side: 'low' | 'high' }[]; weakest: { value: number; loads: [string, number][] }[]; boot: { lo: number[]; hi: number[]; median: number[] } }
export function uncertaintyOf(sets: FitSet[], fit: BoundedFit, sig: number[][], resamples = 30, seed = 36): Uncertainty {
  const ps = fit.params;
  const f: ResidFn = (th) => residOf(sets, multOfP(ps, th), sig);
  const r = f(fit.theta);
  const J = jacobianOf(f, fit.theta);
  const p = ps.length;
  const g = J.map((c) => dot(c, r));
  const lo = ps.map((q) => q.lo), hi = ps.map((q) => q.hi);
  // Which bounds bind: at the bound with the gradient pushing outward.
  const atBound = ps.map((q, i) => ({ q, i })).filter(({ i }) => (fit.theta[i] <= lo[i] + AT_EPS && g[i] > 0) || (fit.theta[i] >= hi[i] - AT_EPS && g[i] < 0))
    .map(({ q, i }) => ({ name: q.name, side: (fit.theta[i] <= lo[i] + AT_EPS ? 'low' : 'high') as 'low' | 'high' }));
  const boundIdx = new Set(atBound.map((b) => ps.findIndex((q) => q.name === b.name)));
  // The scaled Jacobian's conditioning over the parameters not at a bound.
  const live = ps.map((_, i) => i).filter((i) => !boundIdx.has(i));
  const norms = J.map((c) => Math.sqrt(sumsq(c)) || 1);
  const As = live.map((i) => live.map((j) => dot(J[i], J[j]) / (norms[i] * norms[j])));
  const eig = live.length ? symEig(As) : { values: [], vectors: [] };
  const singular = eig.values.map((x) => Math.sqrt(Math.max(0, x)));
  const cond = singular.length ? singular[singular.length - 1] / Math.max(singular[0], 1e-300) : Number.NaN;
  const weakest = [0, 1].filter((k) => k < live.length).map((k) => ({ value: singular[k], loads: live.map((i, q) => [ps[i].name, eig.vectors[q][k]] as [string, number]).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 4) }));
  // The set-block bootstrap: per resample, one Gauss–Newton step from the fit on the resampled sets, solved on the box.
  const L = BLOCK;
  const blocks = sets.map((_, s) => ({ J: J.map((c) => c.subarray(s * L, (s + 1) * L)), r: r.subarray(s * L, (s + 1) * L) }));
  let st = seed >>> 0;
  const rnd = () => { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; };
  const draws: number[][] = [];
  for (let b = 0; b < resamples; b += 1) {
    const Ab = Array.from({ length: p }, () => new Array<number>(p).fill(0));
    const gb = new Array<number>(p).fill(0);
    for (let k = 0; k < sets.length; k += 1) {
      const blk = blocks[Math.floor(rnd() * sets.length)];
      for (let i = 0; i < p; i += 1) { gb[i] += dot(blk.J[i], blk.r); for (let j = 0; j < p; j += 1) Ab[i][j] += dot(blk.J[i], blk.J[j]); }
    }
    const step = boxQP(Ab, gb, lo.map((x, i) => x - fit.theta[i]), hi.map((x, i) => x - fit.theta[i]));
    draws.push(fit.theta.map((x, i) => x + step[i]));
  }
  const md = draws.map((th) => ps.map((q, i) => q.sign * Math.exp(th[i])));
  const qtl = (i: number, pr: number) => { const s = md.map((d) => d[i]).sort((x, y) => x - y); const ix = (s.length - 1) * pr; const l0 = Math.floor(ix); return s[l0] + (s[Math.min(s.length - 1, l0 + 1)] - s[l0]) * (ix - l0); };
  return { cond, singular, atBound, weakest, boot: { lo: ps.map((_, i) => qtl(i, 0.05)), hi: ps.map((_, i) => qtl(i, 0.95)), median: ps.map((_, i) => qtl(i, 0.5)) } };
}

// ---------------------------------------------------------------------------------------------------------------
// R3: the 14-state plant (README §0.2).
// ---------------------------------------------------------------------------------------------------------------
/** `buildPlant` with the board's heave and pitch carried (`plantAt`'s `sink`, 3.2p's `heaveSense` plant): 14 states. */
export function buildPlant14(v: number, depth: number, rail: number, m: Mult): Disc {
  const st = stanceAt(depth, true);
  const bi = boardInertiaAt(v);
  const scales = WATER.map((k) => m[k] ?? 1);
  const J = bodyInertiaAt(73, depth, st.height, true) * (m.J ?? 1);
  const { y, t } = plantAt(v, depth, {
    rail, sink: true, body: J, plantFloor: 6, stanceDeep: true, scales, rollInertia: bi.roll * (m.Ix ?? 1), yawInertia: bi.yaw * (m.Iz ?? 1),
    twistStiffness: TWIST_STIFFNESS * (m.kt ?? 1), twistDamping: TWIST_DAMPING * (m.ct ?? 1),
  });
  if (m.lower !== undefined) y.riderYawInertia *= m.lower;
  if (m.upper !== undefined) t.inertia *= m.upper;
  const { a, b } = continuousPlant(y, t);
  return discretise(a, b, 1 / 60);
}
/**
 * The 14-state plant's coupling from the heave and pitch block into the ten states the twins measure: the largest
 * |A[i][j]|, i < 10 ≤ j, of the continuous plant. If it is 0 the ten states' response cannot depend on the block at all
 * (the block is driven by the ten but does not drive them), so R3's eight mechanical states are R1's exactly, up to the
 * rounding of the larger matrix exponential.
 */
export function coupling14(v: number, depth: number, rail: number, m: Mult): number {
  const st = stanceAt(depth, true);
  const bi = boardInertiaAt(v);
  const { y, t } = plantAt(v, depth, {
    rail, sink: true, body: bodyInertiaAt(73, depth, st.height, true) * (m.J ?? 1), plantFloor: 6, stanceDeep: true, scales: WATER.map((k) => m[k] ?? 1),
    rollInertia: bi.roll * (m.Ix ?? 1), yawInertia: bi.yaw * (m.Iz ?? 1), twistStiffness: TWIST_STIFFNESS * (m.kt ?? 1), twistDamping: TWIST_DAMPING * (m.ct ?? 1),
  });
  const { a } = continuousPlant(y, t);
  let mx = 0;
  for (let i = 0; i < 10; i += 1) for (let j = 10; j < a.length; j += 1) mx = Math.max(mx, Math.abs(a[i][j]));
  return a.length === 14 ? mx : Number.NaN;
}
/** R3's identity rule (README §0.2): no coupling (exactly 0) and the responses within 1e-9 of R1's, relative. */
export const R3_IDENTITY_TOL = 1e-9;
/** The 14-state plant's speed-following response at a set (the same rule as `ltvResp`, its own discretisations). */
export function respL14(s: FitSet, m: Mult): Float64Array[] {
  const NODE = 0.25;
  const cache = new Map<number, Disc>();
  const node = (v: number) => { let d = cache.get(v); if (!d) { d = buildPlant14(v, s.depth, s.rail, m); cache.set(v, d); } return d; };
  const at = (v: number): Disc => {
    const lo = Math.floor(v / NODE) * NODE, hi = lo + NODE;
    const fr = (v - lo) / NODE;
    if (fr < 1e-12) return node(lo);
    const a = node(lo), b = node(hi);
    return { phi: a.phi.map((row, i) => row.map((x, j) => x + fr * (b.phi[i][j] - x))), gamma: a.gamma.map((row, i) => row.map((x, j) => x + fr * (b.gamma[i][j] - x))) };
  };
  const speed = (k: number) => s.kb.args.speed[Math.max(0, Math.min(s.kb.args.speed.length - 1, ARGS_PRE + k))] as number;
  const n = at(speed(0)).phi.length;
  const out: Float64Array[] = [new Float64Array(n)];
  let x = Float64Array.from(at(speed(0)).gamma.map((row) => row[s.channel]));
  for (let k = 1; k <= W_OPEN; k += 1) {
    out.push(x);
    const d = at(speed(k));
    const nx = new Float64Array(n);
    for (let i = 0; i < n; i += 1) { let sum = 0; const r = d.phi[i]; for (let j = 0; j < n; j += 1) sum += r[j] * x[j]; nx[i] = sum; }
    x = nx;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Small helpers.
// ---------------------------------------------------------------------------------------------------------------
export const median = (xs: number[]): number => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); if (!s.length) return Number.NaN; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const quantile = (xs: number[], p: number): number => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); if (!s.length) return Number.NaN; const i = (s.length - 1) * p; const lo = Math.floor(i); return s[lo] + (s[Math.min(s.length - 1, lo + 1)] - s[lo]) * (i - lo); };
export const fmt = (x: number, n = 3): string => (Number.isFinite(x) ? (Math.abs(x) >= 1e4 || (Math.abs(x) < 1e-3 && x !== 0) ? x.toExponential(2) : x.toFixed(n)) : '—');
export const LABEL: Record<string, string> = { 'compress:straight': 'Compress', 'crouch:straight': 'tuck', 'none:straight': 'tall' };
export const STANCE_SCRIPTS: [string, string][] = [['compress:straight', 'Compress'], ['crouch:straight', 'tuck'], ['none:straight', 'tall']];
/** 3.6e's bins (its fitting set's terciles), used unchanged (README §0.3). */
export const EDGES: Record<string, [number, number]> = { Compress: [8.7, 10.1], tuck: [8.5, 10], tall: [9.2, 10.4] };
export const binName = (e: [number, number], b: number): string => (b === 0 ? `[4, ${e[0]})` : b === 1 ? `[${e[0]}, ${e[1]})` : `[${e[1]}, ∞)`);
