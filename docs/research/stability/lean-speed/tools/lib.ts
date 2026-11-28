/**
 * **3.6l's picture** (README §0): the balance closed on its own linear model, with nothing in `src` changed.
 *
 * - `Replica` is `PredictiveController.tick`'s own path for his address (the filter, the predictor, the 'tan' steady
 *   turn, u = u_ref − b̂ − K (x̂ − x_ref), the clamps), with hooks for the reference, the feed-forward and the gains, so a
 *   candidate can change exactly one of them. `checkReplica` proves it equals the shipped controller tick for tick.
 * - `designOf` is `design()`'s own ten-state path with two diagnostic knobs (the muscle lag and an extra cost on the
 *   state), and `blendOf` is `blend()`'s own eight-design mix over any design factory.
 * - `run` closes a controller on the picture: the true plant is the design the controller blended this tick (its own
 *   model exactly), or a nonlinear one for the feet's-strength diagnostic.
 *
 * Signs: the model's inside (x forward, y right); every reported angle is "toward the steer" (s = −1 times the model's,
 * as 3.6j's `tools/model.ts` reads it). Times: x_k is the state at t = k / 60 s after the steer starts; tick k sends u_k.
 */
import {
  CONTROL_STEP, DEFAULT_WEIGHTS, PredictiveController, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, closedLoop, continuousPlant,
  discretise, dlqr, eye, kalman, leastDamping, mul, plantAt, railLimit, railPull, scheduledDesign, senseMatrix, steadyTurn, zeros,
  type Design, type DesignWeights, type Mat,
} from '../../../../../src/physics/predictiveBalance';
import { eigenvalues, type TwistPlant, type YawPlant } from '../../../../../src/physics/rollModel';
import { WOBBLE } from '../../../../../src/physics/wobbleKnobs';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Any = any;
export const D = 180 / Math.PI;
export const G = 9.81;
export const MASS = 73;
export const FEET = 0.13;
export const KA = 800;
export const CA = 80;
export const H = CONTROL_STEP;
/** His address's balance weights (`scripts/stability-ride.ts` OWNER + `&plantFloor=6`). */
export const HIS: DesignWeights = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6 };
export const STANCES = [{ name: 'tall', depth: 0 }, { name: 'Compress', depth: 0.3 }, { name: 'tuck', depth: 0.45 }] as const;
export const SPEEDS = [6, 7, 8, 9.5];
// `AttachedRider.prepareBank`'s constants, as they ship.
export const RAIL_RANGE = (50 * Math.PI) / 180;
export const TURN_RADIUS = 4.5;
export const REFERENCE_TIME = 0.05;
export const LEAN_IN_RATE = 1.4;
export const MAX_BANK = (70 * Math.PI) / 180;
export const RAIL_CAP = (12 * Math.PI) / 180;
export const ANKLE = 0.25;
export const TWIST = 100;
const S = -1; // toward the steer, from the model's sign

/** The lean a full stick asks at a speed (`prepareBank`: min(steer × RAIL_RANGE, atan(v² / (g R))), planing). */
export const askTarget = (v: number) => Math.min(RAIL_RANGE, Math.min(MAX_BANK, Math.atan((v * v) / (G * TURN_RADIUS))));
/** The schedule's rail for a lean asked (`predictiveBank`: two passes of atan(tan(lean) / railPull), capped). */
export function scheduleRail(v: number, lean: number): number {
  let rail = Math.abs(lean);
  for (let k = 0; k < 2; k += 1) rail = Math.atan(Math.tan(Math.min(MAX_BANK, Math.abs(lean))) / railPull(v, rail));
  return Math.min(RAIL_CAP, rail);
}

export type AskKind = 'bench' | 'held' | 'j';
/**
 * The lean asked, rad, toward the steer, per tick (eased then read, as `prepareBank` runs before `predictiveBank`):
 * - `bench`: a full stick for 1 s (ticks 0–59), then centred; the target `askTarget(v)`, eased by (1 − e^(−h/0.05)) and
 *   at most LEAN_IN_RATE · h per tick (the game eases per substep; the picture per control tick);
 * - `held`: the same for 2 s;
 * - `j`: 3.6j's `tools/model.ts` ask (40°, rate limit only, back from tick 60), for the reproduction.
 */
