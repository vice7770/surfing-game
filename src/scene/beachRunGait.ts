/**
 * Beach run round 2 (`?beachWalk=run`): one gait from a slow walk through a jog to a run, set by speed. Every number
 * is a published adult gait value, read for barefoot sand with a board under one arm where the footage allowed; the
 * sources and the game's own measured values are in docs/research/new-rider/beach/2026-12-11-board-carry-walk.md
 * ("Beach run round 2"). Speeds in m/s, cadence in steps a second (both feet), angles in radians.
 */

/** The stick's tilt (0-1, after the dead zone) to the speed asked for: a slow walk, a walk, a jog, a run at full tilt. */
const PACE_TABLE: readonly (readonly [number, number])[] = [
  [0, 0], [0.12, 0.45], [0.45, 1.35], [0.62, 2.0], [0.78, 2.7], [1, 3.6],
];

/** The pace the keyboard and the D-pad walk at (a normal walk with a board, 1.35 m/s); the run key gives 1. */
export const WALK_PACE = 0.45;
export const TOP_SPEED = 3.6;
/** Speeding up and braking, m/s^2: about 2 s from standing to a run, and two or three braking steps from it. */
export const ACCELERATION = 2.2;
export const BRAKING = 3.2;
/** How hard the body can turn at speed (lateral acceleration on sand, m/s^2), and the fastest turn standing. */
const TURN_GRIP = 4.0;
const TURN_RATE_STANDING = 7;

export function paceToSpeed(pace: number): number {
  const p = Math.max(0, Math.min(1, pace));
  for (let i = 1; i < PACE_TABLE.length; i += 1) {
    const [p1, v1] = PACE_TABLE[i];
    const [p0, v0] = PACE_TABLE[i - 1];
    if (p <= p1) return v0 + (v1 - v0) * (p - p0) / (p1 - p0);
  }
  return TOP_SPEED;
}

/** The fastest heading change at a speed: a pivot when standing or walking slowly, an arc when running. */
export function turnRate(speed: number): number {
  return Math.min(TURN_RATE_STANDING, TURN_GRIP / Math.max(0.3, speed));
}

export interface RunGait {
  /** 0 walking, 1 running, blended between 1.8 and 2.2 m/s (the walk-to-run change is at about 2.0 m/s). */
  run: number;
  /** Steps a second. */
  cadence: number;
  /** Share of a stride each foot is on the sand (more than 0.5: double support; less: a flight). */
  duty: number;
  /** Where the ankle lands ahead of the hips, as a share of the ground covered while that foot is down. */
  landAhead: number;
  /**
   * The hips' up-down travel, peak to peak (m), below their highest, which is `sink` below standing (m): lowest just
   * after a landing walking (the legs spread), lowest at mid-stance running (the leg's spring), highest in the flight.
   */
  bounce: number;
  sink: number;
  /** The trunk's forward lean (rad) at steady speed. */
  lean: number;
  /** The free arm: its shoulder's swing either way, and the elbow's bend (rad). */
  armSwing: number;
  elbow: number;
  /** The swinging ankle's highest lift (m) and how late the foot comes through (1 even, more: the heel kicks back). */
  swingLift: number;
  heelKick: number;
  /** Foot pitch at landing (+ toes down: a forefoot landing; - a heel landing) and at toe-off, rad. */
  landPitch: number;
  pushPitch: number;
  /** The pelvis's turn and the chest's turn against it through the stride, either way (rad). */
  pelvisTurn: number;
  chestTurn: number;
}

const DEG = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

export function createRunGait(): RunGait {
  return {
    run: 0, cadence: 0, duty: 0, landAhead: 0, bounce: 0, sink: 0, lean: 0, armSwing: 0, elbow: 0, swingLift: 0,
    heelKick: 1, landPitch: 0, pushPitch: 0, pelvisTurn: 0, chestTurn: 0,
  };
}

/** The gait at a speed. */
export function runGait(speed: number, out: RunGait): RunGait {
  const v = Math.max(0, speed);
  const r = smooth((v - 1.8) / 0.4);
  out.run = r;
  // Walking: about 1.9 steps/s at 1.35 m/s, rising with speed; running: 2.7-2.85 steps/s at 2.5-3.6 m/s.
  const walkCadence = 1.35 + 0.42 * Math.min(v, 2.3);
  const runCadence = 2.35 + 0.13 * v;
  out.cadence = mix(walkCadence, runCadence, r);
  // Stance 62-66 % of the stride walking, 38-42 % running (a flight of about a quarter of each step).
  out.duty = mix(0.68 - 0.045 * Math.min(v, 2.3), 0.46 - 0.028 * v, r);
  out.landAhead = mix(0.42, 0.36, r);
  // The hips ride 4-5 cm walking (highest over the planted foot), 6-7 cm running (lowest over it).
  out.bounce = mix(0.02 + 0.035 * Math.min(v, 1.6) / 1.6, 0.07 - 0.004 * Math.max(0, v - 2.5), r);
  out.sink = mix(0, 0.045, r);
  out.lean = mix(1.5 * DEG + 0.8 * DEG * Math.min(v, 2), 9 * DEG, r);
  out.armSwing = mix((6 + 10 * Math.min(v, 2) / 1.35) * DEG, 30 * DEG, r);
  out.elbow = mix(22 * DEG + 12 * DEG * Math.min(v, 2) / 2, 88 * DEG, r);
  out.swingLift = mix(0.05 + 0.025 * Math.min(v, 2), 0.2 + 0.1 * Math.max(0, v - 2.3), r);
  out.heelKick = mix(1, 1.7, r);
  out.landPitch = mix(-20 * DEG * smooth(v / 1.2), 8 * DEG, r);
  out.pushPitch = mix(45 * DEG * smooth(v / 1.2), 65 * DEG, r);
  out.pelvisTurn = mix(4 * DEG * smooth(v / 1.35), 6 * DEG, r);
  out.chestTurn = mix(3 * DEG * smooth(v / 1.35), 8 * DEG, r);
  return out;
}

/**
 * The board's hold between Ross's walking carry (nose about level, a little down as the walk quickens) and the running
 * carry in the footage (nose down 25-35 deg, the board a little further onto its rail): pitch + nose down, roll, rad.
 * `run` is the carry's own blend (it lags the gait's: the arm re-grips the board).
 */
export function carryAngles(speed: number, run: number): { pitch: number; roll: number } {
  const walkPitch = 3 * DEG * smooth(Math.min(speed, 1.8) / 1.35);
  return { pitch: mix(walkPitch, 30 * DEG, run), roll: mix(22 * DEG, 25 * DEG, run) };
}
