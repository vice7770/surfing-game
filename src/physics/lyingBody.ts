import { Quaternion, Vector3 } from 'three';

/**
 * **The surfer's own body while they lie, get up and lie down again** (`?lying=body`; `docs/research/stability/lying-body/DESIGN.md`).
 *
 * As the game ships, the body in these phases is one stiff piece with the board: the solve carries it, a cap lets it tear off, and it is then
 * put back in one step. Here it is a body of its own from the paddle to the stand: its place, its turn and both their speeds are its own, and
 * the board and it only push on each other, through one contact on the deck (`BodyHold`) that gives as flesh, arms and legs give and is as
 * strong as they are. A body that slips stays where it slipped to and is pulled back by force; nothing is ever placed.
 *
 * What the player and the surfer want (the posture, its timing, the hips' levelling) says where the body should be on the board (`AttachedRider`);
 * this file is what gets it there.
 */

/** Lying, the body bounces on its flesh at about this, Hz (people lying down: 7.3 to 10.4), and settles at this share of critical. */
export const FLESH = { frequency: 8, damping: 0.5 };
/** Up on the arms or the legs it gives as the standing surfer's knees do: `KNEE_STIFFNESS`, and `RIDER_LEG.axialDamping`. */
export const LIMBS = { stiffness: 20_000, damping: 0.35 };
/** Hands and feet hold the body's tilt over them at this, Hz, at this share of critical; the feet alone at the second. */
export const TILT = { hands: 3, feet: 1.6, damping: 0.7 };
/** Hands, hips and feet do not slide while they grip: how stiffly, Hz. */
export const GRIP_FREQUENCY = 6;
/** Lying, the flesh under the body reaches this far each way from its middle, m: along the board and across it (a flat bed's radius of gyration). */
export const BED = { along: 0.35, across: 0.1 };
/** Slipped off its place, the body is pulled back no harder than for this much of a slip, m: it comes back, it isn't snatched. */
export const PULL_BACK = 0.03;
/** The flesh takes over from the arms, or lets go to them, over this, s. */
export const FLESH_TIME = 0.08;
/** The body's twist on the deck is held by the grip at this arm, m. */
export const TWIST_ARM = 0.3;
/** How long lying down again takes from a body's middle `height` m over the deck: 0.6 s from a low riding crouch (0.50 m), as in the clip, and at no greater push from higher up (0.83 s from standing tall). */
export const lieDownTime = (height: number): number => 0.6 * Math.sqrt(Math.min(2.2, Math.max(1, (height - 0.123) / 0.38)));
/** A landing that no push came before (a ride set down there): the hands stay on the deck this long into it, s, and let go over the second. Getting up goes by `HANDS_FREE`. */
export const HANDS_OFF = { from: 0.28, over: 0.08 };
/** Lying down again, the hands reach the deck after this share of the time and take hold over the second. */
export const HANDS_DOWN = { from: 0.28, over: 0.15 };
/** What a part was doing as a movement began dies out over this, s. */
export const CARRY_TIME = 0.4;

/** A movement that starts at speed 1 and place 0 and ends at rest at 0, over s = 0 to 1, with no kink at either end. */
export const carried = (s: number): number => (s >= 1 ? 0 : s - s * s * s * (6 - s * (8 - 3 * s)));
export const carriedRate = (s: number): number => (s >= 1 ? 0 : 1 - s * s * (18 - s * (32 - 15 * s)));

/** A way from one posture to another: each part's three rows, how many pieces they have, and the share of the time the hands and the rest take onto it from where they were. */
export interface WayPath { rows: readonly (readonly (readonly number[])[])[]; pieces: number; hands: number; rest: number }
/**
 * **The way up**, one path from lying to a low crouch with both hands still on the board, with the moments of the surfers in the clips: both hands on the rails by the lower ribs 0.25 s after the pop;
 * the arms straight at 0.5 s with the hips still down; the hips up, the back foot under them at 0.78 s and the front foot at 0.88 s; the crouch at RISE_TIME. Each part's middle: across (toward its own
 * side), over the deck and along the board (toward the nose), m, as the values of a cubic B-spline 0.12 s apart, the first and the last standing for three each. Between the moments it is the path that
 * asks the least push of the board: 0.77 to 1.14 of the weight and 1.0 m/s² along it (the two older pieces, lying to push-up to landing: 0.52 to 1.46 and 3.8), worked out by
 * `docs/research/stability/lying-body/tools/rise.mjs`. The weight ends 5 cm ahead of the feet's middle, 0.475 m up, without the older push's 30 cm trip forward and back.
 */
