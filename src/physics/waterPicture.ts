/**
 * **The balance that knows how the water answers a rolled board** (the `?waterPicture=on|deep` dev switch;
 * `docs/research/stability/water-picture/BRIEF.md`, the evidence `docs/research/stability/recorded-sea/SEARCH.md` section 9).
 *
 * Two balances run side by side on every tick:
 * - **today's**, the `PredictiveController` as it ships;
 * - **the water's** (`WaterBalance`): the same weights, the braced legs in its picture, and what the picture leaves out of
 *   the water (`waterLaw.ts`) in its filter, its forecast and its aim. Its gains are made again on each tick, by the balance's
 *   own rule and costs, for the picture with the law's slope at the aim. The lean it is asked is held to `cap`.
 *
 * The command sent is today's, the water's, or a mix of the two, by the body's depth: the water's share is nothing up to
 * SHARE_FROM and all of it from SHARE_FULL, smooth between. It is over nothing only while a stance is held (Crouch,
 * Compress, Snap), and after one is let go until the body is back over SHARE_FROM: standing tall the knees give under load
 * and pass that depth for a moment, and the rider keeps today's balance there. Both balances are told the command that was sent.
 *
 * Whoever reads the controller reads today's balance, with its forecast and its command before the clamps mixed by the same
 * share. Its aim, its gains, its bias and `ahead`'s model stay today's own.
 *
 * The arithmetic is the bench's (`recorded-sea/curved.ts`, `policy.ts`), sum for sum, so the rides are the bench's in every digit.
 */
import { flatGains } from './flatGains';
import {
  CONTROL_STEP, DEFAULT_WEIGHTS, N_SENSE, N_STATE, PredictiveController, SCHEDULE_DEPTHS, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, SCHEDULE_SPEEDS_FACE,
  railLimit, scheduledDesign, tableSpeedFor, type ControlLimits, type DesignWeights,
} from './predictiveBalance';
import { LAW_STATES, waterMiss, waterSlope } from './waterLaw';
import { WOBBLE } from './wobbleKnobs';

/** The most lean the water's balance is asked, rad: `?waterPicture=on` and `deep`. */
export const WATER_LEAN_CAP = { on: (35 * Math.PI) / 180, deep: (40 * Math.PI) / 180 } as const;
/** The body's depths below the riding stance, m, between which the water's balance takes over (Crouch is 0.195, Compress 0.30). */
export const SHARE_FROM = 0.05;
export const SHARE_FULL = 0.19;
/** The share of the water's balance at a depth, 0–1. */
export function waterShare(depth: number): number {
  const s = Math.max(0, Math.min(1, (depth - SHARE_FROM) / (SHARE_FULL - SHARE_FROM)));
  return s * s * (3 - 2 * s);
}

const N = N_STATE;
/** The estimate: the ten states and the two commands' slow bias. */
const NE = N + 2;
/** The aim's rounds and how far each goes, and the roll past which its answer is not one, rad. */
const AIM_ROUNDS = 40;
const AIM_STEP = 0.3;
const AIM_ROLL = 1.3;

/** A design's matrices one after the other, row after row, then the forecast's steps (20 numbers each). */
const PHI = 0;
const GAMMA = PHI + N * N;
const GAINS = GAMMA + N * 2;
const PHI_E = GAINS + 2 * N;
const GAMMA_E = PHI_E + NE * NE;
const FILTER = GAMMA_E + NE * 2;
const PHI_N = FILTER + NE * N_SENSE;
const PRED = PHI_N + N * N;

/** The designs of a set of weights, by their place in the schedule, and the two things every one of them shares. */
interface Table { made: (Float64Array | undefined)[]; steps: number; senses: Float64Array }
const tables = new Map<string, Table>();
const DEPTHS = SCHEDULE_DEPTHS_DEEP.length;

/** The steady turn's own equations (`steadyTurn`), worked out once a tick and then solved for as many right-hand sides as the aim needs. */
const FREE = [0, 4, 5, 7, 8, 9];
const COLS = FREE.length + 2;
const rows = new Float64Array(N * COLS);
const upper = new Float64Array(COLS * COLS);
const factors = new Float64Array(COLS * COLS);
const pivots = new Int32Array(COLS);
const right = new Float64Array(N);
const z = new Float64Array(COLS);
/** Scratch, filled before it is read on every tick. */
const design = new Float64Array(PRED + 20 * 60);
const phi = new Float64Array(N * N);
const gamma = new Float64Array(N * 2);
const made = new Float64Array(2 * N);
const slope = new Float64Array(4 * N);
const miss = new Float64Array(4);
const drive = new Float64Array(4);
const step = new Float64Array(NE);
const innovation = new Float64Array(N_SENSE);
const bent = new Float64Array(N);
const straight = new Float64Array(N);
const next = new Float64Array(N);

