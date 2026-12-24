/**
 * Dev only (step 3, part C): the turn at the top as one movement that starts with a flick and corrects itself by what the surfer feels. A found ride (`src/dev/bodyPlan.ts`) is taken as it is until its moment `flick`; there the state is changed by
 * chance (how fast the board goes through the water, which way, how far the foam is; body and board together), the flick itself comes right, too early or too late, and from there the movement runs:
 *   numbers = as in the movement at this moment of it + K x (what is felt - what should be felt)
 * Felt is only what a surfer has: how the board lies and turns, where the body is over the feet and how it moves, the weight on the feet, the board's way through the water, how far lean, shoulders and legs are (`FELT`). Neither the water ahead nor
 * where on the wave the board is. The moment of the movement is the one that fits best what is felt, never backwards and at most 0.25 s from the time since the flick.
 * K is worked out from pieces and whole rides with small nudges (least squares, then the linear quadratic regulator), and then the numbers, the strength of the answers and the feet's gain are made better together over ever new changes (`climb`).
 *   env ADDRESS=<file> THROW=<json> OUT=<jsonl> node dist/scripts/vertical-turn-throw.mjs
 * THROW: `{ file, line, flick, late, vary, cycles, learn: {...}, improve: {...}, test, minutes }`; the settings with what they are when left out stand in `L`, `I` and `T`. Good is `good.round` deg and more in 0.6 s and up `good.up` s after the top.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { judgeOf, type Row } from './vertical-turn-free';
import { LIMIT, options, wave } from './vertical-turn-plan';
import { climb } from './vertical-turn-stiff';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import { keep, putBack, type Kept } from '../src/dev/keepRide';
import { driveBody, valueAt, type BodyPlan, type Part } from '../src/dev/bodyPlan';
import { createWaterSample } from '../src/physics/SurfWater';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)), part = (x: number): number => 0.1 + 0.9 * clamp(x, 0, 1);
const drawn = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const PARTS = ['across', 'lean', 'legs', 'along', 'shoulders'] as Part[], M = PARTS.length, LOT: Partial<Record<Part, number>> = { across: 0.1, lean: 0.8, legs: 0.6, along: 0.15, shoulders: 0.8 };
/** What is felt, each with what is a small difference of it and what it costs to be off by that much. The board's lie is three small turns (pitch, yaw, roll) against how it should lie; all else is in the board's own frame. */
const FELT: [string, number, number][] = [['pitch', 0.05, 1], ['yaw', 0.05, 0.6], ['roll', 0.05, 1], ['turnX', 0.4, 0.1], ['turnY', 0.4, 0.1], ['turnZ', 0.4, 0.1], ['bodyX', 0.03, 1], ['bodyY', 0.03, 0.6], ['bodyZ', 0.03, 0.6], ['bodyVx', 0.2, 0.6], ['bodyVy', 0.2, 0.3], ['bodyVz', 0.2, 0.3],
  ['waySide', 0.2, 0.1], ['wayUp', 0.2, 0.1], ['wayOn', 0.2, 0.1], ['swing', 0.1, 0], ['swingRate', 0.8, 0], ['twist', 0.1, 0], ['twistRate', 1, 0], ['load', 0.3, 0], ['ankleRest', 0.03, 0], ['swingTold', 40, 0], ['twistTold', 20, 0], ['legRest', 0.02, 0], ['pitchRest', 0.03, 0]];
const N = FELT.length, RAW = N + 1;
/** One change at the flick: shares of `vary` for speed, way and foam, and how late the flick comes, s. */
interface Draw { z: number[]; late: number }
interface Log { from: number; n: number; dx: Float64Array; du: Float64Array }
interface Policy { U: Float64Array; K?: Float64Array; feet: number }

