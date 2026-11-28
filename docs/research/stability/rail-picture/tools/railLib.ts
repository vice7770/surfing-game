/**
 * **3.6q's library: the rail-fitted picture** (README §0.6–§0.8). R1's bounded structure (3.6n) with each of the
 * water's twelve scales changing with the rail, log-linearly from R1's frozen rail-0 value to a value at 12°, held
 * beyond 12°; the inertias held at 1 and the twist's kt and ct at R1's values at every rail. The model's response
 * follows the speed and the rail of the base's own ticks (3.6n's `respL` with the rail added: Φ and Γ bilinear between
 * discretisations at multiples of 0.25 m/s and 0.5°; with the rail constant at a node it is `respL`'s arithmetic). The
 * residual runs over each set's own window m = 1 … W_s. One library, read by the known-plant control, the fit, the
 * held-out reader and the design check.
 */
import { ARGS_PRE, WATER, disc, solve, symEig, type Disc, type FitSet, type Mult } from '../../board-fit/fitLib';
import { WATER_BOX, boxQP, median, plm, quantile, type Param, type ResidFn } from '../../physical-refit/refitLib';

export const D = 180 / Math.PI;
export const RAIL_REF = 12 / D;
export const RAIL_NODE = 0.5 / D;
export const SPEED_NODE = 0.25;
export const N8 = 8;

/** A set as this round reads it: 3.6e's fit set with its own window W (ticks). */
export type RSet = FitSet & { w: number; stance: string; dir: string; railDeg: number; bin: number };

/** The multiplier at a rail: R1's m0 at 0, the fitted m12 at 12° and beyond, log-linear between (the sign is m0's). */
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
export type PicAt = (rail: number) => Mult;

const argAt = (s: FitSet, key: 'speed' | 'rail', k: number) => { const a = s.kb.args[key]; return a[Math.max(0, Math.min(a.length - 1, ARGS_PRE + k))] as number; };
/**
 * The model's response at a set following the speed and the rail: x[1] = Γ(v₀, r₀) e, x[m + 1] = Φ(v_m, r_m) x[m] for
 * m = 1 … w, the depth held at the kick tick's; Φ, Γ bilinear between the nodes (speed 0.25 m/s, rail 0.5°), each node
 * discretised at its own rail's multipliers. With the rail at a node through the window it is 3.6n's `respL`.
 */
