/**
 * A whole ride walked to a surfer who came by himself (order 24, steps B and C). One of the game's own surfers on the running sea (`climbs.ts`, FELT), who stood up by the game's own cue and was steered by a hand, is taken over at a moment: from there on the body's numbers go by the ride's plan. Between
 * the ride on its own wave and him on his lie another wave, another height and all that is told of a moment (`ALL`). They are gone together, in steps, and after each step the plan is made better from table to table (`mended`) until the ride is whole again. The surfer himself is never moved: only what the
 * ride begins with comes nearer to him, and at the end of the way it is he.
 *   env ADDRESS=<file> WAVEGZ0=<the ride's wave> WAVEGZ=<the surfer's wave> JOINJOB=<json> OUT=<jsonl> [BASE=<jsonl>] [FELT=<jsonl>] node dist/wall-turn/join.mjs
 * JOINJOB: `{ file, line, felt (what `climbs.ts` wrote; `hands`: where its first line is, if elsewhere), surfer: { wave, start, hand, at (the sea's time, none: the moment that costs least by the table) }, stretch (where in the ride he comes in, none: where it costs least), step, most, least, rounds, tries: [prices], nose (on the way), stay, safe,
 * end: rounds more at the end, starts (a file), door: [shares], care, minutes }`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { RAW } from '../../../../scripts/vertical-turn-throw';
import { SteepWave } from '../../../../src/dev/steepWave';
import { CARE, W, Z, answered, asRidden, change, costOf, further, mended, move, off, quickly, rulesOf, sense, solveFor, watchFor, type Answers, type Care, type Making, type Rules } from './answers';
import { ENTER, cutAt, valueOf } from './arrivals';
import type { FaceRide } from '../../../../src/dev/faceRide';
import { EASIER, STEP, cameFrom, highOf, judge, r, recorded, rideOf, specOf, useWave, wallOf, wave, type Any, type Recorded, type Ride, type Wall } from './wholeRide';

const here = new Float64Array(W), d0 = new Float64Array(Z);
/** Surfer and board made to be as `z` says (heights and distances from the crest as on a wall of the ride's own height, `q` times as high here), at the tick `ENTER`; `then`: something more that happens to them there. */
export const becomes = (z: Float64Array, q: number, then?: (run: FaceRide) => void): NonNullable<Making['enter']> => ({ tick: ENTER, change: (run) => { for (let n = 0; n < 3; n += 1) { sense(run, here, 0, q); off(z, here, 0, d0); for (const i of [Z - 11, Z - 10]) d0[i] *= q; move(run, d0); } then?.(run); } });
/** What is told of a moment, a share `f` of the way from `a` to `b`. */
export function between(a: Float64Array, b: Float64Array, f: number): Float64Array { const z = new Float64Array(W); let same = 0; for (let i = 0; i < 4; i += 1) same += a[i] * b[i]; for (let i = 0; i < W; i += 1) z[i] = a[i] + f * (b[i] * (i < 4 && same < 0 ? -1 : 1) - a[i]); const l = Math.hypot(z[0], z[1], z[2], z[3]); for (let i = 0; i < 4; i += 1) z[i] /= l; return z; }

