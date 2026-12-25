/**
 * Dev only (order 19, second part): the turn at the top begun low and early, as in clip 55, by the game's own surfer and balance with the hands of a player and nothing else: no learned movement, no push from outside, nothing placed after the start.
 *   env ADDRESS=<file> EARLY=<json> OUT=<jsonl> node dist/scripts/vertical-turn-early.mjs
 *   { scout: { side, seed, minutes, bands } }        climbs that bring the nose into a band in the upper half of the wall with the weight on the feet, and the ways to throw the stick over that come round and stay up
 *   { choose: { files, side, band, ... } }            the best climbs with every way of the hands, then on starts kept aside
 *   { count: { ways: [{ climb, hands, band, side }], q, late, starts, seed } }   the fresh starts, the spread put in at the foot of the wall as in `vertical-turn-throw.ts`
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { judgeOf, type Row } from './vertical-turn-free';
import { options, wave } from './vertical-turn-plan';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import { keep, putBack, type Kept } from '../src/dev/keepRide';
import { createWaterSample } from '../src/physics/SurfWater';
import { deepAt, handPaper } from '../src/dev/handPaper';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI, r = (x: number, d = 2): number => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : 0), clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
const drawn = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Real time without the stretches the process was put to sleep. */
let looked = Date.now(), slept = 0; const clock0 = (): number => { const t = Date.now(); if (t - looked > 8000) slept += t - looked; looked = t; return t - slept; };
const begun = clock0(), minutes = (): number => r((clock0() - begun) / 60000, 1);

/** The wall all of this is ridden on (the kindest one), and how wide the full spread at its foot is. */
const STRIP = { height: 2.4, depth: 2.45, peel: 6.001, points: [[0, 79], [3.15, 76], [4.5, 72], [8, 57], [12.61, 36], [18.91, 24]], reach: 21 } as FaceSpec['strip'], VARY = { speed: 0.05, way: 5, foam: 0.3 };
/** The nose's height when the stick goes over, deg, and how far from the foam the surfer may be then, m: within 8 m the top of the wall stands at 57 degrees and more; `-any`: on the gentler shoulder too. */
export const BANDS: Record<string, [number, number, number]> = { low: [20, 28, 8], mid: [30, 40, 8], high: [45, 50, 8], 'low-any': [20, 28, 20], 'mid-any': [30, 40, 20], 'high-any': [45, 50, 20] };

/** The way up: where the surfer starts, and one turn up the wave: from `at` s the stick is over by `push` until the nose has turned `turn` deg, then it stays at `keep`; `trim`: the right stick on the way up; the stick may go over from `high` of the wall on. */
export interface Climb { speed: number; heading: number; ahead: number; along: number; at: number; push: number; turn: number; keep: number; trim?: number; high?: number; stance: 'R2' | 'L2' | 'tall' }
/** The stick thrown over: at once or in 0.15 s, held for `for` s; Compress or Crouch held, or Compress let go with the stick and pressed again after `again` s; X for so long; the right stick from 0.35 s on for 0.6 s. */
export interface Throw { slow: boolean; for: number; hold: 'R2' | 'L2' | 'again'; again: number; x: number; trim: number }

