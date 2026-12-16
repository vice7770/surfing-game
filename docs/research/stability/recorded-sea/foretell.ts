/**
 * The present from the senses of 0.1 s ago, as one fitted formula (measured/README.md): in place of running the balance's picture forward. The ten of the moment the senses were read and the
 * commands sent since, each times a handful of modifiers: 1, the roll's size `a`, its square, the speed `w`, both, the speed's square, the lean's size `q`, the depth `d`. Every term turns over with
 * the side, so left and right are the same. The two lags need no fit: they are the commands'.
 */
export interface Foretold { mods: string[]; w: number[][] }
const STEP = 1 / 60, KEEP = Math.exp(-STEP / 0.05);
const hold = (v: number, m: number): number => Math.max(-m, Math.min(m, v));
/** What is added to: the ten as they were, the angles carried on by their rates, and the lags by the commands. */
export function foreBase(x: readonly number[], a: readonly number[], b: readonly number[]): number[] {
  const z = x.slice(0, 10), T = 6 * STEP;
  z[0] += T * x[1]; z[2] += T * x[3]; z[6] += T * (x[7] - x[4]);
  for (let k = 0; k < 6; k += 1) for (let q = 0; q < 2; q += 1) z[8 + q] = KEEP * z[8 + q] + (1 - KEEP) * (k < 3 ? a : b)[q];
  return z;
}
export function foretell(m: Foretold, x: readonly number[], a: readonly number[], b: readonly number[], v: number, depth: number): { x: number[]; f: number[] } {
  const z = [hold(x[0], 1.05), hold(x[1], 3.5), hold(x[2], 1.1), hold(x[3], 2.5), hold(x[4], 2.5), hold(x[5], 0.35), hold(x[6], 1), hold(x[7], 4), x[8], x[9] / 100, a[0], a[1] / 100, b[0], b[1] / 100];
  const r = Math.abs(z[0]), w = hold(v - 9, 4) / 3, q = Math.abs(z[2]), d = (hold(depth - 0.15, 0.2) - 0.15) / 0.3;
  const by: Record<string, number> = { 1: 1, a: r, aa: r * r, w, wa: w * r, ww: w * w, q, d };
  const f: number[] = []; for (const k of m.mods) for (const s of z) f.push(s * by[k]);
  const y = foreBase(x, a, b);
  for (let i = 0; i < m.w.length; i += 1) { let s = 0; const row = m.w[i]; for (let j = 0; j < row.length; j += 1) s += row[j] * f[j]; y[i] += s; }
  return { x: y, f };
}
