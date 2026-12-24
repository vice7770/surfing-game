/**
 * Dev only (step 3, part B): the game's own surfer, board and water, with what the balance sends the body replaced by numbers over time (`src/dev/bodyPlan.ts`). They are looked for so that the board goes the way the
 * stiff surfer's board went, and the body the way the paper body went on it (`vertical-turn-means.mjs`, from the game's own start).
 *
 * How: from a moment on, the ride goes on for `look` seconds with the numbers as they are. Then each number is moved a little, one ride each from the same moment (`src/dev/keepRide.ts`), to see what it does to
 * everything after it; and all of them are moved together to where that says the ride keeps to its way (Gauss and Newton's step, inside the numbers' limits, shorter when the step was too bold). After `rounds` of
 * that the first tenth of a second is ridden for good, and it starts again from there. What comes out is one list of numbers for the whole ride; that ride is ridden once more from its start and counted by
 * `vertical-turn.ts`. While the ways on are tried, a fall is counted and the ride goes on; what is ridden for good falls like the game's own.
 *   env ADDRESS=<file> JOB=<json> PART=0/2 OUT=<jsonl> node dist/scripts/vertical-turn-plan.mjs
 * JOB: `{ paths: <jsonl of vertical-turn-path>, take: [lines], parts, every, look, rounds, past, trials, weigh, ends }`. `lookWall` and `steep`: the seconds looked ahead and the rounds from 0.7 s before the foot of the wall on. `ends: 'paper'` (as it comes): the body keeps near the paper body, which knows the whole ride. `ends:
 * 'square'`: the surfer knows `look` seconds and nothing after them; the body only has to stay over the feet, and at the end of what they know it is to stand in balance over the feet's middle.
 * `grow`: a window that has nothing to begin from is looked for bit by bit, 0.4 s first. `later: { from, ...weights }`: other weights (`GO`) from this long after the way's highest nose on.
 * `lead`: the game's surfer begins so many seconds earlier and rides straight to where the stiff one begins (on the strip only). `start`: how much faster, further round, further ahead and further along than the stiff one they come there. `skip`: for so long after that they still ride by their own balance. `hips`: the same for the hips' twist, against the test surfer's own (needs a path that carries it). `sway`: how far the upper body's side swing may be from the paper's, rad, to count as one (none: it only counts how far it is swung out). `known`: the body on paper starts from the answer that `vertical-turn-easy.ts` wrote with the climb. `only: 'paper'`: nothing is ridden, only the paper body's own verdict from that start is written. `then`: how many seconds to go on after the stiff surfer's way has come to its end. There is no way to keep to there: the deck is to lie on the water under it, the nose to point the way the board goes through the water, and the
 * body to stand over the feet. `loose: { from, share }`: from this time on the way counts only for that share, so that staying up comes first. `fixed: { part: number }`: parts held at one number for the whole ride. `limit: { part: [least, most] }`: a part held inside narrower bounds than the balance's own. `white`: the game's own white water behind the foam's line (`src/dev/whiteOn.ts`), and `strip`: what else is another way on the strip. `idle: { part: time }`: a part that is not used before that time, so that the side swing is still there for the turn at the top. `commit`: from 0.7 s before the foot on, how many tenths of what was found are ridden for good at once (as it comes: one). `begin: { file, line, until }`: the numbers found before, in that line of that file, ridden as they are until then, and the search goes on from there.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { ride as count } from './vertical-turn';
// @ts-ignore: plain JavaScript
import * as means from './vertical-turn-means.mjs';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { FaceRide, RIDER_KEYS, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import { keep, putBack, type Kept } from '../src/dev/keepRide';
import { driveBody, valueAt, type BodyPlan, type Part } from '../src/dev/bodyPlan';
import { createWaterSample } from '../src/physics/SurfWater';
import { recordedWave } from './vertical-turn-wave';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const r = (x: number, d = 4): number => Math.round(x * 10 ** d) / 10 ** d, FEET = -0.244, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as Any;
export const options: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
export const wave = await recordedWave();

/** The way to go, tick by tick from 1: the board's middle, nose, up, speed and turning; the body's middle off the board's, and how fast that goes; and what the paper body did: what the ankles were told, the pressure across, the leg. */
interface Way { n: number; at: Float64Array; nose: Float64Array; up: Float64Array; body: Float64Array; go: Float64Array; goes: Float64Array; spin: Float64Array; known: Uint8Array; rest: Float64Array; press: Float64Array; legs: Float64Array; swing: Float64Array; sway: Float64Array; coil: Float64Array; hips: Float64Array }
function wayOf(path: Any, rows: Any[]): Way {
  const n = path.ticks.length, zero = (): Float64Array => new Float64Array((n + 1) * 3), one = (): Float64Array => new Float64Array(n + 1);
  const w: Way = { n, at: zero(), nose: zero(), up: zero(), body: zero(), go: zero(), goes: zero(), spin: zero(), known: new Uint8Array(n + 1), rest: one(), press: one(), legs: one(), swing: one(), sway: one(), coil: one(), hips: one() };
  const q = new Quaternion(), v = new Vector3(), side = path.spec.side as number;
  path.ticks.forEach((o: number[], i: number) => {
    const k = i + 1; q.set(o[4], o[5], o[6], o[7]).normalize();
    w.at.set([o[1], o[2], o[3]], k * 3); w.go.set([o[8], o[9], o[10]], k * 3); w.spin.set([o[11], o[12], o[13]], k * 3); w.coil[k] = ((o[33] ?? 0) * Math.PI) / 180; w.hips[k] = o[34] ?? 0;
    v.set(0, 0, 1).applyQuaternion(q); w.nose.set([v.x, v.y, v.z], k * 3); v.set(0, 1, 0).applyQuaternion(q); w.up.set([v.x, v.y, v.z], k * 3);
  });
  for (const o of rows) {
    const k = Math.round(o.t / STEP); if (k < 1 || k > n) continue;
    w.known[k] = 1; for (let j = 0; j < 3; j += 1) w.body[k * 3 + j] = o.at[j] - w.at[k * 3 + j];
    // `rest` is where the ankle's spring stands, in the board's own signs; the plan's is toward the wall.
    w.rest[k] = side * o.rest; w.press[k] = side * o.cx; w.legs[k] = clamp((0.845 - o.h) / 0.3, 0, 1.5); w.swing[k] = -side * 200 * (o.sx ?? 0); w.sway[k] = side * (o.ax ?? 0);
  }
  for (let k = 1; k < n; k += 1) if (w.known[k] && w.known[k + 1]) for (let j = 0; j < 3; j += 1) w.goes[k * 3 + j] = (w.body[(k + 1) * 3 + j] - w.body[k * 3 + j]) / STEP;
  return w;
}

