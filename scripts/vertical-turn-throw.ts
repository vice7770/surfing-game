/**
 * Dev only (step 3, part C): the turn at the top as one movement that corrects itself by what the surfer feels. A found ride (`src/dev/bodyPlan.ts`) is taken as it is until the movement begins (`flick`, s: the flick itself, 0.38 s before the highest nose, or the wall's foot); there the
 * state is changed by chance (how fast the board goes through the water, which way, how far the foam is; body and board together), the flick comes right, too early or too late, and from there the movement runs:
 *   numbers = as in the movement at this moment of it + K x (what is felt - what should be felt)
 * Felt is only what a surfer has: how the board lies and turns, where the body is over the feet and how it moves, the weight on the feet, the board's way through the water, how far lean, shoulders and legs are (`FELT`). Neither the water ahead nor
 * where on the wave the board is. The moment of the movement is the one that fits best what is felt, never backwards and at most 0.25 s from the time since the beginning (`skip`: with the first thing felt it may begin so many ticks on); until `byTime` s it goes by the time; with `gate` the turn waits until the board's way
 * through the water is slower than so many m/s (`tilt`: the higher the nose, the sooner). `end` ticks after its beginning the game's own balance has the surfer back, Compress held (`end` of a job: s after the highest nose).
 * With `delay` (s) everything felt comes so much later, as the game's own balance has it (0.1 s), is held against how it should have been then, and is carried on to now by the rule that was learned and by what was asked meanwhile, as that balance does.
 *   env ADDRESS=<file> THROW=<json> OUT=<jsonl> node dist/scripts/vertical-turn-throw.mjs
 * Where the answers K come from:
 * - `guide` (`cycles`, `q`): from whole rides. One straight line a stretch of 0.05 s, near to what small nudges gave (`rule`), foretells what becomes of what is off and of what is asked; the linear quadratic regulator makes numbers and answers of it, and the best of several prices on new starts is taken. The share `q` of the
 *   spread grows as soon as half of the starts land. Aimed at is a state from which the balance has the surfer back (`landings`: the moments of the ride itself from which it does, and how far each thing felt may be off there).
 * - without `guide`: the older way, small nudges only (`learn`), then numbers, strength of the answers, the feet's gain and the end together by an evolution strategy (`improve`).
 * - `climb`: only the climb before the flick, to be there as the ride itself is. `soft`: the numbers are drawn away from their limits at the same time.
 * - `examples`: what is felt at a few moments chooses how the next stretch differs, as a mix of remembered examples; new ones are looked for where a start does not land. (The mix is closed: a mean of two landings is no landing.) `examples.library`: a handful of ways for one of these moments, of which what is felt takes ONE, the
 *   way that landed most of the kept states that felt alike; `examples.law`: a straight rule for a few of the numbers there (closed); `examples.states`: only what the last of the moments starts from, for each share of the spread.
 * - `fan`: from the movement that is known to one for another arrival (way, speed, the foam's place), in small steps, learned anew at each; `chart`: such movements counted together, the nearest one or a mix of two.
 * What is counted: `test` (`draws` starts nobody has seen, each with every flick of `late`), `axes` (one thing alone), `how` (how the others come to an end), `save` (can they be landed at all; with `common` what those that land by chance share, with `same` one change for all), `tally` (many movements over the same starts, begun right, early and late), `speeds` (the moment told by the speed, a faster arrival), `scale` (a group of answers stronger or weaker), `senses` (a group of felt things left out), `trace`, `dump`, `probe`.
 * THROW also has: `file, line | ride` (the ride), `from: { file, line }` (goes on with an earlier movement), `with: { file, line, shift, exact }` (its answers told about this ride's course), `first` (the ride itself is looked for again before, with `free` of `vertical-turn-free.ts`), `home` (another ride whose landings count),
 * `ahead` (s: the course begins so long before the right flick, so that an early flick is the ride itself), `vary`, `goal`, `minutes`, `seed`, `quick` (without the moments from which the balance has the surfer back: enough for a count, not for learning). What they are when left out stands in `L`, `I`, `E` and `goal`. Good is `good.round` deg and more in 0.6 s and up `good.up` s after the highest nose.
 */
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { free as lookFor, judgeOf, type Row } from './vertical-turn-free';
import { LIMIT, options, wave } from './vertical-turn-plan';
import { climb } from './vertical-turn-stiff';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import { keep, putBack, type Kept } from '../src/dev/keepRide';
import { driveBody, valueAt, type BodyPlan, type Part } from '../src/dev/bodyPlan';
import { createWaterSample } from '../src/physics/SurfWater';
import { handPaper } from '../src/dev/handPaper';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
/** Real time, ms, without the stretches in which the process was put to sleep: more than 8 s between two looks at the clock count as one tick of it (every ride that is put back looks at it). */
let looked = Date.now(), slept = 0; const clock0 = (): number => { const t = Date.now(); if (t - looked > 8000) slept += t - looked; looked = t; return t - slept; };
const r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)), part = (x: number): number => 0.1 + 0.9 * clamp(x, 0, 1);
const drawn = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const PARTS = ['across', 'lean', 'legs', 'along', 'shoulders'] as Part[], M = PARTS.length, LOT: Partial<Record<Part, number>> = { across: 0.1, lean: 0.8, legs: 0.6, along: 0.15, shoulders: 0.8 };
/** What is felt, each with what is a small difference of it and what it costs to be off by that much. The board's lie is three small turns (pitch, yaw, roll) against how it should lie; all else is in the board's own frame. */
const FELT: [string, number, number][] = [['pitch', 0.05, 1], ['yaw', 0.05, 0.6], ['roll', 0.05, 1], ['turnX', 0.4, 0.1], ['turnY', 0.4, 0.1], ['turnZ', 0.4, 0.1], ['bodyX', 0.03, 1], ['bodyY', 0.03, 0.6], ['bodyZ', 0.03, 0.6], ['bodyVx', 0.2, 0.6], ['bodyVy', 0.2, 0.3], ['bodyVz', 0.2, 0.3],
  ['waySide', 0.2, 0.1], ['wayUp', 0.2, 0.1], ['wayOn', 0.2, 0.1], ['swing', 0.1, 0], ['swingRate', 0.8, 0], ['twist', 0.1, 0], ['twistRate', 1, 0], ['load', 0.3, 0], ['ankleRest', 0.03, 0], ['swingTold', 40, 0], ['twistTold', 20, 0], ['legRest', 0.02, 0], ['pitchRest', 0.03, 0]];
/** `RAW` numbers are kept of a moment (the board's lie as a quaternion), `LOAD` is the one that nobody can move, `FIRM` how many belong to board and body and not to the muscles. */
const N = FELT.length, RAW = N + 1, LOAD = 19, FIRM = 15;
/** One change at the flick: shares of `vary` for speed, way and foam, and how late the flick comes, s. */
interface Draw { z: number[]; late: number }
/** The movement: its numbers tick by tick, the answers K of each stretch, the feet's gain, and how many ticks after the flick the balance has the surfer back; `A` and `B`: what a stretch makes of what was off and of what was asked, for a surfer who feels late. */
interface Policy { U: Float64Array; K?: Float64Array; A?: Float64Array; B?: Float64Array; feet: number; end: number; own?: boolean }
interface Place { at: Kept; time: number; tick: number }
/** How a movement goes when it goes right: what is felt and the numbers, tick by tick; `late`: so many ticks on. */
interface Course { S: Float64Array; U: Float64Array; late: number }
/** A moment from which the game's own balance has the surfer back: what is felt then, and how far each of it may be off, in small differences. */
interface Home { tick: number; S: Float64Array; ok: Float64Array }
type Held = Parameters<typeof driveBody>[1];
interface Bench { run: FaceRide; held: Held; judge: ReturnType<typeof judgeOf>; now: (tick?: number) => Place; back: (place: Place) => void; state: { fell?: number; why: string } }

const q0 = new Quaternion(), q1 = new Quaternion(), back0 = new Quaternion(), v = new Vector3(), sample = createWaterSample(), felt0 = new Float64Array(RAW), W0 = new Vector3(), P0 = new Vector3(), V0 = new Vector3(), G0 = new Vector3();
/** What is felt in `run` now: the board's lie as a quaternion, then as `FELT`. */
function feel(run: FaceRide, out: Float64Array, o: number): void {
  const { board } = run.session, rider = run.session.rider as Any, c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample), q = board.orientation, f = rider.contact?.force; back0.copy(q).conjugate();
  out[o] = q.x; out[o + 1] = q.y; out[o + 2] = q.z; out[o + 3] = q.w; const put = (i: number, a: Vector3): void => { a.applyQuaternion(back0); out[o + i] = a.x; out[o + i + 1] = a.y; out[o + i + 2] = a.z; };
  put(4, v.copy(board.angularVelocity)); const wx = v.x, wy = v.y, wz = v.z; put(7, v.copy(rider.position).sub(board.position)); const x = v.x, y = v.y, z = v.z;
  put(10, v.copy(rider.velocity).sub(board.velocity)); out[o + 10] -= wy * z - wz * y; out[o + 11] -= wz * x - wx * z; out[o + 12] -= wx * y - wy * x; put(13, v.set(board.velocity.x - w.flowX, board.velocity.y - w.flowY, board.velocity.z - w.flowZ));
  [rider.swing.angle, rider.swing.rate, rider.twistBody.angle, rider.twistBody.rate, f ? Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81) : 0, rider.human.rollRest, rider.swingLagged, rider.twistBody.active, rider.leg.rest, rider.standingBody.lagged].forEach((a, i) => { out[o + 16 + i] = Number.isFinite(a) ? a : 0; });
}
/** Moves board, body and muscles of `run` by `d`, in the small differences of `FELT` (all but the load): what `feel` says then is off by that. */
function shift(run: FaceRide, d: ArrayLike<number>): void {
  const { board } = run.session, rider = run.session.rider as Any, c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample), fx = w.flowX, fy = w.flowY, fz = w.flowZ, q = board.orientation, u = (i: number): number => d[i] * FELT[i][1], a = felt0; feel(run, a, 0);
  q0.set(u(0) / 2, u(1) / 2, u(2) / 2, 0); q0.w = Math.sqrt(Math.max(0, 1 - q0.x ** 2 - q0.y ** 2 - q0.z ** 2)); back0.copy(q).conjugate(); q.multiply(q0).normalize(); q1.copy(q).multiply(back0);
  W0.set(a[4] + u(3), a[5] + u(4), a[6] + u(5)); P0.set(a[7] + u(6), a[8] + u(7), a[9] + u(8)); V0.set(a[10] + u(9), a[11] + u(10), a[12] + u(11)); G0.set(a[13] + u(12), a[14] + u(13), a[15] + u(14));
  v.crossVectors(W0, P0).add(V0).applyQuaternion(q); board.angularVelocity.copy(W0).applyQuaternion(q); board.velocity.copy(G0).applyQuaternion(q); board.velocity.x += fx; board.velocity.y += fy; board.velocity.z += fz;
  rider.velocity.copy(board.velocity).add(v); rider.position.copy(P0).applyQuaternion(q).add(board.position); rider.orientation.premultiply(q1).normalize(); rider.angularVelocity.applyQuaternion(q1);
  rider.swing.angle += u(15); rider.swing.rate += u(16); rider.twistBody.angle += u(17); rider.twistBody.rate += u(18); rider.human.rollRest += u(20); rider.swingLagged += u(21); rider.twistBody.active += u(22); rider.leg.rest += u(23); rider.standingBody.lagged += u(24);
}
/** The difference of `a` from the state at `p` of `b`, in units of what is small. */
function apart(a: Float64Array, b: Float64Array, p: number, out: Float64Array, at: number): void {
  q0.set(b[p], b[p + 1], b[p + 2], b[p + 3]).conjugate(); q1.set(a[0], a[1], a[2], a[3]); q0.multiply(q1); const s = q0.w < 0 ? -2 : 2;
  out[at] = (s * q0.x) / FELT[0][1]; out[at + 1] = (s * q0.y) / FELT[1][1]; out[at + 2] = (s * q0.z) / FELT[2][1];
  for (let i = 3; i < N; i += 1) out[at + i] = (a[i + 1] - b[p + i + 1]) / FELT[i][1];
}
/** Solves A X = B (n x n, n x m) for a symmetric A with a positive diagonal; both are written over. */
function solveAll(A: Float64Array, B: Float64Array, n: number, m: number): Float64Array {
  for (let i = 0; i < n; i += 1) for (let j = 0; j <= i; j += 1) { let a = A[i * n + j]; for (let k = 0; k < j; k += 1) a -= A[i * n + k] * A[j * n + k]; A[i * n + j] = i === j ? Math.sqrt(Math.max(1e-12, a)) : a / A[j * n + j]; }
  for (let c = 0; c < m; c += 1) {
    for (let i = 0; i < n; i += 1) { let a = B[i * m + c]; for (let k = 0; k < i; k += 1) a -= A[i * n + k] * B[k * m + c]; B[i * m + c] = a / A[i * n + i]; }
    for (let i = n - 1; i >= 0; i -= 1) { let a = B[i * m + c]; for (let k = i + 1; k < n; k += 1) a -= A[k * n + i] * B[k * m + c]; B[i * m + c] = a / A[i * n + i]; }
  }
  return B;
}
/** The ride a job names: given whole, or a line of a file (`line` counts the lines with a ride). */
const rideOf = (o: Any): Any => o.ride ?? readFileSync(o.file, 'utf8').trim().split('\n').map((l: string) => JSON.parse(l) as Any).filter((l: Any) => l.spec)[o.line ?? 0];
const bare = (spec: Any, more: Any): FaceSpec => { const base = { ...spec, trials: { ...spec.trials, options: { ...spec.trials.options, ...more } } }; delete base.trials.body; return base as FaceSpec; };

/** A ride on the bench: the numbers of `held.plan` drive its body, a fall is only written down, and any moment of it can be kept and put back. */
function bench(spec: FaceSpec, stay: number): Bench {
  const run = new FaceRide(spec, options, wave), face = run.face as Any, rider = run.session.rider as Any, held: Held = {}, state: Bench['state'] = { why: '' }, foam = face.foam as number; driveBody(run, held);
  rider.separate = (cause: string): void => { if (state.fell === undefined) { state.fell = run.time; state.why = `${cause}/${rider.fallTest}`; } };
  const leave = new Set<object>([face, run.session.board.shape as object, spec as object, ...(wave ? [wave] : [])]);
  return { run, held, state, judge: judgeOf(run, { clip: true, turn: true, stay, less: {} }), now: (tick = 0) => ({ at: keep([run], leave), time: face.time, tick }), back: (place) => { clock0(); putBack(place.at); face.time = place.time; face.foam = foam; state.fell = undefined; state.why = ''; } };
}
/** From which of the kept `places` of a ride the game's own balance has the surfer back with Compress held (up 2 s later), and for `many` of them, spread over their time, how far each thing felt may be off there. */
function landings(b: Bench, places: Place[], many: number): { held: number[]; homes: Home[] } {
  const { run, held, state } = b, d = new Float64Array(N);
  const holds = (place: Place, i = -1, size = 0): boolean => {
    b.back(place); if (i >= 0) { d.fill(0); d[i] = size; shift(run, d); } held.clock = undefined; held.more = undefined; held.plan = { from: 0, every: 100, legs: [1, 1] };
    const end = run.time + 2; while (run.time < end && state.fell === undefined) run.step(); return state.fell === undefined;
  };
  const kept = places.filter((place) => holds(place)), chosen = [...new Set(Array.from({ length: many }, (_, i) => kept[Math.floor(((i + 0.5) * kept.length) / many)]).filter(Boolean))];
  const homes = chosen.map((place) => {
    const S = new Float64Array(RAW), ok = new Float64Array(FIRM); b.back(place); feel(run, S, 0);
    for (let i = 0; i < FIRM; i += 1) { const far = (sign: number): number => { let a = 0.25; for (const x of [0.5, 1, 2, 4, 8]) { if (!holds(place, i, sign * x)) break; a = x; } return a; }; ok[i] = Math.sqrt(far(1) * far(-1)); }
    return { tick: place.tick, S, ok };
  });
  return { held: kept.map((place) => place.tick), homes };
}

