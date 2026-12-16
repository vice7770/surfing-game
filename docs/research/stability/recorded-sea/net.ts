/**
 * The present from the senses of 0.1 s ago, as a small net (measured/README.md): a step up from the one formula of `foretell.ts`. Two layers of `tanh`, a straight part beside them, and the same answer
 * mirrored for the other side: what it says for a state turned over is the state's own answer turned over. It adds to the same start as the formula does (`foreBase`: the angles carried on by their
 * rates, the two lags by the commands).
 *
 * `odd`: what turns over with the side (the eight states, the lags run through the six commands, the water's cross slope if `cross`). `even`: what does not (speed, depth, the legs' load, and, as `more`
 * asks, the board's fall through the water `vy`, the slope along the heading `al`, the nose `nose`, the wetted area `wet`, how fast the nose comes up `pr` (deg/s) and the load
 * the soles feel beyond what they are used to `lf` (m/s^2); the last two are senses the game's surfer has already, `sense[8]` and `sense[7]`).
 */
import { foreBase, halves } from './foretell';
export interface Net { odd: number; even: number; h: [number, number]; w1: number[]; w2: number[]; w3: number[]; lin: number[]; s: number[]; more?: string[]; cross?: boolean }
const hold = (v: number, m: number): number => Math.max(-m, Math.min(m, v));
export const ODD = 12, OUT = 8;
/** The numbers the net reads: the ten then, the six commands since, the speed, depth and load then; `look` the extra ones by name. */
export function reads(x: readonly number[], six: readonly (readonly number[])[], v: number, depth: number, load: number, net: { more?: string[]; cross?: boolean }, look: Record<string, number> = {}): { z: number[]; c: number[] } {
  const g = halves(x, six);
  const z = [hold(x[0], 1.05) / 0.3, hold(x[1], 3.5) / 0.8, hold(x[2], 1.1) / 0.3, hold(x[3], 2.5) / 0.6, hold(x[4], 2.5) / 0.6, hold(x[5], 0.35) / 0.08, hold(x[6], 1) / 0.3, hold(x[7], 4) / 0.7, g[0] / 0.1, g[1] / 0.1, g[2] / 0.3, g[3] / 0.3];
  if (net.cross) z.push(hold(look.cs ?? 0, 45) / 12);
  const c = [hold(v - 9, 5) / 2.5, hold(depth - 0.15, 0.25) / 0.1, hold(load - 1, 1.5) / 0.4];
  for (const k of net.more ?? []) c.push(k === 'pr' ? hold(look.pr ?? 0, 150) / 30 : k === 'lf' ? hold(look.lf ?? 0, 15) / 3 : k === 'vy' ? hold(look.vy ?? 0, 5) / 1.5 : k === 'al' ? hold(look.al ?? 0, 60) / 15 : k === 'nose' ? hold(look.nose ?? 0, 60) / 12 : k === 'wet' ? (hold(look.wet ?? 0.3, 1.2) - 0.35) / 0.15 : k === 'sl' ? (hold(look.sl ?? 0, 60) - 15) / 10 : 0);
  return { z, c };
}
/** One pass: the layers' values too, for the training. `a` holds [odd, even, 1]. */
export function pass(n: Net, a: Float64Array, h1: Float64Array, h2: Float64Array, o: Float64Array): void {
  const I = a.length, [A, B] = n.h;
  for (let i = 0; i < A; i += 1) { let s = 0; const k = i * I; for (let j = 0; j < I; j += 1) s += n.w1[k + j] * a[j]; h1[i] = Math.tanh(s); } h1[A] = 1;
  for (let i = 0; i < B; i += 1) { let s = 0; const k = i * (A + 1); for (let j = 0; j <= A; j += 1) s += n.w2[k + j] * h1[j]; h2[i] = Math.tanh(s); } h2[B] = 1;
  for (let i = 0; i < OUT; i += 1) { let s = 0; const k = i * (B + 1); for (let j = 0; j <= B; j += 1) s += n.w3[k + j] * h2[j]; o[i] = s; }
}
export function netSays(n: Net, x: readonly number[], six: readonly (readonly number[])[], v: number, depth: number, load: number, look?: Record<string, number>): number[] {
  const { z, c } = reads(x, six, v, depth, load, n, look), I = n.odd + n.even + 1, a = new Float64Array(I), b = new Float64Array(I);
  for (let j = 0; j < n.odd; j += 1) { a[j] = z[j]; b[j] = -z[j]; } for (let j = 0; j < n.even; j += 1) { a[n.odd + j] = c[j]; b[n.odd + j] = c[j]; } a[I - 1] = 1; b[I - 1] = 1;
  const h1 = new Float64Array(n.h[0] + 1), h2 = new Float64Array(n.h[1] + 1), p = new Float64Array(OUT), q = new Float64Array(OUT);
  pass(n, a, h1, h2, p); pass(n, b, h1, h2, q);
  const m = (k: number, f: number, t: number): number => six.slice(f, t).reduce((s, u) => s + u[k], 0) / (t - f);
  const y = foreBase(x, [m(0, 0, 3), m(1, 0, 3)], [m(0, 3, 6), m(1, 3, 6)]);
  for (let i = 0; i < OUT; i += 1) { let s = 0.5 * (p[i] - q[i]); for (let j = 0; j < n.odd; j += 1) s += n.lin[i * n.odd + j] * z[j]; y[i] += n.s[i] * s; }
  return y;
}