export function askSeries(kind: AskKind, v: number, ticks: number, rate = LEAN_IN_RATE, step = false): { ask: number[]; target: number[]; steer: number[] } {
  const ask: number[] = [], target: number[] = [], steer: number[] = [];
  let a = 0;
  for (let k = 0; k < ticks; k += 1) {
    const on = kind === 'held' ? k < 120 : k < 60;
    const tgt = kind === 'j' ? (on ? 40 / D : 0) : on ? askTarget(v) : 0;
    if (kind === 'j') a += Math.max(-rate * H, Math.min(rate * H, tgt - a));
    else {
      const toward = (tgt - a) * (1 - Math.exp(-H / REFERENCE_TIME));
      a += step ? toward : Math.max(-rate * H, Math.min(rate * H, toward));
    }
    ask.push(a); target.push(tgt); steer.push(on ? 1 : 0);
  }
  return { ask, target, steer };
}

// ---------------------------------------------------------------------------------------------------------------
// Designs.
// ---------------------------------------------------------------------------------------------------------------
export interface DesignKnobs {
  /** The muscles' lag, s (PREDICT_LAG 0.05 as it ships). */
  lag?: number;
  /** An edit to the continuous cost Q before it is sampled (after the shipped diagonal and turnFree). */
  q?: (q: Mat, y: YawPlant) => void;
  /** An edit to the plant before the design (a model-only diagnostic: the hip). */
  plant?: (y: YawPlant, t: TwistPlant) => void;
  /** The design's delay, s (PREDICT_DELAY 0.1). */
  delay?: number;
}
/** His plant at a table point (`scheduledDesign`'s own call for his weights). */
export function hisPlant(speed: number, depth: number, rail: number, w: DesignWeights = HIS): { y: YawPlant; t: TwistPlant } {
  return plantAt(speed, depth, { rail, sink: w.heaveSense, ...(w.riderBody === 'two' ? { body: true } : {}), ...(w.plantFloor !== undefined ? { plantFloor: w.plantFloor } : {}), stanceDeep: w.stanceDeep ?? true });
}
/** `design()`'s ten-state path (no heave, no face, no heel), with the knobs. Equal to `design()` with none (checked). */
export function designOf(y: YawPlant, t: TwistPlant, w: DesignWeights, k: DesignKnobs = {}): Design & { a: Mat; b: Mat } {
  if (k.plant) k.plant(y, t);
  const { a, b } = continuousPlant(y, t, k.lag ?? 0.05);
  const { phi, gamma } = discretise(a, b, H);
  const n = a.length;
  const q = zeros(n, n);
  for (let i = 0; i < 8; i += 1) q[i][i] = 1 / (w.stateScale[i] * w.stateScale[i]);
  if (w.turnFree) { q[4][4] = 0; q[5][5] = 0; }
  if (k.q) k.q(q, y);
  const qd = q.map((row) => row.map((v) => v * H));
  const rd = [[(w.rho * H) / w.commandScale[0] ** 2, 0], [0, (w.rho * H) / w.commandScale[1] ** 2]];
  const kk = dlqr(phi, gamma, qd, rd);
  const c = senseMatrix(n);
  const nSense = c.length;
  const bias = w.bias.length === 2;
  const ne = bias ? n + 2 : n;
  const phiE = zeros(ne, ne);
  const gammaE = zeros(ne, 2);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) phiE[i][j] = phi[i][j];
    for (let j = 0; j < 2; j += 1) { gammaE[i][j] = gamma[i][j]; if (bias) phiE[i][n + j] = gamma[i][j]; }
  }
  if (bias) { phiE[n][n] = 1; phiE[n + 1][n + 1] = 1; }
  const cE = c.map((row) => [...row, ...new Array<number>(ne - n).fill(0)]);
  const g = zeros(ne, ne);
  const at = [1, 3, 4, 5, 7];
  for (let i = 0; i < at.length; i += 1) g[at[i]][at[i]] = w.processNoise[i] ** 2 * H;
  if (bias) { g[n][n] = w.bias[0] ** 2 * H; g[n + 1][n + 1] = w.bias[1] ** 2 * H; }
  for (let i = 0; i < ne; i += 1) g[i][i] += 1e-10;
  const v = zeros(nSense, nSense);
  for (let i = 0; i < nSense; i += 1) v[i][i] = w.senseNoise[i] ** 2;
  const l = kalman(phiE, cE, g, v);
  const steps = Math.round((k.delay ?? 0.1) / H);
  let power = eye(n);
  const pred: Mat[] = new Array<Mat>(steps);
  for (let j = steps - 1; j >= 0; j -= 1) { pred[j] = mul(power, gamma); power = mul(power, phi); }
  return { phi, gamma, c, k: kk, phiE, gammaE, cE, l, phiN: power, pred, steps, bias, a, b };
}
export type Factory = (speed: number, depth: number, rail: number) => Design;
const factories = new Map<string, Factory>();
/** A cached design factory for weights and knobs (`scheduledDesign` itself when there are no knobs). */
export function factory(w: DesignWeights, knobs?: DesignKnobs, tag = ''): Factory {
  if (!knobs) return (s, d, r) => scheduledDesign(s, d, r, w);
  const key = `${JSON.stringify(w)}|${tag}`;
  let f = factories.get(key);
  if (!f) {
    const cache = new Map<string, Design>();
    f = (s, d, r) => {
      const k2 = `${s}|${d}|${Math.round(r * 1000)}`;
      let x = cache.get(k2);
      if (!x) { const p = hisPlant(s, d, r, w); x = designOf(p.y, p.t, w, knobs); cache.set(k2, x); }
      return x;
    };
    factories.set(key, f);
  }
  return f;
}
/** `PredictiveController.blend`'s eight-design mix (his schedule: the deep knots, the shipped speeds) over a factory. */
export function blendOf(make: Factory, speed: number, depth: number, rail: number, out?: Design): Design {
  const speeds = SCHEDULE_SPEEDS;
  const v = Math.max(speeds[0], Math.min(speeds[speeds.length - 1], speed));
  const v0 = Math.min(speeds[speeds.length - 2], Math.floor(v * 2) / 2);
  const fv = (v - v0) / 0.5;
  const knots = SCHEDULE_DEPTHS_DEEP;
  const deepest = knots.length - 1;
  const dp = Math.max(0, Math.min(knots[deepest], depth));
  let kd = 0;
  while (kd < deepest - 1 && dp > knots[kd + 1]) kd += 1;
  const i0 = knots[kd], i1 = knots[kd + 1];
  const fd = (dp - i0) / (i1 - i0);
  const rails = SCHEDULE_RAILS;
  const a = Math.max(0, Math.min(railLimit(v), Math.abs(rail)));
  let k = 0;
  while (k < rails.length - 2 && a > rails[k + 1]) k += 1;
  const fr = Math.max(0, Math.min(1, (a - rails[k]) / (rails[k + 1] - rails[k])));
  const r0 = rails[k], r1 = rails[k + 1];
  const ws = [(1 - fv) * (1 - fd) * (1 - fr), fv * (1 - fd) * (1 - fr), (1 - fv) * fd * (1 - fr), fv * fd * (1 - fr), (1 - fv) * (1 - fd) * fr, fv * (1 - fd) * fr, (1 - fv) * fd * fr, fv * fd * fr];
  // A design with weight exactly 0 adds exactly 0 to every sum, so it is not built (checked bit for bit, `check.ts` §2).
  const at: [number, number, number][] = [[v0, i0, r0], [v0 + 0.5, i0, r0], [v0, i1, r0], [v0 + 0.5, i1, r0], [v0, i0, r1], [v0 + 0.5, i0, r1], [v0, i1, r1], [v0 + 0.5, i1, r1]];
  const live = ws.map((w2, q) => (w2 !== 0 ? q : -1)).filter((q) => q >= 0);
  const built = new Map<number, Design>(live.map((q) => [q, make(...at[q])]));
  const ds = at.map((_, q) => built.get(q) ?? built.get(live[0])!);
  const first = ds[live[0]];
  const copy = (m: Mat) => m.map((row) => row.slice());
  const o: Any = out ?? { ...first, phi: copy(first.phi), gamma: copy(first.gamma), k: copy(first.k), phiE: copy(first.phiE), gammaE: copy(first.gammaE), l: copy(first.l), phiN: copy(first.phiN), pred: first.pred.map(copy), ...((first as Any).a ? { a: copy((first as Any).a), b: copy((first as Any).b) } : {}) };
  const mix = (target: Mat, get: (d: Any) => Mat) => {
    const ms = ds.map(get);
    for (let i = 0; i < target.length; i += 1) for (let j = 0; j < target[i].length; j += 1) { let s = 0; for (let q = 0; q < 8; q += 1) s += ws[q] * ms[q][i][j]; target[i][j] = s; }
    // (A skipped design's slot holds a live one's matrices times its weight 0, so every sum is the one with all eight.)
  };
  mix(o.phi, (d) => d.phi); mix(o.gamma, (d) => d.gamma); mix(o.k, (d) => d.k); mix(o.phiE, (d) => d.phiE); mix(o.gammaE, (d) => d.gammaE); mix(o.l, (d) => d.l); mix(o.phiN, (d) => d.phiN);
  for (let j = 0; j < o.pred.length; j += 1) mix(o.pred[j], (d) => d.pred[j]);
  if (o.a) { mix(o.a, (d) => d.a); mix(o.b, (d) => d.b); }
  return o;
}

