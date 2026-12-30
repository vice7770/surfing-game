/** The covariance matrix adaptation evolution strategy (Hansen, "The CMA Evolution Strategy: A Tutorial", 2016, arXiv 1604.00772), written from its formulas: rank-one and rank-mu updates, cumulative step size. `own`: each number has its own spread and nothing else is learned (Ros and Hansen, 2008), n/3 times quicker for a short search. Numbers live in [0, 1]; what is drawn outside is told back clamped and pays for it. */
export function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function eigen(A: number[][]): { d: number[]; B: number[][] } {
  const n = A.length, a = A.map((r) => r.slice()), B: number[][] = A.map((_, i) => A.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 40; sweep += 1) {
    let off = 0; for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) off += a[i][j] ** 2;
    if (off < 1e-20) break;
    for (let p = 0; p < n; p += 1) for (let q = p + 1; q < n; q += 1) {
      if (Math.abs(a[p][q]) < 1e-18) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k += 1) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k += 1) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
      for (let k = 0; k < n; k += 1) { const x = B[k][p], y = B[k][q]; B[k][p] = c * x - s * y; B[k][q] = s * x + c * y; }
    }
  }
  return { d: a.map((r, i) => Math.sqrt(Math.max(1e-14, r[i]))), B };
}
export class Cma {
  readonly n: number; private readonly mu: number; private readonly w: number[]; private readonly mueff: number; private readonly cc: number; private readonly cs: number; private readonly c1: number; private readonly cmu: number; private readonly damps: number; private readonly chi: number;
  private C: number[][]; private B: number[][]; private d: number[]; private pc: number[]; private ps: number[]; private gen = 0;
  constructor(public mean: number[], public sigma: number, readonly lambda: number, private readonly random: () => number, private readonly scale: number[] = mean.map(() => 1), private readonly own = false) {
    const n = (this.n = mean.length); this.mu = Math.floor(lambda / 2); const raw = Array.from({ length: this.mu }, (_, i) => Math.log(lambda / 2 + 0.5) - Math.log(i + 1)), sum = raw.reduce((a, b) => a + b, 0); this.w = raw.map((x) => x / sum);
    const me = (this.mueff = 1 / this.w.reduce((a, b) => a + b * b, 0)); this.cc = (4 + me / n) / (n + 4 + (2 * me) / n); this.cs = (me + 2) / (n + me + 5); this.c1 = 2 / ((n + 1.3) ** 2 + me); this.cmu = Math.min(1 - this.c1, (2 * (me - 2 + 1 / me)) / ((n + 2) ** 2 + me)); if (own) { this.c1 = Math.min(0.5, (this.c1 * (n + 2)) / 3); this.cmu = Math.min(1 - this.c1, (this.cmu * (n + 2)) / 3); }
    this.damps = 1 + 2 * Math.max(0, Math.sqrt((me - 1) / (n + 1)) - 1) + this.cs; this.chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
    this.C = mean.map((_, i) => mean.map((__, j) => (i === j ? 1 : 0))); this.B = this.C.map((r) => r.slice()); this.d = mean.map(() => 1); this.pc = mean.map(() => 0); this.ps = mean.map(() => 0);
  }
  private normal(): number { let u = 0; while (u === 0) u = this.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * this.random()); }
  ask(): number[][] { return Array.from({ length: this.lambda }, () => { const z = this.d.map((d) => d * this.normal()); return this.mean.map((m, i) => m + this.sigma * this.scale[i] * this.B[i].reduce((s, b, j) => s + b * z[j], 0)); }); }
  /** `xs` as they were asked (outside [0, 1] too), their costs with what the clamping costs. */
  tell(xs: number[][], costs: number[]): void {
    const { n, mu, w, mueff, cc, cs, c1, cmu } = this, order = costs.map((c, i) => [c, i] as const).sort((a, b) => a[0] - b[0]).slice(0, mu).map((x) => x[1]), old = this.mean, ys = order.map((k) => xs[k].map((x, i) => (x - old[i]) / (this.sigma * this.scale[i])));
    const y = old.map((_, i) => ys.reduce((s, v, k) => s + w[k] * v[i], 0)); this.mean = old.map((m, i) => m + this.sigma * this.scale[i] * y[i]); this.gen += 1;
    const by = this.d.map((d, j) => this.B.reduce((s, r, i) => s + r[j] * y[i], 0) / d), inv = this.B.map((r) => r.reduce((s, b, j) => s + b * by[j], 0));
    this.ps = this.ps.map((p, i) => (1 - cs) * p + Math.sqrt(cs * (2 - cs) * mueff) * inv[i]); const len = Math.hypot(...this.ps), h = len / Math.sqrt(1 - (1 - cs) ** (2 * this.gen)) / this.chi < 1.4 + 2 / (n + 1) ? 1 : 0;
    this.pc = this.pc.map((p, i) => (1 - cc) * p + h * Math.sqrt(cc * (2 - cc) * mueff) * y[i]);
    this.C = this.C.map((r, i) => r.map((c, j) => this.own && i !== j ? 0 : (1 - c1 - cmu) * c + c1 * (this.pc[i] * this.pc[j] + (1 - h) * cc * (2 - cc) * c) + cmu * ys.reduce((s, v, k) => s + w[k] * v[i] * v[j], 0)));
    this.sigma *= Math.exp(Math.min(0.6, (cs / this.damps) * (len / this.chi - 1))); const E = eigen(this.C); this.B = E.B; this.d = E.d;
  }
}
/** Clamped into [0, 1], and what that costs. */
export const clamp = (x: number[]): { x: number[]; pays: number } => { let pays = 0; return { x: x.map((v) => { const c = Math.max(0, Math.min(1, v)); pays += (v - c) ** 2; return c; }), pays: 10 * pays }; };
