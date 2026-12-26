/**
 * On which wall, and from which moment of it, does a whole ride fit best (LINE.md, "The wall's water at a real face's pace")? At each moment of a recorded wave the ride is begun as it begins on its own (`brought`: lengths with the wall's height, speeds with its root), or some metres further along from the white's end, and its table holds it. What it
 * comes to is written down: what it costs, how high the nose comes, how it ends. Nothing is made better, nothing is walked: only which place is nearest.
 *   env ADDRESS=<file> WAVEGZ0=<the ride's wave> FITJOB=<json> OUT=<jsonl> [SLOWWALL=face] node dist/wall-turn/fits.mjs
 * FITJOB: `{ file, line (none: the last whole one), waves: [{ name, file, from, to }], every (0.2 s), alongs ([0]: m further along), prices ([10, 30]), care, way (what is whole: `Want`, none: the turn alone), water (how much of the trial's water its own wave has, SLOWWALL; none: all of it), watch (how long a ride is looked at after its highest nose, s; none: 0.15 longer than `way.stay`) }`
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { CARE, answered, bench, brought, costOf, quickly, rulesOf, solveFor, watchFor, type Care } from './answers';
import { waterShare } from './slowWall';
import { EASIER, cameFrom, judge, r, rideOf, useWave, wallOf, wave, type Any, type Want } from './wholeRide';

const E = process.env, job = JSON.parse(readFileSync(E.FITJOB!, 'utf8')) as Any, OUT = E.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), WAY: Want = { ...EASIER, down: -20, skid: 75, stay: 1, ...job.way }, care: Care = { ...CARE, ...job.care };
writeFileSync(OUT, `${JSON.stringify({ job })}\n`); watchFor(job.watch ?? WAY.stay + 0.15, job.late); quickly(true);
const lines = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === undefined ? lines.filter((x) => x.whole).pop() ?? lines[lines.length - 1] : lines[job.line], ride = rideOf(line.spec), home = wallOf(line);
if (cameFrom()) useWave(cameFrom()!); if (job.water !== undefined) waterShare(job.water as number); const { rules } = rulesOf(ride, home, { thin: true }), T = ((job.prices ?? [10, 30]) as number[]).map((p) => solveFor(rules, p)), tell = (g: Any): string => { const o = judge(g, WAY); return `${o.whole ? 'WHOLE' : 'no'}, nose ${o.nose} at ${o.high}, down to ${o.lowest}, stands ${o.up}, falls ${o.alive}${o.why ? ` (${o.why})` : ''}`; };
console.log(`${minutes()} min, at home: ${tell(answered(ride, home, T[0]))}`);
waterShare(1); for (const one of job.waves as Any[]) {
  useWave(one.file as string); const list: Any[] = [];
  for (let m = one.from as number; m <= one.to + 1e-9; m += job.every ?? 0.2) for (const more of (job.alongs ?? [0]) as number[]) {
    wave!.seek(m); const x = wave!.front + wave!.way * (ride.start.along + more), high = wave!.highAt!(x); if (!(high > 0.5)) continue; const w = { moment: r(m, 3), high: r(high, 3) };
    const from = { ...ride, start: { ...ride.start, moment: w.moment, along: ride.start.along + more } }, own = brought(from, w, { ...rules, entry: [rules.entry[0] + more, rules.entry[1], rules.entry[2], rules.entry[3]] }); { const b = bench(own, w); for (let k = 0; k < 6; k += 1) b.run.step(); if (b.fell()) continue; }
    let best: Any; for (const t of T) { const g = answered(own, w, t, { soft: true }), c = costOf(g, care), o = judge(g, WAY); if (!best || c.cost < best.cost) best = { cost: c.cost, danger: c.danger, o, price: t.price }; }
    const { o } = best, row = { wave: one.name, moment: w.moment, high: w.high, share: r(wave!.shareAt!(x)), more, cost: r(best.cost, 1), danger: r(best.danger), whole: o.whole, nose: o.nose, at: o.high, lowest: o.lowest, up: o.up, alive: o.alive, why: o.why, speed: r(own.start.speed, 2), heading: r(own.start.heading, 1), ahead: r(own.start.ahead, 2), along: r(own.start.along, 2) };
    list.push(row); appendFileSync(OUT, `${JSON.stringify(row)}\n`);
  }
  list.sort((a, b) => a.cost - b.cost); console.log(`${minutes()} min, ${one.name}: ${list.length} beginnings`); for (const q of list.slice(0, 6)) console.log(`   from ${q.moment} s, ${q.more} m further along (${q.along} along, ${q.ahead} in front, ${q.speed} m/s, ${q.heading} off the beach), wall ${q.high}: cost ${q.cost}, ${q.whole ? 'WHOLE' : 'no'}, nose ${q.nose} at ${q.at}, down to ${q.lowest}, stands ${q.up}, falls ${q.alive}${q.why ? ` (${q.why})` : ''}`);
}
appendFileSync(OUT, `${JSON.stringify({ done: true, minutes: minutes() })}\n`); console.log(`${minutes()} min`);
