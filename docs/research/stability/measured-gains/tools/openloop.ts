/**
 * 3.6o control (README §0.1): the open-loop poles of the fitted picture and of today's picture at the gate's points,
 * and today's closed loop on the fitted picture: its unstable real modes, whether the true plant has them open loop.
 */
import { closedLoop } from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';
import { blendOf } from '../../lean-speed/tools/lib';
import { CAP, DEPTH, SPEEDS, f, fittedAt, todayFactory, type StanceName } from './glib';

const big = (ev: { re: number; im: number }[]) => ev.map((z) => ({ ...z, r: Math.hypot(z.re, z.im) })).sort((a, b) => b.r - a.r);
console.log('| stance | v | rail | fitted open loop: the 3 largest |z| (re, im) | today\'s open loop: largest |z| | today\'s gains closed on the fitted: largest |z| (re, im) |');
console.log('| --- | --- | --- | --- | --- | --- |');
for (const st of ['tall', 'Compress', 'tuck'] as StanceName[]) for (const v of SPEEDS) for (const r of [0, CAP]) {
  const p = fittedAt(st, v, r), d = blendOf(todayFactory, v, DEPTH[st], r);
  const o = big(eigenvalues(p.phi, { balance: true, maxIterations: 600 }));
  const t = big(eigenvalues(d.phi, { balance: true, maxIterations: 600 }));
  const c = big(eigenvalues(closedLoop(p.phi, p.gamma, 6, d), { balance: true, maxIterations: 600 }));
  console.log(`| ${st} | ${v} | ${r ? 12 : 0} | ${o.slice(0, 3).map((z) => `${f(z.r, 4)} (${f(z.re, 4)}, ${f(z.im, 4)})`).join('; ')} | ${f(t[0].r, 4)} | ${c.slice(0, 2).map((z) => `${f(z.r, 4)} (${f(z.re, 4)}, ${f(z.im, 4)})`).join('; ')} |`);
}
