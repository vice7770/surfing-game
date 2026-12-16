/**
 * **The balance that knows how the water answers a rolled board** (the `?waterPicture=on|quick|tall` dev switch;
 * `docs/research/stability/water-picture/BRIEF-2.md` to `BRIEF-4.md`, the evidence `docs/research/stability/recorded-sea/SEARCH.md` sections 9 to 19, 26, 29, 33 and 35).
 *
 * Two balances run side by side on every tick:
 * - **today's**, the `PredictiveController` as it ships;
 * - **the water's** (`WaterBalance`): the same weights without the slow bias, the braced legs in its picture, and what the picture leaves out of
 *   the water (`waterLaw.ts`, a law for each stance) in its filter, its forecast and its aim. It reads its picture averaged over
 *   the speeds near the board's. Its gains are made again on each tick, by the balance's own rule and costs, for the picture with
 *   the law's slope at the aim. The lean it is asked is held to `waterLeanLimit`, less as the board slows.
 *   `quick` is the same with a cheaper trunk (`QUICK_COMMAND_SCALE`): it turns further and spends more speed.
 *   It learns no bias: that push is there for what a balance can't explain, and it goes on for about a second after the miss that
 *   taught it. On small waves it swung the surfer 13 degrees over to the other side after a 1 s turn.
 *
 * The command sent is today's, the water's, or a mix of the two, by the body's depth: the water's share is nothing up to
 * SHARE_FROM and all of it from SHARE_FULL, smooth between. It is over nothing only while a stance is held (Crouch,
 * Compress, Snap), and after one is let go until the body is back over SHARE_FROM: standing tall the knees give under load
 * and pass that depth for a moment, and the rider keeps today's balance there. Both balances are told the command that was sent.
 *
 * Two things take the water's share down again:
 * - **Snap** is ridden by today's balance. It is an action, the board tilted and swung round with the legs, and no law was fitted to
 *   it. Today's has the command as soon as Snap goes in, and the water's comes back over SNAP_BACK once it is let go.
 * - **Riding straight**, today's balance has the command under STRAIGHT_FROM m/s and the water's from STRAIGHT_FULL: the water's
 *   leans 1 to 4 degrees there, which a slow board can't hold. A surfer counts as turning from the stand on and at any lean
 *   over TURN_FROM degrees, until STRAIGHT_AFTER s without one, and then less and less over STRAIGHT_OVER s.
 *
 * `tall` is `on`, and standing tall too, in a turn alone (`inTurn`). There a second share begins with the lean asked, so with the stick
 * and not with a body that leans: the stand and a surfer going straight keep today's balance at any speed. It ends as a turn
 * ends above. It comes in from TALL_FROM m/s, all of it from TALL_FULL, and what has come in stays until the turn is over, however slow the
 * board gets. The larger of the two shares counts, and Snap stays today's. The lean asked standing tall is 35 degrees at most.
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
import { LAW_STATES, LAW_WEIGHTS, waterLawAt, waterMiss, waterSlope } from './waterLaw';
import { WOBBLE } from './wobbleKnobs';

const DEG = 180 / Math.PI;
/** The water's balance's cost of its two commands with `?waterPicture=quick`: the ankle's as today, the trunk's at 45 N·m in place of 30. */
export const QUICK_COMMAND_SCALE: readonly [number, number] = [0.09, 45];
const part = (v: number, from: number, to: number): number => Math.max(0, Math.min(1, (v - from) / (to - from)));
/**
 * The most lean the water's balance is asked, rad, at a speed through the water, m/s, and a depth of the body, m. By the depth: 40
 * degrees down to Crouch, 45 from Compress. By the speed: 35 at 8.5 m/s and under, 45 at 10.5 and over, since a board that has slowed
 * in a turn can't bring the body up from as far over. The smaller of the two, each straight between. With `tall`, 35 standing tall, up to Crouch's 40.
 */
