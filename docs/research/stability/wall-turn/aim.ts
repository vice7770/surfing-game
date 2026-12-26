/**
 * Hands that bring a surfer from the face of the wave to the place where a known whole ride begins (order 24, step A), tried on the recording and not on the running sea: one try costs a second there, and all of them meet the same wave. Each surfer is one of the game's own from
 * step A's runs (`climbs.ts`, FELT), taken as he rode along the wall. From there he rides on with the game's own balance and a hand: down the wave with the nose `low` degrees off the beach until the crest is `up` m behind him, then the stick over toward the wave by `push` until the
 * nose is about to be `aim` degrees round. How well that brings him there is told by the known rides' tables (`valueOf`): the least it would cost, at any moment, to be off one of the rides as he is off it then. At that moment the body's numbers take over, held by that table.
 *   env ADDRESS=<file> AIMJOB=<json> OUT=<jsonl> [CACHE=<folder>] node dist/wall-turn/aim.mjs
 * AIMJOB: `{ members: [{ file, line, wave, name }], price, felt: { file, waves, hands }, pick: { n, seed, ahead: [from, to], green, nose, ids: [waves], times: [from, to] }, tries (hands of the first round), rounds (each after it: half as many, near the best ones), hand (this one for everybody, none is searched), take: true (ridden on from there), minutes }`.
 */
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { RAW } from '../../../../scripts/vertical-turn-throw';
import { judgeOf, type Row } from '../../../../scripts/vertical-turn-free';
import { driveBody, type BodyPlan, type Part } from '../../../../src/dev/bodyPlan';
import { FaceRide } from '../../../../src/dev/faceRide';
import { SteepWave } from '../../../../src/dev/steepWave';
import { LOT, W, Z, off, sense, watchFor, type Answers } from './answers';
import { ENTER, become, cutAt, tableOf, valueOf } from './arrivals';
import { EASIER, LIMIT, STEP, clamp, judge, options, r, rideOf, specOf, useWave, wallOf, waveOf, type Any, type Ride, type Wall } from './wholeRide';

/** What a hand does from the moment it is asked: see above; `wait`: so many seconds it goes on along the wave first; `down`, `round`: what is held on the way down and in the turn; `late`: s after which it turns up in any case. */
export interface Aimed { wait: number; low: number; up: number; push: number; aim: number; down: 'none' | 'l2' | 'r2'; round: 'none' | 'l2' | 'r2'; late: number }
const DEG = 180 / Math.PI;
/** The hand, tick by tick: the stick (+ toward the wave) and the buttons. `scale`: the wall's height against 1.95 m. */
export function aimed(h: Aimed, scale: number): (t: number, nose: number, ahead: number, course: number) => Any {
  let was = NaN, rate = 0, phase = 0, since = 0; return (t, nose, ahead) => {
    if (Number.isFinite(was)) rate += ((nose - was) / STEP - rate) * (1 - Math.exp(-STEP / 0.08)); was = nose; const soon = nose + 0.3 * rate, go = (want: number): number => clamp((want - soon) / 15, -1, 1);
    if (phase === 0 && t >= h.wait) { phase = 1; since = t; } if (phase === 1 && (ahead / scale >= h.up || t - since >= h.late)) phase = 2;
    const steer = phase === 0 ? go(85) : phase === 1 ? go(h.low) : soon < h.aim - 12 ? h.push : go(h.aim), held = phase === 2 ? h.round : h.down; return { paddle: false, popUp: false, steer, ...(held === 'l2' ? { crouch: 1 } : held === 'r2' ? { compress: 1 } : {}) };
  };
}
interface Member { name: string; ride: Ride; T: Answers; last: number }
export interface Near { V: number; m: number; j: number; tick: number; ahead: number; along: number; nose: number; speed: number }
/**
 * One surfer (`z`, at the moment `at` of the wave) ridden on by a hand on the balance. Without `take` it runs to its end and says where it came nearest to a ride of the family; with it the body's numbers take over at that tick, held by that ride's table, and what comes out is judged.
 */
