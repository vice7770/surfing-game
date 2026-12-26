/**
 * The start of a whole ride moved on purpose (order 24, step B): the ride begins later, or its board points further round, or it comes faster or from another place, step by step, and after each step it is made better from table to table (`mended`)
 * with that start held, until it is whole again. So it is asked what the start does to the body: the found rides stand at their muscles' limits in the last half second before the highest nose, where the board still has to come round by some 30 degrees.
 *   env ADDRESS=<file> WAVEGZ=<file.wave.gz> LATERJOB=<json> OUT=<jsonl> node dist/wall-turn/later.mjs
 * LATERJOB: `{ file, line, steps: [{ cut: so many s of the ride's beginning left out, heading: deg, speed: m/s, ahead: m, along: m (what the start changes by) }], step (the first share of a step tried, none: all of it), least (the smallest), rounds (tables a step may cost), prices, care, room: [fine, unit] (the numbers' limits watched too), nose, stay,
 * safe, free: so many rounds after the last step in which the start may move by itself, starts (a file), door: [shares of the spread counted after each step], minutes }`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { CARE, START, W, WATCH, answered, asRidden, bench, brought, costOf, door, mended, quickly, roomFor, rulesOf, solveFor, watchFor, type Care, type Rules } from './answers';
import { EASIER, STEP, judge, r, recorded, rideOf, specOf, wallOf, type Any, type Recorded, type Ride } from './wholeRide';

/** What LATERJOB asks for (`keepTogether.ts` keeps the wave first: TO, BASE, STARTSFILE). */
export function later(): void {
  const job = JSON.parse(readFileSync(process.env.LATERJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t), Y = WATCH.length, wet = createWaterSample(); writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  const lines = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === 'last' ? lines[lines.length - 1] : lines[job.line ?? 0], startsFile = process.env.STARTSFILE ?? job.starts, starts = startsFile ? ((JSON.parse(readFileSync(startsFile, 'utf8')) as Any).starts as number[][]) : [];
  let ride = rideOf(line.spec), now = wallOf(line) as Recorded; if (!recorded(now)) throw new Error('this is for a ride on a recorded wave');
  const care: Care = { ...CARE, ...job.care }, free = care.start, WANT = { ...EASIER, nose: (job.nose ?? EASIER.nose) as number, stay: (job.stay ?? 2.05) as number }; if (job.room) care.terms = [...care.terms, ...roomFor(job.room[0], job.room[1])]; watchFor(WANT.stay + 0.15); quickly(true);

  /** How a ride goes and what it asks of the body: the share of the last half second before the highest nose at a limit, for each number and for all; and how it comes to the foot. */
  function told(o: Ride, w: Recorded): Any {
    const g = answered(o, w), out = judge(g, WANT), top = g.rows.findIndex((q) => Math.abs(q.t - out.t) < 0.006), at = (i: number): number => { let n = 0; for (let k = Math.max(0, top - 29); k <= top; k += 1) if (g.seen[k * Y + i] >= 0.9995) n += 1; return r(n / 30); }, names = ['restAt', 'swingAt', 'legsAt', 'alongAt', 'twistAt'] as const, limits = Object.fromEntries(names.map((k) => [k.slice(0, -2), at(WATCH.indexOf(k))])) as Record<string, number>;
    limits.all = r(Object.values(limits).reduce((a, x) => a + x, 0) / 5); const foot = [...g.rows.slice(0, top + 1)].reverse().find((q) => q.high <= 0.12) as Any, b = bench(o, w); while (foot && b.run.time < foot.t - 1e-6) b.run.step();
    const { board } = b.run.session, c = board.centerOfMass, u = b.run.water.sampleAt(c.x, c.y, c.z, wet), n = board.orientation as Any, way = r((b.run.side * Math.atan2(2 * (n.x * n.z + n.w * n.y), 1 - 2 * (n.x ** 2 + n.y ** 2)) * 180) / Math.PI, 0);
    return { out, limits, foot: foot && { t: r(foot.t), through: r(Math.hypot(board.velocity.x - u.flowX, board.velocity.y - u.flowY, board.velocity.z - u.flowZ)), way, green: r(b.run.along), ahead: r(b.run.ahead) }, cost: costOf(answered(o, w, undefined, { soft: true }), care) };
  }
  const short = (a: Any): string => `${a.out.whole ? 'whole' : 'not whole'}, nose ${a.out.nose} at ${a.out.high}, stands ${a.out.up} s, falls ${a.out.alive}${a.out.why ? ` (${a.out.why})` : ''}, danger ${r(a.cost.danger)}, cost ${r(a.cost.cost, 0)}; at a limit ${Math.round(100 * a.limits.all)} % (${['rest', 'swing', 'legs', 'along', 'twist'].map((k) => `${k} ${Math.round(100 * a.limits[k])}`).join(', ')}); at the foot after ${a.foot?.t} s: ${a.foot?.through} m/s, ${a.foot?.way} deg, ${a.foot?.green} m of green`;
  /** The ride from so many ticks on (a multiple of the rules' stretch), and its rules: the surfer is put in there in the bench's own stance, at the place and pace the ride has then. */
  function cut(o: Ride, w: Recorded, R: Rules, c: number): { ride: Ride; w: Recorded; rules: Rules } {
    if (!c) return { ride: o, w, rules: R }; const j = c / R.hold, M = R.parts.length, b = bench(o, w); let s = 0, d = 0; for (let k = 0; k < R.from + c; k += 1) { if (k === R.from + c - 4) { s = b.run.along; d = b.run.ahead; } b.run.step(); }
    const rules: Rules = { ...R, ticks: R.ticks - c, S: R.S.subarray(c * W), A: R.A.slice(j), B: R.B.slice(j), C: R.C.slice(j), E: R.E.slice(j), seen: R.seen.subarray(c * Y), numbers: R.numbers.subarray(j * M), top: R.top - c, entry: [b.run.along, b.run.ahead, (b.run.along - s) / (4 * STEP), (b.run.ahead - d) / (4 * STEP)] };
    const a = bench(o, w); for (let k = 0; k < c; k += 1) a.run.step(); const { board } = a.run.session, plan = { ...o.plan, till: (o.plan.till ?? 4) - c * STEP } as Any; for (const p of R.parts) plan[p] = o.plan[p]!.slice(c); const to: Recorded = { ...w, moment: r(w.moment + c * STEP, 6) };
    const from: Ride = { ...o, start: { speed: Math.hypot(board.velocity.x, board.velocity.z), heading: (Math.atan2(a.run.side * board.velocity.x, board.velocity.z) * 180) / Math.PI, ahead: a.run.ahead, along: a.run.along, moment: to.moment }, hands: { ...o.hands, late: r((o.hands.late ?? 0) + c * STEP, 6) }, plan };
    return { ride: brought(from, to, rules), w: to, rules };
  }
  const count = (o: Ride, w: Recorded, R: Rules): Any => { if (!starts.length || !job.door) return undefined; const T = solveFor(R, 30), out: Any = {}; for (const f of job.door as number[]) { const early = door(o, w, T, starts, f, { foot: T.from }), foot = door(o, w, T, starts, f); out[f] = { start: early.whole, came: early.came, foot: foot.whole, cameFoot: foot.came }; } return out; };

  let a = told(ride, now), R = rulesOf(ride, now, { thin: true }).rules; { const d = count(ride, now, R); write({ at: now, out: a.out, limits: a.limits, foot: a.foot, door: d, spec: specOf(ride, now) }); say(`${minutes()} min, the ride itself: ${short(a)}${d ? `; door ${JSON.stringify(d)}` : ''}`); }
  let stopped = false;
  for (const [i, want] of (job.steps as Any[]).entries()) {
    let f = 0, step = (job.step ?? 1) as number; if (stopped) break;
    while (f < 1 - 1e-9 && !stopped) {
      let done = false; for (let s = Math.min(step, 1 - f); !done; s /= 2) {
        if (s < (job.least ?? 0.1) || minutes() > (job.minutes ?? 60)) { stopped = true; break; }
        const c = Math.round(((want.cut ?? 0) * s) / STEP / R.hold) * R.hold, q = cut(ride, now, R, c), from: Ride = { ...q.ride, start: { ...q.ride.start, ...Object.fromEntries(START.map(([k]) => [k, q.ride.start[k] + s * (want[k] ?? 0)])) } };
        // Ridden with the tables of the ride there is, softly, and made better from the best of them, the start held.
        let first: { cost: number; ride: Ride } | undefined; for (const price of (job.prices ?? [3, 10, 30, 100]) as number[]) { const T = solveFor(q.rules, price), g = answered(from, q.w, T, { soft: true }), x = costOf(g, care).cost; if (!first || x < first.cost) first = { cost: x, ride: asRidden(from, T, g.numbers!) }; }
        care.start = 1e5; let n = first!.ride, best: { ride: Ride; a: Any } | undefined, t = told(n, q.w); say(`   ${minutes()} min, step ${i}, ${r(100 * (f + s), 0)} %: ${short(t)}`); if (t.out.whole) best = { ride: n, a: t };
        for (let k = 0; k < (job.rounds ?? 6) && !(t.out.whole && t.cost.danger <= (job.safe ?? 0.85)); k += 1) {
          const m = mended(n, q.w, care, undefined, q.rules); if (!m.share) break; n = m.ride; t = told(n, q.w); say(`      ${minutes()} min: ${m.share} of the change, cost ${r(m.was, 0)} -> ${r(m.cost, 0)}: ${short(t)}`); if (t.out.whole && (!best || t.cost.cost < best.a.cost.cost)) best = { ride: n, a: t }; if (m.cost > 1000 && m.cost > 0.75 * m.was) break; if (best && m.cost > 0.93 * m.was) break;
        }
        const e = best ?? { ride: n, a: t }; write({ step: i, way: r(f + s, 4), at: q.w, whole: !!best, out: e.a.out, limits: e.a.limits, foot: e.a.foot, danger: r(e.a.cost.danger), cost: r(e.a.cost.cost, 1), minutes: minutes(), ...(best ? {} : { tried: true }), spec: specOf(e.ride, q.w) });
        if (best) { ride = best.ride; now = q.w; a = best.a; R = rulesOf(ride, now, { thin: true }).rules; f += s; step = Math.min(1, s * 2); done = true; say(`${minutes()} min, step ${i}, ${r(100 * f, 0)} %: WHOLE, start ${START.map(([k]) => `${k} ${r(ride.start[k])}`).join(', ')}: ${short(a)}`); }
      }
    }
    if (!stopped) { const d = count(ride, now, R); if (d) { write({ step: i, door: d }); say(`${minutes()} min, after step ${i}: door ${JSON.stringify(d)}`); } }
  }
  if (job.free && minutes() < (job.minutes ?? 60)) {
    // Now the start may move by itself, from the best there is.
    care.start = free; const goal = R; let n = ride, t = a; for (let k = 0; k < job.free; k += 1) { const m = mended(n, now, care, undefined, goal); if (!m.share) break; n = m.ride; t = told(n, now); say(`      ${minutes()} min, free: ${m.share} of the change, start by ${m.start.join(' ')}, cost ${r(m.was, 0)} -> ${r(m.cost, 0)}: ${short(t)}`); if (t.out.whole) { ride = n; a = t; } }
    R = rulesOf(ride, now, { thin: true }).rules; const d = count(ride, now, R); write({ free: true, at: now, whole: a.out.whole, out: a.out, limits: a.limits, foot: a.foot, door: d, spec: specOf(ride, now) }); say(`${minutes()} min, free: start ${START.map(([k]) => `${k} ${r(ride.start[k])}`).join(', ')}: ${short(a)}${d ? `; door ${JSON.stringify(d)}` : ''}`);
  }
  write({ done: true, stopped }); say(`${minutes()} min${stopped ? ', stopped on the way' : ''}`);
}
if (process.env.LATERJOB && !process.env.TO) later();
