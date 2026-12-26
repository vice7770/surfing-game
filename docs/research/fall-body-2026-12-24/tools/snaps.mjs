// The table of `snaps.ts`: node snaps.mjs <lines.jsonl ...>
import { readFileSync } from 'node:fs';
const rows = process.argv.slice(2).flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l))), phases = ['falling', 'swimming', 'at the board', 'on it again'];
const arms = [...new Set(rows.map((r) => r.arm))];
for (const rate of [60, 30]) for (const p of phases) for (const arm of arms) {
  const v = rows.filter((r) => r.arm === arm && r.rate === rate), sum = (k) => v.reduce((n, r) => n + r[p][k], 0), n = sum('pictures'); if (!n) continue;
  const worst = v.reduce((a, r) => (r[p].most > a[p].most ? r : a)), share = (k) => `${((100 * sum(k)) / (2 * n)).toFixed(2)} %`;
  const off = v.flatMap((r) => r[p].off ?? []).sort((a, b) => a - b), at = (x) => (100 * off[Math.floor(x * (off.length - 1))]).toFixed(1);
  if (off.length) console.log(`${rate}/s ${p.padEnd(12)} ${arm.padEnd(6)} hands that have the board, off their hold: middle ${at(0.5)} cm, 90 % ${at(0.9)}, most ${at(1)}, over 5 cm ${((100 * off.filter((x) => x > 0.05).length) / off.length).toFixed(1)} % of ${off.length}`);
  const quick = v.flatMap((r) => r[p].speeds ?? []).sort((a, b) => a - b), then = (x) => quick[Math.floor(x * (quick.length - 1))];
  if (quick.length) console.log(`${rate}/s ${p.padEnd(12)} ${arm.padEnd(6)} hands past the chest: 99 % ${then(0.99)} m/s, 999 in 1000 ${then(0.999)}, most ${then(1)}, over 8 m/s ${((100 * sum('fast')) / quick.length).toFixed(2)} %`);
  console.log(`${rate}/s ${p.padEnd(12)} ${arm.padEnd(6)} ${v.length} falls, ${n} pictures: over 60° ${sum('over')} times in ${v.filter((r) => r[p].over).length} falls, most ${worst[p].most.toFixed(0)}° (${worst.fall}, ${worst[p].when.toFixed(2)} s) | upper arm past 90° ${share('upper')}, into the neck ${share('neck')}, raised behind ${share('back')}, forearm ${share('fore')}, elbow under 25° ${share('fold')}, hand in the trunk ${share('hand')}, deepest ${(100 * Math.max(...v.map((r) => r[p].deepest))).toFixed(0)} cm`);
}
if (process.env.LIST) for (const r of rows.filter((r) => r.arm === process.env.LIST)) for (const p of phases) if (r[p].over) console.log(`${r.rate}/s ${r.fall} ${p}: ${r[p].over} over, most ${r[p].most.toFixed(0)}° at ${r[p].when.toFixed(2)} s`);
