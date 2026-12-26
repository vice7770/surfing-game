/**
 * Answers that know what the body can still do (order 24, step C). A table says what to do about whatever is off as if a muscle could always give what is asked of it. On the way up the found rides stand at their limits a good third of the time, and there a table's
 * answer is cut off. Here the next second or so is worked out anew at every stretch (0.05 s) for what is off now, inside the limits: by the ride's own rules (`Rules`: what each stretch makes of what is off and of a change of the numbers), with the cost of a fall, of light
 * feet and of a low nose counted where they are predicted, and after that second the table's own cost for what is left. Only the first stretch of it is sent, then it is done again (model predictive control with the limits in it; the inner step is
 * control-limited DDP, Tassa, Mansard and Todorov 2014).
 */
import { solveAll } from '../../../../scripts/vertical-turn-throw';
import { ALL, LIMITS, LOT, WATCH, Z, over, type Answers, type Care, type Rules } from './answers';
import { clamp } from './wholeRide';

const Y = WATCH.length;
export interface How { /** so many stretches ahead */ horizon: number; /** worked over so many times at the most */ rounds: number; /** what a change of the numbers costs */ price: number; /** how much it costs to be off the ride, against the table's own */ tie: number }
/** Works the plan out: `next(j, dx)` is the change of the numbers for the stretch `j` when `dx` is off at its beginning. */
export function foresight(R: Rules, T: Answers, care: Care, how: How): { next: (j: number, dx: Float64Array) => Float64Array; cost: () => number; spent: () => number } {
  const n = Z, { hold, parts } = R, M = parts.length, J = R.A.length, weigh = Float64Array.from(ALL, (a) => a[2] * how.tie), terms = care.terms.map((t) => ({ t, i: WATCH.indexOf(t.of), s: (t.sign ?? 1) / t.unit })), lo = new Float64Array(J * M), hi = new Float64Array(J * M);
  for (let j = 0; j < J; j += 1) parts.forEach((p, i) => { lo[j * M + i] = (LIMITS[p][0] - R.numbers[j * M + i]) / LOT[p]; hi[j * M + i] = (LIMITS[p][1] - R.numbers[j * M + i]) / LOT[p]; });
  let last: { j: number; N: number; u: Float64Array } | undefined, least = 0, ms = 0;
  const step = (j: number, x: Float64Array, u: Float64Array, to: Float64Array): void => { const A = R.A[j], B = R.B[j]; for (let i = 0; i < n; i += 1) { let v = 0; const o = i * n; for (let l = 0; l < n; l += 1) v += A[o + l] * x[l]; for (let l = 0; l < M; l += 1) v += B[i * M + l] * u[l]; to[i] = v; } };
  const seen = (j: number, k: number, i: number, x: Float64Array, u: Float64Array): number => { const l = k * Y + i, C = R.C[j], E = R.E[j]; let v = R.seen[(j * hold + k + 1) * Y + i]; for (let a = 0; a < n; a += 1) v += C[l * n + a] * x[a]; for (let a = 0; a < M; a += 1) v += E[l * M + a] * u[a]; return v; };
  /** The way by the rules from `xs[0]`, and what it costs. */
  const total = (j: number, N: number, xs: Float64Array[], us: Float64Array): number => {
    let c = 0; for (let k = 0; k < N; k += 1) {
      const x = xs[k], u = us.subarray(k * M, (k + 1) * M); for (let i = 0; i < n; i += 1) c += 0.5 * weigh[i] * x[i] * x[i]; for (let i = 0; i < M; i += 1) c += 0.5 * how.price * u[i] * u[i];
      for (let q = 0; q < hold; q += 1) for (const { t, i } of terms) { const tick = (j + k) * hold + q + 1; if (over(t, 1e9 * (t.sign ?? 1), tick, R.top) <= 0) continue; const v = over(t, seen(j + k, q, i, x, u), tick, R.top); if (v > 0) c += 0.5 * v * v; }
      step(j + k, x, u, xs[k + 1]);
    }
    const e = xs[N], P = j + N < J ? T.P[j + N] : undefined; if (P) for (let a = 0; a < n; a += 1) { let v = 0; for (let b = 0; b < n; b += 1) v += P[a * T.n + b] * e[b]; c += 0.5 * v * e[a]; } return c;
  };
  const PA = new Float64Array(n * n), PB = new Float64Array(n * M);
  const next = (j: number, dx: Float64Array): Float64Array => {
    const began = performance.now(), N = Math.min(how.horizon, J - j), us = new Float64Array(N * M), xs = Array.from({ length: N + 1 }, () => new Float64Array(n)); xs[0].set(dx.subarray(0, n));
    // To begin with: the plan of the stretch before, one on, or the table's own answers inside the limits.
    for (let k = 0; k < N; k += 1) { const u = us.subarray(k * M, (k + 1) * M), old = last && last.j === j - 1 && k + 1 < last.N ? last.u.subarray((k + 1) * M, (k + 2) * M) : undefined; for (let i = 0; i < M; i += 1) { let v = 0; if (old) v = old[i]; else for (let l = 0; l < n; l += 1) v += T.K[((j + k) * M + i) * T.n + l] * xs[k][l]; u[i] = clamp(v, lo[(j + k) * M + i], hi[(j + k) * M + i]); } step(j + k, xs[k], u, xs[k + 1]); }
    let cost = total(j, N, xs, us);
    for (let pass = 0; pass < how.rounds; pass += 1) {
      const ks = new Float64Array(N * M), Ks = new Float64Array(N * M * n), p = new Float64Array(n * n), s = new Float64Array(n), P = j + N < J ? T.P[j + N] : undefined; if (P) for (let a = 0; a < n; a += 1) { let v = 0; for (let b = 0; b < n; b += 1) { p[a * n + b] = P[a * T.n + b]; v += P[a * T.n + b] * xs[N][b]; } s[a] = v; }
      for (let k = N - 1; k >= 0; k -= 1) {
        const at = j + k, A = R.A[at], B = R.B[at], x = xs[k], u = us.subarray(k * M, (k + 1) * M), X = new Float64Array(n * n), Q = new Float64Array(M * M), G = new Float64Array(M * n), qx = new Float64Array(n), qu = new Float64Array(M);
        PA.fill(0); PB.fill(0); for (let a = 0; a < n; a += 1) for (let l = 0; l < n; l += 1) { const v = p[a * n + l]; if (!v) continue; const o = l * n, w = a * n; for (let b = 0; b < n; b += 1) PA[w + b] += v * A[o + b]; for (let b = 0; b < M; b += 1) PB[a * M + b] += v * B[l * M + b]; }
        for (let l = 0; l < n; l += 1) { const w = l * n; for (let a = 0; a < n; a += 1) { const v = A[w + a]; if (!v) continue; const o = a * n; for (let b = 0; b < n; b += 1) X[o + b] += v * PA[w + b]; qx[a] += v * s[l]; } for (let a = 0; a < M; a += 1) { const v = B[l * M + a]; if (!v) continue; for (let b = 0; b < M; b += 1) Q[a * M + b] += v * PB[l * M + b]; for (let b = 0; b < n; b += 1) G[a * n + b] += v * PA[w + b]; qu[a] += v * s[l]; } }
        for (let a = 0; a < n; a += 1) { X[a * n + a] += weigh[a]; qx[a] += weigh[a] * x[a]; } for (let a = 0; a < M; a += 1) { Q[a * M + a] += how.price; qu[a] += how.price * u[a]; }
        for (let q = 0; q < hold; q += 1) for (const { t, i, s: sign } of terms) {
          const tick = at * hold + q + 1; if (over(t, 1e9 * (t.sign ?? 1), tick, R.top) <= 0) continue; const v = over(t, seen(at, q, i, x, u), tick, R.top); if (v <= 0) continue; const l = q * Y + i, c = R.C[at], e = R.E[at], g = sign * sign, f = sign * Math.min(6, v);
          for (let a = 0; a < n; a += 1) { const y = g * c[l * n + a]; if (y) { const o = a * n; for (let b = 0; b < n; b += 1) X[o + b] += y * c[l * n + b]; } qx[a] += f * c[l * n + a]; } for (let a = 0; a < M; a += 1) { const y = g * e[l * M + a]; for (let b = 0; b < M; b += 1) Q[a * M + b] += y * e[l * M + b]; for (let b = 0; b < n; b += 1) G[a * n + b] += y * c[l * n + b]; qu[a] += f * e[l * M + a]; }
        }
        // The best change inside the limits; what stands at one gives no answer.
        const free = Array.from({ length: M }, () => true), k0 = new Float64Array(M); for (let round = 0; round < 10; round += 1) {
          const f: number[] = []; for (let a = 0; a < M; a += 1) if (free[a]) f.push(a); const m = f.length, H = new Float64Array(m * m), h = new Float64Array(m); f.forEach((a, y) => { f.forEach((b, z) => { H[y * m + z] = Q[a * M + b]; }); let v = -qu[a]; for (let b = 0; b < M; b += 1) if (!free[b]) v -= Q[a * M + b] * k0[b]; h[y] = v; }); if (m) solveAll(H, h, m, 1);
          let done = true; f.forEach((a, y) => { const l = lo[at * M + a] - u[a], g = hi[at * M + a] - u[a]; k0[a] = h[y]; if (h[y] < l - 1e-9 || h[y] > g + 1e-9) { k0[a] = clamp(h[y], Math.min(0, l), Math.max(0, g)); free[a] = false; done = false; } }); if (!done) continue;
          for (let a = 0; a < M; a += 1) if (!free[a]) { let v = qu[a]; for (let b = 0; b < M; b += 1) v += Q[a * M + b] * k0[b]; if ((k0[a] <= Math.min(0, lo[at * M + a] - u[a]) + 1e-9 && v < -1e-6) || (k0[a] >= Math.max(0, hi[at * M + a] - u[a]) - 1e-9 && v > 1e-6)) { free[a] = true; done = false; } } if (done) break;
        }
        const f: number[] = []; for (let a = 0; a < M; a += 1) if (free[a]) f.push(a); const m = f.length, H = new Float64Array(m * m), h = new Float64Array(m * n), K = Ks.subarray(k * M * n, (k + 1) * M * n); f.forEach((a, y) => { f.forEach((b, z) => { H[y * m + z] = Q[a * M + b]; }); for (let l = 0; l < n; l += 1) h[y * n + l] = -G[a * n + l]; }); if (m) solveAll(H, h, m, n); f.forEach((a, y) => { for (let l = 0; l < n; l += 1) K[a * n + l] = h[y * n + l]; }); ks.set(k0, k * M);
        // What it costs from here on.
        const QK = new Float64Array(M * n), y = new Float64Array(M); for (let a = 0; a < M; a += 1) { for (let b = 0; b < M; b += 1) { const v = Q[a * M + b]; for (let l = 0; l < n; l += 1) QK[a * n + l] += v * K[b * n + l]; y[a] += v * k0[b]; } y[a] += qu[a]; }
        for (let a = 0; a < n; a += 1) { let v = qx[a]; for (let b = 0; b < M; b += 1) v += K[b * n + a] * y[b] + G[b * n + a] * k0[b]; s[a] = v; for (let l = 0; l < n; l += 1) { let c = X[a * n + l]; for (let b = 0; b < M; b += 1) c += K[b * n + a] * QK[b * n + l] + K[b * n + a] * G[b * n + l] + G[b * n + a] * K[b * n + l]; p[a * n + l] = c; } } for (let a = 0; a < n; a += 1) for (let b = 0; b < a; b += 1) { const v = (p[a * n + b] + p[b * n + a]) / 2; p[a * n + b] = v; p[b * n + a] = v; }
      }
      let won = false; for (const share of [1, 0.5, 0.2]) {
        const u2 = new Float64Array(N * M), x2 = Array.from({ length: N + 1 }, () => new Float64Array(n)); x2[0].set(xs[0]); for (let k = 0; k < N; k += 1) { const K = Ks.subarray(k * M * n, (k + 1) * M * n), u = u2.subarray(k * M, (k + 1) * M); for (let i = 0; i < M; i += 1) { let v = us[k * M + i] + share * ks[k * M + i]; for (let l = 0; l < n; l += 1) v += K[i * n + l] * (x2[k][l] - xs[k][l]); u[i] = clamp(v, lo[(j + k) * M + i], hi[(j + k) * M + i]); } step(j + k, x2[k], u, x2[k + 1]); }
        const c = total(j, N, x2, u2); if (c < cost - 1e-9) { won = c < 0.98 * cost; cost = c; us.set(u2); x2.forEach((x, k) => xs[k].set(x)); break; }
      } if (!won) break;
    }
    last = { j, N, u: us }; least = cost; ms += performance.now() - began; return us.subarray(0, M);
  };
  return { next, cost: () => least, spent: () => ms };
}
