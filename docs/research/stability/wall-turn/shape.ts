/**
 * Changes a whole ride wish by wish on its own wall (order 24, step B), from table to table (`mended` of `answers.ts`): lower on the wall, less light at the top, the nose higher, whatever `care` can say. The door is counted at the end of a wish.
 *   env ADDRESS=<file> SHAPEJOB=<json> OUT=<jsonl> [WAVEGZ=<file.wave.gz>] node dist/wall-turn/shape.mjs
 * SHAPEJOB: `{ file, line, wishes: [{ terms (put to those of `CARE`), rounds, enough (the cost at which the wish is met), tie, price, path, start }], prices, starts, door, nose, minutes }`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { CARE, answered, costOf, door, footOf, mended, rulesOf, solveFor, type Care, type Rules } from './answers';
import { EASIER, judge, r, rideOf, shapeOf, specOf, type Any, type Ride, type Wall } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.SHAPEJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const line = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[job.line ?? 0], base = line.spec, w: Wall = base.strip ? shapeOf(base.strip) : base.mix ?? { moment: base.moment, along: base.along, high: line.at?.high }, WANT = { ...EASIER, nose: (job.nose ?? EASIER.nose) as number }, starts = job.starts ? ((JSON.parse(readFileSync(job.starts, 'utf8')) as Any).starts as number[][]) : [];
const short = (o: Any): string => `nose ${o.nose} at ${o.high}, down to ${o.lowest}, level after ${o.levelAfter}, up ${o.alive}${o.why ? ` (${o.why})` : ''}, white ${o.white}, light ${o.thin}, skid ${o.skid}`;
let ride: Ride = rideOf(base), rules: Rules | undefined;
for (const [i, wish] of (job.wishes as Any[]).entries()) {
  const care: Care = { ...CARE, ...wish, terms: [...CARE.terms.filter((t) => !(wish.without ?? []).includes(t.of)), ...(wish.terms ?? [])] }; let c = costOf(answered(ride, w, undefined, { soft: true }), care), out = judge(answered(ride, w), WANT), stale = 0;
  say(`${minutes()} min, wish ${i} ${JSON.stringify(wish.terms ?? {})}: cost ${r(c.cost, 1)} (${c.parts.join(' ')}), danger ${r(c.danger)}, ${out.whole ? 'whole' : 'not whole'}, ${short(out)}`);
  for (let k = 0; k < (wish.rounds ?? 6) && c.cost > (wish.enough ?? 0) && stale < 2 && minutes() < (job.minutes ?? 60); k += 1) {
    rules ??= rulesOf(ride, w).rules; const m = mended(ride, w, care, rules); if (!m.share) { say('   no change makes it better'); break; }
    stale = m.cost > 0.97 * m.was ? stale + 1 : 0; ride = m.ride; rules = undefined; c = { cost: m.cost, danger: m.danger, parts: m.parts }; out = judge(answered(ride, w), WANT);
    say(`   ${minutes()} min: ${m.share} of the change, start by ${m.start.join(' ')}: cost ${r(m.was, 1)} -> ${r(c.cost, 1)} (${c.parts.join(' ')}), danger ${r(c.danger)}, ${out.whole ? 'WHOLE' : 'not whole'}, ${short(out)}`);
    write({ wish: i, round: k, whole: out.whole, danger: r(c.danger), cost: r(c.cost, 1), parts: c.parts, out, at: w, spec: specOf(ride, w), minutes: minutes() });
  }
  if (starts.length && job.door) { rules ??= rulesOf(ride, w).rules; const foot = footOf(ride, w), all = (job.prices ?? [10]).map((price: number) => door(ride, w, solveFor(rules!, price), starts, job.door, { foot }).whole); write({ wish: i, door: all, at: w, spec: specOf(ride, w), out }); say(`   ${minutes()} min: from ${starts.length} starts at ${job.door} of the spread ${all.join(', ')} are whole`); }
}
write({ done: true }); say(`${minutes()} min`);