/** A player's hands, in the place of `FaceDrive`: the climb until `over` s, the throw from then on. `eye`: thrown when the nose stands so high in the upper half of the wall, whatever the clock says. */
class Hands {
  stage = 0; turned: number; over = Infinity; eye?: number; throwAs?: Throw;
  private rate = 0; private mark = 0; private last = 0; private first = 0;
  constructor(readonly climb: Climb, readonly side: 1 | -1) { this.turned = climb.heading; }
  next(t: number, board: { orientation: Quaternion }, high: number): Any {
    const C = this.climb; nose.set(0, 0, 1).applyQuaternion(board.orientation); const up = Math.asin(clamp(nose.y, -1, 1)) * DEG;
    if (Math.hypot(nose.x, nose.z) > 0.09) { const step = Math.atan2(nose.x * this.side, nose.z) * DEG - this.turned, moved = step - 360 * Math.round(step / 360); this.turned += moved; this.rate += (moved / STEP - this.rate) * (1 - Math.exp(-STEP / 0.05)); }
    if (this.stage === 0 && t >= C.at) { this.stage = 1; this.mark = this.turned; }
    if (this.stage === 1 && this.turned + 0.1 * this.rate - this.mark >= C.turn) this.stage = 2;
    if (this.eye !== undefined && this.throwAs && t < this.over && high >= 0.5 && up >= this.eye) this.over = t;
    const held = t >= 0.2;
    if (!this.throwAs || t < this.over - 1e-6) { this.last = [0, C.push, C.keep][this.stage]; this.first = this.last; return { paddle: false, popUp: false, steer: this.side * this.last, ...(held && C.trim ? { trim: C.trim } : {}), ...(held && C.stance === 'R2' ? { compress: 1 } : {}), ...(held && C.stance === 'L2' ? { crouch: 1 } : {}) }; }
    const T = this.throwAs, since = t - this.over + STEP, full = T.slow ? Math.max(-1, this.first - ((1 + this.first) * since) / 0.15) : -1; this.stage = 3;
    const squeeze = T.hold === 'R2' || (T.hold === 'again' && since > T.again);
    return { paddle: false, popUp: false, steer: this.side * (since <= T.for ? full : 0), ...(squeeze ? { compress: 1 } : {}), ...(T.hold === 'L2' ? { crouch: 1 } : {}), ...(since <= T.x ? { backFoot: true } : {}), ...(T.trim && since > 0.35 && since <= 0.95 ? { trim: T.trim } : {}) };
  }
}
const nose = new Vector3(), up0 = new Vector3(), v = new Vector3(), n = new Vector3(), arm = new Vector3(), turn = new Quaternion(), sample = createWaterSample(), at0 = new Vector3();

interface Place { at: Kept; time: number; tick: number; rows: Row[] }
interface Seen { row: Row; vw: number; way: number[]; more?: number[]; hands?: number[][] }
export class Bench {
  readonly run: FaceRide; readonly hands: Hands; readonly judge: ReturnType<typeof judgeOf>; readonly foam: number; readonly side: 1 | -1; fell?: number; why = ''; private readonly leave: Set<object>;
  constructor(readonly climb: Climb, side: 1 | -1) {
    const spec = { shape: 'round', side, strip: STRIP, along: climb.along, ahead: climb.ahead, speed: climb.speed, heading: climb.heading, top: 80, contact: 'square', start: 0.3, up: 180, high: 0, stance: 'R2', button: 'foot' } as FaceSpec;
    this.run = new FaceRide(spec, options, wave); this.side = side; this.hands = new Hands(climb, side); (this.run as Any).drive = this.hands;
    const rider = this.run.session.rider as Any, face = this.run.face as Any; this.foam = face.foam;
    rider.separate = (cause: string): void => { if (this.fell === undefined) { this.fell = this.run.time; this.why = `${cause}/${rider.fallTest}`; } };
    this.leave = new Set<object>([face, this.run.session.board.shape as object, spec as object, ...(wave ? [wave] : [])]); this.judge = judgeOf(this.run, { clip: true });
  }
  now(rows: Row[], tick: number): Place { return { at: keep([this.run], this.leave), time: (this.run.face as Any).time, tick, rows: rows.slice() }; }
  back(place: Place): void { clock0(); putBack(place.at); const face = this.run.face as Any; face.time = place.time; face.foam = this.foam; this.fell = undefined; this.why = ''; }
  /** Board and body turned together about the water's upright and made faster or slower through it, and the foam elsewhere: the same change as in `vertical-turn-throw.ts`. */
  change(z: number[]): void {
    const { run, side } = this, { board } = run.session, rider = run.session.rider as Any; (run.face as Any).foam = this.foam - VARY.foam * z[2]; if (!z[0] && !z[1]) return;
    const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample); n.set(w.normalX, w.normalY, w.normalZ); turn.setFromAxisAngle(n, (VARY.way * z[1] * side * Math.PI) / 180); const faster = 1 + VARY.speed * z[0], middle = c.clone();
    for (const body of [board, rider] as { position: Vector3; velocity: Vector3; angularVelocity: Vector3; orientation: Quaternion }[]) {
      v.set(body.velocity.x - w.flowX, body.velocity.y - w.flowY, body.velocity.z - w.flowZ).applyQuaternion(turn).multiplyScalar(faster); body.velocity.set(v.x + w.flowX, v.y + w.flowY, v.z + w.flowZ);
      body.angularVelocity.applyQuaternion(turn); arm.copy(body.position).sub(middle).applyQuaternion(turn); body.position.copy(middle).add(arm); body.orientation.premultiply(turn).normalize();
    }
  }
  see(full = false): Seen {
    const { run } = this, { board } = run.session, rider = run.session.rider as Any, row = this.judge.read(), c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample); v.set(board.velocity.x - w.flowX, board.velocity.y - w.flowY, board.velocity.z - w.flowZ);
    const vw = v.length(), q = turn.copy(board.orientation).conjugate(), way = v.clone().applyQuaternion(q).toArray(); if (!full) return { row, vw, way };
    const L = rider.balanceLimits, f = (rider.waterForce as Vector3).clone().applyQuaternion(q), hips = rider.partPosition(0, new Vector3()) as Vector3, inside = -this.side, hand = run.session.renderPoint(inside > 0 ? 3 : 4, at0).clone(); up0.set(0, 1, 0).applyQuaternion(board.orientation); const water = run.water as Any;
    return { row, vw, way, more: [L.margin, L.grip, L.knee, L.posture ?? 1, L.flight ?? 1, rider.balanceReserve, inside * rider.bank.angle * DEG, inside * rider.leanAsked * DEG, inside * rider.bank.rate * DEG, inside * rider.twistBody.angle * DEG, inside * rider.twistBody.torque, inside * f.x, f.y, f.z, inside * board.angularVelocity.dot(up0) * DEG, inside * (rider.contact?.centreOfPressure?.x ?? 0), rider.contact?.centreOfPressure?.z ?? 0, rider.press?.place ?? 0, deepAt(water, rider.position), deepAt(water, hips), deepAt(water, rider.partPosition(1, new Vector3())), deepAt(water, rider.partPosition(2, new Vector3())), deepAt(water, hand)].map((x) => r(x, 3)), hands: handPaper(board, water, hips, rider.position) };
  }
}

