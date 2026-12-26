/**
 * After the turn at the top (order 24, step B): which of a player's hands ride on from there. The ride's own numbers go until so many seconds after its highest nose; from there on the game's own balance rides, and the stick and the stance are
 * looked for: every `slot` s each of `stances` with each of `sticks` and each of `trims`, and the `wide` best ways go on (a beam). What is found is written as hands of the ride (`then` of `src/dev/faceDrive.ts`), ridden once more from the start.
 *   env ADDRESS=<file> WAVEGZ=<file.wave.gz> (or SEA, KEEPWAVE, SWELL, SEED: `exactSea.ts`) ENDJOB=<json> OUT=<jsonl> node dist/wall-turn/ending.mjs
 * ENDJOB: `{ file, line, cuts: [s after the highest nose], slot, wide, stay (s after the highest nose), stances, sticks, trims, keep: so many of the best are written, table: a table's file (then the ride first goes with its answers, and what the body was sent is the ride from there on) }`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { answered, asRidden, bench, WATCH, type Answers } from './answers';
import { exactSea } from './exactSea';
import { EASIER, STEP, judge, r, rideOf, specOf, wallOf, type Any, type Ride } from './wholeRide';

type Stance = 'R2' | 'L2' | 'tall';
const job = JSON.parse(readFileSync(process.env.ENDJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), Y = WATCH.length;
writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
const lines = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === 'last' ? lines[lines.length - 1] : lines[job.line ?? 0], w = wallOf(line); let ride: Ride = rideOf(line.spec); exactSea();
/** A table as `tables.ts` keeps it. */
const tableFrom = (file: string): Answers => { const T = JSON.parse(readFileSync(file, 'utf8')) as Any; return { ...T, S: Float64Array.from(T.S), K: Float64Array.from(T.K), n: T.n ?? 37 } as Answers; };
if (job.table) { const T = tableFrom(job.table), alone = judge(answered(ride, w), EASIER), g = answered(ride, w, T, { stay: 3 }), with_ = judge(g, EASIER); console.log(`alone: ${alone.whole ? 'whole' : 'not whole'}, nose ${alone.nose}, stands ${alone.up} s, falls ${alone.alive} ${alone.why}; with its table: ${with_.whole ? 'WHOLE' : 'not whole'}, nose ${with_.nose}, stands ${with_.up} s, falls ${with_.alive} ${with_.why}`); ride = asRidden(ride, T, g.numbers!); }
const slot = Math.round((job.slot ?? 0.5) / STEP), wide = (job.wide ?? 16) as number, stay = Math.round((job.stay ?? 5) / STEP), stances = (job.stances ?? ['R2', 'tall', 'L2']) as Stance[], sticks = (job.sticks ?? [-0.7, 0, 0.7]) as number[], trims = (job.trims ?? [-1, 0, 1]) as number[];
type Hand = [number, Stance, number];
const own = answered(ride, w), first = judge(own, EASIER), top = Math.round(first.t / STEP); console.log(`the ride itself ${JSON.stringify(first)}`);
interface Way { at: Any; hands: Hand[]; cost: number; end: number }
const best: { cut: number; hands: Hand[]; up: number; cost: number }[] = [];
for (const cut of job.cuts as number[]) {
  const till = top * STEP + cut, plan = { ...ride.plan, till }, b = bench({ ...ride, plan }, w), run = b.run as Any, next = run.drive.next.bind(run.drive), seen = new Float64Array(Y); let hand: Hand = [0, 'R2', 0], n = 0;
  run.drive.next = (t: number, board: Any, high: number): Any => { const i = next(t, board, high); if (t <= till + 1e-6) return i; return { paddle: false, popUp: false, steer: run.side * hand[0], ...(hand[1] === 'R2' ? { compress: 1 } : hand[1] === 'L2' ? { crouch: 1 } : {}), ...(hand[2] ? { trim: hand[2] } : {}) }; };
  const from = Math.floor(till / STEP + 1e-6); while (n < from) { run.step(); n += 1; } if (b.fell()) { console.log(`cut ${cut}: down before it (${b.fell()})`); continue; }
  let ways: Way[] = [{ at: b.now(), hands: [], cost: 0, end: n }], done: Way[] = [];
  while (ways.length && n < top + stay) {
    const next_: Way[] = [];
    for (const [k, o] of ways.entries()) for (const s of stances) for (const x of sticks) for (const t of trims) {
      b.back(o.at); hand = [x, s, t]; let cost = 0, i = 0; for (; i < slot; i += 1) { b.step(seen); if (b.fell()) break; const at = (q: (typeof WATCH)[number]): number => seen[WATCH.indexOf(q)]; cost += (Math.max(0, at('danger') - 0.5) / 0.3) ** 2 + (Math.max(0, at('posture') - 0.5) / 0.3) ** 2 + 0.2 * Math.max(0, 1 - at('green')) ** 2; }
      const v = run.session.board.velocity, pace = Math.hypot(v.x, v.z), way: Way = { at: undefined, hands: [...o.hands, [x, s, t]], cost: o.cost + cost, end: n + i };
      if (b.fell() || run.face.over) { done.push(way); continue; }
      way.at = b.now(); (way as Any).rank = way.cost + 6 * seen[0] ** 2 + 6 * seen[1] ** 2 + 4 * Math.max(0, 5 - pace) ** 2; (way as Any).from = k; next_.push(way);
    }
    next_.sort((a, c) => (a as Any).rank - (c as Any).rank); const of: number[] = []; ways = []; for (const x of next_) { const k = (x as Any).from as number; of[k] = (of[k] ?? 0) + 1; if (of[k] > 5) continue; ways.push(x); if (ways.length >= wide) break; }
    n += slot; done.sort((a, c) => c.end - a.end || a.cost - c.cost); done.length = Math.min(done.length, 40);
    console.log(`  ${minutes()} min, cut ${cut}: ${r((n - top) * STEP)} s after the top, ${next_.length} up, least cost ${ways.length ? r(ways[0].cost, 1) : '-'}`);
  }
  for (const x of [...ways, ...done].slice(0, 12)) best.push({ cut, hands: x.hands, up: r((x.at ? n - top : x.end - top) * STEP), cost: x.cost });
}
best.sort((a, c) => Math.min(c.up, stay * STEP) - Math.min(a.up, stay * STEP) || a.cost - c.cost);
for (const x of best.slice(0, job.keep ?? 6)) {
  const till = r(top * STEP + x.cut, 6), then: [number, number, Stance, number][] = []; x.hands.forEach(([stick, s, trim], i) => { const at = r((Math.floor(till / STEP + 1e-6) + i * slot + 0.5) * STEP, 5), last = then[then.length - 1]; if (!last || last[1] !== stick || last[2] !== s || last[3] !== trim) then.push([at, stick, s, trim]); });
  const o: Ride = { ...ride, plan: { ...ride.plan, till }, hands: { ...ride.hands, then } }, g = answered(o, w, undefined, { stay: stay * STEP }), a = judge(g, EASIER); let most = 0; for (let k = top + 40; k < g.rows.length; k += 1) most = Math.max(most, g.seen[k * Y]);
  write({ cut: x.cut, then, found: x.up, out: a, late: r(most), at: { moment: (w as Any).moment, along: line.spec.along, high: (w as Any).high }, spec: specOf(o, w) }); console.log(`${x.cut} s after the top, hands ${JSON.stringify(then)}: stands ${a.up} s, falls ${a.alive} (${a.why || 'to the end'}), most danger after the turn ${r(most)}, cost ${r(x.cost, 1)}`);
}
console.log(`${minutes()} min`);
