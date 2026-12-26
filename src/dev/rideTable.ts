/**
 * Dev only: how a stored ride's table is read (`docs/research/stability/wall-turn/answers.ts`, order 24): what is told of the surfer at a moment (`sense`), how far that is off the ride itself (`off`), and what the table answers
 * (`answer`). It needs no files, so the test rides and the game's own page (`foundRide.ts`) read a surfer with the same lines.
 */
import { Quaternion, Vector3 } from 'three';
import type { FaceRide } from './faceRide';
import { createWaterSample } from '../physics/SurfWater';
import type { Part } from './bodyPlan';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
/** What is asked of a ride to read its surfer. */
export type Told = Pick<FaceRide, 'session' | 'water' | 'face' | 'along' | 'ahead'>;
const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)), r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d;
const q0 = new Quaternion(), q1 = new Quaternion(), back0 = new Quaternion(), v = new Vector3(), sample = createWaterSample();

/** What is felt, each with what is a small difference of it and what it costs to be off by that much. The board's lie is three small turns (pitch, yaw, roll) against how it should lie; all else is in the board's own frame. */
export const FELT: [string, number, number][] = [['pitch', 0.05, 1], ['yaw', 0.05, 0.6], ['roll', 0.05, 1], ['turnX', 0.4, 0.1], ['turnY', 0.4, 0.1], ['turnZ', 0.4, 0.1], ['bodyX', 0.03, 1], ['bodyY', 0.03, 0.6], ['bodyZ', 0.03, 0.6], ['bodyVx', 0.2, 0.6], ['bodyVy', 0.2, 0.3], ['bodyVz', 0.2, 0.3],
  ['waySide', 0.2, 0.1], ['wayUp', 0.2, 0.1], ['wayOn', 0.2, 0.1], ['swing', 0.1, 0], ['swingRate', 0.8, 0], ['twist', 0.1, 0], ['twistRate', 1, 0], ['load', 0.3, 0], ['ankleRest', 0.03, 0], ['swingTold', 40, 0], ['twistTold', 20, 0], ['legRest', 0.02, 0], ['pitchRest', 0.03, 0]];
/** `RAW` numbers are kept of a moment (the board's lie as a quaternion), `LOAD` is the one that nobody can move, `FIRM` how many belong to board and body and not to the muscles. */
export const N = FELT.length, RAW = N + 1, LOAD = 19, FIRM = 15;
/** What is felt in `run` now: the board's lie as a quaternion, then as `FELT`. */
export function feel(run: Told, out: Float64Array, o: number): void {
  const { board } = run.session, rider = run.session.rider as Any, c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample), q = board.orientation, f = rider.contact?.force; back0.copy(q).conjugate();
  out[o] = q.x; out[o + 1] = q.y; out[o + 2] = q.z; out[o + 3] = q.w; const put = (i: number, a: Vector3): void => { a.applyQuaternion(back0); out[o + i] = a.x; out[o + i + 1] = a.y; out[o + i + 2] = a.z; };
  put(4, v.copy(board.angularVelocity)); const wx = v.x, wy = v.y, wz = v.z; put(7, v.copy(rider.position).sub(board.position)); const x = v.x, y = v.y, z = v.z;
  put(10, v.copy(rider.velocity).sub(board.velocity)); out[o + 10] -= wy * z - wz * y; out[o + 11] -= wz * x - wx * z; out[o + 12] -= wx * y - wy * x; put(13, v.set(board.velocity.x - w.flowX, board.velocity.y - w.flowY, board.velocity.z - w.flowZ));
  [rider.swing.angle, rider.swing.rate, rider.twistBody.angle, rider.twistBody.rate, f ? Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81) : 0, rider.human.rollRest, rider.swingLagged, rider.twistBody.active, rider.leg.rest, rider.standingBody.lagged].forEach((a, i) => { out[o + 16 + i] = Number.isFinite(a) ? a : 0; });
}
/** The difference of `a` from the state at `p` of `b`, in units of what is small. */
export function apart(a: Float64Array, b: Float64Array, p: number, out: Float64Array, at: number): void {
  q0.set(b[p], b[p + 1], b[p + 2], b[p + 3]).conjugate(); q1.set(a[0], a[1], a[2], a[3]); q0.multiply(q1); const s = q0.w < 0 ? -2 : 2;
  out[at] = (s * q0.x) / FELT[0][1]; out[at + 1] = (s * q0.y) / FELT[1][1]; out[at + 2] = (s * q0.z) / FELT[2][1];
  for (let i = 3; i < N; i += 1) out[at + i] = (a[i + 1] - b[p + i + 1]) / FELT[i][1];
}
/** The least and the most of each number, the nudge that shows what it does, and what counts as a lot of it. */
export const LIMIT: Record<Part, [number, number, number, number]> = { across: [-0.15, 0.15, 0.004, 0.1], rest: [-0.25, 0.25, 0.008, 0.2], swing: [-200, 200, 6, 200], legs: [0, 1, 0.03, 0.8], along: [-0.6, 0.6, 0.012, 0.4], hip: [-200, 200, 6, 200], twist: [-100, 100, 4, 100], lean: [-1.6, 1.6, 0.05, 1], shoulders: [-1.6, 1.6, 0.05, 1] };
/** The place on the wall, after what is felt: its name, a small difference of it, m, and what it costs to be off by that much. */
export const PLACE: [string, number, number][] = [['along', 0.1, 0.05], ['up', 0.05, 0.1], ['ahead', 0.05, 0.1]];
/** What the body still has under way: the ankles' orders that come due in the next 0.05 s and in the 0.05 s after it (they take 0.1 s), the hips' fold, its pace and its order, how hard the feet were pushed lately, and how fast the legs go. */
export const UNDER_WAY: [string, number, number][] = [['soon', 0.02, 0], ['later', 0.02, 0], ['hip', 0.03, 0], ['hipRate', 0.3, 0], ['hipTold', 20, 0], ['pushX', 0.5, 0], ['pushY', 0.5, 0], ['pushZ', 0.5, 0], ['legRate', 0.05, 0]];
export const ALL = [...FELT, ...PLACE, ...UNDER_WAY];
const F = FELT.length;
/** How many things are told, and how many numbers are kept of a moment (the board's lie as a quaternion). */
export const Z = ALL.length, W = Z + 1;
/** What a change of 1 is, for each number. */
export const LOT: Record<Part, number> = { across: 0.1, rest: 0.2, swing: 200, legs: 0.6, along: 0.15, hip: 100, twist: 60, lean: 0.8, shoulders: 0.8 };
export const LIMITS = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1], along: [-0.3, 0.3, 0.012, 0.2] } as typeof LIMIT;