export const RISE: WayPath = {
  pieces: 9, hands: 0.25 / 1.08, rest: 0.5 / 1.08,
  rows: [
    // The pelvis.
    [[], [0.1, 0.08, 0.08, 0.152, 0.299, 0.42, 0.46, 0.46], [-0.52, -0.518, -0.504, -0.497, -0.502, -0.502, -0.483, -0.46]],
    // The torso.
    [[], [0.18, 0.219, 0.282, 0.342, 0.398, 0.471, 0.557, 0.62], [-0.08, -0.068, -0.043, -0.044, -0.088, -0.152, -0.198, -0.21]],
    // The head.
    [[], [0.32, 0.396, 0.513, 0.61, 0.67, 0.731, 0.804, 0.86], [0.25, 0.24, 0.224, 0.182, 0.115, 0.055, 0.028, 0.03]],
    // The front arm.
    [[0.28, 0.222, 0.203, 0.211, 0.21, 0.21, 0.213, 0.2], [0.05, 0.116, 0.188, 0.217, 0.213, 0.237, 0.301, 0.36], [-0.1, -0.004, 0.033, 0.021, 0.016, 0.005, -0.002, 0]],
    // The back arm.
    [[0.28, 0.222, 0.203, 0.211, 0.21, 0.21, 0.213, 0.2], [0.05, 0.116, 0.188, 0.217, 0.213, 0.237, 0.301, 0.36], [-0.1, -0.004, 0.033, 0.021, 0.016, 0.005, -0.002, 0]],
    // The front leg.
    [[0.08, 0.081, 0.081, 0.065, 0.036, 0.01, -0.002, 0], [0.05, 0.048, 0.049, 0.077, 0.123, 0.171, 0.208, 0.22], [-1.05, -1.058, -1.064, -0.932, -0.639, -0.304, -0.084, -0.045]],
    // The back leg.
    [[0.08, 0.081, 0.081, 0.065, 0.036, 0.01, -0.002, 0], [0.05, 0.046, 0.051, 0.096, 0.158, 0.205, 0.222, 0.22], [-1.05, -1.059, -1.052, -0.947, -0.766, -0.605, -0.544, -0.555]],
  ],
};
/**
 * **The way down again**, as in the clip: one hand on the rail and the other a tenth of a second later, the squat, the legs back from under the body, the chest down last. 0.6 s from a low riding crouch,
 * longer from higher up (`lieDownTime`); 0.25 to 1.7 of the weight on the deck.
 */
export const DOWN: WayPath = {
  pieces: 8, hands: 0.35, rest: 0.85,
  rows: [
    // The pelvis.
    [[], [0.42, 0.386, 0.327, 0.255, 0.184, 0.129, 0.1], [-0.36, -0.396, -0.455, -0.505, -0.526, -0.525, -0.52]],
    // The torso.
    [[], [0.64, 0.606, 0.538, 0.441, 0.331, 0.234, 0.18], [-0.24, -0.25, -0.251, -0.224, -0.168, -0.111, -0.08]],
    // The head.
    [[], [0.93, 0.876, 0.771, 0.631, 0.489, 0.377, 0.32], [-0.12, -0.112, -0.076, 0.002, 0.107, 0.202, 0.25]],
    // The front arm.
    [[0.1, 0.16, 0.215, 0.225, 0.223, 0.246, 0.28], [0.55, 0.433, 0.286, 0.19, 0.14, 0.094, 0.05], [0.05, 0.033, 0.021, 0.026, 0.02, -0.033, -0.1]],
    // The back arm.
    [[0.1, 0.16, 0.215, 0.225, 0.223, 0.246, 0.28], [0.55, 0.46, 0.324, 0.213, 0.145, 0.092, 0.05], [-0.4, -0.273, -0.087, 0.035, 0.044, -0.026, -0.1]],
    // The front leg.
    [[0, 0.007, 0.021, 0.04, 0.059, 0.073, 0.08], [0.22, 0.203, 0.176, 0.141, 0.103, 0.07, 0.05], [-0.045, -0.02, -0.058, -0.252, -0.572, -0.883, -1.05]],
    // The back leg.
    [[0, 0.007, 0.021, 0.04, 0.059, 0.073, 0.08], [0.22, 0.203, 0.176, 0.141, 0.103, 0.07, 0.05], [-0.555, -0.541, -0.552, -0.641, -0.803, -0.964, -1.05]],
  ],
};
/** The minimum-jerk path from 0 to 1 and its rate (as `AttachedRider`'s). */
const minimumJerk = (s: number): number => s * s * s * (10 - s * (15 - 6 * s));
const minimumJerkRate = (s: number): number => 30 * s * s * (1 - s) * (1 - s);
/** How long the path takes, s. The pop-up's own clock (the push and the landing, 1.20 s) is when the surfer stands at the latest. */
export const RISE_TIME = 1.08;
/**
 * The hands let go, and the balance on the feet begins, once the body is at rest over them: from `after` s after the pop, heading (its place plus its speed over sqrt(g / height), against the push it feels)
 * less than `side` m off the middle across and between `back` and `front` m of the feet's middle along the board, and moving less than `rise` m/s up or down on the deck. At the end of the pop-up's own clock (1.20 s) at the latest.
 */
export const HANDS_FREE = { after: 1.12, side: 0.03, back: -0.17, front: 0.21, rise: 0.05 };
/** How long after the hands let go the drawing is still told of the way up (`AttachedRider.ownRiseAt`), s: as long as the drawn front knee takes back to the stand's own place (`OWN.frontKnee`). */
export const RISE_TOLD = 1.25;
/**
 * Getting up, the trunk aims at level across, in space, from `over` s after the pop on, not at the deck: the hands and then the feet press the board flat under a body that stays where it is. Rolling
 * with the deck, the body took the board's roll with it into the landing (16 degrees and 2 rad/s, on a wave), more than the feet can stop.
 */
export const LEVEL = { over: 0.3 };
/** The trunk's level is held in space from `whole` g felt under the board on, and not at all under `none`: in the air the board alone would be turned against it. */
export const WEIGHTLESS = { whole: 0.5, none: 0.1 };
/**
 * Paddling, what rolls the board; no rule names its roll.
 * - The arms' weight: each arm's middle is `middle` of the way from its shoulder (`shoulderX`, `shoulderY` over the deck, `shoulderZ`, m) to the stroke's hand; `arms` and `swing` (what their swinging takes
 *   from the trunk) are shares, for the measurements.
 * - The shoulders: the body turns by `turn`, rad, to the pulling arm's side, `late` of a cycle after the middle of its pull. The upper half alone does it, and against the board that rolls the other
 *   way it is the clips' 10 to 15 degrees. The head goes 3 cm to that side with it.
 * - The body aims at level across in space by `level`; the rest of it lies on the deck and goes with it.
 * - The hips level the board at `hipsHold` of the stiff body's gain: at the full gain they come late in the cruise's slow beat and build the roll up by themselves.
 * - The hand pushes `hand` of the stiff body's while cruising (full in a sprint, on a wave or against one): without the roll to the side that brakes, the full push cruised 15 % faster.
 * On a face or in white water the paddler keeps the board flat, as today, and holds it against the arms too: there all of this goes, fast (`face`, 1/s: the
 *   wave is seen coming), and comes back slower (`back`, 1/s).
 * All of it comes and goes with paddling at `pace`, 1/s, critically damped. Turning on the spot with one arm has none of it.
 */
