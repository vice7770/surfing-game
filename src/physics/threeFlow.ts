/**
 * **Step 3.6z: Vicente's three-flow surfer, part 1** (`?flows=three`, off by default; `docs/research/stability/three-flow/`).
 *
 * His model keeps three flows apart (his words, 2026-11-29):
 * 1. **the movement**: the stick, a plan for the turn, the feedback, the body and board, the water;
 * 2. **the balance**, apart: a judge only, the fall test and the bar ("calculating if the user is still in a valid value");
 * 3. **the surfer's reactions**: "putting its arms in certain way or touching the wave for balance", the head looking
 *    ahead ("REAL SURFERS LOOK AHEAD"), the trunk's fold. "All this small details that help without affecting the play".
 *
 * This module holds flow 3's state (drawing only) and flow 1's way in for a plan (a library and its chooser). Neither
 * writes to the physics: the reactions are read by `AttachedRider.renderPoint` and the rider's snapshot only, and the
 * chooser hands `AttachedRider` a `PlannedTurn` only from a library that has entries. The shipped library is empty.
 */
import { createArmCarriage, resetArmCarriage, stepArmCarriage, ARM_LEAD_TIME, type ArmCarriageState } from './armCarriage';
import { PLAN_VALUES } from './plannedTurn';

// ---------------------------------------------------------------------------------------------------------------
// Flow 3: the reactions (drawing only)
// ---------------------------------------------------------------------------------------------------------------

/**
 * The arm's reach from the shoulder, m. The arm carriage's own figure (`armCarriage.ts`, ARM_REACH_LEAD: "shoulder to
 * hand is then about 0.73 m, at the arm's reach"). Not a measured anthropometric value.
 */
export const FLOW_ARM_REACH = 0.73;
/** **Mine (no source):** the band, m, over which the hand goes from "not within reach" to "at the water". */
export const FLOW_TOUCH_BAND = 0.05;
/**
 * Part A2: the band, rad, over which the bar's deck-tilt margin goes from 1 to 0 as the deck's normal tilts from 70° to
 * 90° off the world's vertical. **Mine:** 0 is where 3.6z's substep probe saw the posture target jump (the board's roll
 * crossing 90° on the test wave's Snap left; README Part A2); 70° is where 2 of 13,255 frames of today's lasting Big rides
 * reach (3.6j's off rows).
 */
export const FLOW_TILT_BAND = (20 * Math.PI) / 180;
/** **Mine (no source):** how far outboard of the rail the hand meets the water, m. */
export const FLOW_RAIL_CLEAR = 0.05;
/**
 * The hand's time constants toward the water and back, s. The rise is the arm carriage's own ARM_LEAD_TIME (0.08 s). The
 * return is **mine (no source)**: a hand lifted off the water as the body comes up, 0.3 s.
 */
export const FLOW_TOUCH_RISE = ARM_LEAD_TIME;
export const FLOW_TOUCH_RETURN = 0.3;
/**
 * The brace: the arms out wide as the judge's reserve runs low. It starts at the HUD bar's red line, reserve 0.3 (the
 * stability system's agreed bar, 2026-11-25: red below 0.3), and is full at 0.1 (**mine**). Rise and return as the hand's.
 * It replaces the shipped arm alarm's `1 − balanceMargin` (the old rider's margin) under the switch, so the arms read the
 * judge's own number.
 */
export const FLOW_BRACE_FROM = 0.3;
export const FLOW_BRACE_FULL = 0.1;

export interface ReactionState {
  /** The arm carriage (`armCarriage.ts`), driven by the plan's asked lean instead of the raw stick. */
  readonly carriage: ArmCarriageState;
  /** 0–1: the lead hand at the water. */
  touch: number;
  /** The rail the hand reaches the water over (+1 the board's +x, −1 its −x, 0 none); latched while `touch` lasts. */
  touchSide: number;
  /** 0–1: the arms out wide (the brace), from the judge's reserve. */
  brace: number;
  /**
   * −1 to 1, the stick's signs: the turn the plan asks now, as a share of the full stick's ask. The head looks into it
   * (the rig's `turnLead`, fed this in place of the raw stick), and the arm carriage follows it.
   */
  look: number;
}

export function createReactions(): ReactionState {
  return { carriage: createArmCarriage(), touch: 0, touchSide: 0, brace: 0, look: 0 };
}

export function resetReactions(state: ReactionState): void {
  resetArmCarriage(state.carriage);
  state.touch = 0;
  state.touchSide = 0;
  state.brace = 0;
  state.look = 0;
}

export interface ReactionInputs {
  /** Standing and attached. */
  standing: boolean;
  /**
   * The plan's asked lean as a share of the full stick's ask now, −1 to 1, the stick's signs. Until a plan runs it is the
   * stick's own eased lean (`leanAsked`), which stands in for the plan; with one, the lean the balance is asked.
   */
  ask: number;
  /** The judge's reserve (`AttachedRider.balanceReserve`), 0–1. */
  reserve: number;
  /** How far the chest is from the water beside the inside rail (`FLOW_RAIL_CLEAR` outboard of it), less the arm's reach, m: ≤ 0 within reach. */
  gap: number;
  /** The rail the body leans over toward the water (±1, the board's x), 0 when upright to it. */
  inside: number;
}

function ramp(x: number, from: number, full: number): number {
  return Math.max(0, Math.min(1, (x - from) / (full - from)));
}

