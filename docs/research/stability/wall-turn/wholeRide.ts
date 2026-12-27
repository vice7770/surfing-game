/**
 * A whole ride at a wall, for `search.ts` (order 24, step B): where the surfer comes from and what the body does, by numbers over time inside the balance's own limits (`src/dev/bodyPlan.ts`); the walls; how a ride is ridden, what came
 * out of it by the lines of LINE.md, and how it is steered along another ride (`follow`).
 */
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { LIMIT, options, wave as given } from '../../../../scripts/vertical-turn-plan';
import { judgeOf, type Row } from '../../../../scripts/vertical-turn-free';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../../../../src/dev/faceRide';
import { RideSession } from '../../../../src/physics/RideSession';
import { driveBody, valueAt, type BodyPlan, type Part } from '../../../../src/dev/bodyPlan';
import { keep, putBack, type Kept } from '../../../../src/dev/keepRide';
import { SteepWave } from '../../../../src/dev/steepWave';
import type { RecordedWave, Wall as FaceWall } from '../../../../src/dev/recordedWall';
import { topAt } from '../../../../src/wave/pool/SteepStrip';
import { MixWave, StripWave } from './mixWave';
import { unpack } from './carry';
import type { Who } from './chainKeep';
import './slowWall';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Any = any;
export { STEP, LIMIT, options };
export const G = 9.81, r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)), part = (x: number): number => 0.1 + 0.9 * clamp(x, 0, 1);

const unpacked = (file?: string): RecordedWave | undefined => { if (!file) return undefined; const b = gunzipSync(readFileSync(file)); return new SteepWave(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer); };
/** The recorded wave of `WAVEGZ` (`keep.ts`), if there is one; and the one of `WAVEGZ0`, from which a ride is walked to it. */
export let wave: RecordedWave | undefined = unpacked(process.env.WAVEGZ) ?? given;
let before = unpacked(process.env.WAVEGZ0);
/** Another wave in its place: a file that has just been kept (`keepWalk.ts`), or the game's own water step by step (`seaWalk.ts`). */
export function useWave(one: string | RecordedWave): void { wave = typeof one === 'string' ? unpacked(one) : one; kept.length = 0; }
/** The recorded wave the ride comes from, in place of `WAVEGZ0`'s. */
export function comeFrom(file: string): void { before = unpacked(file); kept.length = 0; }
/** That wave, if there is one. */
export const cameFrom = (): RecordedWave | undefined => before;

/** A wall that keeps its shape: its height, the water over its crest seen from the wave, the white's pace along it and the top's angle by the distance from the white. */
export interface Shape { height: number; through: number; peel: number; points: [number, number][] }
/** The recorded wave, from a moment of it, so far from the white. */
export interface Recorded { moment: number; along?: number; ahead?: number; high?: number }
/** A wave between a wall that keeps its shape (or `first`: the recorded wave of `WAVEGZ0` from a moment on) and the recorded wave from its moment `from` on, by `share` (`mixWave.ts`). */
export interface Mixed { strip?: Shape; first?: { moment: number; high: number }; from: number; share: number; high?: number }
export type Wall = Shape | Recorded | Mixed;
export const recorded = (w: Wall): w is Recorded => (w as Recorded).moment !== undefined, mixed = (w: Wall): w is Mixed => (w as Mixed).share !== undefined;
/** How high a wall is, m. */
export const highOf = (w: Wall): number => { if (recorded(w)) return w.high ?? 1.46; if (!mixed(w)) return w.height; const own = w.strip?.height ?? w.first!.high; return own + ((w.high ?? own) - own) * w.share; };
const kept: { key: string; wave: MixWave }[] = [];
/** The wave a ride on `w` needs: the recorded one, or one between it and a wall that keeps its shape; none for such a wall itself. */
export function waveOf(w: Wall): RecordedWave | undefined {
  if (recorded(w)) return wave; if (!mixed(w)) return undefined;
  const key = JSON.stringify([w.strip ?? w.first, w.from]), one = kept.find((x) => x.key === key && x.wave.share === w.share); if (one) return one.wave;
  const like = kept.find((x) => x.key === key), made = like ? like.wave.at(w.share) : new MixWave(w.strip ? new StripWave({ shape: 'round', ...stripOf(w.strip) }, wave!.way) : before!, w.strip ? 0 : w.first!.moment, wave!, w.from, w.share); kept.unshift({ key, wave: made }); kept.length = Math.min(kept.length, 8); return made;
}
export const stripOf = (w: Shape): Any => ({ height: r(w.height, 6), depth: r((w.through ** 2 + 2 * G * w.height) / G - w.height, 6), peel: r(w.peel, 6), points: w.points.map(([s, a]) => [s, r(a, 6)]), reach: 21 });
export const shapeOf = (strip: Any): Shape => ({ height: strip.height, through: Math.sqrt(Math.max(0, G * (strip.depth - strip.height))), peel: strip.peel, points: strip.points });
/** The strip's own places along the wall (every 0.25 m), so that a blended wall is the first one to the last digit when nothing of the second is in it. */
const SPOTS = Array.from({ length: 77 }, (_, i) => 0.25 * i);
export const between = (a: Shape, b: Shape, f: number): Shape => ({ height: a.height + f * (b.height - a.height), through: a.through + f * (b.through - a.through), peel: a.peel + f * (b.peel - a.peel), points: SPOTS.map((s) => [s, topAt(s, a.points) + f * (topAt(s, b.points) - topAt(s, a.points))]) });