export const PADDLE = { arms: 1, middle: 0.45, swing: 1, level: 0.2, turn: (6 * Math.PI) / 180, late: 0.27, pace: 8, face: 25, back: 4, rule: 0, hipsHold: 0.5, hand: 0.47, shoulderX: 0.19, shoulderY: 0.18, shoulderZ: 0.05 };
/**
 * **The stroke after the clips** (step 3; `on` 0: today's stroke, 1: this one, paddling only; turning on the spot keeps today's). From reads of two paddlers from the side and under water: one arm's cycle
 * takes `cycle` s cruising and `fast` s sprinting or as a wave picks the board up, `wet` of it in the water. The hand goes in `reach` m ahead of the board's middle, ahead of the head, with the arm nearly
 * straight, sinks while it takes hold, is `depth` m under the deck as it passes the shoulder, where it moves fastest, and comes out at the hip (`hip`). Over the water it goes `wide` m further out and
 * as high as it was deep for its share of the time, so it goes in and comes out without a jerk.
 * - `area`: the pulling arm's drag area with its coefficient, m2: 0.066 is the hand and forearm, 0.12 the whole arm; `limit` and `fastLimit`: the most one arm pulls, body weights, cruising and sprinting.
 * - `steer`: how much harder the outer arm pulls, and less the inner one, with the stick over.
 * - The shoulders' turn and its moment (as `PADDLE.turn` and `late`), cruising and sprinting.
 */
export const STROKE = { on: 0, cycle: 1.35, fast: 0.78, wet: 0.6, reach: 0.78, hip: -0.5, depth: 0.4, wide: 0.15, area: 0.105, limit: 0.25, fastLimit: 0.23, steer: 0.9, turn: (4.5 * Math.PI) / 180, late: 0.27, fastTurn: (8.6 * Math.PI) / 180, fastLate: 0.09 };
/**
 * The hands of the way up: on the rails `down` s after the pop, `at` m from the board's middle (toward the nose). They leave the deck when they stop carrying: the first moment with the front foot down
 * (FEET_DOWN) and less than `light` of the weight on them. Drawn, they are off it in `leave` s, hang free below the shoulders and ahead of the knees (`side`, `below` and `ahead` m from the chest's
 * middle) until `hang` s after they left, and go to the stance's own place over `over` s.
 */
export const HANDS_RISE = { down: 0.25, at: 0.02, light: 0.05, leave: 0.14, side: 0.24, below: 0.42, ahead: 0.38, hang: 0.16, over: 0.55 };
/**
 * The trunk of the landing, after clip 52: nearly flat, the hips about as high as the shoulders, from `from` s after the pop over `over` s. It comes up with the rest of the body after the stand (20 degrees
 * over level at 1.3 s, 40 at 1.5 and 65 at 1.6 in the clip). The chest's and the head's middles from the hips', up and ahead, m. The trunk's own middle (hips, chest and head together) keeps its way
 * whatever its shape, so the board feels the same push. `share` 0: the straight blend.
 */
export const LOW_TRUNK = { share: 1, from: 0.5, over: 0.32, chestUp: 0.07, chestAhead: 0.29, headUp: 0.24, headAhead: 0.58 };
/**
 * The hips go up to let the feet pass under them, as in clip 52, the trunk staying flat: from `from` to `top` s after the pop the chest and the head go `chest` and `head` m down against the hips, and back from `stay` to
 * `by`. The trunk's own middle keeps its way here too: the hips come up by what the other two go down for, and the board feels the same push. 0: as `LOW_TRUNK` has them.
 */
export const HIPS_PASS = { chest: 0.11, head: 0.17, from: 0.42, top: 0.66, stay: 0.76, by: 1.02 };
/**
 * Set the chest and the head at these distances from the hips, up and ahead, and leave the middle of the three where it is (`x`: the parts' places, or their rates; `masses`: the parts').
 */
function shapeTrunk(x: Float64Array, masses: ArrayLike<number>, chestUp: number, chestAhead: number, headUp: number, headAhead: number): void {
  const [pelvis, torso, head] = [masses[0], masses[1], masses[2]];
  const all = pelvis + torso + head;
  for (let c = 1; c < 3; c += 1) {
    const chest = c === 1 ? chestUp : chestAhead;
    const top = c === 1 ? headUp : headAhead;
    const hips = (pelvis * x[c] + torso * (x[3 + c] - chest) + head * (x[6 + c] - top)) / all;
    x[c] = hips;
    x[3 + c] = hips + chest;
    x[6 + c] = hips + top;
  }
}
const FROM_OVER = new Float64Array(21);
const TO_OVER = new Float64Array(21);
/**
 * The way up at `t`, s after the pop: the path (`RISE`) with the trunk folded over the hands and the feet (`LOW_TRUNK`). `deck`: the deck's height at a place along the board, m, in the frame of `from`
 * and `to`. The path's heights are over the deck, so each part goes by the deck under it all the way: what `from` and `to` differ from the path by is taken over the deck too. (Until 25 December 2026 the
 * deck's own 7 cm came in with those two only, the one fading out and the other in, and between them every part went up to 4 cm too low, the hips into the board.)
 */