const between = (a: number[], b: number[]): number => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) * DEG;
/** The throw judged from the highest nose after the stick went over: how far round after 0.3, 0.5 and 0.8 s, how long the surfer is up, the speed through the water 0.2 s before and 0.5 s after, the least weight, and where the ride is 2 s later. */
function judged(seen: Seen[], over: number, fell: number | undefined, why: string): Any {
  const after = seen.filter((o) => o.row.t >= over - STEP - 1e-6), first = after[0].row; let top = after[0]; for (const o of after) if (o.row.t <= over + 0.6 && o.row.pitch > top.row.pitch && o.row.high <= 1.05) top = o;
  const T = top.row.t, round = (s: number): number => after.reduce((m, o) => (o.row.t >= T && o.row.t <= T + s + 1e-4 ? Math.max(m, between(top.row.n, o.row.n)) : m), 0), last = seen[seen.length - 1].row, alive = (fell ?? last.t) - T, at = (s: number): Seen | undefined => seen.find((o) => Math.abs(o.row.t - T - s) < STEP / 2), end = at(2);
  const level = after.find((o) => o.row.t >= T && o.row.pitch < 0), foam = after.find((o) => o.row.s < 0), crest = after.find((o) => o.row.d < 0), sec = after.filter((o) => o.row.t >= T && o.row.t <= T + 1);
  return { over: r(over, 3), nose0: r(first.pitch, 0), high0: r(first.high), load0: r(first.load), t: r(T - over, 2), nose: r(top.row.pitch, 0), high: r(top.row.high), load: r(top.row.load), r3: r(round(0.3), 0), r5: r(round(0.5), 0), r8: r(round(0.8), 0), level: level ? r(level.row.t - T) : null, alive: r(alive), up: alive >= 2 - 1e-6 ? 1 : 0, fell: fell === undefined ? '' : why, v0: r(at(-0.2)?.vw ?? NaN, 1), v5: r(at(0.5)?.vw ?? NaN, 1), least: r(sec.reduce((m, o) => Math.min(m, o.row.load), 9)), foam: foam ? r(foam.row.t - T) : null, crest: crest ? r(crest.row.t - T) : null, s2: end ? r(end.row.s, 1) : null, d2: end ? r(end.row.d, 1) : null, low: r(after.reduce((m, o) => Math.min(m, o.row.pitch), 90), 0) };
}
const worth = (o: Any): number => (0.1 + 0.9 * Math.min(1, o.r8 / 110)) * (0.1 + 0.9 * Math.min(1, o.alive / 2));
/** On from where the bench is, with the hands already told, until the fall or 2.1 s after the highest nose. */
function onward(b: Bench, seen: Seen[], full = false): Any {
  let top = -90, at = 0; const { run, hands } = b;
  for (let k = 0; k < 330; k += 1) { run.step(); if (b.fell !== undefined) break; const o = b.see(full); seen.push(o); if (run.time >= hands.over - 1e-6 && run.time <= hands.over + 0.6 && o.row.pitch > top) { top = o.row.pitch; at = o.row.t; } if (o.row.d < -4 || (run.time > hands.over + 0.6 && run.time > at + 2.05)) break; }
  return Number.isFinite(hands.over) && seen.some((o) => o.row.t >= hands.over - STEP - 1e-6) ? judged(seen, hands.over, b.fell, b.why) : { r3: 0, r5: 0, r8: 0, alive: 0, up: 0, never: 1, fell: b.why };
}
const lean = (o: Row): Seen => ({ row: o, vw: 0, way: [] });

