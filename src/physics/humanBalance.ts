/**
 * The new surfer's balance as a human's, step 3.2 (`AttachedRiderOptions.rider` 'new', the `?rider=new` dev switch;
 * docs/research/new-rider/design.md §2 and §6, the advisor's ruling 29; docs/research/new-rider/3.2).
 *
 * Standing, the body is a free centre of mass on the board (`AttachedRider.freeBody`): nothing carries it across or
 * along the board, so it stays up only by what its feet, hips, knees and arms do. This file holds what a human balance
 * adds to that body:
 * - **the delay line:** what the senses read (the body's own lean and its rate, the vestibular sense; the soles'
 *   pressure) reaches the muscles BALANCE_DELAY s late, and the muscles follow through a first-order MOTOR_LAG. The
 *   passive ankle (its spring and damper, in the solve) acts at once and carries the fast part;
 * - **the order of the moves** (Horak and Nashner 1986): the ankle first, within the feet; the hip once the feet's
 *   pressure passes HIP_SHARE of their reach; the knees lower once the hip passes KNEE_SHARE of its range, or the capture
 *   point leaves the feet, at the crouch's pace and within the stance's travel; the arms out with the knees, which
 *   raises the hip rotor's inertia from SWING_INERTIA_SET to SWING_INERTIA_ARMS;
 * - **the stance room** (the design's table, `stanceRoom`): how much each stance leaves for those moves;
 * - **the capture point** (Hof, Gazendam and Sinke 2005): the centre of mass plus its velocity over ω₀ = √(g_eff / h),
 *   both relative to the feet and across the felt vertical. Past the feet's edge by more than the room still left can
 *   catch, and with the centre of mass itself past the edge, the weight has passed the feet: a fall, by physics. It is
 *   read only where the theorem holds, which is while the feet carry the body: see CAPTURE_LOAD (step 3.2h);
 * - **the reserve** (design §6): the least of the capture point's margin, the grip left and the knees' strength left.
 *
 * Its roll gains came from `rollModel.ts` (`humanRollModes`, docs/research/new-rider/3.2/model.probe.ts). Work in
 * progress: with them the bars do not pass (docs/research/new-rider/3.2/README.md).
 */

import { WOBBLE } from './wobbleKnobs';

/** The active loops' delay, s (leg postural responses start at about 90–100 ms; Nashner 1977). */
export const BALANCE_DELAY = 0.1;
/** The muscles' lag behind the command, s (provisional; the design's). */
export const MOTOR_LAG = 0.05;
/**
 * The roll's gains (`AttachedRider.humanBank`, δ = K_ref θ_ref − G θ − G_r θ̇ on the delayed senses), from the roll model
 * (`rollModel.ts` `humanRollModes`; docs/research/new-rider/3.2/model.probe.ts) and the round-1 sweep in the probes:
 * - HUMAN_BANK_GAIN, rad of rest per rad of bank: 0. With the delay any gain on the angle rings at about 1 Hz (the
 *   model at the carve lab's turn, 1.3–1.6 times the rail), or a negative one if the turn is stronger (G ≈ 3 and more);
 * - HUMAN_BANK_RATE_GAIN, s: 0.1 (the model's best at the carve lab's turn; margins in the README);
 * - HUMAN_BANK_FORWARD, rad of rest per rad of lean asked: 0.1 (the lean as a feed-forward, the model's steady rest
 *   order of size; the swept 0.1–0.4 all fall in the held carves).
 * These do not pass the bars (README): the free roll grows at 1.2–1.9 Hz after a kick for every law tried.
 */
export const HUMAN_BANK_GAIN = 0;
export const HUMAN_BANK_RATE_GAIN = 0.1;
export const HUMAN_BANK_FORWARD = 0.1;
/**
 * The ankle across (toes and heels: the surfer stands side-on, so this is the human's own sagittal ankle), passive, at
 * once: N·m/rad and N·m·s/rad, the old rider's (the roll model's pick, about 1.4 m g h at 0.8 m). Measured intrinsic
 * ankle stiffness in standing is 0.44–0.93 m g h (Vlutters et al. 2015), 0.91 (Loram and Lakie 2002), 0.08–0.75 across
 * postures (Amiri and Kearney 2020): always under the toppling stiffness, so 800 is already above a braced human's.
 * Doubled (a braced 1,600 and 160, swept) it did not damp the free roll (README).
 */