export function riseAt(t: number, left: boolean, from: ArrayLike<number>, to: ArrayLike<number>, masses: ArrayLike<number>, parts: Float64Array, rates: Float64Array, deck: (z: number) => number): void {
  for (let k = 0; k < parts.length; k += 1) {
    const height = k % 3 === 1;
    FROM_OVER[k] = height ? from[k] - deck(from[k + 1]) : from[k];
    TO_OVER[k] = height ? to[k] - deck(to[k + 1]) : to[k];
  }
  wayAt(RISE, RISE_TIME, t, left, FROM_OVER, TO_OVER, parts, rates);
  for (let k = 1; k < parts.length; k += 3) {
    const z = parts[k + 1];
    parts[k] += deck(z);
    rates[k] += ((deck(z + 0.005) - deck(z - 0.005)) / 0.01) * rates[k + 1];
  }
  const s = Math.min(1, Math.max(0, (t - LOW_TRUNK.from) / LOW_TRUNK.over));
  const pass = HIPS_PASS;
  const passes = pass.chest !== 0 || pass.head !== 0;
  if (!(LOW_TRUNK.share > 0) || (s <= 0 && !passes)) return;
  const by = LOW_TRUNK.share * minimumJerk(s);
  const byRate = s < 1 ? (LOW_TRUNK.share * minimumJerkRate(s)) / LOW_TRUNK.over : 0;
  const place = (at: number, low: number): number => parts[at] - parts[at % 3] + (low - parts[at] + parts[at % 3]) * by;
  const speed = (at: number, low: number): number => (rates[at] - rates[at % 3]) * (1 - by) + (low - parts[at] + parts[at % 3]) * byRate;
  const { chestUp, chestAhead, headUp, headAhead } = LOW_TRUNK;
  const v = [speed(4, chestUp), speed(5, chestAhead), speed(7, headUp), speed(8, headAhead)];
  const shape = [place(4, chestUp), place(5, chestAhead), place(7, headUp), place(8, headAhead)];
  if (passes) {
    const share = (x: number): number => Math.min(1, Math.max(0, x));
    const [up, down] = [share((t - pass.from) / (pass.top - pass.from)), share((t - pass.stay) / (pass.by - pass.stay))];
    const on = minimumJerk(up) - minimumJerk(down);
    const onRate = minimumJerkRate(up) / (pass.top - pass.from) - minimumJerkRate(down) / (pass.by - pass.stay);
    shape[0] -= pass.chest * on;
    shape[2] -= pass.head * on;
    v[0] -= pass.chest * onRate;
    v[2] -= pass.head * onRate;
  }
  shapeTrunk(parts, masses, shape[0], shape[1], shape[2], shape[3]);
  shapeTrunk(rates, masses, v[0], v[1], v[2], v[3]);
}
/** Crouch held within this of the hands' letting go, s: the body goes to Crouch's height critically damped at this, 1/s, and what is left of the way to the riding stance's pose comes in over the last share of the rise (`lowRise`). */
export const LOW_RISE = { pace: 3, end: 0.25, within: 0.05 };
/** Each foot on the board: s after the pop, getting up; and off it after this share of the time, lying down again (the moments of `RISE` and `DOWN`). `over`: the drawing's way on or off, s. */
export const FEET_DOWN = { back: 0.78, front: 0.88, off: 0.47, over: 0.05 };
/** Getting up, the chest goes forward over the hands while they carry the weight: the body `by` m further ahead from `from` to `until` s after the pop, there and back as fast as the hips shift (`MAX_SHIFT_ACCELERATION`). */
export const OVER_HANDS = { by: 0.16, from: 0.15, until: 0.68 };
/** How far each hand is from the board's middle line, m; and when the feet take the weight from the hips, s after the pop. */
export const HANDS_APART = 0.23;
export const FEET_UNDER = { from: 0.6, over: 0.28 };

/** The path's row of part `i`: `left` is the leg and arm in front, the left ones (regular) or not. */
function wayRow(way: WayPath, i: number, left: boolean): readonly (readonly number[])[] {
  if (i < 3) return way.rows[i];
  return way.rows[(i < 5 ? 3 : 5) + ((i === 3 || i === 5) === left ? 0 : 1)];
}
/** Which side a part's row counts toward: the left parts +1, the right ones -1. */
const waySide = (i: number): number => (i === 4 || i === 6 ? -1 : 1);

/** Where part `i` is at the way's end, board-local but for its height, which is over the deck. */
export function wayEnd(way: WayPath, i: number, left: boolean, out: Vector3): Vector3 {
  const last = (line: readonly number[]): number => (line.length > 0 ? line[line.length - 1] : 0);
  const [across, over, along] = wayRow(way, i, left);
  return out.set(waySide(i) * last(across), last(over), last(along));
}

