/**
 * The end of a whole ride made to stand by the stricter "up" of LINE.md (26 December, 06:13 UTC): the way up and the turn stay to the last digit; from `keep` s after the highest nose on the numbers are looked for anew, so that body and deck are near upright, the board
 * goes on, and what the plan hands over at its end is something that the game's own balance holds (`Care.beyond` watches it for some time more).
 *   env ADDRESS=<file> (SEA=<kept piece> KEEPWAVE SWELL SEED | WAVEGZ=<file.wave.gz>) LANDJOB=<json> OUT=<jsonl> node dist/wall-turn/land.mjs
 * LANDJOB: `{ file, line, table (first ridden with it: what the body was sent is the ride), keep: [s after the highest nose, …], till, beyond, stay (s after the highest nose), terms (put to those of CARE), without, price, rounds, base: ['own' (the plan cut at `keep`, the balance's own from there), 'plan'], hands (`then` after the plan's end), minutes, starts, price2 }`.
 * OUT: each round's ride; the last lines the best ride with `whole` by both measures.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { CARE, answered, asRidden, costOf, mended, quickly, stretched, watchFor, type Care } from './answers';
import { exactSea } from './exactSea';
import { tableFrom } from './together';
import { EASIER, STEP, judge, r, rideOf, specOf, wallOf, type Any, type Ride } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.LANDJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`); exactSea();
const line = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[job.line ?? 0], w = wallOf(line), stay = (job.stay ?? 3.4) as number; let first: Ride = rideOf(line.spec); watchFor(stay);
if (job.table) { const T = tableFrom(job.table), g = answered(first, w, T, { stay, soft: true }); first = asRidden(first, T, g.numbers!); }
const seen = (o: Ride): Any => { const g = answered(o, w, undefined, { soft: true, stay }), rows = g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6), out = judge({ rows, fell: g.fell, why: g.why }, EASIER); return { out, g }; };
const top = seen(first).out.t as number, short = (o: Any): string => `${o.whole ? 'WHOLE' : 'not whole'} (${o.wholeOld ? 'whole' : 'not'} by the old line), stands ${o.up} s, falls ${o.alive}${o.why ? ` (${o.why})` : ' (nobody watches any more)'}, nose ${o.nose}`; say(`the ride as it is: ${short(seen(first).out)}, highest nose at ${top} s`);
const best: { cost: number; ride: Ride; out: Any; note: string }[] = [];
for (const keep of job.keep as number[]) for (const base of (job.base ?? ['own', 'plan']) as string[]) {
  const from = Math.round(first.plan.from / STEP), till = Math.round((top + (job.till ?? 2.4)) / STEP), cut = top + keep;
  let ride: Ride = { ...first, ...(job.hands ? { hands: { ...first.hands, then: job.hands } } : {}) }; if (base === 'own') ride = { ...ride, plan: { ...ride.plan, till: Math.round(cut / STEP) * STEP } }; ride = stretched(ride, w, from, till);
  const care: Care = { ...CARE, price: job.price ?? 10, terms: [...CARE.terms.filter((t) => !(job.without ?? []).includes(t.of)), ...(job.terms ?? [
    { of: 'lean', fine: 15, unit: 8, when: 'flat' }, { of: 'deck', fine: 12, unit: 8, when: 'flat' }, { of: 'nose', fine: 9, unit: 4, when: 'flat' }, { of: 'nose', sign: -1, fine: -6, unit: 4, when: 1.5 }])], after: keep, beyond: job.beyond ?? 0.9 };
  let c = costOf(answered(ride, w, undefined, { soft: true, stay }), care), o = seen(ride).out, stale = 0; const note = `${base}, from ${keep} s after`; say(`${minutes()} min, ${note}: cost ${r(c.cost, 0)} (${c.parts.join(' ')}), ${short(o)}`);
  for (let k = 0; k < (job.rounds ?? 12) && stale < 3 && minutes() < (job.minutes ?? 60); k += 1) {
    quickly(k < (job.quick ?? 0), true); const m = mended(ride, w, care); if (!m.share) { say('   no change makes it better'); break; }
    stale = m.cost > 0.97 * m.was ? stale + 1 : 0; ride = m.ride; c = { cost: m.cost, danger: m.danger, parts: m.parts }; o = seen(ride).out; say(`   ${minutes()} min: ${m.share} of the change: cost ${r(m.was, 0)} -> ${r(c.cost, 0)} (${c.parts.join(' ')}), ${short(o)}`);
    write({ base, keep, round: k, whole: o.whole, cost: r(c.cost, 1), parts: c.parts, out: o, at: w, spec: specOf(ride, w), minutes: minutes() });
  }
  best.push({ cost: c.cost, ride, out: o, note });
}
best.sort((a, b) => Number(b.out.whole) - Number(a.out.whole) || a.cost - b.cost); for (const b of best) { say(`${b.note}: cost ${r(b.cost, 0)}, ${short(b.out)}`); } const b = best[0]; write({ way: 1, note: b.note, whole: b.out.whole, cost: r(b.cost, 1), out: b.out, at: w, spec: specOf(b.ride, w), minutes: minutes() }); say(`${minutes()} min`);