/** Solves `A z = b` by Gauss, the largest pivot first. */
function solve(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i += 1) {
    let m = i; for (let r = i + 1; r < n; r += 1) if (Math.abs(M[r][i]) > Math.abs(M[m][i])) m = r;
    [M[i], M[m]] = [M[m], M[i]]; const d = M[i][i] || 1e-12;
    for (let r = 0; r < n; r += 1) if (r !== i) { const c = M[r][i] / d; if (c !== 0) for (let q = i; q <= n; q += 1) M[r][q] -= c * M[i][q]; }
  }
  return M.map((r, i) => r[n] / (r[i] || 1e-12));
}
export interface Place { v: number; depth: number; load: number; look: Record<string, number> }
/**
 * The steady turn of the net at a lean and a twist: the roll, the turn, the slide and the two commands at which 0.1 s changes nothing (the trunk turns with the board). Newton's rule from `from`
 * (the last answer), a few steps. `miss`: what is left, in the sizes of the net's own mistakes; a caller keeps its old aim when it is not small.
 */
export function netTurn(n: Net, lean: number, twist: number, at: Place, from?: readonly number[], rounds = 12): { x: number[]; u: number[]; p: number[]; miss: number } {
  const full = (p: readonly number[]): number[] => [p[0], 0, lean, 0, p[1], p[2], twist, p[1], p[3], p[4]], size = [0.02, 0.05, 0.01, 0.02, 5], by = [0.1, 0.1, 0.05, 0.01, 0.1];
  const f = (p: readonly number[]): number[] => { const six = Array.from({ length: 6 }, () => [p[3], p[4]]), z = netSays(n, full(p), six, at.v, at.depth, at.load, at.look); return [z[1] / by[0], z[3] / by[1], (z[4] - p[1]) / by[2], (z[5] - p[2]) / by[3], (z[7] - p[1]) / by[4]]; };
  let p = from ? from.slice() : [0.7 * lean, (9.81 * Math.tan(0.8 * lean)) / at.v, 0, 0, 0], e = f(p), m = Math.hypot(...e);
  for (let k = 0; k < rounds && m > 1e-3; k += 1) {
    const J = size.map((h, j) => { const a = p.slice(), b = p.slice(); a[j] += h; b[j] -= h; const u = f(a), w = f(b); return u.map((z, i) => (z - w[i]) / 2); });
    const step = solve(Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_x, j) => J[j][i] + (i === j ? 1e-6 : 0))), e.map((z) => -z));
    let t = 1, went = false;
    for (; t > 0.1; t /= 2) { const q = p.map((z, j) => z + t * Math.max(-8, Math.min(8, step[j])) * size[j]), g = f(q), l = Math.hypot(...g); if (l < m) { p = q; e = g; m = l; went = true; break; } }
    if (!went) break;
  }
  return { x: full(p), u: [p[3], p[4]], p, miss: m };
}
/** The net's slope at a state: the ten 0.1 s on by the ten now, and by the two commands held through its first half and through its second. */
export function netSlope(n: Net, x: readonly number[], u: readonly number[], at: Place): { A: number[][]; B: number[][] } {
  const say = (y: readonly number[], a: readonly number[], b: readonly number[]): number[] => netSays(n, y, [a, a, a, b, b, b], at.v, at.depth, at.load, at.look);
  const size = [0.02, 0.15, 0.02, 0.1, 0.08, 0.01, 0.05, 0.2, 0.02, 5], A = x.map(() => new Array<number>(10).fill(0)), B = x.map(() => new Array<number>(4).fill(0));
  for (let j = 0; j < 10; j += 1) { const a = x.slice(), b = x.slice(); a[j] += size[j]; b[j] -= size[j]; const p = say(a, u, u), q = say(b, u, u); for (let i = 0; i < 10; i += 1) A[i][j] = (p[i] - q[i]) / (2 * size[j]); }
  for (let h = 0; h < 2; h += 1) for (let c = 0; c < 2; c += 1) {
    const s = c ? 8 : 0.03, a = u.slice(), b = u.slice(); a[c] += s; b[c] -= s;
    const p = h ? say(x, u, a) : say(x, a, u), q = h ? say(x, u, b) : say(x, b, u); for (let i = 0; i < 10; i += 1) B[i][2 * h + c] = (p[i] - q[i]) / (2 * s);
  }
  return { A, B };
}
/** The gains for blocks of 0.1 s whose two halves may have commands of their own: the first half's rows are what the balance does now. `P`: the last answer, to go on from. */
export function blockGains(A: number[][], B: number[][], q: readonly number[], r: readonly number[], P?: number[][], rounds = 60): { k: number[][]; P: number[][]; off: number } {
  const n = 10, m = 4; let X = P ?? q.map((z, i) => q.map((_, j) => (i === j ? z : 0))), K: number[][] = [], off = 1;
  const mul = (a: number[][], b: number[][]): number[][] => a.map((row) => b[0].map((_, j) => { let s = 0; for (let k = 0; k < b.length; k += 1) s += row[k] * b[k][j]; return s; }));
  const At = A[0].map((_, j) => A.map((row) => row[j])), Bt = B[0].map((_, j) => B.map((row) => row[j]));
  for (let k = 0; k < rounds && off > 1e-5; k += 1) {
    const XA = mul(X, A), XB = mul(X, B), S = mul(Bt, XB).map((row, i) => row.map((z, j) => z + (i === j ? r[i] : 0))), T = mul(Bt, XA);
    const cols = Array.from({ length: n }, (_, j) => solve(S, T.map((row) => row[j]))); K = Array.from({ length: m }, (_, i) => cols.map((c) => c[i]));
    const Y = mul(At, XA), Z = mul(mul(At, XB), K); let most = 0, big = 1e-9;
    const N = Y.map((row, i) => row.map((z, j) => z - Z[i][j] + (i === j ? q[i] : 0)));
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) { const z = 0.5 * (N[i][j] + N[j][i]); most = Math.max(most, Math.abs(z - X[i][j])); big = Math.max(big, Math.abs(z)); }
    X = N.map((row, i) => row.map((z, j) => 0.5 * (z + N[j][i]))); off = most / big;
  }
  return { k: K, P: X, off };
}
