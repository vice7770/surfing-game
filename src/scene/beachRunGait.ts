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

/**
 * Beach run round 3: what the ground under the walker does to the gait. `soft` is 0 on firm (wet, packed) sand and 1 on
 * soft dry sand; `grade` is the rise of the ground along the heading (+ uphill, m per m). Both 0 give round 2's gait.
 */
export interface GroundFeel {
  soft: number;
  grade: number;
}

const FIRM: GroundFeel = { soft: 0, grade: 0 };

/**
 * Round 3's three choices that are his to make, as scales on the shipped defaults (1): the hill lean's size, the soft
 * sand's speed cut and the free hand's finger curl. Only the stills tool changes them (0 shows round 2's look);
 * the game never does.
 */
export const ROUND3_TUNING = { hillLean: 1, softCut: 1, fingerCurl: 1 };

/**
 * The share of the stick's speed the ground allows. Soft dry sand: 10 % slower at a walk (preferred walking speed
 * 1.21 against 1.34 m/s on stable ground: Jafarnezhadgero et al. 2019; slowest on the deepest-sinking sand: Grant et
 * al. 2024), and 15 % at a run, the model's choice (sand costs walkers 2.1-2.7 times the energy of a hard surface and
 * runners 1.6 times: Lejeune et al. 1998; about 1.8 and 1.2 times: Zamparo et al. 1992). Uphill: 1.5 % slower per
 * percent of grade, at most 30 %, the model's choice (the cost of running rises steeply with grade: Minetti et al.
 * 2002). Downhill keeps the speed. Full references in docs/research/new-rider/beach/2026-12-11-board-carry-walk.md.
 */
export function groundSpeedShare(speed: number, ground: GroundFeel = FIRM): number {
  return softShare(speed, ground.soft) * hillShare(ground.grade);
}

function softShare(speed: number, soft: number): number {
  return 1 - ROUND3_TUNING.softCut * Math.max(0, Math.min(1, soft)) * mix(0.10, 0.15, smooth((speed - 1.35) / (TOP_SPEED - 1.35)));
}

function hillShare(grade: number): number {
  return 1 - Math.min(0.3, 1.5 * Math.max(0, grade));
}

/** Speeding up costs more on soft sand (about a quarter less push) and uphill. */
export function groundAcceleration(ground: GroundFeel = FIRM): number {
  return ACCELERATION * (1 - 0.25 * Math.max(0, Math.min(1, ground.soft))) * (1 - Math.min(0.4, 2 * Math.max(0, ground.grade)));
}

/**
 * The trunk's lean from vertical (rad, + forward) that a slope adds, at a speed: forward going up, back going down.
 * About the slope's own angle at a run uphill (the push that lifts the body leans it, as the push that speeds it up
 * does), less at a walk, and 0.6 of that back going down. Leroux et al. 2002 (walking at -10 to +10 %: the trunk and
 * pelvis tilt progressively forward uphill and backward downhill) gives the direction; the size is the model's.
 */
export function hillLean(speed: number, grade: number): number {
  const k = 0.4 + 0.6 * Math.min(1, Math.max(0, speed) / TOP_SPEED);
  const angle = Math.atan(grade);
  return ROUND3_TUNING.hillLean * k * (angle >= 0 ? angle : 0.6 * angle);
}

/**
 * How firm the sand is (1 wet and packed, 0 soft and dry) from the game's wash memory: `wetness` is
 * `WaterSurface.beachWetnessAt` (1 where the wash is or just was, fading over about 40 s: the darkened sand he sees),
 * `depth` the drawn water's depth there. Sand under the wash is firm; sand the wash left stays firm until its memory
 * fades below about 0.3 (roughly 50 s), and is soft once below 0.02 (about 2.5 min). Smooth in both, so crossing
 * from wet sand to dry changes the stride gradually.
 */
export function beachFirmness(wetness: number, depth: number): number {
  const wet = Number.isFinite(wetness) ? wetness : 0;
  const under = Number.isFinite(depth) ? smooth(depth / 0.02) : 0;
  return Math.max(under, smooth((wet - 0.02) / 0.28));
}

/** The gait at a speed, on the ground (round 2's gait on firm, level sand). */
export function runGait(speed: number, out: RunGait, ground: GroundFeel = FIRM): RunGait {
  const v = Math.max(0, speed);
  const r = smooth((v - 1.8) / 0.4);
  const soft = Math.max(0, Math.min(1, ground.soft));
  const grade = Math.max(-0.3, Math.min(0.3, ground.grade));
  out.run = r;
  // Walking: about 1.9 steps/s at 1.35 m/s, rising with speed; running: 2.7-2.85 steps/s at 2.5-3.6 m/s.
  // On soft sand the rhythm follows the speed the stick asks for on firm sand: the sand's slowing takes the steps'
  // length (the stride shortens), as below.
  const asked = v / softShare(v, soft);
  const walkCadence = 1.35 + 0.42 * Math.min(asked, 2.3);
  const runCadence = 2.35 + 0.13 * asked;
  // Soft sand: a longer cycle (Grant et al. 2024: the cycle lengthens on dry sand against a hard floor and wet sand).
  // Uphill at the same speed: 4.5 % more steps (so 4.3 % shorter ones) at a 7 % grade and 4.17 m/s (Padulo et al.
  // 2013, cited by Lu et al. 2025); downhill fewer, longer steps (the model's 0.4 of that, mirrored).
  const hillCadence = grade >= 0 ? 1 + 0.64 * grade : 1 + 0.4 * grade;
  out.cadence = mix(walkCadence, runCadence, r) * (1 - 0.04 * soft) * hillCadence;
  // Stance 62-66 % of the stride walking, 38-42 % running (a flight of about a quarter of each step). The foot stays
  // down longer on yielding sand (the model's), and uphill the flight shortens (13.7 % less at a 7 % grade: Padulo et
  // al. 2013, cited by Lu et al. 2025).
  out.duty = mix(0.68 - 0.045 * Math.min(v, 2.3), 0.46 - 0.028 * v, r) + 0.03 * soft * r + 0.27 * Math.max(0, grade) * r;
  out.landAhead = mix(0.42, 0.36, r);
  // The hips ride 4-5 cm walking (highest over the planted foot), 6-7 cm running (lowest over it). On soft sand the
  // hip and knee bend more (Grant et al. 2024: hip flexion grows with how far the foot sinks), so the hips ride lower.
  out.bounce = mix(0.02 + 0.035 * Math.min(v, 1.6) / 1.6, 0.07 - 0.004 * Math.max(0, v - 2.5), r);
  out.sink = mix(0, 0.045, r) + 0.015 * soft * Math.min(1, v / 1.35);
  // The trunk's lean from vertical (the hips-to-neck line, the rig turns each body to it): about 2 deg at a walk,
  // 7-8 deg running (the footage's runners lean 5-10 deg), plus the slope's.
  out.lean = mix(1.0 * DEG + 0.75 * DEG * Math.min(v, 2), 5.4 * DEG + 0.72 * DEG * v, r) + hillLean(v, grade);
  out.armSwing = mix((6 + 10 * Math.min(v, 2) / 1.35) * DEG, 30 * DEG, r);
  out.elbow = mix(22 * DEG + 12 * DEG * Math.min(v, 2) / 2, 88 * DEG, r);
  // The swinging foot lifts higher to clear soft sand.
  out.swingLift = mix(0.05 + 0.025 * Math.min(v, 2), 0.2 + 0.1 * Math.max(0, v - 2.3), r) + 0.02 * soft;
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
