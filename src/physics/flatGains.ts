/**
 * **The balance's own rule for its gains, quick enough to run on every tick** (the `?waterPicture` dev switch).
 *
 * `predictiveBalance.ts`'s `dlqr`, for ten states and two commands only: the same sums in the same order, so every digit is
 * the same (`waterPicture.test.ts`), in flat arrays that are used again instead of new ones. `dlqr` makes a design once, for
 * its table, and can take its time; this one is asked 60 times a second.
 *
 * Every matrix here is flat, row after row.
 */
const N = 10;
const M = 2;
const NN = N * N;

const spaces = Array.from({ length: 6 }, () => new Float64Array(NN));
const W = new Float64Array(NN);
const AW = new Float64Array(NN);
const T1 = new Float64Array(NN);
const T2 = new Float64Array(NN);
const X = new Float64Array(NN);
const order = new Int32Array(N);
const BX = new Float64Array(M * N);
const BXB = new Float64Array(M * M);
const BXA = new Float64Array(M * N);

// The three products work out two rows of the answer at a time, so that each number of `b` is fetched once for both.
/** out = a b. */
function times(a: Float64Array, b: Float64Array, out: Float64Array): void {
  for (let i = 0; i < NN; i += 2 * N) {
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
    const c0 = a[i + 10];
    const c1 = a[i + 11];
    const c2 = a[i + 12];
    const c3 = a[i + 13];
    const c4 = a[i + 14];
    const c5 = a[i + 15];
    const c6 = a[i + 16];
    const c7 = a[i + 17];
    const c8 = a[i + 18];
    const c9 = a[i + 19];
    for (let j = 0; j < N; j += 1) {
      const b0 = b[j];
      const b1 = b[10 + j];
      const b2 = b[20 + j];
      const b3 = b[30 + j];
      const b4 = b[40 + j];
      const b5 = b[50 + j];
      const b6 = b[60 + j];
      const b7 = b[70 + j];
      const b8 = b[80 + j];
      const b9 = b[90 + j];
      out[i + j] = a0 * b0 + a1 * b1 + a2 * b2 + a3 * b3 + a4 * b4
          + a5 * b5 + a6 * b6 + a7 * b7 + a8 * b8 + a9 * b9;
      out[i + 10 + j] = c0 * b0 + c1 * b1 + c2 * b2 + c3 * b3 + c4 * b4
          + c5 * b5 + c6 * b6 + c7 * b7 + c8 * b8 + c9 * b9;
    }
  }
}
/** out = a bᵀ. */
function timesTurned(a: Float64Array, b: Float64Array, out: Float64Array): void {
  for (let i = 0; i < NN; i += 2 * N) {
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
    const c0 = a[i + 10];
    const c1 = a[i + 11];
    const c2 = a[i + 12];
    const c3 = a[i + 13];
    const c4 = a[i + 14];
    const c5 = a[i + 15];
    const c6 = a[i + 16];
    const c7 = a[i + 17];
    const c8 = a[i + 18];
    const c9 = a[i + 19];
    for (let j = 0; j < N; j += 1) {
      const b0 = b[j * N];
      const b1 = b[j * N + 1];
      const b2 = b[j * N + 2];
      const b3 = b[j * N + 3];
      const b4 = b[j * N + 4];
      const b5 = b[j * N + 5];
      const b6 = b[j * N + 6];
      const b7 = b[j * N + 7];
      const b8 = b[j * N + 8];
      const b9 = b[j * N + 9];
      out[i + j] = a0 * b0 + a1 * b1 + a2 * b2 + a3 * b3 + a4 * b4
          + a5 * b5 + a6 * b6 + a7 * b7 + a8 * b8 + a9 * b9;
      out[i + 10 + j] = c0 * b0 + c1 * b1 + c2 * b2 + c3 * b3 + c4 * b4
          + c5 * b5 + c6 * b6 + c7 * b7 + c8 * b8 + c9 * b9;
    }
  }
}
/** out = aᵀ b. */
function turnedTimes(a: Float64Array, b: Float64Array, out: Float64Array): void {
  for (let i = 0; i < N; i += 2) {
    const a0 = a[i];
    const a1 = a[10 + i];
    const a2 = a[20 + i];
    const a3 = a[30 + i];
    const a4 = a[40 + i];
    const a5 = a[50 + i];
    const a6 = a[60 + i];
    const a7 = a[70 + i];
    const a8 = a[80 + i];
    const a9 = a[90 + i];
    const c0 = a[1 + i];
    const c1 = a[11 + i];
    const c2 = a[21 + i];
    const c3 = a[31 + i];
    const c4 = a[41 + i];
    const c5 = a[51 + i];
    const c6 = a[61 + i];
    const c7 = a[71 + i];
    const c8 = a[81 + i];
    const c9 = a[91 + i];
    for (let j = 0; j < N; j += 1) {
      const b0 = b[j];
      const b1 = b[10 + j];
      const b2 = b[20 + j];
      const b3 = b[30 + j];
      const b4 = b[40 + j];
      const b5 = b[50 + j];
      const b6 = b[60 + j];
      const b7 = b[70 + j];
      const b8 = b[80 + j];
      const b9 = b[90 + j];
      out[i * N + j] = a0 * b0 + a1 * b1 + a2 * b2 + a3 * b3 + a4 * b4
          + a5 * b5 + a6 * b6 + a7 * b7 + a8 * b8 + a9 * b9;
      out[i * N + 10 + j] = c0 * b0 + c1 * b1 + c2 * b2 + c3 * b3 + c4 * b4
          + c5 * b5 + c6 * b6 + c7 * b7 + c8 * b8 + c9 * b9;
    }
  }
}
/**
 * out = (1 + a)⁻¹, by `inverse`'s own steps; false if it has none. `inverse` writes the unit matrix beside the one it clears, column
 * by column. Here each column, once cleared, holds the unit's column that took its place, so nothing is done to the zeros; `order`
 * says which one it is.
 */
