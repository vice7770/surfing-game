/**
 * **3.6v's estimators of the closed loop's growth** (README §0.4), read by both the known plant (`known.ts`) and the
 * game's twins (`read.ts`), so the known-plant control tests the very code that reads the game.
 *
 * Every estimator takes a set's response per unit model-sign command over m = 1 … W (W = 20 ticks), on the channels it
 * names, and returns a growth rate λ (per second; > 0 grows) with, where it reads an oscillation, its ζ.
 */
import { eigenvalues } from '../../../../../src/physics/rollModel';

export const STEP = 1 / 60;
/** Least squares by Householder QR: min ‖A x − b‖, A m × n (m ≥ n). Returns x and the residual norm. */
export function lstsq(A: number[][], b: number[]): { x: number[]; res: number; rank: number } {
  const m = A.length, n = A[0].length;
  const a = A.map((r) => r.slice());
  const y = b.slice();
  const diag: number[] = [];
  for (let k = 0; k < n; k += 1) {
    let s = 0;
    for (let i = k; i < m; i += 1) s += a[i][k] * a[i][k];
    const nrm = Math.sqrt(s);
    if (nrm === 0) { diag.push(0); continue; }
    const alpha = a[k][k] > 0 ? -nrm : nrm;
    const v = new Array<number>(m).fill(0);
    for (let i = k; i < m; i += 1) v[i] = a[i][k];
    v[k] -= alpha;
    let vv = 0;
    for (let i = k; i < m; i += 1) vv += v[i] * v[i];
    if (vv === 0) { diag.push(alpha); continue; }
    for (let j = k; j < n; j += 1) {
      let d = 0;
      for (let i = k; i < m; i += 1) d += v[i] * a[i][j];
      const f = (2 * d) / vv;
      for (let i = k; i < m; i += 1) a[i][j] -= f * v[i];
    }
    let d = 0;
    for (let i = k; i < m; i += 1) d += v[i] * y[i];
    const f = (2 * d) / vv;
    for (let i = k; i < m; i += 1) y[i] -= f * v[i];
    diag.push(a[k][k]);
  }
  const big = Math.max(...diag.map(Math.abs));
  const x = new Array<number>(n).fill(0);
  let rank = 0;
  for (let k = n - 1; k >= 0; k -= 1) {
    if (Math.abs(a[k][k]) <= 1e-12 * big) { x[k] = 0; continue; }
    rank += 1;
    let s = y[k];
    for (let j = k + 1; j < n; j += 1) s -= a[k][j] * x[j];
    x[k] = s / a[k][k];
  }
  let res = 0;
  for (let i = n; i < m; i += 1) res += y[i] * y[i];
  return { x, res: Math.sqrt(res), rank };
}

export interface Pole { lambda: number; f: number; zeta: number; share: number; z: { re: number; im: number } }
/**
 * **Shared-pole Prony** over several signals (each x_c[m], m = from … to, already scaled): one linear prediction of
 * order p fitted by least squares over every signal together; its poles (the companion matrix's eigenvalues); each
 * pole's (or pair's) part of every signal by least squares; its share of the energy summed over the signals.
 */
export function pronyShared(xs: ArrayLike<number>[], p: number, from: number, to: number): Pole[] {
  const A: number[][] = [], b: number[] = [];
  for (const x of xs) for (let m = from + p; m <= to; m += 1) { A.push(Array.from({ length: p }, (_, i) => x[m - 1 - i])); b.push(x[m]); }
  if (A.length < p) return [];
  const a = lstsq(A, b).x;
  const C = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => (i === 0 ? a[j] : i - 1 === j ? 1 : 0)));
  const zs = eigenvalues(C, { balance: true, maxIterations: 400 });
  const reps = zs.filter((q) => q.im > 1e-12 || Math.abs(q.im) <= 1e-12);
  const cols: { k: number; f: (m: number) => number }[] = [];
  reps.forEach((q, k) => {
    const rad = Math.hypot(q.re, q.im), th = Math.atan2(q.im, q.re);
    if (Math.abs(q.im) <= 1e-12) cols.push({ k, f: (m) => (q.re < 0 && m % 2 === 1 ? -1 : 1) * Math.abs(q.re) ** m });
    else { cols.push({ k, f: (m) => rad ** m * Math.cos(th * m) }); cols.push({ k, f: (m) => rad ** m * Math.sin(th * m) }); }
  });
  const energy = new Array<number>(reps.length).fill(0);
  for (const x of xs) {
    const B: number[][] = [], y: number[] = [];
    for (let m = from; m <= to; m += 1) { B.push(cols.map((c) => c.f(m - from))); y.push(x[m]); }
    const coef = lstsq(B, y).x;
    for (let m = from; m <= to; m += 1) {
      const part = new Array<number>(reps.length).fill(0);
      cols.forEach((c, i) => { part[c.k] += coef[i] * c.f(m - from); });
      for (let k = 0; k < reps.length; k += 1) energy[k] += part[k] * part[k];
    }
  }
  const total = energy.reduce((s, e) => s + e, 0);
  return reps.map((q, k) => {
    const rad = Math.hypot(q.re, q.im);
    const re = Math.log(Math.max(rad, 1e-300)) / STEP, im = Math.atan2(q.im, q.re) / STEP;
    return { lambda: re, f: im / (2 * Math.PI), zeta: im > 0 ? -re / Math.hypot(re, im) : (re > 0 ? -1 : 1), share: total > 0 ? energy[k] / total : 0, z: q };
  }).sort((u, v) => v.share - u.share);
}