export const HUMAN_ANKLE_STIFFNESS = 800;
export const HUMAN_ANKLE_DAMPING = 80;
/** The hip takes over past this share of the feet's reach (the design's order). */
export const HIP_SHARE = 0.8;
/**
 * `slowHips`: how far off the middle the feet can press on a slow board, m for each m/s through the water. A board that has slowed rolls away under the feet that press on its side: on recorded waves they get 0.07 cm
 * off the middle for each degree it rolls at 1.5 m/s, 0.11 at 2.5, 0.17 at 3.5, 0.26 at 4.5 and 0.34 at 5.5 (0.06 on the white up to 4 m/s), and the ankles roll it at most ANKLE_REST_RANGE, 14.3 degrees, against the
 * body: 1.0, 1.6, 2.4, 3.7 and 4.9 cm of the 13 their soles are wide (`docs/research/stability/slow-top/README.md`).
 */
export const SLOW_REACH = 0.01;
/** The knees lower past this share of the hip's range (the design's order). */
export const KNEE_SHARE = 0.7;
/** The hip rotor's inertia across, kg·m²: the trunk and head with the arms in (6), and with the arms out (10) [design, I]. */
export const SWING_INERTIA_SET = 6;
export const SWING_INERTIA_ARMS = 10;
/**
 * The rider's own yaw inertia (step 3.2b, the advisor's ruling 29f): the whole body about the vertical through its
 * centre of mass, kg·m², turning with the board through the planted feet (`AttachedRider.coupleYaw`), by the leg's depth
 * below the riding stance (tall 0, the pumping crouch 0.195, Compress 0.30 m), with the arms in the riding pose (the
 * hands about 0.45 m out along the board, `riderPosture.ts`). From de Leva's (1996) segment table for the male sample
 * (73.0 kg; J Biomech 29(9):1223–1230) posed in the game's stance, the feet 0.63 m apart
 * (docs/research/new-rider/3.2/inertia.probe.ts): tall 2.81, crouched 3.05, Compress 3.20. The arms out wide add up to
 * RIDER_YAW_ARMS_OUT (3.65 / 3.97 / 4.12); the arms in at the sides would give 2.15 / 2.48 / 2.62. Most of it is the
 * legs spread along the board (1.5–1.6) and the arms (0.9 in the pose). The method's check: standing straight with the
 * arms at the sides it gives 0.93, and 2.44 with them out level (×2.6; a skater "can more than double" it).
 */
export const RIDER_YAW_INERTIA: readonly (readonly [number, number])[] = [[0, 2.81], [0.195, 3.05], [0.3, 3.2]];
export const RIDER_YAW_ARMS_OUT = 0.85;

/** The rider's yaw inertia, kg·m², at a leg depth, m, below the riding stance, with the arms out by `arms` (0–1, `HumanBalance.arms`). */
export function riderYawInertia(depth: number, arms = 0): number {
  const table = RIDER_YAW_INERTIA;
  const d = Math.max(0, depth);
  let base = table[table.length - 1][1];
  for (let i = 1; i < table.length; i += 1) {
    if (d <= table[i][0]) {
      const [d0, i0] = table[i - 1];
      const [d1, i1] = table[i];
      base = i0 + ((i1 - i0) * (d - d0)) / (d1 - d0);
      break;
    }
  }
  return base + Math.max(0, Math.min(1, arms)) * RIDER_YAW_ARMS_OUT;
}
/** How fast the arms go out and come back, s (with the knees: the crouch's pace). */
export const ARMS_TIME = 0.15;
/** Once the trigger is gone, the knees come back up over this, s. */
export const KNEE_RETURN_TIME = 0.6;
/**
 * `?kneeEnd=release`: the knees come back over this, s, once Compress is let go (`KneeRelease`). At KNEE_RETURN_TIME the bend that the
 * balance asked for while the surfer was down keeps him from standing up between two presses of a pump.
 */
export const KNEE_RELEASE_TIME = 0.15;
/** How far Compress has to come up, or go down, to count as let go, or pressed: a finger that shakes on a held trigger is neither. */
export const KNEE_RELEASE_STEP = 0.1;

/**
 * **Compress let go, for the knees** (the `?kneeEnd=release` dev switch; `docs/research/stability/water-picture/BRIEF-4.md`, part C).
 * A mark follows how far it is held, by steps of KNEE_RELEASE_STEP: more than one under the mark it is let go, and KNEE_RETURN_TIME
 * starts (again); more than one over it, it is pressed, and that time ends at once. A trigger on its way up therefore counts as one release.
 */
export class KneeRelease {
  private mark = 0;
  /** What is left of the time after a release, s. */
  private left = 0;

  /** Not standing: the next stand begins with Compress not held. */
  reset(): void {
    this.mark = 0;
    this.left = 0;
  }

