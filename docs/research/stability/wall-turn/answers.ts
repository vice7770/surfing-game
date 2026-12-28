/**
 * The answers of a whole ride at a wall (order 24, steps B and C): how much each of the body's numbers has to change for each thing that is off, all along the ride. "Off" is told against the ride itself at the same moment of it, in what a
 * surfer feels (`FELT` of `scripts/vertical-turn-throw.ts`: how the board lies and turns, where the body is and how it moves, the board's way through the water, the muscles), in the place on the wall, and in what the body still has under
 * way (`UNDER_WAY`: orders on their way to the ankles, the hips' fold). With these a stretch of 0.05 s is foretold to 1 to 9 % of what changes in it; without the last ones, and with a body that didn't remember where it was put, it was 10
 * to 50 %, and answers made from that held nobody.
 *
 * How they are made: the ride is ridden as it is and kept every `hold` ticks. From each of these moments everything is moved a little to both sides, one thing at a time, and so is each number; what is off a stretch later gives the rule of
 * that stretch (A and B). With `toward`, the wall itself is changed a little too, so the answers also say what a somewhat other wall asks for. From the end backwards the linear quadratic regulator turns the rules into answers (K): the least
 * that brings the surfer back to the ride, a change of a number costing `price`.
 *
 * What the surfer must not come to is watched too (`WATCH`): how near the balance is to the game's own fall, the posture, the weight on the feet, the nose at the top, the board on the water. The rules say how these change as well (C and E),
 * so the answers can keep away from a fall and not only come back to the ride, and a ride can be made safer from table to table (`mended`, the control-limited differential dynamic programming of Tassa and others, 2014).
 */
import { Quaternion, Vector3 } from 'three';
import { answerOf, ask, helped } from './helpers';
import { waterShare } from './slowWall';
import { FELT, LOAD, RAW, apart, feel, shift, solveAll } from '../../../../scripts/vertical-turn-throw';
import { judgeOf, type Row } from '../../../../scripts/vertical-turn-free';
import { PARTS, valueAt, type BodyPlan, type Part } from '../../../../src/dev/bodyPlan';
import type { FaceRide } from '../../../../src/dev/faceRide';
import { keep, putBack, type Kept } from '../../../../src/dev/keepRide';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { EASIER, LIMIT, STEP, begin, clamp, highOf, judge, r, readOnBoard, waveOf, type Any, type Enter, type Ride, type Wall } from './wholeRide';

/** The place on the wall, after what is felt: its name, a small difference of it, m, and what it costs to be off by that much. */
const PLACE: [string, number, number][] = [['along', 0.1, 0.05], ['up', 0.05, 0.1], ['ahead', 0.05, 0.1]];
/** What the body still has under way: the ankles' orders that come due in the next 0.05 s and in the 0.05 s after it (they take 0.1 s), the hips' fold, its pace and its order, how hard the feet were pushed lately, and how fast the legs go. */
const UNDER_WAY: [string, number, number][] = [['soon', 0.02, 0], ['later', 0.02, 0], ['hip', 0.03, 0], ['hipRate', 0.3, 0], ['hipTold', 20, 0], ['pushX', 0.5, 0], ['pushY', 0.5, 0], ['pushZ', 0.5, 0], ['legRate', 0.05, 0]];
export const ALL = [...FELT, ...PLACE, ...UNDER_WAY];
const F = FELT.length, F2 = F + PLACE.length;
/** How many things are told, and how many numbers are kept of a moment (the board's lie as a quaternion). */
export const Z = ALL.length, W = Z + 1;
/** What a change of 1 is, for each number. */
export const LOT: Record<Part, number> = { across: 0.1, rest: 0.2, swing: 200, legs: 0.6, along: 0.15, hip: 100, twist: 60, lean: 0.8, shoulders: 0.8 };
export const LIMITS = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1], along: [-0.3, 0.3, 0.012, 0.2] } as typeof LIMIT;

/** How far off its posture the game lets the body go, m (`AttachedRider`, RECOVERABLE_ERROR). */
const RECOVER = 0.25;
const wet = createWaterSample(), lies = new Float64Array(RAW), n0 = new Vector3(), tail0 = new Vector3(), v = new Vector3(), arm = new Vector3(), turn = new Quaternion();
/** How high the wall's foot lies at a place along the wave, m. */
function lowAt(run: FaceRide, x: number): number { const face = run.face as Any; if (!face.highOf) return 0; face.highOf(x, 0); return face.low as number; }
/** The ankles' orders under way: calls `f` with each one's place and whether it comes due in the next 0.05 s. */
function orders(sb: Any, f: (at: number, soon: boolean) => void): void { for (let i = 0; i < sb.count; i += 1) { const k = (sb.head + i) % sb.times.length, age = sb.clock - sb.times[k]; if (age <= 0.1 + 1e-9) f(k, age > 0.05); } }
/** Everything that is told of a moment, one after the other; `q`: how much higher this wall is than the one the ride belongs to (heights and distances from the crest are told as on that one). */
export function sense(run: FaceRide, out: Float64Array, o: number, q = 1): void {
  feel(run, out, o); const c = run.session.board.centerOfMass; out[o + RAW] = run.along; out[o + RAW + 1] = (c.y - lowAt(run, c.x)) / q; out[o + RAW + 2] = run.ahead / q;
  const rider = run.session.rider as Any, sb = rider.standingBody, p = o + RAW + PLACE.length; let a = 0, b = 0, n = 0, m = 0; orders(sb, (k, soon) => { if (soon) { a += sb.commands[k]; n += 1; } else { b += sb.commands[k]; m += 1; } });
  [n ? a / n : 0, m ? b / m : 0, sb.hip.angle, sb.hip.rate, sb.hipLagged, rider.specificForce.x, rider.specificForce.y, rider.specificForce.z, rider.restRate].forEach((x, i) => { out[p + i] = Number.isFinite(x) ? x : 0; });
}
/** `a` against the moment `p` of `b`, in small differences. */
export function off(a: Float64Array, b: Float64Array, p: number, out: Float64Array): void { for (let i = 0; i < RAW; i += 1) lies[i] = a[i]; apart(lies, b, p, out, 0); for (let i = F; i < Z; i += 1) out[i] = (a[i + 1] - b[p + i + 1]) / ALL[i][1]; }

const flowAt = (run: FaceRide): Vector3 => { const c = run.session.board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, wet); return new Vector3(w.flowX, w.flowY, w.flowZ); };
/** Moves surfer and board to another place on the wall: along it, up and out from its crest, m. They keep their way through the water. */
function carry(run: FaceRide, along: number, up: number, ahead: number, flow = flowAt(run)): void {
  const { board, rider } = run.session as Any, c = board.centerOfMass as Vector3, face = run.face as Any; run.water.setSampleTime?.(0);
  const x = run.side * along, z = face.crestAt(face.time, c.x + x) - face.crestAt(face.time, c.x) + ahead, y = up + lowAt(run, c.x + x) - lowAt(run, c.x);
  for (const p of [c, board.position, board.lastPosition, rider.position] as Vector3[]) { p.x += x; p.y += y; p.z += z; }
  const now = flowAt(run); board.velocity.add(now).sub(flow); rider.velocity.add(now).sub(flow);
}
/**
 * Something done to surfer and board from outside (`act`), as if it had been so all along: what body and board remember of the moment before (how the feet moved, how the legs and the trunk spin, how the body leaned, how much water the board
 * had taken along) is moved with it, or the next moment would feel a blow that nobody gave.
 */
function gently(run: FaceRide, act: () => void, own?: { face: unknown; water: unknown }): void {
  const { board, rider } = run.session as Any, sb = rider.standingBody, leave = new Set<object>([run.face, board.shape as object, run.spec as object, run.water as object]), snap = keep([run.session], leave), mass = (): Float64Array => { board.advance(1e-9, run.water, 0); const m = board.previousAddedMass.slice(); putBack(snap); run.water.setSampleTime?.(0); return m; };
  const m0 = mass(); act(); const m1 = mass(); if (own) Object.assign(run, own);
  const read = (): { lean: number; deck: number; turn: number; rate: number; feet: Vector3 } => { rider.frame(board); const u = rider.up, a = board.angularVelocity; return { lean: sb.deckPitch + sb.pitch.angle, deck: sb.deckPitch, turn: u.x * a.x + u.y * a.y + u.z * a.z, rate: rider.twistBody.rate, feet: (board.velocityAt(rider.baseWorld, new Vector3()) as Vector3).clone() }; };
  const a = read(); act(); const b = read(); sb.lastLean += b.lean - a.lean; sb.lastDeck += b.deck - a.deck; rider.yawSpin += b.turn - a.turn; rider.twistBody.upper += b.turn + b.rate - a.turn - a.rate; rider.stanceVelocity.add(b.feet).sub(a.feet);
  for (let k = 0; k < m0.length; k += 1) board.previousAddedMass[k] = Math.max(0, board.previousAddedMass[k] + m1[k] - m0[k]);
}
/** Moves everything by `d`, in small differences: what is told then is off by just that. */
export function move(run: FaceRide, d: Float64Array): void {
  if (d.every((x) => x === 0)) return;
  gently(run, () => { if (d[F] || d[F + 1] || d[F + 2]) carry(run, d[F] * PLACE[0][1], d[F + 1] * PLACE[1][1], d[F + 2] * PLACE[2][1]); shift(run, d); });
  const rider = run.session.rider as Any, sb = rider.standingBody, u = (i: number): number => d[F2 + i] * UNDER_WAY[i][1]; orders(sb, (k, soon) => { sb.commands[k] += soon ? u(0) : u(1); });
  sb.hip.angle += u(2); sb.hip.rate += u(3); sb.hipLagged += u(4); rider.specificForce.x += u(5); rider.specificForce.y += u(6); rider.specificForce.z += u(7); rider.restRate += u(8);
}
/** Speed (share), way (deg) and the white's place (m) changed at this moment, board and body together, as in `scripts/vertical-turn-throw.ts` (`rough`: with the blow that gave there). */
export function change(run: FaceRide, speed: number, way: number, white: number, rough = false): void {
  const act = (): void => {
    const { board, rider } = run.session as Any, c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, wet), fx = w.flowX, fy = w.flowY, fz = w.flowZ; n0.set(w.normalX, w.normalY, w.normalZ); turn.setFromAxisAngle(n0, (way * run.side * Math.PI) / 180); const middle = c.clone() as Vector3;
    for (const body of [board, rider]) { v.set(body.velocity.x - fx, body.velocity.y - fy, body.velocity.z - fz).applyQuaternion(turn).multiplyScalar(1 + speed); body.velocity.set(v.x + fx, v.y + fy, v.z + fz); body.angularVelocity.applyQuaternion(turn); arm.copy(body.position).sub(middle).applyQuaternion(turn); body.position.copy(middle).add(arm); body.orientation.premultiply(turn).normalize(); }
    board.lastPosition.copy(board.position);
    if (white) { const water = run.water as Any, face = run.face as Any, x = c.x + run.side * white, y = water.surfaceAt(x, c.z + face.crestAt(face.time, x) - face.crestAt(face.time, c.x)) - water.surfaceAt(c.x, c.z); carry(run, white, y - lowAt(run, x) + lowAt(run, c.x), 0); }
  };
  if (rough) act(); else gently(run, act);
}

/** Another version of the same meeting of surfer and wave: speed (share), way (deg), the white so much farther off along the wave and the crest so much farther behind, m, put in at a moment without a blow. */
export function another(run: FaceRide, d: { speed?: number; way?: number; white?: number; crest?: number }): void {
  if (d.speed || d.way || d.white) change(run, d.speed ?? 0, d.way ?? 0, d.white ?? 0);
  if (d.crest) gently(run, () => { const water = run.water as Any, c = run.session.board.centerOfMass; carry(run, 0, water.surfaceAt(c.x, c.z + d.crest!) - water.surfaceAt(c.x, c.z), d.crest!); });
}

