/** The search's optimiser, as `turn-search/search.ts` has it (that file runs a ride when it is read, so its class is repeated here). */
export function rng(seed: number): { u: () => number; n: () => number } {
  let a = seed >>> 0;
  const u = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let spare: number | null = null;
  const n = (): number => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    let p = 0, q = 0;
    while (p === 0) p = u();
    while (q === 0) q = u();
    const m = Math.sqrt(-2 * Math.log(p));
    spare = m * Math.sin(2 * Math.PI * q);
    return m * Math.cos(2 * Math.PI * q);
  };
  return { u, n };
}
/** Jacobi's eigen-decomposition of a symmetric matrix: the eigenvalues and the eigenvectors as columns. */
export function eigh(c: number[][]): { d: number[]; b: number[][] } {
  const n = c.length;
  const a = c.map((row) => row.slice());
  const v: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep += 1) {
    let off = 0;
    for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) off += a[i][j] * a[i][j];
    if (off < 1e-30) break;
    for (let p = 0; p < n; p += 1) for (let q = p + 1; q < n; q += 1) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const cs = 1 / Math.sqrt(t * t + 1), sn = t * cs;
      for (let k = 0; k < n; k += 1) {
        const akp = a[k][p], akq = a[k][q];
        a[k][p] = cs * akp - sn * akq; a[k][q] = sn * akp + cs * akq;
      }
      for (let k = 0; k < n; k += 1) {
        const apk = a[p][k], aqk = a[q][k];
        a[p][k] = cs * apk - sn * aqk; a[q][k] = sn * apk + cs * aqk;
      }
      for (let k = 0; k < n; k += 1) {
        const vkp = v[k][p], vkq = v[k][q];
        v[k][p] = cs * vkp - sn * vkq; v[k][q] = sn * vkp + cs * vkq;
      }
    }
  }
  return { d: a.map((row, i) => Math.max(1e-20, row[i])), b: v };
}
/**
 * The (μ/μ_w, λ)-CMA-ES of Hansen's tutorial (2016), its default constants, maximising. The box [−1, 1]ⁿ is kept by
 * evaluating, and updating with, each sample clipped into it (README §0.4).
 */
export class Cma {
  readonly n: number; readonly lambda: number; readonly mu: number; readonly w: number[]; readonly mueff: number;
  readonly cs: number; readonly ds: number; readonly cc: number; readonly c1: number; readonly cmu: number; readonly chiN: number;
  m: number[]; sigma: number; C: number[][]; ps: number[]; pc: number[]; B: number[][]; D: number[]; gen = 0;
  private readonly r: { u: () => number; n: () => number };
  constructor(n: number, lambda: number, sigma: number, seed: number) {
    this.n = n; this.lambda = lambda; this.mu = Math.floor(lambda / 2); this.r = rng(seed);
    const raw = Array.from({ length: this.mu }, (_, i) => Math.log(this.mu + 0.5) - Math.log(i + 1));
    const sum = raw.reduce((s, x) => s + x, 0);
    this.w = raw.map((x) => x / sum);
    this.mueff = 1 / this.w.reduce((s, x) => s + x * x, 0);
    this.cs = (this.mueff + 2) / (n + this.mueff + 5);
    this.ds = 1 + 2 * Math.max(0, Math.sqrt((this.mueff - 1) / (n + 1)) - 1) + this.cs;
    this.cc = (4 + this.mueff / n) / (n + 4 + (2 * this.mueff) / n);
    this.c1 = 2 / ((n + 1.3) ** 2 + this.mueff);
    this.cmu = Math.min(1 - this.c1, (2 * (this.mueff - 2 + 1 / this.mueff)) / ((n + 2) ** 2 + this.mueff));
    this.chiN = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
    this.m = new Array(n).fill(0); this.sigma = sigma;
    this.C = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j): number => (i === j ? 1 : 0)));
    this.ps = new Array(n).fill(0); this.pc = new Array(n).fill(0);
    this.B = this.C.map((row) => row.slice()); this.D = new Array(n).fill(1);
  }
  /** λ samples, each clipped into the box. */
  ask(): number[][] {
    const out: number[][] = [];
    for (let k = 0; k < this.lambda; k += 1) {
      const z = Array.from({ length: this.n }, () => this.r.n());
      const x = this.m.map((mi, i) => { let s = 0; for (let j = 0; j < this.n; j += 1) s += this.B[i][j] * this.D[j] * z[j]; return mi + this.sigma * s; });
      out.push(x.map((v) => Math.max(-1, Math.min(1, v))));
    }
    return out;
  }
  /** The update from the samples (as evaluated) and their scores (higher better). */
  tell(xs: number[][], scores: number[]): void {
    const n = this.n;
    const order = xs.map((_, i) => i).sort((a, b) => scores[b] - scores[a] || a - b);
    const old = this.m.slice();
    const ys = order.slice(0, this.mu).map((i) => xs[i].map((v, j) => (v - old[j]) / this.sigma));
    const yw = new Array(n).fill(0);
    ys.forEach((y, k) => y.forEach((v, j) => { yw[j] += this.w[k] * v; }));
    this.m = old.map((v, j) => v + this.sigma * yw[j]);
    // C^(-1/2) yw = B D^-1 Bᵀ yw
    const bt = this.B[0].map((_, j) => { let s = 0; for (let i = 0; i < n; i += 1) s += this.B[i][j] * yw[i]; return s / Math.sqrt(this.D[j] * this.D[j]); });
    const inv = this.B.map((row) => row.reduce((s, b, j) => s + b * bt[j], 0));
    const ks = Math.sqrt(this.cs * (2 - this.cs) * this.mueff);
    this.ps = this.ps.map((p, i) => (1 - this.cs) * p + ks * inv[i]);
    const psn = Math.sqrt(this.ps.reduce((s, p) => s + p * p, 0));
    this.gen += 1;
    const hs = psn / Math.sqrt(1 - (1 - this.cs) ** (2 * this.gen)) / this.chiN < 1.4 + 2 / (n + 1) ? 1 : 0;
    const kc = Math.sqrt(this.cc * (2 - this.cc) * this.mueff);
    this.pc = this.pc.map((p, i) => (1 - this.cc) * p + hs * kc * yw[i]);
    const dh = (1 - hs) * this.cc * (2 - this.cc);
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
      let rank = 0;
      ys.forEach((y, k) => { rank += this.w[k] * y[i] * y[j]; });
      this.C[i][j] = (1 - this.c1 - this.cmu) * this.C[i][j] + this.c1 * (this.pc[i] * this.pc[j] + dh * this.C[i][j]) + this.cmu * rank;
    }
    this.sigma *= Math.exp((this.cs / this.ds) * (psn / this.chiN - 1));
    const { d, b } = eigh(this.C);
    this.D = d.map(Math.sqrt); this.B = b;
  }
}
