/**
 * Dev only (step 3, part C): a found ride as a movement that corrects itself. The surfer knows how the movement goes when it goes right, tick by tick (where the board is on the wave, how it lies and turns, where the body is over it), and answers
 * every difference by a share of it: numbers + K x (now - as it should be). The shares K are worked out beforehand and are the same for every ride: short pieces of the ride, begun every `seg` ticks of it with small random nudges, show how a
 * difference goes on over `hold` ticks (least squares), and from that the best answers follow (linear quadratic regulator). Nothing of the coming water is known, only the state the surfer is in. Then it is tried from other starts.
 *   env ADDRESS=<file> FEEL=<json> OUT=<jsonl> node dist/scripts/vertical-turn-feel.mjs
 * FEEL: `{ file, line, rides, length, hold, seg, nudge, push, rounds, cost, weigh, vary, scales: [share], test: { starts, seed }, window }`: `rides` pieces of `length` ticks at each of the ride's places a round, the bodies' speeds up to about
 * `push` m/s off, the numbers up to about `nudge` of their lot; then `test.starts` rides from drawn starts at each of `scales` (shares of `vary`).
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Quaternion } from 'three';
import { judgeOf, type Row } from './vertical-turn-free';
import { LIMIT, options, wave } from './vertical-turn-plan';
import { FaceRide, FACE_STEP as STEP, type FaceSpec } from '../src/dev/faceRide';
import { keep, putBack, type Kept } from '../src/dev/keepRide';
import { climb } from './vertical-turn-stiff';
import { driveBody, valueAt, type BodyPlan } from '../src/dev/bodyPlan';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
const drawn = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** What the surfer feels: each with what is a small difference of it. The board's lie is three small turns, pitch, yaw and roll. */
const FEEL: [string, number][] = [['ahead', 0.05], ['along', 0.1], ['height', 0.05], ['vx', 0.2], ['vy', 0.2], ['vz', 0.2], ['pitch', 0.05], ['yaw', 0.05], ['roll', 0.05], ['wx', 0.4], ['wy', 0.4], ['wz', 0.4], ['bodyX', 0.03], ['bodyY', 0.03], ['bodyZ', 0.03],
  ['bodyVx', 0.2], ['bodyVy', 0.2], ['bodyVz', 0.2], ['swing', 0.1], ['swingRate', 0.8], ['twist', 0.1], ['twistRate', 1], ['ankleRest', 0.03], ['swingTold', 40], ['twistTold', 20], ['legRest', 0.02], ['pitchRest', 0.03]];
const N = FEEL.length, PARTS = ['across', 'lean', 'legs', 'along', 'shoulders'] as const, M = PARTS.length, LOT: Record<string, number> = { across: 0.1, lean: 0.8, legs: 0.6, along: 0.15, shoulders: 0.8 }, RAW = N + 1;