/** Scale a signal to unit RMS over m = from … to (zero stays zero). */
export function unit(x: ArrayLike<number>, from: number, to: number): Float64Array {
  let s = 0;
  for (let m = from; m <= to; m += 1) s += x[m] * x[m];
  const r = Math.sqrt(s / (to - from + 1));
  const out = new Float64Array(x.length);
  for (let m = 0; m < x.length; m += 1) out[m] = r > 0 ? x[m] / r : 0;
  return out;
}

/**
 * **A dominant real exponential beside one damped swing**, fitted jointly on the signals: x_c[m] ≈ a_c e^{λ t} +
 * e^{−σ t}(b_c cos ω t + c_c sin ω t), t = (m − from) h, over m = from … to; λ, σ and f on a grid (λ −12 … +6 /s by
 * 0.1, σ −4 … 30 /s by 0.5, f 0.8 … 5 Hz by 0.1), linear in the amplitudes; the least residual kept.
 */
export function realPlusSwing(xs: ArrayLike<number>[], from: number, to: number): { lambda: number; sigma: number; f: number; zeta: number; rel: number } {
  const n = to - from + 1;
  const g = gridOf(n);
  let tot = 0;
  const proj = xs.map((x) => {
    let xx = 0;
    for (let i = 0; i < n; i += 1) xx += x[from + i] * x[from + i];
    tot += xx;
    const dot = (u: Float64Array) => { let q = 0; for (let i = 0; i < n; i += 1) q += u[i] * x[from + i]; return q; };
    return { xx, re: g.e.map(dot), rc: g.sw.map((w) => dot(w.c)), rs: g.sw.map((w) => dot(w.s)) };
  });
  let best = Infinity, bi = -1, bj = -1;
  const nw = g.sw.length;
  for (let i = 0; i < g.lams.length; i += 1) for (let j = 0; j < nw; j += 1) {
    const k = 6 * (i * nw + j);
    const q = g.inv;
    if (!Number.isFinite(q[k])) continue;
    let res = 0;
    for (const p of proj) {
      const a0 = p.re[i], a1 = p.rc[j], a2 = p.rs[j];
      const fit = q[k] * a0 * a0 + q[k + 3] * a1 * a1 + q[k + 5] * a2 * a2 + 2 * (q[k + 1] * a0 * a1 + q[k + 2] * a0 * a2 + q[k + 4] * a1 * a2);
      res += Math.max(0, p.xx - fit);
    }
    if (res < best) { best = res; bi = i; bj = j; }
  }
  if (bi < 0) return { lambda: NaN, sigma: NaN, f: NaN, zeta: NaN, rel: NaN };
  const w = g.sw[bj];
  return { lambda: g.lams[bi], sigma: w.sigma, f: w.f, zeta: w.sigma / Math.hypot(w.sigma, 2 * Math.PI * w.f), rel: Math.sqrt(best / tot) };
}
interface Grid { lams: number[]; e: Float64Array[]; sw: { sigma: number; f: number; c: Float64Array; s: Float64Array }[]; inv: Float64Array }
const grids = new Map<number, Grid>();
/** The grid's bases and the inverses of their 3 × 3 Gram matrices (upper triangle) for a window of n ticks. */
function gridOf(n: number): Grid {
  const hit = grids.get(n);
  if (hit) return hit;
  if (grids.size >= 4) grids.clear();
  const ts = Array.from({ length: n }, (_, i) => i * STEP);
  const sw: Grid['sw'] = [];
  for (let sg = -4; sg <= 30 + 1e-9; sg += 0.5) for (let f = 0.8; f <= 5 + 1e-9; f += 0.1) {
    sw.push({ sigma: sg, f, c: Float64Array.from(ts, (t) => Math.exp(-sg * t) * Math.cos(2 * Math.PI * f * t)), s: Float64Array.from(ts, (t) => Math.exp(-sg * t) * Math.sin(2 * Math.PI * f * t)) });
  }
  const lams: number[] = [];
  for (let k = 0; k <= 180; k += 1) lams.push(-12 + 0.1 * k);
  const e = lams.map((lam) => Float64Array.from(ts, (t) => Math.exp(lam * t)));
  const dot = (u: Float64Array, v: Float64Array) => { let q = 0; for (let i = 0; i < n; i += 1) q += u[i] * v[i]; return q; };
  const cc = sw.map((w) => dot(w.c, w.c)), csd = sw.map((w) => dot(w.c, w.s)), ssd = sw.map((w) => dot(w.s, w.s));
  const inv = new Float64Array(6 * lams.length * sw.length);
  for (let i = 0; i < lams.length; i += 1) {
    const ee = dot(e[i], e[i]);
    for (let j = 0; j < sw.length; j += 1) {
      const a = ee, b = dot(e[i], sw[j].c), c = dot(e[i], sw[j].s), d = cc[j], ef = csd[j], f = ssd[j];
      // The symmetric [[a b c] [b d ef] [c ef f]]'s inverse by cofactors.
      const A = d * f - ef * ef, B = -(b * f - c * ef), C = b * ef - c * d, Dd = a * f - c * c, E = -(a * ef - b * c), F = a * d - b * b;
      const det = a * A + b * B + c * C;
      const k = 6 * (i * sw.length + j);
      if (!(Math.abs(det) > 1e-12 * a * d * f)) { inv[k] = NaN; continue; }
      inv[k] = A / det; inv[k + 1] = B / det; inv[k + 2] = C / det; inv[k + 3] = Dd / det; inv[k + 4] = E / det; inv[k + 5] = F / det;
    }
  }
  const g: Grid = { lams, e, sw, inv };
  grids.set(n, g);
  return g;
}