// ---------------------------------------------------------------------------------------------------------------
// Controllers.
// ---------------------------------------------------------------------------------------------------------------
export interface Ctx { k: number; speed: number; depth: number; rail: number; ask: number; target: number; steer: number; prevAsk: number; askSeries: number[] }
export interface Hooks {
  /** The reference (x_ref, u_ref) given the shipped one, this tick's design, the prediction now and the tick's context. */
  reference?: (ref: { x: number[]; u: number[] }, d: Design, xh: readonly number[], c: Ctx) => { x: number[]; u: number[] };
  /** The gains the command uses (default the design's own K). */
  gains?: (d: Design, c: Ctx) => Mat;
}
export interface Controller {
  tick(sense: readonly number[], c: Ctx, limits: { ankle: number; twist: number }): readonly number[];
  readonly raw: readonly number[];
  readonly predicted: readonly number[];
  /** The design the controller blended this tick (the picture's true plant). */
  design(): Design;
}
/** The shipped controller itself, as `AttachedRider.predictiveBank` calls it on his address (no switch). */
export function shipped(w: DesignWeights = HIS): Controller {
  const c: Any = new PredictiveController(w, 'tan');
  return {
    tick: (sense, x, lim) => c.tick(sense, x.speed, x.depth, S * x.ask, 0, lim, x.rail),
    get raw() { return c.raw; },
    get predicted() { return c.predicted; },
    design: () => c.blendedDesign,
  };
}
/** `PredictiveController.tick`'s path for his address, over a design factory, with hooks (README §0.2). */
export class Replica implements Controller {
  private readonly senses: number[][] = [];
  private readonly commands: number[][] = [];
  private estimate: number[] = [];
  private blended?: Design;
  readonly raw = [0, 0];
  readonly predicted = new Array<number>(10).fill(0);
  readonly reference = { x: new Array<number>(10).fill(0), u: [0, 0] };
  constructor(private readonly make: Factory, private readonly hooks: Hooks = {}) {}
  design(): Design { return this.blended!; }
  tick(sense: readonly number[], c: Ctx, lim: { ankle: number; twist: number }): readonly number[] {
    const d = blendOf(this.make, c.speed, c.depth, c.rail, this.blended);
    this.blended = d;
    const n = d.phi.length, p = d.c.length, N = d.steps, ne = d.phiE.length;
    if (this.estimate.length !== ne) this.estimate = new Array<number>(ne).fill(0);
    this.senses.push(sense.slice());
    if (this.senses.length > N + 1) this.senses.shift();
    const e = this.estimate;
    if (this.senses.length > N) {
      const yk = this.senses[this.senses.length - 1 - N];
      const old = this.commands.length > N ? this.commands[this.commands.length - 1 - N] : [0, 0];
      const pred = new Array<number>(ne);
      for (let i = 0; i < ne; i += 1) { let s = d.gammaE[i][0] * old[0] + d.gammaE[i][1] * old[1]; for (let j = 0; j < ne; j += 1) s += d.phiE[i][j] * e[j]; pred[i] = s; }
      const innov = new Array<number>(p);
      for (let i = 0; i < p; i += 1) { let s = yk[i]; for (let j = 0; j < ne; j += 1) s -= d.cE[i][j] * pred[j]; innov[i] = s; }
      for (let i = 0; i < ne; i += 1) { let s = pred[i]; for (let j = 0; j < p; j += 1) s += d.l[i][j] * innov[j]; e[i] = s; }
    }
    const b0 = d.bias ? e[n] : 0, b1 = d.bias ? e[n + 1] : 0;
    const xh = this.predicted;
    for (let i = 0; i < n; i += 1) { let s = 0; for (let j = 0; j < n; j += 1) s += d.phiN[i][j] * e[j]; xh[i] = s; }
    for (let jj = 0; jj < N; jj += 1) {
      const back = N - jj;
      const uc = this.commands.length >= back ? this.commands[this.commands.length - back] : [0, 0];
      for (let i = 0; i < n; i += 1) xh[i] += d.pred[jj][i][0] * (uc[0] + b0) + d.pred[jj][i][1] * (uc[1] + b1);
    }
    const bank = S * c.ask;
    let ref = steadyTurn(d.phi, d.gamma, bank, 0);
    if (Math.abs(bank) > 1e-6) {
      const t = steadyTurn(d.phi, d.gamma, Math.tan(bank), 0);
      const f = bank / Math.tan(bank);
      ref = { x: t.x.map((v, i) => (i === 0 || i === 2 || i === 8 ? v * f : v)), u: [t.u[0] * f, t.u[1]] };
    }
    if (this.hooks.reference) ref = this.hooks.reference(ref, d, xh, c);
    for (let i = 0; i < n; i += 1) this.reference.x[i] = ref.x[i];
    this.reference.u[0] = ref.u[0]; this.reference.u[1] = ref.u[1];
    const K = this.hooks.gains ? this.hooks.gains(d, c) : d.k;
    const u = [0, 0];
    for (let q = 0; q < 2; q += 1) { let s = ref.u[q] - (q === 0 ? b0 : b1); for (let j = 0; j < n; j += 1) s -= K[q][j] * (xh[j] - ref.x[j]); u[q] = s; }
    this.raw[0] = u[0]; this.raw[1] = u[1];
    u[0] = Math.max(-lim.ankle, Math.min(lim.ankle, u[0]));
    u[1] = Math.max(-lim.twist, Math.min(lim.twist, u[1]));
    this.commands.push(u);
    if (this.commands.length > N + 1) this.commands.shift();
    return u;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The picture's loop.
// ---------------------------------------------------------------------------------------------------------------
export interface RunSpec {
  depth: number; speed: number; ask: AskKind; rail: 'zero' | 'schedule'; ticks?: number;
  /** The ask's pace (LEAN_IN_RATE) and a step (no pace limit). */
  rate?: number; step?: boolean;
  /** The feet's strength in the plant (diagnostic): the ankle's torque saturates at the load × FEET × this. */
  strength?: number;
  /** The plant's own continuous rows at the point (needed with `strength`). */
  plantAB?: { a: Mat; b: Mat };
}
export interface Trace { x: number[][]; u: number[][]; raw: number[][]; ask: number[]; rail: number[]; spec: RunSpec }
const matVec = (a: Mat, x: readonly number[]) => a.map((row) => row.reduce((s, v, j) => s + v * x[j], 0));
/** The torque's column in ẋ (per N·m of ankle torque), from the plant's linearity in the ankle's stiffness. */
export function torqueColumn(speed: number, depth: number, rail: number, w: DesignWeights = HIS): number[] {
  const p0 = hisPlant(speed, depth, rail, w); p0.y.ankleStiffness = 0; p0.y.ankleDamping = 0;
  const p1 = hisPlant(speed, depth, rail, w); p1.y.ankleStiffness = 1; p1.y.ankleDamping = 0;
  const a0 = continuousPlant(p0.y, p0.t).a, a1 = continuousPlant(p1.y, p1.t).a;
  return a0.map((row, i) => a1[i][2] - row[2]);
}
export const torqueOf = (x: readonly number[]) => KA * (x[2] - x[0] - x[8]) + CA * (x[3] - x[1]);
export const boundOf = (x: readonly number[], v: number, strength = 1) => strength * MASS * FEET * Math.hypot(G, v * x[4]);
export function run(spec: RunSpec, ctl: Controller): Trace {
  const ticks = spec.ticks ?? 600;
  const { ask, target, steer } = askSeries(spec.ask, spec.speed, ticks, spec.rate, spec.step);
  const xs: number[][] = [], us: number[][] = [], raws: number[][] = [], rails: number[] = [];
  let x = new Array<number>(10).fill(0);
  const col = spec.strength !== undefined ? torqueColumn(spec.speed, spec.depth, 0) : undefined;
  for (let k = 0; k < ticks; k += 1) {
    xs.push(x.slice());
    const rail = spec.rail === 'zero' ? 0 : scheduleRail(spec.speed, ask[k]);
    rails.push(rail);
    const d0 = undefined as unknown as Design;
    void d0;
    // The senses now (the controller's line delays them).
    const sense = senseMatrix(10).map((row) => row.reduce((s, v, j) => s + v * x[j], 0));
    const c: Ctx = { k, speed: spec.speed, depth: spec.depth, rail, ask: ask[k], target: target[k], steer: steer[k], prevAsk: k > 0 ? ask[k - 1] : 0, askSeries: ask };
    const u = [...ctl.tick(sense, c, { ankle: ANKLE, twist: TWIST })];
    us.push(u); raws.push([...ctl.raw]);
    if (col && spec.plantAB) {
      // The nonlinear picture: ẋ = A x + B u − col (T − sat T), RK4 over 10 substeps of the tick.
      const { a, b } = spec.plantAB;
      const f = (z: number[]) => {
        const dz = matVec(a, z).map((v, i) => v + b[i][0] * u[0] + b[i][1] * u[1]);
        const T = torqueOf(z), B = boundOf(z, spec.speed, spec.strength);
        const over = T - Math.max(-B, Math.min(B, T));
        if (over !== 0) for (let i = 0; i < 10; i += 1) dz[i] -= col[i] * over;
        return dz;
      };
      const hh = H / 10;
      for (let s = 0; s < 10; s += 1) {
        const k1 = f(x), k2 = f(x.map((v, i) => v + 0.5 * hh * k1[i])), k3 = f(x.map((v, i) => v + 0.5 * hh * k2[i])), k4 = f(x.map((v, i) => v + hh * k3[i]));
        x = x.map((v, i) => v + (hh / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      }
    } else {
      const d = ctl.design();
      x = d.phi.map((row, i) => row.reduce((s, v, j) => s + v * x[j], 0) + d.gamma[i][0] * u[0] + d.gamma[i][1] * u[1]);
    }
  }
  xs.push(x.slice());
  return { x: xs, u: us, raw: raws, ask, rail: rails, spec };
}

// ---------------------------------------------------------------------------------------------------------------
// The measures (README §0.3).
// ---------------------------------------------------------------------------------------------------------------
export interface Measures {
  bank: Record<string, number>; roll: Record<string, number>; yaw: Record<string, number>; head: Record<string, number>; pull: Record<string, number>; feltFeet: Record<string, number>;
  minYaw05: number; minHead05: number; maxAnkle: number; clampTicks: number; maxTorqueRatio: number; overBound: number; overBound05: number;
  maxTorque05: number; settled: number; peakBank: number; peakYaw: number;
}
export const AT = { '0.25': 15, '0.5': 30, '1.0': 60, '1.5': 90, '2.0': 120 } as const;
export function measure(tr: Trace): Measures {
  const v = tr.spec.speed;
  const n = tr.x.length;
  const th = tr.x.map((x) => S * x[2] * D), ph = tr.x.map((x) => S * x[0] * D), r = tr.x.map((x) => S * x[4] * D);
  const psi = [0];
  for (let k = 1; k < n; k += 1) psi.push(psi[k - 1] + (H * (r[k - 1] + r[k])) / 2);
  const pull = tr.x.map((x) => S * Math.atan((v * x[4]) / G) * D);
  // The felt vertical at the feet: the feet's lateral acceleration v (β̇ + r) + ℓ ṙ (ℓ = feetStation −0.244 m), the rates by central differences.
  const felt = tr.x.map((x, k) => {
    const a = tr.x[Math.max(0, k - 1)], b = tr.x[Math.min(n - 1, k + 1)];
    const span = (Math.min(n - 1, k + 1) - Math.max(0, k - 1)) * H;
    const bd = (b[5] - a[5]) / span, rd = (b[4] - a[4]) / span;
    return S * Math.atan((v * (bd + x[4]) - 0.244 * rd) / G) * D;
  });
  const pick = (arr: number[]) => Object.fromEntries(Object.entries(AT).map(([t, k]) => [t, arr[k]]));
  let minYaw05 = 0, minHead05 = 0, maxTorque05 = 0;
  for (let k = 0; k <= 30; k += 1) { minYaw05 = Math.min(minYaw05, r[k]); minHead05 = Math.min(minHead05, psi[k]); maxTorque05 = Math.max(maxTorque05, Math.abs(torqueOf(tr.x[k]))); }
  let maxAnkle = 0, clampTicks = 0, ratio = 0, over = 0, over05 = 0, settled = 0, peakBank = 0, peakYaw = 0;
  for (let k = 0; k < tr.raw.length; k += 1) {
    maxAnkle = Math.max(maxAnkle, Math.abs(tr.raw[k][0]));
    if (Math.abs(tr.raw[k][0]) > ANKLE + 1e-12) clampTicks += 1;
    const T = Math.abs(torqueOf(tr.x[k])), B = boundOf(tr.x[k], v);
    ratio = Math.max(ratio, T / B);
    if (T > B) { over += 1; if (k <= 30) over05 += 1; }
    if (k * H >= 8) settled = Math.max(settled, Math.abs(tr.x[k][2]) + Math.abs(tr.x[k][0]) + Math.abs(tr.x[k][4]));
    peakBank = Math.max(peakBank, th[k]); peakYaw = Math.max(peakYaw, r[k]);
  }
  return { bank: pick(th), roll: pick(ph), yaw: pick(r), head: pick(psi), pull: pick(pull), feltFeet: pick(felt), minYaw05, minHead05, maxAnkle, clampTicks, maxTorqueRatio: ratio, overBound: over, overBound05: over05, maxTorque05, settled, peakBank, peakYaw };
}
/** The least damping of the loop on the picture with the delay (`closedLoop` of the design on its own plant). */
export function loopDamping(d: Design, truePhi?: Mat, trueGamma?: Mat): { damping: number; frequency: number; radius: number; maxRadius: number } {
  const M = closedLoop(truePhi ?? d.phi, trueGamma ?? d.gamma, d.steps, d);
  const ev = eigenvalues(M, { balance: true, maxIterations: 600 });
  const ld = leastDamping(ev);
  return { ...ld, maxRadius: Math.max(...ev.map((z) => Math.hypot(z.re, z.im))) };
}
export { WOBBLE, scheduledDesign, steadyTurn, PredictiveController, closedLoop, leastDamping, eigenvalues };
export const fmt = (x: number, n = 1) => (Number.isFinite(x) ? x.toFixed(n) : '—');