export function waterLeanLimit(speed: number, depth: number, tall = false): number {
  const deep = tall ? 35 + 5 * part(depth, 0, 0.195) + 5 * part(depth, 0.195, 0.3) : 40 + part(depth, 0.195, 0.3) * 5;
  return Math.min(deep / DEG, (35 + part(speed, 8.5, 10.5) * 10) / DEG);
}
/** The body's depths below the riding stance, m, between which the water's balance takes over (Crouch is 0.195, Compress 0.30). */
export const SHARE_FROM = 0.05;
export const SHARE_FULL = 0.19;
/** The share of the water's balance at a depth, 0–1. */
export function waterShare(depth: number): number {
  const s = Math.max(0, Math.min(1, (depth - SHARE_FROM) / (SHARE_FULL - SHARE_FROM)));
  return s * s * (3 - 2 * s);
}
/** The time after Snap is let go in which the water's balance comes back, s. */
const SNAP_BACK = 0.5;
/** Riding straight: the speeds through the water, m/s, between which the water's balance takes over; the speed is followed by a PACE_TICKS-th of the difference a tick. */
const STRAIGHT_FROM = 8;
const STRAIGHT_FULL = 10;
const PACE_TICKS = 15;
/** A surfer who leans, or is asked to, under TURN_FROM degrees isn't turning; from TURN_FULL he is wholly. */
const TURN_FROM = 4;
const TURN_FULL = 12;
/** The time without any turning until he begins to count as riding straight, and the time that takes, s. */
const STRAIGHT_AFTER = 1;
const STRAIGHT_OVER = 0.5;
/** `tall`: the followed speeds, m/s, between which the water's balance takes over in a turn standing tall. */
const TALL_FROM = 6.5;
const TALL_FULL = 8;

const N = N_STATE;
/**
 * The aim's way up from straight running: the lean goes on by at most AIM_BY, rad, and by half as much where that place can't be
 * solved, down to AIM_LEAST. A place is solved when a round of Newton's rule moves no state by AIM_SETTLED (it stops at AIM_STOP, or
 * after AIM_ROUNDS), the board's roll went on in proportion to the lean (AIM_RISE) and its slide is under AIM_SLIP, rad.
 */
const AIM_BY = 5 / DEG;
const AIM_LEAST = 0.3 / DEG;
const AIM_ROUNDS = 8;
const AIM_STOP = 1e-6;
const AIM_SETTLED = 1e-4;
const AIM_RISE = [-0.5, 2.5] as const;
const AIM_SLIP = 12 / DEG;

/** The picture's average: the speeds on either side, m/s, and the weight of each, and the speed over which no row is read. */
const NEAR = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5];
const NEAR_WEIGHT = [1 / 16, 2 / 16, 3 / 16, 4 / 16, 3 / 16, 2 / 16, 1 / 16];
const READ_TOP = 11;

/**
 * What is read of a design on every tick, one matrix after the other, row after row: the model, its commands and the filter's gains.
 * The estimate's own matrices are the model's: without a bias its ten states are all there is of it.
 */
const PHI = 0;
const GAMMA = PHI + N * N;
const FILTER = GAMMA + N * 2;
const SIZE = FILTER + N * N_SENSE;

/**
 * The designs of a set of weights, by their place in the schedule, with their own gains apart (they are seldom read), the delay's steps and
 * the senses, which every design shares, and how far `ahead` has come.
 */
interface Table { made: (Float64Array | undefined)[]; gains: Float64Array[]; steps: number; senses: Float64Array; ahead: number }
const tables = new Map<string, Table>();
/** The number in a table of a place of the schedule: its speed, m/s, and the numbers of its depth and its rail. */
const place = (speed: number, depth: number, rail: number): number => (speed * 2 * SCHEDULE_DEPTHS_DEEP.length + depth) * SCHEDULE_RAILS.length + rail;

/**
 * The order in which the designs are made while the rider lies on the board (`WaterPictureController.getReady`): the places of the
 * schedule that a ride can read, the likely speeds and depths first. How many of them a step makes, how many ticks
 * are rehearsed after them, and how many a step.
 */