/** `steadyTurn`'s least squares for `design`'s model, eliminated with `solveSmall`'s own steps. */
function prepareTurn(): void {
  for (let i = 0; i < N; i += 1) {
    for (let c = 0; c < FREE.length; c += 1) rows[i * COLS + c] = design[PHI + i * N + FREE[c]] - (i === FREE[c] ? 1 : 0);
    rows[i * COLS + 6] = design[GAMMA + i * 2];
    rows[i * COLS + 7] = design[GAMMA + i * 2 + 1];
  }
  for (let a = 0; a < COLS; a += 1) {
    for (let b = 0; b < COLS; b += 1) { let s = 0; for (let i = 0; i < N; i += 1) s += rows[i * COLS + a] * rows[i * COLS + b]; upper[a * COLS + b] = s; }
  }
  factors.fill(0);
  for (let c = 0; c < COLS; c += 1) {
    let p = c;
    for (let r = c + 1; r < COLS; r += 1) if (Math.abs(upper[r * COLS + c]) > Math.abs(upper[p * COLS + c])) p = r;
    pivots[c] = p;
    if (p !== c) for (let j = 0; j < COLS; j += 1) { const t = upper[p * COLS + j]; upper[p * COLS + j] = upper[c * COLS + j]; upper[c * COLS + j] = t; }
    const pivot = upper[c * COLS + c];
    if (Math.abs(pivot) < 1e-14) continue;
    for (let r = c + 1; r < COLS; r += 1) {
      const f = upper[r * COLS + c] / pivot;
      factors[c * COLS + r] = f;
      if (f === 0) continue;
      for (let k = c; k < COLS; k += 1) upper[r * COLS + k] -= f * upper[c * COLS + k];
    }
  }
}
/** The steady turn at a lean and a twist, rad, with `drive` added to the law's four states: the state into `x`, the commands into `u`. */
function steadyInto(x: Float64Array, u: Float64Array, bank: number, twist: number): void {
  for (let i = 0; i < N; i += 1) right[i] = -((design[PHI + i * N + 2] - (i === 2 ? 1 : 0)) * bank + (design[PHI + i * N + 6] - (i === 6 ? 1 : 0)) * twist);
  for (let q = 0; q < 4; q += 1) right[LAW_STATES[q]] -= drive[q];
  for (let a = 0; a < COLS; a += 1) { let s = 0; for (let i = 0; i < N; i += 1) s += rows[i * COLS + a] * right[i]; z[a] = s; }
  for (let c = 0; c < COLS; c += 1) {
    const p = pivots[c];
    if (p !== c) { const t = z[p]; z[p] = z[c]; z[c] = t; }
    for (let r = c + 1; r < COLS; r += 1) { const f = factors[c * COLS + r]; if (f !== 0) z[r] -= f * z[c]; }
  }
  for (let r = COLS - 1; r >= 0; r -= 1) {
    let s = z[r];
    for (let k = r + 1; k < COLS; k += 1) s -= upper[r * COLS + k] * z[k];
    const d = upper[r * COLS + r];
    z[r] = Math.abs(d) < 1e-14 ? 0 : s / d;
  }
  x.fill(0);
  for (let c = 0; c < FREE.length; c += 1) x[FREE[c]] = z[c];
  x[2] = bank;
  x[6] = twist;
  u[0] = z[6];
  u[1] = z[7];
}

/**
 * The balance with the water's law in it. Each tick: `feel` (the senses reach the filter), then, when its command counts,
 * `decide` (the forecast, the aim, the gains, the command), then `told` (the command that was sent). Its signs and its state's order
 * are the `PredictiveController`'s.
 */
export class WaterBalance {
  /** The forecast of the state now, the aim, and the command before and after the clamps, as `decide` left them. */
  readonly predicted = new Float64Array(N);
  readonly aim = { x: new Float64Array(N), u: new Float64Array(2) };
  readonly raw = new Float64Array(2);
  readonly sent = new Float64Array(2);
  private readonly estimate = new Float64Array(NE);
  /** The senses and the commands sent, newest last, at most the delay's steps and one of each. */
  private readonly senses: number[][] = [];
  private readonly commands: number[][] = [];
  private readonly stateCost: number[];
  private readonly commandCost: number[];
  private readonly key: string;

