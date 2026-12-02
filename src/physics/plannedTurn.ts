/**
 * **Step 3.6x: a planned turn, for a probe only** (`docs/research/stability/turn-search/README.md`, the brief's Q2).
 *
 * A smooth planned part added to four channels the new surfer's balance already has, over `PLAN_SPAN` s from the stick's
 * first control tick past `STEER_DEADBAND`:
 *   0. the ankle's command (the controller's `u[0]`, before its clamp; any overflow reaches the hip across, as today);
 *   1. the twist's command (`u[1]`, before its clamp);
 *   2. the lean the balance is asked (`bankAsked`);
 *   3. the twist the balance is asked (`twistAsked`).
 * Each channel is piecewise linear in time, with knots every `PLAN_STEP` s and zero at both ends, so `PLAN_FREE` values
 * per channel and `PLAN_VALUES` in all. The values are **toward the steer** in the rider's own signs (+ toward the board's
 * +x, its left, for a stick to the left): the rider multiplies them by the stick's side, latched on its first tick.
 *
 * Bounds (`PLAN_BOUNDS`): each value is clamped to ±its bound when the plan is built. The rider then lets every clamp of
 * the game bind the totals as it does today (the ankle's range and the rail's bite, the hip's range, the twist's limit
 * and the feet's grip), keeps the total lean asked within what the full stick asks (or today's own ask, if that is
 * larger), and the total twist asked within its own range. No bound is widened.
 *
 * No address builds one: only a probe sets `AttachedRider.plannedTurn`. With none, or with every value 0, the rider adds
 * nothing anywhere, bit for bit.
 *
 * **Step 3.8i (`docs/research/stability/long-exit/`, part 2): the time base.** By default (`from: 'press'`, `step` PLAN_STEP)
 * the plan is 3.6x's, bit for bit. `from: 'release'` starts its clock on the first control tick with the stick back inside
 * `STEER_DEADBAND` after a press (the rider's exit clock), on the side the stick was pressed; `step` sets the knots'
 * spacing, so the window is (PLAN_FREE + 1) × step (0.2 s: 1.0 s from the release). The channels, bounds and clamps are
 * unchanged.
 */

/** Seconds between knots. */
export const PLAN_STEP = 0.4;
/** Free knots per channel (the ends are 0): at 0.4, 0.8, 1.2 and 1.6 s after the stick's first tick. */
export const PLAN_FREE = 4;
/** The plan's window, s: 2.0. */
export const PLAN_SPAN = (PLAN_FREE + 1) * PLAN_STEP;
/** The four channels, in the order of the values. */
export const PLAN_CHANNELS = ['ankle', 'twist', 'lean', 'twistAsked'] as const;
export const PLAN_VALUES = PLAN_CHANNELS.length * PLAN_FREE;
/**
 * Each channel's bound on its planned part: the ankle's rest range (ANKLE_REST_RANGE, rad), the twist's torque
 * (TWIST_BODY_TORQUE, N·m), the stick's own lean range (RAIL_RANGE, 50°, rad) and the twist's range (TWIST_BODY_RANGE, rad).
 * The values are `AttachedRider`'s own constants of those names (`plannedTurn.test.ts` reads them from its source).
 */
export const PLAN_BOUNDS = [0.25, 100, (50 * Math.PI) / 180, 0.87] as const;

/** Step 3.8i: when a plan's clock starts (`'press'`, 3.6x's, or `'release'`) and its knots' spacing, s. */
export interface PlanTiming { from?: 'press' | 'release'; step?: number }

export class PlannedTurn {
  /** The values, channel-major (`[channel × PLAN_FREE + knot]`), toward the steer, each within its bound. */
  readonly values: Float64Array;
  /** Step 3.8i: when the clock starts, the knots' spacing (s) and the window (s); 3.6x's by default. */
  readonly from: 'press' | 'release';
  readonly step: number;
  readonly span: number;
  /** Control ticks since the stick's first tick (−1 before it), and the stick's side then (±1). Kept by the rider. */
  ticks = -1;
  side = 0;
  /** The part of each channel on the rider's latest tick (toward the steer, before the rider's own clamps; for probes). */
  readonly now = [0, 0, 0, 0];

  constructor(values: ArrayLike<number>, timing: PlanTiming = {}) {
    if (values.length !== PLAN_VALUES) throw new Error(`a planned turn takes ${PLAN_VALUES} values, not ${values.length}`);
    this.from = timing.from ?? 'press';
    this.step = timing.step ?? PLAN_STEP;
    if (!(this.step > 0)) throw new Error('a planned turn takes a positive knot spacing');
    this.span = this.step === PLAN_STEP ? PLAN_SPAN : (PLAN_FREE + 1) * this.step;
    this.values = new Float64Array(PLAN_VALUES);
    for (let c = 0; c < PLAN_CHANNELS.length; c += 1) {
      const bound = PLAN_BOUNDS[c];
      for (let k = 0; k < PLAN_FREE; k += 1) {
        const v = Number(values[c * PLAN_FREE + k]);
        if (!Number.isFinite(v)) throw new Error('a planned turn takes finite values');
        this.values[c * PLAN_FREE + k] = Math.max(-bound, Math.min(bound, v));
      }
    }
  }

  /** The planned part of `channel` at `tau` s after the clock's start: linear between the knots, 0 outside (0, `span`). */
  partAt(channel: number, tau: number): number {
    if (!(tau > 0) || tau >= this.span) return 0;
    const x = tau / this.step;
    const i = Math.min(PLAN_FREE, Math.floor(x));
    const f = x - i;
    const knot = (j: number): number => (j <= 0 || j > PLAN_FREE ? 0 : this.values[channel * PLAN_FREE + j - 1]);
    const a = knot(i);
    const b = knot(i + 1);
    const v = a + (b - a) * f;
    // `|| 0`: never hand the rider a −0 (it would add nothing, but the probes read a plain 0).
    return v || 0;
  }
}