/** The least and the most of each number, the nudge that shows what it does, and what counts as a lot of it. */
export const LIMIT: Record<Part, [number, number, number, number]> = { across: [-0.15, 0.15, 0.004, 0.1], rest: [-0.25, 0.25, 0.008, 0.2], swing: [-200, 200, 6, 200], legs: [0, 1, 0.03, 0.8], along: [-0.6, 0.6, 0.012, 0.4], hip: [-200, 200, 6, 200], twist: [-100, 100, 4, 100], lean: [-1.6, 1.6, 0.05, 1], shoulders: [-1.6, 1.6, 0.05, 1] };
/**
 * What counts as one: the nose and the deck's up off the way (as lengths of a unit arrow), the board's place along the wave, up and ahead, m, the body's place over the board, m; at the end of a window the two speeds, m/s, and the
 * board's turning, rad/s; the numbers' own size and jumps, in shares of "a lot"; the body off its posture, m, the point it falls to past the feet's edge across and along, m, and the side swing and the hips' twist used up, rad;
 * and with `ends: 'square'` that point off the feet's middle at the end, m.
 */
const GO = { nose: 0.2, up: 0.25, at: [0.25, 0.12, 0.12], body: 0.12, speed: 0.6, bodySpeed: 0.4, spin: 2, size: 3, jump: 2, lost: 0.04, past: 0.08, pastAlong: 0.2, swing: 6, twist: 4, square: 0.03 };
const EACH = 18, END = 11, FOOT = { across: 0.13, along: 0.375 };

/** The game's surfer put where the stiff one was put, with the same hands. */
export function specOf(path: Any, job: Any): FaceSpec {
  const S = path.spec, T = S.two;
  return { shape: S.shape, side: S.side, ...(S.strip ? { strip: { ...S.strip, ...job.strip } } : {}), ...(job.white ? { white: job.white } : {}), along: S.along, ahead: S.ahead, speed: S.speed, heading: S.heading, ...(S.moment !== undefined ? { moment: S.moment } : {}), top: 80, contact: 'square', start: 0.3, up: 180, high: 0, stance: 'R2', button: 'none', two: { at: T.at, push: job.push ?? 1, turn: T.turn, rest: T.rest, high: T.high, back: T.back }, ...(job.trials ? { trials: job.trials } : {}) } as FaceSpec;
}

