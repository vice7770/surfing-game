/**
 * Dev only (step 3, part A): could a body with our surfer's limits stay up on a board whose path is given, if it knew everything that comes? On paper: the board's path is fixed (`scripts/vertical-turn-path.ts`), the body is
 * a mass on the feet with the upper body's swing across and along the board and the leg's length, and the whole ride is solved at once (iterated LQR with a free start). What it can't do within the limits comes out as
 * the reach it is short of.
 *   node scripts/vertical-turn-means.mjs <paths.jsonl> <out.jsonl> '{"reach":0.13,"swing":200}'
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

export const G = 9.81, STEP = 1 / 60, MASS = 73;
/** Our surfer's limits (`AttachedRider`): the feet's reach from their middle, m; the grip; the leg's length, m, and pace, m/s; the push the knees take, body weights at a length; the swing's torque, N m, inertia, kg m2, and range, rad. */
export const LIMITS = { reach: 0.13, along: 0.375, grip: 0.9, low: 0.4, tall: 0.845, down: 1.5, rise: 2.5, swing: 200, inertia: 8, range: 1.2, hip: 200, hipInertia: 8, hipRange: 0.8, cop: 2.6, rest: 0.25, ankle: 0 };
export const strongest = (h, L) => (L.strong ?? Math.max(1.7, 2.1 + ((h - 0.55) * 0.9) / 0.29)) * (L.knees ?? 1);
/** The limits, each only so much of it (0.85: a body that keeps 15 % of everything in hand); `L` is the whole of them. */
export const shareOf = (L, a) => ({ ...L, reach: L.reach * a, along: L.along * a, grip: L.grip * a, low: L.tall - (L.tall - L.low) * a, knees: a, swing: L.swing * a, range: L.range * a, rest: L.rest * a });

/** The last three controls are a push on the body from outside, m/s2: a stepladder for the search, made dearer and dearer until it's gone (`HELP`). */
/** The feet's middle along the board from the board's own, m. */
const FEET = -0.244;
/** The states: place, speed, the two swings and their speeds (0 to 9), the push, the pressure's place across and along, the two swings' torques (10 to 14), what the ankle is told and where its rest is (15, 16). The controls move 10 to 15. */
const NX = 17, NU = 9, MOVES = 6, HELP = [0.03, 0.3, 3, 30, 300], TIGHT = [0.5, 1, 1, 2, 4];
/** Turns ticks into the deck's place and axes at each step from `from` to `to`. */
export function deckOf(ride, from, to, z) {
  const T = ride.ticks, first = Math.max(1, Math.round(from * 60)), last = Math.min(T.length, Math.round(to * 60)), n = last - first + 1;
  const p = new Float64Array(n * 3), R = new Float64Array(n * 9), t = new Float64Array(n);
  for (let i = 0; i < n; i += 1) {
    const o = T[first - 1 + i], [time, x, y, zz, qx, qy, qz, qw] = o, s = Math.hypot(qx, qy, qz, qw), a = qx / s, b = qy / s, c = qz / s, d = qw / s;
    const l = [1 - 2 * (b * b + c * c), 2 * (a * b + c * d), 2 * (a * c - b * d)], u = [2 * (a * b - c * d), 1 - 2 * (a * a + c * c), 2 * (b * c + a * d)], f = [2 * (a * c + b * d), 2 * (b * c - a * d), 1 - 2 * (a * a + b * b)];
    t[i] = time;
    for (let j = 0; j < 3; j += 1) { R[i * 9 + j] = l[j]; R[i * 9 + 3 + j] = u[j]; R[i * 9 + 6 + j] = f[j]; p[i * 3 + j] = [x, y, zz][j] + 0.07 * u[j] + z * f[j]; }
  }
  const side = ride.spec.side ?? 1, rail = Float64Array.from({ length: n }, (_, i) => (side * T[first - 1 + i][30] * Math.PI) / 180);
  return { n, p, R, t, first, side, rail };
}

/** What the feet gave the board on that path: the push along the deck's up, across and along it, body weights, and the two moments its place gives, body weights times m from the feet's middle; smoothed over `wide` ticks. */
export function needOf(ride, D, z, wide = 3) {
  const { n, R, first } = D, T = ride.ticks, need = { N: new Float64Array(n), X: new Float64Array(n), Z: new Float64Array(n), mx: new Float64Array(n), mz: new Float64Array(n), yaw: new Float64Array(n) }, I = ride.inertia, mid = ride.middle, h = mid[1] - 0.07, W = MASS * G;
  const spin = (k) => { const o = T[k], [, , , , qx, qy, qz, qw] = o, w = [o[11], o[12], o[13]]; const s = Math.hypot(qx, qy, qz, qw), a = qx / s, b = qy / s, c = qz / s, d = qw / s; const A = [[1 - 2 * (b * b + c * c), 2 * (a * b + c * d), 2 * (a * c - b * d)], [2 * (a * b - c * d), 1 - 2 * (a * a + c * c), 2 * (b * c + a * d)], [2 * (a * c + b * d), 2 * (b * c - a * d), 1 - 2 * (a * a + b * b)]]; const l = A.map((e) => e[0] * w[0] + e[1] * w[1] + e[2] * w[2]), m = [0, 1, 2].map((i) => I[i * 3] * l[0] + I[i * 3 + 1] * l[1] + I[i * 3 + 2] * l[2]); return [0, 1, 2].map((j) => m[0] * A[0][j] + m[1] * A[1][j] + m[2] * A[2][j]); };
  const raw = [];
  for (let k = Math.max(1, first - 1 - wide); k < Math.min(T.length, first + n + wide); k += 1) {
    const o = T[k], a = spin(k), b = spin(k - 1), [, , , , qx, qy, qz, qw] = o, s = Math.hypot(qx, qy, qz, qw), i = qx / s, j = qy / s, c = qz / s, d = qw / s;
    const l = [1 - 2 * (j * j + c * c), 2 * (i * j + c * d), 2 * (i * c - j * d)], u = [2 * (i * j - c * d), 1 - 2 * (i * i + c * c), 2 * (j * c + i * d)], f = [2 * (i * c + j * d), 2 * (j * c - i * d), 1 - 2 * (i * i + j * j)], dot = (p, v) => p[0] * v[0] + p[1] * v[1] + p[2] * v[2];
    const F = [o[14] * MASS, o[15] * MASS, o[16] * MASS], turn = [0, 1, 2].map((e) => (a[e] - b[e]) / STEP - (f[e] * o[17] + l[e] * o[18] + u[e] * o[19]));
    const Fx = dot(F, l), Fn = dot(F, u), Fz = dot(F, f), Mf = dot(turn, f), Ml = dot(turn, l), Mu = dot(turn, u);
    raw[k] = [Fn / W, Fx / W, Fz / W, (Mf - h * Fx) / W, ((mid[2] - z) * Fn - (h * Fz + Ml)) / W, Mu];
  }
  for (let k = 0; k < n; k += 1) { const sum = [0, 0, 0, 0, 0, 0]; let c = 0; for (let e = -((wide - 1) >> 1); e <= wide >> 1; e += 1) { const v = raw[first - 1 + k + e]; if (v) { c += 1; for (let j = 0; j < 6; j += 1) sum[j] += v[j]; } } ['N', 'X', 'Z', 'mx', 'mz', 'yaw'].forEach((key, j) => { need[key][k] = c ? sum[j] / c : 0; }); }
  return need;
}

