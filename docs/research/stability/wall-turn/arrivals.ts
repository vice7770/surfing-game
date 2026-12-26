/**
 * The game's own surfers on the running sea against the whole rides there are (order 24, steps A to C). For every moment of theirs in front of the wall (`climbs.ts`, FELT) the rides' tables say what it would cost to be off that ride as he is off it
 * then (the table's value, `P`), at every place in the ride before the wall; the least of it says how near he comes and to what. Then he is taken over on the recording of his own wave, just as he stood and moved: from there on the body's numbers go
 * on by that ride's table. Where it doesn't hold him the ride is made better for him from table to table (`mended`), and a ride found that way joins the rides there are (LQR-trees, Tedrake 2009).
 *   env ADDRESS=<file> ARRIVEJOB=<json> OUT=<jsonl> [CACHE=<folder for the tables>] node dist/wall-turn/arrivals.mjs
 * ARRIVEJOB: `{ members: [{ file, line, wave: <file.wave.gz>, name }], felt: [{ file: <jsonl>, waves: <folder/name>, hands: <the control's file>, name }], price, only: { waves, starts, hands }, take: 'least' | 'drawn', n (so many of each wave), seed, worth (nobody whose value
 * is over that is taken over), ask (so many rides are tried for each), rounds (tables a surfer may cost; none: 0), care, minutes }`.
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { RAW } from '../../../../scripts/vertical-turn-throw';
import { valueAt, type BodyPlan } from '../../../../src/dev/bodyPlan';
import type { FaceRide } from '../../../../src/dev/faceRide';
import { SteepWave } from '../../../../src/dev/steepWave';
import { CARE, W, Z, answered, asRidden, costOf, mended, move, off, rulesOf, sense, solveFor, watchFor, type Answers, type Care, type Making } from './answers';
import { EASIER, STEP, clamp, judge, r, rideOf, specOf, useWave, wallOf, type Any, type Ride, type Wall } from './wholeRide';

/** The tick at which a surfer who comes from the sea is put in, and before which the ride's own beginning stands in for him. */
export const ENTER = 6;
const here = new Float64Array(W), off0 = new Float64Array(Z);
/** Makes surfer and board what `sense` told of another one, in the place where he was on the wall. */
export const become = (z: ArrayLike<number>): NonNullable<Making['enter']> => { const to = Float64Array.from(z); return { tick: ENTER, change: (run: FaceRide): void => { sense(run, here, 0); off(to, here, 0, off0); move(run, off0); } }; };
/** A ride and its table from a later stretch of it on: what comes there begins at tick `ENTER`. */
export function cutAt(o: Ride, T: Answers, j: number): { ride: Ride; T: Answers } {
  const k0 = T.from + j * T.hold, end = Math.round((o.plan.till ?? 4) / STEP) - k0, plan: BodyPlan = { ...o.plan, from: ENTER * STEP, every: STEP, till: (ENTER + end) * STEP }, late = (k0 - ENTER) * STEP; for (const p of T.parts) plan[p] = Array.from({ length: end + 1 }, (_, k) => valueAt(o.plan[p], o.plan, (k0 + k) * STEP) ?? 0);
  return { ride: { ...o, hands: { ...o.hands, late: (o.hands.late ?? 0) + late }, plan }, T: { ...T, from: ENTER, ticks: T.ticks - j * T.hold, S: T.S.subarray(j * T.hold * W), K: T.K.subarray(j * T.parts.length * T.n), numbers: T.numbers.subarray(j * T.parts.length), P: T.P.slice(j), top: T.top - j * T.hold } };
}
/** A table, from the folder where it has been made before (its first `keep` stretches with the value). */
export function tableOf(o: Ride, w: Wall, file: string, price: number, enter?: { z: number[] }, keep = 48): Answers {
  const name = process.env.CACHE ? `${process.env.CACHE}/${createHash('sha1').update(JSON.stringify([o, w, file.split('/').pop(), price, enter?.z ?? 0, keep])).digest('hex').slice(0, 16)}.json` : '';
  if (name && existsSync(name)) { const x = JSON.parse(readFileSync(name, 'utf8')) as Any; return { ...x, S: Float64Array.from(x.S), K: Float64Array.from(x.K), numbers: Float64Array.from(x.numbers), seen: new Float64Array(0), A: [], B: [], C: [], E: [], P: x.P.map((p: number[]) => Float64Array.from(p)) } as Answers; }
  const T = solveFor(rulesOf(o, w, { thin: true, enter: enter && become(enter.z) }).rules, price); if (name) writeFileSync(name, JSON.stringify({ from: T.from, ticks: T.ticks, hold: T.hold, parts: T.parts, n: T.n, top: T.top, high: T.high, entry: T.entry, price, S: Array.from(T.S), K: Array.from(T.K), numbers: Array.from(T.numbers), P: T.P.slice(0, keep).map((p) => Array.from(p, (x) => Number(x.toPrecision(7)))) })); return T;
}
/** What it would cost to come to the stretch `j` of a ride as `z` says, on a wall `q` times as high. */
export function valueOf(T: Answers, j: number, z: Float64Array, q: number): number {
  const s = T.S, o = j * T.hold * W, P = T.P[j]; if (Math.abs(z[RAW] - s[o + RAW]) > 2.5 || Math.abs(z[RAW + 2] / q - s[o + RAW + 2]) > 1.6) return Infinity;
  for (let i = 0; i < W; i += 1) here[i] = z[i]; here[RAW + 1] /= q; here[RAW + 2] /= q; off(here, s, o, off0); if (Math.abs(off0[0]) + Math.abs(off0[1]) > 14) return Infinity;
  let v = 0; for (let a = 0; a < Z; a += 1) { const x = off0[a]; if (x) for (let b = 0; b < Z; b += 1) v += x * P[a * T.n + b] * off0[b]; } return v / 2;
}