/** One climb ridden without the throw: the foot of the wall, and for each band the first moment the stick may go over. */
function climbOf(climb: Climb, side: 1 | -1, bands: string[]): { b: Bench; foot?: Place; at: Record<string, Place>; near: Record<string, number> } {
  const b = new Bench(climb, side), rows: Row[] = [], at: Record<string, Place> = {}, near: Record<string, number> = {}; let foot: Place | undefined, low = 9, lowAt = 0;
  for (let k = 1; k <= 330; k += 1) {
    b.run.step(); if (b.fell !== undefined) break; const o = b.judge.read(); rows.push(o); if (o.d < -1 || o.s < -1) break;
    if (o.t > 0.2 && o.high < low - 1e-4) { low = o.high; lowAt = k; if (o.high < 0.3) foot = b.now(rows, k); }
    if (foot && k - lowAt > 6) for (const name of bands) {
      const [from, to, far] = BANDS[name], here = o.s >= 0.5 && o.d > 0 && o.over < 0.6; if (at[name] || !here) continue;
      // How near a climb comes to it, for the search: 1 is there.
      near[name] = Math.max(near[name] ?? 0, Math.min(1, Math.max(0, o.high) / 0.5) * clamp(o.pitch / from, 0, 1) * clamp(1 - (o.s - far) / 8, 0, 1) * Math.min(1, o.load / 0.5));
      if (o.high >= Math.max(0.5, climb.high ?? 0) && o.high <= 0.95 && o.load >= 0.5 && o.s <= far && o.pitch >= from && o.pitch <= to) at[name] = b.now(rows, k);
    }
    if (bands.every((x) => at[x]) || (low < 0.3 && k - lowAt > 150)) break;
  }
  return { b, foot, at, near };
}
/** The throw from a kept moment (`late` ticks off it would need the ride before it: see `count`). */
function thrown(b: Bench, place: Place, T: Throw): Any { b.back(place); b.hands.throwAs = T; b.hands.over = (place.tick + 1) * STEP; b.hands.eye = undefined; const o = onward(b, place.rows.slice(-20).map(lean)); b.hands.throwAs = undefined; b.hands.over = Infinity; return o; }

const QUICK: Throw[] = (['R2', 'L2', 'again'] as const).flatMap((hold) => [0, 0.3].map((x) => ({ slow: false, for: 0.8, hold, again: 0.35, x, trim: 0 })));
const GRID: Throw[] = [false, true].flatMap((slow) => ([['R2', 0], ['L2', 0], ['again', 0.35], ['again', 0.6]] as const).flatMap(([hold, again]) => [0, 0.3, 0.6].flatMap((x) => [0, 1, -1].flatMap((trim) => [0.4, 0.8, 1.5].map((long) => ({ slow, for: long, hold, again, x, trim }))))));
const say = (text: string): void => console.log(text);