/** The thin SVD of A (m × n) by one-sided Jacobi: A = U diag(s) Vᵀ, s descending. */
export function svd(A: number[][]): { u: number[][]; s: number[]; v: number[][] } {
  const m = A.length, n = A[0].length;
  const a = A.map((r) => r.slice());
  const v = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 80; sweep += 1) {
    let off = 0;
    for (let p = 0; p < n - 1; p += 1) for (let q = p + 1; q < n; q += 1) {
      let al = 0, be = 0, ga = 0;
      for (let i = 0; i < m; i += 1) { al += a[i][p] * a[i][p]; be += a[i][q] * a[i][q]; ga += a[i][p] * a[i][q]; }
      if (Math.abs(ga) <= 1e-15 * Math.sqrt(al * be) || ga === 0) continue;
      off = Math.max(off, Math.abs(ga) / Math.sqrt(al * be));
      const zeta = (be - al) / (2 * ga);
      const t = Math.sign(zeta || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta));
      const c = 1 / Math.sqrt(1 + t * t), s = c * t;
      for (let i = 0; i < m; i += 1) { const x = a[i][p], y = a[i][q]; a[i][p] = c * x - s * y; a[i][q] = s * x + c * y; }
      for (let i = 0; i < n; i += 1) { const x = v[i][p], y = v[i][q]; v[i][p] = c * x - s * y; v[i][q] = s * x + c * y; }
    }
    if (off < 1e-14) break;
  }
  const sv = Array.from({ length: n }, (_, j) => Math.sqrt(a.reduce((acc, r) => acc + r[j] * r[j], 0)));
  const order = sv.map((_, j) => j).sort((x, y) => sv[y] - sv[x]);
  const s = order.map((j) => sv[j]);
  const u = a.map((r) => order.map((j) => (sv[j] > 0 ? r[j] / sv[j] : 0)));
  const vv = v.map((r) => order.map((j) => r[j]));
  return { u, s, v: vv };
}

/**
 * **The eigensystem realization** (ERA, Juang & Pappa 1985) of the loop from its impulse responses: Y_k (outputs ×
 * inputs, per unit command) for k = 1 … W, the block Hankel matrices H₀ = [Y_{k₀+i+j}], H₁ = [Y_{k₀+1+i+j}]
 * (i < r block rows, j < s block columns), the order-n realization A = S^{−½} Uᵀ H₁ V S^{−½}; its poles, each with its
 * share of the realized response's energy over the window.
 */