/** An arrival: how fast the board goes through the water, m/s, where its nose points, deg off the beach, and how much green there is to the white, m. */
export interface Arrival { speed: number; way: number; green: number }
/** How the surfer comes now. */
export function arrivalOf(run: FaceRide): Arrival {
  const { board } = run.session, c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, wet), nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
  return { speed: Math.hypot(board.velocity.x - w.flowX, board.velocity.y - w.flowY, board.velocity.z - w.flowZ), way: (Math.atan2(run.side * nose.x, nose.z) * 180) / Math.PI, green: run.along };
}
/** Makes it another arrival, posture and muscles as they are (`change`). */
export function arrive(run: FaceRide, to: Arrival): void { const now = arrivalOf(run); change(run, to.speed / now.speed - 1, to.way - now.way, to.green - now.green); }

/** What is watched each tick: `danger` (the game's own fall test: 1 and over is a fall), how far the body is off its posture (1: the game lets go), how light the feet stand (1: without weight), the nose, deg, how far the board is clear of the water, m, how high up the wall it is (0 at the foot, 1 at the crest), and how far along from the white, m; how near each of the body's numbers is to its limit (1: at it, 0: in the middle of what it may be), and how far the body is off straight up, deg (the line to its middle from the feet or from the board's middle, whichever leans more), how far the deck is, how deep the board's middle is under the surface, m, where the nose points as the beach sees it, deg (`snap.ts`), how far the board's tail is off the water, m, how far the body's middle is over the feet, m (0.55 folded all the way, 0.9 stretched), and how far in front of the crest the board's middle is, m (`ahead`; on the home wall about 2.3 is the wall's lower face and over 4 the flat), and how far the body is off the board by the game's own fall test, whether that looks or sleeps (`off`: 1 is the edge). `fore`, `side`: where the body's middle will be over the feet's middle, toward the nose and across, m, once they carry its weight again: where it is, and how it drifts over the natural rate of 9.8 m/s2; `mid`, `midSide`: where it is now, m, and `drift`, `driftSide`: how fast it goes against the feet there, m/s (as the balance knows it, in the board's frame). `clear`: how far the board's middle is over the wall's water, square to it, m (under it: less than 0); `wet`: how much of the board is wet, m2; `out`: how far the body leans toward the beach, deg (toward the wall: less than 0).  `bank`: how far the bottom's leading side is lifted off the water's surface, deg (the side toward which the board goes sideways), `skids`: how fast it goes sideways through the water, m/s. */
export const WATCH = ['danger', 'posture', 'light', 'nose', 'dry', 'high', 'green', 'restAt', 'swingAt', 'legsAt', 'alongAt', 'twistAt', 'lean', 'deck', 'deep', 'seen', 'tail', 'tall', 'way', 'pace', 'dark', 'ahead', 'off', 'fore', 'side', 'mid', 'drift', 'midSide', 'driftSide', 'clear', 'wet', 'out', 'stand', 'lift', 'chased', 'soaked', 'washed', 'up', 'over', 'load', 'bank', 'skids'] as const, Y = WATCH.length;
const NEAR: Part[] = ['rest', 'swing', 'legs', 'along', 'twist'];
/** The wish for room: every number stays under `fine` of its limit, so that the answers have something left to answer with. */
export const roomFor = (fine: number, unit: number): Term[] => (['restAt', 'swingAt', 'legsAt', 'alongAt', 'twistAt'] as const).map((of) => ({ of, fine, unit }));
/** Something watched that is to stay under `fine` (over it, with `sign` -1), each `unit` past it counting as one; `when`: at the highest nose only, up to it, from 1.1 s after it on (on the flat), or so many seconds after it. */
export interface Term { of: (typeof WATCH)[number]; sign?: -1; fine: number; unit: number; when?: 'top' | 'climb' | 'flat' | number;
  /** Only from so many seconds after the highest nose on, or only until then. */
  since?: number; to?: number }
/** `tie`: how much it costs to leave the ride, against what coming back to it costs without anything watched; `price`: a change of the numbers; `path`: how much the way of another ride is held on to (`goal`); `start`: a change of the start. */
export interface Care { terms: Term[]; tie: number; price: number; path: number; start: number;
  /** Only what comes later than so many seconds after the highest nose may change: the numbers before it and the start stay to the last digit. */
  after?: number;
  /** The lost one first: a ride counts only until his balance is past the game's own fall for a fifth of a second without a break (each tick after that costs 20), so a round works on what threw him and not on what comes of it later; a moment past it that he gets out of again counts as it always did. `last`: the tick (from the plan's beginning) after which nothing is counted in the answers (`mended` sets it). */
  first?: boolean; last?: number;
  /** From 1.2 s after the highest nose on the ride is lost at the first tick at which the balance is over its edge or body or deck lean 45 degrees or more: the stricter "up" of LINE.md with no way back. */
  strict?: boolean;
  /** The tick of the ride that is taken for the highest nose, whatever it is in truth: a round of mending holds it still, for a highest nose that comes one tick sooner moves everything that is counted from it by five degrees at once. */
  top?: number;
  /** So many seconds after the plan's end are measured and counted too: there the game's own balance rides, and the plan is to hand it something that it can hold. */
  beyond?: number }
export const CARE: Care = { terms: [
  { of: 'danger', fine: 0.5, unit: 0.15 }, { of: 'danger', fine: 0.85, unit: 0.05 }, { of: 'posture', fine: 0.5, unit: 0.15 }, { of: 'posture', fine: 0.85, unit: 0.05 }, { of: 'light', fine: 0.4, unit: 0.5 },
  { of: 'nose', sign: -1, fine: 48.5, unit: 1.5, when: 'top' }, { of: 'nose', fine: -20, unit: 5, when: 0.9 }, { of: 'dry', fine: 0.06, unit: 0.03, when: 'climb' }, { of: 'green', sign: -1, fine: 0.8, unit: 1 },
], tie: 0.1, price: 10, path: 0.01, start: 3 };
export const over = (t: Term, value: number, tick: number, top: number): number => ((t.since !== undefined && tick < top + t.since / STEP) || (t.to !== undefined && tick > top + t.to / STEP) ? -9 : t.when !== undefined && (t.when === 'top' ? tick !== top : t.when === 'climb' ? tick > top : t.when === 'flat' ? tick <= top + 66 : tick !== top + Math.round(t.when / STEP)) ? -9 : ((t.sign ?? 1) * (value - t.fine)) / t.unit);

/**
 * `A`, `B`: what each stretch makes of what is off and of a change of the numbers; `P`: what it costs from there on to be off, at the beginning of each stretch and at the end; `n`: how many things are told, with the wall one more;
 * `high`: the height of the ride's own wall, m; `entry`: where and how fast the surfer comes to the plan's beginning (along and ahead, m and m/s).
 */
export interface Answers extends Rules { K: Float64Array; price: number; P: Float64Array[];
  /** What to change the numbers by whatever is off, to make the ride safer (`care`). */
  own?: Float64Array;
  /** What a difference at the beginning costs by itself, to first order (with `P[0]`). */
  slope?: Float64Array }
/** What was measured of a ride: `C`, `E`: what is watched at each tick of a stretch, by what is off at its beginning and by the numbers; `seen`: the ride's own; `numbers`: the ride's own numbers at each stretch, `top`: the tick of its highest nose from the plan's beginning. */
export interface Rules { from: number; ticks: number; hold: number; parts: Part[]; n: number; S: Float64Array; A: Float64Array[]; B: Float64Array[]; C: Float64Array[]; E: Float64Array[]; seen: Float64Array; numbers: Float64Array; top: number; high: number; entry: [number, number, number, number];
  /** Rides from other starts that are to be made better together with this one (`widened`): what was watched in each, the tick of its highest nose and how much it counts. */
  views?: { seen: Float64Array; top: number; weight: number }[] }