  /** A substep of `h` s with Compress held by `compress`, 0–1, as the player holds it: the time the knees come back over now, s. */
  step(h: number, compress: number): number {
    if (compress < this.mark - KNEE_RELEASE_STEP) {
      this.left = KNEE_RETURN_TIME;
      this.mark = compress;
    } else if (compress > this.mark + KNEE_RELEASE_STEP) {
      this.left = 0;
      this.mark = compress;
    }
    if (this.left <= 0) return KNEE_RETURN_TIME;
    this.left -= h;
    return KNEE_RELEASE_TIME;
  }
}
/** The knees go all the way down (the stance's travel) once the capture point is this far past the feet's edge, m; less, in proportion. */
export const KNEE_PAST_FULL = 0.15;
/**
 * **The capture point's validity condition** (step 3.2h, ruling 29l): the feet's own load, in body weights, under
 * which `capture` holds its last state instead of reading a new one.
 *
 * The capture point is a theorem about a body on a **fixed support under gravity** (Hof, Gazendam and Sinke 2005): the
 * body topples about the support's edge at ω₀ = √(g / h), so a centre of mass at x with velocity v just reaches upright
 * from the edge when x + v/ω₀ is at it. A board dropping away into the trough of a chop is neither fixed nor under a
 * constant g, and the test then says a fall has happened when nothing has: as the felt gravity goes to zero ω₀ falls to
 * its floor, and a drift of 0.5 m/s alone puts the capture point 0.67 m along the deck — twice the feet's reach — with
 * the rider perfectly balanced (step 3.2g's trace, `3.2/README.md` Part 7 §3).
 *
 * The condition is the load, because the test is a statement about the feet and **the feet's authority is bounded by
 * the load they carry**. The ankle can move the centre of pressure only inside a foot that bears weight, so the whole
 * foot's moment is at most the load times its half-length (about 0.1 m): at 0.2 body weights that is 0.2 × 716 N ×
 * 0.1 m ≈ 14 N·m, against the body's toppling stiffness m g h ≈ 645 N·m/rad — a correction of 1.3°. Below this load
 * the capture point is asking where the feet must be while the feet can do nothing, so it is read as the last valid
 * answer and not a new one; the posture backstops (the leg past its travel, the lean past its range, the flight time)
 * carry the window instead. The value is the same idea as the old rider's `BALANCE_LOAD` (0.1 body weights, below which
 * the centre of pressure "says nothing"), set a little higher because the chop's trough reaches 0.10 exactly.
 */
export const CAPTURE_LOAD = 0.2;

/** What a stance leaves the balance (design §2): the knees' travel left, m; the hip's range, rad; the arms free (1) or committed (0). */
export interface StanceRoom {
  kneeTravel: number;
  hipRange: number;
  arms: number;
}

/**
 * The design's stance room table, by the leg's depth below the riding stance, m (the crouch ladder: the riding stance
 * 0, the pumping crouch 0.195, Compress and Snap 0.3, the tube tuck 0.45), piecewise linear between them:
 *
 * | Stance | Depth | Knee travel left | Hip range | Arms |
 * |---|---|---|---|---|
 * | Tall (the riding stance) | 0 | 0.30 m | ±1.2 rad | free |
 * | Pumping crouch | 0.195 | 0.15 m | ±0.8 rad | free |
 * | Compress / Snap | 0.30 | 0.05 m | ±0.4 rad | committed |
 * | Tube tuck | 0.45 | 0 | ±0.3 rad | — |
 *
 * **`reach: 'keep'` (step 3.3h, the owner's ruling of 2026-11-16, opt-in and off by default).** The hip's range and
 * the arms are read at the **riding stance** (depth 0: ±1.2 rad, arms free) whatever the leg's depth is, while the
 * knees' travel stays the stance's own. The owner's words: *"Keep the reach in Compress — a deep crouch keeps its
 * arms and hip swing."*
 *
 * **What the table's own limits are, and what this overrides** (step 3.3h, the honesty requirement on the build):
 * - the hip's range is **not only a credit, it is a stop**: `AttachedRider.humanSwingStep` clamps the hip's actual
 *   lateral swing to it, so `reach: 'keep'` really does let the trunk swing to ±1.2 rad in a crouch rather than
 *   merely tell the fall test that it could. Step 3.2h measured the consequence of a larger range from the other
 *   side: with a hip **drive** on, *"the more range the rider has to throw, the more harm a pumped hip does"* (the
 *   tall stance's saved shove collapsed 1.89 → 0.62 where the crouch's rose), and step 3.2z measured that the hip's
 *   correction and the fall test's own reserve are **the same budget** — `reachAcross` is credited on the range
 *   *remaining*, so a rider who has spent the range to slow his weight is credited with nothing left to catch it.
 * - the arms are a **rotor**, not a decoration: `arms` raises `swingInertia` 6 → 10 kg·m² and `riderYawInertia` by
 *   RIDER_YAW_ARMS_OUT, so free arms in a crouch buy reach and cost the board's yaw agility, both really.
 * - the design's own bar it crosses is `design.md` §3.2's *"push recovery on a 7 m/s glide is ordered tall > crouch >
 *   Compress"*, which is why the tall stance has the larger range at all. That bar and `design.md` §3.3's *"the order
 *   tall < crouch < Compress"* for the lateral g at the fall have always pulled opposite ways, and step 3.3g measured
 *   the trade: the crouch wins the moment bar by 1.3–1.7× and loses the catching reach by 1.4–2.2×. The owner has
 *   ruled which side to keep, so the switch exists; it is **opt-in** because the ordering bar is the design's and
 *   only the owner can retire it.
 */
