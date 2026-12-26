/**
 * The end of a whole ride made to stand by the stricter "up" of LINE.md (26 December, 06:13 UTC): the way up and the turn stay to the last digit; from `keep` s after the highest nose on the numbers are looked for anew, so that body and deck are near upright, the board
 * goes on, and what the plan hands over at its end is something that the game's own balance holds (`Care.beyond` watches it for some time more).
 *   env ADDRESS=<file> (SEA=<kept piece> KEEPWAVE SWELL SEED | WAVEGZ=<file.wave.gz>) LANDJOB=<json> OUT=<jsonl> node dist/wall-turn/land.mjs
 * LANDJOB: `{ file, line, table (first ridden with it: what the body was sent is the ride), keep: [s after the highest nose, …], till, beyond, stay (s after the highest nose), stages: [{ till, beyond, rounds, fine }] (in place of till and beyond), hands (`then` of the hands after the plan's end, their times from the highest nose on), terms (put to those of CARE), without, price, rounds, base: ['own' (the plan cut at `keep`, the balance's own from there), 'plan'], minutes, starts, door, many }`.
 * OUT: each round's ride, then the best one, and beside OUT its table (`.table.json`); `starts`: how many of the first `many` of them stand with it.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { ALL, CARE, LOT, answered, asRidden, costOf, keptAt, mended, offBy, quickly, rulesOf, solveFor, stretched, watchFor, type Care } from './answers';
import { exactSea } from './exactSea';
import { tableFrom } from './together';
import { EASIER, STEP, judge, r, rideOf, specOf, wallOf, type Any, type Ride } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.LANDJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`); exactSea();
const line = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[job.line ?? 0], w = wallOf(line), stay = (job.stay ?? 3.4) as number; let first: Ride = rideOf(line.spec); watchFor(stay);
if (job.table) { const T = tableFrom(job.table), g = answered(first, w, T, { stay, soft: true }); first = asRidden(first, T, g.numbers!); }
const seen = (o: Ride): Any => { const g = answered(o, w, undefined, { soft: true, stay }), rows = g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6), out = judge({ rows, fell: g.fell, why: g.why }, EASIER); return { out, g }; };
const top = seen(first).out.t as number, short = (o: Any): string => `${o.whole ? 'WHOLE' : 'not whole'} (${o.wholeOld ? 'whole' : 'not'} by the old line), stands ${o.up} s, falls ${o.alive}${o.why ? ` (${o.why})` : ' (nobody watches any more)'}, nose ${o.nose}`, under = (o: Ride): string => { const { out, g } = seen(o), l = g.rows.filter((q: Any) => q.t >= out.t + 1.05 && q.t <= out.t + 2.5), page = [...l].reverse().find((q: Any) => q.tilt <= 45 && q.deck <= 45); return `${r(100 * l.reduce((m: number, q: Any) => Math.max(m, q.deep), 0), 0)} cm under at most, by the page's tool within 45 degrees until ${page ? r(page.t - out.t) : 0} s`; }; say(`the ride as it is: ${short(seen(first).out)}, highest nose at ${top} s`);
const best: { cost: number; ride: Ride; out: Any; note: string }[] = [];
/** One after the other: the plan ends at `till` s after the highest nose, the balance's own rides on for `beyond` more, and only so long is watched. What comes much later than a tip-over says nothing about how to stop it, so the end is mended bit by bit. */
interface Stage { till: number; beyond: number; rounds?: number; fine?: number }
const stages = (job.stages ?? [{ till: job.till ?? 2.4, beyond: job.beyond ?? 0.9 }]) as Stage[];
for (const keep of job.keep as number[]) for (const base of (job.base ?? ['own', 'plan']) as string[]) {
  const from = Math.round(first.plan.from / STEP), topTick = Math.round(top / STEP), hands = job.hands ? (job.hands as [number, ...unknown[]][]).map(([t, ...x]) => [r(top + t, 4), ...x]) : undefined; let ride: Ride = { ...first, ...(hands ? { hands: { ...first.hands, then: hands } } : {}) } as Ride, c: ReturnType<typeof costOf> | undefined, o: Any, note = `${base}, from ${keep} s after`;
  if (base === 'own') ride = { ...ride, plan: { ...ride.plan, till: (topTick + Math.round(keep / STEP)) * STEP } };
  for (const [n, s] of stages.entries()) {
    const watched = s.till + s.beyond; watchFor(watched); ride = stretched(ride, w, from, topTick + Math.round(s.till / STEP));
    // What may not change is ridden once: all rides of this mending begin at the last stretch before `keep`.
    if (n === 0) { const free = topTick - from + keep / STEP; keptAt(ride, w, from + 3 * Math.ceil(free / 3) - 3); }
    const care: Care = { ...CARE, price: job.price ?? 10, terms: [...CARE.terms.filter((t) => !(job.without ?? []).includes(t.of)), ...(job.terms ?? [
      { of: 'lean', fine: 18, unit: 8, since: 1.2 }, { of: 'deck', fine: 12, unit: 8, since: 1.25 }, { of: 'nose', fine: 9, unit: 4, since: 1.2 }, { of: 'nose', sign: -1, fine: -8, unit: 4, since: 1.4 }, { of: 'deep', fine: 0.06, unit: 0.025, since: 1.0 }])], after: keep, beyond: s.beyond };
    note = `${base}, from ${keep} s after, plan to ${s.till}`; const at = (x: Ride): Any => { const g = answered(x, w, undefined, { soft: true, stay: watched }), rows = g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6); return { g, out: judge({ rows, fell: g.fell, why: g.why }, EASIER) }; };
    { const x = at(ride); c = costOf(x.g, care); o = x.out; say(`${minutes()} min, ${note}, watched to ${watched}: cost ${r(c.cost, 0)} (${c.parts.join(' ')}), ${short(o)}`); }
    for (let k = 0, stale = 0; k < (s.rounds ?? job.rounds ?? 12) && stale < 2 && c.cost > (s.fine ?? 0) && minutes() < (job.minutes ?? 60); k += 1) {
      quickly(job.quick !== 0, s.till + s.beyond > (job.thin ?? 2.2)); const m = mended(ride, w, care); if (!m.share) { say('   no change makes it better'); break; }
      stale = m.cost > 0.97 * m.was ? stale + 1 : 0; ride = m.ride; c = { cost: m.cost, danger: m.danger, parts: m.parts }; o = at(ride).out; say(`   ${minutes()} min: ${m.share} of the change: cost ${r(m.was, 0)} -> ${r(c.cost, 0)} (${c.parts.join(' ')}), ${short(o)}`);
      write({ base, keep, till: s.till, round: k, whole: o.whole, cost: r(c.cost, 1), parts: c.parts, out: o, at: w, spec: specOf(ride, w), minutes: minutes() });
    }
  }
  keptAt(); o = seen(ride).out; say(`   ${minutes()} min, ${note}, watched to ${stay}: ${short(o)}, ${under(ride)}`); write({ base, keep, done: true, whole: o.whole, cost: r(c!.cost, 1), out: o, at: w, spec: specOf(ride, w), minutes: minutes() });
  best.push({ cost: c!.cost - 1e4 * Math.min(2.5, o.up ?? 0), ride, out: o, note }); watchFor(stay);
}
best.sort((a, b) => Number(b.out.whole) - Number(a.out.whole) || a.cost - b.cost); for (const b of best) { say(`${b.note}: cost ${r(b.cost, 0)}, ${short(b.out)}`); } const b = best[0]; write({ way: 1, note: b.note, whole: b.out.whole, cost: r(b.cost, 1), out: b.out, at: w, spec: specOf(b.ride, w), minutes: minutes() });
// The whole ride's own table on this water, and from how many starts near by it stands with it.
{
  const T = solveFor(rulesOf(b.ride, w, { thin: true }).rules, 30), file = OUT.replace('.jsonl', '.table.json'); writeFileSync(file, JSON.stringify({ from: T.from, ticks: T.ticks, hold: T.hold, parts: T.parts, n: T.n, high: T.high, price: 30, entry: T.entry, names: ALL.map(([k, x]) => [k, x]), lots: T.parts.map((p) => LOT[p]), S: Array.from(T.S, (x) => Number(x.toPrecision(10))), K: Array.from(T.K, (x) => Number(x.toPrecision(7))) }));
  say(`${minutes()} min: its table is in ${file.split('/').pop()}`);
  if (job.starts) { const starts = ((JSON.parse(readFileSync(job.starts, 'utf8')) as Any).starts as number[][]).slice(0, job.many ?? 12), tick = Math.round(b.ride.plan.from / STEP) + 1; for (const share of (job.door ?? [0.1]) as number[]) { const l = starts.map((z) => { const g = answered(b.ride, w, T, { soft: true, stay, at: offBy(z, share, tick) }); return judge({ rows: g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6), fell: g.fell, why: g.why }, EASIER); }); write({ door: share, whole: l.filter((o) => o.whole).length, wholeOld: l.filter((o) => o.wholeOld).length, of: l.length, list: l.map((o) => [o.nose, o.up, o.alive]) }); say(`   ${minutes()} min, ${share} of the spread: ${l.filter((o) => o.whole).length} of ${l.length} whole, ${l.filter((o) => o.wholeOld).length} by the old line`); } }
}
say(`${minutes()} min`);
