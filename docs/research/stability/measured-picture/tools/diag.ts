/**
 * 3.6m, a diagnostic after the gate (deciding nothing): the boards' own open-loop modes at the 12 points (rail 0), and
 * the least damped closed-loop mode of each crossing (today's design on the fitted board, the measured design on
 * today's board) with the states it moves most.
 *
 *   node <s>/diag.mjs > results/diag.md
 */
import { closedLoop, continuousPlant, measuredPlantAt, plantAt } from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';
import { STANCES, SPEEDS } from '../../lean-speed/tools/lib';
import { MEAS, TODAY, blendOfAt, f } from './m';

const OPTS = { rail: 0, body: true as const, plantFloor: 6, stanceDeep: true };
const NAMES = ['φ', 'φ̇', 'θ', 'θ̇', 'r', 'β', 'θ_t', 'ω_u', 'δ', 'τ_a'];
/** Each state in units of his design's own scale (stateScale; the lags at the commands' scales). */
const SCALE = [0.05, 0.5, 0.05, 0.25, 0.2, 0.02, 0.5, 1, 0.09, 30];
/** Eigenvalues with real part above −0.5 /s (the slow and the unstable), as "re ± im i". */
function slow(a: number[][]): string {
  const ev = eigenvalues(a, { balance: true, maxIterations: 600 }).filter((z) => z.re > -0.5 && z.im >= 0);
  return ev.length ? ev.map((z) => `${f(z.re, 2)}${Math.abs(z.im) > 1e-9 ? ` ± ${f(z.im, 2)}i` : ''}`).join(', ') : '—';
}
/** The closed loop's largest |z| eigenvalue and its eigenvector's share on the ten plant states (inverse iteration). */
function worst(M: number[][]): string {
  const ev = eigenvalues(M, { balance: true, maxIterations: 600 });
  let best = ev[0];
  for (const z of ev) if (Math.hypot(z.re, z.im) > Math.hypot(best.re, best.im)) best = z;
  const n = M.length;
  // Inverse iteration on (M − μ I) in real arithmetic for a real eigenvalue; for a complex one report |z| and arg only.
  if (Math.abs(best.im) > 1e-9) return `|z| ${f(Math.hypot(best.re, best.im), 4)}, ${f(Math.abs(Math.atan2(best.im, best.re)) * 60 / (2 * Math.PI), 2)} Hz`;
  const mu = best.re * (1 + 1e-9);
  let v = new Array<number>(n).fill(1);
  for (let it = 0; it < 30; it += 1) {
    const A = M.map((row, i) => row.map((x, j) => x - (i === j ? mu : 0)));
    const b = v.slice();
    // Gaussian elimination with partial pivoting.
    for (let c = 0; c < n; c += 1) {
      let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
      const d = A[c][c] || 1e-300;
      for (let r = c + 1; r < n; r += 1) { const q = A[r][c] / d; if (q) { for (let k = c; k < n; k += 1) A[r][k] -= q * A[c][k]; b[r] -= q * b[c]; } }
    }
    const x = new Array<number>(n).fill(0);
    for (let r = n - 1; r >= 0; r -= 1) { let s = b[r]; for (let k = r + 1; k < n; k += 1) s -= A[r][k] * x[k]; x[r] = s / (A[r][r] || 1e-300); }
    const nm = Math.hypot(...x);
    v = x.map((y) => y / nm);
  }
  const p = v.slice(0, 10).map((x, i) => [NAMES[i], Math.abs(x) / SCALE[i]] as [string, number]);
  const tot = Math.hypot(...p.map((x) => x[1]));
  const top = p.sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, x]) => `${k} ${f(x / tot, 2)}`).join(', ');
  return `z ${f(best.re, 4)} (real, ${f(Math.log(Math.abs(best.re)) * 60, 2)} /s): ${top}`;
}
console.log('# 3.6m diagnostic: the boards\' slow and unstable modes, and the crossings\' worst modes (rail 0)');
console.log('');
console.log('*Continuous open-loop eigenvalues with real part > −0.5 /s of each board (his options, the muscles\' lag included); the closed loop (`closedLoop`, 6 ticks) of each design on the other board: its largest-|z| eigenvalue and, for a real one, the three plant states its eigenvector moves most, each in units of his design\'s own scale (`stateScale`; the ankle\'s lag 0.09 rad, the twist\'s 30 N·m).*');
console.log('');
console.log('| stance, speed | today\'s board: slow modes, /s | fitted board: slow modes, /s | today\'s design on the fitted board: worst mode | measured design on today\'s board: worst mode |');
console.log('| --- | --- | --- | --- | --- |');
for (const st of STANCES) for (const v of SPEEDS) {
  const pt = plantAt(v, st.depth, OPTS), pm = measuredPlantAt(v, st.depth, OPTS);
  const at = continuousPlant(pt.y, pt.t).a, am = continuousPlant(pm.y, pm.t).a;
  const dt = blendOfAt(TODAY, v, st.depth, 0), dm = blendOfAt(MEAS, v, st.depth, 0);
  console.log(`| ${st.name} ${v} | ${slow(at)} | ${slow(am)} | ${worst(closedLoop(dm.phi, dm.gamma, 6, dt))} | ${worst(closedLoop(dt.phi, dt.gamma, 6, dm))} |`);
}
