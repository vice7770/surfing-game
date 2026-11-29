// 3.6v development: the closed loop's eigenvalues, today's design on Q and on today's picture (deciding nothing).
import { D, blendOfAt, MEAS, TODAY } from '../../rail-picture/design/m';
import { closedLoop, eigenvalues, loopDamping } from '../../lean-speed/tools/lib';
const CAP = 12 / D;
for (const v of [6, 7, 8, 9.5]) for (const depth of [0.3, 0.45, 0]) {
  const dt = blendOfAt(TODAY, v, depth, CAP), dm = blendOfAt(MEAS, v, depth, CAP);
  for (const [name, P] of [['today', dt], ['Q', dm]] as const) {
    const M = closedLoop(P.phi, P.gamma, dt.steps, dt);
    const ev = eigenvalues(M, { balance: true, maxIterations: 600 }).map((z) => ({ r: Math.hypot(z.re, z.im), a: Math.atan2(z.im, z.re) }))
      .filter((z) => z.r > 0.6 && z.a >= 0).sort((a, b) => b.r - a.r).slice(0, 8);
    const ld = loopDamping(dt, P.phi, P.gamma);
    console.log(`${depth} ${v} ${name}: ζ ${ld.damping.toFixed(3)} f ${ld.frequency.toFixed(2)} max|z| ${ld.maxRadius.toFixed(4)} | ` + ev.map((z) => `${(60 * Math.log(z.r)).toFixed(2)}/s@${(z.a * 60 / 2 / Math.PI).toFixed(2)}Hz`).join(' '));
  }
}
