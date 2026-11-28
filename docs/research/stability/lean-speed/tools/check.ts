/**
 * 3.6l's controls on the harness (README §0.1): the reproduction of 3.6j's own-model loop, the replica against the
 * shipped controller tick for tick, `designOf` against `design()`, and the torque column.
 *
 *   npx rolldown docs/research/stability/lean-speed/tools/check.ts -o <s>/check.mjs --format esm && node <s>/check.mjs
 */
import { D, HIS, Replica, SPEEDS, STANCES, continuousPlantOf, designOf, factory, fmt, hisPlant, run, scheduledDesign, shipped, torqueColumn, torqueOf } from './check-deps';

const L: string[] = [];
const out = (s: string) => { L.push(s); console.log(s); };
// 1. 3.6j's own-model loop, 'off' rows (`results/model-loop.txt`): bank/roll/yaw at model.ts's recording ticks (the
// state after the update at k = 15, 30, 60, 89, i.e. x_16, x_31, x_61, x_90).
out('## 1. the reproduction of 3.6j `results/model-loop.txt` (off rows; ask `j`, rail 0)');
for (const [depth, speed] of [[0.3, 7.5], [0.45, 7], [0.3, 9.5], [0, 7.9]]) {
  const tr = run({ depth, speed, ask: 'j', rail: 'zero' }, shipped());
  const row = [16, 31, 61, 90].map((k) => `${fmt(-tr.x[k][2] * D)}/${fmt(-tr.x[k][0] * D)}/${(-tr.x[k][4] * D).toFixed(0)}`).join('  ');
  let maxU = 0;
  for (const u of tr.u) maxU = Math.max(maxU, Math.abs(u[0]));
  out(`depth ${depth} speed ${speed}: ${row} | max ankle ${maxU.toFixed(3)}`);
}
// 2. The replica against the shipped controller, every tick of 600, 12 points × 2 rails × the bench ask.
out('\n## 2. the replica against `PredictiveController.tick` (max |Δu| over 600 ticks; max |Δx|)');
let worst = 0, worstX = 0;
for (const st of STANCES) for (const v of SPEEDS) for (const rail of ['zero', 'schedule'] as const) for (const ask of ['bench', 'held'] as const) {
  const a = run({ depth: st.depth, speed: v, ask, rail }, shipped());
  const b = run({ depth: st.depth, speed: v, ask, rail }, new Replica(factory(HIS)));
  let du = 0, dx = 0;
  for (let k = 0; k < a.u.length; k += 1) for (let q = 0; q < 2; q += 1) du = Math.max(du, Math.abs(a.u[k][q] - b.u[k][q]));
  for (let k = 0; k < a.x.length; k += 1) for (let i = 0; i < 10; i += 1) dx = Math.max(dx, Math.abs(a.x[k][i] - b.x[k][i]));
  worst = Math.max(worst, du); worstX = Math.max(worstX, dx);
}
out(`48 runs: max |Δu| ${worst.toExponential(2)}, max |Δx| ${worstX.toExponential(2)}`);
// 3. designOf (no knobs) against design() through scheduledDesign, at the 12 points' knots and rails 0 and 10°.
out('\n## 3. `designOf` against `design()` (max |Δ| over Φ, Γ, K, L, Φ^N, the predictor terms)');
let dmax = 0;
for (const st of STANCES) for (const v of SPEEDS) for (const rail of [0, 10 / D]) {
  const p = hisPlant(v, st.depth, rail);
  const a = designOf(p.y, p.t, HIS, {});
  const b = scheduledDesign(v, st.depth, rail, HIS);
  const cmp = (x: number[][], y: number[][]) => { for (let i = 0; i < x.length; i += 1) for (let j = 0; j < x[i].length; j += 1) dmax = Math.max(dmax, Math.abs(x[i][j] - y[i][j])); };
  cmp(a.phi, b.phi); cmp(a.gamma, b.gamma); cmp(a.k, b.k); cmp(a.l, b.l); cmp(a.phiN, b.phiN);
  for (let j = 0; j < a.pred.length; j += 1) cmp(a.pred[j], b.pred[j]);
}
out(`24 designs: max |Δ| ${dmax.toExponential(2)}`);
// 4. The torque column: A x's change per N·m of ankle torque equals the plant's own rows at k_a and c_a.
out('\n## 4. the ankle torque column (A(k_a, c_a) x − A(0, 0) x = col · T(x), on random states)');
let tc = 0;
for (const st of STANCES) {
  const col = torqueColumn(7, st.depth, 0);
  const p = hisPlant(7, st.depth, 0);
  const p0 = hisPlant(7, st.depth, 0); p0.y.ankleStiffness = 0; p0.y.ankleDamping = 0;
  const a = continuousPlantOf(p.y, p.t), a0 = continuousPlantOf(p0.y, p0.t);
  for (let trial = 0; trial < 5; trial += 1) {
    const x = Array.from({ length: 10 }, (_, i) => Math.sin(1.7 * i + trial));
    const T = torqueOf(x);
    for (let i = 0; i < 10; i += 1) {
      const lhs = a[i].reduce((s, v, j) => s + v * x[j], 0) - a0[i].reduce((s, v, j) => s + v * x[j], 0);
      tc = Math.max(tc, Math.abs(lhs - col[i] * T));
    }
  }
}
out(`15 states: max residual ${tc.toExponential(2)}`);
export { L };
