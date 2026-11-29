// 3.6v development (deciding nothing): candidate estimators on the known plant's 20-tick responses.
import { D, measF, todayF, blendOfAt, TODAY, MEAS } from '../../rail-picture/design/m';
import { closedLoop, eigenvalues } from '../../lean-speed/tools/lib';
import { simSet } from './knownSim';
import { pronyShared, realPlusSwing, unit } from './loopLib';
const CAP = 12 / D;
const ALL = ['y0', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'beta', 'delta', 'tauA', 'Om', 'held0', 'held1'];
const fx = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : 'NaN');
const RPS = process.env.RPS === '1';
for (const [name, board, w] of [['today', todayF, TODAY], ['Q', measF, MEAS]] as const) for (const v of [6, 7, 8]) {
  const dt = blendOfAt(TODAY, v, 0.3, CAP), dp = blendOfAt(w, v, 0.3, CAP);
  const ev = eigenvalues(closedLoop(dp.phi, dp.gamma, dt.steps, dt), { balance: true, maxIterations: 600 });
  const truth = Math.max(...ev.map((z) => Math.log(Math.hypot(z.re, z.im)) * 60));
  for (const k0 of [24, 48]) for (const ch of ['ankle', 'twist'] as const) {
    const s = simSet({ board, speed: v, depth: 0.3, rail: CAP, kickTick: k0 }, ch);
    const r = s.rows[0] as { d: Record<string, number[]>; delta: number };
    const sig = (k: string) => Float64Array.from({ length: 21 }, (_, m) => r.d[k][m + 2] / -r.delta);
    const two = [unit(sig('Om'), 1, 20), unit(sig('y0'), 1, 20)];
    const all = ALL.map((k) => unit(sig(k), 1, 20));
    const out: string[] = [];
    for (const [lab, xs] of [['2ch', two], ['all', all]] as const) for (const p of [2, 4, 6, 8]) for (const from of [1, 7]) {
      if (lab === '2ch' && p > 6) continue;
      const poles = pronyShared(xs, p, from, 20);
      const dom = poles[0];
      const mx = Math.max(...poles.filter((q) => q.share >= 0.1).map((q) => q.lambda));
      out.push(`${lab} p${p} m${from}: dom ${fx(dom?.lambda)}${dom && dom.f > 0 ? `@${dom.f.toFixed(1)}` : ''} max10 ${fx(mx)}`);
    }
    if (RPS) for (const from of [1, 7]) { const e = realPlusSwing(two, from, 20); out.push(`rps m${from}: λ ${fx(e.lambda)} σ ${fx(e.sigma)} f ${fx(e.f)} rel ${e.rel.toFixed(3)}`); }
    console.log(`${name} ${v} k${k0} ${ch} truth ${fx(truth)} | ${out.join(' | ')}`);
  }
}
