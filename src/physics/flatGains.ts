/**
 * **The balance's own rule for its gains, quick enough to run on every tick** (the `?waterPicture` dev switch).
 *
 * `predictiveBalance.ts`'s `dlqr`, for ten states and two commands only: the same sums in the same order, so every digit is
 * the same (`flatGains.test.ts`), in flat arrays that are used again instead of new ones. `dlqr` makes a design once, for
 * its table, and can take its time; this one is asked 60 times a second.
 *
 * Every matrix here is flat, row after row.
 */
const N = 10;
const M = 2;
const NN = N * N;
const WIDE = 2 * N;

const A = new Float64Array(NN);
const G = new Float64Array(NN);
const H = new Float64Array(NN);
const nextA = new Float64Array(NN);
const nextG = new Float64Array(NN);
const nextH = new Float64Array(NN);
const W = new Float64Array(NN);
const AW = new Float64Array(NN);
const HWA = new Float64Array(NN);
const T1 = new Float64Array(NN);
const T2 = new Float64Array(NN);
const X = new Float64Array(NN);
const tableau = new Float64Array(N * WIDE);
const BX = new Float64Array(M * N);
const BXB = new Float64Array(M * M);
const BXA = new Float64Array(M * N);

/** out = a b. */
function times(a: Float64Array, b: Float64Array, out: Float64Array): void {
  for (let i = 0; i < NN; i += N) {
    const a0 = a[i];
    const a1 = a[i + 1];
    const a2 = a[i + 2];
    const a3 = a[i + 3];
    const a4 = a[i + 4];
    const a5 = a[i + 5];
    const a6 = a[i + 6];
    const a7 = a[i + 7];
    const a8 = a[i + 8];
    const a9 = a[i + 9];
    for (let j = 0; j < N; j += 1) {
      out[i + j] = a0 * b[j] + a1 * b[10 + j] + a2 * b[20 + j] + a3 * b[30 + j] + a4 * b[40 + j]
        + a5 * b[50 + j] + a6 * b[60 + j] + a7 * b[70 + j] + a8 * b[80 + j] + a9 * b[90 + j];
    }
  }
}
/** out = a bᵀ. */
function timesTurned(a: Float64Array, b: Float64Array, out: Float64Array): void {
  for (let i = 0; i < NN; i += N) {
    for (let j = 0; j < N; j += 1) {
      const k = j * N;
      out[i + j] = a[i] * b[k] + a[i + 1] * b[k + 1] + a[i + 2] * b[k + 2] + a[i + 3] * b[k + 3] + a[i + 4] * b[k + 4]
        + a[i + 5] * b[k + 5] + a[i + 6] * b[k + 6] + a[i + 7] * b[k + 7] + a[i + 8] * b[k + 8] + a[i + 9] * b[k + 9];
    }
  }
}
/** out = aᵀ b. */
function turnedTimes(a: Float64Array, b: Float64Array, out: Float64Array): void {
  for (let i = 0; i < N; i += 1) {
    for (let j = 0; j < N; j += 1) {
      out[i * N + j] = a[i] * b[j] + a[10 + i] * b[10 + j] + a[20 + i] * b[20 + j] + a[30 + i] * b[30 + j] + a[40 + i] * b[40 + j]
        + a[50 + i] * b[50 + j] + a[60 + i] * b[60 + j] + a[70 + i] * b[70 + j] + a[80 + i] * b[80 + j] + a[90 + i] * b[90 + j];
    }
  }
}
/** out = (1 + a)⁻¹, by `inverse`'s own steps; false if it has none. */
function inverseOfOnePlus(a: Float64Array, out: Float64Array): boolean {
  for (let i = 0; i < N; i += 1) {
    for (let j = 0; j < N; j += 1) {
      tableau[i * WIDE + j] = (i === j ? 1 : 0) + a[i * N + j];
      tableau[i * WIDE + N + j] = i === j ? 1 : 0;
    }
  }
  for (let c = 0; c < N; c += 1) {
    let p = c;
    for (let r = c + 1; r < N; r += 1) if (Math.abs(tableau[r * WIDE + c]) > Math.abs(tableau[p * WIDE + c])) p = r;
    const row = c * WIDE;
    if (tableau[p * WIDE + c] === 0) return false;
    if (p !== c) {
      const other = p * WIDE;
      for (let j = c; j < WIDE; j += 1) { const v = tableau[row + j]; tableau[row + j] = tableau[other + j]; tableau[other + j] = v; }
    }
    // The columns before `c` are the unit's already, and `c` itself is not read again.
    const d = tableau[row + c];
    for (let j = c + 1; j < WIDE; j += 1) tableau[row + j] /= d;
    for (let r = 0; r < N; r += 1) {
      if (r === c) continue;
      const base = r * WIDE;
      const v = tableau[base + c];
      if (v === 0) continue;
      for (let j = c + 1; j < WIDE; j += 1) tableau[base + j] -= v * tableau[row + j];
    }
  }
  for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) out[i * N + j] = tableau[i * WIDE + N + j];
  return true;
}

