import { devParam } from '../devTools';
import type { SurferSex } from '../game/SurferChoice';

/**
 * Walk round 4: `?walkGait=ref` rebuilds the walk of `?beachWalk=run` from the smooth-walk reference (footage of women
 * and men and the gait literature: docs/research/new-rider/beach/walk-ref/2026-12-13-smooth-walk-reference.md; the
 * figures and their bands are in the walk record, docs/research/new-rider/beach/2026-12-11-board-carry-walk.md, "Walk
 * round 4"). Off by default; it acts only with `?beachWalk=run`, and only at a walk: it fades out as the gait turns to
 * a jog (weight 1 - gait.run), so the jog and the run are round 3's. Read like the base's other URL switches.
 */
export type WalkGaitMode = 'today' | 'ref' | 'smooth' | 'human';

/**
 * Walk round 5 adds `?walkGait=smooth`: round 4's walk with the hips carried through each double support on a planned
 * smooth path, and the legs' rockers taking up the rest (see `BeachRunStepper.smoothPlan`). `ref` is unchanged.
 * Walk round 8 adds `?walkGait=human`: `smooth` with a person's upper body (`BeachHumanWalk`, `WALK_HUMAN_TUNING`).
 */
export function walkGaitMode(search?: string, enabled?: boolean): WalkGaitMode {
  const value = devParam('walkGait', search, enabled)?.trim().toLowerCase();
  return value === 'ref' || value === 'smooth' || value === 'human' ? value : 'today';
}

/**
 * Walk round 5 (`?walkGait=smooth`): its figures. `landAhead` replaces round 4's per sex (where the heel lands ahead of
 * the hips, as a share of the stance's ground); `followFrom`/`followTo` are where in its stride a planted leg carries
 * the hips alone; `contactKnee` is the landing knee the hips' bridge plans for (rad).
 */
