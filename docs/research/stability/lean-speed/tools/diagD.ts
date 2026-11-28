/**
 * 3.6l note 0.5 (README §0.5), deciding nothing: family D — C3a's reference (the steady turn with its own rates) with the
 * yaw rate's cost firmer and the twist cheaper — gated on the 24 cases with the same reader as the candidates.
 *
 *   npx rolldown docs/research/stability/lean-speed/tools/diagD.ts -o <s>/diagD.mjs --format esm && node <s>/diagD.mjs > results/diagD.md
 */
import { H, HIS, Replica, blendOf, factory } from './lib';
import { SHIPPED, SUMMARY_HEAD, evaluate, f1, gate, summary, type Config } from './evalLib';

const RAILS: ('zero' | 'schedule')[] = ['zero', 'schedule'];
const ship = evaluate(SHIPPED, RAILS);
console.log('# 3.6l note 0.5: family D, a diagnostic (C3a\'s reference with its own rates; the yaw rate\'s cost × r; the twist\'s commandScale × t)');
console.log('');
console.log(SUMMARY_HEAD);
const lines: string[] = [];
for (const rs of [1, 0.5, 0.25]) for (const ts of [1, 2, 4]) {
  const w = { ...HIS, stateScale: HIS.stateScale.map((v, i) => (i === 4 ? v * rs : v)), commandScale: [HIS.commandScale[0], HIS.commandScale[1] * ts] };
  const cfg: Config = {
    name: `D r × ${rs}, twist × ${ts}`,
    make: () => { let prev: number[] | undefined; return new Replica(factory(w), { reference: (ref) => { const x = ref.x.slice(); if (prev) { x[3] = (ref.x[2] - prev[2]) / H; x[1] = (ref.x[0] - prev[0]) / H; } prev = ref.x.slice(); return { x, u: ref.u }; } }); },
    loop: (dp, v, r) => blendOf(factory(w), v, dp, r),
  };
  const rows = evaluate(cfg, RAILS);
  const g = gate(rows, ship);
  console.log(summary(cfg.name, rows, ship));
  const n = (k: string) => g.filter((x: any) => x[k]).length;
  lines.push(`| ${cfg.name} | ${n('faster')} (${f1(Math.min(...g.map((x) => x.ratio)), 2)}) | ${n('wrongYaw')}, ${n('wrongHead')} | ${n('ankle')}, ${n('feet')} | ${n('damping')}, ${n('settled')} | **${n('pass')} of 24** |`);
}
console.log('');
console.log('| diagnostic | 1 faster: least ratio | 2 yaw rate, heading | 3 ankle, feet | 4 damping, settled | passes |');
console.log('| --- | --- | --- | --- | --- | --- |');
for (const l of lines) console.log(l);