function scout(J: Any, write: (o: Any) => void): void {
  const next = drawn(J.seed), side = J.side as 1 | -1, names = J.bands as string[], pool: Record<string, { climb: Climb; score: number }[]> = {}, seen = { climbs: 0, foot: 0, rides: 0 }, hits: Record<string, number> = {}; names.forEach((x) => { pool[x] = []; hits[x] = 0; });
  const fresh = (): Climb => ({ speed: 7 + 4.5 * next(), heading: 25 + 55 * next(), ahead: 2 + 5.5 * next(), along: 1.5 + 14 * next(), at: 0.25 + 1.5 * next(), push: 0.35 + 0.65 * next(), turn: 5 + 80 * next(), keep: next() < 0.5 ? 0 : 0.8 * next(), trim: next() < 0.6 ? 0 : 2 * next() - 1, high: next() < 0.6 ? 0.5 : 0.5 + 0.35 * next(), stance: (['R2', 'R2', 'L2', 'tall'] as const)[Math.floor(4 * next())] });
  const near = (c: Climb): Climb => { const w = [0.05, 0.15, 0.4][Math.floor(3 * next())], g = (x: number, size: number, a: number, z: number): number => clamp(x + size * w * (next() + next() + next() - 1.5) * 1.4, a, z); return { speed: g(c.speed, 4, 6, 12), heading: g(c.heading, 50, 0, 110), ahead: g(c.ahead, 5, 1, 9), along: g(c.along, 9, 1, 16), at: g(c.at, 1.5, 0.05, 2.5), push: g(c.push, 0.6, 0.2, 1), turn: g(c.turn, 60, 2, 130), keep: next() < 0.2 ? 0 : g(c.keep, 0.6, 0, 1), trim: next() < 0.2 ? 0 : g(c.trim ?? 0, 1, -1, 1), high: g(c.high ?? 0.5, 0.3, 0.5, 0.9), stance: next() < 0.1 ? (['R2', 'L2', 'tall'] as const)[Math.floor(3 * next())] : c.stance }; };
  const start: Climb = { speed: 9.8339, heading: 57.629, ahead: 6.4287, along: 3.4407, at: 1.51, push: 1, turn: 53.97, keep: 0, stance: 'R2' }; let said = 0;
  while (minutes() < J.minutes) {
    const name = names[seen.climbs % names.length], P = pool[name], climb = seen.climbs < 2 ? start : P.length && next() < (P.length < 8 ? 0.5 : 0.8) ? near(P[Math.floor(P.length * next() ** 1.5)].climb) : fresh(); seen.climbs += 1;
    const { b, foot, at, near: close } = climbOf(climb, side, names); if (foot) seen.foot += 1;
    for (const x of names) {
      const place = at[x], Q = pool[x], put = (score: number): void => { Q.push({ climb, score }); Q.sort((p, q) => q.score - p.score); if (Q.length > 24) Q.length = 24; }; if (!foot) continue; if (!place) { put(close[x] ?? 0); continue; } hits[x] += 1; const ways = QUICK.map((T) => { seen.rides += 1; return { T, o: thrown(b, place, T) }; }).sort((p, q) => worth(q.o) - worth(p.o)), score = worth(ways[0].o), best = ways[0].o, free = ways.filter((w) => !w.T.x)[0], row = place.rows[place.rows.length - 1];
      write({ side, band: x, climb: Object.fromEntries(Object.entries(climb).map(([k, y]) => [k, typeof y === 'number' ? r(y, 4) : y])), foot: foot.tick, tick: place.tick, pitch: r(row.pitch, 0), high: r(row.high), load: r(row.load), s: r(row.s, 1), score: r(score, 3), climbs: seen.climbs, best: { ...best, T: ways[0].T }, plain: { ...free.o, T: free.T } });
      put(1 + score);
    }
    if (minutes() - said >= 2) { said = minutes(); say(`  side ${side}, ${said} min: ${seen.climbs} climbs, ${seen.foot} with a foot, ${seen.rides} throws; ${names.map((x) => `${x} ${hits[x]} arrive, best ${pool[x].slice(0, 3).map((o) => r(o.score)).join(' ')}`).join(' | ')}`); }
  }
}