/** The accelerations of the body's middle and of the two swings. q: r(3), N, cx, cz, sx, sz. */
function accel(q, D, k, L, out) {
  const o = k * 9, R = D.R, px = q[0] - D.p[k * 3], py = q[1] - D.p[k * 3 + 1], pz = q[2] - D.p[k * 3 + 2];
  const dx = px * R[o] + py * R[o + 1] + pz * R[o + 2] - q[4], h = px * R[o + 3] + py * R[o + 4] + pz * R[o + 5], dz = px * R[o + 6] + py * R[o + 7] + pz * R[o + 8] - q[5];
  const N = q[3], H = Math.max(0.2, h), on = N > 0.05 ? 1 : 0, w = Math.max(0.05, N) * MASS * G, share = Math.min(1, Math.max(0, N / 0.3));
  const sx = q[6] * L.swing * share, sz = q[7] * L.hip * share;
  const tx = (dx + (on * sx) / w) / H, tz = (dz + (on * sz) / w) / H, f = Math.max(-0.2, N) * G;
  for (let j = 0; j < 3; j += 1) out[j] = f * (R[o + 3 + j] + tx * R[o + j] + tz * R[o + 6 + j]);
  out[1] -= G;
  out[3] = L.swing > 0 ? sx / L.inertia : 0; out[4] = L.hip > 0 ? sz / L.hipInertia : 0;
  out[5] = tx; out[6] = tz; out[7] = h; out[8] = dx + q[4]; out[9] = dz + q[5];
}
const q = new Float64Array(8), ao = new Float64Array(10), a1 = new Float64Array(10);
const pick = (x) => { q[0] = x[0]; q[1] = x[1]; q[2] = x[2]; q[3] = x[10]; q[4] = x[11]; q[5] = x[12]; q[6] = x[13]; q[7] = x[14]; };
export function advance(x, u, D, k, L, out) {
  pick(x); accel(q, D, k, L, ao);
  for (let j = 0; j < 3; j += 1) { out[3 + j] = x[3 + j] + STEP * (ao[j] + u[MOVES + j]); out[j] = x[j] + STEP * out[3 + j]; }
  out[7] = x[7] + STEP * ao[3]; out[6] = x[6] + STEP * out[7]; out[9] = x[9] + STEP * ao[4]; out[8] = x[8] + STEP * out[9];
  for (let j = 0; j < MOVES; j += 1) out[10 + j] = x[10 + j] + STEP * u[j];
  out[16] = x[16] + LAG * (x[15] - x[16]);
}
/** What a miss of the push counts as one: body weights along the deck's up, body weights along the deck, and body weights times m across and along. */
export const NEAR = { N: 0.3, F: 0.15, mx: 0.04, mz: 0.08 };
/** The ankle across the board, N m/rad and N m s/rad, the muscles' lag, s, and the rail past which the feet can't press further onto it, rad (`HUMAN_ANKLE_STIFFNESS`, `HUMAN_ANKLE_DAMPING`, `MOTOR_LAG`, `RAIL_BITE`, `RAIL_EASE`). */
export const ANKLE = { stiff: 800, damp: 80, lag: 0.05, bite: (48 * Math.PI) / 180, ease: (4 * Math.PI) / 180 };
/** How far the rest goes toward what it is told in one step (`humanBalance.lagRest`). */
const LAG = 1 - Math.exp(-STEP / ANKLE.lag);
/** The least and the most the ankle's rest can be at a tick, rad, + to the board's left. `L.rest` is one number, or [toward the wall, away from it]. */
function restOf(D, k, L) {
  const [toWall, away] = Array.isArray(L.rest) ? L.rest : [L.rest, L.rest], side = D.side ?? 1, hi = side > 0 ? toWall : away, lo = side > 0 ? away : toWall, rail = D.rail ? D.rail[k] : 0, left = Math.max(0, 1 - Math.max(0, Math.abs(rail) - ANKLE.bite) / ANKLE.ease);
  return rail > 0 ? [-lo * left, hi] : [-lo, hi * left];
}
/** How fast the body goes over the deck, in the deck's own axes as they turn, m/s: across, along the leg and along the board. `by` is the body's acceleration at the tick: both speeds are the ones at the tick itself, not half a step before or after. */
function overDeck(x, D, k, by) {
  const { R } = D, o = k * 9, a = Math.max(0, k - 1), b = Math.min(D.n - 1, k + 1), step = STEP * (b - a), half = STEP / 2;
  const vx = x[3] + half * by[0] - (D.p[b * 3] - D.p[a * 3]) / step, vy = x[4] + half * by[1] - (D.p[b * 3 + 1] - D.p[a * 3 + 1]) / step, vz = x[5] + half * by[2] - (D.p[b * 3 + 2] - D.p[a * 3 + 2]) / step;
  const px = x[0] - D.p[k * 3], py = x[1] - D.p[k * 3 + 1], pz = x[2] - D.p[k * 3 + 2];
  const going = (c) => vx * R[o + c] + vy * R[o + c + 1] + vz * R[o + c + 2] + ((R[b * 9 + c] - R[a * 9 + c]) * px + (R[b * 9 + c + 1] - R[a * 9 + c + 1]) * py + (R[b * 9 + c + 2] - R[a * 9 + c + 2]) * pz) / step;
  return [going(0), going(3), going(6)];
}
/** Where the ankle's spring would have the feet press across the board, m from their middle, with its rest where it is; past the sole's edge the edge bears: `dx` and `h` the body's place over them, `ax` and `pace` how fast it goes, `N` the push, body weights. */
export function pressing(dx, h, ax, pace, N, rest) {
  const pull = ANKLE.stiff * (Math.atan2(dx, h) - rest) + (ANKLE.damp * (ax * h - dx * pace)) / (h * h + dx * dx);
  return pull / (Math.max(0.05, N) * MASS * G);
}
const NR = 25, over = (x, a) => Math.max(0, Math.abs(x) - a);
/** What it leaves out of the limits, each over its own measure; the reach across is the soft one. */
function misses(x, D, k, L, W, last, out) {
  pick(x); accel(q, D, k, L, a1);
  const h = a1[7], tx = a1[5], tz = a1[6], N = x[10], o = k * 9, R = D.R, on = Math.min(1, Math.max(0, N / 0.2));
  const [ax, pace, az] = overDeck(x, D, k, a1), dx = a1[8], dz = a1[9];
  out[0] = over(x[11], L.reach) * W.reach;
  out[1] = over(x[12], L.along) * W.along;
  out[2] = (Math.max(0, Math.hypot(tx, tz) - L.grip) * on) / 0.02;
  out[3] = Math.max(0, L.low - h) / 0.01; out[4] = Math.max(0, h - (D.tall ? D.tall[k] : L.tall)) / 0.015;
  out[5] = Math.max(0, -N) / 0.03; out[6] = Math.max(0, N - strongest(h, L)) / 0.05;
  out[7] = over(x[13], 1) / 0.03; out[8] = over(x[14], 1) / 0.03;
  out[9] = over(x[6], L.range) / 0.04; out[10] = over(x[8], L.hipRange) / 0.04;
  out[11] = (Math.max(0, -pace - L.down - 1) + Math.max(0, pace - L.rise)) / 0.15;
  out[12] = x[13] * 0.15; out[13] = x[14] * 0.15; out[14] = dx * 0.2;
  // How far the push is from the one the board had on that path: its size, its two directions and its two moments, each over what a few cm and degrees of the board's place would make up for (`NEAR`).
  const e = D.need, m = W.near;
  out[15] = m ? ((N - e.N[k]) * m) / NEAR.N : 0; out[16] = m ? ((N * tx - e.X[k]) * m) / NEAR.F : 0; out[17] = m ? ((N * tz - e.Z[k]) * m) / NEAR.F : 0;
  out[20] = m ? ((N * x[11] - e.mx[k]) * m) / NEAR.mx : 0; out[21] = m ? ((N * x[12] - e.mz[k]) * m) / NEAR.mz : 0; out[22] = (h - 0.6) * 0.5;
  // The ankle across as the game has it (`AttachedRider.predictiveBank`): a stiff spring about a rest that the muscles can move by 14 degrees either way at the most, and a damper. So the pressure's place goes with the lean off the
  // deck: far enough over, the feet press at the edge under the lean whatever the muscles do. Past 48 degrees of rail the rest can't press further onto that rail.
  if (L.ankle) {
    const [lo, hi] = restOf(D, k, L);
    // Past the sole's edge (the soft one, `out[0]`) only where the spring would have it too.
    out[23] = ((x[11] - Math.max(Math.min(-L.reach, x[11]), Math.min(Math.max(L.reach, x[11]), pressing(dx, h, ax, pace, N, x[16])))) * on * (W.ankle ?? 1)) / 0.01; out[24] = (Math.max(0, lo - x[15]) + Math.max(0, x[15] - hi)) / 0.02;
  } else { out[23] = 0; out[24] = 0; }
  if (last) { const w = Math.sqrt(G / h); out[18] = over(dx + ax / w, 0.13) / 0.03; out[19] = over(dz + az / w, 0.375) / 0.03; } else { out[18] = 0; out[19] = 0; }
}
const PACES = (L) => [15, L.cop, 3 * L.cop, 20, 20, 15];
const RW = [0.02, 0.25, 0.08, 0.03, 0.03, 0.02];
function steer(u, L, help, pay, g, H) {
  let c = 0; const P = PACES(L);
  for (let j = MOVES; j < NU; j += 1) { c += 0.5 * help * u[j] * u[j]; if (pay) { g[j] = help * u[j]; H[j] = help; } }
  for (let j = 0; j < MOVES; j += 1) { const e = over(u[j], P[j]), s = Math.sign(u[j]), a = RW[j] * 0.2; c += 0.5 * a * u[j] * u[j] / P[j] + 0.5 * 400 * e * e / (P[j] * P[j]); if (pay) { g[j] = (a * u[j]) / P[j] + (400 * e * s) / (P[j] * P[j]); H[j] = a / P[j] + (e > 0 ? 400 / (P[j] * P[j]) : 0); } }
  return c;
}