export function respR(s: FitSet, pic: PicAt, w: number, cache: Map<string, Disc> = new Map()): Float64Array[] {
  const node = (v: number, r: number) => { const k = `${v}|${r}|${s.depth}`; let d = cache.get(k); if (!d) { d = disc(v, s.depth, r, pic(r)); cache.set(k, d); } return d; };
  // A value within 1e-9 of a node is that node (12° is the 24th rail node; the floor of 12° / 0.5° may fall a rounding short).
  const split = (x: number, h: number) => { const q = x / h, n = Math.round(q); if (Math.abs(q - n) < 1e-9 && h === RAIL_NODE) return { lo: n * h, f: 0 }; const lo = Math.floor(q) * h; const f = (x - lo) / h; return f < 1e-12 ? { lo, f: 0 } : { lo, f }; };
  const gammaAt = (v: number, r: number) => {
    const sv = split(v, SPEED_NODE), sr = split(Math.abs(r), RAIL_NODE);
    const col = (d: Disc) => d.gamma.map((row) => row[s.channel]);
    const blendV = (rr: number) => { const g0 = col(node(sv.lo, rr)); if (sv.f === 0) return g0; const g1 = col(node(sv.lo + SPEED_NODE, rr)); return g0.map((x, i) => x + sv.f * (g1[i] - x)); };
    const a = blendV(sr.lo);
    if (sr.f === 0) return Float64Array.from(a);
    const b = blendV(sr.lo + RAIL_NODE);
    return Float64Array.from(a.map((x, i) => x + sr.f * (b[i] - x)));
  };
  const out: Float64Array[] = [new Float64Array(10)];
  let x: Float64Array = gammaAt(argAt(s, 'speed', 0), argAt(s, 'rail', 0));
  for (let k = 1; k <= w; k += 1) {
    out.push(x);
    const v = argAt(s, 'speed', k), r = Math.abs(argAt(s, 'rail', k));
    const sv = split(v, SPEED_NODE), sr = split(r, RAIL_NODE);
    const step = (rr: number): Float64Array => {
      const a = node(sv.lo, rr).phi;
      const nx = new Float64Array(10);
      if (sv.f === 0) { for (let i = 0; i < 10; i += 1) { let sum = 0; const q = a[i]; for (let j = 0; j < 10; j += 1) sum += q[j] * x[j]; nx[i] = sum; } }
      else { const b = node(sv.lo + SPEED_NODE, rr).phi; for (let i = 0; i < 10; i += 1) { let sum = 0; const q = a[i], p = b[i]; for (let j = 0; j < 10; j += 1) sum += (q[j] + sv.f * (p[j] - q[j])) * x[j]; nx[i] = sum; } }
      return nx;
    };
    const n0 = step(sr.lo);
    if (sr.f === 0) x = n0;
    else { const n1 = step(sr.lo + RAIL_NODE); x = n0.map((y, i) => y + sr.f * (n1[i] - y)); }
  }
  return out;
}
/** The exact time-varying response (the known plant's twin): each tick's own speed and rail, no interpolation. */
export function respExact(s: FitSet, pic: PicAt, w: number): Float64Array[] {
  const at = (k: number) => { const r = Math.abs(argAt(s, 'rail', k)); return disc(argAt(s, 'speed', k), s.depth, r, pic(r)); };
  const out: Float64Array[] = [new Float64Array(10)];
  let x = Float64Array.from(at(0).gamma.map((row) => row[s.channel]));
  for (let k = 1; k <= w; k += 1) {
    out.push(x);
    const p = at(k).phi;
    const nx = new Float64Array(10);
    for (let i = 0; i < 10; i += 1) { let sum = 0; for (let j = 0; j < 10; j += 1) sum += p[i][j] * x[j]; nx[i] = sum; }
    x = nx;
  }
  return out;
}

/**
 * **Amendment 1 (README §0.14):** the model's response every reader and the fit use is `respExact` — the plant
 * discretised at each tick's own speed and rail — in place of `respR`'s interpolation between nodes, which missed the
 * known plant by 1–5 % at 4–5 m/s on the rail. `respR` is kept for the record (the control reports their difference).
 */
export const resp = (s: FitSet, pic: PicAt, w: number): Float64Array[] => respExact(s, pic, w);

/** σ[ch][o]: the RMS of the measured responses of state o on channel ch over the sets and each set's m = 1 … W_s. */
export function sigmaOf(sets: RSet[]): number[][] {
  const out = [new Array<number>(N8).fill(0), new Array<number>(N8).fill(0)];
  const n = [0, 0];
  for (const s of sets) { for (let m = 1; m <= s.w; m += 1) for (let o = 0; o < N8; o += 1) out[s.channel][o] += s.x[m][o] ** 2; n[s.channel] += s.w; }
  return out.map((row, ch) => row.map((v) => (n[ch] > 0 ? Math.sqrt(v / n[ch]) : 1) || 1));
}
/** e = ‖(G − g)/σ‖ / ‖g/σ‖ over the eight states and m = 1 … W_s (3.6e's `predErr` on the set's own window). */
export function errOf(s: RSet, G: Float64Array[], sig: number[][]): number {
  let num = 0, den = 0;
  const sg = sig[s.channel];
  for (let k = 1; k <= s.w; k += 1) for (let o = 0; o < N8; o += 1) { num += ((G[k][o] - s.x[k][o]) / sg[o]) ** 2; den += (s.x[k][o] / sg[o]) ** 2; }
  return Math.sqrt(num / den);
}

