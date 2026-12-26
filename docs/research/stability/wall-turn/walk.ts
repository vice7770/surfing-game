/**
 * Walks a whole ride from wall to wall with its own answers (order 24, step B): the ride is ridden on a wall a little further on, its answers (`answers.ts`) holding it; then it is made better there from table to table (`mended`: the numbers
 * and the start) until it is whole and not close to a fall; that is the new ride, with its own answers for the next step. A round takes about half a minute.
 *   env ADDRESS=<file> WALKJOB=<json> OUT=<jsonl> [BASE=<jsonl>] [WAVEGZ=<file.wave.gz>] [WAVEGZ0=<file.wave.gz>: the recorded wave the ride comes from] node dist/wall-turn/walk.mjs
 * WALKJOB: `{ file, line, to, prices, step, least, most, tries (starts near by, at each wall), enough (what a ride may cost for no more of them to be tried, none: 45), rounds, safe, care, door, starts, minutes }`; `to`: walls as `search.ts` has them: `{ height, through, peel, points }`, `{ from, share: 1, high }` (from the wall it stands on into the
 * recorded wave), `{ water: 1 }`: the same wall, its water going over to the trial's in steps (SLOWWALL; `water` of the job: how much of it the ride begins in), or with `follow: 1` in one of the others beside the wall (`more`: so many m further along from the white's end he begins there), and from there `{ from }`: another moment of the recorded wave, or `{ moment, high }`: the recorded wave itself, without a mixture in between, and on it from moment to moment; `plan`: from when until when the body's numbers go, s (none: as the ride has them; before and after them the balance's own are taken); `cut`: the ride's own numbers go only until then, s, before that; `close`: every step's table is measured anew, closely, and not taken from the last round; `old`: the ride was stored before 26 December, 03:20 UTC (`stretched`); `home`: so many rounds on the ride's own wall first; `table`: a stored table of the ride (`tables.ts`, `land.ts`) by which it is first held where it is, on another water than its own, from `hold` starts near by (72), round `middle` (shares of the speed, degrees, m along, m in front); `swap`: another file of the same wave, on which the ride goes on (WAVEGZ is the one it comes from); `moment`, `high`: there from another moment, with the wall's height then; `nose`: how high it has to come on the way (none: 45 degrees); `stay`: how long he has to stand (none: 2.5 s), `watch`: how long the ride is looked at after its highest nose (none: 0.15 s longer than that; the line for the turn alone lets the nose come down within 1.5 s); `spread`: how far away the starts near by lie (1); `late`: so long at the most, when the nose isn't down yet by then (`watchFor`); `ahead`: a share of the way (0.02): what the wall so much further on asks for is measured with the rules, and the tables know it when a ride is put on the next wall; `fully`: the rules of a mending round are measured from both sides and at every stretch, also after the top (four times as slow); `aim`: how high it is mended to come (none: 48.5); `safe`: how near to a fall the ride may come before it is taken on; `quick`: the rounds measure their rules quickly, and a step's table comes from the last round of the step before; `after`: what comes later than 0.6 s after the highest nose is measured as closely as the rest; `down`: how far down the nose has to come after it, degrees (none: 0, below level); `skid`: how far the board may slide on the way up, degrees between where it points and where it goes through the water (none: 60); `stay`: how long it has to stay up after its highest nose (none: 2.5 s); `door`: the share of the spread at which the 30 starts (`starts`: a file) are counted.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { CARE, alongBy, answered, asRidden, brought, costOf, door, foretold, further, many, mended, moved, passedOn, quickly, rulesOf, solveFor, stretched, watchFor, type Care, type Rules } from './answers';
import { callHelpers, help, helped } from './helpers';
import { waterShare } from './slowWall';
import { SNAP, snapOf, told as snapTold } from './snap';
import { tableFrom } from './together';
import { EASIER, STEP, between, cameFrom, fly, judge as judged, mixed, r, recorded, rideOf, specOf, useWave, wallOf, wave, type Any, type Mixed, type Ride, type Shape, type Wall } from './wholeRide';

/** The walk that WALKJOB asks for; `more`: what is known only now (`keepWalk.ts`). */
export function walk(more: Any = {}): void {
  const job = { ...(JSON.parse(readFileSync(process.env.WALKJOB!, 'utf8')) as Any), ...more }, OUT = process.env.OUT!, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t), began = Date.now(), minutes = (): number => (Date.now() - began) / 60000, until = (job.minutes ?? 60) as number;
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  if (job.water !== undefined) waterShare(job.water as number);
  const lines = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), first = lines[job.line ?? lines.length - 1], base = first.spec, starts = job.starts ? ((JSON.parse(readFileSync(job.starts, 'utf8')) as Any).starts as number[][]) : [];
  let ride: Ride = rideOf(base), now = wallOf(first);
  // A ride that comes from a recorded wave to another one: it stands on the first with nothing of the second in it.
  // Its numbers are those that its own table sends there: a mixture is the same water only to the last digits, and a ride alone falls over less.
  if (recorded(now) && cameFrom() && !job.swap && job.to[0]?.from !== undefined) {
    const there = wave!, T = (useWave(cameFrom()!), solveFor(rulesOf(ride, now).rules, 30)); useWave(there); now = { first: { moment: now.moment, high: now.high! }, from: job.to[0].from, share: 0, high: job.to[0].high }; ride = asRidden(ride, T, answered(ride, now, T).numbers!);
  }
  // The helpers know only the two waves of the walk itself.
  if (process.env.CREW) callHelpers(process.env.CREW, Number(process.env.CREWS ?? 2));
  if (job.mirror) { const T = ride.rest.trials.options; ride = { ...ride, rest: { ...ride.rest, side: -ride.rest.side, trials: { ...ride.rest.trials, options: { ...T, stance: (T.stance ?? 'regular') === 'regular' ? 'goofy' : 'regular' } } } }; }
  if (job.cut) ride = { ...ride, plan: { ...ride.plan, till: job.cut as number } };
  if (job.plan) ride = stretched(ride, now, Math.round(job.plan[0] / STEP), Math.round(job.plan[1] / STEP), job.old);
  const told = (w: Wall): string => (waterShare() === 1 ? '' : `${r(100 * waterShare(), 0)} % of the trial's water, `) + (recorded(w) ? `the recorded wave from ${r(w.moment)} s` : mixed(w) ? `${r(100 * w.share, 1)} % of the recorded wave from ${r(w.from)} s` : `${r(w.height, 3)} m, ${r(w.through)} m/s over it`), prices = (job.prices ?? [3, 10, 30]) as number[], care: Care = { ...CARE, ...job.care }, safe = (job.safe ?? 0.75) as number;
  if (job.aim) care.terms = care.terms.map((t) => (t.of === 'nose' && t.when === 'top' ? { ...t, fine: job.aim as number } : t));
  /** What a ride has to be to be taken on: the easier turn, on the way perhaps with a lower nose. */
  const WANT = { ...EASIER, nose: (job.nose ?? EASIER.nose) as number, down: (job.down ?? EASIER.down) as number, skid: (job.skid ?? EASIER.skid) as number, stay: (job.stay ?? 2.5) as number };
  if (job.stay) watchFor(job.watch ?? job.stay + 0.15, job.late); quickly(!!job.quick && !job.fully, !!job.after || !!job.fully);
  /** What came out of a ride; with `snap` (what of the six lines of a snap is asked for on the way, `snap.ts`) whole is what keeps them. */
  const judge = (g: { rows: Any[]; fell?: number; why: string }, want: Any): Any => { const o = judged(g, want); if (!job.snap) return o; const s = snapOf(g.rows, g.fell, { ...SNAP, ...job.snap }); return { ...o, whole: !!s?.snap, snap: s }; };
  const short = (o: Any): string => job.snap ? `${snapTold(o.snap).replace(/^(no snap|SNAP) /, '')}, falls ${o.alive}${o.why ? ` (${o.why})` : ''}, white ${o.white}, light ${o.thin}` : `nose ${o.nose} at ${o.high}, slide ${o.skid}, down to ${o.lowest}, ${job.down ? `${-job.down} down` : 'level'} after ${o.levelAfter}, stands ${o.up} s, falls ${o.alive}${o.why ? ` (${o.why})` : ''}, white ${o.white}, light ${o.thin}`;
  { const out = judge(fly(ride, now), WANT); write({ at: now, out, spec: specOf(ride, now) }); say(`the ride itself ${JSON.stringify(out)}`); }
  /** Numbers spread evenly between 0 and 1. */
  const halton = (k: number, base: number): number => { let f = 1, x = 0; for (let i = k; i > 0; i = Math.floor(i / base)) { f /= base; x += f * (i % base); } return x; };
  /** A ride made better on a wall until it is whole and safe, or the rounds are over. A round lowers the cost and can still lose what was whole: the whole one that stays furthest from a fall is kept. */
  function better(n: Ride, w: Wall, goal: Rules, rounds: number): { ride: Ride; out: Any; danger: number; cost: number; rules?: Rules } {
    let c = costOf(answered(n, w, undefined, { soft: true }), care), out = judge(answered(n, w), WANT); say(`      ${r(minutes(), 1)} min: cost ${r(c.cost, 1)} (${c.parts.join(' ')}), danger ${r(c.danger)}, ${out.whole ? 'whole' : 'not whole'}, ${short(out)}`);
    let kept: { ride: Ride; out: Any; danger: number; cost: number; rules?: Rules } | undefined = out.whole ? { ride: n, out, danger: c.danger, cost: c.cost } : undefined;
    for (let k = 0; k < rounds && !(out.whole && c.danger <= safe) && minutes() < until; k += 1) {
      let m = mended(n, w, care, undefined, goal);
      // Rules measured quickly can point the wrong way where the numbers lie at their limits: then once more, measured fully.
      if (!m.share && job.quick && !job.fully) { quickly(false, true); m = mended(n, w, care, undefined, goal); quickly(true, !!job.after); if (m.share) say('      measured fully:'); }
      if (!m.share) { say('      no change makes it better'); break; }
      const lost = !job.snap && m.cost > 1000 && m.cost > 0.7 * m.was; n = m.ride; c = { cost: m.cost, danger: m.danger, parts: m.parts }; out = judge(answered(n, w), WANT); say(`      ${r(minutes(), 1)} min: ${m.share} of the change, start by ${m.start.join(' ')}: cost ${r(m.was, 1)} -> ${r(c.cost, 1)} (${c.parts.join(' ')}), danger ${r(c.danger)}, ${out.whole ? 'WHOLE' : 'not whole'}, ${short(out)}`);
      if (out.whole && (!kept || c.danger < kept.danger)) kept = { ride: n, out, danger: c.danger, cost: c.cost, rules: m.share <= 1 ? m.rules : undefined }; if (lost) { say('      it gets no better fast enough: a smaller step'); break; }
      if (out.whole && c.danger <= 0.9 && m.cost > 0.9 * m.was) break; // whole, not at the edge, and another round brings nothing
    }
    return kept ?? { ride: n, out, danger: c.danger, cost: c.cost };
  }
  /** The best ride on another wall out of many starts near the one that is worked out, held by the tables of `guesses`: where a ride with its table lands well is not smooth. */
  function landed(guesses: { ride: Ride; rules: Rules; on?: number; at?: Wall; last?: number }[], w: Wall, where: string): Ride {
    const good = guesses.map(() => 0), least = guesses.map(() => Infinity), enough = (job.enough ?? 45) as number; let rides = 0, by = '', first: { cost: number; ride: Ride } | undefined;
    // Each guess with the answers that hold on to its way, and with those that work out the best ride for the wall that comes (`foretold`).
    const sets = guesses.map((guess) => {
      const from = brought(guess.ride, w, guess.rules), hold = prices.map((price) => ({ T: solveFor(guess.rules, price), from, told: { soft: true, wall: guess.on } as Any, name: `held ${price}` })); if (!job.foretell || !guess.at) return hold;
      const mine = { ...care, last: guess.last };
      return [...(job.foretell as number[]).map((price) => { const { T, start } = foretold(guess.ride, guess.at!, guess.rules, mine, price, guess.on ?? 0); return { T, from: moved(from, start), told: { soft: true, wall: guess.on, safer: 1 } as Any, name: `foretold ${price}` }; }), ...hold];
    });
    // From each guess in turn, until a ride is found that costs no more than a good one does.
    const most = Math.ceil((job.tries ?? 24) / guesses.length), found = (): boolean => !!first && first.cost <= enough && rides >= 8, wide = (job.spread ?? 1) as number, some = helped() ? 4 * (helped() + 1) : 1;
    for (let k0 = 0; k0 < most && !found(); k0 += some) {
      // With helpers a few starts more are ridden than are looked at.
      const ks = Array.from({ length: Math.min(some, most - k0) }, (_, x) => k0 + x), near = (from: Ride, k: number): Ride => { const z = [2, 3, 5, 7].map((b) => 2 * halton(k + 1, b) - 1), a = from.start; return k ? { ...from, start: { ...a, speed: a.speed * (1 + 0.03 * wide * z[0]), heading: a.heading + 2 * wide * z[1], along: a.along + 0.3 * wide * z[2], ahead: a.ahead + 0.2 * wide * z[3] } } : from; };
      const came = sets.map((set) => set.map(({ T, from, told }) => many(ks.map((k) => ({ o: near(from, k), told })), w, T, care)));
      for (let x = 0; x < ks.length && !found(); x += 1) sets.forEach((set, i) => set.forEach(({ T, from, name }, y) => { const c = came[i][y][x]; rides += 1; if (c.fell === undefined) good[i] += 1; least[i] = Math.min(least[i], c.cost); if (!first || c.cost < first.cost) { first = { cost: c.cost, ride: asRidden(near(from, ks[x]), T, c.numbers!) }; by = `${i ? 'from the last two rides, ' : ''}${name}, start ${ks[x]}`; } }));
    }
    say(`   ${where}, ${told(w)}: ${good.join(' and ')} of ${rides} rides from starts near by don't fall, least cost ${least.map((x) => r(x, 0)).join(' and ')} (${by})`); return first!.ride;
  }
  if (job.table) {
    // Found on another water (the exact sea, today's wall): here its own numbers lose it soon, and so may its stored table. So it is begun from many starts near by (round `middle`), held by that table; what the body was sent in the best of them is the ride.
    const T = tableFrom(job.table), mid = (job.middle ?? [0, 0, 0, 0]) as number[]; let best: { cost: number; ride: Ride } | undefined, up = 0; const n = (job.hold ?? 72) as number;
    for (let k = 0; k < n; k += 1) {
      const z = [2, 3, 5, 7].map((q) => (k ? 2 * halton(k, q) - 1 : 0)), a = ride.start, own: Ride = { ...ride, start: { ...a, speed: a.speed * (1 + (mid[0] ?? 0) + 0.02 * z[0]), heading: a.heading + mid[1] + 2 * z[1], along: a.along + mid[2] + 0.3 * z[2], ahead: a.ahead + mid[3] + 0.2 * z[3] } };
      const g = answered(own, now, T, { soft: true }), c = costOf(g, care); if (judge(g, WANT).whole) up += 1; if (!best || c.cost < best.cost) best = { cost: c.cost, ride: asRidden(own, T, g.numbers!) };
    }
    ride = best!.ride; const out = judge(answered(ride, now), WANT); say(`${r(minutes(), 1)} min: held by its stored table from ${n} starts near by, ${up} whole; the best costs ${r(best!.cost, 1)}: ${out.whole ? 'WHOLE' : 'no'}, ${short(out)}`);
    write({ held: true, way: 0, at: now, whole: out.whole, cost: r(best!.cost, 1), out, minutes: r(minutes(), 1), spec: specOf(ride, now) });
  }
  if (job.swap) {
    // The same ride on the same wave as another file has it (another wall in the same sea): held there by its table, then made better.
    const { rules } = rulesOf(ride, now, { thin: true }); useWave(job.swap as string); if (job.moment !== undefined && mixed(now)) now = { ...now, from: job.moment, high: job.high ?? now.high }; const b = better(landed([{ ride, rules }], now, 'on the other file'), now, rules, job.rounds ?? 6); ride = b.ride;
    write({ swapped: true, way: 0, at: now, whole: b.out.whole, danger: r(b.danger), cost: r(b.cost, 1), out: b.out, minutes: r(minutes(), 1), spec: specOf(b.ride, now) }); say(`${r(minutes(), 1)} min, on the other file: ${b.out.whole ? 'WHOLE' : 'no'}, danger ${r(b.danger)}, ${short(b.out)}`);
  }
  if (job.home) {
    // First made better where it is.
    const b = better(ride, now, rulesOf(ride, now, { thin: true }).rules, job.home); if (b.out.whole) ride = b.ride; write({ home: true, way: 0, at: now, whole: b.out.whole, danger: r(b.danger), cost: r(b.cost, 1), out: b.out, minutes: r(minutes(), 1), spec: specOf(b.ride, now) }); say(`${r(minutes(), 1)} min, at home: ${b.out.whole ? 'WHOLE' : 'no'}, danger ${r(b.danger)}, ${short(b.out)}`);
  }
  for (const [i, goal] of (job.to as Any[]).entries()) {
    const start = now, dry = waterShare(), along = goal.moment !== undefined && recorded(start), at = (f: number): Wall => {
      // The same wall, its water going over to the trial's (`slowWall.ts`).
      if (goal.water !== undefined) { waterShare(dry + f * (goal.water - dry)); return start; }
      // The water goes over with the wall: the ride's own as it is there, the other wall's as the trial has it.
      if (goal.follow !== undefined) waterShare(dry + f * (goal.follow - dry));
      if (f === 0) return start;
      if (goal.height !== undefined) return between(start as Shape, goal as Shape, f);
      // The recorded wave itself: from a mixture it is the last step, taken at once; on the wave itself the ride goes along it from moment to moment.
      if (goal.moment !== undefined) return along ? { moment: r((start as Any).moment + f * (goal.moment - (start as Any).moment), 4), high: r((start as Any).high + f * ((goal.high ?? (start as Any).high) - (start as Any).high), 4) } : { moment: goal.moment, high: goal.high };
      if (mixed(start)) return { ...start, from: start.from + f * ((goal.from ?? start.from) - start.from), share: start.share + f * ((goal.share ?? start.share) - start.share), high: start.high! + f * ((goal.high ?? start.high!) - start.high!) } as Mixed;
      return { from: goal.from, ...(recorded(start) ? { first: { moment: start.moment, high: start.high! } } : { strip: start as Shape }), share: f * goal.share, high: goal.high } as Mixed;
    }; let f = 0, last: Rules | undefined, step = goal.moment !== undefined && !along ? 1 : ((job.step ?? 0.1) as number), stuck = false, before: { ride: Ride; rules: Rules; f: number } | undefined;
    // A walk that goes on from another one's last whole ride can be given the whole ride before it as well (`before`: its line), for the guess from two rides.
    if (job.before !== undefined && i === 0 && mixed(start)) { const line = lines[job.before], w = wallOf(line), own = rideOf(line.spec); before = { ride: own, rules: rulesOf(own, w, { until: -1 }).rules, f: ((w as Mixed).share - start.share) / (goal.share - start.share) }; }
    // What the wall a little further on asks for is measured with the rules, so the table knows it beforehand (not where the water goes over with the wall: that is one for all walls).
    const ahead = goal.water !== undefined || goal.follow !== undefined || (goal.moment !== undefined && !along) ? 0 : ((job.ahead ?? 0) as number);
    while (f < 1 - 1e-9 && !stuck && minutes() < until) {
      const rules = job.quick && last && !job.close ? passedOn(last, ride, at(f)) : rulesOf(ride, at(f), { thin: !job.after && !job.fully, toward: ahead ? [at(Math.min(1, f + ahead)), ...(f > ahead ? [at(f - ahead)] : [])] : undefined, shift: goal.more ? [goal.more * (Math.min(1, f + ahead) - f), -goal.more * ahead] : undefined }).rules, sure = starts.length && job.door ? door(ride, at(f), solveFor(rules, 10), starts, job.door).whole : undefined; if (sure !== undefined) say(`   ${told(at(f))}: from ${starts.length} starts at ${job.door} of the spread ${sure} are whole`);
      let done = false; for (let s = Math.min(step, 1 - f); !done; s /= 1.8) {
        if (s < (goal.moment !== undefined && !along ? 1 : (job.least ?? 0.004))) { stuck = true; break; }
        const w = at(f + s); if (recorded(w)) ride = { ...ride, start: { ...ride.start, moment: w.moment } };
        // From two whole rides on the way the next one is guessed as well: as much further on as the wall is.
        const more = ((goal.more ?? 0) as number) * s, on = (g: { ride: Ride; rules: Rules; on?: number; at?: Wall; last?: number }): typeof g => (more ? { ...g, ride: { ...g.ride, start: { ...g.ride.start, along: g.ride.start.along + more } }, rules: alongBy(g.rules, more) } : g);
        const own = at(f), end = ahead && job.foretell && care.first ? costOf(answered(ride, own, undefined, { soft: true }), care).last! - rules.from + 2 : undefined; at(f + s); const first = landed([{ ride, rules, on: ahead ? s / ahead : undefined, at: ahead ? own : undefined, last: end }, ...(before ? [further({ ride, rules }, before, Math.min(1.5, s / (f - before.f)))] : [])].map(on), w, `${r(100 * (f + s), 1)} % of the way`), b = better(first, w, rules, job.rounds ?? 6);
        write({ goal: i, way: r(f + s, 5), at: w, water: r(waterShare(), 5), from: r(f, 5), whole: b.out.whole, danger: r(b.danger), cost: r(b.cost, 1), out: b.out, door: sure, minutes: r(minutes(), 1), ...(b.out.whole ? {} : { tried: true }), spec: specOf(b.ride, w) });
        say(`${r(minutes(), 1)} min, ${i}: ${r(100 * (f + s), 1)} % of the way, ${told(w)}: ${b.out.whole ? `WHOLE${b.out.g13 ? ' G13' : ''}` : 'no'}, danger ${r(b.danger)}, ${short(b.out)}`);
        if (b.out.whole) { before = { ride, rules, f }; f += s; ride = b.ride; now = w; last = b.rules; step = Math.min(job.most ?? 0.3, s * 1.5); done = true; }
      }
    }
    if (stuck || f < 1 - 1e-9) { write({ goal: i, stopped: r(f, 5), at: now, minutes: r(minutes(), 1) }); say(`stopped at ${r(100 * f, 1)} % of the way to wall ${i}`); break; }
  }
  write({ done: true, minutes: r(minutes(), 1) }); say(`${r(minutes(), 1)} min`);
}
if (process.env.HELPER) {
  // One of the walk's helpers (`helpers.ts`): its share of the stretches, or of the rides.
  help(process.env.CREW!, Number(process.env.HELPER), (x: Any) => { waterShare(x.state.share); watchFor(x.state.stay, x.state.late); return x.kind === 'rules' ? rulesOf(x.o, x.w, x.job).part : many(x.list, x.w, x.T, x.care); });
} else if (!process.env.KEEPWAVE) walk();