function solveSym(A, B, n, m) { // Cholesky, A n×n (overwritten), B n×m (row-major) → solution in B; false if not positive
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j <= i; j += 1) { let s = A[i * n + j]; for (let k = 0; k < j; k += 1) s -= A[i * n + k] * A[j * n + k]; if (i === j) { if (s <= 1e-12) return false; A[i * n + i] = Math.sqrt(s); } else A[i * n + j] = s / A[j * n + j]; }
  }
  for (let c = 0; c < m; c += 1) {
    for (let i = 0; i < n; i += 1) { let s = B[i * m + c]; for (let k = 0; k < i; k += 1) s -= A[i * n + k] * B[k * m + c]; B[i * m + c] = s / A[i * n + i]; }
    for (let i = n - 1; i >= 0; i -= 1) { let s = B[i * m + c]; for (let k = i + 1; k < n; k += 1) s -= A[k * n + i] * B[k * m + c]; B[i * m + c] = s / A[i * n + i]; }
  }
  return true;
}

/** Solves one ride. `guess`: an earlier answer to start from. */
export function solve(D, L, W, guess, rounds = 150, first = D.first1) {
  const { n } = D, X = new Float64Array(n * NX), U = new Float64Array(n * NU), X2 = new Float64Array(n * NX), U2 = new Float64Array(n * NU), KF = new Float64Array(n * NU), KB = new Float64Array(n * NU * NX);
  const own = [30, 30, 30, 3, 3, 3, 2, 1, 2, 1, 3, 20, 5, 3, 3, 5, 5], start = new Float64Array(NX);
  const mid = (k, out) => { for (let j = 0; j < 3; j += 1) out[j] = D.p[k * 3 + j] + 0.6 * D.R[k * 9 + 3 + j]; };
  mid(0, start); { const b = [0, 0, 0]; mid(1, b); for (let j = 0; j < 3; j += 1) start[3 + j] = (b[j] - start[j]) / STEP; } start[10] = 1;
  // `first`: where the body is now, which can't be chosen any more.
  const prior = first ? own.map(() => 1e5) : own; if (first) start.set(first);
  if (guess && !first) { X.set(guess.X); U.set(guess.U); } else if (guess) {
    // The old plan's controls, from where the body is.
    U.set(guess.U); X.set(first, 0); for (let k = 0; k < n - 1; k += 1) advance(X.subarray(k * NX, k * NX + NX), U.subarray(k * NU, k * NU + NU), D, k, L, X.subarray((k + 1) * NX, (k + 2) * NX));
  } else {
    // A first way: square over the feet's middle, held there from outside.
    X.set(start, 0); const goal = [0, 0, 0];
    for (let k = 0; k < n - 1; k += 1) {
      const x = X.subarray(k * NX, k * NX + NX), u = U.subarray(k * NU, k * NU + NU);
      pick(x); accel(q, D, k, L, ao); mid(k + 1, goal);
      for (let j = 0; j < 3; j += 1) u[MOVES + j] = ((goal[j] - x[j]) / STEP - x[3 + j]) / STEP - ao[j];
      u[0] = Math.max(-30, Math.min(30, ((D.load ? D.load[k] : 1) - x[10]) * 20));
      advance(x, u, D, k, L, X.subarray((k + 1) * NX, (k + 2) * NX));
    }
  }
  W = { ...W, ankle: 1 };
  const res = new Float64Array(NR), r2 = new Float64Array(NR), gu = new Float64Array(NU), hu = new Float64Array(NU);
  let help = guess ? HELP[HELP.length - 1] : HELP[0], stage = guess ? HELP.length - 1 : 0; W.ankle = TIGHT[stage];
  const whole = (X, U) => { let c = 0; for (let j = 0; j < NX; j += 1) { const e = (X[j] - start[j]) * prior[j]; c += 0.5 * e * e; } for (let k = 0; k < n; k += 1) { misses(X.subarray(k * NX, k * NX + NX), D, k, L, W, k === n - 1, res); for (let i = 0; i < NR; i += 1) c += 0.5 * res[i] * res[i] * (i === 18 || i === 19 ? 1 : STEP * 4); if (k < n - 1) c += STEP * 4 * steer(U.subarray(k * NU, k * NU + NU), L, help, false); } return c; };
  let cost = whole(X, U), mu = 1e-3, stuck = 0;
  const A = new Float64Array(NX * NX), Vx = new Float64Array(NX), Vxx = new Float64Array(NX * NX), Qx = new Float64Array(NX), Qxx = new Float64Array(NX * NX), Qu = new Float64Array(NU), Quu = new Float64Array(NU * NU), Qux = new Float64Array(NU * NX), VA = new Float64Array(NX * NX), J = new Float64Array(NR * NX), xx = new Float64Array(NX), dx0 = new Float64Array(NX);
  const eps = [1e-5, 1e-5, 1e-5, 1e-4, 1e-4, 1e-4, 1e-4, 1e-4, 1e-4, 1e-4, 1e-4, 1e-5, 1e-5, 1e-4, 1e-4, 1e-5, 1e-5];
  let round = 0;
  for (; round < rounds; round += 1) {
    Vx.fill(0); Vxx.fill(0);
    let fine = true;
    for (let k = n - 1; k >= 0; k -= 1) {
      const x = X.subarray(k * NX, k * NX + NX), u = U.subarray(k * NU, k * NU + NU), last = k === n - 1;
      misses(x, D, k, L, W, last, res);
      for (let j = 0; j < NX; j += 1) { xx.set(x); xx[j] += eps[j]; misses(xx, D, k, L, W, last, r2); for (let i = 0; i < NR; i += 1) J[i * NX + j] = (r2[i] - res[i]) / eps[j]; }
      Qx.fill(0); Qxx.fill(0);
      for (let i = 0; i < NR; i += 1) { if (res[i] === 0) { let any = false; for (let j = 0; j < NX; j += 1) if (J[i * NX + j] !== 0) any = true; if (!any) continue; } const w = i === 18 || i === 19 ? 1 : STEP * 4; for (let a = 0; a < NX; a += 1) { const ja = J[i * NX + a]; if (ja === 0) continue; Qx[a] += w * ja * res[i]; for (let b = 0; b < NX; b += 1) Qxx[a * NX + b] += w * ja * J[i * NX + b]; } }
      if (last) { Vx.set(Qx); Vxx.set(Qxx); continue; }
      // The next state's change with this one's: only the speeds are not simple.
      A.fill(0); for (let j = 0; j < NX; j += 1) A[j * NX + j] = 1;
      pick(x); accel(q, D, k, L, ao);
      const from = [0, 1, 2, 10, 11, 12, 13, 14];
      for (let c = 0; c < 8; c += 1) { const e = c < 3 || c === 4 || c === 5 ? 1e-5 : 1e-4, keep = q[c]; q[c] = keep + e; accel(q, D, k, L, a1); q[c] = keep; for (let j = 0; j < 3; j += 1) A[(3 + j) * NX + from[c]] += (STEP * (a1[j] - ao[j])) / e; A[7 * NX + from[c]] += (STEP * (a1[3] - ao[3])) / e; A[9 * NX + from[c]] += (STEP * (a1[4] - ao[4])) / e; }
      for (let j = 0; j < 3; j += 1) for (let c = 0; c < NX; c += 1) A[j * NX + c] = (j === c ? 1 : 0) + STEP * A[(3 + j) * NX + c];
      for (let c = 0; c < NX; c += 1) { A[6 * NX + c] = (c === 6 ? 1 : 0) + STEP * A[7 * NX + c]; A[8 * NX + c] = (c === 8 ? 1 : 0) + STEP * A[9 * NX + c]; }
      A[16 * NX + 16] = 1 - LAG; A[16 * NX + 15] = LAG;
      for (let a = 0; a < NX; a += 1) for (let b = 0; b < NX; b += 1) { let s = 0; for (let c = 0; c < NX; c += 1) { const v = A[c * NX + b]; if (v !== 0) s += Vxx[a * NX + c] * v; } VA[a * NX + b] = s; }
      for (let a = 0; a < NX; a += 1) { let s = 0; for (let c = 0; c < NX; c += 1) { const v = A[c * NX + a]; if (v !== 0) { s += v * Vx[c]; for (let b = 0; b < NX; b += 1) Qxx[a * NX + b] += v * VA[c * NX + b]; } } Qx[a] += s; }
      steer(u, L, help, true, gu, hu);
      // How the next state moves with the controls: 10 to 15 by their paces, the body by the push from outside.
      for (let i = 0; i < NU; i += 1) {
        const rows = i < MOVES ? [[10 + i, STEP]] : [[i - MOVES, STEP * STEP], [3 + i - MOVES, STEP]];
        let s = STEP * 4 * gu[i]; for (const [a, v] of rows) s += v * Vx[a]; Qu[i] = s;
        for (let j = 0; j < NU; j += 1) { const cols = j < MOVES ? [[10 + j, STEP]] : [[j - MOVES, STEP * STEP], [3 + j - MOVES, STEP]]; let q2 = i === j ? STEP * 4 * hu[i] + mu : 0; for (const [a, v] of rows) for (const [b, w] of cols) q2 += v * Vxx[a * NX + b] * w; Quu[i * NU + j] = q2; }
        for (let j = 0; j < NX; j += 1) { let q2 = 0; for (const [a, v] of rows) q2 += v * VA[a * NX + j]; Qux[i * NX + j] = q2; }
      }
      const M = Quu.slice(), S = new Float64Array(NU * (NX + 1));
      for (let i = 0; i < NU; i += 1) { S[i * (NX + 1)] = -Qu[i]; for (let j = 0; j < NX; j += 1) S[i * (NX + 1) + 1 + j] = -Qux[i * NX + j]; }
      if (!solveSym(M, S, NU, NX + 1)) { fine = false; break; }
      for (let i = 0; i < NU; i += 1) { KF[k * NU + i] = S[i * (NX + 1)]; for (let j = 0; j < NX; j += 1) KB[(k * NU + i) * NX + j] = S[i * (NX + 1) + 1 + j]; }
      for (let a = 0; a < NX; a += 1) { let s = Qx[a]; for (let i = 0; i < NU; i += 1) s += Qux[i * NX + a] * KF[k * NU + i]; Vx[a] = s; for (let b = 0; b < NX; b += 1) { let v = Qxx[a * NX + b]; for (let i = 0; i < NU; i += 1) v += Qux[i * NX + a] * KB[(k * NU + i) * NX + b]; Vxx[a * NX + b] = v; } }
      for (let a = 0; a < NX; a += 1) for (let b = 0; b < a; b += 1) { const m = 0.5 * (Vxx[a * NX + b] + Vxx[b * NX + a]); Vxx[a * NX + b] = m; Vxx[b * NX + a] = m; }
    }
    if (!fine) { mu = Math.max(1e-6, mu * 10); if (mu > 1e8) break; continue; }
    const M = Vxx.slice(), g = new Float64Array(NX);
    for (let j = 0; j < NX; j += 1) { M[j * NX + j] += prior[j] * prior[j] + mu; g[j] = -(Vx[j] + (X[j] - start[j]) * prior[j] * prior[j]); }
    if (!solveSym(M, g, NX, 1)) { mu = Math.max(1e-6, mu * 10); continue; }
    dx0.set(g);
    let won = false;
    for (let a = 1; a > 0.002; a *= 0.5) {
      for (let j = 0; j < NX; j += 1) X2[j] = X[j] + a * dx0[j];
      for (let k = 0; k < n - 1; k += 1) {
        for (let i = 0; i < NU; i += 1) { let s = U[k * NU + i] + a * KF[k * NU + i]; for (let j = 0; j < NX; j += 1) s += KB[(k * NU + i) * NX + j] * (X2[k * NX + j] - X[k * NX + j]); U2[k * NU + i] = s; }
        advance(X2.subarray(k * NX, k * NX + NX), U2.subarray(k * NU, k * NU + NU), D, k, L, X2.subarray((k + 1) * NX, (k + 2) * NX));
      }
      const c = whole(X2, U2);
      if (Number.isFinite(c) && c < cost - 1e-9) { const gain = cost - c; X.set(X2); U.set(U2); won = true; stuck = gain < 1e-4 * cost + 1e-6 ? stuck + 1 : 0; cost = c; break; }
    }
    mu = won ? Math.max(1e-7, mu / 5) : Math.max(1e-6, mu * 8);
    if (stuck > 3 || mu > 1e8 || (stage < HELP.length - 1 && round >= (stage + 1) * 22)) { if (stage === HELP.length - 1) break; stage += 1; help = HELP[stage]; W.ankle = TIGHT[stage]; cost = whole(X, U); mu = 1e-4; stuck = 0; }
  }
  return { X, U, KB, cost, round };
}

