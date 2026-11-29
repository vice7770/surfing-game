/**
 * 3.6v (model only, beside): the closed loop's largest growth, 60 ln|z| per second (`closedLoop`, today's design, the
 * 0.1 s line, his weights), at the 12° cap and at rail 0, against the speed, on today's picture and on 3.6q's rail
 * picture Q, per stance (tall 0, Compress 0.30, the tuck 0.45 m). Real (r) or the frequency (Hz) of that mode.
 *   RAIL_FIT_DIR=docs/research/stability/rail-picture/results/fit node <s>/speedTable.mjs > results/speed-table.md
 */
import { D, blendOfAt, MEAS, TODAY } from '../../rail-picture/design/m';
import { closedLoop, eigenvalues } from '../../lean-speed/tools/lib';
const CAP = 12 / D;
const top = (phi: number[][], gamma: number[][], d: Parameters<typeof closedLoop>[3]) => {
  const ev = eigenvalues(closedLoop(phi, gamma, d.steps, d), { balance: true, maxIterations: 600 });
  let b = { l: -Infinity, f: 0 };
  for (const z of ev) { const l = 60 * Math.log(Math.hypot(z.re, z.im)); if (l > b.l) b = { l, f: Math.abs(Math.atan2(z.im, z.re)) * 60 / (2 * Math.PI) }; }
  return `${b.l >= 0 ? '+' : '−'}${Math.abs(b.l).toFixed(2)}${b.f < 0.01 ? ' r' : ` (${b.f.toFixed(2)} Hz)`}`;
};
const speeds = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11];
console.log('# 3.6v: the closed loop\'s largest growth against the speed (model only, deciding nothing)');
console.log('');
console.log('*Today\'s design (his weights, the 0.1 s line) closed on a picture\'s board at a constant speed; λ = max 60 ln|z| per second over `closedLoop`\'s eigenvalues (> 0 grows); "r" a real mode, else its frequency. Q\'s multipliers come from its speed bins (Compress < 8.7, 8.7–10.1, ≥ 10.1 m/s; the tuck 8.5 / 10; tall 9.2 / 10.4), so Q jumps at the bin edges.*');
console.log('');
for (const [name, depth] of [['Compress', 0.3], ['the tuck', 0.45], ['standing tall', 0]] as const) for (const [rl, rail] of [['the 12° cap', CAP], ['rail 0', 0]] as const) {
  console.log(`## ${name}, ${rl}`);
  console.log('');
  console.log(`| picture | ${speeds.map((v) => `${v} m/s`).join(' | ')} |`);
  console.log(`| --- | ${speeds.map(() => '---').join(' | ')} |`);
  for (const [pn, w] of [['today\'s', TODAY], ['Q', MEAS]] as const) {
    console.log(`| ${pn} | ${speeds.map((v) => { const dt = blendOfAt(TODAY, v, depth, rail), dp = blendOfAt(w, v, depth, rail); return top(dp.phi, dp.gamma, dt); }).join(' | ')} |`);
  }
  console.log('');
}