  constructor(private readonly weights: DesignWeights) {
    this.stateCost = weights.stateScale.map((s) => CONTROL_STEP / (s * s));
    while (this.stateCost.length < N) this.stateCost.push(0);
    this.commandCost = weights.commandScale.map((s) => (weights.rho * CONTROL_STEP) / s ** 2);
    this.key = JSON.stringify(weights);
  }

  reset(): void {
    this.estimate.fill(0);
    this.senses.length = 0;
    this.commands.length = 0;
  }

  /** The designs' table for these weights (shared by every rider of the page). */
  private table(): Table {
    const key = WOBBLE.designDelay < 0 ? this.key : `${this.key}|${WOBBLE.designDelay}`;
    let t = tables.get(key);
    if (!t) {
      const d = scheduledDesign(SCHEDULE_SPEEDS[0], 0, 0, this.weights);
      t = { made: [], steps: d.steps, senses: Float64Array.from(d.cE.flat()) };
      tables.set(key, t);
    }
    return t;
  }

  /** `PredictiveController`'s own blend of the eight designs nearest to a speed, a depth and a rail, into `design`. */
  private blend(t: Table, speed: number, depth: number, rail: number): void {
    const w = this.weights;
    const speeds = w.plantSpeed !== undefined ? SCHEDULE_SPEEDS_FACE : SCHEDULE_SPEEDS;
    const v = Math.max(speeds[0], Math.min(speeds[speeds.length - 1], speed));
    const v0 = Math.min(speeds[speeds.length - 2], Math.floor(v * 2) / 2);
    const fv = (v - v0) / 0.5;
    const knots = (w.stanceDeep ?? true) ? SCHEDULE_DEPTHS_DEEP : SCHEDULE_DEPTHS;
    const dp = Math.max(0, Math.min(knots[knots.length - 1], depth));
    let kd = 0;
    while (kd < knots.length - 2 && dp > knots[kd + 1]) kd += 1;
    const fd = (dp - knots[kd]) / (knots[kd + 1] - knots[kd]);
    const a = Math.max(0, Math.min(railLimit(tableSpeedFor(v, w)), Math.abs(rail)));
    let kr = 0;
    while (kr < SCHEDULE_RAILS.length - 2 && a > SCHEDULE_RAILS[kr + 1]) kr += 1;
    const fr = Math.max(0, Math.min(1, (a - SCHEDULE_RAILS[kr]) / (SCHEDULE_RAILS[kr + 1] - SCHEDULE_RAILS[kr])));
    const size = PRED + 20 * t.steps;
    design.fill(0, 0, size);
    for (let q = 0; q < 8; q += 1) {
      const up = q & 1;
      const down = (q >> 1) & 1;
      const over = q >> 2;
      const share = (up ? fv : 1 - fv) * (down ? fd : 1 - fd) * (over ? fr : 1 - fr);
      if (share === 0) continue;
      const at = ((v0 + 0.5 * up) * 2 * DEPTHS + kd + down) * SCHEDULE_RAILS.length + kr + over;
      let m = t.made[at];
      if (!m) {
        const d = scheduledDesign(v0 + 0.5 * up, knots[kd + down], SCHEDULE_RAILS[kr + over], w);
        m = Float64Array.from([d.phi, d.gamma, d.k, d.phiE, d.gammaE, d.l, d.phiN, ...d.pred].flat(2));
        t.made[at] = m;
      }
      for (let i = 0; i < size; i += 1) design[i] += share * m[i];
    }
  }