/** A ride: where the surfer comes from, what the hands do and what the body does. `spec`: the rest of its line. */
export interface Ride { start: { speed: number; heading: number; ahead: number; along: number; moment?: number }; hands: Any; plan: BodyPlan; rest: Any;
  /** A surfer who came by himself: at the tick `tick` he and his board become what was told of him then (`z`, as `sense` of `answers.ts` tells it; heights and distances from the crest as on a wall 1/`q` as high), and the ride's own beginning only stands in for him until then. */
  enter?: Enter }
export interface Enter { tick: number; z?: number[]; q?: number;
  /** In place of `z`: posture and muscles stay as they are at that tick, only the speed through the water, m/s, the way from above, deg (0 along the wave, + toward it, nose and way together), and the place are others (so many m farther from the white and from the crest). */
  as?: { speed: number; way: number; white: number; crest: number };
  /** Bench only: from that tick on Compress let go lets the legs rise as fast as they can (`extension: 'old'`), not only as fast as the stance's spring can catch the body; 2: and without waiting for what the feet can spare (`legPace=feet` off as well). */
  free?: 1 | 2;
  /** From that tick on the surfer reads deck and body on the board itself (`rollRead`, `ankleRead`, `swingAxis`, `bodyRead: 'board'`, `bodyBank: 'hip'`: the bench's readings that all found snaps are ridden with), for one who came with the game's own (`who`). In words: only these of them, `roll ankle axis body bank`. */
  reads?: 1 | string }
/** Order 28: the surfer who came from the usual start by a hand (`chainKeep.ts`; `WHO=<its file>`), for a ride whose line says `who`. */
/** `ready`: a surfer like them, for their classes (`carry.ts`). */
let comer: Who | undefined, ready: RideSession | undefined;
/** What the game's own surfer is built with beside the bench's (`RIDER_KEYS`): falling, swimming, climbing on. */
export const ALSO = ['swing', 'fallBody', 'fallUp', 'climbWater', 'slowStand'];
export const comerOf = (): Who => (comer ??= JSON.parse(readFileSync(process.env.WHO!, 'utf8')) as Who);
/** They take the place of the surfer the bench puts on the wall, where and as they were in the sea, before the first step. What the hand gave goes on until `after`; from then on the stick is left alone and R2 held, where the body's numbers say nothing else. */
function comesIn(run: FaceRide, after: number): void {
  const w = comerOf(), face = run.face as Any; face.x0 = 0; face.z0 = 0; ready ??= new RideSession({ ...options, fallBody: 'muscles' } as Any); (run as Any).session = unpack(w.surfer, { water: run.water, physical: run.water, shape: run.session.board.shape as object }, [ready]);
  (run.drive as Any).next = (t: number): Any => { const n = Math.round(t / STEP), h = w.held[Math.min(n, w.held.length) - 1]; return { paddle: false, sprint: false, popUp: false, steer: n > after ? 0 : h.steer, ...(n <= after && h.crouch ? { crouch: 1 } : {}), ...(n > after || h.compress ? { compress: 1 } : {}) }; };
}
export function rideOf(spec: FaceSpec, own: Any = {}): Ride {
  const { strip: _strip, mix: _mix, trials, speed, heading, ahead, along, shape, side, top, contact, moment, enter, ...hands } = spec as Any; void _strip; void _mix; const { body, ...others } = trials;
  return { ...(enter ? { enter } : {}), start: { speed, heading, ahead, along, ...(moment === undefined ? {} : { moment }) }, hands, plan: body as BodyPlan, rest: { shape: shape ?? 'round', side: side ?? 1, top, contact, trials: { ...others, options: { ...others.options, ...own } } } };
}
/** The wall a stored ride was ridden on. A ride on a recorded wave itself has its moment; until 26 December, 03:50 UTC, such a line still carried the mixture the ride had come from. */
export const wallOf = (line: Any): Wall => { const s = line.spec; return s.strip ? shapeOf(s.strip) : s.mix && !s.moment ? s.mix : { moment: s.moment, along: s.along, high: line.at?.high }; };
/** The same ride made larger or smaller with the wall. */
export function grown(o: Ride, f: number): Ride {
  const q = Math.sqrt(f), { start: s, hands: h } = o, t = h.two;
  return { ...o, start: { ...s, speed: s.speed * q, ahead: s.ahead * f, along: s.along * f }, hands: { ...h, two: t && { ...t, at: t.at * q, rest: t.rest * q } }, plan: { ...o.plan, from: o.plan.from * q, every: o.plan.every * q, till: (o.plan.till ?? 4) * q } };
}
export const specOf = (o: Ride, w: Wall): FaceSpec => ({
  shape: o.rest.shape, side: o.rest.side, top: o.rest.top, contact: o.rest.contact, ...o.hands, speed: r(o.start.speed, 4), heading: r(o.start.heading, 3), ahead: r(o.start.ahead, 4), along: r(o.start.along, 4), ...(recorded(w) ? { moment: r(o.start.moment ?? w.moment, 4) } : mixed(w) ? { moment: 0, mix: w } : { strip: stripOf(w) }),
  ...(o.enter ? { enter: o.enter } : {}), trials: { ...o.rest.trials, body: { ...o.plan, from: r(o.plan.from, 12), every: r(o.plan.every, 12), till: r(o.plan.till ?? 4, 12) } },
} as FaceSpec);
interface Held { plan?: BodyPlan; own?: Partial<Record<Part, number>>; used?: Partial<Record<Part, number>> }
/** The bench with the surfer at the start; what the body does is taken from `held.plan`. */
export function begin(o: Ride, w: Wall): { run: FaceRide; held: Held; body: BodyPlan } {
  const spec = specOf(o, w), body = spec.trials!.body as BodyPlan, held: Held = { plan: body }, bare = { ...spec, trials: { ...spec.trials } } as FaceSpec; delete (bare.trials as Any).body;
  const run = new FaceRide(bare, options, waveOf(w)); if ((spec as Any).who) comesIn(run, o.enter?.tick ?? Infinity); driveBody(run, held); return { run, held, body };
}

