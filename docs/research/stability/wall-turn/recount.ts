/**
 * Counts told before 26 December, 06:13 UTC, once more by the stricter "up" of LINE.md: the same starts with the same numbers and the same table, both measures side by side. Nothing is searched.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz> | SEA=<kept piece> KEEPWAVE SWELL SEED] RECOUNTJOB=<json> OUT=<jsonl> node dist/wall-turn/recount.mjs
 * RECOUNTJOB: `{ items: [one of
 *   { name, file, line, table, stay, trace: every so many s }: one ride,
 *   { name, file, line, table | price, old, plan: [from, till] (ticks: begun earlier, ended later: `stretched`), starts, shares, put: [ticks before the foot, or 'plan', 'early', 'mid'] }: how many of the 30 starts are whole (`door`),
 *   { name, around: <what around.ts wrote> }: its starts, and the neighbours round its best ones] }`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { answered, footOf, offBy, rulesOf, solveFor, stretched, type Answers, type Told } from './answers';
import { exactSea } from './exactSea';
import { tableFrom } from './together';
import { EASIER, STEP, judge, r, rideOf, wallOf, type Any, type Ride, type Wall } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.RECOUNTJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), say = (t: string): void => console.log(t), write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`); writeFileSync(OUT, `${JSON.stringify({ job })}\n`); exactSea();
const lineOf = (file: string, n: number): Any => readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[n], middle = (l: number[]): number => { const s = [...l].sort((a, b) => a - b); return s.length ? r(s[s.length >> 1]) : 0; };
const ridden = (o: Ride, w: Wall, T: Answers | undefined, told: Told): Any => { const g = answered(o, w, T, { ...told, soft: true }), rows = g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6); return { ...judge({ rows, fell: g.fell, why: g.why }, EASIER), rows }; };
const both = (name: string, all: Any[]): void => { const count = (k: string): number => all.filter((a) => a[k]).length; say(`${r((Date.now() - began) / 60000, 1)} min, ${name}: ${count('wholeOld')} of ${all.length} whole by the game's fall, ${count('whole')} by the stricter line; up ${middle(all.filter((a) => a.nose >= 45).map((a) => a.alive))} and ${middle(all.filter((a) => a.nose >= 45).map((a) => a.up))} s in the middle of those over 45 (${all.filter((a) => a.nose >= 45).length})`); write({ name, of: all.length, wholeOld: count('wholeOld'), whole: count('whole'), over45: all.filter((a) => a.nose >= 45).length, list: all.map((a) => [a.nose, a.alive, a.up, a.wholeOld ? 1 : 0, a.whole ? 1 : 0]) }); };
for (const x of job.items as Any[]) {
  if (x.around) {
    const lines = readFileSync(x.around, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any), j = lines[0].job, base = lineOf(j.file, j.line === 'last' ? 0 : (j.line ?? 0)), ride = rideOf(base.spec), w = wallOf(base), T = tableFrom(j.table), mid = (j.middle ?? [0, 0, 0, 0]) as number[], box = j.box, stay = (j.stay ?? 2.6) as number;
    const halton = (k: number, b: number): number => { let f = 1, v = 0; for (let i = k; i > 0; i = Math.floor(i / b)) { f /= b; v += f * (i % b); } return v; }, spot = (k: number): number[] => (k === 0 ? [0, 0, 0, 0] : [2, 3, 5, 7].map((b) => 2 * halton(k, b) - 1));
    const go = (z: number[]): Any => { const s = ride.start; return ridden({ ...ride, start: { ...s, speed: s.speed * (1 + mid[0] + box.speed * z[0]), heading: s.heading + mid[1] + box.heading * z[1], along: s.along + mid[2] + box.along * z[2], ahead: s.ahead + mid[3] + box.ahead * z[3] } }, w, T, { stay }); };
    const told = lines.filter((l) => l.k !== undefined), all = told.map((l) => go(spot(l.k))); both(x.name, all); const same = told.filter((l, i) => l.nose === all[i].nose && Math.abs((l.alive ?? l.up) - all[i].alive) < 0.006).length; say(`   ${same} of ${told.length} rides came out as they were written down`);
    for (const [n, k] of told.map((l, i) => [l.cost as number, i]).filter(([, i]) => told[i].whole).sort((a, b) => a[0] - b[0]).slice(0, x.best ?? 1).entries()) both(`${x.name}, round its best start ${n + 1}`, Array.from({ length: j.m ?? 12 }, (_, i) => go(spot(told[k[1]].k).map((v, a) => v + 0.1 * spot(i + 1)[a])))); continue;
  }
  const line = lineOf(x.file, x.line ?? 0), w = wallOf(line); let ride = rideOf(line.spec); if (x.plan) ride = stretched(ride, w, x.plan[0], x.plan[1], !!x.old); const T = x.table ? tableFrom(x.table) : x.price ? solveFor(rulesOf(ride, w).rules, x.price) : undefined;
  if (!x.starts) {
    const a = ridden(ride, w, T, { stay: x.stay ?? 3 }), { rows, ...out } = a; write({ name: x.name, out }); say(`${x.name}: up ${out.alive} s by the game's fall (${out.why || 'to the end of the watch'}), ${out.up} s by the stricter line, highest nose ${out.nose} at ${out.t} s`);
    if (x.trace) for (const q of rows as Any[]) if (q.t >= out.t + 0.55 && Math.round(q.t / STEP) % Math.round(x.trace / STEP) === 0) say(`   ${r(q.t).toFixed(2)} s (${r(q.t - out.t).toFixed(2)} after): lean ${q.lean.toFixed(0)} (${q.tilt.toFixed(0)}), deck ${q.deck.toFixed(0)}, ${(100 * q.deep).toFixed(0)} cm under, nose ${q.pitch.toFixed(0)}, reserve ${q.left.toFixed(2)}, feet ${q.load.toFixed(2)}, ${q.high.toFixed(2)} high, ${q.s.toFixed(1)} m to the white, ${q.d.toFixed(1)} m from the crest`);
    continue;
  }
  const starts = (JSON.parse(readFileSync(x.starts, 'utf8')) as Any).starts as number[][], first = Math.round(ride.plan.from / STEP), foot = footOf(ride, w);
  for (const put of (x.put ?? ['plan']) as (number | string)[]) for (const share of x.shares as number[]) both(`${x.name}, put in ${typeof put === 'string' ? { plan: 'at the first tick of the table', early: 'out of the drop', mid: 'half way to the foot' }[put] : `${r(Number(put) * STEP)} s before the foot`}, ${share} of the spread`, starts.map((z) => ridden(ride, w, T, { stay: x.stay, at: offBy(z, share, put === 'plan' ? first + 1 : put === 'early' ? first + 3 : put === 'mid' ? Math.round((first + foot) / 2) : foot - Number(put)) })));
}
say(`${r((Date.now() - began) / 60000, 1)} min`);
