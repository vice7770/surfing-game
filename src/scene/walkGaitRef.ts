import { devParam } from '../devTools';
import type { SurferSex } from '../game/SurferChoice';

/**
 * Walk round 4: `?walkGait=ref` rebuilds the walk of `?beachWalk=run` from the smooth-walk reference (footage of women
 * and men and the gait literature: docs/research/new-rider/beach/walk-ref/2026-12-13-smooth-walk-reference.md; the
 * figures and their bands are in the walk record, docs/research/new-rider/beach/2026-12-11-board-carry-walk.md, "Walk
 * round 4"). Off by default; it acts only with `?beachWalk=run`, and only at a walk: it fades out as the gait turns to
 * a jog (weight 1 - gait.run), so the jog and the run are round 3's. Read like the base's other URL switches.
 */
export type WalkGaitMode = 'today' | 'ref';

export function walkGaitMode(search?: string, enabled?: boolean): WalkGaitMode {
  return devParam('walkGait', search, enabled)?.trim().toLowerCase() === 'ref' ? 'ref' : 'today';
}

/** His choice: the free arm's swing range as a scale on the reference default (1). Only the stills tool changes it. */
export const WALK_GAIT_TUNING = { armSwing: 1 };

const DEG = Math.PI / 180;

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

/** The stance knee, rad, with the loading bend scaled to `load` (rad) and to the walk's amplitude (0-1). */
export function stanceKnee(share: number, load: number, amplitude: number): number {
  const k = STANCE_KNEE(share) * DEG;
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

/** The swing leg's angles (rad) at a share of the stride, the knee's peak scaled to `peak` and the step's `amplitude`. */
export function swingAngles(share: number, peak: number, amplitude: number, out: { thigh: number; knee: number; ankle: number }): { thigh: number; knee: number; ankle: number } {
  const a = Math.max(0, Math.min(1, amplitude));
  out.thigh = SWING_THIGH(share) * DEG * a;
  const k = SWING_KNEE(share) * DEG;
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