function inverseOfOnePlus(a: Float64Array, out: Float64Array): boolean {
  const m = T2;
  for (let i = 0; i < N; i += 1) {
    order[i] = i;
    for (let j = 0; j < N; j += 1) m[i * N + j] = (i === j ? 1 : 0) + a[i * N + j];
  }
  for (let c = 0; c < N; c += 1) {
    let p = c;
    for (let r = c + 1; r < N; r += 1) if (Math.abs(m[r * N + c]) > Math.abs(m[p * N + c])) p = r;
    const row = c * N;
    const d = m[p * N + c];
    if (d === 0) return false;
    if (p !== c) {
      const other = p * N;
      for (let j = 0; j < N; j += 1) { const v = m[row + j]; m[row + j] = m[other + j]; m[other + j] = v; }
      const v = order[c]; order[c] = order[p]; order[p] = v;
    }
    m[row + c] = 1;
    for (let j = row; j < row + N; j += 1) m[j] /= d;
    for (let r = 0; r < NN; r += N) {
      if (r === row) continue;
      const v = m[r + c];
      m[r + c] = 0;
      if (v === 0) continue;
      for (let j = 0; j < N; j += 1) m[r + j] -= v * m[row + j];
    }
  }
  for (let j = 0; j < N; j += 1) for (let i = 0; i < NN; i += N) out[i + order[j]] = m[i + j];
  return true;
}

/**
 * The gains K (2 × 10, u = −K x) into `out`, for the one-step model `phi` (10 × 10) and `gamma` (10 × 2), the costs of the
 * states `q` (10, the diagonal) and of the commands `r` (2, the diagonal), all per step. False, and `out` left as it was,
 * when the rule has no finite answer.
 */
export function flatGains(phi: Float64Array, gamma: Float64Array, q: ArrayLike<number>, r: ArrayLike<number>, out: Float64Array): boolean {
  let [A, G, H, nextA, nextG, nextH] = spaces;
  for (let i = 0; i < NN; i += 1) { A[i] = phi[i]; H[i] = 0; }
  for (let i = 0; i < N; i += 1) H[i * N + i] = q[i];
  const r0 = 1 / r[0];
  const r1 = 1 / r[1];
  for (let i = 0; i < N; i += 1) {
    for (let j = 0; j < N; j += 1) G[i * N + j] = gamma[i * M] * r0 * gamma[j * M] + gamma[i * M + 1] * r1 * gamma[j * M + 1];
  }
  for (let round = 0; round < 80; round += 1) {
    times(G, H, T1);
    if (!inverseOfOnePlus(T1, W)) return false;
    turnedTimes(A, H, T1);
    times(T1, W, T2);
    times(T2, A, nextH);
    let change = 0;
    let size = 0;
    for (let i = 0; i < NN; i += N) {
      let c = 0;
      let s = 0;
      for (let j = i; j < i + N; j += 1) {
        const before = H[j];
        const v = before + nextH[j];
        nextH[j] = v;
        c += Math.abs(v - before);
        s += Math.abs(v);
      }
      change += c;
      size += s;
    }
    [H, nextH] = [nextH, H];
    // The last round needs no more than that: what is left only serves the next one.
    if (change <= 1e-12 * Math.max(1, size)) break;
    times(A, W, AW);
    times(AW, A, nextA);
    times(AW, G, T1);
    timesTurned(T1, A, T2);
    for (let i = 0; i < NN; i += 1) nextG[i] = G[i] + T2[i];
    [A, nextA] = [nextA, A];
    [G, nextG] = [nextG, G];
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
