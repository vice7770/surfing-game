/**
 * The answers of a whole ride at a wall (order 24, steps B and C): how much each of the body's numbers has to change for each thing that is off, all along the ride. "Off" is told against the ride itself at the same moment of it, in what a
 * surfer feels (`FELT` of `scripts/vertical-turn-throw.ts`: how the board lies and turns, where the body is and how it moves, the board's way through the water, the muscles), in the place on the wall, and in what the body still has under
 * way (`UNDER_WAY`: orders on their way to the ankles, the hips' fold). With these a stretch of 0.05 s is foretold to 1 to 9 % of what changes in it; without the last ones, and with a body that didn't remember where it was put, it was 10
 * to 50 %, and answers made from that held nobody.
 *
 * How they are made: the ride is ridden as it is and kept every `hold` ticks. From each of these moments everything is moved a little to both sides, one thing at a time, and so is each number; what is off a stretch later gives the rule of
 * that stretch (A and B). With `toward`, the wall itself is changed a little too, so the answers also say what a somewhat other wall asks for. From the end backwards the linear quadratic regulator turns the rules into answers (K): the least
 * that brings the surfer back to the ride, a change of a number costing `price`.
 */
import { Quaternion, Vector3 } from 'three';
import { FELT, LOAD, RAW, apart, feel, shift, solveAll } from '../../../../scripts/vertical-turn-throw';
import { judgeOf, type Row } from '../../../../scripts/vertical-turn-free';
import { PARTS, valueAt, type BodyPlan, type Part } from '../../../../src/dev/bodyPlan';
import type { FaceRide } from '../../../../src/dev/faceRide';
import { keep, putBack, type Kept } from '../../../../src/dev/keepRide';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { EASIER, LIMIT, STEP, begin, clamp, highOf, judge, r, waveOf, type Any, type Ride, type Wall } from './wholeRide';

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
const LIMITS = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1], along: [-0.3, 0.3, 0.012, 0.2] } as typeof LIMIT;

