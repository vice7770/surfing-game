/**
 * A dense primal-dual interior-point method for a small linear program in inequality form (Mehrotra's predictor and
 * corrector): maximise cᵀz subject to A z ≤ b, z free. Rows are scaled to unit norm. Returns the plan, its value, the
 * dual (one λ per row; λ > 0 marks a binding row) and the residuals.
 */
export interface LpResult { z: number[]; value: number; lambda: number[]; iters: number; primal: number; dual: number; gap: number; ok: boolean }
function cholSolve(M: number[][], r: number[]): number[] {
  const n = r.length;
  const L = M.map((row) => row.slice());
  let tr = 0;
  for (let i = 0; i < n; i += 1) tr += M[i][i];
  const ridge = 1e-13 * Math.max(1, tr / n);
  for (let j = 0; j < n; j += 1) {
    let s = L[j][j] + ridge;
    for (let k = 0; k < j; k += 1) s -= L[j][k] * L[j][k];
    const d = Math.sqrt(Math.max(s, 1e-300));
    L[j][j] = d;
    for (let i = j + 1; i < n; i += 1) {
      let t = L[i][j];
      for (let k = 0; k < j; k += 1) t -= L[i][k] * L[j][k];
      L[i][j] = t / d;
    }
  }
  const y = new Array<number>(n);
  for (let i = 0; i < n; i += 1) { let s = r[i]; for (let k = 0; k < i; k += 1) s -= L[i][k] * y[k]; y[i] = s / L[i][i]; }
  const x = new Array<number>(n);
  for (let i = n - 1; i >= 0; i -= 1) { let s = y[i]; for (let k = i + 1; k < n; k += 1) s -= L[k][i] * x[k]; x[i] = s / L[i][i]; }
  return x;
}
export function lpMax(c: number[], A0: number[][], b0: number[], maxIter = 200): LpResult {
  const m = A0.length, n = c.length;
  const scaleRow = A0.map((row) => Math.hypot(...row) || 1);
  const A = A0.map((row, i) => row.map((v) => v / scaleRow[i]));
  const b = b0.map((v, i) => v / scaleRow[i]);
  // min fᵀz, f = −c.
  const f = c.map((v) => -v);
  let z = new Array<number>(n).fill(0);
  let s = b.map((v) => Math.max(1, Math.abs(v)));
  let lam = new Array<number>(m).fill(1);
  const Az = (zz: number[]) => A.map((row) => row.reduce((t, v, j) => t + v * zz[j], 0));
  const ATy = (y: number[]) => { const o = new Array<number>(n).fill(0); for (let i = 0; i < m; i += 1) { const yi = y[i]; if (yi === 0) continue; const row = A[i]; for (let j = 0; j < n; j += 1) o[j] += row[j] * yi; } return o; };
  let it = 0, rpN = Infinity, rdN = Infinity, mu = Infinity;
  const nb = 1 + Math.hypot(...b), nc = 1 + Math.hypot(...f);
  for (; it < maxIter; it += 1) {
    const az = Az(z);
    const rp = az.map((v, i) => v + s[i] - b[i]);
    const at = ATy(lam);
    const rd = at.map((v, j) => v + f[j]);
    mu = s.reduce((t, v, i) => t + v * lam[i], 0) / m;
    rpN = Math.hypot(...rp) / nb; rdN = Math.hypot(...rd) / nc;
    if (rpN < 1e-10 && rdN < 1e-10 && mu < 1e-11) break;
    const w = s.map((v, i) => lam[i] / v);
    // Normal matrix AᵀWA.
    const M = Array.from({ length: n }, () => new Array<number>(n).fill(0));
    for (let i = 0; i < m; i += 1) { const row = A[i], wi = w[i]; for (let p = 0; p < n; p += 1) { const a = row[p] * wi; if (a === 0) continue; for (let q = p; q < n; q += 1) M[p][q] += a * row[q]; } }
    for (let p = 0; p < n; p += 1) for (let q = 0; q < p; q += 1) M[p][q] = M[q][p];
    const solve = (rc: number[]) => {
      // rhs = −rd − Aᵀ(W rp + S⁻¹ rc)
      const t = rp.map((v, i) => w[i] * v + rc[i] / s[i]);
      const rhs = ATy(t).map((v, j) => -rd[j] - v);
      const dz = cholSolve(M, rhs);
      const adz = Az(dz);
      const dl = adz.map((v, i) => w[i] * (v + rp[i]) + rc[i] / s[i]);
      const ds = rc.map((v, i) => (v - s[i] * dl[i]) / lam[i]);
      return { dz, dl, ds };
    };
    const maxStep = (x: number[], dx: number[]) => { let a = 1; for (let i = 0; i < x.length; i += 1) if (dx[i] < 0) a = Math.min(a, -x[i] / dx[i]); return a; };
    const aff = solve(s.map((v, i) => -v * lam[i]));
    const ap = maxStep(s, aff.ds), ad = maxStep(lam, aff.dl);
    let muAff = 0;
    for (let i = 0; i < m; i += 1) muAff += (s[i] + ap * aff.ds[i]) * (lam[i] + ad * aff.dl[i]);
    muAff /= m;
    const sigma = Math.min(1, (muAff / mu) ** 3);
    const cor = solve(s.map((v, i) => -v * lam[i] - aff.ds[i] * aff.dl[i] + sigma * mu));
    const a2p = Math.min(1, 0.995 * maxStep(s, cor.ds)), a2d = Math.min(1, 0.995 * maxStep(lam, cor.dl));
    z = z.map((v, j) => v + a2p * cor.dz[j]);
    s = s.map((v, i) => v + a2p * cor.ds[i]);
    lam = lam.map((v, i) => v + a2d * cor.dl[i]);
  }
  const value = c.reduce((t, v, j) => t + v * z[j], 0);
  return { z, value, lambda: lam.map((v, i) => v / scaleRow[i]), iters: it, primal: rpN, dual: rdN, gap: mu, ok: rpN < 1e-8 && rdN < 1e-8 && mu < 1e-8 };
}
/** A check: every vertex of a small problem in two variables (pairs of rows as equalities), the best feasible one. */
export function vertexMax(c: number[], A: number[][], b: number[]): number {
  let best = -Infinity;
  for (let i = 0; i < A.length; i += 1) for (let j = i + 1; j < A.length; j += 1) {
    const det = A[i][0] * A[j][1] - A[i][1] * A[j][0];
    if (Math.abs(det) < 1e-12) continue;
    const x = (b[i] * A[j][1] - A[i][1] * b[j]) / det, y = (A[i][0] * b[j] - b[i] * A[j][0]) / det;
    if (A.every((row, k) => row[0] * x + row[1] * y <= b[k] + 1e-9)) best = Math.max(best, c[0] * x + c[1] * y);
  }
  return best;
}