export const WALK_SMOOTH_TUNING = {
  landAhead: { female: 0.44, male: 0.418 } as Record<SurferSex, number>,
  /** Round 6 (round 5: 0.14 and 0.36): the planted leg carries the hips alone over this share of its stride. */
  followFrom: 0.18,
  followTo: 0.32,
  /** The knee at contact (round 6: 10 deg; round 5: 9). */
  contactKnee: 0.185,
  /** The hips' planned vertical speed at contact, m/s (round 6: falling at 0.15; round 5: rising at 0.15). */
  contactRate: -0.15,
  /** How much of round 4's landing-speed match the swing keeps (its stretch overreached the leg before contact). */
  landingMatch: 1,
  /**
   * The share of the swing over which the foot goes from riding with the hips (round 4 let them go from 80 %) to its
   * place on the sand.
   */
  landingFade: 0.001,
  /** The share of the swing over which the ankle approaches its landing at the heel's own speed. */
  approach: 0.25,
  /** The share of the approach over which the drawn ankle hands over to it (a blend with no speed or acceleration of its own). */
  approachBlend: 0.6,
  /** The landing speed as a share of the planted heel's roll. */
  approachRate: 1,
  /** The hips' plan holds the contact as a waypoint only while it is further off than this (s); nearer, it plans to the end alone. */
  waypointFrom: 0.009,
  /** How fast the heel rocker starts, as a share of the swing's own turn (round 6: 3; round 5: 1; 0 from rest). */
  heelRoll: 3,
  /** The share of a stance over which the planted leg's reach comes to cap the hips. */
  capFrom: 0.08,
  /**
   * Added to the run's landing pitch (+ toes down, rad): round 4 and 5 added 5 deg (the heel at 15 deg toes up); round 6
   * takes off about 2.9 deg (the heel at about 23 deg toes up), so the heel rocker carries the ankle on further.
   */
  landPitch: -0.065,
  /** Walk round 6: the trailing stance knee (deg) at the other leg's contact (50 %), where it starts to bend from, and at toe-off. */
  trailKnee: 10,
  trailFrom: 0.42,
  toeOffKnee: 30,
  /** Walk round 6: the hips' bridge as round 5's interpolating polynomial (0) or the path of least snap (1). */
  planner: 1,
  /** Walk round 6: the bridge is held (not re-planned) this close before the contact (s). */
  contactHold: 0.06,
  /** Walk round 6: whether the swinging foot lands where the leg meets the sand from the held bridge (1) or not (0). */
  landMatch: 1,
  /** Walk round 6: how far the landing may move to meet the leg (m), and whether only once the bridge is held (1). */
  landShift: 0.04,
  landHeld: 1,
  /** Walk round 6: whether the swing's approach brings the ankle in about the hip joint (1) or straight (0). */
  polar: 1,
  /** Walk round 6: the straightest the polar approach brings the knee (deg), and how softly (m). */
  polarKnee: 5,
  polarWidth: 0.001,
  /** Walk round 6: whether a leaving foot's speed leaves out the hips' planned rise (1) or not (0). */
  leaveRise: 1,
  /** Walk round 6: the share of the stride by which the landed foot comes flat (round 4 and 5: 0.08). */
  flatAt: 0.11,
  /** Walk round 6: how long the speed must have held before a bridge takes the path of least snap (s). */
  steadyAfter: 0.3,
  /**
   * Walk round 6: off a steady walk, whether the swinging foot lands where the leg meets the sand from the hips as
   * they are, coming down at `startSink` m/s (1), and how far it may land from the walk's landing (m).
   */
  startMeet: 1,
  startSink: 0.3,
  startShift: 0.12,
  /** Walk round 6: off a steady walk, how fast the swinging leg's approach takes the hips to be coming down at contact (m/s). */
  startRate: -0.4,
  /**
   * Walk round 7: `smooth` does not hurry the cadence of a walk speeding up to a walk (round 4's hurry, up to twice the
   * cadence as the trailing leg nears the end of its reach, made the start's worst snap); it eases the hurry in over
   * `hurryBand` above an asked speed of `hurryAbove` (m/s), so speeding up to a jog or a run keeps it.
   */
  hurryAbove: 1.5,
  hurryBand: 0.5,
  /** Walk round 7: whether each swing keeps the start or steady meeting it set off with to its landing (1). */
  startLatch: 1,
  /** Walk round 7: whether a swing set off as the walker is stopping (the stick let go) keeps the steady meeting (1). */
  startOnlyUp: 1,
  /**
   * Walk round 7: slowing, the share by which the landing moves to where the walker will be at the speed it will have
   * (1), weighted in as the deceleration builds to `stopDecel` (m/s^2); with `stopBeside`, stopping, it lands beside
   * where the walker will stand, and a step after it has stood lands beside the other foot.
   */
  stopPredict: 1,
  stopDecel: 2,
  stopBeside: 1,
  /** Walk round 7: the last share of the swing over which the foot's pitch rate comes to the landing's (round 4-6: 0.35). */
  pitchSpan: 0.8,
  /** Walk round 7: the time scale of the critically damped follow that brings the free arm to a new walk or jog (s). */
  armTau: 0.1,
  /** Walk round 7: whether a walk setting off from a stand takes each foot's last drawn place as where it stands (1). */
  standLast: 1,
};

/** His choice: the free arm's swing range as a scale on the reference default (1). Only the stills tool changes it. */
export const WALK_GAIT_TUNING = { armSwing: 1 };

const DEG = Math.PI / 180;

/**
 * Walk round 8 (`?walkGait=human`): the hand, the free arm, the board, the shoulders and the head, read from footage.
 * Where each figure comes from: [B] docs/research/new-rider/beach/walk-ref/2026-12-26-surfers-walking-with-a-board.md
 * (clips 1045, 1100, 1002, 1016: men with a board under one arm, about 0.75 m/s) and [F] 2026-12-26-free-walk-man-and-woman.md
 * (a man at 1.55 m/s and two women, no board). Pairs are [at a stroll of `stroll` m/s, at the walk of REF_SPEED].
 * Shares are of the stride, counted from the board-side (right) heel's contact.
 */