/**
 * The same body, but it only knows the deck's path for the next `ahead` s; after that it takes the deck to go on as it goes now, square as it stands and with the push it feels. Every `every` ticks it thinks again. What it
 * does is held inside the limits, so a body that knew too little falls. Gives the time it stayed up and how it went.
 */
export function look(D, L, W, ahead, every = 3, tail = 0.45) {
  const known = Math.round(ahead * 60), more = Math.round(tail * 60), { n } = D, x = new Float64Array(NX), x2 = new Float64Array(NX), u = new Float64Array(NU), rows = [];
  const first = solve(windowOf(D, 0, Math.min(n - 1, known), more), L, W, undefined, 130); x.set(first.X.subarray(0, NX));
  let plan = first, at = 0, fell;
  for (let k = 0; k < n - 1; k += 1) {
    if (k > 0 && k % every === 0) {
      const w = windowOf(D, k, Math.min(n - 1 - k, known), more), U = new Float64Array(w.n * NU), old = plan.U.length / NU;
      for (let i = 0; i < w.n; i += 1) for (let j = 0; j < NU; j += 1) U[i * NU + j] = i + k - at < old - 1 ? plan.U[(i + k - at) * NU + j] : 0;
      // Thought on from the old plan; where that leaves something past the limits, from the beginning as well, and the better one of the two.
      let next = solve(w, L, W, { U }, 30, x); const v = verdict(w, L, next);
      if (!Number.isFinite(next.cost) || v.reach > 1 || v.ankle > 1 || v.leg > 3 || v.end > 3) { const other = solve(w, L, W, undefined, 160, x); if (!Number.isFinite(next.cost) || other.cost < next.cost) next = other; }
      plan = next; at = k;
    }
    // The plan's own controls, and what it does about being a little off its own way.
    const c = k - at; u.set(plan.U.subarray(c * NU, c * NU + NU)); for (let i = 0; i < MOVES; i += 1) for (let j = 0; j < NX; j += 1) u[i] += plan.KB[(c * NU + i) * NX + j] * (x[j] - plan.X[c * NX + j]);
    u.fill(0, MOVES);
    advance(x, u, D, k, L, x2);
    // Inside the limits, whatever the plan hoped for.
    x2[11] = Math.max(-L.reach, Math.min(L.reach, x2[11])); x2[12] = Math.max(-L.along, Math.min(L.along, x2[12])); x2[13] = Math.max(-1, Math.min(1, x2[13])); x2[14] = Math.max(-1, Math.min(1, x2[14]));
    pick(x2); accel(q, D, k + 1, L, a1); x2[10] = Math.max(0, Math.min(strongest(a1[7], L), x2[10]));
    // The feet press where the ankle's spring says, not where the plan had it.
    if (L.ankle) { const [lo, hi] = restOf(D, k + 1, L); x2[15] = Math.max(lo, Math.min(hi, x2[15])); pick(x2); accel(q, D, k + 1, L, a1); const [ax, pace] = overDeck(x2, D, k + 1, a1); x2[11] = Math.max(-L.reach, Math.min(L.reach, pressing(a1[8], a1[7], ax, pace, x2[10], x2[16]))); }
    x.set(x2);
    const h = a1[7], dx = a1[8], dz = a1[9], side = Math.hypot(a1[5], a1[6]);
    rows.push({ t: D.t[k + 1], dx, h, dz, N: x[10], cx: x[11], cz: x[12], slip: side });
    if (h < 0.3 || h > 1.05 || Math.abs(dx) > 0.75 || Math.abs(dz) > 0.9 || (x[10] > 0.3 && side > 1.3)) { fell = D.t[k + 1]; break; }
  }
  return { fell, rows };
}
/** The deck from tick `k`: `known` ticks as it will be, then `more` as if nothing changed. */
function windowOf(D, k, known, more) {
  const n = known + 1 + more, p = new Float64Array(n * 3), R = new Float64Array(n * 9), t = new Float64Array(n), load = new Float64Array(n), rail = new Float64Array(n).fill(D.rail[Math.min(D.n - 1, k + known)]), need = { N: load, X: new Float64Array(n), Z: new Float64Array(n), mx: new Float64Array(n), mz: new Float64Array(n) };
  for (let i = 0; i <= known; i += 1) { p.set(D.p.subarray((k + i) * 3, (k + i) * 3 + 3), i * 3); R.set(D.R.subarray((k + i) * 9, (k + i) * 9 + 9), i * 9); t[i] = D.t[k + i]; load[i] = D.load[k + i]; rail[i] = D.rail[k + i]; for (const j of ['X', 'Z', 'mx', 'mz']) need[j][i] = D.need[j][k + i]; }
  // The deck's speed and its own acceleration over the last tenth of a second, carried on.
  const e = k + known, b = 6, P = (i, j) => D.p[Math.max(0, i) * 3 + j], v = [0, 1, 2].map((j) => (P(e, j) - P(e - 1, j)) * 60), was = [0, 1, 2].map((j) => (P(e - b, j) - P(e - b - 1, j)) * 60), a = e - b - 1 >= 0 ? [0, 1, 2].map((j) => ((v[j] - was[j]) / b) * 60) : [0, 0, 0];
  for (let i = known + 1; i < n; i += 1) { for (let j = 0; j < 3; j += 1) { v[j] += a[j] * STEP; p[i * 3 + j] = p[(i - 1) * 3 + j] + v[j] * STEP; } R.set(R.subarray(known * 9, known * 9 + 9), i * 9); t[i] = t[i - 1] + STEP; load[i] = load[known]; for (const j of ['X', 'Z', 'mx', 'mz']) need[j][i] = need[j][known]; }
  return { n, p, R, t, load, rail, side: D.side, need, first: 0 };
}