/** Surfer and board as they are, but with this speed through the water, m/s, and this way, deg from above (0 along the wave, + toward it, nose and way turned together), so much farther along from the white and in front of the crest, m. */
function putAs(run: FaceRide, as: NonNullable<Enter['as']>): void { const now = arrivalOf(run); another(run, { speed: as.speed / now.speed - 1, way: 90 + as.way - now.way, white: as.white, crest: as.crest }); }
/** A surfer who came by himself (`Ride.enter`): he and his board become what was told of him, in three goes, since what is told hangs together a little. */
function comes(run: FaceRide, by: { enter?: Enter }): void {
  const step = run.step.bind(run), now = new Float64Array(W), d = new Float64Array(Z);
  run.step = (): void => { step(); const e = by.enter; if (!e || Math.round(run.time / STEP) !== e.tick) return; if (e.reads) readOnBoard(run.session.rider, run.session.board, e.reads); if (e.free) (run.session.rider as Any).catches = false; if (e.free === 2) (run.session.rider as Any).legsWait = false; if (e.as) { putAs(run, e.as); return; } if (!e.z) return; const z = Float64Array.from(e.z), q = e.q ?? 1; for (let n = 0; n < 3; n += 1) { sense(run, now, 0, q); off(z, now, 0, d); d[F + 1] *= q; d[F + 2] *= q; move(run, d); } };
}
/** What the game's fall test would say while it sleeps (it looks only while the feet carry a fifth of the weight or more, `CAPTURE_LOAD`): how near a fall the balance is then, counted as `danger`. `WATCH`'s `dark` is that times how near the weight on the feet is to waking the test: a ride that passes a fall by a hair of weight is one that a neighbour doesn't pass. */
function asleep(offset: Any, velocity: Any, felt: Any, half: number, front: number, back: number, reachX: number, reachZ: number): number {
  const g = Math.hypot(felt.x, felt.y, felt.z) || 1e-6, nx = felt.x / g, ny = felt.y / g, nz = felt.z / g, height = Math.max(0.2, offset.x * nx + offset.y * ny + offset.z * nz), omega = Math.sqrt(Math.max(0.5, g) / height), v = velocity.x * nx + velocity.y * ny + velocity.z * nz, px = offset.x - height * nx, pz = offset.z - height * nz, across = px + (velocity.x - v * nx) / omega, along = pz + (velocity.z - v * nz) / omega;
  return Math.min(Math.max(Math.abs(across) / (half + reachX), along >= 0 ? along / (front + reachZ) : -along / (back + reachZ)), Math.max(Math.abs(px) / half, pz >= 0 ? pz / front : -pz / back));
}
/** For a question on the bench only (`SLEEPS=2.4,2.75`, s of the ride): the game's fall test doesn't look between these two moments, whatever the feet carry. */
const SLEEPS = process.env.SLEEPS?.split(',').map(Number);
/** The coordinator's check of the fall test at touch-down (26 December, 16:24 UTC), bench only: `WAKES=b`: the test isn't asked until 0.3 s after the feet carry a fifth of the weight again, if they carried less for 0.1 s or more; `c`: its natural rate, in the capture point and in both reaches, is that of 9.8 m/s2 at least; `bc`: both. */
const WAKES = process.env.WAKES ?? '', WOKEN = !!WAKES || !!process.env.WOKEN;
/** (`WAKES` or `WOKEN=1`) Each time the feet carried weight again after 0.1 s or more without: the moment, s; the body's middle from the feet's middle, m across and along the board; the same straight down the felt weight; the capture point; how fast it drifts, m/s; the felt weight, m/s2; and the feet's edges and what the test grants past them, m. */
export const WOKE: { t: number; body: [number, number]; under: [number, number]; point: [number, number]; drift: [number, number]; g: number; load: number; edge: [number, number, number]; reach: [number, number] }[] = [];
/** How much faster the crest comes toward the beach than the body's middle runs there, m/s (under 0: the body runs away from it), where the body is along the wave: the crest line's own speed there and what its slant makes of the body's way along it. Only a kept sea knows it place by place. */
export function chasedBy(run: FaceRide): number { const { rider } = run.session as Any, p = rider.position, v = rider.velocity, w = run.face as Any, own = w.wave?.paceAt?.(p.x + w.x0), c = Number.isFinite(own) ? own : w.speed ?? 0, slant = (w.crestAt(0, p.x + 0.5) - w.crestAt(0, p.x - 0.5)) / 1; return c + (Number.isFinite(slant) ? slant : 0) * v.x - v.z; }
const part0 = new Vector3(), wet1 = createWaterSample();
/** How deep the body's middle or its chest (where the shoulders are) is in the water, whichever is deeper, m square to the surface; under 0: how far the nearer one is out of it. */
export function soakedBy(run: FaceRide): number { const q = run.session.rider as Any, p = q.position, inside = (x: number, y: number, z: number): number => { const u = run.water.sampleAt(x, y, z, wet1); return (u.surfaceY - y) * Math.max(0.05, u.normalY); }; part0.set(q.parts[3], q.parts[4], q.parts[5]).sub(q.localCenter).applyQuaternion(q.bodyFrame).add(p).addScaledVector(q.up, q.legFold(1)); return Math.max(inside(p.x, p.y, p.z), inside(part0.x, part0.y, part0.z)); }
interface Bench { /** Who comes in (`Ride.enter`); a ride kept before that moment may be given another. */ by: { enter?: Enter }; run: FaceRide; body: BodyPlan; held: Any; now: () => { at: Kept; time: number }; back: (p: { at: Kept; time: number }) => void; fell: () => string; downs: () => number; step: (out?: Float64Array, o?: number) => void }
export function bench(o: Ride, w: Wall): Bench {
  const { run, held, body } = begin(o, w), rider = run.session.rider as Any, used: Partial<Record<Part, number>> = {}; held.used = used; let why = '', downs = 0; const by = { enter: o.enter }; if (o.enter) comes(run, by); rider.separate = (c: string): void => { why ||= `${c}/${rider.fallTest}`; downs += 1; };
  const wave = waveOf(w), leave = new Set<object>([run.face, run.session.board.shape as object, run.spec as object, ...(wave ? [wave] : [])]);
  let danger = 0, dark = 0, loose = 0, fore = 0, side = 0; const mid = [0, 0, 0, 0], { human } = rider, test = human.capture.bind(human);
  human.capture = (offset: Any, velocity: Any, felt: Any, half: number, front: number, back: number, reachX: number, reachZ: number, load: number, h: number): Any => {
    { const q = Math.sqrt(9.8 / Math.max(0.3, offset.y)); fore = offset.z + velocity.z / q; side = offset.x + velocity.x / q; mid[0] = offset.z; mid[1] = velocity.z; mid[2] = offset.x; mid[3] = velocity.x; }
    if (SLEEPS && run.time > SLEEPS[0] && run.time < SLEEPS[1]) load = 0;
    if (WOKEN) {
      const m = (human.woke ??= { light: 0, clock: 0, at: -9 }); m.clock += h; const G = Math.hypot(felt.x, felt.y, felt.z) || 1e-6;
      if (load < 0.2) m.light += h; else { if (m.light >= 0.1) { m.at = m.clock; const n = [felt.x / G, felt.y / G, felt.z / G], hi = Math.max(0.2, offset.x * n[0] + offset.y * n[1] + offset.z * n[2]), v = velocity.x * n[0] + velocity.y * n[1] + velocity.z * n[2], q = Math.sqrt(Math.max(0.5, G) / hi), under: [number, number] = [offset.x - hi * n[0], offset.z - hi * n[2]], drift: [number, number] = [velocity.x - v * n[0], velocity.z - v * n[2]]; WOKE.push({ t: run.time, body: [offset.x, offset.z], under, point: [under[0] + drift[0] / q, under[1] + drift[1] / q], drift, g: G, load, edge: [half, front, back], reach: [reachX, reachZ] }); } m.light = 0; }
      if (WAKES.includes('b') && load >= 0.2 && m.clock - m.at < 0.3) load = 0;
      if (WAKES.includes('c') && G < 9.8) { const k = 9.8 / G, q = Math.sqrt(Math.max(0.5, G) / 9.8); felt = { x: felt.x * k, y: felt.y * k, z: felt.z * k }; reachX *= q; reachZ *= q; }
    }
    const q = test(offset, velocity, felt, half, front, back, reachX, reachZ, load, h); if (human.frozen) { const x = asleep(offset, velocity, felt, half, front, back, reachX, reachZ); loose = Math.max(loose, x); dark = Math.max(dark, x * Math.min(1, load / 0.2)); return q; } const g = Math.hypot(felt.x, felt.y, felt.z) || 1, z = offset.z - (q.height * felt.z) / g;
    const x = Math.min(Math.max(Math.abs(q.across) / (half + reachX), q.along >= 0 ? q.along / (front + reachZ) : -q.along / (back + reachZ)), Math.max(Math.abs(q.pointAcross) / half, z >= 0 ? z / front : -z / back)); danger = Math.max(danger, x); loose = Math.max(loose, x); return q;
  };
  const step = (out?: Float64Array, o = 0): void => {
    danger = 0; dark = 0; loose = 0; run.step(); if (!out) return; const { board } = run.session, c = board.centerOfMass, u = run.water.sampleAt(c.x, c.y, c.z, wet), f = rider.contact?.force; n0.set(0, 0, 1).applyQuaternion(board.orientation); const dry = board.wettedArea > 0.05 ? 0 : Math.max(0, (c.y - u.surfaceY) / Math.max(0.05, u.normalY)), deep = Math.max(0, (u.surfaceY - c.y) / Math.max(0.05, u.normalY)), clear = (c.y - u.surfaceY) * Math.max(0.05, u.normalY);
    { n0.set(1, 0, 0).applyQuaternion(board.orientation); const q = board.velocity, y = (q.x - u.flowX) * n0.x + (q.y - u.flowY) * n0.y + (q.z - u.flowZ) * n0.z, l = Math.hypot(u.normalX, u.normalY, u.normalZ) || 1; out[o + 40] = (Math.asin(clamp((Math.sign(y || 1) * (n0.x * u.normalX + n0.y * u.normalY + n0.z * u.normalZ)) / l, -1, 1)) * 180) / Math.PI; out[o + 41] = Math.abs(y); n0.set(0, 0, 1).applyQuaternion(board.orientation); }
    const see = (Math.atan2(n0.y, run.side * n0.x) * 180) / Math.PI; out[o + 15] = see > 150 ? see - 360 : see; tail0.copy(c).addScaledVector(n0, 0.1 - board.shape.length / 2 - board.shape.centerOfMass.z); { const e = run.water.sampleAt(tail0.x, tail0.y, tail0.z, wet); out[o + 16] = Math.max(0, (tail0.y - e.surfaceY) * Math.max(0.05, e.normalY)); }
    out[o + 20] = Math.min(3, dark); out[o + 21] = run.ahead; out[o + 22] = Math.min(3, loose); out[o + 23] = clamp(fore, -3, 3); out[o + 24] = clamp(run.side * side, -3, 3); out[o + 25] = mid[0]; out[o + 26] = mid[1]; out[o + 27] = run.side * mid[2]; out[o + 28] = run.side * mid[3]; out[o + 29] = clear; out[o + 30] = board.wettedArea; out[o] = Math.min(3, danger); out[o + 1] = Math.min(3, rider.postureError / RECOVER); out[o + 2] = 1 - Math.min(1, (f ? Math.hypot(f.x, f.y, f.z) : 0) / (rider.mass * 9.81)); out[o + 3] = (Math.asin(clamp(n0.y, -1, 1)) * 180) / Math.PI; out[o + 4] = dry; out[o + 5] = run.highOf(c.x, c.y); out[o + 6] = Math.max(run.along, run.ahead - 3);
    NEAR.forEach((p, i) => { const x = used[p], [lo, hi] = LIMITS[p]; out[o + 7 + i] = x === undefined ? 0 : Math.abs((2 * (x - lo)) / (hi - lo) - 1); });
    const at = rider.position, off = (p: { x: number; y: number; z: number }): number => (Math.acos(clamp((at.y - p.y) / (Math.hypot(at.x - p.x, at.y - p.y, at.z - p.z) || 1), -1, 1)) * 180) / Math.PI; out[o + 12] = Math.max(off(rider.baseWorld), off(c)); out[o + 14] = deep; { const p = rider.baseWorld; out[o + 17] = Math.hypot(at.x - p.x, at.y - p.y, at.z - p.z); out[o + 31] = (Math.atan2(at.z - p.z, at.y - p.y) * 180) / Math.PI; tail0.set(0, 1, 0).applyQuaternion(board.orientation); out[o + 32] = (at.x - p.x) * tail0.x + (at.y - p.y) * tail0.y + (at.z - p.z) * tail0.z; out[o + 33] = (f ? f.y : 0) / (rider.mass * 9.81); out[o + 34] = chasedBy(run); out[o + 35] = soakedBy(run); out[o + 36] = rider.waterForce.length() / (rider.mass * 9.81); out[o + 37] = rider.velocity.y; out[o + 38] = at.y; out[o + 39] = (f ? Math.hypot(f.x, f.y, f.z) : 0) / (rider.mass * 9.81); }
    { const v = board.velocity; n0.set(0, 0, 1).applyQuaternion(board.orientation); out[o + 18] = (Math.atan2(run.side * n0.x, n0.z) * 180) / Math.PI; out[o + 19] = Math.hypot(v.x, v.z); } n0.set(0, 1, 0).applyQuaternion(board.orientation); out[o + 13] = (Math.acos(clamp(n0.y, -1, 1)) * 180) / Math.PI;
  };
  return { by, run, body, held, step, downs: () => downs, now: () => ({ at: keep([run], leave), time: run.face.time }), back: (p) => { putBack(p.at); run.face.time = p.time; run.water.setSampleTime?.(0); why = ''; }, fell: () => why };
}
/**
 * A ride kept at a tick (`keptAt`): rides that are the same up to there, start, hands and numbers to the last digit, are ridden from there on only (`Care.after`; more than half of the time of a round). What came before is taken from it. One bench for all of them.
 */