/** `lead`: the game's surfer begins so many seconds before the stiff one, goes straight ahead with the balance it has, and comes to the place, the speed and the heading the stiff one begins with, folded and in balance. Found by trying: a miss is taken off the start, seven times. */
function earlier(path: Any, spec: FaceSpec, ticks: number, off: Any = {}): FaceSpec {
  const P = path.spec, S = { ...P, speed: P.speed + (off.speed ?? 0), heading: P.heading + (off.heading ?? 0), ahead: P.ahead + (off.ahead ?? 0), along: P.along + (off.along ?? 0) }, two = { ...(spec as Any).two, at: S.two.at + ticks * STEP }, s: Any = { ...spec, two, ahead: S.ahead - (S.speed * Math.cos((S.heading * Math.PI) / 180) - 7) * ticks * STEP, along: S.along - (S.speed * Math.sin((S.heading * Math.PI) / 180) - 6) * ticks * STEP };
  for (let n = 0; n < 7; n += 1) {
    const run = new FaceRide(s, options), v = run.session.board.velocity;
    for (let k = 0; k < ticks; k += 1) run.step();
    s.speed = r(s.speed + S.speed - Math.hypot(v.x, v.z)); s.ahead = r(s.ahead + S.ahead - run.ahead); s.along = r(s.along + S.along - run.along); s.heading = r(s.heading + S.heading - run.drive.turned);
  }
  return s as FaceSpec;
}

/** Solves A x = b for a symmetric A by elimination with pivots; A and b are used up. */
function solve(A: Float64Array, b: Float64Array, n: number): Float64Array {
  for (let c = 0; c < n; c += 1) {
    let p = c; for (let i = c + 1; i < n; i += 1) if (Math.abs(A[i * n + c]) > Math.abs(A[p * n + c])) p = i;
    if (Math.abs(A[p * n + c]) < 1e-12) continue;
    if (p !== c) { for (let j = c; j < n; j += 1) { const t = A[c * n + j]; A[c * n + j] = A[p * n + j]; A[p * n + j] = t; } const t = b[c]; b[c] = b[p]; b[p] = t; }
    for (let i = c + 1; i < n; i += 1) { const f = A[i * n + c] / A[c * n + c]; if (f === 0) continue; for (let j = c; j < n; j += 1) A[i * n + j] -= f * A[c * n + j]; b[i] -= f * b[c]; }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i -= 1) { let s = b[i]; for (let j = i + 1; j < n; j += 1) s -= A[i * n + j] * x[j]; x[i] = Math.abs(A[i * n + i]) < 1e-12 ? 0 : s / A[i * n + i]; }
  return x;
}