/** A fit group: sets of one or more bins sharing one m12; each set carries its own bin's m0. */
export interface Group { sets: RSet[]; m0Of: (s: RSet) => Mult; label?: string }
/** The twelve free parameters at 12°: θ = ln |m12| in [ln 0.25, ln 4], the sign of R1's rail-0 value. */
export function railParams(m0: Mult, free: string[] = WATER): Param[] {
  return free.map((name) => ({ name, lo: WATER_BOX[0], hi: WATER_BOX[1], sign: (Math.sign(m0[name] ?? 1) || 1) as 1 | -1 }));
}
export const m12Of = (ps: Param[], th: ArrayLike<number>, held: Mult = {}): Mult => ({ ...held, ...Object.fromEntries(ps.map((p, i) => [p.name, p.sign * Math.exp(th[i])])) });
export function offsetsOf(sets: RSet[]): number[] { const o = [0]; for (const s of sets) o.push(o[o.length - 1] + s.w * N8); return o; }
/** The residuals of a group at m12 (θ), σ given; `heldM12` carries the parameters held (at their m0 value). */
export function residR(g: Group, ps: Param[], th: ArrayLike<number>, sig: number[][], heldM12: Mult = {}): Float64Array {
  const off = offsetsOf(g.sets);
  const r = new Float64Array(off[off.length - 1]);
  const m12 = m12Of(ps, th, heldM12);
  const caches = new Map<Mult, Map<string, Disc>>();
  g.sets.forEach((s, i) => {
    const m0 = g.m0Of(s);
    let cache = caches.get(m0);
    if (!cache) { cache = new Map(); caches.set(m0, cache); }
    void cache;
    const G = resp(s, (rail) => multAtRail(m0, m12, rail), s.w);
    const sg = sig[s.channel];
    for (let k = 1; k <= s.w; k += 1) for (let o = 0; o < N8; o += 1) r[off[i] + (k - 1) * N8 + o] = (G[k][o] - s.x[k][o]) / sg[o];
  });
  return r;
}
export function denomR(sets: RSet[], sig: number[][]): number {
  let den = 0;
  for (const s of sets) for (let m = 1; m <= s.w; m += 1) for (let o = 0; o < N8; o += 1) den += (s.x[m][o] / sig[s.channel][o]) ** 2;
  return den;
}
const dot = (a: ArrayLike<number>, b: ArrayLike<number>): number => { let s = 0; for (let i = 0; i < a.length; i += 1) s += a[i] * b[i]; return s; };
const sumsq = (a: ArrayLike<number>): number => dot(a, a);
export interface RailFit { params: Param[]; theta: number[]; m12: Mult; cost: number; cost0: number; iters: number; converged: boolean; relResidual: number; relResidual0: number; start: number; startCosts: number[]; seconds: number }
/** The box-constrained LM (3.6n's `plm`) from each start; the lowest cost kept. */
export function fitRail(g: Group, ps: Param[], sig: number[][], starts: Mult[], heldM12: Mult = {}, opts: { maxIter?: number } = {}): RailFit {
  const t0 = Date.now();
  const f: ResidFn = (th) => residR(g, ps, th, sig, heldM12);
  const lo = ps.map((p) => p.lo), hi = ps.map((p) => p.hi);
  const den = denomR(g.sets, sig);
  let best: RailFit | undefined;
  const costs: number[] = [];
  starts.forEach((st, k) => {
    const th0 = ps.map((p) => { const v = (st[p.name] ?? 1) * p.sign; return Math.min(p.hi, Math.max(p.lo, v > 0 ? Math.log(v) : p.lo)); });
    const r = plm(f, th0, lo, hi, opts);
    costs.push(r.cost);
    if (!best || r.cost < best.cost) best = { params: ps, theta: r.theta, m12: m12Of(ps, r.theta, heldM12), cost: r.cost, cost0: r.cost0, iters: r.iters, converged: r.converged, relResidual: Math.sqrt(r.cost / den), relResidual0: Math.sqrt(r.cost0 / den), start: k, startCosts: [], seconds: 0 };
  });
  best!.startCosts = costs;
  best!.seconds = (Date.now() - t0) / 1000;
  return best!;
}
export interface RailUnc { cond: number; atBound: { name: string; side: 'low' | 'high' }[]; weakest: { value: number; loads: [string, number][] }[]; boot: { lo: number[]; hi: number[]; median: number[] } }
/** 3.6n's `uncertaintyOf` on variable windows: binding bounds, the scaled conditioning, the set-block one-step bootstrap. */
export function uncertaintyR(g: Group, fit: RailFit, sig: number[][], heldM12: Mult = {}, resamples = 30, seed = 36): RailUnc {
  const ps = fit.params;
  const f: ResidFn = (th) => residR(g, ps, th, sig, heldM12);
  const r = f(fit.theta);
  const J = ps.map((_, j) => { const h = 1e-5; const tp = fit.theta.slice(); tp[j] += h; const tm = fit.theta.slice(); tm[j] -= h; const a = f(tp), b = f(tm); const c = new Float64Array(a.length); for (let i = 0; i < a.length; i += 1) c[i] = (a[i] - b[i]) / (2 * h); return c; });
  const p = ps.length;
  const grad = J.map((c) => dot(c, r));
  const lo = ps.map((q) => q.lo), hi = ps.map((q) => q.hi);
  const EPS = 1e-9;
  const atBound = ps.map((q, i) => ({ q, i })).filter(({ i }) => (fit.theta[i] <= lo[i] + EPS && grad[i] > 0) || (fit.theta[i] >= hi[i] - EPS && grad[i] < 0))
    .map(({ q, i }) => ({ name: q.name, side: (fit.theta[i] <= lo[i] + EPS ? 'low' : 'high') as 'low' | 'high' }));
  const bound = new Set(atBound.map((b) => ps.findIndex((q) => q.name === b.name)));
  const live = ps.map((_, i) => i).filter((i) => !bound.has(i));
  const norms = J.map((c) => Math.sqrt(sumsq(c)) || 1);
  const As = live.map((i) => live.map((j) => dot(J[i], J[j]) / (norms[i] * norms[j])));
  const eig = live.length ? symEig(As) : { values: [], vectors: [] };
  const sv = eig.values.map((x) => Math.sqrt(Math.max(0, x)));
  const cond = sv.length ? sv[sv.length - 1] / Math.max(sv[0], 1e-300) : Number.NaN;
  const weakest = [0, 1].filter((k) => k < live.length).map((k) => ({ value: sv[k], loads: live.map((i, q) => [ps[i].name, eig.vectors[q][k]] as [string, number]).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 4) }));
  const off = offsetsOf(g.sets);
  const blocks = g.sets.map((_, s) => ({ J: J.map((c) => c.subarray(off[s], off[s + 1])), r: r.subarray(off[s], off[s + 1]) }));
  let st = seed >>> 0;
  const rnd = () => { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; };
  const draws: number[][] = [];
  for (let b = 0; b < resamples; b += 1) {
    const Ab = Array.from({ length: p }, () => new Array<number>(p).fill(0));
    const gb = new Array<number>(p).fill(0);
    for (let k = 0; k < g.sets.length; k += 1) {
      const blk = blocks[Math.floor(rnd() * g.sets.length)];
      for (let i = 0; i < p; i += 1) { gb[i] += dot(blk.J[i], blk.r); for (let j = 0; j < p; j += 1) Ab[i][j] += dot(blk.J[i], blk.J[j]); }
    }
    const stp = boxQP(Ab, gb, lo.map((x, i) => x - fit.theta[i]), hi.map((x, i) => x - fit.theta[i]));
    draws.push(fit.theta.map((x, i) => x + stp[i]));
  }
  const md = draws.map((th) => ps.map((q, i) => q.sign * Math.exp(th[i])));
  const col = (i: number) => md.map((d) => d[i]);
  return { cond, atBound, weakest, boot: { lo: ps.map((_, i) => quantile(col(i), 0.05)), hi: ps.map((_, i) => quantile(col(i), 0.95)), median: ps.map((_, i) => median(col(i))) } };
}
export { median, quantile, solve };