/** What an answer still misses: the most reach past the limit, cm, and the other limits; when, s. */
export function verdict(D, L, S) {
  const v = { reach: 0, along: 0, grip: 0, leg: 0, push: 0, swing: 0, range: 0, pace: 0, end: 0, at: 0, most: 0, help: 0, ankle: 0, sent: 0, lean: 0, torque: 0 }, out = new Float64Array(NR), W = { reach: 1, along: 1 };
  for (let k = 0; k < D.n; k += 1) {
    const x = S.X.subarray(k * NX, k * NX + NX); misses(x, D, k, L, W, k === D.n - 1, out);
    if (x[10] > 0.15 && out[0] * 100 > v.reach) { v.reach = out[0] * 100; v.at = D.t[k]; }
    if (x[10] > 0.15) { v.along = Math.max(v.along, out[1] * 100); v.most = Math.max(v.most, Math.abs(x[11]) * 100); }
    if (k < D.n - 1) v.help = Math.max(v.help, Math.hypot(S.U[k * NU + MOVES], S.U[k * NU + MOVES + 1], S.U[k * NU + MOVES + 2]) / G);
    // Where the feet press against where the ankle's spring puts them, cm; what the ankle is told past its range, deg; the lean off the deck, deg; and the ankles' torque, N m.
    if (x[10] > 0.15) { v.ankle = Math.max(v.ankle, Math.abs(out[23])); pick(x); accel(q, D, k, L, a1); v.lean = Math.max(v.lean, (Math.abs(Math.atan2(a1[8], a1[7])) * 180) / Math.PI); v.torque = Math.max(v.torque, Math.abs(x[11]) * x[10] * MASS * G); }
    v.sent = Math.max(v.sent, (out[24] * 0.02 * 180) / Math.PI);
    v.grip = Math.max(v.grip, out[2] * 0.02); v.leg = Math.max(v.leg, out[3] * 1, out[4] * 1.5); v.push = Math.max(v.push, out[5] * 0.03, out[6] * 0.05);
    v.swing = Math.max(v.swing, out[7] * 0.03, out[8] * 0.03); v.range = Math.max(v.range, out[9] * 0.04, out[10] * 0.04); v.pace = Math.max(v.pace, out[11] * 0.15); v.end = Math.max(v.end, out[18] * 3, out[19] * 3);
  }
  if (D.need) {
    // The mean miss of the push against the one that path had, and the most, over the ticks that carry the body.
    const e = D.need, sum = [0, 0, 0, 0, 0], most = [0, 0, 0, 0, 0]; let c = 0, worst = 0;
    for (let k = 0; k < D.n; k += 1) { const x = S.X.subarray(k * NX, k * NX + NX), N = x[10]; pick(x); accel(q, D, k, L, a1); const m = [N - e.N[k], N * a1[5] - e.X[k], N * a1[6] - e.Z[k], N * x[11] - e.mx[k], N * x[12] - e.mz[k]]; c += 1; m.forEach((y, i) => { sum[i] += y * y; most[i] = Math.max(most[i], Math.abs(y)); }); worst += (m[0] / NEAR.N) ** 2 + (m[1] / NEAR.F) ** 2 + (m[2] / NEAR.F) ** 2 + (m[3] / NEAR.mx) ** 2 + (m[4] / NEAR.mz) ** 2; }
    v.off = { N: Math.sqrt(sum[0] / c), X: Math.sqrt(sum[1] / c), Z: Math.sqrt(sum[2] / c), mx: Math.sqrt(sum[3] / c), mz: Math.sqrt(sum[4] / c), all: Math.sqrt(worst / c / 5) };
    for (const k of Object.keys(v.off)) v.off[k] = Math.round(v.off[k] * 1000) / 1000;
  }
  for (const k of Object.keys(v)) if (typeof v[k] === 'number') v[k] = Math.round(v[k] * 100) / 100;
  return v;
}

