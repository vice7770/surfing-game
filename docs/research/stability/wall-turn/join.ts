/**
 * A whole ride walked to a surfer who came by himself (order 24, steps B and C). One of the game's own surfers on the running sea (`climbs.ts`, FELT), who stood up by the game's own cue and was steered by a hand, is taken over at a moment: from there on the body's numbers go by the ride's plan. Between
 * the ride on its own wave and him on his lie another wave, another height and all that is told of a moment (`ALL`). They are gone together, in steps, and after each step the plan is made better from table to table (`mended`) until the ride is whole again. The surfer himself is never moved: only what the
 * ride begins with comes nearer to him, and at the end of the way it is he.
 *   env ADDRESS=<file> [WAVEGZ0=<the ride's wave>] WAVEGZ=<the surfer's wave> JOINJOB=<json> OUT=<jsonl> [BASE=<jsonl>] [FELT=<jsonl>] node dist/wall-turn/join.mjs
 * JOINJOB: `{ file, line (the ride: on a recorded wave, WAVEGZ0, or on a test wall), felt (what `climbs.ts` wrote; `hands`: where its first line is, if elsewhere), surfer: { wave, start, hand, at (the sea's time; none: the moment that costs least by the table), between: [from, to] },
 * stretch (where in the ride he comes in, none: where it costs least), step, most, least, rounds, tries: [prices], way: what has to be whole on the way (`Want`: the turn alone), last: at the end, safe, home: rounds to make the ride whole on its own wall first, end: rounds more at the end, care, minutes, look (only what each of his moments costs) }`.
 * OUT: every step's ride; the last one (`done`) is on his own wave, and in its `spec.enter` is he. `land.ts` makes its landing stand.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { RAW } from '../../../../scripts/vertical-turn-throw';
import { SteepWave } from '../../../../src/dev/steepWave';
import { ALL, CARE, W, Z, answered, asRidden, bench, costOf, further, mended, off, quickly, rulesOf, sense, solveFor, watchFor, type Answers, type Care, type Rules } from './answers';
import { ENTER, cutAt, valueOf } from './arrivals';
import { EASIER, STEP, cameFrom, highOf, judge, r, recorded, rideOf, specOf, useWave, wallOf, wave, type Any, type Enter, type Recorded, type Ride, type Shape, type Wall, type Want } from './wholeRide';

/** What is told of a moment, a share `f` of the way from `a` to `b`. */
export function between(a: Float64Array, b: Float64Array, f: number): Float64Array { const z = new Float64Array(W); let same = 0; for (let i = 0; i < 4; i += 1) same += a[i] * b[i]; for (let i = 0; i < W; i += 1) z[i] = a[i] + f * (b[i] * (i < 4 && same < 0 ? -1 : 1) - a[i]); const l = Math.hypot(z[0], z[1], z[2], z[3]); for (let i = 0; i < 4; i += 1) z[i] /= l; return z; }

