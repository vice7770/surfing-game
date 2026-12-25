/**
 * Does a later stick save falls? The rule of `LINE.md` (24 December, 22:20 UTC): node later.mjs <run.jsonl[.gz] ...> [--json <file>]
 * The six ways that share a moment of the stick are taken together, left foot forward. For each wave the share of their rides that are up 5 s after the stand is compared with the share of the six ways with the stick at 0.5 s. A later moment saves falls if the mean of these differences by the wave
 * is above nothing with a chance of 0.05 or less (`signs` in `count.mjs`). Told beside it, deciding nothing: the same for those who are up when the wall comes, what ended the rides, and how fast those still up are.
 */
import { writeFileSync } from 'node:fs';
import { group, mean, mid, readRun, signs } from './count.mjs';
import { readHands } from './hands.mjs';

const f = (v, n = 2) => (Number.isFinite(v) ? v.toFixed(n) : '-'), args = process.argv.slice(2), json = args.includes('--json') ? args.splice(args.indexOf('--json'), 2)[1] : undefined, MOMENTS = [0.5, 1, 1.5, 2], T = [1.5, 2, 2.5, 3, 3.5, 4];
const all = args.flatMap((file) => {
  const { surfers, I } = readRun(file), H = readHands(file);
  return H.filter((h) => h.stance === 'regular' && /^s[\d.]+-/.test(h.way)).map((h) => {
    const q = surfers.find((o) => o.side === 'on' && o.stood && o.style === h.way && o.wave === h.put && o.startX === h.x && o.startOut === h.out);
    return { size: h.size, sea: h.sea, wave: h.wave, put: h.put, x: h.x, out: h.out, way: h.way, stick: Number(h.way.match(/^s([\d.]+)-/)[1]), up5: h.up5, came: h.came, why: h.why, fast: T.map((s) => q.live.find((o) => Math.abs(o[I.tS] - s) < 0.02)?.[I.throughWater] ?? null) };
  });
});
if (json) writeFileSync(json, all.map((o) => JSON.stringify(o)).join('\n') + '\n');
const share = (v, key) => v.filter((o) => o[key]).length / v.length, WHY = ['before the stick', 'first turn', 'white water', 'the wall', 'past 90 degrees', 'something else'];
for (const [name, set] of group(all, (o) => `${o.size}, ${o.out} m out`)) {
  const waves = [...group(set, (o) => `${o.sea}|${o.wave}`).values()], by = (key) => MOMENTS.map((s) => waves.map((w) => share(w.filter((o) => o.stick === s), key)));
  console.log(`\n### ${name}, seas ${[...new Set(set.map((o) => o.sea))].join(' and ')}, ${waves.length} waves, left foot forward\n\n| The stick at, s | Rides | Up 5 s after the stand | share by the wave | more than with 0.5 s, by the wave | waves that differ | chance | saves falls by the rule | Up when the wall comes | more than with 0.5 s, by the wave | chance |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |`);
  const five = by('up5'), come = by('came');
  MOMENTS.forEach((s, i) => {
    const v = set.filter((o) => o.stick === s), d = five[i].map((x, k) => x - five[0][k]), c = come[i].map((x, k) => x - come[0][k]), chance = signs(d);
    console.log(`| ${f(s, 1)} | ${v.length} | ${v.filter((o) => o.up5).length} | ${f(mean(five[i]))} | ${i ? f(mean(d)) : '-'} | ${i ? d.filter((x) => Math.abs(x) > 1e-9).length : '-'} | ${i ? f(chance, 3) : '-'} | ${i ? (mean(d) > 0 && chance <= 0.05 ? 'yes' : 'no') : '-'} | ${v.filter((o) => o.came).length} | ${i ? f(mean(c)) : '-'} | ${i ? f(signs(c), 3) : '-'} |`);
  });
  console.log(`\n| The stick at, s | ${WHY.join(' | ')} | still up |\n| --- |${WHY.map(() => ' --- |').join('')} --- |`);
  for (const s of MOMENTS) { const v = set.filter((o) => o.stick === s); console.log(`| ${f(s, 1)} | ${WHY.map((w) => v.filter((o) => o.why === w).length).join(' | ')} | ${v.filter((o) => !WHY.includes(o.why)).length} |`); }
  console.log(`\n| Through the water, m/s, those still up (rides, waves): the stick at, s | ${T.map((s) => `${s} s`).join(' | ')} |\n| --- |${T.map(() => ' --- |').join('')}`);
  for (const s of MOMENTS) console.log(`| ${f(s, 1)} | ${T.map((_, k) => { const v = set.filter((o) => o.stick === s && o.fast[k] !== null); return v.length ? `${f(mid(v.map((o) => o.fast[k])), 1)} (${v.length}, ${new Set(v.map((o) => `${o.sea}|${o.wave}`)).size})` : '-'; }).join(' | ')} |`);
}
