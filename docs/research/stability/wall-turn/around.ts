/**
 * A ride with its table from many starts near its own (order 24, step B): on water that is not the ride's own (another recording, or the exact sea), where it falls by a hair, one of its neighbours may be whole, and what counts is how much room there is round it. First `n` starts spread evenly over the box, then for the best whole ones
 * `m` more in a tenth of the box round each: the one with the most whole neighbours stands in the middle of its door.
 *   env ADDRESS=<file> (WAVEGZ=<file.wave.gz> | SEA=<kept piece> KEEPWAVE SWELL SEED) AROUNDJOB=<json> OUT=<jsonl> node dist/wall-turn/around.mjs
 * AROUNDJOB: `{ file, line, table (none: measured first at `price`), box: { speed (share), heading (deg), along, ahead (m) }, middle: [the same four: where the box's middle lies, off the ride's start], n, best, m, stay, care, minutes }`. OUT: a line for each start; for the best ones the ride as it was ridden, with `room`: how many of `m` are whole.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { CARE, W, another, answered, asRidden, bench, rulesOf, sense, solveFor, type Answers, type Care } from './answers';
import { exactSea } from './exactSea';
import { costOf, tableFrom } from './together';
import { EASIER, judge, r, rideOf, specOf, wallOf, type Any, type Ride } from './wholeRide';

if (process.env.AROUNDJOB) {
  const job = JSON.parse(readFileSync(process.env.AROUNDJOB, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`); exactSea();
  const lines = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === 'last' ? lines[lines.length - 1] : lines[job.line ?? 0], ride = rideOf(line.spec), w = wallOf(line), care: Care = { ...CARE, ...job.care }, stay = (job.stay ?? 2.6) as number;
  const T: Answers = job.table ? tableFrom(job.table) : solveFor(rulesOf(ride, w, { thin: true }).rules, job.price ?? 30), box = { speed: 0.03, heading: 3, along: 0.4, ahead: 0.3, ...job.box }, middle = (job.middle ?? [0, 0, 0, 0]) as number[];
  const halton = (k: number, base: number): number => { let f = 1, x = 0; for (let i = k; i > 0; i = Math.floor(i / base)) { f /= base; x += f * (i % base); } return x; }, spot = (k: number): number[] => (k === 0 ? [0, 0, 0, 0] : [2, 3, 5, 7].map((b) => 2 * halton(k, b) - 1));
  // A surfer who came by himself has no start of the ride's own: what is told of him where he is taken over is changed instead.
  const from = (z: number[]): Ride => { const s = ride.start; if (ride.enter) { const { run } = bench(ride, w), told = new Float64Array(W), { tick, q } = ride.enter; for (let k = 0; k < tick; k += 1) run.step(); another(run, { speed: middle[0] + box.speed * z[0], way: middle[1] + box.heading * z[1], white: middle[2] + box.along * z[2], crest: middle[3] + box.ahead * z[3] }); sense(run, told, 0, q); return z.some((x) => x) || middle.some((x) => x) ? { ...ride, enter: { tick, q, z: Array.from(told) } } : ride; } return { ...ride, start: { ...s, speed: s.speed * (1 + middle[0] + box.speed * z[0]), heading: s.heading + middle[1] + box.heading * z[1], along: s.along + middle[2] + box.along * z[2], ahead: s.ahead + middle[3] + box.ahead * z[3] } }; };
  interface One { z: number[]; own: Ride; out: Any; cost: number; danger: number; numbers: Any }
  const go = (z: number[]): One => { const own = from(z), g = answered(own, w, T, { soft: true, stay }), c = costOf(g, care, stay), out = judge({ rows: g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6), fell: g.fell, why: g.why }, EASIER); return { z, own, out, cost: c.cost, danger: c.danger, numbers: g.numbers }; };
  const all: One[] = []; for (let k = 0; k < (job.n ?? 64) && minutes() < (job.minutes ?? 60); k += 1) { const o = go(spot(k)); all.push(o); write({ k, z: o.z.map((x) => r(x)), whole: o.out.whole, nose: o.out.nose, up: o.out.up, alive: o.out.alive, cost: r(o.cost, 0), danger: r(o.danger) }); }
  const whole = all.filter((o) => o.out.whole).sort((a, b) => a.cost - b.cost); say(`${minutes()} min: ${whole.length} of ${all.length} starts whole, ${all.filter((o) => o.out.nose >= 45).length} over 45; ${whole.slice(0, 12).map((o) => `${o.z.map((x) => r(x, 1)).join('/')} stands ${o.out.up} s, falls ${o.out.alive}, nose ${o.out.nose}, cost ${r(o.cost, 0)}`).join('; ')}`);
  for (const o of whole.slice(0, job.best ?? 5)) {
    let n = 0, up = 0; const m = (job.m ?? 12) as number; for (let k = 1; k <= m && minutes() < (job.minutes ?? 60); k += 1) { const a = go(o.z.map((x, i) => x + 0.1 * spot(k)[i])); if (a.out.whole) n += 1; up += a.out.up / m; }
    write({ way: 1, at: w, whole: true, room: n, of: m, up: r(up), out: o.out, cost: r(o.cost, 1), danger: r(o.danger), start: o.own.start, spec: specOf(asRidden(o.own, T, o.numbers), w), law: specOf(o.own, w) }); say(`${minutes()} min: ${o.z.map((x) => r(x)).join('/')}: ${n} of ${m} close by whole, up ${r(up)} on average; ${JSON.stringify(o.own.start)}, nose ${o.out.nose}, stands ${o.out.up} s, falls ${o.out.alive}, danger ${r(o.danger)}`);
  }
  write({ done: true, minutes: minutes() });
}