  /** The senses now, at a speed through the water, m/s, the leg's depth, m, and the schedule's rail, rad: the estimate brought up to them. */
  feel(sense: readonly number[], speed: number, depth: number, rail: number): void {
    const t = this.table();
    const late = t.steps;
    this.blend(t, speed, depth, rail);
    this.senses.push(sense.slice());
    if (this.senses.length > late + 1) this.senses.shift();
    if (this.senses.length <= late) return;
    const e = this.estimate;
    const sensed = this.senses[this.senses.length - 1 - late];
    const old = this.commands.length > late ? this.commands[this.commands.length - 1 - late] : undefined;
    const u0 = old ? old[0] : 0;
    const u1 = old ? old[1] : 0;
    waterMiss(e, speed, miss);
    for (let i = 0; i < NE; i += 1) {
      let s = design[GAMMA_E + i * 2] * u0 + design[GAMMA_E + i * 2 + 1] * u1;
      for (let j = 0; j < NE; j += 1) s += design[PHI_E + i * NE + j] * e[j];
      step[i] = s;
    }
    for (let q = 0; q < 4; q += 1) step[LAW_STATES[q]] += miss[q];
    for (let i = 0; i < N_SENSE; i += 1) {
      let s = sensed[i];
      for (let j = 0; j < NE; j += 1) s -= t.senses[i * NE + j] * step[j];
      innovation[i] = s;
    }
    for (let i = 0; i < NE; i += 1) {
      let s = step[i];
      for (let j = 0; j < N_SENSE; j += 1) s += design[FILTER + i * N_SENSE + j] * innovation[j];
      e[i] = s;
    }
  }

  /** The command for the tick just felt, for a lean and a twist asked, rad, within `limits`. `planned` and `held` are the `PredictiveController`'s. */
  decide(speed: number, bank: number, twist: number, limits: ControlLimits, planned: readonly number[], held: readonly number[]): void {
    this.forecast(speed);
    this.aimAt(speed, bank, twist);
    // The gains for the picture with the law's slope at the aim; the picture's own if the rule has no answer there.
    waterSlope(this.aim.x, speed, slope);
    for (let i = 0; i < N * N; i += 1) phi[i] = design[PHI + i];
    for (let i = 0; i < N * 2; i += 1) gamma[i] = design[GAMMA + i];
    for (let q = 0; q < 4; q += 1) for (let j = 0; j < N; j += 1) phi[LAW_STATES[q] * N + j] += slope[q * N + j];
    if (!flatGains(phi, gamma, this.stateCost, this.commandCost, made)) for (let i = 0; i < 2 * N; i += 1) made[i] = design[GAINS + i];
    for (let q = 0; q < 2; q += 1) {
      let s = this.aim.u[q] - this.estimate[N + q];
      for (let j = 0; j < N; j += 1) s -= made[q * N + j] * (this.predicted[j] - this.aim.x[j]);
      if (planned[q] !== 0) s += planned[q];
      if (!Number.isNaN(held[q])) s = held[q];
      this.raw[q] = s;
    }
    const least = typeof limits.ankle === 'number' ? -limits.ankle : limits.ankle[0];
    const most = typeof limits.ankle === 'number' ? limits.ankle : limits.ankle[1];
    this.sent[0] = Math.max(least, Math.min(most, this.raw[0]));
    this.sent[1] = Math.max(-limits.twist, Math.min(limits.twist, this.raw[1]));
  }

  /** The command that was sent on this tick. */
  told(ankle: number, twist: number): void {
    this.commands.push([ankle, twist]);
    if (this.commands.length > this.table().steps + 1) this.commands.shift();
  }

  /** The state now from the estimate and the commands on their way: the picture's forecast, and what the law adds to it step by step. */
  private forecast(speed: number): void {
    const late = this.table().steps;
    const e = this.estimate;
    const x = this.predicted;
    const b0 = e[N];
    const b1 = e[N + 1];
    for (let i = 0; i < N; i += 1) { let s = 0; for (let j = 0; j < N; j += 1) s += design[PHI_N + i * N + j] * e[j]; x[i] = s; bent[i] = e[i]; straight[i] = e[i]; }
    for (let k = 0; k < late; k += 1) {
      const c = this.commands.length >= late - k ? this.commands[this.commands.length - (late - k)] : undefined;
      const u0 = (c ? c[0] : 0) + b0;
      const u1 = (c ? c[1] : 0) + b1;
      for (let i = 0; i < N; i += 1) x[i] += design[PRED + 20 * k + i * 2] * u0 + design[PRED + 20 * k + i * 2 + 1] * u1;
      waterMiss(bent, speed, miss);
      this.onward(bent, u0, u1);
      for (let q = 0; q < 4; q += 1) bent[LAW_STATES[q]] += miss[q];
      this.onward(straight, u0, u1);
    }
    for (let i = 0; i < N; i += 1) x[i] += bent[i] - straight[i];
  }
  /** One tick of the picture from `x`, in place. */
  private onward(x: Float64Array, u0: number, u1: number): void {
    for (let i = 0; i < N; i += 1) {
      let s = design[GAMMA + i * 2] * u0 + design[GAMMA + i * 2 + 1] * u1;
      for (let j = 0; j < N; j += 1) s += design[PHI + i * N + j] * x[j];
      next[i] = s;
    }
    x.set(next);
  }