/** The ride again from the foot with a start changed by `z`, the stick over at tick `tick`, or by the eye. */
function fromFoot(b: Bench, foot: Place, tick: number, T: Throw, z: number[], eye: number | undefined, full = false): { o: Any; seen: Seen[] } {
  b.back(foot); b.change(z); b.hands.throwAs = T; b.hands.over = eye === undefined ? tick * STEP + STEP : tick * STEP + STEP + 0.25; b.hands.eye = eye; const seen = foot.rows.slice(-20).map(lean), o = onward(b, seen, full); b.hands.throwAs = undefined; b.hands.over = Infinity; b.hands.eye = undefined; return { o, seen };
}
const draws = (count: number, seed: number): number[][] => { const next = drawn(seed); return Array.from({ length: count }, () => [0, 0, 0].map(() => next() * 2 - 1)); };
const good = (o: Any): boolean => o.r8 >= 110 && o.up === 1;

function choose(J: Any, write: (o: Any) => void): void {
  const lines = (J.files as string[]).flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any)).filter((o) => o.band === J.band && o.side === J.side).sort((p, q) => q.score - p.score), picked: Any[] = [];
  // The best climbs that differ from each other.
  for (const o of lines) { if (picked.length >= (J.climbs ?? 8)) break; if (picked.every((p) => Math.abs(p.climb.speed - o.climb.speed) > 0.15 || Math.abs(p.climb.heading - o.climb.heading) > 2 || Math.abs(p.climb.along - o.climb.along) > 0.4 || Math.abs(p.climb.turn - o.climb.turn) > 3)) picked.push(o); }
  const all: Any[] = [], aside = draws(J.starts ?? 10, J.seed ?? 4711);
  for (const [i, p] of picked.entries()) {
    const { b, foot, at } = climbOf(p.climb, J.side, [J.band]), place = at[J.band]; if (!foot || !place) continue;
    const ways = GRID.map((T) => ({ T, o: thrown(b, place, T) })).sort((x, y) => worth(y.o) - worth(x.o)), few = [...ways.filter((w) => !w.T.x).slice(0, 5), ...ways.filter((w) => w.T.x).slice(0, 5)];
    for (const w of few) { const rows = [0.35, 1].map((q) => aside.map((z) => fromFoot(b, foot, place.tick, w.T, z.map((x) => x * q), undefined).o)); const o = { climb: p.climb, T: w.T, unchanged: w.o, tick: place.tick, foot: foot.tick, worth: rows.map((x) => r(x.reduce((a, y) => a + worth(y), 0) / x.length, 3)), good: rows.map((x) => x.filter(good).length), round: rows.map((x) => x.filter((y) => y.r8 >= 110).length), up: rows.map((x) => x.filter((y) => y.up).length) }; all.push(o); write({ side: J.side, band: J.band, ...o }); }
    say(`  side ${J.side} ${J.band} climb ${i}: ${ways.filter((w) => good(w.o)).length} of ${ways.length} ways good unchanged; best ${JSON.stringify(ways[0].T)} r8 ${ways[0].o.r8} up ${ways[0].o.alive}; ${minutes()} min`);
  }
  for (const x of [false, true]) { const best = all.filter((o) => !!o.T.x === x).sort((p, q) => q.worth[0] + q.worth[1] + (q.good[0] + q.good[1]) / aside.length - p.worth[0] - p.worth[1] - (p.good[0] + p.good[1]) / aside.length)[0]; if (best) { write({ chosen: x ? 'X' : 'plain', side: J.side, band: J.band, ...best }); say(`  chosen ${x ? 'with X' : 'without X'}: ${JSON.stringify(best)}`); } }
}