export function look(path: Any, job: Any): Any {
  const limit = { ...LIMIT }; for (const [k, [lo, hi]] of Object.entries((job.limit ?? {}) as Record<Part, [number, number]>)) limit[k as Part] = [lo, hi, LIMIT[k as Part][2], Math.min(LIMIT[k as Part][3], (hi - lo) / 2)];
  const every = job.every ?? 0.1, per = Math.round(every / STEP), parts = (job.parts ?? ['rest', 'swing', 'legs', 'along', 'twist']) as Part[], P = parts.length, ahead = Math.round((job.look ?? 0.7) / every), wide = Math.round((job.lookWall ?? job.look ?? 0.7) / every), lead = Math.round((job.lead ?? 0) * 60), skip = Math.round((job.skip ?? 0) * 60), spec = lead ? earlier(path, specOf(path, job), lead, job.start) : specOf(path, job), go = { ...GO, ...job.weigh };
  const run = new FaceRide(spec, options, wave), held: { plan?: BodyPlan; own?: Partial<Record<Part, number>> } = {}, { session } = run, { board } = session, rider = session.rider as Any;
  driveBody(run, held);
  // While ways on are tried, a fall is only counted.
  const letGo = rider.separate.bind(rider); let soft = false, fell = 0;
  rider.separate = (cause: string): void => { if (soft) fell += 1; else letGo(cause); };
  // The paper body on the stiff board's path, from where the game's own begins.
  const last = Math.min(path.ticks.length, job.known ? path.paper.to : Math.round((path.best.t + (job.past ?? 1) + 0.5) * 60)), D = means.deckOf(path, (skip + 1) * STEP, last * STEP, FEET), L = { ...means.LIMITS, swing: 0, hip: 0, ankle: 1, ...job.paper };
  D.need = means.needOf(path, D, FEET);
  D.load = Float64Array.from({ length: D.n }, (_, k) => { const o = path.ticks[D.first - 1 + k]; return Math.max(0, (o[14] * D.R[k * 9 + 3] + o[15] * D.R[k * 9 + 4] + o[16] * D.R[k * 9 + 5]) / means.G); });
  for (let k = 0; k < lead + skip - 1; k += 1) run.step();
  // `fixed`: parts held at one number for the whole ride (`{ swing: 0 }`: the side swing is never asked for anything and comes back upright by itself). The plan takes over from what the balance itself asked for last, on the
  // tick on which it will in the ride from the start, so that that ride is this one to the bit.
  const still = Object.fromEntries(Object.entries(job.fixed ?? {}).map(([k, value]) => [k, [value as number]])) as Partial<BodyPlan>, whole: BodyPlan = { from: (lead + skip) * STEP, every, ...still };
  for (const k of parts) whole[k] = [r(clamp(k === 'legs' ? job.legs0 ?? held.own?.legs ?? 1 : held.own?.[k] ?? 0, limit[k][0], limit[k][1]), 5)];
  if (lead + skip) { held.plan = whole; run.step(); }
  const p = rider.position, v = rider.velocity, begin = Float64Array.from([p.x + v.x * STEP, p.y + v.y * STEP, p.z + v.z * STEP, v.x, v.y, v.z, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]);
  if (lead) { const o = path.ticks[skip], c = board.position, u = board.velocityAt(c, new Vector3()); begin.set([o[1] + p.x - c.x + (v.x - u.x) * STEP, o[2] + p.y - c.y + (v.y - u.y) * STEP, o[3] + p.z - c.z + (v.z - u.z) * STEP, o[8] + v.x - u.x, o[9] + v.y - u.y, o[10] + v.z - u.z]); }
  const weigh = { reach: 1 / 0.05, along: 1 / 0.02, near: 1 };
  let S = means.solve(D, L, weigh, undefined, 220, begin);
  // `known`: the answer that came with the climb, from where our surfer is now.
  if (job.known) { const U = new Float64Array(D.n * 9), old = path.paper.U as number[], miss = (skip - path.paper.from) * 9; for (let i = 0; i < U.length; i += 1) U[i] = old[i + miss] ?? 0; const one = means.solve(D, L, weigh, { U }, 150, begin); if (one.cost < S.cost) S = one; }
  const wrong = means.verdict(D, L, S), way = wayOf(path, means.shown(D, S));
  // `only: 'paper'`: no ride, just what the paper body lacks when it begins as the game's surfer does, standing up straight.
  if (job.only === 'paper') return { path: path.n, wrong, cost: S.cost, ...(job.rows ? { rows: means.shown(D, S) } : {}) };
  const leave = new Set<object>([run.face, board.shape as object, spec as object, ...(wave ? [wave] : [])]), nose = new Vector3(), up = new Vector3(), vel = new Vector3();
  // Where the wave's own frame is, tick by tick: the white's end and the crest beside it. The way is kept in that frame, so that the ride may be a little ahead of it or behind it in time (`shift`, ticks).
  const span = lead + way.n + Math.round((job.then ?? 0) * 60) + Math.max(ahead, wide) * per + 1, gap = lead ? -run.side * ((spec.along ?? 0) - path.spec.along) : 0, fx = new Float64Array(span + 1), fz = new Float64Array(span + 1), face = run.face as Any, kept = face.time;
  for (let k = 0; k <= span; k += 1) { face.time = k * STEP; if (wave) { fx[k] = wave.front; fz[k] = wave.crestAt(wave.front + wave.way); } else { fx[k] = run.side * face.peel * k * STEP; fz[k] = face.crestAt(k * STEP); } }
  face.time = kept;
  let shift = -lead;
  const paper = job.ends !== 'square', wayEnd = way.n - 1, water = createWaterSample(), way2 = new Vector3();
  /** How far the ride is from the way at tick `now`, into `out` from `o` on: EACH numbers, and with `last` END more, how fast it leaves it. */
  const off = (now: number, out: Float64Array, o: number, end: boolean): void => {
    const k = clamp(now + shift, 1, way.n) * 3, K = k / 3, N = Math.min(span, now), dx = fx[N] - fx[K] + gap, dz = fz[N] - fz[K], c = board.position, b = rider.position, u = board.velocityAt(c, vel), w = board.angularVelocity;
    Object.assign(go, K * STEP > since ? other : usual);
    nose.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation);
    out[o] = (nose.x - way.nose[k]) / go.nose; out[o + 1] = (nose.y - way.nose[k + 1]) / go.nose; out[o + 2] = (nose.z - way.nose[k + 2]) / go.nose;
    out[o + 3] = (up.x - way.up[k]) / go.up; out[o + 4] = (up.y - way.up[k + 1]) / go.up; out[o + 5] = (up.z - way.up[k + 2]) / go.up;
    out[o + 6] = (c.x - way.at[k] - dx) / go.at[0]; out[o + 7] = (c.y - way.at[k + 1]) / go.at[1]; out[o + 8] = (c.z - way.at[k + 2] - dz) / go.at[2];
    const fall = rider.human.state, light = rider.human.frozen, past = now + shift > wayEnd;
    if (past) {
      // After the way: the nose along the board's own way through the water, the deck on the water, no place to be at.
      run.water.sampleAt(c.x, c.y, c.z, water); way2.set(u.x - water.flowX, u.y - water.flowY, u.z - water.flowZ); const pace = way2.length(), sure = Math.min(1, pace / 3); way2.divideScalar(Math.max(0.1, pace));
      out[o] = (sure * (nose.x - way2.x)) / (2 * go.nose); out[o + 1] = (sure * (nose.y - way2.y)) / (2 * go.nose); out[o + 2] = (sure * (nose.z - way2.z)) / (2 * go.nose);
      out[o + 3] = (up.x - water.normalX) / (2 * go.up); out[o + 4] = (up.y - water.normalY) / (2 * go.up); out[o + 5] = (up.z - water.normalZ) / (2 * go.up); out[o + 6] = out[o + 7] = out[o + 8] = 0;
    }
    out[o + 12] = Math.max(0, rider.postureError - 0.01) / go.lost; out[o + 13] = light ? 0 : Math.max(0, Math.abs(fall.across) - FOOT.across) / go.past; out[o + 14] = light ? 0 : Math.max(0, Math.abs(fall.along) - FOOT.along) / go.pastAlong;
    // With `sway` the upper body keeps near the paper's own side swing: over the top it goes from one side to the other.
    out[o + 15] = job.sway && !past && way.known[K] ? (run.side * rider.swing.angle - way.sway[K]) / job.sway : rider.swing.angle / go.swing; 
    // With `hips` the shoulders keep near the test surfer's own twist against the board: wound up on the way and thrown over at the top.
    out[o + 16] = job.hips && !past ? (-run.side * rider.twistBody.angle - way.coil[K]) / job.hips : rider.twistBody.angle / go.twist;
    // `weight: { least, from, to, most, before }`: what the feet are to carry, in body weights: no less than `least` from `from` to `to` (s from the way's highest nose), so that they can tip the board; no more than `most` from `before` until then.
    out[o + 17] = 0; if (job.weight && !past) { const W = job.weight, t = K * STEP - path.best.t, load = rider.feetLoad / (rider.mass * 9.81); if (t >= W.from && t <= W.to) out[o + 17] = Math.max(0, W.least - load) / 0.2; else if (W.most && t < W.from && t >= W.before) out[o + 17] = Math.max(0, load - W.most) / 0.3; }
    if (past) { out[o + 9] = light ? 0 : fall.across / go.body; out[o + 10] = light ? 0 : fall.along / (3 * go.body); out[o + 11] = 0; }
    else if (paper && way.known[K]) { out[o + 9] = (b.x - c.x - way.body[k]) / go.body; out[o + 10] = (b.y - c.y - way.body[k + 1]) / go.body; out[o + 11] = (b.z - c.z - way.body[k + 2]) / go.body; } else out[o + 9] = out[o + 10] = out[o + 11] = 0;
    const loose = !past && job.loose && now * STEP > job.loose.from ? (job.loose.share as number) : 1;
    if (loose < 1) for (let j = 0; j < 12; j += 1) out[o + j] *= loose;
    if (!end) return;
    o += EACH;
    if (past) { for (let j = 0; j < END; j += 1) out[o + j] = 0; out[o + 9] = light ? 0 : fall.across / go.square / 2; out[o + 10] = light ? 0 : fall.along / (6 * go.square); return; }
    out[o] = 2 * (u.x - way.go[k]) / go.speed; out[o + 1] = 2 * (u.y - way.go[k + 1]) / go.speed; out[o + 2] = 2 * (u.z - way.go[k + 2]) / go.speed;
    if (paper && way.known[K]) { out[o + 3] = 2 * (rider.velocity.x - u.x - way.goes[k]) / go.bodySpeed; out[o + 4] = 2 * (rider.velocity.y - u.y - way.goes[k + 1]) / go.bodySpeed; out[o + 5] = 2 * (rider.velocity.z - u.z - way.goes[k + 2]) / go.bodySpeed; } else out[o + 3] = out[o + 4] = out[o + 5] = 0;
    out[o + 6] = 2 * (w.x - way.spin[k]) / go.spin; out[o + 7] = 2 * (w.y - way.spin[k + 1]) / go.spin; out[o + 8] = 2 * (w.z - way.spin[k + 2]) / go.spin;
    if (loose < 1) for (let j = 0; j < 9; j += 1) out[o + j] *= loose;
    out[o + 9] = (paper && loose === 1) || light ? 0 : fall.across / go.square; out[o + 10] = (paper && loose === 1) || light ? 0 : fall.along / (3 * go.square);
  };
  // `later: { from, ...weights }`: other weights from this long after the way's highest nose on (below it for a negative number).
  const usual = { ...go }, other = { ...go, ...job.later }, since = job.later ? path.best.t + (job.later.from as number) : Infinity;
  const until = lead + Math.min(way.n - 1, Math.round((path.best.t + (job.past ?? 1)) * 60)), end = until + Math.round((job.then ?? 0) * 60), trace: Any[] = [], here = new Float64Array(EACH + END);
  let at = lead + skip, ticks = 0, before: number[][] | undefined, tail: BodyPlan | undefined;
  const began = Date.now();
  // The first part as found before.
  if (job.begin) {
    const old = JSON.parse(readFileSync(job.begin.file, 'utf8').trim().split('\n')[job.begin.line ?? 1]) as Any, plan = old.spec.trials.body as Any, knots = Math.round((job.begin.until - (lead + skip) * STEP) / every);
    if (plan.every < 0.05) {
      // Numbers for every tick: they are ridden as they are, and the search goes on from there with its own.
      const go = Math.round(job.begin.until * 60); held.plan = tail = plan; shift = old.shift ?? shift;
      while (at < go && rider.attached) { run.step(); at += 1; }
      whole.from = at * STEP; for (const k of parts) whole[k] = [valueAt(plan[k], plan, at * STEP) ?? 0];
    } else {
    for (const k of parts) whole[k] = plan[k] ? plan[k].slice(0, knots + 1) : whole[k];
    held.plan = whole; shift = old.trace?.[knots - 1]?.[3] ?? old.shift ?? shift;
    while (at < lead + skip + knots * per && rider.attached) { run.step(); at += 1; }
    if (old.trace) trace.push(...old.trace.slice(0, knots));
    }
    if (!tail) before = parts.map((k) => Array.from({ length: Math.max(ahead, wide) + 1 }, (_, j) => (plan[k] ? plan[k][Math.min(plan[k].length - 1, knots + j)] : 0)));
  }
  while (at < end && rider.attached) {
    if (at > lead && at + shift < wayEnd) {
      const own = shift; let best = Infinity, to = own;
      for (let d = -3; d <= 3; d += 1) { shift = clamp(own + d, -lead - 18, -lead + 18); off(at, here, 0, true); let c = 0.02 * d * d; for (const x of here) c += x * x; if (c < best) { best = c; to = shift; } }
      shift = to;
    }
    const near = (at - lead) * STEP > path.foot.t - 0.7, most = near ? wide : ahead, stop = job.then ? end + most * per : lead + way.n - 1, full = Math.min(most, Math.ceil((stop - at) / per)), snap0 = keep([run], leave), time0 = run.face.time;
    // With `grow` a window that has nothing to begin from is looked for bit by bit: a short one first, then longer ones from what the shorter one found.
    let begins = before, x = new Float64Array(0), start = 0, c = 0, steps = full, snaps: Kept[] = [snap0], times = [time0];
    for (const reach of job.grow && !before ? [4, 6, 8, 10, 12].filter((n) => n < full).concat(full) : [full]) {
    steps = reach;
    const size = steps * P, till = Math.min(stop, at + steps * per), long = (till - at) * EACH + END;
    const now = parts.map((k) => whole[k]![whole[k]!.length - 1]);
    snaps = [snap0]; times = [time0];
    const planOf = (x: ArrayLike<number>): BodyPlan => { const plan: BodyPlan = { from: at * STEP, every, ...still }; parts.forEach((k, i) => { plan[k] = [now[i], ...Array.from({ length: steps }, (_, j) => x[i * steps + j])]; }); return plan; };
    /** Rides on with the numbers `x` from the window's knot `from`, writes how far off every tick is, and gives the cost of the falls. With `mark` it keeps the ride at every knot. */
    const go2 = (x: ArrayLike<number>, from: number, out: Float64Array, mark?: Kept[], when?: number[]): number => {
      putBack(snaps[from]); run.face.time = times[from]; held.plan = planOf(x); soft = true; fell = 0;
      let bad = 0;
      for (let k = at + from * per + 1; k <= till; k += 1) {
        if (mark && (k - at - 1) % per === 0 && k > at + 1) { const j = (k - at - 1) / per; mark[j] = keep([run], leave); when![j] = run.face.time; }
        run.step(); ticks += 1; if (fell > 0) bad += 1;
        off(k, out, (k - at - 1) * EACH, k === till);
      }
      soft = false;
      return bad * (job.fall ?? 30);
    };
    // `legWay`: how far the legs are to be folded over time ([s from the way's highest nose, `legs`], straight lines between), in place of what the paper body did.
    const legWay = (n: number): number => { const L = job.legWay as [number, number][], t = n * STEP - path.best.t; let i = 0; while (i + 1 < L.length && L[i + 1][0] <= t) i += 1; const a = L[i], b = L[Math.min(L.length - 1, i + 1)]; return t <= a[0] || b === a ? a[1] : a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); };
    // What the numbers themselves cost: far from what the paper body did, and jumps.
    const wish = parts.flatMap((k) => Array.from({ length: steps }, (_, i) => { const n = clamp(at + shift + (i + 1) * per, 1, way.n); return k === 'rest' ? (paper ? way.rest[n] : 0) : k === 'across' ? (paper ? way.press[n] : 0) : k === 'legs' ? (job.legWay ? legWay(n) : n + 5 >= wayEnd && job.then ? 0.4 : way.legs[Math.min(way.n, n + 5)]) : k === 'swing' && paper && L.swing > 0 ? way.swing[n] : k === 'twist' && job.hips ? way.hips[n] : 0; }));
    // `hold: { part: times }`: held so many times closer to its wish than usual.
    const hold = (i: number): number => (go.size / 3) * (job.hold?.[parts[i]] ?? 1);
    const own = (x: ArrayLike<number>): number => { let c = 0; for (let i = 0; i < P; i += 1) for (let j = 0; j < steps; j += 1) { const w = limit[parts[i]][3], a = x[i * steps + j]; c += ((a - wish[i * steps + j]) / w * hold(i)) ** 2 + ((a - (j ? x[i * steps + j - 1] : now[i])) / w * go.jump / 2) ** 2; } return c; };
    const sum = (R: Float64Array): number => { let c = 0; for (const x of R) c += x * x; return c; };
    // `idle: { part: time }`: not to be used before that time.
    const idle = (m: number): boolean => (job.idle?.[parts[Math.floor(m / steps)]] ?? -1) > (at + ((m % steps) + 1) * per) * STEP + 1e-6;
    const bound = (x: Float64Array): Float64Array<ArrayBuffer> => Float64Array.from(x).map((value, i) => { const [a, b] = limit[parts[Math.floor(i / steps)]]; return idle(i) ? 0 : r(clamp(value, a, b), 5); });
    x = bound(Float64Array.from(begins ? parts.flatMap((_, i) => Array.from({ length: steps }, (_, j) => (j + 1 < begins![i].length || (begins === before && j < begins![i].length) ? begins![i][Math.min(begins![i].length - 1, j + 1)] : wish[i * steps + j]))) : wish));
    let R = new Float64Array(long), marks: Kept[] = [snaps[0]], when = [times[0]], stiff = job.stiff ?? 0.03;
    c = go2(x, 0, R, marks, when) + sum(R) + own(x);
    if (reach === full || !start) start = c;
    for (let round = 0; round < (near ? job.steep ?? job.rounds ?? 2 : job.rounds ?? 2); round += 1) {
      for (let j = 1; j < steps; j += 1) { snaps[j] = marks[j]; times[j] = when[j]; }
      // What each number does.
      const J = new Float64Array(size * long), R2 = new Float64Array(long);
      for (let i = 0; i < P; i += 1) for (let j = 0; j < steps; j += 1) {
        const m = i * steps + j, [, most, nudge] = limit[parts[i]], step = x[m] + nudge > most ? -nudge : nudge, y = x.slice(); y[m] += step;
        if (idle(m)) continue;
        R2.set(R); go2(y, j, R2);
        for (let q = j * per * EACH; q < long; q += 1) J[m * long + q] = (R2[q] - R[q]) / step;
      }
      const A = new Float64Array(size * size), g = new Float64Array(size);
      for (let a = 0; a < size; a += 1) {
        for (let b = a; b < size; b += 1) { let s = 0; for (let q = 0; q < long; q += 1) s += J[a * long + q] * J[b * long + q]; A[a * size + b] = A[b * size + a] = s; }
        let s = 0; for (let q = 0; q < long; q += 1) s += J[a * long + q] * R[q]; g[a] = s;
      }
      for (let i = 0; i < P; i += 1) for (let j = 0; j < steps; j += 1) {
        const m = i * steps + j, w = limit[parts[i]][3], s1 = (hold(i) / w) ** 2, s2 = (go.jump / 2 / w) ** 2;
        A[m * size + m] += s1 + s2; g[m] += s1 * (x[m] - wish[m]) + s2 * (x[m] - (j ? x[m - 1] : now[i]));
        if (j + 1 < steps) { A[m * size + m] += s2; A[m * size + m + 1] -= s2; A[(m + 1) * size + m] -= s2; g[m] -= s2 * (x[m + 1] - x[m]); }
      }
      let better = false;
      for (let tries = 0; tries < 5 && !better; tries += 1) {
        // The step, with the numbers that would leave their limits held there.
        const fixed = Uint8Array.from({ length: size }, (_, m) => (idle(m) ? 1 : 0)), to = new Float64Array(size);
        for (let pass = 0; pass < 6; pass += 1) {
          const free = [...fixed.keys()].filter((m) => !fixed[m]), n = free.length, B = new Float64Array(n * n), h = new Float64Array(n);
          free.forEach((m, a) => { free.forEach((q, b) => { B[a * n + b] = A[m * size + q]; }); B[a * n + a] += stiff * A[m * size + m] + 1e-9; let s = -g[m]; for (let q = 0; q < size; q += 1) if (fixed[q]) s -= A[m * size + q] * to[q]; h[a] = s; });
          const d = solve(B, h, n); let out = false;
          free.forEach((m, a) => { const [lo, hi] = limit[parts[Math.floor(m / steps)]]; to[m] = d[a]; if (x[m] + d[a] < lo - 1e-9) { to[m] = lo - x[m]; fixed[m] = 1; out = true; } else if (x[m] + d[a] > hi + 1e-9) { to[m] = hi - x[m]; fixed[m] = 1; out = true; } });
          if (!out) break;
        }
        const y = bound(x.map((value, m) => value + to[m])), R3 = new Float64Array(long), marks3: Kept[] = [snaps[0]], when3 = [times[0]], c3 = go2(y, 0, R3, marks3, when3) + sum(R3) + own(y);
        if (c3 < c) { better = true; const gain = (c - c3) / c; x = y; R = R3; c = c3; marks = marks3; when = when3; stiff = Math.max(1e-3, stiff * 0.3); if (gain < 0.005) round = 99; } else stiff *= 8;
      }
      if (!better) break;
    }
    if (reach < full) { begins = parts.map((_, i) => [now[i], ...Array.from({ length: steps }, (_, j) => x[i * steps + j])]); if (job.say) console.log('  as far as', r(reach * every, 1), 's:', r(c, 0)); }
    }
    // The first step of it is ridden, or the first `commit` ones.
    const commit = Math.min(steps, near ? job.commit ?? 1 : 1);
    before = parts.map((_, i) => Array.from({ length: steps }, (_, j) => x[i * steps + Math.min(steps - 1, j + commit - 1)]));
    putBack(snaps[0]); run.face.time = times[0];
    for (let n = 0; n < commit && at < end && rider.attached; n += 1) {
      parts.forEach((k, i) => { whole[k]!.push(x[i * steps + n]); }); held.plan = whole;
      for (let k = 0; k < per && at < end && rider.attached; k += 1) { run.step(); at += 1; }
      off(at, here, 0, false);
      const far = (i: number, w: number | number[]): number => r(Math.hypot(...[0, 1, 2].map((j) => here[i + j] * (typeof w === 'number' ? w : w[j]))), 2);
      trace.push([r(at * STEP, 2), r(start, 0), r(c, 0), shift, far(0, go.nose), far(3, go.up), far(6, go.at), far(9, go.body), r(rider.swing.angle * 57.3, 0), r(rider.twistBody.angle * 57.3, 0), ...(job.places ? [board.position.x, board.position.y, board.position.z, rider.position.x, rider.position.y, rider.position.z] : [])]);
      if (job.say) console.log(...trace[trace.length - 1], 'nose', r(Math.asin(nose.y) * 57.3, 0), 'x', parts.map((k, i) => `${k} ${r(x[i * steps + n], 2)}`).join(' '), rider.attached ? '' : `FELL ${rider.fallTest}`);
    }
  }
  whole.till = r(at * STEP + 5e-5, 4);
  let body = whole;
  if (tail) { const one: BodyPlan = { from: tail.from, every: STEP, till: whole.till }, a = Math.round(tail.from * 60), z = Math.round(whole.from * 60); for (const k of parts) one[k] = Array.from({ length: at - a + 1 }, (_, i) => (a + i <= z ? valueAt(tail![k], tail!, (a + i) * STEP) : valueAt(whole[k], whole, (a + i) * STEP)) ?? 0); body = one; }
  const full = { ...spec, trials: { ...job.trials, body } }, b = board.position;
  return { path: path.n, name: path.name, spec: full, seconds: r(at * STEP, 2), fell: rider.attached ? '' : `${rider.separation}/${rider.fallTest}`, shift, trace, ticks, wall: r((Date.now() - began) / 1000, 1), paper: { reach: wrong.reach, ankle: wrong.ankle, off: wrong.off?.all }, last: [b.x, b.y, b.z], ride: count(full, at * STEP + (job.after ?? 2), false) };
}

if (process.env.JOB) {
  const job = JSON.parse(readFileSync(process.env.JOB, 'utf8')) as Any, [part, of] = (process.env.PART ?? '0/1').split('/').map(Number), OUT = process.env.OUT!;
  const paths = readFileSync(job.paths, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any);
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  (job.take as number[]).forEach((i, n) => {
    if (n % of !== part) return;
    const o = look(paths[i], job);
    if (job.only === 'paper') { appendFileSync(OUT, `${JSON.stringify({ i, ...o })}\n`); return; }
    appendFileSync(OUT, `${JSON.stringify({ i, stiff: { best: paths[i].best, foot: paths[i].foot, down: paths[i].down }, ...o })}\n`);
    console.log(i, o.seconds, 's ridden,', o.wall, 's,', o.ticks, 'ticks, nose', o.ride.noseFlat, 'at', o.ride.flatHigh, 'end', o.ride.end, o.ride.lastT);
  });
}
