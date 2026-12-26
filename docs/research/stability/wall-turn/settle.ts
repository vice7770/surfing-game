/**
 * Makes a known whole ride safer on its own wall, for `search.ts` (order 24, step B). A ride found by a search is whole by a hair: its body leaves the room of its feet for half a second and is caught by luck, so the smallest change of
 * the wall or the start ends it. Here the ride is steered along itself, pass after pass, with its own safety counted beside the way (`GO.edge` of `wholeRide.ts`) and the way counted less; what comes out of a pass is the next one's way.
 * After each pass the ride is ridden once as it is and `starts` times from starts a little off, with the same numbers and nothing answering, so the count says how forgiving the movement itself is.
 *   env ADDRESS=<file> WALLJOB=<json> OUT=<jsonl> [BASE=<jsonl>] node dist/wall-turn/settle.mjs
 * WALLJOB: `{ file, line, mirror, passes, follow, starts, spread, minutes }`; `spread`: `{ speed (share), heading (deg), along, ahead (m) }`, normal.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { EASIER, LIMIT, begin, fly, follow, judge, r, rideOf, shapeOf, specOf, wayOf, STEP, type Any, type Ride, type Shape } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.WALLJOB!, 'utf8')) as Any, OUT = process.env.OUT!, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), began = Date.now(), minutes = (): number => (Date.now() - began) / 60000;
const base = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec)[job.line ?? 0].spec as Any;
let ride: Ride = rideOf(base, job.own); const wall: Shape = shapeOf(base.strip);
if (job.mirror) { const T = ride.rest.trials.options; ride = { ...ride, rest: { ...ride.rest, side: -ride.rest.side, trials: { ...ride.rest.trials, options: { ...T, stance: (T.stance ?? 'regular') === 'regular' ? 'goofy' : 'regular' } } } }; }
const limit = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1] as [number, number, number, number], along: [-0.3, 0.3, 0.012, 0.3] as [number, number, number, number], ...job.limit } as typeof LIMIT;
/** How long the body is out of its feet's room, s, how long the feet stand on less than a fifth of the weight, s, and the least margin of the point the body falls to. */
function room(o: Ride): Any {
  const { run, body } = begin(o, wall), rider = run.session.rider as Any; let out = 0, light = 0, down = false; rider.separate = (): void => { down = true; };
  for (let k = 1; k <= Math.round(((body.till ?? 4) + 0.6) / STEP) && !down; k += 1) { run.step(); if (rider.human.frozen) light += STEP; else if (rider.human.state.margin <= 0) out += STEP; } return { out: r(out), light: r(light) };
}
let state = ((job.seed ?? 1) * 7919 + 12345) >>> 0; const next = (): number => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, normal = (): number => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
const spread = { speed: 0.01, heading: 1, along: 0.1, ahead: 0.1, ...job.spread }, offs = Array.from({ length: job.starts ?? 24 }, () => [normal(), normal(), normal(), normal()]);
function forgiving(o: Ride): Any {
  let whole = 0, up = 0; for (const [a, b, c, d] of offs) { const s = o.start, q = judge(fly({ ...o, start: { ...s, speed: s.speed * (1 + spread.speed * a), heading: s.heading + spread.heading * b, along: s.along + spread.along * c, ahead: s.ahead + spread.ahead * d } }, wall), EASIER); if (q.whole) whole += 1; up += Math.min(2, q.alive ?? 0); }
  return { whole, of: offs.length, up: r(up / offs.length) };
}
const show = (pass: number, o: Ride, more: Any = {}): Any => { const out = judge(fly(o, wall), EASIER), line = { pass, out, room: room(o), forgiving: forgiving(o), minutes: r(minutes(), 1), ...more, spec: specOf(o, wall) }; write(line); console.log(JSON.stringify({ ...line, spec: undefined })); return out; };
writeFileSync(OUT, `${JSON.stringify({ job })}\n`); show(0, ride);
for (let pass = 1; pass <= (job.passes ?? 4) && minutes() < (job.minutes ?? 60); pass += 1) {
  const g = follow(ride, wayOf(ride, wall), wall, { limit, ...job.follow, ...(job.loud ? { say: (t: string) => console.log(t) } : {}) }), a = show(pass, g.ride, { off: g.off, ticks: g.ticks });
  if (a.whole || job.always) ride = g.ride; else { console.log('not whole any more: stopped'); break; }
}