const AHEAD_SPEEDS = [9, 9.5, 8.5, 10, 8, 10.5, 7.5, 11, 7, 6.5, 6, 5.5, 5, 4.5, 4];
const AHEAD_DEPTHS = [2, 1, 0, 3];
const AHEAD_RAILS = [0, 1, 2];
const AHEAD = AHEAD_DEPTHS.flatMap((d) => AHEAD_SPEEDS.flatMap((v) => AHEAD_RAILS.map((r) => [v, d, r] as const)));
const AHEAD_A_STEP = 1;
const REHEARSALS = 400;
const REHEARSALS_A_STEP = 4;
/** The ticks rehearsed on this page so far. */
let rehearsed = 0;

/** The steady turn's own equations (`steadyTurn`): the states it leaves free and the two commands, a column each. */
const FREE = [0, 4, 5, 7, 8, 9];
const COLS = FREE.length + 2;
const columns = new Float64Array(N * COLS);
const upper = new Float64Array(COLS * COLS);
const right = new Float64Array(N);
const z = new Float64Array(COLS);
/** Scratch, filled before it is read on every tick. */
const design = new Float64Array(SIZE);
const oneDesign = new Float64Array(SIZE);
const oneGains = new Float64Array(2 * N);
const law = new Float64Array(LAW_WEIGHTS);
/** The model the turn and the gains are worked out for: the picture's, or that with the law's slope. */
const phi = new Float64Array(N * N);
const gamma = new Float64Array(N * 2);
const made = new Float64Array(2 * N);
const slope = new Float64Array(4 * N);
const miss = new Float64Array(4);
const drive = new Float64Array(4);
const step = new Float64Array(N);
const innovation = new Float64Array(N_SENSE);
const next = new Float64Array(N);
const from = new Float64Array(N);
const turn = { x: new Float64Array(N), u: new Float64Array(2) };

/**
 * `steadyTurn`, for the model `phi` and `gamma` with `drive` added to the law's four states: the state into `x`, the commands into `u`,
 * at a lean and a twist, rad. `solveSmall`'s own elimination.
 */
