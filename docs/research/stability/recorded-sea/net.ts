/**
 * The present from the senses of 0.1 s ago, as a small net (measured/README.md): a step up from the one formula of `foretell.ts`. Two layers of `tanh`, a straight part beside them, and the same answer
 * mirrored for the other side: what it says for a state turned over is the state's own answer turned over. It adds to the same start as the formula does (`foreBase`: the angles carried on by their
 * rates, the two lags by the commands).
 *
 * `odd`: what turns over with the side (the eight states, the lags run through the six commands, the water's cross slope if `cross`). `even`: what does not (speed, depth, the legs' load, and, as `more`
 * asks, the board's fall through the water, the slope along the heading, the nose, the wetted area).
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
  for (const k of net.more ?? []) c.push(k === 'vy' ? hold(look.vy ?? 0, 5) / 1.5 : k === 'al' ? hold(look.al ?? 0, 60) / 15 : k === 'nose' ? hold(look.nose ?? 0, 60) / 12 : k === 'wet' ? (hold(look.wet ?? 0.3, 1.2) - 0.35) / 0.15 : k === 'sl' ? (hold(look.sl ?? 0, 60) - 15) / 10 : 0);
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