/** What JOINJOB asks for. */
export function join(): void {
  const E = process.env, job = JSON.parse(readFileSync(E.JOINJOB!, 'utf8')) as Any, OUT = E.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t), until = (job.minutes ?? 120) as number; writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  const lines = readFileSync(E.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === 'last' ? lines[lines.length - 1] : lines[job.line ?? 0], home = wallOf(line);
  const care: Care = { ...CARE, ...job.care }, WAY: Want = { ...EASIER, down: -20, skid: 75, stay: 1, ...job.way }, LAST: Want = { ...WAY, skid: 60, ...job.last }, safe = (job.safe ?? 0.85) as number, prices = (job.tries ?? [3, 10, 30, 100]) as number[]; watchFor(WAY.stay + 0.2); quickly(true);
  const short = (o: Any): string => `nose ${o.nose} at ${o.high}, down to ${o.lowest}, level after ${o.levelAfter}, slide ${o.skid}, stands ${o.up} s, falls ${o.alive}${o.why ? ` (${o.why})` : ''}, white ${o.white}, light ${o.thin}`;

  const told = (n: Ride, w: Wall, want: Want): { out: Any; cost: ReturnType<typeof costOf> } => { const g = answered(n, w, undefined, { soft: true }), rows = g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6); return { out: judge({ rows, fell: g.fell, why: g.why }, want), cost: costOf(g, care) }; };
  // The ride on its own wall: a ride found on the exact sea may fall on the small recording of the same wave, and has to be mended there before anybody is walked to. Then its table, made there.
  const his = wave!; if (recorded(home)) useWave(cameFrom()!); let base = rideOf(line.spec); if (base.enter) throw new Error('this ride belongs to another surfer already');
  for (let k = 0; ; k += 1) { const t = told(base, home, WAY); say(`${minutes()} min: the ride on its own wall, by its plan alone: ${t.out.whole ? 'WHOLE' : 'not whole'}, ${short(t.out)}, cost ${r(t.cost.cost, 0)}, danger ${r(t.cost.danger)}`); if (t.out.whole) break; if (k >= (job.home ?? 8)) throw new Error('the ride does not become whole on its own wall'); const m = mended(base, home, care); if (!m.share) throw new Error('no change makes the ride whole on its own wall'); base = m.ride; }
  const own = solveFor(rulesOf(base, home, { thin: true }).rules, 30); useWave(his); say(`${minutes()} min: the ride on its own wall has its table, ${own.ticks} ticks long`);
  // The surfer: every moment of his that was kept, and what each would cost to be off the ride as he is off it there.
  const feltFile = (E.FELT ?? job.felt) as string, hands = ((JSON.parse(readFileSync(job.hands ?? feltFile, 'utf8').split('\n')[0]) as Any).hands as Any[]).map((h) => (typeof h === 'string' ? h : h.name) as string), file = gunzipSync(readFileSync(E.WAVEGZ!)), look = new SteepWave(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer);
  const highThen = (t: number): number => { look.seek(Math.min(look.to - 0.1, t + 1.5)); return look.highAt(look.front + 2 * look.way); }, who = job.surfer as { wave: number; start: number; hand: string; at?: number; between?: [number, number] }, last = Math.max(0, Math.round((own.top - 30) / own.hold)); let best: { at: number; stood: number; id: number; high: number; z: Float64Array; V: number; j: number } | undefined;
  for (const l of readFileSync(feltFile, 'utf8').split('\n')) {
    if (!l.startsWith('[')) continue; const a = JSON.parse(l) as number[]; if (a[0] !== who.wave || a[1] !== who.start || hands[a[2]] !== who.hand) continue; if (who.at !== undefined && Math.abs(a[4] - who.at) > 0.004) continue; if (who.between && (a[4] < who.between[0] || a[4] > who.between[1])) continue; const z = Float64Array.from(a.slice(16)), high = highThen(a[4]); let V = Infinity, at = 0;
    for (let j = 0; j <= last; j += 1) { if (job.stretch !== undefined && j !== job.stretch) continue; const v = valueOf(own, j, z, high / own.high); if (v < V) { V = v; at = j; } } say(`   at ${r(a[4], 4)} s, ${r(a[3], 1)} s up: ${Number.isFinite(V) ? `value ${r(V, 0)} at stretch ${at} (${r((own.from + at * own.hold) * STEP)} s of the ride)` : 'too far from the ride'}; ${r(z[RAW], 1)} m along, ${r(z[RAW + 2], 1)} m in front, wall ${r(high)} m`); if (Number.isFinite(V) && (!best || V < best.V)) best = { at: a[4], stood: a[3], id: a[5], high, z, V, j: at };
  }
  if (!best) throw new Error('no such surfer, or none of his moments comes near the ride'); if (job.look) return; const { z: goal, j, high } = best, { ride: first, T: R0 } = cutAt(base, own, j); say(`${minutes()} min: taken over at ${r(best.at, 4)} s, ${best.stood} s after he stood, at stretch ${j} of the ride (value ${r(best.V, 0)}); wall ${r(own.high)} -> ${r(high)} m`);
  // Heights and distances from the crest are told as on a wall of the ride's own height all along, so that only what really differs is walked.
  const a0 = Float64Array.from(own.S.subarray(j * own.hold * W, j * own.hold * W + W)), b0 = Float64Array.from(goal); b0[RAW + 1] /= high / own.high; b0[RAW + 2] /= high / own.high;
  const m1 = r(best.at - ENTER * STEP, 6), at = (f: number): Wall => ({ ...(recorded(home) ? { first: { moment: r((home as Recorded).moment + (own.from + j * own.hold - ENTER) * STEP, 6), high: own.high } } : { strip: home as Shape }), from: m1, share: f, high }), comes = (f: number): Enter => ({ tick: ENTER, z: Array.from(between(a0, b0, f), (x) => r(x, 6)), q: r(highOf(at(f)) / own.high, 6) });
  const bare = { ...first, start: { ...first.start, moment: undefined } } as Ride; let ride: Ride = { ...bare, enter: comes(0) }, f = 0, rules: Rules = { ...R0 }, before: { ride: Ride; rules: Rules; f: number } | undefined, step = (job.step ?? 0.15) as number, stuck = false;
  /** Made better from the best of the first guesses until whole and not close to a fall; the whole one that stays furthest from a fall is kept. */
  function better(guesses: { ride: Ride; rules: Rules }[], w: Wall, enter: Enter, rounds: number, want: Want): { ride: Ride; out: Any; danger: number; cost: number } {
    let one: { ride: Ride; cost: number } | undefined; for (const g of guesses) for (const price of prices) { const T: Answers = solveFor(g.rules, price), own2 = { ...g.ride, enter }, x = answered(own2, w, T, { soft: true }), c = costOf(x, care).cost; if (!one || c < one.cost) one = { ride: asRidden(own2, T, x.numbers!), cost: c }; }
    let n = one!.ride, t = told(n, w, want), kept = t.out.whole ? { ride: n, out: t.out, danger: t.cost.danger, cost: t.cost.cost } : undefined; say(`      ${minutes()} min: cost ${r(t.cost.cost, 0)} (${t.cost.parts.join(' ')}), danger ${r(t.cost.danger)}, ${t.out.whole ? 'WHOLE' : 'not whole'}, ${short(t.out)}`);
    for (let k = 0; k < rounds && !(t.out.whole && t.cost.danger <= safe) && minutes() < until; k += 1) {
      const m = mended(n, w, care); if (!m.share) { say('      no change makes it better'); break; } n = m.ride; t = told(n, w, want); say(`      ${minutes()} min: ${m.share} of the change, cost ${r(m.was, 0)} -> ${r(m.cost, 0)} (${m.parts.join(' ')}), danger ${r(m.danger)}, ${t.out.whole ? 'WHOLE' : 'not whole'}, ${short(t.out)}`);
      if (t.out.whole && (!kept || m.danger < kept.danger)) kept = { ride: n, out: t.out, danger: m.danger, cost: m.cost }; if (m.cost > 1000 && m.cost > 0.7 * m.was) { say('      it gets no better fast enough: a smaller step'); break; } if (kept && m.cost > 0.9 * m.was) break;
    }
    return kept ?? { ride: n, out: t.out, danger: t.cost.danger, cost: t.cost.cost };
  }
  const keep = (b: ReturnType<typeof better>, w: Wall, q: number, more: Any = {}): void => { write({ way: r(q, 4), at: w, whole: !!b.out.whole, danger: r(b.danger), cost: r(b.cost, 1), out: b.out, minutes: minutes(), surfer: { ...who, at: best!.at, stood: best!.stood, id: best!.id }, ...more, spec: specOf(b.ride, w) }); say(`${minutes()} min, ${r(100 * q, 0)} % of the way: ${b.out.whole ? `WHOLE${b.out.g13 ? ' G13' : ''}` : 'no'}, danger ${r(b.danger)}, ${short(b.out)}`); };
  // How true the taking over is: cut off, put in anew and ridden by the plan alone, he has to go the ride's own way again.
  { const { run } = bench({ ...ride, enter: comes(0) }, at(0)), here = new Float64Array(W), d = new Float64Array(Z), far: string[] = []; for (let k = 1; k <= 90 && k - ENTER < own.ticks - j * own.hold; k += 1) { run.step(); if (![6, 7, 12, 24, 48, 90].includes(k)) continue; sense(run, here, 0); off(here, own.S, (j * own.hold + k - ENTER) * W, d); let most = 0; d.forEach((x, i) => { if (Math.abs(x) > Math.abs(d[most])) most = i; }); far.push(`${k - ENTER}: ${ALL[most][0]} ${r(d[most], 1)}, along ${r(0.1 * d[RAW - 1])} up ${r(0.05 * d[RAW])} ahead ${r(0.05 * d[RAW + 1])} m`); } say(`   put in anew, off the ride so many ticks later (the most in its own small step): ${far.join('; ')}`); }
  { const b = better([{ ride, rules }], at(0), comes(0), job.rounds ?? 6, WAY); keep(b, at(0), 0); if (!b.out.whole) say('the ride is not whole where it is cut; it is walked all the same'); ride = b.ride; }
  while (f < 1 - 1e-9 && !stuck && minutes() < until) {
    rules = rulesOf(ride, at(f), { thin: true }).rules; let done = false;
    for (let s = Math.min(step, 1 - f); !done; s /= 1.8) {
      if (s < (job.least ?? 0.02) || minutes() > until) { stuck = true; break; } const q = f + s, w = at(q), b = better([{ ride, rules }, ...(before ? [further({ ride, rules }, before, Math.min(1.5, s / (f - before.f)))] : [])], w, comes(q), job.rounds ?? 6, WAY); keep(b, w, q, b.out.whole ? {} : { tried: true });
      if (b.out.whole) { before = { ride, rules, f }; ride = b.ride; f = q; step = Math.min(job.most ?? 0.4, s * 1.5); done = true; }
    }
  }
  if (stuck || f < 1 - 1e-9) { write({ stopped: r(f, 4), minutes: minutes() }); say(`${minutes()} min: stopped at ${r(100 * f, 0)} % of the way to him`); return; }
  // On his own recording itself, and he as he was; more rounds to come away from the edge.
  const w: Wall = { moment: m1, high: r(high, 4) }, he: Enter = { tick: ENTER, z: Array.from(goal, (x) => r(x, 6)), q: 1 }; watchFor(LAST.stay + 0.2); const b = better([{ ride: { ...ride, start: { ...ride.start, moment: m1 } }, rules: rulesOf(ride, at(1), { thin: true }).rules }], w, he, job.end ?? 6, LAST); keep(b, w, 1, { done: true }); say(`${minutes()} min`);
}
if (process.env.JOINJOB && !process.env.TO) join();