export function stanceRoom(depth: number, reach?: 'keep'): StanceRoom {
  const d = Math.max(0, depth);
  const at = (a: number, b: number, from: number, to: number) => a + ((b - a) * (d - from)) / (to - from);
  const room = d <= 0.195
    ? { kneeTravel: at(0.3, 0.15, 0, 0.195), hipRange: at(1.2, 0.8, 0, 0.195), arms: 1 }
    : d <= 0.3
      ? { kneeTravel: at(0.15, 0.05, 0.195, 0.3), hipRange: at(0.8, 0.4, 0.195, 0.3), arms: at(1, 0, 0.195, 0.3) }
      : { kneeTravel: Math.max(0, at(0.05, 0, 0.3, 0.45)), hipRange: Math.max(0.3, at(0.4, 0.3, 0.3, 0.45)), arms: 0 };
  if (reach === 'keep') {
    room.hipRange = 1.2;
    room.arms = 1;
  }
  return room;
}

/** A time-stamped ring of channels: written now, read `delay` ago (interpolated; before the first sample, the first). */
export class DelayLine {
  private times: Float64Array;
  private values: Float64Array;
  private head = 0;
  private count = 0;

  constructor(private readonly channels: number, private readonly span: number, capacity = 256) {
    this.times = new Float64Array(capacity);
    this.values = new Float64Array(capacity * channels);
  }

  reset(): void {
    this.head = 0;
    this.count = 0;
  }

  get empty(): boolean {
    return this.count === 0;
  }

  /** Record `values` at time `t`, dropping samples older than the span needs (keeping one before it). */
  push(t: number, ...values: number[]): void {
    let capacity = this.times.length;
    while (this.count >= 2 && this.times[(this.head + 1) % capacity] <= t - this.span) {
      this.head = (this.head + 1) % capacity;
      this.count -= 1;
    }
    if (this.count === capacity) {
      const times = new Float64Array(capacity * 2);
      const store = new Float64Array(capacity * 2 * this.channels);
      for (let i = 0; i < capacity; i += 1) {
        const from = (this.head + i) % capacity;
        times[i] = this.times[from];
        for (let c = 0; c < this.channels; c += 1) store[i * this.channels + c] = this.values[from * this.channels + c];
      }
      this.times = times;
      this.values = store;
      this.head = 0;
      capacity *= 2;
    }
    const at = (this.head + this.count) % capacity;
    this.times[at] = t;
    for (let c = 0; c < this.channels; c += 1) this.values[at * this.channels + c] = values[c] ?? 0;
    this.count += 1;
  }

  /** Channel `channel` at time `t`. */
  at(t: number, channel: number): number {
    const capacity = this.times.length;
    const n = this.channels;
    const first = this.head;
    if (this.count === 0) return 0;
    if (t <= this.times[first]) return this.values[first * n + channel];
    for (let i = 1; i < this.count; i += 1) {
      const b = (first + i) % capacity;
      if (this.times[b] >= t) {
        const a = (first + i - 1) % capacity;
        const span = this.times[b] - this.times[a];
        const va = this.values[a * n + channel];
        return span > 0 ? va + ((t - this.times[a]) / span) * (this.values[b * n + channel] - va) : this.values[b * n + channel];
      }
    }
    return this.values[((first + this.count - 1) % capacity) * n + channel];
  }
}

/** The channels the senses write (`HumanBalance.sense`). */
const BANK = 0;
const BANK_RATE = 1;
const CAPTURE_OUT = 2;
const CAPTURE_ACROSS = 3;
const CAPTURE_HIP = 4;

