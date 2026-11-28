/**
 * 3.6o note 0.5 (README §0.5), a diagnostic deciding nothing: where the fitted loop's instability comes from. At each of
 * the 24 cases, with his weights:
 *   (a) the fitted plant open loop;
 *   (b) today's K as exact state feedback on the fitted plant, Φf − Γf K (no filter, no delay);
 *   (c) a K designed on the fitted plant itself as exact state feedback (is the fitted plant stabilisable at all);
 *   (d) today's whole controller on the fitted plant (`closedLoop`, the gate's check 1);
 *   (e) the K of (c) with today's filter, predictor and delay (`closedLoop`): whether, even with the fitted plant's own
 *       gain, today's estimator still holds the mode (that K is not one the weights can reach: it is not an LQR gain on
 *       today's plant).
 * Each: the largest |z| a tick and the least ζ (a real unstable mode reads −1).
 */
import { closedLoop, leastDamping, type Mat } from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';
import { blendOf } from '../../lean-speed/tools/lib';
import { CAP, DEPTH, HIS, SPEEDS, STEPS, f, fittedAt, gainOf, todayFactory, type Any, type StanceName } from './glib';

const ev = (m: Mat) => eigenvalues(m, { balance: true, maxIterations: 600 });
const rd = (e: { re: number; im: number }[]) => `${f(Math.max(...e.map((z) => Math.hypot(z.re, z.im))), 4)}, ζ ${f(leastDamping(e).damping)}`;
const sf = (p: { phi: Mat; gamma: Mat }, k: Mat) => p.phi.map((row, i) => row.map((v, j) => v - p.gamma[i][0] * k[0][j] - p.gamma[i][1] * k[1][j]));
console.log('| stance | v | rail | (a) fitted open loop | (b) today\'s K, state feedback | (c) K on the fitted, state feedback | (d) today\'s controller (check 1) | (e) (c)\'s K with today\'s filter and predictor |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const st of ['tall', 'Compress', 'tuck'] as StanceName[]) for (const v of SPEEDS) for (const r of [0, CAP]) {
  const p = fittedAt(st, v, r), d = blendOf(todayFactory, v, DEPTH[st], r);
  const kf = gainOf(p as Any, HIS);
  console.log(`| ${st} | ${v} | ${r ? 12 : 0} | ${rd(ev(p.phi))} | ${rd(ev(sf(p, d.k)))} | ${rd(ev(sf(p, kf)))} | ${rd(ev(closedLoop(p.phi, p.gamma, STEPS, d)))} | ${rd(ev(closedLoop(p.phi, p.gamma, STEPS, { ...d, k: kf })))} |`);
}
