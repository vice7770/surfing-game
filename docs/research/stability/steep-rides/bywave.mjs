/**
 * Wave by wave: who gets up, who is still up when the wall comes and how fast they are then, what they bring to its foot; then the verdict by the rule of `LINE.md` (24 December, 23:10 UTC: a way arrives on at least a third of the waves) and, if none does, what is missing (25 December, 03:15 UTC).
 * node bywave.mjs <run.jsonl[.gz] ...> [--json <file>]. Left and right foot forward are told apart, and so are the sizes and the stands.
 */
import { writeFileSync } from 'node:fs';
import { group, mid, readRun } from './count.mjs';
import { WANT, readHands } from './hands.mjs';

const f = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n) : '-'), spread = (v, n = 1) => (v.length ? `${f(mid(v), n)} (${f(Math.min(...v), n)} to ${f(Math.max(...v), n)})` : '-');
const args = process.argv.slice(2), json = args.includes('--json') ? args.splice(args.indexOf('--json'), 2)[1] : undefined, pops = [];
const all = args.flatMap((file) => {
  const { control, surfers, I } = readRun(file), H = readHands(file);
  // The pop-ups: every put-in once, by the surfer who paddled in (the first of its ways).
  for (const v of group(surfers.filter((q) => q.side === 'on'), (q) => `${q.start}|${q.wave}|${q.style.includes('@')}`).values()) { const end = v.find((q) => q.ended); pops.push({ key: `${control.swell}, ${v[0].style.includes('@') ? 'right' : 'left'} foot forward, ${v[0].startOut} m out`, stood: v.some((q) => q.stood), asked: v.some((q) => q.asked), cause: end?.cause ?? null }); }
  return H.map((h) => { const q = surfers.find((o) => o.side === 'on' && o.stood && o.style === (h.stance === 'regular' ? h.way : `${h.way}@${h.stance}`) && o.wave === h.put && o.startX === h.x && o.startOut === h.out), row = q.cameAt === null ? undefined : q.live.find((o) => o[I.tS] === q.cameAt);
    return { size: h.size, sea: h.sea, wave: h.wave, put: h.put, x: h.x, out: h.out, way: h.way, foot: h.stance === 'regular' ? 'left' : 'right', end: Number.isFinite(h.end) ? h.end : null, came: q.cameAt, cameSpeed: row ? row[I.throughWater] : null, cameWhite: row ? row[I.whiteTo] : null, at: h.foot?.t ?? null, speed: h.foot?.speed ?? null, arrives: h.arrives }; });
});
if (json) writeFileSync(json, all.map((o) => JSON.stringify(o)).join('\n') + '\n');
for (const [name, set] of group(all, (o) => `${o.size}, ${o.foot} foot forward, ${o.out} m out`)) {
  const waves = [...group(set, (o) => `${o.sea}, ${o.wave}`)], ways = [...group(set, (o) => o.way)], third = waves.length / 3, p = pops.filter((o) => o.key === name), lost = p.filter((o) => o.asked && !o.stood);
  console.log(`\n### ${name}: ${ways.length} ways, ${waves.length} waves\n\nPop-ups: ${p.filter((o) => o.asked).length} asked for, ${p.filter((o) => o.stood).length} stood, ${lost.length} didn't (${[...group(lost, (o) => o.cause)].map(([c, v]) => `${c} ${v.length}`).join(', ') || '-'}).\n`);
  console.log('| Sea, wave | Surfers who stood up | Rides | Up when the wall comes | s after the stand | through the water then, m/s | At its foot, rides | m/s there | with 6.5 or more | Arrive, rides (ways) |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const [wave, v] of waves.sort((a, b) => a[1][0].sea - b[1][0].sea || a[1][0].wave - b[1][0].wave)) { const met = v.filter((o) => o.came !== null), at = v.filter((o) => o.at !== null), ok = v.filter((o) => o.arrives); console.log(`| ${wave} | ${new Set(v.map((o) => `${o.put}|${o.x}`)).size} | ${v.length} | ${met.length} | ${spread(met.map((o) => o.came))} | ${spread(met.map((o) => o.cameSpeed))} | ${at.length} | ${spread(at.map((o) => o.speed))} | ${at.filter((o) => o.speed >= WANT.speed[0]).length} | ${ok.length}${ok.length ? ` (${[...new Set(ok.map((o) => o.way))].join(', ')})` : ''} |`); }
  const on = (test) => waves.filter(([, v]) => v.some(test)).length, best = ways.map(([way, v]) => ({ way, n: new Set(v.filter((o) => o.arrives).map((o) => `${o.sea}|${o.wave}`)).size })).sort((a, b) => b.n - a.n)[0], there = on((o) => o.at !== null), fast = on((o) => o.speed >= WANT.speed[0]);
  console.log(`\nUp when the wall comes: ${set.filter((o) => o.came !== null).length} of ${set.length} rides, on ${on((o) => o.came !== null)} of ${waves.length} waves. At the foot on ${there}, with 6.5 m/s on ${fast}. The best way, ${best.way}, arrives on ${best.n}; a third is ${f(third, 1)}. ${best.n >= third ? '**Passes.**' : `Doesn't pass: ${there < third ? 'too few come to the foot' : fast < third ? 'they come to the foot, but too slow' : 'they come to the foot fast enough, but with the nose or the place wrong'}.`}`);
}