export function ridden(z: ArrayLike<number>, at: number, high: number, base: Ride, h: Aimed, family: Member[], most: number, take?: Near): { near?: Near; rows: Row[]; fell?: number; why: string; up: number } {
  const w: Wall = { moment: at - ENTER * STEP, high }, spec = specOf({ ...base, start: { ...base.start, moment: (w as Any).moment } }, w) as Any, bare = { ...spec, trials: { ...spec.trials } }; delete bare.trials.body;
  const run = new FaceRide(bare, options, waveOf(w)), rider = run.session.rider as Any, enter = become(z), here = new Float64Array(W), dx = new Float64Array(Z), put: Partial<Record<Part, number>> = {}, held: { plan?: BodyPlan; clock?: (t: number) => number; put?: (k: Part) => number | undefined } = {}, hand = aimed(h, high / 1.95); let fell: number | undefined, why = '', near: Near | undefined, on: { ride: Ride; T: Answers } | undefined;
  const { read } = judgeOf(run, {}), nose = (): number => { const o = run.session.board.orientation; return run.side * Math.atan2(2 * (o.x * o.z + o.w * o.y), 1 - 2 * (o.x ** 2 + o.y ** 2)) * DEG; };
  run.drive.next = ((t: number) => { const v = run.session.board.velocity, q = hand(t - ENTER * STEP, nose(), run.ahead, run.side * Math.atan2(v.x, v.z)); q.steer *= run.side; return q; }) as Any; driveBody(run, held); const board = ['readsRoll', 'readsAnkle', 'swingsOnBoard', 'readsBody', 'banksBody'], reads = (on: boolean): void => { for (const k of board) rider[k] = on; }; /* the game's own readings on the way in, the wall's from there on */ reads(false); rider.separate = (cause: string): void => { if (fell === undefined) { fell = run.time; why = `${cause}/${rider.fallTest}`; } };
  const rows: Row[] = [], end = take ? take.tick + Math.round(((family[take.m].ride.plan.till ?? 4) + 3) / STEP) : Math.round(most / STEP); let top = -90, topAt = 0;
  for (let k = 0; k < end; k += 1) {
    if (k === enter.tick) enter.change(run);
    if (k >= ENTER && !take && (k - ENTER) % 3 === 0) { sense(run, here, 0); const v = run.session.board.velocity; family.forEach((x, i) => { const q = high / x.T.high; for (let j = 0; j <= x.last; j += 1) { const V = valueOf(x.T, j, here, q); if (V < (near?.V ?? Infinity)) near = { V, m: i, j, tick: k, ahead: r(run.ahead), along: r(run.along), nose: r(nose(), 0), speed: r(Math.hypot(v.x, v.z), 1) }; } }); }
    if (take && k === take.tick) { on = cutAt(family[take.m].ride, family[take.m].T, take.j); reads(true); held.plan = on.ride.plan; held.clock = (now: number): number => now - (take.tick - ENTER) * STEP; held.put = (p: Part): number | undefined => put[p]; }
    if (on) {
      const T = on.T, row = k - take!.tick, M = T.parts.length; if (row < T.ticks) {
        sense(run, here, 0, high / T.high); off(here, T.S, row * W, dx); const j = Math.floor(row / T.hold);
        T.parts.forEach((p, i) => { let y = 0; for (let l = 0; l < Z; l += 1) y += T.K[(j * M + i) * T.n + l] * dx[l]; const [lo, hi] = LIMITS[p], list = on!.ride.plan[p]!, mine = list[Math.min(list.length - 1, row + 1)]; put[p] = clamp(mine + y * LOT[p], lo, hi); });
      } else for (const p of Object.keys(put) as Part[]) delete put[p];
    }
    run.step(); if (fell !== undefined) break; const q = read(); if (k >= ENTER) rows.push(q); if (q.d < -1.5) { fell = q.t; why = 'over the crest'; break; } if ((run.face as Any).over) { why = 'the recording ends'; break; }
    if (on) { if (q.high <= 1.05 && q.high > 0.2 && q.pitch > top) { top = q.pitch; topAt = q.t; } if (top > 20 && q.t > topAt + 2.3 && k > take!.tick + 70) break; }
  }
  return { near, rows, fell, why, up: r((fell ?? run.time) - ENTER * STEP) };
}
const LIMITS = { ...LIMIT, across: [-0.35, 0.35], along: [-0.3, 0.3] } as unknown as Record<string, [number, number]>;