/** The whole state as it is now: as `FEEL`, but with the board's lie as a quaternion. */
function stateOf(run: FaceRide, out: Float64Array, o: number): void {
  const { board } = run.session, rider = run.session.rider as Any, p = board.position, v = board.velocity, w = board.angularVelocity, q = board.orientation, b = rider.position, u = rider.velocity, sb = rider.standingBody;
  const x = [run.ahead, run.along, p.y, v.x, v.y, v.z, q.x, q.y, q.z, q.w, w.x, w.y, w.z, b.x - p.x, b.y - p.y, b.z - p.z, u.x - v.x, u.y - v.y, u.z - v.z, rider.swing.angle, rider.swing.rate, rider.twistBody.angle, rider.twistBody.rate, rider.human.rollRest, rider.swingLagged, rider.twistBody.active, rider.leg.rest, sb.lagged];
  for (let i = 0; i < RAW; i += 1) out[o + i] = Number.isFinite(x[i]) ? x[i] : 0;
}
const q0 = new Quaternion(), q1 = new Quaternion();
/** The difference of two states in units of what is small. */
function apart(a: Float64Array, o: number, b: Float64Array, p: number, out: Float64Array, at: number): void {
  for (let i = 0; i < 6; i += 1) out[at + i] = (a[o + i] - b[p + i]) / FEEL[i][1];
  q0.set(b[p + 6], b[p + 7], b[p + 8], b[p + 9]).conjugate(); q1.set(a[o + 6], a[o + 7], a[o + 8], a[o + 9]); q0.multiply(q1); const s = q0.w < 0 ? -2 : 2;
  out[at + 6] = (s * q0.x) / FEEL[6][1]; out[at + 7] = (s * q0.y) / FEEL[7][1]; out[at + 8] = (s * q0.z) / FEEL[8][1];
  for (let i = 9; i < N; i += 1) out[at + i] = (a[o + i + 1] - b[p + i + 1]) / FEEL[i][1];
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

interface Start { run: FaceRide; held: Parameters<typeof driveBody>[1]; at: Kept; time: number; foam: number; judge: ReturnType<typeof judgeOf>; ahead: Row[]; fell: { at?: number; why: string } }

export function feel(job: Any, write: (o: Any) => void, say: (text: string) => void): Any {
  const old = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.spec)[job.line ?? 0], plan = old.spec.trials.body as BodyPlan;
  const base = { ...old.spec, trials: { ...old.spec.trials, options: { ...old.spec.trials.options, ...job.options } } } as FaceSpec; delete (base.trials as Any).body;
  const limit = { ...LIMIT, across: [-0.35, 0.35, 0.004, 0.1], along: [-0.3, 0.3, 0.012, 0.2] } as typeof LIMIT, first = Math.round(plan.from / STEP), last = Math.round(plan.till! / STEP), T = last - first, vary = { speed: 0.05, heading: 5, ahead: 0.3, along: 0.3, ...job.vary };
  const start = (z: number[]): Start => {
    const spec = { ...base, speed: base.speed * (1 + vary.speed * z[0]), heading: base.heading + vary.heading * z[1], ahead: base.ahead + vary.ahead * z[2], along: (base.along ?? 0) + vary.along * z[3] } as FaceSpec, run = new FaceRide(spec, options, wave), rider = run.session.rider as Any;
    const one: Start = { run, held: {}, at: undefined as unknown as Kept, time: 0, foam: spec.along ?? 0, judge: judgeOf(run, { clip: true, turn: true, stay: 2 }), ahead: [], fell: { why: '' } };
    driveBody(run, one.held); rider.separate = (cause: string): void => { if (one.fell.at === undefined) one.fell = { at: run.time, why: `${cause}/${rider.fallTest}` }; };
    for (let k = 1; k < first; k += 1) { run.step(); one.ahead.push(one.judge.read()); }
    one.at = keep([run], new Set<object>([run.face, run.session.board.shape as object, spec as object, ...(wave ? [wave] : [])])); one.time = run.face.time;
    return one;
  };
  // The numbers of the movement tick by tick, and its shares K, one M x N for each stretch of `hold` ticks, in small units.
  const U0 = new Float64Array(T * M); for (let k = 0; k < T; k += 1) PARTS.forEach((p, i) => { U0[k * M + i] = valueAt(plan[p], plan, (first + k) * STEP) ?? 0; });
  const hold = job.hold ?? 3, J = Math.floor(T / hold), seg = job.seg ?? 6, X0 = new Float64Array((T + 1) * RAW); let K: Float64Array | undefined, ticks = 0;
  const more = new Float64Array(M), sent = new Float64Array(M), dx = new Float64Array(N);
  type Log = { from: number; n: number; dx: Float64Array; du: Float64Array };
  /** A ride from tick `from` of the movement, already put back: `noise` is added to the numbers (stretches x M, in small units); with `log` the differences at each stretch and what was sent on top of the movement are written down. */
  const go = (one: Start, from: number, to: number, noise?: Float64Array, log?: Log, rows?: Row[], free = false): void => {
    const { run, held } = one; one.fell = { why: '' }; held.plan = plan;
    let phase = from; held.more = (p) => more[PARTS.indexOf(p as (typeof PARTS)[number])] ?? 0; held.clock = free ? (t) => (t >= plan.till! ? t : (first + phase) * STEP) : undefined;
    const now = new Float64Array(RAW);
    for (let k = from; k < to; k += 1) {
      if (k < T) {
        const begins = (k - from) % hold === 0;
        if (begins || free) stateOf(run, now, 0);
        // With `free` the movement's own moment is the one that fits best near by, not the clock's.
        if (free && k > from) { let best = Infinity, at = Math.min(T - 1, phase + 1); for (let j = Math.max(0, phase - 1); j <= Math.min(T - 1, phase + 3); j += 1) { apart(now, 0, X0, j * RAW, dx, 0); let c = 0.3 * (j - phase - 1) ** 2; for (let i = 0; i < 9; i += 1) c += dx[i] * dx[i] * (i === 1 ? 0 : 1); if (c < best) { best = c; at = j; } } phase = at; } else if (!free) phase = k;
        if (begins) {
          apart(now, 0, X0, phase * RAW, dx, 0); const s = (k - from) / hold, j = Math.min(J - 1, Math.floor(phase / hold));
          for (let i = 0; i < M; i += 1) { let d = noise ? noise[s * M + i] : 0; if (K) for (let l = 0; l < N; l += 1) d += K[(j * M + i) * N + l] * dx[l]; sent[i] = d; }
          if (log) { log.dx.set(dx, s * N); log.n = s; }
        }
        for (let i = 0; i < M; i += 1) { const p = PARTS[i], lot = LOT[p], [lo, hi] = limit[p], u0 = U0[phase * M + i]; more[i] = clamp(u0 + sent[i] * lot, lo, hi) - u0; if (log && begins) log.du[((k - from) / hold) * M + i] = more[i] / lot; }
      } else more.fill(0);
      run.step(); ticks += 1;
      if (one.fell.at !== undefined) return;
      if (rows) rows.push(one.judge.read());
    }
    if (log && (to - from) % hold === 0) { stateOf(run, now, 0); apart(now, 0, X0, to * RAW, dx, 0); log.n = (to - from) / hold; log.dx.set(dx, log.n * N); }
  };
  const own = start([0, 0, 0, 0]), back = (one: Start): void => { const face = one.run.face as Any; putBack(one.at); face.time = one.time; face.foam = one.foam; }, places: { at: Kept; time: number; tick: number }[] = [];
  {
    // As it goes when it goes right, and the places from which pieces of it are ridden.
    const { run, held } = own, face = run.face as Any; back(own); held.plan = plan; held.more = undefined; held.clock = undefined;
    for (let k = 0; k <= T; k += 1) { stateOf(run, X0, k * RAW); if (k < T) { if (k % seg === 0) places.push({ at: keep([run], new Set<object>([run.face, run.session.board.shape as object, run.spec as object, ...(wave ? [wave] : [])])), time: face.time, tick: k }); run.step(); } }
  }
  const next = drawn(job.seed ?? 5), gauss = (): number => Math.sqrt(-2 * Math.log(Math.max(1e-12, next()))) * Math.cos(2 * Math.PI * next());
  const S = job.scales ?? [0.1, 0.2, 0.4, 0.7, 1], t = { starts: 20, seed: 101, ...job.test };
  const tests = S.map((q: number) => { const dice = drawn(t.seed); return Array.from({ length: t.starts }, () => start([0, 0, 0, 0].map(() => (dice() * 2 - 1) * q))); });
  const count = (name: string, free = false): number => {
    let sum = 0;
    S.forEach((q: number, i: number) => {
      const list = (tests[i] as Start[]).map((one) => { const rows = one.ahead.slice(); back(one); go(one, 0, T + Math.round((job.after ?? 1.2) / STEP), undefined, undefined, rows, free); return one.judge.clip(rows, one.fell.at, one.fell.why); }), round = list.filter((o) => o.round >= 90).length, up = list.filter((o) => o.alive >= 2).length, both = list.filter((o) => o.round >= 90 && o.alive >= 2).length;
      sum += both; write({ name, free, scale: q, of: list.length, round, up, both, list: list.map((o) => [o.nose, o.stand, o.skid, o.round, o.alive, o.fell]) }); say(`${name}${free ? ', its own clock' : ''}, starts x ${q}: round ${round}, up ${up}, both ${both} of ${list.length} | noses ${list.map((o) => o.nose).sort((a, b) => a - b).join(' ')} | up ${list.map((o) => o.alive).sort((a, b) => a - b).join(' ')}`);
    });
    return sum;
  };
  const part = (x: number): number => 0.1 + 0.9 * clamp(x, 0, 1), worth = (o: Any): number => (o.t === undefined ? 0 : part(Math.min(45, o.stand) / 45) ** 0.5 * part(Math.min(100, o.round) / 100) ** 1.5 * (0.2 + 0.8 * Math.min(1, o.alive / 2)));
  const pick = drawn(977), trial = Array.from({ length: job.trial?.starts ?? 12 }, () => start([0, 0, 0, 0].map(() => (pick() * 2 - 1) * (job.trial?.scale ?? 0.5))));
  if (job.before !== false) count('no answers');
  const began = Date.now(), W = { ahead: 0.3, along: 0, height: 0.3, vx: 0.2, vy: 0.2, vz: 0.2, pitch: 1, yaw: 0.6, roll: 1, wx: 0.1, wy: 0.1, wz: 0.1, bodyX: 1, bodyY: 0.6, bodyZ: 0.6, bodyVx: 0.6, bodyVy: 0.3, bodyVz: 0.3, ...job.weigh } as Record<string, number>, cost = job.cost ?? 1;
  /** Numbers that wander about the plan's, up to about `size` of their lot. */
  const shaken = (n: number, size: number): Float64Array => { const noise = new Float64Array(n * M), keepOn = Math.exp(-hold / (job.ticks ?? 6)); for (let i = 0; i < M; i += 1) { let v = gauss(); for (let k = 0; k < n; k += 1) { v = keepOn * v + Math.sqrt(1 - keepOn * keepOn) * gauss(); noise[k * M + i] = size * v; } } return noise; };
  let kept: Float64Array | undefined, most = -1;
  // `from`: the numbers and their shares from an earlier run instead of new ones.
  if (job.from) { const was = readFileSync(job.from, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((o) => o.shares).pop(); kept = Float64Array.from(was.shares as number[]); if (was.numbers) U0.set(was.numbers as number[]); K = kept; count('as kept', job.free !== false); }
  for (let round = 1; round <= (job.rounds ?? 2); round += 1) {
    const wider = (job.wider ?? 1) ** (round - 1), many = job.rides ?? 60, length = job.length ?? 18, stretches = length / hold, logs: Log[] = [], push = (job.push ?? 0.1) * wider, size = (job.nudge ?? 0.1) * wider;
    for (const place of places) for (let n = 0; n < many; n += 1) {
      const to = Math.min(T, place.tick + length), { run } = own, { board } = run.session, rider = run.session.rider as Any;
      putBack(place.at); (run.face as Any).time = place.time;
      // Both bodies a little faster or slower, the body a little against the board, the board turning a little.
      for (const e of ['x', 'y', 'z'] as const) { const v = push * gauss(); board.velocity[e] += v; rider.velocity[e] += v + 0.5 * push * gauss(); board.angularVelocity[e] += 2 * push * gauss(); }
      const log: Log = { from: place.tick / hold, n: 0, dx: new Float64Array((stretches + 1) * N), du: new Float64Array(stretches * M) }; go(own, place.tick, place.tick + Math.floor((to - place.tick) / hold) * hold, shaken(stretches, size), log); logs.push(log);
    }
    // And whole rides from starts a little off, as far as they go: these are the differences that really come.
    const off = (job.share ?? 0.1) * wider; let far1 = 0;
    for (let n = 0; n < (job.whole ?? 0); n += 1) {
      const one = start([0, 0, 0, 0].map(() => (next() * 2 - 1) * off)), log: Log = { from: 0, n: 0, dx: new Float64Array((J + 1) * N), du: new Float64Array(J * M) }; back(one); go(one, 0, J * hold, shaken(J, size), log); logs.push(log); far1 += log.n / J / job.whole;
    }
    // How a difference goes on, stretch by stretch: next = A now + B sent, from all pieces that were still near there, with the stretches beside it. One piece in eight is kept to see how well the rule foretells.
    const D = N + M, A = new Float64Array(J * N * N), B = new Float64Array(J * N * M), far = job.far ?? 12, window = job.window ?? 1; let least = Infinity; const miss = new Float64Array(6), of = new Float64Array(6);
    for (let k = 0; k < J; k += 1) {
      const G = new Float64Array(D * D), H = new Float64Array(D * N), z = new Float64Array(D); let m = 0;
      logs.forEach((log, e) => {
        if (e % 8 === 7) return;
        for (let j = Math.max(log.from, k - window); j <= Math.min(log.from + log.n - 1, k + window); j += 1) {
          const l = j - log.from; let big = 0; for (let i = 0; i < N; i += 1) big = Math.max(big, Math.abs(log.dx[l * N + i]), Math.abs(log.dx[(l + 1) * N + i])); if (big > far) continue;
          for (let i = 0; i < N; i += 1) z[i] = log.dx[l * N + i]; for (let i = 0; i < M; i += 1) z[N + i] = log.du[l * M + i];
          const w = j === k ? 1 : 0.5; m += w;
          for (let a = 0; a < D; a += 1) { const za = w * z[a]; if (za === 0) continue; for (let b = 0; b <= a; b += 1) G[a * D + b] += za * z[b]; for (let i = 0; i < N; i += 1) H[a * N + i] += za * (log.dx[(l + 1) * N + i] - log.dx[l * N + i]); }
        }
      });
      least = Math.min(least, m); for (let a = 0; a < D; a += 1) { G[a * D + a] += 1e-3 * Math.max(1, m) * (job.ridge ?? 1); for (let b = a + 1; b < D; b += 1) G[a * D + b] = G[b * D + a]; }
      solveAll(G, H, D, N);
      for (let i = 0; i < N; i += 1) { for (let j = 0; j < N; j += 1) A[(k * N + i) * N + j] = H[j * N + i] + (i === j ? 1 : 0); for (let j = 0; j < M; j += 1) B[(k * N + i) * M + j] = H[(N + j) * N + i]; }
      logs.forEach((log, e) => {
        const l = k - log.from; if (e % 8 !== 7 || l < 0 || l >= log.n) return; let big = 0; for (let i = 0; i < N; i += 1) big = Math.max(big, Math.abs(log.dx[l * N + i]), Math.abs(log.dx[(l + 1) * N + i])); if (big > far) return; const six = Math.min(5, Math.floor((6 * k) / J));
        for (const i of [6, 7, 8, 12, 13, 14]) { let v = 0; for (let j = 0; j < N; j += 1) v += A[(k * N + i) * N + j] * log.dx[l * N + j]; for (let j = 0; j < M; j += 1) v += B[(k * N + i) * M + j] * log.du[l * M + j]; miss[six] += (v - log.dx[(l + 1) * N + i]) ** 2; of[six] += (log.dx[(l + 1) * N + i] - log.dx[l * N + i]) ** 2; }
      });
    }
    // The best answers, from the end backwards; `cost`: how dear an answer is against a difference.
    const answers = (cost: number): Float64Array => {
    const K1 = new Float64Array(J * M * N), Q = FEEL.map(([name]) => W[name] ?? 0); let P = new Float64Array(N * N); for (let i = 0; i < N; i += 1) P[i * N + i] = 10 * Q[i];
    for (let k = J - 1; k >= 0; k -= 1) {
      const a = A.subarray(k * N * N, (k + 1) * N * N), b = B.subarray(k * N * M, (k + 1) * N * M), PA = new Float64Array(N * N), PB = new Float64Array(N * M);
      for (let i = 0; i < N; i += 1) for (let l = 0; l < N; l += 1) { const v = P[i * N + l]; if (v === 0) continue; for (let j = 0; j < N; j += 1) PA[i * N + j] += v * a[l * N + j]; for (let j = 0; j < M; j += 1) PB[i * M + j] += v * b[l * M + j]; }
      const R = new Float64Array(M * M), F = new Float64Array(M * N);
      for (let i = 0; i < M; i += 1) { for (let j = 0; j < M; j += 1) { let v = i === j ? cost : 0; for (let l = 0; l < N; l += 1) v += b[l * M + i] * PB[l * M + j]; R[i * M + j] = v; } for (let j = 0; j < N; j += 1) { let v = 0; for (let l = 0; l < N; l += 1) v += b[l * M + i] * PA[l * N + j]; F[i * N + j] = -v; } }
      solveAll(R, F, M, N); K1.set(F, k * M * N);
      const C = new Float64Array(N * N); for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) { let v = a[i * N + j]; for (let l = 0; l < M; l += 1) v += b[i * M + l] * F[l * N + j]; C[i * N + j] = v; }
      const P1 = new Float64Array(N * N); for (let i = 0; i < N; i += 1) for (let l = 0; l < N; l += 1) { const v = a[l * N + i]; if (v === 0) continue; for (let j = 0; j < N; j += 1) { let u = 0; for (let e = 0; e < N; e += 1) u += P[l * N + e] * C[e * N + j]; P1[i * N + j] += v * u; } }
      for (let i = 0; i < N; i += 1) P1[i * N + i] += Q[i]; P = new Float64Array(N * N); for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) P[i * N + j] = (P1[i * N + j] + P1[j * N + i]) / 2;
    }
    return K1;
    };
    // Which price is best is tried on starts of its own.
    const tried = (job.costs ?? [cost]).map((c: number) => { K = answers(c); let sum = 0; for (const one of trial) { const rows = one.ahead.slice(); back(one); go(one, 0, T + 30, undefined, undefined, rows, job.free !== false); sum += worth(one.judge.clip(rows, one.fell.at, one.fell.why)); } return { c, K, worth: sum / trial.length }; }) as { c: number; K: Float64Array; worth: number }[], top = tried.reduce((a, b) => (b.worth > a.worth ? b : a)), K1 = top.K; K = K1;
    say(`prices ${tried.map((o) => `${o.c}: ${r(o.worth, 3)}`).join(', ')}`);
    say(`round ${round}: ${logs.length - (job.whole ?? 0)} pieces and ${job.whole ?? 0} whole rides (starts x ${r(off, 2)}, ${r(100 * far1, 0)} % of the way), pushed ${r(push, 3)} m/s, numbers ${r(size, 3)} off; fewest at a stretch ${r(least, 0)}; the rule misses ${Array.from(miss, (v, i) => r(100 * Math.sqrt(v / Math.max(1e-9, of[i])), 0)).join(' ')} % of a stretch's change in the six parts of the ride; ${r((Date.now() - began) / 1000, 0)} s`);
    // How a small difference goes on with the answers on, and what the rule foretells of it.
    for (const z of (job.look ?? []) as number[][]) {
      const one = start(z), log: Log = { from: 0, n: 0, dx: new Float64Array((J + 1) * N), du: new Float64Array(J * M) }; back(one); go(one, 0, J * hold, undefined, log);
      say(`from ${z.join(' ')}: ${FEEL.map(([name]) => name.slice(0, 6).padStart(6)).join('')} | ${PARTS.map((p) => p.slice(0, 6).padStart(6)).join('')}`);
      for (let k = 0; k <= log.n; k += k < 12 ? 1 : 3) {
        say(`${r((first + k * hold) * STEP).toFixed(2)} is   ${FEEL.map((_, i) => log.dx[k * N + i].toFixed(1).padStart(6)).join('')} | ${PARTS.map((_, i) => log.du[k * M + i].toFixed(2).padStart(6)).join('')}`);
        if (k > 0) say(`     said ${FEEL.map((_, i) => { let v = 0; for (let j = 0; j < N; j += 1) v += A[((k - 1) * N + i) * N + j] * log.dx[(k - 1) * N + j]; for (let j = 0; j < M; j += 1) v += B[((k - 1) * N + i) * M + j] * log.du[(k - 1) * M + j]; return v.toFixed(1).padStart(6); }).join('')}`);
      }
    }
    if (job.clock) count(`round ${round}`); if (job.free !== false) count(`round ${round}`, true); if (top.worth >= most) { most = top.worth; kept = K1; }
  }
  if (kept) K = kept;
  if (job.improve) {
    // Better numbers for the movement itself, its answers standing: every round of the climb rides other starts, all its tries the same ones; every fifth round the middle is tried on starts of its own.
    const I = { minutes: 20, many: 20, starts: 6, scale: 0.7, wide: 0.06, smooth: 0.12, pool: 60, rounds: 400, each: 5, knot: 6, ...job.improve } as Any, dice = drawn(I.seed ?? 31), pool = Array.from({ length: I.pool }, () => start([0, 0, 0, 0].map(() => (dice() * 2 - 1) * I.scale))), knots = Math.floor((T - 1) / I.knot) + 2, size = knots * M + M;
    const mine = U0.slice(), shares = K!.slice(), free = job.free !== false, use = (x: ArrayLike<number>): void => {
      for (let i = 0; i < M; i += 1) {
        const p = PARTS[i], [lo, hi] = limit[p];
        for (let k = 0; k < T; k += 1) { const e = k / I.knot, j = Math.floor(e), a = x[i * knots + j] - 0.5, b = x[i * knots + j + 1] - 0.5; U0[k * M + i] = clamp(mine[k * M + i] + (a + (b - a) * (e - j)) * 2 * LOT[p], lo, hi); }
        const more = 4 ** ((x[knots * M + i] - 0.5) * 2); for (let j = 0; j < J; j += 1) for (let l = 0; l < N; l += 1) K![(j * M + i) * N + l] = shares[(j * M + i) * N + l] * more;
      }
    };
    const like = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (__, j) => (i === j ? 1 : i < knots * M && j < knots * M && Math.floor(i / knots) === Math.floor(j / knots) ? 0.98 * Math.exp(-0.5 * ((((i % knots) - (j % knots)) * I.knot * STEP) / I.smooth) ** 2) : 0)));
    const mean = (list: Start[]): number => { let sum = 0; for (const one of list) { const rows = one.ahead.slice(); back(one); go(one, 0, T + Math.round(1 / STEP), undefined, undefined, rows, free); sum += worth(one.judge.clip(rows, one.fell.at, one.fell.why)); } return sum / list.length; };
    let calls = 0, set: Start[] = [], best = mean(trial), bestX = new Array<number>(size).fill(0.5); const until = Date.now() + I.minutes * 60000; say(`its own numbers: worth ${r(best, 3)} on the ${trial.length} starts kept for the choice`);
    climb((x) => { if (calls % I.many === 0) set = Array.from({ length: I.starts }, () => pool[Math.floor(dice() * pool.length)]); calls += 1; use(x); return mean(set); }, bestX.slice(), I.wide, I.many, I.rounds, dice, like, (middle, wide, round) => {
      if (round % I.each === 0) { use(middle); const w = mean(trial); say(`  round ${round}, steps ${r(wide, 3)}: worth ${r(w, 3)}, ${r((Date.now() - began) / 60000, 1)} min`); if (w > best) { best = w; bestX = middle.slice(); } }
      return Date.now() > until;
    });
    use(bestX); count('improved', false); count('improved', true);
  }
  return { spec: { ...base, trials: { ...base.trials, body: plan } }, feel: FEEL, lot: LOT, shares: K ? Array.from(K, (v) => r(v, 4)) : undefined, numbers: Array.from(U0, (v) => r(v, 5)), ticks };
}

if (process.env.FEEL) {
  const job = JSON.parse(readFileSync(process.env.FEEL, 'utf8')) as Any, OUT = process.env.OUT!;
  writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  appendFileSync(OUT, `${JSON.stringify(feel(job, (o) => appendFileSync(OUT, `${JSON.stringify(o)}\n`), (text) => console.log(text)))}\n`);
}
