/**
 * The present from the senses of 0.1 s ago, as one fitted formula (measured/README.md): in place of running the balance's picture forward. The ten of the moment the senses were read and the
 * commands sent since, each times a handful of modifiers: 1, the roll's size `a`, its square, the speed `w`, both, the speed's square, the lean's size `q`, the depth `d`. Every term turns over with
 * the side, so left and right are the same. The two lags need no fit: they are the commands'.
 */
/** `law`: added to the balance's own forecast in place of the angles carried on by their rates. `bias`: the commands are taken with the steady push the filter believes in (its bias states). */
export interface Foretold { mods: string[]; w: number[][]; law?: boolean; bias?: boolean;
  /** What the muscles really gave in each half of the 0.1 s (the lags run through the six commands one by one) in place of the lags at the start and the middle command of each half. */
  halves?: boolean }
const STEP = 1 / 60, KEEP = Math.exp(-STEP / 0.05);
const hold = (v: number, m: number): number => Math.max(-m, Math.min(m, v));
/** What is added to: the ten as they were, the angles carried on by their rates, and the lags by the commands. */
export function foreBase(x: readonly number[], a: readonly number[], b: readonly number[]): number[] {
  const z = x.slice(0, 10), T = 6 * STEP;
  z[0] += T * x[1]; z[2] += T * x[3]; z[6] += T * (x[7] - x[4]);
  for (let k = 0; k < 6; k += 1) for (let q = 0; q < 2; q += 1) z[8 + q] = KEEP * z[8 + q] + (1 - KEEP) * (k < 3 ? a : b)[q];
  return z;
}
/** The ankle's and the trunk's own lag run through the six commands: the middle of each over the first three ticks and over the last three (rad; hundreds of N m). */
export function halves(x: readonly number[], six: readonly (readonly number[])[]): number[] {
  const l = [x[8], x[9] / 100], o = [0, 0, 0, 0];
  for (let k = 0; k < 6; k += 1) for (let q = 0; q < 2; q += 1) { l[q] = KEEP * l[q] + (1 - KEEP) * (q ? six[k][1] / 100 : six[k][0]); o[2 * q + (k < 3 ? 0 : 1)] += l[q] / 3; }
  return o;
}
export function foretell(m: Foretold, x: readonly number[], a: readonly number[], b: readonly number[], v: number, depth: number, own?: readonly number[], load = 1, six?: readonly (readonly number[])[], change: readonly number[] = [0, 0]): { x: number[]; f: number[] } {
  const z = [hold(x[0], 1.05), hold(x[1], 3.5), hold(x[2], 1.1), hold(x[3], 2.5), hold(x[4], 2.5), hold(x[5], 0.35), hold(x[6], 1), hold(x[7], 4), ...(m.halves ? halves(x, six ?? [a, a, a, b, b, b]) : [x[8], x[9] / 100, a[0], a[1] / 100, b[0], b[1] / 100])];
  const r = Math.abs(z[0]), w = hold(v - 9, 4) / 3, q = Math.abs(z[2]), d = (hold(depth - 0.15, 0.2) - 0.15) / 0.3;
  // `l`: the legs' load in body weights, less one (what the body weighs on the moving board): the ground's pull on a lean and the hull's push both go with it.
  const l = hold(load - 1, 1);
  // `p`: how much deeper the legs have folded in the 0.1 s; `s`: how much faster the board has become. The balance is given both as they are now.
  const p = hold(change[1] / 0.05, 2), s = hold(change[0] / 0.4, 2);
  const by: Record<string, number> = { 1: 1, a: r, aa: r * r, w, wa: w * r, ww: w * w, q, d, l, la: l * r, lw: l * w, ll: l * l, qq: q * q, qw: q * w, aaa: r * r * r, waa: w * r * r, dw: d * w, da: d * r, p, s, pq: p * q, sa: s * r };
  const f: number[] = []; for (const k of m.mods) for (const s of z) f.push(s * by[k]);
  const y = m.law && own ? own.slice(0, 10) : foreBase(x, a, b);
  for (let i = 0; i < m.w.length; i += 1) { let s = 0; const row = m.w[i]; for (let j = 0; j < row.length; j += 1) s += row[j] * f[j]; y[i] += s; }
  return { x: y, f };
}
