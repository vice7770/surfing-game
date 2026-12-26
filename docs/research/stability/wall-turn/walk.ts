/**
 * Walks a whole ride from wall to wall with its own answers (order 24, step B): the ride is ridden on a wall a little further on, the answers of `answers.ts` holding it, which also say what a somewhat other wall asks for; when it is whole
 * there, what the body was sent becomes the new ride, and its own answers are worked out for the next step. A step takes about half a minute, where steering with full knowledge (`follow`) took ten and got nowhere.
 *   env ADDRESS=<file> WALKJOB=<json> OUT=<jsonl> [BASE=<jsonl>] [WAVEGZ=<file.wave.gz>] node dist/wall-turn/walk.mjs
 * WALKJOB: `{ file, line, to, prices, step, least, most, unit, door, starts, minutes }`; `to`: walls as `search.ts` has them: `{ height, through, peel, points }`, `{ from, share: 1, high }` (from the wall it stands on into the recorded
 * wave), and from there `{ from }`: another moment of the recorded wave; `unit`: the share of the way that counts as "off by 1"; `door`: the share of the spread at which the 30 starts (`starts`: a file) are counted at each wall.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { answered, answersOf, asRidden, brought, door, type Answers } from './answers';
import { EASIER, between, fly, judge, mixed, r, recorded, rideOf, shapeOf, specOf, type Any, type Mixed, type Ride, type Shape, type Wall } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.WALKJOB!, 'utf8')) as Any, OUT = process.env.OUT!, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t), began = Date.now(), minutes = (): number => (Date.now() - began) / 60000, until = (job.minutes ?? 60) as number;
writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const lines = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), first = lines[job.line ?? lines.length - 1], base = first.spec, starts = job.starts ? ((JSON.parse(readFileSync(job.starts, 'utf8')) as Any).starts as number[][]) : [];
let ride: Ride = rideOf(base), now: Wall = base.strip ? shapeOf(base.strip) : base.mix ?? { moment: base.moment, along: base.along };
if (job.mirror) { const T = ride.rest.trials.options; ride = { ...ride, rest: { ...ride.rest, side: -ride.rest.side, trials: { ...ride.rest.trials, options: { ...T, stance: (T.stance ?? 'regular') === 'regular' ? 'goofy' : 'regular' } } } }; }
const told = (w: Wall): string => (recorded(w) ? `the recorded wave from ${r(w.moment)} s` : mixed(w) ? `${r(100 * w.share, 1)} % of the recorded wave from ${r(w.from)} s` : `${r(w.height, 3)} m, ${r(w.through)} m/s over it`), unit = (job.unit ?? 0.02) as number, prices = (job.prices ?? [3, 10, 30]) as number[];
{ const out = judge(fly(ride, now), EASIER); write({ at: now, out, spec: specOf(ride, now) }); say(`the ride itself ${JSON.stringify(out)}`); }
for (const [i, goal] of (job.to as Any[]).entries()) {
  const start = now, at = (f: number): Wall => {
    if (f === 0) return start;
    if (goal.height !== undefined) return between(start as Shape, goal as Shape, f);
    if (mixed(start)) return { ...start, from: start.from + f * ((goal.from ?? start.from) - start.from), share: start.share + f * ((goal.share ?? start.share) - start.share), high: start.high! + f * ((goal.high ?? start.high!) - start.high!) } as Mixed;
    return { from: goal.from, strip: start as Shape, share: f * goal.share, high: goal.high } as Mixed;
  }, room = goal.height !== undefined ? 0.5 : 0; let f = 0, step = (job.step ?? 0.1) as number, stuck = false;
  while (f < 1 - 1e-9 && !stuck && minutes() < until) {
    const u = Math.min(unit, 1 - f + room), made = answersOf(ride, at(f), { prices, hold: job.hold, toward: f - u >= -room ? [at(f + u), at(f - u)] : [at(f + u)] }), sure = starts.length && job.door ? made.list.map((T) => door(ride, at(f), T, starts, job.door, { by: job.by }).whole) : undefined;
    if (sure) say(`   ${told(at(f))}: from ${starts.length} starts at ${job.door} of the spread ${sure.join(', ')} are whole, at the prices ${prices.join(', ')}`);
    let done = false; for (let s = Math.min(step, 1 - f); !done; s /= 1.6) {
      if (s < (job.least ?? 0.004)) { stuck = true; break; }
      const w = at(f + s), from = brought(ride, w, made.list[0]); let best: { out: Any; ride: Ride; T: Answers } | undefined; const all: string[] = [];
      for (const T of made.list) { const g = answered(from, w, T, { wall: s / u, by: job.by }), out = judge(g, EASIER); all.push(`${T.price}: ${out.whole ? 'whole' : 'no'} nose ${out.nose} up ${out.alive}${out.why ? ` (${out.why})` : ''}`); if (out.whole && (!best || out.score > best.out.score)) { const n = asRidden(from, T, g.numbers!), again = judge(fly(n, w), EASIER); if (again.whole) best = { out: again, ride: n, T }; else all.push('not whole when ridden again'); } }
      write({ goal: i, way: r(f + s, 5), at: w, from: r(f, 5), whole: !!best, out: best?.out, all, door: sure, same: made.same, moved: made.moved, minutes: r(minutes(), 1), ...(best ? { price: best.T.price, spec: specOf(best.ride, w) } : {}) });
      say(`${r(minutes(), 1)} min, ${i}: ${r(100 * (f + s), 1)} % of the way, ${told(w)}: ${best ? `WHOLE${best.out.g13 ? ' G13' : ''} at price ${best.T.price} ${JSON.stringify(best.out)}` : `no (${all.join('; ')})`}`);
      if (best) { f += s; ride = best.ride; now = w; step = Math.min(job.most ?? 0.3, s * 1.5); done = true; }
    }
  }
  if (stuck || f < 1 - 1e-9) { write({ goal: i, stopped: r(f, 5), at: now, minutes: r(minutes(), 1) }); say(`stopped at ${r(100 * f, 1)} % of the way to wall ${i}`); break; }
}
write({ done: true, minutes: r(minutes(), 1) }); say(`${r(minutes(), 1)} min`);