/** The bench's readings by name, as the surfer has them. */
const READS: Record<string, string> = { roll: 'readsRoll', ankle: 'readsAnkle', axis: 'swingsOnBoard', body: 'readsBody', bank: 'banksBody' };
export function readOnBoard(rider: Any, board: unknown, which: 1 | string): void { for (const k of which === 1 ? Object.keys(READS) : which.split(' ')) { if (!READS[k]) throw new Error(`no such reading: ${k}`); rider[READS[k]] = true; } rider.frame(board); }
/** Rides `o` from its start and reads every tick, until the surfer falls, the wave is lost or `stay` s after the highest nose are over. */
export function fly(o: Ride, w: Wall, stay = 2): { rows: Row[]; fell?: number; why: string } {
  const { run, body } = begin(o, w), rider = run.session.rider as Any, { read } = judgeOf(run, {});
  let fell: number | undefined, why = ''; rider.separate = (cause: string): void => { if (fell === undefined) { fell = run.time; why = `${cause}/${rider.fallTest}`; } };
  const rows: Row[] = [], end = Math.round(((body.till ?? 4) + 3) / STEP); let most = -90, at = 0;
  for (let k = 1; k <= end; k += 1) {
    run.step(); if (fell !== undefined) break; const q = read(); rows.push(q);
    if (q.d < -1.5) { fell = q.t; why = 'over the crest'; break; }
    if ((run.face as Any).over) { why = 'the recording ends'; break; }
    if (q.high <= 1.05 && q.high > 0.2 && q.pitch > most) { most = q.pitch; at = q.t; }
    if (most > 20 && q.t > at + stay + 0.35 && q.t > body.from + 1.2) break;
  }
  return { rows, fell, why };
}

export interface Want { nose: number; down: number; within: number; skid: number; stay: number; front: number }
/** The easier turn of LINE.md. */
export const EASIER: Want = { nose: 45, down: 0, within: 1.5, skid: 60, stay: 2, front: 0.6 };
/**
 * The stricter "up" of LINE.md (26 December, 06:13 UTC): when the surfer stops standing, by the ride's own clock; undefined: he still stands at the end. Not counted on the wall and at the top: only from the moment the deck is within 20 degrees of level
 * again after the highest nose at `top` s, or from 1.2 s after it. The end is the last moment from which lean or deck stay over 45 degrees, or, when that is earlier, from which the balance has nothing left.
 */