export const WALK_HUMAN_TUNING = {
  /** The stroll's speed, m/s (the upper body comes to life from a stand by then). */
  stroll: 0.75,
  /** How long the upper body takes to feel a new speed (s, critically damped): a first step swings little. */
  paceTau: 0.14,
  /** How long it takes to catch up with legs that set off again from another place in the stride (s). */
  catchUp: 0.15,

  /**
   * The free arm with a board: the upper arm ahead and back, the elbow's bend ahead and back. The stroll is [B] 1045
   * (three strides: 16-25 ahead, 0 +-5 back, elbow 10-20 and 0-5); the walk lies between it and [F] (man 34 ahead, 45 back).
   */
  armFront: [20 * DEG, 28 * DEG],
  armBack: [0, -10 * DEG],
  elbowFront: [16 * DEG, 30 * DEG],
  elbowBack: [4 * DEG, 7 * DEG],
  /** Standing: the arm hangs, a little bent. */
  armStand: 2 * DEG,
  elbowStand: 11 * DEG,
  /** Its forward peak after the board-side heel lands ([B] just before, [F] about 10 % after), and the elbow's after that. */
  armPeak: 0.05,
  elbowLag: 0.03,
  /** How much quicker it goes ahead than it comes back ([B] 1045, 80 to 100 % against 0 to 30 %), 0 even. */
  armSkew: 0.25,
  /** The forward peak from stride to stride, as a share of its mean ([B] 1045: 18, 25, 16 deg). */
  armVaries: [0.94, 1.14, 0.84, 1.04, 0.9, 1.2, 1.02],
  /** The upper arm held out from the body, hanging and ahead ([B] 1100: 8-17 deg, 1002: 10 +-5). */
  outHang: 13 * DEG,
  outFront: 10 * DEG,
  /**
   * The forearm's lean toward the midline, hanging (- away from it: the hand stays clear of the thigh) and ahead ([F]:
   * the man's hand comes inward in front, the women's stay at the hips).
   */
  acrossHang: -5 * DEG,
  acrossFront: { female: 6 * DEG, male: 15 * DEG } as Record<SurferSex, number>,

  /**
   * The carried board rocks once a stride: its nose is furthest down just after the board-side heel lands, and level as the
   * other lands ([B] 1045: 13-17 deg down and 0-3), never up. Standing it hangs a little nose down.
   */
  boardDip: 16 * DEG,
  boardLevel: 1 * DEG,
  boardStand: 2 * DEG,
  boardPeak: 0.06,
  /** The dip from stride to stride, as a share of its mean ([B] 1045: 13, 15, 17 deg). */
  boardVaries: [1, 0.88, 1.06, 0.94, 0.86],
  /** The share of its middle's rise and fall, as it rocks under the armpit, that the arm takes up ([B] 1045: 0.02 of the height or less). */
  boardSteady: 0.5,
  /**
   * The board's nose turns sideways with this share of the shoulders' turn (the arm steadies it), this much of a stride
   * after them, about this toe-in ([B] 1100, 1002: about 8 deg peak to peak, up to a quarter of a stride after the chest,
   * the nose, which the rocker curves inward, never as far as the middle of the body; `smooth`'s: all of the turn, at
   * once, about 6 deg, and the nose crossed the middle).
   */
  boardTurn: 0.5,
  boardLag: 0.12,
  boardToeIn: 0,
  /** The hand holds the rail this much of the board's length nearer the tail than `smooth`'s: right under the shoulder, so the women's arms reach it however the board rocks. */
  boardGrip: 0.04,

  /** The shoulders' turn either way, and how long after the hips they turn: the chest leads the arm ([F] man: about 8 deg, not above 13). */
  shoulderTurn: [6 * DEG, 8 * DEG],
  chestLag: 0.02,
  /**
   * How much higher the board-side shoulder stands (the chest leans a little away from the board: [B] shoulder 0-6 deg
   * higher, lean 0-4 deg): its mean, and how far it goes either way with the stride, the free shoulder coming up as its
   * arm goes ahead ([F] man: the forward arm's shoulder up to 5 deg higher).
   */
  tilt: 2.2 * DEG,
  tiltSwing: 2 * DEG,
  tiltStand: 1 * DEG,

  /**
   * The head's own business: how long it looks ahead first, where it looks then (the sea, or along the beach), how far
   * it turns at most and how long it stays, over and over ([B] long looks of 2.8 and 4.5 s, 50-80 deg; the eyes are not
   * drawn, so no more than about 50 here).
   */
  looks: [
    { ahead: 2.4, to: 'sea', turn: 50 * DEG, hold: 3.6 },
    { ahead: 4.6, to: 'beach', turn: 38 * DEG, hold: 2.6 },
    { ahead: 3.8, to: 'sea', turn: 48 * DEG, hold: 4.8 },
    { ahead: 6.2, to: 'sea', turn: 52 * DEG, hold: 2.9 },
    { ahead: 3.4, to: 'beach', turn: 42 * DEG, hold: 3.3 },
  ] as { ahead: number; to: 'sea' | 'beach'; turn: number; hold: number }[],
  /** The head's turn to a look and back: two followers of this time each (s), about half a second in all ([B] 1045: 1 s of slowed video). */
  lookTau: 0.065,
  /** Turning, the head goes first: this much of the turn still to make, at most `lead`, within a follower of `leadTau` s. */
  leadShare: 0.8,
  lead: 35 * DEG,
  leadTau: 0.08,
  /** No look while the walker turns more than this (rad to go, rad/s), or before it is under way at this share of the speed asked; it looks where it goes for a while after. */
  lookTurn: 20 * DEG,
  lookTurning: 0.5,
  lookUnderWay: 0.7,
  lookAfter: 1.2,
  /** The chest's share of a look ([B]: the chest hardly follows). */
  chestLook: 0.08,

  /** The palm's turn from facing the thigh toward facing back, hanging and at the front of the swing ([B] 1100 f8-20, [F] man). */
  palmHang: 25 * DEG,
  palmFront: 50 * DEG,
  /** The share of the palm's turn the forearm takes; the hand takes the rest (so the wrist does not wring). */
  forearmShare: 0.6,
  /** The hand trails the forearm by this share of the stride: about 15 deg where the arm is quickest ([F] man 15, woman 30). */
  handLag: 0.05,
  /** The hand's own droop under the forearm's line at the front of the swing ([F] woman B: drooping). */
  handDroop: 6 * DEG,
  /**
   * How far each finger's three bones lean from the hand's line toward the palm (deg), and how far the finger points to
   * the thumb's side (+) or away: loosely curled, each a bit different, most at the little finger, no splay ([F] about
   * 30-60 deg at the middle joints; [B] 1100 f8, 12). First finger to little finger.
   */
  fingers: [
    { lean: [20, 46, 60], side: 1 }, { lean: [28, 60, 76], side: -2 }, { lean: [34, 70, 88], side: -6 }, { lean: [40, 78, 98], side: -11 },
  ],
  /** The thumb's three bones: along the hand, toward the thumb's side, toward the palm: near the first finger, a little forward (an open C). */
  thumb: [[0.68, 0.45, 0.58], [0.85, 0.24, 0.47], [0.92, 0.1, 0.38]],

  /**
   * Walk round 9, the toes: they stay flat on the sand and bend as the heel rises, up to about this much, softly ([F] man:
   * toes bent 50-70 deg at toe-off, sole about 70 from the floor; [B] 1045: sole 60-70, toes flat).
   */
  toeMost: 60 * DEG,
  toeSoft: 3 * DEG,
  /**
   * Off the sand they hang a little curled ([B] 7445 f423-446), and come up from this share of the foot's stride for the
   * landing ([F] man: "coming up" at 90 %; the foot itself lands 15-20 deg toes up). The degrees are a guess, the footage
   * gives none; each change takes about five of these times (s), so the curl gets about half way at a walk.
   */
  toeCurl: 9 * DEG,
  toeUp: 6 * DEG,
  toeUpFrom: 0.8,
  toeTau: 0.034,

  /**
   * The feet turn out, standing and walking ([F] man 12 +-8 deg, woman A 8 +-8; [B] 7445 "small, 10 or less" with a
   * board), and the share of it the knee follows (a guess: the rest is the shin's). At rest the bodies' feet point inward,
   * from the heel to the middle of the ball: 2 deg the women's, 3 the rebuilt men's (today's men 1 out). So the feet are seen
   * about 6 deg out on the women and 7 to 11 on the men.
   */
  toeOut: { female: 8 * DEG, male: 10 * DEG } as Record<SurferSex, number>,
  kneeOut: 0.25,
};

