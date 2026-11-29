/**
 * 3.6v §0.4's justification (model only): how much of the 20-tick response the loop's slowest mode carries. On the
 * linear closed loop (`closedLoop`, today's design on a picture at a speed, a depth and the 12° cap), the kick enters
 * the plant's state (z₁ = [Γ κ; 0]); the slowest mode's own part of the response is read from the response far out
 * (K = 3600 ticks, where every other mode has died by a factor ≤ 10⁻⁸ against it): part(m) = Δ(K) z₀^{m−K}. Reported:
 * its share of the energy of Ω and of the bank (y0) over m = 1 … 20 (and 40, 60, 90).
 */
import { D, blendOfAt, MEAS, TODAY } from '../../rail-picture/design/m';
import { closedLoop, eigenvalues } from '../../lean-speed/tools/lib';
import { senseMatrix } from '../../../../../src/physics/predictiveBalance';
const CAP = 12 / D;
const K = 3600;
const C = senseMatrix(10);
for (const [st, depth] of [['Compress', 0.3], ['tuck', 0.45], ['tall', 0]] as const) for (const v of [6, 7, 8]) for (const [name, w] of [['today', TODAY], ['Q', MEAS]] as const) {
  const dt = blendOfAt(TODAY, v, depth, CAP), dp = blendOfAt(w, v, depth, CAP);
  const M = closedLoop(dp.phi, dp.gamma, dt.steps, dt);
  const ev = eigenvalues(M, { balance: true, maxIterations: 600 });
  const top = ev.map((z) => ({ z, r: Math.hypot(z.re, z.im) })).sort((a, b) => b.r - a.r);
  const z0 = top[0];
  const real = Math.abs(z0.z.im) < 1e-9;
  const line: string[] = [];
  for (const ch of [0, 1] as const) {
    let z = M.map((_, i) => (i < 10 ? -dp.gamma[i][ch] : 0)); // κ = −1 on the plant only
    const om: number[] = [], y0: number[] = [];
    let zK: number[] = [];
    for (let m = 1; m <= K; m += 1) {
      if (m <= 90) { om.push(-z[4]); y0.push(C[0].reduce((s, c, j) => s + c * z[j], 0)); }
      if (m === K) zK = z.slice();
      z = M.map((row) => row.reduce((s, q, j) => s + q * z[j], 0));
    }
    if (!real) { line.push(`ch${ch}: slowest mode complex`); continue; }
    const scale = (m: number) => Math.exp((m - K) * Math.log(Math.abs(z0.z.re))) * Math.sign(z0.z.re) ** (m - K);
    const pOm = (m: number) => -zK[4] * scale(m), pY = (m: number) => C[0].reduce((s, c, j) => s + c * zK[j], 0) * scale(m);
    const share = (W: number, f: (m: number) => number, x: number[]) => { let a = 0, b = 0; for (let m = 1; m <= W; m += 1) { a += f(m) ** 2; b += x[m - 1] ** 2; } return Math.sqrt(a / b); };
    line.push(`${ch === 0 ? 'ankle' : 'twist'}: Ω ${[20, 40, 60, 90].map((W) => share(W, pOm, om).toFixed(3)).join('/')} bank ${[20, 40, 60, 90].map((W) => share(W, pY, y0).toFixed(3)).join('/')}`);
  }
  console.log(`${st} ${v} ${name}: slowest ${(60 * Math.log(z0.r)).toFixed(2)}/s${real ? '' : ' (complex)'}, next ${(60 * Math.log(top.find((q) => Math.abs(q.r - z0.r) > 1e-9)!.r)).toFixed(2)}/s | RMS share W 20/40/60/90: ${line.join(' | ')}`);
}