interface Begun { T?: Answers; /** What the body was sent with these answers, tick by tick. */ sent?: Partial<Record<Part, number[]>>; key: string; w: Wall; plan: BodyPlan; tick: number; bench: Bench; read: () => Row; place: { at: Kept; time: number }; rows: Row[]; seen: Float64Array; most: number; at: number; S: Float64Array; from: number; entry: Rules['entry'] }
let BEGUN: Begun | undefined;
/** More of them, for rides from other starts that are looked at together (`seek.ts`, `views`); each with the answers `T` it was ridden with up to there. */
const MORE: Begun[] = [];
/** The answers that the helpers were given once and keep (`many` names them only). */
let SHARED: Answers | undefined;
export const share = (T?: Answers): void => { SHARED = T; };
export const shared = (): Answers | undefined => SHARED;
/** What the table sends at its row `row` for what is felt (`here`), into `put`. */
function sent(T: Answers, row: number, here: Float64Array, dx: Float64Array, body: BodyPlan, put: Partial<Record<Part, number>>): void {
  off(here, T.S, row * W, dx); const j = Math.floor(row / T.hold), M = T.parts.length;
  T.parts.forEach((p, i) => { let y = 0; for (let l = 0; l < T.n; l += 1) y += T.K[(j * M + i) * T.n + l] * dx[l]; const [lo, hi] = LIMITS[p]; put[p] = r(clamp((valueAt(body[p], body, (T.from + row + 1) * STEP) ?? 0) + y * LOT[p], lo, hi), 5); });
}
/** `tick`: what the hands do later than that (`FacePlan.then`) is left out. */
const keyOf = (o: Ride, tick: number): string => JSON.stringify({ ...o, ...(o.enter && o.enter.tick > tick ? { enter: { tick: o.enter.tick } } : {}), hands: { ...o.hands, then: (((o.hands as Any).then ?? []) as [number][]).filter(([t]) => t <= tick * STEP + 1e-6) }, plan: Object.fromEntries(Object.entries(o.plan).filter(([k]) => k !== 'till' && !PARTS.includes(k as Part))) });
/** Keeps `o` on `w` at the tick `tick` from its start (none: nothing is kept any more); it has to lie a whole number of stretches of `hold` behind the plan's beginning. */
export function keptAt(o?: Ride, w?: Wall, tick = 0, hold = 3, T?: Answers, more = false): void {
  if (!more) { BEGUN = undefined; MORE.length = 0; } if (!o || !w) return; const bench0 = bench(o, w), { run, body, held } = bench0, put: Partial<Record<Part, number>> = {}, here = new Float64Array(W), dx = new Float64Array(T?.n ?? Z), q = T ? highOf(w) / T.high : 1, went = T && (Object.fromEntries(T.parts.map((p) => [p, [r(valueAt(body[p], body, T.from * STEP) ?? 0, 5)]])) as Partial<Record<Part, number[]>>), from = Math.round(body.from / STEP), rows: Row[] = [], seen = new Float64Array(Y * tick), S = new Float64Array((tick - from + 1) * W), { read } = judgeOf(run, {}), entry: Rules['entry'] = [0, 0, 0, 0]; let most = -90, at = 0; if ((tick - from) % hold) throw new Error('keep a ride where a stretch begins');
  for (let k = 0; k < tick; k += 1) {
    if (k === from - 4) { entry[2] = -run.along; entry[3] = -run.ahead; } if (k === from) { sense(run, S, 0); entry[0] = run.along; entry[1] = run.ahead; entry[2] = (entry[2] + run.along) / (4 * STEP); entry[3] = (entry[3] + run.ahead) / (4 * STEP); }
    if (T && k >= T.from && k - T.from < T.ticks) { held.put = (p: Part): number | undefined => put[p]; sense(run, here, 0, q); sent(T, k - T.from, here, dx, body, put); for (const p of T.parts) went![p]!.push(put[p]!); } else if (T && k - T.from >= T.ticks) for (const p of T.parts) delete put[p];
    bench0.step(seen, k * Y); if (bench0.fell()) { if (more) return; throw new Error('it falls before the place it is to be kept at'); } const s = read(); rows.push(s); if (s.high <= 1.05 && s.high > 0.2 && s.pitch > most) { most = s.pitch; at = s.t; } if (k >= from) sense(run, S, (k + 1 - from) * W);
  }
  const one: Begun = { T, sent: went, key: keyOf(o, tick), w, plan: o.plan, tick, bench: bench0, read, place: bench0.now(), rows, seen, most, at, S, from, entry }; if (more) MORE.push(one); else BEGUN = one;
}
/** The kept ride, if `o` on `w` is the same up to there, made ready to go on as `o`. */
function begun(o: Ride, w: Wall, T?: Answers): Begun | undefined {
  // A ride kept without answers serves for one with them, too: it was the ride itself up to there, and nothing was off.
  const b = [BEGUN, ...MORE].find((x) => x && x.w === w && Math.round(o.plan.from / STEP) === x.from && (x.T === T || (!x.T && T?.from === x.from)) && keyOf(o, x.tick) === x.key); if (!b) return undefined;
  if (o.plan !== b.plan) for (const p of PARTS) { const x = o.plan[p], y = b.plan[p]; if (!x !== !y) return undefined; if (x && y) for (let k = b.from; k <= b.tick; k += 1) if (valueAt(x, o.plan, k * STEP) !== valueAt(y, b.plan, k * STEP)) return undefined; }
  const { body, held } = b.bench; for (const p of PARTS) if (o.plan[p]) body[p] = o.plan[p]; body.till = o.plan.till; (b.bench.run.spec as Any).then = (o.hands as Any).then; b.bench.by.enter = o.enter; held.put = undefined; held.more = undefined; held.clock = undefined; b.bench.back(b.place); return b;
}
const times = (a: Float64Array, b: Float64Array, n: number, m: number, l: number): Float64Array => { const c = new Float64Array(n * l); for (let i = 0; i < n; i += 1) for (let k = 0; k < m; k += 1) { const x = a[i * m + k]; if (x) for (let j = 0; j < l; j += 1) c[i * l + j] += x * b[k * l + j]; } return c; };
const turned = (a: Float64Array, n: number, m: number): Float64Array => { const c = new Float64Array(n * m); for (let i = 0; i < n; i += 1) for (let j = 0; j < m; j += 1) c[j * n + i] = a[i * m + j]; return c; };

export interface Making { prices?: number[]; hold?: number; small?: number;
  /** From 0.6 s after the highest nose on only every third stretch is measured, and its rules count for its neighbours too: a third less to ride. */
  thin?: boolean;
  /** For a round of mending: up to there only every second stretch is measured, and every difference to one side only. A quarter of the work, and rules that are good enough to say which way to go. */
  quick?: boolean;
  /** With `quick`: what each move is felt as is measured there too (it costs no ride). */
  felt?: boolean;
  /** The wall a little further on and, where there is one, as much back, when the answers are to say what another wall asks for: "off by 1" is the first of them. */
  toward?: Wall[];
  /** So many seconds after the plan's end are measured too, where no number changes anything (`Care.beyond`). */
  beyond?: number;
  /** Only what comes so many seconds after the highest nose is measured (`Care.after`); before that the rules are empty. */
  after?: number;
  /** With `toward`: how much further along from the white the way lies on each of those walls, m (`alongBy`). */
  shift?: number[];
  /** As until 26 December, 13:05 UTC: a move is taken to be felt as just what was asked for. */
  plain?: boolean;
  /** Nothing past this tick (from the plan's beginning) is measured: nothing there is counted (`Care.last`). */
  until?: number;
  /** One helper's share of the stretches (`helpers.ts`). */
  part?: { i: number; of: number };
  /** Something that happens on the way (an arrival that is not the ride's own): the rules begin there, and what was before it stays as it is. */
  enter?: { tick: number; change: (run: FaceRide) => void } }