  /**
   * The steady turn at the lean asked, with what the law leaves there: the law and the turn each taken from the other, a few
   * rounds. Where they do not settle on a turn, and upright, the picture's own (`tick`'s, by the tangent of the lean).
   */
  private aimAt(speed: number, bank: number, twist: number): void {
    const { x, u } = this.aim;
    prepareTurn();
    drive.fill(0);
    steadyInto(x, u, bank, twist);
    if (Math.abs(bank) <= 1e-6) return;
    for (let k = 0; k < AIM_ROUNDS; k += 1) {
      waterMiss(x, speed, miss);
      for (let q = 0; q < 4; q += 1) drive[q] += AIM_STEP * (miss[q] - drive[q]);
      steadyInto(x, u, bank, twist);
    }
    if (x.every(Number.isFinite) && Math.abs(x[0]) < AIM_ROLL) return;
    drive.fill(0);
    steadyInto(x, u, Math.tan(bank), twist);
    const f = bank / Math.tan(bank);
    x[0] *= f;
    x[2] *= f;
    x[8] *= f;
    u[0] *= f;
  }
}

/** The weights the water's balance has no part for: each changes the model, the costs or the senses in a way the law was not fitted with. */
const NOT_WITH = ['heaveSense', 'faceTrim', 'waterHeel', 'holdLine', 'feetReach', 'captureScale', 'turnFree', 'twistLegsPart'] as const;

/** Today's balance and the water's beside it, in the place of today's alone. See the head of this file. */
export class WaterPictureController extends PredictiveController {
  /** The water's balance (read by the tests and the probes). */
  readonly water: WaterBalance;
  /** Whether the player holds a stance (Crouch, Compress or Snap) now; the rider sets it before each tick. */
  stanceHeld = false;
  /** The water's share of the last tick's command, 0–1. */
  share = 0;
  /** A stance is held, or the body is still on its way up from one. */
  private down = false;

  /**
   * `weights` are today's balance's own (`undefined` for the default); `cap` the most lean the water's balance is asked, rad;
   * `legDamp` the braced legs' damping share when the rider has one (`DesignWeights.twistLegDamp`).
   */
  constructor(weights: DesignWeights | undefined, turn: 'linear' | 'tan', private readonly cap: number, legDamp = 0) {
    super(weights, turn);
    const own = weights ?? DEFAULT_WEIGHTS;
    for (const k of NOT_WITH) if (own[k]) throw new Error(`waterPicture: the balance has ${k} on`);
    if (own.bias.length !== 2) throw new Error('waterPicture: the balance has no bias');
    this.water = new WaterBalance({ ...own, twistLegs: 'braced', ...(legDamp > 0 ? { twistLegDamp: legDamp } : {}) });
  }

  override reset(): void {
    super.reset();
    this.water.reset();
    this.down = false;
    this.share = 0;
  }

  override tick(sense: readonly number[], speed: number, depth: number, bankAsked: number, twistAsked: number, limits: ControlLimits, rail = 0): readonly number[] {
    if (this.stanceHeld) this.down = true;
    else if (depth < SHARE_FROM) this.down = false;
    const w = this.down ? waterShare(depth) : 0;
    this.share = w;
    super.tick(sense, speed, depth, bankAsked, twistAsked, limits, rail);
    const water = this.water;
    water.feel(sense, speed, depth, rail);
    // With no share its command would be thrown away, and nothing of it is kept for the next tick: only its filter runs.
    if (w > 0) {
      water.decide(speed, Math.max(-this.cap, Math.min(this.cap, bankAsked)), twistAsked, limits, this.planned, this.held);
      const told = this.commands[this.commands.length - 1];
      for (let q = 0; q < 2; q += 1) {
        this.sent[q] += w * (water.sent[q] - this.sent[q]);
        told[q] = this.sent[q];
        this.raw[q] += w * (water.raw[q] - this.raw[q]);
      }
      for (let i = 0; i < N; i += 1) this.predicted[i] += w * (water.predicted[i] - this.predicted[i]);
    }
    water.told(this.sent[0], this.sent[1]);
    return this.sent;
  }
}