const lies = new Float64Array(RAW);
/** How high the wall's foot lies at a place along the wave, m. */
export function lowAt(run: Told, x: number): number { const face = run.face as Any; if (!face.highOf) return 0; face.highOf(x, 0); return face.low as number; }
/** The ankles' orders under way: calls `f` with each one's place and whether it comes due in the next 0.05 s. */
export function orders(sb: Any, f: (at: number, soon: boolean) => void): void { for (let i = 0; i < sb.count; i += 1) { const k = (sb.head + i) % sb.times.length, age = sb.clock - sb.times[k]; if (age <= 0.1 + 1e-9) f(k, age > 0.05); } }
/** Everything that is told of a moment, one after the other; `q`: how much higher this wall is than the one the ride belongs to (heights and distances from the crest are told as on that one). */
export function sense(run: Told, out: Float64Array, o: number, q = 1): void {
  feel(run, out, o); const c = run.session.board.centerOfMass; out[o + RAW] = run.along; out[o + RAW + 1] = (c.y - lowAt(run, c.x)) / q; out[o + RAW + 2] = run.ahead / q;
  const rider = run.session.rider as Any, sb = rider.standingBody, p = o + RAW + PLACE.length; let a = 0, b = 0, n = 0, m = 0; orders(sb, (k, soon) => { if (soon) { a += sb.commands[k]; n += 1; } else { b += sb.commands[k]; m += 1; } });
  [n ? a / n : 0, m ? b / m : 0, sb.hip.angle, sb.hip.rate, sb.hipLagged, rider.specificForce.x, rider.specificForce.y, rider.specificForce.z, rider.restRate].forEach((x, i) => { out[p + i] = Number.isFinite(x) ? x : 0; });
}
/** `a` against the moment `p` of `b`, in small differences. */
export function off(a: Float64Array, b: Float64Array, p: number, out: Float64Array): void { for (let i = 0; i < RAW; i += 1) lies[i] = a[i]; apart(lies, b, p, out, 0); for (let i = F; i < Z; i += 1) out[i] = (a[i + 1] - b[p + i + 1]) / ALL[i][1]; }

/** A stored table, as much of it as a ride needs: the ride itself tick by tick from the tick `from` on, and a row of answers for every `hold` ticks. */
export interface Table { from: number; ticks: number; hold: number; parts: Part[]; n: number; high: number; S: ArrayLike<number>; K: ArrayLike<number>; own?: ArrayLike<number> }
/** What the row of the tick `row` makes of `dx`: hands `give` each part, what is added to the ride's own number of it (`mine`) and what is sent, inside the balance's own limits. `safer`: so much of the change that makes the ride itself safer. */
export function answer(T: Table, row: number, dx: ArrayLike<number>, mine: (p: Part) => number, give: (p: Part, more: number, sent: number) => void, safer = 0): void {
  const j = Math.floor(row / T.hold), M = T.parts.length;
  T.parts.forEach((p, i) => { let y = safer * (T.own?.[j * M + i] ?? 0); for (let l = 0; l < T.n; l += 1) y += T.K[(j * M + i) * T.n + l] * dx[l]; const [lo, hi] = LIMITS[p], own = mine(p), to = r(clamp(own + y * LOT[p], lo, hi), 5); give(p, to - own, to); });
}
