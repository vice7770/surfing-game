/**
 * A balance whose picture knows what the rides showed it misses (recorded-sea/pause/README.md), for one rider of a probe. Nothing under `src/` changes.
 *
 * The picture stays the linear one it is. Beside it the balance is given what it leaves out, read from a table by the board's roll as
 * the balance believes it: accelerations of the roll, the lean and the turn, and a rate of the board's sideways slip. They enter the three places the picture is used: the
 * filter's step, the forecast over the 0.1 s the senses are late, and the steady turn the balance aims at. The gains are the
 * picture's own. With an empty table the balance is today's, number for number (the added terms are then differences of equal sums).
 */
import { steadyTurn, type PredictiveController } from '../../../../src/physics/predictiveBalance';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI, STEP = 1 / 60;
export interface Curved {
  /** The board's roll, deg, then at each the accelerations, deg/s^2, and the slip's rate, deg/s, toward the turn. Read between; held past the last. */
  at: number[]; roll?: number[]; lean?: number[]; turn?: number[]; slip?: number[];
  /** The places it is used: the filter's step, the forecast, the aim. All three unless given. */
  use?: ('filter' | 'forecast' | 'aim')[];
  /** Only at the leg's depths over this, m (Compress is 0.30): nothing under `depth - 0.05`, all of it from `depth`. */
  depth?: number;
}
const look = (at: number[], y: number[] | undefined, deg: number): number => {
  if (!y) return 0;
  const a = Math.min(at[at.length - 1], Math.abs(deg)); let i = 0;
  while (i < at.length - 2 && a > at[i + 1]) i += 1;
  return Math.sign(deg) * (y[i] + ((a - at[i]) / (at[i + 1] - at[i])) * (y[i + 1] - y[i]));
};
/** What the picture leaves out over one tick at a roll, rad, as additions to the ten states. */
export function missing(c: Curved, roll: number, share: number): number[] {
  const z = new Array<number>(10).fill(0), k = (share * STEP) / DEG, deg = roll * DEG;
  z[1] = k * look(c.at, c.roll, deg); z[3] = k * look(c.at, c.lean, deg); z[4] = k * look(c.at, c.turn, deg); z[5] = k * look(c.at, c.slip, deg);
  return z;
}