/** One substep of the reactions. Reads its inputs; writes only `state`. */
export function stepReactions(state: ReactionState, h: number, input: ReactionInputs): void {
  if (!input.standing) {
    resetReactions(state);
    return;
  }
  const ask = Math.max(-1, Math.min(1, Number.isFinite(input.ask) ? input.ask : 0));
  state.look = ask;
  stepArmCarriage(state.carriage, h, ask, true);
  // The hand at the water: the chest within the arm's reach of the water's plane, on the rail the body leans over.
  const within = input.inside !== 0 ? 1 - ramp(input.gap, 0, FLOW_TOUCH_BAND) : 0;
  const touchTo = input.inside === 0 || (state.touchSide !== 0 && input.inside !== state.touchSide && state.touch > 0.05) ? 0 : within;
  state.touch += (touchTo - state.touch) * (1 - Math.exp(-h / (touchTo > state.touch ? FLOW_TOUCH_RISE : FLOW_TOUCH_RETURN)));
  if (state.touch < 0.02) state.touchSide = touchTo > 0 ? input.inside : 0;
  else if (state.touchSide === 0) state.touchSide = input.inside;
  // The brace from the judge's reserve.
  const braceTo = ramp(input.reserve, FLOW_BRACE_FROM, FLOW_BRACE_FULL);
  state.brace += (braceTo - state.brace) * (1 - Math.exp(-h / (braceTo > state.brace ? FLOW_TOUCH_RISE : FLOW_TOUCH_RETURN)));
}

// ---------------------------------------------------------------------------------------------------------------
// Flow 1's way in: the plan library and its chooser
// ---------------------------------------------------------------------------------------------------------------

/**
 * The names a library's features may use: what the balance controller has on the stick's first control tick past the
 * deadband (3.6y's brief, Q6: "the `sense` vector, the speed, depth, rail, tilt and face arguments of
 * `PredictiveController.tick`, and the filter's estimate"), read after that tick (the plan's parts are all 0 at τ = 0, so
 * a plan chosen then rides exactly as one set before it). `sense0`–`sense8`, `est0`–`estN` (the filter's estimate after
 * the tick), and the five arguments.
 */
export type PlanFeatureName = `sense${number}` | `est${number}` | 'speed' | 'depth' | 'rail' | 'tilt' | 'face';

export interface PlanLibraryEntry {
  /** The case it was found on, e.g. `big:s1:w5:compress:left`. */
  id: string;
  /** The stick's side it was found for (+1 the stick to the left, −1 to the right); omitted, either side. */
  side?: 1 | -1;
  /** The raw features of its case, in `features` order. */
  at: number[];
  /** Its 16 values, `PlannedTurn`'s order (channel-major, toward the steer). */
  plan: number[];
}

export interface PlanLibrary {
  version: 1;
  /** What the round that filled it registered (its brief and commit). */
  source?: string;
  features: PlanFeatureName[];
  /** Each feature's mean and standard deviation over the library's cases (the z-score). */
  mean: number[];
  sd: number[];
  entries: PlanLibraryEntry[];
}

/** The tick's own inputs, as `AttachedRider` hands them to the chooser. */
export interface PlanTickInputs {
  sense: readonly number[];
  estimate: readonly number[];
  speed: number;
  depth: number;
  rail: number;
  tilt: number;
  face: number;
}

export function featureValue(name: PlanFeatureName, tick: PlanTickInputs): number {
  if (name === 'speed' || name === 'depth' || name === 'rail' || name === 'tilt' || name === 'face') return tick[name];
  const m = /^(sense|est)(\d+)$/.exec(name);
  if (!m) return Number.NaN;
  const list = m[1] === 'sense' ? tick.sense : tick.estimate;
  const i = Number(m[2]);
  return i < list.length ? list[i] : Number.NaN;
}

/** Checks a library's shape; throws on a malformed one. An empty `entries` is valid, and chooses nothing. */
export function checkPlanLibrary(library: PlanLibrary): PlanLibrary {
  if (library.version !== 1) throw new Error('a plan library is version 1');
  const n = library.features.length;
  if (library.mean.length !== n || library.sd.length !== n) throw new Error('a plan library needs a mean and an sd per feature');
  for (const e of library.entries) {
    if (e.at.length !== n) throw new Error(`plan ${e.id}: ${e.at.length} features, not ${n}`);
    if (e.plan.length !== PLAN_VALUES) throw new Error(`plan ${e.id}: ${e.plan.length} values, not ${PLAN_VALUES}`);
  }
  return library;
}

/**
 * The nearest entry on the stick's side (Euclidean distance on the z-scored features; a tie goes to the earlier entry),
 * or undefined with an empty library, no entry on that side, or a feature the tick does not have.
 */
export function choosePlan(library: PlanLibrary | undefined, side: number, tick: PlanTickInputs): PlanLibraryEntry | undefined {
  if (!library || library.entries.length === 0) return undefined;
  const z = library.features.map((name, i) => (featureValue(name, tick) - library.mean[i]) / (library.sd[i] || 1));
  if (z.some((v) => !Number.isFinite(v))) return undefined;
  let best: PlanLibraryEntry | undefined;
  let bestD = Number.POSITIVE_INFINITY;
  for (const e of library.entries) {
    if (e.side !== undefined && e.side !== side) continue;
    let d = 0;
    for (let i = 0; i < z.length; i += 1) {
      const v = (e.at[i] - library.mean[i]) / (library.sd[i] || 1) - z[i];
      d += v * v;
    }
    if (d < bestD) { bestD = d; best = e; }
  }
  return best;
}
