/**
 * The evolution strategy that `search.ts` climbs with (covariance matrix adaptation, as `climb` of `scripts/vertical-turn-stiff.ts`), asked and told by turns, so that what it learned about which numbers go together can be
 * taken along to the next wall. Every number lies between 0 and 1.
 */
export class Climber {
  C: number[][];
  mean: number[];
  private readonly W: number[];
  private readonly eff: number;
  private readonly cs: number;
  private readonly ds: number;
  private readonly cc: number;
  private readonly c1: number;
  private readonly cm: number;
  private readonly usual: number;
  private ps: number[];
  private pc: number[];
  private V: number[][] = [];
  private D: number[] = [];
  private turn = 0;
  private asked: { y: number[]; held: number[]; past: number }[] = [];
  constructor(from: number[], public size: number, private readonly many: number, like: number[][], private readonly next: () => number) {
    const n = from.length, half = many >> 1, raw = Array.from({ length: half }, (_, i) => Math.log(half + 0.5) - Math.log(i + 1)), all = raw.reduce((a, b) => a + b, 0);
    this.W = raw.map((x) => x / all); this.eff = 1 / this.W.reduce((a, b) => a + b * b, 0); const { eff } = this;
    this.cs = (eff + 2) / (n + eff + 5); this.ds = 1 + 2 * Math.max(0, Math.sqrt((eff - 1) / (n + 1)) - 1) + this.cs; this.cc = (4 + eff / n) / (n + 4 + (2 * eff) / n); this.c1 = 2 / ((n + 1.3) ** 2 + eff); this.cm = Math.min(1 - this.c1, (2 * (eff - 2 + 1 / eff)) / ((n + 2) ** 2 + eff));
    this.usual = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n)); this.mean = from.slice(); this.C = like.map((x) => x.slice()); this.ps = new Array<number>(n).fill(0); this.pc = new Array<number>(n).fill(0);
  }
  private gauss(): number { return Math.sqrt(-2 * Math.log(Math.max(1e-12, this.next()))) * Math.cos(2 * Math.PI * this.next()); }
  /** The axes of `C` (Jacobi). */
  private axes(): void {
    const n = this.mean.length, A = this.C.map((x) => Float64Array.from(x)), V = A.map((_, i) => { const row = new Float64Array(n); row[i] = 1; return row; });
    for (let sweep = 0; sweep < 12; sweep += 1) {
      let off = 0; for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) off += A[i][j] ** 2;
      if (off < 1e-14) break;
      for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) {
        if (Math.abs(A[i][j]) < 1e-12) continue;
        const th = (A[j][j] - A[i][i]) / (2 * A[i][j]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c, Ai = A[i], Aj = A[j];
        for (let k = 0; k < n; k += 1) { const row = A[k], a = row[i], b = row[j]; row[i] = c * a - s * b; row[j] = s * a + c * b; }
        for (let k = 0; k < n; k += 1) { const a = Ai[k], b = Aj[k]; Ai[k] = c * a - s * b; Aj[k] = s * a + c * b; }
        for (let k = 0; k < n; k += 1) { const row = V[k], a = row[i], b = row[j]; row[i] = c * a - s * b; row[j] = s * a + c * b; }
      }
    }
    this.D = A.map((x, i) => Math.sqrt(Math.max(1e-12, x[i]))); this.V = V.map((x) => Array.from(x));
  }
  /** The next tries: `held` inside 0 to 1, `past`: how far outside they would have been. */
  ask(): { held: number[]; past: number }[] {
    if (this.turn % 3 === 0) this.axes();
    const n = this.mean.length, { V, D, mean, size } = this;
    this.asked = Array.from({ length: this.many }, () => {
      const z = Array.from({ length: n }, (_, k) => D[k] * this.gauss()), y = V.map((row) => { let a = 0; for (let k = 0; k < n; k += 1) a += row[k] * z[k]; return a; }), x = mean.map((v, i) => v + size * y[i]), held = x.map((v) => Math.max(0, Math.min(1, v)));
      return { y, held, past: x.reduce((a, v, i) => a + (v - held[i]) ** 2, 0) };
    });
    return this.asked;
  }
  /** How good each of them was, the more the better. */
  tell(worth: number[]): void {
    const order = worth.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => this.asked[i]), { W, eff, cs, ds, cc, c1, cm, usual, V, D } = this, n = this.mean.length;
    const step = this.mean.map((_, i) => W.reduce((a, w, k) => a + w * order[k].y[i], 0));
    this.mean = this.mean.map((v, i) => Math.max(-0.1, Math.min(1.1, v + this.size * step[i])));
    const white = D.map((d, k) => V.reduce((a, row, i) => a + row[k] * step[i], 0) / d), turned = V.map((row) => row.reduce((a, v, k) => a + v * white[k], 0));
    this.ps = this.ps.map((v, i) => (1 - cs) * v + Math.sqrt(cs * (2 - cs) * eff) * turned[i]); this.turn += 1;
    const long = Math.hypot(...this.ps), on = long / Math.sqrt(1 - (1 - cs) ** (2 * this.turn)) < (1.4 + 2 / (n + 1)) * usual ? 1 : 0;
    this.pc = this.pc.map((v, i) => (1 - cc) * v + on * Math.sqrt(cc * (2 - cc) * eff) * step[i]); const { pc } = this;
    this.C = this.C.map((row, i) => row.map((v, j) => { let a = 0; for (let k = 0; k < W.length; k += 1) a += W[k] * order[k].y[i] * order[k].y[j]; return (1 - c1 - cm) * v + c1 * (pc[i] * pc[j] + (1 - on) * cc * (2 - cc) * v) + cm * a; }));
    this.size = Math.min(0.3, this.size * Math.exp((cs / ds) * (long / usual - 1)));
  }
}