export function standsUntil(rows: Row[], top: number): number | undefined {
  const after = rows.filter((o) => o.t > top), flat = after.find((o) => o.deck <= 20), from = Math.min(flat ? flat.t : Infinity, top + 1.2), list = after.filter((o) => o.t >= from - 1e-9), since = (bad: (o: Row) => boolean): number | undefined => { let t: number | undefined; for (let i = list.length - 1; i >= 0 && bad(list[i]); i -= 1) t = list[i].t; return t; };
  const tips = since((o) => o.lean > 45 || o.deck > 45), lost = since((o) => o.left <= 0); return tips === undefined ? lost : lost === undefined ? tips : Math.min(tips, lost);
}
/** What came out of a ride, whether it is whole by `want` (`wholeOld`: with the game's fall as the end, as counted before 26 December, 06:13 UTC) and by the owner's own test (`g13`), and how good it is (0 to 10). */
export function judge({ rows, fell, why }: { rows: Row[]; fell?: number; why: string }, want: Want = EASIER): Any {
  const good = rows.filter((o) => o.high <= 1.05 && o.high > 0.2 && (o.deep > -0.12 || o.wet > 0.05) && o.over < 2);
  if (good.length < 3) return { score: 0, why };
  const top = good.reduce((a, o) => (o.pitch > a.pitch ? o : a)), k = rows.indexOf(top), way = rows.slice(0, k + 1), after = rows.slice(k + 1), low = way.reduce((a, o) => (o.high <= a.high ? o : a)), climbing = way.slice(way.indexOf(low));
  const skid = climbing.reduce((m, o) => Math.max(m, o.skid), 0), off = climbing.reduce((m, o) => (o.wet > 0.05 ? m : Math.max(m, -o.deep)), 0), soon = after.filter((o) => o.t <= top.t + want.within + 1e-6), lowest = soon.reduce((m, o) => Math.min(m, o.pitch), top.pitch);
  const last = fell ?? rows[rows.length - 1].t, alive = last - top.t, stood = standsUntil(rows, top.t), stands = Math.min(alive, stood === undefined ? Infinity : stood - top.t), pass = after.find((o) => o.s < 0), white = pass ? pass.t - top.t : undefined, front = Math.min(alive, white === undefined ? 9 : pass!.pitch < 0 ? white : white / 2);
  const light = after.filter((o) => o.t <= top.t + 1.0001), thin = light.reduce((a, o) => a + STEP * Math.max(0, 1 - o.load / 0.5), 0), over = after.length ? after.reduce((a, q) => a + Math.min(1, q.over / 2), 0) / after.length : 1;
  const angle = (o: Row): number => (Math.acos(clamp(top.n[0] * o.n[0] + top.n[1] * o.n[1] + top.n[2] * o.n[2], -1, 1)) * 180) / Math.PI, round = after.filter((o) => o.t <= top.t + 0.6001).reduce((m, o) => Math.max(m, angle(o)), 0), stand = way.reduce((m, o) => (o.high <= 0.75 ? Math.max(m, o.pitch) : m), -90);
  // The owner's own test: 65 degrees up or more in the top quarter, 60 down at most 0.7 s later, up for two seconds.
  const steep = good.filter((o) => o.high >= 0.75 && o.pitch >= 65), g13 = steep.some((o) => rows.some((p) => p.t > o.t && p.t <= o.t + 0.7001 && p.pitch <= -60)) && stands >= 2;
  const down = after.find((o) => o.pitch < want.down), wholeOld = top.pitch >= want.nose && !!down && down.t - top.t <= want.within && skid <= want.skid && alive >= want.stay && front >= want.front && off <= 0.12 && low.high <= 0.25, whole = wholeOld && stands >= want.stay;
  const score = (10 * part(Math.min(want.nose + 3, top.pitch) / (want.nose + 3)) * part((100 - Math.max(want.skid - 5, skid)) / (105 - want.skid)) * part((top.pitch - Math.max(want.down - 10, lowest)) / (want.nose + 13 - want.down)) * part(front / (want.front + 0.05)) * (0.5 + 0.5 * clamp(top.high / 0.6, 0, 1))
    * (0.15 + 0.85 * Math.min(1, stands / (want.stay + 0.2))) * (1 - 0.3 * over) * (1 - 0.4 * Math.min(1, thin / 0.4))) / (1 + (Math.max(0, off - 0.08) / 0.04) ** 2);
  const foot = [...way].reverse().find((o) => o.high <= 0.12) ?? way[0];
  return { score: r(score, 3), whole, wholeOld, g13, nose: r(top.pitch, 0), high: r(top.high), stand: r(stand, 0), skid: r(skid, 0), round: r(round, 0), lowest: r(lowest, 0), levelAfter: down ? r(down.t - top.t) : null, up: r(stands), alive: r(alive), why: fell === undefined ? '' : why, white: white === undefined ? null : r(white), passNose: pass ? r(pass.pitch, 0) : null, t: r(top.t), foot: r(top.t - foot.t), s: r(top.s, 1), d: r(top.d), thin: r(thin), off: r(off), over: r(over) };
}

/** A way to go, tick by tick from the start, as the wave sees it. The board's middle (along from the white, up from the wall's foot, ahead of the crest), its nose and its up, and the body's middle off the board's, in those same three directions: 12 numbers; then
 * the body's own: how far it is off its posture, m, the point it falls to, across (+ toward the wall) and along, m, the side swing and the hips' twist, rad; whether the balance has let go for the moment (1); and how hard the feet stand, in body weights. */
export interface Way { n: number; row: Float64Array }
const EACH = 12, ROW = 19, nose = new Vector3(), up = new Vector3();
function see(run: FaceRide, out: Float64Array, o: number): void {
  const { board, rider } = run.session as Any, c = board.centerOfMass, { side } = run, face = run.face as FaceWall, high = face.highAt?.(c.x) ?? face.height, b = rider.position;
  nose.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation);
  out[o] = run.along; out[o + 1] = run.highOf(c.x, c.y) * (Number.isFinite(high) ? high : face.height); out[o + 2] = run.ahead;
  out[o + 3] = side * nose.x; out[o + 4] = nose.y; out[o + 5] = nose.z; out[o + 6] = side * up.x; out[o + 7] = up.y; out[o + 8] = up.z;
  out[o + 9] = side * (b.x - c.x); out[o + 10] = b.y - c.y; out[o + 11] = b.z - c.z;
  const { state, frozen } = rider.human; out[o + 12] = rider.postureError; out[o + 13] = side * state.across; out[o + 14] = state.along; out[o + 15] = side * rider.swing.angle; out[o + 16] = side * rider.twistBody.angle; out[o + 17] = frozen ? 1 : 0; const { force } = rider.contact; out[o + 18] = Math.hypot(force.x, force.y, force.z) / (rider.mass * G);
}
/** The way of a ride: until it falls or `on` s after its plan. */
export function wayOf(o: Ride, w: Wall, on = 0.9): Way {
  const { run, body } = begin(o, w), rider = run.session.rider as Any, n = Math.round(((body.till ?? 4) + on) / STEP), row = new Float64Array((n + 1) * ROW); let fell = false, k = 0; rider.separate = (): void => { fell = true; };
  see(run, row, 0); for (k = 1; k <= n; k += 1) { run.step(); if (fell || (run.face as Any).over) break; see(run, row, k * ROW); }
  return { n: Math.min(n, k - 1), row };
}
/** The way made larger or smaller with the wall: lengths by `f`, times by its root; the body keeps its size. */
export function wayGrown(a: Way, f: number): Way {
  const q = Math.sqrt(f), n = Math.floor(a.n * q), row = new Float64Array((n + 1) * ROW);
  for (let k = 0; k <= n; k += 1) {
    const x = Math.min(a.n, k / q), i = Math.min(a.n - 1, Math.floor(x)), t = x - i; for (let j = 0; j < ROW; j += 1) row[k * ROW + j] = (a.row[i * ROW + j] * (1 - t) + a.row[(i + 1) * ROW + j] * t) * (j < 3 ? f : 1);
    for (const j of [3, 6]) { const o = k * ROW + j, size = Math.hypot(row[o], row[o + 1], row[o + 2]) || 1; row[o] /= size; row[o + 1] /= size; row[o + 2] /= size; }
  }
  return { n, row };
}