/** Where the parts are `t` s into a way that takes `time` s, on from `from` (`parts` as it was then) to `to`, and how fast they move. `left` as in `wayRow`. */
export function wayAt(way: WayPath, time: number, t: number, left: boolean, from: ArrayLike<number>, to: ArrayLike<number>, parts: Float64Array, rates: Float64Array): void {
  const knot = time / way.pieces;
  const at = Math.min(time, Math.max(0, t));
  const j = Math.min(way.pieces - 1, Math.floor(at / knot));
  const u = at / knot - j;
  const w = 1 - u;
  // The spline's four values, and their rates.
  WEIGHTS[0] = (w * w * w) / 6;
  WEIGHTS[1] = (3 * u * u * u - 6 * u * u + 4) / 6;
  WEIGHTS[2] = (3 * (u + u * u - u * u * u) + 1) / 6;
  WEIGHTS[3] = (u * u * u) / 6;
  SPEEDS[0] = (-w * w) / 2 / knot;
  SPEEDS[1] = (3 * u * u - 4 * u) / 2 / knot;
  SPEEDS[2] = (1 + 2 * u - 3 * u * u) / 2 / knot;
  SPEEDS[3] = (u * u) / 2 / knot;
  const over = minimumJerk(at / time);
  const overRate = minimumJerkRate(at / time) / time;
  for (let i = 0; i < 7; i += 1) {
    const row = wayRow(way, i, left);
    const onto = (i === 3 || i === 4 ? way.hands : way.rest) * time;
    const s = Math.min(1, at / onto);
    const still = 1 - minimumJerk(s);
    const stillRate = s < 1 ? -minimumJerkRate(s) / onto : 0;
    for (let c = 0; c < 3; c += 1) {
      const line = row[c];
      const side = c === 0 ? waySide(i) : 1;
      const k = i * 3 + c;
      const most = line.length - 1;
      let x = 0;
      let v = 0;
      if (most > 0) {
        for (let m = 0; m < 4; m += 1) {
          const value = side * line[Math.min(most, Math.max(0, j + m - 2))];
          x += WEIGHTS[m] * value;
          v += SPEEDS[m] * value;
        }
      }
      const first = from[k] - (most > 0 ? side * line[0] : 0);
      const last = to[k] - (most > 0 ? side * line[most] : 0);
      parts[k] = x + first * still + last * over;
      rates[k] = v + first * stillRate + last * overRate;
    }
  }
}
const WEIGHTS = new Float64Array(4);
const SPEEDS = new Float64Array(4);

/** The turn from `a` to `b` as one vector, rad, in the world. */
export function turnBetween(a: Quaternion, b: Quaternion, out: Vector3, scratch: Quaternion): Vector3 {
  scratch.copy(a).invert().premultiply(b);
  const sign = scratch.w < 0 ? -1 : 1;
  const sine = Math.hypot(scratch.x, scratch.y, scratch.z);
  const scale = sine < 1e-9 ? 2 : (2 * Math.atan2(sine, sign * scratch.w)) / sine;
  return out.set(scratch.x, scratch.y, scratch.z).multiplyScalar(sign * scale);
}

/** What the hold may do now: its springs and dampers, what it already carries, and how strong it is. Board axes: x to the left rail, y up from the deck, z to the nose. */
export interface HoldLaw {
  /** N/m and N·s/m along x, y, z; N·m/rad and N·m·s/rad about x (pitch), y (twist), z (roll). */
  stiffness: Float64Array;
  damping: Float64Array;
  /** What the surfer's muscles already give, N and N·m: the weight and the turn they carry. */
  carried: Float64Array;
  /** The most the deck pushes back, and the most the hands can pull, N. */
  cap: number;
  grip: number;
  friction: number;
  /** Where on the deck the body can press, m from the contact point. */
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
}

export type HoldLimit = 'none' | 'impact' | 'flight' | 'slip' | 'tip';

/**
 * One contact between a free board and a free body, solved with both in one go: the board's own 6 × 6 system and the
 * body's mass and inertia, with a spring and a damper between them that act on the speeds after the step (so a stiff one
 * cannot ring). Whatever part of the hold is at its limit gives what it can and no more; the rest still holds.
 */
export class BodyHold {
  readonly law: HoldLaw = {
    stiffness: new Float64Array(6), damping: new Float64Array(6), carried: new Float64Array(6), cap: 0, grip: 0, friction: 0, xMin: 0, xMax: 0, zMin: 0, zMax: 0,
  };

  /** How far the body is off its place at the contact, board axes: m, then rad. */
  readonly off = new Float64Array(6);
  /** The hold's impulse on the body this substep, board axes, N·s and N·m·s: at the contact point. */
  readonly impulse = new Float64Array(6);
  /** The same in the world. */
  readonly push = new Vector3();
  readonly couple = new Vector3();
  /** The body's speed and turn after the solve. */
  readonly velocity = new Vector3();
  readonly spin = new Vector3();
  limit: HoldLimit = 'none';

  private readonly augmented = new Float64Array(6 * 13);
  private readonly response = new Float64Array(36);
  private readonly free = new Float64Array(6);
  private readonly small = new Float64Array(6 * 7);
  private readonly fixed = new Uint8Array(6);
  private readonly column = new Float64Array(6);