/** Gives the controller the table. Its plain path only: every opt-in of the balance other than its weights has to be off. */
export function attachCurved(controller: PredictiveController, c: Curved): void {
  const p = controller as Any;
  for (const k of ['entry', 'turnFirst', 'tuning', 'calm', 'slipAim', 'turnWeights', 'feltLean']) if (p[k] !== undefined) throw new Error(`curved: the balance has ${k} on`);
  const use = c.use ?? ['filter', 'forecast', 'aim'];
  p.tick = function (this: Any, sense: readonly number[], speed: number, depth: number, bankAsked: number, twistAsked: number, limits: Any, rail = 0): number[] {
    const d = this.blend(speed, depth, rail);
    const n = d.phi.length as number, q = d.c.length as number, N = d.steps as number, ne = d.phiE.length as number;
    const share = c.depth === undefined ? 1 : Math.max(0, Math.min(1, (depth - c.depth + 0.05) / 0.05));
    if (this.estimate.length !== ne) this.estimate = new Array<number>(ne).fill(0);
    this.senses.push(sense.slice());
    if (this.senses.length > N + 1) this.senses.shift();
    const e = this.estimate as number[];
    const back = (k: number): number[] => (this.commands.length >= k ? this.commands[this.commands.length - k] : [0, 0]);
    if (this.senses.length > N) {
      const yk = this.senses[this.senses.length - 1 - N] as number[];
      const old = this.commands.length > N ? this.commands[this.commands.length - 1 - N] : [0, 0];
      const out = use.includes('filter') ? missing(c, e[0], share) : undefined;
      const pred = new Array<number>(ne);
      for (let i = 0; i < ne; i += 1) {
        let s = d.gammaE[i][0] * old[0] + d.gammaE[i][1] * old[1];
        for (let j = 0; j < ne; j += 1) s += d.phiE[i][j] * e[j];
        if (out && i < n) s += out[i];
        pred[i] = s;
      }
      const innov = new Array<number>(q);
      for (let i = 0; i < q; i += 1) { let s = yk[i]; for (let j = 0; j < ne; j += 1) s -= d.cE[i][j] * pred[j]; innov[i] = s; }
      for (let i = 0; i < ne; i += 1) { let s = pred[i]; for (let j = 0; j < q; j += 1) s += d.l[i][j] * innov[j]; e[i] = s; }
    }
    const b0 = d.bias ? e[n] : 0, b1 = d.bias ? e[n + 1] : 0;
    const xh = this.predicted as number[];
    for (let i = 0; i < n; i += 1) { let s = 0; for (let j = 0; j < n; j += 1) s += d.phiN[i][j] * e[j]; xh[i] = s; }
    for (let jj = 0; jj < N; jj += 1) { const uc = back(N - jj); for (let i = 0; i < n; i += 1) xh[i] += d.pred[jj][i][0] * (uc[0] + b0) + d.pred[jj][i][1] * (uc[1] + b1); }
    if (use.includes('forecast')) {
      // The forecast with the missing part, less the same forecast without it.
      let a = e.slice(0, n), z = e.slice(0, n);
      for (let jj = 0; jj < N; jj += 1) {
        const uc = back(N - jj), m = missing(c, a[0], share);
        const on = (x: number[]): number[] => (d.phi as number[][]).map((row, i) => { let s = d.gamma[i][0] * (uc[0] + b0) + d.gamma[i][1] * (uc[1] + b1); for (let j = 0; j < n; j += 1) s += row[j] * x[j]; return s; });
        a = on(a).map((v, i) => v + m[i]); z = on(z);
      }
      for (let i = 0; i < n; i += 1) xh[i] += a[i] - z[i];
    }
    let ref: { x: number[]; u: number[] };
    if (Math.abs(bankAsked) > 1e-6) {
      const f = bankAsked / Math.tan(bankAsked);
      const solve = (drive?: number[]): { x: number[]; u: number[] } => { const t = steadyTurn(d.phi, d.gamma, Math.tan(bankAsked), twistAsked, drive); return { x: t.x.map((v, i) => (i === 0 || i === 2 || i === 8 ? v * f : v)), u: [t.u[0] * f, t.u[1]] }; };
      ref = solve();
      // The aim with the missing part at its own roll (a few rounds settle it): the steady turn of the picture plus the table, at the lean asked itself.
      if (use.includes('aim') && share > 0) {
        let roll = ref.x[0];
        for (let k = 0; k < 8; k += 1) { const t = steadyTurn(d.phi, d.gamma, bankAsked, twistAsked, missing(c, roll, share)); roll += 0.6 * (t.x[0] - roll); if (k === 7 && (c.roll || c.lean || c.turn || c.slip)) ref = { x: ref.x.map((v, i) => v + share * (t.x[i] - v)), u: ref.u.map((v, i) => v + share * (t.u[i] - v)) }; }
      }
    } else ref = steadyTurn(d.phi, d.gamma, bankAsked, twistAsked, undefined);
    for (let i = 0; i < n; i += 1) this.reference.x[i] = ref.x[i];
    this.reference.u[0] = ref.u[0]; this.reference.u[1] = ref.u[1];
    const u = [0, 0];
    for (let k = 0; k < 2; k += 1) { let s = ref.u[k] - (k === 0 ? b0 : b1); for (let j = 0; j < n; j += 1) s -= d.k[k][j] * (xh[j] - ref.x[j]); u[k] = s; }
    if (!Number.isNaN(this.held[0])) u[0] = this.held[0];
    if (!Number.isNaN(this.held[1])) u[1] = this.held[1];
    this.raw[0] = u[0]; this.raw[1] = u[1];
    const [least, most] = typeof limits.ankle === 'number' ? [-limits.ankle, limits.ankle] : limits.ankle;
    u[0] = Math.max(least, Math.min(most, u[0])); u[1] = Math.max(-limits.twist, Math.min(limits.twist, u[1]));
    if (this.keepDesign) this.kept = { phi: d.phi.map((r: number[]) => r.slice()), gamma: d.gamma.map((r: number[]) => r.slice()), k: d.k.map((r: number[]) => r.slice()), least, most, twist: limits.twist };
    this.commands.push(u);
    if (this.commands.length > N + 1) this.commands.shift();
    this.sent[0] = u[0]; this.sent[1] = u[1]; this.bias[0] = b0; this.bias[1] = b1; this.ticks += 1;
    return this.sent;
  };
}