const q0 = new Quaternion(), q1 = new Quaternion();
function apart(a: Float64Array, b: Float64Array, p: number, out: Float64Array, at: number): void {
  q0.set(b[p], b[p + 1], b[p + 2], b[p + 3]).conjugate(); q1.set(a[0], a[1], a[2], a[3]); q0.multiply(q1); const s = q0.w < 0 ? -2 : 2;
  out[at] = (s * q0.x) / FELT[0][1]; out[at + 1] = (s * q0.y) / FELT[1][1]; out[at + 2] = (s * q0.z) / FELT[2][1];
  for (let i = 3; i < N; i += 1) out[at + i] = (a[i + 1] - b[p + i + 1]) / FELT[i][1];
}
/** Solves A X = B (n x n, n x m) for a symmetric A with a positive diagonal; both are written over. */
function solveAll(A: Float64Array, B: Float64Array, n: number, m: number): Float64Array {
  for (let i = 0; i < n; i += 1) for (let j = 0; j <= i; j += 1) { let v = A[i * n + j]; for (let k = 0; k < j; k += 1) v -= A[i * n + k] * A[j * n + k]; A[i * n + j] = i === j ? Math.sqrt(Math.max(1e-12, v)) : v / A[j * n + j]; }
  for (let c = 0; c < m; c += 1) {
    for (let i = 0; i < n; i += 1) { let v = B[i * m + c]; for (let k = 0; k < i; k += 1) v -= A[i * n + k] * B[k * m + c]; B[i * m + c] = v / A[i * n + i]; }
    for (let i = n - 1; i >= 0; i -= 1) { let v = B[i * m + c]; for (let k = i + 1; k < n; k += 1) v -= A[k * n + i] * B[k * m + c]; B[i * m + c] = v / A[i * n + i]; }
  }
  return B;
}