const r2 = (x, d = 3) => Math.round(x * 10 ** d) / 10 ** d;
/**
 * The most an answer uses of each limit of `whole`, as a share of it, and when, s: the reach across and along (with weight on the feet), how far the legs are folded, the knees' push, what the ankles are told, the grip, the side swing's torque and its range. `L`: what it was solved with. The
 * reach across has the miss of the ankle's own spring on top (`verdict`'s `ankle`), since the feet can press only where that has them.
 */
export function used(D, L, S, whole = LIMITS) {
  const most = {}, at = {}, out = new Float64Array(NR), W = { reach: 1, along: 1 }, see = (k, v, t) => { if (!(most[k] >= v)) { most[k] = v; at[k] = t; } };
  for (let k = 0; k < D.n; k += 1) {
    const x = S.X.subarray(k * NX, k * NX + NX); misses(x, D, k, L, W, false, out); pick(x); accel(q, D, k, L, a1);
    const on = x[10] > 0.15 ? 1 : 0, h = a1[7], t = D.t[k];
    see('across', (on * (Math.abs(x[11]) + Math.abs(out[23]) * 0.01)) / whole.reach, t); see('along', (on * Math.abs(x[12])) / whole.along, t); see('fold', (whole.tall - h) / (whole.tall - whole.low), t); see('knees', x[10] / strongest(h, whole), t);
    see('ankles', Math.abs(x[15]) / whole.rest, t); see('grip', (on * Math.hypot(a1[5], a1[6])) / whole.grip, t); see('swing', L.swing ? (Math.abs(x[13]) * L.swing) / whole.swing : 0, t); see('range', Math.abs(x[6]) / whole.range, t);
  }
  for (const k of Object.keys(most)) { most[k] = r2(most[k]); at[k] = r2(at[k], 2); }
  return { most, at };
}
export function shown(D, S) {
  const rows = [];
  for (let k = 0; k < D.n; k += 1) { const x = S.X.subarray(k * NX, k * NX + NX); pick(x); accel(q, D, k, { ...LIMITS, swing: 200, hip: 200 }, ao); rows.push({ t: r2(D.t[k]), at: [r2(x[0], 7), r2(x[1], 7), r2(x[2], 7)], N: r2(x[10], 2), cx: r2(x[11]), cz: r2(x[12]), sx: r2(x[13], 2), sz: r2(x[14], 2), sent: r2(x[15]), rest: r2(x[16]), ax: r2(x[6], 2), az: r2(x[8], 2), dx: r2(ao[8]), h: r2(ao[7]), dz: r2(ao[9]), tx: r2(ao[5], 2), tz: r2(ao[6], 2), ...(D.need ? { nN: r2(D.need.N[k], 2), nX: r2(D.need.X[k], 2), nZ: r2(D.need.Z[k], 2), nmx: r2(D.need.mx[k]), nmz: r2(D.need.mz[k]), yaw: r2(D.need.yaw[k], 0) } : {}) }); }
  return rows;
}

