/**
 * The rule between whole rides (order 24, step C): a wave and an arrival nobody has ridden get a ride and a table of answers of their own, made out of the whole rides there are. What the surfer sees when the table begins, at the bottom of the
 * drop (`look`), says how much each of the known rides counts (`shares`): so much of each that together they saw what he sees now, and no more of any of them than that takes. Their numbers, the way they went and their answers are added up in
 * these shares (`blend`). Nothing in it knows what the wave will do next.
 *   env ADDRESS=<file> FAMILYJOB=<json> OUT=<jsonl> [CACHE=<folder for the tables>] node dist/wall-turn/family.mjs
 * FAMILYJOB: `{ members: [{ file, line (all whole ones, if none is named), wave: <file.wave.gz>, name }], price, tie, leave: 'one' | 'wave' (every member is ridden by the others: without itself, or without all that were ridden on its wave), tests:
 * [{ wave, moment, high, start (what is not the first member's, or the one's named by `like`), first, share, to, highTo (a wave between two recorded ones: `first` from `moment` on and `wave` from `to` on, by `share`) }], nearest: true (the table of the nearest member alone beside it), starts, share (30 starts beside each, that far off) }`.
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { RAW, solveAll } from '../../../../scripts/vertical-turn-throw';
import { PARTS, type BodyPlan } from '../../../../src/dev/bodyPlan';
import type { RecordedWave } from '../../../../src/dev/recordedWall';
import { CARE, W, answered, costOf, door, rulesOf, solveFor, watchFor, type Answers } from './answers';
import { EASIER, LIMIT, STEP, begin, clamp, comeFrom, judge, r, recorded, rideOf, useWave, wave, waveOf, wallOf, type Any, type Ride, type Wall } from './wholeRide';

/** What a surfer sees at the bottom of the drop, and how large a difference of it counts as 1: his place (along from the white's end and out from the crest, m) and how fast it changes, the wall's height there and 2 m from the white, how fast the crest comes, how fast the white runs along, and how the wall grows. */
export const SEEN: [string, number][] = [['along', 0.3], ['ahead', 0.3], ['alongRate', 0.4], ['aheadRate', 0.4], ['high', 0.08], ['highThere', 0.08], ['crest', 0.3], ['white', 0.4], ['grows', 0.1]];
/** What is seen on a wave from a place at a moment, looking back 0.2 s. `x`: the place, `ahead`: how far in front of the crest. */
export function look(face: RecordedWave, t: number, along: number, ahead: number, alongRate: number, aheadRate: number): number[] {
  const f = face as Any, was = f.time as number, ago = 0.2; f.seek(t - ago); const front0 = f.front as number, x0 = front0 + f.way * along, high0 = f.highAt(front0 + f.way * 2) as number; f.seek(t);
  const front = f.front as number, x = front + f.way * along, high = f.highAt(front + f.way * 2) as number, crest = f.crestAt(x) as number; f.seek(t - ago); const crest0 = f.crestAt(x) as number; void x0; f.seek(t); const there = f.highAt(x) as number; f.seek(was);
  return [along, ahead, alongRate, aheadRate, high, there, (crest - crest0) / ago, (f.way * (front - front0)) / ago, (high - high0) / ago];
}
export interface Member { name: string; group: string; ride: Ride; wall: Wall; T: Answers; p: number[] }
/** How much of each member: together they saw what is seen now (as well as that goes), the shares add up to 1, and a share costs the more the further its member is away. */
export function shares(family: Member[], p: number[], tie = 0.05): number[] {
  const n = family.length; if (n === 1) return [1]; const q = family.map((m) => m.p.map((x, i) => (x - p[i]) / SEEN[i][1])), far = q.map((a) => a.reduce((s, x) => s + x * x, 0)), H = new Float64Array((n + 1) ** 2), h = new Float64Array(n + 1);
  for (let a = 0; a < n; a += 1) { for (let b = 0; b < n; b += 1) H[a * (n + 1) + b] = q[a].reduce((s, x, i) => s + x * q[b][i], 0); H[a * (n + 1) + a] += tie * (1 + far[a]); H[a * (n + 1) + n] = 1; H[n * (n + 1) + a] = 1; } h[n] = 1;
  solveAll(H, h, n + 1, 1); return Array.from(h.subarray(0, n));
}
/** The ride and the answers that lie between the members, in these shares. */
export function blend(family: Member[], w: number[]): { ride: Ride; T: Answers } {
  const lead = w.reduce((a, x, i) => (x > w[a] ? i : a), 0), a = family[lead], ticks = Math.min(...family.map((m) => m.T.ticks)), rows = ticks / a.T.hold, high = family.reduce((s, m, i) => s + w[i] * m.T.high, 0), S = new Float64Array((ticks + 1) * W), K = new Float64Array(rows * a.T.parts.length * a.T.n), plan: BodyPlan = { ...a.ride.plan }, entry = [0, 0, 0, 0] as Answers['entry'];
  family.forEach((m, i) => {
    const s = m.T.S, up = high / m.T.high;
    for (let o = 0; o < S.length; o += W) { let same = 0; for (let k = 0; k < 4; k += 1) same += a.T.S[o + k] * s[o + k]; const sign = same < 0 ? -1 : 1; for (let k = 0; k < W; k += 1) S[o + k] += w[i] * s[o + k] * (k < 4 ? sign : k === RAW + 1 || k === RAW + 2 ? up : 1); }
    for (let k = 0; k < K.length; k += 1) K[k] += w[i] * m.T.K[k]; for (let k = 0; k < 4; k += 1) entry[k] += w[i] * m.T.entry[k] * (k === 1 ? up : 1);
  });
  for (let o = 0; o < S.length; o += W) { const long = Math.hypot(S[o], S[o + 1], S[o + 2], S[o + 3]) || 1; for (let k = 0; k < 4; k += 1) S[o + k] /= long; }
  for (const p of PARTS) if (a.ride.plan[p]) plan[p] = a.ride.plan[p]!.map((_, k) => clamp(family.reduce((s, m, i) => s + w[i] * (m.ride.plan[p]?.[Math.min(k, m.ride.plan[p]!.length - 1)] ?? 0), 0), LIMITS[p][0], LIMITS[p][1]));
  return { ride: { ...a.ride, plan }, T: { ...a.T, S, K, ticks, high, entry } };
}
const LIMITS = { ...LIMIT, across: [-0.35, 0.35], along: [-0.3, 0.3] } as unknown as Record<string, [number, number]>;
/** What the surfer of a ride sees when his table begins. */
export function seenBy(o: Ride, w: Wall, tick: number): number[] {
  const { run } = begin(o, w); let s = 0, d = 0; for (let k = 0; k < tick; k += 1) { if (k === tick - 4) { s = run.along; d = run.ahead; } run.step(); }
  return look(waveOf(w)!, run.face.time, run.along, run.ahead, (run.along - s) / (4 * STEP), (run.ahead - d) / (4 * STEP));
}