  /**
   * `system` (row by row, 6 × 6) and `rhs` are the board's own, velocities about its centre of mass; `rhs` comes back as its velocity change.
   * `axes`: the board's axes in the world, as the rows of a rotation (x, y, z). `boardArm` and `bodyArm`: the contact from the board's
   * and the body's centres of mass. `motion`: the board's velocity and turn now. `follow`: the turn the body should follow as a share of the
   * board's own (3 × 3, row by row), and `lead` what it should do besides (its place's rate, m/s, then its turn's, rad/s; world).
   * `inverseInertia` in the world. `external` and `moment`: every other force on the body, N and N·m.
   */
  solve(system: Float64Array, rhs: Float64Array, h: number, axes: Float64Array, boardArm: Vector3, bodyArm: Vector3, motion: Float64Array, follow: Float64Array, lead: Float64Array,
    mass: number, inverseInertia: Float64Array, velocity: Vector3, spin: Vector3, external: Vector3, moment: Vector3): void {
    const { law, off, impulse, augmented: g, response: w, free, column, fixed } = this;
    const { x: rx, y: ry, z: rz } = boardArm;
    const { x: bx, y: by, z: bz } = bodyArm;
    // The board's answer to its own forces (column 0) and to each of the hold's six (columns 1 to 6; the board takes the opposite, below).
    for (let i = 0; i < 6; i += 1) {
      for (let j = 0; j < 6; j += 1) g[i * 13 + j] = system[i * 6 + j];
      g[i * 13 + 6] = rhs[i];
    }
    for (let k = 0; k < 3; k += 1) {
      const ax = axes[k * 3];
      const ay = axes[k * 3 + 1];
      const az = axes[k * 3 + 2];
      g[0 * 13 + 7 + k] = ax;
      g[1 * 13 + 7 + k] = ay;
      g[2 * 13 + 7 + k] = az;
      g[3 * 13 + 7 + k] = ry * az - rz * ay;
      g[4 * 13 + 7 + k] = rz * ax - rx * az;
      g[5 * 13 + 7 + k] = rx * ay - ry * ax;
      g[0 * 13 + 10 + k] = 0;
      g[1 * 13 + 10 + k] = 0;
      g[2 * 13 + 10 + k] = 0;
      g[3 * 13 + 10 + k] = ax;
      g[4 * 13 + 10 + k] = ay;
      g[5 * 13 + 10 + k] = az;
    }
    eliminate(g, 6, 13);
    const I = inverseInertia;
    // The body on its own over the substep.
    const v0x = velocity.x + (h * external.x) / mass;
    const v0y = velocity.y + (h * external.y) / mass;
    const v0z = velocity.z + (h * external.z) / mass;
    const w0x = spin.x + h * (I[0] * moment.x + I[1] * moment.y + I[2] * moment.z);
    const w0y = spin.y + h * (I[3] * moment.x + I[4] * moment.y + I[5] * moment.z);
    const w0z = spin.z + h * (I[6] * moment.x + I[7] * moment.y + I[8] * moment.z);
    // The body's speed at the contact against where it should go, with no hold at all; and what one unit of each part of the hold does to it.
    for (let c = -1; c < 6; c += 1) {
      let lx: number; let ly: number; let lz: number; let tx: number; let ty: number; let tz: number;
      if (c < 0) {
        lx = v0x + w0y * bz - w0z * by; ly = v0y + w0z * bx - w0x * bz; lz = v0z + w0x * by - w0y * bx;
        tx = w0x; ty = w0y; tz = w0z;
      } else {
        const k = c % 3;
        const ax = axes[k * 3];
        const ay = axes[k * 3 + 1];
        const az = axes[k * 3 + 2];
        const mx = c < 3 ? by * az - bz * ay : ax;
        const my = c < 3 ? bz * ax - bx * az : ay;
        const mz = c < 3 ? bx * ay - by * ax : az;
        tx = I[0] * mx + I[1] * my + I[2] * mz;
        ty = I[3] * mx + I[4] * my + I[5] * mz;
        tz = I[6] * mx + I[7] * my + I[8] * mz;
        const own = c < 3 ? 1 / mass : 0;
        lx = own * ax + ty * bz - tz * by;
        ly = own * ay + tz * bx - tx * bz;
        lz = own * az + tx * by - ty * bx;
      }
      const s = c < 0 ? 1 : -1;
      const o = 7 + c;
      const dx = s * g[0 * 13 + o] + (c < 0 ? motion[0] : 0);
      const dy = s * g[1 * 13 + o] + (c < 0 ? motion[1] : 0);
      const dz = s * g[2 * 13 + o] + (c < 0 ? motion[2] : 0);
      const ex = s * g[3 * 13 + o] + (c < 0 ? motion[3] : 0);
      const ey = s * g[4 * 13 + o] + (c < 0 ? motion[4] : 0);
      const ez = s * g[5 * 13 + o] + (c < 0 ? motion[5] : 0);
      lx -= dx + ey * rz - ez * ry;
      ly -= dy + ez * rx - ex * rz;
      lz -= dz + ex * ry - ey * rx;
      tx -= follow[0] * ex + follow[1] * ey + follow[2] * ez;
      ty -= follow[3] * ex + follow[4] * ey + follow[5] * ez;
      tz -= follow[6] * ex + follow[7] * ey + follow[8] * ez;
      if (c < 0) {
        lx -= lead[0]; ly -= lead[1]; lz -= lead[2];
        tx -= lead[3]; ty -= lead[4]; tz -= lead[5];
      }
      for (let k = 0; k < 3; k += 1) {
        const ax = axes[k * 3];
        const ay = axes[k * 3 + 1];
        const az = axes[k * 3 + 2];
        const linear = ax * lx + ay * ly + az * lz;
        const turning = ax * tx + ay * ty + az * tz;
        if (c < 0) { free[k] = linear; free[3 + k] = turning; } else { w[k * 6 + c] = linear; w[(3 + k) * 6 + c] = turning; }
      }
    }
    // The spring and the damper on the speeds after the step: λ = h carried − h K off − (h² K + h C) u.
    const slip = Math.hypot(off[0], off[2]);
    const back = slip > PULL_BACK ? PULL_BACK / slip : 1;
    for (let i = 0; i < 6; i += 1) {
      const k = law.stiffness[i];
      const gain = h * (h * k + law.damping[i]);
      const at = i === 0 || i === 2 ? off[i] * back : off[i];
      w[i * 6 + i] += 1 / gain;
      column[i] = (h * (law.carried[i] - k * at)) / gain - free[i];
    }
    fixed.fill(0);
    this.limit = 'none';
    for (let pass = 0; pass < 8; pass += 1) {
      this.solveFree();
      if (!this.bound(h)) break;
    }
    // The board and the body after it.
    for (let i = 0; i < 6; i += 1) {
      let change = g[i * 13 + 6];
      for (let k = 0; k < 6; k += 1) change -= g[i * 13 + 7 + k] * impulse[k];
      rhs[i] = change;
    }
    const { push, couple } = this;
    push.set(axes[0] * impulse[0] + axes[3] * impulse[1] + axes[6] * impulse[2], axes[1] * impulse[0] + axes[4] * impulse[1] + axes[7] * impulse[2], axes[2] * impulse[0] + axes[5] * impulse[1] + axes[8] * impulse[2]);
    couple.set(axes[0] * impulse[3] + axes[3] * impulse[4] + axes[6] * impulse[5], axes[1] * impulse[3] + axes[4] * impulse[4] + axes[7] * impulse[5], axes[2] * impulse[3] + axes[5] * impulse[4] + axes[8] * impulse[5]);
    this.velocity.set(v0x + push.x / mass, v0y + push.y / mass, v0z + push.z / mass);
    const mx = by * push.z - bz * push.y + couple.x;
    const my = bz * push.x - bx * push.z + couple.y;
    const mz = bx * push.y - by * push.x + couple.z;
    this.spin.set(w0x + I[0] * mx + I[1] * my + I[2] * mz, w0y + I[3] * mx + I[4] * my + I[5] * mz, w0z + I[6] * mx + I[7] * my + I[8] * mz);
  }