/** The deck's own numbers in a window: how round the nose is, the slope of the water and the deck's tilt at the wall. */
if (process.argv[2] && process.argv[1].endsWith('vertical-turn-means.mjs')) {
  const [, , from, to, more] = process.argv, own = more ? JSON.parse(more) : {}, L = { ...LIMITS, ...own }, [part, of] = (process.env.PART ?? '0/1').split('/').map(Number);
  writeFileSync(to, '');
  readFileSync(from, 'utf8').trim().split('\n').forEach((line, i) => {
    if (i % of !== part) return;
    const ride = JSON.parse(line), end = Math.min(ride.best.t + (own.past ?? 0.6), ride.ticks.length / 60), begin = Math.max(STEP, ride.foot.t - (own.early ?? 0.6)), D = deckOf(ride, begin, end, FEET);
    D.need = needOf(ride, D, FEET);
    D.load = Float64Array.from({ length: D.n }, (_, k) => { const o = ride.ticks[D.first - 1 + k]; return Math.max(0, (o[14] * D.R[k * 9 + 3] + o[15] * D.R[k * 9 + 4] + o[16] * D.R[k * 9 + 5]) / G); });
    // `folded: { from, to, tall }`: the leg no longer than `tall` between those times from the highest nose, s: a body folded low over the deck.
    if (own.folded) D.tall = Float64Array.from({ length: D.n }, (_, k) => { const t = D.t[k] - ride.best.t; return t >= own.folded.from && t <= own.folded.to ? own.folded.tall : L.tall; });
    if (own.looks) {
      const W = { reach: 1 / 0.02, along: 1 / 0.02, near: own.near ?? 0 }, row = { i, name: ride.name, shape: ride.spec.shape, side: ride.spec.side, best: ride.best, foot: ride.foot, end: D.t[D.n - 1], up: {} };
      for (const ahead of own.looks) { const o = look(D, L, W, ahead); row.up[ahead] = o.fell === undefined ? null : r2(o.fell - ride.best.t, 2); }
      appendFileSync(to, `${JSON.stringify(row)}\n`); return;
    }
    const W = { reach: 1 / 0.05, along: 1 / 0.02, near: own.near ?? 0 }, began = Date.now(), S = solve(D, L, W, undefined, own.rounds ?? 200), v = verdict(D, L, S);
    appendFileSync(to, `${JSON.stringify({ i, name: ride.name, shape: ride.spec.shape, side: ride.spec.side, foot: ride.foot, best: ride.best, down: ride.down, low: ride.low, v, cost: r2(S.cost), round: S.round, ms: Date.now() - began, ...(own.rows ? { rows: shown(D, S) } : {}) })}\n`);
  });
}
