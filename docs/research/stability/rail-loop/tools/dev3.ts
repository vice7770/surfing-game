// 3.6v development (deciding nothing): ERA on the known plant's responses (clamps lifted), both kick channels, all channels.
import { D, measF, todayF, blendOfAt, TODAY, MEAS } from '../../rail-picture/design/m';
import { closedLoop, eigenvalues } from '../../lean-speed/tools/lib';
import { simSet } from './knownSim';
import { era } from './loopLib';
const CAP = 12 / D;
const ALL = (process.env.CH ?? 'y0,y1,y2,y3,y4,y5,y6,beta,delta,tauA,Om,held0,held1').split(',');
const W = Number(process.env.W ?? 20);
const fx = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : 'NaN');
for (const [name, board, w] of [['today', todayF, TODAY], ['Q', measF, MEAS]] as const) for (const v of [6, 7, 8]) {
  const dt = blendOfAt(TODAY, v, 0.3, CAP), dp = blendOfAt(w, v, 0.3, CAP);
  const ev = eigenvalues(closedLoop(dp.phi, dp.gamma, dt.steps, dt), { balance: true, maxIterations: 600 });
  const lams = ev.map((z) => Math.log(Math.hypot(z.re, z.im)) * 60).sort((a, b) => b - a);
  const k0 = 24;
  const sa = simSet({ board, speed: v, depth: 0.3, rail: CAP, kickTick: k0, window: Math.max(W, 38), free: true }, 'ankle').rows[0] as { d: Record<string, number[]>; delta: number };
  const st = simSet({ board, speed: v, depth: 0.3, rail: CAP, kickTick: k0, window: Math.max(W, 38), free: true }, 'twist').rows[0] as { d: Record<string, number[]>; delta: number };
  const rms = ALL.map((c) => { let s = 0; for (let m = 1; m <= W; m += 1) s += (sa.d[c][m + 2] / sa.delta) ** 2 + (st.d[c][m + 2] / st.delta) ** 2; return Math.sqrt(s) || 1; });
  const ra = Math.sqrt(ALL.reduce((s, c, i) => { let q = 0; for (let m = 1; m <= W; m += 1) q += (sa.d[c][m + 2] / sa.delta / rms[i]) ** 2; return s + q; }, 0));
  const rt = Math.sqrt(ALL.reduce((s, c, i) => { let q = 0; for (let m = 1; m <= W; m += 1) q += (st.d[c][m + 2] / st.delta / rms[i]) ** 2; return s + q; }, 0));
  const NZ = Number(process.env.NOISE ?? 0);
  let seed = 36;
  const gauss = () => { seed = (seed * 1103515245 + 12345) % 2147483648; const u1 = (seed + 1) / 2147483649; seed = (seed * 1103515245 + 12345) % 2147483648; const u2 = (seed + 1) / 2147483649; return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); };
  const Wn = Math.sqrt(W);
  const noisy: number[][][] = Array.from({ length: W + 2 }, (_, k) => ALL.map((c, i) => [-sa.d[c][k + 2] / sa.delta / rms[i] / ra + NZ * gauss() / Wn / Math.sqrt(ALL.length), -st.d[c][k + 2] / st.delta / rms[i] / rt + NZ * gauss() / Wn / Math.sqrt(ALL.length)]));
  const Y = (k: number) => noisy[k];
  const out: string[] = [];
  for (const [kk, r, s] of (W >= 60 ? [[7, 10, 40], [7, 6, 45], [7, 20, 30]] : [[1, 10, 9], [7, 7, 6], [4, 8, 8], [7, 4, 9]]) as [number, number, number][]) {
    if (kk + r + s > W) continue;
    for (const n of (W >= 60 ? [8, 12, 16, 20, 24, 30] : [4, 6, 8, 10, 12, 16])) {
      if (n > Math.min(r * ALL.length, s * 2)) continue;
      const poles = era(Y, kk, r, s, n, W);
      out.push(`k${kk} r${r} s${s} n${n}: ${poles.slice(0, 2).map((p) => `${fx(p.lambda)}${p.f > 0.05 ? `@${p.f.toFixed(1)}` : ''}`).join(',')}`);
    }
  }
  console.log(`${name} ${v} W${W} truth ${lams.slice(0, 3).map(fx).join(',')} | ${out.join(' | ')}`);
}