const wet = createWaterSample(), lies = new Float64Array(RAW), n0 = new Vector3(), v = new Vector3(), arm = new Vector3(), turn = new Quaternion();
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
function gently(run: FaceRide, act: () => void): void {
  const { board, rider } = run.session as Any, sb = rider.standingBody, leave = new Set<object>([run.face, board.shape as object, run.spec as object, run.water as object]), snap = keep([run.session], leave), mass = (): Float64Array => { board.advance(1e-9, run.water, 0); const m = board.previousAddedMass.slice(); putBack(snap); run.water.setSampleTime?.(0); return m; };
  const m0 = mass(); act(); const m1 = mass();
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

/**
 * `A`, `B`: what each stretch makes of what is off and of a change of the numbers; `P`: what it costs from there on to be off, at the beginning of each stretch and at the end; `n`: how many things are told, with the wall one more;
 * `high`: the height of the ride's own wall, m; `entry`: where and how fast the surfer comes to the plan's beginning (along and ahead, m and m/s).
 */
export interface Answers { from: number; ticks: number; hold: number; parts: Part[]; n: number; S: Float64Array; K: Float64Array; price: number; A: Float64Array[]; B: Float64Array[]; P: Float64Array[]; high: number; entry: [number, number, number, number] }
interface Bench { run: FaceRide; body: BodyPlan; held: Any; now: () => { at: Kept; time: number }; back: (p: { at: Kept; time: number }) => void; fell: () => string }
export function bench(o: Ride, w: Wall): Bench {
  const { run, held, body } = begin(o, w), rider = run.session.rider as Any; let why = ''; rider.separate = (c: string): void => { why ||= `${c}/${rider.fallTest}`; };
  const wave = waveOf(w), leave = new Set<object>([run.face, run.session.board.shape as object, run.spec as object, ...(wave ? [wave] : [])]);
  return { run, body, held, now: () => ({ at: keep([run], leave), time: run.face.time }), back: (p) => { putBack(p.at); run.face.time = p.time; run.water.setSampleTime?.(0); why = ''; }, fell: () => why };
}
const times = (a: Float64Array, b: Float64Array, n: number, m: number, l: number): Float64Array => { const c = new Float64Array(n * l); for (let i = 0; i < n; i += 1) for (let k = 0; k < m; k += 1) { const x = a[i * m + k]; if (x) for (let j = 0; j < l; j += 1) c[i * l + j] += x * b[k * l + j]; } return c; };
const turned = (a: Float64Array, n: number, m: number): Float64Array => { const c = new Float64Array(n * m); for (let i = 0; i < n; i += 1) for (let j = 0; j < m; j += 1) c[j * n + i] = a[i * m + j]; return c; };

export interface Making { prices: number[]; hold?: number; small?: number;
  /** The wall a little further on and, where there is one, as much back, when the answers are to say what another wall asks for: "off by 1" is the first of them. */
  toward?: Wall[] }
/** The rules of all stretches of a ride, and from them answers for each price; `same`, `moved`: how exact riding again and moving are, in small differences. */
export function answersOf(o: Ride, w: Wall, job: Making): { list: Answers[]; same: number; moved: number } {
  const hold = job.hold ?? 3, small = job.small ?? 0.1, b = bench(o, w), { run, body, held } = b, parts = PARTS.filter((k) => body[k]), M = parts.length, from = Math.round(body.from / STEP), J = Math.floor((Math.round((body.till ?? 4) / STEP) - from) / hold), ticks = J * hold, S = new Float64Array((ticks + 1) * W), entry: Answers['entry'] = [0, 0, 0, 0];
  while (Math.round(run.time / STEP) < from) { if (Math.round(run.time / STEP) === from - 4) { entry[2] = -run.along; entry[3] = -run.ahead; } run.step(); } entry[0] = run.along; entry[1] = run.ahead; entry[2] = (entry[2] + run.along) / (4 * STEP); entry[3] = (entry[3] + run.ahead) / (4 * STEP);
  const places = [b.now()]; sense(run, S, 0); for (let k = 1; k <= ticks; k += 1) { run.step(); sense(run, S, k * W); if (k % hold === 0) places.push(b.now()); }
  const n = Z + (job.toward ? 1 : 0), more = Object.fromEntries(parts.map((k) => [k, 0])) as Record<Part, number>, here = new Float64Array(W), d = new Float64Array(Z), a1 = new Float64Array(Z), a2 = new Float64Array(Z); held.more = (k: Part): number => more[k] ?? 0;
  const go = (j: number, out: Float64Array, q = 1): void => { for (let k = 0; k < hold; k += 1) run.step(); sense(run, here, 0, q); off(here, S, (j + 1) * hold * W, out); }, after = (j: number, out: Float64Array): void => { b.back(places[j]); move(run, d); go(j, out); };
  const others = (job.toward ?? []).map((x) => { const c = begin(o, x).run; return { face: c.face as Any, water: c.water, q: highOf(x) / highOf(w) }; });
  let same = 0, moved = 0; const A: Float64Array[] = [], B: Float64Array[] = [];
  for (let j = 0; j < J; j += 1) {
    d.fill(0); after(j, a1); for (const x of a1) same = Math.max(same, Math.abs(x));
    b.back(places[j]); for (let i = 0; i < Z; i += 1) d[i] = i === LOAD ? 0 : 0.3 * Math.cos(7 * i + j); move(run, d); sense(run, here, 0); off(here, S, j * hold * W, a1); for (let i = 0; i < Z; i += 1) if (i !== LOAD) moved = Math.max(moved, Math.abs(a1[i] - d[i])); d.fill(0);
    const a = new Float64Array(n * n), c = new Float64Array(n * M);
    for (let i = 0; i < Z + M; i += 1) {
      if (i === LOAD) continue; const size = i < F ? 0.1 : i === F ? 0.5 : i < F2 ? small : i < Z ? 0.1 : 0.05, put = (x: number): void => { if (i < Z) d[i] = x; else more[parts[i - Z]] = x * LOT[parts[i - Z]]; };
      put(size); after(j, a1); put(-size); after(j, a2); put(0); for (let l = 0; l < Z; l += 1) { const g = (a1[l] - a2[l]) / (2 * size); if (i < Z) a[l * n + i] = g; else c[l * M + i - Z] = g; }
    }
    if (others.length) {
      // The same moment on another wall: the same place on it, the same way through its water.
      others.forEach(({ face, water, q }, i) => {
        b.back(places[j]); const flow = flowAt(run), s = S.subarray(j * hold * W); face.time = places[j].time; (run as Any).face = face; (run as Any).water = water; water.setSampleTime?.(0); const at = run.session.board.centerOfMass, was = flow.clone();
        carry(run, s[RAW] - run.along, s[RAW + 1] * q - (at.y - lowAt(run, at.x)), s[RAW + 2] * q - run.ahead, flow); (run.session.rider as Any).stanceVelocity.add(flowAt(run)).sub(was); go(j, i ? a2 : a1, q);
      }); for (let l = 0; l < Z; l += 1) a[l * n + Z] = others.length > 1 ? (a1[l] - a2[l]) / 2 : a1[l]; a[Z * n + Z] = 1;
    }
    A.push(a); B.push(c);
  }
  const cost = (i: number): number => (i < Z ? ALL[i][2] : 0), list = job.prices.map((price) => {
    const K = new Float64Array(J * M * n), P: Float64Array[] = []; let p = new Float64Array(n * n) as Float64Array; for (let i = 0; i < n; i += 1) p[i * n + i] = 10 * cost(i); P[J] = p;
    for (let j = J - 1; j >= 0; j -= 1) {
      const PA = times(p, A[j], n, n, n), PB = times(p, B[j], n, n, M), Bt = turned(B[j], n, M), Q = times(Bt, PB, M, n, M), G = times(Bt, PA, M, n, n); for (let i = 0; i < M; i += 1) Q[i * M + i] += price; for (let i = 0; i < G.length; i += 1) G[i] = -G[i];
      solveAll(Q, G, M, n); K.set(G, j * M * n); const C = times(B[j], G, n, M, n); for (let i = 0; i < C.length; i += 1) C[i] += A[j][i]; const X = times(turned(A[j], n, n), times(p, C, n, n, n), n, n, n); p = new Float64Array(n * n); for (let i = 0; i < n; i += 1) { for (let l = 0; l < n; l += 1) p[i * n + l] = (X[i * n + l] + X[l * n + i]) / 2; p[i * n + i] += cost(i); } P[j] = p;
    }
    return { from, ticks, hold, parts, n, S, K, price, A, B, P, high: highOf(w), entry };
  });
  return { list, same, moved };
}

export interface Told {
  /** Something that happens at a tick from the start. */
  at?: { tick: number; change: (run: FaceRide) => void };
  /** How far the wall is from the ride's own, in the answers' "off by 1". */
  wall?: number; stay?: number;
  /** Which row of the table is read: the one of this moment (`clock`, the way if none is said), or the one whose place on the wall, way of the nose and speed fit best (`place`), only forward, three rows a tick at the most. */
  by?: 'clock' | 'place' }
/** What the row is looked for by: the place along (0.3 m counts as 1), up and out from the crest (0.1 m), how the nose points (0.1 rad), the speed through the water (0.2 m/s). */
const FIT: [number, number][] = [[F, 1 / 3], [F + 1, 1 / 2], [F + 2, 1 / 2], [0, 1 / 2], [1, 1 / 2], [14, 1]];
/** Rides `o` on `w` with the answers `T` (or with none). `numbers`: what the body was sent in the end, tick by tick from the plan's beginning. */
export function answered(o: Ride, w: Wall, T?: Answers, told: Told = {}): { rows: Row[]; fell?: number; why: string; numbers?: Partial<Record<Part, number[]>>; row: number } {
  const b = bench(o, w), { run, body, held } = b, { read } = judgeOf(run, {}), rows: Row[] = [], here = new Float64Array(W), dx = new Float64Array(T?.n ?? Z), more: Partial<Record<Part, number>> = {}, q = T ? highOf(w) / T.high : 1; held.more = (k: Part): number => more[k] ?? 0; let most = -90, at = 0, fell: number | undefined, why = '';
  const numbers = T && (Object.fromEntries(T.parts.map((p) => [p, [r(valueAt(body[p], body, T.from * STEP) ?? 0, 5)]])) as Partial<Record<Part, number[]>>);
  let row = 0;
  for (let k = 0; k < Math.round(((body.till ?? 4) + 3) / STEP); k += 1) {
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
      off(here, T.S, row * W, dx); if (T.n > Z) dx[Z] = told.wall ?? 0; const j = Math.floor(row / T.hold), M = T.parts.length;
      T.parts.forEach((p, i) => { let y = 0; for (let l = 0; l < T.n; l += 1) y += T.K[(j * M + i) * T.n + l] * dx[l]; const [lo, hi] = LIMITS[p], mine = valueAt(body[p], body, (T.from + row + 1) * STEP) ?? 0, to = r(clamp(mine + y * LOT[p], lo, hi), 5); more[p] = to - mine; numbers![p]!.push(to); });
    } else for (const p of Object.keys(more) as Part[]) more[p] = 0;
    run.step(); if (b.fell()) { fell = run.time; why = b.fell(); break; } const s = read(); rows.push(s); if (s.d < -1.5) { fell = s.t; why = 'over the crest'; break; } if ((run.face as Any).over) { why = 'the recording ends'; break; }
    if (s.high <= 1.05 && s.high > 0.2 && s.pitch > most) { most = s.pitch; at = s.t; } if (most > 20 && s.t > at + (told.stay ?? 2) + 0.35 && s.t > body.from + 1.2) break;
  }
  return { rows, fell, why, numbers, row };
}
/** The ride that was ridden with the answers, as a ride of its own: every number as it was sent, one for every tick. */
export function asRidden(o: Ride, T: Answers, numbers: Partial<Record<Part, number[]>>): Ride {
  const plan: BodyPlan = { ...o.plan, from: T.from * STEP, every: STEP, till: (T.from + numbers[T.parts[0]]!.length - 1) * STEP }; for (const p of T.parts) plan[p] = numbers[p]!.slice(); return { ...o, plan };
}
/** The start moved until the surfer comes to the plan's beginning at the ride's own place and pace, on another wall. */
export function brought(o: Ride, w: Wall, T: Answers): Ride {
  let own = o; const q = highOf(w) / T.high, [s0, d0, vs0, vd0] = [T.entry[0], T.entry[1] * q, T.entry[2], T.entry[3] * q];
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