/** The capture point against the feet, from `HumanBalance.capture`. */
export interface CaptureState {
  /** The capture point from the feet's middle across and along the deck, m (board +x, +z). */
  across: number;
  along: number;
  /** How far past the feet's edge it is, m (0 inside). */
  past: number;
  /** How far past the feet's edge it is **across**, m, signed with the side it is past (board +x); 0 while inside (step 3.2i). */
  pastAcross: number;
  /**
   * How far past **HIP_SHARE of the feet's half-width across** it is, m, signed with that side (board +x); 0 inside
   * (step 3.2x). This is the hip's own trigger: the design's order of the moves is "the ankle first, within the feet;
   * **the hip once the feet's pressure passes HIP_SHARE of their reach**" (Horak and Nashner 1986, this file's header),
   * and the capture point against the feet's half-width is that pressure demand — where the feet would have to push
   * from to stop the body. Measured in step 3.2w: the hip was instead fed the ankle's own *command angle* past
   * HIP_SHARE of ANKLE_REST_RANGE, a different quantity, which the predictor never reached, so the hip delivered
   * 0–8 N·m in twelve trim falls (`3.2/README.md` Part 21 §2).
   */
  hipPast: number;
  /** The centre of mass itself past the feet's edge (projected along the felt vertical). */
  weightPast: boolean;
  /** What the room still left can catch past the edge, m (the way it is past), and whether it is past by more. */
  reach: number;
  beyond: boolean;
  /** The capture point's margin, 0–1: 1 at the feet's middle, 0 at the edge plus the room's reach. */
  margin: number;
  /**
   * The edge the margin is nearest to running out at, for the balance bar's tick (a readout, never read back): the
   * smaller of the margin across and along decides the axis (across on a tie); across, the sign of `across` names the
   * side ('left' is the board's +x rail, `RideInput.steer` +1), along, the sign of `along` names 'nose' (+z) or 'tail'.
   */
  toward: 'left' | 'right' | 'nose' | 'tail';
  /** ω₀, 1/s, and the centre of mass's height over the feet along the felt vertical, m. */
  omega: number;
  height: number;
  /** The centre of mass's own place across the felt vertical, m, and its speed across it, m/s (board +x), and the felt vertical's tilt toward +x, rad: for probes. */
  pointAcross: number;
  speedAcross: number;
  tiltAcross: number;
  /**
   * **The lean a turn demands, and the lean the body holds** (step 3.3g), both reports, neither read by the game:
   * - `offsetAcross` is the centre of mass's own place across the board from the feet's middle, m (board +x) — `offset.x`
   *   as it comes in, which is the body's achieved lean about the feet;
   * - `feltAcross` is the felt vertical's own across component, unit (board +x), which points toward the **inside** of
   *   the turn (the apparent up in a banked turn leans inward), so `height × feltAcross` is the across offset the body
   *   would have to hold for `pointAcross` to be zero: **the demand**.
   *
   * Their difference is `pointAcross` itself (`px = offset.x − height · nx`), so the two say which of the two terms the
   * balance's own margin is made of, and the probe does not have to re-derive `nx` from `tiltAcross` with `nz` unknown.
   */
  offsetAcross: number;
  feltAcross: number;
}

/** The new surfer's human balance: the delay line, the roll loop's rest, the order of the moves, the capture point and the reserve. */
export class HumanBalance {
  // Step 3.6d's diagnostic knob (`wobbleKnobs.ts`, `captureDelay`; −1 by default, read by no address): the span kept
  // long enough for the line read that many ticks (1/60 s) late. At −1 the shipped span.
  private readonly line = new DelayLine(5, WOBBLE.captureDelay < 0 ? BALANCE_DELAY + 0.02 : Math.max(BALANCE_DELAY, WOBBLE.captureDelay / 60) + 0.02);
  private clock = 0;
  /** The roll's lagged ankle rest, rad; the body's bank the latest substep (NaN before the first), rad. */
  rollRest = Number.NaN;
  private lastBank = Number.NaN;
  /** The body's own bank rate, rad/s (the vestibular sense), the latest substep. */
  bankRate = 0;
  /** The hip's share of the roll's command now (what it asks past HIP_SHARE of the feet's reach), rad of rest. */
  hipDemand = 0;
  /** The knees' drop asked by the balance, 0–1 of the stance's travel left, and the arms out, 0–1. */
  knees = 0;
  arms = 0;
  /** Why the knees are going down now: the hip near its range, or the capture point off the feet. */
  kneeCause: 'none' | 'hip' | 'capture' = 'none';
  /** The latest capture point (`capture`). */
  readonly state: CaptureState = { across: 0, along: 0, past: 0, pastAcross: 0, hipPast: 0, weightPast: false, reach: 0, beyond: false, margin: 1, toward: 'left', omega: 0, height: 0, pointAcross: 0, speedAcross: 0, tiltAcross: 0, offsetAcross: 0, feltAcross: 0 };
  /** The time the capture point last left the feet (NaN while inside), on the balance's clock, s. */
  leftFeetAt = Number.NaN;
  /** Whether `capture` is holding its last state because the feet are light (CAPTURE_LOAD): the validity condition, step 3.2h. */
  frozen = false;
  /** `slowHips`: how far off the middle the feet can press now, m, where that is less than their half-width, and how much of the hips' own trigger holds, 0 to 1. The surfer sets both on each tick; without it they stay as here. */
  hipReach = Number.POSITIVE_INFINITY;
  hipOwn = 1;
  /** How long the feet have been light without a break, s, and the longest such window since the mount (a report). */
  lightFor = 0;
  lightLongest = 0;
  /** The balance's own clock, s. */
  get time(): number {
    return this.clock;
  }