/** Which moves are felt as something else than what was asked for: how much for a move of 1, and at which tick from the plan's beginning at the most (`rulesOf`). */
export const WORST = new Map<string, [number, number]>();
/** The inverse of a square matrix (Gauss, the greatest first); none if it has none. */
export function inverse(m: Float64Array, n: number): Float64Array | undefined {
  const a = m.slice(), b = new Float64Array(n * n); for (let i = 0; i < n; i += 1) b[i * n + i] = 1;
  for (let c = 0; c < n; c += 1) {
    let p = c; for (let i = c + 1; i < n; i += 1) if (Math.abs(a[i * n + c]) > Math.abs(a[p * n + c])) p = i; if (Math.abs(a[p * n + c]) < 1e-6) return undefined;
    if (p !== c) for (const x of [a, b]) for (let k = 0; k < n; k += 1) { const y = x[c * n + k]; x[c * n + k] = x[p * n + k]; x[p * n + k] = y; }
    const d = 1 / a[c * n + c]; for (const x of [a, b]) for (let k = 0; k < n; k += 1) x[c * n + k] *= d;
    for (let i = 0; i < n; i += 1) { const f = i === c ? 0 : a[i * n + c]; if (f) for (const x of [a, b]) for (let k = 0; k < n; k += 1) x[i * n + k] -= f * x[c * n + k]; }
  }
  return b;
}
/** The rules of all stretches of a ride; `same`, `moved`: how exact riding again and moving are, in small differences. */
export function rulesOf(o: Ride, w: Wall, job: Making = {}): { rules: Rules; same: number; moved: number; part?: [number, Float64Array[]][] } {
  const hold = job.hold ?? 3, small = job.small ?? 0.1, known = job.after === undefined || job.enter || job.toward ? undefined : begun(o, w), b = known?.bench ?? bench(o, w), { run, body, held } = b, parts = PARTS.filter((k) => body[k]), M = parts.length, from = job.enter?.tick ?? Math.round(body.from / STEP), J0 = Math.floor((Math.round((body.till ?? 4) / STEP) - from) / hold), J = J0 + Math.round((job.beyond ?? 0) / (hold * STEP)), ticks = J * hold, S = new Float64Array((ticks + 1) * W), seen = new Float64Array((ticks + 1) * Y), entry: Rules['entry'] = [0, 0, 0, 0];
  if (known) known.entry.forEach((x, i) => { entry[i] = x; }); else { while (Math.round(run.time / STEP) < from) { if (Math.round(run.time / STEP) === from - 4) { entry[2] = -run.along; entry[3] = -run.ahead; } run.step(); } job.enter?.change(run); entry[0] = run.along; entry[1] = run.ahead; entry[2] = (entry[2] + run.along) / (4 * STEP); entry[3] = (entry[3] + run.ahead) / (4 * STEP); }
  const k0 = known ? known.tick - from : 0, places = Array.from({ length: k0 / hold + 1 }, () => known?.place ?? b.now()), numbers = new Float64Array(J * M); let top = 0, most = -90; if (known) { S.set(known.S); seen.set(known.seen.subarray(from * Y), Y); known.rows.forEach((q, k) => { if (k >= from && q.pitch > most && q.high > 0.2 && q.high <= 1.05) { most = q.pitch; top = k + 1 - from; } }); if (k0 >= top + job.after! / STEP) throw new Error('kept too late for what may change'); } else sense(run, S, 0);
  for (let k = k0 + 1; k <= ticks; k += 1) { b.step(seen, k * Y); sense(run, S, k * W); const c = run.session.board.centerOfMass, high = run.highOf(c.x, c.y); if (seen[k * Y + 3] > most && high > 0.2 && high <= 1.05) { most = seen[k * Y + 3]; top = k; } if (k % hold === 0) places.push(b.now()); }
  for (let j = 0; j < J; j += 1) parts.forEach((p, i) => { numbers[j * M + i] = valueAt(body[p], body, (from + j * hold + (hold + 1) / 2) * STEP) ?? 0; });
  const n = Z + (job.toward ? 1 : 0), more = Object.fromEntries(parts.map((k) => [k, 0])) as Record<Part, number>, here = new Float64Array(W), d = new Float64Array(Z), a1 = new Float64Array(Z), a2 = new Float64Array(Z), y1 = new Float64Array(hold * Y), y2 = new Float64Array(hold * Y); held.more = (k: Part): number => more[k] ?? 0;
  // With helpers each measures its share of the stretches at the same time.
  const crew = job.part || job.enter || known ? 0 : helped(), of = job.part?.of ?? crew + 1, me = job.part?.i ?? 0; for (let i = 1; i <= crew; i += 1) ask(i, { kind: 'rules', o, w, job: { ...job, part: { i, of } }, state: stateOf() });
  const go = (j: number, out: Float64Array, y: Float64Array, q = 1): void => { for (let k = 0; k < hold; k += 1) b.step(y, k * Y); sense(run, here, 0, q); off(here, S, (j + 1) * hold * W, out); }, after = (j: number, out: Float64Array, y: Float64Array, felt?: Float64Array): void => { b.back(places[j]); move(run, d); if (felt) { sense(run, here, 0); off(here, S, j * hold * W, felt); } go(j, out, y); };
  const others = (job.toward ?? []).map((x) => { const c = begin(o, x).run; return { face: c.face as Any, water: c.water, q: highOf(x) / highOf(w) }; });
  let same = 0, moved = 0; const A: Float64Array[] = [], B: Float64Array[] = [], C: Float64Array[] = [], E: Float64Array[] = [];
  const empty = (j: number): boolean => (job.after !== undefined && (j + 1) * hold < top + job.after / STEP) || (job.until !== undefined && j * hold > job.until), copied = (j: number): boolean => j > 0 && j !== J0 && ((!!job.thin && j * hold > top + 36 && j % 3 !== 1) || (!!job.quick && j * hold <= top + 36 && j % 2 === 1));
  const measure = (j: number): Float64Array[] => {
    d.fill(0); const m0 = new Float64Array(Z); after(j, a1, y1, m0); const a0 = a1.slice(), y0 = y1.slice(); for (const x of a1) same = Math.max(same, Math.abs(x));
    b.back(places[j]); for (let i = 0; i < Z; i += 1) d[i] = i === LOAD ? 0 : 0.3 * Math.cos(7 * i + j); move(run, d); sense(run, here, 0); off(here, S, j * hold * W, a1); for (let i = 0; i < Z; i += 1) if (i !== LOAD) moved = Math.max(moved, Math.abs(a1[i] - d[i])); d.fill(0);
    const a = new Float64Array(n * n), c = new Float64Array(n * M), e = new Float64Array(hold * Y * n), f = new Float64Array(hold * Y * M), is = new Float64Array(Z * Z), m1 = new Float64Array(Z), m2 = new Float64Array(Z); is[LOAD * Z + LOAD] = 1;
    for (let i = 0; i < (j < J0 ? Z + M : Z); i += 1) {
      if (i === LOAD) continue; const size = i < F ? 0.1 : i === F ? 0.5 : i < F2 ? small : i < Z ? 0.1 : 0.05, put = (x: number): void => { if (i < Z) d[i] = x; else more[parts[i - Z]] = x * LOT[parts[i - Z]]; };
      if (job.quick) { put(size); after(j, a1, y1, job.felt && i < Z ? m1 : undefined); put(0); if (job.felt && i < Z) for (let l = 0; l < Z; l += 1) if (l !== LOAD) is[l * Z + i] = (m1[l] - m0[l]) / size; for (let l = 0; l < Z; l += 1) { const g = (a1[l] - a0[l]) / size; if (i < Z) a[l * n + i] = g; else c[l * M + i - Z] = g; } for (let l = 0; l < hold * Y; l += 1) { const g = (y1[l] - y0[l]) / size; if (i < Z) e[l * n + i] = g; else f[l * M + i - Z] = g; } continue; }
      put(size); after(j, a1, y1, i < Z ? m1 : undefined); put(-size); after(j, a2, y2, i < Z ? m2 : undefined); put(0); if (i < Z) for (let l = 0; l < Z; l += 1) if (l !== LOAD) is[l * Z + i] = (m1[l] - m2[l]) / (2 * size); for (let l = 0; l < Z; l += 1) { const g = (a1[l] - a2[l]) / (2 * size); if (i < Z) a[l * n + i] = g; else c[l * M + i - Z] = g; } for (let l = 0; l < hold * Y; l += 1) { const g = (y1[l] - y2[l]) / (2 * size); if (i < Z) e[l * n + i] = g; else f[l * M + i - Z] = g; }
    }
    // A move isn't felt as just what was asked for: past straight up the board's turn, the place and the way through the water hang together. What each move is felt as is measured too (`is`), and the rules are made to speak of what is felt.
    if ((!job.quick || job.felt) && !job.plain) { for (let i = 0; i < Z; i += 1) { let most = 0; for (let l = 0; l < Z; l += 1) most = Math.max(most, Math.abs(is[l * Z + i])); if (most < 1e-3) is[i * Z + i] = 1; } const back = inverse(is, Z); if (back) for (const [m, rows] of [[a, Z], [e, hold * Y]] as [Float64Array, number][]) { const was = m.slice(); for (let l = 0; l < rows; l += 1) for (let i = 0; i < Z; i += 1) { let x = 0; for (let k = 0; k < Z; k += 1) { const y = back[k * Z + i]; if (y) x += was[l * n + k] * y; } m[l * n + i] = x; } } for (let l = 0; l < Z; l += 1) for (let i = 0; i < Z; i += 1) { const far = Math.abs(is[l * Z + i] - (l === i ? 1 : 0)); if (far > (WORST.get(`${ALL[i][0]} -> ${ALL[l][0]}`)?.[0] ?? 0.05)) WORST.set(`${ALL[i][0]} -> ${ALL[l][0]}`, [far, j * hold]); } }
    if (others.length) {
      // The same moment on another wall: the same place on it, the same way through its water, and what is remembered goes with it.
      others.forEach(({ face, water, q }, i) => {
        b.back(places[j]); const s = S.subarray(j * hold * W); face.time = places[j].time;
        gently(run, () => { const flow = flowAt(run); (run as Any).face = face; (run as Any).water = water; water.setSampleTime?.(0); const at = run.session.board.centerOfMass; carry(run, s[RAW] + (job.shift?.[i] ?? 0) - run.along, s[RAW + 1] * q - (at.y - lowAt(run, at.x)), s[RAW + 2] * q - run.ahead, flow); }, { face: run.face, water: run.water });
        go(j, i ? a2 : a1, i ? y2 : y1, q); (i ? a2 : a1)[F] -= (job.shift?.[i] ?? 0) / ALL[F][1];
      }); const two = others.length > 1; for (let l = 0; l < Z; l += 1) a[l * n + Z] = two ? (a1[l] - a2[l]) / 2 : a1[l]; for (let l = 0; l < hold * Y; l += 1) e[l * n + Z] = two ? (y1[l] - y2[l]) / 2 : y1[l] - seen[(j * hold + 1) * Y + l]; a[Z * n + Z] = 1;
    }
    return [a, c, e, f];
  };
  const got: Float64Array[][] = []; let turn = 0; for (let j = 0; j < J; j += 1) if (!empty(j) && !copied(j) && turn++ % of === me) got[j] = measure(j);
  if (job.part) return { rules: undefined as unknown as Rules, same, moved, part: Object.entries(got).map(([j, x]) => [Number(j), x]) };
  for (let i = 1; i <= crew; i += 1) for (const [j, x] of answerOf(i) as [number, Float64Array[]][]) got[j] = x;
  for (let j = 0; j < J; j += 1) {
    let x = got[j]; if (empty(j)) { const a = new Float64Array(n * n); for (let i = 0; i < n; i += 1) a[i * n + i] = 1; x = [a, new Float64Array(n * M), new Float64Array(hold * Y * n), new Float64Array(hold * Y * M)]; } else if (copied(j)) x = [A[j - 1], B[j - 1], C[j - 1], E[j - 1]];
    A.push(x[0]); B.push(x[1]); C.push(x[2]); E.push(x[3]);
  }
  return { rules: { from, ticks: J0 * hold, hold, parts, n, S, A, B, C, E, seen, numbers, top, high: highOf(w), entry }, same, moved };
}
/**
 * The answers for these rules. Without `care`: the way back to the ride alone, at `price`. With it: what is watched is kept away from where it counts as well; `own`: the change of the numbers, inside their limits, that makes the ride itself
 * safer (`mend`), else only the answers to what is off are made with it. `goal`: the ride whose way is held on to. `tight`: a number that the ride itself already sends within this share of its range from an end of it can answer to one side
 * only, so no answer is asked of it there.
 */
export function solveFor(R: Rules, price: number, care?: Care, mend = false, goal?: Rules, wall = 0, tight = 0): Answers {
  const { n, hold, parts } = R, M = parts.length, J = R.A.length, views = R.views ?? [{ seen: R.seen, top: R.top, weight: 1 }], tie = care ? care.tie : 1, cost = (i: number): number => (i < Z ? ALL[i][2] * tie : 0), K = new Float64Array(J * M * n), own = new Float64Array(J * M), away = new Float64Array(Z), P: Float64Array[] = []; let p = new Float64Array(n * n) as Float64Array, s = new Float64Array(n) as Float64Array; for (let i = 0; i < n; i += 1) p[i * n + i] = (10 * cost(i)) / Math.min(1, tie * 3); P[J] = p;
  for (let j = J - 1; j >= 0; j -= 1) {
    const A = R.A[j], B = R.B[j], At = turned(A, n, n), Bt = turned(B, n, M), PA = times(p, A, n, n, n), X = times(At, PA, n, n, n), Q = times(Bt, times(p, B, n, n, M), M, n, M), G = times(Bt, PA, M, n, n), qx = times(At, s, n, n, 1), qu = times(Bt, s, M, n, 1);
    for (let i = 0; i < n; i += 1) X[i * n + i] += cost(i); for (let i = 0; i < M; i += 1) Q[i * M + i] += price;
    if (care && mend && goal) { off(R.S.subarray(j * hold * W, (j * hold + 1) * W), goal.S, Math.min(j * hold, goal.ticks) * W, away); for (let i = 0; i < Z; i += 1) { const g = care.path * ALL[i][2]; X[i * n + i] += g; qx[i] += g * away[i]; } }
    if (care) for (const { seen, top, weight } of views) for (let k = 0; k < hold; k += 1) for (const t of care.terms) {
      const i = WATCH.indexOf(t.of), tick = j * hold + k + 1; if (care.last !== undefined && tick > care.last) continue; const x = over(t, seen[tick * Y + i], tick, top); if (x <= (mend ? 0 : -1)) continue; const sign = (t.sign ?? 1) / t.unit, l = k * Y + i, c = R.C[j].subarray(l * n, (l + 1) * n), e = R.E[j].subarray(l * M, (l + 1) * M), g = weight * sign * sign, f = mend ? weight * sign * x : 0;
      for (let a = 0; a < n; a += 1) { const v = g * c[a]; if (v) for (let b = 0; b < n; b += 1) X[a * n + b] += v * c[b]; qx[a] += f * c[a]; } for (let a = 0; a < M; a += 1) { const v = g * e[a]; for (let b = 0; b < M; b += 1) Q[a * M + b] += v * e[b]; for (let b = 0; b < n; b += 1) G[a * n + b] += v * c[b]; qu[a] += f * e[a]; }
    }
    // With a wall's change that is known (`wall`, as told on the way): the numbers' limits are looked at with what it asks for.
    const qw = wall && n > Z ? Float64Array.from(qu, (x, a) => x + wall * G[a * n + Z]) : qu;
    const still = !!(care && mend && care.after !== undefined && j * hold < R.top + care.after / STEP), free = Array.from({ length: M }, (_, i) => { const [lo, hi] = LIMITS[parts[i]], x = R.numbers[j * M + i], edge = tight * (hi - lo); return !still && !(tight && (x <= lo + edge || x >= hi - edge)); }), k0 = new Float64Array(M), Kj = new Float64Array(M * n);
    if (mend && !still) {
      // The least of the cost inside the numbers' limits: what lies past a limit is held there, and let go again where the cost pulls it back.
      const lo = parts.map((q, i) => (LIMITS[q][0] - R.numbers[j * M + i]) / LOT[q]), hi = parts.map((q, i) => (LIMITS[q][1] - R.numbers[j * M + i]) / LOT[q]);
      for (let pass = 0; pass < 12; pass += 1) {
        const f = parts.map((_, i) => i).filter((i) => free[i]), H = new Float64Array(f.length ** 2), h = new Float64Array(f.length); f.forEach((a, x) => { f.forEach((b, y) => { H[x * f.length + y] = Q[a * M + b]; }); let v = -qw[a]; for (let b = 0; b < M; b += 1) if (!free[b]) v -= Q[a * M + b] * k0[b]; h[x] = v; });
        if (f.length) solveAll(H, h, f.length, 1); let done = true; f.forEach((a, x) => { k0[a] = h[x]; if (h[x] < lo[a] - 1e-9 || h[x] > hi[a] + 1e-9) { k0[a] = clamp(h[x], Math.min(0, lo[a]), Math.max(0, hi[a])); free[a] = false; done = false; } }); if (!done) continue;
        for (let a = 0; a < M; a += 1) if (!free[a]) { let v = qw[a]; for (let b = 0; b < M; b += 1) v += Q[a * M + b] * k0[b]; if ((k0[a] <= Math.min(0, lo[a]) + 1e-9 && v < -1e-6) || (k0[a] >= Math.max(0, hi[a]) - 1e-9 && v > 1e-6)) { free[a] = true; done = false; } } if (done) break;
      }
    }
    { const f = parts.map((_, i) => i).filter((i) => free[i]), m = f.length, H = new Float64Array(m * m), h = new Float64Array(m * n); f.forEach((a, x) => { f.forEach((b, y) => { H[x * m + y] = Q[a * M + b]; }); for (let l = 0; l < n; l += 1) h[x * n + l] = -G[a * n + l]; }); if (m) solveAll(H, h, m, n); f.forEach((a, x) => { for (let l = 0; l < n; l += 1) Kj[a * n + l] = h[x * n + l]; }); }
    if (wall && n > Z) for (let a = 0; a < M; a += 1) k0[a] -= wall * Kj[a * n + Z];
    K.set(Kj, j * M * n); own.set(k0, j * M);
    // What it costs from here on, with these answers.
    const QK = times(Q, Kj, M, M, n), Kt = turned(Kj, M, n), KQK = times(Kt, QK, n, M, n), KG = times(Kt, G, n, M, n), Qk = times(Q, k0, M, M, 1), y = new Float64Array(M); for (let i = 0; i < M; i += 1) y[i] = Qk[i] + qu[i]; const Ky = times(Kt, y, n, M, 1), Gk = times(turned(G, M, n), k0, n, M, 1);
    p = new Float64Array(n * n); s = new Float64Array(n); for (let a = 0; a < n; a += 1) { for (let b = 0; b < n; b += 1) p[a * n + b] = (X[a * n + b] + X[b * n + a] + KQK[a * n + b] + KQK[b * n + a]) / 2 + KG[a * n + b] + KG[b * n + a]; s[a] = qx[a] + Ky[a] + Gk[a]; } P[j] = p;
  }
  return { ...R, K, own, P, price, slope: s };
}
/**
 * Answers for one movement that has to serve many rides (`lots`: each one's rules from the same moment on, for as long as it was worth measuring; the first is the ride itself): at every stretch the rules are taken as drawn anew from all of them, so an answer that is right
 * for one ride and wrong for its neighbour costs what it does wrong there. The linear quadratic regulator with rules that aren't certain (multiplicative noise; Wonham 1967).
 */