if (process.env.ARRIVEJOB) {
  const job = JSON.parse(readFileSync(process.env.ARRIVEJOB, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), say = (t: string): void => console.log(t), price = (job.price ?? 30) as number, care: Care = { ...CARE, ...job.care }, WANT = { ...EASIER, stay: 2.05 }, until = (job.minutes ?? 300) as number;
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`); watchFor(2.2); let loaded = ''; const on = (file: string): void => { if (loaded !== file) { useWave(file); loaded = file; } };
  interface Member { name: string; file: string; ride: Ride; wall: Wall; T: Answers; last: number }
  const family: Member[] = [], join = (name: string, file: string, ride: Ride, wall: Wall, enter?: { z: number[] }, before = 0.6): void => { on(file); const T = tableOf(ride, wall, file, price, enter); family.push({ name, file, ride, wall, T, last: Math.min(T.P.length - 1, Math.max(0, Math.round((T.top - Math.round(before / STEP)) / T.hold))) }); say(`${minutes()} min: ${name}: a table of ${T.ticks} ticks, to come in at the first ${family[family.length - 1].last + 1} stretches`); };
  for (const m of job.members as Any[]) { const lines = readFileSync(m.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), some = m.line === undefined ? lines.filter((x) => x.member !== undefined || x.out?.whole) : ([] as number[]).concat(m.line).map((i) => lines[i]); some.forEach((x) => join(`${m.name ?? ''} ${x.spec.moment}`, x.wave ?? m.wave, rideOf(x.spec), wallOf(x), x.enter?.z ? x.enter : undefined, x.out?.foot)); }
  /** One moment of a surfer on the sea; `V`: the least value, `m`, `j`: of which ride and where in it. */
  interface Moment { sea: Any; wave: number; start: number; hand: string; stood: number; at: number; id: number; high: number; z: Float64Array; V: number; m: number; j: number }
  const waves = new Map<string, SteepWave>(), waveAt = (file: string): SteepWave => { let one = waves.get(file); if (!one) { const g = gunzipSync(readFileSync(file)); one = new SteepWave(g.buffer.slice(g.byteOffset, g.byteOffset + g.byteLength) as ArrayBuffer); waves.set(file, one); } return one; };
  /** The wall's height 2 m from the white 1.5 s after a moment, m; 0 where the wall doesn't stand then. */
  const highLater = (file: string, t: number): number => { if (!existsSync(file)) return 0; const w = waveAt(file); w.seek(Math.min(w.to - 0.1, t + 1.5)); const x = w.front + 2 * w.way; return w.shareAt(x) >= 0.8 ? w.highAt(x) : 0; };
  const best = new Map<string, Moment>(); let rows = 0, stood = 0;
  for (const f of job.felt as Any[]) {
    const hands = ((JSON.parse(readFileSync(f.hands, 'utf8').split('\n')[0]) as Any).hands as Any[]).map((h) => h.name as string);
    for (const l of readFileSync(f.file, 'utf8').split('\n')) {
      if (!l) continue; const a = JSON.parse(l) as number[], only = job.only as Any; if (only?.waves && !only.waves.includes(a[0])) continue; if (only?.starts && !only.starts.includes(a[1])) continue; if (only?.hands && !only.hands.includes(hands[a[2]])) continue; rows += 1;
      const file = `${f.waves}-w${a[5]}.wave.gz`, high = highLater(file, a[4]); if (!high) continue; stood += 1; const z = Float64Array.from(a.slice(16)), key = `${f.name ?? ''} ${a[0]}/${a[1]}/${hands[a[2]]}`; let V = Infinity, m = -1, j = -1;
      family.forEach((x, i) => { const q = high / x.T.high; for (let k = 0; k <= x.last; k += 1) { const v = valueOf(x.T, k, z, q); if (v < V) { V = v; m = i; j = k; } } });
      const was = best.get(key); if (m >= 0 && (!was || V < was.V)) best.set(key, { sea: f, wave: a[0], start: a[1], hand: hands[a[2]], stood: a[3], at: a[4], id: a[5], high, z, V, m, j });
    }
  }
  const all = [...best.values()].sort((a, b) => a.V - b.V); say(`${minutes()} min: ${rows} moments, ${stood} with the wall standing 1.5 s later, ${all.length} surfers come within reach of a ride; the least values ${all.slice(0, 12).map((x) => r(x.V, 0)).join(' ')}, the middle one ${all.length ? r(all[all.length >> 1].V, 0) : '-'}`);
  const told = (a: Moment): string => `${a.sea.name ?? ''} wave ${a.wave} (w${a.id}), start ${a.start}, ${a.hand}, ${r(a.stood, 1)} s up, ${r(a.at)} s: value ${r(a.V, 0)} against ${family[a.m].name} at stretch ${a.j}, ${r(a.z[RAW + 2], 1)} m in front, ${r(a.z[RAW], 1)} m along, wall ${r(a.high)} m`;
  { const by = new Map<string, number[]>(); for (const a of all) { const k = `${a.start} ${a.hand}`; by.set(k, [...(by.get(k) ?? []), a.V]); } for (const [k, v] of [...by].sort((a, b) => a[1].sort((x, y) => x - y)[Math.floor(a[1].length / 3)] - b[1].sort((x, y) => x - y)[Math.floor(b[1].length / 3)]).slice(0, job.show ?? 12)) say(`   start ${k}: ${v.length} waves, values ${v.slice(0, 8).map((x) => r(x, 0)).join(' ')}`); }
  write({ near: all.slice(0, 400).map((a) => ({ sea: a.sea.name, wave: a.wave, start: a.start, hand: a.hand, stood: a.stood, at: a.at, id: a.id, high: r(a.high, 3), V: r(a.V, 1), member: family[a.m].name, j: a.j })) });

  // Taken over, each on his own wave.
  const dice = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, roll = dice(job.seed ?? 1);
  const pool = all.filter((a) => a.V <= (job.worth ?? Infinity)), some: Moment[] = []; if (job.take === 'drawn') { const by = new Map<string, Moment[]>(); for (const a of pool) { const k = `${a.sea.name} ${a.id}`; by.set(k, [...(by.get(k) ?? []), a]); } for (const list of by.values()) for (let i = 0; i < (job.n ?? 10) && list.length; i += 1) some.push(list.splice(Math.floor(roll() * list.length), 1)[0]); } else some.push(...pool.slice(0, job.n ?? 10));
  const short = (o: Any): string => `nose ${o.nose} at ${o.high}, down to ${o.lowest}, stands ${o.up} s, falls ${o.alive}${o.why ? ` (${o.why})` : ''}, white ${o.white}, light ${o.thin}`; let whole = 0, table = 0, g13 = 0, of = 0;
  for (const a of some) {
    if (minutes() > until) break; const file = `${a.sea.waves}-w${a.id}.wave.gz`, w: Wall = { moment: r(a.at - ENTER * STEP, 6), high: r(a.high, 4) }, at = become(a.z), q0 = a.high; on(file); of += 1; say(`${minutes()} min, ${told(a)}`);
    // The rides whose tables like him best, each at its own best place.
    const list = family.map((x, i) => { let V = Infinity, j = 0; for (let k = 0; k <= x.last; k += 1) { const v = valueOf(x.T, k, a.z, q0 / x.T.high); if (v < V) { V = v; j = k; } } return { i, j, V }; }).filter((x) => Number.isFinite(x.V)).sort((x, y) => x.V - y.V).slice(0, job.ask ?? 4);
    let now: { ride: Ride; out: Any; danger: number; cost: number; by: number } | undefined, direct = false;
    for (const { i, j, V } of list) {
      const { ride, T } = cutAt(family[i].ride, family[i].T, j), own: Ride = { ...ride, start: { ...ride.start, moment: (w as Any).moment } }, g = answered(own, w, T, { at, soft: true }), c = costOf(g, care), out = judge(answered(own, w, T, { at }), WANT); say(`      by ${family[i].name} from stretch ${j} (value ${r(V, 0)}): cost ${r(c.cost, 0)}, danger ${r(c.danger)}, ${out.whole ? 'WHOLE' : 'not whole'}, ${short(out)}`);
      if (!now || (out.whole && !now.out.whole) || (out.whole === now.out.whole && c.cost < now.cost)) now = { ride: asRidden(own, T, g.numbers!), out, danger: c.danger, cost: c.cost, by: i }; if (out.whole) { direct = true; break; }
    }
    if (!now) continue; let spent = 0, stale = 0;
    for (; spent < (job.rounds ?? 0) && !(now.out.whole && now.danger < 0.92) && stale < 2 && minutes() < until && !direct;) { const m = mended(now.ride, w, care, undefined, undefined, at); spent += 1; if (!m.share) break; stale = m.cost > 0.9 * m.was ? stale + 1 : 0; const out = judge(answered(m.ride, w, undefined, { at }), WANT); if (now.out.whole && !out.whole) break; now = { ride: m.ride, out, danger: m.danger, cost: m.cost, by: now.by }; say(`      ${minutes()} min: ${m.share} of the change, cost ${r(m.was, 0)} -> ${r(m.cost, 0)}, danger ${r(m.danger)}, ${out.whole ? 'WHOLE' : 'not whole'}, ${short(out)}`); }
    if (now.out.whole) { whole += 1; if (direct) table += 1; if (now.out.g13) g13 += 1; }
    write({ surfer: { sea: a.sea.name, wave: a.wave, start: a.start, hand: a.hand, stood: a.stood, at: a.at, id: a.id }, V: r(a.V, 1), ...(now.out.whole && !direct ? { member: true } : {}), whole: now.out.whole, direct, tables: spent, out: now.out, danger: r(now.danger), wave: file, at: w, enter: { tick: ENTER, z: Array.from(a.z, (x) => r(x, 4)) }, spec: specOf(now.ride, w), minutes: minutes() });
    say(`${minutes()} min: ${now.out.whole ? `WHOLE${now.out.g13 ? ' G13' : ''}${direct ? ' with a table there was' : `, ${spent} tables`}` : `no, ${spent} tables`}; ${whole} of ${of} whole so far, ${table} of them with a table there was`);
    if (now.out.whole && !direct) join(`${a.sea.name ?? ''} w${a.id} ${r(a.at)}`, file, now.ride, w, { z: Array.from(a.z) }, now.out.foot);
  }
  write({ done: true, whole, table, g13, of, minutes: minutes() }); say(`${minutes()} min: ${whole} of ${of} surfers whole, ${table} with a table there was, ${g13} by the owner's own test`); void clamp;
}
