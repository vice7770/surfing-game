/**
 * Makes the door of a whole ride wider (order 24, steps B and C): one list of numbers with its answers is made better for many starts at once (`widened` of `answers.ts`), from table to table.
 *   env ADDRESS=<file> WIDENJOB=<json> OUT=<jsonl> [WAVEGZ=<file.wave.gz>] node dist/wall-turn/widen.mjs
 * WIDENJOB: `{ file, line, early (so many seconds before the foot a start is put in, none: at the foot), shares: [the shares of the spread that are worked on, one after the other], rounds (for each), care, hold (the answers' price), starts (a file: other starts, only counted), count: [shares], minutes }`.
 * The starts worked on are the eight corners of the spread: speed, way and the white's place all off at once.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { CARE, answered, door, footOf, offBy, rulesOf, solveFor, widened, type Care, type Rules } from './answers';
import { EASIER, STEP, judge, r, rideOf, shapeOf, specOf, type Any, type Ride, type Wall } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.WIDENJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const line = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[job.line ?? 0], base = line.spec, w: Wall = base.strip ? shapeOf(base.strip) : base.mix ?? { moment: base.moment, along: base.along, high: line.at?.high }, care: Care = { ...CARE, ...job.care }, hold = (job.hold ?? 10) as number;
const starts = job.starts ? ((JSON.parse(readFileSync(job.starts, 'utf8')) as Any).starts as number[][]) : [], corners = [1, -1].flatMap((a) => [1, -1].flatMap((b) => [1, -1].map((c) => [a, b, c])));
let ride: Ride = rideOf(base), rules: Rules | undefined; const foot = footOf(ride, w), tick = (R: Rules): number => Math.max(R.from + 1, foot - Math.round((job.early ?? 0) / STEP));
function count(R: Rules, note: string): void {
  if (!starts.length) return; const T = solveFor(R, hold), out = judge(answered(ride, w), EASIER), all = ((job.count ?? [0.33, 0.5]) as number[]).map((share) => { const d = door(ride, w, T, starts, share, { foot: tick(R) }); return { share, whole: d.whole, up: d.up, lost: d.list.map((a, i) => (a.whole ? -1 : i)).filter((i) => i >= 0) }; });
  write({ note, door: all, out, at: w, spec: specOf(ride, w), minutes: minutes() }); say(`${minutes()} min, ${note}: nose ${out.nose} at ${out.high}, up ${out.alive}, light ${out.thin}; from ${starts.length} other starts ${all.map((x) => `${x.whole} whole and ${x.up} up at ${x.share} of the spread`).join(', ')}`);
}
rules = rulesOf(ride, w).rules; count(rules, 'as it was');
for (const share of job.shares as number[]) {
  let stale = 0; for (let k = 0; k < (job.rounds ?? 6) && stale < 2 && minutes() < (job.minutes ?? 90); k += 1) {
    rules ??= rulesOf(ride, w).rules; const ats = corners.map((z) => offBy(z, share, tick(rules!))), m = widened(ride, w, care, ats, rules, hold); if (!m.share) { say(`   ${minutes()} min: no change makes it better (${m.costs.map((x) => r(x, 0)).join(' ')})`); break; }
    stale = m.cost > 0.97 * m.was ? stale + 1 : 0; ride = m.ride; rules = undefined; const out = judge(answered(ride, w), EASIER);
    say(`   ${minutes()} min, ${share} of the spread: ${m.share} of the change: ${r(m.was, 0)} -> ${r(m.cost, 0)} (its own ${m.own.parts.join(' ')}; danger ${r(m.own.danger)}; the corners ${m.before.slice(1).map((x) => r(x, 0)).join(' ')} -> ${m.costs.slice(1).map((x) => r(x, 0)).join(' ')}), ${out.whole ? 'WHOLE' : 'not whole'}, nose ${out.nose} at ${out.high}, up ${out.alive}, light ${out.thin}, skid ${out.skid}`);
    write({ share, round: k, was: r(m.was, 1), cost: r(m.cost, 1), costs: m.costs.map((x) => r(x, 1)), danger: r(m.own.danger), out, whole: out.whole, at: w, spec: specOf(ride, w), minutes: minutes() });
  }
  rules ??= rulesOf(ride, w).rules; count(rules, `after ${share} of the spread`);
}
write({ done: true }); say(`${minutes()} min`);