if (process.env.AIMJOB) {
  const job = JSON.parse(readFileSync(process.env.AIMJOB, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), say = (t: string): void => console.log(t), price = (job.price ?? 30) as number, WANT = { ...EASIER, stay: 2.05 };
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`); watchFor(2.2); const family: Member[] = [];
  for (const m of job.members as Any[]) {
    useWave(m.wave); const lines = readFileSync(m.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec);
    for (const i of ([] as number[]).concat(m.line)) { const x = lines[i], ride = rideOf(x.spec), wall = wallOf(x); if (x.wave) useWave(x.wave); const T = tableOf(ride, wall, x.wave ?? m.wave, price, x.enter?.z ? x.enter : undefined); family.push({ name: `${m.name ?? ''} ${x.spec.moment ?? ''}`, ride, T, last: Math.min(T.P.length - 1, Math.max(0, Math.round((T.top - Math.round((x.out?.foot ?? 0.6) / STEP)) / T.hold))) }); say(`${minutes()} min: ${family[family.length - 1].name}, to come in at the first ${family[family.length - 1].last + 1} stretches`); }
  }
  // Who: moments of real surfers on the face, the wall standing.
  const F = job.felt as Any, P = job.pick as Any, hands = ((JSON.parse(readFileSync(F.hands, 'utf8').split('\n')[0]) as Any).hands as Any[]).map((h) => h.name as string), inside = (v: number, [a, b]: [number, number]): boolean => v >= a && v <= b, some: number[][] = [];
  for (const l of readFileSync(F.file, 'utf8').split('\n')) { if (!l) continue; const a = JSON.parse(l) as number[], z = a.slice(16), noseX = 2 * (z[0] * z[2] + z[3] * z[1]), noseZ = 1 - 2 * (z[0] ** 2 + z[1] ** 2), way = Math.abs(Math.atan2(noseX, noseZ)) * DEG; if (P.ids && !P.ids.includes(a[5])) continue; if (P.times && !inside(a[4], P.times)) continue; if (inside(z[RAW + 2], P.ahead) && inside(z[RAW], P.green) && inside(way, P.nose)) some.push(a); }
  const dice = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, roll = dice(P.seed ?? 1), who: number[][] = [], used = new Set<string>(); say(`${some.length} moments to choose from`);
  while (some.length && who.length < P.n) { const a = some.splice(Math.floor(roll() * some.length), 1)[0], key = `${a[0]}/${a[1]}/${a[2]}`; if (used.has(key)) continue; used.add(key); who.push(a); }
  const gauss = (): number => Math.sqrt(-2 * Math.log(1 - roll())) * Math.cos(2 * Math.PI * roll()), HELD = ['none', 'l2', 'r2'] as const, any = (): Aimed => ({ wait: 1.2 * roll() ** 2, low: -20 + 70 * roll(), up: 2.2 + 4 * roll(), push: 0.4 + 0.6 * roll(), aim: 45 + 30 * roll(), down: HELD[Math.floor(3 * roll())], round: HELD[Math.floor(3 * roll())], late: 0.5 + 2 * roll() });
  const like = (a: Aimed, f: number): Aimed => ({ wait: clamp(a.wait + 0.3 * f * gauss(), 0, 2), low: clamp(a.low + 15 * f * gauss(), -40, 60), up: clamp(a.up + 0.8 * f * gauss(), 1.5, 7), push: clamp(a.push + 0.2 * f * gauss(), 0.2, 1), aim: clamp(a.aim + 7 * f * gauss(), 35, 85), down: roll() < 0.12 * f ? HELD[Math.floor(3 * roll())] : a.down, round: roll() < 0.12 * f ? HELD[Math.floor(3 * roll())] : a.round, late: clamp(a.late + 0.4 * f * gauss(), 0.2, 3.5) }), told = (h: Aimed): string => `wait ${r(h.wait, 1)}, nose ${r(h.low, 0)} until ${r(h.up, 1)} m (${r(h.late, 1)} s), then ${r(h.push)} over to ${r(h.aim, 0)}, ${h.down} then ${h.round}`; let whole = 0, of = 0;
  for (const a of who) {
    if (minutes() > (job.minutes ?? 300)) break; const file = `${F.waves}-w${a[5]}.wave.gz`; if (!existsSync(file)) continue; useWave(file); const g = gunzipSync(readFileSync(file)), wave = new SteepWave(g.buffer.slice(g.byteOffset, g.byteOffset + g.byteLength) as ArrayBuffer); if (a[4] + 5 > wave.to) continue; wave.seek(a[4] + 2.5); const x2 = wave.front + 2 * wave.way; if (wave.shareAt(x2) < 0.8) continue;
    const z = a.slice(16), high = wave.highAt(x2), base = family[0].ride, go = (h: Aimed): { h: Aimed; g: ReturnType<typeof ridden>; V: number } => { const q = ridden(z, a[4], high, base, h, family, 5); return { h, g: q, V: q.near?.V ?? Infinity }; }; of += 1;
    let list = job.hand ? [go({ ...any(), ...job.hand })] : Array.from({ length: job.tries ?? 80 }, () => go(any())); list.sort((x, y) => x.V - y.V); if (!job.hand) for (let k = 0; k < (job.rounds ?? 3); k += 1) { const lead = list.slice(0, 8); list = [...lead, ...Array.from({ length: Math.round((job.tries ?? 80) / 2) }, (_, i) => go(like(lead[i % lead.length].h, 0.8 ** k)))].sort((x, y) => x.V - y.V); }
    const b = list[0], n = b.g.near; say(`${minutes()} min: ${hands[a[2]]} on w${a[5]} at ${a[4]} s, ${r(z[RAW + 2], 1)} m in front, ${r(z[RAW], 1)} m along, wall ${r(high)} m: least value ${n ? r(n.V, 0) : '-'}${n ? `, ${r((n.tick - ENTER) * STEP, 1)} s later against ${family[n.m].name} at stretch ${n.j}: ${n.ahead} m in front, ${n.along} m along, nose ${n.nose}, ${n.speed} m/s` : ''}; ${told(b.h)}`);
    let out: Any; if (job.take !== false && n) for (const c of list.slice(0, job.takes ?? 4)) { if (!c.g.near) continue; const e = judge(ridden(z, a[4], high, base, c.h, family, 5, c.g.near), WANT); say(`      taken over at value ${r(c.V, 0)}: ${e.whole ? 'WHOLE' : 'no'}, nose ${e.nose} at ${e.high}, down to ${e.lowest}, up ${e.alive}${e.why ? ` (${e.why})` : ''}`); if (!out || (e.whole && !out.whole)) out = { ...e, hand: c.h, V: r(c.V, 1) }; if (e.whole) break; } if (out?.whole) whole += 1;
    write({ who: { wave: a[0], start: a[1], hand: hands[a[2]], at: a[4], id: a[5], ahead: r(z[RAW + 2]), along: r(z[RAW]) }, high: r(high, 3), hand: b.h, near: n, V: n && r(n.V, 1), out, more: list.slice(1, 6).map((x) => ({ h: x.h, V: r(x.V, 1) })) });
  }
  write({ done: true, whole, of }); say(`${minutes()} min: ${whole} of ${of} came whole`);
}