/**
 * Each sex's figures at the reference walk (1.35 m/s here). Women: the first read's woman in real time (107 steps/min,
 * step 0.43 H at 1.25 m/s) and the second read's women C and A (step 0.40-0.41 H, arms 25-60 deg p-p, hip drop 3-5 deg
 * in C). Men: the second read's man B in real time (115 steps/min, step 0.37 H at about 1.3 m/s, arms 55-65 deg p-p,
 * elbow 20-35 forward and 5-10 back, trunk 3-5 deg forward). Both scaled to the game's speed by the walk's square-root
 * law (cadence and step each grow with the square root of the speed, per body height). Joint curves: the literature
 * column (Moissenet et al. 2019, as computed by the reader; the normative column of PMC4016931).
 */
export interface WalkFigures {
  /** Steps a second at 1.35 m/s; the cadence grows with the square root of the speed. */
  cadence: number;
  /** The trunk line's forward lean at the walk, rad. */
  lean: number;
  /** The pelvis's turn either way, and the shoulders' turn against it either way, rad. */
  pelvisTurn: number;
  shoulderTurn: number;
  /** The swing side's pelvic drop from level, rad. */
  pelvisDrop: number;
  /** The hips' side sway either way over the stance foot, m. */
  sway: number;
  /** The free arm's swing peak to peak at the shoulder, and its mean (+ forward), rad; the elbow forward and back. */
  armRange: number;
  armMean: number;
  elbowForward: number;
  elbowBack: number;
  /**
   * Where the heel lands ahead of the hips, as a share of the ground the hips cover in a stance (round 3: 0.42 at the
   * walk). It sets the knee at toe-off and the head's bob; the women's shorter legs (0.48 H against 0.50) want more.
   */
  landAhead: number;
  /** The stance knee's loading peak, and the swing knee's peak, rad. */
  kneeLoad: number;
  kneePeak: number;
}