export function era(Y: (k: number) => number[][], k0: number, r: number, s: number, n: number, W: number): Pole[] {
  const p = Y(1).length, q = Y(1)[0].length;
  const H = (shift: number) => {
    const out: number[][] = [];
    for (let i = 0; i < r; i += 1) for (let a = 0; a < p; a += 1) {
      const row: number[] = [];
      for (let j = 0; j < s; j += 1) { const y = Y(k0 + shift + i + j); for (let b = 0; b < q; b += 1) row.push(y[a][b]); }
      out.push(row);
    }
    return out;
  };
  const H0 = H(0), H1 = H(1);
  const { u, s: sv, v } = svd(H0);
  const nn = Math.min(n, sv.filter((x) => x > 1e-12 * sv[0]).length);
  const A = Array.from({ length: nn }, (_, i) => Array.from({ length: nn }, (_, j) => {
    let acc = 0;
    for (let a = 0; a < H1.length; a += 1) { let w = 0; for (let b = 0; b < H1[0].length; b += 1) w += H1[a][b] * v[b][j]; acc += u[a][i] * w; }
    return acc / Math.sqrt(sv[i] * sv[j]);
  }));
  const zs = eigenvalues(A, { balance: true, maxIterations: 600 });
  // Energy: the modal observability × controllability, approximated by the realization's B and C (first block row / column).
  // (Reported only; the estimator's line reads the poles.)
  return zs.filter((z) => z.im >= -1e-12).map((z) => {
    const rad = Math.hypot(z.re, z.im);
    const re = Math.log(Math.max(rad, 1e-300)) / STEP, im = Math.atan2(z.im, z.re) / STEP;
    return { lambda: re, f: im / (2 * Math.PI), zeta: im > 1e-9 ? -re / Math.hypot(re, im) : (re > 0 ? -1 : 1), share: NaN, z };
  }).sort((x, y) => y.lambda - x.lambda);
}

/** **The envelope's slope**: e(m) = √(Σ_c x_c[m]²) over the (unit-RMS) signals; λ the least-squares slope of ln e against t over m = from … to (e = 0 skipped). */
export function envelopeSlope(xs: ArrayLike<number>[], from: number, to: number): number {
  const t: number[] = [], y: number[] = [];
  for (let m = from; m <= to; m += 1) { let e = 0; for (const x of xs) e += x[m] * x[m]; if (e > 0) { t.push(m * STEP); y.push(0.5 * Math.log(e)); } }
  if (t.length < 3) return NaN;
  const mt = t.reduce((a, b) => a + b, 0) / t.length, my = y.reduce((a, b) => a + b, 0) / y.length;
  let num = 0, den = 0;
  for (let i = 0; i < t.length; i += 1) { num += (t[i] - mt) * (y[i] - my); den += (t[i] - mt) ** 2; }
  return num / den;
}

export interface Est { name: string; read: (xs: ArrayLike<number>[], W: number) => { lambda: number; zeta: number } }
/** Pick the Prony read-out: 'dom' the largest-share pole; 'max10' the largest λ among poles with ≥ 10 % of the energy. */
function pronyRead(p: number, from: number, how: 'dom' | 'max10') {
  return (xs: ArrayLike<number>[], W: number) => {
    const poles = pronyShared(xs, p, from, W);
    if (!poles.length) return { lambda: NaN, zeta: NaN };
    const q = how === 'dom' ? poles[0] : poles.filter((x) => x.share >= 0.1).sort((a, b) => b.lambda - a.lambda)[0] ?? poles[0];
    return { lambda: q.lambda, zeta: q.zeta };
  };
}
/** **The registered candidates, in order** (README §0.4). Each reads the unit-RMS Ω and bank (y0) responses of one set. */
export const ESTIMATORS: Est[] = [
  { name: 'E1 real + swing, m 1…W', read: (xs, W) => { const e = realPlusSwing(xs, 1, W); return { lambda: e.lambda, zeta: e.zeta }; } },
  { name: 'E2 real + swing, m 7…W', read: (xs, W) => { const e = realPlusSwing(xs, 7, W); return { lambda: e.lambda, zeta: e.zeta }; } },
  { name: 'E3 envelope slope, m 7…W', read: (xs, W) => ({ lambda: envelopeSlope(xs, 7, W), zeta: NaN }) },
  { name: 'E4 Prony p 2, m 1…W, dominant', read: pronyRead(2, 1, 'dom') },
  { name: 'E5 Prony p 2, m 7…W, dominant', read: pronyRead(2, 7, 'dom') },
  { name: 'E6 Prony p 4, m 1…W, max ≥ 10 %', read: pronyRead(4, 1, 'max10') },
  { name: 'E7 Prony p 4, m 7…W, max ≥ 10 %', read: pronyRead(4, 7, 'max10') },
  { name: 'E8 Prony p 6, m 1…W, max ≥ 10 %', read: pronyRead(6, 1, 'max10') },
  { name: 'E9 Prony p 6, m 7…W, max ≥ 10 %', read: pronyRead(6, 7, 'max10') },
];
export const median = (xs: number[]): number => { const a = xs.filter(Number.isFinite).sort((p, q) => p - q); const n = a.length; return n === 0 ? NaN : n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; };