  /** The parts of the hold not at a limit, with those that are given. */
  private solveFree(): void {
    const { small, fixed, impulse, response: w, column } = this;
    let n = 0;
    const at = ROWS;
    for (let i = 0; i < 6; i += 1) if (!fixed[i]) at[n++] = i;
    if (n === 0) return;
    const width = n + 1;
    for (let a = 0; a < n; a += 1) {
      const i = at[a];
      let right = column[i];
      for (let j = 0; j < 6; j += 1) if (fixed[j]) right -= w[i * 6 + j] * impulse[j];
      for (let b = 0; b < n; b += 1) small[a * width + b] = w[i * 6 + at[b]];
      small[a * width + n] = right;
    }
    eliminate(small, n, width);
    for (let a = 0; a < n; a += 1) impulse[at[a]] = small[a * width + n];
  }

  /** Hold each part to what it can give; true if one of them had to be changed. */
  private bound(h: number): boolean {
    const { law, fixed, impulse: j } = this;
    const most = law.cap * h;
    const least = -law.grip * h;
    if (!fixed[1] && (j[1] > most || j[1] < least)) {
      this.limit = j[1] > most ? 'impact' : 'flight';
      j[1] = j[1] > most ? most : least;
      fixed[1] = 1;
      return true;
    }
    let changed = false;
    // What presses the body to the deck: its push and the hands' pull.
    const room = Math.max(0, j[1] - least);
    const along = Math.hypot(j[0], j[2]);
    const slide = law.friction * room;
    if (along > slide * (1 + 1e-6) + 1e-9 || (fixed[0] && along < slide * (1 - 1e-2))) {
      const scale = along > 0 ? slide / along : 0;
      j[0] *= scale;
      j[2] *= scale;
      fixed[0] = 1;
      fixed[2] = 1;
      changed = true;
      if (this.limit === 'none') this.limit = 'slip';
    }
    changed = this.boundTurn(3, -law.zMax * room, -law.zMin * room) || changed;
    changed = this.boundTurn(5, law.xMin * room, law.xMax * room) || changed;
    changed = this.boundTurn(4, -TWIST_ARM * slide, TWIST_ARM * slide) || changed;
    return changed;
  }

  private boundTurn(i: number, least: number, most: number): boolean {
    const { fixed, impulse: j } = this;
    if (!fixed[i]) {
      if (j[i] >= least - 1e-9 && j[i] <= most + 1e-9) return false;
      fixed[i] = j[i] > most ? 2 : 3;
      if (this.limit === 'none') this.limit = i === 4 ? 'slip' : 'tip';
    }
    const to = fixed[i] === 2 ? most : least;
    if (Math.abs(to - j[i]) <= 1e-2 * Math.abs(to) + 1e-9) return false;
    j[i] = to;
    return true;
  }
}

const ROWS = new Int32Array(6);

/** Gauss–Jordan in place on `n` rows of `width`, with row exchange: the first `n` columns become the identity. */
function eliminate(a: Float64Array, n: number, width: number): void {
  for (let c = 0; c < n; c += 1) {
    let pivot = c;
    for (let r = c + 1; r < n; r += 1) if (Math.abs(a[r * width + c]) > Math.abs(a[pivot * width + c])) pivot = r;
    if (pivot !== c) {
      for (let k = c; k < width; k += 1) {
        const kept = a[c * width + k];
        a[c * width + k] = a[pivot * width + k];
        a[pivot * width + k] = kept;
      }
    }
    const by = 1 / a[c * width + c];
    for (let k = c; k < width; k += 1) a[c * width + k] *= by;
    for (let r = 0; r < n; r += 1) {
      if (r === c) continue;
      const share = a[r * width + c];
      if (share === 0) continue;
      for (let k = c; k < width; k += 1) a[r * width + k] -= share * a[c * width + k];
    }
  }
}

/** A tensor in the body's own axes turned into the world's by `q`, row by row. */
export function rotateTensor(q: Quaternion, I: ArrayLike<number>, out: Float64Array | number[]): void {
  const { x, y, z, w } = q;
  TURN[0] = 1 - 2 * (y * y + z * z); TURN[1] = 2 * (x * y - w * z); TURN[2] = 2 * (x * z + w * y);
  TURN[3] = 2 * (x * y + w * z); TURN[4] = 1 - 2 * (x * x + z * z); TURN[5] = 2 * (y * z - w * x);
  TURN[6] = 2 * (x * z - w * y); TURN[7] = 2 * (y * z + w * x); TURN[8] = 1 - 2 * (x * x + y * y);
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) HALF[i * 3 + j] = TURN[i * 3] * I[j] + TURN[i * 3 + 1] * I[3 + j] + TURN[i * 3 + 2] * I[6 + j];
  }
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) out[i * 3 + j] = HALF[i * 3] * TURN[j * 3] + HALF[i * 3 + 1] * TURN[j * 3 + 1] + HALF[i * 3 + 2] * TURN[j * 3 + 2];
  }
}