function steadyInto(x: Float64Array, u: Float64Array, bank: number, twist: number): void {
  for (let c = 0; c < FREE.length; c += 1) {
    const j = FREE[c];
    for (let i = 0; i < N; i += 1) columns[c * N + i] = phi[i * N + j];
    columns[c * N + j] -= 1;
  }
  for (let i = 0; i < N; i += 1) {
    columns[6 * N + i] = gamma[i * 2];
    columns[7 * N + i] = gamma[i * 2 + 1];
    right[i] = -((phi[i * N + 2] - (i === 2 ? 1 : 0)) * bank + (phi[i * N + 6] - (i === 6 ? 1 : 0)) * twist);
  }
  for (let q = 0; q < 4; q += 1) right[LAW_STATES[q]] -= drive[q];
  for (let a = 0; a < COLS; a += 1) {
    const k = a * N;
    const a0 = columns[k];
    const a1 = columns[k + 1];
    const a2 = columns[k + 2];
    const a3 = columns[k + 3];
    const a4 = columns[k + 4];
    const a5 = columns[k + 5];
    const a6 = columns[k + 6];
    const a7 = columns[k + 7];
    for (let b = a; b < COLS; b += 1) {
      const l = b * N;
      let s = a0 * columns[l] + a1 * columns[l + 1] + a2 * columns[l + 2] + a3 * columns[l + 3]
        + a4 * columns[l + 4] + a5 * columns[l + 5] + a6 * columns[l + 6] + a7 * columns[l + 7];
      // The last two rows are the two muscles' lags. Each has nothing but itself and its own command in it.
      if ((a === 4 || a === 6) && (b === 4 || b === 6)) s += columns[k + 8] * columns[l + 8];
      else if ((a === 5 || a === 7) && (b === 5 || b === 7)) s += columns[k + 9] * columns[l + 9];
      upper[a * COLS + b] = s;
      upper[b * COLS + a] = s;
    }
    z[a] = a0 * right[0] + a1 * right[1] + a2 * right[2] + a3 * right[3] + a4 * right[4] + a5 * right[5] + a6 * right[6] + a7 * right[7];
  }
  for (let c = 0; c < COLS; c += 1) {
    let p = c;
    for (let r = c + 1; r < COLS; r += 1) if (Math.abs(upper[r * COLS + c]) > Math.abs(upper[p * COLS + c])) p = r;
    if (p !== c) {
      for (let j = 0; j < COLS; j += 1) { const t = upper[p * COLS + j]; upper[p * COLS + j] = upper[c * COLS + j]; upper[c * COLS + j] = t; }
      const t = z[p]; z[p] = z[c]; z[c] = t;
    }
    const pivot = upper[c * COLS + c];
    if (Math.abs(pivot) < 1e-14) continue;
    for (let r = c + 1; r < COLS; r += 1) {
      const f = upper[r * COLS + c] / pivot;
      if (f === 0) continue;
      for (let k = c; k < COLS; k += 1) upper[r * COLS + k] -= f * upper[c * COLS + k];
      z[r] -= f * z[c];
    }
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
/** The picture's model into `phi`, with the law's slope added when it is given. */
function model(bent: boolean): void {
  for (let i = 0; i < N * N; i += 1) phi[i] = design[PHI + i];
  if (bent) for (let q = 0; q < 4; q += 1) for (let j = 0; j < N; j += 1) phi[LAW_STATES[q] * N + j] += slope[q * N + j];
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
  private readonly estimate = new Float64Array(N);
  /** The senses and the commands sent, newest last, at most the delay's steps and one of each. */
  private readonly senses: number[][] = [];
  private readonly commands: number[][] = [];
  private readonly stateCost: number[];
  private readonly commandCost: number[];
  private readonly key: string;
  /** Where the last tick's picture was read. */
  private depth = 0;
  private rail = 0;

  constructor(readonly weights: DesignWeights) {
    if (weights.bias.length > 0) throw new Error('waterPicture: the water\'s balance learns no bias');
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
      t = { made: [], gains: [], steps: d.steps, senses: Float64Array.from(d.cE.flat()), ahead: 0 };
      tables.set(key, t);
    }
    return t;
  }

  /** `PredictiveController`'s own blend of the eight designs nearest to a speed, a depth and a rail, into `out`: what a tick reads of them, or their `gains`. */
  private blend(t: Table, speed: number, depth: number, rail: number, out: Float64Array, gains: boolean): void {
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
    out.fill(0);
    for (let q = 0; q < 8; q += 1) {
      const up = q & 1;
      const down = (q >> 1) & 1;
      const over = q >> 2;
      const share = (up ? fv : 1 - fv) * (down ? fd : 1 - fd) * (over ? fr : 1 - fr);
      if (share === 0) continue;
      const at = this.designAt(t, v0 + 0.5 * up, kd + down, kr + over);
      const m = gains ? t.gains[at] : t.made[at]!;
      for (let i = 0; i < out.length; i += 1) out[i] += share * m[i];
    }
  }
  /** The number in the table of a place of the schedule (`place`), its design made if this is the first time it is asked for. */
  private designAt(t: Table, speed: number, depth: number, rail: number): number {
    const at = place(speed, depth, rail);
    if (!t.made[at]) {
      const d = scheduledDesign(speed, SCHEDULE_DEPTHS_DEEP[depth], SCHEDULE_RAILS[rail], this.weights);
      t.made[at] = Float64Array.from([...d.phi.flat(), ...d.gamma.flat(), ...d.l.flat()]);
      t.gains[at] = Float64Array.from(d.k.flat());
    }
    return at;
  }
  /**
   * The picture at a speed, into `out`: averaged over the speeds near it and never read over READ_TOP. Its rows were measured one speed
   * at a time, half a metre a second apart, and neighbours disagree by up to a third; the two over READ_TOP are off by twice what the others are.
   * With `gains`, its own gains in the same way. (Public for the tests.)
   */
  smoothed(speed: number, depth: number, rail: number, out: Float64Array, gains = false): void {
    const t = this.table();
    const one = gains ? oneGains : oneDesign;
    out.fill(0);
    let read = Number.NaN;
    for (let n = 0; n < NEAR.length; n += 1) {
      const v = Math.min(READ_TOP, speed + NEAR[n]);
      if (v !== read) this.blend(t, v, depth, rail, one, gains);
      read = v;
      const w = NEAR_WEIGHT[n];
      for (let i = 0; i < out.length; i += 1) out[i] += w * one[i];
    }
  }
  /** Makes the next of the designs a ride can need that are not there yet, at most `count`. Whether all of them were there. */
  ahead(count: number): boolean {
    const t = this.table();
    let left = count;
    for (; t.ahead < AHEAD.length; t.ahead += 1) {
      if (left === 0) return false;
      const [v, d, r] = AHEAD[t.ahead];
      if (t.made[place(v, d, r)]) continue;
      this.designAt(t, v, d, r);
      left -= 1;
    }
    return left === count;
  }

  /** The senses now, at a speed through the water, m/s, the leg's depth, m, and the schedule's rail, rad: the estimate brought up to them. */
  feel(sense: readonly number[], speed: number, depth: number, rail: number): void {
    const t = this.table();
    const late = t.steps;
    this.smoothed(speed, depth, rail, design);
    this.depth = depth;
    this.rail = rail;
    waterLawAt(speed, depth, law);
    this.senses.push(sense.slice());
    if (this.senses.length > late + 1) this.senses.shift();
    if (this.senses.length <= late) return;
    const e = this.estimate;
    const sensed = this.senses[this.senses.length - 1 - late];
    const old = this.commands.length > late ? this.commands[this.commands.length - 1 - late] : undefined;
    const u0 = old ? old[0] : 0;
    const u1 = old ? old[1] : 0;
    waterMiss(law, e, speed, miss);
    for (let i = 0; i < N; i += 1) {
      const g0 = design[GAMMA + i * 2];
      const g1 = design[GAMMA + i * 2 + 1];
      let s = g0 * u0 + g1 * u1;
      for (let j = 0; j < N; j += 1) s += design[PHI + i * N + j] * e[j];
      step[i] = s;
    }
    for (let q = 0; q < 4; q += 1) step[LAW_STATES[q]] += miss[q];
    for (let i = 0; i < N_SENSE; i += 1) {
      let s = sensed[i];
      for (let j = 0; j < N; j += 1) s -= t.senses[i * N + j] * step[j];
      innovation[i] = s;
    }
    for (let i = 0; i < N; i += 1) {
      let s = step[i];
      for (let j = 0; j < N_SENSE; j += 1) s += design[FILTER + i * N_SENSE + j] * innovation[j];
      e[i] = s;
    }
  }

  /** The command for the tick just felt, for a lean and a twist asked, rad, within `limits`. `planned` and `held` are the `PredictiveController`'s. */
  decide(speed: number, bank: number, twist: number, limits: ControlLimits, planned: readonly number[], held: readonly number[]): void {
    for (let i = 0; i < N * 2; i += 1) gamma[i] = design[GAMMA + i];
    this.forecast(speed);
    this.aimAt(speed, bank, twist);
    // The gains for the picture with the law's slope at the aim; the picture's own if the rule has no answer there.
    waterSlope(law, this.aim.x, speed, slope, miss);
    model(true);
    if (!flatGains(phi, gamma, this.stateCost, this.commandCost, made)) this.smoothed(speed, this.depth, this.rail, made, true);
    for (let q = 0; q < 2; q += 1) {
      let s = this.aim.u[q];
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

  /** The state now: the estimate taken on by the picture and the law, a tick at a time, with the commands on their way. */
  private forecast(speed: number): void {
    const late = this.table().steps;
    const e = this.estimate;
    const x = this.predicted;
    for (let i = 0; i < N; i += 1) x[i] = e[i];
    for (let k = 0; k < late; k += 1) {
      const c = this.commands.length >= late - k ? this.commands[this.commands.length - (late - k)] : undefined;
      const u0 = c ? c[0] : 0;
      const u1 = c ? c[1] : 0;
      waterMiss(law, x, speed, miss);
      for (let i = 0; i < N; i += 1) {
        let s = gamma[i * 2] * u0 + gamma[i * 2 + 1] * u1;
        for (let j = 0; j < N; j += 1) s += design[PHI + i * N + j] * x[j];
        next[i] = s;
      }
      for (let q = 0; q < 4; q += 1) next[LAW_STATES[q]] += miss[q];
      x.set(next);
    }
  }

  /**
   * The steady turn of the picture with the law in it at the lean asked, or at the deepest lean under it that has one: followed up
   * from straight running (AIM_BY and its neighbours). Upright, the picture's own.
   */
  private aimAt(speed: number, bank: number, twist: number): void {
    const { x, u } = this.aim;
    drive.fill(0);
    if (Math.abs(bank) <= 1e-6) {
      model(false);
      steadyInto(x, u, bank, twist);
      return;
    }
    const side = Math.sign(bank);
    const most = Math.abs(bank);
    let lean = 0;
    let by = AIM_BY;
    x.fill(0);
    u.fill(0);
    while (lean < most - 1e-9 && by > AIM_LEAST) {
      const go = Math.min(most, lean + by);
      if (lean > 0) {
        const w = go / lean;
        for (let i = 0; i < N; i += 1) turn.x[i] = x[i] * w;
      } else {
        drive.fill(0);
        model(false);
        steadyInto(turn.x, turn.u, side * go, twist);
      }
      let off = 9;
      for (let k = 0; k < AIM_ROUNDS && off > AIM_STOP; k += 1) {
        from.set(turn.x);
        waterSlope(law, from, speed, slope, miss, true);
        model(true);
        for (let q = 0; q < 4; q += 1) {
          let s = miss[q];
          for (let j = 0; j < N; j += 1) s -= slope[q * N + j] * from[j];
          drive[q] = s;
        }
        steadyInto(turn.x, turn.u, side * go, twist);
        off = 0;
        for (let i = 0; i < N; i += 1) off = Math.max(off, Math.abs(turn.x[i] - from[i]));
      }
      const rise = (side * (turn.x[0] - x[0])) / (go - lean);
      if (off < AIM_SETTLED && rise > AIM_RISE[0] && rise < AIM_RISE[1] && Math.abs(turn.x[5]) < AIM_SLIP) {
        x.set(turn.x);
        u.set(turn.u);
        lean = go;
      } else by /= 2;
    }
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
  /** How far Snap is held now, 0–1; the rider sets it with `stanceHeld`. */
  snapping = 0;
  /** The water's share of the last tick's command, 0–1. */
  share = 0;
  /** A stance is held, or the body is still on its way up from one. */
  private down = false;
  /** What is left of Snap, 0–1. */
  private carve = 0;
  /** The speed through the water, followed, m/s; NaN before the first tick. */
  private pace = Number.NaN;
  /** The time without any turning, s, and how far the surfer counts as turning, 0–1. */
  private still = 0;
  private turning = 1;
  /** `tall`: how far a turn the stick began is under way, 0–1, the time since it last was, s, and how much of it the speed has let in, 0–1. */
  private round = 0;
  private quiet = 0;
  private inside = 0;
  /** A balance like the water's that no rider has, for `getReady`. */
  private rehearsal?: WaterBalance;

  /**
   * `weights` are today's balance's own (`undefined` for the default), `value` the switch's, and `legDamp` the braced legs' damping share when the rider has one (`DesignWeights.twistLegDamp`).
   */
  constructor(weights: DesignWeights | undefined, turn: 'linear' | 'tan', private readonly value: 'on' | 'quick' | 'tall', legDamp = 0) {
    super(weights, turn);
    const own = weights ?? DEFAULT_WEIGHTS;
    for (const k of NOT_WITH) if (own[k]) throw new Error(`waterPicture: the balance has ${k} on`);
    this.water = new WaterBalance({ ...own, twistLegs: 'braced', bias: [], ...(value === 'quick' ? { commandScale: [...QUICK_COMMAND_SCALE] } : {}), ...(legDamp > 0 ? { twistLegDamp: legDamp } : {}) });
  }

  override reset(): void {
    super.reset();
    this.water.reset();
    this.down = false;
    this.share = 0;
    this.carve = 0;
    this.pace = Number.NaN;
    this.still = 0;
    this.turning = 1;
    this.round = 0;
    this.quiet = 0;
    this.inside = 0;
  }

  /** What Snap leaves of the water's share on this tick, 0–1. */
  private besideSnap(): number {
    this.carve = Math.max(this.snapping, this.carve - CONTROL_STEP / SNAP_BACK);
    return 1 - this.carve;
  }
  /** How far the surfer is turning now, 0–1, at a lean asked, rad: by that or by his own lean, the larger. It reads the last tick's forecast. */
  private turningNow(bankAsked: number): number {
    const lean = this.ticks > 0 ? this.predicted[2] : 0;
    return part(Math.max(Math.abs(bankAsked), Math.abs(lean)) * DEG, TURN_FROM, TURN_FULL);
  }
  /** What riding straight leaves of it, at a speed through the water, m/s, and `turningNow`. */
  private besideStraight(speed: number, now: number): number {
    this.pace = Number.isNaN(this.pace) ? speed : this.pace + (speed - this.pace) / PACE_TICKS;
    this.still = now > 0 ? 0 : this.still + CONTROL_STEP;
    this.turning = this.still < STRAIGHT_AFTER ? Math.max(this.turning, now) : Math.max(this.turning - CONTROL_STEP / STRAIGHT_OVER, now);
    return this.turning + (1 - this.turning) * part(this.pace, STRAIGHT_FROM, STRAIGHT_FULL);
  }
  /** `tall`: the share in a turn whatever the depth, at a lean asked, rad, and `turningNow`. After the other two, whose `carve` and `pace` it reads. */
  private inTurn(bankAsked: number, now: number): number {
    const go = this.round > 0 ? now : part(Math.abs(bankAsked) * DEG, TURN_FROM, TURN_FULL);
    this.quiet = go > 0 ? 0 : this.quiet + CONTROL_STEP;
    this.round = this.quiet < STRAIGHT_AFTER ? Math.max(this.round, go) : Math.max(this.round - CONTROL_STEP / STRAIGHT_OVER, go);
    this.inside = this.round === 0 ? 0 : Math.max(this.inside, part(this.pace, TALL_FROM, TALL_FULL));
    return this.round * (1 - this.carve) * this.inside;
  }

  /**
   * What the water's balance needs before its first ride on the page, a little on each step while the rider is not standing yet: the
   * designs a ride can read (each takes about as long as ten ticks of the balance), then REHEARSALS ticks of a balance nobody rides
   * on, so that the browser has the code ready. It changes no number of any ride. Once all is ready it does nothing.
   */
  getReady(): void {
    if (!this.water.ahead(AHEAD_A_STEP) || rehearsed >= REHEARSALS) return;
    const trial = (this.rehearsal ??= new WaterBalance(this.water.weights));
    for (let n = 0; n < REHEARSALS_A_STEP; n += 1) {
      const t = rehearsed * CONTROL_STEP;
      rehearsed += 1;
      const lean = 0.7 * Math.sin(2 * t);
      const speed = 9 + 2 * Math.sin(t);
      trial.feel([lean, 1.4 * Math.cos(2 * t), lean, 0, 0, 0, 0, 0, 0], speed, 0.2 + 0.1 * Math.sin(3 * t), Math.min(0.2, Math.abs(lean)));
      trial.decide(speed, lean, 0, { ankle: 0.25, twist: 40 }, [0, 0], [Number.NaN, Number.NaN]);
      trial.told(trial.sent[0], trial.sent[1]);
    }
  }

  override tick(sense: readonly number[], speed: number, depth: number, bankAsked: number, twistAsked: number, limits: ControlLimits, rail = 0): readonly number[] {
    if (this.stanceHeld) this.down = true;
    else if (depth < SHARE_FROM) this.down = false;
    let w = this.down ? waterShare(depth) : 0;
    w *= this.besideSnap();
    const now = this.turningNow(bankAsked);
    w *= this.besideStraight(speed, now);
    if (this.value === 'tall') w = Math.max(w, this.inTurn(bankAsked, now));
    this.share = w;
    super.tick(sense, speed, depth, bankAsked, twistAsked, limits, rail);
    const water = this.water;
    water.feel(sense, speed, depth, rail);
    // With no share its command would be thrown away, and nothing of it is kept for the next tick: only its filter runs.
    if (w > 0) {
      const cap = waterLeanLimit(speed, depth, this.value === 'tall');
      water.decide(speed, Math.max(-cap, Math.min(cap, bankAsked)), twistAsked, limits, this.planned, this.held);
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