  /** A new mount, or not standing free: nothing sensed, no move under way. */
  reset(): void {
    this.line.reset();
    this.rollRest = Number.NaN;
    this.lastBank = Number.NaN;
    this.bankRate = 0;
    this.hipDemand = 0;
    this.knees = 0;
    this.arms = 0;
    this.kneeCause = 'none';
    this.leftFeetAt = Number.NaN;
    this.frozen = false;
    this.lightFor = 0;
    this.lightLongest = 0;
    this.state.margin = 1;
    this.state.past = 0;
    this.state.pastAcross = 0;
    this.state.hipPast = 0;
    this.state.weightPast = false;
    this.state.beyond = false;
    this.state.offsetAcross = 0;
    this.state.feltAcross = 0;
  }

  /**
   * One substep's senses, written to the delay line: the body's own bank, rad from the vertical (the vestibular sense;
   * its rate the bank's change since the latest substep), and how far the capture point is past the feet's edge, m.
   * Returns the vestibular bank rate, rad/s.
   */
  sense(h: number, bank: number): number {
    this.clock += h;
    this.bankRate = Number.isNaN(this.lastBank) ? 0 : (bank - this.lastBank) / h;
    this.lastBank = bank;
    this.line.push(this.clock, bank, this.bankRate, this.state.past, this.state.pastAcross, this.state.hipPast);
    return this.bankRate;
  }

  /**
   * The time the line is read at: BALANCE_DELAY ago. Step 3.6d's diagnostic knob (`wobbleKnobs.ts`, `captureDelay`; −1
   * by default, read by no address) reads it that many ticks (1/60 s) ago instead; at −1 the shipped expression.
   */
  private sensedAt(): number {
    return WOBBLE.captureDelay < 0 ? this.clock - BALANCE_DELAY : this.clock - WOBBLE.captureDelay / 60;
  }

  /** The body's own bank, rad, and its rate, rad/s, as sensed BALANCE_DELAY ago. */
  sensedBank(): number {
    return this.line.at(this.sensedAt(), BANK);
  }

  sensedBankRate(): number {
    return this.line.at(this.sensedAt(), BANK_RATE);
  }

  /**
   * The muscles' lag on the roll's command: `command` followed through MOTOR_LAG, from its first value. Returns the
   * rest, rad.
   *
   * `rate` is the most the rest can travel, rad/s: the ankle's own slew bound (step 3.2x). **It defaults to Infinity —
   * no bound — which is what the shipped model has, and 3.2x measured a bound and did not keep it.** Nothing unpaired
   * is at stake either way: the rest is a set-point and the torque it produces is still the ankle's own spring, with
   * its reaction on the board. What is at stake is speed. A rest is a position command through an 800 N·m/rad spring,
   * so an unbounded rest moves as fast as the command does: 3.2w's gain-3 cell ran it 0.29 rad in 0.2 s (1.45 rad/s)
   * and threw the centre of mass across at 1.44 m/s, which a human ankle would not. Bounding it at 1.5 rad/s halves
   * that cell's peak ankle torque and leaves its falls where they were, so the bound is honest and buys nothing
   * measured: see ANKLE_REST_RATE in `AttachedRider.ts` and `3.2/README.md` Part 22 §4.
   */
  lagRest(h: number, command: number, rate = Number.POSITIVE_INFINITY): number {
    if (Number.isNaN(this.rollRest)) this.rollRest = command;
    else {
      const step = (command - this.rollRest) * (1 - Math.exp(-h / MOTOR_LAG));
      const most = rate * h;
      this.rollRest += Math.max(-most, Math.min(most, step));
    }
    return this.rollRest;
  }

  /** `lying: 'body'`: the ankles take over from the hands with the muscles as they already are: the rest that gives the torque carried now, from which `lagRest` goes on. */
  startRest(rest: number): void {
    this.rollRest = rest;
  }

  /** How far past the feet's edge the capture point was BALANCE_DELAY ago, m (0 inside). */
  get sensedCapturePast(): number {
    return this.line.at(this.sensedAt(), CAPTURE_OUT);
  }