function count(J: Any, write: (o: Any) => void): void {
  const set = draws(J.starts ?? 30, J.seed ?? 97531);
  for (const w of J.ways as Any[]) {
    const { b, foot, at } = climbOf(w.climb, w.side, [w.band]), place = at[w.band]; if (!foot || !place) { say(`  ${w.name}: the climb doesn't arrive`); continue; }
    const still = fromFoot(b, foot, place.tick, w.T, [0, 0, 0], undefined).o; say(`  ${w.name}: unchanged ${JSON.stringify(still)}`);
    for (const { q, late = 0, eye = false } of J.rows as Any[]) {
      const rows = set.map((z, i) => { const { o, seen } = fromFoot(b, foot, place.tick + Math.round(late / STEP), w.T, z.map((x) => x * q), eye ? still.nose0 : undefined, !!J.full); write({ name: w.name, side: w.side, band: w.band, q, late, eye, start: i, ...o, ...(J.full ? { ticks: seen.filter((s) => s.more).map((s) => ({ t: r(s.row.t - o.over, 3), row: [s.row.pitch, s.row.high, s.row.load, s.row.s, s.row.d, s.vw].map((x) => r(x)), way: s.way.map((x) => r(x)), more: s.more, ...(good(o) ? { hands: s.hands } : {}) })) } : {}) }); return o; });
      const mid = (f: (o: Any) => number): number => rows.map(f).sort((x, y) => x - y)[rows.length >> 1];
      say(`    ${w.name}, spread x ${q}${late ? `, ${late} s` : ''}${eye ? ', by the eye' : ''}: round ${rows.filter((o) => o.r8 >= 110).length}, up ${rows.filter((o) => o.up).length}, both ${rows.filter(good).length} of ${rows.length}; middle nose ${mid((o) => o.nose ?? 0)}, ${mid((o) => o.r3)}/${mid((o) => o.r5)}/${mid((o) => o.r8)} deg, up ${mid((o) => o.alive)} s; ${minutes()} min`);
    }
  }
}

/** The ride of a climb with the press's switch on and never pressed, beside the ride without the switch: the same to the bit. */
function same(): void {
  const climb: Climb = { speed: 9, heading: 50, ahead: 5, along: 7, at: 0.6, push: 0.8, turn: 40, keep: 0, stance: 'R2' }; const ends = (['foot', 'none'] as const).map((button) => { const run = new FaceRide({ shape: 'round', side: 1, strip: STRIP, along: climb.along, ahead: climb.ahead, speed: climb.speed, heading: climb.heading, top: 80, contact: 'square', start: 0.3, up: 180, high: 0, stance: 'R2', button } as FaceSpec, options, wave); (run as Any).drive = new Hands(climb, 1); for (let k = 0; k < 150; k += 1) run.step(); return [...run.session.board.position.toArray(), ...run.session.board.orientation.toArray(), run.session.rider.attached ? 1 : 0]; });
  say(`the switch on and not pressed: ${JSON.stringify(ends[0]) === JSON.stringify(ends[1]) ? 'the same to the bit' : `NOT the same ${JSON.stringify(ends)}`}`);
}

/** What the wall says about how deep a place is, against the nearest point of its surface looked for by hand (`SteepStrip.above` on a fine net): places 0.3 to 1 m off the wall. */
function depth(): void {
  const run = new FaceRide({ shape: 'round', side: 1, strip: STRIP, along: 5, ahead: 5, speed: 8, heading: 50, top: 80, contact: 'square', start: 0.3, up: 180, high: 0, stance: 'R2', button: 'none' } as FaceSpec, options, wave), { water } = run, off: number[] = [], p = new Vector3();
  for (const x of [-2, 0, 2]) for (const z0 of [0.2, 0.6, 1, 1.4, 2, 3]) for (const out of [0.3, 0.5, 0.7, 1]) {
    const crest = (run.face as Any).crestAt(0), z = crest + z0, y = (water as Any).surfaceAt(x, z) as number, w = water.sampleAt(x, y, z, sample); p.set(x + out * w.normalX, y + out * w.normalY, z + out * w.normalZ); const says = -deepAt(water as Any, p); let least = 9;
    for (let a = -1.2; a <= 1.2; a += 0.02) for (let c = -1.2; c <= 1.2; c += 0.01) { const h = (water as Any).surfaceAt(p.x + a, p.z + c) as number; if (Number.isFinite(h)) least = Math.min(least, Math.hypot(a, c, h - p.y)); }
    off.push(says - least);
  }
  off.sort((a, b) => a - b); say(`the wall's own depth against the nearest point looked for by hand, ${off.length} places 0.3 to 1 m off it: off by ${off.filter((_, i) => i % 9 === 0 || i === off.length - 1).map((x) => r(x, 3)).join(' ')} m`);
}

if (process.env.EARLY) {
  const job = JSON.parse(readFileSync(process.env.EARLY, 'utf8')) as Any, OUT = process.env.OUT!, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`); writeFileSync(OUT, ''); clock0();
  if (job.depth) depth(); if (job.same) same(); if (job.scout) scout(job.scout, write); for (const j of [job.choose ?? []].flat()) choose(j, write); if (job.count) count(job.count, write);
}