/** What JOINJOB asks for. */
export function join(): void {
  const E = process.env, job = JSON.parse(readFileSync(E.JOINJOB!, 'utf8')) as Any, OUT = E.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t), until = (job.minutes ?? 120) as number; writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  const lines = readFileSync(E.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === 'last' ? lines[lines.length - 1] : lines[job.line ?? 0], base = rideOf(line.spec), home = wallOf(line) as Recorded; if (!recorded(home)) throw new Error('this is for a ride on a recorded wave');
  const care: Care = { ...CARE, ...job.care }, WANT = { ...EASIER, nose: (job.nose ?? EASIER.nose) as number, stay: (job.stay ?? 2.05) as number }, safe = (job.safe ?? 0.8) as number, prices = (job.tries ?? [3, 10, 30, 100]) as number[]; watchFor(WANT.stay + 0.15); quickly(true);
  const short = (o: Any): string => `nose ${o.nose} at ${o.high}, down to ${o.lowest}, level after ${o.levelAfter}, stands ${o.up} s, falls ${o.alive}${o.why ? ` (${o.why})` : ''}, white ${o.white}, light ${o.thin}`;

  // The ride's own table, made on its own wave.
  const his = wave!, from0 = cameFrom()!; useWave(from0); const own = solveFor(rulesOf(base, home, { thin: true }).rules, 30); useWave(his); say(`${minutes()} min: the ride on its own wave has its table, ${own.ticks} ticks long`);
  // The surfer: every moment of his that was kept, and what each would cost to be off the ride as he is off it there.
  const feltFile = (E.FELT ?? job.felt) as string, hands = ((JSON.parse(readFileSync(job.hands ?? feltFile, 'utf8').split('\n')[0]) as Any).hands as Any[]).map((h) => h.name as string), file = gunzipSync(readFileSync(E.WAVEGZ!)), look = new SteepWave(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer);
  const highThen = (t: number): number => { look.seek(Math.min(look.to - 0.1, t + 1.5)); return look.highAt(look.front + 2 * look.way); }, who = job.surfer as { wave: number; start: number; hand: string; at?: number }, last = Math.max(0, Math.round((own.top - 30) / own.hold)); let best: { at: number; stood: number; id: number; high: number; z: Float64Array; V: number; j: number } | undefined;
  for (const l of readFileSync(feltFile, 'utf8').split('\n')) {
    if (!l.startsWith('[')) continue; const a = JSON.parse(l) as number[]; if (a[0] !== who.wave || a[1] !== who.start || hands[a[2]] !== who.hand) continue; if (who.at !== undefined && Math.abs(a[4] - who.at) > 0.004) continue; const z = Float64Array.from(a.slice(16)), high = highThen(a[4]); let V = Infinity, at = 0;
    for (let j = 0; j <= last; j += 1) { if (job.stretch !== undefined && j !== job.stretch) continue; const v = valueOf(own, j, z, high / own.high); if (v < V) { V = v; at = j; } } say(`   at ${r(a[4])} s, ${r(a[3], 1)} s up: ${Number.isFinite(V) ? `value ${r(V, 0)} at stretch ${at}` : 'too far from the ride'}; ${r(z[RAW], 1)} m along, ${r(z[RAW + 2], 1)} m in front, wall ${r(high)} m`); if (Number.isFinite(V) && (!best || V < best.V)) best = { at: a[4], stood: a[3], id: a[5], high, z, V, j: at };
  }
  if (!best) throw new Error('no such surfer, or none of his moments comes near the ride'); const { z: goal, j, high } = best, { ride: first, T: R0 } = cutAt(base, own, j); say(`${minutes()} min: taken over at ${r(best.at, 4)} s, ${best.stood} s after he stood, at stretch ${j} of the ride (value ${r(best.V, 0)}); wall ${r(own.high)} -> ${r(high)} m`);
  // Heights and distances from the crest are told as on a wall of the ride's own height all along, so that only what really differs is walked.
  const a0 = Float64Array.from(own.S.subarray(j * own.hold * W, j * own.hold * W + W)), b0 = Float64Array.from(goal); b0[RAW + 1] /= high / own.high; b0[RAW + 2] /= high / own.high;
  const m0 = r(home.moment + (own.from + j * own.hold - ENTER) * STEP, 6), m1 = r(best.at - ENTER * STEP, 6), at = (f: number): Wall => ({ first: { moment: m0, high: own.high }, from: m1, share: f, high }), enter = (f: number, then?: (run: FaceRide) => void): NonNullable<Making['enter']> => becomes(between(a0, b0, f), highOf(at(f)) / own.high, then);
  let ride: Ride = { ...first, start: { ...first.start, moment: undefined } }, f = 0, rules: Rules = { ...R0 }, before: { ride: Ride; rules: Rules; f: number } | undefined, step = (job.step ?? 0.15) as number, stuck = false;
  const told = (n: Ride, w: Wall, e: NonNullable<Making['enter']>): { out: Any; cost: ReturnType<typeof costOf> } => ({ out: judge(answered(n, w, undefined, { at: e }), WANT), cost: costOf(answered(n, w, undefined, { at: e, soft: true }), care) });
  /** Made better from the best of the first guesses until whole and not close to a fall; the whole one that stays furthest from a fall is kept. */
  function better(guesses: { ride: Ride; rules: Rules }[], w: Wall, e: NonNullable<Making['enter']>, rounds: number): { ride: Ride; out: Any; danger: number; cost: number } {
    let one: { ride: Ride; cost: number } | undefined; for (const g of guesses) for (const price of prices) { const T: Answers = solveFor(g.rules, price), x = answered(g.ride, w, T, { at: e, soft: true }), c = costOf(x, care).cost; if (!one || c < one.cost) one = { ride: asRidden(g.ride, T, x.numbers!), cost: c }; }
    let n = one!.ride, t = told(n, w, e), kept = t.out.whole ? { ride: n, out: t.out, danger: t.cost.danger, cost: t.cost.cost } : undefined; say(`      ${minutes()} min: cost ${r(t.cost.cost, 0)}, danger ${r(t.cost.danger)}, ${t.out.whole ? 'WHOLE' : 'not whole'}, ${short(t.out)}`);
    for (let k = 0; k < rounds && !(t.out.whole && t.cost.danger <= safe) && minutes() < until; k += 1) {
      const m = mended(n, w, care, undefined, guesses[0].rules, e); if (!m.share) { say('      no change makes it better'); break; } n = m.ride; t = told(n, w, e); say(`      ${minutes()} min: ${m.share} of the change, cost ${r(m.was, 0)} -> ${r(m.cost, 0)}, danger ${r(m.danger)}, ${t.out.whole ? 'WHOLE' : 'not whole'}, ${short(t.out)}`);
      if (t.out.whole && (!kept || m.danger < kept.danger)) kept = { ride: n, out: t.out, danger: m.danger, cost: m.cost }; if (m.cost > 1000 && m.cost > 0.7 * m.was) { say('      it gets no better fast enough: a smaller step'); break; } if (kept && m.cost > 0.9 * m.was) break;
    }
    return kept ?? { ride: n, out: t.out, danger: t.cost.danger, cost: t.cost.cost };
  }
  const keep = (b: ReturnType<typeof better>, w: Wall, q: number, more: Any = {}): void => { write({ way: r(q, 4), at: w, whole: !!b.out.whole, danger: r(b.danger), cost: r(b.cost, 1), out: b.out, minutes: minutes(), surfer: { ...who, at: best!.at, stood: best!.stood, id: best!.id }, enter: { tick: ENTER, z: Array.from(between(a0, b0, q), (x) => r(x, 5)), q: r(highOf(w) / own.high, 5) }, ...more, spec: specOf(b.ride, w) }); say(`${minutes()} min, ${r(100 * q, 0)} % of the way: ${b.out.whole ? `WHOLE${b.out.g13 ? ' G13' : ''}` : 'no'}, danger ${r(b.danger)}, ${short(b.out)}`); };
  { const b = better([{ ride, rules }], at(0), enter(0), job.rounds ?? 6); keep(b, at(0), 0); if (!b.out.whole) say('the ride is not whole where it is cut; it is walked all the same'); ride = b.ride; }
  while (f < 1 - 1e-9 && !stuck && minutes() < until) {
    rules = rulesOf(ride, at(f), { thin: true, enter: enter(f) }).rules; let done = false;
    for (let s = Math.min(step, 1 - f); !done; s /= 1.8) {
      if (s < (job.least ?? 0.02) || minutes() > until) { stuck = true; break; } const q = f + s, w = at(q), e = enter(q), b = better([{ ride, rules }, ...(before ? [further({ ride, rules }, before, Math.min(1.5, s / (f - before.f)))] : [])], w, e, job.rounds ?? 6); keep(b, w, q, b.out.whole ? {} : { tried: true });
      if (b.out.whole) { before = { ride, rules, f }; ride = b.ride; f = q; step = Math.min(job.most ?? 0.4, s * 1.5); done = true; }
    }
  }
  if (stuck || f < 1 - 1e-9) { write({ stopped: r(f, 4) }); say(`${minutes()} min: stopped at ${r(100 * f, 0)} % of the way to him`); return; }
  // On his own recording itself, and he as he was; more rounds to come away from the edge.
  const w: Wall = { moment: m1, high: r(high, 4) }, last1 = enter(1), b = better([{ ride: { ...ride, start: { ...ride.start, moment: m1 } }, rules: rulesOf(ride, at(1), { thin: true, enter: last1 }).rules }], w, last1, job.end ?? 6), T = solveFor(rulesOf(b.ride, w, { thin: true, enter: last1 }).rules, 30); keep(b, w, 1, { done: true });
  writeFileSync(OUT.replace('.jsonl', '.table.json'), JSON.stringify({ from: T.from, ticks: T.ticks, hold: T.hold, parts: T.parts, n: T.n, high: T.high, price: 30, S: Array.from(T.S, (x) => Number(x.toPrecision(10))), K: Array.from(T.K, (x) => Number(x.toPrecision(7))) }));
  if (job.starts && b.out.whole) { const starts = (JSON.parse(readFileSync(E.STARTSFILE ?? job.starts, 'utf8')) as Any).starts as number[][]; for (const share of (job.door ?? [0.1, 0.33]) as number[]) { const l = starts.map((z) => judge(answered(b.ride, w, T, { at: enter(1, (run) => change(run, 0.05 * share * z[0], 5 * share * z[1], 0.3 * share * z[2])) }), EASIER)); write({ door: share, whole: l.filter((o) => o.whole).length, came: l.filter((o) => o.nose >= 45).length, of: l.length }); say(`   from ${l.length} starts at ${share} of the spread where he is taken over: ${l.filter((o) => o.whole).length} whole, ${l.filter((o) => o.nose >= 45).length} over 45`); } }
  say(`${minutes()} min`);
}
if (process.env.JOINJOB && !process.env.TO) join();