export function throwing(job: Any, write: (o: Any) => void, say: (text: string) => void): Any {
  const old = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec)[job.line ?? 0], was = old.spec.trials.body as BodyPlan, F = (job.flick ?? 1.9) as number;
  const base = { ...old.spec, trials: { ...old.spec.trials, options: { ...old.spec.trials.options, ...job.options } } } as FaceSpec; delete (base.trials as Any).body;
  const limit = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1], along: [-0.3, 0.3, 0.012, 0.2] } as typeof LIMIT, vary = { speed: 0.05, way: 5, foam: 0.3, ...job.vary }, late = (job.late ?? [0, -0.1, 0.1]) as number[], lates = [...new Set([...late, -0.05, 0.05])].sort((a, b) => a - b), good = { round: 90, up: 2, ...job.good }, stay = job.stay ?? 2, free = job.free !== false;
  const run = new FaceRide(base, options, wave), { session, side } = run, face = run.face as Any, { board } = session, rider = session.rider as Any, judge = judgeOf(run, { clip: true, turn: true, stay }), held: Parameters<typeof driveBody>[1] = { plan: was }, foam = (base.along ?? 0) as number;
  driveBody(run, held); let fell: number | undefined, why = '', ticks = 0, rides = 0;
  rider.separate = (cause: string): void => { if (fell === undefined) { fell = run.time; why = `${cause}/${rider.fallTest}`; } };
  const leave = new Set<object>([face, board.shape as object, base as object, ...(wave ? [wave] : [])]), kept = new Map<number, { at: Kept; time: number; rows: Row[] }>(), rows0: Row[] = [];
  // The ride until the flick, kept at each moment a flick can come; past the right one the numbers of that moment are held.
  held.clock = (t) => Math.min(t, F);
  for (let k = 1; k <= Math.round((F + lates[lates.length - 1]) / STEP); k += 1) { run.step(); rows0.push(judge.read()); for (const d of lates) if (k === Math.round((F + d) / STEP)) kept.set(d, { at: keep([run], leave), time: face.time, rows: rows0.slice() }); }
  const T = Math.round((was.till! - F) / STEP), hold = job.hold ?? 3, J = Math.floor(T / hold), seg = 6;
  const sample = createWaterSample(), n = new Vector3(), v = new Vector3(), arm = new Vector3(), turn = new Quaternion(), back = new Quaternion();
  /** What is felt now: the board's lie as a quaternion, then as `FELT`. */
  const feltNow = (out: Float64Array, o: number): void => {
    const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample), q = board.orientation, sb = rider.standingBody, f = rider.contact?.force; back.copy(q).conjugate();
    out[o] = q.x; out[o + 1] = q.y; out[o + 2] = q.z; out[o + 3] = q.w; const put = (i: number, a: Vector3): void => { a.applyQuaternion(back); out[o + i] = a.x; out[o + i + 1] = a.y; out[o + i + 2] = a.z; };
    put(4, v.copy(board.angularVelocity)); const wx = v.x, wy = v.y, wz = v.z; put(7, v.copy(rider.position).sub(board.position)); const x = v.x, y = v.y, z = v.z;
    put(10, v.copy(rider.velocity).sub(board.velocity)); out[o + 10] -= wy * z - wz * y; out[o + 11] -= wz * x - wx * z; out[o + 12] -= wx * y - wy * x; put(13, v.set(board.velocity.x - w.flowX, board.velocity.y - w.flowY, board.velocity.z - w.flowZ));
    [rider.swing.angle, rider.swing.rate, rider.twistBody.angle, rider.twistBody.rate, f ? Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81) : 0, rider.human.rollRest, rider.swingLagged, rider.twistBody.active, rider.leg.rest, sb.lagged].forEach((a, i) => { out[o + 16 + i] = Number.isFinite(a) ? a : 0; });
  };
  let S = new Float64Array((T + 1) * RAW), me: Policy = { U: new Float64Array(T * M), feet: was.catch! };
  for (let k = 0; k < T; k += 1) PARTS.forEach((p, i) => { me.U[k * M + i] = valueAt(was[p], was, F + (k + 1) * STEP) ?? 0; });
  const more = new Float64Array(M), sent = new Float64Array(M), dx = new Float64Array(N), now = new Float64Array(RAW), low = PARTS.map((p) => limit[p][0]), top = PARTS.map((p) => limit[p][1]), lot = PARTS.map((p) => LOT[p]!);
  /** The movement `P` from its tick `from` on, as long as `until` says; everything already put back. */
  const move = (P: Policy, from: number, begun: number, o: { noise?: Float64Array; log?: Log; to?: number; each?: (k: number) => boolean | void; clock?: boolean } = {}): void => {
    const { noise, log, each } = o, own = o.clock ?? free, to = o.to ?? T + Math.round(4 / STEP), { U, K } = P; fell = undefined; why = ''; rides += 1; let phase = from;
    held.plan = { from: F - 1e-7, every: STEP, till: F + (T - 1) * STEP + 1e-6, catch: P.feet } as BodyPlan; PARTS.forEach((p, i) => { held.plan![p] = { length: T, at: 0 } as Any; const list = new Array<number>(T); for (let k = 0; k < T; k += 1) list[k] = U[k * M + i]; held.plan![p] = list; });
    held.clock = () => F + Math.min(phase, T + 9) * STEP; held.more = (p) => more[PARTS.indexOf(p)] ?? 0; void begun;
    for (let k = from; k < to; k += 1) {
      if (phase < T) {
        const begins = (k - from) % hold === 0; if (begins || own) feltNow(now, 0);
        if (own && k > from) { let best = Infinity, at = phase + 1; for (let j = phase; j <= Math.min(T - 1, phase + 2); j += 1) { if (Math.abs(j - k) > 15) continue; apart(now, S, j * RAW, dx, 0); let c = 0.3 * (j - phase - 1) ** 2; for (const i of [0, 1, 2, 12, 13, 14]) c += dx[i] * dx[i]; if (c < best) { best = c; at = j; } } phase = at; } else if (k > from) phase = k;
        if (phase < T) {
          if (begins) {
            apart(now, S, phase * RAW, dx, 0); const s = (k - from) / hold, j = Math.min(J - 1, Math.floor(phase / hold));
            for (let i = 0; i < M; i += 1) { let d = noise ? noise[s * M + i] : 0; if (K) for (let l = 0; l < N; l += 1) d += K[(j * M + i) * N + l] * dx[l]; sent[i] = d; }
            if (log) { log.dx.set(dx, s * N); log.n = s; }
          }
          for (let i = 0; i < M; i += 1) { const u = U[phase * M + i]; more[i] = clamp(u + sent[i] * lot[i], low[i], top[i]) - u; if (log && begins) log.du[((k - from) / hold) * M + i] = more[i] / lot[i]; }
        } else more.fill(0);
      } else more.fill(0);
      run.step(); ticks += 1; if (fell !== undefined || each?.(k)) return;
    }
    if (log && (to - from) % hold === 0) { feltNow(now, 0); apart(now, S, to * RAW, dx, 0); log.n = (to - from) / hold; log.dx.set(dx, log.n * N); }
  };
  /** Puts the ride back to the flick of `draw` and changes it: board and body turned together about the water's upright under the board, their way through the water with them, and faster or slower through it. */
  const begin = (draw: Draw): { time: number; rows: Row[] } => {
    const from = kept.get(draw.late)!; putBack(from.at); face.time = from.time; face.foam = foam - vary.foam * draw.z[2];
    const c = board.centerOfMass, w = run.water.sampleAt(c.x, c.y, c.z, sample); n.set(w.normalX, w.normalY, w.normalZ); turn.setFromAxisAngle(n, (vary.way * draw.z[1] * side * Math.PI) / 180); const faster = 1 + vary.speed * draw.z[0], middle = c.clone();
    for (const body of [board, rider] as { position: Vector3; velocity: Vector3; angularVelocity: Vector3; orientation: Quaternion }[]) {
      v.set(body.velocity.x - w.flowX, body.velocity.y - w.flowY, body.velocity.z - w.flowZ).applyQuaternion(turn).multiplyScalar(faster); body.velocity.set(v.x + w.flowX, v.y + w.flowY, v.z + w.flowZ);
      body.angularVelocity.applyQuaternion(turn); arm.copy(body.position).sub(middle).applyQuaternion(turn); body.position.copy(middle).add(arm); body.orientation.premultiply(turn).normalize();
    }
    return from;
  };
  /** One ride, judged; `light` and `land`: what is felt as the weight goes after the top and as it comes back. */
  const go = (draw: Draw, P: Policy, marks = false, clock?: boolean): Any => {
    const from = begin(draw), rows = from.rows.slice(); let high = -90, at = 0, light: Float64Array | undefined, land: Float64Array | undefined, off = 0;
    move(P, 0, from.time, { clock, each: () => {
      const o = judge.read(); rows.push(o); if (o.pitch > high && o.high <= 1.05) { high = o.pitch; at = o.t; }
      if (marks && o.t > at + 0.05 && high > 30) { if (o.load < 0.2) { off += 1; if (off === 2 && !light) { light = new Float64Array(RAW); feltNow(light, 0); } } else { if (light && !land && o.load > 0.4) { land = new Float64Array(RAW); feltNow(land, 0); } off = 0; } }
      return o.t - at > stay + 0.1 || o.d < -4;
    } });
    const o = judge.clip(rows, fell, why); return { ...o, fine: o.round >= good.round && o.alive >= good.up, light, land };
  };
  const R = job.round ?? 100, worth = (o: Any): number => (o.t === undefined ? 0 : part(Math.min(45, o.stand) / 45) ** 0.5 * part(Math.min(R, o.round) / R) ** 1.5 * (0.15 + 0.85 * Math.min(1, o.alive / stay)) * (1 - 0.3 * o.over) * part(Math.min(o.alive, o.white ?? 9) / 0.65));
  const draws = (count: number, next: () => number, q = 1): Draw[] => Array.from({ length: count }, () => { const z = [0, 0, 0].map(() => (next() * 2 - 1) * q); return late.map((d) => ({ z, late: d })); }).flat();
  const count = (P: Policy, set: Draw[], name: string, clock?: boolean): Any => {
    const by = late.map((d) => ({ late: d, rides: 0, round: 0, up: 0, fine: 0 })), rows: Any[] = [], marks: { light: Float64Array; land?: Float64Array }[] = []; let sum = 0;
    for (const draw of set) { const o = go(draw, P, true, clock), b = by[late.indexOf(draw.late)]; b.rides += 1; if (o.round >= good.round) b.round += 1; if (o.alive >= good.up) b.up += 1; if (o.fine) b.fine += 1; sum += worth(o); if (o.light) marks.push(o); rows.push([...draw.z.map((x) => r(x)), draw.late, o.nose, o.stand, o.high, o.skid, o.round, o.alive, o.white, o.fell]); }
    // How far the rides lie apart as the weight goes and as it comes back (one sigma of each thing felt, in its small differences).
    const spread = (which: 'light' | 'land'): number[] => { const list = marks.filter((m) => m[which]), mid = list[0]?.[which]; if (!mid) return []; const all = list.map((m) => { const d = new Float64Array(N); apart(m[which]!, mid, 0, d, 0); return d; }); return FELT.slice(0, 12).map((_, i) => { const a = all.reduce((x, d) => x + d[i], 0) / all.length; return r(Math.sqrt(all.reduce((x, d) => x + (d[i] - a) ** 2, 0) / all.length), 1); }); };
    const o = { name, worth: r(sum / set.length, 4), good: by.reduce((a, b) => a + b.fine, 0), of: set.length, by, light: spread('light'), land: spread('land'), rows }; write(o);
    say(`${name}: worth ${o.worth}, ${o.good} of ${o.of} good; ${by.map((b) => `flick ${b.late}: round ${b.round}, up ${b.up}, both ${b.fine} of ${b.rides}`).join(' | ')} || apart as the weight goes ${o.light.join(' ')}, as it comes back ${o.land.join(' ')}`); return o;
  };
  const still: Draw = { z: [0, 0, 0], late: 0 }, places: { at: Kept; time: number; tick: number }[] = [];
  /** Rides the unchanged start once with `P` and takes it as how the movement goes when it goes right: what is felt, the numbers as they were sent, and the places from which pieces are ridden. */
  const rebase = (P: Policy): Policy => {
    const from = begin(still), S1 = new Float64Array((T + 1) * RAW), U1 = new Float64Array(T * M); places.length = 0; feltNow(S1, 0); places.push({ at: keep([run], leave), time: face.time, tick: 0 }); let ok = 0;
    move(P, 0, from.time, { clock: false, to: T, each: (k) => { for (let i = 0; i < M; i += 1) U1[k * M + i] = P.U[k * M + i] + more[i]; feltNow(S1, (k + 1) * RAW); ok = k + 1; if ((k + 1) % seg === 0 && k + 1 < T) places.push({ at: keep([run], leave), time: face.time, tick: k + 1 }); } });
    if (ok < T) { say(`  the unchanged ride lasts ${ok} of ${T} ticks`); U1.set(P.U.subarray(ok * M), ok * M); for (let k = ok + 1; k <= T; k += 1) S1.set(S.subarray(k * RAW, (k + 1) * RAW), k * RAW); }
    S = S1; return { ...P, U: U1 };
  };
  const next = drawn(job.seed ?? 5), gauss = (): number => Math.sqrt(-2 * Math.log(Math.max(1e-12, next()))) * Math.cos(2 * Math.PI * next());
  const L = { pieces: 30, length: 18, whole: 160, share: 0.5, push: 0.08, nudge: 0.08, ticks: 6, ridge: 1, far: 15, prices: [30, 100, 300, 1000, 3000, 10000], ...job.learn }, I = { rounds: 25, many: 20, draws: 8, small: 0.4, wide: 0.05, smooth: 0.12, coarse: 1, ...job.improve }, E = { draws: 30, seed: 101, ...job.test };
  const shaken = (count: number, size: number): Float64Array => { const noise = new Float64Array(count * M), keepOn = Math.exp(-hold / L.ticks); for (let i = 0; i < M; i += 1) { let a = gauss(); for (let k = 0; k < count; k += 1) { a = keepOn * a + Math.sqrt(1 - keepOn * keepOn) * gauss(); noise[k * M + i] = size * a; } } return noise; };
  const some = (count: number, q: number, dice: () => number): Draw[] => Array.from({ length: count }, (_, i) => ({ z: [0, 0, 0].map(() => (dice() * 2 - 1) * q), late: lates[i % lates.length] }));
  const check = draws(job.check ?? 10, drawn(77)), trial = some(15, 0.7, drawn(977)), tests = draws(E.draws, drawn(E.seed)), mean = (P: Policy, set: Draw[]): number => { let sum = 0; for (const draw of set) sum += worth(go(draw, P)); return sum / set.length; };
  /** The answers K worked out anew around the movement as it goes now. */
  const learn = (P: Policy, q: number): Policy => {
    const logs: Log[] = [], from0 = rides;
    for (const place of places) for (let m = 0; m < L.pieces; m += 1) {
      putBack(place.at); face.time = place.time; const to = Math.min(T, place.tick + L.length), count = Math.floor((to - place.tick) / hold), log: Log = { from: place.tick / hold, n: 0, dx: new Float64Array((count + 1) * N), du: new Float64Array(count * M) };
      for (const e of ['x', 'y', 'z'] as const) { const a = L.push * gauss(); board.velocity[e] += a; rider.velocity[e] += a + 0.5 * L.push * gauss(); board.angularVelocity[e] += 2 * L.push * gauss(); }
      move(P, place.tick, 0, { clock: false, to: place.tick + count * hold, noise: shaken(count, L.nudge), log }); logs.push(log);
    }
    let far = 0; for (const draw of some(L.whole, q, next)) { const log: Log = { from: 0, n: 0, dx: new Float64Array((J + 1) * N), du: new Float64Array(J * M) }, from = begin(draw); move(P, 0, from.time, { clock: false, to: J * hold, noise: shaken(J, L.nudge), log }); logs.push(log); far += log.n / J / L.whole; }
    const D = N + M, A = new Float64Array(J * N * N), B = new Float64Array(J * N * M), miss = new Float64Array(6), of = new Float64Array(6), near = (log: Log, l: number): boolean => { for (let i = 0; i < N; i += 1) if (Math.abs(log.dx[l * N + i]) > L.far || Math.abs(log.dx[(l + 1) * N + i]) > L.far) return false; return true; };
    for (let k = 0; k < J; k += 1) {
      const G = new Float64Array(D * D), H = new Float64Array(D * N), z = new Float64Array(D); let m = 0;
      logs.forEach((log, e) => { if (e % 8 === 7) return; for (let j = Math.max(log.from, k - 1); j <= Math.min(log.from + log.n - 1, k + 1); j += 1) {
        const l = j - log.from; if (!near(log, l)) continue; for (let i = 0; i < N; i += 1) z[i] = log.dx[l * N + i]; for (let i = 0; i < M; i += 1) z[N + i] = log.du[l * M + i]; const w = j === k ? 1 : 0.5; m += w;
        for (let a = 0; a < D; a += 1) { const za = w * z[a]; if (za === 0) continue; for (let b = 0; b <= a; b += 1) G[a * D + b] += za * z[b]; for (let i = 0; i < N; i += 1) H[a * N + i] += za * (log.dx[(l + 1) * N + i] - log.dx[l * N + i]); }
      } });
      for (let a = 0; a < D; a += 1) { G[a * D + a] += 1e-3 * Math.max(1, m) * L.ridge; for (let b = a + 1; b < D; b += 1) G[a * D + b] = G[b * D + a]; } solveAll(G, H, D, N);
      for (let i = 0; i < N; i += 1) { for (let j = 0; j < N; j += 1) A[(k * N + i) * N + j] = H[j * N + i] + (i === j ? 1 : 0); for (let j = 0; j < M; j += 1) B[(k * N + i) * M + j] = H[(N + j) * N + i]; }
      logs.forEach((log, e) => { const l = k - log.from; if (e % 8 !== 7 || l < 0 || l >= log.n || !near(log, l)) return; const six = Math.min(5, Math.floor((6 * k) / J)); for (const i of [0, 1, 2, 6, 7, 8]) { let a = 0; for (let j = 0; j < N; j += 1) a += A[(k * N + i) * N + j] * log.dx[l * N + j]; for (let j = 0; j < M; j += 1) a += B[(k * N + i) * M + j] * log.du[l * M + j]; miss[six] += (a - log.dx[(l + 1) * N + i]) ** 2; of[six] += (log.dx[(l + 1) * N + i] - log.dx[l * N + i]) ** 2; } });
    }
    /** The best answers, from the end backwards; `price`: how dear an answer is against a difference. */
    const answers = (price: number): Float64Array => {
      const K = new Float64Array(J * M * N); let P1 = new Float64Array(N * N); for (let i = 0; i < N; i += 1) P1[i * N + i] = 10 * FELT[i][2];
      for (let k = J - 1; k >= 0; k -= 1) {
        const a = A.subarray(k * N * N, (k + 1) * N * N), b = B.subarray(k * N * M, (k + 1) * N * M), PA = new Float64Array(N * N), PB = new Float64Array(N * M), Q = new Float64Array(M * M), G = new Float64Array(M * N);
        for (let i = 0; i < N; i += 1) for (let l = 0; l < N; l += 1) { const p = P1[i * N + l]; if (p === 0) continue; for (let j = 0; j < N; j += 1) PA[i * N + j] += p * a[l * N + j]; for (let j = 0; j < M; j += 1) PB[i * M + j] += p * b[l * M + j]; }
        for (let i = 0; i < M; i += 1) { for (let j = 0; j < M; j += 1) { let x = i === j ? price : 0; for (let l = 0; l < N; l += 1) x += b[l * M + i] * PB[l * M + j]; Q[i * M + j] = x; } for (let j = 0; j < N; j += 1) { let x = 0; for (let l = 0; l < N; l += 1) x += b[l * M + i] * PA[l * N + j]; G[i * N + j] = -x; } }
        solveAll(Q, G, M, N); K.set(G, k * M * N);
        const C = new Float64Array(N * N), P2 = new Float64Array(N * N), P3 = new Float64Array(N * N); for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) { let x = a[i * N + j]; for (let l = 0; l < M; l += 1) x += b[i * M + l] * G[l * N + j]; C[i * N + j] = x; }
        for (let i = 0; i < N; i += 1) for (let e = 0; e < N; e += 1) { const p = P1[i * N + e]; if (p === 0) continue; for (let j = 0; j < N; j += 1) P2[i * N + j] += p * C[e * N + j]; }
        for (let l = 0; l < N; l += 1) for (let i = 0; i < N; i += 1) { const x = a[l * N + i]; if (x === 0) continue; for (let j = 0; j < N; j += 1) P3[i * N + j] += x * P2[l * N + j]; }
        P1 = new Float64Array(N * N); for (let i = 0; i < N; i += 1) { for (let j = 0; j < N; j += 1) P1[i * N + j] = (P3[i * N + j] + P3[j * N + i]) / 2; P1[i * N + i] += FELT[i][2]; }
      }
      return K;
    };
    // Which price is best, or whether the old answers are, is tried.
    const tried = [{ price: 0, P, worth: mean(P, trial) }, ...(L.prices as number[]).map((price) => { const with1 = { ...P, K: answers(price) }; return { price, P: with1, worth: mean(with1, trial) }; })], best = tried.reduce((a, b) => (b.worth > a.worth ? b : a));
    say(`  learned from ${logs.length} rides (${r(100 * far, 0)} % of the way), the rule misses ${Array.from(miss, (x, i) => r(100 * Math.sqrt(x / Math.max(1e-9, of[i])), 0)).join(' ')} % of a stretch's change; prices ${tried.map((o) => `${o.price}: ${r(o.worth, 3)}`).join(', ')}; ${rides - from0} rides`);
    return best.P;
  };
  // The numbers' points: one in every tenth of a second, from `coarse` s after the flick on every second one.
  const spots = [0]; while (spots[spots.length - 1] < T - 1) { const i = spots[spots.length - 1]; spots.push(Math.min(T - 1, i + (i * STEP >= I.coarse - 1e-6 ? 12 : 6))); }
  const points = spots.length, thirds = [24, 60], size = points * M + 3 * M + 1;
  const changed = (P: Policy, x: ArrayLike<number>): Policy => {
    const U = new Float64Array(T * M), K = P.K ? new Float64Array(P.K.length) : undefined;
    for (let i = 0; i < M; i += 1) { let j = 0; const reach = limit[PARTS[i]][3]; for (let k = 0; k < T; k += 1) { while (j < points - 2 && spots[j + 1] <= k) j += 1; const f = clamp((k - spots[j]) / (spots[j + 1] - spots[j]), 0, 1), a = (x[i * points + j] - 0.5) * 2 * reach, b = (x[i * points + j + 1] - 0.5) * 2 * reach; U[k * M + i] = clamp(P.U[k * M + i] + a + (b - a) * f, low[i], top[i]); } }
    if (K) for (let j = 0; j < J; j += 1) { const third = j * hold < thirds[0] ? 0 : j * hold < thirds[1] ? 1 : 2; for (let i = 0; i < M; i += 1) { const m = 4 ** ((x[points * M + i * 3 + third] - 0.5) * 2); for (let l = 0; l < N; l += 1) K[(j * M + i) * N + l] = P.K![(j * M + i) * N + l] * m; } }
    return { U, K, feet: P.feet * 2 ** ((x[size - 1] - 0.5) * 2) };
  };
  const like = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (__, j) => (i === j ? 1 : i < points * M && j < points * M && Math.floor(i / points) === Math.floor(j / points) ? 0.98 * Math.exp(-0.5 * (((spots[i % points] - spots[j % points]) * STEP) / I.smooth) ** 2) : 0)));
  const dice = drawn((job.seed ?? 5) * 7919), until = Date.now() + (job.minutes ?? 30) * 60000, begun = Date.now(), pack = (P: Policy): Any => ({ U: Array.from(P.U, (x) => r(x, 5)), K: P.K ? Array.from(P.K, (x) => r(x, 4)) : undefined, feet: P.feet, S: Array.from(S, (x) => r(x, 5)) });
  const improve = (P: Policy, rounds: number): Policy => {
    let calls = 0, set: Draw[] = [], best = mean(P, trial), bestP = P; const was1 = best;
    climb((x) => { if (calls % I.many === 0) set = Array.from({ length: I.draws }, (_, i) => { const q = i % 2 ? 1 : I.small, may = lates.filter((d) => i % 2 || Math.abs(d) < 0.06); return { z: [0, 0, 0].map(() => (dice() * 2 - 1) * q), late: may[Math.floor(dice() * may.length)] }; }); calls += 1; return mean(changed(P, x), set); },
      new Array<number>(size).fill(0.5), I.wide, I.many, rounds, dice, like, (middle, _wide, round) => { if (round % 5 === 0) { const now1 = changed(P, middle), w = mean(now1, trial); if (w > best) { best = w; bestP = now1; } } return Date.now() > until; });
    say(`  numbers moved: ${r(was1, 3)} to ${r(best, 3)} on the starts kept for the choice`); return bestP;
  };
  if (job.from) { const o = readFileSync(job.from, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((l) => l.policy).pop(); me = { U: Float64Array.from(o.policy.U as number[]), K: o.policy.K ? Float64Array.from(o.policy.K as number[]) : undefined, feet: o.policy.feet }; S = Float64Array.from(o.policy.S as number[]); }
  me = rebase(me); const zero = go(still, me, false, false); say(`unchanged: nose ${zero.nose} (${zero.stand}), slide ${zero.skid}, round ${zero.round}, up ${zero.alive}`);
  const found = count(me, tests, 'as found', false); let best = count(me, check, 'check 0').worth as number, bestP = me, bestS = S;
  for (let cycle = 1; cycle <= (job.cycles ?? 20) && Date.now() < until; cycle += 1) {
    me = learn(me, Math.min(1, L.share * (1 + 0.25 * (cycle - 1)))); if (Date.now() < until) me = improve(me, I.rounds); me = rebase(me);
    const o = count(me, check, `check ${cycle}`), zero1 = go(still, me); say(`  ${r((Date.now() - begun) / 60000, 1)} min, ${rides} rides, feet ${r(me.feet)}; unchanged: nose ${zero1.nose}, round ${zero1.round}, up ${zero1.alive}`);
    if (o.worth > best) { best = o.worth; bestP = me; bestS = S; write({ policy: pack(me), cycle, worth: o.worth, good: o.good }); }
  }
  S = bestS; const last = count(bestP, tests, 'made better'), timed = count(bestP, tests, 'made better, by the time since the flick', false);
  return { policy: pack(bestP), found: { worth: found.worth, good: found.good }, made: { worth: last.worth, good: last.good, of: last.of }, timed: { worth: timed.worth, good: timed.good }, rides, ticks, minutes: r((Date.now() - begun) / 60000, 1) };
}

if (process.env.THROW) {
  const job = JSON.parse(readFileSync(process.env.THROW, 'utf8')) as Any, OUT = process.env.OUT!;
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  appendFileSync(OUT, `${JSON.stringify(throwing(job, (o) => appendFileSync(OUT, `${JSON.stringify(o)}\n`), (text) => console.log(text)))}\n`);
}