export function solveMany(lots: Rules[], price: number): { K: Float64Array; P: Float64Array[] } {
  const { n, parts } = lots[0], M = parts.length, J = lots[0].A.length, cost = (i: number): number => (i < Z ? ALL[i][2] : 0), K = new Float64Array(J * M * n), P: Float64Array[] = []; let p = new Float64Array(n * n) as Float64Array; for (let i = 0; i < n; i += 1) p[i * n + i] = 10 * cost(i); P[J] = p;
  for (let j = J - 1; j >= 0; j -= 1) {
    const X = new Float64Array(n * n), Q = new Float64Array(M * M), G = new Float64Array(M * n), all = lots.filter((x) => j < x.A.length);
    for (const { A, B } of all) { const PA = times(p, A[j], n, n, n), Bt = turned(B[j], n, M), x = times(turned(A[j], n, n), PA, n, n, n), q = times(Bt, times(p, B[j], n, n, M), M, n, M), g = times(Bt, PA, M, n, n); for (let i = 0; i < X.length; i += 1) X[i] += x[i] / all.length; for (let i = 0; i < Q.length; i += 1) Q[i] += q[i] / all.length; for (let i = 0; i < G.length; i += 1) G[i] += g[i] / all.length; }
    for (let i = 0; i < n; i += 1) X[i * n + i] += cost(i); for (let i = 0; i < M; i += 1) Q[i * M + i] += price;
    const H = Q.slice(), Kj = G.map((x) => -x) as Float64Array; solveAll(H, Kj, M, n); K.set(Kj, j * M * n);
    const Kt = turned(Kj, M, n), KQK = times(Kt, times(Q, Kj, M, M, n), n, M, n), KG = times(Kt, G, n, M, n); p = new Float64Array(n * n); for (let a = 0; a < n; a += 1) for (let b = 0; b < n; b += 1) p[a * n + b] = (X[a * n + b] + X[b * n + a] + KQK[a * n + b] + KQK[b * n + a]) / 2 + KG[a * n + b] + KG[b * n + a]; P[j] = p;
  }
  return { K, P };
}
/** By the rules alone: how many times larger what is off at the tick `a` can have become at the tick `b` (both from the plan's beginning), in small differences, at the worst; with the answers `T` or with none. `from`, `to`: what is off at the beginning in that worst case, and what has become of it (both of length 1). */
export function grown(R: Rules, a: number, b: number, T?: Answers): { times: number; from: Float64Array; to: Float64Array } {
  const { n, hold, parts } = R, M = parts.length; let P = new Float64Array(n * n) as Float64Array; for (let i = 0; i < n; i += 1) P[i * n + i] = 1;
  for (let j = Math.floor(a / hold); j < Math.min(R.A.length, Math.floor(b / hold)); j += 1) { const S = R.A[j].slice(); if (T) { const BK = times(R.B[j], T.K.subarray(j * M * n, (j + 1) * M * n), n, M, n); for (let i = 0; i < S.length; i += 1) S[i] += BK[i]; } P = times(S, P, n, n, n); }
  let v = Float64Array.from({ length: n }, (_, i) => Math.cos(7 * i + 1)) as Float64Array, long = 0; const Pt = turned(P, n, n);
  for (let k = 0; k < 60; k += 1) { v = times(Pt, times(P, v, n, n, 1), n, n, 1); long = Math.hypot(...v); if (!long) break; v = v.map((x) => x / long) as Float64Array; } const to = times(P, v, n, n, 1), far = Math.hypot(...to) || 1; return { times: Math.sqrt(long), from: v, to: to.map((x) => x / far) as Float64Array };
}
/** The rules of a ride and from them answers for each price, for the way back to the ride alone. */
export function answersOf(o: Ride, w: Wall, job: Making & { prices: number[] }): { list: Answers[]; rules: Rules; same: number; moved: number } { const { rules, same, moved } = rulesOf(o, w, job); return { list: job.prices.map((price) => solveFor(rules, price)), rules, same, moved }; }

/** `by`: for each of the table's numbers what its answers are multiplied by at each knot. */
export interface Loud { from: number; every: number; by: number[][] }
const loudAt = (l: Loud, i: number, tick: number): number => { const u = (tick - l.from) / l.every, k = Math.floor(u), b = l.by[i]; return u < 0 ? 1 : k >= b.length - 1 ? b[b.length - 1] : b[k] + (u - k) * (b[k + 1] - b[k]); };
/** The table with its answers that much louder: rides to the last digit as the old one with `told.loud`. */
export function louder(T: Answers, l: Loud): Answers { const K = T.K.slice(), M = T.parts.length; for (let j = 0; j * M * T.n < K.length; j += 1) for (let i = 0; i < M; i += 1) { const x = loudAt(l, i, j * T.hold); for (let q = 0; q < T.n; q += 1) K[(j * M + i) * T.n + q] *= x; } return { ...T, K }; }
export interface Told {
  /** Something that happens at a tick from the start. */
  at?: { tick: number; change: (run: FaceRide) => void };
  /** How far the wall is from the ride's own, in the answers' "off by 1". */
  wall?: number; stay?: number;
  /** So much of the change that makes the ride itself safer (`own`). */
  safer?: number;
  /** A fall doesn't end the ride: the surfer stays on and it is only written down. */
  soft?: boolean;
  /** A ride that is lost as `costOf` counts it (`Care.first`) ends 1.05 s after its highest nose: nothing later is counted. */
  quit?: boolean;
  /** How much louder each number's answers are than in the table, at knots `every` ticks apart from its row `from` on; between two knots by a line, after the last as there, before the first as in the table. The same all through a stretch (`louder`). */
  loud?: Loud;
  /** What is off is looked at once a stretch and the answer stays through it, as the rules were measured; else it is looked at anew every tick. */
  still?: boolean;
  /** Which row of the table is read: the one of this moment (`clock`, the way if none is said), or the one whose place on the wall, way of the nose and speed fit best (`place`), only forward, three rows a tick at the most. */
  by?: 'clock' | 'place';
  /** In place of the table's rows: what to change the numbers by over the stretch `j`, for what is off at its beginning (`foresight.ts`). */
  foresee?: (j: number, dx: Float64Array) => Float64Array }
/** What the row is looked for by: the place along (0.3 m counts as 1), up and out from the crest (0.1 m), how the nose points (0.1 rad), the speed through the water (0.2 m/s). */
const FIT: [number, number][] = [[F, 1 / 3], [F + 1, 1 / 2], [F + 2, 1 / 2], [0, 1 / 2], [1, 1 / 2], [14, 1]];
/** Rides `o` on `w` with the answers `T` (or with none). `numbers`: what the body was sent in the end, tick by tick from the plan's beginning. */
export function answered(o: Ride, w: Wall, T?: Answers, told: Told = {}): { rows: Row[]; fell?: number; why: string; numbers?: Partial<Record<Part, number[]>>; row: number; seen: Float64Array; downs: number; /** When the game first lets go of the surfer, s, and why, also when the ride goes on and ends over the crest (that overwrites `fell`). */ lets?: { t: number; why: string } } {
  const seen = new Float64Array(Y * 1200), known = told.at || told.by === 'place' || told.foresee ? undefined : begun(o, w, T), b = known?.bench ?? bench(o, w), { run, body, held } = b, read = known?.read ?? judgeOf(run, {}).read, rows: Row[] = [], here = new Float64Array(W), dx = new Float64Array(T?.n ?? Z), put: Partial<Record<Part, number>> = {}, q = T ? highOf(w) / T.high : 1; held.put = (k: Part): number | undefined => put[k]; let most = -90, at = 0, fell: number | undefined, why = '', lets: { t: number; why: string } | undefined;
  const numbers = T && (Object.fromEntries(T.parts.map((p) => [p, [r(valueAt(body[p], body, T.from * STEP) ?? 0, 5)]])) as Partial<Record<Part, number[]>>);
  let row = 0, ahead: Float64Array | undefined;
  if (known) { seen.set(known.seen); rows.push(...known.rows); most = known.most; at = known.at; if (T) for (const p of T.parts) { if (known.sent?.[p]) numbers![p] = known.sent[p]!.slice(); else for (let k = T.from; k < known.tick; k += 1) numbers![p]!.push(r(valueAt(body[p], body, (k + 1) * STEP) ?? 0, 5)); } }
  for (let k = known?.tick ?? 0; k < Math.round(((body.till ?? 4) + Math.max(3, (told.stay ?? STAY) + 0.6)) / STEP); k += 1) {
    if (k === told.at?.tick) told.at.change(run);
    const t = T ? k - T.from : -1;
    if (T && t >= 0 && row < T.ticks) {
      sense(run, here, 0, q);
      if (told.by !== 'place') row = t;
      else {
        let best = Infinity, to = row; for (let s = t ? 0 : 1; s <= 3 && row + s <= T.ticks; s += 1) { off(here, T.S, (row + s) * W, dx); let c = 0.02 * (s - 1) ** 2; for (const [i, w] of FIT) c += (w * dx[i]) ** 2; if (c < best) { best = c; to = row + s; } } row = to;
        const shift = (T.from + row - k) * STEP; held.clock = (now: number): number => now + shift;
      }
    }
    if (T && t >= 0 && row < T.ticks) {
      if (!told.still || row % T.hold === 0) off(here, T.S, row * W, dx); if (T.n > Z) dx[Z] = told.wall ?? 0; const j = Math.floor(row / T.hold), M = T.parts.length; if (told.foresee && row % T.hold === 0) ahead = told.foresee(j, dx);
      T.parts.forEach((p, i) => { let y = (told.safer ?? 0) * (T.own?.[j * M + i] ?? 0); if (told.foresee && ahead) y += ahead[i]; else { const x = told.loud ? loudAt(told.loud, i, j * T.hold) : 1; for (let l = 0; l < T.n; l += 1) y += T.K[(j * M + i) * T.n + l] * x * dx[l]; } const [lo, hi] = LIMITS[p], mine = valueAt(body[p], body, (T.from + row + 1) * STEP) ?? 0, to = r(clamp(mine + y * LOT[p], lo, hi), 5); put[p] = to; numbers![p]!.push(to); });
    } else for (const p of Object.keys(put) as Part[]) delete put[p];
    b.step(seen, rows.length * Y); if (b.fell()) { lets ??= { t: run.time, why: b.fell() }; fell ??= run.time; why ||= b.fell(); if (!told.soft) break; } const s = read(); rows.push(s); if (s.d < -1.5) { fell = s.t; why = 'over the crest'; break; } if ((run.face as Any).over) { why = 'the recording ends'; break; }
    if (s.high <= 1.05 && s.high > 0.2 && s.pitch > most) { most = s.pitch; at = s.t; } if (told.quit && rows.length % 6 === 0 && s.t > at + 1.05) { const l = lostAt(seen, rows.length); if (l >= 0 && l + 12 <= rows.length) break; } if (most > 20 && s.t > at + (told.stay ?? STAY) + 0.1 && s.t > body.from + 1.2 && (told.stay !== undefined || LATE === undefined || s.t > at + LATE + 0.1 || rows.slice(-7).every((q) => q.pitch < -21))) break;
  }
  return { rows, fell, why, numbers, row, seen, downs: b.downs(), ...(lets ? { lets } : {}) };
}
/** The ride that was ridden with the answers, as a ride of its own: every number as it was sent, one for every tick. */
export function asRidden(o: Ride, T: Answers, numbers: Partial<Record<Part, number[]>>): Ride {
  const first = Math.min(T.from, Math.round(o.plan.from / STEP)), plan: BodyPlan = { ...o.plan, from: first * STEP, every: STEP, till: (T.from + numbers[T.parts[0]]!.length - 1) * STEP };
  for (const p of T.parts) plan[p] = [...Array.from({ length: T.from - first }, (_, k) => r(valueAt(o.plan[p], o.plan, (first + k) * STEP) ?? 0, 5)), ...numbers[p]!]; return { ...o, plan };
}
/**
 * The same ride with a plan that begins earlier and ends later, at the ticks `from` and `till`: where the old one was not, the body does what the game's own balance did there, now as numbers, one for every tick and with all their digits: rounded to five the ride fell 0.9 s after its top. So the answers can hold the surfer
 * long before the wall's foot already, where there is still time to come to it as the ride does, and see him through what comes after the turn. `old`: a ride stored before 26 December, 03:20 UTC, whose numbers were read with a trace of their
 * neighbours (`was`); that trace is written into them, or the ride would be another one after three seconds.
 */