if (process.env.FAMILYJOB) {
  const job = JSON.parse(readFileSync(process.env.FAMILYJOB, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), say = (t: string): void => console.log(t), price = (job.price ?? 30) as number, WANT = { ...EASIER, stay: 2.05 };
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`); watchFor(2.2); let loaded = ''; const on = (file: string): void => { if (loaded !== file) { useWave(file); loaded = file; } }, family: (Member & { file: string })[] = [];
  /** A member's table, from the cache where it has been made before. */
  function table(o: Ride, w: Wall, file: string): Answers {
    const name = process.env.CACHE ? `${process.env.CACHE}/${createHash('sha1').update(JSON.stringify([o, w, file.split('/').pop(), price])).digest('hex').slice(0, 16)}.json` : '';
    if (name && existsSync(name)) { const x = JSON.parse(readFileSync(name, 'utf8')) as Any; return { ...x, S: Float64Array.from(x.S), K: Float64Array.from(x.K), numbers: Float64Array.from(x.numbers), seen: new Float64Array(0), A: [], B: [], C: [], E: [], P: x.P.map((p: number[]) => Float64Array.from(p)) } as Answers; }
    const T = solveFor(rulesOf(o, w, { thin: true }).rules, price); if (name) writeFileSync(name, JSON.stringify({ from: T.from, ticks: T.ticks, hold: T.hold, parts: T.parts, n: T.n, top: T.top, high: T.high, entry: T.entry, price, S: Array.from(T.S), K: Array.from(T.K), numbers: Array.from(T.numbers), P: [Array.from(T.P[0])] })); return T;
  }
  for (const m of job.members as Any[]) {
    on(m.wave); const lines = readFileSync(m.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), some = m.line === undefined ? lines.filter((x) => x.out?.whole && recorded(wallOf(x))) : ([] as number[]).concat(m.line).map((i) => lines[i]);
    for (const x of some) { const o = rideOf(x.spec), w = wallOf(x), T = table(o, w, m.wave); family.push({ name: `${m.name} ${recorded(w) ? w.moment : (w as Any).from}`, group: m.name, file: m.wave, ride: o, wall: w, T, p: seenBy(o, w, T.from) }); say(`${minutes()} min: ${family[family.length - 1].name}: ${family[family.length - 1].p.map((v, i) => `${SEEN[i][0]} ${r(v)}`).join(', ')}`); }
  }
  const short = (o: Any): string => `${o.whole ? 'WHOLE' : 'no'}, nose ${o.nose} at ${o.high}, down to ${o.lowest}, stands ${o.up} s, falls ${o.alive}${o.why ? ` (${o.why})` : ''}`, starts = job.starts ? ((JSON.parse(readFileSync(job.starts, 'utf8')) as Any).starts as number[][]) : []; let whole = 0, near = 0, of = 0;
  /** One wave and one arrival, ridden by what lies between the members `by`. */
  function ridden(name: string, o: Ride, w: Wall, by: Member[]): void {
    const p = seenBy({ ...o, plan: by[0].ride.plan }, w, by[0].T.from), s = shares(by, p, job.tie), { ride, T } = blend(by, s), own: Ride = { ...ride, start: o.start }, g = answered(own, w, T), a = judge(g, WANT), c = costOf(answered(own, w, T, { soft: true }), CARE); of += 1; if (a.whole) whole += 1;
    const d = by.map((m) => Math.hypot(...m.p.map((x, i) => (x - p[i]) / SEEN[i][1]))), i = d.reduce((k, x, j) => (x < d[k] ? j : k), 0), one = job.nearest ? judge(answered({ ...by[i].ride, start: o.start }, w, by[i].T), WANT) : undefined; if (one?.whole) near += 1;
    const wide = starts.length ? door(own, w, T, starts, job.share ?? 0.33, { foot: T.from + 3 }) : undefined;
    write({ test: name, p, shares: s.map((x) => r(x, 3)), whole: a.whole, out: a, danger: r(c.danger), nearest: one && { name: by[i].name, far: r(d[i]), out: one }, door: wide?.whole }); say(`${minutes()} min: ${name}: ${short(a)}, danger ${r(c.danger)}${one ? `; the nearest alone (${by[i].name}, ${r(d[i], 1)} away): ${short(one)}` : ''}${wide ? `; of ${starts.length} starts ${wide.whole} whole` : ''}; shares ${s.map((x) => r(x)).join(' ')}`);
  }
  if (job.leave) for (const m of family) { const by = family.filter((x) => (job.leave === 'wave' ? x.group !== m.group : x !== m)); if (!by.length) continue; on(m.file); ridden(m.name, m.ride, m.wall, by); }
  for (const t of (job.tests ?? []) as Any[]) { on(t.wave); void wave; if (t.first) comeFrom(t.first); const wall: Wall = t.first ? { first: { moment: t.moment, high: t.high }, from: t.to ?? t.moment, share: t.share, high: t.highTo ?? t.high } : { moment: t.moment, high: t.high }, one = family[t.like ?? 0].ride, o = { ...one, start: { ...one.start, ...t.start, moment: t.moment } }; ridden(`${t.name ?? ''} ${t.moment}${t.first ? `, ${t.share} of the way to the other wave` : ''}`, o, wall, family); }
  write({ done: true, whole, near, of }); say(`${minutes()} min: ${whole} of ${of} whole${job.nearest ? `, ${near} with the nearest table alone` : ''}`);
}