const TURN = new Float64Array(9);
const HALF = new Float64Array(9);

/** The inverse of a symmetric 3 × 3, row by row. */
export function invertSymmetric(I: ArrayLike<number>, out: Float64Array): void {
  const a = I[0]; const b = I[1]; const c = I[2]; const d = I[4]; const e = I[5]; const f = I[8];
  const A = d * f - e * e;
  const B = c * e - b * f;
  const C = b * e - c * d;
  const by = 1 / (a * A + b * B + c * C);
  out[0] = A * by; out[1] = B * by; out[2] = C * by;
  out[3] = B * by; out[4] = (a * f - c * c) * by; out[5] = (b * c - a * e) * by;
  out[6] = C * by; out[7] = out[5]; out[8] = (a * d - b * b) * by;
}

/** What the glue in `AttachedRider` keeps for this body between substeps. */
export class LyingBody {
  readonly hold = new BodyHold();
  /** Where the body should be turned to, world; and at the start of a movement from the standing body's turn, that turn on the board. */
  readonly frame = new Quaternion();
  readonly from = new Quaternion();
  /** What each part was doing as the movement began, and does now, m/s in the posture's own axes; and the two together's mean. */
  /** The way up as one path (`riseAt`): on, from where, and where it lands. */
  rising = false;
  /** The share of the body's weight each hand carries, the left one first. */
  readonly carry = [0, 0];
  /** Where the hands were at the pop, board-local, for the drawing. */
  readonly handLeft = new Vector3();
  readonly handRight = new Vector3();
  /** Where on it the parts are, s after the pop. */
  riseTime = 0;
  /** When the hands stopped carrying, s after the pop (HANDS_RISE); NaN before. */
  letGo = Number.NaN;
  readonly riseFrom = new Float64Array(21);
  readonly landed = new Float64Array(21);
  readonly fromRates: Float64Array;
  readonly rates: Float64Array;
  readonly centerRate = new Vector3();
  /** Paddling (`PADDLE`): how far the arms and the trunk are into the stroke, 0 to 1, and its rate, 1/s; the stroke's own rate, cycles a second; the trunk's turn from level, rad, and its rate. */
  stroke = 0;
  strokeRate = 0;
  strokePace = 0;
  strokeAt = 0;
  turn = 0;
  turnRate = 0;
  /** How freely the board may roll with the stroke: 1 on calm water, 0 on a face, where a paddler keeps it flat (`AttachedRider.waterCalm`), and its rate. */
  calm = 1;
  calmRate = 0;
  /** `stroke` times `calm`, how much of the stroke's roll the surfer lets through to the board now, and its rate. */
  loose = 0;
  looseRate = 0;
  /** What the push starts from: how far the trunk aimed at level, the turn it had, rad, and its rate. */
  levelFrom = 0;
  turnFrom = 0;
  turnRateFrom = 0;
  /** The arms' spin about the body's middle, N m s, world: what they gain, the trunk loses. */
  readonly spin = new Vector3();
  spins = false;
  /** 1 lying on the flesh, 0 up on the arms or the legs. */
  flesh = 1;
  /** 1 with the hands on the deck, 0 without. */
  hands = 1;
  /** The turn the body should follow as a share of the board's, and what it should do besides (`BodyHold.solve`). */
  readonly follow = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  readonly lead = new Float64Array(6);
  readonly axes = new Float64Array(9);
  readonly motion = new Float64Array(6);
  readonly inverseInertia = new Float64Array(9);
  /** The contact on the deck (the stance point), and it from either centre of mass. */
  readonly contact = new Vector3();
  readonly boardArm = new Vector3();
  readonly bodyArm = new Vector3();
  /** The water's push on the body and its moment about the contact, smoothed: what the muscles already answer. */
  readonly waterPush = new Vector3();
  readonly waterTurn = new Vector3();
  /** A climb from the water has just set where the body is and how it moves. */
  climbs = false;
  /** Standing up into a Crouch already held (`AttachedRider.lowRise`): the body's height over the landing crouch, m, its speed, m/s, and the pose's own height, m. */
  low: { height: number; speed: number; pose: number } | undefined;
  /** The hold's force on the body over the latest substep, N, world. */
  readonly force = new Vector3();
  /** The board has a body to carry: false until the first substep after a mount. */
  settled = false;

  constructor(parts: number) {
    this.fromRates = new Float64Array(parts * 3);
    this.rates = new Float64Array(parts * 3);
  }

  reset(): void {
    this.fromRates.fill(0);
    this.rates.fill(0);
    this.centerRate.set(0, 0, 0);
    this.waterPush.set(0, 0, 0);
    this.waterTurn.set(0, 0, 0);
    this.settled = false;
    this.rising = false;
    this.riseTime = 0;
    this.letGo = Number.NaN;
    this.stroke = this.strokeRate = this.strokePace = this.strokeAt = this.turn = this.turnRate = this.levelFrom = this.turnFrom = this.turnRateFrom = this.calmRate = this.loose = this.looseRate = 0;
    this.calm = 1;
    this.spins = false;
    this.flesh = 1;
    this.hands = 1;
    this.hold.off.fill(0);
    this.hold.impulse.fill(0);
    this.hold.limit = 'none';
  }
}