  /**
   * How far past the feet's edge **across** the capture point was BALANCE_DELAY ago, m, signed with the side it is past
   * (0 inside). Built in step 3.2i for the hip to answer, as the knees and the arms already answer `sensedCapturePast`;
   * the hip is not wired to **this** signal, because driving the swing rotor from the point past the feet's own edge
   * was measured in 3.2i and it fails (`3.2/README.md` Part 9 §2): by the edge it is already late. Step 3.2x wires the
   * hip to `sensedCaptureHip` instead, which fires at HIP_SHARE of the half-width — inside the feet, which is where
   * the design's order of the moves puts it. Nothing in the game reads this one; the probes do.
   */
  get sensedCaptureAcross(): number {
    return this.line.at(this.sensedAt(), CAPTURE_ACROSS);
  }

  /**
   * **The hip's own trigger** (step 3.2x): how far past HIP_SHARE of the feet's half-width across the capture point
   * was BALANCE_DELAY ago, m, signed with that side (board +x; 0 inside). See `CaptureState.hipPast`.
   */
  get sensedCaptureHip(): number {
    return this.line.at(this.sensedAt(), CAPTURE_HIP);
  }

  /**
   * The knees and arms (the design's steps 3 and 4): lower once the hip has used KNEE_SHARE of its `range` (`hipAngle`,
   * rad: how far past it, over the rest of the range), or the capture point was off the feet (how far past their edge,
   * over KNEE_PAST_FULL), as sensed BALANCE_DELAY ago; in proportion, through the motor lag, as far as the stance's
   * travel. The arms go out with them. With neither, both come back over `back` s (KNEE_RETURN_TIME) and ARMS_TIME.
   */
  strategies(h: number, hipAngle: number, room: StanceRoom, back = KNEE_RETURN_TIME): void {
    const hip = room.hipRange > 0 ? Math.max(0, Math.min(1, (Math.abs(hipAngle) / room.hipRange - KNEE_SHARE) / (1 - KNEE_SHARE))) : 0;
    const capture = Math.max(0, Math.min(1, this.sensedCapturePast / KNEE_PAST_FULL));
    this.kneeCause = capture > 0 && capture >= hip ? 'capture' : hip > 0 ? 'hip' : 'none';
    const asked = room.kneeTravel > 0 ? Math.max(hip, capture) : 0;
    this.knees += (asked - this.knees) * (1 - Math.exp(-h / (asked > this.knees ? MOTOR_LAG : back)));
    const arms = Math.max(hip, capture) > 0 ? room.arms : 0;
    this.arms += (arms - this.arms) * (1 - Math.exp(-h / ARMS_TIME));
  }

  /** The hip rotor's inertia across with the arms as they are, kg·m². */
  get swingInertia(): number {
    return SWING_INERTIA_SET + this.arms * (SWING_INERTIA_ARMS - SWING_INERTIA_SET);
  }