const was = (list: number[], plan: BodyPlan, t: number): number => { const x = Math.max(0, (t - plan.from) / plan.every), i = Math.min(list.length - 1, Math.floor(x)), j = Math.min(list.length - 1, i + 1); return list[i] + (list[j] - list[i]) * Math.min(1, x - i); };
export function stretched(o: Ride, w: Wall, from: number, till: number, old = false): Ride {
  const { run, held, body } = bench(o, w), first = Math.round(body.from / STEP), end = Math.round((body.till ?? 4) / STEP), parts = PARTS.filter((k) => body[k]), plan: BodyPlan = { ...o.plan, from: from * STEP, every: STEP, till: till * STEP }; for (const p of parts) plan[p] = [];
  for (let k = 0; k <= till; k += 1) { if (k > 0) run.step(); if (k >= from) for (const p of parts) plan[p]!.push(k < first || k > end ? (p === 'along' || p === 'hip' ? 0 : ((held.own?.[p] as number | undefined) ?? 0)) : old ? was(body[p]!, body, k * STEP) : (valueAt(body[p], body, k * STEP) ?? 0)); }
  return { ...o, plan };
}
/** How long after its highest nose a ride is watched, s: half a second longer than the line asks for, so that it doesn't end in a fall just behind the line (`watchFor`). */
let STAY = 2.5;
/** Whether a round of mending measures its rules quickly (`Making.quick`). */
let QUICK = false, THIN = true;
/** `whole`: what comes later than 0.6 s after the highest nose is measured stretch by stretch as well (a ride that falls on the flat after the turn needs that). */
export const quickly = (on: boolean, whole = false): void => { QUICK = on; THIN = !whole; };
/** The rules of a ride that a round of mending has just made out of another one: the way it goes now, and the rest as it was measured of the other. */
export function passedOn(R: Rules, o: Ride, w: Wall, enter?: Making['enter']): Rules {
  const { run, body } = bench(o, w), S = new Float64Array((R.ticks + 1) * W), M = R.parts.length, numbers = new Float64Array(R.numbers.length); for (let k = 0; k < R.from; k += 1) run.step(); enter?.change(run); sense(run, S, 0); for (let k = 1; k <= R.ticks; k += 1) { run.step(); sense(run, S, k * W); }
  for (let j = 0; j < R.A.length; j += 1) R.parts.forEach((p, i) => { numbers[j * M + i] = valueAt(body[p], body, (R.from + j * R.hold + (R.hold + 1) / 2) * STEP) ?? 0; }); return { ...R, S, numbers };
}
/** Rides are watched for so long after their highest nose from now on, s. */
export const watchFor = (seconds: number, late?: number): void => { STAY = seconds; LATE = late; };
/** A nose that isn't 21 degrees below level yet at the end of that is watched on until a tenth of a second after it is, `late` seconds at the most (the line for the turn alone lets it come down within 1.5 s). */
let LATE: number | undefined;
const watchedTo = (rows: Row[], top: number): number => { if (LATE === undefined) return top + Math.round(STAY / STEP); let k = top; while (k < rows.length && rows[k].pitch >= -21) k += 1; return top + Math.round(Math.max(STAY, k < rows.length ? Math.min(LATE, (k - top) * STEP + 0.1) : LATE) / STEP); };
/** The tick from which on the balance is past the game's own fall for a fifth of a second without a break, or until the ride's watched end, or at which the posture is lost (there is no way back from that); -1: never. */
const lostAt = (seen: Float64Array, far: number, strict = Infinity): number => { for (let k = 0; k < far; k += 1) { if (seen[k * Y + 1] >= 1) return k; if (k >= strict && (seen[k * Y] >= 1 || seen[k * Y + 12] >= 45 || seen[k * Y + 13] >= 45)) return k; let n = 0; while (k + n < far && n < 12 && seen[(k + n) * Y] > 1) n += 1; if (n >= 12 || (n > 1 && k + n >= far)) return k; } return -1; };
/** What a ride costs by `care`: everything watched that is over what is fine, over the ride to `STAY` after its highest nose, much for every tick it doesn't last, and for every time the game would have let go. */
export function costOf(g: { rows: Row[]; seen: Float64Array; fell?: number; downs: number }, care: Care): { cost: number; danger: number; parts: number[]; last?: number; top?: number } {
  const { rows, seen } = g; let top = 0, most = -90; rows.forEach((q, k) => { if (q.high <= 1.05 && q.high > 0.2 && q.pitch > most) { most = q.pitch; top = k; } }); top = Math.min(care.top ?? top, rows.length - 1); const parts = care.terms.map(() => 0), end = watchedTo(rows, top), far = Math.min(rows.length, end), stop = care.first ? lostAt(seen, far, care.strict ? top + 72 : undefined) : -1, last = stop < 0 ? far : Math.min(far, stop + 1); let danger = 0;
  for (let k = 0; k < last; k += 1) { if (k > top - 45) danger = Math.max(danger, seen[k * Y]); care.terms.forEach((t, i) => { const x = over(t, seen[k * Y + WATCH.indexOf(t.of)], k, top); if (x > 0) parts[i] += (x * x) / 2; }); }
  return { cost: parts.reduce((a, x) => a + x, 0) + 20 * Math.max(0, end - (stop < 0 ? rows.length : last)) + (care.first ? 0 : 2 * Math.min(200, g.downs)), danger, parts: parts.map((x) => r(x, 1)), last, top };
}
/** What a helper has to know beside its question: how much of the trial's water there is, and how long a ride is watched. */
export const stateOf = (): { share: number; stay: number; late?: number } => ({ share: waterShare(), stay: STAY, late: LATE });
/** What became of one of many rides. */
export interface Came { cost: number; danger: number; parts: number[]; last?: number; numbers?: Partial<Record<Part, number[]>>; fell?: number }
/** Many rides on one wall with the same answers, and what each costs; with helpers they are ridden at the same time. */
export function many(list: { o: Ride; told: Told }[], w: Wall, T: Answers | undefined, care: Care): Came[] {
  const crew = list.length > 1 ? helped() : 0, of = crew + 1, out: Came[] = [], one = ({ o, told }: { o: Ride; told: Told }): Came => { const g = answered(o, w, T, told), c = costOf(g, care); return { cost: c.cost, danger: c.danger, parts: c.parts, last: c.last, numbers: g.numbers, fell: g.fell }; };
  for (let i = 1; i <= crew; i += 1) ask(i, { kind: 'rides', list: list.filter((_, k) => k % of === i), w, T: T && (T === SHARED ? 'shared' : { ...T, A: [], B: [], C: [], E: [], P: [], views: undefined }), care, state: stateOf() });
  list.forEach((x, k) => { if (k % of === 0) out[k] = one(x); }); for (let i = 1; i <= crew; i += 1) (answerOf(i) as Came[]).forEach((x, k) => { out[i + k * of] = x; }); return out;
}
/** The start's own numbers and what a change of 1 is for each: the speed, m/s, the way, deg, and the place ahead of the crest and along from the white, m. */
export const START: ['speed' | 'heading' | 'ahead' | 'along', number][] = [['speed', 0.3], ['heading', 3], ['ahead', 0.3], ['along', 0.3]];
export const moved = (o: Ride, d: ArrayLike<number>, f = 1): Ride => ({ ...o, start: { ...o.start, ...Object.fromEntries(START.map(([k, lot], i) => [k, o.start[k] + f * d[i] * lot])) } });
/** What is off where the plan begins, by each of the start's numbers (Z x 4). */
export function comesOf(o: Ride, w: Wall, R: Rules): Float64Array {
  const D = new Float64Array(Z * START.length), here = new Float64Array(W), a = new Float64Array(Z), one = (i: number, x: number, out: Float64Array): void => { const { run } = bench(moved(o, START.map((_, q) => (q === i ? x : 0))), w); for (let k = 0; k < R.from; k += 1) run.step(); sense(run, here, 0); off(here, R.S, 0, out); };
  START.forEach((_, i) => { const b = new Float64Array(Z); one(i, 0.15, a); one(i, -0.15, b); for (let l = 0; l < Z; l += 1) D[l * START.length + i] = (a[l] - b[l]) / 0.3; }); return D;
}
/**
 * The best ride on the next wall as the rules of this one foretell it: they know how the wall's change acts (`Making.toward`), so the numbers and the start are worked out for it, and not only the old way held on to. `at`: the wall of the
 * rules; `wall`: how far the next one is, in the measured steps; the answers are to be ridden with `safer: 1` and `wall`.
 */