export const WALK_FIGURES: Record<SurferSex, WalkFigures> = {
  female: {
    cadence: 122 / 60, lean: 3.6 * DEG, pelvisTurn: 5 * DEG, shoulderTurn: 5 * DEG, pelvisDrop: 4 * DEG, sway: 0.022,
    armRange: 50 * DEG, armMean: -2.5 * DEG, elbowForward: 27 * DEG, elbowBack: 6 * DEG, kneeLoad: 14 * DEG, kneePeak: 50 * DEG, landAhead: 0.44,
  },
  male: {
    cadence: 120 / 60, lean: 3.8 * DEG, pelvisTurn: 5 * DEG, shoulderTurn: 5 * DEG, pelvisDrop: 3.5 * DEG, sway: 0.022,
    armRange: 60 * DEG, armMean: -2.5 * DEG, elbowForward: 28 * DEG, elbowBack: 6 * DEG, kneeLoad: 13 * DEG, kneePeak: 50 * DEG, landAhead: 0.41,
  },
};

/** The walk the figures are given at, m/s. */
export const REF_SPEED = 1.35;

/**
 * A C2 curve through keys (x ascending): the cubic spline through them (natural ends, or the given end slopes). Joint
 * speeds and their rates of change stay continuous through every key, so nothing snaps at a gait event.
 */
export function curve(keys: readonly (readonly [number, number])[], startSlope?: number, endSlope?: number): (x: number) => number {
  const n = keys.length;
  // The slopes of the cubic spline through the keys (so the curve's bend is continuous too, and anything driven by it
  // has no jerk spikes at the keys): a tridiagonal solve, with the given end slopes or natural ends.
  const h = keys.slice(1).map((k, i) => k[0] - keys[i][0]);
  const secant = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / h[i]);
  const a = new Array<number>(n).fill(0);
  const b = new Array<number>(n).fill(0);
  const c = new Array<number>(n).fill(0);
  const d = new Array<number>(n).fill(0);
  if (startSlope === undefined) { b[0] = 2; c[0] = 1; d[0] = 3 * secant[0]; } else { b[0] = 1; d[0] = startSlope; }
  for (let i = 1; i < n - 1; i += 1) {
    a[i] = h[i];
    b[i] = 2 * (h[i - 1] + h[i]);
    c[i] = h[i - 1];
    d[i] = 3 * (h[i] * secant[i - 1] + h[i - 1] * secant[i]);
  }
  if (endSlope === undefined) { a[n - 1] = 1; b[n - 1] = 2; d[n - 1] = 3 * secant[n - 2]; } else { b[n - 1] = 1; d[n - 1] = endSlope; }
  for (let i = 1; i < n; i += 1) {
    const m = a[i] / b[i - 1];
    b[i] -= m * c[i - 1];
    d[i] -= m * d[i - 1];
  }
  const slope = new Array<number>(n).fill(0);
  slope[n - 1] = d[n - 1] / b[n - 1];
  for (let i = n - 2; i >= 0; i -= 1) slope[i] = (d[i] - c[i] * slope[i + 1]) / b[i];
  return (x: number) => {
    if (x <= keys[0][0]) return keys[0][1] + slope[0] * (x - keys[0][0]);
    if (x >= keys[n - 1][0]) return keys[n - 1][1] + slope[n - 1] * (x - keys[n - 1][0]);
    let i = 0;
    while (x > keys[i + 1][0]) i += 1;
    const [x0, y0] = keys[i];
    const [x1, y1] = keys[i + 1];
    const h = x1 - x0;
    const t = (x - x0) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * slope[i] + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * slope[i + 1];
  };
}

