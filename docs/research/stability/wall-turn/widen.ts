/**
 * Makes the door of a whole ride wider (order 24, steps B and C): one list of numbers with its answers is made better for many meetings of surfer and wave at once (`widened` of `answers.ts`), from table to table.
 *   env ADDRESS=<file> WIDENJOB=<json> OUT=<jsonl> [WAVEGZ=<file.wave.gz>] [WAVEGZ0=<the other recording of the same wave>] node dist/wall-turn/widen.mjs
 * WIDENJOB: `{ file, line, early (so many seconds before the foot a start is put in; none: at the table's first tick), spread: { speed (share), way (deg), white, crest (m) }: what counts as 1, shares: [the shares of the spread that are worked
 * on, one after the other], waters: [shares of the way to the other recording that are ridden too], rounds (for each), care, room: [how near to its limit a number may go, the unit], hold (the answers' price), stay (watched so long after the
 * highest nose, s), quick, starts (a file: other starts, only counted), count: [shares], minutes }`.
 * The meetings worked on are the eight corners of the spread (speed, way and the white's place all off at once), the crest nearer and farther by itself where `spread.crest` is given, and the other waters.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { CARE, another, answered, footOf, quickly, roomFor, rulesOf, solveFor, watchFor, widened, type Care, type Rules, type Version } from './answers';
import { EASIER, STEP, highOf, judge, r, recorded, rideOf, specOf, wallOf, type Any, type Recorded, type Ride, type Wall } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.WIDENJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const lines = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === 'last' ? lines[lines.length - 1] : lines[job.line ?? 0], base = line.spec, w = wallOf(line), hold = (job.hold ?? 30) as number, care: Care = { ...CARE, ...job.care };
if (job.room) care.terms = [...care.terms, ...roomFor(job.room[0], job.room[1])];
const unit = { speed: 0.05, way: 5, white: 0.3, crest: 0, ...job.spread } as { speed: number; way: number; white: number; crest: number }, starts = job.starts ? ((JSON.parse(readFileSync(job.starts, 'utf8')) as Any).starts as number[][]) : [], corners = [1, -1].flatMap((a) => [1, -1].flatMap((b) => [1, -1].map((c) => [a, b, c])));
if (job.stay) watchFor(job.stay); quickly(!!job.quick, true);
let ride: Ride = rideOf(base), rules: Rules | undefined; const foot = footOf(ride, w), tick = (R: Rules): number => (job.early === undefined ? R.from + 1 : Math.max(R.from + 1, foot - Math.round(job.early / STEP)));
/** The same wave a share of the way to its other recording. */
const water = (share: number): Wall => { const o = w as Recorded; if (!recorded(w)) throw new Error('other waters are for a recorded wave'); return { first: { moment: o.moment, high: o.high! }, from: o.moment, share: 1 - share, high: o.high! }; };
const start = (z: number[], share: number, R: Rules): Version => ({ name: z.map((x) => r(x * share)).join(' '), at: { tick: tick(R), change: (run) => another(run, { speed: unit.speed * share * z[0], way: unit.way * share * z[1], white: unit.white * share * z[2], crest: unit.crest * share * (z[3] ?? 0) }) } });
const versions = (share: number, R: Rules): Version[] => [...corners.map((z) => start(z, share, R)), ...(unit.crest ? [1, -1].map((c) => start([0, 0, 0, c], share, R)) : []), ...((job.waters ?? []) as number[]).map((q) => ({ name: `water ${q}`, w: water(q) }))];
function count(R: Rules, note: string): void {
  const T = solveFor(R, hold), out = judge(answered(ride, w), EASIER), far = ((job.waters ?? []) as number[]).map((q) => { const a = judge(answered(ride, water(q), T), EASIER); return { q, whole: a.whole, alive: a.alive, nose: a.nose }; });
  const all = starts.length ? ((job.count ?? [0.1, 0.33]) as number[]).map((share) => { const list = starts.map((z) => judge(answered(ride, w, T, start(z, share, R)), EASIER)); return { share, whole: list.filter((a) => a.whole).length, up: list.filter((a) => a.alive >= 2).length, came: list.filter((a) => a.nose >= 45).length, noses: list.map((a) => a.nose), alive: list.map((a) => a.alive) }; }) : [];
  write({ note, door: all, waters: far, out, at: w, high: highOf(w), spec: specOf(ride, w), minutes: minutes() });
  say(`${minutes()} min, ${note}: nose ${out.nose} at ${out.high}, stands ${out.up} s, falls ${out.alive}, light ${out.thin}; from ${starts.length} other starts ${all.map((x) => `${x.whole} whole, ${x.up} up 2 s and ${x.came} over 45 at ${x.share} of the spread`).join(', ')}${far.length ? `; other waters ${far.map((x) => `${x.q}: ${x.whole ? 'whole' : `up ${x.alive}, nose ${x.nose}`}`).join(', ')}` : ''}`);
}
rules = rulesOf(ride, w).rules; count(rules, 'as it was');
for (const share of job.shares as number[]) {
  let stale = 0; for (let k = 0; k < (job.rounds ?? 6) && stale < 2 && minutes() < (job.minutes ?? 90); k += 1) {
    rules ??= rulesOf(ride, w, { quick: !!job.quick }).rules; const on = versions(share, rules), m = widened(ride, w, care, on, rules, hold); if (!m.share) { say(`   ${minutes()} min: no change makes it better (${m.costs.map((x) => r(x, 0)).join(' ')})`); if (job.quick && k === 0) { rules = undefined; } break; }
    stale = m.cost > 0.97 * m.was ? stale + 1 : 0; ride = m.ride; rules = undefined; const out = judge(answered(ride, w), EASIER);
    say(`   ${minutes()} min, ${share} of the spread: ${m.share} of the change: ${r(m.was, 0)} -> ${r(m.cost, 0)} (its own ${m.own.parts.join(' ')}; danger ${r(m.own.danger)}; the others ${m.before.slice(1).map((x) => r(x, 0)).join(' ')} -> ${m.costs.slice(1).map((x) => r(x, 0)).join(' ')}), ${out.whole ? 'WHOLE' : 'not whole'}, nose ${out.nose} at ${out.high}, stands ${out.up} s, falls ${out.alive}, light ${out.thin}, skid ${out.skid}`);
    write({ share, round: k, was: r(m.was, 1), cost: r(m.cost, 1), costs: m.costs.map((x) => r(x, 1)), danger: r(m.own.danger), out, whole: out.whole, at: w, spec: specOf(ride, w), minutes: minutes() });
  }
  rules = rulesOf(ride, w).rules; count(rules, `after ${share} of the spread`);
}
write({ done: true }); say(`${minutes()} min`);