/**
 * The gains K (2 × 10, u = −K x) into `out`, for the one-step model `phi` (10 × 10) and `gamma` (10 × 2), the costs of the
 * states `q` (10, the diagonal) and of the commands `r` (2, the diagonal), all per step. False, and `out` left as it was,
 * when the rule has no finite answer.
 */
export function flatGains(phi: Float64Array, gamma: Float64Array, q: ArrayLike<number>, r: ArrayLike<number>, out: Float64Array): boolean {
  A.set(phi);
  H.fill(0);
  for (let i = 0; i < N; i += 1) H[i * N + i] = q[i];
  const r0 = 1 / r[0];
  const r1 = 1 / r[1];
  for (let i = 0; i < N; i += 1) {
    for (let j = 0; j < N; j += 1) G[i * N + j] = gamma[i * M] * r0 * gamma[j * M] + gamma[i * M + 1] * r1 * gamma[j * M + 1];
  }
  for (let round = 0; round < 80; round += 1) {
    times(G, H, T1);
    if (!inverseOfOnePlus(T1, W)) return false;
    times(A, W, AW);
    times(AW, A, nextA);
    times(AW, G, T1);
    timesTurned(T1, A, T2);
    for (let i = 0; i < NN; i += 1) nextG[i] = G[i] + T2[i];
    turnedTimes(A, H, T1);
    times(T1, W, T2);
    times(T2, A, HWA);
    for (let i = 0; i < NN; i += 1) nextH[i] = H[i] + HWA[i];
    let change = 0;
    let size = 0;
    for (let i = 0; i < NN; i += N) {
      let c = 0;
      let s = 0;
      for (let j = i; j < i + N; j += 1) { c += Math.abs(nextH[j] - H[j]); s += Math.abs(nextH[j]); }
      change += c;
      size += s;
    }
    A.set(nextA);
    G.set(nextG);
    H.set(nextH);
    if (change <= 1e-12 * Math.max(1, size)) break;
  }
  for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) X[i * N + j] = (H[i * N + j] + H[j * N + i]) / 2;
  // K = (R + Γᵀ X Γ)⁻¹ Γᵀ X Φ.
  for (let a = 0; a < M; a += 1) {
    for (let j = 0; j < N; j += 1) { let s = 0; for (let k = 0; k < N; k += 1) s += gamma[k * M + a] * X[k * N + j]; BX[a * N + j] = s; }
    for (let b = 0; b < M; b += 1) { let s = 0; for (let k = 0; k < N; k += 1) s += BX[a * N + k] * gamma[k * M + b]; BXB[a * M + b] = (a === b ? r[a] : 0) + s; }
    for (let j = 0; j < N; j += 1) { let s = 0; for (let k = 0; k < N; k += 1) s += BX[a * N + k] * phi[k * N + j]; BXA[a * N + j] = s; }
  }
  // The two by two's inverse, by `inverse`'s steps: the larger of the first column first.
  const swap = Math.abs(BXB[2]) > Math.abs(BXB[0]);
  const a = swap ? BXB[2] : BXB[0];
  const b = swap ? BXB[3] : BXB[1];
  const c = swap ? BXB[0] : BXB[2];
  const d = swap ? BXB[1] : BXB[3];
  if (a === 0) return false;
  const b1 = b / a;
  const e0 = (swap ? 0 : 1) / a;
  const e1 = (swap ? 1 : 0) / a;
  const d1 = d - c * b1;
  if (d1 === 0) return false;
  const g0 = ((swap ? 1 : 0) - c * e0) / d1;
  const g1 = ((swap ? 0 : 1) - c * e1) / d1;
  const h0 = e0 - b1 * g0;
  const h1 = e1 - b1 * g1;
  for (let j = 0; j < N; j += 1) if (!Number.isFinite(h0 * BXA[j] + h1 * BXA[N + j]) || !Number.isFinite(g0 * BXA[j] + g1 * BXA[N + j])) return false;
  for (let j = 0; j < N; j += 1) {
    out[j] = h0 * BXA[j] + h1 * BXA[N + j];
    out[N + j] = g0 * BXA[j] + g1 * BXA[N + j];
  }
  return true;
}