export function throwing(job: Any, write: (o: Any) => void, say: (text: string) => void): Any {
  const begun = clock0(), until = begun + (job.minutes ?? 30) * 60000, stay = job.stay ?? 2, minutes = (): number => r((clock0() - begun) / 60000, 1);
  // `from`: goes on with the movement an earlier run ended with (its last one, or the line of a file, or given whole).
  const before = job.from ? (job.from.ride ?? readFileSync(job.from.file, 'utf8').trim().split('\n').map((l: string) => JSON.parse(l) as Any).filter((l: Any) => l.policy).slice(job.from.line ?? -1)[0]) : undefined;
  let old = before ?? rideOf(job);
  if (job.first && !before) {
    const o = lookFor({ clip: true, turn: true, say: true, hold: false, from: -0.9, to: 1.7, after: 1.6, knot: 0.1, coarse: 0.9, smooth: 0.12, wide: 0.07, many: 22, rounds: 9999, less: {}, room: 0.5, stay: 2.6, limit: { along: [-0.3, 0.3] }, options: job.options, ...job.first }, old, () => undefined, (text) => { if (text.length < 9) say(text); });
    old = { spec: o.spec }; write({ first: o.free, spec: o.spec, rides: o.rides, at: minutes() }); say(`the ride looked for again: ${JSON.stringify(o.free)}, ${o.rides} rides, ${minutes()} min`);
  }
  const was = old.spec.trials.body as BodyPlan, base = bare(old.spec, job.options), limit = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1], along: [-0.3, 0.3, 0.012, 0.2] } as typeof LIMIT, vary = { speed: 0.05, way: 5, foam: 0.3, ...job.vary };
  // `ahead` (s): the movement's own course begins so long before the right flick, with the ride's own numbers of that time. Whoever flicks early begins it at its beginning, whoever flicks right that much further on; `late` stays told from the right flick, `Draw.late` from the course's beginning.
  const lead0 = (job.ahead ?? 0) as number, late = ((job.late ?? [0, -0.1, 0.1]) as number[]).map((d) => r(d + lead0, 4)), lates = [...new Set([...late, r(lead0 - 0.05, 4), r(lead0 + 0.05, 4), 0])].filter((d) => lead0 === 0 || d >= 0).sort((a, b) => a - b), good = { round: 90, up: 2, ...job.good }, free = job.free !== false, goal = { nose: 50, round: 92, light: 0.4, room: 0, ...job.goal };
  const b = bench(base, stay), { run, held, judge, state } = b, { session, side } = run, face = run.face as Any, { board } = session, rider = session.rider as Any, foam = face.foam as number, kept = new Map<number, { place: Place; rows: Row[] }>(), rows0: Row[] = [], zero = b.now(); let ticks = 0, rides = 0;
  // The ride once as it is, for where its highest nose is; then again until the flick, kept at each moment a flick can come; past the right one the numbers of that moment are held.
  held.plan = was; for (let k = 1; k <= Math.round((was.till! + 1) / STEP) && state.fell === undefined; k += 1) { run.step(); if (state.fell === undefined) rows0.push(judge.read()); }
  const whole = judge.clip(rows0, state.fell, state.why), F = Math.round(((before?.flick ?? job.flick ?? whole.t - 0.38) - (before ? 0 : lead0)) / STEP) * STEP, top = Math.round((whole.t - F) / STEP); b.back(zero); rows0.length = 0; held.clock = (t) => Math.min(t, F + lead0);
  for (let k = 1; k <= Math.round((F + lates[lates.length - 1]) / STEP); k += 1) { run.step(); rows0.push(judge.read()); for (const d of lates) if (k === Math.round((F + d) / STEP)) kept.set(d, { place: b.now(), rows: rows0.slice() }); }
  say(`the ride: nose ${whole.nose}, round ${whole.round}, up ${whole.alive}, least weight ${whole.least}, without weight ${whole.airy} s, body's own speed up ${whole.rise.join(' then ')} m/s; the flick at ${r(F + lead0)} s`);
  const T = Math.round((was.till! - F) / STEP), hold = job.hold ?? 3, J = Math.floor(T / hold), n = new Vector3(), arm = new Vector3(), turn = new Quaternion();
  let S = new Float64Array((T + 1) * RAW), me: Policy = { U: new Float64Array(T * M), feet: was.catch!, end: T }, homes: Home[] = [];
  for (let k = 0; k < T; k += 1) PARTS.forEach((p, i) => { me.U[k * M + i] = valueAt(was[p], was, F + (k + 1) * STEP) ?? 0; });
  const delay = Math.round((job.delay ?? 0) / STEP), skip = (job.skip ?? 12) as number, ring = new Float64Array((delay + 1) * RAW), more = new Float64Array(M), sent = new Float64Array(M), done = new Float64Array(8 * M), to1 = new Float64Array(N), back1 = Math.round(delay / hold), dx = new Float64Array(N), now = new Float64Array(RAW), here = new Float64Array(RAW), off = new Float64Array(N), low = PARTS.map((p) => limit[p][0]), high = PARTS.map((p) => limit[p][1]), lot = PARTS.map((p) => LOT[p]!);
  /** The moment told by the speed that is felt: the movement waits at `tick` until the board's way through the water is slower than `speed`, m/s, and goes on from there; slower earlier, it goes there at once. */
  let gate: { tick: number; speed: number; tilt?: number } | undefined;
  /** What the moment of the turn is told by: the board's way through the water, m/s; with `tilt` less so much for the nose's height in space (0 level, 1 straight up): the higher the nose, the sooner. */
  const pace = (a: ArrayLike<number>, o: number, tilt = 0): number => Math.hypot(a[o + 13], a[o + 14], a[o + 15]) - tilt * 2 * (a[o + 1] * a[o + 2] - a[o + 3] * a[o]);
  /** `byTime` (s after the course's beginning): until then the movement goes by the time and not by its own clock: on the climb nothing that is felt changes enough to tell it. */
  const byTime = Math.round((job.byTime ?? 0) / STEP);
  /** The movement `P` from its tick `from` on, until tick `to`, the fall, or until `each` says so (told the tick and the movement's own moment); everything already put back. `push`: asked on top in every stretch. */
  const move = (P: Policy, from: number, o: { push?: Float64Array; to?: number; each?: (k: number, phase: number) => boolean | void; clock?: boolean; note?: (phase: number) => void; ask?: (s: number, phase: number, open: boolean) => number | undefined; mid?: { open: boolean } } = {}): void => {
    // `ask`: at the beginning of every stretch, before anything is sent; it may fill `push` from there on, and says a new end (or 0) where a station is passed. `mid`: goes on in the middle of a ride.
    const { push, each } = o, own = o.clock ?? free, to = o.to ?? T + Math.round(4 / STEP), { U, K, A, B } = P; let end = P.end; if (o.to === undefined) rides += 1; let phase = from;
    // After the end nothing is asked but Compress.
    const numbers = { from: F - 1e-7, every: STEP, till: F + (end - 1) * STEP + 1e-6, catch: P.feet, ...(job.compress === false ? {} : { on: { from: 0, every: 100, legs: [1, 1] } }) } as BodyPlan; PARTS.forEach((p, i) => { const list = new Array<number>(T); for (let k = 0; k < T; k += 1) list[k] = U[k * M + i]; numbers[p] = list; });
    held.plan = numbers; held.clock = () => F + Math.min(phase, T + 9) * STEP; held.more = (p) => more[PARTS.indexOf(p)] ?? 0;
    // `seen`: the moment of the movement that what has been felt so far belongs to, `delay` ticks ago.
    let seen = delay ? from - 1 : from, open = o.mid ? o.mid.open : !gate, waited = 0;
    for (let k = from; k < to; k += 1) {
      if (phase < end) {
        const begins = (k - from) % hold === 0, ready = k - from >= delay; if (begins || own || delay) feel(run, now, 0);
        if (delay) { const at = (i: number): number => (i % (delay + 1)) * RAW; ring.set(now, at(k)); if (ready) now.set(ring.subarray(at(k - delay), at(k - delay) + RAW)); }
        if (own && k - from >= delay && ((skip > 0 && !o.mid) || k > from)) {
          // With the first thing felt the movement may begin up to `skip` ticks on, where a late flick finds it; after that it goes on by a tick, waits, or makes up one.
          const first = skip > 0 && !o.mid && k - from === delay, due = first ? from + (from === 0 && !shift0 && !P.own ? Math.round(lead0 / STEP) : 0) : seen + 1, most = first ? from + skip : seen + 2; let best = Infinity, at = due;
          for (let j = first ? from : Math.max(from, seen); j <= Math.min(T - 1, most); j += 1) { if (Math.abs(j + delay + waited - k) > 15) continue; apart(now, S, j * RAW, dx, 0); let c = (first ? (lead0 ? 0.01 : 0.05) : 0.3) * (j - due) ** 2; for (const i of [0, 1, 2, 12, 13, 14]) c += dx[i] * dx[i]; if (c < best) { best = c; at = j; } }
          if (seen < byTime) at = Math.min(seen + 1, byTime); seen = at; phase = seen + delay;
          if (!open) { if (pace(now, 0, gate!.tilt) < gate!.speed) { open = true; seen = gate!.tick; phase = seen + delay; waited = k - phase; } else if (seen >= gate!.tick) { seen = gate!.tick - 1; phase = seen + delay; } }
        } else if (k > from) { phase = k; if (!own) seen = k - delay; }
        if (phase < end) {
          if (begins) {
            const j = Math.min(J - 1, Math.floor(phase / hold)), s = (k - from) / hold, asked1 = o.ask?.(s, phase, open); if (asked1 !== undefined) { waited = k - phase; if (asked1) { end = asked1; numbers.till = F + (end - 1) * STEP + 1e-6; } } if (ready) apart(now, S, (delay ? Math.max(from, seen) : phase) * RAW, dx, 0);
            // Felt late: from then to now by the rule, one stretch after the other.
            if (delay && ready && A && B) for (let e = back1; e >= 1; e -= 1) {
              const i0 = Math.max(0, j - e), asked = s - e; to1.fill(0); for (let i = 0; i < N; i += 1) { let y = 0; for (let l = 0; l < N; l += 1) y += A[(i0 * N + i) * N + l] * dx[l]; if (asked >= 0) for (let l = 0; l < M; l += 1) y += B[(i0 * N + i) * M + l] * done[(asked % 8) * M + l]; to1[i] = y; } dx.set(to1);
            }
            for (let i = 0; i < M; i += 1) { let d = push ? push[s * M + i] : 0; if (K && ready) for (let l = 0; l < N; l += 1) d += K[(j * M + i) * N + l] * dx[l]; sent[i] = d; }
          }
          for (let i = 0; i < M; i += 1) { const u = U[phase * M + i]; more[i] = clamp(u + sent[i] * lot[i], low[i], high[i]) - u; if (begins) done[(((k - from) / hold) % 8) * M + i] = more[i] / lot[i]; }
          if (begins && o.note) o.note(phase);
        } else more.fill(0);
      }
      run.step(); ticks += 1; if (state.fell !== undefined || each?.(k, phase)) return;
    }
  };
  /** Puts the ride back to the flick of `draw` and changes it: board and body turned together about the water's upright under the board, their way through the water with them, and faster or slower through it. */
  const begin = (draw: Draw): Row[] => {
    const from = kept.get(draw.late)!; b.back(from.place); face.foam = foam - vary.foam * draw.z[2] - centre.foam; more.fill(0); if (draw.z[0] || draw.z[1] || centre.way || centre.speed) change(draw); return from.rows.slice();
  };
  /** Every start is off by this much from the beginning on, on top of its own spread: deg of way, a share of the speed, m of the foam's place (`fan`: a movement made for another arrival). */
  const centre = { way: 0, speed: 0, foam: 0 };
  const change = (draw: Draw): void => {
    const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample); n.set(w.normalX, w.normalY, w.normalZ); turn.setFromAxisAngle(n, ((vary.way * draw.z[1] + centre.way) * side * Math.PI) / 180); const faster = (1 + vary.speed * draw.z[0]) * (1 + centre.speed), middle = c.clone();
    for (const body of [board, rider] as { position: Vector3; velocity: Vector3; angularVelocity: Vector3; orientation: Quaternion }[]) {
      v.set(body.velocity.x - w.flowX, body.velocity.y - w.flowY, body.velocity.z - w.flowZ).applyQuaternion(turn).multiplyScalar(faster); body.velocity.set(v.x + w.flowX, v.y + w.flowY, v.z + w.flowZ);
      body.angularVelocity.applyQuaternion(turn); arm.copy(body.position).sub(middle).applyQuaternion(turn); body.position.copy(middle).add(arm); body.orientation.premultiply(turn).normalize();
    }
  };
  /** One ride, judged. `home`: how near it came after the top to a state from which the balance has the surfer back (1: off by about as much as may be); with `marks` also what is felt as the weight goes after the top (`light`) and as it comes back (`land`). */
  const go = (draw: Draw, P: Policy, marks = false, clock?: boolean, like?: Course, more1: { push?: Float64Array; note?: (phase: number) => void; look?: () => void } = {}): Any => {
    const rows = begin(draw), a1 = new Float64Array(N); let far = 0, ends = 0, nose = -90, at = 0, home = 9, light: Float64Array | undefined, land: Float64Array | undefined, count = 0;
    move(P, 0, { clock, ...more1, each: (k) => {
      const o = judge.read(); rows.push(o); more1.look?.(); if (like && k < P.end && (k + 1) % hold === 0) { ends += 1; feel(run, here, 0); apart(here, like.S, clamp(k + 1 + like.late, 0, T - 1) * RAW, a1, 0); for (let i = 0; i < N; i += 1) far += FELT[i][2] * a1[i] * a1[i]; } if (o.pitch > nose && o.high <= 1.05) { nose = o.pitch; at = o.t; home = 9; }
      if (nose > 30 && o.t > at + 0.05) {
        if (o.t > at + 0.25 && homes.length) { feel(run, here, 0); for (const h of homes) { apart(here, h.S, 0, off, 0); let c = 0; for (let i = 0; i < FIRM; i += 1) c += (off[i] / h.ok[i]) ** 2; home = Math.min(home, Math.sqrt(c / FIRM)); } }
        if (marks) { if (o.load < 0.2) { count += 1; if (count === 2 && !light) { light = new Float64Array(RAW); feel(run, light, 0); } } else { if (light && !land && o.load > 0.4) { land = new Float64Array(RAW); feel(run, land, 0); } count = 0; } }
      }
      return o.t - at > stay + 0.1 || o.d < -4;
    } });
    // A stretch that is not reached counts as far off.
    const o = judge.clip(rows, state.fell, state.why); return { ...o, far: far + 400 * Math.max(0, Math.floor(P.end / hold) - ends), home: r(home), fine: o.round >= good.round && o.alive >= good.up, light, land };
  };
  const worth = (o: Any): number => (o.t === undefined ? 0 : part(Math.min(goal.nose, o.nose) / goal.nose) ** 0.5 * part(Math.min(goal.round, o.round) / goal.round) ** 1.5 * (0.1 + 0.3 * (o.alive >= stay || !homes.length ? 1 : 1 / (1 + o.home)) + 0.6 * Math.min(1, o.alive / stay))
    * (1 - 0.3 * o.over) * (1 - goal.light * Math.min(1, o.thin / 0.4)) * part(Math.min(o.alive, o.white ?? 9) / 0.65) ** 0.5);
  const draws = (count: number, next: () => number): Draw[] => Array.from({ length: count }, () => { const z = [0, 0, 0].map(() => next() * 2 - 1); return late.map((d) => ({ z, late: d })); }).flat(), still: Draw = { z: [0, 0, 0], late: 0 };
  /** The flicks that belong to a share `q` of the spread, and `count` changes of that size. */
  const may = (q: number): number[] => lates.filter((d) => Math.abs(d - lead0) <= 0.1 * q + 0.001), some = (count: number, q: number, dice: () => number): Draw[] => Array.from({ length: count }, (_, i) => ({ z: [0, 0, 0].map(() => (dice() * 2 - 1) * q), late: may(q)[i % may(q).length] }));
  /** How far the numbers of `P` stand at their limits from the flick until a second after the highest nose (0: nowhere past half of them, 1: always at them): what stands at its limit can answer nothing. */
  const crowd = (P: Policy): number => { const most = [0.3, 1.4, 0, 0.28, 1.5]; let a = 0, m = 0; for (let k = Math.max(0, top - Math.round(0.4 / STEP)); k < Math.min(T, top + Math.round(1 / STEP)); k += 1) for (let i = 0; i < M; i += 1) if (most[i]) { a += clamp((Math.abs(P.U[k * M + i]) / most[i] - 0.5) / 0.5, 0, 1); m += 1; } return m ? a / m : 0; };
  /** The mean worth over `set`; the unchanged start, first in it, counts twice. With `goal.room` numbers at their limits count against it. */
  const mean = (P: Policy, set: Draw[]): number => { let sum = 0; set.forEach((draw, i) => { sum += (i ? 1 : 2) * worth(go(draw, P)); }); return (sum / (set.length + 1)) * (goal.room ? 1 - goal.room * crowd(P) : 1); };
  const count = (P: Policy, set: Draw[], name: string, clock?: boolean): Any => {
    const by = late.map((d) => ({ late: d, rides: 0, round: 0, up: 0, fine: 0 })), rows: Any[] = [], marks: { light: Float64Array; land?: Float64Array }[] = [], middle = (list: number[]): number => list.sort((x, y) => x - y)[list.length >> 1] ?? 0; let sum = 0;
    for (const draw of set) { const o = go(draw, P, true, clock), at = by[late.indexOf(draw.late)]; if (at) { at.rides += 1; if (o.round >= good.round) at.round += 1; if (o.alive >= good.up) at.up += 1; if (o.fine) at.fine += 1; } sum += worth(o); if (o.light) marks.push(o); rows.push([...draw.z.map((x) => r(x)), draw.late, o.nose, o.stand, o.high, o.skid, o.round, o.alive, o.white, o.fell, o.airy, o.least, ...(o.rise ?? [null, null]), o.home, o.fine ? 1 : 0]); }
    // How far the rides lie apart as the weight goes and as it comes back (one sigma of each thing felt, in its small differences).
    const spread = (which: 'light' | 'land'): number[] => { const list = marks.filter((m) => m[which]), mid = list[0]?.[which]; if (!mid) return []; const all = list.map((m) => { const d = new Float64Array(N); apart(m[which]!, mid, 0, d, 0); return d; }); return FELT.slice(0, 12).map((_, i) => { const a = all.reduce((x, d) => x + d[i], 0) / all.length; return r(Math.sqrt(all.reduce((x, d) => x + (d[i] - a) ** 2, 0) / all.length), 1); }); };
    const o = { name, worth: r(sum / set.length, 4), good: rows.filter((x) => x[17]).length, of: set.length, by, light: spread('light'), land: spread('land'), rows }; write(o);
    say(`${name}: worth ${o.worth}, ${o.good} of ${o.of} good; ${by.map((x) => `flick ${r(x.late - lead0)}: round ${x.round}, up ${x.up}, both ${x.fine} of ${x.rides}`).join(' | ')} || in the middle: nose ${middle(rows.map((x) => x[4] ?? 0))}, round ${middle(rows.map((x) => x[8] ?? 0))}, up ${middle(rows.map((x) => x[9] ?? 0))}, without weight ${middle(rows.map((x) => x[12] ?? 1))} s, home ${middle(rows.map((x) => x[16]))}`); return o;
  };
  let places: Place[] = [], lasts = T, proved = false, own1 = false, foam1 = foam;
  /** Rides the unchanged start once with `P` and takes it as how the movement goes when it goes right: what is felt, the numbers as they were sent, the answers that belong to each moment, and each stretch's beginning. */
  let shift0 = 0;
  const rebase = (P: Policy, clock?: boolean, start = still): Policy => {
    begin(start); foam1 = face.foam; const S1 = new Float64Array((T + 1) * RAW), U1 = P.U.slice(), when = Array.from({ length: T }, (_, k) => k); places = [b.now()]; feel(run, S1, 0); let ok = 0;
    move(P, 0, { to: T, clock, each: (k, phase) => { if (phase < P.end) { for (let i = 0; i < M; i += 1) U1[k * M + i] = P.U[phase * M + i] + more[i]; when[k] = phase; } feel(run, S1, (k + 1) * RAW); ok = k + 1; if (ok % hold === 0 && ok < T) places.push(b.now(ok)); } });
    if (ok < T) { say(`  the unchanged ride lasts ${ok} of ${T} ticks`); for (let k = ok + 1; k <= T; k += 1) S1.set(S.subarray(k * RAW, (k + 1) * RAW), k * RAW); } lasts = ok;
    // What belonged to a moment of the movement now belongs to the time it came at.
    const moved = (X: Float64Array | undefined): Float64Array | undefined => { if (!X) return undefined; const X1 = new Float64Array(X.length), row = X.length / J; for (let j = 0; j < J; j += 1) { const from = Math.min(J - 1, Math.floor(when[j * hold] / hold)); X1.set(X.subarray(from * row, (from + 1) * row), j * row); } return X1; };
    S = S1; return { U: U1, K: moved(P.K), A: moved(P.A), B: moved(P.B), feet: P.feet, end: P.end };
  };
  /** The moments of the unchanged ride from which the balance has the surfer back, and how exact the landing has to be there. */
  const land = (P: Policy, choose: boolean): Policy => {
    // `quick`: only to count, without looking for those moments.
    if (job.quick) { own1 = true; return P; } const o = landings(b, places.filter((place) => place.tick >= top + 18 && place.tick <= P.end), 3), size = (h: Home): number => h.ok.reduce((x, y) => x + Math.log(y), 0) / FIRM; if (o.homes.length) { homes = o.homes; own1 = true; } const best = o.homes.reduce((x: Home | undefined, h) => (!x || size(h) > size(x) ? h : x), undefined);
    say(`  the balance has the surfer back from ${o.held.length} moments${o.held.length ? `, ${r((o.held[0] - top) * STEP)} to ${r((o.held[o.held.length - 1] - top) * STEP)} s after the top` : ''}${best ? `; at ${r((best.tick - top) * STEP)} s may be off: ${FELT.slice(0, FIRM).map(([name], i) => `${name} ${r(best.ok[i], 1)}`).join(', ')}` : ''}`);
    write({ landing: { held: o.held.map((k) => r((k - top) * STEP)), homes: o.homes.map((h) => ({ at: r((h.tick - top) * STEP), ok: Array.from(h.ok, (x) => r(x, 1)) })) } });
    return choose && best ? { ...P, end: Math.max(best.tick, top + 24) } : P;
  };
  const next = drawn(job.seed ?? 5), dice = drawn((job.seed ?? 5) * 7919), gauss = (): number => Math.sqrt(-2 * Math.log(Math.max(1e-12, next()))) * Math.cos(2 * Math.PI * next());
  const L = { off: 0.05, ask: 0.03, shake: 0.2, rides: 24, keep: 900, prices: [3, 10, 30, 100, 300, 1000], ...job.learn }, I = { rounds: 20, many: 20, draws: 8, wide: 0.05, smooth: 0.12, coarse: 1, trial: 15, end: 24, ...job.improve }, E = { draws: 30, seed: 101, ...job.test };
  const check = draws(job.check ?? 10, drawn(77)), tests = draws(E.draws, drawn(E.seed)), trialOf = (q: number, around = still): Draw[] => [around, ...some(I.trial, q, drawn(977)).map((o) => (around === still ? o : { z: o.z.map((x, i) => clamp(x + around.z[i], -1.2, 1.2)), late: around.late }))];
  /** What a stretch makes of what is off (`A`) and of what is asked (`B`), for each stretch of the unchanged ride of `P` as `rebase` left it: from its beginning each thing felt and each number is moved a little to both sides. */
  interface Rule { many: number; A: Float64Array; B: Float64Array }
  const rule = (P: Policy, check1: boolean): Rule => {
    const plain: Policy = { U: P.U, feet: P.feet, end: T }, many = Math.min(places.length, Math.floor(Math.min(P.end, lasts) / hold)), A = new Float64Array(J * N * N), B = new Float64Array(J * N * M), d = new Float64Array(N), push = new Float64Array(M), a1 = new Float64Array(N), a2 = new Float64Array(N);
    /** What is felt at the end of stretch `j`, ridden from its beginning with `d` off and `push` more asked. */
    const after = (j: number, out: Float64Array): boolean => { b.back(places[j]); face.foam = foam1; more.fill(0); shift(run, d); move(plain, j * hold, { clock: false, to: (j + 1) * hold, push }); feel(run, now, 0); apart(now, S, (j + 1) * hold * RAW, out, 0); return state.fell === undefined; };
    // Once: is what is felt after a shift off by just that, does a stretch ridden again end where it ended, and is the board's middle where its place is?
    if (!proved) { let far = 0, same = 0; for (let j = 0; j < many; j += 1) { for (let i = 0; i < N; i += 1) d[i] = i === LOAD ? 0 : gauss(); b.back(places[j]); shift(run, d); feel(run, now, 0); apart(now, S, j * hold * RAW, a1, 0); for (let i = 0; i < N; i += 1) if (i !== LOAD) far = Math.max(far, Math.abs(a1[i] - d[i])); d.fill(0); push.fill(0); after(j, a2); for (let i = 0; i < N; i += 1) same = Math.max(same, Math.abs(a2[i])); }
      say(`  a shift is felt right to ${far.toExponential(1)}, a stretch ridden again ends right to ${same.toExponential(1)} small differences; the board's middle ${r(board.centerOfMass.distanceTo(board.position), 4)} m from its place`); proved = true; }
    // `probe: 'jumps'`: for each stretch and each thing, how much what comes out changes for changes of 0.02 to 1 to both sides, in shares of the change: where the small ones and the large ones agree the rule holds.
    if (job.probe === 'jumps') {
      for (let j = 0; j < many; j += 1) { const words: string[] = []; for (let i = 0; i < N + M; i += 1) { if (i === LOAD) continue; const at = [-1, -0.5, -0.1, -0.02, 0.02, 0.1, 0.5, 1].map((x) => { d.fill(0); push.fill(0); if (i < N) d[i] = x; else push[i - N] = x; after(j, a1); return Array.from(a1.slice(0, 12), (y) => y / x); });
        // The largest difference of any two neighbours in the row, and of which thing felt.
        let most = 0, what = 0, k1 = 0; for (let k = 1; k < at.length; k += 1) for (let l = 0; l < 12; l += 1) { const y = Math.abs(at[k][l] - at[k - 1][l]); if (y > most) { most = y; what = l; k1 = k; } } if (most > 1) words.push(`${i < N ? FELT[i][0] : PARTS[i - N]} ${at.map((o) => r(o[what], 1)).join('/')} in ${FELT[what][0]} (${k1})`); }
        b.back(places[j]); say(`   ${r((j * hold - top) * STEP)} s, weight ${r(rider.contact?.force ? Math.hypot(rider.contact.force.x, rider.contact.force.y, rider.contact.force.z) / (rider.mass * 9.81) : 0)}${rider.human.frozen ? ' light' : ''}: ${words.join('; ')}`); }
      process.exit(0);
    }
    for (let j = 0; j < many; j += 1) for (let i = 0; i < N + M; i += 1) {
      if (i === LOAD) continue; const size = i < N ? L.off : L.ask, put = (x: number): void => { d.fill(0); push.fill(0); if (i < N) d[i] = x; else push[i - N] = x; }; put(size); const up = after(j, a1); put(-size); const down = after(j, a2);
      for (let l = 0; l < N; l += 1) { const g = up && down ? (a1[l] - a2[l]) / (2 * size) : up ? a1[l] / size : down ? -a2[l] / size : 0; if (i < N) A[(j * N + l) * N + i] = g; else B[(j * N + l) * M + i - N] = g; }
    }
    if (check1) {
      // How well this rule foretells a stretch with everything off at once, by sixths of the movement; `probe`: also for smaller changes, for board and body, muscles and numbers alone, and for each thing felt.
      const miss = (size1: number, which: (i: number) => boolean, ask: number): number[] => {
        const out = new Float64Array(6), of = new Float64Array(6); for (let j = 0; j < many; j += 1) for (let e = 0; e < 3; e += 1) {
          for (let i = 0; i < N; i += 1) d[i] = i === LOAD || !which(i) ? 0 : size1 * gauss(); for (let i = 0; i < M; i += 1) push[i] = ask * gauss(); after(j, a1); const six = Math.min(5, Math.floor((6 * j) / many));
          for (let i = 0; i < 12; i += 1) { let x = 0; for (let l = 0; l < N; l += 1) x += A[(j * N + i) * N + l] * d[l]; for (let l = 0; l < M; l += 1) x += B[(j * N + i) * M + l] * push[l]; out[six] += (a1[i] - x) ** 2; of[six] += (a1[i] - d[i]) ** 2; }
        } return Array.from(out, (x, i) => r(100 * Math.sqrt(x / Math.max(1e-9, of[i])), 0));
      };
      say(`  the rule misses ${miss(0.5, () => true, 0.2).join(' ')} % of a stretch's change`);
      if (job.probe) for (const x of [0.05, 0.15, 0.5]) say(`   off by ${x}: board and body ${miss(x, (i) => i < FIRM, 0).join(' ')} | the board's lie ${miss(x, (i) => i < 3, 0).join(' ')} | its turning ${miss(x, (i) => i >= 3 && i < 6, 0).join(' ')} | the body's place ${miss(x, (i) => i >= 6 && i < 9, 0).join(' ')} | its way ${miss(x, (i) => i >= 9 && i < 12, 0).join(' ')} | through the water ${miss(x, (i) => i >= 12 && i < 15, 0).join(' ')} | muscles ${miss(x, (i) => i >= FIRM, 0).join(' ')} | asked ${miss(0, () => false, x).join(' ')}`);
    }
    return { many, A, B };
  };
  /** The best answers, from the end backwards, where it counts how exact the balance needs it; `price`: how dear an answer is against a difference. With `to`, a course to come back to, also what is to be asked at once in each stretch (`k`). */
  const answers = ({ many, A, B }: Rule, price: number, end: number, to?: Course & { mine: Float64Array }): { K: Float64Array; k: Float64Array } => {
    const last = homes.reduce((x: Home | undefined, h) => (!x || Math.abs(h.tick - end) < Math.abs(x.tick - end) ? h : x), undefined), cost = (i: number): number => Math.max(10 * FELT[i][2], last && i < FIRM ? 10 / last.ok[i] ** 2 : 0);
    const K = new Float64Array(J * M * N), k1 = new Float64Array(J * M), e1 = new Float64Array(N), tick = (t: number): number => clamp(t + to!.late, 0, T - 1), away = (j: number): Float64Array => { e1.fill(0); if (to) { now.set(S.subarray(j * hold * RAW, (j * hold + 1) * RAW)); apart(now, to.S, tick(j * hold) * RAW, e1, 0); } return e1; };
    let P1 = new Float64Array(N * N), p1 = new Float64Array(N); away(many); for (let i = 0; i < N; i += 1) { P1[i * N + i] = cost(i); p1[i] = cost(i) * e1[i]; }
    for (let j = many - 1; j >= 0; j -= 1) {
      const a = A.subarray(j * N * N, (j + 1) * N * N), c = B.subarray(j * N * M, (j + 1) * N * M), PA = new Float64Array(N * N), PB = new Float64Array(N * M), Q = new Float64Array(M * M), G = new Float64Array(M * (N + 1)), W = N + 1;
      for (let i = 0; i < N; i += 1) for (let l = 0; l < N; l += 1) { const p = P1[i * N + l]; if (p === 0) continue; for (let m = 0; m < N; m += 1) PA[i * N + m] += p * a[l * N + m]; for (let m = 0; m < M; m += 1) PB[i * M + m] += p * c[l * M + m]; }
      for (let i = 0; i < M; i += 1) {
        for (let m = 0; m < M; m += 1) { let x = i === m ? price : 0; for (let l = 0; l < N; l += 1) x += c[l * M + i] * PB[l * M + m]; Q[i * M + m] = x; } for (let m = 0; m < N; m += 1) { let x = 0; for (let l = 0; l < N; l += 1) x += c[l * M + i] * PA[l * N + m]; G[i * W + m] = -x; }
        let x = 0; if (to) { let w = 0; for (let t = 0; t < hold; t += 1) w += (to.mine[(j * hold + t) * M + i] - to.U[tick(j * hold + t) * M + i]) / lot[i] / hold; x = price * w; for (let l = 0; l < N; l += 1) x += c[l * M + i] * p1[l]; } G[i * W + N] = -x;
      }
      const cross = new Float64Array(M * N); for (let i = 0; i < M; i += 1) for (let m = 0; m < N; m += 1) cross[i * N + m] = -G[i * W + m];
      solveAll(Q, G, M, W); for (let i = 0; i < M; i += 1) { for (let m = 0; m < N; m += 1) K[(j * M + i) * N + m] = G[i * W + m]; k1[j * M + i] = G[i * W + N]; }
      const C = new Float64Array(N * N), P2 = new Float64Array(N * N), P3 = new Float64Array(N * N), p2 = new Float64Array(N); for (let i = 0; i < N; i += 1) for (let m = 0; m < N; m += 1) { let x = a[i * N + m]; for (let l = 0; l < M; l += 1) x += c[i * M + l] * G[l * W + m]; C[i * N + m] = x; }
      for (let i = 0; i < N; i += 1) for (let e = 0; e < N; e += 1) { const p = P1[i * N + e]; if (p === 0) continue; for (let m = 0; m < N; m += 1) P2[i * N + m] += p * C[e * N + m]; }
      for (let l = 0; l < N; l += 1) for (let i = 0; i < N; i += 1) { const x = a[l * N + i]; if (x === 0) continue; for (let m = 0; m < N; m += 1) P3[i * N + m] += x * P2[l * N + m]; }
      if (to) { away(j); for (let i = 0; i < N; i += 1) { let x = FELT[i][2] * e1[i]; for (let l = 0; l < N; l += 1) x += a[l * N + i] * p1[l]; for (let l = 0; l < M; l += 1) x += cross[l * N + i] * G[l * W + N]; p2[i] = x; } }
      P1 = new Float64Array(N * N); p1 = p2; for (let i = 0; i < N; i += 1) { for (let m = 0; m < N; m += 1) P1[i * N + m] = (P3[i * N + m] + P3[m * N + i]) / 2; P1[i * N + i] += FELT[i][2]; }
    }
    return { K, k: k1 };
  };
  /** The answers K worked out anew around the movement as it goes now, for changes of a share `q` of the spread; which price is best, or whether the old answers are, is tried. */
  const learn = (P: Policy, q: number, around = still): Policy => {
    const from0 = rides, R = rule(P, around === still), { many, A, B } = R;
    /** What the rule says becomes of the whole spread at the flick (one sigma of what board and body are off, in small differences) at the top and 0.3, 0.6 and 1 s after it, and the most that is asked for it, in shares of a lot. */
    const starts = [0, 1, 2].map((i) => { const z = around.z.slice(); z[i] += 0.2; begin({ z, late: around.late }); feel(run, now, 0); apart(now, S, 0, dx, 0); return Array.from(dx, (x) => (x / 0.2) * 0.58); });
    const grow = (K?: Float64Array): number[] => { let X = starts, ask = 0; const out: number[] = [], marks = [0, 18, 36, 60].map((k) => Math.floor((top + k) / hold)); for (let j = 0; j < many; j += 1) { if (marks.includes(j)) out.push(r(Math.sqrt(X.reduce((a, x) => a + x.slice(0, FIRM).reduce((c, y) => c + y * y, 0), 0) / FIRM), 1));
      X = X.map((x) => { const u = Array.from({ length: M }, (_, i) => { let y = 0; if (K) for (let l = 0; l < N; l += 1) y += K[(j * M + i) * N + l] * x[l]; ask = Math.max(ask, Math.abs(y)); return y; }); return Array.from({ length: N }, (_, i) => { let y = 0; for (let l = 0; l < N; l += 1) y += A[(j * N + i) * N + l] * x[l]; for (let l = 0; l < M; l += 1) y += B[(j * N + i) * M + l] * u[l]; return y; }); }); } return [...out, r(ask, 1)]; };
    const trial = trialOf(q, around), with1 = (R1: Rule, name: string): { price: number; name: string; P: Policy; worth: number }[] => (L.prices as number[]).map((x) => { const P1: Policy = { ...P, K: answers(R1, x, P.end).K, A: R1.A, B: R1.B }; return { price: x, name, P: P1, worth: mean(P1, trial) }; });
    const tried = [{ price: 0, name: '', P, worth: mean(P, trial) }, ...with1(R, '')]; const best = tried.reduce((x, y) => (y.worth > x.worth ? y : x));
    say(`  the whole spread by the rule, at the top, 0.3, 0.6, 1 s and the most asked: alone ${grow().join(' ')}, with the answers ${grow(best.P.K).join(' ')}; prices ${tried.map((o) => `${o.name}${o.price}: ${r(o.worth, 3)}`).join(', ')}; ${rides - from0} rides, ${minutes()} min`);
    return best.P;
  };
  /** What every ride lately showed: how it was at the beginning and the end of a stretch, and what was asked (in lots), by the movement's moment at the beginning. */
  interface Seen { p: number; a: Float64Array; b: Float64Array; u: Float64Array; ride: number; e?: number[] }
  const memory: Seen[][] = Array.from({ length: J + 1 }, () => []); let small: Rule | undefined;
  const noting = (P: Policy): ((phase: number) => void) => { let last: { p: number; a: Float64Array; u: Float64Array; e?: number[] } | undefined; const ride = rides; return (p) => {
    const a = new Float64Array(RAW); feel(run, a, 0); if (last && p - last.p === hold) { const list = memory[Math.min(J, Math.max(0, Math.floor((last.p + shift0) / hold)))]; list.push({ ...last, p: last.p + shift0, b: a, ride }); if (list.length > L.keep) list.shift(); }
    if (p + hold > T) { last = undefined; return; } const u = new Float64Array(M); for (let i = 0; i < M; i += 1) u[i] = (P.U[p * M + i] + more[i]) / lot[i]; last = { p, a, u, e: job.dump ? round() : undefined };
  }; };
  /** What is not in `FELT`, for finding out whether something is missing there (`dump`): the water's upright and flow in the board's own frame, how deep and how wet the board is, how high on the wave, how far ahead of the crest and from the foam. */
  const round = (): number[] => { const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample), inv = back0.copy(board.orientation).conjugate(), up = v.set(w.normalX, w.normalY, w.normalZ).applyQuaternion(inv).toArray(), flow = v.set(w.flowX, w.flowY, w.flowZ).applyQuaternion(inv).toArray(); return [...up, ...flow, (w.surfaceY - c.y) / Math.max(0.05, w.normalY), board.wettedArea, run.highOf(c.x, c.y), run.ahead, run.along]; };
  /**
   * The answers from whole rides. What became of what was off and of what was asked, over all rides lately, is fitted by one line a stretch (with a constant, for what goes wrong on the average), near to what small changes gave (`small`) where the rides say
   * little; the linear quadratic regulator makes numbers and answers of it, at several prices; the best of them on `L.rides` new changes of a share `q` of the spread is taken, or what there was. All those rides are remembered, some of them pushed at random.
   */
  const guide = (P: Policy, q: number, cycle: number, around = still, short = 0, pull = 0): { P: Policy; rows: Any[] } => {
    const set: Draw[] = [around, ...(around === still ? some(L.rides - 1, q, dice) : some(L.rides - 1, q, dice).map((o) => ({ z: o.z.map((x, i) => clamp(x + around.z[i], -1.2, 1.2)), late: around.late })))], W = N + M + 1; small ??= rule(P, true); const many = Math.min(small.many, Math.floor((short || P.end) / hold));
    const ride = (P1: Policy, shake = false): Any[] => set.map((draw) => { let push: Float64Array | undefined; if (shake) { push = new Float64Array((T + 300) * M); for (let j = 0; j < T; j += 1) for (let i = 0; i < M; i += 1) push[j * M + i] = j % 2 ? push[(j - 1) * M + i] : L.shake * gauss(); } return short ? until1(draw, P1, short, push) : go(draw, P1, false, undefined, undefined, { push, note: noting(P1) }); });
    const value = (rows: Any[], P1 = P): number => (pull ? 1 - goal.room * crowd(P1) : 1) * (short ? -rows.reduce((x, o) => x + o.off, 0) / rows.length : rows.reduce((x, o, i) => x + (i ? 1 : 2) * worth(o), 0) / (rows.length + 1)); const now0 = ride(P); ride(P, true);
    // One line for every stretch: what is off at its end = A off + B asked + c.
    const X: { x: Float64Array; y: Float64Array; w: number; quarter: number }[][] = Array.from({ length: J + 1 }, () => []);
    for (const list of memory) for (const o of list) {
      const p = o.p - shift0, j = Math.floor(p / hold); if (p < 0 || j >= many || p + hold > T) continue; const x = new Float64Array(W), y = new Float64Array(N); apart(o.a, S, p * RAW, x, 0); apart(o.b, S, (p + hold) * RAW, y, 0); for (let i = 0; i < M; i += 1) x[N + i] = o.u[i] - me0.U[p * M + i] / lot[i]; x[W - 1] = 1; let far = 0, to2 = 0; for (let i = 0; i < FIRM; i += 1) { far += x[i] * x[i]; to2 += y[i] * y[i]; }
      if (far <= 25 * FIRM && to2 <= 64 * FIRM) X[j].push({ x, y, w: 1 / (1 + far / FIRM / 16), quarter: o.ride % 4 });
    }
    const fit = (tie: number, leave: number): Rule & { c: Float64Array } => {
      const A = small!.A.slice(), B = small!.B.slice(), c = new Float64Array(J * N);
      for (let j = 0; j < many; j += 1) {
        const list = X[j].filter((o) => o.quarter !== leave); if (list.length < 6) continue; const XX = new Float64Array(W * W), XY = new Float64Array(W * N);
        for (const { x, y, w } of list) { for (let i = 0; i < N; i += 1) { let miss = y[i]; for (let l = 0; l < N; l += 1) miss -= small!.A[(j * N + i) * N + l] * x[l]; for (let l = 0; l < M; l += 1) miss -= small!.B[(j * N + i) * M + l] * x[N + l]; for (let l = 0; l < W; l += 1) XY[l * N + i] += w * x[l] * miss; } for (let i = 0; i < W; i += 1) { const xw = w * x[i]; if (xw !== 0) for (let l = 0; l < W; l += 1) XX[i * W + l] += xw * x[l]; } }
        for (let i = 0; i < W; i += 1) XX[i * W + i] += i < N ? tie : i < N + M ? 0.04 * tie : 1; solveAll(XX, XY, W, N);
        for (let i = 0; i < N; i += 1) { for (let l = 0; l < N; l += 1) A[(j * N + i) * N + l] += XY[l * N + i]; for (let l = 0; l < M; l += 1) B[(j * N + i) * M + l] += XY[(N + l) * N + i]; c[j * N + i] = XY[(W - 1) * N + i]; }
      } return { many, A, B, c };
    };
    const missed = (R: Rule & { c?: Float64Array }): number[] => { const out = new Array<number>(6).fill(0), of = new Array<number>(6).fill(0); X.forEach((list, j) => { const six = Math.min(5, Math.floor((6 * j) / many)); for (const { x, y, w, quarter } of list) if (quarter === 0) for (let i = 0; i < FIRM; i += 1) { let g = R.c ? R.c[j * N + i] : 0; for (let l = 0; l < N; l += 1) g += R.A[(j * N + i) * N + l] * x[l]; for (let l = 0; l < M; l += 1) g += R.B[(j * N + i) * M + l] * x[N + l]; out[six] += w * (y[i] - g) ** 2; of[six] += w * (y[i] - x[i]) ** 2; } }); return out.map((x, i) => (of[i] ? 100 * Math.sqrt(x / of[i]) : 0)); };
    const ties = [3, 30, 300].map((tie) => { const m = missed(fit(tie, 0)); return { tie, m, sum: m.reduce((x, y) => x + Math.min(200, y), 0) }; }).reduce((x, y) => (y.sum < x.sum ? y : x)), R = fit(ties.tie, -1);
    // From the end backwards: numbers k and answers K together.
    // `pull`: at the same time the numbers are drawn away from their limits, to half of them, as far as the landing allows.
    const most = [0.3, 1.4, 99, 0.28, 1.5], make = (price1: number, part1: number, pull1 = pull): Policy => {
      const last = homes.reduce((x: Home | undefined, h) => (!x || Math.abs(h.tick - P.end) < Math.abs(x.tick - P.end) ? h : x), undefined), K = short && P.K ? P.K.slice() : new Float64Array(J * M * N), U = P.U.slice(); let V = new Float64Array(N * N), v1 = new Float64Array(N); for (let i = 0; i < N; i += 1) V[i * N + i] = short ? 10 * Math.max(0.1, FELT[i][2]) : Math.max(10 * FELT[i][2], last && i < FIRM ? 10 / last.ok[i] ** 2 : 0);
      for (let j = many - 1; j >= 0; j -= 1) {
        const a = R.A.subarray(j * N * N, (j + 1) * N * N), b1 = R.B.subarray(j * N * M, (j + 1) * N * M), c = R.c.subarray(j * N, (j + 1) * N), VA = new Float64Array(N * N), VB = new Float64Array(N * M), e = new Float64Array(N), H = new Float64Array(M * M), G = new Float64Array(M * (N + 1));
        for (let i = 0; i < N; i += 1) { e[i] = v1[i]; for (let l = 0; l < N; l += 1) { const p = V[i * N + l]; if (p === 0) continue; e[i] += p * c[l]; for (let m = 0; m < N; m += 1) VA[i * N + m] += p * a[l * N + m]; for (let m = 0; m < M; m += 1) VB[i * M + m] += p * b1[l * M + m]; } }
        for (let i = 0; i < M; i += 1) { for (let m = 0; m < M; m += 1) { let x = i === m ? price1 : 0; for (let l = 0; l < N; l += 1) x += b1[l * M + i] * VB[l * M + m]; H[i * M + m] = x; } for (let m = 0; m < N; m += 1) { let x = 0; for (let l = 0; l < N; l += 1) x += b1[l * M + i] * VA[l * N + m]; G[i * (N + 1) + m] = -x; } let x = 0; for (let l = 0; l < N; l += 1) x += b1[l * M + i] * e[l]; G[i * (N + 1) + N] = -x; }
        const H2 = H.slice(), g2 = new Float64Array(M); if (pull1) for (let i = 0; i < M; i += 1) { let d = 0; for (let t = 0; t < hold; t += 1) { const u = me0.U[(j * hold + t) * M + i]; d += (clamp(u, -most[i] / 2, most[i] / 2) - u) / lot[i] / hold; } H2[i * M + i] += pull1; g2[i] = G[i * (N + 1) + N] + pull1 * d; }
        solveAll(H, G, M, N + 1); if (pull1) { solveAll(H2, g2, M, 1); for (let i = 0; i < M; i += 1) G[i * (N + 1) + N] = g2[i]; } const V2 = new Float64Array(N * N), v2 = new Float64Array(N), C = a.slice(), f = new Float64Array(N);
        for (let i = 0; i < N; i += 1) { f[i] = e[i]; for (let l = 0; l < M; l += 1) { const g = b1[i * M + l]; if (g !== 0) for (let m = 0; m < N; m += 1) C[i * N + m] += g * G[l * (N + 1) + m]; f[i] += VB[i * M + l] * G[l * (N + 1) + N]; } }
        for (let i = 0; i < N; i += 1) for (let l = 0; l < N; l += 1) { const g = VA[l * N + i]; if (g !== 0) for (let m = 0; m < N; m += 1) V2[i * N + m] += g * C[l * N + m]; }
        for (let i = 0; i < N; i += 1) { let x = 0; for (let l = 0; l < N; l += 1) x += a[l * N + i] * f[l]; v2[i] = x; }
        if (pull1) for (let l = 0; l < M; l += 1) { let x = price1 * G[l * (N + 1) + N]; for (let m = 0; m < N; m += 1) x += b1[m * M + l] * f[m]; for (let i = 0; i < N; i += 1) v2[i] += G[l * (N + 1) + i] * x; }
        V = new Float64Array(N * N); for (let i = 0; i < N; i += 1) { for (let m = 0; m < N; m += 1) V[i * N + m] = (V2[i * N + m] + V2[m * N + i]) / 2; V[i * N + i] += FELT[i][2]; } v1 = v2;
        for (let i = 0; i < M; i += 1) { for (let m = 0; m < N; m += 1) K[(j * M + i) * N + m] = part1 * G[i * (N + 1) + m] + (1 - part1) * (P.K?.[(j * M + i) * N + m] ?? 0); for (let t = 0; t < hold; t += 1) { const at = (j * hold + t) * M + i; U[at] = part1 * clamp(me0.U[at] + G[i * (N + 1) + N] * lot[i], low[i], high[i]) + (1 - part1) * P.U[at]; } }
      }
      return { ...P, U, K, A: R.A, B: R.B };
    };
    const tried = [{ name: 'as it was', P, rows: now0, worth: value(now0) }, ...(L.prices as number[]).map((x) => { const P1 = make(x, 1), rows = ride(P1); return { name: `${x}`, P: P1, rows, worth: value(rows, P1) }; })], first = tried.slice(1).reduce((x, y) => (y.worth > x.worth ? y : x)); { const P1 = make(Number(first.name), 0.5), rows = ride(P1); tried.push({ name: `half ${first.name}`, P: P1, rows, worth: value(rows, P1) }); if (pull) for (const part2 of [0.1, 3]) { const P2 = make(Number(first.name), 1, pull * part2), rows2 = ride(P2); tried.push({ name: `pull x ${part2}`, P: P2, rows: rows2, worth: value(rows2, P2) }); } }
    // The start the course is made for has to land, where any of them lands it.
    const sure = tried.filter((o) => o.rows[0].fine), best = (sure.length ? sure : tried).reduce((x, y) => (y.worth > x.worth ? y : x));
    if ((cycle < 4 || cycle % 5 === 1)) say(`  by whole rides (${X.filter((_, j) => j % Math.max(1, Math.floor(many / 6)) === 0 && j < many).map((l) => l.length).join(' ')} left by sixths): small changes miss ${missed(small).map((x) => r(x, 0)).join(' ')} %, the line (tie ${ties.tie}) ${ties.m.map((x) => r(x, 0)).join(' ')} %; ${tried.map((o) => `${o.name}: ${r(o.worth, 3)}`).join(', ')}`);
    return { P: best.P, rows: best.rows };
  };
  /** One ride only until its own moment is `at` ticks after the course's beginning: how far off the course it is there (`off`, in small differences, all that is felt of board and body). */
  const until1 = (draw: Draw, P: Policy, at: number, push?: Float64Array, note = true): Any => {
    begin(draw); let phase1 = 0; rides += 1; move(P, 0, { to: at + 40, push, note: note ? noting(P) : undefined, each: (_, phase) => { phase1 = phase + 1; return phase1 >= at; } }); const lost = state.fell !== undefined || phase1 < at; if (lost) return { off: 9, fine: false, lost };
    feel(run, here, 0); apart(here, S, at * RAW, off, 0); let c = 0; for (let i = 0; i < FIRM; i += 1) c += off[i] * off[i]; const o = Math.sqrt(c / FIRM); return { off: o, fine: o < 1, lost, alive: 0, round: 0 };
  };
  // The numbers' points: one in every tenth of a second, from `coarse` s after the flick on every second one.
  const spots = [0]; while (spots[spots.length - 1] < T - 1) { const i = spots[spots.length - 1]; spots.push(Math.min(T - 1, i + (i * STEP >= I.coarse - 1e-6 ? 12 : 6))); }
  const points = spots.length, thirds = [24, 60], size = points * M + 3 * M + 2;
  const changed = (P: Policy, x: ArrayLike<number>): Policy => {
    const U = new Float64Array(T * M), K = P.K ? new Float64Array(P.K.length) : undefined;
    for (let i = 0; i < M; i += 1) { let j = 0; const reach = limit[PARTS[i]][3]; for (let k = 0; k < T; k += 1) { while (j < points - 2 && spots[j + 1] <= k) j += 1; const f = clamp((k - spots[j]) / (spots[j + 1] - spots[j]), 0, 1), a = (x[i * points + j] - 0.5) * 2 * reach, c = (x[i * points + j + 1] - 0.5) * 2 * reach; U[k * M + i] = clamp(P.U[k * M + i] + a + (c - a) * f, low[i], high[i]); } }
    if (K) for (let j = 0; j < J; j += 1) { const third = j * hold < thirds[0] ? 0 : j * hold < thirds[1] ? 1 : 2; for (let i = 0; i < M; i += 1) { const m = 4 ** ((x[points * M + i * 3 + third] - 0.5) * 2); for (let l = 0; l < N; l += 1) K[(j * M + i) * N + l] = P.K![(j * M + i) * N + l] * m; } }
    return { U, K, A: P.A, B: P.B, feet: P.feet * 2 ** ((x[size - 2] - 0.5) * 2), end: Math.round(clamp(P.end + (x[size - 1] - 0.5) * 2 * I.end, top + 18, T)) };
  };
  const like = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (__, j) => (i === j ? 1 : i < points * M && j < points * M && Math.floor(i / points) === Math.floor(j / points) ? 0.98 * Math.exp(-0.5 * (((spots[i % points] - spots[j % points]) * STEP) / I.smooth) ** 2) : 0)));
  const pack = (P: Policy): Any => ({ U: Array.from(P.U, (x) => r(x, 5)), K: P.K ? Array.from(P.K, (x) => r(x, 3)) : undefined, A: delay && P.A ? Array.from(P.A, (x) => r(x, 3)) : undefined, B: delay && P.B ? Array.from(P.B, (x) => r(x, 3)) : undefined, feet: r(P.feet, 5), end: P.end, S: Array.from(S, (x) => r(x, 4)) }); let wide = I.wide as number;
  /** The numbers, the strength of the answers, the feet's gain and the end moved together; every try rides the unchanged start and new changes, half of them half as large. */
  const improve = (P: Policy, rounds: number, q: number, few = false): Policy => {
    // `few`: the numbers stay, only the strength of the answers, the feet's gain and the end move.
    const trial = trialOf(q), whole = (x: ArrayLike<number>): number[] => (few ? [...new Array<number>(points * M).fill(0.5), ...Array.from(x)] : Array.from(x)), dims = few ? size - points * M : size, like1 = few ? undefined : like; let calls = 0, set: Draw[] = [], best = mean(P, trial), bestP = P; const was1 = best;
    climb((x) => { if (calls % I.many === 0) set = [still, ...some(Math.ceil((I.draws - 1) / 2), q, dice), ...some(Math.floor((I.draws - 1) / 2), q / 2, dice)]; calls += 1; return mean(changed(P, whole(x)), set); },
      new Array<number>(dims).fill(0.5), few ? 0.12 : wide, few ? 12 : I.many, rounds, dice, like1, (middle, now1, round) => { if (round % 5 === 0) { const P1 = changed(P, whole(middle)), w = mean(P1, trial); if (w > best) { best = w; bestP = P1; } } if (!few) wide = clamp(1.2 * now1, 0.02, 0.08); return clock0() > until; });
    say(`  numbers moved: ${r(was1, 3)} to ${r(best, 3)} on the starts kept for the choice, spread x ${r(q)}, steps of ${r(wide, 3)}`); return bestP;
  };
  /** The unchanged start's whole ride as one plan, tick by tick: the numbers as found until the flick, then the movement's own as they were sent, and Compress held after its end. A ride of its own, for whatever begins from one. */
  const wholeOf = (P: Policy): FaceSpec => {
    const n0 = Math.round(was.from / STEP), n1 = Math.round(F / STEP), plan: BodyPlan = { from: was.from, every: STEP, till: r(F + P.end * STEP, 5), catch: P.feet, ...(job.compress === false ? {} : { on: { from: 0, every: 100, legs: [1, 1] } }) };
    PARTS.forEach((p, i) => { plan[p] = Array.from({ length: n1 - n0 + P.end + 1 }, (_, k) => { const n = n0 + k; return r(n <= n1 ? (valueAt(was[p], was, n * STEP) ?? 0) : P.U[(n - n1 - 1) * M + i], 5); }); });
    return { ...base, trials: { ...base.trials, body: plan } } as FaceSpec;
  };
  if (before) { const o = before.policy; me = { U: Float64Array.from(o.U as number[]), K: o.K ? Float64Array.from(o.K as number[]) : undefined, A: o.A ? Float64Array.from(o.A as number[]) : undefined, B: o.B ? Float64Array.from(o.B as number[]) : undefined, feet: o.feet, end: o.end ?? T }; S = Float64Array.from(o.S as number[]); }
  me = rebase(me, before ? undefined : false); if (job.probe) rule(me, true); me = land(me, !before);
  if (!homes.length && job.home) {
    // The landings of another ride, by the time of its own plan.
    const { spec } = rideOf(job.home), other = bench(bare(spec, job.options), stay), plan = spec.trials.body as BodyPlan, at: Place[] = []; other.held.plan = plan; for (let k = 1; k <= Math.round(plan.till! / STEP) && other.state.fell === undefined; k += 1) { other.run.step(); if (k * STEP > F + (top + 24) * STEP && k % 6 === 0) at.push(other.now(k)); }
    const o = landings(other, at, 3); homes = o.homes; say(`  landings of the other ride: ${o.held.map((k) => r(k * STEP)).join(' ')} s`);
  }
  if (delay && me.K && !me.A) { const { A, B } = rule(me, true); me = { ...me, A, B }; }
  if (job.trace) {
    // `trace: { rides, q, from, to }`: rides of the movement as it is in which board and body come apart suddenly (more than 1.2 m/s across in a twentieth of a second) between two moments (s from the highest nose), tick by tick.
    const O = { rides: 60, q: 0.2, from: -0.1, to: 0.25, show: 4, ...job.trace }; let shown = 0, snaps = 0; const dice1 = drawn(31);
    for (const draw of [still, ...some(O.rides, O.q, dice1)]) { const list: { t: number; vx: number; w: number; words: string }[] = [], o = go(draw, me, false, undefined, undefined, { }); begin(draw);
      move(me, 0, { to: top + 24, each: (k) => { feel(run, now, 0); const c = rider.contact, h = rider.human.state, f = c?.force ? Math.hypot(c.force.x, c.force.y, c.force.z) / (rider.mass * 9.81) : 0; list.push({ t: (k + 1 - top) * STEP, vx: side * now[10], w: side * now[6], words: `${r((k + 1 - top) * STEP).toFixed(2).padStart(6)} s: board rolls ${r(side * now[6], 1).toFixed(1).padStart(6)} rad/s, body across ${r(side * now[7]).toFixed(2)} m, ${r(side * now[10], 1).toFixed(1).padStart(5)} m/s; weight ${r(f).toFixed(2)}, pressed at ${r(side * (c?.centreOfPressure?.x ?? 0)).toFixed(3)}, capture ${r(side * h.across).toFixed(2)}, limit ${rider.limit}, grip used ${r(rider.frictionUsed).toFixed(2)}, wet ${r(board.wettedArea, 3).toFixed(3)}, asked ${r(rider.predictor.raw?.[0] ?? 0, 3)}, ankle ${r(side * (rider.human.roll ?? rider.human.rollRest ?? 0), 3)}` }); } });
      const at = list.findIndex((x, i) => i > 3 && x.t >= O.from && x.t <= O.to && Math.abs(x.vx - list[i - 3].vx) > 1.2); if (draw === still || (at > 0 && shown < O.show)) { if (draw !== still) shown += 1; say(`  start ${draw.z.map((x) => r(x)).join(' ')}: nose ${o.nose}, round ${o.round}, up ${o.alive}`); const a = draw === still ? Math.max(0, Math.round(O.from / STEP) + top) : at - 7; for (const x of list.slice(Math.max(0, a), a + (draw === still ? 22 : 13))) say(`    ${x.words}`); } if (at > 0) snaps += 1; }
    say(`  ${snaps} of ${O.rides + 1} rides come apart like that`); process.exit(0);
  }
  if (job.axes) {
    // `axes: [shares]`: how far off a start may be in one thing alone (speed, way, foam; the flick by itself): up and round for each share of the spread.
    const list = Array.isArray(job.axes) ? (job.axes as number[]) : [-1, -0.75, -0.5, -0.25, 0.25, 0.5, 0.75, 1]; for (const [i, name] of ['speed', 'way', 'foam'].entries()) say(`  ${name.padEnd(6)} ${list.map((x) => { const z = [0, 0, 0]; z[i] = x; const o = go({ z, late: lead0 }, me); return `${x}: ${o.round} deg, up ${o.alive}${o.fine ? ' *' : ''}`; }).join(' | ')}`);
    say(`  flick  ${lates.map((d) => { const o = go({ z: [0, 0, 0], late: d }, me); return `${r(d - lead0)}: ${o.round} deg, up ${o.alive}${o.fine ? ' *' : ''}`; }).join(' | ')}`);
    if (job.how) {
      // `how: { q, rides, ends: [s after the highest nose] }`: how the rides that do not land come to an end, with the hand-over as it is and at other moments.
      const O = { q: 0.35, rides: 60, ends: [], ...job.how }, set = some(O.rides, O.q, drawn(4243)); for (const e of [undefined, ...(O.ends as number[])]) { const P1 = e === undefined ? me : { ...me, end: Math.min(T, top + Math.round(e / STEP)) }, rows = set.map((draw) => go(draw, P1, true)), bad = rows.filter((o) => !o.fine);
        say(`  spread x ${O.q}, back to the balance at ${r((P1.end - top) * STEP)} s: ${rows.length - bad.length} of ${rows.length} land; the others: ${bad.filter((o) => o.round < good.round).length} without the round; up ${bad.map((o) => o.alive).sort((x, y) => x - y).map((x) => r(x, 1)).join(' ')}; ${Object.entries(bad.reduce((a, o) => ({ ...a, [o.fell]: (a[o.fell] ?? 0) + 1 }), {} as Record<string, number>)).map(([k, n]) => `${k} ${n}`).join(', ')}`);
        if (e === undefined) for (const [name, list] of [['land', rows.filter((o) => o.fine)], ['do not', bad]] as [string, Any[]][]) { const m = list.filter((o) => o.light), mid = new Float64Array(N); if (m.length < 3) continue; for (const o of m) { apart(o.light, m[0].light, 0, mid, 0); } const all = m.map((o) => { const d = new Float64Array(N); apart(o.light, S.subarray((top + 21) * RAW, (top + 22) * RAW), 0, d, 0); return d; }); say(`    as the weight goes, off from the course (middle, one sigma), those that ${name}: ${FELT.slice(0, FIRM).map(([n1], i) => { const a = all.reduce((x, d) => x + d[i], 0) / all.length; return `${n1} ${r(a, 1)} (${r(Math.sqrt(all.reduce((x, d) => x + (d[i] - a) ** 2, 0) / all.length), 1)})`; }).join(', ')}`); }
      } process.exit(0);
    }
    for (const q1 of [0.15, 0.3, 0.45, 0.6, 0.8, 1]) { const rows = some(30, q1, drawn(4242)).map((draw) => go(draw, me)); say(`  spread x ${q1}: ${rows.filter((o) => o.fine).length} of 30 round and up, ${rows.filter((o) => o.round >= good.round).length} round, ${rows.filter((o) => o.alive >= good.up).length} up`); } process.exit(0);
  }
  const found = count(me, tests, 'as found', false); let best = count(me, check, 'check 0').worth as number, bestP = me, bestS = S, q = job.q ?? before?.q ?? 0.15;
  if (job.alone) {
    // `alone: { minutes, wide, many, shakes }`: first only the unchanged start (with `shakes` tiny changes beside it), numbers alone, for whoever comes with a ride that does not land yet: toward a state from which the balance has the surfer back.
    const O = { minutes: 10, wide: 0.07, many: 22, shakes: 0, q: 0.05, ...job.alone }, over = clock0() + O.minutes * 60000, from = { ...me, K: undefined } as Policy, set: Draw[] = [still, ...some(O.shakes, O.q, dice)]; let most = mean(from, set), got = from, tries = 0; const zero2 = go(still, from);
    say(`  alone, as found: worth ${r(most, 3)}, nose ${zero2.nose}, round ${zero2.round}, up ${zero2.alive}, home ${zero2.home}, least ${zero2.least}`);
    climb((x) => { const P1 = changed(from, x), w = mean(P1, set); tries += 1; if (w > most) { most = w; got = P1; } return w; }, new Array<number>(size).fill(0.5), O.wide, O.many, 9999, dice, like, (middle, now1, round) => {
      const done1 = clock0() > over; if (done1 || round % 15 === 0) { const o = go(still, got), m = go(still, changed(from, middle)); say(`  alone, round ${round}, ${tries} tries, ${minutes()} min, steps ${r(now1, 3)}: the best ${r(most, 3)}: nose ${o.nose}, round ${o.round}, up ${o.alive}, home ${o.home}, least ${o.least}, thin ${o.thin} | the middle: nose ${m.nose}, round ${m.round}, up ${m.alive}, home ${m.home}, least ${m.least}`); write({ mid: wholeOf(got), free: { ...o, light: undefined, land: undefined }, round }); } return done1; });
    me = rebase(got, false); me = land(me, false); bestP = me; bestS = S;
  }
  // `end` (s after the highest nose): the balance gets the surfer back there, whatever the landings say.
  if (job.end !== undefined) me = { ...me, end: Math.min(T, top + Math.round(job.end / STEP)) };
  /**
   * `arrive: { at }` (s after the course's beginning): how much of a spread put in where the course begins is left at the flick, `at` s later. For the tests' starts with the full spread: how far off the middle of the course board and body are there, with the movement as it is, with
   * the feet's rule alone, and, to hold it against, how far off the same spread is when it is put in at the flick itself.
   */
  const arrive = (P: Policy, name: string, at: number, q1 = 1): void => {
    const set = tests.filter((o) => o.late === late[0]).slice(0, 30).map((o) => ({ z: o.z.map((x) => x * q1), late: o.late }));
    const look = (): number[] => { const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample), x = board.velocity.x - w.flowX, y = board.velocity.y - w.flowY, z = board.velocity.z - w.flowZ; v.set(0, 0, 1).applyQuaternion(board.orientation); return [Math.hypot(x, y, z), (Math.atan2(x * side, z) * 180) / Math.PI, run.along, run.highOf(c.x, c.y), (Math.asin(clamp(v.y, -1, 1)) * 180) / Math.PI, (Math.atan2(v.x * side, v.z) * 180) / Math.PI]; };
    until1(still, P, at, undefined, false); const mid = look(), place = b.now(); feel(run, now, 0); const mid1 = now.slice();
    const row = (one: (draw: Draw) => boolean): string => { const list = set.map((draw) => { const lost = one(draw), o = look(); feel(run, here, 0); apart(here, mid1, 0, off, 0); let c = 0; for (let i = 0; i < FIRM; i += 1) c += off[i] * off[i]; return { lost, look: o, off: Math.sqrt(c / FIRM) }; }), ok = list.filter((o) => !o.lost), size1 = (i: number): number => Math.sqrt(ok.reduce((x, o) => x + (i === 0 ? (100 * (o.look[0] - mid[0])) / mid[0] : o.look[i] - mid[i]) ** 2, 0) / Math.max(1, ok.length));
      return `speed ${r(size1(0), 1)} %, way ${r(size1(1), 1)} deg, nose's way ${r(size1(5), 1)} deg, nose up ${r(size1(4), 1)} deg, along the wave ${r(size1(2))} m, height ${r(size1(3))} of the wave, all that is felt ${r(ok.reduce((x, o) => x + o.off, 0) / Math.max(1, ok.length), 2)} small differences; ${list.length - ok.length} of ${list.length} down before`; };
    say(`  ${name}: the full spread x ${q1} put in ${r(at * STEP)} s before the flick, what is left at the flick (one sigma of ${set.length} starts, off the unchanged ride: ${r(mid[0], 1)} m/s through the water, height ${r(mid[3])}):`);
    say(`    with its answers: ${row((draw) => until1(draw, P, at, undefined, false).lost)}`); say(`    the feet's rule alone: ${row((draw) => until1(draw, { U: P.U, feet: P.feet, end: P.end }, at, undefined, false).lost)}`);
    say(`    the same spread put in at the flick itself: ${row((draw) => { b.back(place); face.foam = foam - vary.foam * draw.z[2]; change(draw); return false; })}`);
  };
  /**
   * `speeds: { at: [m/s], q: [shares] }`: the moment of the turn told by the speed and not by the clock. The spread is put in at the course's beginning; for each speed: how far the starts lie apart at the moment their way through the water gets slower than that, and what
   * becomes of the movement when it waits for that moment (`gate`). Then the same ride arriving faster, and how fast it is on its way there.
   */
  const speeds = (P: Policy): void => {
    const O = { at: [6.6, 6.4, 6.2, 5.8, 4.7, 4], q: [1], tilts: [] as number[], starts: 30, ...job.speeds }, D = 180 / Math.PI, set = tests.filter((o) => o.late === late[0]).slice(0, O.starts), up = (o: number[]): number => (Math.asin(clamp(o[1], -1, 1)) * D), angle = (a: number[], b1: number[]): number => Math.acos(clamp(a[0] * b1[0] + a[1] * b1[1] + a[2] * b1[2], -1, 1)) * D;
    interface Look { t: number; fast: number; high: number; along: number; vy: number; nose: number[]; way: number[]; flat: number }
    const look = (k: number): Look => { const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample), a = [board.velocity.x - w.flowX, board.velocity.y - w.flowY, board.velocity.z - w.flowZ], f = Math.hypot(...a); v.set(0, 0, 1).applyQuaternion(board.orientation); return { t: k * STEP, fast: f, high: run.highOf(c.x, c.y), along: run.along, vy: rider.velocity.y, nose: v.toArray(), way: a.map((x) => x / Math.max(0.1, f)), flat: (Math.atan2(v.x * side, v.z) * D) }; };
    const path = (draw: Draw, P1: Policy): Look[] => { begin(draw); const list = [look(0)]; move(P1, 0, { to: top + 40, each: (k) => { list.push(look(k + 1)); } }); return list; }, first = (list: Look[], speed: number): Look | undefined => list.find((o) => o.fast < speed);
    begin(still); const zero1 = path(still, P); say(`  the ride itself, s after ${r(F)} s | m/s through the water, height, m/s up, nose up: ${zero1.filter((_, k) => k % 12 === 0).map((o) => `${r(o.t, 1)} | ${r(o.fast, 1)} ${r(o.high)} ${r(o.vy, 1)} ${r(up(o.nose), 0)}`).join('; ')}; highest nose at ${r(top * STEP)}`);
    if (O.tilts.length) {
      // The moment by the speed and the nose's height together: for each share of the nose's height how many come round and land.
      for (const q1 of O.q as number[]) for (const speed of O.at as number[]) {
        const tick = Math.round((first(zero1, speed)?.t ?? 0) / STEP); if (!tick) continue; const words: string[] = [];
        for (const tilt of O.tilts) { gate = { tick, speed: tilt ? pace(S, tick * RAW, tilt) : speed, tilt }; const rows = set.map((o) => go({ z: o.z.map((x) => x * q1), late: o.late }, P)), zero2 = go(still, P); words.push(`${tilt}: ${rows.filter((o) => o.round >= good.round).length}/${rows.filter((o) => o.fine).length}${zero2.round >= good.round ? '' : ' (not the ride itself)'}`); write({ tilt, speeds: speed, q: q1, rows: rows.map((o, i) => [...set[i].z.map((x) => r(x * q1)), o.nose, o.high, o.round, o.alive, o.airy, o.least, o.fine ? 1 : 0]) }); }
        say(`  spread x ${q1}, the moment of ${speed} m/s (${r((tick - top) * STEP)} s from the top); share of the nose's height: round/land of ${set.length}: ${words.join(' | ')}; ${minutes()} min`);
      }
      gate = undefined; return;
    }
    const bare1: Policy = { U: P.U, feet: P.feet, end: P.end };
    for (const [name, P1] of [["the feet's rule alone", bare1], ['with its answers', P]] as [string, Policy][]) {
      const all = set.map((draw) => path(draw, P1)); say(`  ${name}, the full spread put in at the beginning, ${set.length} starts:`);
      const row = (text: string, pick: (list: Look[]) => Look | undefined): void => { const mid = pick(zero1); if (!mid) return; const ok = all.map(pick).filter(Boolean) as Look[], sd = (f: (o: Look) => number): number => Math.sqrt(ok.reduce((a, o) => a + (f(o) - f(mid)) ** 2, 0) / Math.max(1, ok.length));
        say(`    ${text} (${r(mid.t - top * STEP)} s from the top, height ${r(mid.high)}, ${r(mid.vy, 1)} m/s up): ${ok.length} of ${all.length} get there; off by (one sigma) time ${r(sd((o) => o.t))} s, speed ${r((100 * sd((o) => o.fast)) / mid.fast, 1)} %, height ${r(sd((o) => o.high))}, along the wave ${r(sd((o) => o.along))} m, speed up ${r(sd((o) => o.vy), 1)} m/s, nose up ${r(sd((o) => up(o.nose)), 1)} deg, nose in all ${r(sd((o) => angle(o.nose, mid.nose)), 1)} deg, way in all ${r(sd((o) => angle(o.way, mid.way)), 1)} deg`); };
      row("the clock's moment of the flick", (list) => list[Math.round(0.5 / STEP)]); for (const speed of O.at as number[]) row(`slower than ${speed} m/s`, (list) => first(list, speed));
    }
    for (const q1 of O.q as number[]) for (const speed of [-1, 0, ...(O.at as number[])]) {
      const clock = speed < 0 ? false : undefined, tick = speed > 0 ? Math.round((first(zero1, speed)?.t ?? 0) / STEP) : 0; if (speed > 0 && !tick) continue; gate = speed > 0 ? { tick, speed } : undefined;
      const zero2 = go(still, P, false, clock), rows = set.map((o) => go({ z: o.z.map((x) => x * q1), late: o.late }, P, false, clock)), before1 = rows.filter((o) => o.t === undefined || o.nose < 30).length;
      say(`  spread x ${q1} at the beginning, ${speed > 0 ? `the turn goes on when the board is slower than ${speed} m/s` : speed ? 'by the time since then' : 'its own clock'}: round ${rows.filter((o) => o.round >= good.round).length}, up ${rows.filter((o) => o.alive >= good.up).length}, both ${rows.filter((o) => o.fine).length} of ${rows.length}, ${before1} never come up; round in the middle ${rows.map((o) => o.round ?? 0).sort((x, y) => x - y)[rows.length >> 1]}, up ${rows.map((o) => o.alive ?? 0).sort((x, y) => x - y)[rows.length >> 1]}; unchanged: round ${zero2.round}, up ${zero2.alive}`);
      write({ speeds: speed, q: q1, rows: rows.map((o, i) => [...set[i].z.map((x) => r(x * q1)), o.nose, o.high, o.round, o.alive, o.airy, o.least, o.fine ? 1 : 0]) });
    } gate = undefined;
    for (const x of (O.faster ?? [0, 0.7, 1.4, 2, -0.7]) as number[]) for (const speed of (O.wait ?? [0, 6.2]) as number[]) { const tick = speed ? Math.round((first(zero1, speed)?.t ?? 0) / STEP) : 0; gate = speed && tick ? { tick, speed } : undefined; const o = go({ z: [x, 0, 0], late: late[0] }, P); say(`  ${r(x * vary.speed * 100, 1)} % faster at the beginning, ${gate ? `waiting for ${speed} m/s` : 'its own clock'}: nose ${o.nose} at height ${o.high}, off the water ${o.off} m, round ${o.round}, up ${o.alive}, ${o.fell || 'stays up'}`); } gate = undefined;
  };
  /** `gate` (m/s): the turn waits for that speed in every ride; at which moment of the course that is, is read off the course itself, after `byTime`. */
  const told = (): void => { if (!job.gate) return; let tick = byTime; while (tick < T && pace(S, tick * RAW) >= job.gate) tick += 1; gate = { tick, speed: job.tilt ? pace(S, tick * RAW, job.tilt) : job.gate, tilt: job.tilt }; };
  let me0: Policy = me;
  if (job.with) {
    // `with: { file | ride, to }`: begins with the answers of a movement found earlier, until `to` s after the highest nose, told about the course of this one.
    const old1 = job.with, back2 = (old1.shift ?? 0) as number, o = (old1.ride ?? (old1.line === undefined ? JSON.parse(readFileSync(old1.file, 'utf8')) : readFileSync(old1.file, 'utf8').trim().split('\n').map((l: string) => JSON.parse(l) as Any).filter((l: Any) => l.policy).slice(old1.line)[0])).policy, S1 = Float64Array.from(o.S as number[]), U1 = o.U as number[], K1 = o.K as number[], U = me.U.slice(), K = new Float64Array(J * M * N), most = top + Math.round((job.with.to ?? 0.3) / STEP);
    for (let j = 0; j * hold < Math.min(most, T - hold); j += 1) {
      const from1 = j * hold - back2, j1 = Math.max(0, Math.floor(from1 / hold)); if ((from1 + hold) * M > U1.length) break;
      // `exact`: from its flick on it stays just as it was, its own course with it (only where both begin on the same stretch).
      if (old1.exact && from1 >= 0) { for (let t = 0; t < hold; t += 1) for (let i = 0; i < M; i += 1) U[(j * hold + t) * M + i] = U1[(from1 + t) * M + i]; K.set(K1.slice(j1 * M * N, (j1 + 1) * M * N), j * M * N); S.set(S1.subarray(from1 * RAW, Math.min(S1.length, (from1 + hold + 1) * RAW)), j * hold * RAW); continue; }
      // Before its beginning: this ride's own numbers, with the first answers.
      now.set(S.subarray(j * hold * RAW, (j * hold + 1) * RAW)); if (from1 >= 0) apart(now, S1, from1 * RAW, dx, 0); else dx.fill(0);
      for (let i = 0; i < M; i += 1) { let add = 0; for (let l = 0; l < N; l += 1) { const g = from1 < 0 && old1.early === false ? 0 : K1[(j1 * M + i) * N + l]; K[(j * M + i) * N + l] = g; add += g * dx[l]; } if (from1 >= 0) for (let t = 0; t < hold; t += 1) { const at = (j * hold + t) * M + i; U[at] = clamp(U1[(from1 + t) * M + i] + add * lot[i], low[i], high[i]); } }
    }
    me = { ...me, U, K, feet: o.feet, end: old1.end === false || o.end === undefined ? me.end : Math.min(T, o.end + back2) }; count(me, check, 'with the earlier answers');
  }
  if (job.speeds) { speeds(me); process.exit(0); }
  if (job.tally) {
    // `tally: { files, lines, q, seed, starts }`: every movement of these files counted over the same starts, for each share of the spread and each beginning (`late`): come round / land.
    const W = { files: [] as string[], hand: false, lines: undefined as number[] | undefined, q: [1, 0.35], seed: 555, starts: 30, ...job.tally }, set = draws(W.starts, drawn(W.seed)).filter((o) => o.late === late[0]);
    if (W.hand) {
      // `hand`: what a hand in the wave would give on these rides (`src/dev/handPaper.ts`), one line a ride with every tick from its beginning on; with `W.movements` the lines of the file taken.
      const hips = new Vector3(); for (const [i, l] of readFileSync(W.files[0], 'utf8').trim().split('\n').filter((x) => x.includes('"policy"')).map((x) => JSON.parse(x) as Any).filter((x) => x.policy).entries()) {
        if (W.lines && !W.lines.includes(i)) continue; const o = l.policy; S = Float64Array.from(o.S as number[]); me = rebase({ U: Float64Array.from(o.U as number[]), K: Float64Array.from(o.K as number[]), feet: o.feet, end: o.end ?? T });
        for (const q2 of W.q as number[]) for (const [m, x] of [still, ...set].entries()) {
          const ticks: Any[] = [], x1 = x === still ? still : { z: x.z.map((y) => y * q2), late: x.late }, o1 = go(x1, me, false, undefined, undefined, { look: () => { feel(run, now, 0); ticks.push({ t: r(run.time, 3), felt: Array.from(now, (y) => r(y, 3)), w: Array.from(board.angularVelocity.toArray(), (y) => r(y, 2)), p: board.position.toArray().map((y) => r(y, 3)), s: r(run.along), high: r(run.highOf(board.centerOfMass.x, board.centerOfMass.y)), hands: handPaper(board, run.water as Any, rider.partPosition(0, hips), rider.position) }); } });
          write({ movement: i, q: q2, start: m - 1, z: x1.z, nose: o1.nose, t: o1.t, high: o1.high, round: o1.round, alive: o1.alive, airy: o1.airy, least: o1.least, fine: o1.fine, ticks });
        }
        say(`  hand on paper, movement ${i}: ${minutes()} min`);
      }
      process.exit(0);
    }
    for (const file of W.files) for (const [i, l] of readFileSync(file, 'utf8').trim().split('\n').filter((x) => x.includes('"policy"')).map((x) => JSON.parse(x) as Any).filter((x) => x.policy).entries()) {
      if (W.lines && !W.lines.includes(i)) continue; const o = l.policy; S = Float64Array.from(o.S as number[]); me = rebase({ U: Float64Array.from(o.U as number[]), K: Float64Array.from(o.K as number[]), feet: o.feet, end: o.end ?? T });
      const words = (W.q as number[]).map((q2) => `x ${q2}: ${late.map((d) => { const rows = set.map((x) => go({ z: x.z.map((y) => y * q2), late: d }, me)), round = rows.filter((x) => x.round >= good.round); write({ tally: file.split('/').pop(), line: i, q: q2, late: d, rows: rows.map((x, m) => [...set[m].z.map((y) => r(y * q2)), x.nose, x.round, x.alive, x.airy, x.least, x.fine ? 1 : 0]) }); return `${late.length > 1 ? `${r(d - lead0)} s ` : ''}${round.length}/${rows.filter((x) => x.fine).length}${round.length ? ` (least weight ${round.map((x) => x.least).sort((x, y) => x - y)[round.length >> 1]})` : ''}`; }).join(', ')}`);
      say(`  ${file.split('/').pop()} ${i} (cycle ${l.cycle}, ${l.q ? r(l.q) : ''}): of ${set.length}: ${words.join(' | ')}; ${minutes()} min`);
    }
    process.exit(0);
  }
  if (job.scale && me.K) {
    // `scale: { q, starts, seed, by, windows: [[from, to] s from the highest nose], parts }`: one group of answers stronger or weaker, everything else as it is: how many of the same starts come round and land.
    const O = { q: 0.35, starts: 60, seed: 4243, by: [0.5, 1.5, 2.5], windows: [[-0.4, 0], [0, 0.35], [0.35, 0.55], [0.55, 0.9]], parts: PARTS as string[], ...job.scale }, set = some(O.starts, O.q, drawn(O.seed)), tally = (P: Policy): string => { let round = 0, fine = 0; for (const draw of set) { const o = go(draw, P); if (o.round >= good.round) round += 1; if (o.fine) fine += 1; } return `${fine} (${round} round)`; };
    say(`  of ${set.length} starts, spread x ${O.q}: as it is ${tally(me)} land`);
    for (const part1 of O.parts) for (const [from, to] of O.windows as number[][]) {
      const i = PARTS.indexOf(part1 as Part), words = (O.by as number[]).map((x) => { const K = me.K!.slice(); for (let j = 0; j < J; j += 1) { const t = (j * hold - top) * STEP; if (t >= from - 1e-6 && t < to - 1e-6) for (let l = 0; l < N; l += 1) K[(j * M + i) * N + l] *= x; } return `x ${x}: ${tally({ ...me, K })}`; }); say(`  answers of ${part1}, ${from} to ${to} s: ${words.join(', ')}`); if (clock0() > until) break;
    }
    process.exit(0);
  }
  if (job.save) {
    /**
     * `save: { q, starts, from: [s after the highest nose], length, tries }`: can the rides that come round and then fall be landed at all? The movement rides `starts` new starts with a share `q` of the spread; from the ones that fall the state is taken so many s after the highest
     * nose (by the movement's own moment), and from there other numbers are looked for, by somebody who knows all that comes, until the surfer is up `good.up` s after the highest nose. What is found is kept with what was felt there.
     * `common: { rides, wide }`: no search; every fallen ride goes on `rides` times from the first of the moments with numbers changed by chance, and what is felt on the way is written down, to see what the ones that land have in common. `same: { x: [one or more changes], sizes }`: one and the same change
     * for every start that comes round, also for those that land without it.
     */
    const O = { q: 0.35, starts: 30, from: [0.35, 0.6], length: 1, tries: 400, many: 16, wide: 0.25, seed: 4243, common: undefined as Any, same: undefined as Any, ...job.save }, set = some(O.starts, O.q, drawn(O.seed)), P = me, marks = (O.from as number[]).map((x) => top + Math.round(x / STEP)), saved = marks.map(() => 0), tried = marks.map(() => 0), same1: { own: boolean; ok: boolean[] }[] = []; let own = 0, round = 0;
    for (const [n0, draw] of set.entries()) {
      if (clock0() > until) break; const at: { place: Place; phase: number; k: number; x: Float64Array }[] = [], sent1: Float64Array[] = [], rows0 = begin(draw), rows1 = rows0.slice(); let next1 = 0;
      const first = { nose: -90, t: 0 };
      move(P, 0, { each: (k, phase) => { rows1.push(judge.read()); { const x = rows1[rows1.length - 1]; if (x.pitch > first.nose && x.high <= 1.05) { first.nose = x.pitch; first.t = x.t; } } sent1[k] = Float64Array.from({ length: M }, (_, i) => (phase < P.end ? P.U[Math.min(T - 1, phase) * M + i] + more[i] : 0)); if (next1 < marks.length && phase >= marks[next1]) { const x = new Float64Array(RAW); feel(run, x, 0); at.push({ place: b.now(), phase: phase + 1, k: k + 1, x }); next1 += 1; } return rows1[rows1.length - 1].t - first.t > good.up + 0.1 || rows1[rows1.length - 1].d < -4; } });
      const o0 = judge.clip(rows1, state.fell, state.why), fine0 = o0.round >= good.round && o0.alive >= good.up; if (o0.round >= good.round) round += 1; if (fine0) own += 1; if (o0.round < good.round || (fine0 && !O.same)) continue; const words: string[] = [];
      for (const [e, { place, phase, k: k0, x: x0 }] of at.entries()) {
        const U = new Float64Array(T * M); for (let k = phase; k < T; k += 1) for (let i = 0; i < M; i += 1) U[k * M + i] = sent1[Math.min(sent1.length - 1, k0 + k - phase)]?.[i] ?? 0; const knots = Math.floor((O.length / STEP) / 6), dims = knots * M + 1, before2 = rows1.slice(0, rows0.length + k0);
        const planOf = (x: ArrayLike<number>): Policy => { const U1 = U.slice(); for (let i = 0; i < M; i += 1) { const reach = 1.5 * limit[PARTS[i]][3]; for (let k = phase; k < T; k += 1) { const f = (k - phase) / 6, j = Math.min(knots - 1, Math.floor(f)), a = j ? (x[i * knots + j - 1] - 0.5) * 2 * reach : 0, c = (x[i * knots + j] - 0.5) * 2 * reach; U1[k * M + i] = clamp(U1[k * M + i] + a + (c - a) * Math.min(1, f - j), low[i], high[i]); } } return { U: U1, feet: P.feet, end: Math.round(clamp(P.end + (x[dims - 1] - 0.5) * 2 * 48, phase + 6, T)) }; };
        let best = 0, bestX: number[] = [], n1 = 0; const seen3: Any[] = [], when3 = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.15, 1.3], go2 = (x: number[]): number => { b.back(place); face.foam = foam - vary.foam * draw.z[2]; more.fill(0); const rows = before2.slice(), way: Any[] = []; move(planOf(x), phase, { clock: false, each: () => { const o = judge.read(); rows.push(o); if (O.common && way.length < when3.length && o.t - o0.t >= when3[way.length] - 1e-6) { const y = new Float64Array(RAW); feel(run, y, 0); way.push(Array.from(y, (a) => r(a, 4))); } return o.t - o0.t > good.up + 0.2 || o.d < -4; } }); n1 += 1; const o = judge.clip(rows, state.fell, state.why), w = Math.min(o.alive ?? 0, good.up + 0.1) * part((o.round ?? 0) / good.round); if (O.common) seen3.push({ x: x.map((a) => r(a - 0.5, 4)), up: o.alive ?? 0, round: o.round ?? 0, way }); if (w > best) { best = w; bestX = x.slice(); } return w; };
        go2(new Array<number>(dims).fill(0.5)); if (O.same) { if (e) continue; same1[n0] = { own: fine0, ok: (O.same.x as number[][]).flatMap((x) => (O.same.sizes as number[]).map((s) => go2(x.map((a) => 0.5 + s * a)) >= good.up)) }; continue; }
        const like2 = Array.from({ length: dims }, (_, i) => Array.from({ length: dims }, (__, j) => (i === j ? 1 : i < dims - 1 && j < dims - 1 && Math.floor(i / knots) === Math.floor(j / knots) ? 0.9 * Math.exp(-0.5 * (i - j) ** 2) : 0)));
        if (O.common) { if (e) continue; climb(go2, new Array<number>(dims).fill(0.5), O.common.wide, O.common.rides, 1, dice, like2); write({ common: n0 + 1, z: draw.z, was: o0.alive, why: o0.fell, from: O.from[0], when: when3, knots, rides: seen3 }); say(`  start ${n0 + 1}, fell after ${o0.alive} (${o0.fell}): ${seen3.slice(1).filter((x) => x.up >= good.up).length} of ${seen3.length - 1} land with numbers changed by chance; ${minutes()} min`); continue; }
        climb(go2, new Array<number>(dims).fill(0.5), O.wide, O.many, Math.ceil(O.tries / O.many), dice, like2, () => best >= good.up || clock0() > until); tried[e] += 1; const ok = best >= good.up; if (ok) saved[e] += 1; const P2 = planOf(bestX.length ? bestX : new Array<number>(dims).fill(0.5)); words.push(`${O.from[e]} s: ${ok ? 'SAVED' : `up ${r(best)}`} (${n1})`);
        write({ save: O.from[e], q: O.q, z: draw.z, late: draw.late, was: o0.alive, best: r(best), tries: n1, ok, x: Array.from(x0, (y) => r(y, 5)), phase, end: P2.end, U: ok ? Array.from(P2.U.subarray(phase * M, Math.min(T, phase + 60) * M), (y) => r(y, 4)) : undefined });
      }
      if (words.length) say(`  start ${n0 + 1} (${draw.z.map((x) => r(x)).join(' ')}): round ${o0.round}, down after ${o0.alive} (${o0.fell}); ${words.join(', ')}; ${minutes()} min`);
    }
    if (O.same) { const list = same1.filter(Boolean); (O.same.x as number[][]).forEach((_, i) => say(`  change ${i + 1}: ${(O.same.sizes as number[]).map((s, j) => { const m = i * O.same.sizes.length + j; return `x ${s}: ${list.filter((x) => x.ok[m]).length} land (${list.filter((x) => x.own && x.ok[m]).length} of the ${own} that did before, ${list.filter((x) => !x.own && x.ok[m]).length} of the ${list.length - own} others)`; }).join(' | ')}`)); }
    say(`  spread x ${O.q}: ${round} of ${set.length} come round, ${own} land by themselves; of the others that come round ${marks.map((_, e) => `${saved[e]} of ${tried[e]} can be landed from ${O.from[e]} s after the top on`).join(', ')}`); process.exit(0);
  }
  told();
  if (job.climb) {
    // `climb: { at, cycles, q, turn }`: the flick is `at` s after the course's beginning; the answers of the climb before it are learned by themselves (to be at the flick as the ride itself is), the rest stays as it was. Then what is left of the spread at the flick, and the count of whole rides.
    const O = { at: 0.5, cycles: 12, q: 0.5, turn: 5, ...job.climb }, at = Math.round(O.at / STEP / hold) * hold; let q1 = O.q as number; arrive(me, 'before', at);
    for (let c = 1; c <= O.cycles && clock0() < until; c += 1) {
      const o = guide(me, q1, c, still, at), rows = o.rows, was1 = me; me = o.P; const near1 = rows.reduce((x, y) => x + y.off, 0) / rows.length, begins = rows.map((_, i) => i).length; if (c < 4 || c % 3 === 0) say(`  climb ${c}, ${minutes()} min, ${rides} rides, spread x ${r(q1)}: off by ${r(near1)} small differences at the flick, ${rows.filter((x) => x.lost).length} of ${begins} lost`);
      if (c % O.turn === 0) { const zero1 = go(still, me); say(`  the unchanged start: round ${zero1.round}, up ${zero1.alive}`); if (zero1.fine) { me = rebase(me); me0 = me; small = rule(me, false); } else if (go(still, was1).fine) me = was1; } q1 = Math.min(1, q1 * 1.15);
    }
    arrive(me, 'after the learning', at); write({ policy: pack(me), spec: { ...base, trials: { ...base.trials, body: was } }, flick: F, cycle: 0, q: q1 });
    for (const q2 of [0.35, 0.6, 1]) { const rows = tests.filter((o) => o.late === late[0]).map((o) => go({ z: o.z.map((x) => x * q2), late: o.late }, me)); say(`  whole rides, ${rows.length} starts with ${r(q2 * 100)} % of the full spread, put in ${r(at * STEP)} s before the flick: round ${rows.filter((o) => o.round >= good.round).length}, up ${rows.filter((o) => o.alive >= good.up).length}, both ${rows.filter((o) => o.fine).length}`); }
  }
  if (job.soft) {
    // `soft: { cycles, rounds, guides, q }`: toward a ride with more room in its numbers, corrected all the time by the answers it has: in turn the numbers are moved (`improve`, `goal.room`), the ride that comes out is the new course, and its answers are learned anew.
    const O = { cycles: 999, rounds: 0, pull: 10, q: 0.2, wide: 0.35, every: 5, ...job.soft }; small ??= rule(me, true); let q1 = O.q as number; const apart1 = some(30, O.wide, drawn(4243)); say(`  numbers at their limits: ${r(crowd(me))}`);
    for (let c = 1; c <= O.cycles && clock0() < until; c += 1) {
      if (O.rounds) { const old2 = me; me = improve(me, O.rounds, q1); if (!go(still, me).fine) me = old2; }
      const o = guide(me, q1, c, still, 0, O.pull); me = o.P; const share = o.rows.filter((x) => x.fine).length / o.rows.length, zero1 = go(still, me);
      if (zero1.fine) { const S2 = S, old2 = me; me = rebase(me); if (lasts < Math.min(T, me.end)) { S = S2; me = old2; } else { me0 = me; small = rule(me, false); } }
      if (share < 0.4) q1 = Math.max(0.05, q1 / 1.15); else if (share > 0.65) q1 = Math.min(1, q1 * 1.15);
      if (c > 3 && c % O.every) continue; const wide1 = apart1.map((x) => go(x, me)).filter((x) => x.fine).length;
      say(`  soft ${c}, ${minutes()} min, ${rides} rides: numbers at their limits ${r(crowd(me), 3)}; unchanged: nose ${zero1.nose}, round ${zero1.round}, up ${zero1.alive}, without weight ${zero1.airy} s, least ${zero1.least}; spread x ${r(q1)}: ${r(share)} land; of the 30 starts at x ${O.wide}: ${wide1}`);
      write({ policy: pack(me), spec: { ...base, trials: { ...base.trials, body: was } }, flick: F, cycle: c, q: O.q, share, crowd: r(crowd(me), 3), unchanged: { ...zero1, light: undefined, land: undefined } }); write({ mid: wholeOf(me), free: { ...zero1, light: undefined, land: undefined }, cycle: c });
    }
  }
  if (job.examples) {
    /**
     * The movement learned from examples: `examples: { at: [s from the highest nose], span: [s], q, tries, files }`. At some moments of the movement (`at`, its stations) what is felt then chooses how the next `span` s differ from the movement's own numbers and answers: a mix of the
     * examples that are remembered, the nearer ones counting more (kernel ridge regression). Every new start is ridden once; where it does not land, numbers near the ones it had are looked for from the last station on that can still save it, by somebody who knows all that comes, and what
     * lands is one more example. `at once` is the share of new starts that land without any looking.
     */
    const O = { at: [-0.38, 0.35], span: [0.7, 1], q: 0.3, tries: 160, many: 16, wide: 0.08, keep: 400, shifts: 4, tie: 0.1, reach: 0.8, every: 12, sizes: [1], files: [], share: [], learn: true, steady: false, take: [] as number[], library: undefined as Any, law: undefined as Any, states: undefined as Any, books: [] as { file: string; line?: number; first?: number }[], ...job.examples }, last1 = O.at.length - 1, SEEN = FELT.map((_, i) => (i < FIRM ? 1 : 0.4));
    interface Station { tick: number; knots: number; size: number; X: Float64Array[]; D: Float64Array[]; ell: number; a?: Float64Array; like: number[][]; book?: Book; law?: (x: Float64Array) => Float64Array }
    /** A library: movements that were found for some states, and how long each of them keeps the surfer up from every state that was kept (`ups`); `w`: how much each thing felt counts, `ell`: how far a state speaks for the ones near it. `use`: the kept states it may know. */
    interface Book { X: Float64Array[]; moves: { d: Float64Array; ups: Float64Array }[]; w: Float64Array; ell: number; use: number }
    interface Mark { e: number; place: Place; phase: number; open: boolean; rows: Row[]; push: Float64Array; end: number; x: Float64Array; told: Float64Array }
    const stations: Station[] = (O.at as number[]).map((x, e) => { const tick = Math.max(0, Math.round((top + x / STEP) / hold) * hold), knots = Math.round(O.span[e] / STEP / 6), size1 = knots * M + 1; return { tick, knots, size: size1, X: [], D: [], ell: 1, like: Array.from({ length: size1 }, (_, i) => Array.from({ length: size1 }, (__, j) => (i === j ? 1 : i < size1 - 1 && j < size1 - 1 && Math.floor(i / knots) === Math.floor(j / knots) ? 0.9 * Math.exp(-0.5 * (i - j) ** 2) : 0))) }; });
    const dist = (x: Float64Array, y: Float64Array): number => { let c = 0; for (let i = 0; i < N; i += 1) c += (x[i] - y[i]) ** 2; return c / FIRM; };
    const predict = (st: Station, x: Float64Array): Float64Array => { if (st.law) return st.law(x); if (st.book?.moves.length) return st.book.moves[choose(st.book, x)].d; const d = new Float64Array(st.size); if (st.a) st.X.forEach((y, l) => { const k1 = Math.exp(-dist(x, y) / (2 * st.ell ** 2)); if (k1 > 1e-5) for (let m = 0; m < st.size; m += 1) d[m] += k1 * st.a![l * st.size + m]; }); return d; };
    const near3 = (w: Float64Array, x: Float64Array, y: Float64Array): number => { let c = 0; for (let i = 0; i < N; i += 1) c += w[i] * (x[i] - y[i]) ** 2; return c; }, landed3 = (up: number): number => (up >= good.up ? 1 : (0.1 * up) / good.up);
    /** The movement of a library that did best from the states that feel like `x` (all but the kept state `skip`), and what share of those near it landed (`sure`; far from every known state it is nothing). */
    const rate = (bk: Book, x: Float64Array, skip = -1): { j: number; sure: number } => {
      const near = new Float64Array(bk.use); let all = 0.05; for (let i = 0; i < bk.use; i += 1) if (i !== skip) { near[i] = Math.exp(-near3(bk.w, x, bk.X[i]) / (2 * bk.ell ** 2)) + 1e-9; all += near[i]; }
      let j = 0, sure = -1; bk.moves.forEach((m, l) => { let a = 0; for (let i = 0; i < bk.use; i += 1) a += near[i] * landed3(m.ups[i]); if (a / all > sure) { sure = a / all; j = l; } }); return { j, sure };
    };
    const choose = (bk: Book, x: Float64Array): number => rate(bk, x).j;
    const refit = (st: Station): void => {
      const n1 = st.X.length; if (!n1) return; const all: number[] = []; for (let i = 0; i < n1; i += 1) for (let j = i % 3; j < i; j += 3) all.push(dist(st.X[i], st.X[j])); all.sort((x, y) => x - y); st.ell = O.reach * Math.sqrt(Math.max(0.02, all[all.length >> 1] ?? 0.2));
      const G = new Float64Array(n1 * n1), R1 = new Float64Array(n1 * st.size); for (let i = 0; i < n1; i += 1) { for (let j = 0; j < n1; j += 1) G[i * n1 + j] = Math.exp(-dist(st.X[i], st.X[j]) / (2 * st.ell ** 2)) + (i === j ? O.tie : 0); R1.set(st.D[i], i * st.size); } st.a = solveAll(G, R1, n1, st.size);
    };
    const add = (e: number, x: Float64Array, d: Float64Array, tell = true): void => { const st = stations[e]; st.X.push(x); st.D.push(d); if (st.X.length > O.keep) { st.X.shift(); st.D.shift(); } if (tell) { write({ example: e, at: O.at[e], x: Array.from(x, (y) => r(y, 4)), d: Array.from(d, (y) => r(y, 4)) }); refit(st); } };
    /** What a station asks on top, laid over the stretches from `s` on: straight lines between its numbers, one in each tenth of a second, from nothing at the station to nothing a tenth after the last. */
    const lay = (push: Float64Array, s: number, st: Station, d: Float64Array): void => { for (let j = 0; j < 2 * st.knots + 2; j += 1) { const f = (j + 0.5) / 2, m = Math.floor(f); for (let i = 0; i < M; i += 1) { const a = m > 0 ? d[i * st.knots + m - 1] : 0, c = m < st.knots ? d[i * st.knots + m] : 0; push[(s + j) * M + i] += a + (c - a) * (f - m); } } };
    /** One ride with what the examples say at each station; `from`: on from a station of an earlier ride, with `d` asked there; `marks`: keeps the stations it passes. */
    const run3 = (draw: Draw, o: { from?: Mark; d?: Float64Array; marks?: Mark[]; nudge?: Float64Array } = {}): Any => {
      const { from } = o; let rows: Row[], next1 = from ? from.e : 0, end1 = from ? from.end : me.end, nose = -90, at = 0; const push = new Float64Array((T + 300) * M);
      if (from) { b.back(from.place); face.foam = foam - vary.foam * draw.z[2]; more.fill(0); if (o.nudge) shift(run, o.nudge); rows = from.rows.slice(); push.set(from.push); } else rows = begin(draw); for (const x of rows) if (x.pitch > nose && x.high <= 1.05) { nose = x.pitch; at = x.t; }
      move({ ...me, end: end1 }, from ? from.phase : 0, { push, mid: from ? { open: from.open } : undefined, ask: (s, phase, open) => {
        if (next1 > last1 || phase < stations[next1].tick) return undefined; const e = next1, st = stations[e], x = new Float64Array(N); next1 += 1; apart(now, S, phase * RAW, x, 0); for (let i = 0; i < N; i += 1) x[i] *= SEEN[i];
        const d = from && e === from.e && o.d ? o.d : predict(st, x); if (o.marks) o.marks[e] = { e, place: b.now(), phase, open, rows: rows.slice(), push: push.slice(s * M), end: end1, x, told: d };
        lay(push, s, st, d); end1 = Math.round(clamp(end1 + d[st.size - 1] * 24, phase + 6, T)); return end1;
      }, each: () => { const x = judge.read(); rows.push(x); if (x.pitch > nose && x.high <= 1.05) { nose = x.pitch; at = x.t; } return x.t - at > good.up + 0.1 || x.d < -4; } });
      const c = judge.clip(rows, state.fell, state.why); return { ...c, fine: c.round >= good.round && c.alive >= good.up };
    };
    const how = (o: Any): number => (o.t === undefined ? 0 : Math.min(o.alive, good.up + 0.1) * part(o.round / good.round) * part(o.nose / 45)); let looked1 = 0;
    /** Looks from a station on for what lands, near to what the examples say; among the finds of the same round the one that also lands from the most states close by. */
    const seek = (draw: Draw, mark: Mark, budget: number): { d: Float64Array; o: Any; ok: boolean } => {
      const st = stations[mark.e], wins: Float64Array[] = [], range1 = 2; let best = { d: mark.told, o: undefined as Any, w: -1 };
      climb((x) => { const d = Float64Array.from(x, (y, i) => mark.told[i] + (y - 0.5) * 2 * range1), o = run3(draw, { from: mark, d }), w = how(o); looked1 += 1; if (o.fine) wins.push(d); if (w > best.w) best = { d, o, w }; return w; }, new Array<number>(st.size).fill(0.5), O.wide, O.many, Math.ceil(budget / O.many), dice, st.like, () => wins.length > 0 || clock0() > until);
      if (!wins.length) return { d: best.d, o: best.o, ok: false }; const size1 = clamp(0.15 * st.ell, 0.05, 0.4), shifts = Array.from({ length: O.shifts }, () => Float64Array.from({ length: N }, (_, i) => (i === LOAD ? 0 : size1 * gauss()))), away = (d: Float64Array): number => d.reduce((x, y, i) => x + (y - mark.told[i]) ** 2, 0);
      const list = wins.sort((x, y) => away(x) - away(y)).slice(0, 5).map((d) => ({ d, n: shifts.filter((nudge) => run3(draw, { from: mark, d, nudge }).fine).length })); looked1 += list.length * O.shifts; return { d: list.reduce((x, y) => (y.n > x.n ? y : x)).d, o: best.o, ok: true };
    };
    // Examples of earlier runs (`files`), and of runs that go on at the same time (`share`): what is new there is read again and again.
    const seen2 = new Map<string, number>(), gather = (files: string[]): void => { let some1 = 0; for (const file of files) { if (!existsSync(file)) continue; const lines = readFileSync(file, 'utf8').split('\n'), from = seen2.get(file) ?? 0; seen2.set(file, lines.length - 1); for (const line of lines.slice(from, -1)) if (line.startsWith('{"example"')) { const l = JSON.parse(line) as Any; if (l.d.length === stations[l.example].size) { add(l.example, Float64Array.from(l.x as number[]), Float64Array.from(l.d as number[]), false); some1 += 1; } } } if (some1) stations.forEach(refit); };
    gather([...O.files, ...O.share]);
    const check1 = (name: string): void => { for (const q2 of O.sizes as number[]) { const rows = tests.map((o) => ({ draw: o, o: run3({ z: o.z.map((x) => x * q2), late: o.late }) })); const by = late.map((d) => { const l = rows.filter((x) => x.draw.late === d); return `flick ${r(d - lead0)}: round ${l.filter((x) => x.o.round >= good.round).length}, up ${l.filter((x) => x.o.alive >= good.up).length}, both ${l.filter((x) => x.o.fine).length} of ${l.length}`; }); const mid = (f: (o: Any) => number): number => rows.map((x) => f(x.o) ?? 0).sort((x, y) => x - y)[rows.length >> 1];
      say(`  ${name}, spread x ${q2}: ${by.join(' | ')}; in the middle nose ${mid((o) => o.nose)}, round ${mid((o) => o.round)}, up ${mid((o) => o.alive)}, least weight ${mid((o) => o.least)}`); write({ counted: name, q: q2, rows: rows.map(({ draw, o }) => [...draw.z.map((x) => r(x * q2)), r(draw.late - lead0), o.nose, o.high, o.round, o.alive, o.airy, o.least, o.white, o.fine ? 1 : 0]) }); } };
    { const marks: Mark[] = [], o = run3(still, { marks }), same = marks.map((m) => { const o1 = run3(still, { from: m, d: m.told }); return `${o1.round}/${o1.alive}`; }); say(`  the unchanged start: nose ${o.nose}, round ${o.round}, up ${o.alive}; gone on with from its stations (ticks ${marks.map((m) => m.phase).join(' ')}): ${same.join(' ')}; ${stations.map((st) => st.X.length).join(' + ')} examples read`); }
    // Libraries of earlier runs, each at its own station.
    for (const { file, line, first } of O.books) {
      const l = (readFileSync(file, 'utf8').trim().split('\n').filter((x) => x.startsWith('{"book"')).map((x) => JSON.parse(x) as Any)).slice(line ?? -1)[0], n = first ?? l.moves.length;
      stations[l.book].book = { X: l.X.map((x: number[]) => Float64Array.from(x)), w: Float64Array.from(l.w as number[]), ell: l.ell, use: l.X.length, moves: l.moves.slice(0, n).map((x: Any) => ({ d: Float64Array.from(x.d as number[]), ups: Float64Array.from(x.ups as number[]) })) }; say(`  a library at ${O.at[l.book]} s: ${n} movements, ${l.X.length} states`);
    }
    // `take`: the count with so many of the examples of each station only, to see whether more of them help.
    for (const n of O.take as number[]) { const was2 = stations.map((x) => ({ X: x.X, D: x.D })); stations.forEach((x) => { x.X = x.X.slice(0, n); x.D = x.D.slice(0, n); x.a = undefined; refit(x); }); check1(`${n} examples a station at the most`); stations.forEach((x, i) => { x.X = was2[i].X; x.D = was2[i].D; refit(x); }); }
    if (O.states) {
      // `states: { q, starts, seed }`: what the last station's movement starts from, for each share of the spread: off from the course, the middle and one sigma, of the rides that come round; and of the ones that land.
      const W = { q: [0.35, 1], starts: 60, seed: 555, ...O.states }, scale = FELT.map(([name, unit]) => (['pitch', 'yaw', 'roll'].includes(name) || /^(turn|swing$|twist$)/.test(name) ? (unit * 180) / Math.PI : unit)), t0 = stations[last1].tick; feel(run, now, 0);
      say(`  the course itself at ${O.at[last1]} s: ${FELT.slice(3, 16).map(([name], i) => `${name} ${r(S[t0 * RAW + i + 4])}`).join(', ')}`);
      for (const q2 of W.q as number[]) {
        const dice2 = drawn(W.seed), list = Array.from({ length: W.starts }, () => { const marks: Mark[] = [], o = run3({ z: [0, 0, 0].map(() => (dice2() * 2 - 1) * q2), late: late[0] }, { marks }); return { o, x: marks[last1]?.x }; }), round = list.filter((y) => y.o.round >= good.round && y.x), fine = round.filter((y) => y.o.fine);
        const words = (rows: { x: Float64Array }[]): string => FELT.slice(0, 16).map(([name], i) => { const a = rows.reduce((c, y) => c + y.x[i] * scale[i], 0) / rows.length, sd = Math.sqrt(rows.reduce((c, y) => c + (y.x[i] * scale[i] - a) ** 2, 0) / rows.length); return `${name} ${r(a)} (${r(sd)})`; }).join(', ');
        say(`  spread x ${q2}: ${round.length} of ${list.length} come round, ${fine.length} land; those that come round, off from the course (one sigma), degrees, m, m/s: ${words(round)}`); if (fine.length > 2) say(`    those that land: ${words(fine)}`); write({ states: q2, rows: round.map((y) => ({ x: Array.from(y.x, (a) => r(a)), up: y.o.alive, fine: y.o.fine })) });
      }
      process.exit(0);
    }
    if (O.law) {
      /**
       * `law: { at, parts, knots, things, q: [from, to], states, aside, seed, many, rounds, wide, minutes, tests }`: one simple law in place of a list: at the station the numbers of `parts` at `knots` (tenths of a second after it) are changed by a fixed amount and by so much for each of the `things` felt there, in small
       * differences from the movement's own course. The few factors are looked for on `states` starts and counted on `aside` others. `tests`: factors given beforehand, only counted.
       */
      const W = { at: last1, parts: ['lean'], knots: [0, 1], things: ['bodyX', 'bodyVx'], q: [0.35, 0.35], states: 60, aside: 60, seed: 4243, many: 12, rounds: 20, wide: 0.12, minutes: 8, tests: [] as { name: string; c: number[] }[], look: true, ...O.law }, e = W.at as number, st = stations[e], dice2 = drawn(W.seed), until2 = Math.min(until, clock0() + W.minutes * 60000);
      const kept: { draw: Draw; mark: Mark; own: boolean }[] = []; let ridden = 0; const things = (W.things as string[]).map((x) => FELT.findIndex((y) => y[0] === x)), slots = (W.parts as string[]).flatMap((x) => (W.knots as number[]).map((k) => PARTS.indexOf(x as Part) * st.knots + k)), wide1 = things.length + 1;
      while (kept.length < W.states + W.aside && ridden < 4000) { const q2 = W.q[0] + (W.q[1] - W.q[0]) * dice2(), draw: Draw = { z: [0, 0, 0].map(() => (dice2() * 2 - 1) * q2), late: late[0] }, marks: Mark[] = [], o = run3(draw, { marks }); ridden += 1; if (marks[e] && (e < last1 || o.round >= good.round)) kept.push({ draw, mark: marks[e], own: o.fine }); }
      /** The law's numbers: for each slot its fixed amount, then its factor for each thing, in lots and small differences. */
      const lawOf = (c: ArrayLike<number>) => (x: Float64Array): Float64Array => { const d = new Float64Array(st.size); slots.forEach((slot, l) => { let a = c[l * wide1]; things.forEach((i, m) => { a += c[l * wide1 + 1 + m] * x[i]; }); d[slot] = a; }); return d; };
      const tally = (c: ArrayLike<number>, from: number, to: number): { w: number; n: number; kept: number } => { const law = lawOf(c); let w = 0, n = 0, same = 0; for (let i = from; i < to; i += 1) { const { draw, mark, own } = kept[i], o = run3(draw, { from: mark, d: law(mark.x) }); looked1 += 1; w += how(o) + (o.fine ? 1 : 0); if (o.fine) { n += 1; if (own) same += 1; } } return { w: w / (to - from), n, kept: same }; };
      const all = kept.length, own1 = kept.slice(0, W.states).filter((x) => x.own).length, own2 = kept.slice(W.states).filter((x) => x.own).length, tell = (name: string, c: ArrayLike<number>): void => { const a = tally(c, 0, W.states), b2 = tally(c, W.states, all); say(`  ${name}: lands ${a.n} of the ${W.states} it was looked for with (${a.kept} of the ${own1} that land without it), ${b2.n} of ${all - W.states} others (${b2.kept} of ${own2}); ${minutes()} min`); write({ law: name, c: Array.from(c, (x) => r(x, 4)), parts: W.parts, knots: W.knots, things: W.things, q: W.q, lands: [a.n, W.states, b2.n, all - W.states], own: [own1, own2] }); };
      say(`  ${ridden} starts, ${all} of them come round and are kept at ${O.at[e]} s from the top, ${own1} + ${own2} land by themselves; what is felt there, off from the course (one sigma, small differences): ${(W.things as string[]).map((x, m) => `${x} ${r(Math.sqrt(kept.reduce((a, y) => a + y.mark.x[things[m]] ** 2, 0) / all))}`).join(', ')}`);
      const none = new Array<number>(slots.length * wide1).fill(0); tell('without the law', none); for (const { name, c } of W.tests) tell(name, c);
      if (W.look) {
        let best = { c: none as number[], w: tally(none, 0, W.states).w }, round1 = 0; const half = 1.5, toC = (y: number[]): number[] => y.map((a, i) => (a - 0.5) * 2 * (i % wide1 ? half / 3 : half));
        climb((y) => { const c = toC(y), a = tally(c, 0, W.states); if (a.w > best.w) best = { c, w: a.w }; return a.w; }, new Array<number>(none.length).fill(0.5), W.wide, W.many, W.rounds, dice, undefined, () => { round1 += 1; if (round1 % 4 === 0) tell(`round ${round1}`, best.c); return clock0() > until2; });
        tell(`the best law, ${slots.map((slot, l) => `${PARTS[Math.floor(slot / st.knots)]} +${r(((slot % st.knots) + 1) / 10, 1)} s: ${r(best.c[l * wide1])}${things.map((i, m) => ` ${best.c[l * wide1 + 1 + m] < 0 ? '-' : '+'} ${Math.abs(r(best.c[l * wide1 + 1 + m], 3))} ${FELT[i][0]}`).join('')}`).join('; ')}`, best.c); st.law = lawOf(best.c); check1('with the law');
      }
      process.exit(0);
    }
    if (O.library) {
      /**
       * `library: { at, states, aside, q: [from, to], near, many, rounds, wide, seed, minutes, files, share, first, fresh }`: a handful of movements in place of a mixture, and what is felt chooses one of them. At the station `at` the states of many starts are kept (`states` to learn from, `aside` more only to count).
       * For a state from which none of the movements lands, one is looked for that lands it and as many of its `near` neighbours as it can; then it is tried from every state that is kept. What is chosen for a new state is what landed most of the ones that feel like it. Several runs with the same `seed` have the
       * same states and share what they find (`share`). `first`: counts with so many movements only.
       */
      const B0 = { at: last1, states: 150, aside: 50, q: [0.2, 1], near: 5, many: 14, rounds: 14, wide: 0.1, seed: 7001, minutes: 999, files: [], share: [], first: [], every: 6, make: true, ends: [], seeds: undefined as Any, ...O.library }, e = B0.at as number, st = stations[e], dice2 = drawn(B0.seed), until2 = Math.min(until, clock0() + B0.minutes * 60000);
      const kept: { draw: Draw; mark: Mark }[] = []; let ridden = 0;
      while (kept.length < B0.states + B0.aside && ridden < 4000) {
        const q2 = B0.q[0] + (B0.q[1] - B0.q[0]) * dice2(), lates2 = may(q2), draw: Draw = { z: [0, 0, 0].map(() => (dice2() * 2 - 1) * q2), late: lates2[Math.floor(dice2() * lates2.length)] }, marks: Mark[] = [], o = run3(draw, { marks }); ridden += 1;
        if (marks[e] && (e < last1 || o.round >= good.round)) kept.push({ draw, mark: marks[e] });
      }
      const book: Book = { X: kept.map((x) => x.mark.x), moves: [], w: Float64Array.from({ length: N }, (_, i) => (i === LOAD ? 0 : (i < FIRM ? 1 : 0.16) / FIRM)), ell: 1, use: B0.states }, key = r(book.X.reduce((x, y) => x + y.reduce((a, c) => a + c, 0), 0), 6), zero = new Float64Array(st.size);
      const ride = (i: number, d: Float64Array): Any => run3(kept[i].draw, { from: kept[i].mark, d }), tryAll = (d: Float64Array): Float64Array => Float64Array.from(kept, (_, i) => { const o = ride(i, d); return o.fine ? good.up : Math.min(o.alive ?? 0, good.up - 0.01) * part((o.round ?? 0) / good.round); });
      const covered = (from: number, to: number): number => { let n = 0; for (let i = from; i < to; i += 1) if (book.moves.some((m) => m.ups[i] >= good.up)) n += 1; return n; }, chosen = (from: number, to: number): number => { let n = 0; for (let i = from; i < to; i += 1) if (book.moves[rate(book, book.X[i], i).j].ups[i] >= good.up) n += 1; return n; }, all = kept.length;
      const seen4 = new Map<string, number>(), fetch1 = (files: string[]): void => { for (const file of files) { if (!existsSync(file)) continue; const lines = readFileSync(file, 'utf8').split('\n'), from = seen4.get(file) ?? 0; seen4.set(file, lines.length - 1); for (const line of lines.slice(from, -1)) if (line.startsWith('{"landing"')) { const l = JSON.parse(line) as Any; if (l.key === key && l.at === e) book.moves.push({ d: Float64Array.from(l.d as number[]), ups: Float64Array.from(l.ups as number[]) }); } } };
      /** How far a state speaks for its neighbours, and how much each group of felt things counts: what chooses best among the states it learns from, each time without the state itself. */
      const groups = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17, 18, 20, 21, 22, 23, 24]], tune = (): void => {
        const value = (): number => { let a = 0; for (let i = 0; i < book.use; i += 1) a += landed3(book.moves[rate(book, book.X[i], i).j].ups[i]); return a; }; let most = value();
        for (const x of [0.1, 0.2, 0.35, 0.5, 0.7, 1, 1.4, 2]) { const was = book.ell; book.ell = x; const v1 = value(); if (v1 > most) most = v1; else book.ell = was; }
        for (const g of groups) for (const x of [0, 0.25, 4]) { const was = g.map((i) => book.w[i]); g.forEach((i) => { book.w[i] *= x; }); const v1 = value(); if (v1 > most) most = v1; else g.forEach((i, l) => { book.w[i] = was[l]; }); }
      };
      say(`  ${ridden} starts, ${all} states kept at ${O.at[e]} s from the top (key ${key}), ${minutes()} min`); if (B0.make) { const ups = tryAll(zero); book.moves.push({ d: zero, ups }); }
      // `ends`: movements that only give the surfer back to the balance so many ticks later or sooner.
      for (const x of B0.ends as number[]) { const d = new Float64Array(st.size); d[st.size - 1] = x / 24; const ups = tryAll(d); book.moves.push({ d, ups }); write({ landing: 0, key, at: e, d: Array.from(d, (y) => r(y, 4)), ups: Array.from(ups, (y) => r(y)) }); say(`  back to the balance ${r(x * STEP)} s later: ${ups.slice(0, B0.states).filter((y) => y >= good.up).length} of ${B0.states} land; ${minutes()} min`); }
      fetch1([...B0.files, ...B0.share]); const tell = (name: string): void => { say(`  ${name}: ${book.moves.length} movements land ${covered(0, B0.states)} of the ${B0.states} they were made for and ${covered(B0.states, all)} of ${B0.aside} others; the one that is chosen lands ${chosen(0, B0.states)} and ${chosen(B0.states, all)}; a state speaks as far as ${book.ell}, counts ${groups.map((g) => r(book.w[g[0]] * FIRM)).join(' ')}; ${minutes()} min`); };
      // `seeds: { files, of, me, most }`: examples of the older kind, each tried as a movement of the library; so many runs share them.
      if (B0.seeds) { const list = (B0.seeds.files as string[]).flatMap((file) => readFileSync(file, 'utf8').split('\n').filter((x) => x.startsWith('{"example"') && x.endsWith('}')).map((x) => JSON.parse(x) as Any)).filter((x) => x.example === e && x.d.length === st.size).filter((_, i) => i % B0.seeds.of === B0.seeds.me).slice(0, B0.seeds.most ?? 99); for (const x of list) { const d = Float64Array.from(x.d as number[]), ups = tryAll(d); book.moves.push({ d, ups }); write({ landing: 0, key, at: e, d: x.d, ups: Array.from(ups, (y) => r(y)) }); } }
      if (book.moves.length) { tune(); tell('to begin with'); } let made = 0, mark2 = clock0(); const lostOnes = new Map<number, number>();
      while (B0.make && clock0() < until2) {
        fetch1(B0.share); const open1 = Array.from({ length: B0.states }, (_, i) => i).filter((i) => !book.moves.some((m) => m.ups[i] >= good.up)); if (!open1.length) break;
        // One that was looked for in vain before is taken less often than the others.
        const pick = Array.from({ length: 4 }, () => open1[Math.floor(dice() * open1.length)]), i0 = pick.reduce((x, y) => ((lostOnes.get(y) ?? 0) < (lostOnes.get(x) ?? 0) ? y : x)), group = open1.slice().sort((x, y) => near3(book.w, book.X[x], book.X[i0]) - near3(book.w, book.X[y], book.X[i0])).slice(0, B0.near), begin2 = book.moves.reduce((x, y) => { const a = (m: { ups: Float64Array }): number => group.reduce((c, i, l) => c + (l ? 1 : 2) * m.ups[i], 0); return a(y) > a(x) ? y : x; }).d;
        // What the last station makes of the state counts too: by its library, or, without one, how near the state is to the movement's own course. Numbers that do much worse for the first state than others did aren't tried on its neighbours.
        const later = e < last1 ? stations[last1].book : undefined, S0 = new Float64Array(N); let best = { d: begin2, w: -1, n: 0 }, stale = 0, most = -1, first4 = 0;
        climb((y) => { const d = Float64Array.from(y, (a, i) => begin2[i] + (a - 0.5) * 4); let w = 0, n = 0; for (const [l, i] of group.entries()) { const m2: Mark[] = [], o = run3(kept[i].draw, { from: kept[i].mark, d, marks: e < last1 ? m2 : undefined }), x2 = e < last1 ? m2[last1]?.x : undefined, a = how(o) + (o.fine ? 1 : 0) + (x2 ? (later ? rate(later, x2).sure : Math.exp(-dist(x2, S0) / 4)) : 0); looked1 += 1; w += (l ? 1 : 2) * a; if (o.fine) n += 1; if (!l) { if (a < 0.6 * first4) break; first4 = Math.max(first4, a); } } if (w > best.w) best = { d, w, n }; return w; }, new Array<number>(st.size).fill(0.5), B0.wide, B0.many, B0.rounds, dice, st.like, () => { if (best.w > most + 0.02) { most = best.w; stale = 0; } else stale += 1; return best.n === group.length || stale >= 5 || clock0() > until2; });
        if (!best.n) { lostOnes.set(i0, (lostOnes.get(i0) ?? 0) + 1); if (made % 5 === 0) say(`  none found for state ${i0} (${kept[i0].draw.z.map((x) => r(x)).join(' ')}), ${minutes()} min`); made += 1; continue; }
        const ups = tryAll(best.d); book.moves.push({ d: best.d, ups }); made += 1; write({ landing: made, key, at: e, d: Array.from(best.d, (x) => r(x, 4)), ups: Array.from(ups, (x) => r(x)), group: group.length, n: best.n }); if (made % 6 === 0) tune(); if (made % 3 === 0) tell(`${made} looked for (the last lands ${best.n} of its ${group.length}, ${ups.filter((x) => x >= good.up).length} of all)`);
        if (clock0() - mark2 > B0.every * 60000) { tune(); st.book = book; check1(`with ${book.moves.length} movements`); st.book = undefined; mark2 = clock0(); }
      }
      const keepBook = (): void => write({ book: e, from: kept.map((x) => [...x.draw.z.map((y) => r(y)), x.draw.late]), all: book.moves.map((m) => Array.from(m.ups, (x) => (x >= good.up ? 1 : 0))), chosen: book.X.map((x, i) => rate(book, x, i).j), X: book.X.slice(0, book.use).map((x) => Array.from(x, (y) => r(y, 4))), w: Array.from(book.w), ell: book.ell, moves: book.moves.map((m) => ({ d: Array.from(m.d, (x) => r(x, 4)), ups: Array.from(m.ups.subarray(0, book.use), (x) => r(x)) })) });
      if (book.moves.length) tune(); tell('at the end'); keepBook();
      for (const n of [...B0.first, book.moves.length] as number[]) { const part1: Book = { ...book, moves: book.moves.slice(0, n), w: book.w.slice() }, full = book.moves; book.moves = part1.moves; tune(); st.book = book; tell(`the first ${n}`); check1(`the first ${n} movements`); book.moves = full; }
      process.exit(0);
    }
    let q1 = O.q as number, n0 = 0, found1 = 0, lost = 0, mark1 = clock0(); const lately: number[] = [];
    while (O.learn && clock0() < until) {
      const lates1 = may(q1), draw: Draw = { z: [0, 0, 0].map(() => (dice() * 2 - 1) * q1), late: lates1[Math.floor(dice() * lates1.length)] }, marks: Mark[] = [], o = run3(draw, { marks }); n0 += 1; lately.push(o.fine ? 1 : 0);
      if (o.fine) { for (const m of marks) { const st = stations[m.e]; if (!st.X.length || Math.min(...st.X.map((x) => dist(x, m.x))) > 0.25 * st.ell ** 2) add(m.e, m.x, m.told); } }
      else {
        // Where it came round only the landing is missing: from the last station first, then from the ones before it. Where it did not: from the last one that lies before the turn.
        const came = o.round >= good.round, order = marks.map((m) => m.e).reverse().filter((e) => came || last1 === 0 || e < last1); let got = false;
        for (const e of order) {
          const a = seek(draw, marks[e], O.tries); if (a.ok) { add(e, marks[e].x, a.d); got = true; break; }
          if (e < last1 && a.o && a.o.round >= good.round) { const marks2: Mark[] = []; run3(draw, { from: marks[e], d: a.d, marks: marks2 }); const m = marks2[last1]; if (m) { const c = seek(draw, m, O.tries); if (c.ok) { add(e, marks[e].x, a.d); add(last1, m.x, c.d); got = true; break; } } }
          if (clock0() > until) break;
        }
        if (got) found1 += 1; else lost += 1;
      }
      const near2 = lately.slice(-20); if (n0 % 10 === 0) say(`  start ${n0}, ${minutes()} min: of the last ${near2.length} at spread x ${r(q1)} ${near2.reduce((x, y) => x + y, 0)} at once; ${found1} found, ${lost} not (${looked1} tries); examples ${stations.map((st) => `${st.X.length} (width ${r(st.ell)})`).join(', ')}`);
      if (n0 % 4 === 0) gather(O.share);
      if (n0 % 20 === 0 && !O.steady) { const share = near2.reduce((x, y) => x + y, 0) / near2.length; if (share >= 0.5) q1 = Math.min(1, q1 * 1.2); else if (share < 0.2 && q1 > 0.05) q1 /= 1.1; }
      if (clock0() - mark1 > O.every * 60000) { check1(`after ${n0} starts`); mark1 = clock0(); }
    }
    check1(`at the end, ${n0} starts`); process.exit(0);
  }
  if (job.chart) {
    /**
     * `chart: { files, q, seed, starts, blend }`: the movements of a fan together, counted over the whole spread: at the foot what is felt says which of them is nearest and that one is ridden; with `blend` the numbers, answers and courses of the two nearest are mixed by where the start lies between them. (Neighbours of a
     * fan come from each other by small steps, so a mix of two is a movement too.)
     */
    const W = { files: [] as string[], q: [1, 0.35, 0.2, 0.1], seed: 555, starts: 30, blend: [false, true], ...job.chart }, set = draws(W.starts, drawn(W.seed)).filter((o) => o.late === late[0]), d1 = new Float64Array(N);
    const nodes = (W.files as string[]).flatMap((file) => readFileSync(file, 'utf8').trim().split('\n').filter((x) => x.includes('"policy"')).map((x) => JSON.parse(x) as Any)).filter((x) => x.policy).map((l) => { const o = l.policy; return { centre: (l.centre ?? { way: 0, speed: 0 }) as { way: number; speed: number; foam?: number }, S: Float64Array.from(o.S as number[]), P: { U: Float64Array.from(o.U as number[]), K: Float64Array.from(o.K as number[]), feet: o.feet, end: o.end ?? T } as Policy }; });
    say(`  ${nodes.length} movements, for way (deg) / speed (%): ${nodes.map((x) => `${r(x.centre.way)}/${r(100 * x.centre.speed)}`).join(' ')}`);
    /** How far what is felt at the foot is from a movement's own beginning. */
    const far = (S1: Float64Array): number => { apart(now, S1, 0, d1, 0); let a = 0; for (let i = 0; i < FIRM; i += 1) a += d1[i] ** 2; return Math.sqrt(a); }, mix = (a: Float64Array, c: Float64Array, f: number) => { const out = new Float64Array(Math.min(a.length, c.length)); for (let i = 0; i < out.length; i += 1) out[i] = a[i] + (c[i] - a[i]) * f; return out; };
    for (const blend of W.blend as boolean[]) for (const q2 of W.q as number[]) {
      const words = late.map((late1) => { const rows = set.map((x) => {
        const draw: Draw = { z: x.z.map((y) => y * q2), late: late1 }; begin(draw); feel(run, now, 0); const list = nodes.map((n1) => ({ n1, d: far(n1.S) })).sort((a, c) => a.d - c.d), first1 = list[0].n1, next1 = list[1]?.n1; S = first1.S; let P1 = first1.P;
        if (blend && next1) { const S2 = first1.S.slice(0, RAW), S3 = next1.S.slice(0, RAW), a = new Float64Array(N), c = new Float64Array(N); apart(S3, S2, 0, a, 0); apart(now, S2, 0, c, 0); let up1 = 0, all = 0; for (let i = 0; i < FIRM; i += 1) { up1 += a[i] * c[i]; all += a[i] * a[i]; } const f = clamp(up1 / Math.max(1e-9, all), 0, 1); S = mix(first1.S, next1.S, f); P1 = { U: mix(first1.P.U, next1.P.U, f), K: mix(first1.P.K!, next1.P.K!, f), feet: first1.P.feet, end: Math.round(first1.P.end + (next1.P.end - first1.P.end) * f) }; }
        return { o: go(draw, P1), z: draw.z, node: nodes.indexOf(first1) };
      }), round = rows.filter((x) => x.o.round >= good.round), fine = rows.filter((x) => x.o.fine); write({ chart: q2, blend, late: late1, rows: rows.map((x) => [...x.z.map((y) => r(y)), x.node, x.o.nose, x.o.round, x.o.alive, x.o.airy, x.o.least, x.o.fine ? 1 : 0]) });
      return `${late.length > 1 ? `begun ${r(late1 - lead0)} s late ` : ''}${round.length} of ${rows.length} come round, ${fine.length} land (least weight in the middle ${round.map((x) => x.o.least).sort((x, y) => x - y)[round.length >> 1]})`; });
      say(`  ${blend ? 'mixed' : 'the nearest'}, spread x ${q2}: ${words.join(' | ')}; ${minutes()} min`);
    }
    process.exit(0);
  }
  if (job.fan) {
    /**
     * `fan: { way: deg, speed: share, step, stops, tries, learn: min, q }`: from the movement that is known to one for another arrival at the foot, a small step at a time: each time the old movement is ridden from the new start; where it doesn't land, the learning from whole rides goes on there until it does. At the `stops`
     * (shares of the way) it is made wide for `learn` minutes and written down.
     */
    const W = { way: 0, speed: 0, foam: 0, step: 0.125, stops: [0.5, 1], tries: 4, learn: 3, q: 0.3, near: 0.1, all: true, wide: 0.2, begin: 0, look: [] as [number, number][], ...job.fan }; let at = 0, step = W.step as number, cycle = 10, stop = 0;
    const to = (x: number): void => { centre.way = W.way * x; centre.speed = W.speed * x; centre.foam = W.foam * x; }, settle = (): void => { me = rebase(me); told(); me0 = me; small = rule(me, false); };
    const well = (o: Any): number => Math.min(o.alive ?? 0, good.up + 0.1) * part((o.round ?? 0) / good.round);
    /** From a moment of the movement on (`from`, ticks after its beginning), other numbers are looked for on top of its own, its answers kept, for the start in the middle; the best one, and how it did. */
    const look3 = (P: Policy, from: number, most: number): { P: Policy; up: number; n: number } => {
      const rows1 = begin(still).slice(); let phase0 = 0, n1 = 0; if (from > 0) move(P, 0, { each: (_, phase) => { rows1.push(judge.read()); phase0 = phase + 1; return phase0 >= from; } }); if (state.fell !== undefined) return { P, up: 0, n: 0 };
      const place = b.now(), knots = Math.max(1, Math.floor((P.end + 12 - phase0) / 6)), dims = knots * M + 1, like3 = Array.from({ length: dims }, (_, i) => Array.from({ length: dims }, (__, j) => (i === j ? 1 : i < dims - 1 && j < dims - 1 && Math.floor(i / knots) === Math.floor(j / knots) ? 0.9 * Math.exp(-0.5 * (i - j) ** 2) : 0)));
      const planOf = (x: ArrayLike<number>): Policy => { const U1 = P.U.slice(); for (let i = 0; i < M; i += 1) { const reach = 1.5 * limit[PARTS[i]][3]; for (let k = phase0; k < T; k += 1) { const f = (k - phase0) / 6, j = Math.min(knots - 1, Math.floor(f)), a = j ? (x[i * knots + j - 1] - 0.5) * 2 * reach : 0, c = (x[i * knots + j] - 0.5) * 2 * reach; U1[k * M + i] = clamp(U1[k * M + i] + a + (c - a) * Math.min(1, f - j), low[i], high[i]); } } return { ...P, U: U1, end: Math.round(clamp(P.end + (x[dims - 1] - 0.5) * 2 * 48, phase0 + 6, T)) }; };
      let best3 = { P, up: -1 }; const try1 = (P1: Policy): number => { n1 += 1; b.back(place); face.foam = foam - centre.foam; more.fill(0); const rows = rows1.slice(); let nose = -90, at1 = 0; const see = (o: Any): void => { if (o.pitch > nose && o.high <= 1.05) { nose = o.pitch; at1 = o.t; } }; rows.forEach(see); move(P1, phase0, { each: () => { const o = judge.read(); rows.push(o); see(o); return o.t - at1 > good.up + 0.15 || o.d < -4; } }); const o = judge.clip(rows, state.fell, state.why), w = Math.min(o.alive ?? 0, good.up + 0.1) * part((o.round ?? 0) / good.round); if (w > best3.up) best3 = { P: P1, up: w }; return w; };
      try1(P); climb((x) => try1(planOf(x)), new Array<number>(dims).fill(0.5), W.wide, 16, Math.ceil(most / 16), dice, like3, () => best3.up >= good.up || clock0() > until); return { ...best3, n: n1 };
    };
    // `begin`: the movement it goes out from is already one for this share of the way.
    if (W.begin) { at = W.begin; to(at); settle(); }
    while (stop < W.stops.length && clock0() < until) {
      const goal1 = Math.min(W.stops[stop], at + step), P0 = me, S0 = S, was0 = me0, small0 = small; to(goal1); let o = go(still, me), n1 = 0; const first1 = `${o.round}/${o.alive}`, looked3: string[] = [];
      for (const [from1, most1] of W.look as [number, number][]) { if (o.fine || clock0() > until) break; const l = look3(me, Math.round((top + from1 / STEP) / hold) * hold, most1), o1 = l.n ? go(still, l.P) : o; looked3.push(`${l.n} from ${from1} s: ${o1.round}/${o1.alive}`); if (well(o1) > well(o)) { me = l.P; o = o1; } }
      while (!o.fine && n1 < W.tries && clock0() < until) { cycle += 1; me = guide(me, W.near, cycle).P; o = go(still, me); n1 += 1; }
      if (!o.fine) { me = P0; S = S0; me0 = was0; small = small0; to(at); step /= 2; say(`  way ${r(W.way * goal1)} deg, speed ${r(100 * W.speed * goal1)} %, foam ${r(W.foam * goal1)} m: not landed after ${n1} rounds (at first ${first1}, ${looked3.length ? `${looked3.join(', ')}, ` : ''} now ${o.round}/${o.alive}); ${minutes()} min`); if (step < 0.02) break; continue; }
      settle(); if (W.all) write({ policy: pack(me), spec: { ...base, trials: { ...base.trials, body: was } }, flick: F, cycle, q: W.near, share: 0, centre: { way: W.way * goal1, speed: W.speed * goal1, foam: W.foam * goal1 }, step: true, unchanged: { ...o, light: undefined, land: undefined } }); at = goal1; step = Math.min(W.step, step * 1.5); say(`  way ${r(centre.way)} deg, speed ${r(100 * centre.speed)} %, foam ${r(centre.foam)} m: lands (at first ${first1}, ${looked3.length ? `${looked3.join(', ')}, ` : ''} ${n1} rounds of learning); ${minutes()} min`);
      if (at < W.stops[stop] - 1e-9) continue; stop += 1; if (!(W.learn > 0)) continue; let q1 = W.q as number, n2 = 0; const end1 = clock0() + W.learn * 60000; let best1 = { P: me, S, w: -1 };
      const weigh = (): void => { const rows = tests.filter((x) => x.late === late[0]).map((x) => go(x, me)), w = rows.filter((x) => x.fine).length + 0.1 * rows.filter((x) => x.round >= good.round).length + (go(still, me).fine ? 0.5 : 0); say(`    over speed ${r(100 * vary.speed)} %, way ${vary.way} deg and foam ${vary.foam} m around it: ${rows.filter((x) => x.round >= good.round).length} of ${rows.length} come round, ${rows.filter((x) => x.fine).length} land; learned at x ${r(q1)}; ${minutes()} min`); if (w > best1.w) best1 = { P: me, S, w }; };
      weigh(); while (clock0() < end1 && clock0() < until) { cycle += 1; n2 += 1; const g = guide(me, q1, cycle), share = g.rows.filter((x) => x.fine).length / g.rows.length; me = g.P; if (share >= 0.5) q1 = Math.min(1, q1 * (share > 0.7 ? 1.25 : 1.12)); else if (share < 0.2) q1 /= 1.1; if (n2 % 5 === 0) { if (go(still, me).fine) settle(); weigh(); } }
      me = best1.P; S = best1.S; settle(); write({ policy: pack(me), spec: { ...base, trials: { ...base.trials, body: was } }, flick: F, cycle, q: q1, share: 0, centre: { ...centre }, worth: best1.w, unchanged: { ...go(still, me), light: undefined, land: undefined } }); say(`  written down for way ${r(centre.way)} deg, speed ${r(100 * centre.speed)} %, foam ${r(centre.foam)} m: ${r(best1.w)}; ${minutes()} min`);
    }
    process.exit(0);
  }
  for (let cycle = 1; job.guide && cycle <= (job.cycles ?? 9999) && clock0() < until; cycle += 1) {
    const G = { check: 10, turn: 10, rounds: 5, ...(job.guide === true ? {} : job.guide) } as Record<string, number>, o = guide(me, q, cycle); me = o.P; const share = o.rows.filter((x) => x.fine).length / o.rows.length, up = o.rows.filter((x) => x.alive >= good.up).length / o.rows.length;
    // Now and then the strength of the answers, the feet's gain and the end by trying, a new course to hold on to, and the count over the whole spread.
    if (cycle % G.turn === 0) { const old2 = me; if (G.rounds) me = improve(me, G.rounds, q, true); if (!go(still, me).fine) me = old2; if (go(still, me).fine) { me = rebase(me); told(); me0 = me; small = rule(me, false); } }
    if (cycle % G.check === 0) { const zero1 = go(still, me), all = count(me, check, `check ${cycle}`);
      say(`  ${minutes()} min, ${rides} rides, feet ${r(me.feet)}, back to the balance ${r((me.end - top) * STEP)} s after the top; unchanged: nose ${zero1.nose}, round ${zero1.round}, up ${zero1.alive}, without weight ${zero1.airy} s, least ${zero1.least}, own speed up ${zero1.rise?.join(' then ')}; spread x ${r(q)}: up ${r(up)}, both ${r(share)}`);
      write({ policy: pack(me), spec: { ...base, trials: { ...base.trials, body: was } }, flick: F, cycle, q, share, up, full: all.good, worth: all.worth, unchanged: { ...zero1, light: undefined, land: undefined } }); if (job.keep) write({ mid: wholeOf(me), free: { ...zero1, light: undefined, land: undefined }, cycle });
      if (all.worth + all.good / all.of > best) { best = all.worth + all.good / all.of; bestP = me; bestS = S; } } else if ((cycle < 4 || cycle % 5 === 1)) say(`  cycle ${cycle}, ${minutes()} min, ${rides} rides, spread x ${r(q)}: up ${r(up)}, both ${r(share)}`);
    if (job.dump && cycle === (job.dump.cycle ?? 6)) { writeFileSync(job.dump.file, JSON.stringify({ hold, top, felt: FELT, lot: [...lot], S: Array.from(S), U: Array.from(me0.U), end: me.end, memory: memory.map((list) => list.map((x) => ({ p: x.p, a: Array.from(x.a, (y) => r(y, 5)), b: Array.from(x.b, (y) => r(y, 5)), u: Array.from(x.u, (y) => r(y, 4)), e: x.e!.map((y) => r(y, 4)), ride: x.ride }))) })); say('  what the rides showed is written down'); process.exit(0); }
    if (!job.fixed) { if (share >= 0.5) q = Math.min(1, q * (share > 0.7 ? 1.2 : 1.1)); else if (share < 0.2 && q > 0.05) q /= 1.1; }
  }
  for (let cycle = 1; !job.guide && cycle <= (job.cycles ?? 999) && clock0() < until; cycle += 1) {
    me = learn(me, q); if (clock0() < until) me = improve(me, I.rounds, q); me = rebase(me); if (!own1 || cycle % 4 === 0) me = land(me, !own1);
    const at = some(20, q, drawn(555 + cycle)).map((draw) => go(draw, me)), share = at.filter((o) => o.fine).length / at.length, up = at.filter((o) => o.alive >= good.up).length / at.length, zero1 = go(still, me), all = count(me, check, `check ${cycle}`);
    say(`  ${minutes()} min, ${rides} rides, feet ${r(me.feet)}, back to the balance ${r((me.end - top) * STEP)} s after the top; unchanged: nose ${zero1.nose}, round ${zero1.round}, up ${zero1.alive}, without weight ${zero1.airy} s, least ${zero1.least}, own speed up ${zero1.rise?.join(' then ')}; spread x ${r(q)}: up ${r(up)}, both ${r(share)}`);
    write({ policy: pack(me), spec: { ...base, trials: { ...base.trials, body: was } }, flick: F, cycle, q, share, up, full: all.good, worth: all.worth, unchanged: { ...zero1, light: undefined, land: undefined } });
    if (job.keep) write({ mid: wholeOf(me), free: { ...zero1, light: undefined, land: undefined }, cycle });
    if (all.worth + all.good / all.of > best) { best = all.worth + all.good / all.of; bestP = me; bestS = S; }
    if (share >= 0.5) q = Math.min(1, q * 1.35); else if (up < 0.1 && q > 0.1) q /= 1.2;
  }
  S = bestS;
  const last = count(bestP, tests, 'made better'), timed = count(bestP, tests, 'made better, by the time since the flick', false);
  // `senses`: which of the things felt the movement needs: the count again with a group of them left out.
  if (job.senses && bestP.K) for (const [name, list] of Object.entries({ 'how the board lies': [0, 1, 2], 'how it turns': [3, 4, 5], 'where the body is': [6, 7, 8], 'how the body moves': [9, 10, 11], 'the way through the water': [12, 13, 14], 'the muscles': [15, 16, 17, 18, 20, 21, 22, 23, 24], everything: FELT.map((_, i) => i) })) {
    const K = bestP.K.slice(); for (let i = 0; i < K.length; i += 1) if (list.includes(i % N)) K[i] = 0; count({ ...bestP, K }, tests, `without ${name}`);
  }
  return { policy: pack(bestP), spec: { ...base, trials: { ...base.trials, body: was } }, flick: F, found: { worth: found.worth, good: found.good }, made: { worth: last.worth, good: last.good, of: last.of }, timed: { worth: timed.worth, good: timed.good }, rides, ticks, minutes: minutes() };
}

if (process.env.THROW) {
  const job = JSON.parse(readFileSync(process.env.THROW, 'utf8')) as Any, OUT = process.env.OUT!;
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  appendFileSync(OUT, `${JSON.stringify(throwing(job, (o) => appendFileSync(OUT, `${JSON.stringify(o)}\n`), (text) => console.log(text)))}\n`);
}