/**
 * The stance knee (deg) by the share of the stride since this foot's heel contact, before scaling to the body's
 * loading peak: near straight at contact, the loading bend at about 12 %, about 5 deg at mid-stance, then bending as
 * the heel rises. The other leg takes the hips from its contact (50 %), so the part after it is only a floor.
 */
const STANCE_KNEE = curve([[0, 4], [0.12, 14], [0.3, 5.5], [0.42, 5], [0.5, 10], [0.62, 35]], 0, 220);

let smoothStance: { key: string; curve: (x: number) => number } | undefined;
/** Walk round 6 (`?walkGait=smooth`): the stance knee with the trailing leg's bend at the other's contact (`trailKnee`). */
function smoothStanceCurve(): (x: number) => number {
  const t = WALK_SMOOTH_TUNING;
  const key = `${t.trailKnee},${t.trailFrom},${t.toeOffKnee}`;
  if (smoothStance?.key !== key) {
    smoothStance = { key, curve: curve([[0, 4], [0.12, 14], [0.3, 5.5], [t.trailFrom, 5], [0.5, t.trailKnee], [0.62, t.toeOffKnee]], 0, 220) };
  }
  return smoothStance.curve;
}

/** The stance knee, rad, with the loading bend scaled to `load` (rad) and to the walk's amplitude (0-1). */
export function stanceKnee(share: number, load: number, amplitude: number, smooth = false): number {
  const k = (smooth ? smoothStanceCurve() : STANCE_KNEE)(share) * DEG;
  const base = 4 * DEG;
  return base + (k - base) * (load / (14 * DEG)) * amplitude;
}

/**
 * The swing leg by the share of the stride since its heel contact (toe-off about 62 % to the next contact at 100 %):
 * the thigh from vertical (+ forward, deg), the knee (deg) and the ankle (+ dorsiflexion, deg). The knee peaks about
 * 57 deg at 71.5 % (before the body scale), the thigh reaches about 26 deg forward late in swing and is about 24 deg at contact, and the ankle
 * comes up from about 15 deg plantarflexed at toe-off to neutral by mid-swing.
 */
const SWING_THIGH = curve([[0.6, -12], [0.66, -6], [0.73, 6], [0.8, 17], [0.87, 24], [0.93, 26], [1, 24], [1.06, 20]]);
const SWING_KNEE = curve([[0.6, 31], [0.66, 47], [0.715, 57], [0.79, 48], [0.87, 26], [0.94, 8], [1, 4], [1.06, 8]]);
const SWING_ANKLE = curve([[0.6, -15], [0.66, -12], [0.74, -4], [0.82, 0], [1, 0], [1.06, -3]]);

/**
 * Walk round 5 (`?walkGait=smooth`): the late swing pulls the thigh back before contact (the swing leg's retraction, so
 * the heel meets the sand nearly at rest instead of being stopped there), and the knee arrives at the contact knee.
 */
export const SMOOTH_SWING = {
  thigh: curve([[0.6, -12], [0.66, -6], [0.73, 6], [0.8, 17], [0.85, 24], [0.9, 26.5], [0.95, 25], [1, 20], [1.06, 14]]),
  knee: curve([[0.6, 31], [0.66, 47], [0.715, 57], [0.79, 48], [0.87, 26], [0.94, 9], [0.975, 5.5], [1, 6.5], [1.06, 12]]),
};

/** The swing leg's angles (rad) at a share of the stride, the knee's peak scaled to `peak` and the step's `amplitude`. */
export function swingAngles(share: number, peak: number, amplitude: number, out: { thigh: number; knee: number; ankle: number }, smooth = false): { thigh: number; knee: number; ankle: number } {
  const a = Math.max(0, Math.min(1, amplitude));
  out.thigh = (smooth ? SMOOTH_SWING.thigh : SWING_THIGH)(share) * DEG * a;
  const k = (smooth ? SMOOTH_SWING.knee : SWING_KNEE)(share) * DEG;
  const base = 4 * DEG;
  // A shorter step swings the knee less, but it still folds enough to clear the sand.
  out.knee = base + (k - base) * (peak / (57 * DEG)) * (0.55 + 0.45 * a);
  out.ankle = SWING_ANKLE(share) * DEG * a;
  return out;
}

/** Hermite blend with zero slope and zero curvature at both ends (quintic smoothstep), for joint-speed continuity. */
export function smoother(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
}