export function foretold(o: Ride, at: Wall, R: Rules, care: Care, price: number, wall: number): { T: Answers; start: number[] } {
  const N = START.length, T = solveFor(R, price, care, true, undefined, wall), n = T.n, D = comesOf(o, at, R), Dt = turned(D, Z, N), P0 = new Float64Array(Z * Z), g = new Float64Array(Z); for (let i = 0; i < Z; i += 1) { for (let l = 0; l < Z; l += 1) P0[i * Z + l] = T.P[0][i * n + l]; g[i] = T.slope![i] + (n > Z ? wall * T.P[0][i * n + Z] : 0); }
  const H = times(Dt, times(P0, D, Z, Z, N), N, Z, N), h = times(Dt, g, N, Z, 1); for (let i = 0; i < N; i += 1) { H[i * N + i] += (care.start * price) / care.price; h[i] = -h[i]; } solveAll(H, h, N, 1); return { T, start: [...h].map((x) => clamp(x, -3, 3)) };
}
/**
 * One round of making a ride better: its rules, the change of the numbers and of the start that lowers what it costs, and the best share of that change. The rides of a round are soft (a fall doesn't end them), so a ride that falls can be
 * mended too. `goal`: the ride whose way is held on to.
 */
export function mended(o: Ride, w: Wall, care: Care, given?: Rules, goal?: Rules, enter?: Making['enter']): { ride: Ride; share: number; was: number; cost: number; danger: number; parts: number[]; rules: Rules; start: number[] } {
  // With an arrival of its own (`enter`) the start stays as it is.
  const before = costOf(answered(o, w, undefined, { soft: true, at: enter }), care); care = { ...care, top: before.top }; const last = care.first ? before.last! - (enter?.tick ?? Math.round(o.plan.from / STEP)) + 2 : undefined, until = care.first ? { ...care, last } : care;
  const rules = given ?? rulesOf(o, w, { thin: THIN, enter, quick: QUICK, beyond: care.beyond, after: care.after, until: last }).rules, N = START.length, fixed = !!enter || !!o.enter || care.after !== undefined, D = fixed ? new Float64Array(Z * N) : comesOf(o, w, rules), Dt = turned(D, Z, N); let best = { ride: o, share: 0, was: before.cost, cost: before.cost, danger: before.danger, parts: before.parts, rules, start: [0, 0, 0, 0] };
  for (const price of [care.price, care.price * 6, care.price * 36]) {
    const T = solveFor(rules, price, until, true, goal), n = T.n, P0 = new Float64Array(Z * Z); for (let i = 0; i < Z; i += 1) for (let l = 0; l < Z; l += 1) P0[i * Z + l] = T.P[0][i * n + l];
    const H = times(Dt, times(P0, D, Z, Z, N), N, Z, N), h = times(Dt, T.slope!.slice(0, Z), N, Z, 1); for (let i = 0; i < N; i += 1) { H[i * N + i] += (care.start * price) / care.price; h[i] = -h[i]; } solveAll(H, h, N, 1); const d = [...h].map((x) => clamp(x, -3, 3));
    const goes = [1, 0.6, 0.35, 0.2, 0.1, 0.05].map((share) => ({ share, o: fixed ? o : moved(o, d, share), told: { safer: share, soft: true, at: enter } as Told }));
    (enter ? goes.map((x) => many([x], w, T, care)[0]) : many(goes, w, T, care)).forEach((c, i) => { const { share, o: from } = goes[i]; if (c.cost < best.cost) best = { ...best, ride: asRidden(from, T, c.numbers!), share, cost: c.cost, danger: c.danger, parts: c.parts, start: d.map((x) => r(x * share)) }; });
    if (best.share >= 0.35 && best.cost < 0.9 * best.was) break;
  }
  return best;
}
/** How everything goes along a ride, tick by tick from the plan's beginning, as the rules have it (`S`). */
export function pathOf(o: Ride, w: Wall, R: Rules): Float64Array { const { run } = bench(o, w), S = new Float64Array((R.ticks + 1) * W); for (let k = 0; k < R.from; k += 1) run.step(); sense(run, S, 0); for (let k = 1; k <= R.ticks; k += 1) { run.step(); sense(run, S, k * W); } return S; }
/** A start off the ride's own: shares of 5 % of the speed, 5 degrees of the way and 0.3 m of the white's place, put in at a tick. */
export const offBy = (z: number[], share: number, tick: number): NonNullable<Told['at']> => ({ tick, change: (run) => change(run, 0.05 * share * z[0], 5 * share * z[1], 0.3 * share * z[2]) });
/**
 * One round of making a ride better for many starts at once: one list of numbers for all of them, each held by the same answers (the way back at `hold`). The rides that are nearly fine count most: a ride whose cost is `C0` counts half.
 */
const C0 = 40;
/** One of the meetings that are worked on: something that happens on the way (`at`), or another water (`w`). */
export interface Version { at?: Told['at']; w?: Wall; name?: string }
export function widened(o: Ride, w: Wall, care: Care, ats: Version[], rules = rulesOf(o, w).rules, hold = 10): { ride: Ride; share: number; was: number; cost: number; costs: number[]; before: number[]; own: { cost: number; danger: number; parts: number[] } } {
  const T = solveFor(rules, hold), sum = (l: number[]): number => l.reduce((a, c) => a + C0 * Math.log(1 + c / C0), 0), list = (n: Ride, A: Answers, most = Infinity): { g: ReturnType<typeof answered>; cost: ReturnType<typeof costOf> }[] | undefined => {
    // As soon as the rides ridden so far cost more than the best try, the others need not be ridden.
    const out: { g: ReturnType<typeof answered>; cost: ReturnType<typeof costOf> }[] = []; let c = 0; for (const x of [{} as Version, ...ats]) { const g = answered(n, x.w ?? w, A, { at: x.at, soft: true }), cost = costOf(g, care); out.push({ g, cost }); c += C0 * Math.log(1 + cost.cost / C0); if (c >= most) return undefined; } return out;
  };
  const own = list(o, T)!, was = own.map((x) => x.g), costs = own.map((x) => x.cost.cost), first = own[0].cost; let best = { ride: o, share: 0, was: sum(costs), cost: sum(costs), costs, before: costs, own: first };
  const topOf = (g: { rows: Row[] }): number => { let top = 0, most = -90; g.rows.forEach((q, k) => { if (q.high <= 1.05 && q.high > 0.2 && q.pitch > most) { most = q.pitch; top = k; } }); return top + 1 - rules.from; };
  const seen: Rules = { ...rules, views: was.map((g, i) => ({ seen: g.seen.subarray((rules.from - 1) * Y), top: topOf(g), weight: 1 / (1 + costs[i] / C0) })) };
  for (const price of [care.price, care.price * 6, care.price * 36]) {
    const N = solveFor(seen, price, care, true);
    for (const share of [1, 0.6, 0.35, 0.2, 0.1, 0.05]) {
      const g = answered(o, w, N, { safer: share, soft: true }), ride = asRidden(o, N, g.numbers!), A: Answers = { ...T, S: pathOf(ride, w, rules) }, all = list(ride, A, best.cost); if (!all) continue;
      best = { ...best, ride, share, cost: sum(all.map((x) => x.cost.cost)), costs: all.map((x) => x.cost.cost), own: all[0].cost };
    }
    if (best.share >= 0.35 && best.cost < 0.9 * best.was) break;
  }
  return best;
}
/** A ride and its rules as far past `a` as the share `q` of the step from `b` to `a`: the first guess for a wall that lies as much further on (its start, its numbers and the way it is held to). */
export function further(a: { ride: Ride; rules: Rules }, b: { ride: Ride; rules: Rules }, q: number): { ride: Ride; rules: Rules } {
  const to = (x: number, y: number | undefined): number => (y === undefined ? x : x + q * (x - y)), plan: BodyPlan = { ...a.ride.plan }, start = { ...a.ride.start }, scale = a.rules.high / b.rules.high, S = new Float64Array(a.rules.S.length), old = b.rules.S;
  for (const p of PARTS) { const x = a.ride.plan[p], y = b.ride.plan[p]; if (x && y) plan[p] = x.map((u, i) => r(clamp(to(u, y[i]), LIMITS[p][0], LIMITS[p][1]), 5)); } for (const [k] of START) start[k] = to(a.ride.start[k], b.ride.start[k]);
  for (let o = 0; o < S.length; o += W) {
    if (o + W > old.length) { S.set(a.rules.S.subarray(o, o + W), o); continue; } let same = 0; for (let i = 0; i < 4; i += 1) same += a.rules.S[o + i] * old[o + i];
    for (let i = 0; i < W; i += 1) S[o + i] = to(a.rules.S[o + i], old[o + i] * (i < 4 ? Math.sign(same) || 1 : i === RAW + 1 || i === RAW + 2 ? scale : 1)); const long = Math.hypot(S[o], S[o + 1], S[o + 2], S[o + 3]); for (let i = 0; i < 4; i += 1) S[o + i] /= long;
  }
  const e = a.rules.entry, d = b.rules.entry; return { ride: { ...a.ride, start, plan }, rules: { ...a.rules, S, entry: [to(e[0], d[0]), to(e[1], d[1] * scale), to(e[2], d[2]), to(e[3], d[3])] } };
}
/** The same rules for a ride whose whole way lies `more` m further along from the white's end. */
export function alongBy(R: Rules, more: number): Rules { if (!more) return R; const S = Float64Array.from(R.S); for (let o = RAW; o < S.length; o += W) S[o] += more; return { ...R, S, entry: [R.entry[0] + more, R.entry[1], R.entry[2], R.entry[3]] }; }
/** The start moved until the surfer comes to the plan's beginning at the ride's own place and pace, on another wall. */
export function brought(o: Ride, w: Wall, T: Rules): Ride {
  // Lengths go with the wall's height and speeds, as the wave sees them, with its root: what a surfer brings as speed is what carries him up.
  let own = o; const q = highOf(w) / T.high, root = Math.sqrt(q), peel = Math.abs((w as Any).peel ?? (w as Any).strip?.peel ?? 0), [s0, d0, vs0, vd0] = [T.entry[0], T.entry[1] * q, T.entry[2] * root + (root - 1) * peel, T.entry[3] * root];
  for (let n = 0; n < 6; n += 1) {
    const b = bench(own, w), { run } = b; let s1 = 0, d1 = 0; for (let k = 0; k < T.from; k += 1) { if (k === T.from - 4) { s1 = run.along; d1 = run.ahead; } run.step(); } if (b.fell()) break; const s = own.start, h = (s.heading * Math.PI) / 180, vs = (run.along - s1) / (4 * STEP) - vs0, vd = (run.ahead - d1) / (4 * STEP) - vd0, x = s.speed * Math.sin(h) - 0.8 * vs, z = s.speed * Math.cos(h) - 0.8 * vd;
    if (Math.abs(run.along - s0) + Math.abs(run.ahead - d0) + Math.abs(vs) + Math.abs(vd) < 0.004) break;
    own = { ...own, start: { ...s, along: s.along - (run.along - s0) + 0.8 * vs * T.from * STEP, ahead: s.ahead - (run.ahead - d0) + 0.8 * vd * T.from * STEP, speed: Math.hypot(x, z), heading: (Math.atan2(x, z) * 180) / Math.PI } };
  }
  return own;
}
/** The tick at which the ride passes the wall's foot for the last time before its highest nose. */
export function footOf(o: Ride, w: Wall): number { const a = judge(answered(o, w), EASIER); return Math.round((a.t - a.foot) / STEP); }
/** How many of `starts` (shares of 5 % of speed, 5 degrees of way and 0.3 m of the white's place) are whole when they are put in at the foot, off by `share` of that. */
export function door(o: Ride, w: Wall, T: Answers | undefined, starts: number[][], share: number, how: { foot?: number; by?: Told['by']; rough?: boolean } = {}): { up: number; whole: number; came: number; of: number; list: Any[] } {
  const foot = how.foot ?? footOf(o, w), all = starts.map((z) => judge(answered(o, w, T, { by: how.by, at: { tick: foot, change: (run) => change(run, 0.05 * share * z[0], 5 * share * z[1], 0.3 * share * z[2], how.rough) } }), EASIER)); return { list: all, up: all.filter((a) => a.alive >= 2 && a.nose >= 40).length, whole: all.filter((a) => a.whole).length, came: all.filter((a) => a.nose >= 45).length, of: all.length };
}