  /**
   * The capture point (Hof et al. 2005) against the feet. `offset` is the centre of mass from the feet's middle and
   * `velocity` its velocity relative to the feet there, m and m/s in the board's frame (x across, y up, z along);
   * `felt` the felt vertical there (the feet's specific force, m/s², board frame); `halfAcross` the feet's half-width
   * across, and `alongFront` / `alongBack` their reach from the middle toward the nose and the tail, m; `reachAcross`
   * and `reachAlong` what the room left can still catch past the edge each way, m.
   *
   * `load` is the feet's own load this substep, in body weights, and `h` the substep, s: **the validity condition**
   * (CAPTURE_LOAD, step 3.2h). Under it the state is held exactly as it was — the margin, how far past the feet the
   * point is, whether it is beyond the room, and the time it left the feet — so the test can neither call a fall nor
   * clear one while the feet carry nothing. Nothing is remembered about the light window: on the way back into load the
   * test resumes at once, from the state the body is then in, which is as it should be, since a rider that goes light
   * and comes down with its weight off its feet does fall, and that is the first loaded substep's own reading. What the
   * freeze costs is only a fall called *during* the light window, where the feet could neither have caused it nor
   * saved it; the posture backstops and the flight time still carry that window.
   */
  capture(offset: { x: number; y: number; z: number }, velocity: { x: number; y: number; z: number }, felt: { x: number; y: number; z: number },
    halfAcross: number, alongFront: number, alongBack: number, reachAcross: number, reachAlong: number, load = 1, h = 0): CaptureState {
    const s = this.state;
    this.frozen = load < CAPTURE_LOAD;
    if (this.frozen) {
      this.lightFor += h;
      this.lightLongest = Math.max(this.lightLongest, this.lightFor);
      return s;
    }
    this.lightFor = 0;
    const g = Math.hypot(felt.x, felt.y, felt.z);
    const nx = g > 1e-6 ? felt.x / g : 0;
    const ny = g > 1e-6 ? felt.y / g : 1;
    const nz = g > 1e-6 ? felt.z / g : 0;
    const height = Math.max(0.2, offset.x * nx + offset.y * ny + offset.z * nz);
    const omega = Math.sqrt(Math.max(0.5, g) / height);
    // Across the felt vertical, then onto the deck along it (the point under the centre of mass where the push line meets the deck).
    const along = velocity.x * nx + velocity.y * ny + velocity.z * nz;
    const px = offset.x - height * nx;
    const pz = offset.z - height * nz;
    const vx = velocity.x - along * nx;
    const vz = velocity.z - along * nz;
    s.across = px + vx / omega;
    s.pointAcross = px;
    s.speedAcross = vx;
    s.tiltAcross = Math.atan2(nx, ny);
    // The two reports of step 3.3g: the body's achieved lean about the feet, and the felt vertical the demand is read on.
    s.offsetAcross = offset.x;
    s.feltAcross = nx;
    s.along = pz + vz / omega;
    s.height = height;
    s.omega = omega;
    const pastX = Math.max(0, Math.abs(s.across) - halfAcross);
    const pastZ = Math.max(0, s.along - alongFront, -s.along - alongBack);
    s.past = Math.max(pastX, pastZ);
    // Across, with the side it is past (step 3.2i; `sensedCaptureAcross`).
    s.pastAcross = pastX > 0 ? Math.sign(s.across) * pastX : 0;
    // The hip's trigger: past HIP_SHARE of the half-width, which is inside the feet (step 3.2x; `sensedCaptureHip`).
    const hipEdge = HIP_SHARE * Math.min(halfAcross, this.hipReach);
    s.hipPast = Math.abs(s.across) > hipEdge ? this.hipOwn * Math.sign(s.across) * (Math.abs(s.across) - hipEdge) : 0;
    // Unrecoverable once past the edge by more than the reach that way.
    s.beyond = pastX > reachAcross || pastZ > reachAlong;
    s.reach = pastX >= pastZ ? reachAcross : reachAlong;
    s.weightPast = Math.abs(px) > halfAcross || pz > alongFront || -pz > alongBack;
    // The margin across (the feet's narrow way) and along, each over its edge plus the reach.
    const marginX = 1 - Math.abs(s.across) / (halfAcross + reachAcross);
    const marginZ = s.along >= 0 ? 1 - s.along / (alongFront + reachAlong) : 1 - -s.along / (alongBack + reachAlong);
    s.margin = Math.max(0, Math.min(1, marginX, marginZ));
    s.toward = marginX <= marginZ ? (s.across >= 0 ? 'left' : 'right') : (s.along >= 0 ? 'nose' : 'tail');
    if (s.past > 0) {
      if (Number.isNaN(this.leftFeetAt)) this.leftFeetAt = this.clock;
    } else {
      this.leftFeetAt = Number.NaN;
    }
    return s;
  }

  /** Whether the weight has passed the feet beyond recovery: the capture point past the edge by more than the room's reach, and the centre of mass past the edge. */
  get fallen(): boolean {
    return this.state.beyond && this.state.weightPast;
  }
}

/**
 * What a rotor of `inertia`, kg·m², driven at up to `torque`, N·m, can still give the body before it reaches its
 * range, `left` rad away (accelerating all the way, then stopped at its end): an angular impulse √(2 I τ left), N·m·s.
 */
export function rotorImpulse(inertia: number, torque: number, left: number): number {
  return Math.sqrt(2 * inertia * torque * Math.max(0, left));
}

/**
 * What the same rotor can deliver **inside a horizon** of `horizon` s (step 3.2i, ruling 29m): driven at `torque` it
 * gives τ t, so over the horizon at most τ · horizon, and it can never give more than `rotorImpulse` allows before it
 * reaches its range. The angular impulse is the smaller of the two, N·m·s.
 *
 * `rotorImpulse` alone credits the rotor's whole remaining range as if it could be spent at once: at the hip's 10 kg·m²
 * and 200 N·m, 1.2 rad of range is √(2 · 10 · 200 · 1.2) = 69 N·m·s, which would take √(2 I left / τ) = 0.35 s, against
 * the capture point's own horizon of 1/ω₀ ≈ 0.3 s. So the fall test believed in a save the body could not make in the
 * time it had, and the horizon is the honest bound on it.
 *
 * **It is not wired into the fall test today** (step 3.2i, measured): with the arms in, the hip's inertia is 6 kg·m²
 * and the cap does not bind, so it buys nothing on the chop; under a shove it binds hard and costs the push bar 44 % of
 * its saved shove, because ω₀ is read from a felt gravity the impulse itself inflates to 13–19 m/s². The formula is
 * right and the horizon it is given is not, so it waits for a horizon that does not come from the felt gravity
 * (`3.2/README.md` Part 9 §3).
 */
export function rotorReach(inertia: number, torque: number, left: number, horizon: number): number {
  return Math.min(torque * Math.max(0, horizon), rotorImpulse(inertia, torque, left));
}