/** Solves A x = b for a symmetric A by elimination with pivots; both are used up. */
function solve(A: Float64Array, b: Float64Array, n: number): Float64Array {
  for (let c = 0; c < n; c += 1) {
    let p = c; for (let i = c + 1; i < n; i += 1) if (Math.abs(A[i * n + c]) > Math.abs(A[p * n + c])) p = i;
    if (Math.abs(A[p * n + c]) < 1e-12) continue;
    if (p !== c) { for (let j = c; j < n; j += 1) { const t = A[c * n + j]; A[c * n + j] = A[p * n + j]; A[p * n + j] = t; } const t = b[c]; b[c] = b[p]; b[p] = t; }
    for (let i = c + 1; i < n; i += 1) { const f = A[i * n + c] / A[c * n + c]; if (f === 0) continue; for (let j = c; j < n; j += 1) A[i * n + j] -= f * A[c * n + j]; b[i] -= f * b[c]; }
  }
  const x = new Float64Array(n); for (let i = n - 1; i >= 0; i -= 1) { let s = b[i]; for (let j = i + 1; j < n; j += 1) s -= A[i * n + j] * x[j]; x[i] = Math.abs(A[i * n + i]) < 1e-12 ? 0 : s / A[i * n + i]; }
  return x;
}

export interface Follow { parts?: Part[]; ahead?: number; rounds?: number; back?: number; backs?: number; bad?: number; limit?: typeof LIMIT; weigh?: Partial<typeof GO>; slip?: number; say?: (text: string) => void;
  /** Something that happens to the surfer on the way: up to there the known numbers are ridden, and the steering begins with the first number after it. */
  enter?: { tick: number; change: (run: FaceRide) => void };
  /** The start stays as it is given; else it is moved until the surfer comes to the plan's beginning at the way's own place and pace. */
  asIs?: boolean;
  /** So many numbers are ridden for good at once where the ride keeps close to its way (none: 1): nothing new is learned in between, it only saves time. */
  stride?: number }
/** From where on the point the body falls to is too far out, across and along the board, m, and how far past it counts one; the lightest the feet should stand, body weights, and how much less counts one. */
const ROOM = { across: 0.12, acrossOne: 0.08, along: 0.25, alongOne: 0.12, load: 0.5, loadOne: 0.25 };
/** What counts as one, off the way: along, up and ahead, m; the nose and the deck's up (lengths of a unit arrow); the body over the board, m; and how much of that a second at a window's end; the body further off its posture than the way's, m, the point it falls to off the way's, across and along, m, the side swing and the twist off the way's, rad, and how hard the feet stand, body weights; and with `edge` over 0 the ride's own safety, whatever the way does: the point the body falls to further from the feet's middle than it has room for, and feet that stand lighter than half the weight; a number off the known ride's, in shares of "a lot", and its jumps. */
export const GO = { along: 0.5, high: 0.1, ahead: 0.1, nose: 0.15, up: 0.2, body: 0.1, pace: 4, lost: 0.04, across: 0.08, pitch: 0.25, swing: 0.4, twist: 0.4, load: 1.5, edge: 0, size: 1, jump: 0.7, fall: 30 };
const EXTRA = 9, WIDE = EACH + EXTRA;

/**
 * Steers our surfer along `way` on the wall `w`, beginning with the numbers of `o` (the ride the way comes from): from where the plan begins the ride is tried `ahead` numbers on, each number is moved a little to see what it does to
 * everything after it, and all are moved together to where that says the ride keeps to its way (Gauss and Newton's step inside the numbers' limits, shorter when it was too bold). Then the first of them is ridden for good, and so on.
 * The way may slip in time against the ride (`slip`, ticks). What comes out is one list of numbers for the whole ride, to be ridden from its start.
 */
export function follow(o: Ride, way: Way, w: Wall, job: Follow = {}): { ride: Ride; fell?: number; off: number; ticks: number } {
  const parts = job.parts ?? (['across', 'lean', 'shoulders', 'legs', 'along'] as Part[]), P = parts.length, limit = job.limit ?? LIMIT, go = { ...GO, ...job.weigh }, slip = job.slip ?? 18, every = o.plan.every, from = o.plan.from, ticksOf = (j: number): number => Math.round((from + j * every) / STEP);
  const all = Math.round(((o.plan.till ?? 4) - from) / every), wish = parts.map((k) => Array.from({ length: all + 40 }, (_, i) => valueAt(o.plan[k], o.plan, Math.min(o.plan.till ?? 4, from + i * every)) ?? (k === 'legs' ? 0.4 : k === 'lean' || k === 'shoulders' ? (k === 'lean' ? 1 : -1) * way.row[clamp(ticksOf(i), 0, way.n) * ROW + (k === 'lean' ? 15 : 16)] : 0)));
  // The start: moved until the surfer comes to where the plan begins with the way's own place and pace.
  let own = o; const first = Math.max(6, ticksOf(0) - 1), here = new Float64Array(ROW), then = new Float64Array(ROW);
  for (let n = 0; n < 6 && !job.enter && !job.asIs; n += 1) {
    const { run } = begin(own, w); let down = false; (run.session.rider as Any).separate = (): void => { down = true; }; for (let k = 1; k <= first; k += 1) { run.step(); if (k === first - 4) see(run, then, 0); } see(run, here, 0); if (down) break;
    const a = first * ROW, b = (first - 4) * ROW, s = own.start, vs = (here[0] - then[0] - way.row[a] + way.row[b]) / (4 * STEP), vd = (here[2] - then[2] - way.row[a + 2] + way.row[b + 2]) / (4 * STEP), h = (s.heading * Math.PI) / 180, x = s.speed * Math.sin(h) - 0.8 * vs, z = s.speed * Math.cos(h) - 0.8 * vd;
    own = { ...own, start: { ...s, along: s.along - (here[0] - way.row[a]) + 0.8 * vs * first * STEP, ahead: s.ahead - (here[2] - way.row[a + 2]) + 0.8 * vd * first * STEP, speed: Math.hypot(x, z), heading: (Math.atan2(x, z) * 180) / Math.PI } };
  }
  const { run, held } = begin(own, w), rider = run.session.rider as Any, { session } = run, whole: BodyPlan = { ...own.plan, catch: own.plan.catch ?? 2, from, every, till: undefined }; delete whole.till; for (const k of ['across', 'rest', 'swing', 'legs', 'along', 'hip', 'twist', 'lean', 'shoulders'] as Part[]) delete whole[k];
  let soft = false, fell = 0, lost: number | undefined; rider.separate = (): void => { if (soft) fell += 1; else lost ??= run.time; };
  const leave = new Set<object>([run.face, session.board.shape as object, run.spec as object, ...(waveOf(w) ? [waveOf(w)!] : [])]); let shift = 0, at = 0, ticks = 0, offs = 0;
  const seen = new Float64Array(ROW), off = (now: number, out: Float64Array, q: number): void => {
    const a = clamp(now + shift, 0, way.n) * ROW, W = way.row; see(run, seen, 0); const beyond = now + shift > way.n; if (beyond && !go.edge) { for (let j = 0; j < WIDE; j += 1) out[q + j] = 0; return; }
    for (let j = 0; j < EACH; j += 1) out[q + j] = (seen[j] - W[a + j]) / (j === 0 ? go.along : j === 1 ? go.high : j === 2 ? go.ahead : j < 6 ? go.nose : j < 9 ? go.up : go.body);
    const loose = seen[17] > 0 || W[a + 17] > 0; out[q + 12] = Math.max(0, seen[12] - Math.max(0.01, W[a + 12])) / go.lost; out[q + 13] = loose ? 0 : (seen[13] - W[a + 13]) / go.across; out[q + 14] = loose ? 0 : (seen[14] - W[a + 14]) / go.pitch; out[q + 15] = (seen[15] - W[a + 15]) / go.swing; out[q + 16] = (seen[16] - W[a + 16]) / go.twist; out[q + 17] = (Math.min(3, seen[18]) - Math.min(3, W[a + 18])) / go.load;
    if (go.edge) { const light = seen[17] > 0; out[q + 18] = light ? 0 : go.edge * Math.max(0, Math.abs(seen[13]) - ROOM.across) / ROOM.acrossOne; out[q + 19] = light ? 0 : go.edge * Math.max(0, Math.abs(seen[14]) - ROOM.along) / ROOM.alongOne; out[q + 20] = go.edge * Math.max(0, ROOM.load - seen[18]) / ROOM.loadOne; if (beyond) for (let j = 0; j < 18; j += 1) out[q + j] = 0; }
  };
  const { enter } = job; let start = 0; while (enter && ticksOf(start) - 1 < enter.tick) start += 1;
  parts.forEach((k, i) => { whole[k] = wish[i].slice(0, start + 1).map((v) => r(clamp(v, limit[k][0], limit[k][1]), 5)); }); held.plan = whole;
  while (at < ticksOf(start) - 1 && lost === undefined) { if (at === enter?.tick) enter.change(run); run.step(); at += 1; }
  if (at === enter?.tick) enter.change(run);
  const usual = job.ahead ?? 8, sum = (R: Float64Array): number => { let c = 0; for (const x of R) c += x * x; return c; }, look = new Float64Array(WIDE); let before: number[][] | undefined;
  // Where every number began, to go back to: a fall in sight is mended some numbers earlier, with a longer look and more rounds.
  interface Spot { snap: Kept; time: number; at: number; shift: number; before?: number[][] }
  const trail: Spot[] = [], end = from + all * every; let backs = job.backs ?? 3, careful = -1;
  for (let i0 = start; i0 < all && lost === undefined && !(run.face as Any).over;) {
    { const now = shift; let best = Infinity, to = now; for (let d = -2; d <= 2; d += 1) { shift = clamp(now + d, -slip, slip); off(at, look, 0); let c = 0.05 * d * d; for (let j = 0; j < EACH; j += 1) c += look[j] ** 2; if (c < best) { best = c; to = shift; } } shift = to; }
    const close = i0 <= careful, ahead = close ? usual + 3 : usual, turnsMost = i0 > start ? (job.rounds ?? 3) + (close ? 3 : 0) : 6;
    // The look goes on past the plan's last number: there the balance takes over by itself, as it will.
    const steps = Math.min(ahead, all - i0), size = steps * P, till = ticksOf(i0 + ahead), long = (till - at) * WIDE + EACH, now = parts.map((k) => whole[k]![whole[k]!.length - 1]), want = parts.flatMap((_, i) => Array.from({ length: steps }, (__, j) => { const x = i0 + j + 1 + (shift * STEP) / every, a = clamp(Math.floor(x), 0, wish[i].length - 2); return wish[i][a] + (wish[i][a + 1] - wish[i][a]) * clamp(x - a, 0, 1); }));
    const planOf = (x: ArrayLike<number>): BodyPlan => { const plan: BodyPlan = { ...whole, from: from + i0 * every, till: end }; parts.forEach((k, i) => { plan[k] = [now[i], ...Array.from({ length: steps }, (_, j) => x[i * steps + j])]; }); return plan; };
    const knots = Array.from({ length: steps }, (_, j) => (j ? ticksOf(i0 + j) - 1 : at)); let snaps: Kept[] = [keep([run], leave)], times = [run.face.time]; const snap0 = snaps[0], time0 = times[0]; trail[i0] = { snap: snap0, time: time0, at, shift, before }; let falls = 0;
    const ride = (x: ArrayLike<number>, j0: number, out: Float64Array, marks?: Kept[], when?: number[]): number => {
      putBack(snaps[j0]); run.face.time = times[j0]; held.plan = planOf(x); soft = true; fell = 0; let bad = 0, next = 1;
      for (let k = knots[j0] + 1; k <= till; k += 1) { if (marks && next < steps && k - 1 === knots[next]) { marks[next] = keep([run], leave); when![next] = run.face.time; next += 1; } run.step(); ticks += 1; if (fell) bad += 1; off(k, out, (k - at - 1) * WIDE); }
      // How fast it leaves the way at the end.
      const e = (till - at) * WIDE, a = (till - at - 1) * WIDE, b = Math.max(0, till - at - 4) * WIDE; for (let j = 0; j < EACH; j += 1) out[e + j] = (out[a + j] - out[b + j]) / go.pace / (Math.max(1, (a - b) / WIDE) * STEP);
      soft = false; falls = bad; return bad * go.fall;
    };
    const cost = (x: ArrayLike<number>): number => { let c = 0; for (let i = 0; i < P; i += 1) for (let j = 0; j < steps; j += 1) { const lot = limit[parts[i]][3], a = x[i * steps + j]; c += (((a - want[i * steps + j]) / lot) * go.size) ** 2 + (((a - want[i * steps + j] - (j ? x[i * steps + j - 1] - want[i * steps + j - 1] : 0)) / lot) * go.jump) ** 2; } return c; };
    const bound = (x: Float64Array): Float64Array => Float64Array.from(x).map((v, m) => { const [a, b] = limit[parts[Math.floor(m / steps)]]; return r(clamp(v, a, b), 5); });
    let x = bound(Float64Array.from(want)), R = new Float64Array(long), marks: Kept[] = [snap0], when = [time0], c = ride(x, 0, R, marks, when) + sum(R) + cost(x), down = falls, stiff = 0.03, turns = 0;
    if (before) { const y = bound(Float64Array.from(parts.flatMap((_, i) => Array.from({ length: steps }, (__, j) => (j + 1 < before![i].length ? before![i][j + 1] : want[i * steps + j]))))), R2 = new Float64Array(long), m2: Kept[] = [snap0], w2 = [time0], c2 = ride(y, 0, R2, m2, w2) + sum(R2) + cost(y); if (c2 < c) { x = y; R = R2; c = c2; marks = m2; when = w2; down = falls; } }
    const c0 = c;
    for (let round = 0; round < turnsMost && c > 4; round += 1) {
      turns += 1;
      snaps = marks.slice(); times = when.slice(); const J = new Float64Array(size * long), R2 = new Float64Array(long);
      for (let i = 0; i < P; i += 1) for (let j = 0; j < steps; j += 1) { const m = i * steps + j, [, most, nudge] = limit[parts[i]], step = x[m] + nudge > most ? -nudge : nudge, y = x.slice(); y[m] += step; R2.set(R); ride(y, j, R2); for (let q = (knots[j] - at) * WIDE; q < long; q += 1) J[m * long + q] = (R2[q] - R[q]) / step; }
      const A = new Float64Array(size * size), g = new Float64Array(size);
      for (let a = 0; a < size; a += 1) { for (let b = a; b < size; b += 1) { let s = 0; for (let q = 0; q < long; q += 1) s += J[a * long + q] * J[b * long + q]; A[a * size + b] = A[b * size + a] = s; } let s = 0; for (let q = 0; q < long; q += 1) s += J[a * long + q] * R[q]; g[a] = s; }
      for (let i = 0; i < P; i += 1) for (let j = 0; j < steps; j += 1) { const m = i * steps + j, lot = limit[parts[i]][3], s1 = (go.size / lot) ** 2, s2 = (go.jump / lot) ** 2, e = (q: number): number => x[q] - want[q]; A[m * size + m] += s1 + s2; g[m] += s1 * e(m) + s2 * (e(m) - (j ? e(m - 1) : 0)); if (j + 1 < steps) { A[m * size + m] += s2; A[m * size + m + 1] -= s2; A[(m + 1) * size + m] -= s2; g[m] -= s2 * (e(m + 1) - e(m)); } }
      let better = false, gain = 0;
      for (let tries = 0; tries < 5 && !better; tries += 1) {
        const fixed = new Uint8Array(size), to = new Float64Array(size);
        for (let pass = 0; pass < 6; pass += 1) {
          const free = [...fixed.keys()].filter((m) => !fixed[m]), n = free.length, B = new Float64Array(n * n), h = new Float64Array(n);
          free.forEach((m, a) => { free.forEach((q, b) => { B[a * n + b] = A[m * size + q]; }); B[a * n + a] += stiff * A[m * size + m] + 1e-9; let s = -g[m]; for (let q = 0; q < size; q += 1) if (fixed[q]) s -= A[m * size + q] * to[q]; h[a] = s; });
          const d = solve(B, h, n); let out = false; free.forEach((m, a) => { const [lo, hi] = limit[parts[Math.floor(m / steps)]]; to[m] = d[a]; if (x[m] + d[a] < lo - 1e-9) { to[m] = lo - x[m]; fixed[m] = 1; out = true; } else if (x[m] + d[a] > hi + 1e-9) { to[m] = hi - x[m]; fixed[m] = 1; out = true; } }); if (!out) break;
        }
        const y = bound(x.map((v, m) => v + to[m])), R3 = new Float64Array(long), m3: Kept[] = [snap0], w3 = [time0], c3 = ride(y, 0, R3, m3, w3) + sum(R3) + cost(y);
        if (c3 < c) { better = true; gain = (c - c3) / c; x = y; R = R3; c = c3; marks = m3; when = w3; down = falls; stiff = Math.max(1e-3, stiff * 0.3); } else stiff *= 8;
      }
      if (!better || gain < 0.01) break;
    }
    if (i0 > careful && backs > 0 && i0 > start && (down > 0 || c > (job.bad ?? 600))) {
      // A fall in sight, or far off the way: some numbers back, and with more care up to here.
      backs -= 1; careful = i0; let to = Math.max(start, i0 - (job.back ?? 4)); while (!trail[to]) to -= 1; const b = trail[to]; job.say?.(`   ${r(at * STEP, 2)} s: ${r(c0, 0)} -> ${r(c, 0)}, ${down} ticks down: back to ${r(b.at * STEP, 2)} s`);
      putBack(b.snap); run.face.time = b.time; at = b.at; shift = b.shift; before = b.before; parts.forEach((p) => { whole[p]!.length = to + 1; }); i0 = to; continue;
    }
    const many = down === 0 && c < (job.bad ?? 600) / 4 ? Math.min(job.stride ?? 1, steps) : 1;
    putBack(snap0); run.face.time = time0; before = parts.map((_, i) => Array.from({ length: steps - many + 1 }, (__, j) => x[i * steps + j + many - 1])); parts.forEach((k, i) => { for (let j = 0; j < many; j += 1) whole[k]!.push(x[i * steps + j]); }); held.plan = whole;
    while (at < ticksOf(i0 + many) - 1 && lost === undefined) { run.step(); at += 1; }
    offs += c * many;
    if (job.say) {
      const q = (a: number, b: number): number => { let v = 0; for (let n = 0; n < (till - knots[0]); n += 1) for (let j = a; j < b; j += 1) v += R[n * WIDE + j] ** 2; return r(v, 0); }, e = (till - knots[0]) * WIDE; let v = 0; for (let j = 0; j < EACH; j += 1) v += R[e + j] ** 2;
      job.say(`   ${r(at * STEP, 2)} s: ${r(c0, 0)} -> ${r(c, 0)} in ${turns}${down ? `, ${down} ticks down` : ''}${close ? ' (careful)' : ''}, place ${q(0, 3)} nose ${q(3, 6)} up ${q(6, 9)} body ${q(9, 12)} posture ${q(12, 13)} feet ${q(13, 14)} ${q(14, 15)} upper ${q(15, 17)} load ${q(17, 18)} room ${q(18, 21)} end ${r(v, 0)} own ${r(cost(x), 0)} slip ${shift}; ${parts.map((k, i) => `${k} ${r(x[i * steps], 2)} (${r(want[i * steps], 2)})`).join(' ')}`);
    }
    i0 += many;
  }
  whole.till = from + (whole[parts[0]]!.length - 1) * every;
  return { ride: { ...own, plan: whole }, fell: lost, off: r(offs / (all - start), 1), ticks };
}
