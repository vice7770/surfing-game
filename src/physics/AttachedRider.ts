import { Quaternion, Vector3 } from 'three';
import { BoardBody } from './BoardBody';
import { REFERENCE_RIDER } from './boardReference';
import { LIP_CONTACT, LIP_QUERY_MARGIN, type LipContactParcel, type LipParcelSource } from './DetachedSurfer';
import type { BoardShape } from './boardShape';
import { armCarriagePlace, createArmCarriage, resetArmCarriage, stepArmCarriage, type ArmPlace } from './armCarriage';
import { bankLedger } from './bankLedger';
import { WATER } from './hullForces';
import { RISE_PATH, RisePath, type PathBody, type PathLeg } from './risePath';
import { RIDER_LEG } from './legSpring';
import { BackFootPress } from './backFootPress';
import { LATE_FALL, QuickHands } from './quickHands';
import { LineSnap, SnapMove, WallTurn } from './snapMove';
import { TurnForce } from './turnForce';
import { WaterPictureController } from './waterPicture';
import { WOBBLE } from './wobbleKnobs';
import { FRONT_PUMP_ARM_BACK, FRONT_PUMP_ARM_LIFT, FRONT_PUMP_ARM_REACH, FRONT_PUMP_DOWN, FRONT_PUMP_DROP, FRONT_PUMP_GATE_RISE, FRONT_PUMP_GATE_WAIT, FRONT_PUMP_LEGS_DEPTH, FRONT_PUMP_LEGS_PERIOD, FRONT_PUMP_TIME, frontPumpDip, frontPumpFade, frontPumpForce, frontPumpPressForce, frontPumpProfile, frontPumpRoom, frontPumpShare, frontPumpStance, frontPumpSwing } from './frontPump';
import { MinimumJerkTrack } from './MinimumJerkTrack';
import { SEAWATER_DENSITY as SEAWATER } from './PhysicalSurfWater';
import { createWaterSample } from './SurfWater';
import { RIDER_PARTS, deckHeight, duckPose, postureCenter, riderPartMasses, riderPartVolumes, riderPose, stanceFeet, type PosePhase, type StanceName, type SupportRegion } from './riderPosture';
import { ANKLE_HEIGHT, HIP_PITCH_INERTIA, HIP_PITCH_TORQUE, KNEE_STIFFNESS, MAX_PITCH, PITCH_DAMPING_TIME, StandingBody, kneeStrength } from './standingBody';
import { BED, CARRY_TIME, DOWN, FEET_DOWN, FEET_UNDER, FLESH, FLESH_TIME, GRIP_FREQUENCY, HANDS_APART, HANDS_DOWN, HANDS_FREE, HANDS_OFF, HANDS_RISE, LEVEL, PADDLE, LIMBS, LOW_RISE, LyingBody, OVER_HANDS, RISE, RISE_TIME, RISE_TOLD, STROKE, TILT, WEIGHTLESS, carried, carriedRate, invertSymmetric, lieDownTime, riseAt, rotateTensor, turnBetween, wayAt, wayEnd } from './lyingBody';
import { HIP_SHARE, HUMAN_ANKLE_DAMPING, HUMAN_ANKLE_STIFFNESS, HUMAN_BANK_FORWARD, HUMAN_BANK_GAIN, HUMAN_BANK_RATE_GAIN, HumanBalance, KneeRelease, MOTOR_LAG, rotorImpulse, stanceRoom } from './humanBalance';
import type { SurfWater, WaterSample } from './SurfWater';
import { PLAN_SPAN, PlannedTurn } from './plannedTurn';
import { choosePlan, checkPlanLibrary, createReactions, resetReactions, stepReactions, FLOW_ARM_REACH, FLOW_RAIL_CLEAR, FLOW_TILT_BAND, type PlanLibrary, FLOW_BRACE_FROM } from './threeFlow';
import SHIPPED_PLAN_LIBRARY from './threeFlowLibrary.json';
import { CONTROL_STEP, DEFAULT_WEIGHTS, FEET_STATION, PredictiveController, type CommandTuning, type EntryTuning, type TurnFirst, type SlipAim, type CalmTurn, SLIP_SHARE_THIRD, TWIST_DAMPING, TWIST_STIFFNESS, LEG_TWIST_CF8_DAMPING, costWeights, equivalentSpeed, railPull, railTableFor, stanceAt, type CaptureOmega, type DesignWeights, type PlantSpeed, type RailTable } from './predictiveBalance';
import type { RailRows } from './railRows';
import { WaveFrameGauge } from './waveFrame';
import type { StrokeSplash } from '../wave/SprayCloud';

/**
 * Contact limits of a body on a waxed deck (modelling choices, not measured):
 * friction of feet and of a prone body, the most a leg can push in body
 * weights, how long the rider can be airborne over the board, and how far the
 * body can be pushed off its posture and still recover.
 */
const FOOT_FRICTION = 0.9;
const PRONE_FRICTION = 0.7;
/**
 * How hard a body lying on the board can hold it, body weights (a modelling
 * choice): both hands on the rails. Calibrated in P4f: 30 ghost riders on the
 * Point's practice swell for 1.5 min kept hold of the board over a steepening
 * face at 0.6 (80 cues, 6 stands, all 6 riding ≥ 3 s) where 0.3 let the face
 * lift them off (34 cues, 2 stands).
 */
const PRONE_GRIP = 0.6;
const MAX_LOAD = 4;
/**
 * The legs' power limit (A-lite, the advisor's ruling 27, `legPower: 'cap'`; docs/research/board-in-water/a-lite): the
 * standing contact's net positive power on the board and body together, W per kg of the rider, at any instant
 * (LEG_POWER_PEAK, near a strong human's jump peak, about 4.4 kW at 73 kg) and over any LEG_POWER_WINDOW s
 * (LEG_POWER_HELD, about 1.5 kW). Absorbing energy (negative power) is not limited [provisional].
 */
export const LEG_POWER_PEAK = 60;
export const LEG_POWER_HELD = 20;
export const LEG_POWER_WINDOW = 0.5;
export const MAX_FLIGHT = 0.4;
export const RECOVERABLE_ERROR = 0.25;
/** The new surfer standing free (step 3.2): the board's substeps per frame (`standingSubsteps`); env override for the probes only. */
export const NEW_STANDING_SUBSTEPS = 16;
/** Share of the posture error closed per substep, and the fastest correction, m/s. */
const CORRECTION = 0.2;
const MAX_CORRECTION = 0.5;
/** Drag coefficient of a body part in water (the detached surfer's value). */
const PART_DRAG = 0.9;
/**
 * Lying along the board, each part sits in the wake of the one ahead: flow
 * along the body meets this share of the parts' sphere drag. A modelling
 * choice: with it the prone body and board drag about 45 N at 1.7 m/s, near
 * what a paddler's sustained power (tens of watts) can overcome.
 */
const ALONG_BODY_SHELTER = 0.1;
/**
 * Prone paddling, alternating arms:
 * - each arm's cycle cruising: 50 strokes a minute a side (the phase 5 physics
 *   plan, item 2.8; Nessler et al. 2019, a short board in a swim flume: 36–54 a
 *   side over 0.6–2.0 m/s; Rapture's paddle technique: a left-and-right cycle
 *   every 2–3 s cruising). It was 60, from Volschenk et al. 2021's sprints;
 * - the share of it spent pulling;
 * - the pull, from 0.485 m ahead of the board's middle to as far behind it (the
 *   shoulders to the hip), beside the rail: 0.97 m (Nessler et al. 2015: 970 ±
 *   77 mm; 0.90 m before);
 * - how deep the hand goes, and the hand and forearm's drag area (C_d 1.1 × 0.06 m²).
 *
 * The pull share is calibrated so a sustained flat-water paddle settles near
 * 1.6 m/s (plan §1.10, provisional, 1.5–2 m/s; it settled at 1.74 m/s at 60
 * strokes a minute). The hand then peaks at about 4.5 m/s relative to the
 * board, as in fast front-crawl strokes: faster, the drawn hand was read as
 * jumping at 30 Hz (`PointInertia`) and its stroke drawn differently by display
 * rate. Quasi-steady hand drag leaves out the hand's added mass and lift, which
 * the fast pull stands in for.
 */
const ARM_CYCLE = 1.2;
const PULL_SHARE = 0.28;
/**
 * The sprint (the phase 5 physics plan, item 2.8): as a wave picks the board up,
 * the last strokes quicken (Rapture, catching unbroken waves: a few hard, fast
 * strokes; Nessler et al. 2019: the rate rises with the speed, to 54 a side).
 * The arm's cycle shortens toward SPRINT_CYCLE, s, as the surface falls along
 * the heading from SPRINT_SLOPE to SPRINT_SLOPE_FULL (the face lifting the
 * tail), or at once with the pop-up cue, eased over SPRINT_TIME, s (about a
 * stroke). Modelling values.
 */
const SPRINT_CYCLE = 1.0;
const SPRINT_SLOPE = Math.tan((2 * Math.PI) / 180);
const SPRINT_SLOPE_FULL = Math.tan((8 * Math.PI) / 180);
const SPRINT_TIME = 0.4;
/**
 * The player's sprint paddle (the owner's choices of 2026-10-22: double-press the
 * paddle and hold it; `RideSession`'s PaddleReserve allowing). The strokes go over
 * to it over SPRINT_PADDLE_TIME, s, a quarter of a cruising stroke, and back as
 * it stops:
 * - each arm's cycle SPRINT_PADDLE_CYCLE, s: 70 strokes a minute a side (the
 *   owner's figure, from the sprint paddling studies: Sheppard et al. 2013,
 *   Nessler et al. 2019, Volschenk et al. 2021), from 50 cruising;
 * - the pulls overlap: SPRINT_PADDLE_PULL of each arm's cycle spent pulling, from
 *   PULL_SHARE's 0.28. Front-crawl swimmers go from catch-up toward superposition
 *   of the arms' propulsive phases as they speed up (Chollet, Chalies and Chatard
 *   2000, the index of coordination). Over the same 0.97 m the hand moves against
 *   the board at about the cruise's speed and pulls for more of the time;
 *   quickening alone, the hand ran so fast that the sprint settled at 2.4 m/s and
 *   took longer than the cruise to come up to it;
 * - a deeper catch: the hand SPRINT_PADDLE_DEPTH, m, down (HAND_DEPTH's 0.25),
 *   the forearm upright under it and the upper arm in the water, their drag area
 *   SPRINT_PADDLE_AREA times the hand's and forearm's (0.12 m², about a whole
 *   arm's at C_d 0.8–0.9, with the added mass of an arm driven hard into the
 *   catch, which quasi-steady drag leaves out): fitted to the top speed. It was
 *   2.4 until canyon-catch (2026-10-29), fitted while the stroke's slow ends,
 *   where the board outruns the hand, braked; with the hand feathering there
 *   (FEATHER_DRAG), 1.8 gives the same 2.08 m/s on flat water;
 * - the arm pulling all out: it gives way at SPRINT_PADDLE_LIMIT body weights,
 *   not HAND_FORCE_LIMIT's 0.4 (a modelling value). Sprint paddling is limited by
 *   pulling strength (Sheppard et al. 2012: relative pull-up strength predicted
 *   the sprint's 5–15 m times from a standing start, r = 0.88–0.94).
 * The arms pull at their limit for longer each cycle, so from rest the sprint has
 * more force; through the hand's and the body's drag it settles near 2.1 m/s on
 * flat water, against the cruise's 1.6 (the owner's "a third faster", reaching it
 * sooner). Averaged over a stroke: 2.06 m/s; 1 m/s in 0.55 s against the cruise's
 * 1.12; 90 % of its own top speed in 2.3 s against 2.4; the cruise's 90 % in 1.0
 * s against 2.4. The catch's own quickening (SPRINT_CYCLE) stays, free.
 */
const SPRINT_PADDLE_TIME = 0.3;
const SPRINT_PADDLE_CYCLE = 60 / 70;
const SPRINT_PADDLE_PULL = 0.43;
const SPRINT_PADDLE_DEPTH = 0.32;
const SPRINT_PADDLE_AREA = 1.8;
/** SPRINT_PADDLE_AREA as fitted before the hand feathered (the 'old' stroke, `AttachedRiderOptions.stroke`). */
const SPRINT_PADDLE_AREA_BROADSIDE = 2.4;
const SPRINT_PADDLE_LIMIT = 0.8;
const REACH = 0.485;
const HIP = -0.485;
const HAND_DEPTH = 0.25;
const HAND_OUTSIDE_RAIL = 0.08;
/**
 * The board's roll through each stroke (the phase 5 physics plan, item 2.8;
 * Nessler et al. 2019: 27–45° from rail to rail, more on smaller boards): the
 * paddler rolls toward each arm as it pulls, reaching with the shoulder. The
 * prone balance levels the board toward a roll that swings STROKE_ROLL, rad,
 * toward the pulling arm, at its most STROKE_ROLL_LEAD of a cycle before the
 * pull's middle (the board lags the body's shift about that much), and comes in
 * over STROKE_ROLL_TIME, s, as the board gets under way (full by
 * STROKE_ROLL_SPEED, m/s: the first strokes from rest are flat). On a face
 * (catching, or meeting whitewater, the surface tilted from STROKE_ROLL_CALM to
 * STROKE_ROLL_ROUGH) the paddler keeps the board flat: rolling into whitewater
 * capsized it under a hand pulling against the bore's upflow. Modelling values,
 * sized on flat water: the hips' 0.1 m reach rolls it 17–19° (from 7–10°); a
 * bigger reach rolled it further and threw the rider. The roll also keeps the
 * line in a quartering swell: without it, at 50 strokes a minute, the board
 * wandered 9–12° over the strokes (2–5° with it).
 *
 * The balance comes first (the paddle-balance fix, 2026-10-22; the "posture
 * first" principle of dual-task balance, Shumway-Cook and Woollacott: a body
 * keeps its balance before a second task's movement). The hips level the board
 * first, within their reach, and the stroke's swing takes only the reach the
 * levelling leaves. The swing alone asks more than the hips have: its rate,
 * 15° at 0.83 Hz, asks PRONE_ROLL_DAMPING × 1.37 rad/s, 0.22 m of the 0.1 m.
 * Asked together, as the swing's tracking error, the hips were held by the
 * swing whenever chop, a steering stroke or a face rolled the board the other
 * way: in a probe, 0.03–0.08 m toward the low rail while the board rolled
 * toward it at 50–70°/s. Past about 36° the hips' 0.1 m cannot right the board
 * (its roll with the hips held there, on flat water), so it capsized and the
 * rider slid off ('lost board'), in 8 of 55 paddling runs (chop, steering, a
 * face lifting the board at 30°) and 18 of 72 chop runs. On flat water the
 * board rocks as before (18.6° rail to rail).
 */
const STROKE_ROLL = (15 * Math.PI) / 180;
const STROKE_ROLL_LEAD = 0.35;
const STROKE_ROLL_TIME = 0.5;
const STROKE_ROLL_SPEED = 1.2;
const STROKE_ROLL_CALM = Math.tan((3 * Math.PI) / 180);
const STROKE_ROLL_ROUGH = Math.tan((8 * Math.PI) / 180);
/**
 * Swinging forward over the water (the riding-body plan, step 8; only the pull
 * pushes on the water), the drawn hand at mid-swing, m:
 * - this far out past its pulling line: the stroke's width, as Nessler et al.
 *   2015 measure it (170 ± 67 mm), where the pull's line beside the rail alone
 *   gives about 90 mm;
 * - this high over the deck, skimming the water: the wrist through about 370 mm
 *   up and down (Nessler et al. 2015: 424 ± 78). At 0.25 m, about the shoulder's
 *   height, the arm folded tight to pass it, turning fast enough that a 30 Hz
 *   display's smoothing read the turn as a jump.
 */
const RECOVERY_SWING = 0.1;
const RECOVERY_HEIGHT = 0.12;
const HAND_RADIUS = 0.08;
const HAND_DRAG_AREA = 0.066;
/**
 * The most one arm pushes or holds against the water, body weights (a modelling
 * choice): steady flat-water paddling needs at most 0.37 from a hand. The hand
 * moves on a fixed path over the board, so its drag grows with the board's
 * speed through the water; beyond this the arm gives way. Without the limit a
 * paddler buried on a steepening face drove a hand at 1.2–1.8 body weights and
 * slid off the board.
 */
const HAND_FORCE_LIMIT = 0.4;
/**
 * A pulling hand the board outruns (canyon-catch, 2026-10-29): the stroke sweeps the hand back over the board on a fixed
 * path at about 2.6–2.9 m/s on average (the sprint's and the cruise's), so once the board goes faster than that through
 * the water, the hand's palm would meet the water head-on from in front and brake. A paddler cannot pull water that
 * outruns the stroke and does not hold the palm against it: the hand slices in edge-on until the board slows, and the
 * arm drives in no broadside blade. Edge-on, a flat hand's drag is about a fifth of its broadside drag (Berger, de Groot
 * and Hollander 1995: the hand's drag coefficient falls from about 1.1 broadside to 0.2–0.3 at small pitch): its drag
 * area is FEATHER_DRAG of the pulling hand's then. Without it the sprint settled down a 12° face at 3.0 m/s against the
 * cruise's 3.9, slower the steeper the face (3.7 against 5.8 at 20°), and a paddler's sprint left Canyon waves behind
 * that the cruise caught. Flat-water paddling never outruns its hands (1.6 and 2.1 m/s), and is unchanged.
 */
const FEATHER_DRAG = 0.2;
/**
 * Steering lying down: paddling, the arm on the outside of the turn pulls
 * harder and the inside arm softer by this share; not paddling, the outside arm
 * sweeps alone. Board +x is its left, so turning left is a stronger right arm.
 */
const STEER_STROKE = 0.6;
/**
 * The side paddle's fast mode: not paddling, past SWEEP_FAST_FROM of the stick the sweeping arm quickens to
 * SWEEP_FAST_CADENCE times its strokes a second at full steer, and its pull reaches SWEEP_FAST_WIDE, m, further out from
 * the rail (a wider sweep, a longer arm about the board). Small steer keeps the old stroke for precision. The turn still
 * comes only from the hand's own drag, pulling water aft, so the glide is kept.
 */
const SWEEP_FAST_FROM = 0.5;
const SWEEP_FAST_CADENCE = 1.8;
const SWEEP_FAST_WIDE = 0.2;
/**
 * The fast sweep's shape (owner, 2026-11-09: "the arms look broken"): a long, flat pull through the water, SWEEP_FAST_PULL
 * of the cycle (0.28 slow), and a low recovery, RECOVERY_HEIGHT scaled by SWEEP_FAST_LOW, the kayak sweep's. The fast share eases
 * toward the stick over SWEEP_FAST_EASE, s, so stick noise never reshapes a stroke mid-way.
 */
const SWEEP_FAST_PULL = 0.45;
const SWEEP_FAST_LOW = 0.4;
const SWEEP_FAST_EASE = 0.25;
/**
 * A paddler keeps its line: with no steering asked for, the arm on the side to
 * turn toward pulls softer and the other harder, in proportion to the heading
 * error over HOLD_ANGLE, rad, and to the yaw rate over HOLD_ANGLE / HOLD_RATE_TIME
 * (a modelling choice for the paddler's own correction; the turn comes only
 * from the strokes' drag). Steering sets a new line.
 *
 * Under way it reads the line over the strokes, the heading error and the yaw
 * rate smoothed over HOLD_SMOOTHING, s: each arm's pull yaws the board toward
 * the other side until the next (±0.3 rad/s at 50 strokes a minute), and read
 * at once the correction softened the very arm pulling, by 40–60 % at the end of
 * its pull, and the paddle settled at 1.3 m/s. From rest, before the fins grip,
 * it reads them at once, the smoothing coming in by HOLD_SMOOTHING_SPEED, m/s.
 * The gains were 10° and 0.5 s at 60 strokes a minute, read at once.
 */
const HOLD_ANGLE = (6 * Math.PI) / 180;
const HOLD_RATE_TIME = 0.65;
const HOLD_SMOOTHING = 0.5;
const HOLD_SMOOTHING_SPEED = 1.5;
/**
 * Lying down, the legs trailing past the tail sit in the board's wake: flow
 * along the body meets this further share of their drag (a modelling choice).
 */
const WAKE_SHELTER = 0.5;

/** Fraction of a sphere under a level surface `depth` above its centre. */
function submergedFraction(depth: number, radius: number): number {
  if (depth <= -radius) return 0;
  if (depth >= radius) return 1;
  const wet = depth + radius;
  return (wet * wet * (3 * radius - wet)) / (4 * radius * radius * radius);
}

/**
 * Balance: the rider moves its centre of mass so the centre of pressure sits
 * where it wants it (the middle of the support, or toward a rail when steering),
 * closing the gap with time constant BALANCE_TIME. How far the body can shift,
 * across and along the board: the hips lying down, the whole upper body standing.
 */
const BALANCE_TIME = 0.15;
/** Lying down the hips shift only across the board: fore and aft is trim, not balance. */
const PRONE_SHIFT = { x: 0.1, z: 0 };
/**
 * Lying down, balance is the board's roll. A shortboard under a prone rider
 * floats awash with the body's weight above it, and on its own the pair
 * capsizes (a board tipped 15° on flat water rolls over in about 2 s). A
 * paddler keeps it level by shifting toward the high rail: m of shift per rad
 * of roll and per rad/s of roll rate (a modelling choice).
 *
 * The level it keeps is the water's under the board, not the world's (the
 * paddle-balance fix, 2026-10-22). Lying awash, the body moves with the surface
 * water, and the vertical it feels is the surface's normal: the otoliths sense
 * gravity less the head's acceleration (Angelaki and Cullen 2008), and for
 * water moving under gravity that is normal to the free surface, a surface of
 * equal pressure (Euler's equation: g − a = ∇p / ρ). The rate is the board's own
 * (the semicircular canals sense rotation). Levelled to the world's horizontal
 * across sloping water (chop, or a swell or a face crossed at an angle), the
 * hips held the board against the water's own level and spent their reach on
 * it: in a probe's chop (Hs 0.65–1.55 m at 2.2–4.2 s, `ChopWater`), with the
 * balance first (STROKE_ROLL), 3 runs of 72 still capsized, all in seas too
 * steep to stand unbroken (slopes to 23–28°); none level with the water. On
 * flat water the two levels are one.
 */
const PRONE_ROLL_SHIFT = 0.4;
const PRONE_ROLL_DAMPING = 0.16;
const STANDING_SHIFT = { x: 0.35, z: 0.25 };
/**
 * Fore and aft, where the load sits is trim, not balance: the rider only keeps
 * the centre of pressure within TRIM_FREEDOM, m, of where it holds it, clear of
 * the feet's edges.
 *
 * Standing, W/S set where it holds it (the phase-5 physics plan's W2, option (a)
 * of batch B's record, the owner's decision of 2026-10-22): TRIM_PRESSURE of half
 * the stance toward the front foot or the back, so full S holds 0.40 of the load
 * on the front foot, full W 0.60 and nothing 0.50 (toward the coaching's 70/30:
 * Rapture's top turn on the back foot, Cornish Wave's driving forward). The
 * board's own pushes still move it within the 0.2 m zone before the rider
 * re-centres. The plan's 0.30 / 0.70 broke the bars (with a 0.1 m zone 34 tests,
 * with 0.2 m the coached cutbacks: 4.21–4.44 m/s against 4.5): on still water
 * every carve sheds 0.2–0.6 g, and the pressure held back sinks the tail into
 * it. Until then the zone sat about the middle and W/S moved only the upper body
 * (TRIM_SHIFT, kept as the feed-forward). Landing from a pop-up holds the middle:
 * the landing loads the front foot (72/28 in the laboratory study).
 */
const TRIM_FREEDOM = 0.2;
const TRIM_PRESSURE = 0.2;
/**
 * Carried upright (landing from a pop-up, and standing below planing), balance
 * keeps the centre of pressure within LATERAL_FREEDOM, m, of the middle of the
 * feet across, and steering leans the upper body toward the rail by up to
 * MAX_LEAN, m, as before the bank.
 */
const LATERAL_FREEDOM = 0.06;
const MAX_LEAN = 0.2;
/**
 * The body banks only while the board planes: its speed through the water over
 * PLANING_SPEED, m/s, and until it falls under PLANING_DROP. Below planing the
 * hull gives the ankles nothing to push against (the carve lab's held rider
 * capsized its board at 3 m/s), and a banked body tipped over on a slow board
 * after the pop-up (the Canyon's ride report); off the plane it stands back up
 * and is then carried upright. Snapped upright at once, a body banked in a
 * slowing carve threw the board onto its rail.
 */
const PLANING_SPEED = 4;
const PLANING_DROP = 3;
/** Off the plane, the body stands back up on its ankles first, and is carried upright once within this bank, rad, and bank rate, rad/s. */
const UPRIGHT_BANK = (2 * Math.PI) / 180;
const UPRIGHT_RATE = 0.2;
/**
 * Standing, the body banks on its ankles and knees (the turn redesign): an
 * inverted pendulum over the feet whose bank θ from the vertical, toward the
 * board's +x side (its left, the same for either stance), is an eighth unknown
 * in the board's solve. The ankle couples it to the board's roll φ with
 * ANKLE_STIFFNESS, N·m/rad, and ANKLE_DAMPING, N·m·s/rad (`rollModel`'s pick):
 * τ = k (θ − φ − δ) + c (θ̇ − φ̇).
 *
 * The balance sets the ankle's rest δ from the bank asked for, the body's bank
 * and its rate, BANK_GAIN (θ_ref − θ) − BANK_RATE_GAIN θ̇, through a motor lag of
 * BALANCE_LAG, s (without it the feedback rang from one substep to the next
 * through the light board). In a steady carve the ankle rests, so the body and
 * the rail bank as far as asked: the reference gain is the bank gain. The
 * balance reads nothing of the board's roll or the turn's pull: fed back, both
 * drove the board's 3–5 Hz roll-yaw wobble (P4e's Mode B).
 *
 * The planing board is stiff in roll about the rider's load line (850–1,700
 * N·m/rad, the carve lab's plant), so the rail follows the body's bank and the
 * rest only trims it; past ANKLE_REST_RANGE, rad, the feet's pressure reaches
 * their edges and more only rolls the board away onto its rail (`rollModel`'s
 * `bankAuthority`). Steering asks for up to RAIL_RANGE of bank (50°, chosen
 * with the user over 40–45°: a stronger turn, and a stall if it is held
 * uphill), eased in over REFERENCE_TIME, s, at up to REFERENCE_RATE, rad/s; the
 * heading hold and the hand ask for up to HOLD_BANK, rad. Past MAX_BANK the body
 * is off its posture.
 *
 * Steering into a lean (past STEER_DEADBAND, toward a bank past UPRIGHT_BANK)
 * that the body lags by more than the feet's linear range (ANKLE_REST_RANGE /
 * BANK_GAIN, about 2°), the feet never roll the board away from it: the upper
 * body's swing throws the body into the lean, and the feet only catch it (the
 * rail-change study). The planing hull turns hard on a small roll (a held board
 * rolled 8° turns at 0.8 rad/s at 7 m/s). So the feet's push that threw the body
 * into a new lean first swung the board the wrong way. At the top of the face
 * that pointed it up to stall while the body fell in at 3 rad/s; in a rail change
 * it dug the old rail (it still may while the bank asked for crosses over, about
 * 0.2 s); mid-carve it pumped the rail in the roll–yaw wobble. Within the linear
 * range the feet hold a steady carve: the swing is a rotor and holds no steady
 * torque, and given a carve's small steady rest across a face it wound to its
 * range, after which a held partial steer turned the wrong way (the final
 * review). Unsteered, near upright, the heading hold, the hand and a shove keep
 * the feet's whole range.
 *
 * The projection (the movement-flow spec: Compress released, the legs extend, the
 * rail neutral): while the legs extend out of a crouch or Compress with no lean
 * asked for, the body still banked (past UPRIGHT_BANK) from the turn it leaves and
 * the board planing, the feet hold the board neutral under the body, an ankle rest
 * of nothing, and the upper body's swing takes the rest of what the balance asks.
 * Rolling the board on past the body there (the counter-steer above) held the rail
 * 14–16° past the bank at its bite while the extension loaded it with 2–2.9 body
 * weights: the old turn closed up, the board skidded out once the legs were
 * straight, and on the deep U the rider fell within a second of letting go at
 * 25–40° from the fall line (on the Wave Pool the projections lost about 40% of
 * their speed, and 4 riders in 21 reached a cutback).
 * Rolled flatter than the body instead, the feet threw it into the turn (the turn
 * redesign's lesson: the hull rights about the rider's load line).
 */
const ANKLE_STIFFNESS = 800;
const ANKLE_DAMPING = 80;
/**
 * **Step 3.8c (`ankleLever`)**: the leg's length standing tall, m — the centre of mass over the feet along the leg at the
 * stand (`legLength`, measured on the bench's tall rides; `docs/research/stability/deep-lean/README.md` §4) — at which the
 * across ankle keeps its 800 N·m/rad. Below it the switch scales the ankle's spring and damper by L / ANKLE_LEVER_TALL.
 */
export const ANKLE_LEVER_TALL = 0.846;
/** Step 3.8d (`leanMetres`): the largest k, a guard on the factor itself (the tuck's height ratio is about 2.2). */
const LEAN_METRES_MAX = 2.5;
/**
 * Step 3.8e (`rollEdge`): the edge, as the balance predicts the board's roll toward the steer (rad) and the rider's moment
 * on the board (N·m), registered from 3.8d's rows before any of this round's (`roll-edge/REGISTRATION.md`): `'on'` 22° and
 * 65 N·m, `'low'` (the margin arm) a step lower, 20° and 60 N·m. The edge lets go once either is ROLL_EDGE_BAND below.
 */
const ROLL_EDGE_ON = { roll: (22 * Math.PI) / 180, moment: 65 };
const ROLL_EDGE_LOW = { roll: (20 * Math.PI) / 180, moment: 60 };
const ROLL_EDGE_BAND = { roll: (2 * Math.PI) / 180, moment: 5 };
/**
 * Step 3.8g (`rollEdge: 'ahead'`): the horizon the edge's key is run forward by, s — the board's roll answering the lean
 * sent about 0.24 s later (3.8e's chain, the coordinator's own measure, `roll-edge/README.md` §14.1), on the tick grid (15
 * ticks). The `edgeAhead` knob (probes only, `wobbleKnobs.ts`) sets another horizon; 0 is 3.8e's key, read now.
 */
export const EDGE_AHEAD_TAU = 0.25;
/**
 * **Step 3.8p (`boardFirst`): the board-first reversal** (`docs/research/stability/board-first/`, its REGISTRATION.md).
 * - BOARD_FIRST_CROSS, s: a reversal is the stick past its deadband on one side and then on the other with no more than
 *   this between (inside the deadband). A pad flicked through centre spends one or two frames inside; the keys' ramp
 *   (RAMP_TIME 0.2 s for a full stick) crosses the ±0.05 deadband in 0.02 s; a release and a press the other way within a
 *   quarter second is a reversal by intent, while the old turn's run-on still turns the board (3.8k: about 0.5 s).
 * - BOARD_FIRST_CAP, s: the window's longest. The hips' full torque swings the upper body through its twist range in
 *   about this time (the registration's §2), and real top turns take 0.17 s of video time (V10).
 * - BOARD_FIRST_DELAY, control ticks: the board's yaw rate the window ends on, as the rider feels it (BALANCE_DELAY late).
 */
export const BOARD_FIRST_CROSS = 0.25;
export const BOARD_FIRST_CAP = 0.3;
const BOARD_FIRST_DELAY = 6;
/**
 * **Step 3.8r (`reverseDip`): the reverse turn through the body** (`docs/research/stability/reverse-dip/`, its REGISTRATION.md).
 * At the stick's reversal (3.8p's trigger, BOARD_FIRST_CROSS) the legs' depth target sinks from the stance held toward
 * REVERSE_DIP_HALF of the gap to the next rung below it (3.8q's E2: tall to 0.15 m, Compress to 0.375 m; the tuck has no
 * rung below), holds there for REVERSE_DIP_LOW s or until the stick leaves the new side, then comes back to the stance held
 * over REVERSE_DIP_RETURN s (a smoothstep), never above it. The legs reach the target at their own pace, as 3.8n's sink.
 * - REVERSE_DIP_LOW: 3.8n's TURN_DIP_LOW, the low 3.8q's E2 ran with. A reversal's lean asked crosses zero 0.63 s after the
 *   stick (3.8o, at LEAN_IN_RATE) and about 0.32 s with the pace doubled, so the low covers the crossing either way.
 * - REVERSE_DIP_RETURN: 3.8n's TURN_DIP_RETURN (the clip's low-to-tall less the legs' catch).
 * - REVERSE_DIP_HOME, m: the dip ends once its return is over and the legs are within this of the stance held's target.
 */
const REVERSE_DIP_HALF = 0.5;
const REVERSE_DIP_LOW = 0.7;
const REVERSE_DIP_RETURN = 0.6;
const REVERSE_DIP_HOME = 0.005;
/**
 * **Step 3.8u (`entryPace`): the turn's entry through the body** (`docs/research/stability/entry-pace/`, its REGISTRATION.md).
 * At the stick's onset from centre (past the deadband from inside it, not a reversal by BOARD_FIRST_CROSS, Snap not held)
 * the legs' depth target sinks as 3.8q's E2 (`?turnDip=sink-half` on `claude/dip-order`): from the stance held toward
 * ENTRY_SINK_HALF of the gap to the next rung below it (tall to 0.15 m, Compress to 0.375 m; the tuck has none), held
 * ENTRY_SINK_LOW s or until the stick is back inside the deadband, back to the stance held over ENTRY_SINK_RETURN s (a
 * smoothstep), never above it; it ends once the legs are within ENTRY_SINK_HOME of the stance held's target. These are E2's
 * values (3.8n's TURN_DIP_LOW, TURN_DIP_RETURN, TURN_DIP_HOME and 3.8q's TURN_DIP_HALF), and 3.8r's REVERSE_DIP_* are the same.
 */
const ENTRY_SINK_HALF = 0.5;
const ENTRY_SINK_LOW = 0.7;
const ENTRY_SINK_RETURN = 0.6;
const ENTRY_SINK_HOME = 0.005;
/** Step 3.8u: the arms of `?entryPace=…` (`AttachedRiderOptions.entryPace`). */
export type EntryPace = 'sink-pace' | 'compress' | 'pace' | 'pace-compress';
/** Step 3.9b: the arms of `?stanceFwd=…` (`AttachedRiderOptions.stanceFwd`): cm toward the nose. */
export type StanceFwd = '5' | '10' | '15';
/** Step 3.9d (`?carveRelease`): the exit, carve forward and release back (see `AttachedRiderOptions.carveRelease`). */
export type CarveRelease = 'r1' | 'r2' | 'r3';
/**
 * Step 3.9d (`carveRelease`, `docs/research/stability/carve-release/REGISTRATION.md`): the registered values.
 * - CR_STEER: r2's pressure target forward while steering, m; CR_BACK: the move back at the release from where he steered, m.
 * - CR_PUSH: the ankle's push, rad on the active rest's command (back at the release, forward at r2's onset), for
 *   CR_PUSH_TIME, s (the lab's fast lever: 3.9d question 2).
 * - CR_HOLD_MIN: the stick held at least this long on one side before a release acts, s.
 * - CR_FLAT: the release ends once the board's rail on the water is under this, rad (after the push), or after CR_MAX, s;
 *   then the target eases back to the stance over CR_EASE, s.
 */
const CR_STEER = 0.1;
const CR_BACK = 0.15;
const CR_PUSH = 0.3;
const CR_PUSH_TIME = 0.2;
const CR_HOLD_MIN = 0.3;
const CR_FLAT = (10 * Math.PI) / 180;
const CR_MAX = 1.0;
const CR_EASE = 0.3;
/** Step 3.9e (`?exitEarly`): the arms (see `AttachedRiderOptions.exitEarly`). */
export type ExitEarly = 'x1' | 'x2';
/**
 * Step 3.9e (`exitEarly`, `docs/research/stability/exit-early/REGISTRATION.md`): the ease's trigger. The release acts once the
 * stick's deflection toward the turn drops below EE_FRAC of its peak since the onset, while still past the deadband and
 * lower than on the substep before (moving toward centre), after CR_HOLD_MIN on that side with Compress held.
 */
const EE_FRAC = 0.7;
/** Step 3.9l (`?hipLead`): the arm (see `AttachedRiderOptions.hipLead`). */
export type HipLead = 'compress';
/**
 * Step 3.9l (`hipLead`, `docs/research/stability/hip-lead/REGISTRATION.md`): the throw's planned demand on the hip-across
 * rotor, N·m (at most SWING_TORQUE, the rotor's own bound), and its window from the onset, s. The probe-only knobs
 * `hipLeadTorque` and `hipLeadTime` (`wobbleKnobs.ts`, read by no address) move them for the sweep. 100 N·m for 0.10 s is
 * the sweep's E1g cell (part 2, the coordinator's ruling of 2026-12-09; it did not pass G0's wrong-way clause).
 */
export const HIP_LEAD_TORQUE = 100;
export const HIP_LEAD_TIME = 0.1;
/**
 * Step 3.8g (`'ahead'`): the levels the key ahead is read against, by horizon (ticks): 3.8e's 22° and 65 N·m plus the key's
 * own median bias at that horizon (the forward run less the rows at its own time; deep turns, tS 1.0–2.0, 3.8d's H and M
 * rides read out with the switch off; `edge-ahead/REGISTRATION.md` §3), rounded to 1° and 5 N·m: +5.0° and −5.1 N·m at
 * 0.25 s, +7.5° and −6.0 N·m at 0.40 s. Any other horizon (the knob), 0 included, reads 3.8e's ROLL_EDGE_ON.
 */
const EDGE_AHEAD_LEVELS: Record<number, { roll: number; moment: number }> = {
  15: { roll: (27 * Math.PI) / 180, moment: 60 },
  24: { roll: (30 * Math.PI) / 180, moment: 60 },
};
/** Step 3.8g (the `edgeReadout` knob, probes only): the horizons the read-out logs, s. */
export const EDGE_AHEAD_READ = [0.1, 0.15, 0.2, 0.25, 0.3, 0.4] as const;
/** Step 3.8d (`turnDip`, a diagnostic): how long Compress is let go as the stick starts a turn, s. */
const TURN_DIP_RISE = 0.25;
const BANK_GAIN = 7.4;
const BANK_RATE_GAIN = 3.6;
const BALANCE_LAG = 0.01;
const ANKLE_REST_RANGE = 0.25;
/**
 * **What ANKLE_REST_RANGE is made of** (step 3.3k), so that `ankleRange: 'load'` can read the same formula with the
 * live numbers rather than invent a second constant. `rollModel.bankAuthority` derives the rest at which the feet's
 * centre of pressure reaches the sole's edge as `footReach · m g / series`; ANKLE_REST_RANGE = 0.25 rad is that rest
 * at **one body weight** on `footReach` = ANKLE_REST_REACH = 0.13 m, which is `riderPosture.ts`'s own standing support
 * half-width (`feet: { xMin: −0.13, xMax: 0.13 }`), the 0.13 m `soleBound` and `predictiveBalance`'s `feetReach`
 * already use, and a hull of about 730 N·m/rad. So the nominal sole moment the shipped 0.25 rad stands for is
 * `m g × 0.13` — 95.7 N·m at 75 kg — and the live one is `soleBound()`.
 */
const ANKLE_REST_REACH = 0.13;
/** `ankleRange: 'wide'`: the factor on ANKLE_REST_RANGE. 2, so the bound is ±28.65°, and no geometry pays for it (step 3.3k). */
const ANKLE_RANGE_WIDE = 2;
/**
 * **The hip's trigger** (step 3.2x): the gain the hip's swing rotor is driven at on `HumanBalance.sensedCaptureHip` —
 * the capture point past HIP_SHARE of the feet's half-width across, m, delayed BALANCE_DELAY — in N·m/m.
 *
 * **It is 0: measured, and not kept.** Step 3.2w measured the new rider falling **12 of 12 riding in trim with the
 * stick never touched**, with the hip delivering 0-8 N·m and 0.3 degrees of swing, because it was fed only what the
 * ankle's own command asked past HIP_SHARE x ANKLE_REST_RANGE (11.5 degrees of a rest the predictor asks 2.6-14.4 of)
 * instead of the quantity this design names - "the hip once the feet's pressure passes HIP_SHARE of their reach".
 * Step 3.2x wired it to that quantity and measured the ladder (`3.2/README.md` Part 22):
 * - the trigger works. The hip now opens 0.22-1.17 s into every run and delivers **35-264 N.m and up to 68.8
 *   degrees of swing**, and the board's rail peak falls - at 20 degrees of face slope from 13.8-34.4 to 5.9-24.4
 *   degrees, 12 runs a cell. The sign is confirmed against its own reverse, which falls sooner;
 * - and it does not stand him up. **12 of 12 fall at every gain from 500 to 8,000 N.m/m**, and across five face
 *   slopes, 60 runs a gain paired run for run against the hip off: 2,000 N.m/m falls **sooner in 36 of 60**, 1,000 in
 *   32 of 60, 500 in 18 of 60 and later in 33. The 16-degree acceptance cell is the one cell that flatters it
 *   (11 later, 0 sooner at 2,000); its four neighbours do not, so that cell is not the population.
 * This is step 3.2w's own ankle trade, measured again on the other limb: **whatever limb holds the roll adds across
 * speed, and the capture point counts across speed at 1/omega0 ~ 0.29 m per m/s.** So the hip is wired and left off,
 * and the signal and this switch are the apparatus the plant's own round needs; it is not a gain to be tuned.
 */
const HIP_CAPTURE_GAIN = 0;
/**
 * **And step 3.5i measured it once more, at the value its units derive, and once more did not keep it.**
 * `HIP_CAPTURE_GAIN`'s unit is N·m per metre, and `m g × d` — **716 N·m/m** at 73 kg — is the rotor torque whose own
 * angular momentum rate relieves the demanded centre of pressure by exactly `d` (the identity in
 * `AttachedRiderOptions.bodyBank`), so it is the one value that is derived rather than swept. **With the contact's
 * own missing term in place beside it** — which is what 3.2x could not have had — it still costs: on 90 Canyon
 * riders turning on the owner's address, the contact term **alone** gives `tip` in 66 of 90 and a median ride of
 * **1.083 s**, and the same term **with** this drive at 716 N·m/m gives `tip` in 76 of 90 and **0.917 s**. The drive
 * alone, with no contact term, gives `tip` in **90 of 90** and 1.158 s. So the ordering is
 * **term < term + drive < drive alone**, and 3.2x's *"the more the hip throws, the sooner he falls"* survives the
 * correction that was supposed to pay for it — step 3.2z names the reason: `reachAcross` credits the fall test on the
 * hip range **remaining**, so a rider who spends the range to move his weight is credited with nothing left to catch
 * it. **Left at 0 for the third time, with the third measurement.**
 */
/**
 * **The ankle rest's slew bound**, rad/s (step 3.2x, `HumanBalance.lagRest`): the most the commanded rest can travel
 * per second.
 *
 * **It is Infinity - no bound: measured, and not kept.** Step 3.2w named the unbounded rest as the mechanism behind
 * its gain-3 cell's 0.38-0.43 s falls (the rest slewed 0.29 rad in 0.2 s and threw the centre of mass across at
 * 1.44 m/s). Step 3.2x bounded it and **that attribution does not survive**: on 3.2w's own gain-3 law, 12 runs a
 * cell, a bound of 1.5 rad/s cuts the ankle's peak torque from 181-290 to **59-162 N.m** - into a human's own band,
 * which is worth having on its own terms - and holds the rail to 3.5-8.0 degrees, and **the falls are unchanged at
 * 0.38-0.45 s against 0.38-0.43**. On the shipped predictor it changes nothing at all (0.77-1.70 s at 0.5, 1.5, 4 and
 * Infinity rad/s, the same twelve runs). At 0.5 rad/s with the hip on it is worse. A human ankle does have a bound and
 * this is where it would go; it is off because nothing measured here turns on it (`3.2/README.md` Part 22 Section 4).
 */
const ANKLE_REST_RATE = Number.POSITIVE_INFINITY;
/**
 * **The deck's roll in the ankle's rest**, 0-1 (step 3.2x): the share of the board's own roll about the heading the
 * ankle's rest carries, which is how a person stands plumb on a slope - the ankle opens by the slope's angle and the
 * body stays over the middle of its feet.
 *
 * **It is 0: measured, and not kept.** Step 3.2w measured the new rider's ankle span at 0.3-1.6 degrees median on a
 * deck rolled 8.8 degrees and climbing, against the old rider, whose body holds 0.8-3.3 degrees of the world vertical
 * while the deck sits at the face's own tilt - so the new rider stands square to a capsizing deck. At 1 this does
 * open the ankle (span median 3.8-7.8 degrees, peak 10.2-22.3) and does bring the body's bank peak down from
 * 20.7-65.7 to **12.1-34.6 degrees**, 12 runs - and **12 of 12 still fall**, at 0.53-4.32 s, and with the hip's
 * trigger at 2,000 N.m/m as well it is worse (0.48-1.68 s). It cannot carry a deck past ANKLE_REST_RANGE's own
 * 14.3 degrees, which is where the capsize goes (`3.2/README.md` Part 22 Section 5).
 */
const ANKLE_PLUMB = 0;
const RAIL_RANGE = (50 * Math.PI) / 180;
const REFERENCE_TIME = 0.05;
const REFERENCE_RATE = 5;
const HOLD_BANK = 0.1;
const MAX_BANK = (70 * Math.PI) / 180;
/**
 * The rider leans no further than a turn of TURN_RADIUS, m, can hold at the
 * board's speed, atan(v² / (g R)): 48° at 7 m/s, 39° at 6 m/s, 11° at 2 m/s.
 * The board carves about 4.3 m on a 50° rail (7.4 m/s at 1.7 rad/s; Forsyth et
 * al. 2024's bottom turns run at 3.8 m). Leaning for a tighter turn than that,
 * the body fell into it as the turn slowed, and a rider steering hard at 1–2
 * m/s after a pop-up banked to 70° with no turn under it (the Canyon's ride
 * report).
 *
 * The speed is the board's through the water under it, as planing reads it:
 * the carve's hull and fins feel only that. Read over the ground (until the
 * phase-5 follow-up, 2026-10-22), a board climbing a wave's face, whose water
 * runs shoreward under it (the medians on the Beach's and the Point's faces at
 * Medium: about 1.1 m/s half way up, 1.4–1.7 near the top), read 18 % slower
 * than it ran through the water, and leaned 10° less into a top turn or cutback.
 */
const TURN_RADIUS = 4.5;
/**
 * The rail bites up to RAIL_BITE, rad; past it the board bogs (the carve lab: 6
 * → 2 m/s in 0.6 s at 60–65°). The feet brake the body's fall into a turn by
 * rolling the board further onto its rail, so past the bite their room to do so
 * closes over RAIL_EASE, rad, and the upper body's swing brakes it instead.
 *
 * The rail bogs against the water it cuts, so its roll is read from the water's
 * surface under the board (the phase-5 physics plan's item 2.4 B, the owner's
 * decision 9 of 2026-10-22); the carve lab measured the bite on flat water, where
 * the two agree. Read from the world's level, a board running along a 30° face
 * had its downhill rail (a redirect's: the heels frontside, the toes backside)
 * past the bite 18° into the water, and Compress's pull off, while its uphill
 * rail bit on to 78°. The ankle and the body's bank stay against gravity.
 */
const RAIL_BITE = (48 * Math.PI) / 180;
const RAIL_EASE = (4 * Math.PI) / 180;
/**
 * The upper body's swing (the turn redesign, with the user): the torso and arms
 * swing about the forward axis as a rotor of SWING_INERTIA, kg·m², within
 * ±SWING_RANGE, rad, driven from the hips at up to SWING_TORQUE, N·m
 * (provisional). What the balance asks of the feet beyond their range goes to
 * the swing, sized by SWING_SERIES, N·m/rad (the ankle and the planing hull in
 * series at 7 m/s: 800 and 860). Its reaction turns the body on its feet; the
 * board feels only the push at the feet. It swings back at SWING_FREQUENCY,
 * rad/s, only once the feet can carry the body again (the rest asked for within
 * SWING_RELEASE, rad, of their range): given back while the body still needed
 * it, the momentum threw the rider into the turn.
 */
const SWING_INERTIA = 10;
const SWING_TORQUE = 200;
const SWING_RANGE = 1.2;
const SWING_SERIES = 430;
const SWING_FREQUENCY = 1.5;
const SWING_RELEASE = 0.05;
/**
 * The upper body's twist (the movement-flow spec), asked for by the pad's
 * rotation: the trunk, arms and head turn about the leg as a rotor of
 * TWIST_INERTIA, kg·m² (de Leva 1996's segments, the arms held off the trunk),
 * within ±TWIST_RANGE, rad (the spine's axial rotation, about 40–50°: Neumann,
 * Kinesiology of the Musculoskeletal System), toward the rotation asked for,
 * critically damped at TWIST_FREQUENCY, rad/s. The hips turn it with at most
 * TWIST_TORQUE, N·m (peak trunk axial rotation, about 100–150 N·m), and no more
 * than the feet's grip holds on the deck, FOOT_FRICTION times the leg's load
 * at TWIST_GRIP_RADIUS, m. Their reaction turns the board through the feet: a
 * short-lived yaw, since the body's angular momentum stays its own, first away
 * from the twist and then, as it stops, toward it. Nothing asked for (the
 * keyboard and touch), the rotor rests and the body turns with the ride. The
 * body's rigid inertia still counts the upper body (provisional).
 */
const TWIST_INERTIA = 1.5;
const TWIST_RANGE = (45 * Math.PI) / 180;
const TWIST_FREQUENCY = 7;
const TWIST_TORQUE = 120;
const TWIST_GRIP_RADIUS = 0.15;
/**
 * The new surfer's twist as a body degree of freedom (step 3.2e, the advisor's ruling 29i; the split and the numbers are
 * step 3.2c's, docs/research/new-rider/3.2 Part 3). The board's share of the rider's yaw inertia (the feet, shanks and
 * knees; `stanceAt`'s `lower`, de Leva 1996) turns rigidly with the board through the planted feet. The upper body's
 * share (pelvis, trunk, arms and head; `upper`, and TWIST_BODY_ARMS more with the arms out) turns on the legs' twist:
 * their stiffness and damping (TWIST_STIFFNESS, TWIST_DAMPING: the trunk's axial stiffness, Kosmopoulos et al. 2012)
 * and the active torque the balance sends, through the muscles' lag. The torque turns the board through the feet and
 * the upper body the other way: a limb's force with its reaction. The active torque is at most TWIST_BODY_TORQUE, N·m
 * (the hips' rotation, about 50 N·m a leg: McNabb et al. 2024) and what the feet's grip holds (FOOT_FRICTION times the
 * leg's load at TWIST_GRIP_SPAN, m, half the feet's spacing); the twist's range is TWIST_BODY_RANGE, rad (the hips about
 * 30° and the bent knees about 20°: Simoneau et al. 1998, Lorenz et al. 2015), past which the joints stop it
 * (TWIST_STOP, N·m/rad, and TWIST_STOP_DAMPING: an end stop, not sourced).
 */
const TWIST_BODY_TORQUE = 100;
const TWIST_BODY_RANGE = 0.87;
const TWIST_BODY_ARMS = 0.87;
const TWIST_GRIP_SPAN = 0.315;
const TWIST_STOP = 2000;
const TWIST_STOP_DAMPING = 50;
/**
 * Step 3.8a (`legTwist: 'chain'`): the hip joints' distance either side of the pelvis's middle along the board, m - the
 * posture's `hipHalf` in `docs/research/new-rider/3.2/inertia.probe.ts`, from which the rider's yaw split is read.
 */
const TWIST_HIP_HALF = 0.085;
/**
 * How fast the new surfer sets the rail it is asked for, rad/s (step 3.2f, the advisor's ruling 29j): the lean asked
 * moves toward the player's stick at no more than this. The old rider's REFERENCE_RATE is 5 rad/s, which reaches 44° in
 * 0.15 s: that is not a human setting a rail, and the balance, predicting over its 0.1 s delay, cannot follow it.
 * There is no measured roll rate for a rider setting a rail. What is sourced is the turn: a real bottom turn comes
 * round 99° in 0.96 s (Forsyth et al. 2024, as `COMPRESS_PULL` cites it), and the roll-plant lab's 1.9 rad/s is a yaw
 * rate on a 42° rail, not a roll rate. If the rail is set over about the first half of such a turn, 0.7 rad in 0.5 s is
 * about 1.4 rad/s, which is the sourced upper end.
 *
 * **It was 0.5 rad/s, and that was wrong** (rulings 29p and 29q, step 3.2L). 0.5 was adopted off a ladder because the
 * held-carve bar was longest there — but **that bar rewards leaning slowly**, since a rider who leans slowly spends
 * longer leaning. At 0.5 a 45° rail takes 1.6 s and the owner rode it: *"the surfer is no longer able to turn sharply.
 * Even in compress and snap the surfer barely turn... Now its too stiff barely turn in compress."* Measured, the new
 * rider took **2.55 s to a 30° rail standing and never reached one in Compress**, against the old rider's 0.60 and
 * 0.58 s. The held-carve bar is demoted to a report.
 *
 * **1.4 rad/s is also what the body's own limits give, which is why it is this and not a feel** (ruling 29q's steer:
 * derive it, because a hand-set number will have to be re-picked when two-way coupling lands). The rider's lean is its
 * mass turning about its feet: the inertia is m h² = 73 × 0.68² = 33.8 kg·m², and the **largest moment the feet can
 * apply is the load times their half-width**, m g d = 716 N × 0.13 m = 93 N·m (the same bound that puts the ankle's
 * authority at 11° of lean, step 3.2i). So the body's own angular acceleration is g d / h² = 9.81 × 0.13 / 0.68² =
 * **2.76 rad/s²**, and over the half of a bottom turn in which the rail is set — about 0.5 s of Forsyth et al.'s 0.96 s
 * — it reaches **1.38 rad/s**. Mass, centre-of-mass height, feet width and gravity: **no water in it, so the coupling
 * cannot invalidate it.** The sourced turn geometry and the body's own torque bound agree to within 2 %.
 *
 * **In the measurements:** a 30° rail now comes in 0.85 s standing and
 * 0.97 s in Compress, with peak turn rates of 94.7 and 60.8 °/s against the old rider's 76.4 and 79.8. It was chosen
 * off a grid against SCHEDULE_RAIL_CAP, which 29p found had never been swept with it (`3.2/README.md` Part 11 §3):
 * faster values turn no better in Compress and fall sooner, and **every cap over 8° loses the standing stance
 * entirely** at these rates. The cost is on a held full stick, where the rider now falls at 1.4 s standing and 2.2 s in
 * Compress instead of 2.85 and 2.98 — accepted, because ruling 29q puts playability before the bar: a rider nobody can
 * turn produces no feedback.
 */
const LEAN_IN_RATE = 1.4;
/**
 * Step 3.6i (the entry mark): the leg's depth below which a turn begun in Compress or Crouch counts as stood tall again
 * once no lean is asked, m. Above the carve's own knee flex standing tall (about 0.07 m, 3.6h §0.1).
 */
const ENTRY_TALL_DEPTH = 0.1;
/** Step 3.6b (`turnGains: 'firm'`): the balance's effort weight while a lean is asked, half the shipped `rho` of 10. */
const TURN_RHO = 5;
/**
 * Step 3.6b (`leanPace: 'stance'`): LEAN_IN_RATE's derivation, g d / h², at the stance's height against the tall stance's,
 * (h_tall / h)², h the stance table's (`stanceAt`) at the leg's depth. 1 standing tall.
 */
function stancePace(depth: number, deep: boolean): number {
  const tall = stanceAt(0, deep).height;
  const now = stanceAt(depth, deep).height;
  return (tall / now) * (tall / now);
}
/**
 * How far onto its rail the balance's schedule is trusted, degrees. The plant is measured at rails of 0 to 40°
 * (`predictiveBalance.ts` RAIL_PLANT); past this cap the schedule holds its design there and the reference carries the
 * rest.
 *
 * **It was 5°, and the reason it was 5° has been withdrawn** (ruling 29t, step 3.2m). 3.2f read the big-rail plant with
 * each hold kept 0.6 s, which at a rail lands on the overshoot of the board's own heave, and concluded that past about
 * 15° of rail the side force per sideslip has changed sign so hard that *no controller* can hold a carve. Re-measured
 * with every hold held until it stops moving, the numbers are three to nine times smaller, and **a controller designed
 * on the plant at the rail is positively damped at every rail to 40°, at every speed and stance** — 7 m/s at 40°, which
 * 3.2f read as −1, is +0.49 (`3.2/results/predict-railmodel-32m.jsonl`). It also survives a frame of timing error, the
 * only model gate, to 20° everywhere. So the structural argument was right all along: the controller should use the
 * gains for the rail it is actually on.
 *
 * **12° is what the game measures** (`3.2/results/turn-capgrid-32m.jsonl`, the full-stick turn at 7.7 m/s both stances,
 * and the turn pair at every cap). On the corrected plant:
 * - **both stances come round 90° for the first time**: standing 1.73 s keeping 0.95 of the speed, Compress 2.02 s
 *   keeping 0.88, against the old rider's 1.50 s / 0.94 and 1.67 s / 1.32. At the old cap of 5° Compress never came
 *   round at all;
 * - the held full stick survives **2.13 s standing and 2.17 s in Compress**, against 1.37 and 2.23 at the old cap on
 *   the old table — so 3.2L's reason for refusing 12° ("it costs the standing stance altogether", which was a fall in
 *   0.3–0.4 s) **no longer happens on this plant**;
 * - **caps 9 to 13 are a plateau in which no turn-pair fall happens in the bottom turn at all**, and 12 is the middle
 *   of it rather than its single best cell. Below 9 the falls come back into the bottom turn; at 20 the board spins out
 *   (peak yaw 280–318°/s); at 25 and above the turn goes slow and the rider falls sooner.
 *
 * It stays a hand-set number and it will need re-checking when two-way coupling lands (digging the rail changes that
 * plant). The whole grid is in the results file, so it can be moved on evidence.
 */
const SCHEDULE_RAIL_CAP = 12;
/**
 * **How fast the soles adapt to a steady load, s** (step 3.2p, ruling 29w item 1). The load sense the balance is given
 * is the feet's own load less its own slow part, so a steady trim and a steady turn both read zero however hard the
 * feet are pressed — which is where the model's heave states are zero, and which is also what the receptors do: skin
 * pressure and muscle force senses adapt to a held load and report its changes (Johansson and Flanagan 2009 on the
 * hand's; recalled, and not re-derived here).
 *
 * 2 s is chosen against the mode this sense is for, not tuned: a one-pole adaptation at 2 s passes 0.33 Hz at 0.97 of
 * its size with 14° of phase lead, and the board's own mode — **measured in the game at about 1 to 1.5 Hz**
 * (`boardmode.probe.ts`, step 3.2p; 3.2m's 0.33–0.74 Hz was the model's figure and is 30–60 % low) — at better than
 * 0.99 with under 6°. So the mode arrives essentially whole and anything slower than about 0.08 Hz is gone.
 * **A hand-set number, for the re-check when two-way coupling lands.**
 */
const LOAD_ADAPT = 2;
/**
 * The compressed turn's assist (the movement-flow spec's Q4 and Q16, a
 * gameplay rule, not physics). Compress is the sharp turn's stance, and a real
 * bottom turn comes round 99° in 0.96 s (Forsyth et al. 2024). Here every
 * stance took about 1.45 s: the body needs about half a second to lean in
 * before the hull's pull builds, since leaning in first means pushing the feet
 * out. The lower body of Compress, and the twist, changed nothing.
 *
 * So while Compress goes deeper than the crouch, the board planes and the
 * rider steers, the body is pulled into the turn. The pull acts at its centre
 * of mass, level and across the board's path, so it does no work on that path.
 * It is COMPRESS_PULL of the pull the lean asked for balances: m g tan of the
 * bank reference, scaled by Compress. It leads the body's lean, which it
 * leans in.
 *
 * On flat water at 7 m/s this brings the bottom turn round 90° in 1.02 s,
 * either side, keeping 0.57 of the speed (0.36 before; with CARVE_CARRY, 1.12–
 * 1.15 s keeping 0.91). At 0.7 a rider compressing from standing fell after
 * 100°. Riding straight it does nothing.
 *
 * The path, the speed it fades with and the carry's direction are the board's
 * through the water (the phase-5 follow-up, 2026-10-22). Read over the ground, a
 * face's own flow turned them: on water running 1.5 m/s up a 5° face the coached
 * cutback bogged to 1.1–1.3 m/s through the water (3.5–3.7 on still water), and
 * on the Beach's and Point's faces at Medium a top turn's or cutback's pull read
 * 0.7 weaker and 13° off its path (the medians). Through the water the rules are
 * the same on any uniformly moving water as on still water.
 */
const COMPRESS_PULL = 0.5;
/**
 * The pull leads the lean in, and must never carry the body past it: it fades out as the body leans past the
 * lean asked for by up to PULL_OVERLEAN, rad, and as the board slows from PULL_FULL_SPEED to PLANING_DROP, m/s.
 * Held into a cutback with the weight back, the board pivoted at 4 rad/s, bogged from 7 to 3 m/s, and the pull
 * kept tipping the body in (70° against 15° asked) until it fell.
 */
const PULL_OVERLEAN = (10 * Math.PI) / 180;
/**
 * Nor may the pull lean the body in where the feet can no longer catch it. They catch a body falling into the turn
 * by rolling the board further onto its rail, and past the rail's bite they no longer can (RAIL_BITE, RAIL_EASE).
 * So the pull eases off over the last RAIL_EASE before the bite, judged where the rail will be PULL_LOOKAHEAD, s, on
 * at its roll rate: about as long as the turn takes to answer the lean (the rail in 0.05 s and its pull 0.04 s
 * after it: `docs/research/rail-control-study.md`, from the carve lab's plant).
 *
 * Compress taken mid-turn on flat water, where the held turn's feet already brake near their edges, rolled the rail
 * past its bite at 7–8 m/s (to 85° and 87°) and the rider fell into the turn at 0.87 and 0.75 s; at 10 m/s the yaw
 * rate swung 1.60 rad/s. Compressing into the turn from the start fell at 8 m/s too (0.9 s). Eased, and within
 * TURN_PULL_LIMIT, those turns keep the rail under 49° and the rider on, and 10 m/s swings 1.05 rad/s. Judged where
 * the rail is (no look-ahead), the rail ran on to 57° and the lean to 63° at 7 m/s; and TURN_PULL_LIMIT alone,
 * without this ease, let that rider fall again: at a 40–45° lean asked for the limit barely bites. Before the limit,
 * 0.08–0.12 s ahead held 7–10 m/s (0.05 s left 10 m/s swinging 1.46 rad/s; from 0.15 s the rail change's riders
 * fell); with it 0.07 s holds them all, and brings the backside bar to 1.15 s where 0.1 s left it at 1.167 s (the
 * owner's decision of 2026-10-07).
 */
const PULL_LOOKAHEAD = 0.07;
/**
 * And it may not pull a turn harder than a real bottom turn pulls: the compressed turn's whole sideways pull, what the
 * lean asked for balances (g tan of it) and COMPRESS_PULL's on top, stays within TURN_PULL_LIMIT g. Forsyth et al.
 * 2024's bottom turns peak at 1.41 g, as do the game's own on waves (1.42 g; `docs/research/bottom-turn-entry-
 * study.md`). It binds above about 43° asked: at speed the lean asked for is RAIL_RANGE's 50° (1.19 g), and the pull
 * falls from 0.6 to 0.22 g. Uncapped, Compress taken mid-turn at 11 m/s tightened the turn by about 1.1 rad/s and it
 * rang at about 3 Hz, its yaw rate swinging 1.27 rad/s against the guard's 0.87; capped, 0.83.
 *
 * The owner's decision of 2026-10-07 (option (ii), with PULL_LOOKAHEAD at 0.07 s): the still-water bar then comes
 * round 90° in 1.117 s frontside and 1.15 s backside (1.03 s before), keeping 0.913 and 0.910 of its speed (0.87
 * before), accepted as the spec's "about 1 s"; and a late projection costs a little less (0.731 of the speed kept
 * against 0.704, `projectionLean.test.ts`).
 */
const TURN_PULL_LIMIT = 1.41;
/**
 * The carve's carry (the movement-flow spec's Q4 and Q16, a gameplay rule,
 * not physics), under the same gate as COMPRESS_PULL. A real bottom turn or
 * cutback keeps 0.88–0.95 of its speed (Forsyth et al. 2024), fed by the wave
 * it turns on; here the hull's carve shed it (the compressed bottom turn kept
 * 0.6 at 90°, and on the Wave Pool's 1.1 m face every cutback dropped off the
 * plane). So the body is pushed along the board's level path by CARVE_CARRY of
 * the pull its bank balances, m g tan of the bank, scaled by Compress: it gives
 * back part of what the carve sheds, in proportion to how hard it turns, and
 * nothing riding straight. Pushing the body (not the board) keeps it off the
 * feet: they pass on only the board's share.
 *
 * In the stances spec's bottom turn (flat water at 7 m/s, compressed over the
 * crouch) 90° then comes in 1.12 s frontside and 1.15 s backside, keeping 0.91
 * of the speed (0.57 without; 0.85–0.87 at 0.35, 1.0 at 0.5); compressed alone,
 * 0.80 in 1.07 s (with TURN_PULL_LIMIT). Riding straight the same board keeps
 * 0.63 after 1 s: on flat water the carry gives back the planing drag a wave's
 * face would feed.
 */
const CARVE_CARRY = 0.4;
const PULL_FULL_SPEED = 5;
/**
 * The rail change's lean-out pull (the movement-flow spec's cutback, a gameplay rule, not physics), under
 * COMPRESS_PULL's gate. Leaning one way and steering the other, a body comes up out of its lean only as the board turns
 * harder into it, as a bicycle steers into a lean to stand up (the rail-change study's counter-steer), and the rail
 * follows the body, so the old turn runs on until the body is upright. On the Wave Pool the flow's cutbacks began with
 * the body leaning 10–13° the old way, and the board first turned on 12° (median, up to 42°) that way, along the face,
 * at 1.7–2.1 rad/s: about a body weight of push for about 0.2 s, while the crest closed (on Medium 14 of 38 cutbacks
 * were caught by it, 13 of them falling). Changing rails from a full compressed carve (31°) at 7–9 m/s on a 3–8° still
 * face, the old turn ran on 26–53° and 20 riders in 36 fell.
 *
 * So while Compress goes deeper than the crouch, the board planes, the rider steers and the body still leans the other
 * way to the steer by more than UPRIGHT_BANK, the body is pulled toward the new rail, level and across the board's
 * path, by LEAN_OUT_PULL of its weight, scaled by the steer and by Compress and faded with speed as COMPRESS_PULL is:
 * the push the old turn gave, without the turn. Brought over faster than the balance asks, the body is braked by the
 * feet, which roll the board onto the new rail ahead of it, so the new turn starts sooner. The pull ends as the body
 * comes upright: it never pulls a body into a lean (the lean-in study's feed-forward) and does nothing in a turn begun
 * upright. With it the Medium pool's cutbacks first turned 5° (median) the old way and 10 of 39 were caught, and from
 * the full carve the old turn ran on 13–34° and 4 riders in 36 fell. At 0.7 the pool's cutbacks did about as well; at
 * 1.5 more rebounds fell, changing rails from the cutback's deeper lean.
 */
const LEAN_OUT_PULL = 1;
/**
 * The leg drive (leg-drive, 2026-11-10; `legDrive: 'on'`, opt-in; docs/research/leg-drive-2026-11-10): the rail
 * change's righting push made by the legs, in LEAN_OUT_PULL's place. The cause: LEAN_OUT_PULL pushes the body's centre
 * of mass from outside, a force with no reaction; a rider leaning toward the wave is righted when the feet go under the
 * body, the back leg driving the tail out, away from the new rail. So under LEAN_OUT_PULL's gate less Compress (the
 * board planes, the rider steers, the body still leans the other way by more than UPRIGHT_BANK) the legs push the body
 * toward the new rail, level and across the board's path, and the board takes the equal and opposite push at the back
 * foot: nothing on the two together, and the push behind the board's centre is the yaw that goes with it. The limbs
 * bound it three ways:
 * - strength: LEG_SIDE_STRENGTH of the body's weight (the back leg's push sideways, as the agile legs'), by the steer;
 * - grip: FOOT_FRICTION times the back foot's own load (an unloaded foot pushes nothing: unbounded, a body weight
 *   threw the board from under every rider in 0.2 s);
 * - reach: the push ends when the feet have gone as far from under the body, since it began, as the legs reach
 *   sideways at this pelvis height: sqrt(straight² − pelvis²), the straight leg being the stance's pelvis height with
 *   LEG_EXTENSION, so 0.41 m standing (pelvis 0.78 m) and 0.72 m in Compress's crouch (0.48 m).
 * The two forces do not share a line, so they are also a couple (the push times the body's height over the back foot)
 * that a real body takes at the hips; the point-mass body has nowhere to take it (the doc's open point).
 */
/** Below this load, in body weights, the centre of pressure says nothing and the rider does not rebalance. */
const BALANCE_LOAD = 0.1;
/** The fastest the body shifts, m/s, and accelerates, m/s² (so balance never jerks the contact), and how long the centre of pressure it reacts to is smoothed, s. */
const MAX_SHIFT_SPEED = 0.6;
const MAX_SHIFT_ACCELERATION = 3;
/** Standing, the rider leans into turns faster: time constant, s, speed, m/s, and acceleration, m/s². */
const STANDING_BALANCE_TIME = 0.15;
const STANDING_SHIFT_SPEED = 0.6;
const STANDING_SHIFT_ACCELERATION = 3;
const COP_SMOOTHING = 0.05;

/**
 * Standing, a push along the deck (a lip strike) sways the body off its feet as
 * an inverted pendulum, ω₀ = √(g / height). Balance moves the centre of pressure
 * within the support to bring the capture point, sway + rate/ω₀, back at rate
 * 1/SWAY_RECOVERY, s; a push that puts the capture point beyond the feet cannot
 * be caught and the body topples (push-recovery capture point; the rate is a
 * modelling choice).
 */
const SWAY_RECOVERY = 0.15;

/** Knee flex that absorbs a landing lying down: natural frequency, rad/s, and the deepest crouch, m. */
const FLEX_FREQUENCY = 5;
const MAX_FLEX = 0.35;
/** `lying: 'body'`: past this off the deck, m, the arms no longer reach it. */
const OWN_REACH = 0.5;
/** The arms and legs give this far before it counts as being off the posture, m. */
const OWN_GIVE = 0.25;
/** Turned this far (its cosine) from where it should be, the body has rolled off. */
const OWN_TIPPED = 0.5;
/** Hands and feet both down in the landing: the hands on the rails under the chest, the back foot over the fins. */
const OWN_HANDS_AND_FEET = { xMin: -0.23, xMax: 0.23, zMin: -0.75, zMax: 0.3 };
const OWN_LEVEL = new Quaternion();
/**
 * Standing, the rider stands on a leg (spec P9, the flexible rider): its centre
 * of mass rides a spring and damper along the vertical through the posture's
 * place, a seventh unknown in the board's solve (stiffness LEG_STIFFNESS below,
 * damping ratio `legSpring`'s RIDER_LEG 0.35; provisional). Across the leg the body is still carried upright over its
 * stance, as in P4e: a finite leg across delayed the upright correction and
 * destabilised the board's 3 Hz roll-yaw swing (the P9 plan's findings).
 * The leg holds the load the stance feels, gravity plus the stance's own
 * acceleration low-passed over SPECIFIC_FORCE_TIME, s: a muscle setpoint, the
 * rider's weight standing still and nothing in free fall. Its travel before the
 * body is off its posture, m: MAX_FLEX down, LEG_EXTENSION up.
 */
const SPECIFIC_FORCE_TIME = 0.1;
const LEG_EXTENSION = 0.1;
/** The balance margin's smoothing, s. */
const MARGIN_TIME = 0.1;
/**
 * The weight the rider feels (the phase-5 physics plan's W1, the owner's
 * decision 1 of 2026-10-22): the front foot's share of the load, low-passed over
 * WEIGHT_TIME, s, the coaching's sustained feel (60/40, 70/30) rather than one
 * instant's. A read-out only: nothing in the physics reads it.
 */
const WEIGHT_TIME = 0.3;
/** The drawn arms reach out ARM_SPREAD of their length at ease, and ARM_ALARM more with no margin left. */
export const ARM_SPREAD = 0.7;
export const ARM_ALARM = 0.8;
/**
 * The upper body's swing drawn (Part B): standing, the drawn chest, head and arms
 * turn together about the forward axis through the pelvis by SWING_DRAWN_CHEST of
 * the swing (at its ±69° range the trunk rolls 24°; the arms, held along the board,
 * lie close to the axis and ride with the chest). The parts the physics solves
 * with do not move; the drawn points carry it to online surfers.
 */
const SWING_DRAWN_CHEST = 0.35;
/**
 * The leg's stiffness in the riding stance, N/m: between the upright body's
 * 87 kN/m (5.5 Hz) and the legs-bent 22 kN/m (2.75 Hz, RIDER_LEG) of Matsumoto &
 * Griffin 1998, for knees partly bent (3.9 Hz; provisional). At 22 kN/m the
 * leg's bounce sat on the board's 3 Hz roll-yaw swing and a three-quarter carve
 * threw the rider.
 */
const LEG_STIFFNESS = 44_000;
/**
 * Standing, the rider's own reflexes (spec P9, heading hold): with no lean asked
 * for, it keeps the line it was on, leaning against the heading error (full lean
 * at STANDING_HOLD_ANGLE, rad) and the yaw rate (over STANDING_HOLD_RATE_TIME, s),
 * with at most STANDING_HOLD_SHARE of its lean (provisional). Holding a line
 * across a face means leaning into it, onto the uphill rail. With the paddler's
 * 10° the board drifted 7° toward the fall line over 10 s at 45° across a 15°
 * face; at 5° it holds within about 1°. Banked (the turn redesign), lines up to
 * 80° across that face hold until the board, slowed by running across it, stops
 * planing (5–9 s from 7 m/s); held upright they threw the rider at once (P4e).
 */
const STANDING_HOLD_ANGLE = (5 * Math.PI) / 180;
const STANDING_HOLD_RATE_TIME = 0.5;
/** The hold reads the yaw rate smoothed over this, s: it keeps a line, and read raw it fed the board's roll-yaw wobble through the bank. */
const STANDING_HOLD_RATE_SMOOTHING = 0.25;
/** Out of a turn, the hold takes up its line once the yaw rate has fallen below this, rad/s. */
const STANDING_HOLD_SETTLE = 0.15;
const STANDING_HOLD_SHARE = 0.5;
/** A steer within this is none: lying down no arm sweeps, and standing the heading hold keeps the line. */
const STEER_DEADBAND = 0.05;
/** Trim: the upper body shifts fore or aft by up to this much, m, moving the load along the board (provisional). */
const TRIM_SHIFT = 0.25;
/**
 * Snap (the snap stance, the owner's decisions of 2026-11-03; docs/research/snap-stance-2026-11-03/README.md): held
 * standing, the weight goes onto the tail for a sharp turn that sheds speed. Nothing here pushes the board: each term
 * is the rider's own posture, and the turn and the speed it costs are the hull's and the fins' (`BoardBody`).
 * - **The weight on the tail:** the balance holds the feet's pressure SNAP_PRESSURE of half the stance toward the back
 *   foot, over the side fins (0.7: 85/15 on the back foot; Rapture's snap, 80/20 to 90/10), within SNAP_FREEDOM, m,
 *   where the trim lets it wander TRIM_FREEDOM (the coaching's "commit to extreme back-foot loading"). The hull trims
 *   nose up until its lift sits under the load (the Exploratorium's surfing physics; Savitsky 1964): the wetted length
 *   shortens into the rockered tail, the nose leaves the water, the yaw it resisted goes, and the trim's drag slows the
 *   board. The hips go over the back foot, not behind it: the upper body stays over them (no TRIM_SHIFT, which S keeps).
 *   Round 2 (the owner's "the board moves by itself ... the rider falls after"): leaning the upper body back as full S
 *   does on top of the pressure put the centre of mass 0.15 m behind the back foot. Under the board's braking the
 *   balance then kept the pressure on the tail only by sitting further back, the nose rose 20–47°, and the board
 *   pivoted about the rider at about 200°/s while the rider's own path turned at about 30°/s: its heading ran 60–70°
 *   off its path, the fins stalled (attack 45–85°), the speed fell to 0.2 m/s, and let go, the fins weathervaned it
 *   back 100° and the rider fell (flat water, 7 m/s). The drawn hips sat behind the back foot on a pitched board and
 *   the crouch read half its depth. Over the back foot, the same turn keeps its fins (the heading within 25–30° of the
 *   path) and the rider stays on (docs/research/snap-stance-2026-11-03/README.md, Round 2).
 * - **The body loaded:** the legs come down SNAP_DEPTH of CROUCH_DEPTH (0.3 m, Compress's depth) as fast as Compress
 *   takes them (no slower than the load falls, the legs only pushing), and let go they extend as Compress's do (the
 *   projection). With the hips over the back foot the back knee closes past 90° and the front leg stays long (the
 *   kick-out's and the top turn's sourced knees, the animation-realism plan §5.11, §5.15; round 2: the owner's "the
 *   rider should load itself ready for the movement like the other stances", where 0.15 m read as standing). Opt-in,
 *   `snapDepth: 'deep'` loads them to the tube tuck's depth (SNAP_DEPTH_DEEP; snap-carve, 2026-11-08).
 * - **The shoulders turning first:** the upper body's twist (TWIST_RANGE, through the feet's grip) wound at once toward
 *   where the turn ends (`snapAim`) and unwound as the board comes round under it (Rapture: the head and shoulders
 *   rotate first; de Sousa 2022: the trunk rotates, the chest to the lip).
 * - **The lean the turn can hold:** the rider leans for a turn of SNAP_RADIUS, m, in place of TURN_RADIUS: the tail's
 *   rocker carves tighter than the whole rail, and real cutbacks and top turns run on a 2.2 m radius (Forsyth et al.
 *   2024).
 * Snap wins over the crouch, Compress and the trim held with it. The fins stall past FIN_STALL (`finForces`): pivoted
 * hard enough, the tail slides.
 */
const SNAP_PRESSURE = 0.7;
const SNAP_FREEDOM = 0.05;
const SNAP_DEPTH = 1;
/** A face tilted less than this, its slope's sine, has no fall line for Snap's aim (flat water, a swell's back). */
const SNAP_FACE = Math.sin((5 * Math.PI) / 180);
const SNAP_RADIUS = 2.2;
/**
 * Snap taken at full effort (snap-quick, the owner's research of 2026-11-05; docs/research/snap-quick-2026-11-05/README.md).
 * From Compress, with the legs already loaded, a snap is set up and started in about 0.2–0.5 s: the head and shoulders
 * turn first, abruptly, then the hips, and the weight is slammed onto the tail (surf coaching the owner gathered; Rapture:
 * the head and shoulders rotate "as fast as possible", and that rotation sets the snap's speed). Here the shoulders took
 * 0.55 s to 90 % of their wind and the weight 0.67 s to the tail (the drawn hips 0.85 s, all of it 1.3 s), at the
 * balance's calm pace, which every other stance keeps. While Snap is held the body goes about as fast as it can, from
 * Compress with the steer on: the shoulders 90 % in 0.35 s, the weight on the tail and the hips over it in 0.42 s.
 * - SNAP_TWIST_FREQUENCY, rad/s: the shoulders' wind critically damped at this, within the hips' torque and the feet's
 *   grip (TWIST_TORQUE, the grip at TWIST_GRIP_RADIUS). At 16 they took the 45° in 0.27 s, but the twist's reaction,
 *   which first turns the board away from the turn, grew with it and cut the snap's turn (its peak 132°/s at 9 m/s
 *   against 148).
 * - SNAP_SHIFT_TIME, s, and SNAP_SHIFT_SPEED, m/s: the weight's shift along the board, critically damped at this within
 *   an inverted pendulum's acceleration, g times how far the pressure can go ahead of the body (to the front foot, half
 *   the stance) over the body's height above the feet (Winter 1995; Hof et al. 2005): about 4 m/s² crouched in Compress
 *   against the calm 3 (STANDING_SHIFT_ACCELERATION). The speed is no tighter than that acceleration reaches over the
 *   shift (about 1 m/s over Snap's 0.25 m). The body moving back that fast pushes the board on under it a moment (a few
 *   tenths of a m/s), so Snap keeps a little more speed than at the calm pace (still water, 7 m/s: 5.0 m/s at 0.8 s
 *   against 4.7), still more than a carve sheds, in time and per degree.
 */
/**
 * Snap leaning for its own turn (snap-lean, the owner's pick of 2026-11-05, opt-in with `snapPivot: 'lean'`;
 * docs/research/snap-fan-2026-11-05/README.md): a full steer under Snap asks for up to SNAP_RAIL_RANGE of bank, still no
 * more than its SNAP_RADIUS turn holds at the board's speed, in place of the steer's RAIL_RANGE (50°). Top turns and
 * cutbacks ride a 75 ± 3° rail, against 42 ± 3° in bottom turns (Forsyth et al. 2024, 214 waves, a board-mounted IMU).
 * Measured headless (round 3): every Snap turns sharper (192–239°/s at the peak, against 151–237), and the still-water
 * fan's apex doubles (2.3 m vacuum); on still water, past the rail's bite, the board bogs and the rider falls at the stall
 * in 7 of 12 runs (2 by default). On a wave the face feeds the speed back; the owner rides it.
 */
const SNAP_RAIL_RANGE = MAX_BANK;
/**
 * Snap let go, the rider centres the weight and re-engages the fins (Rapture's snap: "centre the weight and re-engage the
 * fins"; de Sousa 2022's re-entry): the hips go back over the stance's middle, the shift's own place before Snap, at the
 * balance's pace, for up to RECENTRE_TIME, s, or until within RECENTRE_HOME, m; then the balance's band (TRIM_FREEDOM)
 * again. Before (snap-recentre, 2026-11-06), let go riding straight the body stayed over the tail, the centre of mass
 * 0.06–0.08 m ahead of the back foot against 0.30 before the snap: the pressure under it sat at the stance's middle, inside
 * the balance's band (which moves the body only for a pressure past 0.2 m), so nothing brought it back, and the owner saw
 * the surfer "stuck in snap stance" with the stance changed.
 */
const RECENTRE_TIME = 1;
const RECENTRE_HOME = 0.02;
/**
 * Snap's stamp (snap-stamp, the owner's ask of 2026-11-08: "turn less or very sharply with snap", opt-in with
 * `snapStamp: 'on'`; docs/research/snap-stamp-2026-11-08/README.md). The stick sets the sharpness. Under Snap a steer up
 * to STAMP_STEER is Snap's rail carve, the fins holding, as before. Past it the rider stamps: the upper body slams back
 * past the hips (already over the back foot) by up to STAMP_BACK, m, for STAMP_TIME, s, then comes back over the hips and
 * the side fins (the coaching: "slam the weight onto the tail, then centre it"; Rapture's snap: the fins "momentarily
 * lose grip", the tail slides, then the weight re-engages them). Nothing here turns the board: the weight behind the
 * fins unloads the nose and lets the centre fin's attack pass FIN_STALL (`finForces`), so the tail slides and the hull
 * pivots about the rider; back over the fins, they grip again. The cost is the speed the slide sheds.
 * - STAMP_STEER: the last fifth of the stick's throw. The owner's "all the way" is the stick at its rim; a pad's stick
 *   reads 0.8–1 there after its deadzone and the keys reach 1, while a held carve sits well inside it.
 * - STAMP_SET, s: the stamp waits for Snap's set-up, the weight on the tail and the hips over it (snap-quick: 0.42 s at
 *   full effort, the shoulders 90 % wound in 0.35 s). Stamped at once (round 3's lever), the lean came before the hips
 *   were over the tail, and the turns were shorter than without it.
 * - STAMP_BACK and STAMP_TIME: round 3's stamp (the whole TRIM_SHIFT, 0.25 m, for 0.3 s) turned the 150° climb at up to
 *   305°/s but stalled the board. Here, measured on the 15° plane's climbs: 0.15 m for 0.25 s keeps every rider on (0 of
 *   4 falls, today's Snap 1); 0.25 m turns more and falls as today does; 0.15 s turns less than 0.25 s.
 * - STAMP_REARM: the steer must come back under STAMP_STEER − this before another stamp, so a held stick stamps once.
 * - STAMP_RETURN, s: the lean's way back runs at the stamp's pace (Snap's own shift, SNAP_SHIFT_TIME) for this long.
 */
const STAMP_STEER = 0.8;
const STAMP_REARM = 0.2;
const STAMP_TIME = 0.25;
const STAMP_RETURN = 0.4;
const STAMP_SET = 0.3;
const STAMP_BACK = 0.15;
const SNAP_TWIST_FREQUENCY = 11;
/**
 * The agile legs (rider-agile, 2026-11-09, the owner: "surfers have incredible agility and balance and stretching
 * abilities, right now the playable surfer is a bit static"; `agile: 'on'`, opt-in; docs/research/rider-agile-2026-11-09).
 * The two feet act apart on the board, each force with its reaction on the body (no hidden motors):
 * - the feet's couple about the deck's normal (one foot pushes across the deck one way, the other the other way) turns
 *   the board, and its reaction turns the hips the other way (HIP_INERTIA, kg·m²: the pelvis, the thighs and the trunk's
 *   lower half about the body's long axis, de Leva 1996's segments; HIP_RANGE, the hips' rotation on fixed feet, Neumann's
 *   35–45° at each hip). Each foot pushes across the deck no harder than its grip (FOOT_FRICTION times its own load) and
 *   the leg's strength sideways (LEG_SIDE_STRENGTH body weights, hip abduction and adduction, Bohannon 1997; to be
 *   re-sourced), so the couple is at most the feet's span times the weaker foot's push;
 * - the legs' split along the board (one leg presses, the other lightens) pitches the board under the feet, and its
 *   reaction pitches the trunk the other way (TRUNK_INERTIA, kg·m², the trunk, head and arms about the hips' axis;
 *   TRUNK_RANGE). Neither foot pulls: the split is at most what takes one foot's load to nothing (TRUNK_TORQUE at most).
 * A full steer under Snap (STAMP_STEER, timed as the stamp is: once per press-and-turn, the stick's throw past the
 * threshold its depth) launches the tail: the pressure goes forward off the fins (toward AGILE_PRESSURE), the trunk
 * goes back, and the hips whip against the turn, their reaction throwing the board round under them; then the recovery
 * for STAMP_RETURN, all three back (the hips square over the board, the pressure over the fins).
 * AGILE_FREQUENCY, rad/s: how fast the hips and the trunk are asked to go, within those torques.
 * HIP_RANGE and TRUNK_RANGE are the launch's, measured on the 15° plane's climbs, not the joints' (40° and more): the
 * hips' 40° with the trunk's 20° reached 219–309°/s and threw every rider; 15° and 10° keep all four on, turning 48–87°
 * in the 0.8 s after the launch against today's 39–84°, the fins never past their stall.
 */
const HIP_INERTIA = 2.5;
const HIP_RANGE = (15 * Math.PI) / 180;
const LEG_SIDE_STRENGTH = 0.35;
const TRUNK_INERTIA = 8;
const TRUNK_RANGE = (10 * Math.PI) / 180;
const TRUNK_TORQUE = 150;
const AGILE_PRESSURE = 0.2;
const AGILE_FREQUENCY = 14;
const SNAP_SHIFT_TIME = 0.09;
const SNAP_SHIFT_SPEED = 1.2;
/**
 * The height ladder: standing, the pumping crouch, Compress (the sharp turn's)
 * and, under a tube's curl, a deeper manual tuck. Compress shortens the leg by up
 * to CROUCH_DEPTH, m, and full manual crouch by CROUCH_SHARE of it (the pumping
 * crouch). Under a tube's curl (`covered`) manual input keeps that share through
 * 0.6, and further input adds a smooth tuck, reaching MANUAL_CROUCH_DEPTH at 1;
 * Compress fades out this extra tuck to keep its sharp-turn stance. The deep tuck
 * is for tube clearance only (the owner's decision of 2026-10-06): everywhere
 * else full manual crouch keeps the pumping crouch's depth, as it had before the
 * tuck. These are provisional posture targets. The leg
 * moves at most MAX_LEG_SPEED, m/s (a
 * countermovement jump's take-off speed, so a jump stays possible), and softens
 * toward the legs-bent 22 kN/m (provisional). The weight stays the trim's in
 * every stance: W/S put it on the front foot for a bottom turn, the back foot
 * for a cutback.
 */
export const CROUCH_DEPTH = 0.3;
export const CROUCH_SHARE = 0.65;
export const MANUAL_CROUCH_DEPTH = 0.45;
/**
 * Snap's deeper load (snap-carve, the owner's feedback of 2026-11-08, opt-in with `snapDepth: 'deep'`;
 * docs/research/snap-carve-2026-11-08/README.md): Snap's legs come down to the tube tuck's depth (MANUAL_CROUCH_DEPTH),
 * SNAP_DEPTH_DEEP of CROUCH_DEPTH. The cause: a loaded bottom turn and a full rail carve sit in the deepest surf crouch,
 * the knees and the hips at 90° or less (de Sousa 2022's fundamental phase; Kerr read at the turn's base: knees about 80° or
 * less, the lead hand at the water), as deep as the tuck the tube asks for. The owner's reference, Surf Analytica's "JJF and
 * one perfect full rail carve": the hips near the board through the bottom turn. The leg model goes there already (the
 * tuck's own travel), and within a 0.6 s Snap the legs reach 0.33–0.37 m (CROUCH_SPEED, the load). Measured headless
 * (round 2's single moves): the turn by 1 s within ±4° of Compress's depth and the peak up to 29°/s higher, but on still
 * water 5 of 12 riders fall after the release (2 at Compress's depth) and a snap taken deep turns less on a second snap; with
 * `snapPivot: 'lean'` 11 of 12 fall at either depth. So it is opt-in, to ride.
 */
const SNAP_DEPTH_DEEP = MANUAL_CROUCH_DEPTH / CROUCH_DEPTH;
const PUMPING_CROUCH_LIMIT = 0.6;
const MAX_LEG_SPEED = 2.5;
const CROUCH_SOFTENING = 0.5;

/** Preserve the pumping stance, then fold deeper through the remaining manual range. */
function manualCrouchShare(input: number, compress: number): number {
  const crouch = Math.max(0, Math.min(1, input));
  const tuck = Math.max(0, (crouch - PUMPING_CROUCH_LIMIT) / (1 - PUMPING_CROUCH_LIMIT));
  const smoothTuck = tuck * tuck * (3 - 2 * tuck);
  const turn = Math.max(0, Math.min(1, compress));
  const manual = CROUCH_SHARE * crouch
    + ((MANUAL_CROUCH_DEPTH - CROUCH_SHARE * CROUCH_DEPTH) / CROUCH_DEPTH) * smoothTuck;
  // Fade only the tuck below the full Compress stance, so intermediate turn input cannot
  // extend further than its final posture. Shallower manual stances keep their old max selection.
  return manual - Math.max(0, manual - 1) * turn;
}
/**
 * How the leg's rest length moves toward the crouch asked for: critically damped
 * at LEG_FREQUENCY, rad/s; going down at most CROUCH_ACCELERATION, m/s² (about
 * 0.6 g, so the feet stay loaded) and CROUCH_SPEED, m/s; extending at most
 * EXTEND_ACCELERATION and MAX_LEG_SPEED (provisional).
 */
const LEG_FREQUENCY = 12;
const CROUCH_ACCELERATION = 6;
const CROUCH_SPEED = 1.5;
const EXTEND_ACCELERATION = 15;
/**
 * `legPace: 'feet'`: the share of the way to the feet's edge, or to their grip's end, that the legs leave them: folding, they speed up by no more than the load times what is
 * left of it. And how hard a rise that is under way is braked at least, m/s², when the feet need the load: stopped at once it would take the load with it.
 */
const LEG_PACE_KEEP = 0.15;
const LEG_PACE_BRAKE = 1;
/**
 * `comeUp: 'quick'`: the surfer comes up out of a turn once a stance is let go by COME_LET_GO, m, with the stick free, while he leans more than COME_FROM, rad. The legs
 * keep their fold until the lean is back to COME_UPRIGHT, rad, and the lean asked comes back COME_PACE times as fast. COME_SAME, m: two depths closer than this are one.
 */
const COME_FROM = 20 / 57.29577951308232;
const COME_UPRIGHT = 12 / 57.29577951308232;
const COME_PACE = 4;
const COME_LET_GO = 0.05;
const COME_SAME = 0.01;
/**
 * `comeUp: 'across'`: the stick from past ACROSS_STICK on one side to past it on the other within ACROSS_TIME, s, takes the surfer over from the old lean (more than COME_FROM) the same quick
 * way, until the body leans COME_UPRIGHT to the new side. Where the old way over comes too late or the quick one costs no more falls (`docs/research/stability/top-turn/README.md`), any one of:
 * - the water rises to a wave (ACROSS_TILT, metres of height a metre or steeper) and the board runs along it or up it, not away from it (the nose drops less than ACROSS_DOWN of the steepest way);
 * - the board stands above ACROSS_HIGH of the wave's height;
 * - the legs stand within ACROSS_BENT, m, of the depth that Crouch holds.
 * Everywhere else, tall or in Compress in front of the wave, the quick way makes more surfers fall to the other side.
 */
const ACROSS_STICK = 0.5;
const ACROSS_TIME = 0.3 + 1e-9;
const ACROSS_TILT = 0.03;
const ACROSS_DOWN = 0.5;
const ACROSS_HIGH = 0.6;
const ACROSS_BENT = 0.06;
/** `snapMove`, which side of the stick turns the nose up the wave (`feelUpSide`): read where the water slopes by this, metres a metre, or steeper, on the face of the surfer's wave or on the back of the one in front (told by whether it rises or sinks), and with the nose within 60 degrees of along the wave: past straight up it would read the wrong way round. The other side counts once it has been read for UP_TIME, s, without a break. */
const UP_TILT = 0.1;
const UP_SIDE = 0.5;
const UP_TIME = 0.2 - 1e-9;
/** `snapLine`: straight to the beach is a nose within 30 degrees of the way the wave travels (the cosine), and that way is smoothed over so long, s (`toBeach`). */
const BEACH_WITHIN = Math.cos(Math.PI / 6);
const BEACH_TIME = 0.5;
/**
 * `backFoot: 'press'`, while a press is on (`BackFootPress`): the lean asked follows the stick PRESS_PACE times as fast; the balance is told PRESS_KNOWN of the way his body
 * has gone along the board. With the stick let go while it is on, or within PRESS_AFTER, s, he comes up the quick way from any lean over PRESS_UP_FROM, rad.
 */
const PRESS_PACE = 3;
const PRESS_KNOWN = 0.5;
const PRESS_AFTER = 1 + 1e-9;
const PRESS_UP_FROM = 0.07;
/** No back foot press or quicker lean before he has stood this long, s. He is still getting up. */
const STAND_READY = 0.8 - 1e-9;
/**
 * `leanIn: 'quick'`: the lean goes out quicker the further his legs are folded, m: no quicker up to the first, twice as fast from the second on. So Compress (0.3) has twice the pace, Crouch
 * (0.195) one and a half times and standing tall the old one. On straighter legs the load swings back harder after a quick lean: at twice the pace the balance bar went red at the start of
 * three Crouch turns in four, and standing tall a fast board rolled flat under light feet for hardly any gain.
 */
const LEAN_IN_FROM = 0.1, LEAN_IN_FULL = 0.29;
/** The same: only while the legs keep their length to this, m/s. While they fold or come up the load under the feet swings. */
const LEAN_IN_STILL = 0.15;
/**
 * The projection's catch (compress-exit, 2026-10-29), m/s: letting Compress go, the legs extend no faster than the
 * stance's spring can catch the body, g·√(m/k): 0.40 at the riding stance's 44 kN/m, 0.57 at Compress's softened 22 kN/m
 * (the reference rider's 73 kg).
 *
 * The leg is a spring under the body (Blickhan 1989's spring-mass leg), sagging m g / k under its weight. A body moving
 * up along it at v relative to the deck swings about that sag by v / ω (ω = √(k/m)); if the deck stops rising under the
 * feet, or drops away, the spring runs out of sag and the feet leave it once v / ω > m g / k, that is v > g / ω: a
 * jump's take-off, the push falling to zero with the body still rising (Linthorne 2001). Out of a compressed bottom turn
 * on the Canyon's Big, the legs rose at up to 1.25 m/s (EXTEND_ACCELERATION's 1.5 g, a 2.5–3 body-weight push) and the
 * body at 1.4 m/s off the deck. Where the board then came off the bottom and rolled out of the turn, the feet left
 * it for about 0.4 s, the unloaded board turned and slowed under the rider, and 9 of 14 riders on one wave fell 1.9–2.5 s
 * after standing. Coaches read the bottom turn's extension as progressive (De Sousa 2022), and the knees load 45–90 N·m
 * through river-wave turns (Weiß et al. 2024), not a jump's push. Caught, 13 of 14 ride on.
 *
 * Only letting Compress go: the pumping crouch let go keeps its pace, as the pumps' tests and the stance map pin it.
 * Compress's softening is the leg's own (CROUCH_SOFTENING), so the catch falls from 0.57 to 0.40 m/s as the leg stiffens
 * toward the riding stance.
 */
function projectionCatch(mass: number, stiffness: number): number {
  return WATER.gravity * Math.sqrt(mass / stiffness);
}
/**
 * While the feet brake the body's bank near their edges (the ankle's rest past
 * CROUCH_HOLD of ANKLE_REST_RANGE), the legs hold rather than drop, stopping at
 * the edges. A crouch's drop takes the load off the board; taken as the body
 * leaned into a hard turn, the ankles' brake rolled the light board onto its
 * rail instead of stopping the body, and the rider dove into the turn (the
 * Canyon's bottom turns, crouched at full steer on the trough's flat water).
 * Surfers compress under a turn's load, once the rail is set.
 */
const CROUCH_HOLD = 0.75;
/**
 * Compressing deeper than the crouch, the legs drop at least as fast as the
 * crouch's, and faster as a turn loads them: the specific force along the leg
 * above COMPRESS_KEEP of gravity, so under a turn's load the feet keep that
 * share of the rider's weight. The crouch's hold is not needed. Paced by the
 * load alone (about 0.1 g on flat water), Compress took about a second to reach
 * its depth riding straight, and the player saw nothing happen (the
 * movement-flow spec's Q1).
 */
const COMPRESS_KEEP = 0.9;
/**
 * The projection rises tall (the phase-5 physics plan's item 2.2 A, the owner's
 * decision 6 of 2026-10-22): letting Compress go from at least TALL_FROM, m,
 * down while the board planes, the leg rises to the riding stance as before and,
 * once within TALL_START, m, of it, on to EXTENSION_TALL, m, over it; there it
 * settles back to it over EXTENSION_SETTLE, s. De Sousa 2022's final phase
 * extends the knees and hips progressively, to 150° or more at the knee: with
 * two 0.45 m bones the riding stance's 42° straightens to about 24° at +0.04 m
 * (0.06 m would be straight). Until then the ladder's top was the riding
 * stance, and the extension stood no taller than trim.
 *
 * Aimed tall from the moment of letting go, the leg rose faster through the
 * turn's load and pumped the board on: a late projection (let go at a 25° lean,
 * `projectionLean.test.ts`) kept 0.766 of its speed at 8.5 m/s against the
 * owner's 0.74 (0.731 before). Rising to the riding stance first, it keeps
 * 0.727. The pumping crouch let go stands no taller than before: risen tall,
 * the pump's balance read as a near fall (the drawn arms' alarm 0.26 against
 * 0.2). Within LEG_EXTENSION's travel up; a crouch or Compress taken again drops
 * the aim at once.
 */
export const EXTENSION_TALL = 0.04;
/**
 * The carve's flexing legs (carve-flex, 2026-11-10; `carveFlex: 'on'`, opt-in; docs/research/carve-flex-2026-11-10): on
 * a standing, stick-only carve the legs never bent (the turning-body study: the pelvis 0.77–0.78 m over the deck all
 * the way round, a tall body folded at the hips), where a surfer's knees sink through the bottom of a turn as its load
 * comes on and rise as it ends. So while the rider steers, the legs yield to the turn's load: the leg's rest comes down
 * by the load along the leg over the rider's weight (1 / cos of the lean in a steady turn; nothing riding straight or
 * across a face), reaching CARVE_FLEX of CROUCH_DEPTH at the load a full stick's lean carries (1 / cos RAIL_RANGE,
 * 1.56 body weights), and never more than the stick's own share of it: no stick, no flex. The stick let go mid-turn, the
 * legs sink no further and stand up as the board rolls back flat under them (its bank over RAIL_RANGE): standing up at
 * once, or as the load eased, threw the slowed rider back into its lean (the exit probe: 27 and 15 falls of 45, to 5
 * with straight legs and 7 this way). Either way the legs push the body up no faster than the stance's spring can catch
 * it (`projectionCatch`).
 *
 * It is the leg's own rest length, the one the crouch and Compress move, so all it does to the board goes through the
 * leg's spring at the feet: the board is unloaded while the body sinks and pressed while the legs push it back up.
 * It drops as Compress does (no faster than the body falls onto the legs, the feet only pushing).
 *
 * CARVE_FLEX 0.4 is 0.12 m: the deep end of the surf stance's half-squat (knees flexed 30–80°), which the stance map
 * reads at the pumping crouch's 0.117 m (knees 102–104° drawn). River-wave turns peak at 45–51° of knee flexion
 * (Weiß et al. 2025, n = 7, 233 surf cycles on a standing river wave, IMUs + video; correct as cited), inside it.
 * Compress (0.3 m) and the crouch stay the player's deeper stances: the deeper of them and the flex is the one the
 * legs take.
 *
 * **The 30–80° is not Borgonovo-Santos et al. 2021, which this comment attributed it to until step 3.3f, and it has no
 * population behind it.** The figure is **Everline 2007** (*Strength Cond J* 29(3):32–40), *quoted* by Borgonovo-Santos
 * as their reference; Borgonovo-Santos measured a **pop-up landing** in a laboratory (n = 23) and **no riding stance at
 * all**, and their own knee figures (front 99 ± 20°, rear 101 ± 14°) carry **no stated datum**, so they cannot be read
 * as a depth either way. Everline is a practitioner review — its own title calls it a qualitative assessment — with no
 * population, no protocol and no datum stated, and step 3.3e could not obtain it. de Sousa 2022's preparation phase
 * (knees 90–110° included) is a **master's thesis observation tool validated by seven coaches with no surfers
 * measured**, so it is a coaches' consensus and not a measurement; it was cited here as if it were one and that
 * clause is removed. **So this constant's depth rests on an unsourced practitioner claim plus our own stance map, and
 * the only measured surfing numbers near it are Weiß's.** See `docs/research/new-rider/3.3/stance-depth.md` §1.1.
 */
const CARVE_FLEX = 0.4;
/**
 * Snap's driving legs (snap-legs, 2026-11-10; `snapLegs: 'drive'`, opt-in; docs/research/snap-legs-2026-11-10): held,
 * Snap kept the legs at its full depth, a tight ball over the tail for as long as the button was down (the turning-body
 * study's cutback: the pelvis 0.47–0.55 m over the deck all the way round, drawn knees 51–100°), where a surfer comes
 * into the turn low and drives the legs out through it (the stance map: the front knee "extending through the snap",
 * de Sousa 2022; the turning-body study's cutback: knees 100–130° / 110–140°; Knox's cutback: low in the bottom turn, then pushing on
 * the back foot with the body held more upright). So under Snap with the stick
 * pushed, the legs load as before, and then extend as the board comes round under the wound shoulders: the leg's rest
 * rises from Snap's depth toward SNAP_DRIVE_DEPTH of CROUCH_DEPTH by how far the board's heading has turned the
 * stick's way since the furthest it went the other way (a Snap taken on the other rail first turns the old way for
 * 0.25–0.5 s: the load), over SNAP_DRIVE_TURN, and by how far the stick is pushed (half a stick, half the move; no
 * stick, Snap's held load as before). Once driven the legs stay out for that turn; the stick thrown the other way, or
 * Snap taken again, loads them anew.
 *
 * It is the leg's own rest length, the one the crouch, Compress and Snap move, so all it does to the board goes through
 * the leg's spring at the feet: the board is pressed while the legs push the body up. They rise no faster than the
 * stance's spring can catch the body (`projectionCatch`, as Compress let go).
 *
 * - SNAP_DRIVE_TURN is TWIST_RANGE (45°): the shoulders lead the board by as much as the spine turns, and the legs are
 *   out when the board has come round to where the shoulders pointed. Measured against 90° (the move half as big by the
 *   time Snap is let go, nothing better), the body's lean come over to the new rail in its place (earlier, 0.16 s sooner
 *   to fall), a 0.4 s clock from the rail change (as the heading, but a bare timer), and the twist unwinding (it never
 *   unwinds on flat water or across a face: no move).
 * - SNAP_DRIVE_DEPTH is CARVE_FLEX (0.4: 0.12 m, the pumping crouch's depth, the deep end of the surf stance's
 *   half-squat): the pelvis 0.68–0.70 m over the deck. Standing all the way up (0) drew the knees 3–7° straighter
 *   for a full-height body in a 2 m turn.
 */
const SNAP_DRIVE_DEPTH = CARVE_FLEX;
const SNAP_DRIVE_TURN = TWIST_RANGE;
const EXTENSION_SETTLE = 0.5;
const TALL_FROM = 0.05;
const TALL_START = 0.02;
/**
 * Standing, a hand in the face (spec P9): asked for, the upper body bends toward
 * the wave side, where the water stands higher beside the board (read
 * WAVE_SIDE_REACH, m, out on each side; a side only when it is WAVE_SIDE_MIN, m,
 * higher), leaning HAND_BEND of the full lean that way. The shoulder swings out
 * and down (an upper body HAND_TORSO, m, bent HAND_TORSO_ANGLE from the leg) and
 * the arm (ARM_LENGTH, m) reaches down and out at ARM_ANGLE from the leg. A flat
 * hand's drag, C_d A = 1.1 x 0.013 m2 (Berger et al. 1995; Bilinauskaite et al.
 * 2013), times its immersed share; the arm gives way at HAND_FORCE_LIMIT. The
 * geometry is provisional. The drag acts on the body, and its moment about the
 * body's vertical turns the board through the feet.
 */
const WAVE_SIDE_REACH = 0.6;
const WAVE_SIDE_MIN = 0.05;
const HAND_BEND = 0.5;
const HAND_TORSO = 0.55;
const HAND_TORSO_ANGLE = (60 * Math.PI) / 180;
const ARM_LENGTH = 0.7;
const ARM_ANGLE = (25 * Math.PI) / 180;
const STANDING_HAND_DRAG = 1.1 * 0.013;
/**
 * The new surfer (step 3.2): the flat hand skimming the face is also a weak support, a plate's lift out of the water
 * along the surface's normal: C_L HAND_LIFT on HAND_AREA, m² (a flat plate at 20–40° of attack: C_L about 0.8–1.2;
 * Hoerner and Borst 1985, Fluid-Dynamic Lift, recalled), its share wet, with the drag at most HAND_FORCE_LIMIT.
 */
const HAND_LIFT = 1;
const HAND_AREA = 0.013;
/**
 * Compressing into a lean, the inside hand reaches for the water (de Sousa 2022:
 * the body leans into the curve until the inside hand nears the water): from
 * REACH_FROM of Compress and REACH_LEAN of bank, on the side the body leans
 * toward, REACH_ALONG, m, along the board toward its own arm's shoulder —
 * frontside the rear arm (toward the tail), backside the leading arm (toward the
 * nose). Where it is under the surface it drags like the hand in the face.
 */
const REACH_FROM = 0.5;
const REACH_LEAN = (10 * Math.PI) / 180;
const REACH_ALONG = 0.3;
/**
 * The reaching hand touches rather than plunges: its arm bends to keep no more
 * than its lowest REACH_DIP, m, under the surface (about a tenth of the hand, a
 * few tens of newtons at bottom-turn speeds; held fully under at 7 m/s it pulls
 * about 0.4 body weights, the E hand's stall).
 */
const REACH_DIP = 0.03;
/** A reaching hand this far over the water, m, is not at it (`AttachedRider.handTouch`, drawing only). */
const HAND_TOUCH = 0.15;

export interface AttachedRiderOptions {
  mass?: number;
  stance?: StanceName;
  phase?: PosePhase;
  /**
   * How a pulling hand meets water outrunning it (`FEATHER_DRAG`): 'feather', the default, edge-on; 'old' broadside, as
   * before canyon-catch (the `?stroke=old` dev switch, for A/Bs).
   */
  stroke?: 'feather' | 'old';
  /**
   * How the legs extend letting Compress go (`projectionCatch`): by default no faster than the stance's spring can
   * catch the body; 'old' at the legs' full pace, as before compress-exit (the `?extension=old` dev switch, for A/Bs).
   */
  extension?: 'old';
  /**
   * Snap taken at full effort (snap-quick, 2026-11-05; SNAP_TWIST_FREQUENCY, SNAP_SHIFT_TIME): by default the shoulders
   * and the weight go as fast as the body can take them while Snap is held; 'old' at the balance's calm pace, as before
   * (the `?snapQuick=old` dev switch, for A/Bs).
   */
  snapQuick?: 'old';
  /**
   * Snap's lean (snap-lean, 2026-11-05; SNAP_RAIL_RANGE), opt-in: 'lean' lets a full steer under Snap lean as far as its
   * tight turn holds, up to MAX_BANK, in place of the steer's RAIL_RANGE (the `?snapPivot=lean` dev switch, to ride).
   */
  snapPivot?: 'lean';
  /**
   * After Snap (snap-recentre, 2026-11-06, the owner: "snap gets stuck in snap stance"; RECENTRE_TIME): by default the
   * rider centres the weight again when Snap is let go; 'old' leaves it over the tail until the balance's band is crossed,
   * as before (the `?snapRecentre=old` dev switch, for A/Bs).
   */
  snapRecentre?: 'old';
  /**
   * snap-upturn (2026-11-08, the owner: "I can't turn UP the wave"): with `snapPivot: 'lean'`, a Snap turning the board
   * up the face asks for the steer's RAIL_RANGE, the top turn's lean kept for turns down it; 'old' leans every Snap (the
   * `?snapUpturn=old` dev switch, for A/Bs).
   */
  snapUpturn?: 'old';
  /**
   * Snap's deeper load (snap-carve, 2026-11-08, the owner: "doesn't lower the center of gravity so much"; SNAP_DEPTH_DEEP),
   * opt-in: 'deep' loads Snap's legs to the tube tuck's depth (MANUAL_CROUCH_DEPTH, 0.45 m) in place of Compress's 0.3 m
   * (the `?snapDepth=deep` dev switch, to ride). By default as deep as Compress, as before.
   */
  snapDepth?: 'deep';
  /**
   * Snap's stamp (snap-stamp, 2026-11-08, the owner: "turn less or very sharply with snap"; STAMP_STEER), opt-in: 'on'
   * makes a full steer under Snap slam the weight back past the tail for a moment, then over the fins again (the
   * `?snapStamp=on` dev switch, to ride). A partial steer is today's Snap, as is every Snap by default.
   */
  snapStamp?: 'on';
  /**
   * The agile legs (rider-agile, 2026-11-09; HIP_INERTIA), opt-in: 'on' lets the two feet act apart on the board (the
   * feet's couple against the hips, the legs' split against the trunk), and a full steer under Snap launches the tail
   * with them in place of the stamp (the `?agile=on` dev switch, to ride). By default as before.
   */
  agile?: 'on';
  /**
   * The leg drive (leg-drive, 2026-11-10; LEAN_OUT_PULL's note), opt-in: 'on' makes the rail change's righting push a
   * pair through the legs, on the body toward the new rail and the opposite on the board at the back foot, in
   * LEAN_OUT_PULL's place and without Compress's gate (the `?legDrive=on` dev switch, to ride). By default as before.
   *
   * **'turn'** (step 3.2t, `?legDrive=turn`) is 'on' and one thing more: the same leg pair also **leads the lean into a
   * compressed turn**, in COMPRESS_PULL's place, so the compressed turn's inward pull is paired too. See
   * `legTurn`'s note for what that costs and why it cannot buy what COMPRESS_PULL bought.
   */
  legDrive?: 'on' | 'turn';
  /**
   * **The compressed turn's cheat, deleted** (step 3.2u, `?compressPull=off`, opt-in): `'off'` removes COMPRESS_PULL,
   * the unpaired 0.19 g of sideways force on the body that the old rider's compressed turn rests on, and puts nothing
   * in its place. It is the ablation the balance-redesign notes quote at 6 of 6 → 0 of 6 and step 3.2t did not
   * reproduce; it is here so the shaped hull's grip (`BoardBody`'s `hull: 'rail'`) can be scored against the cheat's
   * own score with the cheat actually gone, which is the only question step 3.2u is for. CARVE_CARRY and LEAN_OUT_PULL
   * are untouched: this switch removes one force, not the gameplay rules around it.
   */
  compressPull?: 'off';
  /**
   * The carve's flexing legs (carve-flex, 2026-11-10; CARVE_FLEX), opt-in: 'on' lets a standing rider's legs yield to a
   * steered turn's load, the knees sinking as it comes on and extending as it ends, to a moderate crouch at most (the
   * `?carveFlex=on` dev switch, to ride). By default the stick alone never bends the legs, as before.
   */
  carveFlex?: 'on';
  /**
   * Snap's driving legs (snap-legs, 2026-11-10; SNAP_DRIVE_DEPTH), opt-in: 'drive' lets the legs of a rider turning
   * under Snap extend as the board comes round, pressing it through the feet, in place of holding Snap's full depth for
   * as long as it is held (the `?snapLegs=drive` dev switch, to ride). By default Snap holds its depth, as before.
   */
  snapLegs?: 'drive';
  /**
   * Snap's rail change (snap-cross, 2026-11-10), opt-in: 'on' has a Snap taken on the other rail keep the weight where
   * it is until the body has come over the board, and has the back foot push the body across (the leg drive) meanwhile
   * (the `?snapCross=on` dev switch, to ride). By default Snap puts the weight on the tail at once, as before.
   */
  snapCross?: 'on';
  /**
   * The legs' power limit (A-lite, the advisor's ruling 27; docs/research/board-in-water/a-lite), opt-in: 'cap' stops
   * the standing contact making energy on steep water. When feet on a deck cannot give the push the coupled solve
   * needs, the board takes no more than the legs transmit (the leg's own force along its line, not the pair's push),
   * and the contact's net positive power stays within LEG_POWER_PEAK at any instant and LEG_POWER_HELD over any
   * LEG_POWER_WINDOW (the `?legPower=cap` dev switch, to ride). By default as before.
   */
  legPower?: 'cap';
  /**
   * The new surfer (docs/research/new-rider/design.md, the advisor's ruling 29), opt-in: 'new' builds its steps behind
   * the `?rider=new` dev switch. Step 3.1: standing, the body is free along the board as well (`StandingBody`, a ninth
   * unknown in the board's solve), leaning with the face on its pitch ankle; the knees are softer, with a strength cap
   * in place of MAX_LOAD; and the contact's power is A-lite's window (LEG_POWER_PEAK, LEG_POWER_HELD). Step 3.2: free
   * across as well, with no drive left, balanced by a human's delayed moves (`HumanBalance`). Every other phase as
   * before. By default the old rider.
   */
  rider?: 'new';
  /**
   * The felt vertical's low-pass **frame** (step 3.3c, the wave-shape advisor's second ruling of 2026-11-15), opt-in:
   * 'deck' keeps the filter's state on the **deck's own axes** — `dG/dt = (A − G)/T` in the board's frame, which is what
   * a body-fixed sensor does — in place of low-passing the pair's specific force in the **world** and only then
   * projecting it onto the deck's current axes.
   *
   * By default (the world frame) a force locked exactly to the deck normal still reads an across component of order
   * `Ω · T` the moment the deck rolls, so the felt vertical the balance stands on carries a rate-proportional tilt that
   * is the instrument's and not the water's: measured at **0.084–0.132 ° of tilt per ° of roll in all seven cells** of
   * step 3.3b, and `0.1 s × 130 °/s = 13°` one frame before a traced fall, where the real in-plane water force gives
   * −6.5° and the test reads −15.5° (`docs/research/new-rider/3.3/README.md` Part 26 §1.4). It is not only a readout:
   * `humanBalance`'s `px = offset.x − height · nx` puts the same filtered vertical into the capture point, so it moves
   * the fall margin itself.
   *
   * The advisor's ruling is that the 0.1 s is defensible and its frame is not — the otolith is a body-fixed sensor and
   * the brain's gravity estimate is built in egocentric coordinates (Laurens 2022, Front. Syst. Neurosci. 16:886284) — so
   * in body coordinates the same lag costs `T · d(tilt)/dt` ≈ 0.65° on this trajectory against the world frame's 13°, a
   * factor of twenty for the same time constant. The smoothing the filter exists for is kept; only its frame changes,
   * and nothing in the water is touched. The `?feltFrame=deck` dev switch, to ride. By default as before.
   */
  feltFrame?: 'deck';
  /**
   * **Which depth the knees' own travel is read at** (step 3.3f; `'achieved'`, opt-in, off by default), the new surfer
   * standing only.
   *
   * The design's stance-room table (`stanceRoom`) says what a stance leaves the balance, and the knees' entry is the
   * travel they have left: **0.30 m at the riding stance, 0.05 m in Compress** [R]. By default that table is read at
   * the depth **the player commands** (`heldDepth`), and `prepareLeg`'s own comment states the consequence — *"the
   * balance's own knee drop is not counted: it spends the stance's travel."* So a **standing** rider whose balance has
   * its knees all the way down (`HumanBalance.knees` = 1) rests its leg at `0 + 1 × 0.30` = **0.30 m**, which is
   * `CROUCH_DEPTH` — *exactly* what Compress commands — while still being granted the tall stance's own room (±1.2 rad
   * of hip, the arms free). The balance's correction therefore has the same authority as the player's button and pays
   * none of its price, and pressing Compress on top of a saturated correction adds only
   * `knees × stanceRoom(0.30).kneeTravel` = **0.05 m**.
   *
   * Measured on the Canyon-matched cell, paired tall → Compress over twelve cells, the hips drop **0.067–0.299 m** on
   * `?rider=new` against **0.296–0.300 m in 12 of 12** on the default rider, and the loss tracks `knees` cell by cell:
   * 0.285–0.299 m where `knees` ≤ 0.04, 0.067–0.168 m where it is ≥ 0.6 (step 3.3f §3). That is the owner's *"in
   * Compress the surfer is not down enough"* — not a shallow stance (ours is already 0.48 m over the deck, a 114°
   * knee, deeper than every measured surfing posture bar an elite pro's aerial landing, step 3.3e) but a stance that
   * barely **changes** when the button is pressed.
   *
   * `'achieved'` reads the knees' travel at `max(heldDepth, the leg's own depth)` instead — the room a body has is the
   * room its knees are actually in, whoever bent them — so the balance's drop pays for itself in the same currency
   * every stance pays, and self-limits: with `knees` = 1 and nothing commanded the leg settles where
   * `d = kneeTravel(d)`, about 0.17 m, instead of 0.30. **Nothing is deleted**: the drop stays, with 57 % of its
   * travel, and Compress's own 0.30 m is on top of it as before. The hip's range and the arms are left on the
   * commanded stance, so this switch moves exactly one quantity.
   */
  kneeRoom?: 'achieved';
  /**
   * **A deep crouch keeps its catching reach** (`stanceReach: 'keep'`, step 3.3h): the stance room's hip range and
   * arms are read at the riding stance (±1.2 rad, arms free) whatever the leg's depth is, while the knees' travel
   * stays the stance's own. The owner's ruling of 2026-11-16, in their words: *"Keep the reach in Compress — a deep
   * crouch keeps its arms and hip swing."* Opt-in, off by default (the `?stanceReach=keep` dev switch).
   *
   * It moves the hip's **stop** as well as the fall test's credit — `humanSwingStep` clamps the swing to the same
   * range — so the body can really swing that far and the arms really go out, raising `swingInertia` 6 → 10 kg·m² and
   * the rider's yaw inertia by RIDER_YAW_ARMS_OUT with them. See `stanceRoom` for what the table's own limits are and
   * which design bar this crosses.
   */
  stanceReach?: 'keep';
  /**
   * **The ankle's torque bounded by what the soles can transmit** (`ankleLimit: 'feet'`, step 3.3i): the ankle's
   * spring–damper torque is clamped to `legLoad × the feet's half-width across`, which is the code's own derived
   * bound — `LEAN_IN_RATE`'s note already states that *"the largest moment the feet can apply is the load times their
   * half-width, m g d = 716 N × 0.13 m = 93 N·m"* — and which nothing enforced. Opt-in, off by default (the
   * `?ankleLimit=feet` dev switch), pinned off in the online rooms.
   *
   * **It is a joint's own limit, not a cap on a number.** The clamp is on the torque the **joint** delivers, in the
   * one place the joint's torque is set, and the board's share of it is carried where it always was: rows 0–5 of the
   * coupled solve are the **pair's** momentum, so an internal joint torque belongs only in the joint's own row, and
   * the board's roll comes out of that solve through `carried`, which while banking carries the body's own across
   * offset. Step 3.3i measured the pairing at **|ankle − the roll ledger's own residual| = 0.95 N·m at the median on
   * 780 unsteered frames and 4.24 on 1,118 full-stick ones, against columns of 16–33 N·m**. So clamping the joint
   * clamps the moment the board feels, with no second force anywhere. Past the clamp the sole is on its own edge and
   * the body is no longer held: it accelerates across, which is a topple and is what a sole on its edge does.
   *
   * **Why this bound and not a muscle's.** Both were sourced (step 3.3i): a young man's maximal isometric *sagittal*
   * ankle torque — which is the axis here, because a surfer stands side-on — is **121.9–131.0 N·m plantarflexion and
   * 39.5–41.9 N·m dorsiflexion per ankle** (Moraux et al. 2013, n = 345, 27 men aged 20–29, seated at 90°), so two
   * ankles give about 250 N·m on the toes and 80 N·m on the heels. The geometric bound, 92 N·m at 1 g, sits **inside**
   * that band on the heel side and far under it on the toe side, so **the sole's own geometry is the binding limit
   * either way** and no second hand-picked constant is introduced. One honest note against it: on the heel side a
   * human's muscle is about 13 % tighter than the geometry, and this switch is the geometry alone.
   */
  ankleLimit?: 'feet';
  /**
   * **The bound on the rest the balance may command at the ankle** (`ankleRange`, step 3.3k): `'load'` reads it off
   * the live sole, `'wide'` doubles the shipped one. Opt-in, off by default (the `?ankleRange=load|wide` dev switch),
   * pinned off in the online rooms.
   *
   * **What the shipped ±ANKLE_REST_RANGE = 0.25 rad = 14.32° is, read before it is moved** (step 3.3k's §1; the
   * discipline step 3.3h set). It is not a tuning constant: it is `rollModel.bankAuthority`'s own `restRange`,
   * `footReach · m g / series` with `series = k·K_hull/(k + K_hull)` — **the rest at which the feet's centre of
   * pressure reaches the edge of the sole, under ONE body weight**, on `footReach` = 0.13 m (`riderPosture`'s standing
   * support) and a hull of about 730 N·m/rad. Past it, says `ANKLE_STIFFNESS`'s own note, *"the feet's pressure
   * reaches their edges and more only rolls the board away onto its rail"*.
   *
   * So the honest form of "widen it" is **not a bigger number: it is the same formula with the live numbers.**
   * - `'load'`: `ANKLE_REST_RANGE × soleBound / (m g × 0.13)` — the live load through the legs and the live support's
   *   own half-width in place of one body weight and 0.13 m. **At exactly one body weight on the standing support it
   *   is the shipped 0.25 rad identically** (`ankleLedger.test.ts`'s own control), it is *wider* under load and
   *   *narrower* when the feet go light, and it introduces no constant that was not already in the derivation.
   * - `'wide'`: `2 × ANKLE_REST_RANGE`. This one is **not** paid for by any geometry and is here because step 3.3j's
   *   §10 item 4 named a plain widening as the A/B, with the prediction stated before the read. Its licence is that
   *   steps 3.3i and 3.3j already measured the ankle's **demand** at 0.22–27.10× the soles' own bound with the
   *   shipped range in place, so the range is not in fact holding the centre of pressure inside the sole — it bounds
   *   the command and not the moment, and `ankleLimit: 'feet'` is the switch that bounds the moment.
   *
   * **It moves one thing.** Only the bound on the commanded rest moves: the rail-bite easing's `room`, the clamp on
   * the predictor's raw ankle command, and the `limits.ankle` the predictor is told (which is also what its own
   * forward model is fed, so the two must agree). `HIP_SHARE × ANKLE_REST_RANGE`, which sets what the hip takes, and
   * the `lagging` test's `ANKLE_REST_RANGE / BANK_GAIN` are **left at the shipped constant on purpose**, so the hip's
   * demand is untouched and the A/B is one change. The old rider's `bankStep` is untouched.
   */
  ankleRange?: 'load' | 'wide';
  /**
   * **The 70° clamp on the MEASURED bank lifted** (`bankClamp: 'off'`, step 3.4i): the three sites in `frame` that
   * write `bank.angle` stop clamping the reading to ±MAX_BANK. Opt-in, off by default (the `?bankClamp=off` dev
   * switch), pinned off in the online rooms.
   *
   * **What the clamp is, read before it is moved.** `frame` measures the body's bank as *how far its centre of mass
   * leans over the feet* and clamps that reading to ±70°. The reading is not a command: it is then the datum for the
   * **ankle's own spring** (`HUMAN_ANKLE_STIFFNESS × (bank.angle − roll − ankleRest)`) and for the body's own frame
   * (`StandingBody.frame`). So past 70° the spring pulls against a lean the body is not at, and the body's frame
   * stops following its own centre of mass — *a force from a truncated reading.*
   *
   * **It is not offered as a fix.** Steps 3.3k and 3.3l both measured the clamp arriving **after** the fall is under
   * way. This switch exists so the fall mix can be read on a rider whose bank column is not truncated, and so "does
   * the clamp change the falls themselves" is a measurement rather than an assumption. Its counterpart `bankRaw` is
   * recorded **always** and changes nothing, so the same mix can be re-read on the shipped rider byte for byte.
   *
   * It moves one thing: the three clamps in `frame`. Every other `MAX_BANK` — the steer's rail hold, `railPull`'s own
   * fixed point, `CARVE_CARRY`'s tangent, `SNAP_RAIL_RANGE` — is left exactly as it ships, because each of those
   * bounds a *force or a command* and not a reading, and moving them would make this two changes.
   */
  bankClamp?: 'off';
  /**
   * **The lean asked for capped at what the speed can hold, on the switch's own minimum radius** (`askCap`, step 3.5a,
   * the owner's ruling of 2026-11-17: *"Yes — cap the ask"*): `'1.5' | '2' | '4' | '4.5' | '9'`, R_min in metres, so the
   * bound on the **commanded** bank is `θ_max = atan(v² / (g R_min))` — 4.9° at 1.3 m/s, 25° at 3, 52° at 5 and 65°
   * at 6.5 on the advisor's 2.0 m (`docs/research/water-physics/board-roll-stiffness.md` §7).
   *
   * **Read this before calling it new.** The cap already ships, at `TURN_RADIUS = 4.5 m`, and it already bounds
   * **both** the balance's reference (`leanAsked`, the predictor's) and the steer's own request (`bankReference`) —
   * the two the owner's ruling names. 4.5 m is *tighter* than 2.0 m, not looser (2.2° at 1.3 m/s against 4.9°,
   * 29.5° at 5 against 52°), and shipped the cap is **0 off the plane**, i.e. below `PLANING_DROP = 3 m/s` the rider
   * already asks to stand perfectly upright. So this switch does two separable things and `'4.5'` isolates the
   * second: it **replaces R_min** and it **removes the planing gate**, applying the formula at every speed. At 1.5, 2
   * and 4 m it therefore *loosens* what the rider may ask for and tightens nothing; `'9'`, double the shipped radius,
   * is the one value that asks for less than the game does wherever the board planes.
   *
   * **R_min is the one unsourced number in it** — nobody has published a shortboard's minimum carved radius; 2.0 m is
   * the advisor's judgement [I] from a 1.778 m board's rail line, 1.5 and 4 its own bracket, 9 step 3.5a's own
   * tightening arm, and 4.5 the constant the game chose in 2026-10 from a Canyon ride report and Forsyth et al.
   * 2024's 3.8 m bottom turns.
   *
   * **Not a hidden motor:** it bounds a *command* and adds no torque, damper, brake or yaw moment. The only thing it
   * changes outside the two reference lines is the rail the gain schedule is read at, which is `leanAsked`'s own
   * function already. Opt-in, off by default (the `?askCap` dev switch), pinned off in the online rooms.
   */
  askCap?: '1.5' | '2' | '4' | '4.5' | '9';
  /**
   * **The stance ladder's fourth rung read by the balance** (step 3.5b, built as `?stanceDeep=on`; **SHIPPING BY
   * DEFAULT since step 3.5c and the owner's ruling D of 2026-11-17, "keep the row"**): `STANCE_TUCK`, the tube tuck's
   * 0.45 m of leg depth, enters `stanceAt` and the gain schedule, so a leg deeper than Compress's 0.30 m stops being
   * designed and coupled as Compress. Without it `stanceAt` clamps at 0.30, and the ACHIEVED depth already passes
   * that in 0.28-0.95 of Compress's live ticks on `?rider=new` (step 3.3f's uncommanded knee drop, up to 0.044 m over
   * the command), so the row **changes existing Compress ticks** as well as reaching the deep ones.
   *
   * The measured row is the correct pendulum (0.40 m against the clamp's 0.55, which was **37.5 % too long**), the
   * correct body inertia (the clamp's was **1.89x** out) and the correct bank limit, so the owner ruled that it ships.
   *
   * `'off'` restores the three-row ladder and the 0.30 m clamp bit for bit, which is the only way to price a ride
   * against this track's own pre-ruling history: **every ride time published before 2026-11-17 was measured on the
   * clamped plant.** Omitted, or `'on'`, is the shipped fourth rung.
   *
   * It touches the balance's internal plant and the rider's yaw coupling (`coupleYaw`); no force, no hull law and
   * nothing at all on the default rider.
   */
  stanceDeep?: 'on' | 'off';
  /**
   * **The deepen button** (step 3.5b, `?deepen=on`, ruling C's addition): full manual crouch reaches the tube tuck's
   * depth (MANUAL_CROUCH_DEPTH, 0.45 m) **anywhere**, not only under a tube's curl, and Compress no longer fades that
   * extra tuck away - so the owner's crouch key deepens whatever stance is held, which is the 35-50 %-of-standing
   * spike band four of the five video references show at turn entry (`docs/research/new-rider/3.5/stance-frame.md`).
   *
   * **On the owner's input only**: no automatic dip, no clock, no timer, no fatigue and no stamina. The depth is a
   * commanded leg length, so the dip lasts exactly as long as the key is held and the legs come back up when it is
   * let go - see step 3.5b's README section for why nothing in the code can bring the rider up on its own.
   *
   * Opt-in, off by default and pinned off for online rooms. One existing posture target is ungated; no force and no
   * new quantity. Anything else, the tuck under a curl only, as it ships.
   */
  deepen?: 'on';
  /**
   * **The arm carriage channel** (step 3.5g, `engine-target.md` rows 4, 5 and 15; the owner's "geometry rows first"
   * of 2026-11-18). The drawn standing hands get a **height, a spread and a left/right of their own**, answering the
   * player's own stick and **never leg depth** — four carriages reachable at any one leg position, with the lead hand
   * down at the rail and the rear arm up and back at a turn's load, the rear arm overhead only on a hard ask, and
   * both hands low and drawn in at rest (the single most common arm position in two of the three sharpest clips).
   *
   * - `'on'` — the whole channel: the rest carriage, the pairing, the overhead arm, and the carriage's own fast rise
   *   and slow return (so the hand can arrive **before** the rail bites and **stay** after the ask drops).
   * - `'rest'` — the rest carriage only, whatever the stick says: row 15 on its own, for an A/B against `'on'`.
   *
   * **Drawing only.** It moves no part mass, adds no force and changes no existing force: `partPosition`, the seven
   * point masses, the CoM, `bodyInertiaAt`, `riderYawInertia` and `HumanBalance.arms` (the arms' only physical path,
   * which is an inertia) are all untouched. It touches exactly one expression — the standing hand branch of
   * `renderPoint`, which is the **drawn** point. No clock, no timer, no fatigue, no stamina and no self-release.
   *
   * Opt-in, off by default and pinned off for online rooms. Anything else, the shipped one-scalar spread.
   */
  armCarry?: 'on' | 'rest';
  /**
   * **Vicente's three-flow surfer, part 1** (step 3.6z, `?flows=three`; `threeFlow.ts`,
   * `docs/research/stability/three-flow/`). Off by default and pinned off online. With it:
   * - **the reactions** (his flow 3), drawn only: the arm carriage driven by the plan's asked lean (the stick's eased
   *   lean until a plan runs), the lead hand at the water when the chest is within the arm's reach of it, the arms out
   *   wide as the judge's reserve runs low, and the head's look (the snapshot's `look`, which the rig's `turnLead` reads
   *   in place of the raw stick). They write nothing the physics reads;
   * - **the plan's way in** (his flow 1): on the stick's first control tick past STEER_DEADBAND, a plan chosen from
   *   `planLibrary` (the shipped `threeFlowLibrary.json`, empty) by `choosePlan`, ridden through 3.6x's `plannedTurn`
   *   hook. With an empty library no plan is chosen and the movement is today's, bit for bit;
   * - **the judge** (his flow 2) is unchanged: it reads the physical state and feeds no command, reference or gain
   *   (`docs/research/stability/three-flow/README.md` Part A).
   */
  flows?: 'three';
  /**
   * **Step 3.8a: the planted legs resist the hips' twist** (`?legTwist=chain`, opt-in, off by default and pinned off
   * online; `docs/research/stability/lower-stance/README.md`). The hips' twist (`twistBody`) turns the pelvis about the
   * leg's line; the hip joints sit `TWIST_HIP_HALF` either side of it along the board, so a twist ψ carries each hip
   * `TWIST_HIP_HALF`·ψ across the board while its foot stays planted, and each leg must tilt across by that over its
   * hip-to-ankle length D, the front ankle one way and the back ankle the other. The ankles' own passive spring and
   * damper (`HUMAN_ANKLE_STIFFNESS`, `HUMAN_ANKLE_DAMPING`, the two feet together) resist that tilt, so the twist meets
   * a further passive stiffness and damping of the ankle's × (`TWIST_HIP_HALF` / D)²: 11.6 N·m/rad and 1.2 N·m·s/rad
   * standing tall (D 0.705 m), 35 and 3.5 in Compress (0.405 m), 89 and 8.9 in the tuck (0.255 m), on top of the
   * twist's own 20 and 3. A passive joint between the upper body and the board, in the same implicit solve: every
   * torque has its reaction, and no motor, reference, gain or sense changes. The balance's picture keeps today's twist.
   *
   * `'braced'` (3.8a's registered second variant): the same stiffness, with the legs' damping at the braced stance's
   * damping time, `PITCH_DAMPING_TIME` (0.3 s: co-contracted muscles are more viscous as well as stiffer; the pitch
   * ankle's own ratio, Weiss, Hunter & Kearney 1988; Kearney & Hunter 1990) in place of the across ankle's 0.1 s:
   * 3.5, 10.6 and 26.7 N·m·s/rad more standing tall, in Compress and in the tuck.
   */
  legTwist?: 'chain' | 'braced';
  /**
   * **Step 3.8b: the balance designed for the legs' twist** (`?twistPicture=on`, opt-in, off by default and pinned off
   * online; `docs/research/stability/agile-compress/README.md`). Only with `legTwist`: the balance's picture of the body
   * (the plant its filter, prediction, gains and steady-turn aim are built on) gets the same legs' twist stiffness and
   * damping at each depth as the body has (`DesignWeights.twistLegs`, `legTwistAt`). A model correction; no motor,
   * bound, gain weight or sense changes. Without `legTwist` it reads nothing.
   */
  twistPicture?: 'on' | 'estimate' | 'gains';
  /**
   * **Step 3.8b's damping lever** (`?legTwistDamp=0.5|1`, a sensitivity, off by default and pinned off online). Only with
   * `legTwist: 'braced'`: the legs' damping on the twist moved from `braced`'s toward 3.8a's CF8 (the twist's whole
   * damping 12 N·m·s/rad) by that share; the stiffness stays `braced`'s. With `twistPicture` the picture moves with it.
   */
  legTwistDamp?: '0.5' | '1';
  /**
   * **Step 3.8c: the ankle's spring against the weight's lever** (`?ankleLever=body|on`, opt-in, off by default and pinned
   * off online; `docs/research/stability/deep-lean/README.md`). The across ankle's passive spring and damper (800 N·m/rad,
   * 80 N·m·s/rad, the same at every depth today) × min(1, L / ANKLE_LEVER_TALL), L the leg's length now: every stance
   * keeps standing tall's ratio of the ankle's stiffness to the weight's toppling stiffness m g L (1.32), where today the
   * deep body's ankle is 2.07 (Compress) and 2.86 (the tuck) times its own. Passive, in the same implicit solve, every
   * torque with its reaction; no motor, reference, gain, sense or bound. `'body'`: the body only. `'on'`: the body and
   * the balance's picture (`DesignWeights.ankleLever`: the plant's ankle at each knot's height by the same law).
   */
  ankleLever?: 'body' | 'on';
  /**
   * **Step 3.8d: the lean asked in metres** (`?leanMetres=…`, opt-in, off by default and pinned off online;
   * `docs/research/stability/lean-metres/README.md`). While Compress or the crouch is held, the lean the balance is asked
   * (`PredictiveController.tick`'s bank, and so its whole steady turn) is the stick's lean × k, so the deep body is asked to
   * put on the board the moment standing tall puts there for the same stick: the moment is the load × the centre of mass's
   * offset inside the felt vertical (3.8c), and a lower body needs a larger angle for the same metres. Tall (no deep stance
   * asked) keeps today's ask. k is blended by the stance's ask (min(1, crouch + Compress)); the lean stays within the
   * turn the speed can hold (`leanProbe.cap`) or the stick's own lean, whichever is larger; the schedule's rail is the
   * stick's (tall's moment, tall's rail).
   * - `'moment'`: k = `PredictiveController.momentRatio`, the ankle torque tall's steady turn holds per unit lean over this
   *   stance's (about 1.12 in Compress, 1.26 in the tuck at 9.5 m/s).
   * - `'height'`: k = ANKLE_LEVER_TALL / L, L the leg's length now (about 1.57 in Compress, 2.2 in the tuck): the angle × the
   *   height ratio, 3.8c's "1.5× and 2.1×".
   * - `'…-stick'` (the return designed with it): the added lean is the stick's, k − 1 times the smaller of the lean asked and
   *   the stick's own ask now; let the stick go and the added lean goes first, at the lean's own pace (`leanPace`), and the
   *   rest comes back as today's. Without it the added lean follows the lean asked down.
   * - `'…-body'` (the return from the body, registration addendum 2): once the stick itself (before the speed's cap) asks
   *   less than the lean asked (it is let go or eased), the lean sent is never more than the body's own lean as the balance predicts it now (its
   *   `predicted` bank), or the stick's own ask if that is larger; so the balance stops pulling the body further in at the
   *   release, and the lean comes back from where the body is. While the stick holds the lean, the plain arm.
   * No motor, bound, gain, weight or sense changes: only the lean the balance is asked.
   */
  leanMetres?: 'moment' | 'height' | 'moment-stick' | 'height-stick' | 'moment-body' | 'height-body';
  /**
   * **Step 3.8d: the dip built into Compress, a diagnostic only** (`?turnDip=on`, never served; the owner's Ruling C keeps
   * Compress a held stance). As the stick leaves its deadband with Compress held (and not the crouch or Snap), Compress is
   * let go for TURN_DIP_RISE s and then pressed again: 3.8c's CF-D as a behaviour of the stance, not the player's keys.
   */
  turnDip?: 'on';
  /**
   * **Step 3.8e: the board stopped before the edge while the stick is held** (`?rollEdge=…`, opt-in, off by default and
   * pinned off online; `docs/research/stability/roll-edge/README.md`). While a deep stance (Compress or the crouch) and the
   * stick are both held, once the board is far onto its rail with the rider's moment past the step (the board's roll
   * toward the steer ≥ the edge's roll AND the rider's moment on the board ≥ the edge's moment, both as the balance
   * predicts them now: `predicted`'s φ̂, and its ankle's torque k (θ̂ − φ̂ − δ̂) + c (θ̂̇ − φ̂̇)), the lean handed to the
   * balance is eased back toward the body's own lean (its predicted bank) at the lean's own pace (`leanPace`); once the
   * board is back under the edge (the roll ROLL_EDGE_BAND below it, or the moment), and after the release, the cut eases
   * back out at the same pace, so the lean sent is never more than it would be without the switch. It acts on the lean
   * handed to the balance only (after `leanMetres`, so it works with it or alone), a reference change (rule 10).
   * - `'on'`: the edge at 22° and 65 N·m (registered from 3.8d's rows, `roll-edge/REGISTRATION.md`).
   * - `'low'`: the margin arm, one step lower: 20° and 60 N·m.
   * - `'tall'`: `'on'`'s levels in every stance, tall included: a check only, never chosen.
   * - `'keep'` (registration addendum 1): `'on'`, and once the stick is let go the lean sent never rises while the cut eases
   *   out: the cut comes out only as fast as the stick's own lean comes down, so the lean asked follows the stick down from
   *   where the edge left it. While the stick is held, `'on'` bit for bit.
   * - `'ahead'` (step 3.8g, `docs/research/stability/edge-ahead/README.md`): `'keep'`, with the key — the board's roll and
   *   the rider's moment toward the steer — read from the balance's own loop run forward by EDGE_AHEAD_TAU
   *   (`PredictiveController.ahead`: its model, its gains, its clamps and its law, from `predicted`, with the lean and
   *   twist asked held at their values now) in place of `predicted` itself, against EDGE_AHEAD_LEVELS (27° and 60 N·m at
   *   0.25 s). The body's own lean the cut eases toward is still `predicted`'s. At a horizon of 0 (the `edgeAhead` knob)
   *   it is `'keep'`, row for row.
   * No motor, bound, gain, weight or sense changes: only the lean the balance is asked, and only ever lowered.
   */
  rollEdge?: 'on' | 'low' | 'tall' | 'keep' | 'ahead';
  /**
   * **Step 3.8p: the board-first reversal** (`?boardFirst=…`, opt-in, off by default and pinned off online;
   * `docs/research/stability/board-first/`). A reversal is the stick past its deadband on one side and then on the other
   * within BOARD_FIRST_CROSS, Snap not held; a release to centre, a single turn and a straight ride never make one. From
   * the reversal's first control tick, for a window that ends once the board's yaw rate, as the rider feels it
   * (BOARD_FIRST_DELAY ticks late), has turned the new way, or at BOARD_FIRST_CAP, or when the stick leaves the new side
   * or Snap is pressed:
   * - `'hips'` (R1): the hips' twist command is the new way at its present limit (the clamp's min(TWIST_BODY_TORQUE,
   *   grip)), in place of the balance's own; its reaction yaws the board the new way and the upper body the old way.
   * - `'feet'` (R2): R1, and the ankles' rest command at its present bound toward the old side, so the ankle's torque
   *   rolls the deck toward the new rail (its reaction leans the body the old way), while the body's lean over the deck
   *   as the rider feels it is under the ankle's rest range the old way (the guard; past it the feet stop driving).
   * - `'pace'` (R3): R2, and the lean asked's pace doubled from the reversal until the lean asked reaches the stick's.
   * The balance's lean aim, its gains and every bound are today's; the filter and the predictor are fed the commands sent.
   */
  boardFirst?: 'hips' | 'feet' | 'pace';
  /**
   * **Step 3.8r: the reverse turn through the body** (`?reverseDip=…`, opt-in, off by default and pinned off online;
   * `docs/research/stability/reverse-dip/`). At the stick's reversal (3.8p's trigger: past the deadband on one side, then
   * on the other within BOARD_FIRST_CROSS, Snap not held):
   * - `'sink'` (V1): the legs' depth target sinks toward the half rung below the stance held (REVERSE_DIP_HALF), holds
   *   REVERSE_DIP_LOW s or until the stick leaves the new side, and comes back to the stance held over REVERSE_DIP_RETURN
   *   s, never above it (rule 12). The legs move by their own motors at Compress's pace and rise no faster than their catch.
   * - `'sink-pace'` (V2): V1, and the lean asked's pace doubled from the reversal until it reaches the stick's ask or the
   *   stick leaves the new side (3.8p's `pace` part, without the hips and the feet).
   * - `'up-pace'` (V3, a diagnostic, never a design under rule 12): with Compress held (not the crouch), Compress let go
   *   for TURN_DIP_RISE s from the reversal and pressed again (3.8d's let-go), with the pace doubled as V2.
   * - `'sink-pace-compress'` (step 3.8t, `docs/research/stability/reverse-deep/`): V2 exactly, firing only when Compress is
   *   held (not the crouch) on the reversal's frame; any other reversal (tall, the crouch) does nothing, as today's rider.
   * No motor, bound, gain, weight or sense changes. A straight ride, a single turn, a release and Snap are today's.
   */
  reverseDip?: 'sink' | 'sink-pace' | 'up-pace' | 'sink-pace-compress';
  /**
   * **Step 3.8u: the turn's entry through the body** (`?entryPace=…`, opt-in, off by default and pinned off online;
   * `docs/research/stability/entry-pace/`). At the stick's onset from centre (past the deadband from inside it; not within
   * BOARD_FIRST_CROSS of leaving the other side, so never at a reversal; Snap not held), when the stance held has a rung
   * below it (tall or Compress; never the tuck):
   * - `'sink-pace'` (U1): 3.8q's E2 sink (ENTRY_SINK_*), and the lean asked's pace doubled from the onset until it reaches
   *   the stick's ask or the stick is back inside the deadband (3.8r's V2 rule, at the entry instead of the reversal).
   * - `'compress'` (U2): U1, only when Compress is held at the onset (not the crouch). Standing tall, today's entry.
   * - `'pace'` (U3, a diagnostic): U1's doubled pace without the sink, on U1's onsets.
   * - `'pace-compress'` (step 3.8v, `docs/research/stability/quick-lean/`): U3's doubled pace with U2's gate (Compress held
   *   at the onset, not the crouch), no sink. Standing tall and crouched, today's entry.
   * No motor, bound, gain, weight or sense changes. A straight ride, a reversal, a release and Snap are today's.
   */
  entryPace?: EntryPace;
  /**
   * **Step 3.9b: the stance further forward** (`?stanceFwd=5|10|15`, opt-in, off by default and pinned off online;
   * `docs/research/stability/stance-forward/`): both feet, and with them the stance point, the upright postures, the
   * support and the feet's pressure target (the middle of the feet plus the trim's), sit 5, 10 or 15 cm further toward
   * the nose (`riderPosture.stanceFeet`'s `forward`). The spacing (0.63 m) is kept and the front foot stays on the deck.
   * A geometric change: no motor, bound, gain, weight or sense changes. Anything else, today's stance.
   */
  stanceFwd?: StanceFwd;
  /**
   * **Step 3.9d: the exit, carve forward and release back** (`?carveRelease=r1|r2|r3`, opt-in, off by default and pinned off
   * online; `docs/research/stability/carve-release/`). Compress held (not the crouch), standing free, not under Snap:
   * - at the stick's release (held CR_HOLD_MIN or more on one side, then inside its deadband), the feet's pressure target
   *   goes back CR_BACK from where he steered, with the ankle's push (the active rest's command CR_PUSH back for
   *   CR_PUSH_TIME): his place goes back in about 0.3 s instead of about 1 s (3.9d's question 2);
   * - it comes back to the stance over CR_EASE once the board's rail on the water is under CR_FLAT (after the push), or
   *   after CR_MAX, or at once with a new steer.
   * 'r1': the stance 10 cm forward (as `stanceFwd: '10'`) and the release. 'r2': today's stance; while steering the target
   * CR_STEER forward with the push forward at the onset; and the release. 'r3': today's stance and the release only (a
   * diagnostic). The body's own ankle within its feet's reach: no motor, bound, gain, weight or sense changes.
   */
  carveRelease?: CarveRelease;
  /**
   * **Step 3.9e: the exit starts as the stick eases back** (`?exitEarly=x1|x2`, opt-in, off by default and pinned off online;
   * `docs/research/stability/exit-early/`; his rule 14). 3.9d's release back (`carveRelease`: the feet's pressure target
   * CR_BACK back with the ankle's push, back to the stance once the board is flat or after CR_MAX) acts when the stick's
   * deflection toward the turn drops below EE_FRAC of its held peak while still past the deadband and moving toward centre,
   * instead of at the centre. A stick that reaches its deadband with no early act (a step release) acts there, as 3.9d's r3.
   * A stick that rises again past EE_FRAC of its peak on the same side ends the release (as a new steer) and re-arms.
   * 'x1': today's stance (3.9d's r3 with the early trigger). 'x2': the stance 10 cm forward (`stanceFwd: '10'`, 3.9d's r1 with
   * the early trigger). Compress held only, as `carveRelease`. Takes the place of `carveRelease` when both are given.
   */
  exitEarly?: ExitEarly;
  /**
   * **Step 3.9l: the hip's throw at the turn's onset** (`?hipLead=compress`, opt-in, off by default and pinned off online;
   * `docs/research/stability/hip-lead/`; the turn-entry design study's E1). On the stick's first substep past STEER_DEADBAND
   * from inside it, with Compress held (not the crouch), not at a reversal (the stick left the other side no more than
   * BOARD_FIRST_CROSS ago) and not with Snap held, a planned demand of HIP_LEAD_TORQUE (100 N·m) is added to the hip-across rotor's
   * own demand for HIP_LEAD_TIME (0.10 s), turning the upper body away from the steer. It goes through the rotor's own lag, its
   * ±SWING_TORQUE clamp and its range stop (`humanSwingStep`, the stance's hip range), and the rotor comes back under its
   * own law. Its reaction is the rotor's, already in the solve: the body's across row and the pair's roll rows. No motor,
   * bound, force, gain or ask changes. Snap pressed during the window ends it.
   */
  hipLead?: HipLead;
  /**
   * **Step 3.9o: the front pump on a button** (`?frontPump=on`, opt-in, off by default and pinned off online;
   * `docs/research/stability/front-pump/`; `frontPump.ts`). A press (`pressFrontPump`) standing on the board on the water
   * starts one pump: the legs asked FRONT_PUMP_DROP × the stance's share deeper for FRONT_PUMP_DOWN, then back for
   * FRONT_PUMP_UP, through the legs' own follower (the drop is 0 since the bench after his "Fix the dip first": the
   * legs hold the stance and the pump is the push alone); over the up half a force along the board's heading on the board
   * (`addFrontPump`), worth FRONT_PUMP_DV × the share × the speed's fade of the rider and board together. A press during a
   * pump, lying down, in the air or off the board does nothing. The hands swing with it, drawn only. Off, nothing is read or
   * written.
   *
   * **Step 3.9p: `'legs'`, the leg-driven press** (`?frontPump=legs`; `docs/research/stability/front-pump-legs/`): a press
   * waits at a gate until the body's rise on its legs is at most FRONT_PUMP_GATE_RISE (at most FRONT_PUMP_GATE_WAIT), then the
   * legs follow a raised-cosine dip of FRONT_PUMP_LEGS_DEPTH × the room left above the tuck over FRONT_PUMP_LEGS_PERIOD, fed
   * forward into their follower within all its bounds; the drive along the heading is FRONT_PUMP_DRIVE × the press's own
   * power (the feet's load × the legs' rate of extension, capped at the dip's return), faded by the speed. A press during a press is kept once.
   */
  frontPump?: 'on' | 'legs';
  /** Step 3.6z: the plan library the three-flow planner chooses from (tests and probes); default the shipped one, empty. */
  planLibrary?: PlanLibrary;
  /**
   * **The trunk's fold moves the body's mass** (step 3.5h, rows 1 and 2 of `docs/research/new-rider/3.5/engine-target.md`),
   * opt-in: 'mass' turns the hip rotor's own parts - the torso, the head and both arms, which is what
   * `HIP_PITCH_INERTIA`'s 8 kg.m2 is a model of - about the **physical pelvis** (part 0) by
   * `StandingBody.hip.angle`, about the board frame's x, which is the very axis `StandingBody.couple` already pairs
   * the rotor's torque on (`this.across`). So the centre of mass, the inertia tensor, the per-part water forces and
   * the drawn body all read the trunk where the rotor has put it.
   *
   * **Geometry, not force.** No torque, no drive, no constant and no new quantity: the rotor's torque was already
   * paired (`standingBody.ts:379-384`) and its power already booked (`:5076-5078`), and until now its angle was read
   * in three places that never touched `this.parts`, so the mass model computed every one of those quantities from an
   * **unfolded** trunk while the trunk folded. `postureRate` is deliberately left alone: the fold's own centre-of-mass
   * motion must arrive through the pair, never as a kinematic drive.
   *
   * **One pivot, one owner of the translation.** The pelvis and both legs stay where the balance put them, so the
   * posture's translation keeps its single owner and the fold has exactly one pivot. The drawn body's own
   * compensation (`HumanoidRig.poseHinge`'s `backForMass`) is stood down by the matching rig switch, so the pelvis is
   * never moved twice.
   *
   * The new surfer (`?rider=new`) standing free only - there is no hip rotor anywhere else. Off by default and pinned
   * off for online rooms (the `?trunk=mass` dev switch, to ride).
   */
  trunk?: 'mass';
  /** The new surfer standing free: the board's substeps per frame (NEW_STANDING_SUBSTEPS by default; for the probes' substep trials). */
  standingSubsteps?: number;
  /**
   * The new surfer standing free (step 3.2b): a scale on the rider's own yaw inertia (`riderYawInertia`), which turns
   * with the board through the planted feet. 1 by default; 0 is 3.2's point mass (for the probes' comparisons only).
   */
  yawInertiaScale?: number;
  /** The new surfer standing free: the roll balance's gains in place of HUMAN_BANK_GAIN, HUMAN_BANK_RATE_GAIN and HUMAN_BANK_FORWARD (for the probes' sweeps only). */
  humanGains?: { bank?: number; bankRate?: number; forward?: number };
  /**
   * The new surfer's balance by prediction (step 3.2e), for the probes' rounds only: the design's weights (over
   * DEFAULT_WEIGHTS), the lean asked's pace (rad/s; REFERENCE_RATE by default), the reference's steady turn ('linear' by
   * default since 3.2f, or 'linear'), and the bank rate's sense ('canal' by default: the body's own angular rate; or 'difference': the
   * bank's change over a substep, 3.2's), and the legs' passive twist in the game (TWIST_STIFFNESS, TWIST_DAMPING: braced or
   * relaxed for the yaw step's report; the internal model keeps its own).
   */
  balance?: { weights?: Partial<DesignWeights>; leanRate?: number; turn?: 'linear' | 'tan'; rateSense?: 'canal' | 'difference'; twist?: { stiffness?: number; damping?: number }; railCap?: number;
    /** Step 3.2x: the hip's gain on the capture point past HIP_SHARE of the feet's half-width, N·m/m (HIP_CAPTURE_GAIN, 0, by default: measured and not kept). */
    hipCapture?: number;
    /** Step 3.2x: the ankle rest's slew bound, rad/s (ANKLE_REST_RATE, Infinity, by default: measured and not kept). */
    ankleRestRate?: number;
    /** Step 3.2x: the share of the deck's own roll the ankle's rest carries, 0–1 (ANKLE_PLUMB, 0, by default: measured and not kept). */
    anklePlumb?: number;
  };
  /**
   * **THE BODY BANKS WITH THE DECK** (`bodyBank: 'hip'`, step 3.5i; the spec's step 3.1 body lean). Opt-in, off by
   * default (the `?bodyBank=hip` dev switch), pinned off in the online rooms.
   *
   * ## The mechanism it is aimed at, measured, not argued
   *
   * `3.5/board-slips-away.md`: turning on the owner's own spot the deck banks past 20° at 0.683 s, **the body does
   * not bank with it**, the foot support is 0.260 m across in every stance (`riderPosture.ts:96`, one object for all
   * standing poses) and the centre of mass sits a median 0.676 m over the deck — so **the body's lean and the deck's
   * bank may differ by only 10.9° before `project` clamps the centre of pressure at the support's edge
   * (`limit = 'tip'`, 90 of 90 riders turning)**, after which the contact can no longer put force where the body
   * needs it. The mismatch that clamps is exactly the **ankle's own angle**, `bank.angle − roll`.
   *
   * ## Why the ankle cannot be the answer, and why the trunk rotor can
   *
   * The ankle's torque reaches the body as an across push of `τ/L` through row 7, and the contact must supply it:
   * `project` constrains the contact force to **a line through the body's centre of mass**, so every newton across
   * is paid for by a centre-of-pressure shift of `height/load` metres. At 0.676 m and one body weight the whole
   * support buys `0.13 × 716 / 0.676 ≈ 138 N` — less than the `g·tan 20° × 73 = 261 N` a 20° bank needs. **That is
   * the identity behind "the ankle's correction IS the roll" (3.5d: 45–56 % of the deck's roll acceleration), and
   * nine rounds of moving its gain, range, bound and datum changed nothing.**
   *
   * **The trunk rotor is the one channel that is not bounded that way, and it is bounded that way today only because
   * of a term `project` leaves out.** A body whose trunk is being accelerated has angular momentum of its own, and
   * the ground reaction of such a body does **not** pass through its centre of mass:
   *
   *     p_x = com_x − height · F_x / N − (dH/dt)_roll / N
   *
   * — the moment balance about the centre of mass (the centre-of-pressure identity behind Hof, Gazendam and Sinke
   * 2005's own capture point, and behind Vukobratović and Borovac 2004's zero-moment point; Herr and Popović 2008
   * measure that walkers regulate exactly this `H`). `project`'s `freeX` is the first two terms and **the third is
   * missing**, so the model's rider pays for his own hip strategy at the sole and can never profit from it. That is
   * why step 3.2x's hip drive, measured on its own, *"falls sooner on 36 of 60 rides"*.
   *
   * ## What the switch does — ONE term, and it drives nothing
   *
   * `project`'s free centre of pressure gains the missing `(dH/dt)_roll / N`, as the `swing` rotor's own angular
   * impulse about the roll axis resolved into the board's frame; the tangential force that realises a *clamped*
   * centre of pressure gains the same term, so the unclamped case stays an identity. **That is the whole switch.**
   *
   * ⭐ **And it needs no drive, because the rotor was never torque-idle.** Step 3.5d's *"the swing carries 0.1–0.4 %
   * of the traffic"* is about the **rest command** the hip takes over from the ankle, not about its torque:
   * `humanSwingStep` adds the rotor's own return and damping term **outside** its ±SWING_TORQUE clamp, so on the
   * SHIPPED rider `swingTorque` already reaches a per-rider median peak of **165 N·m and a maximum of 303 N·m**, and
   * `project` was throwing every newton-metre of it away. Measured on 90 Canyon riders turning on the owner's own
   * address: the term alone fires in **3 061 of 6 425 live frames with the hip gain at zero**.
   *
   * **This was built with a hip drive beside it and the measurement removed the drive** — see HIP_CAPTURE_GAIN's own
   * note for the three-way ordering. The gain is still reachable through `balance.hipCapture` for the probes.
   *
   * **It adds no force and no moment.** Every newton still arrives through the ankle's spring, the leg's spring, the
   * hip's own bounded torque and the water; what changes is the **bound** the contact is held to, from one that
   * assumes the body has no angular momentum to the one a body with a trunk actually obeys.
   *
   * **What it is not.** It is not `uprightVelocity` and not #215: nothing prescribes the body's bank, nothing is
   * realised by whatever force it takes, and no torque, gain, damper or brake is added anywhere. It is not option 2
   * of `board-slips-away.md` either — the support's own ±0.130 m is untouched, and the term is exactly zero in every
   * frame in which the trunk is not being turned.
   *
   * **Its measured costs, and one prediction of mine that it refuted.** I predicted the board's roll would get
   * *worse*, since a body that banks into the turn must drive the rail down. **It got better** — per-rider median
   * roll peak 65.7° → 52.4° and median roll rate 55.1 → 45.2 °/s on the 90-rider Canyon bench — because a contact
   * that stays feasible lets the ankle's own counter-roll reach the board at all, where before the solve went apart.
   * What really costs: the friction cone binds in **28 of 90 riders against 6 of 90**, two riders are released as
   * `foot slip` where none was, and the median ride is **1.083 s against 1.333 s**. The relief is metres wide in a
   * light-footed substep, which is correct (a hip strategy on unweighted feet buys nothing) and is handled by the
   * clamp and the cone, not by a gate.
   *
   * The roll axis's second-order component about the board's own along axis (`sin(pitch)·sin(roll)`) is deliberately
   * **not** corrected, so `freeZ` is left exactly as it ships: one change.
   */
  bodyBank?: 'hip';
  /**
   * **The deck's roll and the water's tilt read about the board's own long axis** (`rollRead: 'board'`, the steep wall of
   * 2026-12-23), and the roll's pace with them.
   *
   * As shipped they are read from the level heading, `atan2(up · side, up.y)`, which is the roll over the cosine of the
   * nose: with the nose 60° up a deck rolled 10° reads 19°, and at 80° it reads 45°. The body's lean across has no such
   * error, so the ankle's spring acts on the difference and pushes with nothing to push against. Here they are angles
   * about the nose, from the direction square to it that is nearest to upright. With the nose level that direction is
   * upright itself, and every number is the shipped one.
   *
   * Opt-in and off by default: a rider's option for the bench, with no address switch. No force and no gain is touched.
   */
  rollRead?: 'board';
  /**
   * **The ankle's angle across read on the board itself** (`ankleRead: 'board'`, 2026-12-23): how far the leg leans off the
   * deck's normal, across the board. As shipped it is the body's lean less the deck's roll, both from the heading's upright
   * plane, and that difference is too small, or of the wrong sign, for a leg that also leans along a rolled board: 2° at
   * 15° along and 50° of roll, 6° at 25° along. The shipped number has this with the nose level too (0.7° at 10° along and
   * 40° of roll), so it is not part of `rollRead`. With the leg square along the board both are the same number.
   *
   * Opt-in and off by default: a rider's option for the bench, with no address switch.
   */
  ankleRead?: 'board';
  /**
   * **The side swing turns about the board's long axis** (`swingAxis: 'board'`, the steep wall of 2026-12-23). As shipped
   * the couple the upper body's swing gives the board is about the level heading. With the nose 60° up, 87 % of that turns
   * the board about its own upright, like a hand from outside, and none of it asks the feet for grip. About the long axis
   * the swing can only roll the board. With the nose level both are the same axis.
   *
   * Opt-in and off by default: a rider's option for the bench, with no address switch.
   */
  swingAxis?: 'board';
  /**
   * **The body's own frame measured on the board** (`bodyRead: 'board'`, the steep wall of 2026-12-23): how far the leg
   * leans off the deck's normal, along the board and across it, in the board's own two planes.
   *
   * As shipped the body is measured from the level heading: its lean along the board in the heading's upright plane, its
   * lean across from that plane, no more than 70° of it. On a wall the deck itself lies further round than that: 75 to 90°
   * from upright while the nose passes level on the way down a 70° wall. The body's frame then stops at 70°, the body is
   * "off its posture" and lets go, also when it stands square on the deck. And the lean along the board reads larger by
   * the cosine of the deck's roll: 1.3 times at 40°, 4 times at 75°.
   *
   * With the deck level across, or the body's lean read there, every number is the shipped one. The pace of the lean takes
   * the deck's pitching about its own side axis without the part that comes of turning with the heading, so a steady turn
   * asks nothing of the feet here either. The balance across is left alone (`rollRead`, `ankleRead`).
   *
   * Opt-in and off by default: a rider's option for the bench, with no address switch.
   */
  bodyRead?: 'board';
  /**
   * **The water's own heel datum for the balance's internal model** (step 3.3p, `?waterHeel=tilt`): `'tilt'` reads
   * the twelve captive derivatives' three heel coefficients at the board's heel **against the water** and hands the
   * face's own tilt to the predictor as a measured input, instead of reading them at the board's roll from the
   * **world's level**, which is what the lab did not measure. Opt-in, off by default, pinned off for online rooms.
   *
   * **Measured and not a fix**: it takes the model's own water roll moment from 2.06–3.59× the game's to
   * 0.97–2.93× and the share of ticks whose roll-acceleration sign the model gets right from 0.190–0.462 to
   * 0.390–0.825, and it makes both rows' magnitudes worse. `DesignWeights.waterHeel` has the rest.
   *
   * `'tilt'` carries the tilt through the forward prediction **and** the reference's own steady turn; `'predict'`
   * through the forward prediction alone, leaving the reference the flat-water one that ships; `'ref'` (step 3.4e)
   * is the 2×2's fourth cell — **the reference alone**, the forward prediction the flat-water one — so that 3.3p's
   * own sentence *"the reference is the destabiliser"* can be read off one arm instead of inferred from the
   * difference of two arms that differ in both halves. `DesignWeights.waterHeel` has the rest.
   */
  waterHeel?: 'tilt' | 'predict' | 'ref';
  /**
   * **The mount agreeing with itself** (step 3.4e, `?mountAgree=deck|felt|both`): two one-line halves of the moment
   * the rider stands up, each opt-in, each off by default, both pinned off for online rooms.
   *
   * The shipped mount places the standing body **square to the deck** above `PLANING_SPEED` and **plumb to the
   * world** below it, *"as a body balances on a board sliding freely down its face, where the felt vertical is the
   * face's normal"* [R, `reset`] — and step 3.4d measured two disagreements inside that:
   * 1. the felt vertical the body's own balance reads at frame 1 is the **world's** gravity (7.545° across the deck
   *    where the deck's own tilt is 8.85°), reaching the face's normal only at **0.250 s**, 24 of 24 runs; and
   * 2. on the owner's own low-speed cell the rule **flips at one metre a second** — nine of eighteen runs mount
   *    plumb and nine square, an **8.37°** difference in where the body starts — while `planingStep` forces
   *    `banked` true on the **next** frame for the new surfer whatever the speed, so the mount is the one frame of
   *    the ride that disagrees with the rest of it.
   *
   * - `'deck'` — the body square to the deck at the mount at **any** entry speed, which is the rule the frame after
   *   the mount already uses. An initial placement, not a force.
   * - `'felt'` — the felt vertical's low pass seeded at the face's own normal: `g (n̂·ŷ) n̂`, the specific force of a
   *   body sliding freely down a plane of normal `n̂`, which is the placement's own stated argument. An initial
   *   condition of a first-order filter, not a force.
   * - `'both'` — both.
   */
  mountAgree?: 'deck' | 'felt' | 'both';
  /**
   * **The two-body rider** (step 3.4a, `?riderBody=two`): the balance's own internal plant gives the rider's body an
   * inertia of its own in the frontal plane instead of treating it as a point mass on a massless leg, so the board's
   * roll, the body's bank, the turn and the sway are solved together and **the force at the feet is an outcome of the
   * solve** rather than the substituted `τ / h − m g θ` the shipped plant writes down. Opt-in, off by default,
   * pinned off for online rooms. It changes the **plant**, not the control law: `DesignWeights.riderBody` has the
   * scope line, and `docs/research/new-rider/3.4/README.md` the measurement.
   *
   * `'control'` is the same assembly with the body's inertia at zero, which reproduces the shipped plant exactly; it
   * ships so that the control can be ridden as well as tested.
   */
  riderBody?: 'two' | 'control' | 'symmetric';
  /**
   * **The cost function on the plant it is designed on** (step 3.4b, `?riderCost=point|fixed|plant`): it turns on the
   * balance's own two optional costs — the bank's cost as **each stance's own limit** (`feetReach`, step 3.2n) and the
   * **capture point's** rank-one cost (`captureScale`, step 3.2j), neither of which the shipped design has — and sets
   * which plant's own lean divergence rate ω₀ the second one is built with.
   *
   * `'point'` is the point mass's `√(g/L)`, which is 3.2j's and 3.2n's own design and **the control that separates
   * turning the weights on from correcting the constant**; `'fixed'` is the body's own inertia with its feet held;
   * `'plant'` is the plant's own solved rate, which is the plant the design is actually built on. Opt-in, off by
   * default, pinned off for online rooms, and meant to be ridden **alongside `?riderBody=two`**.
   *
   * `docs/research/new-rider/3.4/README.md` Part 2 has the measurement, including the column that says this switch
   * cannot move the shipped rider.
   */
  riderCost?: 'point' | 'fixed' | 'plant';
  /**
   * **The balance's plant table read off a higher floor** (step 3.4m, `?plantFloor=4.5|5|6`): the lowest row of
   * `PLANT_SPEEDS` the balance's internal model may be built on, m/s.
   *
   * Shipped, `labAt` clamps the lookup to the table's own first speed, so **every design at or below 4 m/s is built
   * on row `'4'`** — the table's own **sign-turnover row**, measured at 46.4° of trim and 0.513 m of draft, where the
   * yaw moment per radian of slip is +143.8 against +41.3, −28.6 and −161.0 at 4.5, 5 and 6, and the roll moment per
   * radian of roll −37.2 against −98.0. The game's own board below 4 m/s rides at 16.0–17.3° of trim and
   * 0.273–0.301 m of draft, whose nearest measured row is `'4.5'`. `'4.5'` is that row; `'5'` and `'6'` are the other
   * two rows step 3.4k's sensitivity swapped in, kept so the bracket can be ridden. **No row is invented** (the
   * captive rig has no equilibrium below planing: at 1.16–3 m/s the towed board stands on end and sinks through the
   * lab's bed).
   *
   * It changes the **plant**, not the control law: `DesignWeights.plantFloor` has the scope line, and
   * `docs/research/new-rider/3.4/README.md` Part 13 the measurement. Opt-in, off by default, pinned off for online
   * rooms, and meant to be ridden with `?rider=new`.
   */
  plantFloor?: '4.5' | '5' | '6';
  /**
   * **The water's tables read at an equivalent speed** (step 3.5w, `?plantSpeed=face`): the balance's internal model
   * reads every table of the water's captive answer at min(12, 1.68 v) instead of the speed through the water v, and
   * its schedule reaches down to 3 m/s. The factor matches the game's ridden attitude at 3–5 m/s to the table's own
   * free-trim rows. `DesignWeights.plantSpeed` has the scope line, `docs/research/new-rider/3.5/plant-rows.md` §8 the
   * design. A change of plant, not of control law; no force. Opt-in, off by default, pinned off for online rooms.
   * `'taper'` (§9): max(v, min(1.68 v, 7.8)) — face's below 4.64 m/s, the 7.8 m/s water up to 7.8, the speed above.
   */
  plantSpeed?: PlantSpeed;
  /**
   * **The face in the balance's own model** (step 3.5r, `?faceTrim=on|model`; `DesignWeights.faceTrim` has the scope
   * line and `docs/research/new-rider/3.5/face-trim.md` the derivation): the face's tilt across the heading, sensed
   * through the balance's 0.1 s line, drives the internal model through the face's whole first-order column (the heel
   * against the face and the water's support turned through it); `'on'` also moves the reference to the face's neutral
   * trim. A change of model and reference only: the same two commands through the same clamps. Opt-in, off by default,
   * pinned off for online rooms, meant to be ridden with `?rider=new`, and not with `waterHeel`.
   */
  faceTrim?: 'on' | 'model';
  /**
   * **The line held with the stick centred** (step 3.5s, `?holdLine=ref`; `DesignWeights.holdLine` has the scope line
   * and `docs/research/new-rider/3.5/hold-line.md` the measurement): standing, the stick centred and the hand unused,
   * the new surfer's balance holds the line `holdLine` latches (the old rider's rule, a world heading) by asking the
   * coordinated lean of the turn back to it, sensed through its own delay. A change of reference only: the same two
   * commands through the same clamps; with the stick off centre the controller is the one without it. Opt-in, off by
   * default, pinned off for online rooms, meant to be ridden with `?rider=new` and `?faceTrim=on`.
   */
  holdLine?: 'ref';
  /**
   * **The lean asked's pace at the stance's own height** (step 3.6b, `?leanPace=stance`;
   * `docs/research/stability/turns/README.md`): `LEAN_IN_RATE` derives its 1.4 rad/s from the body's own torque bound,
   * g d / h² over the half second a rail is set in, at the tall stance's height. A deeper stance holds the body lower, so
   * by the same derivation its lean can come in faster: the pace is scaled by (h_tall / h)², h the stance table's height
   * (`stanceAt`) at the leg's depth now: 1 standing tall, 2.33 in Compress (0.30 m), 4.41 at the tuck's 0.45 m (his Crouch with `deepen=on`). Only the reference's pace
   * moves: the ankle's range, the feet's grip, the hip's range and every other limit are as they ship, and the lean asked's
   * size (the stick's rail and the cap) is unchanged. With the stick centred and the hand unused the lean asked is 0
   * either way, so a straight ride is the same. Opt-in, off by default, pinned off for online rooms; the new surfer only.
   */
  leanPace?: 'stance';
  /**
   * **Firmer gains while a lean is asked** (step 3.6b, `?turnGains=firm`; `docs/research/stability/turns/README.md`):
   * while the bank asked is not 0, the balance's command uses the LQR gains of the same design with its effort weight
   * `rho` halved (TURN_RHO, against the shipped 10), on the same plant, filter, predictor, reference and clamps. The
   * diagnosis: with no limb at its bound, the body's bank trails the lean asked by about 27° half a second into a full
   * steer, so the controller asks less than the body can give. With the stick centred and the hand unused the lean asked
   * is 0 and the command is the shipped one, bit for bit. Opt-in, off by default, pinned off for online rooms; the new
   * surfer only.
   */
  turnGains?: 'firm';
  /**
   * **The balance's push matched to the board** (step 3.6h, C1, `?pushAnkle=<s>`; `docs/research/stability/drift/README.md`):
   * the ankle row of the balance's feedback × (1 + (s − 1) w), w = min(1, design depth / 0.30 m): nothing standing tall,
   * s in Compress and the tuck. 3.6d measured the board rolling 2.05–2.75 times as far per ankle command as the balance's
   * model expects in the deep stances. The feed-forward, the design, the filter, the predictor and every clamp are as they
   * ship. Opt-in, off by default, pinned off for online rooms; the new surfer only.
   */
  pushAnkle?: '0.75' | '0.5' | '0.35' | '0.25';
  /** The same for the twist row (step 3.6h, C1, `?pushTwist=<s>`): 3.6d's board slips 2.2–3.9 times as far per twist torque. */
  pushTwist?: '0.75' | '0.5' | '0.35' | '0.25';
  /**
   * **The wobble filter** (step 3.6h, C2, `?wobbleNotch=<Q>`): the ankle row of the balance's feedback passes through a notch at the deep
   * swing's frequency (`wobbleHz`: 2.31 Hz at depth 0, 2.67 at 0.30 m, 2.90 at 0.45 m), quality factor Q, blended in by the
   * same depth weight w. Unit gain at 0 Hz; the steady turn's feed-forward is not filtered. Opt-in, off by default, pinned
   * off for online rooms; the new surfer only.
   */
  wobbleNotch?: '2' | '1';
  /**
   * **The aim matched to the board** (step 3.6i, E1, `?turnAim=board`; `docs/research/stability/turn-entry/README.md`): while
   * the entry mark is on (Compress or Crouch asked, or a turn begun in one while the legs rise), the balance's steady turn
   * for the lean asked is standing tall's, whose board carries more roll for the same lean. Opt-in, off by default, pinned
   * off for online rooms; the new surfer only.
   */
  turnAim?: 'board';
  /**
   * **A planned lean** (step 3.6i, E2, `?turnPlan=<s>`): while the entry mark is on and a lean is asked, the balance's
   * reference is a plan run on its own model toward the steady turn, its bank's acceptable error × s, the plan's command
   * its feed-forward; the feedback on it as it ships. Opt-in, off by default, pinned off online; the new surfer only.
   */
  turnPlan?: '0.5' | '0.25' | '0.15';
  /** The wobble filter's variants (step 3.6i, `?notchScope=state|stance`, with `wobbleNotch`): N1 the notch on `K x̂` alone, N2 only under the entry mark. */
  notchScope?: 'state' | 'stance';
  /**
   * **Turn first** (step 3.6j, `?turnFirst=aim|on`; `docs/research/stability/turn-first/README.md`), standing tall, in
   * Compress and in Crouch (not while Snap is held, which rides as it ships):
   * - `'aim'`: the balance aims neither the board's yaw rate nor its slip (`PredictiveController`'s `TurnFirst`); the stick
   *   asks for the lean as it ships.
   * - `'on'`: that, and the stick asks the feet to tilt the board past the body by steer × `restRange()` (`tiltAsked`,
   *   eased as the lean asked is), and the body's bank follows the felt vertical (`feltLean`, the capture point's own
   *   felt vector), sensed BALANCE_DELAY late on the controller's senses' line, the hand's bend added.
   * Opt-in, off by default, pinned off for online rooms; the new surfer only.
   */
  turnFirst?: TurnFirst;
  /**
   * **The validated picture in the deep stances** (step 3.6t, `?deepPicture=on`;
   * `docs/research/stability/deep-picture/README.md`): the balance's designs at the 0.30 and 0.45 m knots (Compress and
   * Crouch) are built on 3.6n's physical refit R1 riding straight, fading to today's picture by the 12° cap
   * (`DesignWeights.picture: 'deep'`); standing tall's knots stay today's. His weights, the delay, the muscles and every
   * bound are unchanged. Opt-in, off by default, pinned off for online rooms; the new surfer only.
   */
  deepPicture?: 'on';
  /**
   * **The slip the board makes** (step 3.6s, `?slipAim=loose|game|both`; `docs/research/stability/slip-aim/README.md`):
   * the balance's own design only (`PredictiveController`'s `SlipAim`): `'loose'` the slip's cost relaxed ten times,
   * `'game'` the aim's slip at a tenth with its yaw rate kept and the feed-forward re-solved, `'both'` the two.
   * Opt-in, off by default, pinned off for online rooms; the new surfer only.
   */
  slipAim?: SlipAim;
  /**
   * **The turn on a calm entry** (step 3.6u, `?deepScope=stance`, `?slipShare=third`;
   * `docs/research/stability/calm-turn/README.md`), each only under 3.6i's entry mark (`entryOn`; the mark is kept when
   * either acts): `deepScope: 'stance'` (with `deepPicture: 'on'`) moves 3.6t's deep picture under the mark, his weights as
   * they ship off it, so standing tall and Snap ride as today; `slipShare: 'third'` aims the steady turn's slip at 1/3 of
   * the shipped one with its yaw rate held, while the mark is on and a lean is asked (`PredictiveController`'s
   * `CalmTurn`). Opt-in, off by default, pinned off for online rooms; the new surfer only.
   */
  deepScope?: 'stance';
  slipShare?: 'third';
  /**
   * **The share ends at the release** (step 3.6w, `?slipEnd=release`, with `slipShare: 'third'`;
   * `docs/research/stability/less-stick/README.md`): the slip share acts only while the stick is held past
   * STEER_DEADBAND; once it centres, the shipped steady turn returns at once, at the easing lean (`CalmTurn.slipEnd`).
   * Nothing without `slipShare`. Opt-in, off by default, pinned off for online rooms; the new surfer only.
   */
  slipEnd?: 'release';
  /**
   * **The fast-turn hold** (step 3.9v phase 2, `?fastRail=on|early`; `docs/research/stability/fast-rail/BRIEF.md`, the
   * evidence `docs/research/stability/carve-falls/README.md` §10): the balance's table of the board on its rail reads
   * 3.9q phase 4's measured rows above 11.0 m/s through the water (`on`, `DesignWeights.railRows: 'G12b'`) or above
   * 10.5 m/s (`early`, `'G12'`), today's table below. Every design's rail correction and the pull that sets the rail
   * asked read it (`railTableFor`). The balance's weights, the delay, the muscles and every bound are unchanged. Opt-in,
   * off by default, pinned off for online rooms; the new rider only.
   */
  fastRail?: 'on' | 'early';
  /**
   * **Both stances held: the deeper one counts** (`?bothHeld=deeper`; `docs/research/stability/both-held/README.md`; the
   * owner, 2026-12-15: "the deeper stance gets priority so both buttons are pressed and just unpress compress and press
   * again"). The pieces that run only for Compress (`reverseDip`'s gate and let-go, `turnDip`, `carveRelease`,
   * `entryPace`'s gate, `hipLead`) also run with the crouch held, while Compress is at least as deep as the crouch share
   * the legs use on that step (`AttachedRider.crouchShareAsked`). With `deepen: 'on'` the full crouch is the 0.45 m tuck,
   * the deeper one, so there Compress does not count. Snap still wins over both. No depth and no other rule changes.
   * Opt-in, off by default, pinned off for online rooms. Off, any crouch held turns those pieces off, as today.
   */
  bothHeld?: 'deeper';
  /**
   * **The balance that knows the water** (`?waterPicture=on|quick|tall|plan|face`; `docs/research/stability/water-picture/BRIEF-3.md` to `BRIEF-6.md`; made for
   * the owner's "compress balance and turning speed need work", 2026-12-15): while a stance is held, a second balance beside
   * today's, which has the braced legs (`legTwist: 'braced'`) and the water's answer to a rolled board in its picture, its
   * gains made again for it, and at most 45° of lean asked of it, less in Crouch and as the board slows. `quick`: its trunk is
   * cheaper, so it turns further and spends more speed. Standing tall, in Snap, and riding straight under 8 m/s the command is today's balance's alone.
   * `tall`: as `on`, and standing tall too, in a turn that the stick began, at most 35° of lean asked.
   * `plan`: as `tall`, leaning in along a planned movement no faster than his feet can press the rail, and sensing at once; only what
   * surprises him past a margin (`PAST`) reaches it 0.1 s late, and a light push is felt at once. It belongs with `foamLayer: 'steady'`, since the foam's jumps throw him without it (`waterPicture.ts`, `WaterPictureController`).
   * `face`: as `plan`, and it knows that a sloping face pushes the body back up (`facePush`), so a turn back toward the foam starts sooner. The stick, the lean's pace, the other costs, the filter's gains, the delay, the
   * muscles and every bound are unchanged. Opt-in, off by default, pinned off for online rooms; the new rider only.
   */
  waterPicture?: 'on' | 'quick' | 'tall' | 'plan' | 'face';
  /**
   * **A slower rise after the pop-up** (`?standRise=slow|gentle`; `docs/research/stability/water-picture/BRIEF-4.md`, part B, and `BRIEF-5.md`, part B; the owner's
   * "the surfer stands 1 second in the board, falls down"): the body rises from the landing crouch to the riding stance over
   * SETTLE_TIME_SLOW instead of SETTLE_TIME. It asks for no balance of its own, but it belongs with `waterPicture`: with today's balance it costs
   * 12 more early falls on 390 Compress rides (8 of them on the 120 where the surfer steers the whole time). The drawn body takes the same
   * time (`standRiseTime`). `gentle`: the same time by another law of motion (`gentleRise`): he pushes himself up in its first third and eases into
   * the stance over the rest, so his feet are loaded when he leans into his first turn. That is the rise standing tall. A stance's fold is caught just as
   * that push has ended, and the legs bounced with light feet as the lean came in (steering from 0.8 s in Crouch, 12 of 42 fell before 2 s, 6 by the
   * game's own rise); so as the fold comes in, the rise goes over to the game's own law of SETTLE_TIME. Compress held while he still pushes keeps `gentleRise` to the end
   * (`riseDeep`; BRIEF-6, part C): there the old law let the feet go light just as he leaned all the way in. Opt-in, off by default, pinned off for online rooms.
   * `path` (`docs/research/stability/one-rise/README.md`): `gentle` until Crouch is held during the rise, with the legs not folded yet. From then on the middle of the body follows one path
   * to the height of the stance held, whichever it is, pose and legs together, and the push under the feet stays between 0.80 and 1.25 of the weight (`RisePath`). With Compress or Snap
   * alone, or pressed before Crouch, it is `gentle` to the end. The new rider only.
   */
  standRise?: 'slow' | 'gentle' | 'path';
  /**
   * **The knees let go with Compress** (`?kneeEnd=release`; `docs/research/stability/water-picture/BRIEF-4.md`, part C; for the owner's pump, L2 held
   * and R2 pulsed): once Compress is let go and until it is pressed again, the knee bend that the balance asked for by itself comes back
   * over KNEE_RELEASE_TIME instead of KNEE_RETURN_TIME (`KneeRelease`). A bend it asks for anew counts as always, at its own pace. Opt-in,
   * off by default, pinned off for online rooms; the new rider only.
   */
  kneeEnd?: 'release';
  /**
   * **The balance doesn't bend the knees by itself** (`?balanceKnees=off`; `docs/research/stability/water-picture/BRIEF-5.md`, part C; for the owner's
   * pump, L2 held and R2 pulsed): the bend it asks for takes up the way that the player's Crouch and Compress need, and with it the second
   * pump never reaches both stances. The arms still go out. In Snap the knees come back, as far as Snap has the command: it is today's balance that rides
   * there, and it was made with them. Opt-in, off by default, pinned off for online rooms; the new rider only.
   */
  balanceKnees?: 'off';
  /**
   * **The legs wait for the feet** (`?legPace=feet`; `docs/research/stability/water-picture/BRIEF-6.md`, part B; for the owner's pump, L2 held and R2
   * pulsed, in a turn): in a hard turn the feet hold the board on its edge with nearly all the load they carry. Legs that fold take that load away, and legs that
   * come up take it away a moment later, as they stop: the board rolls flat and the body falls. So the legs fold, and come up, only as fast as the feet can spare the
   * load (`prepareLeg`). Riding straight that is as fast as without it. Not in a dip, the front pump's press, the carve's flex or Snap. Opt-in, off by default,
   * pinned off for online rooms; the new rider only.
   */
  legPace?: 'feet';
  /**
   * **Letting go of the stick and the stance stands the surfer up** (`?comeUp=quick`; `docs/research/stability/water-picture/BRIEF-7.md`; the first step of the
   * owner's weight on the back foot): legs that come up first make the body longer while it still leans, and the lean stays. So the stance is kept until the body is nearly
   * upright, the lean asked comes back four times as fast, and the plan's quick gains stay on all the way (`comeUpStep`). Letting go of the stick alone changes nothing. Only
   * with a planned balance (`waterPicture: 'plan' | 'face'`). Opt-in, off by default, pinned off for online rooms; the new rider only.
   *
   * `'across'` (`docs/research/stability/top-turn/README.md`): the same, and the quick way up also carries through a stick thrown straight over to the other side, until the body leans a little to
   * the new side: while the board runs along the wave's face or up it, high on the wave, or with the legs at Crouch's depth. As `'quick'` ships a steered stick ends it, so a turn back at the top of the wave took the body 0.9 s to come upright.
   */
  comeUp?: 'quick' | 'across';
  /**
   * **On bent legs the lean follows the stick quicker on its way out** (`?leanIn=quick`; `docs/research/stability/water-picture/BRIEF-9.md`), twice as fast in Compress and one and a half times
   * in Crouch, or over to the other side, so a turn begins about 0.13 s sooner. Only once he has stood for 0.8 s, and only while his legs keep their length. The way back keeps its pace, and so does a surfer who stands tall. Only with
   * a planned balance (`waterPicture: 'plan' | 'face'`). Opt-in, off by default, pinned off for online rooms; the new rider only.
   */
  leanIn?: 'quick';
  /**
   * **A quick hand gets a quick turn** (`?quickHands=off|on|late`; `docs/research/stability/real-turns/README.md`): the stick pushed out in 0.15 s or quicker and the balance goes for up to 50 degrees of lean, twice as fast, for 0.8 s;
   * Compress let go as quickly with the stick out and the legs come up as fast as they can. A hand of 0.30 s or slower rides as without the switch, straight between (`QuickHands`). `late`: and the balance is lost only once the body's fall has
   * been past the feet for 0.3 s (LATE_FALL), whatever the hands do. Only once he has stood for 0.8 s and not in Snap; only with a planned balance (`waterPicture: 'plan' | 'face'`). `off`: as without the switch,
   * until the settings say otherwise (`setQuickHands`). Opt-in, pinned off for online rooms; the new rider only.
   */
  quickHands?: 'off' | 'on' | 'late';
  /**
   * **The turn follows the force** (`?turnForce=on`; `docs/research/stability/turn-force/README.md`): the stick says how tight the turn is and the surfer leans as far as the force of that turn asks, in every stance (`TurnForce`).
   * Only with a planned balance (`waterPicture: 'plan' | 'face'`). Opt-in, off by default, pinned off for online rooms; the new rider only.
   */
  turnForce?: 'on';
  /** `turnForce`: in the turn back the plan isn't slowed by the capture point's margin (`TurnForce.free`). */
  turnFree?: boolean;
  /** And the turn back is the long one (`TurnForce.long`). */
  turnLong?: boolean;
  /**
   * **The Snap in the rhythm of the turn** (`?snapMove=rhythm`; `docs/research/stability/top-turn/README.md`): the button only says when. Held on the climb the lean comes out and the legs come up; with the stick thrown over to the
   * other side the body goes over the quick way, the legs fold and the lean is deep (`SnapMove`), and the balance the surfer rides with goes on through it. Without it, today's Snap.
   * `'light'`: the same, and while the body goes over the board the legs fold so fast that the feet are light. Only with a planned balance (`waterPicture: 'plan' | 'face'`). Opt-in, off by default, pinned off for online rooms; the new rider only.
   */
  snapMove?: 'rhythm' | 'light' | 'wall';
  snapLine?: 'free' | 'throw' | 'always'; // `snapMove` pressed straight to the beach (`?snapLine=free|throw|always`, `SnapMove`): the button takes no lean from the stick; `throw`: and it throws a surfer fit for it (`fitToThrow`), and does nothing for any other; `always`: it throws whoever has a bar out of the red (`LineSnap`). Opt-in, off in online rooms.
  /**
   * **On a slow board the surfer stands square to the water** (`?slowBoard=square`; `docs/research/stability/slow-square/BRIEF.md`): once the board has slowed under 6 m/s through the water, with the stick centred and the last turn over, both balances
   * are asked for a lean by the water's tilt across the board and against the lean the surfer is about to have, so a small lean is answered at once instead of being left to grow (`WaterPictureController.squareUp`).
   * It waits from the stand until the stick was out or the board did 6 m/s: a board still coming up to speed has not slowed.
   * Not in Snap. Only with `waterPicture: 'face'`, whose balance feels the tilt. Opt-in, off by default, pinned off for online rooms; the new rider only.
   */
  slowBoard?: 'square';
  /**
   * **The surfer's own body while they lie, get up and lie down again** (`?lying=body`; `docs/research/stability/lying-body/DESIGN.md`, step 1): in every phase but standing the body is no
   * longer one stiff piece with the board. Its place, its turn and both their speeds are its own, and the two only push on each other through one contact that gives as flesh, arms and legs do and is as
   * strong as they are (`lyingBody.ts`). A body that slips stays where it slipped to and is pulled back by force; nothing is placed. The standing body starts from where the lying one really is, and how
   * it moves. The clock of getting up, the stroke, the hips' levelling, the masses and the standing balance are unchanged. Opt-in, off by default, pinned off for online rooms; the new rider only.
   */
  lying?: 'body';
  /**
   * **Climbing back on, only the board itself is dry** (`?climbWater=board`; `docs/research/wipeout-2026-12-24/SINK.md`): by default a part over the board has water only above the
   * height of the deck, which is right lying on it; a swimmer still hanging under a tilted board lost most of the body's lift so. 'board': while climbing, a part loses the slice
   * that lies inside the board, square to the deck (`boardShare`). Opt-in, off by default, pinned off for online rooms.
   */
  climbWater?: 'board';
  /**
   * **The press of the back foot** (`?backFoot=press`; `docs/research/stability/water-picture/BRIEF-8.md`; the second step of the owner's weight on the back foot):
   * while a button is held (`footDown`), a second at most, the weight goes up to 0.15 m toward the tail, as far as the nose stays low and the speed allows, and the lean follows the stick three times as
   * fast, so a turn begins about 0.15 s sooner (`backFootStep`, `BackFootPress`). Its way out is `comeUp`'s, so it needs that switch and a planned balance; without either the button does nothing. Opt-in, off by default,
   * pinned off for online rooms; the new rider only.
   */
  backFoot?: 'press';
}

/** The rider's phase: a posture, or lying back down after a failed pop-up. */
export type RiderPhase = PosePhase | 'recover';

/** Why a stand has no support: the contact strained lately, the board sank into the surface, the feet landed under water, or there was no water. */
export type StandRefusal = 'strained' | 'sinking' | 'feet under water' | 'no water';

/**
 * A paddler's arms (`AttachedRider.paddleStroke`), for the drawing. An arm's cycle runs 0–1: at 0 its hand takes hold of the
 * water, until `pull` it pulls, then it lets go, comes forward and reaches out for the next hold.
 */
export interface PaddleStroke {
  /** An arm strokes: paddling, or one arm turning the board round. Lying still, ducking, climbing on or getting up: no. */
  strokes: boolean;
  /** Where each arm is in its cycle, 0–1. */
  left: number;
  right: number;
  /** How long a whole cycle takes now, s, and the share of it an arm pulls. */
  cycle: number;
  pull: number;
  /** How hard each arm pulls against an even stroke's 1; 0 for one that rests. */
  leftEffort: number;
  rightEffort: number;
}

/**
 * The lying body as the drawing may read it (`AttachedRider.lyingPose`, `lying: 'body'`), from the pop-up's push to the landing, lying, climbing on and lying down again. Lengths in metres on the board:
 * x toward its left rail, y up from the deck, z toward the nose. Angles in radians. What they mean and their signs: `docs/research/stability/lying-body/DESIGN.md`, "What the drawing reads".
 */
export interface LyingPose {
  /** The chest's middle over the deck, and how far that is above where it is lying flat. */
  chest: number;
  chestLift: number;
  /** The hips' middle: across, over the deck, along. */
  hips: [x: number, y: number, z: number];
  /** The trunk against the deck, + with its left side up, and + with the head end up; and against level water, + with its left side up. */
  roll: number;
  pitch: number;
  bank: number;
  /** The shoulders' turn on the board, + the left one toward the tail. Always 0 today: the stroke's own turn is in `roll`. */
  turn: number;
  /** Each hand on the board, 0 to 1, and the share of the body's weight it carries. */
  leftHand: number;
  rightHand: number;
  leftCarries: number;
  rightCarries: number;
  /** Each foot on the board, 0 to 1. */
  leftFoot: number;
  rightFoot: number;
  /** Seconds since the pop, getting up; -1 otherwise. */
  rise: number;
}

/** A surfer with a body of their own gets up (`AttachedRider.ownRiseAt`), for the drawing. The places are in the board's frame about its centre of mass, m. */
export interface OwnRise {
  /** When it began, the pop, and when the hands let go of the deck (NaN while they are on it), s on the drawing's clock: whatever moment between two steps a picture shows. */
  began: number;
  left: number;
  /** Where each foot stands once it is down. */
  leftFoot: [x: number, y: number, z: number];
  rightFoot: [x: number, y: number, z: number];
  /** How far along the board the hands are on the rails. */
  hands: number;
}

/** The latest pop-up: how it ended, how long it took to stand, s, and its peak landing load, body weights, with the front foot's share then. */
export interface PopUpReport {
  outcome: 'none' | 'rising' | 'stood';
  /** A stand the board could not carry: which check found no support (the rider stands anyway). */
  refusal?: StandRefusal;
  duration: number;
  landingPeak: number;
  frontShare: number;
}

/**
 * The pop-up's timing, from the laboratory study (Borgonovo-Santos et al. 2021):
 * 1.20 s in all, about 60 % pushing up and 40 % bringing the feet down. After
 * landing the body rises from the landing crouch to the riding stance, and a
 * failed attempt lies back down; both of those times are modelling choices.
 */
export const PUSH_TIME = 0.72;
export const LANDING_TIME = 0.48;
export const SETTLE_TIME = 0.8;
/**
 * `?standRise=slow`: the rise from the landing crouch over this, s. Thrown up 0.28 m in SETTLE_TIME the body arrives light, the
 * board springs up under feet that carry nothing, and a surfer who is leaning then is gone 0.2 s later. Over 1.2 s the feet stay loaded.
 */
export const SETTLE_TIME_SLOW = 1.2;
/** How long a surfer with this `standRise` rises after the pop-up, s: for the physics and for whoever draws the surfer. */
export const standRiseTime = (standRise?: 'slow' | 'gentle' | 'path'): number => (standRise === 'slow' || standRise === 'gentle' || standRise === 'path' ? SETTLE_TIME_SLOW : SETTLE_TIME);
/** Whether a surfer with this `standRise` rises by `gentleRise`: for the physics and for whoever draws the surfer. */
export const standRiseGentle = (standRise?: 'slow' | 'gentle' | 'path'): boolean => standRise === 'gentle' || standRise === 'path';
/** `?standRise=gentle`: the share of the rise's time in which he pushes himself up; over the rest he eases into the stance. */
const RISE_PUSH = 0.3;
/** `?standRise=gentle`: the leg's fold, m, at which the rise goes wholly by the game's own law again (`updatePosture`). */
const RISE_FOLD = 0.15;
/** `?standRise=gentle`: how fast Compress, held while he still pushes himself up, keeps the rise by `gentleRise` (`riseDeep`), 1/s: all of it in 0.1 s. */
const RISE_DEEP_RATE = 10;
/**
 * `?standRise=gentle`: how far up he is, 0–1, at the share `u` of the rise's time. His speed rises over the push and falls over the rest, each as half a wave.
 * Standing tall, and with Compress held during the push, it is the whole law; as Crouch, or a later press, folds the legs the rise goes over to the game's own (`updatePosture`).
 */
export function gentleRise(u: number): number {
  return u < RISE_PUSH ? u - (RISE_PUSH / Math.PI) * Math.sin((Math.PI * u) / RISE_PUSH)
    : u + ((1 - RISE_PUSH) / Math.PI) * Math.sin((Math.PI * (u - RISE_PUSH)) / (1 - RISE_PUSH));
}
/** `gentleRise`'s rate per unit `u`. */
export function gentleRiseRate(u: number): number {
  return u < RISE_PUSH ? 1 - Math.cos((Math.PI * u) / RISE_PUSH) : 1 + Math.cos((Math.PI * (u - RISE_PUSH)) / (1 - RISE_PUSH));
}
export const RECOVER_TIME = 0.6;
/**
 * Climbing back on from the water (swim-back, 2026-10-29): the hands on the rails push the chest up out of the water
 * and the body slides along onto the deck, from wherever the swimmer's parts were into the prone posture, over
 * CLIMB_TIME, s. Provisional, by the pop-up's own two moves: the arms' push up (PUSH_TIME, 0.72 s, Borgonovo-Santos
 * 2021) and a move of the whole body onto its support (LANDING_TIME, 0.48 s). The body comes across and along the
 * board low, still floating, over the first CLIMB_ACROSS of the time, and rises onto it from CLIMB_RISE of it on: risen
 * first beside the board, out of the water, its weight came onto the near rail and rolled the board over.
 */
export const CLIMB_TIME = 1.2;
const CLIMB_ACROSS = 0.55;
/** Climbing on, the drawn hands reach the rails over this share of the climb, from where the swimmer's arms were. */
const CLIMB_HANDS = 0.25;
const CLIMB_RISE = 0.15;
/**
 * The duck-dive's timing (the wipeout spec): the arms straighten over
 * PRESS_TIME, s; the knee starts KNEE_DELAY s after the press began and lands
 * over KNEE_TIME; released, both give back over RELEASE_TIME, letting the board
 * float the body up behind the wave (given back in 0.4 s, the body pulled itself
 * down onto the rising board harder than the prone grip holds, and let go). Each
 * eases in and out along a minimum-jerk path (`MinimumJerkTrack`): stopped dead
 * at full press, the rising body flew off the board, and started at full
 * acceleration (a critically damped follower), the knee pulled the body off the
 * deck as it began. The input's depth (analog) sets how far each goes. Coaching
 * sources [A] only: provisional.
 */
const PRESS_TIME = 0.35;
const KNEE_DELAY = 0.3;
const KNEE_TIME = 0.25;
const RELEASE_TIME = 1.0;
/**
 * Ducking, both hands are wrapped round the rails: they hold the board with up
 * to DUCK_GRIP body weights (a person can hang their weight from two hands;
 * provisional), where lying down paddling holds PRONE_GRIP.
 */
const DUCK_GRIP = 1.0;
const DUCK_HELD = 0.05;
const DUCK_BUSY = 0.1;
/**
 * Ducking, the board is under water and has no waterplane to right it, and the
 * body is up over it on straight arms: an inverted pendulum. The hands on both
 * rails let the upper body lean toward the high rail across their span, up to
 * DUCK_SHIFT, m, at DUCK_ROLL_SHIFT m per rad of roll and DUCK_ROLL_DAMPING m
 * per rad/s (a modelling choice: more than the body's ~0.5 m height over the
 * board per rad, which the prone hip shift cannot give). It leans no faster
 * than the hips shift: thrown across at 1.5 m/s, the body kicked the light
 * board into a faster roll the other way.
 */
const DUCK_SHIFT = 0.2;
const DUCK_ROLL_SHIFT = 1.0;
const DUCK_ROLL_DAMPING = 0.3;
/**
 * A stand needs the deck under the feet no deeper than this, m, and the board
 * sinking into the surface slower than this, m/s. Checked in P4f and kept: from
 * 0.2 m a static 10° face lets the rider stand; 0.15 m stood more riders but no
 * more rides of 3 s; a sinking limit of 0.8 m/s changed nothing.
 */
const FEET_DEPTH = 0.1;
const SINK_RATE = 0.3;
/** …and the contact bound by its limits for no more than this long lately, s. */
const STAND_STRAIN = 0.05;
/**
 * The pop-up cue (`popUpCue`; the paddle sprint reads it in `advanceStroke`, and the runner shows it, with the take-off
 * window, as the HUD's cue, which `?cueLater=on` holds back until the board can carry a stand): planing pressure carries at least
 * this share of board and rider (lying down, the body's own buoyancy carries
 * much of the rest), the board moves at least this fast, m/s, and
 * the surface falls along its heading at least this steeply (Kimura and
 * Kakinuma 2015: crest-relative speed and a place on the face). Modelling values.
 */
const CUE_SUPPORT = 0.35;
const CUE_SPEED = 2;
const CUE_SLOPE = Math.tan((2 * Math.PI) / 180);

/** Minimum-jerk blend 0 → 1, and its rate per unit s. */
function minimumJerk(s: number): number {
  return s * s * s * (10 - 15 * s + 6 * s * s);
}

function minimumJerkRate(s: number): number {
  return 30 * s * s * (1 - s) * (1 - s);
}

/** Why a rider left the board: tipped off its support, slipped, lost the board, or buckled under load. */
export type RiderSeparation = 'balance' | 'foot slip' | 'lost board' | 'impact' | 'reef';

/** Which limit last bound the contact impulse. */
type ContactLimit = 'none' | 'flight' | 'tip' | 'slip' | 'impact';

/** How far back, s, the contact's recent limits count toward a separation's cause. */
const CAUSE_MEMORY = 0.2;

const SEPARATION: Record<Exclude<ContactLimit, 'none'>, RiderSeparation> = {
  flight: 'lost board', tip: 'balance', slip: 'foot slip', impact: 'impact',
};

/** Work done on the rider since it mounted, J. */
export interface RiderWork {
  gravity: number;
  water: number;
  contact: number;
  /** Done by lip parcels striking the body. */
  lip: number;
  /** Done by the compressed turn's assist (COMPRESS_PULL), a gameplay rule's. */
  assist: number;
  /** Done by the carve's carry (CARVE_CARRY), a gameplay rule's. */
  carry: number;
  /** Done by the rail change's lean-out pull (LEAN_OUT_PULL), a gameplay rule's. */
  leanOut: number;
  /** Done on the body by the legs' drive at a rail change (`legDrive: 'on'`): the legs' own work, with the board's share in its ledger. */
  legDrive: number;
}

type V3 = { x: number; y: number; z: number };

const Y = new Vector3(0, 1, 0);
const X = new Vector3(1, 0, 0);
const Z = new Vector3(0, 0, 1);

function cross(a: V3, b: V3, out: Vector3): Vector3 {
  return out.set(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
}

/**
 * The rider as a separate body on the board (board plan §3.2 and §5, B2): a
 * posture of the detached surfer's seven parts, placed on the board for its
 * phase. While the contact holds, the rider joins the board's implicit solve as
 * one composite body:
 * - prone and push, the body lies rigid on the deck and turns with the board;
 * - standing and landing, it is carried at the stance point on the deck and
 *   stays upright while the board pitches and rolls under the feet, turning
 *   only with the board's heading (a point mass; its own spin is not modelled).
 *
 * The contact impulse that follows is checked against what a body standing or
 * lying on a deck can give:
 * - it can only push;
 * - its line passes through the rider's centre of mass and must meet the deck
 *   inside the phase's support (the feet, or chest and hands);
 * - it stays inside a friction cone, and under a leg-load cap.
 *
 * Its line through the centre of mass is also how weight shift torques the
 * board. An impulse outside that set is projected onto it, and the board and
 * rider are solved apart for that substep, so the rider tips, slips or flies
 * rather than receiving grip that does not exist. Knee flex absorbs a landing.
 */
/**
 * Step 3.6j (`turnFirst`): the lean about `heading` of the vector `felt` (world), rad, + toward the heading's +x, in the
 * sense `StandingBody.bankOf` reads the body's bank: the angle at which a body's centre of mass lies along the felt
 * vertical. `turn` is scratch.
 */
export function feltLeanAbout(felt: Vector3, heading: Quaternion, turn: Quaternion): number {
  const local = felt.applyQuaternion(turn.copy(heading).invert());
  return Math.atan2(local.x, Math.hypot(local.y, local.z));
}

export class AttachedRider {
  readonly mass: number;
  /** Regular or Goofy; changed only between rides (a retry, a placement, or off the board), never mid-ride. */
  stance: StanceName;
  phase: RiderPhase;
  readonly popUpReport: PopUpReport = { outcome: 'none', duration: 0, landingPeak: 0, frontShare: 0 };
  /** Whether a pop-up would find the board planing down a face now. */
  popUpCue = false;
  /** A paddling hand pulled through the water in the latest substep. */
  stroking = false;
  /** Centre of mass, world. */
  readonly position = new Vector3();
  readonly velocity = new Vector3();
  readonly angularVelocity = new Vector3();
  /** The body's frame: the board's while lying on it, on the board's heading and banked while standing. */
  readonly orientation = new Quaternion();
  /** On the board; false once separated. */
  attached = true;
  separation?: RiderSeparation;
  /** Held by the contact this substep; false while tipping, slipping or airborne. */
  inContact = true;
  flightTime = 0;
  /** Distance of the centre of mass from where the posture puts it, m. */
  postureError = 0;
  /**
   * A tube's curl covers the rider: a body point sampled this step lies in the tube's air under the curl, before it
   * touches down (the swept contact's `covered`). Only then does full manual crouch fold into the deep tuck.
   */
  covered = false;
  readonly work: RiderWork = { gravity: 0, water: 0, contact: 0, lip: 0, assist: 0, carry: 0, leanOut: 0, legDrive: 0 };
  /** Impulse the lip gave the body since the latest step began, N·s. */
  readonly lastLipImpulse = new Vector3();
  /** The water's latest force on each stroking hand (left, right), N. */
  readonly handLoad = new Float64Array(2);
  /** Each hand that pulled through the water in the latest step, for the spray (G7): where, how hard, how fast. */
  readonly strokes: StrokeSplash[] = [];
  private readonly strokePool: [StrokeSplash, StrokeSplash] = [
    { x: 0, y: 0, z: 0, jx: 0, jy: 0, jz: 0, speed: 0 },
    { x: 0, y: 0, z: 0, jx: 0, jy: 0, jz: 0, speed: 0 },
  ];
  private readonly handWet = [false, false];
  /** Paddle while prone. */
  paddle = false;
  /** Lying down, the Duck-dive input: 0 to 1. */
  duckDive = 0;
  /** The duck-dive's progress: the arms' press and the knee on the tail (0–1 each), and how long it has been held, s. */
  readonly duck = { press: 0, knee: 0, held: 0 };
  /** The press's and the knee's paths, and their rates. */
  private readonly pressTrack = new MinimumJerkTrack();
  private readonly kneeTrack = new MinimumJerkTrack();
  /** The duck-dive postures, and the centre of mass each moves by (press from prone, knee from press), board frame. */
  /** The duck-dive postures for each stance (the stance changes between rides), with the support and each stage's centre-of-mass move. */
  private readonly ducks: Record<StanceName, { press: Float64Array; knee: Float64Array; support: SupportRegion; shiftPress: Vector3; shiftKnee: Vector3 }>;
  /** Standing, weight along the board: −1 (back, on the tail) to 1 (forward). */
  trim = 0;
  /** Standing, how deep the crouch: 0 (riding stance) to 1 (deepest: the pumping crouch, or under a tube's curl the deep tuck). */
  crouch = 0;
  /** Standing, Compress: 0 (none) to 1 (full depth; the weight stays the trim's), taken alone or over the crouch. */
  compress = 0;
  /** Standing, Snap (the snap stance): 0 (none) to 1 (held): the weight on the tail, the back knee deep, the shoulders turning toward the steer; it wins over the crouch, Compress and the trim. */
  snap = 0;
  /** Snap's aim, latched as it is taken: the side the turn goes (+1 the board's left), and where on the face it ends (level, unit; zero on flat water). */
  private snapSide = 0;
  private readonly snapTarget = new Vector3();
  private snapHeld = false;
  /** Standing, the upper body's rotation asked for (`RideInput.rotate`), −1 to 1 toward the board's +x; NaN when none is (the body turns with the ride). */
  rotate = Number.NaN;
  /** Standing, the wave-side hand reaches for the water. */
  hand = false;
  /** Standing, the requested weight shift: −1 (toward board −x, its right) to 1 (toward +x, its left). */
  steer = 0;
  /** Lying down, the heading the paddler keeps (rad from +z toward +x), and the correction it asks of the strokes now. */
  private line: number | undefined;
  /** A sprint double press can resume the same heading across the release. */
  resumeSprintLine = false;
  private releasedLine: number | undefined;
  private hold = 0;
  /** The heading error and yaw rate the line keeping reads, smoothed over the strokes (rad, rad/s). */
  private lineError = 0;
  private lineRate = 0;
  /** Buoyancy on the body at the latest substep, N. */
  readonly buoyancy = new Vector3();
  /** Contact over the latest step: mean force on the rider (N, world), centre of pressure (board frame) and more. */
  readonly contact = {
    force: new Vector3(),
    centreOfPressure: new Vector3(),
    /** Share of the load on the front foot, from where the centre of pressure falls between the feet. */
    frontShare: 0,
    /** Upright, the weight: `frontShare` low-passed over WEIGHT_TIME (0 the back foot, 1 the front); NaN in any other phase. */
    weight: Number.NaN,
    /** Peak normal load in the step, body weights. */
    load: 0,
    feasible: true,
  };
  /** Part centres in the board frame (level), x y z per part. */
  readonly parts: Float64Array;
  readonly partMasses: number[];
  readonly partVolumes: number[];
  /** The radius of a ball of each part's volume, m. */
  private readonly partRadii: number[];
  support: SupportRegion;
  upright = false;

  private readonly shape: BoardShape;
  private readonly feet: { rear: number; front: number };
  private readonly localCenter = new Vector3();
  private readonly base = new Vector3();
  private readonly localInertia = new Array<number>(9).fill(0);
  private readonly worldInertia = new Array<number>(9).fill(0);
  /** From the board's centre of mass to the rider's centre of mass (the line of force), and to where the rider is carried. */
  private readonly arm = new Vector3();
  private readonly carried = new Vector3();
  private readonly drive = new Vector3();
  private readonly external = new Vector3();
  private readonly gravity = new Vector3();
  private readonly waterForce = new Vector3();
  private readonly waterMoment = new Vector3();
  private readonly sample = createWaterSample();
  /** The curl's water over a part in the tube's air (the swept barrel, Part B, PR 4). */
  private readonly lipSample = createWaterSample();
  private readonly partWorld = new Vector3();
  private readonly partVelocity = new Vector3();
  private readonly flow = new Vector3();
  private readonly bodyAxis = new Vector3();
  private readonly partForce = new Vector3();
  /** Water impulses on the parts and hands over the step, and their positions, for the water's reactions. */
  private readonly reaction = new Float64Array((RIDER_PARTS.length + 2) * 3);
  private readonly reactionAt = new Float64Array((RIDER_PARTS.length + 2) * 2);
  /** How far through its cycle the left arm is (the right half a cycle on), 0–1; and the cycle now, s. */
  private strokePhase = 0;
  private strokeCycle = ARM_CYCLE;
  /** The side paddle's fast share eased toward the stick's (SWEEP_FAST_EASE). */
  private sweepEase = 0;
  /** Paddling, the sprint: 0 cruising to 1 at SPRINT_CYCLE (read only). */
  sprint = 0;
  /** Lying down, the player's sprint paddle (SPRINT_PADDLE_CYCLE): asked for, with the reserve to give it (`RideSession`). */
  paddleSprint = false;
  /** How far the strokes have gone over to the player's sprint, 0 cruising to 1 (read only). */
  paddleSprintShare = 0;
  /** Sprinting, the pulling arm's drag area broadside to the stroke this substep, m² (SPRINT_PADDLE_AREA). */
  private bladeArea = 0;
  /** A hand is pulling this substep (`paddleStep`): one the board outruns feathers (`FEATHER_DRAG`), unless the stroke is 'old'. */
  private pulling = false;
  private readonly feathers: boolean;
  /** Letting Compress go, the legs extend no faster than the stance's spring can catch the body (`projectionCatch`); false with `extension: 'old'`. */
  private readonly catches: boolean;
  /** Snap at full effort (SNAP_TWIST_FREQUENCY, SNAP_SHIFT_TIME); false with `snapQuick: 'old'`. */
  private readonly quick: boolean;
  /** Snap leans for its own turn (SNAP_RAIL_RANGE); only with `snapPivot: 'lean'`. */
  private readonly snapLean: boolean;
  /** Snap turning up the face asks for the steer's rail (snap-upturn); false with `snapUpturn: 'old'`. */
  private readonly upturnKept: boolean;
  /** Snap let go, the weight is centred again (RECENTRE_TIME); false with `snapRecentre: 'old'`. */
  private readonly recentres: boolean;
  /** Snap's load, of CROUCH_DEPTH (SNAP_DEPTH; SNAP_DEPTH_DEEP with `snapDepth: 'deep'`). */
  private readonly snapDepth: number;
  /** Snap's share the latest step, and how long the centring after it has run, s (NaN while none runs). */
  private snapBefore = 0;
  private recentreTime = Number.NaN;
  /** Snap's stamp (STAMP_STEER); only with `snapStamp: 'on'`. */
  private readonly stamps: boolean;
  /** The stamp running: its time, s (NaN while none runs), its depth 0–1, and whether a new press-and-turn may start one. */
  private stampTime = Number.NaN;
  private stampDepth = 0;
  private stampArmed = true;
  private snapHeldTime = 0;
  /** The agile legs (HIP_INERTIA); only with `agile: 'on'`. */
  private readonly agile: boolean;
  /** Agile: the hips' turn about the body's up against the board, rad (positive toward the board's left), and the trunk's pitch about the body's side axis (the board's +x on a level body; positive forward), with their rates. */
  readonly hip = { angle: 0, rate: 0 };
  readonly trunk = { angle: 0, rate: 0 };
  /** Agile: the torques on the hips and the trunk this substep, N·m, and their axes in the world (the body's up square to the board's length, and across the body). */
  private hipTorque = 0;
  private trunkTorque = 0;
  private readonly trunkAxis = new Vector3(1, 0, 0);
  private readonly hipAxis = new Vector3(0, 1, 0);
  /**
   * The limbs' ledger this substep: what the body's contacts other than the line of force (each foot's push across and
   * along the deck; later a hand on a rail) do to the board, as a force and a moment about its centre of mass, N and
   * N·m in the world. The body takes the opposite. `limbs` lists each contact's point (board frame) and force (world).
   */
  private readonly limbForce = new Vector3();
  private readonly limbTorque = new Vector3();
  readonly limbs: { name: string; point: Vector3; force: Vector3 }[] = [];
  private readonly footEntries = [{ name: 'front foot', point: new Vector3(), force: new Vector3() }, { name: 'back foot', point: new Vector3(), force: new Vector3() }];
  /** Agile: the front foot's share from the line of force alone, before the legs' split. */
  private lineShare = 0.5;
  /** The sprint's blade area over the hand's (SPRINT_PADDLE_AREA, or the 'old' stroke's SPRINT_PADDLE_AREA_BROADSIDE). */
  private readonly sprintArea: number;
  /** How much of the stroke's roll the prone balance asks for, 0–1, and how calm the water under the board is for it, 0–1. */
  private strokeRoll = 0;
  private waterCalm = 1;
  /** A posture transition: where it started (board frame), how far along it is and how long it takes, s. */
  private readonly fromParts: Float64Array;
  /** The transition is a climb from the water (`climbFrom`): its path comes across low, then rises. */
  private climbing = false;
  private readonly handRail = new Vector3();
  private phaseTime = 0;
  /** What the last substep added to `phaseTime`, s; 0 on the substep a phase begins. */
  private phaseStep = 0;
  private phaseDuration = 0;
  private readonly postureRate = new Vector3();
  private readonly footWorld = new Vector3();
  private popUpTime = 0;
  private readonly boardVelocity = new Vector3();
  private readonly boardSpin = new Vector3();
  private readonly impulse = new Vector3();
  private readonly projected = new Vector3();
  /** The body's up: the deck normal lying down, the vertical standing. */
  private readonly up = new Vector3();
  private readonly target = new Vector3();
  private readonly baseWorld = new Vector3();
  private readonly scratch = new Vector3();
  private readonly scratch2 = new Vector3();
  private readonly localScratch = new Vector3();
  /**
   * The new surfer's senses for its balance (step 3.2e), the model's order and signs. Nine since step 3.2p: the last
   * two are the load through the feet and the board's nose-up pitch rate, read only by a design that carries the
   * board's heave and pitch (`DesignWeights.heaveSense`).
   */
  private readonly senseScratch = new Array<number>(9).fill(0);
  /**
   * The slow part of the load through the feet, m/s² (step 3.2p): what the soles have adapted to. The sense the
   * balance is given is the load **less** this, so it is zero in any steady trim and in any steady turn, whatever the
   * bank, the face's slope or the apparent gravity — which is what the model's heave states are deviations from, and
   * what a surfer actually feels. A real pressure sense adapts; this is that adaptation, one pole at LOAD_ADAPT.
   */
  private loadSlow = 0;
  /** Whether the soles have felt anything yet (the adaptation starts from the first reading, not from nothing). */
  private loadReady = false;
  /** The load sense the balance was last given, m/s², and the board's pitch rate, rad/s (for the probes). */
  loadSense = 0;
  pitchRateSense = 0;
  private readonly spin = new Quaternion();
  private readonly heading = new Quaternion();
  private flex = 0;
  private flexRate = 0;
  protected feasible = true;
  private limit: ContactLimit = 'none';
  /** Recent time each limit bound the contact (decaying over CAUSE_MEMORY), to name a separation's cause. */
  private readonly limitTime: Record<Exclude<ContactLimit, 'none'>, number> = { flight: 0, tip: 0, slip: 0, impact: 0 };
  /** The balance shift of the body in the board frame (x across, z along), its rate, and where the centre of pressure falls without the support's limit. */
  private readonly balance = new Vector3();
  private readonly balanceRate = new Vector3();
  private readonly desiredCop = { x: 0, z: 0 };
  private readonly smoothedCop = { x: 0, z: 0 };
  /** The contact carries enough load for its centre of pressure to guide balance. */
  private loaded = false;
  /** Where the rider wants its centre of pressure, relative to the middle of the support: along the board, where W/S hold it (TRIM_PRESSURE). */
  readonly copTarget = { x: 0, z: 0 };
  /** Step 3.9d: a shift of the feet's pressure target along the board, m (+ toward the nose), standing; 0 by default (`?carveRelease`, the lab). */
  copShift = 0;
  /** Pushing up, how far the arms let the body over the high rail as the board rolls under it, m, and its rate (`armsGiveStep`). */
  private armsGive = 0;
  private armsGiveRate = 0;
  /** The prone posture's centre of mass over the deck, m: pushing up, the arms give for the lift above it. */
  private readonly proneHeight: number;
  /** The steering lean of the upper body across the board, m, and its rate. */
  private readonly lean = new Vector3();
  private readonly leanRate = new Vector3();
  private stepImpulse = new Vector3();
  private stepLoad = 0;
  /** The new surfer: the feet's load the latest substep, in body weights (the capture point's validity condition, step 3.2h). */
  captureLoad = 0;
  /** The parts' centres (world) as the latest step began, for swept lip contact, and the parcels that have struck. */
  private readonly previousParts = new Float64Array(RIDER_PARTS.length * 3);
  private readonly struckBy = new Set<number>();
  private readonly lipCenter = new Vector3();
  private readonly sweepStart = new Vector3();
  private readonly sweepEnd = new Vector3();
  /** Standing, how far a push has swayed the centre of mass off its posture along the deck (board frame x and z), and how fast. */
  private readonly sway = new Vector3();
  private readonly swayRate = new Vector3();
  /**
   * Standing, the leg (spec P9): the centre of mass's extension along the leg from
   * the posture's place, m, and its rate relative to the board, m/s; the extension
   * it rests at (a crouch shortens it); and its force on the rider along the leg, N.
   */
  readonly leg = { extension: 0, rate: 0, rest: 0, force: 0, height: 0 };
  /** Standing, the heading the rider holds (rad from +z toward +x) when no lean is asked for, and its own lean for it now. */
  standingLine: number | undefined;
  private standingHold = 0;
  private holdRate = 0;
  private legStiffness = LEG_STIFFNESS;
  /** Standing, the side the hand reaches for (+1 the board's +x side, −1 the other, 0 none), where it is, and the moment of its drag about the body's vertical this substep, N m. */
  private handSide = 0;
  /** Standing, how far over the water the reaching hand is held, m (`handTouch`; drawing only). */
  private handOver = 0;
  readonly handPoint = new Vector3();
  private handYaw = 0;
  private restRate = 0;
  /** Standing, the leg's rest rising toward a shallower crouch asked for: a crouch or Compress released (the projection). */
  private extending = false;
  /** Standing, the share of EXTENSION_TALL the leg's rest aims over the riding stance (the projection rising tall), and whether it has got there and is settling back. */
  private tall = 0;
  private tallReached = false;
  private tallFrom = false;
  /** The leg was last brought down by Compress (not the crouch alone): letting it go is the projection. */
  private fromCompress = false;
  /** The carve's flexing legs; only with `carveFlex: 'on'`. */
  private readonly carveFlexes: boolean;
  /** The leg was last brought down by the carve's flex: the load easing, it rises at the projection's catch. */
  private fromFlex = false;
  /**
   * Snap's rail change (snap-cross, 2026-11-10; `snapCross: 'on'`, opt-in; docs/research/snap-rail-change-2026-11-10).
   * Snap taken with the stick thrown against a carve put the weight on the tail within 0.3 s, the body still leaning
   * 40° into the old turn: the old carve tightened (75 -> 110-155°/s the old way) for the 0.4-0.5 s the body takes to
   * come over the board, and ran the heading 35° further the wrong way. A surfer comes out of the bottom turn with the
   * weight even, the body crossing the board, and weights the tail on the new rail (the stance map: Knox's cutback,
   * "weight more even" up the face; Hobgood: back on the tail into the snap). So while the body still leans against
   * the stick's side under Snap (more than UPRIGHT_BANK, measured as Snap or the stick's side begins), Snap's weight
   * shift waits (the balance holds where it was), and the back foot pushes the body across as the leg drive does
   * (`legDriveStep`: the same push, grip and reach, with or without `legDrive: 'on'`). Once the body is over the board
   * the weight goes back as before. A Snap taken upright, or on the rail it is already on, is unchanged.
   */
  private readonly snapCrosses: boolean;
  /** The side the Snap's stick asks (+1 the board's left; 0 before it says), and whether the body has come over to it. */
  private crossSide = 0;
  private crossed = true;
  /** The legs' power limit (LEG_POWER_PEAK, LEG_POWER_HELD); only with `legPower: 'cap'`. */
  readonly capsLegs: boolean;
  /** The new surfer (`rider: 'new'`); and the power window kept, with `legPower: 'cap'` or the new surfer. */
  private readonly newRider: boolean;
  /**
   * A placed standing start's posture (`RiderPlacement.posture`; the test wave's ride start, 2026-11-20): 'plumb' mounts
   * the new surfer's leg line along gravity, in pitch and across, as a pop-up's landing leaves it, in place of square to
   * the deck. Read by the next `mount` alone and cleared there; an initial condition only. Absent: as before.
   */
  mountPosture?: 'plumb';
  /** The felt vertical's low pass held on the deck's own axes (`feltFrame: 'deck'`, step 3.3c) rather than in the world. */
  private readonly deckFelt: boolean;
  /**
   * **Step 3.4e, `mountAgree`**: the mount's own two halves, each off by default.
   * - `mountDeck` — the standing body is placed **square to the deck** at the mount whatever the entry speed, instead
   *   of plumb to the world below `PLANING_SPEED`. For the new surfer the very next frame forces `banked` true
   *   (`planingStep`), so with it off the mount is the one frame of the ride that disagrees with every other.
   * - `mountFelt` — the felt vertical's low pass is **seeded at the face's own normal** instead of the world's
   *   vertical, which is the vertical the placement's own argument names.
   */
  private readonly mountDeck: boolean;
  private readonly mountFelt: boolean;
  /** The knees' travel read at the depth the leg has reached rather than the one commanded (`kneeRoom: 'achieved'`, step 3.3f). */
  private readonly kneeRoomAchieved: boolean;
  /** Step 3.5b: the stance ladder's tuck row read by `stanceAt` and the gain schedule (`stanceDeep: 'on'`). */
  private readonly stanceDeepRow: boolean;
  /** Step 3.5b: full manual crouch reaches the tube tuck's depth anywhere, not only under a curl (`deepen: 'on'`). */
  private readonly deepens: boolean;
  /** The deeper of the crouch and Compress held counts for Compress's own pieces (`bothHeld: 'deeper'`). */
  private readonly deeperCounts: boolean;
  /** The rise after the landing, s (`standRise`); the drawing reads it too. */
  readonly riseTime: number;
  /** He rises by `gentleRise` (`standRise: 'gentle'`, `'path'`); the drawing reads it too. */
  readonly riseGentle: boolean;
  /** Once Crouch is held during the rise, pose and legs go one way together (`standRise: 'path'`). Read on each step while he rises, and nothing before the stand depends on it. */
  risesByPath: boolean;
  /** That way (`stepRisePath`); idle, all of it, without `risesByPath`. */
  private readonly risePath = new RisePath();
  /** How far the body is over its pose along the leg, m, as `finish` left it, for that way. Not read from `target` on the next step: between two steps the drawing writes into it (`renderPoint`). */
  private overPose = 0;
  private readonly pathSpring: PathLeg = { stiffness: 1, damping: 1, mass: 1 };
  private readonly pathBody: PathBody = { height: 0, speed: 0, fold: 0, foldRate: 0, load: 0, spare: 0, lean: 0 };
  /** `standRise: 'gentle'`: how far the rise keeps to `gentleRise` although the legs are folded, 0–1: as far as the stance held during the push goes past Crouch's depth; settled when the push ends. */
  private riseDeep = 0;
  /** Compress let go, for the knees (`kneeEnd: 'release'`); undefined by default. */
  private readonly kneeRelease?: KneeRelease;
  /** The balance bends no knees by itself, but in Snap (`balanceKnees: 'off'`). */
  private readonly kneesOff: boolean;
  /** The legs fold and rise only as fast as the feet can bear (`legPace: 'feet'`, the new rider). */
  private readonly legsWait: boolean;
  /** Letting go of the stick and the stance in a lean stands him up (`comeUp: 'quick'`, with a planned balance). */
  private readonly comesUp: boolean;
  /** The legs' rest on the last substep, m, for the quicker lean (`leanIn: 'quick'`, with a planned balance); without it, undefined. */
  private readonly leanIn?: { rest: number };
  /** `quickHands`: how quick the player's hands are and what they ask for now; undefined on a ride built without it. */
  private readonly quickHands?: QuickHands;
  /** The same: what the settings say (`setQuickHands`); what holds now at the board's speed, 0 to 1; and for how long the body's fall has been past the feet, s. */
  private quickSaid: 'off' | 'on' | 'late' = 'off';
  private quickLean = 0;
  /** The speed through the water `quickLean` was read at, for the legs too, m/s. */
  private quickSpeed = 0;
  private beyond = 0;
  /** `snapMove`: the Snap's button and what it asks for; undefined without it. */
  readonly snapMove?: SnapMove;
  /** `snapMove: 'wall'`: the turn at the top where a steep wall is about to come under the board; undefined without it. */
  readonly wallTurn?: WallTurn;
  /** The body is read on the board while that turn is on, whatever the options say. */
  private onBoard?: [boolean, boolean, boolean];
  /** `turnForce`: how far the turn the stick asks for leans the surfer; undefined without it. */
  readonly turnForce?: TurnForce;
  /** The press of the back foot (`backFoot: 'press'`, with `comeUp` and a planned balance); without it, undefined. */
  readonly press?: BackFootPress;
  /** The button of the back foot is down on this step; the session sets it. */
  footDown = false;
  /**
   * Step 3.5g: the arm carriage channel (`armCarry`), **drawing only**. `'rest'` holds the rest carriage whatever the
   * stick says. `carriage` is its state — how far into the pairing and **over which rail, in one signed number**, how
   * far overhead, and the rail as a derived sign — advanced per substep beside `balanceMargin` and read only by
   * `renderPoint`'s hand branch.
   */
  private readonly armCarry: 'on' | 'rest' | undefined;
  private readonly carriage = createArmCarriage();
  /** Step 3.6z (`flows: 'three'`): the switch, the reactions (drawing only), and the planner's library and its state. */
  private readonly flows: boolean;
  /** Step 3.8a (`legTwist: 'chain' | 'braced'`): the planted legs' resistance to the hips' twist; off by default. */
  /** Step 3.8b (`legTwistDamp`): the share λ of the legs' damping moved toward CF8's 12 N·m·s/rad; 0 by default. */
  private readonly legDampShare: number;
  /** Step 3.8c (`ankleLever`): the across ankle's impedance × min(1, L / ANKLE_LEVER_TALL) in the body; false by default. */
  private readonly ankleLevered: boolean;
  /** Step 3.8d (`leanMetres`): its law, whether the added lean is the stick's, the added lean now (rad, the rider's sign), the stick's own ask now. */
  private readonly metresMode?: 'moment' | 'height';
  private readonly metresStick: boolean = false;
  private readonly metresBody: boolean = false;
  private metresExtra = 0;
  private metresStickAsk = 0;
  /** Step 3.8d (`'…-body'`): the stick's own ask before the speed's cap (`wantOwn`), rad, the rider's sign. */
  private metresStickWant = 0;
  /** Step 3.8d (read-only, for probes): k on the last tick, the added lean (rad, the rider's sign) and the lean sent to the balance. */
  readonly metresProbe = { k: 1, extra: 0, sent: 0 };
  /** Step 3.8d (`turnDip`): on; the dip's clock (s since the stick left its deadband with Compress held, −1 idle) and whether the stick was out. */
  private readonly dipOn: boolean = false;
  private dipClock = -1;
  private dipSteerOut = false;
  /** Step 3.8e (`rollEdge`): the edge's levels (rad, N·m; undefined off), whether tall is included, the edge's state, its cut (rad, ≥ 0, toward the steer) and the side it was taken on. */
  private readonly edgeLevels?: { roll: number; moment: number };
  private readonly edgeTall: boolean = false;
  /** Step 3.8e (`'keep'`): after the release the lean sent never rises while the cut eases out; the last lean sent toward the steer (rad). */
  private readonly edgeKeep: boolean = false;
  private edgeLast = 0;
  private edgeOn = false;
  private edgeCut = 0;
  private edgeSide = 0;
  /** Step 3.8e (read-only, for probes): the edge on (1/0), the board's roll and the rider's moment toward the steer as the balance predicts them (rad, N·m), the cut (rad). */
  readonly edgeProbe = { on: 0, roll: 0, moment: 0, cut: 0 };
  /** Step 3.8p (`boardFirst`): the arm (undefined off); the stick's last side past the deadband and the time since it left it (s). */
  private readonly boardFirst?: 'hips' | 'feet' | 'pace';
  private bfLastSide = 0;
  private bfSinceOut = 0;
  /** Step 3.8p: the reversal's new side (the rider's sign, 0 none), the window's ticks (−1 shut), whether the pace is doubled. */
  private bfSide = 0;
  private bfTicks = -1;
  private bfPace = false;
  /** Step 3.8p: the board's yaw rate (rad/s, the up axis) and the body's lean over the deck (rad) on the last control ticks, newest last. */
  private readonly bfYaw: number[] = [];
  private readonly bfAnkle: number[] = [];
  /**
   * Step 3.8p (read-only, for probes): `on` 1 while the window holds the hips, `ft` 1 while the feet drive (R2, R3), `pc` 1
   * while the pace is doubled, `tk` the window's ticks, `sd` the new side, `fy` the felt yaw rate the new way (rad/s), `fa`
   * the felt lean over the deck the old way (rad), `end` why the last window shut (1 the yaw rate, 2 the cap, 3 the stick,
   * 4 Snap, 5 down), `n` reversals so far.
   */
  readonly boardFirstProbe = { on: 0, ft: 0, pc: 0, tk: -1, sd: 0, fy: 0, fa: 0, end: 0, n: 0 };
  /** Step 3.8r (`reverseDip`): the arm (undefined off), its parts (the sink, the doubled pace, the let-go). */
  private readonly reverseDip?: 'sink' | 'sink-pace' | 'up-pace' | 'sink-pace-compress';
  private readonly rdSink: boolean = false;
  /** Step 3.8t (`'sink-pace-compress'`): V2 only at a reversal with Compress held (not the crouch). */
  private readonly rdCompressOnly: boolean = false;
  private readonly rdPaced: boolean = false;
  private readonly rdUpOn: boolean = false;
  /** Step 3.8r: the stick's last side past the deadband, the time since it left it (s), the reversal's new side (0 none). */
  private rdLastSide = 0;
  private rdSinceOut = 0;
  private rdSide = 0;
  /** Step 3.8r: the pace doubled now; the let-go's clock (s since the reversal, −1 idle). */
  private rdPace = false;
  private rdUp = -1;
  /**
   * Step 3.8r: the sink's clock (s since the reversal, −1 idle), the clock at the return's start (−1 before it), the low
   * (m, latched at the reversal), the share now (1 at the low, eased to 0 by the return's end), the stance held this
   * substep before the sink (m, from `prepareLeg`) and whether the legs are back at its target.
   */
  private rdClock = -1;
  private rdReturnAt = -1;
  private rdLow = 0;
  private rdShare = 0;
  private rdStance = 0;
  private rdHome = false;
  /**
   * Step 3.8r (read-only, for probes): `n` reversals so far, `sd` the last reversal's new side (the rider's sign, 0 once the
   * stick left it), `sh` the sink's share, `low` its low (m, 0 idle), `tg` the legs' target with it (m, ≥ 0 down), `up` 1
   * while Compress is let go, `pc` 1 while the pace is doubled.
   */
  readonly reverseDipProbe = { n: 0, sd: 0, sh: 0, low: 0, tg: 0, up: 0, pc: 0 };
  /** Step 3.8u (`entryPace`): the arm (undefined off), its parts (the sink, the doubled pace) and U2's Compress gate. */
  private readonly entryPace?: EntryPace;
  /** Step 3.9l (`hipLead`): on; the throw's torque and window (the switch's, or the knobs'). */
  private readonly hipLead: boolean = false;
  private readonly hlTorque: number = HIP_LEAD_TORQUE;
  private readonly hlTime: number = HIP_LEAD_TIME;
  /** Step 3.9l: the stick out last substep; its last side out; s since it was last out; the throw's clock (−1 idle), side and demand (N·m). */
  private hlOut = false;
  private hlLastSide = 0;
  private hlSinceOut = Infinity;
  private hlClock = -1;
  private hlSide = 0;
  private hlDemand = 0;
  /**
   * Step 3.9l (`hipLead`), read-only: `n` throws so far, `on` 1 while the throw's window runs, `ck` its clock (s, 0 idle), `dm`
   * the demand added to the rotor (N·m, the rotor's sign), `ac` the fall test's hip credit across (`across`, m/s), written
   * only with the switch on.
   */
  readonly hipLeadProbe = { n: 0, on: 0, ck: 0, dm: 0, ac: 0 };
  /** Step 3.9o (`frontPump`): on. */
  private readonly fpOn: boolean = false;
  /** Step 3.9o: a press waiting for the next substep; the pump's clock (s, −1 idle), share, legs' drop asked (m) and count. */
  private fpPending = false;
  private fpClock = -1;
  private fpShare = 0;
  private fpDip = 0;
  private fpCount = 0;
  /** Step 3.9o: this substep's force along the heading (N) and its horizontal direction (world, unit). */
  private fpForce = 0;
  /** Step 3.9p (`frontPump: 'legs'`): on; the dip's depth (m) and period (s) this press, its rate and acceleration (m/s, m/s², + down), a press waiting at the gate (s waited, −1 none), a press kept during a press, and the feet's normal (N, the last `project`). */
  private readonly fpLegs: boolean = false;
  private fpDepth = 0;
  private fpPeriod = FRONT_PUMP_LEGS_PERIOD;
  private fpDipRate = 0;
  private fpDipAcc = 0;
  private fpWait = -1;
  private fpKept = false;
  private fpFeet = 0;
  private readonly fpProfile = { dip: 0, rate: 0, acc: 0 };
  private readonly fpAlong = new Vector3();
  private readonly fpArm = new Vector3();
  /**
   * Step 3.9o (`frontPump`), read-only, written only with the switch on: `n` pumps started, `pr` presses received, `ig`
   * presses ignored, `on` 1 while a pump runs, `ck` its clock (s, 0 idle), `sh` its share (the stance at the press), `st`
   * that stance (0 normal, 1 crouch, 2 Compress, 3 Snap), `dp` the legs' drop asked now (m), `fd` the speed's fade now, `f`
   * the force now (N), `J` the impulse this pump so far (N·s), `Jt` all pumps' (N·s), `dv` this pump's J over the rider's
   * and board's mass (m/s), `M` that mass (kg).
   */
  readonly frontPumpProbe = { n: 0, pr: 0, ig: 0, on: 0, ck: 0, sh: 0, st: 0, dp: 0, fd: 0, f: 0, J: 0, Jt: 0, dv: 0, M: 0 };
  /**
   * Step 3.9p (`frontPump: 'legs'`), read-only, written only with that value: `g` 1 while a press waits at the gate, `gw` its
   * wait so far (s), `kp` 1 while a press is kept during a press, `nf` the feet's normal (N), `ld` the board's own load on them
   * (`legLoad`, N), `ex` the press's power (nf × the legs' rate of extension capped at the dip's own return, W), `de` this press's depth (m), `T` its period (s), `dr` the dip's rate (m/s),
   * `hh` the hips on the deck (`leg.extension`, m), `lr` the leg's rest (m).
   */
  readonly frontPumpLegsProbe = { g: 0, gw: 0, kp: 0, nf: 0, ld: 0, ex: 0, de: 0, T: 0, dr: 0, hh: 0, lr: 0 };
  /** Step 3.9b (`stanceFwd`): how far the stance sits forward of today's, m (0 off). */
  readonly stanceForward: number = 0;
  /** Step 3.9d (`carveRelease`): the arm (undefined off); the board's rail on the water, rad (from `prepareBank`); the state. */
  private readonly carveRelease?: CarveRelease;
  private crRail = 0;
  private crSide = 0;
  private crHeld = 0;
  /** 0 idle, 1 steering (r2), 2 the release, 3 the return. */
  private crPhase = 0;
  private crClock = 0;
  private crTarget = 0;
  private crFrom = 0;
  private crPush = 0;
  private crPushClock = -1;
  /** Step 3.9e (`exitEarly`): on; the stick's peak on its side since the onset; its size on the substep before; the early act done. */
  private readonly exitEarly: boolean = false;
  private eePeak = 0;
  private eePrev = 0;
  private eeFired = false;
  /** Step 3.9d: the read-out for the probes: releases acted on, the phase, the target's shift (m), the push (rad), the rail (rad). */
  readonly carveReleaseProbe = { n: 0, on: 0, ph: 0, sh: 0, pu: 0, rl: 0 };
  private readonly epSink: boolean = false;
  private readonly epPaced: boolean = false;
  private readonly epCompressOnly: boolean = false;
  /** Step 3.8u: the stick past the deadband last substep; its last side past it and the time since it left it (s). */
  private epOut = false;
  private epLastSide = 0;
  private epSinceOut = Infinity;
  /** Step 3.8u: the pace doubled now; the onset's side (the rider's sign, 0 once the stick left it). */
  private epPace = false;
  private epSide = 0;
  /**
   * Step 3.8u: the sink's clock (s since the onset, −1 idle), the clock at the return's start (−1 before it), the low (m,
   * latched at the onset), the share now (1 at the low, eased to 0 by the return's end), the stance held this substep before
   * any sink (m, from `prepareLeg`) and whether the legs are back at its target.
   */
  private epClock = -1;
  private epReturnAt = -1;
  private epLow = 0;
  private epShare = 0;
  private epStance = 0;
  private epHome = false;
  /**
   * Step 3.8u (read-only, for probes): `n` onsets the switch acted on so far, `sh` the sink's share, `low` its low (m, 0
   * idle), `tg` the legs' target with it (m, ≥ 0 down), `pc` 1 while the pace is doubled.
   */
  readonly entryPaceProbe = { n: 0, sh: 0, low: 0, tg: 0, pc: 0 };
  /** Step 3.8g (`'ahead'`): the ticks the key is run forward by (−1: the key is `predicted`, as 3.8e's), and the run's scratch. */
  private readonly edgeAheadSteps: number = -1;
  private readonly edgeAheadAt: number[] = [];
  private readonly edgeAheadOut: number[][] = [];
  /**
   * Step 3.8g (read-only, for probes; the `edgeReadout` knob): whether the read-out ran this tick (1/0; the stick past its
   * deadband), and the board's roll (rad) and the rider's moment (N·m) at each of EDGE_AHEAD_READ's horizons, the rider's
   * sign (+ toward the board's +x, as `bank`; the model's values negated), from the balance's own loop run forward with
   * the lean asked before any edge. Computed with the edge on or off; it changes nothing.
   */
  readonly aheadProbe = { on: 0, roll: EDGE_AHEAD_READ.map(() => 0), moment: EDGE_AHEAD_READ.map(() => 0) };
  private readonly aheadReadAt: number[] = EDGE_AHEAD_READ.map((t) => Math.round(t / CONTROL_STEP));
  private readonly aheadReadOut: number[][] = [];
  private readonly legChain: boolean;
  private readonly legBraced: boolean;
  /** Step 3.8a: the chain's added twist stiffness the latest substep, N·m/rad (a read-out for probes; 0 off). */
  chainTwist = 0;
  private readonly reactionState = createReactions();
  private readonly planLibrary: PlanLibrary | undefined;
  /** The lean the balance was asked on the latest control tick (the plan's total, or `leanAsked`), rad; and the full stick's ask. */
  private flowLean = 0;
  private flowFull = 0;
  /** Part A2: the deck's normal off the world's vertical this substep, rad (the bar's tilt margin; nothing else reads it). */
  private flowTilt = 0;
  /** Whether this press of the stick has had its chance at a plan, and whether `plannedTurn` is the planner's own. */
  private flowPressed = false;
  private flowOwned = false;
  /** Step 3.6z, for probes: the library entry the planner chose on the latest press (its id), or undefined. */
  planChosen: string | undefined = undefined;
  private readonly flowChest = new Vector3();
  private readonly flowFoot = new Vector3();
  private readonly flowAcross = new Vector3();
  /** Step 3.6z: `renderPoint`'s own scratch for the hand at the water (drawing only). */
  private readonly handReach = new Vector3();
  /**
   * Step 3.6z (Part A), read-only: which of `endStep`'s tests separated the rider — `'capture'` (`human.fallen`),
   * `'sway'`, `'posture'` (RECOVERABLE_ERROR with a limit) or `'flight'` (MAX_FLIGHT) — or undefined. Nothing reads it.
   */
  fallTest: 'capture' | 'sway' | 'posture' | 'flight' | undefined = undefined;
  private readonly armPlace: ArmPlace = { out: 0, lift: 0, across: 0 };
  private readonly armUp = new Vector3();
  private readonly armAcross = new Vector3();
  /** Step 3.5g: the arm carriage's own state, for the probes and the tests to read without naming a private. All zeros off the switch. */
  get armCarriage(): { readonly reach: number; readonly over: number; readonly inside: number } {
    return this.carriage;
  }
  /** Step 3.5h: the hip rotor's angle turns the mass model's own trunk, head and arms about the pelvis (`trunk: 'mass'`). */
  private readonly trunkMass: boolean;
  /** A deep crouch keeps the riding stance's hip range and free arms (`stanceReach: 'keep'`, step 3.3h); undefined by default. */
  private readonly stanceReach: 'keep' | undefined;
  /** The ankle's torque bounded by the moment the soles can transmit (`ankleLimit: 'feet'`, step 3.3i); undefined by default. */
  private readonly ankleLimit: 'feet' | undefined;
  /** The bound on the rest the balance may command, off the live sole or doubled (`ankleRange`, step 3.3k); undefined by default. */
  private readonly ankleRange: 'load' | 'wide' | undefined;
  /**
   * Step 3.4i: the bound the three sites in `frame` clamp the MEASURED bank to, rad. `MAX_BANK` as it ships; `Math.PI`
   * with `bankClamp: 'off'`, which is no bound at all, since `atan2` cannot return more.
   */
  private readonly bankMax: number;
  /**
   * Step 3.5a (`askCap`): the minimum carved radius the commanded lean is bounded by, m — `TURN_RADIUS` as it ships.
   * `askUngated` is true only with the switch on, and is what lets the bound apply off the plane as well.
   */
  private readonly askRadius: number;
  private readonly askUngated: boolean;
  /**
   * **Step 3.4i, a measurement and nothing else: the bank the geometry gives, BEFORE `bankMax` clamps it, rad.**
   * Written at the same three sites in `frame` that write `bank.angle`, on the same expression, and **read by nothing
   * in the game** — so it is recorded on the shipped rider byte for byte and the published fall classifier's 45°
   * threshold can be read off a column that is not truncated. Equal to `bank.angle` wherever the clamp is not biting.
   */
  bankRaw = 0;
  /** Step 3.3p: the internal model reads the water's derivatives at the heel against the water (`waterHeel`); false by default. */
  private readonly waterHeel: boolean;
  /** Step 3.5r: the internal model carries the face as a sensed input (`faceTrim`); false by default. */
  private readonly faceTrim: boolean;
  /** Step 3.5s: the balance holds the latched line with the stick centred (`holdLine`); false by default. */
  private readonly holdLineRef: boolean;
  /** Step 3.6b: the lean asked's pace scaled to the stance's height (`leanPace: 'stance'`); false by default. */
  private readonly leanPaceStance: boolean;
  /** Step 3.5w: the map the balance's water tables are read through (`plantSpeed`); undefined by default. */
  private readonly plantSpeedMap: PlantSpeed | undefined;
  /** Step 3.9v phase 2: the rail table the balance's pull reads (`railTableFor` of its weights, `fastRail`); today's by default. */
  private readonly railTable: RailTable;
  /**
   * Step 3.5s, read-only: the board's heading from the line `holdLine` latched, rad, this file's sign (+ the nose turned
   * to the board's left of it, as the world heading), NaN while no line is held. Written by `holdLine` for every rider;
   * read only by the new surfer's balance under `holdLine`, and by probes.
   */
  standingLineError = Number.NaN;
  /** The face's own tilt under the board, rad, in the MODEL's own sign (the probe's reversed), 0 unless `waterHeel`. Read-only. */
  schedTilt = 0;
  /** rad, the range the latest bank step allowed the commanded rest — ANKLE_REST_RANGE unless `ankleRange` is set. Read-only, for the ledger. */
  private ankleRoom = ANKLE_REST_RANGE;
  /** rad, the same range after the rail's bite narrowed it (the bank step's own `room`). Read-only, for the ledger. */
  private ankleBite = ANKLE_REST_RANGE;
  private readonly newSubsteps: number;
  private readonly yawScale: number;
  private readonly bankGain: number;
  private readonly bankRateGain: number;
  private readonly bankForward: number;
  /**
   * The new surfer standing free (step 3.2b, `coupleYaw`): the body's own spin about its long axis, rad/s (world, about
   * `up`), the inertia it turns with, kg·m², and whether it was coupled to the board's yaw through the feet this substep.
   */
  private yawSpin = 0;
  yawInertia = 0;
  private yawCoupled = false;
  /**
   * The new surfer standing free (step 3.2e): the twist as a body degree of freedom (`coupleYaw`, `finish`). `angle` the
   * upper body's yaw less the board's, rad, and `rate` its rate, rad/s (about `up`, + to the board's left, as `twist`);
   * `upper` the upper body's own spin, rad/s (world, about `up`); `active` the twist's active torque through the muscles'
   * lag and `torque` the legs' whole torque on the board the latest substep, N·m (+ turns the board to its left; the
   * upper body takes the other); the rest is the substep's implicit coupling, kept for `finish`.
   */
  readonly twistBody = { angle: 0, rate: 0, upper: 0, active: 0, torque: 0, coupled: false, inertia: 0, alpha: 0, beta: 0, gain: 0, spring: 0, turn: 0 };
  /** The twist asked for (the pad's rotation or Snap's aim), rad: the balance's reference for the twist (step 3.2e). */
  private twistAsked = 0;
  /** The lean the player asks for (the steer and the hand), eased as `bankReference`, rad: the new surfer's balance's reference (step 3.2e). */
  private leanAsked = 0;
  /**
   * **Step 3.6x, for a probe only** (`plannedTurn.ts`): a planned part on the balance's two commands and its asked lean and
   * twist, from the stick's first control tick past `STEER_DEADBAND`. No address sets it; undefined, nothing reads it.
   */
  plannedTurn?: PlannedTurn;
  /** Step 3.6x: what the full stick asks now (the lean cap and the stick's range, rad), kept only while a plan is set. */
  private planLeanBound = 0;
  /**
   * Step 3.6i: whether the entry mark is kept (a `turnAim`, `turnPlan` or `notchScope=stance` switch asked; since step 3.6u
   * also `deepScope=stance` with `deepPicture=on`, or `slipShare=third`), and the mark:
   * on while Compress or Crouch is asked (Snap not held), and kept after they are let go until no lean is asked and the
   * leg is back above ENTRY_TALL_DEPTH; off at once under Snap. Read by the balance only when a switch asks.
   */
  private readonly entryMarked: boolean;
  entryOn = false;
  /**
   * Step 3.6j (`turnFirst`): the switch; the board's tilt past the body the stick asks (rad, this file's sign: roll − bank,
   * + with the steer, eased as `leanAsked`); the felt vertical's lean about the heading now (rad, + toward the board's +x,
   * `bank.angle`'s sense), read off `pairFelt` in `prepareBank`. Both stay 0 with the switch off and nothing reads them.
   */
  private readonly turnFirstMode?: TurnFirst;
  tiltAsked = 0;
  feltLean = 0;
  private readonly feltScratch = new Vector3();
  private readonly feltTurn = new Quaternion();
  /**
   * The new surfer standing free (step 3.2e): balance by prediction (`PredictiveController`, `predictor`), on its own
   * clock of simulated time (`controlDue`, s to its next tick), the commands held between its ticks (this file's signs):
   * the ankle's command before the feet's reach (the hip takes the rest; the predictor is fed the reach's) and the twist's torque.
   * Off with `humanGains` (3.2's delayed law, the probes' comparisons): the twist then is passive.
   */
  private readonly predictive: boolean;
  readonly predictor: PredictiveController;
  /** `waterPicture`: the same controller as `predictor`, told before each tick whether a stance is held, and Snap; undefined by default. */
  private readonly waterBalance?: WaterPictureController;
  /** `lying: 'body'`: the body of every phase but standing. */
  private readonly own?: LyingBody;
  /** The ride was built with `slowBoard: 'square'` and the balance that can do it: only then can `setSlowBoard` turn it on. */
  private readonly slowBoardBuilt: boolean = false;
  /** `climbWater: 'board'`: climbing, a part is dry only inside the board. */
  private readonly climbsInWater: boolean;
  /** A step has ended since the balance last started afresh, so that `contact` is this ride's own. */
  private pressedSince = false;
  private readonly leanPace: number;
  private readonly rateSense: 'canal' | 'difference';
  /** The legs' passive twist, N·m/rad and N·m·s/rad (TWIST_STIFFNESS, TWIST_DAMPING unless a probe braces or relaxes it). */
  private readonly twistStiffness: number;
  private readonly twistDamping: number;
  /** How far onto its rail the balance's schedule is trusted, rad (SCHEDULE_RAIL_CAP). */
  private readonly railCap: number;
  /** Step 3.2x: the hip's gain on its trigger, N·m/m, and the ankle rest's slew bound, rad/s. */
  private readonly hipCapture: number;
  private readonly ankleRestRate: number;
  private readonly anklePlumb: number;
  /** Step 3.5i (`bodyBank: 'hip'`): whether the trunk rotor's own angular momentum rate is counted in the contact's bound. */
  private readonly banksBody: boolean;
  /** `rollRead`, `ankleRead`, `swingAxis` and `bodyRead: 'board'`: off by default. */
  private readsRoll: boolean;
  private readonly readsAnkle: boolean;
  private swingsOnBoard: boolean;
  private readsBody: boolean;
  /** `rollRead: 'board'`: what stands for upright across the board, square to its nose in the heading's upright plane; read only with the switch on. */
  private readonly ownUp = new Vector3(0, 1, 0);
  private readonly ownAxis = new Vector3(0, 0, 1);
  /** `ankleRead: 'board'`: the leg's lean off the deck's normal across the board less the posture's own, rad (board +x); written and read only with the switch on. */
  private ownAnkle = 0;
  /** `bodyRead: 'board'`: the body's bank off the deck, no more than MAX_PITCH, rad (board +x); written and read only with the switch on. */
  private ownBank = 0;
  /**
   * Step 3.5i, **a read-out and nothing else**: how far the trunk rotor's own angular impulse about the roll axis
   * moved the demanded centre of pressure this substep, m (board +x; signed). **0 in every substep off the switch,
   * and 0 on the switch whenever the rotor's torque is 0**, so a probe that reads it non-zero on the default rider
   * has found a bug and not a number.
   */
  copRelief = 0;
  /**
   * Step 3.5i, **the same read-out in torque units, N·m** — the rotor's own moment about the board's roll axis as
   * `project` used it this substep. It is the term's own hard bound and the one a control can check without knowing
   * the substep's normal: **`|copMoment| ≤ SWING_TORQUE` always**, because it is `swingTorque` resolved onto an axis.
   * `copRelief` is the same quantity divided by the substep's normal impulse, so it is **large when the feet are
   * light** — correctly, since a hip strategy on unweighted feet buys nothing — and the clamp and the friction cone,
   * not this number, are what the solve then acts on.
   */
  copMoment = 0;
  /**
   * Step 3.2q's lean hold stood here and is **gone** (step 3.2t). It capped the lean the rider asks for at the lean his
   * felt vertical would carry, which closed a loop — lean → rail → turn → felt vertical → lean — through `pairFelt`'s
   * 0.1 s low-pass. 3.2q's own §9 named that as the one real risk and said what would confirm it: *"If the owner finds
   * Compress worse than 3.2p, that is the cause."* The owner rode `?rider=new` twice on 2026-11-14 and found exactly
   * that — *"the compress is still to slow and barely turns now, if turn a bit falls immediately"* — so the hold is
   * removed rather than repaired. It is kept here only as the reason, so nobody rebuilds it from the README.
   * `leanHeld` stays as a read-out at `Infinity` for the probes that print it (`yawsource.probe.ts`).
   */
  readonly leanHeld = Infinity;
  private controlDue = 0;
  private heldAnkleRaw = 0;
  /** The rail the balance's schedule is reading, rad (step 3.2f; for the probes). */
  schedRail = 0;
  private heldTwist = 0;
  /** The latest substep, s (`coupleYaw` has no step of its own). */
  private substep = 0;
  private readonly windowed: boolean;
  /** The new surfer standing: the body's pitch on the board (`StandingBody`), and its forward axis (world). */
  readonly standingBody = new StandingBody();
  /**
   * Step 3.5h: the trunk fold the **mass model** carries this substep, rad about `this.across` at the pelvis, forward
   * (nose) +. It is `standingBody.hip.angle` where `trunk: 'mass'` folded the parts and **0 otherwise**, so the gap
   * between this and `hip.angle` is row 1's own metric - the trunk the physics draws its mass from against the trunk
   * the rotor is actually at - and its target is zero.
   */
  trunkFold = 0;
  private readonly forward = new Vector3(0, 0, 1);
  /** The new surfer: the body's own push through the feet, low-passed over SPECIFIC_FORCE_TIME, N (world): the pitch reference's slow trim. */
  private readonly bodyPush = new Vector3(0, 1, 0);
  /**
   * The new surfer standing, step 3.2 (`HumanBalance`): the delayed balance across (the roll's rest, the hip across, the
   * knees and arms), the capture point and the reserve; the friction and the knees' strength used, 0–1, the latest contact.
   */
  readonly human = new HumanBalance();
  /** The new surfer: the hip across's lagged demand, N·m, and the leg depth the player's stance holds, m (`stanceDepth`). */
  private swingLagged = 0;
  private heldDepth = 0;
  private frictionUsed = 0;
  private kneeUsed = 0;
  /** The new surfer: the capture point's scratch (`captureStep`). */
  private readonly captureFeet = new Vector3();
  private readonly captureOffset = new Vector3();
  private readonly captureVelocity = new Vector3();
  private readonly captureFelt = new Vector3();
  private readonly captureScratch = new Vector3();
  /**
   * The pair's momentum the latest substep, kg·m/s, and its specific force low-passed, m/s²; fresh until the first.
   * `pairFelt` is held in the **world** by default and on the **deck's own axes** with `feltFrame: 'deck'` (step 3.3c) —
   * the one field whose frame the switch changes, and `pairScratch` is where the reading is rotated into them.
   */
  private readonly pairMomentum = new Vector3();
  private readonly pairFelt = new Vector3(0, WATER.gravity, 0);
  private readonly pairScratch = new Vector3();
  private pairFresh = true;
  /** The new surfer standing, the hand in the water: the water's support on it along its surface's normal, N (world), the latest substep. */
  readonly handSupport = new Vector3();
  private supporting = false;
  /** The contact's net work this substep may still do, J (`legPower: 'cap'`), and the substeps' net works over the last LEG_POWER_WINDOW: their end times on the rider's clock, s, and works, J, a ring. */
  private powerBudget = Infinity;
  private powerClock = 0;
  private powerEnds = new Float64Array(1024);
  private powerWorks = new Float64Array(1024);
  private powerHead = 0;
  private powerCount = 0;
  private powerSum = 0;
  private readonly powerScratch = new Vector3();
  private readonly powerScratch2 = new Vector3();
  /** The back foot's push at a rail change: the leg drive, or Snap's rail change under Snap. */
  private get drives(): boolean {
    return this.legDrive || (this.snapCrosses && this.snapping > 0);
  }
  /** Snap's driving legs (SNAP_DRIVE_DEPTH); only with `snapLegs: 'drive'`. */
  private readonly snapDrives: boolean;
  /** The side Snap's turn goes while it is held (+1 the board's left; 0 before the stick says), and the board's level heading the latest step, rad. */
  private snapDriveSide = 0;
  private snapDriveYaw = 0;
  /** How far the board's heading has turned that side since, rad; the furthest it went the other way first; and how far round it has come from there, of SNAP_DRIVE_TURN (0–1, never back). */
  private snapDriveTurn = 0;
  private snapDriveLow = 0;
  private snapDriven = 0;

  private legFresh = true;
  private legDamping = 0;
  /** Gravity plus the stance's acceleration, low-passed (world), and the stance's velocity at the latest substep. */
  private readonly specificForce = new Vector3();
  private readonly stanceVelocity = new Vector3();
  /** The load the leg holds, N, and the leg's rate after the latest solve, m/s. */
  private legLoad = 0;
  private legRateAfter = 0;
  /**
   * Standing, how far from a fall, 0 to 1 (spec P9): the least of how near the
   * centre of pressure is to the support's edges across and along, and how near
   * the push across the deck is to the feet's grip, smoothed over MARGIN_TIME.
   * 1 in any other phase. The drawn arms spread as it shrinks.
   */
  balanceMargin = 1;
  private rawMargin = 1;
  /** `legPace`: the load the deck carried on the last substep, N; 0 where the feet had no contact. */
  private feetLoad = 0;
  /** `comeUp`: he is coming up out of a turn, the stick and the stance let go while he leans (`comeUpStep`). */
  comingUp = false;
  /** What this step asks of the lean and the balance beside the stick: how many times as fast the lean asked goes, and the least share of the plan's quick gains (1 and 0 but for `comeUpStep` and `backFootStep`). */
  private askedPace = 1;
  private quickLeast = 0;
  /** `comeUp`: the deepest stance asked while the legs still come up from it, m; how deep the legs stay for it, m (0: not any more); and the least depth asked since it began, m. */
  private comeTop = 0;
  private comeFold = 0;
  private comeAsked = 0;
  /** `comeUp`: the stance that keeps the legs there, and how far it is held for them on this step, 0–1 (0: the player's own). */
  private comeBy: 'compress' | 'crouch' = 'compress';
  private comeHeld = 0;
  /** `comeUp: 'across'`: the switch; the side the stick was last out on and for how long it has not been, s; and the side the body is being taken over to (0: none), this file's steer sign. */
  private readonly goesAcross: boolean = false;
  private stickSide = 0;
  private stickAway = Infinity;
  private acrossTo = 0;
  /**
   * Standing, the body's bank on its ankles (the turn redesign): its angle from
   * the vertical toward the board's +x side, rad, and its rate, rad/s; 0 in any
   * other phase. The body's frame standing (the heading, banked), the line across
   * the leg toward more bank, and the board's roll axis along the heading.
   */
  readonly bank = { angle: 0, rate: 0 };
  /** Standing, the upper body's swing about the forward axis against the body, rad and rad/s (the turn redesign). */
  readonly swing = { angle: 0, rate: 0 };
  /** Standing, the upper body's twist about the leg (TWIST_RANGE), rad, positive toward the board's +x (its left), and its rate. */
  readonly twist = { angle: 0, rate: 0 };
  /**
   * **Read-only, for probes** (step 3.3f): what `prepareBank` computed for the lean this frame — `cap` the lean a turn of
   * TURN_RADIUS (or SNAP_RADIUS) can hold at the board's speed through the water, rad; `ask` the lean the steer asked
   * for after that cap (`leanAsked`, the new rider's reference); `speedThrough` the board's forward speed through the
   * water the cap is built on, m/s; `planing` 1 while the board planes, and the cap is **0 off the plane**. Nothing in
   * the game reads these; they exist because the cap and its speed are the two quantities step 3.3f's turn census is
   * about and reconstructing them outside the class would re-derive `planing`'s own latch.
   *
   * **Step 3.5a adds three, and they are the measurement of the cap itself:** `want` the lean the steer and the hand
   * asked for **before** the cap (the predictor's own line while `predictive`, the reference's otherwise), so
   * `|want| > cap` is exactly a clip; `held` the formula's own value, `min(MAX_BANK, atan(v²/(g R)))`, **before** the
   * planing gate turns it into 0; `radius` the R it was built on, m (TURN_RADIUS, blended toward SNAP_RADIUS under
   * Snap, or the `askCap` switch's own). Read by nothing in the game.
   */
  readonly leanProbe = { cap: 0, ask: 0, speedThrough: 0, planing: 0, want: 0, held: 0, radius: 0 };
  /**
   * **Step 3.3i: the ankle's own ledger**, off unless `AttachedRider.ankleLedger` is set, and read by nothing in the
   * game. Step 3.3h measured the board's roll residual at **+33.47 N·m** through the commanded turn and concluded that
   * the full moment goes into a board with *"no joint to absorb it"*. The ankle it names is **already here** — the
   * body's bank is the eighth unknown of the board's own solve and the ankle is a spring–damper on the joint's own
   * angle (`prepareBank`, `humanBank`, `predictiveBank`) — so this is the instrument that says what it carries.
   *
   * **The datum, stated.** Every entry is about the board's **roll axis along the heading**, the same axis
   * `ankleTorque` is computed on. `angle` is the joint's own angle **θ − φ**: the body's bank from the world vertical
   * toward the board's **+x** side, less the board's roll about the heading in the same sense, so it is **positive when
   * the body leans further toward +x than the deck is rolled**. `torque` is `ankleTorque` itself, N·m, in the sign the
   * solve uses — `rhs[7] += … − h (τ_ankle + τ_swing) / L`, row 7 being the body's across rate on the leg. No probe
   * sign is applied here; a probe that wants the run's own sense applies it itself, as `deck.ts` does for the roll
   * ledger.
   *
   * **Means, not sums.** `torque`, `angle`, `rest`, `bound` and `load` are running means over the substeps of the step
   * (the standing new rider takes 32 of them), so each is already per-substep and no caller divides by anything.
   * `substeps` is how many were booked, `peak`/`anglePeak` are the largest absolute of the step, and `over` counts the
   * substeps whose `|torque|` was past `bound`.
   */
  static ankleLedger = false;
  readonly ankle = {
    /** Substeps booked into this step's means (0 in any step the body did not bank). */
    substeps: 0,
    /** N·m, the mean over the step of the ankle's own torque as the solve got it (bounded, with `ankleLimit: 'feet'`). */
    torque: 0,
    /** N·m, the largest absolute delivered torque of any substep in the step. */
    peak: 0,
    /** N·m, the mean over the step of the torque the spring and damper ASKED for, before any bound. */
    demand: 0,
    /** N·m, the largest absolute demanded torque of any substep in the step. */
    demandPeak: 0,
    /** N·m, the mean over the step of what the bound took off the demand, `|demand| − |delivered|` (0 with the switch off). */
    absorbed: 0,
    /** rad, the mean over the step of the joint's own angle θ − φ. */
    angle: 0,
    /** rad, the largest absolute joint angle of any substep in the step. */
    anglePeak: 0,
    /** rad, the mean over the step of the rest the balance commanded (ANKLE_REST_RANGE bounds it at ±0.25). */
    rest: 0,
    /**
     * N·m, the mean over the step of **the moment the soles can transmit**: the load through the legs along the body's
     * own up (`legLoad`) times the feet's half-width across, read off the live support region. This is the code's own
     * bound, derived in `LEAN_IN_RATE`'s note as *"the largest moment the feet can apply is the load times their
     * half-width, m g d = 716 N × 0.13 m = 93 N·m"* — derived there, and enforced on nothing.
     */
    bound: 0,
    /** N, the mean over the step of `legLoad`, which `bound` is built on. */
    load: 0,
    /**
     * rad, the mean over the step of **the range the bank step allowed the commanded rest**, `restRange()` —
     * ANKLE_REST_RANGE = 0.25 unless `ankleRange` is set, the live sole's own with `'load'`, doubled with `'wide'`.
     * It is here so the A/B's own independent variable is read rather than assumed. It is the bound on the side that
     * rolls the board OFF the rail it is on; `bite` is the other side's.
     */
    room: 0,
    /**
     * rad, the mean over the step of **the same range after the rail's bite has narrowed it** (the `room` local of the
     * bank step: `restRange() × max(0, 1 − (|rail| − RAIL_BITE) / RAIL_EASE)`, zero at |rail| ≥ 52°). It bounds the
     * rest on the side that would roll the board FURTHER onto the rail it is already on, which past the bite the feet
     * are not allowed to do. Step 3.3k measures it because the rest the balance actually gets is bounded by this and
     * not by `room` whenever the rail has bitten.
     */
    bite: 0,
    /** Substeps of the step whose `|torque|` was past `bound`. */
    over: 0,
  };
  /** How fast the posture's path runs now, 1/s, and a scratch place: for `lying: 'body'` and its probes. */
  private pathRate = 0;
  private readonly partArm = new Vector3();
  private readonly ownPlaces = new Float64Array(RIDER_PARTS.length * 3);
  private readonly ownSpeeds = new Float64Array(RIDER_PARTS.length * 3);
  private readonly bodyFrame = new Quaternion();
  private readonly bankTurn = new Quaternion();
  private readonly swingTurn = new Quaternion();
  private readonly swingAxis = new Vector3();
  private readonly swingPivot = new Vector3();
  private readonly across = new Vector3();
  private readonly rollAxis = new Vector3();
  /** Step 3.5i: the roll axis resolved into the board's own frame, inside `project` (its own, so no scratch is shared). */
  private readonly rollLocal = new Vector3();
  /**
   * The body's speed across the leg relative to the feet, m/s, and after the
   * latest solve; the leg's length, m; the bank asked for, eased in, rad; the
   * ankle's rest the balance sets, rad, and its torque with the bank's current
   * rate, N·m.
   */
  private bankSpeed = 0;
  private bankSpeedAfter = 0;
  private legLength = 1;
  private bankReference = 0;
  /** The board planes (PLANING_SPEED, PLANING_DROP); the body banks, from planing until it is upright again off the plane. */
  private planing = false;
  private banked = false;
  private ankleRest = 0;
  /** The board's roll into the water toward the lean asked for, PULL_LOOKAHEAD on at its present roll rate, rad (COMPRESS_PULL's bite). */
  private railAhead = 0;
  /** The water's surface normal under the board (the world's up off the water): the level the rail's bite is read from (RAIL_BITE), and the level a prone body keeps (PRONE_ROLL_SHIFT). */
  private readonly waterUp = new Vector3(0, 1, 0);
  /** The water's own flow under the board, level, m/s: the compressed turn's rules read the board's motion through it. */
  private readonly waterFlow = { x: 0, z: 0 };
  private ankleTorque = 0;
  protected swingTorque = 0;
  /** The hips' torque on the upper body's twist, N·m about the leg; the board takes its reaction through the feet. */
  private twistTorque = 0;
  /** The compressed turn's assist on the body, N (world): COMPRESS_PULL. */
  private readonly assistForce = new Vector3();
  /** The carve's carry on the body, N (world): CARVE_CARRY. */
  private readonly carryForce = new Vector3();
  /** The rail change's lean-out pull on the body, N (world): LEAN_OUT_PULL. */
  private readonly leanOutForce = new Vector3();
  /** The board whose hollow the part in hand stands over (`overHollow`), where along it, m, and the deck plane's height under the part, m. */
  private hollowBoard?: BoardBody;
  private hollowZ = 0;
  private hollowY = 0;
  /** The leg drive; with `legDrive: 'on'` or `'turn'`. */
  private readonly legDrive: boolean;
  /** COMPRESS_PULL deleted with nothing in its place (`compressPull: 'off'`, step 3.2u). */
  private readonly compressPullOff: boolean;
/**
 * **The compressed turn's lead-in, made honest** (step 3.2t, `legDrive: 'turn'`, the `?legDrive=turn` dev switch;
 * opt-in, so the default ride cannot move).
 *
 * COMPRESS_PULL is the old rider's larger hidden support: about 0.19 g of sideways force on the body with nothing
 * pushing back, and it is load-bearing — without it the compressed old rider goes 6 of 6 across to 0 of 6 and its rail
 * collapses from 7–39° to 0.1–3.3° [M, the balance-redesign notes]. Its own comment says what the body is really doing:
 * *"leaning in first means pushing the feet out"*. So the honest version is the pair the legs already make at a rail
 * change (`legDriveStep`): the legs push the body **toward the lean it is being asked for** while the body is still
 * behind that lean, and the board takes the equal and opposite push at the back foot.
 *
 * **What it cannot do, stated before it is measured.** An internal pair is net zero on board and rider together, so it
 * cannot supply COMPRESS_PULL's 0.19 g to the system — it can only move the body in and the board out, sooner. The
 * system's turn still has to be bought from the water by the rail. The honest drive should therefore restore the
 * **lean** (and with it the rail, and the rail's own side force) and not the free centripetal force; whether that is
 * enough for the owner's test is the measurement, not an assumption [I].
 *
 * Bounded by the same three limbs bounds as the rail change's drive — the back leg's sideways strength
 * (LEG_SIDE_STRENGTH, by the steer), the back foot's grip (FOOT_FRICTION times its own load), and the legs' sideways
 * reach at this pelvis height — so it leads the lean in and then hands over to the hull, which is the order
 * COMPRESS_PULL's own note describes. Nothing here is a new constant.
 */
  private readonly legTurn: boolean;
  /** The leg drive on the body, N (world); the board takes the opposite at the back foot, `driveFoot` from its centre (world). */
  private readonly driveForce = new Vector3();
  private readonly driveFoot = new Vector3();
  private readonly driveDirection = new Vector3();
  private driveStep = 0;
  private driveSide = 0;
  private driveUsed = 0;
  private driveReach = 0;

  constructor(shape: BoardShape, options: AttachedRiderOptions = {}) {
    this.shape = shape;
    this.mass = options.mass ?? REFERENCE_RIDER.mass;
    this.stance = options.stance ?? 'regular';
    this.phase = options.phase ?? 'prone';
    this.feathers = (options.stroke ?? 'feather') === 'feather';
    this.catches = options.extension !== 'old';
    this.quick = options.snapQuick !== 'old';
    this.snapLean = options.snapPivot === 'lean';
    this.upturnKept = options.snapUpturn !== 'old';
    this.recentres = options.snapRecentre !== 'old';
    this.snapDepth = options.snapDepth === 'deep' ? SNAP_DEPTH_DEEP : SNAP_DEPTH;
    this.agile = options.agile === 'on';
    this.compressPullOff = options.compressPull === 'off';
    this.legDrive = options.legDrive === 'on' || options.legDrive === 'turn';
    this.legTurn = options.legDrive === 'turn';
    this.carveFlexes = options.carveFlex === 'on';
    this.snapDrives = options.snapLegs === 'drive';
    this.snapCrosses = options.snapCross === 'on';
    this.capsLegs = options.legPower === 'cap';
    this.newRider = options.rider === 'new';
    this.deckFelt = options.feltFrame === 'deck';
    // Step 3.4e: the mount's own two halves, each reached by one value of `mountAgree` and both by `'both'`.
    this.mountDeck = options.mountAgree === 'deck' || options.mountAgree === 'both';
    this.mountFelt = options.mountAgree === 'felt' || options.mountAgree === 'both';
    this.kneeRoomAchieved = options.kneeRoom === 'achieved';
    this.stanceReach = options.stanceReach === 'keep' ? 'keep' : undefined;
    this.ankleLimit = options.ankleLimit === 'feet' ? 'feet' : undefined;
    this.ankleRange = options.ankleRange === 'load' || options.ankleRange === 'wide' ? options.ankleRange : undefined;
    // Step 3.4i: `Math.PI` is no bound — `frame`'s own `atan2` reading cannot exceed it — so the branch is one value.
    this.bankMax = options.bankClamp === 'off' ? Math.PI : MAX_BANK;
    // Step 3.5a: the five values are matched as strings and never parsed (`Number(null) === 0`), and with the switch
    // unset `askRadius` is TURN_RADIUS and `askUngated` false, so `prepareBank`'s expression is the shipped one.
    this.askRadius = options.askCap === '1.5' ? 1.5 : options.askCap === '2' ? 2
      : options.askCap === '4' ? 4 : options.askCap === '4.5' ? 4.5 : options.askCap === '9' ? 9 : TURN_RADIUS;
    this.askUngated = options.askCap === '1.5' || options.askCap === '2' || options.askCap === '4'
      || options.askCap === '4.5' || options.askCap === '9';
    // Step 3.5c (ruling D, "keep the row"): the fourth rung SHIPS, so only an explicit `'off'` goes back to the
    // three-row ladder and its 0.30 m clamp. Matched as a string and never parsed — `Number(null) === 0`.
    this.stanceDeepRow = options.stanceDeep !== 'off';
    this.deepens = options.deepen === 'on';
    this.deeperCounts = options.bothHeld === 'deeper';
    this.riseTime = standRiseTime(options.standRise);
    this.riseGentle = standRiseGentle(options.standRise);
    this.risesByPath = options.standRise === 'path';
    if (options.kneeEnd === 'release') this.kneeRelease = new KneeRelease();
    this.kneesOff = options.balanceKnees === 'off';
    this.legsWait = this.newRider && options.legPace === 'feet';
    if (this.newRider && options.lying === 'body') this.own = new LyingBody(RIDER_PARTS.length);
    this.climbsInWater = options.climbWater === 'board';
    const planned = this.newRider && (options.waterPicture === 'plan' || options.waterPicture === 'face');
    this.comesUp = planned && (options.comeUp === 'quick' || options.comeUp === 'across');
    this.goesAcross = planned && options.comeUp === 'across';
    if (planned && options.leanIn === 'quick') this.leanIn = { rest: 0 };
    if (planned && (options.quickHands === 'off' || options.quickHands === 'on' || options.quickHands === 'late')) { this.quickHands = new QuickHands(); this.quickSaid = options.quickHands; }
    if (planned && options.turnForce === 'on') { this.turnForce = new TurnForce(); this.turnForce.free = options.turnFree === true; this.turnForce.long = options.turnLong === true; }
    if (planned && options.snapMove) this.snapMove = options.snapLine === 'always' ? new LineSnap(options.snapMove !== 'rhythm') : new SnapMove(options.snapMove !== 'rhythm', options.snapLine);
    if (this.snapMove && options.snapMove === 'wall') this.wallTurn = new WallTurn();
    if (this.comesUp && options.backFoot === 'press') this.press = new BackFootPress();
    this.armCarry = options.armCarry === 'on' || options.armCarry === 'rest' ? options.armCarry : undefined;
    this.flows = options.flows === 'three';
    this.legChain = options.legTwist === 'chain' || options.legTwist === 'braced';
    this.legBraced = options.legTwist === 'braced';
    this.legDampShare = this.legBraced && options.legTwistDamp === '0.5' ? 0.5 : this.legBraced && options.legTwistDamp === '1' ? 1 : 0;
    this.ankleLevered = options.ankleLever === 'body' || options.ankleLever === 'on';
    // Step 3.8d: read only as the four values; anything else leaves both undefined/false.
    if (options.leanMetres === 'moment' || options.leanMetres === 'moment-stick' || options.leanMetres === 'moment-body') this.metresMode = 'moment';
    else if (options.leanMetres === 'height' || options.leanMetres === 'height-stick' || options.leanMetres === 'height-body') this.metresMode = 'height';
    if (options.leanMetres === 'moment-stick' || options.leanMetres === 'height-stick') this.metresStick = true;
    if (options.leanMetres === 'moment-body' || options.leanMetres === 'height-body') this.metresBody = true;
    if (options.turnDip === 'on') this.dipOn = true;
    // Step 3.8p: read only as its three values; anything else leaves the reversal as it ships.
    if (options.boardFirst === 'hips' || options.boardFirst === 'feet' || options.boardFirst === 'pace') this.boardFirst = options.boardFirst;
    // Step 3.8r: read only as its three values; anything else leaves the reversal as it ships.
    if (options.reverseDip === 'sink' || options.reverseDip === 'sink-pace' || options.reverseDip === 'up-pace' || options.reverseDip === 'sink-pace-compress') {
      this.reverseDip = options.reverseDip;
      this.rdSink = options.reverseDip !== 'up-pace';
      this.rdPaced = options.reverseDip !== 'sink';
      this.rdUpOn = options.reverseDip === 'up-pace';
      // Step 3.8t: V2's parts (the sink and the doubled pace), gated at the reversal to Compress held.
      this.rdCompressOnly = options.reverseDip === 'sink-pace-compress';
    }
    // Step 3.8u: read only as its values; anything else leaves the entry as it ships. The probe-only knob
    // `entryNoPace` (`wobbleKnobs.ts`, read by no address) takes U1's pace away: U1's sink alone, 3.8q's E2 (the port control).
    // Step 3.8v: `'pace-compress'` is U3's pace (no sink) with U2's gate.
    if (options.entryPace === 'sink-pace' || options.entryPace === 'compress' || options.entryPace === 'pace' || options.entryPace === 'pace-compress') {
      this.entryPace = options.entryPace;
      this.epSink = options.entryPace === 'sink-pace' || options.entryPace === 'compress';
      this.epPaced = WOBBLE.entryNoPace === 0;
      this.epCompressOnly = options.entryPace === 'compress' || options.entryPace === 'pace-compress';
    }
    // Step 3.9l: read only as its value; anything else leaves the hip as it ships. The probe-only knobs (`wobbleKnobs.ts`,
    // read by no address) move the throw's torque (within SWING_TORQUE) and its window for the sweep.
    // Step 3.9o: read only as its value; anything else leaves the rider as it ships.
    if (options.frontPump === 'on') this.fpOn = true;
    // Step 3.9p: the leg-driven press, 3.9o's button and route.
    if (options.frontPump === 'legs') {
      this.fpOn = true;
      this.fpLegs = true;
    }
    if (options.hipLead === 'compress') {
      this.hipLead = true;
      this.hlTorque = WOBBLE.hipLeadTorque >= 0 ? Math.min(SWING_TORQUE, WOBBLE.hipLeadTorque) : HIP_LEAD_TORQUE;
      this.hlTime = WOBBLE.hipLeadTime >= 0 ? WOBBLE.hipLeadTime : HIP_LEAD_TIME;
    }
    // Step 3.9b: read only as its three values; anything else leaves the stance where it ships.
    if (options.stanceFwd === '5' || options.stanceFwd === '10' || options.stanceFwd === '15') this.stanceForward = Number(options.stanceFwd) / 100;
    if (options.carveRelease === 'r1' || options.carveRelease === 'r2' || options.carveRelease === 'r3') {
      this.carveRelease = options.carveRelease;
      if (options.carveRelease === 'r1') this.stanceForward = 0.1;
    }
    // Step 3.9e: x1 is r3's release with the early trigger, x2 r1's (the stance 10 cm forward).
    if (options.exitEarly === 'x1' || options.exitEarly === 'x2') {
      this.exitEarly = true;
      this.carveRelease = options.exitEarly === 'x1' ? 'r3' : 'r1';
      this.stanceForward = options.exitEarly === 'x2' ? 0.1 : (options.stanceFwd === '5' || options.stanceFwd === '10' || options.stanceFwd === '15' ? Number(options.stanceFwd) / 100 : 0);
    }
    // Step 3.8e: read only as its three values; anything else leaves the edge off.
    if (options.rollEdge === 'on' || options.rollEdge === 'tall' || options.rollEdge === 'keep') this.edgeLevels = ROLL_EDGE_ON;
    else if (options.rollEdge === 'low') this.edgeLevels = ROLL_EDGE_LOW;
    if (options.rollEdge === 'tall') this.edgeTall = true;
    if (options.rollEdge === 'keep' || options.rollEdge === 'ahead') this.edgeKeep = true;
    // Step 3.8g: the horizon in ticks (the knob's, probes only, or EDGE_AHEAD_TAU); 0 leaves the key `predicted` itself.
    if (options.rollEdge === 'ahead') {
      this.edgeAheadSteps = Math.max(0, Math.round((WOBBLE.edgeAhead >= 0 ? WOBBLE.edgeAhead : EDGE_AHEAD_TAU) / CONTROL_STEP));
      this.edgeAheadAt.push(this.edgeAheadSteps);
      this.edgeLevels = EDGE_AHEAD_LEVELS[this.edgeAheadSteps] ?? ROLL_EDGE_ON;
    }
    this.planLibrary = this.flows ? checkPlanLibrary(options.planLibrary ?? (SHIPPED_PLAN_LIBRARY as PlanLibrary)) : undefined;
    this.trunkMass = options.trunk === 'mass';
    this.newSubsteps = options.standingSubsteps ?? NEW_STANDING_SUBSTEPS;
    this.yawScale = options.yawInertiaScale ?? 1;
    this.bankGain = options.humanGains?.bank ?? HUMAN_BANK_GAIN;
    this.bankRateGain = options.humanGains?.bankRate ?? HUMAN_BANK_RATE_GAIN;
    this.bankForward = options.humanGains?.forward ?? HUMAN_BANK_FORWARD;
    this.predictive = this.newRider && options.humanGains === undefined;
    // Step 3.3p: `waterHeel: 'tilt'` is the same weights flag the explicit `balance.weights` route reaches, so the
    // two cannot disagree and an explicit `waterHeel` in `balance.weights` still wins.
    // Step 3.4e adds `'ref'`, which needs the tilt read for the same reason the other two do.
    this.waterHeel = options.waterHeel === 'tilt' || options.waterHeel === 'predict' || options.waterHeel === 'ref';
    const heelWeights: { waterHeel: 'both' | 'predict' | 'ref' } | undefined = options.waterHeel === 'tilt'
      ? { waterHeel: 'both' } : options.waterHeel === 'predict' ? { waterHeel: 'predict' }
        : options.waterHeel === 'ref' ? { waterHeel: 'ref' } : undefined;
    // Step 3.4a: `riderBody` reaches the same weights route, so an explicit `riderBody` in `balance.weights` wins.
    const bodyWeights: { riderBody: 'two' | 'control' | 'symmetric' } | undefined = options.riderBody
      ? { riderBody: options.riderBody } : undefined;
    // Step 3.4b: `riderCost` reaches the same weights route, so an explicit `feetReach`, `captureScale` or
    // `captureOmega` in `balance.weights` still wins. Named exhaustively rather than passed through, so a value that
    // is not one of the three cannot fall into the default arm silently (3.4a's own first build did).
    const costs: { feetReach: number; captureScale: number; captureOmega: CaptureOmega } | undefined = options.riderCost === 'point'
      || options.riderCost === 'fixed' || options.riderCost === 'plant' ? costWeights(options.riderCost) : undefined;
    // Step 3.4m: `plantFloor` reaches the same weights route, so an explicit `plantFloor` in `balance.weights` wins.
    // Named exhaustively, like 3.4b's costs, so a value that is not one of the three measured rows cannot fall into
    // the default arm silently — and `Number(null) === 0`, so the three are matched as strings and never parsed.
    const floorWeights: { plantFloor: number } | undefined = options.plantFloor === '4.5' ? { plantFloor: 4.5 }
      : options.plantFloor === '5' ? { plantFloor: 5 } : options.plantFloor === '6' ? { plantFloor: 6 } : undefined;
    // Step 3.5b: `stanceDeep` reaches the same weights route, so an explicit `stanceDeep` in `balance.weights` wins
    // and the design cache's key carries it. The plant and the schedule's fourth knot both hang off this one flag.
    // Step 3.5c (ruling D, "keep the row"): the row ships, so the ONLY thing this has to say is `false`, out loud,
    // when the switch says `'off'`. Left `undefined` otherwise, so a rider built with no options at all still hands
    // `PredictiveController` an undefined `weights` exactly as it always did — and both read sites now default that
    // to the fourth rung (`DEFAULT_WEIGHTS.stanceDeep`, `blend`'s `?? true`).
    const ladderWeights: { stanceDeep: boolean } | undefined = options.stanceDeep === 'off' ? { stanceDeep: false } : undefined;
    // Step 3.5r: `faceTrim` reaches the same weights route, named exhaustively, so an explicit `faceTrim` in
    // `balance.weights` wins and nothing but the two values reaches the design.
    const faceWeights: { faceTrim: 'on' | 'model' } | undefined = options.faceTrim === 'on' ? { faceTrim: 'on' }
      : options.faceTrim === 'model' ? { faceTrim: 'model' } : undefined;
    // Step 3.5s: `holdLine` reaches the same weights route, by value, so an explicit one in `balance.weights` wins.
    const holdWeights: { holdLine: 'ref' } | undefined = options.holdLine === 'ref' ? { holdLine: 'ref' } : undefined;
    // Step 3.5w: `plantSpeed` reaches the same weights route, by value, so an explicit one in `balance.weights` wins.
    const speedWeights: { plantSpeed: PlantSpeed } | undefined = options.plantSpeed === 'face' || options.plantSpeed === 'taper' ? { plantSpeed: options.plantSpeed } : undefined;
    // Step 3.6t: `deepPicture` reaches the same weights route, by value, so an explicit `picture` in `balance.weights` wins.
    const pictureWeights: { picture: 'deep' } | undefined = options.deepPicture === 'on' ? { picture: 'deep' } : undefined;
    // Step 3.8b (`twistPicture`): the legs' twist in the picture, only with `legTwist`, by value (and the damping lever's
    // share, only when it acts), so an explicit `twistLegs` in `balance.weights` wins.
    // Its diagnostic halves (`'estimate'`, `'gains'`, registration addendum 1) ride the same route.
    const twistWeights: { twistLegs: 'chain' | 'braced'; twistLegDamp?: number; twistLegsPart?: 'estimate' | 'gains' } | undefined
      = (options.twistPicture === 'on' || options.twistPicture === 'estimate' || options.twistPicture === 'gains')
      && (options.legTwist === 'chain' || options.legTwist === 'braced')
      ? { twistLegs: options.legTwist, ...(this.legDampShare > 0 ? { twistLegDamp: this.legDampShare } : {}),
        ...(options.twistPicture !== 'on' ? { twistLegsPart: options.twistPicture } : {}) } : undefined;
    // Step 3.6u (`deepScope: 'stance'`): the deep picture leaves the controller's own weights and rides beside them, the
    // same weights with it (`CalmTurn.deep`), for the entry mark only. Unset, `ownPicture` is `pictureWeights`, as before.
    const scopedPicture = options.deepScope === 'stance' ? pictureWeights : undefined;
    const ownPicture = scopedPicture ? undefined : pictureWeights;
    // Step 3.8c (`ankleLever: 'on'`): the picture's ankle by the body's law, by value, so an explicit one in `balance.weights` wins.
    const leverWeights: { ankleLever: true } | undefined = options.ankleLever === 'on' ? { ankleLever: true } : undefined;
    // Step 3.9v phase 2 (`fastRail`): the rail table with the measured rows, by value, so an explicit `railRows` in
    // `balance.weights` wins. Named exhaustively: nothing but the two values reaches the design.
    const railWeights: { railRows: RailRows } | undefined = options.fastRail === 'on' ? { railRows: 'G12b' }
      : options.fastRail === 'early' ? { railRows: 'G12' } : undefined;
    const weights = options.balance?.weights || heelWeights || bodyWeights || costs || floorWeights || ladderWeights || faceWeights || holdWeights || speedWeights || ownPicture || twistWeights || leverWeights || railWeights
      ? { ...DEFAULT_WEIGHTS, ...heelWeights, ...bodyWeights, ...costs, ...floorWeights, ...ladderWeights, ...faceWeights, ...holdWeights, ...speedWeights, ...ownPicture, ...twistWeights, ...leverWeights, ...railWeights, ...options.balance?.weights }
      : undefined;
    const deepWeights: DesignWeights | undefined = scopedPicture
      ? { ...DEFAULT_WEIGHTS, ...heelWeights, ...bodyWeights, ...costs, ...floorWeights, ...ladderWeights, ...faceWeights, ...holdWeights, ...speedWeights, ...scopedPicture, ...twistWeights, ...leverWeights, ...railWeights, ...options.balance?.weights }
      : undefined;
    this.plantSpeedMap = weights?.plantSpeed;
    // Step 3.9v phase 2: the pull's table is the designs' own (`railTableFor` refuses `railRows` with `heaveSense`, here,
    // as the rider is built). Today's without the switch.
    this.railTable = railTableFor(weights);
    this.faceTrim = weights?.faceTrim !== undefined;
    this.holdLineRef = weights?.holdLine === 'ref';
    // Step 3.6b (`turnGains: 'firm'`): the same weights with `rho` at TURN_RHO, for the gains used while a lean is asked.
    const turnWeights = options.turnGains === 'firm' ? { ...(weights ?? DEFAULT_WEIGHTS), rho: TURN_RHO } : undefined;
    // Step 3.6h (`pushAnkle`, `pushTwist`, `wobbleNotch`): the command path's tuning, only when one is asked.
    const tuning: CommandTuning | undefined = options.pushAnkle || options.pushTwist || options.wobbleNotch ? {
      ...(options.pushAnkle ? { ankle: Number(options.pushAnkle) } : {}),
      ...(options.pushTwist ? { twist: Number(options.pushTwist) } : {}),
      ...(options.wobbleNotch ? { notchQ: Number(options.wobbleNotch) } : {}),
      // Step 3.6i (`notchScope`): the notch's variants, only with the notch.
      ...(options.wobbleNotch && options.notchScope ? { scope: options.notchScope } : {}),
    } : undefined;
    // Step 3.6i (`turnAim`, `turnPlan`): the reference in a turn begun in Compress or Crouch, only when one is asked.
    const entry: EntryTuning | undefined = options.turnAim || options.turnPlan ? {
      ...(options.turnAim ? { aim: true } : {}),
      ...(options.turnPlan ? { planBank: Number(options.turnPlan) } : {}),
    } : undefined;
    // Step 3.6u (`deepScope`, `slipShare`): the calm entry's parts, only when one acts; the mark is then kept.
    const calm: CalmTurn | undefined = deepWeights || options.slipShare === 'third'
      ? { ...(deepWeights ? { deep: deepWeights } : {}), ...(options.slipShare === 'third' ? { slipShare: SLIP_SHARE_THIRD } : {}),
        // Step 3.6w (`slipEnd`): only with the share.
        ...(options.slipShare === 'third' && options.slipEnd === 'release' ? { slipEnd: 'release' as const } : {}) }
      : undefined;
    this.entryMarked = entry !== undefined || (tuning?.scope === 'stance') || calm !== undefined;
    // Step 3.6j (`turnFirst`): the controller's mode, only when asked; otherwise the constructors as they ship.
    this.turnFirstMode = options.turnFirst === 'aim' || options.turnFirst === 'on' ? options.turnFirst : undefined;
    // Step 3.6s (`slipAim`): the controller's own design, only when asked; otherwise the constructors as they ship.
    const slipAim: SlipAim | undefined = options.slipAim === 'loose' || options.slipAim === 'game' || options.slipAim === 'both' ? options.slipAim : undefined;
    // The water's balance beside today's (`waterPicture`), only when asked; otherwise the constructors as they ship.
    if (this.predictive && (options.waterPicture === 'on' || options.waterPicture === 'quick' || options.waterPicture === 'tall' || options.waterPicture === 'plan' || options.waterPicture === 'face')) {
      for (const [name, on] of Object.entries({ turnGains: turnWeights, pushAnkle: tuning, turnAim: entry, turnFirst: this.turnFirstMode, slipAim, slipShare: calm })) {
        if (on) throw new Error(`waterPicture: the balance has ${name} on`);
      }
      this.waterBalance = new WaterPictureController(weights, options.balance?.turn ?? 'tan', options.waterPicture, this.legDampShare);
      this.waterBalance.presses = this.press !== undefined;
      this.slowBoardBuilt = options.slowBoard === 'square' && options.waterPicture === 'face';
      this.waterBalance.squares = this.slowBoardBuilt;
    }
    this.predictor = this.waterBalance ? this.waterBalance
      : calm ? new PredictiveController(weights, options.balance?.turn ?? 'tan', turnWeights, tuning, entry, this.turnFirstMode, slipAim, calm)
      : slipAim ? new PredictiveController(weights, options.balance?.turn ?? 'tan', turnWeights, tuning, entry, this.turnFirstMode, slipAim)
      : this.turnFirstMode ? new PredictiveController(weights, options.balance?.turn ?? 'tan', turnWeights, tuning, entry, this.turnFirstMode)
      : entry ? new PredictiveController(weights, options.balance?.turn ?? 'tan', turnWeights, tuning, entry)
      : tuning ? new PredictiveController(weights, options.balance?.turn ?? 'tan', turnWeights, tuning)
      : new PredictiveController(weights, options.balance?.turn ?? 'tan', turnWeights);
    // Step 3.8g: the controller keeps its model, gains and clamps for `ahead` only with the key ahead or the read-out.
    if (this.edgeAheadSteps > 0 || WOBBLE.edgeReadout > 0) this.predictor.keepDesign = true;
    this.leanPace = options.balance?.leanRate ?? LEAN_IN_RATE;
    this.leanPaceStance = options.leanPace === 'stance';
    this.rateSense = options.balance?.rateSense ?? 'canal';
    this.twistStiffness = options.balance?.twist?.stiffness ?? TWIST_STIFFNESS;
    this.twistDamping = options.balance?.twist?.damping ?? TWIST_DAMPING;
    this.railCap = ((options.balance?.railCap ?? SCHEDULE_RAIL_CAP) * Math.PI) / 180;
    // Step 3.5i: `bodyBank: 'hip'` is the contact's missing term and NOTHING ELSE. It was built with a derived hip
    // drive beside it (`m g` N·m per metre of trigger) and **the measurement took the drive away**: on 90 Canyon
    // riders turning, the term alone took `tip` from 90 of 90 to 66 of 90 and the drive on top of it put the ride at
    // 0.917 s against the term's own 1.083 s. The gain stays reachable through `balance.hipCapture` for the probes.
    this.banksBody = options.bodyBank === 'hip';
    this.readsRoll = options.rollRead === 'board';
    this.readsAnkle = options.ankleRead === 'board';
    this.swingsOnBoard = options.swingAxis === 'board';
    this.readsBody = options.bodyRead === 'board';
    this.hipCapture = options.balance?.hipCapture ?? HIP_CAPTURE_GAIN;
    this.ankleRestRate = options.balance?.ankleRestRate ?? ANKLE_REST_RATE;
    this.anklePlumb = options.balance?.anklePlumb ?? ANKLE_PLUMB;
    this.windowed = this.capsLegs || this.newRider;
    this.stamps = options.snapStamp === 'on' && !this.agile;
    this.sprintArea = this.feathers ? SPRINT_PADDLE_AREA : SPRINT_PADDLE_AREA_BROADSIDE;
    this.partMasses = riderPartMasses(this.mass);
    this.partVolumes = riderPartVolumes(this.mass);
    this.partRadii = this.partVolumes.map((volume) => Math.cbrt((3 * volume) / (4 * Math.PI)));
    this.feet = stanceFeet(shape, this.stanceForward);
    const pose = riderPose(shape, this.posePhase(), this.stance, this.stanceForward);
    this.parts = pose.parts.slice();
    this.fromParts = pose.parts.slice();
    this.support = pose.support;
    const lying = postureCenter(riderPose(shape, 'prone', this.stance, this.stanceForward).parts, this.partMasses);
    this.proneHeight = lying.y - deckHeight(shape, lying.z);
    const ducks = (stance: StanceName) => {
      const press = duckPose(shape, 'duckPress', stance);
      const knee = duckPose(shape, 'duckKnee', stance);
      const prone = postureCenter(riderPose(shape, 'prone', stance, this.stanceForward).parts, this.partMasses);
      const pressed = postureCenter(press.parts, this.partMasses);
      const kneeling = postureCenter(knee.parts, this.partMasses);
      return {
        press: press.parts, knee: knee.parts, support: press.support,
        shiftPress: new Vector3(pressed.x - prone.x, pressed.y - prone.y, pressed.z - prone.z),
        shiftKnee: new Vector3(kneeling.x - pressed.x, kneeling.y - pressed.y, kneeling.z - pressed.z),
      };
    };
    this.ducks = { regular: ducks('regular'), goofy: ducks('goofy') };
  }

  /** +1 regular (left foot forward), −1 goofy. */
  /**
   * Standing on a planing board, the body banks on its ankles (the turn
   * redesign). Landing from a pop-up, and standing below planing, it is carried
   * upright over its stance, keeping the load clear of the feet's edges across
   * as along (LATERAL_FREEDOM), as before the bank.
   */
  private get banking(): boolean {
    return this.upright && this.phase === 'standing' && this.banked;
  }

  /** The board has stalled and the water supports most of the rider's weight.
   * The airborne lip contributes drag but no buoyancy. */
  get stalledAndAfloat(): boolean {
    return !this.planing && this.buoyancy.y > 0.5 * this.mass * WATER.gravity;
  }

  /**
   * The new surfer standing (`rider: 'new'`, step 3.1): the body is free along the board too, its speed along its
   * forward axis the ninth unknown of the board's solve (`StandingBody`). Step 3.2: free across as well with no drive
   * left (no roll drive, shifts or sway), balanced by `HumanBalance`. Landing and every other phase as before.
   */
  get freeBody(): boolean {
    return this.newRider && this.upright && this.phase === 'standing';
  }

  /**
   * The board's substeps while this rider stands (`BoardBody.step`): the old rider's 32 (`STANDING_SUBSTEPS`, for its
   * upright drive's one-substep lag, P4e's Mode A); the new surfer standing free, NEW_STANDING_SUBSTEPS (step 3.2: no
   * drive is left, so the fewest that pass its bars).
   */
  get standingSubsteps(): number | undefined {
    return this.freeBody || this.ownBody ? this.newSubsteps : undefined;
  }

  /** `lying: 'body'`: this ride has it. */
  get hasOwnBody(): boolean {
    return this.own !== undefined;
  }

  /** How long the body has moved with the board since the session's step began, s (`RideSession.step` sets it to 0): a body that comes off in the middle of one goes on for the rest. */
  ridden = 0;

  /** The body is its own now and only held to the board by force (`lying: 'body'`, every phase but standing). */
  get ownBody(): boolean {
    return this.own !== undefined && this.phase !== 'standing';
  }

  /** The standing contact's power is capped: A-lite (`legPower: 'cap'`), or the new surfer standing (its window only; rule 1 is its own). */
  get powerCapped(): boolean {
    return this.capsLegs || this.freeBody;
  }

  /** Snap held, 0–1 (the snap stance): standing only; it wins over the crouch, Compress and the trim. The rig gates Snap's arms on it. */
  get snapping(): number {
    return this.upright && this.phase === 'standing' && this.snap > 0 ? Math.min(1, this.snap) : 0;
  }

  /**
   * `snapLine: 'throw'`: whether the surfer can take a throw from a straight line: the bar out of the red (the drawn one's own line), the legs bent as in Crouch or deeper, and the board fast enough for them to come up again from the
   * throw's whole lean (`TurnForce.comesUp`, about 7.3 m/s through the water). `always` asks for the bar alone, and holds the shoulders of a surfer who stands taller than that on a board so fast.
   */
  private get fitToThrow(): boolean {
    return !this.attached || (this.balanceReserve >= FLOW_BRACE_FROM && (this.snapMove!.line === 'always' || (-this.leg.rest >= CROUCH_SHARE * CROUCH_DEPTH - ACROSS_BENT && this.fastToThrow)));
  }
  private get fastToThrow(): boolean { return (this.turnForce?.comesUp() ?? Infinity) >= this.snapMove!.its.lean; }

  /** `snapLine: 'always'`: whether Snap held on the next step does nothing by itself (`LineSnap.waits`): then the ride is the one without the button in what is decided before that step, too. */
  get snapWaits(): boolean {
    return this.snapMove instanceof LineSnap && this.snapMove.waits(this.toBeach, this.upSide);
  }

  /**
   * The Snap's button on this step, 0–1, after the other inputs. Without `snapMove` it is `snap`, which today's Snap rides. With it `snap` stays 0: once the turn is thrown the legs are asked down (`compressKept`),
   * and the stick's way up and down, which a stick thrown over picks up, moves no weight.
   */
  pressSnap(held: number, dt: number): void {
    const move = this.snapMove;
    if (!move) { this.snap = held; return; }
    this.snap = 0;
    move.step(dt, held, this.steer, this.bank.angle, this.phase === 'standing' && this.freeBody && (this.phaseDuration === 0 || this.phaseTime >= STAND_READY), this.upSide, this.toBeach, !move.asksFit || this.fitToThrow, this.playersDepth, move.asksFit && this.fastToThrow, this.turnForce?.speed);
    // Everything that reads the stick after this reads what the surfer hears of it (`LineSnap.hears`).
    this.steer = move.hears(this.steer);
    if (move.side !== 0) this.trim *= 1 - move.held;
  }

  /**
   * `snapMove`: the side of the stick, −1 or 1, on which a turn takes the nose up the wave; 0 until the board has been on a slope. Kept while the nose points steeply up or down it, off the slope and as long as a turn is thrown, and
   * changed only by a side read for UP_TIME: the crest or a chop under the board turns the slope over for a moment. `upRead`: the side read now, `upFor`: for how long, s.
   */
  private upSide = 0;
  private upRead = 0;
  private upFor = 0;
  /**
   * `snapLine`: whether the board points to the beach, within BEACH_WITHIN of the way the surfer's wave travels; changed only by a nose on the other side of that line for UP_TIME. The wave's way is felt from the same slopes as `upSide`, smoothed
   * over BEACH_TIME (`waveX`, `waveZ`, level), and kept on the level water in front of the wave; until a slope has told it the board counts as pointing there. `beachFor`: so long the nose has said the other thing, s.
   */
  private toBeach = true;
  private beachFor = 0;
  private waveX = 0;
  private waveZ = 0;
  private feelUpSide(dt: number, board: BoardBody, water: SurfWater): void {
    let read = 0;
    if (this.snapMove!.side === 0) {
      const { x, y, z } = board.centerOfMass, { slopeX, slopeZ, flowX, flowY, flowZ, outsideDomain } = water.sampleAt(x, y, z, this.sample), tilt = Math.hypot(slopeX, slopeZ);
      // The surface at one place rises as a wave comes and sinks as one goes: water that slopes and sinks is the back of the wave in front, and the surfer's own comes from the other side.
      const way = flowY - flowX * slopeX - flowZ * slopeZ < 0 ? -1 : 1;
      // The board's left, which a + stick leans to, against the water's way up.
      const left = this.scratch.set(1, 0, 0).applyQuaternion(board.orientation), across = left.x * slopeX + left.z * slopeZ;
      if (!outsideDomain && tilt >= UP_TILT && Math.abs(across) >= UP_SIDE * tilt * Math.hypot(left.x, left.z)) read = way * Math.sign(across);
      if (this.snapMove!.line && !outsideDomain && tilt >= UP_TILT) {
        const far = this.waveX === 0 && this.waveZ === 0 ? 1 : 1 - Math.exp(-dt / BEACH_TIME);
        this.waveX += (-way * slopeX / tilt - this.waveX) * far;
        this.waveZ += (-way * slopeZ / tilt - this.waveZ) * far;
      }
    }
    if (this.snapMove!.line) {
      const nose = this.scratch.set(0, 0, 1).applyQuaternion(board.orientation), { waveX, waveZ } = this, there = nose.x * waveX + nose.z * waveZ >= BEACH_WITHIN * Math.hypot(nose.x, nose.z) * Math.hypot(waveX, waveZ);
      this.beachFor = there === this.toBeach ? 0 : this.beachFor + dt;
      if (this.beachFor >= UP_TIME) { this.toBeach = there; this.beachFor = 0; }
    }
    this.upFor = read !== 0 && read === this.upRead ? this.upFor + dt : 0;
    this.upRead = read;
    if (this.upFor >= UP_TIME) this.upSide = read;
  }

  /** The Snap as the drawing is told of it, 0–1 (`SnapMove.shown`). */
  get snapShown(): number {
    return this.snapMove && this.upright && this.phase === 'standing' ? this.snapMove.shown : this.snapping;
  }

  /**
   * The crouch and Compress held on this step: the player's own, or with `comeUp` what keeps the legs folded on the way up (`comeUpStep`), or the Snap's fold (`snapMove`). `crouch` and `compress` stay what the player asks:
   * the Snap let go is no stance let go by hand, which would push the legs long (`turnForce`, `quickHands`).
   */
  private get crouchKept(): number {
    return this.comeHeld > 0 && this.comeBy === 'crouch' ? Math.max(this.crouch, this.comeHeld) : this.crouch;
  }
  private get compressKept(): number {
    const own = this.comeHeld > 0 && this.comeBy === 'compress' ? Math.max(this.compress, this.comeHeld) : this.compress;
    // `snapMove: 'wall'`: while that turn lasts its own legs count, not the Snap's fold.
    // `turnBack: 'long'`: the legs fold by themselves through the change of side.
    const folds = this.turnForce ? Math.max(own, this.turnForce.folded) : own;
    return this.wallTurn?.legs ?? (this.snapMove ? Math.max(folds, this.snapMove.fold) : folds);
  }

  /** How deep a stance the player's own hand holds, m: `crouch` and `compress` as they are asked, without what `comeUp`, Snap, a dip or a tube's cover make of them. */
  private get playersDepth(): number {
    const crouch = Math.max(0, Math.min(1, this.crouch));
    return CROUCH_DEPTH * Math.max(this.deepens ? manualCrouchShare(crouch, 0) : CROUCH_SHARE * crouch, Math.max(0, Math.min(1, this.compress)));
  }

  /** The crouch and Compress asked for, as the stance takes them: Snap held wins over both. */
  private get crouchAsked(): number {
    const snap = this.snapping;
    return snap > 0 ? this.crouchKept * (1 - snap) : this.crouchKept;
  }

  private get compressAsked(): number {
    const snap = this.snapping;
    // Step 3.8d (`turnDip`, a diagnostic): Compress let go while the dip's rise runs. Off, the clock is −1 and nothing changes.
    if (this.dipClock >= 0 && this.dipClock < TURN_DIP_RISE) return 0;
    // Step 3.8r (`reverseDip: 'up-pace'`, a diagnostic): Compress let go at the reversal. Off, the clock is −1.
    if (this.rdUp >= 0 && this.rdUp < TURN_DIP_RISE) return 0;
    return snap > 0 ? this.compressKept * (1 - snap) : this.compressKept;
  }

  /**
   * The crouch's depth as the legs take it this step, a share of CROUCH_DEPTH (`prepareLeg`, `compressHeld`). Step 3.5b's
   * deepen button (`deepen: 'on'`): the tuck's depth is reachable anywhere, and Compress does not fade it, so the crouch
   * key deepens whatever stance is held. Off, the tuck is a tube's clearance only, as it ships.
   */
  private get crouchShareAsked(): number {
    const crouch = this.crouchAsked;
    return this.deepens ? manualCrouchShare(crouch, 0)
      : this.covered ? manualCrouchShare(crouch, this.compressAsked) : CROUCH_SHARE * Math.max(0, Math.min(1, crouch));
  }

  /**
   * Compress is the stance held, for the pieces that run only in it: held without the crouch or, with
   * `bothHeld: 'deeper'`, at least as deep as the crouch held with it.
   */
  private get compressHeld(): boolean {
    if (!(this.compressKept > 0)) return false;
    return this.crouchKept <= 0 || (this.deeperCounts && Math.min(1, this.compressAsked) >= this.crouchShareAsked);
  }

  get stanceSign(): number {
    return this.stance === 'regular' ? 1 : -1;
  }

  /**
   * Start a pop-up from prone: the hands push the chest up, then the feet come
   * down onto the stance. It stands only if the board still carries the rider
   * then; otherwise the rider lies back down.
   */
  popUp(): boolean {
    if (!this.attached || this.phase !== 'prone' || this.climbing || this.duck.press > DUCK_BUSY) return false;
    this.beginTransition('push', PUSH_TIME);
    this.popUpTime = 0;
    Object.assign(this.popUpReport, { outcome: 'rising', duration: 0, landingPeak: 0, frontShare: 0, refusal: undefined });
    return true;
  }

  /**
   * Climb back on from the water (swim-back, 2026-10-29): before the board takes the rider (`BoardBody.attach`), the
   * transition into the prone posture starts from the swimmer's own parts, `parts` (world, x y z per part in
   * `RIDER_PARTS` order), over CLIMB_TIME, coming across before it rises. The phase is 'prone' throughout (the drawn
   * body follows the parts); climbing, it neither paddles, pops up nor shows the cue. The contact carries it as any
   * posture change: if it cannot hold the body (a wave, a board torn away), the rider lets go into the water again.
   */
  climbFrom(parts: ArrayLike<number>, board: BoardBody, rates?: ArrayLike<number>): void {
    this.beginTransition('prone', CLIMB_TIME);
    // Lying, the body turns with the board, from the step it is mounted (duck-drawn): its own turn was the one it had
    // when it last rode, before the fall or the dive, and the parts were drawn turned by it for the first step back on.
    this.orientation.copy(board.orientation);
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      board.toLocal(this.scratch.set(parts[i * 3], parts[i * 3 + 1], parts[i * 3 + 2]), this.scratch2);
      this.fromParts[i * 3] = this.scratch2.x;
      this.fromParts[i * 3 + 1] = this.scratch2.y;
      this.fromParts[i * 3 + 2] = this.scratch2.z;
    }
    this.climbing = true;
    if (this.own && rates) this.climbMoving(this.own, parts, rates);
  }

  /** Climbing back on from the water (`climbFrom`), until lying on the board. */
  get climbingOn(): boolean {
    return this.attached && this.climbing;
  }

  /** Lie back down from standing, when the player asks: the body goes back to the prone posture over RECOVER_TIME. */
  lieDown(board: BoardBody): boolean {
    if (!this.attached || this.phase !== 'standing') return false;
    this.beginTransition('recover', this.own ? lieDownTime(board.toLocal(this.position, this.scratch).y - this.base.y) : RECOVER_TIME, board);
    return true;
  }

  private posePhase(): PosePhase {
    return this.phase === 'recover' ? 'prone' : this.phase;
  }

  private beginTransition(phase: RiderPhase, duration: number, board?: BoardBody): void {
    if (this.own) {
      this.beginOwn(this.own, phase, duration, board);
      return;
    }
    this.fromParts.set(this.parts);
    // The new support's centre is where the centre of pressure is expected until the contact says otherwise.
    const { support } = riderPose(this.shape, phase === 'recover' ? 'prone' : phase, this.stance, this.stanceForward);
    this.desiredCop.x = this.smoothedCop.x = (support.xMin + support.xMax) / 2;
    this.desiredCop.z = this.smoothedCop.z = (support.zMin + support.zMax) / 2;
    // Changing between lying rigid and standing upright, restate where the parts
    // start in the new frame so none of them moves.
    const upright = phase === 'landing' || phase === 'standing';
    if (board && this.upright && !upright) {
      // Leaving the leg, the body starts from where it is along it, not from the posture's place.
      for (let i = 0; i < RIDER_PARTS.length; i += 1) this.fromParts[i * 3 + 1] += this.leg.extension;
    }
    if (board && upright !== this.upright) this.remap(this.fromParts, upright, board);
    if (upright && !this.upright) this.legFresh = true;
    // The balance shift (and the arms' give) is folded into where the transition starts.
    this.balance.set(0, 0, 0);
    this.balanceRate.set(0, 0, 0);
    this.armsGive = 0;
    this.armsGiveRate = 0;
    this.phase = phase;
    this.phaseTime = 0;
    this.phaseStep = 0;
    this.riseDeep = 0;
    this.risePath.reset();
    this.phaseDuration = duration;
    this.climbing = false;
  }

  /** Advance the phase clock; at a phase's end, move on (or check whether the rider can stand). */
  private advancePhase(h: number, board: BoardBody, water: SurfWater): void {
    if (this.popUpReport.outcome === 'rising') this.popUpTime += h;
    if (this.phaseDuration === 0) return;
    const before = this.phaseTime;
    this.phaseTime += h;
    this.phaseStep = this.phaseTime - before;
    if (this.phaseTime < this.phaseDuration && !(this.own?.rising && this.phase === 'landing' && this.phaseTime + PUSH_TIME >= HANDS_FREE.after && this.overFeet(this.own, board))) return;
    const ended = this.phase;
    this.phaseDuration = 0;
    if (ended === 'push') {
      const over = this.phaseTime - PUSH_TIME;
      this.beginTransition('landing', LANDING_TIME, board);
      // One path goes on through it (`wayAt`), at its own time.
      if (this.own?.rising) this.phaseTime = Math.max(0, over);
    } else if (ended === 'landing') {
      // The rider stands whatever the board can carry (the playtest: laid back down on its own, it seemed a
      // fault); a stand without support is noted, and the physics decides what follows.
      this.popUpReport.refusal = this.standRefusal(board, water);
      this.beginTransition('standing', this.riseTime, board);
      this.popUpReport.outcome = 'stood';
      this.popUpReport.duration = this.popUpTime;
    } else if (ended === 'recover') {
      this.fromParts.set(this.parts);
      this.phase = 'prone';
    } else if (ended === 'prone') {
      // On the board after a climb.
      this.fromParts.set(this.parts);
      this.climbing = false;
    }
  }

  /**
   * Board-frame part positions as placed in one frame, restated for the other so
   * their world positions stay put: rigid places a part at the board transform
   * of its position, upright at the stance point plus its offset turned by the
   * heading.
   */
  private remap(parts: Float64Array, toUpright: boolean, board: BoardBody): void {
    this.frame(board);
    // Entering upright uses the destination's current heading. While lying down,
    // bodyFrame can still be identity or an older mount's frame. Leaving upright
    // uses its actual body frame, including bank, to preserve the world points.
    const inverseFrame = this.spin.copy(toUpright ? this.heading : this.bodyFrame).invert();
    const baseWorld = board.toWorld(this.base, this.baseWorld);
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      const part = this.localScratch.set(parts[i * 3], parts[i * 3 + 1], parts[i * 3 + 2]);
      let world: Vector3;
      if (toUpright) {
        world = board.toWorld(part, this.scratch);
        part.subVectors(world, baseWorld).applyQuaternion(inverseFrame).add(this.base);
      } else {
        world = this.scratch.subVectors(part, this.base).applyQuaternion(this.bodyFrame).add(baseWorld);
        board.toLocal(world, part);
      }
      parts[i * 3] = part.x;
      parts[i * 3 + 1] = part.y;
      parts[i * 3 + 2] = part.z;
    }
  }

  /** Both feet down on a deck that is not sinking away, with the load between them lately; otherwise, why not. */
  private standRefusal(board: BoardBody, water: SurfWater): StandRefusal | undefined {
    const strained = this.limitTime.flight + this.limitTime.tip + this.limitTime.slip + this.limitTime.impact;
    if (!this.inContact || strained > STAND_STRAIN) return 'strained';
    // Sinking means moving into the water surface, not just downhill along a face.
    const centre = water.sampleAt(board.position.x, board.position.y, board.position.z, this.sample);
    if (centre.outsideDomain || !centre.wet) return 'no water';
    const norm = Math.hypot(centre.slopeX, 1, centre.slopeZ);
    const into = -((board.velocity.x - centre.flowX) * -centre.slopeX + (board.velocity.y - centre.flowY) + (board.velocity.z - centre.flowZ) * -centre.slopeZ) / norm;
    if (into > SINK_RATE) return 'sinking';
    for (const z of [this.feet.rear, this.feet.front]) {
      board.toWorld(this.localScratch.set(0, deckHeight(this.shape, z), z), this.footWorld);
      const sample = water.sampleAt(this.footWorld.x, this.footWorld.y, this.footWorld.z, this.sample);
      if (sample.outsideDomain) return 'no water';
      // A foot in the curl's water, with air beneath it, is struck by the lip, not sunk (the advisor's ruling 4).
      if (sample.waterFloorY === undefined && sample.surfaceY - this.footWorld.y > FEET_DEPTH) return 'feet under water';
    }
    return undefined;
  }

  /** Put the rider in its posture on the board, moving with it. */
  mount(board: BoardBody): void {
    this.duck.press = 0;
    this.duck.knee = 0;
    this.duck.held = 0;
    this.pressTrack.reset();
    this.kneeTrack.reset();
    this.sprint = 0;
    this.paddleSprintShare = 0;
    this.releasedLine = undefined;
    this.strokeRoll = 0;
    this.waterCalm = 1;
    this.balance.set(0, 0, 0);
    this.balanceRate.set(0, 0, 0);
    this.armsGive = 0;
    this.armsGiveRate = 0;
    // A new mount starts from the neutral stance, whatever the body was doing before (a relaunch mid-carve).
    this.lean.set(0, 0, 0);
    this.leanRate.set(0, 0, 0);
    // `standRise: 'gentle'`: no transition left over from a ride that ended in the middle of one. A climb on from the water has just set its own (`climbFrom`).
    this.riseDeep = 0;
    this.risePath.reset();
    if (this.riseGentle && !this.climbing) {
      this.phaseTime = 0;
      this.phaseStep = 0;
      this.phaseDuration = 0;
    }
    this.updatePosture();
    this.desiredCop.x = (this.support.xMin + this.support.xMax) / 2;
    this.desiredCop.z = (this.support.zMin + this.support.zMax) / 2;
    this.smoothedCop.x = this.desiredCop.x;
    this.smoothedCop.z = this.desiredCop.z;
    this.updateInertia(board);
    this.flex = 0;
    this.flexRate = 0;
    this.bank.angle = 0;
    this.bank.rate = 0;
    this.bankSpeed = 0;
    this.bankSpeedAfter = 0;
    this.bankReference = 0;
    this.planing = false;
    this.banked = false;
    this.ankleRest = 0;
    this.railAhead = 0;
    this.waterUp.set(0, 1, 0);
    this.waterFlow.x = 0;
    this.waterFlow.z = 0;
    this.covered = false;
    this.ankleTorque = 0;
    this.swingTorque = 0;
    this.swing.angle = 0;
    this.swing.rate = 0;
    this.resetTwist();
    // The new surfer: nothing felt yet, and (standing) the body square to the deck (`frame`), in pitch and, on a planing
    // board, across too: as a body balances on a board sliding freely down its face, where the felt vertical is the
    // face's normal. Square in pitch alone, plumb across (step 3.1), a start across a face had its bank run uphill.
    if (this.newRider) {
      this.standingBody.reset();
      this.human.reset();
      this.kneeRelease?.reset();
      this.yawCoupled = false;
      this.resetBalance();
      this.pairFresh = true;
      this.swingLagged = 0;
      this.heldDepth = 0;
      this.frictionUsed = 0;
      this.kneeUsed = 0;
      if (this.upright && this.phase === 'standing' && board.velocity.length() > PLANING_SPEED) {
        this.planing = true;
        this.banked = true;
      } else if (this.mountDeck && this.upright && this.phase === 'standing') {
        // Step 3.4e (`mountAgree: 'deck'`): the body square to the deck at the mount whatever the entry speed. Only
        // `banked` — the body's placement — is set; `planing` stays the board's own speed test, because the board is
        // not planing and `planingStep` would flip a mounted `true` back on the next frame anyway.
        this.banked = true;
      }
    }
    this.frame(board, false);
    this.mountPosture = undefined;
    this.position.copy(this.target);
    this.velocity.copy(this.drive.set(0, 0, 0)).add(board.velocityAt(this.target, this.scratch2));
    this.angularVelocity.copy(this.upright ? this.scratch.set(0, board.angularVelocity.y, 0) : board.angularVelocity);
    if (this.own) this.mountOwn(this.own, board);
    this.attached = true;
    this.separation = undefined;
    this.limit = 'none';
    for (const limit of Object.keys(this.limitTime) as (keyof typeof this.limitTime)[]) this.limitTime[limit] = 0;
    this.inContact = true;
    this.flightTime = 0;
    this.postureError = 0;
    this.work.gravity = 0;
    this.work.water = 0;
    this.work.contact = 0;
    this.work.lip = 0;
    this.work.assist = 0;
    this.work.carry = 0;
    this.work.leanOut = 0;
    this.work.legDrive = 0;
    if (this.windowed) this.resetPower();
    this.driveUsed = 0;
    this.driveSide = 0;
    this.driveForce.set(0, 0, 0);
    this.crossSide = 0;
    this.crossed = true;
    this.struckBy.clear();
    this.lastLipImpulse.set(0, 0, 0);
    this.sway.set(0, 0, 0);
    this.swayRate.set(0, 0, 0);
    this.legFresh = true;
    this.leg.extension = 0;
    this.leg.rate = 0;
    this.leg.rest = 0;
    this.restRate = 0;
    this.quickHands?.clear();
    this.turnForce?.clear();
    this.snapMove?.clear();
    this.wallTurn?.clear();
    this.upSide = this.upRead = this.upFor = 0;
    this.toBeach = true;
    this.beachFor = this.waveX = this.waveZ = 0;
    this.quickLean = 0;
    this.quickSpeed = 0;
    this.beyond = 0;
    this.extending = false;
    this.tall = 0;
    this.tallReached = false;
    this.tallFrom = false;
    this.fromCompress = false;
    this.fromFlex = false;
    this.snapDriveSide = 0;
    this.snapDriven = 0;
    this.legRateAfter = 0;
    this.balanceMargin = 1;
    this.rawMargin = 1;
    this.feetLoad = 0;
    this.endComeUp();
    this.comeTop = 0;
    this.comeAsked = 0;
    this.comeBy = 'compress';
    this.endPress();
    // Step 3.5g: a new mount starts with the arms at rest and no rail chosen (drawing only).
    resetArmCarriage(this.carriage);
    // Step 3.6z: no reactions and no planner's plan carried over (drawing only, and the planner's latch).
    resetReactions(this.reactionState);
    this.flowLean = 0;
    this.flowFull = 0;
    this.flowTilt = 0;
    this.flowPressed = false;
    if (this.flowOwned) this.plannedTurn = undefined;
    this.flowOwned = false;
    this.planChosen = undefined;
    this.fallTest = undefined;
    this.contact.weight = Number.NaN;
    this.standingLine = undefined;
    this.standingHold = 0;
    this.standingLineError = Number.NaN;
    this.markParts();
  }

  /**
   * How far the rider is from letting go, for the balance meter (plan P8).
   * Standing, it is the leg's balance margin (P9): how near the feet's pressure is
   * to their edges and their grip. The body's sway off its stance, which P8 read,
   * barely moved while the feet were close to tipping. Otherwise 1 in the
   * posture, 0 when the posture error reaches RECOVERABLE_ERROR, the separation
   * threshold in `endStep`.
   */
  get balanceReserve(): number {
    // The new surfer standing (step 3.2, design §6): the least of the capture point's margin, the grip left and the knees' strength left.
    if (this.freeBody) {
      let today = Math.max(0, Math.min(this.human.state.margin, 1 - this.frictionUsed, 1 - this.kneeUsed));
      // `turnForce`: in a turn the bar says how near the lean is to the deepest one a board of that speed brings up again.
      if (this.turnForce && this.phase === 'standing') today = this.turnForce.bar(today);
      // Step 3.6z Part A2 (`flows: 'three'`, Vicente's "Yes, show it"): every test `endStep` can end a standing ride with,
      // each scaled to 0 exactly where its test fires (`flowMargins`). The bar only: nothing in the physics reads it but `snapLine: 'throw' | 'always'`.
      return this.flows ? Math.min(today, this.flowMargins.posture, this.flowMargins.flight) : today;
    }
    if (this.upright) return this.balanceMargin;
    return Math.max(0, 1 - this.postureError / RECOVERABLE_ERROR);
  }

  /**
   * **Which of the reserve's three limits is nearest, and the three themselves** (step 3.2v). `balanceReserve` above
   * returns their minimum and the game then throws away which one it was — so the balance meter can say how close the
   * rider is to going down and nothing at all about *why*, and neither the owner nor a probe could see it.
   *
   * - `margin` — the capture point's own margin: the weight's line past the feet, over the edge plus whatever the hip
   *   swing can still catch. **`limit: 'margin'` is the only one of the three that can actually end a ride**: the fall
   *   test standing free is `human.fallen`, which is the capture point alone (`endStep`). The other two narrow the
   *   meter and re-label the separation; they never trip it.
   * - `grip` — 1 − the feet's grip used against the push across the deck (`FOOT_FRICTION` times their load).
   * - `knee` — 1 − the knees' strength used under the load (`kneeStrength` at this leg length).
   *
   * `across` says the weight left the feet **across** the board rather than along it, and `past` how far past the
   * edge the capture point is, m, so a fall can be named by the shape the rider sees. Measured over 12 runs in trim
   * with the stick untouched and 18 in the owner's acceptance turn, `margin` bound in **every** one and `across` was
   * true in every one, with the grip 0.86–0.91 left (`../../docs/research/new-rider/3.2/README.md` Part 20).
   *
   * Lying down and for the old rider the reserve is a single number with no three terms behind it, so `limit` is
   * `'posture'` and the three read the reserve itself.
   */
  /**
   * **Step 3.6z Part A2** (`flows: 'three'`): the margins of `endStep`'s other tests, each 0 exactly where it ends a
   * standing ride (:`endStep`'s four tests, README Part A2):
   * - `flight`: `1 − flightTime / MAX_FLIGHT` (the feet off the deck too long: `'lost board'`);
   * - `posture`: the posture backstop (it fires past RECOVERABLE_ERROR while a contact limit binds) and the sway's test
   *   (the new surfer's zero sway never trips it): the least of `1 − max(postureError, |sway|) / RECOVERABLE_ERROR` and
   *   the deck's tilt room, `(90° − tilt) / FLOW_TILT_BAND` within 0–1. The posture error alone cannot warn: 3.6z's
   *   substep probe saw it go from 0.004 to 0.328 m in one 1 ms substep, as the board's roll crossed 90° and the
   *   posture target (built on the deck) jumped 0.56 m (README Part A2).
   * The capture point's own margin, the grip and the knees are `balanceLimits`' three, as today.
   */
  private get flowMargins(): { posture: number; flight: number } {
    const sway = this.upright ? Math.hypot(this.sway.x, this.sway.z) : 0;
    return {
      posture: Math.max(0, Math.min(1 - Math.max(this.postureError, sway) / RECOVERABLE_ERROR, (Math.PI / 2 - this.flowTilt) / FLOW_TILT_BAND)),
      flight: Math.max(0, 1 - this.flightTime / MAX_FLIGHT),
    };
  }

  get balanceLimits(): { limit: 'margin' | 'grip' | 'knee' | 'posture' | 'flight'; margin: number; grip: number; knee: number; posture?: number; flight?: number; across: boolean; past: number; toward?: 'left' | 'right' | 'nose' | 'tail' } {
    if (!this.freeBody) {
      const reserve = this.balanceReserve;
      return { limit: 'posture', margin: reserve, grip: reserve, knee: reserve, across: false, past: 0 };
    }
    const state = this.human.state;
    const margin = Math.max(0, state.margin);
    const grip = Math.max(0, 1 - this.frictionUsed);
    const knee = Math.max(0, 1 - this.kneeUsed);
    const limit = margin <= grip && margin <= knee ? 'margin' : grip <= knee ? 'grip' : 'knee';
    const across = state.past > 0 && Math.abs(state.pastAcross) >= state.past;
    if (this.flows) {
      // Step 3.6z Part A2: the two further margins, and the least of all five named.
      const { posture, flight } = this.flowMargins;
      const least = Math.min(margin, grip, knee);
      const named = posture < least && posture <= flight ? 'posture' : flight < least && flight < posture ? 'flight' : limit;
      return { limit: named, margin, grip, knee, posture, flight, across, past: state.past, toward: state.toward };
    }
    return { limit, margin, grip, knee, across, past: state.past, toward: state.toward };
  }

  kineticEnergy(): number {
    const linear = 0.5 * this.mass * this.velocity.lengthSq();
    if (this.upright && !this.ownBody) return linear;
    const w = this.angularVelocity;
    const I = this.worldInertia;
    return linear + 0.5 * (w.x * (I[0] * w.x + I[1] * w.y + I[2] * w.z) + w.y * (I[3] * w.x + I[4] * w.y + I[5] * w.z) + w.z * (I[6] * w.x + I[7] * w.y + I[8] * w.z));
  }

  /**
   * The state a fall body starts from when the rider lets go: its centre of
   * mass and velocity, a body frame whose up is the head's direction (along
   * the board lying down, the rider's up standing), spinning with the rider,
   * and, given room for them, its own parts' centres in the world (the phase 5
   * physics plan, item 2.10: the fall starts from the rider's pose).
   */
  handoffState(out: { center: Vector3; orientation: Quaternion; velocity: Vector3; angularVelocity: Vector3; parts?: Float64Array; rates?: Float64Array; ownRates?: boolean }): typeof out {
    out.center.copy(this.position);
    out.velocity.copy(this.velocity);
    out.angularVelocity.copy(this.angularVelocity);
    out.orientation.copy(this.orientation);
    if (!this.upright) out.orientation.multiply(this.spin.setFromAxisAngle(X, Math.PI / 2));
    if (out.parts) {
      for (let i = 0; i < RIDER_PARTS.length; i += 1) this.partPosition(i, this.scratch).toArray(out.parts, i * 3);
      // `lying: 'body'`: lying or getting up, each part goes on as it was moving, in the middle of a movement too. Off their feet surfers fall as without it.
      out.ownRates = this.ownBody;
      if (out.ownRates) {
        out.rates ??= new Float64Array(RIDER_PARTS.length * 3);
        for (let i = 0; i < RIDER_PARTS.length; i += 1) this.partSpeed(i, this.scratch).toArray(out.rates, i * 3);
      }
    }
    return out;
  }

  /** Let go of the board now (a retry, or a fall forced from outside). */
  release(cause: RiderSeparation = 'balance'): void {
    if (this.attached) this.separate(cause);
  }

  /**
   * Where the drawn body puts each of the seven points: the trunk parts at their
   * centres, the hands and feet at their tips (the hands in their stroke or on
   * the rails, the feet on the deck while standing).
   */
  renderPoint(index: number, board: BoardBody, out: Vector3): Vector3 {
    const point = this.renderPointShipped(index, board, out);
    if (this.own?.rising && (index === 3 || index === 4) && this.phase === 'standing' && this.phaseDuration > 0) {
      const back = (this.handClock(this.own) - HANDS_RISE.hang) / HANDS_RISE.over;
      if (back < 1) {
        const there = this.fpArm.copy(point);
        return this.risingHand(this.own, index === 3 ? 0 : 1, board, point).lerp(there, minimumJerk(Math.max(0, back)));
      }
    }
    // Step 3.9o (`frontPump`): the hands swing with a pump, drawn only. Off (or idle), the point as it ships.
    if (!this.fpOn || this.fpClock < 0 || (index !== 3 && index !== 4) || this.phase !== 'standing' || this.climbing) return point;
    if (this.handSide !== 0 && (index === 3) === (this.handSide > 0)) return point;
    const lead = (index === 3) === (this.stance === 'regular');
    // The arms take turns: the first pump swings the lead hand forward, the next the back hand.
    const forward = lead === (this.fpCount % 2 === 1);
    const swing = (this.fpLegs ? frontPumpSwing((this.fpClock * FRONT_PUMP_TIME) / this.fpPeriod) : frontPumpSwing(this.fpClock)) * FRONT_PUMP_ARM_REACH;
    point.addScaledVector(this.fpArm.set(0, 0, 1).applyQuaternion(board.orientation), forward ? swing : -FRONT_PUMP_ARM_BACK * swing);
    if (forward) point.addScaledVector(this.fpArm.set(0, 1, 0).applyQuaternion(board.orientation), (swing / FRONT_PUMP_ARM_REACH) * FRONT_PUMP_ARM_LIFT);
    return point;
  }

  /** The drawn body's points as they ship (`renderPoint` adds the front pump's swing on top, step 3.9o). */
  /** Where a lying surfer's hand is drawn, board-local: on its stroke, on the rail in the duck-dive, or beside the chest. Returns `this.localScratch`. */
  private proneHand(side: 0 | 1, index: number, out: Vector3): Vector3 {
    const stroking = (this.paddle || this.sweeping) && this.strokeEffort(side) > 0;
    // Ducking, the hands hold the rails where the arms reach; otherwise beside the chest.
    const reach = this.duck.press > DUCK_BUSY ? this.parts[index * 3 + 2] + 0.15 * this.duck.press : this.parts[1 * 3 + 2];
    const z = stroking ? this.handLocal(side, out) : out.set(0, 0, reach).z;
    if (!stroking) out.set((side === 0 ? 1 : -1) * (this.halfWidth(z) + 0.02), deckHeight(this.shape, z) + 0.02, z);
    return out;
  }

  /**
   * `lying: 'body'`, getting up: the hand goes from where its stroke left it to the rail by the lower ribs (HANDS_RISE.down s), stays there while it carries
   * and then hangs free ahead of the knees; from there it goes to the stance's own place (`renderPoint`).
   */
  private risingHand(own: LyingBody, side: 0 | 1, board: BoardBody, out: Vector3): Vector3 {
    const t = own.riseTime;
    const z = HANDS_RISE.at;
    const rail = this.localScratch.set((side === 0 ? 1 : -1) * (this.halfWidth(z) - 0.02), deckHeight(this.shape, z), z);
    const from = side === 0 ? own.handLeft : own.handRight;
    if (t < HANDS_RISE.down) rail.lerp(from, 1 - minimumJerk(t / HANDS_RISE.down));
    board.toWorld(rail, out);
    const off = this.handClock(own) / HANDS_RISE.leave;
    if (!(off > 0)) return out;
    const chest = this.partPosition(1, this.partArm);
    const hang = this.localScratch.set((side === 0 ? 1 : -1) * HANDS_RISE.side, -HANDS_RISE.below, HANDS_RISE.ahead).applyQuaternion(this.orientation).add(chest);
    return out.lerp(hang, minimumJerk(Math.min(1, off)));
  }

  /** Getting up: how long ago the hands left the deck, s; 0 while they are on it. */
  private handClock(own: LyingBody): number {
    if (this.phase !== 'standing') return own.riseTime > own.letGo ? own.riseTime - own.letGo : 0;
    return own.riseTime - (own.letGo <= own.riseTime ? own.letGo : own.riseTime) + this.phaseTime;
  }

  private renderPointShipped(index: number, board: BoardBody, out: Vector3): Vector3 {
    if (index < 3) return this.turned(this.swung(index, this.partPosition(index, out), SWING_DRAWN_CHEST));
    const upright = this.phase === 'landing' || this.phase === 'standing';
    if (index === 3 || index === 4) {
      const side = index === 3 ? 0 : 1;
      if (this.climbing) {
        // Climbing on: the hands go from where the swimmer's arms were to the rails beside the chest (within the board's
        // length) over the climb's first CLIMB_HANDS, then hold them there.
        const z = Math.max(-this.shape.length / 2 + 0.05, Math.min(this.shape.length / 2 - 0.05, this.parts[1 * 3 + 2]));
        const rail = board.toWorld(this.localScratch.set((side === 0 ? 1 : -1) * this.halfWidth(z), deckHeight(this.shape, z), z), this.handRail);
        const reach = minimumJerk(Math.min(1, this.phaseTime / (CLIMB_HANDS * this.phaseDuration)));
        return this.partPosition(index, out).lerp(rail, reach);
      }
      if (this.phase === 'prone') return board.toWorld(this.proneHand(side, index, this.localScratch), out);
      if (this.own?.rising && (this.phase === 'push' || this.phase === 'landing')) return this.risingHand(this.own, side, board, out);
      if (this.phase === 'push') {
        const z = this.parts[1 * 3 + 2];
        return board.toWorld(this.localScratch.set((side === 0 ? 1 : -1) * this.halfWidth(z), deckHeight(this.shape, z), z), out);
      }
      // The hand in the face, or arms held out from the shoulders.
      if (this.handSide !== 0 && (index === 3) === (this.handSide > 0)) return out.copy(this.handPoint);
      this.partPosition(index, out);
      const spread = upright ? ARM_SPREAD + ARM_ALARM * (1 - this.balanceMargin) : ARM_SPREAD;
      // Step 3.5g (`armCarry`, rows 4, 5 and 15): the arm carriage's own height, spread and across, **added on top of
      // the shipped alarm spread, which is left exactly as it is** - the balance alarm does not gate the carriage, and
      // `armCarriage.ts` has the measurement that decided that (this rider's margin sits near a half through a turn,
      // so a margin-gated carriage would have been 7-13 % present in a median turn frame). **Drawing only**: the arm
      // PART has not moved, so the CoM, the inertias and every force are exactly what they were.
      // Step 3.6z (`flows`, his flow 3): the reactions, drawn only. The carriage as `armCarry`'s, driven by the plan's asked
      // lean; the arms' alarm read from the judge's reserve (`brace`) in place of the old rider's margin; and the lead
      // hand toward the water's plane under the chest, on the side the body leans over, as far as the arm reaches.
      if (this.flows && this.phase === 'standing') {
        const r = this.reactionState;
        const lead = (index === 3) === (this.stance === 'regular');
        const place = armCarriagePlace(r.carriage, lead, this.armPlace);
        out.add(this.scratch2.copy(out).sub(this.partPosition(1, this.target)).multiplyScalar(ARM_SPREAD + ARM_ALARM * r.brace + place.out - ARM_SPREAD));
        out.addScaledVector(this.armUp.set(0, 1, 0).applyQuaternion(board.orientation), place.lift);
        out.addScaledVector(this.armAcross.set(1, 0, 0).applyQuaternion(board.orientation), place.across);
        this.turned(this.swung(index, out, SWING_DRAWN_CHEST));
        if (lead && r.touch > 0 && r.touchSide !== 0) {
          // The water beside the inside rail: the chest's foot on the water's plane, moved outboard to FLOW_RAIL_CLEAR past
          // the rail if it is not already there, and no further from the chest than the arm reaches.
          const chest = this.partPosition(1, this.handReach);
          const off = this.scratch2.subVectors(chest, board.position);
          const height = off.dot(this.waterUp);
          const side = this.armAcross.set(r.touchSide, 0, 0).applyQuaternion(board.orientation);
          side.addScaledVector(this.waterUp, -side.dot(this.waterUp)).normalize();
          const across = off.addScaledVector(this.waterUp, -height).dot(side);
          const short = Math.max(0, this.halfWidth(this.parts[1 * 3 + 2]) + FLOW_RAIL_CLEAR - across);
          const target = this.armUp.copy(chest).addScaledVector(this.waterUp, -Math.max(0, height)).addScaledVector(side, short);
          const reach = target.sub(chest);
          if (reach.length() > FLOW_ARM_REACH) reach.setLength(FLOW_ARM_REACH);
          out.lerp(reach.add(chest), Math.min(1, r.touch));
        }
        return out;
      }
      if (this.armCarry && this.phase === 'standing') {
        const lead = (index === 3) === (this.stance === 'regular');
        const place = armCarriagePlace(this.carriage, lead, this.armPlace);
        out.add(this.scratch2.copy(out).sub(this.partPosition(1, this.target)).multiplyScalar(spread + place.out - ARM_SPREAD));
        out.addScaledVector(this.armUp.set(0, 1, 0).applyQuaternion(board.orientation), place.lift);
        // `place.across` is already SIGNED in the board's own frame (the carriage's reach carries the rail in its
        // sign), so it is added as it stands. It used to be a magnitude times a latched ±1 rail, which teleported the
        // lead hand 0.44 m across the board in one substep when the stick changed sign with the reach still out.
        out.addScaledVector(this.armAcross.set(1, 0, 0).applyQuaternion(board.orientation), place.across);
        return this.turned(this.swung(index, out, SWING_DRAWN_CHEST));
      }
      out.add(this.scratch2.copy(out).sub(this.partPosition(1, this.target)).multiplyScalar(spread));
      return this.turned(this.swung(index, out, SWING_DRAWN_CHEST));
    }
    if (upright) {
      const front = (index === 5) === (this.stance === 'regular');
      const z = front ? this.feet.front : this.feet.rear;
      return board.toWorld(this.localScratch.set(0, deckHeight(this.shape, z), z), out);
    }
    // Ducking, the back leg's knee is on the tail: its foot lies on the deck behind it (the wipeout spec),
    // blended in from the trailing leg as the knee lands.
    const back = this.stance === 'regular' ? 6 : 5;
    if (index === back && this.phase === 'prone' && this.duck.knee > DUCK_BUSY) {
      const footZ = Math.max(-this.shape.length / 2 + 0.02, this.parts[index * 3 + 2] - 0.55);
      board.toWorld(this.footWorld.set(this.parts[index * 3], deckHeight(this.shape, footZ) + 0.04, footZ), this.footWorld);
      this.partPosition(index, out);
      out.add(this.scratch2.copy(out).sub(this.partPosition(0, this.target)).multiplyScalar(0.9));
      return out.lerp(this.footWorld, Math.min(1, this.duck.knee));
    }
    // Legs lying along the board: from the hips through the leg's centre to the feet.
    this.partPosition(index, out);
    return out.add(this.scratch2.copy(out).sub(this.partPosition(0, this.target)).multiplyScalar(0.9));
  }

  /**
   * A drawn point of the upper body turned with the swing: about the forward axis
   * through the pelvis by `share` of it (standing only; the swing is 0 otherwise).
   */
  private swung(index: number, out: Vector3, share: number): Vector3 {
    if (index === 0 || this.phase !== 'standing' || this.swing.angle === 0) return out;
    const pelvis = this.partPosition(0, this.swingPivot);
    // The new surfer: about the body's own forward axis, which pitches with it.
    this.swingTurn.setFromAxisAngle(this.swingAxis.set(0, 0, 1).applyQuaternion(this.freeBody ? this.bodyFrame : this.heading), share * this.swing.angle);
    return out.sub(pelvis).applyQuaternion(this.swingTurn).add(pelvis);
  }

  /**
   * Agile: a drawn point of the body above the feet turned as the hips and the trunk are (`hip`, `trunk`): about the
   * body's up and its side axis, through the pelvis (the hips turn on the legs; the trunk pitches from them).
   */
  private turned(out: Vector3): Vector3 {
    if (!this.agile || this.phase !== 'standing' || (this.hip.angle === 0 && this.trunk.angle === 0)) return out;
    const pelvis = this.partPosition(0, this.swingPivot);
    this.swingTurn.setFromAxisAngle(this.trunkAxis, this.trunk.angle);
    out.sub(pelvis).applyQuaternion(this.swingTurn);
    this.swingTurn.setFromAxisAngle(this.hipAxis, this.hip.angle);
    return out.applyQuaternion(this.swingTurn).add(pelvis);
  }

  /** Agile: the torques on the hips (about the body's up) and the trunk (about the body's side axis) the latest substep, N·m; the feet's forces in `limbs` are their reaction on the board. */
  get legTorques(): { hip: number; trunk: number } {
    return { hip: this.hipTorque, trunk: this.trunkTorque };
  }

  /** The upper body's turn against the board as the rig draws it, rad: the twist, and with the agile legs the hips' turn. */
  get drawnTwist(): number {
    return this.agile ? this.twist.angle + this.hip.angle : this.twist.angle;
  }

  private halfWidth(z: number): number {
    return this.shape.curves.width(Math.min(1, Math.max(0, z / this.shape.length + 0.5))) / 2;
  }

  /**
   * A paddling hand's place in the board frame (into `out`) at this point of its
   * stroke: pulling under water from reach to hip, or swinging forward above it.
   * Returns the hand's speed along the board while pulling (0 in recovery).
   */
  private handLocal(side: number, out: Vector3): number {
    const phase = this.armPhase(side);
    let z: number;
    let height: number;
    let swing = 0;
    let along = 0;
    const pull = this.pullShare;
    if (phase < pull) {
      const s = phase / pull;
      z = REACH + ((HIP - REACH) * (1 - Math.cos(Math.PI * s))) / 2;
      height = -this.handDepth;
      swing = SWEEP_FAST_WIDE * this.sweepEase * Math.sin(Math.PI * s);
      along = ((HIP - REACH) * Math.PI * Math.sin(Math.PI * s)) / (2 * pull * this.strokeCycle);
    } else {
      // Out of the water at the hip, over it and out, and back in at the reach, rising and settling with no speed at
      // either end, so the drawn hand neither jumps nor jerks (the riding-body plan, step 8).
      const s = (phase - pull) / (1 - pull);
      z = HIP + ((REACH - HIP) * (1 - Math.cos(Math.PI * s))) / 2;
      const arc = (1 - Math.cos(2 * Math.PI * s)) / 2;
      height = -this.handDepth + (this.handDepth + RECOVERY_HEIGHT * (1 - (1 - SWEEP_FAST_LOW) * this.sweepEase)) * arc;
      swing = RECOVERY_SWING * arc;
    }
    const own = this.ownStroke;
    if (own > 0) {
      const { reach, hip, depth, wide } = STROKE;
      const wet = phase < pull;
      const s = wet ? phase / pull : (phase - pull) / (1 - pull);
      const way = s - Math.sin(2 * Math.PI * s) / (2 * Math.PI);
      const from = wet ? reach : hip;
      const to = wet ? hip : reach;
      z += (from + (to - from) * way - z) * own;
      height += ((wet ? -depth : (depth * (1 - pull)) / pull) * Math.sin(Math.PI * s) - height) * own;
      swing += ((wet ? 0 : (wide * (1 - Math.cos(2 * Math.PI * s))) / 2) - swing) * own;
      along += ((wet ? ((hip - reach) * (1 - Math.cos(2 * Math.PI * s))) / (pull * this.strokeCycle) : 0) - along) * own;
    }
    out.set((side === 0 ? 1 : -1) * (this.halfWidth(z) + HAND_OUTSIDE_RAIL + swing), deckHeight(this.shape, z) + height, z);
    return along;
  }

  /** Sprint paddling now: asked for (`paddleSprint`), paddling, lying down, not ducking. Its reserve drains (`RideSession`). */
  get sprintPaddling(): boolean {
    return this.attached && this.paddleSprint && this.paddle && this.phase === 'prone' && !this.climbing && this.duck.press <= DUCK_BUSY;
  }

  /** The share of each arm's cycle spent pulling: more as the strokes go over to the player's sprint (SPRINT_PADDLE_PULL). */
  private get pullShare(): number {
    const base = PULL_SHARE + (SPRINT_PADDLE_PULL - PULL_SHARE) * this.paddleSprintShare;
    const today = base + (SWEEP_FAST_PULL - base) * this.sweepEase;
    return today + (STROKE.wet - today) * this.ownStroke;
  }

  /** `lying: 'body'`: how much of the stroke is the clips' (`STROKE`): all of it paddling, none of it turning on the spot. */
  private get ownStroke(): number {
    return this.own && this.ownBody ? this.own.stroke * STROKE.on : 0;
  }

  /** How deep the pulling hand goes, m: deeper as the strokes go over to the player's sprint. */
  private get handDepth(): number {
    return HAND_DEPTH + (SPRINT_PADDLE_DEPTH - HAND_DEPTH) * this.paddleSprintShare;
  }

  /** How far through its cycle arm `side` (0 left, 1 right, half a cycle on) is, 0–1: pulling below PULL_SHARE. */
  private armPhase(side: number): number {
    return (this.strokePhase + side * 0.5) % 1;
  }

  /**
   * The stroke's clock over a substep: the sprint eased toward the face's fall along the heading (or the pop-up cue),
   * and the arms advanced at the cycle it gives, so a quickening stroke never jumps.
   */
  private advanceStroke(h: number, board: BoardBody, water: SurfWater): void {
    let wanted = this.popUpCue ? 1 : 0;
    const sample = water.sampleAt(board.position.x, board.position.y, board.position.z, this.sample);
    const forward = this.scratch.set(0, 0, 1).applyQuaternion(board.orientation).setY(0);
    if (!sample.outsideDomain && forward.lengthSq() > 1e-6) {
      forward.normalize();
      const fall = -(sample.slopeX * forward.x + sample.slopeZ * forward.z);
      wanted = Math.max(wanted, Math.min(1, Math.max(0, (fall - SPRINT_SLOPE) / (SPRINT_SLOPE_FULL - SPRINT_SLOPE))));
    }
    const tilt = sample.outsideDomain ? 0 : Math.hypot(sample.slopeX, sample.slopeZ);
    this.waterCalm = 1 - Math.min(1, Math.max(0, (tilt - STROKE_ROLL_CALM) / (STROKE_ROLL_ROUGH - STROKE_ROLL_CALM)));
    this.sprint += (wanted - this.sprint) * Math.min(1, h / SPRINT_TIME);
    const caught = ARM_CYCLE + (SPRINT_CYCLE - ARM_CYCLE) * this.sprint;
    this.strokeCycle = caught + (Math.min(caught, SPRINT_PADDLE_CYCLE) - caught) * this.paddleSprintShare;
    this.sweepEase += (this.sweepFast - this.sweepEase) * Math.min(1, h / SWEEP_FAST_EASE);
    if (this.sweepEase < 1e-9) this.sweepEase = 0;
    this.strokeCycle /= 1 + (SWEEP_FAST_CADENCE - 1) * this.sweepEase;
    if (this.ownStroke > 0) this.strokeCycle += (STROKE.cycle + (STROKE.fast - STROKE.cycle) * Math.max(this.sprint, this.paddleSprintShare) - this.strokeCycle) * this.ownStroke;
    this.strokePhase = (this.strokePhase + h / this.strokeCycle) % 1;
  }

  /** A part's centre in the world. */
  partPosition(index: number, out: Vector3): Vector3 {
    this.localScratch.set(this.parts[index * 3], this.parts[index * 3 + 1], this.parts[index * 3 + 2]).sub(this.localCenter);
    return out.copy(this.localScratch).applyQuaternion(this.orientation).add(this.position).addScaledVector(this.up, this.legFold(index));
  }

  /** How fast a part's centre moves in the world: with the body and its turn, and (`lying: 'body'`) with its own movement in the posture. */
  partSpeed(index: number, out: Vector3): Vector3 {
    const arm = this.partPosition(index, this.partArm).sub(this.position);
    out.crossVectors(this.angularVelocity, arm).add(this.velocity);
    const { own } = this;
    if (!own) return out;
    const { rates, centerRate } = own;
    arm.set(rates[index * 3] - centerRate.x, rates[index * 3 + 1] - centerRate.y, rates[index * 3 + 2] - centerRate.z);
    if (this.freeBody && (index === 5 || index === 6)) arm.y -= this.leg.rate / 2;
    return out.add(arm.applyQuaternion(this.orientation));
  }

  /**
   * Standing on a compressed or crouched leg, the legs fold rather than sink: the
   * feet stay on the deck, so a leg's middle drops half as far as the hips. The
   * body's parts otherwise move with its centre of mass.
   */
  private legFold(part: number): number {
    if (!this.upright || this.shifts(part)) return 0;
    return -this.leg.extension / 2;
  }

  /**
   * `comeUp: 'quick'`: whether the surfer is coming up out of a turn on this step, and how far the stance he let go is still held for him. He starts as a stance is let go with the
   * stick free while he leans, and goes on until the stick steers, a stance is pressed again or Snap is. A stance counts as let go only from the depth that the legs still come up
   * from, so a stance left long ago starts nothing.
   */
  private comeUpStep(): void {
    this.comeHeld = 0;
    if (this.phase !== 'standing' || !this.freeBody || this.snap > 0) {
      this.endComeUp();
      this.comeTop = 0;
      return;
    }
    const asked = CROUCH_DEPTH * Math.max(Math.min(1, this.compress), this.snapMove?.fold ?? 0, CROUCH_SHARE * Math.min(1, this.crouch));
    const fold = -this.leg.rest;
    if (asked >= this.comeTop || fold <= asked + COME_SAME) this.comeTop = asked;
    if (Math.abs(this.steer) > STEER_DEADBAND) { this.endComeUp(); return; }
    const lean = Math.abs(this.bank.angle);
    if (!this.comingUp) {
      if (lean <= COME_FROM || asked > this.comeTop - COME_LET_GO) return;
      this.comingUp = true;
      this.askedPace = COME_PACE;
      this.quickLeast = 1;
      this.comeFold = Math.min(fold, this.comeTop);
      this.comeBy = this.fromCompress ? 'compress' : 'crouch';
      this.comeAsked = asked;
    } else if (asked > this.comeAsked + COME_SAME) { this.endComeUp(); return; }
    this.comeAsked = Math.min(this.comeAsked, asked);
    // Upright enough: the legs come up, at `legPace`'s pace.
    if (lean <= COME_UPRIGHT) this.comeFold = 0;
    if (this.comeFold > 0) this.comeHeld = Math.min(1, this.comeFold / (this.comeBy === 'compress' ? CROUCH_DEPTH : CROUCH_DEPTH * CROUCH_SHARE));
  }

  /**
   * `comeUp: 'across'`, after `comeUpStep` (which a steered stick has just ended): from the stick thrown over to the other side until the body leans COME_UPRIGHT that way, the lean asked goes
   * COME_PACE times as fast and the plan's quick gains stay on. It ends as well when the stick leaves that side or Snap is pressed.
   * `snapMove`: the Snap's throw takes the surfer over the same way wherever on the wave they press it and however far they have come up already: on the climb the Snap itself has let the lean out.
   */
  private acrossStep(dt: number, board: BoardBody, water: SurfWater): void {
    const side = Math.abs(this.steer) >= ACROSS_STICK ? Math.sign(this.steer) : 0, thrown = this.snapMove?.side ?? 0;
    if (this.phase !== 'standing' || !this.freeBody || this.snap > 0) { this.stickSide = 0; this.stickAway = Infinity; this.endAcross(); return; }
    if (side !== 0) {
      // The lean goes with the steer: `bank.angle` + is over the side a + steer leans to.
      if (side === -this.stickSide && this.stickAway <= ACROSS_TIME && -side * this.bank.angle > COME_FROM && (this.legsBent() || this.alongFace(board, water) || this.highOnFace(board, water)) && this.goesAcross) this.acrossTo = side;
      this.stickSide = side;
      this.stickAway = 0;
    } else this.stickAway += dt;
    if (thrown !== 0 && this.acrossTo === 0 && thrown * this.bank.angle < COME_UPRIGHT) this.acrossTo = thrown;
    if (this.acrossTo === 0) return;
    if (this.steer * this.acrossTo <= STEER_DEADBAND || this.acrossTo * this.bank.angle >= COME_UPRIGHT) { this.endAcross(); return; }
    const given = thrown !== 0 ? this.snapMove!.given : 1;
    this.askedPace = 1 + (COME_PACE - 1) * given;
    this.quickLeast = given;
  }

  /** Whether the board is on the wave's face and runs along it or up it (ACROSS_TILT, ACROSS_DOWN). */
  private alongFace(board: BoardBody, water: SurfWater): boolean {
    const { centerOfMass: at } = board;
    const { slopeX, slopeZ, outsideDomain } = water.sampleAt(at.x, at.y, at.z, this.sample);
    const along = this.scratch.set(0, 0, 1).applyQuaternion(board.orientation);
    const tilt = Math.hypot(slopeX, slopeZ);
    return !outsideDomain && tilt >= ACROSS_TILT && -(slopeX * along.x + slopeZ * along.z) <= ACROSS_DOWN * tilt * Math.hypot(along.x, along.z);
  }

  /** Whether the board stands above ACROSS_HIGH of the wave's height, from the trough in front to the crest, looked for down and up the water's slope there. */
  private highOnFace(board: BoardBody, water: SurfWater): boolean {
    const { centerOfMass: at, velocity } = board;
    const { slopeX, slopeZ, outsideDomain } = water.sampleAt(at.x, at.y, at.z, this.sample);
    if (outsideDomain || Math.hypot(slopeX, slopeZ) < ACROSS_TILT) return false;
    const wave = new WaveFrameGauge({ directionX: -slopeX, directionZ: -slopeZ }).update(water, at, velocity, 0, 90);
    return wave.valid && wave.faceFraction >= ACROSS_HIGH;
  }

  /** Whether the legs stand about as deep as Crouch holds them (within ACROSS_BENT, m). */
  private legsBent(): boolean {
    return Math.abs(-this.leg.rest - CROUCH_SHARE * CROUCH_DEPTH) <= ACROSS_BENT;
  }

  private endAcross(): void {
    if (this.acrossTo !== 0 && !this.comingUp) { this.askedPace = 1; this.quickLeast = 0; }
    this.acrossTo = 0;
  }

  private endComeUp(): void {
    this.comingUp = false;
    this.askedPace = 1;
    this.quickLeast = 0;
    this.comeFold = 0;
    this.comeHeld = 0;
  }

  private frontPumpBusy(): boolean {
    return this.fpPending || this.fpClock >= 0 || this.fpWait >= 0;
  }

  /**
   * `backFoot: 'press'`, after `comeUpStep`: where the press has his weight on this step, and what goes with it while it is on. The balance is told half of the way his body has gone
   * along the board, the lean asked follows the stick three times as fast, and with the stick let go he comes up the quick way whatever the stance, which
   * stays as it is asked.
   */
  private backFootStep(press: BackFootPress, dt: number, board: BoardBody, water: SurfWater): void {
    if (this.phase !== 'standing' || !this.freeBody) { this.endPress(this.footDown); return; }
    const pumps = this.frontPumpBusy();
    const { nose, speed } = this.footDown || press.live ? this.overWater(board, water) : { nose: 0, speed: 0 };
    press.step(dt, {
      down: this.footDown, able: this.snap <= 0 && !pumps && board.wettedArea > 0, ready: this.phaseDuration === 0 || this.phaseTime >= STAND_READY, steer: this.steer, lean: this.bank.angle,
      trimmed: (Math.max(-1, Math.min(1, this.trim)) * TRIM_PRESSURE * (this.feet.front - this.feet.rear)) / 2,
      nose, speed,
    });
    this.standingBody.goPlace = press.place;
    this.standingBody.goPace = press.pace;
    if (press.since <= PRESS_AFTER && this.snap <= 0 && Math.abs(this.steer) <= STEER_DEADBAND && Math.abs(this.bank.angle) > PRESS_UP_FROM) {
      this.comingUp = true;
      this.quickLeast = 1;
    }
    this.askedPace = this.comingUp ? COME_PACE : press.on ? PRESS_PACE : 1;
    const balance = this.waterBalance!;
    balance.station = 0;
    if (press.on) {
      const along = this.scratch.set(0, 0, 1).applyQuaternion(board.orientation);
      const { position: body } = this;
      const { centerOfMass: at } = board;
      balance.station = PRESS_KNOWN * ((body.x - at.x) * along.x + (body.y - at.y) * along.y + (body.z - at.z) * along.z - FEET_STATION);
    }
  }

  /** The nose above the water under the board's middle, along the board, deg, and the board's speed through that water, m/s. */
  private overWater(board: BoardBody, water: SurfWater): { nose: number; speed: number } {
    const { centerOfMass: at, velocity: v } = board;
    const sample = water.sampleAt(at.x, at.y, at.z, this.sample);
    const along = this.scratch.set(0, 0, 1).applyQuaternion(board.orientation);
    const level = Math.hypot(along.x, along.z) || 1;
    return {
      nose: (Math.asin(Math.max(-1, Math.min(1, along.y))) - Math.atan((sample.slopeX * along.x + sample.slopeZ * along.z) / level)) * 57.29577951308232,
      speed: Math.hypot(v.x - sample.flowX, v.z - sample.flowZ),
    };
  }

  /** The press is over at once, and nothing of it is left: the surfer doesn't stand. `down`: the button still is, which is no new press. */
  private endPress(down = false): void {
    if (!this.press) return;
    this.press.clear(down);
    this.standingBody.goPlace = 0;
    this.standingBody.goPace = 0;
    this.waterBalance!.station = 0;
  }

  /** `snapMove: 'wall'`: the turn at the top of a steep wall, before the rest of the step: what it asks of the legs and of the weight along the board, and how the body is read while it lasts. */
  private wallStep(turn: WallTurn, dt: number, board: BoardBody, water: SurfWater): void {
    const { snapMove } = this, stands = this.phase === 'standing' && this.freeBody, was = turn.on;
    if (stands) turn.step(dt, snapMove!.held, snapMove!.side !== 0, this.heading, board, water);
    else turn.clear();
    if (turn.on !== (this.onBoard !== undefined)) {
      if (turn.on) { this.onBoard = [this.readsRoll, this.swingsOnBoard, this.readsBody]; this.readsRoll = this.swingsOnBoard = this.readsBody = true; }
      else [this.readsRoll, this.swingsOnBoard, this.readsBody] = this.onBoard!, this.onBoard = undefined;
    }
    if (turn.on || was) this.standingBody.restAsk = turn.along;
    const legs = turn.legs;
    if (legs !== undefined) { this.crouch = 0; this.compress = legs; }
  }

  /** Called by the board at the start of each step, `dt` s long. */
  beginStep(dt: number, board: BoardBody, water: SurfWater): void {
    if (this.wallTurn) this.wallStep(this.wallTurn, dt, board, water);
    if (this.comesUp) this.comeUpStep();
    if (this.press) this.backFootStep(this.press, dt, board, water);
    if (this.snapMove) this.feelUpSide(dt, board, water);
    if (this.goesAcross || this.snapMove) this.acrossStep(dt, board, water);
    // `snapMove`: the hips go back with the button. `turnForce`: the weight goes back in the push of the legs. `press`: with the back foot. The ways are not added, which would put the surfer over the rear foot: the furthest back counts.
    this.snapMove?.weigh(dt, 1 + this.leg.rest / CROUCH_DEPTH);
    this.turnForce?.weigh(dt, this.phase === 'standing' && this.freeBody && this.snap <= 0 && Math.abs(this.steer) > STEER_DEADBAND);
    if (this.turnForce || this.snapMove) {
      let furthest: { place: number; pace: number } = (this.turnForce ?? this.snapMove)!;
      for (const way of [this.press, this.snapMove]) if (way && way.place < furthest.place) furthest = way;
      this.standingBody.goPlace = furthest.place;
      this.standingBody.goPace = furthest.pace;
    }
    if (this.quickSaid !== 'off') {
      // The clock of `late` belongs to one stand: lying down in the middle of a lost balance ends it.
      if (!this.freeBody) this.beyond = 0;
      this.quickHands!.step(dt, {
        steer: this.steer, out: Math.abs(this.steer) > STEER_DEADBAND, compress: this.compress, foot: this.footDown, rises: this.restRate > 0,
        able: this.phase === 'standing' && this.freeBody && this.snap <= 0 && (this.phaseDuration === 0 || this.phaseTime >= STAND_READY),
      });
    }
    this.markParts();
    this.lastLipImpulse.set(0, 0, 0);
    this.reaction.fill(0);
    this.handWet[0] = false;
    this.handWet[1] = false;
    this.reactionAt.fill(0);
    this.stepImpulse.set(0, 0, 0);
    this.stepLoad = 0;
    this.contact.feasible = true;
    if (this.waterBalance) {
      // `waterPicture: 'plan'`: what his feet pressed over the step before, as that step left it: the two together, since inside a step the place is
      // already the new one while the force is still the old. Not standing yet, or just placed on the board, the middle and his own weight.
      const { centreOfPressure, force } = this.contact;
      const stands = this.phase === 'standing' && this.pressedSince;
      this.waterBalance.pressPlace = stands ? centreOfPressure.x : 0;
      this.waterBalance.pressPush = stands ? Math.hypot(force.x, force.y, force.z) / (this.mass * WATER.gravity) : 1;
      this.waterBalance.pressLeft = stands ? this.human.state.margin : 1;
    }
    // Step 3.3i: the ankle's ledger is per step, as the board's roll ledger is (`BoardBody.step`).
    if (AttachedRider.ankleLedger) for (const key of Object.keys(this.ankle) as (keyof AttachedRider['ankle'])[]) this.ankle[key] = 0;
  }

  /**
   * **Step 3.3i, the ankle ledger's one booking site**, called from each of the three places `ankleTorque` is set,
   * with the joint's own angle θ − φ. A pure observer: it reads `ankleTorque`, `ankleRest`, `legLoad` and the live
   * support region and writes only into `ankle`. Running means, so the caller divides by nothing.
   */
  private bookAnkle(angle: number, demand: number): void {
    if (!AttachedRider.ankleLedger) return;
    const a = this.ankle;
    const n = a.substeps + 1;
    a.substeps = n;
    const bound = this.soleBound();
    const load = Math.max(0, this.legLoad);
    a.torque += (this.ankleTorque - a.torque) / n;
    a.demand += (demand - a.demand) / n;
    a.absorbed += (Math.abs(demand) - Math.abs(this.ankleTorque) - a.absorbed) / n;
    a.angle += (angle - a.angle) / n;
    a.rest += (this.ankleRest - a.rest) / n;
    a.bound += (bound - a.bound) / n;
    a.load += (load - a.load) / n;
    a.room += (this.ankleRoom - a.room) / n;
    a.bite += (this.ankleBite - a.bite) / n;
    a.peak = Math.max(a.peak, Math.abs(this.ankleTorque));
    a.demandPeak = Math.max(a.demandPeak, Math.abs(demand));
    a.anglePeak = Math.max(a.anglePeak, Math.abs(angle));
    if (Math.abs(demand) > bound) a.over += 1;
  }

  /**
   * **Step 3.3i: the moment the soles can transmit**, N·m — the load through the legs along the body's own up times
   * the feet's half-width across, read off the live support region (0.13 m standing, `riderPosture.ts`). This is the
   * bound `LEAN_IN_RATE`'s own note derives (`m g d` = 716 N × 0.13 m = 93 N·m) and `ankleLimit: 'feet'` is the switch
   * that applies it. A sole cannot press further out than its own edge, so the moment it transmits cannot exceed its
   * load times that arm, whatever the muscle behind it.
   */
  private soleBound(): number {
    return Math.max(0, this.legLoad) * ((this.support.xMax - this.support.xMin) / 2);
  }

  /**
   * **Step 3.3k: the bound on the rest the balance may command**, rad, before the rail's bite narrows it.
   *
   * Shipped (`ankleRange` unset): ANKLE_REST_RANGE, the constant, which is `bankAuthority`'s `restRange` at one body
   * weight on a 0.13 m sole. `'load'`: the same quantity with the live sole moment, `ANKLE_REST_RANGE × soleBound() /
   * (m g × ANKLE_REST_REACH)` — identically ANKLE_REST_RANGE when the load is one body weight on the standing support,
   * which is this switch's own positive control. `'wide'`: ANKLE_RANGE_WIDE × ANKLE_REST_RANGE.
   *
   * `soleBound()` is zero until the contact ledger has run once (`legLoad` starts at 0), and on `'load'` a zero bound
   * pins the rest at nothing for that step. That is the physics — unloaded feet shift no pressure — and it is left in
   * rather than floored, because a floor would be a constant nothing measured. The probes print the first frame's
   * bound so it can be seen rather than assumed.
   */
  private restRange(): number {
    if (this.ankleRange === 'wide') return ANKLE_RANGE_WIDE * ANKLE_REST_RANGE;
    if (this.ankleRange !== 'load') return ANKLE_REST_RANGE;
    return (ANKLE_REST_RANGE * this.soleBound()) / (this.mass * WATER.gravity * ANKLE_REST_REACH);
  }

  /**
   * **Step 3.3i: the ankle's torque, set in one place** — the spring and damper's demand, bounded by the soles' own
   * moment with `ankleLimit: 'feet'` and unbounded by default, then booked into the ledger with the joint's own angle.
   */
  private setAnkle(demand: number, angle: number): void {
    const bound = this.ankleLimit === 'feet' ? this.soleBound() : Number.POSITIVE_INFINITY;
    this.ankleTorque = Math.max(-bound, Math.min(bound, demand));
    this.bookAnkle(angle, demand);
  }

  private markParts(): void {
    for (let i = 0; i < RIDER_PARTS.length; i += 1) this.partPosition(i, this.partWorld).toArray(this.previousParts, i * 3);
  }

  /**
   * Swept contact with an airborne lip parcel over the latest step, part by part
   * (each a sphere of its own volume), as for the fallen surfer. A bounded share
   * of the parcel's mass strikes the body, which moves as one on the board, and
   * the parcel takes the equal and opposite impulse. The body's contact with the
   * board must then take the kick, and may not. Returns 1 for a strike.
   */
  /** Let the lip strike each body part it reaches (`resolveLipContact`): the sheet is offered at its closest point to each. */
  strikeBy(lip: LipParcelSource, board: BoardBody): void {
    if (!this.attached) return;
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      const center = this.partPosition(i, this.lipCenter);
      const reach = this.partRadii[i] + LIP_QUERY_MARGIN;
      lip.forEachContactNear(center, reach, (parcel) => this.resolveLipContact(parcel, board));
    }
  }

  resolveLipContact(parcel: LipContactParcel, board: BoardBody): number {
    if (!this.attached || this.struckBy.has(parcel.id) || !(parcel.volume > 0 && parcel.radius > 0)) return 0;
    const parcelMass = LIP_CONTACT.density * parcel.volume;
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      const current = this.partPosition(i, this.partWorld);
      const start = this.sweepStart.fromArray(this.previousParts, i * 3).sub(parcel.previousPosition);
      const end = this.sweepEnd.subVectors(current, parcel.position);
      const travel = end.sub(start);
      const radius = this.partRadii[i] + parcel.radius;
      let fraction = 0;
      if (start.lengthSq() > radius * radius) {
        const travelled = travel.lengthSq();
        if (travelled < 1e-12) continue;
        const along = start.dot(travel);
        const discriminant = along * along - travelled * (start.lengthSq() - radius * radius);
        if (discriminant < 0) continue;
        fraction = (-along - Math.sqrt(discriminant)) / travelled;
        if (fraction < 0 || fraction > 1) continue;
      }
      const normal = start.addScaledVector(travel, fraction);
      if (normal.lengthSq() > 1e-18) normal.normalize();
      else normal.set(0, 1, 0);
      const partVelocity = cross(this.angularVelocity, this.scratch.subVectors(current, this.position), this.scratch2).add(this.velocity);
      const approach = partVelocity.sub(parcel.velocity).dot(normal);
      if (approach >= 0) continue;
      const effective = Math.min(parcel.struckMass ?? parcelMass * LIP_CONTACT.fraction, this.mass * 0.5);
      const strike = Math.min(-approach / (1 / this.mass + 1 / effective), this.mass * LIP_CONTACT.maxDeltaSpeed);
      const impulse = normal.multiplyScalar(strike);
      const before = this.scratch.copy(this.velocity);
      this.velocity.addScaledVector(impulse, 1 / this.mass);
      if (this.upright && !this.freeBody && !this.own) {
        // Along the deck the push sways the body off its feet; into the deck the legs take it (the new surfer standing:
        // the push is already in the free body's velocity).
        const local = this.sweepEnd.copy(impulse).applyQuaternion(this.spin.copy(board.orientation).invert());
        this.swayRate.x += local.x / this.mass;
        this.swayRate.z += local.z / this.mass;
      }
      this.work.lip += impulse.dot(before.add(this.velocity)) / 2;
      this.lastLipImpulse.add(impulse);
      parcel.velocity.addScaledVector(impulse, -1 / parcelMass);
      this.struckBy.add(parcel.id);
      return 1;
    }
    return 0;
  }

  /** After the board's step: the contact means, and the water's reactions to what it did to the body. */
  endStep(dt: number, water: SurfWater, board: BoardBody): void {
    this.contact.force.copy(this.stepImpulse).divideScalar(dt);
    this.contact.load = this.stepLoad;
    this.pressedSince = true;
    if ((this.phase === 'landing' || (this.phase === 'standing' && this.phaseDuration > 0)) && this.stepLoad > this.popUpReport.landingPeak) {
      this.popUpReport.landingPeak = this.stepLoad;
      this.popUpReport.frontShare = this.contact.frontShare;
    }
    this.popUpCue = this.attached && this.phase === 'prone' && !this.climbing && this.cue(board, water);
    // `waterPicture`: the water's balance is made ready while the rider lies on the board. No number of the ride depends on it.
    if (this.waterBalance && this.phase !== 'standing') this.waterBalance.getReady();
    const { reaction, reactionAt } = this;
    for (let k = 0; k < RIDER_PARTS.length + 2; k += 1) {
      const jx = reaction[k * 3];
      const jy = reaction[k * 3 + 1];
      const jz = reaction[k * 3 + 2];
      if (jx === 0 && jy === 0 && jz === 0) continue;
      water.addReaction(reactionAt[k * 2] / dt, reactionAt[k * 2 + 1] / dt, jx, jy, jz);
    }
    this.strokes.length = 0;
    for (let side = 0; side < 2; side += 1) {
      const k = RIDER_PARTS.length + side;
      const stroke = this.strokePool[side];
      if (!this.handWet[side] || (reaction[k * 3] === 0 && reaction[k * 3 + 2] === 0)) continue;
      stroke.jx = reaction[k * 3];
      stroke.jy = reaction[k * 3 + 1];
      stroke.jz = reaction[k * 3 + 2];
      this.strokes.push(stroke);
    }
  }

  /** Planing down a face: the state the pop-up cue shows. */
  private cue(board: BoardBody, water: SurfWater): boolean {
    const weight = (board.mass + this.mass) * WATER.gravity;
    if (board.forces.pressure.y < CUE_SUPPORT * weight || board.velocity.length() < CUE_SPEED) return false;
    const forward = this.scratch.set(0, 0, 1).applyQuaternion(board.orientation).setY(0);
    if (forward.lengthSq() < 1e-6) return false;
    forward.normalize();
    const sample = water.sampleAt(board.position.x, board.position.y, board.position.z, this.sample);
    return !sample.outsideDomain && -(sample.slopeX * forward.x + sample.slopeZ * forward.z) >= CUE_SLOPE;
  }

  /** Before the board's solve: the posture's target, its drive velocity and the forces on the rider. */
  prepare(h: number, board: BoardBody, water: SurfWater): void {
    this.substep = h;
    this.advancePhase(h, board, water);
    if (this.own && this.ownBody) {
      this.prepareOwn(this.own, h, board, water);
      return;
    }
    this.duckStep(h);
    this.planingStep(board, water);
    this.holdLine(h, board);
    this.waveSide(board, water);
    this.balanceStep(h, board);
    this.swayStep(h);
    if (this.risesByPath && this.freeBody) this.stepRisePath(h, board);
    this.updatePosture();
    this.updateInertia(board);
    this.boardVelocity.copy(board.velocity);
    this.boardSpin.copy(board.angularVelocity);
    this.arm.subVectors(this.position, board.centerOfMass);
    this.frame(board);
    // Back from the air, the knees take up the approach speed along the body's up (standing, the leg does).
    if (!this.inContact && !this.upright) {
      board.velocityAt(this.upright ? board.toWorld(this.base, this.scratch) : this.target, this.scratch2);
      const approach = this.scratch.subVectors(this.velocity, this.scratch2).dot(this.up);
      if (this.scratch.subVectors(this.position, this.target).dot(this.up) <= 0.02 && approach < 0) this.flexRate = approach;
    }
    if (this.upright) {
      this.flex = 0;
      this.flexRate = 0;
    } else {
      this.flexStep(h);
    }
    this.frame(board);
    // The solve carries the centre of mass rigidly with the board (a symmetric coupling). Carried at
    // the stance point while pushing through the centre of mass instead, the coupled system turned
    // singular as a carve changed its geometry, and the solve blew up. Standing, it is carried where
    // it is along the leg and across it.
    this.carried.subVectors(this.target, board.centerOfMass);
    const free = this.freeBody;
    if (this.upright) {
      const off = this.scratch.subVectors(this.position, this.target);
      this.carried.addScaledVector(this.up, off.dot(this.up));
      if (this.banking) this.carried.addScaledVector(this.across, off.dot(this.across));
      // The new surfer: along the board too (the ninth unknown).
      if (free) this.carried.addScaledVector(this.forward, off.dot(this.forward));
    }
    // Drive: keeping the body's bank as the board rolls and pitches under the feet, the knees' flex, and a
    // bounded correction toward the posture.
    this.uprightVelocity(board, this.drive.set(0, 0, 0)).addScaledVector(this.up, this.flexRate);
    // The balance shift moves the centre of mass across the board. A push's sway carries the centre of mass off its feet.
    // The new surfer standing (step 3.2): neither; the body is a free centre of mass, moved only by forces.
    if (!free) {
      const shifted = this.shiftedShare();
      this.drive.add(this.scratch.set((this.balanceRate.x + this.leanRate.x + this.armsGiveRate) * shifted, 0, this.balanceRate.z * shifted).applyQuaternion(this.upright ? this.bodyFrame : board.orientation));
      if (this.upright) this.drive.add(this.scratch.set(this.swayRate.x, 0, this.swayRate.z).applyQuaternion(board.orientation));
    }
    // The posture's own motion (a pop-up) carries the centre of mass with it.
    this.drive.add(this.scratch.copy(this.postureRate).applyQuaternion(this.upright ? this.bodyFrame : board.orientation));
    const error = this.scratch.subVectors(this.target, this.position);
    // Standing, the leg holds the height and the ankles the bank; the correction only brings the body back along the board.
    if (this.upright) error.addScaledVector(this.up, -error.dot(this.up));
    if (this.banking) error.addScaledVector(this.across, -error.dot(this.across));
    // The new surfer: nor along it, where the pitch ankle holds the body.
    if (free) error.addScaledVector(this.forward, -error.dot(this.forward));
    const correction = Math.min(MAX_CORRECTION, (CORRECTION * error.length()) / h);
    if (error.lengthSq() > 0) this.drive.addScaledVector(error.normalize(), correction);
    this.gravity.set(0, -this.mass * WATER.gravity, 0);
    this.waterForces(h, board, water);
    this.compressAssist(board);
    this.legDriveStep(h, board);
    this.external.copy(this.gravity).add(this.waterForce).add(this.assistForce).add(this.carryForce).add(this.leanOutForce);
    if (this.drives) this.external.add(this.driveForce);
    // Step 3.9o (`frontPump`): the press, the pump's clock, its legs' drop and its force. Off, nothing is read or written.
    if (this.fpOn) this.frontPumpStep(h, board);
    if (this.upright) {
      const fold = this.leg.rest;
      this.prepareLeg(h, board, water);
      if (this.snapMove) this.lightFeet(h, fold);
      if (free) this.preparePitch(h);
      else if (this.newRider) {
        this.standingBody.idle();
        this.human.reset();
        this.kneeRelease?.reset();
        this.swingLagged = 0;
        this.resetBalance();
      }
      this.twistStep(h);
      if (this.agile) this.legsStep(h, board);
      if (this.banking) {
        this.prepareBank(h, board);
      } else {
        // Landing: carried upright, the bank's unknown held at nothing.
        this.bank.rate = 0;
        this.bankSpeed = 0;
        this.ankleTorque = 0;
        this.swingTorque = 0;
        this.swing.angle = 0;
        this.swing.rate = 0;
      }
    }
    if (this.windowed) this.preparePower(h);
  }

  /**
   * The new surfer standing (`freeBody`), before the solve: the pitch ankle's rest and torque (`StandingBody.prepare`),
   * and the body's speed along its forward axis relative to where it is carried (the ninth unknown's).
   */
  private preparePitch(h: number): void {
    this.legLength = Math.max(0.4, this.leg.height + this.leg.extension);
    // Relative to the board's own motion at the centre of mass: the leg line's pitch rate on the deck.
    const rigid = cross(this.boardSpin, this.carried, this.scratch2).add(this.boardVelocity);
    const relative = this.localScratch.subVectors(this.velocity, rigid).dot(this.forward);
    this.standingBody.speed = relative - this.drive.dot(this.forward);
    // The feet's reach from the stance point to the toe and the heel (the support's ends), and the leg's depth (the hip's range).
    const toe = this.support.zMax - this.base.z;
    const heel = this.base.z - this.support.zMin;
    this.standingBody.prepare(h, this.mass, this.legLength, this.legLoad, this.copTarget.z, relative / this.legLength, this.heading, this.waterUp, this.bodyPush, toe, heel, -this.leg.rest);
  }

  /** Whether the board planes: its speed through the water under it, over PLANING_SPEED and until under PLANING_DROP. */
  private planingStep(board: BoardBody, water: SurfWater): void {
    const under = water.sampleAt(board.position.x, board.position.y, board.position.z, this.sample);
    if (under.wet && !under.outsideDomain && under.normalY > 0) this.waterUp.set(under.normalX, under.normalY, under.normalZ);
    else this.waterUp.set(0, 1, 0);
    const flowX = under.outsideDomain ? 0 : under.flowX;
    const flowZ = under.outsideDomain ? 0 : under.flowZ;
    this.waterFlow.x = flowX;
    this.waterFlow.z = flowZ;
    const speed = Math.hypot(board.velocity.x - flowX, board.velocity.z - flowZ);
    if (this.planing ? speed < PLANING_DROP : speed > PLANING_SPEED) this.planing = !this.planing;
    if (this.planing) this.banked = true;
    else if (Math.abs(this.bank.angle) < UPRIGHT_BANK && Math.abs(this.bank.rate) < UPRIGHT_RATE) this.banked = false;
    // The new surfer standing (step 3.2): the body is free across whatever the board's speed; nothing carries it upright.
    if (this.freeBody) this.banked = true;
  }

  /**
   * Standing: the bank's rate, the balance's ankle rest and the ankle's torque
   * before the board's solve (the turn redesign). The rest is taken from the
   * body's line, not the water's: the planing board rights about the rider's
   * load line (the carve lab's plant), and a rest that laid it flat on a face
   * across the heading held the feet at their edges against the hull.
   */
  private prepareBank(h: number, board: BoardBody): void {
    this.legLength = Math.max(0.4, this.leg.height + this.leg.extension);
    const carried = cross(this.boardSpin, this.carried, this.scratch2).add(this.boardVelocity).add(this.drive);
    this.bankSpeed = this.localScratch.subVectors(this.velocity, carried).dot(this.across);
    this.bank.rate = this.bankSpeed / this.legLength;
    // The board's roll about the heading, positive with the +x rail down: from the world's level (the ankle's) and
    // into the water, from its surface under the board (the rail's bite, RAIL_BITE).
    const side = this.scratch.set(1, 0, 0).applyQuaternion(this.heading);
    const boardUp = this.scratch2.set(0, 1, 0).applyQuaternion(board.orientation);
    let roll = Math.atan2(boardUp.dot(side), boardUp.y);
    let rail = roll - Math.atan2(this.waterUp.dot(side), this.waterUp.y);
    this.rollAxis.set(0, 0, -1).applyQuaternion(this.heading);
    let rollRate = this.rollAxis.dot(this.boardSpin);
    if (this.readsRoll) {
      const nose = this.ownAxis.set(0, 0, 1).applyQuaternion(board.orientation);
      const own = cross(nose, side, this.ownUp).normalize();
      roll = Math.atan2(boardUp.dot(side), boardUp.dot(own));
      rail = roll - Math.atan2(this.waterUp.dot(side), this.waterUp.dot(own));
      // Its pace: the board's turning about its nose, less that of the upright plane, which goes round with the heading.
      const turn = cross(this.boardSpin, nose, this.localScratch);
      rollRate = (nose.y * (turn.x * nose.z - turn.z * nose.x)) / Math.max(1e-4, nose.x * nose.x + nose.z * nose.z) - nose.dot(this.boardSpin);
    }
    if (this.carveRelease) this.crRail = rail;
    if (this.swingsOnBoard) this.rollAxis.set(0, 0, -1).applyQuaternion(board.orientation);
    // The bank asked for, no more than a turn at the board's speed through the water can hold, eased in.
    const forward = this.localScratch.set(0, 0, 1).applyQuaternion(this.heading);
    const speed = this.boardVelocity.dot(forward) - this.waterFlow.x * forward.x - this.waterFlow.z * forward.z;
    // Snap: the lean a tail-weighted turn can hold (SNAP_RADIUS). Step 3.5a (`askCap`): `askRadius` is TURN_RADIUS as
    // it ships and the switch's own R_min with it on, and the blend toward Snap's tighter turn is unchanged either way.
    const radius = this.snapping > 0 ? this.askRadius + this.snapping * (SNAP_RADIUS - this.askRadius) : this.askRadius;
    const held = Math.min(MAX_BANK, Math.atan((speed * speed) / (WATER.gravity * radius)));
    // Shipped, a board that is not planing asks for no lean at all; with `askCap` the formula is the bound at every
    // speed, which is what the owner was shown ("about 5° at walking pace") and what a 0 cannot be.
    const most = this.askUngated || this.planing ? held : 0;
    // `snapPivot: 'lean'`: under Snap the steer asks for as much lean as the tight turn holds (SNAP_RAIL_RANGE).
    // snap-upturn: a Snap turning the board up the face (a bottom turn) asks for the steer's rail, not the top turn's.
    const snapLeans = this.snapLean && this.snapping > 0 && !(this.upturnKept && this.turningUp());
    const railRange = snapLeans ? RAIL_RANGE + this.snapping * (SNAP_RAIL_RANGE - RAIL_RANGE) : RAIL_RANGE;
    const wantRef = this.steer * railRange + (this.standingHold + HAND_BEND * this.handBend) * HOLD_BANK;
    const asked = Math.max(-most, Math.min(most, wantRef));
    const toward = (asked - this.bankReference) * (1 - Math.exp(-h / REFERENCE_TIME));
    this.bankReference += Math.max(-REFERENCE_RATE * h, Math.min(REFERENCE_RATE * h, toward));
    const wantOwn = this.steer * railRange + HAND_BEND * this.handBend * HOLD_BANK;
    // Step 3.6x (a probe's plan only): the full stick's own ask now, the bound on the plan's total lean.
    if (this.plannedTurn) this.planLeanBound = Math.min(most, railRange);
    // Step 3.6z (`flows`): the full stick's ask now, read by the reactions only.
    if (this.flows) this.flowFull = Math.min(most, railRange);
    if (this.predictive) {
      // The new surfer's balance by prediction (step 3.2e): the lean the player asks (the steer, the hand) is its
      // reference, eased as the bank's. The line held on its own (`holdLine`, a heading loop of the old rider's) is left
      // out: as a reference it rang with the board's yaw and grew (docs/research/new-rider/3.2 Part 5).
      let own = Math.max(-most, Math.min(most, wantOwn));
      // `turnForce`: the stick asks for a turn, and the lean is the one that turn's force needs. Off, or without the stick, the ask above.
      if (this.turnForce) {
        // And the speed of the two together, by their weights: the light board alone can slip under the surfer.
        const body = this.velocity.dot(forward) - this.waterFlow.x * forward.x - this.waterFlow.z * forward.z;
        this.turnForce.feel(roll - rail, this.bank.angle, rail, speed, h, (board.mass * speed + this.mass * body) / (board.mass + this.mass));
        this.turnForce.snaps = this.snapping > 0 || (this.snapMove !== undefined && this.snapMove.held > 0 && !this.snapMove.idle);
        if (this.snapping <= 0 && most > 0) own = this.turnForce.lean(this.steer, speed, this.legLength, this.leanAsked, own) ?? own;
        else this.turnForce.turns(this.steer, this.leanAsked);
        this.turnForce.fold(h, this.steer);
      }
      // `snapMove`: over the new side the Snap leans at least so far, and no deeper than its tight turn holds at this speed.
      if (this.snapMove) {
        const { side, lean, straight } = this.snapMove, throws = lean > 0 && most > 0;
        // `snapLine`: thrown from a straight line no deeper than the surfer comes up from again at the speed the board is about to have, by the turning rule's own number. A slow one thrown deeper falls into the turn.
        const holds = throws && straight ? this.turnForce?.comesUp(speed) ?? Infinity : Infinity;
        const deep = throws ? Math.min(lean, holds, Math.atan((speed * speed) / (WATER.gravity * SNAP_RADIUS))) : 0;
        const told = this.wallTurn?.lean(deep, side);
        if (told !== undefined) own = told;
        else if (deep > 0) own = side * Math.min(holds, Math.max(side * own, deep));
        else if (this.snapMove.climb < Infinity) own = Math.max(-this.snapMove.climb, Math.min(this.snapMove.climb, own));
        this.waterBalance!.snapLean = told === undefined ? deep : Math.abs(told);
      }
      // Step 3.8d (`leanMetres`): the stick's own ask now, for the return; read only by that switch.
      if (this.metresMode) { this.metresStickAsk = own; this.metresStickWant = wantOwn; }
      // Step 3.2q's lean hold was applied here and is gone (see `leanHeld`'s note): the lean the player asks for is
      // again the steer's own, eased at `leanPace`, as it was in 3.2p.
      const towardOwn = (own - this.leanAsked) * (1 - Math.exp(-h / REFERENCE_TIME));
      // Step 3.6b (`leanPace: 'stance'`): LEAN_IN_RATE's own derivation at the stance's height. Off, the pace as it ships.
      const paced = this.leanPaceStance ? this.leanPace * stancePace(this.yawDepth, this.stanceDeepRow) : this.leanPace;
      // Step 3.8p (`boardFirst`): the reversal's trigger, on every substep; with `'pace'` the pace doubled for it. Off,
      // nothing is read or written and `pace` is the pace as it ships.
      if (this.boardFirst) this.boardFirstStick(h);
      // Step 3.8r (`reverseDip`): the reversal's trigger, its sink's and let-go's clocks; with `'sink-pace'` and
      // `'up-pace'` the pace doubled for it. Off, nothing is read or written.
      if (this.reverseDip) this.reverseDipStick(h);
      // Step 3.8u (`entryPace`): the onset's trigger, the sink's clock; with `'sink-pace'`, `'compress'` and `'pace'` the
      // pace doubled for the entry. Off, nothing is read or written.
      if (this.entryPace) this.entryPaceStick(h);
      // Step 3.9l (`hipLead`): the onset's trigger and the throw's clock. Off, nothing is read or written.
      if (this.hipLead) this.hipLeadStick(h);
      const turned = this.bfPace || this.rdPace || this.epPace ? 2 * paced : paced;
      // How many times as fast the lean asked goes now: 1, but for a surfer who comes up (`comeUpStep`) or presses the back foot (`backFootStep`).
      let pace = this.askedPace * turned;
      if (this.leanIn) {
        const out = own * this.leanAsked < 0 || Math.abs(own) > Math.abs(this.leanAsked) + 1e-9;
        const up = this.phaseDuration === 0 || this.phaseTime >= STAND_READY;
        const still = Math.abs(this.leg.rest - this.leanIn.rest) < LEAN_IN_STILL * h;
        this.leanIn.rest = this.leg.rest;
        const quick = out && up && still && this.snap <= 0 && !this.frontPumpBusy();
        if (quick) pace = Math.max(pace, (1 + Math.max(0, Math.min(1, (-this.leg.rest - LEAN_IN_FROM) / (LEAN_IN_FULL - LEAN_IN_FROM)))) * paced);
      }
      // `quickHands`: after a quick push of the stick up to twice as fast again, on the way out alone. Off, or after a slow one, `quickLean` is 0 and nothing is touched.
      if (this.quickHands) {
        this.quickLean = this.quickHands.leanAt(speed);
        this.quickSpeed = speed;
        if (this.quickLean > 0 && (own * this.leanAsked < 0 || Math.abs(own) > Math.abs(this.leanAsked) + 1e-9)) pace *= 1 + this.quickLean;
      }
      // `turnForce`: on the way out the lean asked goes at least at the rider's own pace in every stance.
      if (this.turnForce && this.snapping <= 0 && (own * this.leanAsked < 0 || Math.abs(own) > Math.abs(this.leanAsked) + 1e-9)) pace = this.turnForce.softly(Math.max(pace, paced), Math.abs(own - this.leanAsked));
      if (this.wallTurn?.on) pace = Math.max(pace, this.wallTurn.its.pace);
      this.leanAsked += Math.max(-pace * h, Math.min(pace * h, towardOwn));
      if (this.bfPace && Math.abs(own - this.leanAsked) < 1e-9) this.bfPace = false;
      if (this.rdPace && Math.abs(own - this.leanAsked) < 1e-9) this.rdPace = false;
      if (this.epPace && Math.abs(own - this.leanAsked) < 1e-9) this.epPace = false;
      if (this.entryPace) this.entryPaceProbe.pc = this.epPace ? 1 : 0;
      if (this.reverseDip) this.reverseDipProbe.pc = this.rdPace ? 1 : 0;
      if (this.boardFirst) this.boardFirstProbe.pc = this.bfPace ? 1 : 0;
      // Step 3.6j (`turnFirst: 'on'`): the tilt the stick asks, steer × the ankles' range, gated and eased as the lean
      // asked is; and the felt vertical's lean now, from the capture point's own felt vector.
      if (this.turnFirstMode === 'on') {
        const tiltOwn = most > 0 ? this.steer * this.restRange() : 0;
        const towardTilt = (tiltOwn - this.tiltAsked) * (1 - Math.exp(-h / REFERENCE_TIME));
        this.tiltAsked += Math.max(-pace * h, Math.min(pace * h, towardTilt));
      }
      if (this.turnFirstMode !== undefined) {
        const felt = this.feltScratch.copy(this.pairFelt);
        if (this.deckFelt) felt.applyQuaternion(board.orientation);
        this.feltLean = feltLeanAbout(felt, this.heading, this.feltTurn);
      }
    }
    // Step 3.8d (`turnDip`, a diagnostic): the dip's clock. It starts as the stick leaves its deadband with Compress held
    // (not the crouch, not Snap), and stops when the stick comes back inside it. Off, nothing here runs.
    if (this.dipOn) {
      const out = Math.abs(this.steer) > STEER_DEADBAND;
      if (out && !this.dipSteerOut && this.compressHeld && this.snapping <= 0) this.dipClock = 0;
      else if (this.dipClock >= 0) this.dipClock = out ? this.dipClock + h : -1;
      this.dipSteerOut = out;
    }
    // Read-only, for probes (step 3.3f): the cap, the lean asked after it, the speed it is built on and the plane.
    this.leanProbe.cap = most;
    this.leanProbe.ask = this.predictive ? this.leanAsked : this.bankReference;
    this.leanProbe.speedThrough = speed;
    this.leanProbe.planing = this.planing ? 1 : 0;
    // Step 3.5a, read-only and nothing else: the request BEFORE the cap (the reference's own and the predictor's), the
    // formula's value before the planing gate, and the radius it was built on, so "what the cap binds" is a column.
    this.leanProbe.want = this.predictive ? wantOwn : wantRef;
    this.leanProbe.held = held;
    this.leanProbe.radius = radius;
    if (this.freeBody) {
      this.humanBank(h, roll, rail, rollRate);
      return;
    }
    // The rest the balance wants, within what the feet can give; the upper body swings for the rest of it.
    const wanted = BANK_GAIN * (this.bankReference - this.bank.angle) - BANK_RATE_GAIN * this.bank.rate;
    // Past the rail's bite the feet no longer roll the board further onto it.
    const room = ANKLE_REST_RANGE * Math.max(0, 1 - Math.max(0, Math.abs(rail) - RAIL_BITE) / RAIL_EASE);
    const reach = rail > 0 ? Math.max(-room, Math.min(ANKLE_REST_RANGE, wanted)) : Math.max(-ANKLE_REST_RANGE, Math.min(room, wanted));
    const leanSide = Math.sign(this.bankReference);
    this.railAhead = leanSide * rail + Math.max(0, leanSide * rollRate) * PULL_LOOKAHEAD;
    // Steering into a lean the body lags, the feet never roll the board away from it: the upper body throws the lean.
    const asking = Math.abs(this.steer) > STEER_DEADBAND && Math.abs(this.bankReference) > UPRIGHT_BANK ? Math.sign(this.bankReference) : 0;
    const lagging = Math.abs(this.bankReference - this.bank.angle) > ANKLE_REST_RANGE / BANK_GAIN;
    // The projection: extending out of a crouch or Compress with no lean asked for, the feet hold the board neutral.
    const projecting = this.extending && this.planing && Math.abs(this.steer) <= STEER_DEADBAND && !this.hand
      && Math.abs(this.bank.angle) > UPRIGHT_BANK;
    const lean = projecting ? 0 : reach * asking > 0 && lagging ? 0 : reach;
    this.swingStep(h, wanted - lean);
    this.ankleRest += (lean - this.ankleRest) * (1 - Math.exp(-h / BALANCE_LAG));
    // Backward Euler on the ankle: over the substep the bank and the roll move at their rates after the solve.
    this.setAnkle(ANKLE_STIFFNESS * (this.bank.angle - roll - this.ankleRest) + (ANKLE_STIFFNESS * h + ANKLE_DAMPING) * (this.bank.rate - rollRate), this.bank.angle - roll);
  }

  /**
   * The new surfer standing (step 3.2, `HumanBalance`): the bank's ankle and the hip across as a human's.
   * - The ankle: `bankSpeed` is the body's speed across relative to the board under it (no drive carries it), so the
   *   passive spring and damper (HUMAN_ANKLE_STIFFNESS, HUMAN_ANKLE_DAMPING) act on the ankle's own angle and rate,
   *   implicitly in the solve, at once and with no lag (P4e's Mode A came from the old drive's one-substep lag).
   * - Its rest: the bank law's form, δ = K_ref θ_ref − G θ − G_r θ̇, but on the body's own bank and bank rate as sensed
   *   BALANCE_DELAY ago (the vestibular sense), the lean asked for not delayed (the rider's own), all through MOTOR_LAG;
   *   within the feet's reach and the rail's bite as before. The gains (HUMAN_BANK_*) are the roll model's
   *   (`rollModel.ts`, `humanRollModes`): any feedback on the bank's angle rings through the delay.
   * - The hip across (the swing rotor) takes what the rest asks past HIP_SHARE of the feet's reach, within the
   *   stance's hip range and with the arms' inertia (`HumanBalance.swingInertia`), through the same delay and lag.
   * The old's "lagging" rule (the feet never counter-steer into a lean the body lags; the swing throws it) is kept in
   * form; with no gain on the bank's angle it never acts.
   */
  private humanBank(h: number, roll: number, rail: number, rollRate: number): void {
    if (this.predictive) {
      this.predictiveBank(h, roll, rail, rollRate);
      return;
    }
    const human = this.human;
    const relative = this.bankSpeed / this.legLength;
    human.sense(h, this.bank.angle);
    this.bank.rate = human.bankRate;
    const bank = human.sensedBank();
    const wanted = this.bankForward * this.bankReference - this.bankGain * bank - this.bankRateGain * human.sensedBankRate() - this.anklePlumb * roll;
    // Step 3.3k: the bound on the commanded rest, ANKLE_REST_RANGE unless `ankleRange` reads it off the live sole.
    const range = this.restRange();
    this.ankleRoom = range;
    const room = range * Math.max(0, 1 - Math.max(0, Math.abs(rail) - RAIL_BITE) / RAIL_EASE);
    this.ankleBite = room;
    const reachRest = rail > 0 ? Math.max(-room, Math.min(range, wanted)) : Math.max(-range, Math.min(room, wanted));
    const leanSide = Math.sign(this.bankReference);
    this.railAhead = leanSide * rail + Math.max(0, leanSide * rollRate) * PULL_LOOKAHEAD;
    const asking = Math.abs(this.steer) > STEER_DEADBAND && Math.abs(this.bankReference) > UPRIGHT_BANK ? Math.sign(this.bankReference) : 0;
    const lagging = this.bankGain > 0 && Math.abs(this.bankReference - bank) > ANKLE_REST_RANGE / this.bankGain;
    const projecting = this.extending && this.planing && Math.abs(this.steer) <= STEER_DEADBAND && !this.hand
      && Math.abs(this.bank.angle) > UPRIGHT_BANK;
    const lean = projecting ? 0 : reachRest * asking > 0 && lagging ? 0 : reachRest;
    // The hip across: what the command asks past HIP_SHARE of the feet's reach, within the stance's range.
    const ankleShare = Math.max(-HIP_SHARE * ANKLE_REST_RANGE, Math.min(HIP_SHARE * ANKLE_REST_RANGE, lean));
    this.humanSwingStep(h, -SWING_SERIES * (wanted - ankleShare) + this.hipDrive(human), stanceRoom(this.stanceDepth, this.stanceReach).hipRange, human.swingInertia);
    this.ankleRest = human.lagRest(h, lean, this.ankleRestRate);
    this.setAnkle(HUMAN_ANKLE_STIFFNESS * (this.bank.angle - roll - this.ankleRest) + (HUMAN_ANKLE_STIFFNESS * h + (WOBBLE.ankleDamp === 1 ? HUMAN_ANKLE_DAMPING : HUMAN_ANKLE_DAMPING * WOBBLE.ankleDamp)) * relative, this.bank.angle - roll);
  }

  /**
   * **The hip's trigger** (step 3.2x): the swing rotor's demand from the capture point, N·m — HIP_CAPTURE_GAIN times
   * how far past HIP_SHARE of the feet's half-width across the capture point was BALANCE_DELAY ago
   * (`HumanBalance.sensedCaptureHip`, signed board +x).
   *
   * Its sign. A positive `swingTorque` turns the upper body toward +x about the heading and, by its own reaction
   * through the feet, pushes the body's centre of mass toward −x (`solveStep`: `rhs[7] -= h × swingTorque / length`,
   * row 7 being the body's across rate on the leg, and `rhs[3..5] -= h × swingTorque × rollAxis`, the board's share of
   * the same couple). So a capture point gone to +x is answered by a positive torque. Nothing here is a new force:
   * this is the rotor the hip already drove from the ankle's overflow, given the signal the design always named, and
   * its reaction is booked on the board and in the work ledger exactly as before.
   */
  private hipDrive(human: HumanBalance): number {
    return this.hipCapture !== 0 ? this.hipCapture * human.sensedCaptureHip : 0;
  }

  /**
   * Step 3.8d (`leanMetres`): the lean the balance is asked, on its own tick, for the lean `lean` (rad, the rider's sign).
   * The added lean (k − 1) × the lean (or × the stick's share of it, `'…-stick'`) moves at most the lean's own pace per tick,
   * which binds only when k or the stick changes faster than the lean; the total stays within the larger of the cap the
   * speed holds and the stick's lean itself.
   */
  private metresLean(lean: number, speed: number, rail: number): number {
    const deep = Math.min(1, Math.max(0, this.crouchAsked) + Math.max(0, this.compressAsked));
    let k = 1;
    if (deep > 0) {
      const full = this.metresMode === 'height' ? ANKLE_LEVER_TALL / Math.max(0.3, this.legLength)
        : this.predictor.momentRatio(speed, WOBBLE.designDepth < 0 ? this.yawDepth : WOBBLE.designDepth, rail);
      k = 1 + (Math.max(1, Math.min(LEAN_METRES_MAX, full)) - 1) * deep;
    }
    const side = Math.sign(lean);
    const base = this.metresStick ? side * Math.min(Math.abs(lean), Math.max(0, side * this.metresStickAsk)) : lean;
    const step = this.leanPace * CONTROL_STEP;
    this.metresExtra += Math.max(-step, Math.min(step, (k - 1) * base - this.metresExtra));
    const bound = Math.max(Math.abs(lean), this.leanProbe.cap);
    let sent = Math.max(-bound, Math.min(bound, lean + this.metresExtra));
    // `'…-body'`: the stick itself (before the cap) asks less than the lean asked (let go or eased) and a deep stance is held: the lean sent is at
    // most the body's own lean as the balance predicts it now (`predicted[2]`, the model's sign, so −), or the stick's own
    // ask if larger. Only ever lowers the lean sent; with the stick holding the lean, the plain arm, bit for bit.
    if (this.metresBody && deep > 0 && side !== 0 && side * this.metresStickWant < Math.abs(lean) - 1e-9) {
      const body = -side * (this.predictor.predicted[2] ?? 0);
      const most = Math.max(0, body, side * this.metresStickAsk);
      if (Math.abs(sent) > most) sent = side * most;
    }
    this.metresProbe.k = k;
    this.metresProbe.extra = this.metresExtra;
    this.metresProbe.sent = sent;
    return sent;
  }

  /**
   * Step 3.8e (`rollEdge`): the lean the balance is asked, on its own tick, for the lean `lean` (rad, the rider's sign) the
   * stick (and `leanMetres`) would send. The board's roll and the rider's moment toward the steer are the balance's own
   * prediction of now (`predicted`, the model's signs: φ̂ = x₀, θ̂ = x₂, δ̂ = x₈, their rates x₁, x₃; the moment the model's
   * ankle torque k (θ̂ − φ̂ − δ̂) + c (θ̂̇ − φ̂̇), the body's own spring and damper). While a deep stance (or, `'tall'`, any)
   * and the stick past its deadband are both held and both reach the edge, the cut grows toward the lean less the body's
   * own lean at the lean's pace; otherwise it eases back to 0 at the same pace. The cut is never negative and never more
   * than the lean itself, so the lean sent is never more than `lean` and never on the other side. A cut of 0 returns `lean`
   * itself, bit for bit.
   */
  private edgeLean(lean: number, twist: number): number {
    const levels = this.edgeLevels!;
    const side = Math.sign(lean);
    if (side !== this.edgeSide) { this.edgeCut = 0; this.edgeOn = false; this.edgeSide = side; this.edgeLast = 0; }
    const deep = this.edgeTall || Math.max(0, this.crouchAsked) + Math.max(0, this.compressAsked) > 0;
    const held = Math.abs(this.steer) > STEER_DEADBAND;
    const now = this.predictor.predicted;
    // Step 3.8g (`'ahead'`): the key from the balance's own loop run forward (the lean and twist asked held), only while it
    // can act; otherwise, and at a horizon of 0, `predicted` itself, as 3.8e.
    let x: readonly number[] = now;
    if (this.edgeAheadSteps > 0 && deep && held && side !== 0) {
      this.predictor.ahead(-lean, -twist, this.edgeAheadAt, this.edgeAheadOut);
      x = this.edgeAheadOut[0];
    }
    const roll = -side * x[0];
    const body = -side * now[2];
    const moment = -side * (HUMAN_ANKLE_STIFFNESS * (x[2] - x[0] - x[8]) + HUMAN_ANKLE_DAMPING * (x[3] - x[1]));
    if (!deep || !held || side === 0) this.edgeOn = false;
    else if (this.edgeOn) this.edgeOn = roll >= levels.roll - ROLL_EDGE_BAND.roll && moment >= levels.moment - ROLL_EDGE_BAND.moment;
    else this.edgeOn = roll >= levels.roll && moment >= levels.moment;
    const most = Math.max(0, side * lean);
    const want = this.edgeOn ? Math.max(0, most - Math.max(0, body)) : 0;
    const step = this.leanPace * CONTROL_STEP;
    let cut = Math.max(0, this.edgeCut + Math.max(-step, Math.min(step, want - this.edgeCut)));
    // `'keep'`: the stick let go, the cut comes out no faster than the lean itself comes down, so the lean sent never rises.
    if (this.edgeKeep && !held && this.edgeCut > 0) cut = Math.max(cut, most - this.edgeLast);
    this.edgeCut = Math.min(most, cut);
    if (this.edgeKeep) this.edgeLast = most - this.edgeCut;
    this.edgeProbe.on = this.edgeOn ? 1 : 0;
    this.edgeProbe.roll = roll;
    this.edgeProbe.moment = moment;
    this.edgeProbe.cut = this.edgeCut;
    return this.edgeCut === 0 ? lean : lean - side * this.edgeCut;
  }

  /**
   * Step 3.8g (the `edgeReadout` knob, probes only): the balance's own loop run forward from `predicted` with the lean
   * `lean` and the twist `twist` asked (the rider's signs) held, its board's roll and rider's moment at each of
   * EDGE_AHEAD_READ's horizons into `aheadProbe` (the rider's sign). Only while the stick is past its deadband; reads only.
   */
  private aheadRead(lean: number, twist: number): void {
    const p = this.aheadProbe;
    p.on = Math.abs(this.steer) > STEER_DEADBAND ? 1 : 0;
    if (!p.on) return;
    this.predictor.ahead(-lean, -twist, this.aheadReadAt, this.aheadReadOut);
    this.aheadReadOut.forEach((x, i) => {
      p.roll[i] = -x[0];
      p.moment[i] = -(HUMAN_ANKLE_STIFFNESS * (x[2] - x[0] - x[8]) + HUMAN_ANKLE_DAMPING * (x[3] - x[1]));
    });
  }

  /**
   * Step 3.8c: the across ankle's impedance scale, min(1, L / L₀), L the leg's length now: L₀ ANKLE_LEVER_TALL with the
   * `ankleLever` switch, the knob's own value with the diagnostic knob (`wobbleKnobs.ts`, `ankleLever`).
   */
  private ankleLeverScale(): number {
    return Math.min(1, this.legLength / Math.max(1e-6, this.ankleLevered ? ANKLE_LEVER_TALL : WOBBLE.ankleLever));
  }

  /**
   * The new surfer standing free (step 3.2e, the advisor's ruling 29i): balance by prediction (`PredictiveController`,
   * 3.2d's design). On its own clock (CONTROL_STEP of simulated time, whatever the frame or the substeps), the controller
   * takes the senses (the body's own bank and its rate, the head's yaw rate, the twist and its rate, the ankle's own angle
   * and rate; they reach it BALANCE_DELAY late, never the slip), the board's speed through the water and the leg's depth,
   * and the bank and twist asked for, and sends two commands held until its next tick: the ankle's rest and the twist's
   * torque. Its signs are the model's (x forward, y right): every angle and moment here is the other way.
   * - The ankle as 3.2's: the rest within the feet's reach and the rail's bite, through the motor lag; the passive spring
   *   and damper implicit in the solve. The hip across takes what the command asks past HIP_SHARE of the reach.
   * - The twist's torque through the motor lag (`twistBody.active`), within the hips' strength and the feet's grip.
   */
  private predictiveBank(h: number, roll: number, rail: number, rollRate: number): void {
    const human = this.human;
    const relative = this.bankSpeed / this.legLength;
    const bank = this.readsAnkle ? roll + this.ownAnkle : this.bank.angle;
    human.sense(h, bank);
    this.bank.rate = human.bankRate;
    // Step 3.2p (ruling 29w item 1): the board's own heave and pitch, sensed the way a rider senses them. Both were
    // already measured in the game and neither was connected to the balance.
    // - The load through the feet: `captureLoad` is the water's push on the rider through the feet along the board's
    //   up this substep, in body weights, straight off the contact ledger. In m/s² and less the slow part the soles
    //   have adapted to, it is the deck's own vertical acceleration and it is zero in any steady trim and in any
    //   steady turn, whatever the bank, the face's slope or the apparent gravity - which is where the model's heave
    //   states are zero. A pressure sense that did not adapt would read a banked turn's own load as a sinking board.
    // - The board's nose-up pitch rate, about the heading's forward crossed with the world's up. Absolute, not
    //   relative to the water, because that is what the canals sense; the water's slope turns far slower than the
    //   board's own mode, measured in the game at about 1 to 1.5 Hz (`boardmode.probe.ts`).
    // Both go into the same sense line as the other seven, so both arrive BALANCE_DELAY late, as a rider's do.
    const felt = (this.captureLoad - 1) * WATER.gravity;
    if (!this.loadReady) {
      // The soles adapt from what they first feel, not from nothing. Without this the first frame of a placed start
      // hands the filter a −9.8 m/s² step (`captureLoad` is zero until the contact ledger has run once), the filter
      // reads it as the board dropping away, and the rider is down in 0.22 s. Measured: it was.
      this.loadSlow = felt;
      this.loadReady = true;
    } else {
      this.loadSlow += (felt - this.loadSlow) * (1 - Math.exp(-h / LOAD_ADAPT));
    }
    // Unloaded feet sense no change in load, which is the same condition the capture point is read under (CAPTURE_LOAD).
    this.loadSense = this.captureLoad > 0 ? felt - this.loadSlow : 0;
    this.pitchRateSense = this.boardSpin.dot(this.scratch.set(-1, 0, 0).applyQuaternion(this.heading));
    // Step 3.3k: the bound on the commanded rest, read once a frame so the predictor's own `limits.ankle` — which is
    // also what its forward model is fed — and the clamp below cannot disagree. ANKLE_REST_RANGE unless `ankleRange`.
    const range = this.restRange();
    this.ankleRoom = range;
    const tb = this.twistBody;
    // Step 3.3p (`waterHeel: 'tilt'`): the face's own tilt under the board — the angle the measured `rail` is `roll`
    // less, which is `atan2(waterUp · side, waterUp.y)`, read here because the block below shadows `rail` with the
    // SCHEDULE's rail (the lean asked for). The model's `φ` is `−roll` [R, `sense[5] = −(bank.angle − roll)` below],
    // so the heel the water's own terms must be read at is `−tilt` in the model's sign. Zero with the switch off,
    // and then nothing in the controller reads it (`Design.gammaD` is undefined).
    const faceTilt = this.waterHeel ? -(roll - rail) : 0;
    // Step 3.5r (`faceTrim`): the same tilt, handed to the controller as the face's own sensed input. 0 with it off.
    const faceSense = this.faceTrim ? -(roll - rail) : 0;
    // `turnForce`: in a turn the balance knows the rail it has, and how much of its ankles the rail's bite has left it, in its own signs. Off, or without the stick, their whole range as ever.
    const railNow = this.turnForce?.rides ? rail : undefined, bitten = range * Math.max(0, 1 - Math.max(0, Math.abs(rail) - RAIL_BITE) / RAIL_EASE);
    const ankles: number | [number, number] = railNow === undefined ? range : rail > 0 ? [-range, bitten] : [-bitten, range];
    if (this.controlDue <= 1e-9) {
      this.controlDue += CONTROL_STEP;
      const turn = this.up.dot(this.boardSpin);
      const upper = tb.coupled ? tb.upper : turn + tb.rate;
      const sense = this.senseScratch;
      sense[0] = -bank;
      // The bank's rate as the canals sense it: the body's own angular rate (its rate on the board and the board's roll rate).
      sense[1] = this.rateSense === 'difference' ? -this.bank.rate : -(relative + rollRate);
      sense[2] = -upper;
      sense[3] = -tb.angle;
      sense[4] = -(upper - turn);
      sense[5] = -(bank - roll);
      sense[6] = -relative;
      // Step 3.2p: the load and the board's pitch rate. Both are + up and + nose up in the model's own sense, which is
      // a physical direction and not an axis, so neither turns over as the angles across do.
      sense[7] = this.loadSense;
      sense[8] = this.pitchRateSense;
      const forward = this.localScratch.set(0, 0, 1).applyQuaternion(this.heading);
      const speed = this.boardVelocity.dot(forward) - this.waterFlow.x * forward.x - this.waterFlow.z * forward.z;
      const grip = FOOT_FRICTION * Math.max(0, this.legLoad) * TWIST_GRIP_SPAN;
      // The ankle's command is let past the feet's reach (the hip takes the rest); the predictor is fed what the ankle sent.
      // Step 3.2f: the schedule's rail is the rail that holds the lean asked for. The turn's pull at a rail is
      // `railPull` of what that rail's own lean would balance (0.76-0.88 measured), so the rail is a little more than
      // the lean: tan(lean) = pull × tan(rail). Two passes, since the pull itself goes with the rail.
      let rail = Math.abs(this.leanAsked);
      // Step 3.5w (`plantSpeed`): the pull is the water's table's, read at the speed the design reads it at.
      const pullSpeed = this.plantSpeedMap !== undefined ? equivalentSpeed(speed, this.plantSpeedMap) : speed;
      // Step 3.9v phase 2 (`fastRail`): the pull of the balance's own rail table; today's by default.
      for (let k = 0; k < 2; k += 1) rail = Math.atan(Math.tan(Math.min(MAX_BANK, Math.abs(this.leanAsked))) / railPull(pullSpeed, rail, this.railTable));
      rail = Math.min(this.railCap, rail);
      // Step 3.5s (`holdLine`): the board's heading from the latched line, in the model's sign (its y is the board's
      // right, the world heading's + is the nose to the left), and the lean cap the stick's own ask has now.
      const hold = this.holdLineRef ? { heading: -this.standingLineError, cap: this.leanProbe.cap } : undefined;
      // Step 3.6c's diagnostic knob (`wobbleKnobs.ts`, `designDepth`; off by default, read by no address).
      // Step 3.6i: the entry mark, kept only when a switch asks; otherwise the call as it ships.
      if (this.entryMarked) {
        const deep = this.crouchAsked > 0 || this.compressAsked > 0;
        if (this.snapping > 0) this.entryOn = false;
        else if (deep) this.entryOn = true;
        else if (this.entryOn && Math.abs(this.leanAsked) < 1e-6 && this.yawDepth < ENTRY_TALL_DEPTH) this.entryOn = false;
      }
      // Step 3.6j (`turnFirst`): the felt lean and the tilt, in the model's signs, every tick; acting unless Snap is held.
      const firstOn = this.turnFirstMode !== undefined && this.snapping <= 0;
      // Step 3.6x (`plannedTurn`, a probe's only): the lean and the twist the balance is asked, and its commands' planned
      // part, on this tick. With no plan these are the lean and twist asked, and nothing else is touched, bit for bit.
      let leanIn = this.leanAsked;
      let twistIn = this.twistAsked;
      // Step 3.6z (`flows`): the planner's own plan ends once its window is over and the stick is back inside the
      // deadband, so the next press chooses again. Without a library entry it never set one, and nothing happens here.
      if (this.flows) this.flowRelease();
      if (this.plannedTurn) [leanIn, twistIn] = this.planTick(this.plannedTurn);
      if (this.flows) this.flowLean = leanIn;
      // Step 3.8d (`leanMetres`): the deep stances asked for tall's moment. Off, `leanIn` is untouched, bit for bit.
      if (this.metresMode) leanIn = this.metresLean(leanIn, speed, rail);
      // Step 3.8e (`rollEdge`): the board stopped before the edge while the stick is held. Off, `leanIn` is untouched.
      // Step 3.8g (the `edgeReadout` knob, probes only): the key ahead logged at every horizon, before any edge; reads only.
      if (WOBBLE.edgeReadout > 0) this.aheadRead(leanIn, twistIn);
      if (this.edgeLevels) leanIn = this.edgeLean(leanIn, twistIn);
      // Step 3.8p (`boardFirst`): inside the reversal's window, the hips' (and the feet's) commands held the new way.
      if (this.boardFirst) this.boardFirstTick(turn, roll, range, Math.min(TWIST_BODY_TORQUE, grip));
      // `waterPicture`: whether a stance is held (Crouch, Compress, Snap), and how far Snap is, for its share of the command; the least share of the plan's quick gains; and the water's tilt
      // across the board as this substep's `planingStep` found it, which `face` reads; and the stick, for `slowBoard`. Off, nothing runs here.
      if (this.waterBalance) { this.waterBalance.stanceHeld = this.heldDepth > 0; this.waterBalance.snapping = this.snapping; this.waterBalance.quickLeast = this.quickLeast; this.waterBalance.waterTilt = this.waterTiltAcross(); this.waterBalance.stick = this.steer; this.waterBalance.quickLean = this.quickLean; if (this.turnForce) { this.waterBalance.leanMost = this.turnForce.most; this.waterBalance.leanBack = this.turnForce.back; this.waterBalance.aimTop = this.turnForce.most === undefined ? Infinity : this.turnForce.aimTop; this.waterBalance.railNow = railNow; this.waterBalance.loose = this.turnForce.loose; } }
      // `snapMove: 'wall'`: where the feet press across the board and the hips' twist, as long as the turn asks for them.
      if (this.wallTurn) this.wallTurn.hold(this.predictor.held, sense[5], sense[6], this.human.frozen ? undefined : this.human.state.across, this.feetLoad, this.twistBody, -sense[0]);
      const u =this.turnFirstMode !== undefined
        ? this.predictor.tick(sense, speed, WOBBLE.designDepth < 0 ? this.yawDepth : WOBBLE.designDepth, firstOn && this.turnFirstMode === 'on' ? -(HAND_BEND * this.handBend * HOLD_BANK) : -leanIn, -twistIn, { ankle: ankles, twist: Math.min(TWIST_BODY_TORQUE, grip) }, rail, faceTilt, faceSense, hold, this.entryOn,
          { active: firstOn, felt: -this.feltLean, tilt: -this.tiltAsked, railCap: this.railCap })
        : this.entryMarked
        // Step 3.6w: the stick held past its deadband, read by the controller only under `CalmTurn.slipEnd`.
        ? this.predictor.tick(sense, speed, WOBBLE.designDepth < 0 ? this.yawDepth : WOBBLE.designDepth, -leanIn, -twistIn, { ankle: ankles, twist: Math.min(TWIST_BODY_TORQUE, grip) }, rail, faceTilt, faceSense, hold, this.entryOn, undefined, Math.abs(this.steer) > STEER_DEADBAND)
        : this.predictor.tick(sense, speed, WOBBLE.designDepth < 0 ? this.yawDepth : WOBBLE.designDepth, -leanIn, -twistIn, { ankle: ankles, twist: Math.min(TWIST_BODY_TORQUE, grip) }, rail, faceTilt, faceSense, hold);
      // Step 3.6z (`flows`): on the stick's first tick past the deadband, the planner chooses from the library on what the
      // controller had on this tick. A plan's parts are all 0 at τ = 0, so latched now it rides exactly as 3.6x's hook
      // latched on this tick would. With an empty library nothing is chosen and nothing is set.
      if (this.flows) this.flowChoose(sense, speed, WOBBLE.designDepth < 0 ? this.yawDepth : WOBBLE.designDepth, rail, faceTilt, faceSense);
      this.schedRail = rail;
      this.schedTilt = this.faceTrim ? faceSense : faceTilt;
      this.heldAnkleRaw = -this.predictor.raw[0];
      this.heldTwist = -(this.snapMove?.winds(u[1], this.twistBody) ?? u[1]);
    }
    this.controlDue -= h;
    const wanted = this.heldAnkleRaw - this.anklePlumb * roll;
    const room = range * Math.max(0, 1 - Math.max(0, Math.abs(rail) - RAIL_BITE) / RAIL_EASE);
    this.ankleBite = room;
    const lean = rail > 0 ? Math.max(-room, Math.min(range, wanted)) : Math.max(-range, Math.min(room, wanted));
    const leanSide = Math.sign(this.bankReference);
    this.railAhead = leanSide * rail + Math.max(0, leanSide * rollRate) * PULL_LOOKAHEAD;
    // The hip across: what the command asks past HIP_SHARE of the feet's reach, within the stance's range.
    const ankleShare = Math.max(-HIP_SHARE * ANKLE_REST_RANGE, Math.min(HIP_SHARE * ANKLE_REST_RANGE, lean));
    const hipDemand = -SWING_SERIES * (wanted - ankleShare) + this.hipDrive(human);
    // Step 3.9l (`hipLead`): the throw's planned demand added to the rotor's own, inside its window. Off, the demand as it ships.
    this.humanSwingStep(h, this.hipLead ? hipDemand + this.hlDemand : hipDemand, stanceRoom(this.stanceDepth, this.stanceReach).hipRange, human.swingInertia);
    this.ankleRest = human.lagRest(h, lean, this.ankleRestRate);
    if (this.ankleLevered || WOBBLE.ankleLever >= 0) {
      // Step 3.8c (`ankleLever`, the switch, or its diagnostic knob; both off by default): the ankle's impedance × L / L₀.
      const s = this.ankleLeverScale();
      const c = (WOBBLE.ankleDamp === 1 ? HUMAN_ANKLE_DAMPING : HUMAN_ANKLE_DAMPING * WOBBLE.ankleDamp) * s;
      this.setAnkle(HUMAN_ANKLE_STIFFNESS * s * (bank - roll - this.ankleRest) + (HUMAN_ANKLE_STIFFNESS * s * h + c) * relative, bank - roll);
    } else {
      this.setAnkle(HUMAN_ANKLE_STIFFNESS * (bank - roll - this.ankleRest) + (HUMAN_ANKLE_STIFFNESS * h + (WOBBLE.ankleDamp === 1 ? HUMAN_ANKLE_DAMPING : HUMAN_ANKLE_DAMPING * WOBBLE.ankleDamp)) * relative, bank - roll);
    }
    tb.active += (this.heldTwist - tb.active) * (1 - Math.exp(-h / MOTOR_LAG));
  }

  /**
   * **Step 3.6x: one control tick of a probe's planned turn** (`plannedTurn.ts`). The plan's clock starts on the first
   * tick with the stick past `STEER_DEADBAND` and latches the stick's side then; the plan's values are toward the steer,
   * so each part is that side times the value, in the rider's signs. Returns the lean and the twist the balance is asked
   * on this tick (rad, the rider's signs) and sets the controller's planned commands (its own signs; `tick` adds them
   * before its clamps). The total lean asked stays within what the full stick asks now (`planLeanBound`), or within
   * today's own ask where that is larger, and the total twist asked within TWIST_BODY_RANGE; a part that is 0 adds
   * nothing and clamps nothing.
   */
  /**
   * **Step 3.8p: the reversal's trigger** (`boardFirst`), on each substep before the lean asked moves. The stick past its
   * deadband on the side opposite to the last side it was past, within BOARD_FIRST_CROSS of leaving that side and with
   * Snap not held, opens the window on the new side (and, with `'pace'`, doubles the lean's pace). The window and the
   * pace shut once the stick leaves the new side; Snap shuts the window.
   */
  private boardFirstStick(h: number): void {
    const side = Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : 0;
    const p = this.boardFirstProbe;
    if (this.bfSide !== 0 && side !== this.bfSide) {
      if (this.bfTicks >= 0) p.end = 3;
      this.bfTicks = -1;
      this.bfPace = false;
      this.bfSide = 0;
    }
    if (this.snapping > 0 && this.bfTicks >= 0) { this.bfTicks = -1; p.end = 4; }
    if (side === 0) {
      this.bfSinceOut += h;
      return;
    }
    if (this.bfLastSide === -side && this.bfSinceOut <= BOARD_FIRST_CROSS && this.snapping <= 0) {
      this.bfSide = side;
      this.bfTicks = 0;
      this.bfPace = this.boardFirst === 'pace';
      p.n += 1;
    }
    this.bfLastSide = side;
    this.bfSinceOut = 0;
  }

  /**
   * **Step 3.8p: one control tick of the board-first window** (`boardFirst`). Keeps the board's yaw rate (`turn`, rad/s
   * about the up axis, + toward the board's +x) and the body's lean over the deck (rad) as the rider feels them,
   * BOARD_FIRST_DELAY ticks late. While the window is open it ends on the felt yaw rate the new way, at BOARD_FIRST_CAP,
   * or not at all; open, the twist's command is held the new way at `twistLimit` (this file's rider signs: the active
   * torque + yaws the board's nose toward +x, and the controller's command is its negative), and under `'feet'` and
   * `'pace'` the ankle's rest is held at `range` toward the old side while the felt lean over the deck the old way is under
   * `range`. Shut, the controller's held commands are NaN and it runs its own loop.
   */
  private boardFirstTick(turn: number, roll: number, range: number, twistLimit: number): void {
    const p = this.boardFirstProbe;
    this.bfYaw.push(turn);
    this.bfAnkle.push(this.bank.angle - roll);
    if (this.bfYaw.length > BOARD_FIRST_DELAY + 1) { this.bfYaw.shift(); this.bfAnkle.shift(); }
    const feltYaw = this.bfYaw[0];
    const feltAnkle = this.bfAnkle[0];
    const held = this.predictor.held;
    let feet = false;
    if (this.bfTicks >= 0) {
      const s = this.bfSide;
      if (this.bfTicks > 0 && s * feltYaw > 0) { this.bfTicks = -1; p.end = 1; }
      else if (this.bfTicks * CONTROL_STEP >= BOARD_FIRST_CAP - 1e-9) { this.bfTicks = -1; p.end = 2; }
      if (this.bfTicks >= 0) {
        held[1] = -s * twistLimit;
        // The guard: the feet drive only while the body's lean over the deck the old way, as the rider feels it, is under
        // the ankle's rest range (past it the ankle's rest could not bring the body back over the feet).
        feet = this.boardFirst !== 'hips' && -s * feltAnkle < range;
        held[0] = feet ? s * range : Number.NaN;
        this.bfTicks += 1;
      }
    }
    if (this.bfTicks < 0) { held[0] = Number.NaN; held[1] = Number.NaN; }
    p.on = this.bfTicks >= 0 ? 1 : 0;
    p.ft = feet ? 1 : 0;
    p.tk = this.bfTicks;
    p.sd = this.bfSide;
    p.fy = this.bfSide * feltYaw;
    p.fa = -this.bfSide * feltAnkle;
  }

  /** Step 3.8p: the reversal and its senses forgotten (a fall, a landing); `end` the probe's reason if a window was open. */
  private boardFirstReset(end: number): void {
    if (this.bfTicks >= 0) this.boardFirstProbe.end = end;
    this.bfLastSide = 0;
    this.bfSinceOut = 0;
    this.bfSide = 0;
    this.bfTicks = -1;
    this.bfPace = false;
    this.bfYaw.length = 0;
    this.bfAnkle.length = 0;
    const p = this.boardFirstProbe;
    p.on = 0; p.ft = 0; p.pc = 0; p.tk = -1;
  }

  /**
   * **Step 3.8r: the reversal's trigger and clocks** (`reverseDip`), on each substep before the lean asked moves. The
   * trigger is 3.8p's (`boardFirstStick`): the stick past its deadband on the side opposite to the last side it was past,
   * within BOARD_FIRST_CROSS of leaving that side, Snap not held. At a reversal the sink starts (if the stance held has a
   * rung below it), the pace doubles (`'sink-pace'`, `'up-pace'`) and, with Compress held and not the crouch, Compress is
   * let go (`'up-pace'`). The stick leaving the new side starts the sink's return, ends the let-go and the doubled pace;
   * Snap ends all three at once. A new reversal during the return starts the sink again. With `'sink-pace-compress'`
   * (step 3.8t) a reversal without Compress held (not the crouch) on its frame is counted and does nothing else: no
   * sink, no doubled pace, and a sink already running goes on as it was.
   */
  private reverseDipStick(h: number): void {
    const side = Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : 0;
    const p = this.reverseDipProbe;
    let reversal = false;
    if (this.rdSide !== 0 && side !== this.rdSide) {
      this.rdSide = 0;
      this.rdPace = false;
      this.rdUp = -1;
      if (this.rdClock >= 0 && this.rdReturnAt < 0) this.rdReturnAt = this.rdClock;
    }
    if (side === 0) this.rdSinceOut += h;
    else {
      if (this.rdLastSide === -side && this.rdSinceOut <= BOARD_FIRST_CROSS && this.snapping <= 0) reversal = true;
      this.rdLastSide = side;
      this.rdSinceOut = 0;
    }
    // `turnBack: 'long'`: the legs begin to fold by themselves a moment after the stick has gone over, and the sink goes with them.
    if (this.turnForce?.foldBegins && this.rdSide === 0 && side !== 0) reversal = true;
    if (this.snapping > 0) {
      this.rdClock = -1;
      this.rdReturnAt = -1;
      this.rdShare = 0;
      this.rdUp = -1;
      this.rdPace = false;
    } else if (reversal && this.rdCompressOnly && !this.compressHeld) {
      // Step 3.8t: the gate closed (standing tall or in the crouch): counted only; the clocks run on as without it.
      p.n += 1;
      if (this.rdClock >= 0) this.rdClock += h;
    } else if (reversal) {
      this.rdSide = side;
      p.n += 1;
      this.rdPace = this.rdPaced;
      if (this.rdUpOn && this.compressHeld) this.rdUp = 0;
      if (this.rdSink) {
        // From the depth the surfer is folding to by themselves, as with Low held.
        const held = Math.max(this.rdStance, CROUCH_DEPTH * (this.turnForce?.folded ?? 0));
        const rung = held < CROUCH_DEPTH - 1e-6 ? CROUCH_DEPTH : MANUAL_CROUCH_DEPTH;
        const low = held + REVERSE_DIP_HALF * (rung - held);
        if (rung > held + 1e-6) {
          this.rdClock = 0;
          this.rdReturnAt = -1;
          this.rdLow = low;
          this.rdHome = false;
        }
      }
    } else {
      if (this.rdClock >= 0) this.rdClock += h;
      if (this.rdUp >= 0) {
        this.rdUp += h;
        if (this.rdUp >= TURN_DIP_RISE) this.rdUp = -1;
      }
    }
    if (this.rdClock < 0) this.rdShare = 0;
    else {
      if (this.rdReturnAt < 0 && this.rdClock >= REVERSE_DIP_LOW - 1e-9) this.rdReturnAt = this.rdClock;
      if (this.rdReturnAt < 0) this.rdShare = 1;
      else {
        const x = Math.min(1, (this.rdClock - this.rdReturnAt) / REVERSE_DIP_RETURN);
        this.rdShare = 1 - x * x * (3 - 2 * x);
        if (x >= 1 && this.rdHome) {
          this.rdClock = -1;
          this.rdReturnAt = -1;
        }
      }
    }
    p.sd = this.rdSide;
    p.sh = this.rdShare;
    p.low = this.rdClock >= 0 ? this.rdLow : 0;
    p.up = this.rdUp >= 0 ? 1 : 0;
  }

  /**
   * **Step 3.9d: the exit** (`carveRelease`), on each substep before the pressure target is read. See
   * `AttachedRiderOptions.carveRelease` and the registration. Writes `copShift` and `standingBody.restAsk`.
   */
  private carveReleaseStep(h: number): void {
    const p = this.carveReleaseProbe;
    if (!this.freeBody || !this.upright || this.phase !== 'standing' || this.snapping > 0) {
      this.carveReleaseReset();
      return;
    }
    const side = Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : 0;
    const compressed = this.compressHeld;
    const mag = Math.abs(this.steer);
    if (side !== 0 && side === this.crSide) {
      this.crHeld += h;
      // Step 3.9e: the ease. The release acts as the stick eases back past EE_FRAC of its peak, before the centre.
      if (this.exitEarly) {
        if (!this.eeFired) {
          if (mag > this.eePeak) this.eePeak = mag;
          else if (mag < EE_FRAC * this.eePeak && mag < this.eePrev && this.crHeld >= CR_HOLD_MIN - 1e-9 && compressed) {
            p.n += 1;
            this.eeFired = true;
            this.crPhase = 2;
            this.crClock = 0;
            this.crTarget -= CR_BACK;
            this.crPush = -CR_PUSH;
            this.crPushClock = 0;
          }
        } else if (mag >= EE_FRAC * this.eePeak) {
          // The stick pushed again: the release ends (as a new steer) and the trigger re-arms from here.
          this.eeFired = false;
          this.eePeak = mag;
          this.crHeld = h;
          if (this.crPhase === 2) {
            this.crPhase = 3;
            this.crClock = 0;
            this.crFrom = this.crTarget;
            this.crPushClock = -1;
          }
        }
      }
    } else if (side !== 0) {
      this.eeFired = false;
      this.eePeak = mag;
      // An onset (from centre or straight from the other side): a release still running ends; r2 carves forward.
      const fresh = this.crSide === 0;
      this.crSide = side;
      this.crHeld = h;
      if (this.carveRelease === 'r2' && compressed && (fresh || this.crPhase !== 1)) {
        this.crPhase = 1;
        this.crTarget = CR_STEER;
        this.crPush = CR_PUSH;
        this.crPushClock = 0;
      } else if (this.crPhase === 2) {
        this.crPhase = 3;
        this.crClock = 0;
        this.crFrom = this.crTarget;
        this.crPushClock = -1;
      }
    } else if (this.crSide !== 0) {
      // The release: the stick back inside its deadband after a hold.
      const held = this.crHeld;
      this.crSide = 0;
      this.crHeld = 0;
      // Step 3.9e: the early act already ran on this side; the centre adds nothing.
      const early = this.eeFired;
      this.eeFired = false;
      this.eePeak = 0;
      if (early) {
        // nothing: the release goes on.
      } else if (held >= CR_HOLD_MIN - 1e-9 && compressed) {
        p.n += 1;
        this.crPhase = 2;
        this.crClock = 0;
        this.crTarget -= CR_BACK;
        this.crPush = -CR_PUSH;
        this.crPushClock = 0;
      } else if (this.crPhase === 1) {
        this.crPhase = 3;
        this.crClock = 0;
        this.crFrom = this.crTarget;
      }
    }
    if (this.crPhase === 2) {
      this.crClock += h;
      if ((this.crClock >= CR_PUSH_TIME - 1e-9 && Math.abs(this.crRail) < CR_FLAT) || this.crClock >= CR_MAX - 1e-9) {
        this.crPhase = 3;
        this.crClock = 0;
        this.crFrom = this.crTarget;
      }
    } else if (this.crPhase === 3) {
      this.crClock += h;
      const x = Math.min(1, this.crClock / CR_EASE);
      this.crTarget = this.crFrom * (1 - x);
      if (x >= 1) {
        this.crPhase = 0;
        this.crTarget = 0;
      }
    }
    this.eePrev = mag;
    let push = 0;
    if (this.crPushClock >= 0) {
      if (this.crPushClock < CR_PUSH_TIME - 1e-9) push = this.crPush;
      else this.crPushClock = -1;
      if (this.crPushClock >= 0) this.crPushClock += h;
    }
    this.copShift = this.crTarget;
    this.standingBody.restAsk = push;
    p.on = 1;
    p.ph = this.crPhase;
    p.sh = this.crTarget;
    p.pu = push;
    p.rl = this.crRail;
  }

  /** Step 3.9d: the exit forgotten (a fall, a landing, Snap, not standing free). */
  private carveReleaseReset(): void {
    this.crSide = 0;
    this.crHeld = 0;
    this.crPhase = 0;
    this.crClock = 0;
    this.crTarget = 0;
    this.crFrom = 0;
    this.crPush = 0;
    this.crPushClock = -1;
    this.eePeak = 0;
    this.eePrev = 0;
    this.eeFired = false;
    this.copShift = 0;
    this.standingBody.restAsk = 0;
    const p = this.carveReleaseProbe;
    p.on = 0; p.ph = 0; p.sh = 0; p.pu = 0;
  }

  /** Step 3.8r: the reversal and its clocks forgotten (a fall, a landing). */
  private reverseDipReset(): void {
    this.rdLastSide = 0;
    this.rdSinceOut = 0;
    this.rdSide = 0;
    this.rdPace = false;
    this.rdUp = -1;
    this.rdClock = -1;
    this.rdReturnAt = -1;
    this.rdShare = 0;
    this.rdHome = false;
    const p = this.reverseDipProbe;
    p.sd = 0; p.sh = 0; p.low = 0; p.up = 0; p.pc = 0;
  }

  /**
   * **Step 3.8u: the entry's trigger and the sink's clock** (`entryPace`), on each substep before the lean asked moves. The
   * onset is the stick past its deadband from inside it (3.8n's and 3.8q's `dipStep`), except when it left the other side
   * no more than BOARD_FIRST_CROSS ago (a reversal, 3.8p's and 3.8r's trigger, left alone), and not under Snap. At an onset
   * with a rung below the stance held (and with `'compress'` only while Compress is held, not the crouch) the pace doubles
   * (not with the knob `entryNoPace`) and, but for `'pace'`, the sink starts (E2's restart rule: idle or in its return).
   * The stick leaving the onset's side (back inside its deadband, as on a single turn, or straight over to the other side)
   * ends the doubled pace and starts the sink's return; Snap ends both at once.
   */
  private entryPaceStick(h: number): void {
    const side = Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : 0;
    const out = side !== 0;
    let onset = out && !this.epOut && this.snapping <= 0;
    if (onset && this.epLastSide === -side && this.epSinceOut <= BOARD_FIRST_CROSS) onset = false;
    this.epOut = out;
    if (out) {
      this.epLastSide = side;
      this.epSinceOut = 0;
    } else this.epSinceOut += h;
    // The stick off the onset's side (back inside the deadband, or straight over to the other side): the pace is the
    // shipped one again and the sink's hold ends.
    const left = this.epSide !== 0 && side !== this.epSide;
    if (left) {
      this.epSide = 0;
      this.epPace = false;
    }
    const held = this.epStance;
    const rung = held < CROUCH_DEPTH - 1e-6 ? CROUCH_DEPTH : MANUAL_CROUCH_DEPTH;
    const gated = !this.epCompressOnly || this.compressHeld;
    if (this.snapping > 0) {
      this.epClock = -1;
      this.epReturnAt = -1;
      this.epShare = 0;
      this.epPace = false;
      this.epSide = 0;
    } else if (onset && rung > held + 1e-6 && gated) {
      this.entryPaceProbe.n += 1;
      this.epSide = side;
      this.epPace = this.epPaced;
      if (this.epSink && (this.epClock < 0 || this.epReturnAt >= 0)) {
        this.epClock = 0;
        this.epReturnAt = -1;
        this.epLow = held + ENTRY_SINK_HALF * (rung - held);
        this.epHome = false;
      } else if (this.epClock >= 0) this.epClock += h;
    } else if (this.epClock >= 0) this.epClock += h;
    if (this.epClock < 0) this.epShare = 0;
    else {
      if (this.epReturnAt < 0 && (left || !out || this.epClock >= ENTRY_SINK_LOW)) this.epReturnAt = this.epClock;
      if (this.epReturnAt < 0) this.epShare = 1;
      else {
        const x = Math.min(1, (this.epClock - this.epReturnAt) / ENTRY_SINK_RETURN);
        this.epShare = 1 - x * x * (3 - 2 * x);
        if (x >= 1 && this.epHome) {
          this.epClock = -1;
          this.epReturnAt = -1;
        }
      }
    }
    const p = this.entryPaceProbe;
    p.sh = this.epShare;
    p.low = this.epClock >= 0 ? this.epLow : 0;
  }

  /**
   * **Step 3.9l: the throw's trigger and clock** (`hipLead`), on each substep before the lean asked moves. The onset is
   * `entryPaceStick`'s: the stick past its deadband from inside it, except when it left the other side no more than
   * BOARD_FIRST_CROSS ago (a reversal), and not under Snap; and only with Compress held (not the crouch). From the onset the
   * demand −side × `hlTorque` (the upper body turned away from the steer: a negative `swingTorque` turns it toward −x and
   * pushes the body toward +x, the board's left, the steer's + side) is held for `hlTime`, then 0. Snap ends it at once.
   */
  private hipLeadStick(h: number): void {
    const side = Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : 0;
    const out = side !== 0;
    let onset = out && !this.hlOut && this.snapping <= 0;
    if (onset && this.hlLastSide === -side && this.hlSinceOut <= BOARD_FIRST_CROSS) onset = false;
    this.hlOut = out;
    if (out) {
      this.hlLastSide = side;
      this.hlSinceOut = 0;
    } else this.hlSinceOut += h;
    const p = this.hipLeadProbe;
    if (this.snapping > 0) {
      this.hlClock = -1;
      this.hlSide = 0;
    } else if (onset && this.compressHeld) {
      p.n += 1;
      this.hlClock = 0;
      this.hlSide = side;
    } else if (this.hlClock >= 0) this.hlClock += h;
    if (this.hlClock >= this.hlTime) {
      this.hlClock = -1;
      this.hlSide = 0;
    }
    this.hlDemand = this.hlClock >= 0 ? -this.hlSide * this.hlTorque : 0;
    p.on = this.hlClock >= 0 ? 1 : 0;
    p.ck = this.hlClock >= 0 ? this.hlClock : 0;
    p.dm = this.hlDemand;
  }

  /** Step 3.9o (`frontPump`): a press of the front pump, taken up on the next substep (`frontPumpStep`). Off, nothing. */
  pressFrontPump(): void {
    if (!this.fpOn) return;
    this.fpPending = true;
    this.frontPumpProbe.pr += 1;
  }

  /** Step 3.9o: whether this substep's front pump pushes the board (`addFrontPump`); false with the switch off. */
  get frontPumping(): boolean {
    return this.fpOn && this.fpForce !== 0;
  }

  /**
   * **Step 3.9o: the front pump's clock** (`frontPump`), on each substep before the legs' target. A pump ends after
   * FRONT_PUMP_TIME, or at once when the rider is no longer standing on the board. A waiting press starts one only with no
   * pump running, standing (attached, upright, the phase 'standing') and the board on the water (its wetted area above
   * nothing); otherwise it is dropped. The share is the stance held at the press (`frontPumpShare`). The legs' drop asked is
   * FRONT_PUMP_DROP × the share through the down half (0 since the bench after his "Fix the dip first", so none unless the
   * probe knob `frontPumpDrop` asks one), never past MANUAL_CROUCH_DEPTH from the stance held. Over the up half,
   * with the board on the water, the force along the board's horizontal heading is `frontPumpForce` for the rider's and
   * board's mass, faded by the board's speed through the water under it (`planingStep`'s, this substep's).
   */
  private frontPumpStep(h: number, board: BoardBody): void {
    if (this.fpLegs) {
      this.frontPumpLegsStep(h, board);
      return;
    }
    const p = this.frontPumpProbe;
    const standing = this.attached && this.upright && this.phase === 'standing';
    const onWater = board.wettedArea > 0;
    // The clock is a sum of substeps: read against its ends with a tolerance, so a 0.5 s pump is 0.5 s of substeps.
    const eps = 1e-9;
    if (this.fpClock >= 0) {
      this.fpClock += h;
      if (!standing || this.fpClock >= FRONT_PUMP_TIME - eps) this.fpClock = -1;
    }
    if (this.fpPending) {
      this.fpPending = false;
      if (this.fpClock < 0 && standing && onWater) {
        const snap = this.snapping;
        this.fpClock = 0;
        this.fpShare = frontPumpShare(this.crouchKept, this.compressKept, snap);
        this.fpCount += 1;
        p.n += 1;
        p.J = 0;
        p.sh = this.fpShare;
        const stance = frontPumpStance(this.crouchKept, this.compressKept, snap);
        p.st = stance === 'normal' ? 0 : stance === 'crouch' ? 1 : stance === 'compress' ? 2 : 3;
      } else p.ig += 1;
    }
    const clock = this.fpClock + eps;
    // The probe-only knobs (`wobbleKnobs.ts`, read by no address) take the push and the legs apart; at identity, the switch's.
    const drop = WOBBLE.frontPumpDrop >= 0 ? WOBBLE.frontPumpDrop : FRONT_PUMP_DROP;
    this.fpDip = this.fpClock >= 0 ? frontPumpDip(clock, this.fpShare, Math.max(0, MANUAL_CROUCH_DEPTH - this.heldDepth), drop) : 0;
    this.fpForce = 0;
    let fade = 0;
    if (this.fpClock >= 0 && clock >= FRONT_PUMP_DOWN && onWater) {
      this.fpAlong.set(0, 0, 1).applyQuaternion(board.orientation).setY(0);
      if (this.fpAlong.lengthSq() > 1e-6) {
        this.fpAlong.normalize();
        fade = frontPumpFade(Math.hypot(board.velocity.x - this.waterFlow.x, board.velocity.z - this.waterFlow.z));
        this.fpForce = frontPumpForce(board.mass + this.mass, this.fpShare, fade) * (WOBBLE.frontPumpPush >= 0 ? WOBBLE.frontPumpPush : 1);
      }
    }
    p.on = this.fpClock >= 0 ? 1 : 0;
    p.ck = this.fpClock >= 0 ? this.fpClock : 0;
    p.dp = this.fpDip;
    p.fd = fade;
    p.f = this.fpForce;
    p.M = board.mass + this.mass;
  }

  /**
   * **Step 3.9p: the leg-driven press's clock** (`frontPump: 'legs'`), on each substep before the legs' target. A press
   * standing on the water with no press running goes to the gate; one made during a press is kept (once) and goes to the gate
   * when it ends; any other is ignored. At the gate it starts once neither the body nor the legs rise faster than
   * FRONT_PUMP_GATE_RISE (`leg.rate`, the body on its legs, and `restRate`, the legs' rest: the last substep's), or is dropped after FRONT_PUMP_GATE_WAIT (knob `frontPumpGate` 0: at once).
   * A press's depth is the depth (knob `frontPumpDepth`) × `frontPumpRoom` of the stance held at its start; its dip, rate and
   * acceleration (`frontPumpProfile`) are read by `prepareLeg`. While it runs, on the water, with a dip, the force along the
   * heading is `frontPumpPressForce` of the press's own power: the feet's normal × the legs' rate of extension (the last
   * substep's) capped at the dip's own rising rate, so a stance let go under a press drives nothing extra (§10); faded by
   * the speed through the water.
   */
  private frontPumpLegsStep(h: number, board: BoardBody): void {
    const p = this.frontPumpProbe;
    const q = this.frontPumpLegsProbe;
    const standing = this.attached && this.upright && this.phase === 'standing';
    const onWater = board.wettedArea > 0;
    const ready = standing && onWater;
    const eps = 1e-9;
    if (this.fpClock >= 0) {
      this.fpClock += h;
      if (!standing || this.fpClock >= this.fpPeriod - eps) this.fpClock = -1;
    }
    if (this.fpPending) {
      this.fpPending = false;
      if (this.fpClock >= 0 && !this.fpKept) this.fpKept = true;
      else if (this.fpClock >= 0 || this.fpWait >= 0 || !ready) p.ig += 1;
      else this.fpWait = 0;
    }
    if (this.fpClock < 0 && this.fpKept) {
      this.fpKept = false;
      if (ready && this.fpWait < 0) this.fpWait = 0;
      else p.ig += 1;
    }
    if (this.fpWait >= 0) {
      if (!ready) {
        p.ig += 1;
        this.fpWait = -1;
      } else if (WOBBLE.frontPumpGate === 0 || Math.max(this.leg.rate, this.restRate) <= FRONT_PUMP_GATE_RISE) {
        const snap = this.snapping;
        this.fpWait = -1;
        this.fpClock = 0;
        this.fpPeriod = WOBBLE.frontPumpPeriod > 0 ? WOBBLE.frontPumpPeriod : FRONT_PUMP_LEGS_PERIOD;
        this.fpShare = frontPumpRoom(this.heldDepth, snap > 0.05);
        this.fpDepth = (WOBBLE.frontPumpDepth >= 0 ? WOBBLE.frontPumpDepth : FRONT_PUMP_LEGS_DEPTH) * this.fpShare;
        this.fpCount += 1;
        p.n += 1;
        p.J = 0;
        p.sh = this.fpShare;
        const stance = frontPumpStance(this.crouchKept, this.compressKept, snap);
        p.st = stance === 'normal' ? 0 : stance === 'crouch' ? 1 : stance === 'compress' ? 2 : 3;
      } else {
        this.fpWait += h;
        if (this.fpWait > FRONT_PUMP_GATE_WAIT + eps) {
          p.ig += 1;
          this.fpWait = -1;
        }
      }
    }
    const profile = frontPumpProfile(this.fpClock >= 0 ? this.fpClock : -1, this.fpDepth, this.fpPeriod, this.fpProfile);
    this.fpDip = profile.dip;
    this.fpDipRate = profile.rate;
    this.fpDipAcc = profile.acc;
    this.fpForce = 0;
    let fade = 0;
    // The press's own return (REGISTRATION.md §10): the legs' rate of extension (the last substep's), capped at the profile's own
    // rising rate, so a stance let go under a press (Compress, the crouch) adds nothing; × the feet's load: the power, W.
    const returning = Math.min(Math.max(0, this.restRate), Math.max(0, -this.fpDipRate));
    const press = Math.max(0, this.fpFeet) * returning;
    // No room, no dip: no press of the pump's own, so no drive (the tuck, Snap).
    if (this.fpClock >= 0 && onWater && this.fpDepth > 0) {
      this.fpAlong.set(0, 0, 1).applyQuaternion(board.orientation).setY(0);
      if (this.fpAlong.lengthSq() > 1e-6) {
        this.fpAlong.normalize();
        fade = frontPumpFade(Math.hypot(board.velocity.x - this.waterFlow.x, board.velocity.z - this.waterFlow.z));
        this.fpForce = frontPumpPressForce(this.fpFeet, returning, fade) * (WOBBLE.frontPumpPush >= 0 ? WOBBLE.frontPumpPush : 1);
      }
    }
    p.on = this.fpClock >= 0 ? 1 : 0;
    p.ck = this.fpClock >= 0 ? this.fpClock : 0;
    p.dp = this.fpDip;
    p.fd = fade;
    p.f = this.fpForce;
    p.M = board.mass + this.mass;
    q.g = this.fpWait >= 0 ? 1 : 0;
    q.gw = this.fpWait >= 0 ? this.fpWait : 0;
    q.kp = this.fpKept ? 1 : 0;
    q.nf = this.fpFeet;
    q.ld = this.legLoad;
    q.ex = press;
    q.de = this.fpClock >= 0 ? this.fpDepth : 0;
    q.T = this.fpPeriod;
    q.dr = this.fpDipRate;
    q.hh = this.leg.extension;
    q.lr = this.leg.rest;
  }

  /**
   * Step 3.9o: this substep's front-pump push on the board, into its solve's right-hand side (impulses, world): the force
   * along the heading × `h` on the board's linear rows, through its centre of mass, so it turns nothing. The coupled solve
   * shares it with the rider through the feet. Called by the board after `prepare`; nothing unless `frontPumping`.
   */
  addFrontPump(rhs: Float64Array, h: number): void {
    if (!this.fpOn || this.fpForce === 0) return;
    const j = this.fpForce * h;
    rhs[0] += j * this.fpAlong.x;
    rhs[1] += j * this.fpAlong.y;
    rhs[2] += j * this.fpAlong.z;
    const p = this.frontPumpProbe;
    p.J += j;
    p.Jt += j;
    p.dv = p.M > 0 ? p.J / p.M : 0;
  }

  /** Step 3.9o: the pump forgotten (a fall, a landing); the counts stay. */
  private frontPumpReset(): void {
    this.fpPending = false;
    this.fpClock = -1;
    this.fpDip = 0;
    this.fpForce = 0;
    const p = this.frontPumpProbe;
    p.on = 0; p.ck = 0; p.dp = 0; p.fd = 0; p.f = 0;
    if (this.fpLegs) {
      this.fpDipRate = 0;
      this.fpDipAcc = 0;
      this.fpWait = -1;
      this.fpKept = false;
      this.fpFeet = 0;
      const q = this.frontPumpLegsProbe;
      q.g = 0; q.gw = 0; q.kp = 0; q.ex = 0; q.de = 0; q.dr = 0;
    }
  }

  /** Step 3.9l: the throw and its trigger forgotten (a fall, a landing). */
  private hipLeadReset(): void {
    this.hlOut = false;
    this.hlLastSide = 0;
    this.hlSinceOut = Infinity;
    this.hlClock = -1;
    this.hlSide = 0;
    this.hlDemand = 0;
    const p = this.hipLeadProbe;
    p.on = 0; p.ck = 0; p.dm = 0;
  }

  /** Step 3.8u: the entry and its clocks forgotten (a fall, a landing). */
  private entryPaceReset(): void {
    this.epOut = false;
    this.epLastSide = 0;
    this.epSinceOut = Infinity;
    this.epPace = false;
    this.epSide = 0;
    this.epClock = -1;
    this.epReturnAt = -1;
    this.epShare = 0;
    this.epHome = false;
    const p = this.entryPaceProbe;
    p.sh = 0; p.low = 0; p.tg = 0; p.pc = 0;
  }

  private flowRelease(): void {
    const inside = Math.abs(this.steer) <= STEER_DEADBAND;
    if (this.flowOwned && this.plannedTurn && this.plannedTurn.ticks >= 0 && this.plannedTurn.ticks * CONTROL_STEP >= PLAN_SPAN && inside) {
      this.plannedTurn = undefined;
      this.flowOwned = false;
    }
    if (inside && !this.flowOwned) this.flowPressed = false;
  }

  /** Step 3.6z: the planner's choice on the stick's first tick past the deadband (`threeFlow.ts` `choosePlan`). */
  private flowChoose(sense: readonly number[], speed: number, depth: number, rail: number, tilt: number, face: number): void {
    if (this.flowPressed || this.plannedTurn || Math.abs(this.steer) <= STEER_DEADBAND) return;
    this.flowPressed = true;
    const library = this.planLibrary;
    if (!library || library.entries.length === 0) return;
    const side = Math.sign(this.steer);
    const entry = choosePlan(library, side, { sense, estimate: this.predictor.estimateNow, speed, depth, rail, tilt, face });
    if (!entry) return;
    const plan = new PlannedTurn(entry.plan);
    // As `planTick` would have left it on this tick: its clock started (τ = 0 ridden, all parts 0) and its side latched.
    plan.ticks = 1;
    plan.side = side;
    this.plannedTurn = plan;
    this.flowOwned = true;
    this.planChosen = entry.id;
  }

  /**
   * Step 3.6z (`flows`), drawing only: one substep of the reactions, from the plan's asked lean, the judge's reserve and
   * how near the chest is to the water's plane on the side the body leans over. Reads state; writes `reactionState` only.
   */
  private flowReact(h: number, board: BoardBody): void {
    const standing = this.phase === 'standing' && this.attached && this.upright;
    let gap = Number.POSITIVE_INFINITY;
    let inside = 0;
    if (standing) {
      // The chest (part 1, which no leg fold moves), as `partPosition` places it, in this method's own scratch.
      const i = 1 * 3;
      const chest = this.flowChest.set(this.parts[i], this.parts[i + 1], this.parts[i + 2]).sub(this.localCenter).applyQuaternion(this.orientation).add(this.position);
      // The water's plane: through the board's centre, square to the water's own normal under it (`waterUp`).
      const off = this.flowFoot.subVectors(chest, board.position);
      const height = off.dot(this.waterUp);
      // The side the chest leans over, across the board, off the water's normal; the water the hand can meet is outboard
      // of that rail, so the reach is to the plane at least FLOW_RAIL_CLEAR past the rail's half-width at the chest.
      off.addScaledVector(this.waterUp, -height);
      const across = off.dot(this.flowAcross.set(1, 0, 0).applyQuaternion(board.orientation));
      inside = Math.abs(across) > 0.05 ? Math.sign(across) : 0;
      const short = Math.max(0, this.halfWidth(this.parts[i + 2]) + FLOW_RAIL_CLEAR - Math.abs(across));
      gap = Math.hypot(Math.max(0, height), short) - FLOW_ARM_REACH;
    }
    // Part A2: the deck's tilt, for the bar.
    this.flowTilt = Math.acos(Math.max(-1, Math.min(1, this.flowAcross.set(0, 1, 0).applyQuaternion(board.orientation).y)));
    const full = this.flowFull > 1e-6 ? this.flowFull : RAIL_RANGE;
    stepReactions(this.reactionState, h, { standing, ask: this.flowLean / full, reserve: this.balanceReserve, gap, inside });
  }

  /** Step 3.6z: the reactions' state, for the tests and the probes. Zeros off the switch. */
  get reactions(): { readonly touch: number; readonly touchSide: number; readonly brace: number; readonly look: number; readonly carriage: { readonly reach: number; readonly over: number } } {
    return this.reactionState;
  }

  /**
   * How far a hand really is at the water or in the face, 0–1 (`side` 0 the left, 1 the right), for the drawing only
   * (`RiderVisualState.touch`): the reaching hand (E's, or Compress's on the inside of a turn) by how near the water it is
   * held (`HAND_TOUCH`), or the three flows' lead hand at the water on its own side. A hand at rest, however low, is 0.
   */
  handTouch(side: 0 | 1): number {
    if (this.phase !== 'standing' || !this.attached) return 0;
    const own = side === 0 ? 1 : -1;
    const held = Math.sign(this.handSide) === own ? Math.max(0, 1 - this.handOver / HAND_TOUCH) : 0;
    const lead = (side === 0) === (this.stance === 'regular');
    return Math.max(held, this.flows && lead && Math.sign(this.reactionState.touchSide) === own ? Math.min(1, this.reactionState.touch) : 0);
  }

  /** Step 3.6z: the head's look, −1 to 1 in the stick's signs, for the snapshot (the rig's `turnLead`); 0 off the switch. */
  get flowLook(): number {
    return this.flows ? this.reactionState.look : 0;
  }

  private planTick(plan: PlannedTurn): [number, number] {
    const planned = this.predictor.planned;
    planned[0] = 0; planned[1] = 0;
    plan.now.fill(0);
    if (plan.ticks < 0 && Math.abs(this.steer) > STEER_DEADBAND) { plan.ticks = 0; plan.side = Math.sign(this.steer); }
    if (plan.ticks < 0) return [this.leanAsked, this.twistAsked];
    const tau = plan.ticks * CONTROL_STEP;
    plan.ticks += 1;
    const s = plan.side;
    const ankle = plan.partAt(0, tau), twist = plan.partAt(1, tau), lean = plan.partAt(2, tau), turn = plan.partAt(3, tau);
    plan.now[0] = ankle; plan.now[1] = twist; plan.now[2] = lean; plan.now[3] = turn;
    // The controller's signs are the other way to the rider's across (`heldAnkleRaw = −raw[0]`, `heldTwist = −u[1]`).
    if (ankle !== 0) planned[0] = -s * ankle;
    if (twist !== 0) planned[1] = -s * twist;
    let leanIn = this.leanAsked;
    if (lean !== 0) {
      const bound = Math.max(this.planLeanBound, Math.abs(this.leanAsked));
      leanIn = Math.max(-bound, Math.min(bound, this.leanAsked + s * lean));
    }
    const twistIn = turn !== 0 ? Math.max(-TWIST_BODY_RANGE, Math.min(TWIST_BODY_RANGE, this.twistAsked + s * turn)) : this.twistAsked;
    return [leanIn, twistIn];
  }

  /** The stance held as the legs take it on this step, a share of CROUCH_DEPTH: Crouch, Compress or Snap, without what else may be asked of the legs (`prepareLeg`'s `held`). */
  private stanceHeld(): number {
    const snap = this.snapping;
    const held = Math.max(this.crouchShareAsked, Math.max(0, Math.min(1, this.compressAsked)));
    return snap > 0 ? Math.max(held, snap * (this.snapDrives ? this.snapLoad(snap) : this.snapDepth)) : held;
  }

  /**
   * `standRise: 'path'`, once a step and before the pose is set: where the path has the body and the pose now (`RisePath.pose`). It begins on the first standing step on which the player
   * holds Crouch while the pose isn't up yet, from the height and the speed the body has; not once the legs have folded for something else (`RISE_PATH.folded`), and not in that stand any more.
   * From there on it goes by the stance held, whatever Crouch does. `prepareLeg` then has the legs' fold go with it. After the rise's own time the first
   * change of the stance held ends it, and nothing else in that stand: Crouch held on unchanged rides on it.
   */
  private stepRisePath(h: number, board: BoardBody): void {
    const path = this.risePath;
    if (path.arrived || path.passed) return;
    const depth = this.stanceHeld() * CROUCH_DEPTH;
    if (!path.begun) {
      // Not on the very first standing step: the leg's spring is still the landing's.
      if (!(this.phaseDuration > 0) || !(this.phaseStep > 0)) return;
      path.passed = this.leg.rest <= -RISE_PATH.folded;
      // The player's own Crouch: `crouchAsked` is nothing with Snap held on top, and `crouchKept` may be there without it. Any of it counts, a trigger at rest gives none (`Controls`, TRIGGER_REST).
      if (path.passed || !(this.crouch > 0) || !(depth > 0)) return;
    }
    const pose = riderPose(this.shape, this.posePhase(), this.stance, this.stanceForward);
    const rise = postureCenter(pose.parts, this.partMasses).y - postureCenter(this.fromParts, this.partMasses).y;
    if (!path.begun) {
      if (rise - path.height < RISE_PATH.near) return;
      path.begin();
    } else if (path.live && this.phaseDuration === 0) path.late(depth);
    // The body itself, as `finish` left it: over the pose along the leg, and over the board under it. `leg.extension` and `leg.rate` are from before the last solve.
    const body = this.pathBody;
    body.height = path.height + this.overPose;
    const under = cross(board.angularVelocity, this.scratch.subVectors(this.position, board.centerOfMass), this.scratch2).add(board.velocity);
    body.speed = this.scratch.subVectors(this.velocity, under).dot(this.up);
    body.fold = this.leg.rest;
    body.foldRate = this.restRate;
    body.load = Math.max(0, this.legLoad / this.mass);
    body.lean = this.bank.angle;
    body.spare = this.legsWait ? body.load * Math.max(0, Math.min(1, (this.rawMargin - LEG_PACE_KEEP) / (1 - LEG_PACE_KEEP))) : Infinity;
    path.pose(h, rise, depth, body, this.pathLeg());
  }

  private pathLeg(): PathLeg {
    const leg = this.pathSpring;
    leg.stiffness = this.legStiffness;
    leg.damping = this.legDamping;
    leg.mass = this.mass;
    return leg;
  }

  /** The new surfer's leg depth below the riding stance, m, as the posture holds it (the yaw inertia's split and the balance's schedule). */
  private get yawDepth(): number {
    return Math.max(0, -this.leg.rest);
  }

  /**
   * The new surfer's leg depth below the riding stance the player holds (the crouch, Compress, Snap or tuck asked), m:
   * the stance room's key (`stanceRoom`). The balance's own knee drop is not counted: it spends the stance's travel.
   */
  private get stanceDepth(): number {
    return Math.max(0, this.heldDepth);
  }

  /**
   * The new surfer's hip across (step 3.2): the swing rotor of `inertia` (the arms in or out), driven by `demand`, N·m
   * (the hip's delayed share), through the motor lag, within ±`range`; pushed only while it can still be braked inside
   * its range (a rotor holds no steady torque), and brought back upright once nothing is asked. As `swingStep`, its
   * reaction turns the body on its feet and the board feels only the push at the feet.
   */
  private humanSwingStep(h: number, demand: number, range: number, inertia: number): void {
    demand = this.wallTurn?.bends(this.swing) ?? demand;
    this.swingLagged += (demand - this.swingLagged) * (1 - Math.exp(-h / MOTOR_LAG));
    let burst = Math.max(-SWING_TORQUE, Math.min(SWING_TORQUE, this.swingLagged));
    // The upper body turns the other way to the body (its acceleration is −burst / inertia).
    const outward = -burst * (this.swing.angle !== 0 ? Math.sign(this.swing.angle) : -Math.sign(burst)) > 0;
    const braking = (this.swing.rate * Math.abs(this.swing.rate) * inertia) / (2 * SWING_TORQUE);
    if (outward && Math.abs(this.swing.angle + braking) >= range) burst = 0;
    const back = Math.max(0, 1 - Math.abs(this.swingLagged) / (0.1 * SWING_TORQUE));
    this.swingTorque = burst + inertia * SWING_FREQUENCY * (back * SWING_FREQUENCY * this.swing.angle + 2 * this.swing.rate);
    this.swing.rate -= (h * this.swingTorque) / inertia;
    this.swing.angle += h * this.swing.rate;
    if (Math.abs(this.swing.angle) > range) {
      this.swing.angle = Math.sign(this.swing.angle) * range;
      if (this.swing.rate * this.swing.angle > 0) this.swing.rate = 0;
    }
  }

  /**
   * snap-upturn: the turn asked for takes the board up the face, toward its fall line reversed (the steer's way, or
   * unsteered Snap's latched side). On a face shallower than SNAP_FACE, false.
   */
  private turningUp(): boolean {
    const side = Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : this.snapHeld ? this.snapSide : 0;
    const slope = Math.hypot(this.waterUp.x, this.waterUp.z);
    if (side === 0 || !(slope > SNAP_FACE)) return false;
    const forward = this.scratch.set(0, 0, 1).applyQuaternion(this.heading);
    // Up the face is −waterUp's level part; the board's left (+) turns from +z toward +x, as in snapAim.
    const across = forward.x * -this.waterUp.z - forward.z * -this.waterUp.x;
    return (across < 0 ? 1 : -1) === side;
  }

  /**
   * The upper body's swing: `unmet` is the rest the balance wanted beyond the
   * feet's range, rad. The hips turn the upper body against it, a burst it can
   * give only while the swing could still be braked inside its range (a rotor
   * holds no steady torque); the swing comes back only once the feet can carry
   * the body alone, and stops hard at its range.
   */
  private swingStep(h: number, unmet: number): void {
    let burst = Math.max(-SWING_TORQUE, Math.min(SWING_TORQUE, -SWING_SERIES * unmet));
    // The upper body turns the other way to the body (its acceleration is −burst / inertia).
    const outward = -burst * (this.swing.angle !== 0 ? Math.sign(this.swing.angle) : -Math.sign(burst)) > 0;
    const braking = (this.swing.rate * Math.abs(this.swing.rate) * SWING_INERTIA) / (2 * SWING_TORQUE);
    if (outward && Math.abs(this.swing.angle + braking) >= SWING_RANGE) burst = 0;
    const back = Math.max(0, 1 - Math.abs(unmet) / SWING_RELEASE);
    this.swingTorque = burst + SWING_INERTIA * SWING_FREQUENCY * (back * SWING_FREQUENCY * this.swing.angle + 2 * this.swing.rate);
    this.swing.rate -= (h * this.swingTorque) / SWING_INERTIA;
    this.swing.angle += h * this.swing.rate;
    if (Math.abs(this.swing.angle) > SWING_RANGE) {
      this.swing.angle = Math.sign(this.swing.angle) * SWING_RANGE;
      if (this.swing.rate * this.swing.angle > 0) this.swing.rate = 0;
    }
  }

  /**
   * The upper body's twist (TWIST_RANGE): toward the rotation asked for while standing, back to rest otherwise, with
   * the hips' torque no more than they give and the feet's grip holds.
   */
  private twistStep(h: number): void {
    const snap = this.snapping;
    if (!(snap > 0)) this.snapHeld = false;
    const asked = this.phase === 'standing' && !Number.isNaN(this.rotate) ? Math.max(-1, Math.min(1, this.rotate)) * TWIST_RANGE
      : snap > 0 ? snap * this.snapAim() : 0;
    // The new surfer standing free (step 3.2e): the twist is a body degree of freedom balanced by prediction; what is
    // asked for is its reference (`predictiveBank`), and the old rotor rests.
    if (this.freeBody) {
      this.twistAsked = Math.max(-TWIST_BODY_RANGE, Math.min(TWIST_BODY_RANGE, asked));
      this.twistTorque = 0;
      return;
    }
    const most = Math.min(TWIST_TORQUE, FOOT_FRICTION * this.legLoad * TWIST_GRIP_RADIUS);
    // Snap held, the shoulders turn as fast as the hips and the feet's grip take them (SNAP_TWIST_FREQUENCY).
    const frequency = this.quick && snap > 0 ? TWIST_FREQUENCY + snap * (SNAP_TWIST_FREQUENCY - TWIST_FREQUENCY) : TWIST_FREQUENCY;
    const wanted = TWIST_INERTIA * (frequency * frequency * (asked - this.twist.angle) - 2 * frequency * this.twist.rate);
    this.twistTorque = Math.max(-most, Math.min(most, wanted));
    this.twist.rate += (h * this.twistTorque) / TWIST_INERTIA;
    this.twist.angle += h * this.twist.rate;
    if (Math.abs(this.twist.angle) > TWIST_RANGE) {
      this.twist.angle = Math.sign(this.twist.angle) * TWIST_RANGE;
      if (this.twist.rate * this.twist.angle > 0) this.twist.rate = 0;
    }
  }

  /**
   * Snap's aim, rad: the shoulders wound toward where the turn ends. Taken with Snap (and again when the steer changes
   * side), the turn goes the steer's way (or, unsteered, the way to the face's fall line reversed) and ends on the fall
   * line reversed: straight up the face from below, straight down it from above (the owner's two moves, the video's).
   * The shoulders lead the board by as much as the spine turns (TWIST_RANGE) and unwind as the board comes round under
   * them, the hips taking it round through the feet. On flat water the turn has no end: they lead by the whole range.
   */
  private snapAim(): number {
    const forward = this.scratch.set(0, 0, 1).applyQuaternion(this.heading);
    const steer = Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : 0;
    if (!this.snapHeld || (steer !== 0 && steer !== this.snapSide)) {
      const downhill = this.scratch2.set(this.waterUp.x, 0, this.waterUp.z);
      const slope = downhill.length();
      if (!this.snapHeld) this.snapTarget.set(0, 0, 0);
      if (slope > SNAP_FACE && (!this.snapHeld || this.snapTarget.lengthSq() === 0)) {
        downhill.divideScalar(slope);
        // The fall line the other way to the board's.
        this.snapTarget.copy(downhill).multiplyScalar(forward.dot(downhill) > 0 ? -1 : 1);
      }
      const across = forward.x * this.snapTarget.z - forward.z * this.snapTarget.x;
      this.snapSide = steer !== 0 ? steer : this.snapTarget.lengthSq() > 0 ? (across < 0 ? 1 : -1) : 0;
      this.snapHeld = true;
    }
    if (this.snapTarget.lengthSq() === 0) return this.snapSide * TWIST_RANGE;
    // How far the target lies round the turn's way, 0 to 2π (the board's left, +, turns from +z toward +x).
    const toward = Math.atan2(this.snapTarget.x, this.snapTarget.z) - Math.atan2(forward.x, forward.z);
    const round = ((this.snapSide * toward) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    return this.snapSide * Math.min(TWIST_RANGE, round > 1.5 * Math.PI ? 0 : round);
  }

  /**
   * COMPRESS_PULL: compressing into a turn, planing, the body is pulled in across the board's path by the lean asked
   * for; CARVE_CARRY pushes it along the path; LEAN_OUT_PULL pulls a body still leaning the other way toward the new rail.
   */
  private compressAssist(board: BoardBody): void {
    this.assistForce.set(0, 0, 0);
    this.carryForce.set(0, 0, 0);
    this.leanOutForce.set(0, 0, 0);
    // The new surfer (ruling 29, item 3): none of the three; they act on the body with no reaction on the board.
    if (this.newRider) return;
    // Compress keeps its pumping-stance activation; a deeper manual tuck does not disable a pressed turn control.
    const crouch = CROUCH_SHARE * Math.max(0, Math.min(1, this.crouchAsked));
    const compress = Math.max(0, Math.min(1, this.compressAsked));
    if (!this.upright || !this.banking || !this.planing || compress <= crouch || Math.abs(this.steer) <= STEER_DEADBAND) return;
    // The board's path through the water: the carve's and the drag's (on moving water the path over the ground is off it).
    const along = this.scratch.set(board.velocity.x - this.waterFlow.x, 0, board.velocity.z - this.waterFlow.z);
    if (along.lengthSq() < 1e-6) return;
    const speed = along.length();
    along.divideScalar(speed);
    // Toward the lean's side of the path: the board's +x is its left, and the left of a path along v is up × v.
    const lean = Math.min(Math.abs(this.bankReference), MAX_BANK);
    const past = Math.max(0, this.bank.angle * Math.sign(this.bankReference) - lean);
    const speedFade = Math.min(1, Math.max(0, (speed - PLANING_DROP) / (PULL_FULL_SPEED - PLANING_DROP)));
    const bite = Math.max(0, Math.min(1, (RAIL_BITE - this.railAhead) / RAIL_EASE));
    const fade = Math.max(0, 1 - past / PULL_OVERLEAN) * speedFade * bite;
    // `legDrive: 'turn'` (step 3.2t): the legs make this lead-in as a pair instead (`legDriveStep`), never both.
    // `compressPull: 'off'` (step 3.2u): nothing makes it, which is the ablation the hull's grip is scored against.
    if (!this.legTurn && !this.compressPullOff) {
      this.assistForce.crossVectors(Y, along)
        .multiplyScalar(Math.sign(this.bankReference) * fade * compress * this.mass * WATER.gravity
          * Math.min(COMPRESS_PULL * Math.tan(lean), Math.max(0, TURN_PULL_LIMIT - Math.tan(lean))));
    }
    // CARVE_CARRY: along the path, by the pull the body's own bank balances.
    this.carryForce.copy(along).multiplyScalar(compress * CARVE_CARRY * this.mass * WATER.gravity * Math.tan(Math.min(Math.abs(this.bank.angle), MAX_BANK)));
    // LEAN_OUT_PULL: toward the steer's side of the path while the body still leans the other way, until it is upright.
    // With the leg drive the legs make this push (`legDriveStep`), never both.
    const side = Math.sign(this.steer);
    // The new surfer (ruling 29): none, it has no reaction on the board (the "no hidden motors" rule).
    if (!this.legDrive && !this.newRider && -this.bank.angle * side > UPRIGHT_BANK) {
      this.leanOutForce.crossVectors(Y, along)
        .multiplyScalar(side * Math.min(1, Math.abs(this.steer)) * speedFade * compress * LEAN_OUT_PULL * this.mass * WATER.gravity);
    }
  }

  /** The leg drive (LEG_SIDE_STRENGTH's push at a rail change): the legs' push on the body this substep, within their strength, the back foot's grip and their reach. */
  private legDriveStep(h: number, board: BoardBody): void {
    this.driveForce.set(0, 0, 0);
    if (!this.drives) return;
    const side = Math.sign(this.steer);
    const steering = this.upright && this.banking && this.planing && Math.abs(this.steer) > STEER_DEADBAND;
    // The rail change: the body still leans the old way, so the legs bring it over to the new rail.
    const righting = steering && -this.bank.angle * side > UPRIGHT_BANK;
    /**
     * The compressed turn's lead-in (`legTurn`, `legDrive: 'turn'`): the body is **behind the lean it is being
     * asked for** and compressing, so the legs push it the rest of the way in while the board takes the opposite.
     * Compress's own gate, as COMPRESS_PULL has it (the stance deeper than the crouch), and the lean's own side rather
     * than the steer's, because it is the lean that is being led — they agree except in the moment the stick crosses,
     * where the rail change above already owns the push.
     */
    const crouchShare = CROUCH_SHARE * Math.max(0, Math.min(1, this.crouchAsked));
    const compressNow = Math.max(0, Math.min(1, this.compressAsked));
    const leanSide = Math.sign(this.bankReference);
    const behind = leanSide * (this.bankReference - this.bank.angle);
    const leading = this.legTurn && steering && compressNow > crouchShare && leanSide !== 0
      && Math.abs(this.bankReference) > UPRIGHT_BANK && behind > UPRIGHT_BANK;
    const open = righting || leading;
    // The push's side: the rail change's is the steer's, the lead-in's is the lean's; they are the same in a turn.
    const pushSide = righting ? side : leanSide;
    if (!open || pushSide !== this.driveSide) {
      this.driveUsed = 0;
      this.driveSide = open ? pushSide : 0;
    }
    if (!open) return;
    const along = this.scratch.set(board.velocity.x - this.waterFlow.x, 0, board.velocity.z - this.waterFlow.z);
    if (along.lengthSq() < 1e-6) return;
    along.normalize();
    const direction = this.driveDirection.crossVectors(Y, along).multiplyScalar(pushSide);
    const stance = this.parts[1] - this.base.y;
    const pelvis = stance + this.scratch2.subVectors(this.position, this.target).dot(this.up);
    const straight = stance + LEG_EXTENSION;
    this.driveReach = Math.sqrt(Math.max(0, straight * straight - pelvis * pelvis));
    const foot = board.toWorld(this.localScratch.set(0, deckHeight(this.shape, this.feet.rear), this.feet.rear), this.driveFoot).sub(board.centerOfMass);
    const slide = cross(board.angularVelocity, foot, this.scratch2).add(board.velocity).sub(this.velocity);
    this.driveUsed = Math.max(0, this.driveUsed - h * slide.dot(direction));
    if (this.driveUsed >= this.driveReach) return;
    const share = Number.isFinite(this.contact.frontShare) ? this.contact.frontShare : 0.5;
    const strength = LEG_SIDE_STRENGTH * this.mass * WATER.gravity * Math.min(1, Math.abs(this.steer));
    const grip = FOOT_FRICTION * this.legLoad * (1 - share);
    /**
     * The same three limb bounds as the rail change's righting push, and **nothing else**: two tighter bounds were
     * built and measured this round and neither helped, so neither shipped (Part 18 §3). Easing the push off in
     * proportion to how far behind its lean the body still is is inert, because early in a turn the body is always more
     * than the feet's own reach behind it. And capping it at COMPRESS_PULL's own magnitude — so the *only* difference
     * from the unpaired pull is the reaction on the board — still falls at full stick in **0.65–0.73 s** and still
     * scores **0 of 6**. The strength is not what COMPRESS_PULL's 6 of 6 rests on; the missing reaction is.
     */
    this.driveForce.copy(direction).multiplyScalar(Math.min(strength, grip));
  }

  /**
   * The leg drive's state the latest substep: the push on the body, N (world; the board takes the opposite at `foot`,
   * the back foot from the board's centre of mass, world), how far the feet have gone from under the body since the
   * push began and the legs' sideways reach at this pelvis height, m. For the rig: the pelvis `used` off the feet's line.
   */
  get legPush(): { force: Readonly<Vector3>; foot: Readonly<Vector3>; used: number; reach: number } {
    return { force: this.driveForce, foot: this.driveFoot, used: this.driveUsed, reach: this.driveReach };
  }

  private resetTwist(): void {
    this.twist.angle = 0;
    this.twist.rate = 0;
    this.twistTorque = 0;
    this.resetTwistBody();
    this.hip.angle = 0;
    this.hip.rate = 0;
    this.trunk.angle = 0;
    this.trunk.rate = 0;
    this.hipTorque = 0;
    this.trunkTorque = 0;
    this.limbForce.set(0, 0, 0);
    this.limbTorque.set(0, 0, 0);
    this.limbs.length = 0;
  }
  /** The new surfer's twist body (step 3.2e): back square with the board, at rest. */
  private resetTwistBody(): void {
    const tb = this.twistBody;
    tb.angle = 0;
    tb.rate = 0;
    tb.upper = 0;
    tb.active = 0;
    tb.torque = 0;
    tb.coupled = false;
  }

  /** The row "Quick moves" in the settings: `quickHands`'s two values, or without. To be called while nobody stands; nothing on a ride built without it, or for what is ridden already. */
  setQuickHands(said: 'off' | 'on' | 'late'): void {
    if (!this.quickHands || said === this.quickSaid) return;
    this.quickSaid = said;
    this.quickHands.clear();
    this.quickLean = 0;
    this.beyond = 0;
  }

  /** The slow-board row in the settings: `slowBoard: 'square'` on, or today's balance. To be called between rides; nothing on a ride built without it. */
  setSlowBoard(on: boolean): void {
    if (this.slowBoardBuilt) this.waterBalance!.squares = on;
  }

  /** The new surfer's balance by prediction (step 3.2e): nothing sensed, nothing sent, the clock to tick at once. */
  private resetBalance(): void {
    this.predictor.reset();
    this.pressedSince = false;
    this.controlDue = 0;
    this.heldAnkleRaw = 0;
    this.heldTwist = 0;
    // Step 3.2p: the soles start adapted to one body weight, which is what a trimmed board gives them, so a steady
    // start reads zero from its first frame and there is no transient of this sense's own making.
    this.loadSlow = 0;
    this.loadReady = false;
    this.loadSense = 0;
    this.pitchRateSense = 0;
    this.twistAsked = 0;
    this.leanAsked = 0;
    if (this.leanIn) this.leanIn.rest = 0;
    // Step 3.8p: the reversal forgotten (the controller's held commands are cleared by its own reset).
    if (this.boardFirst) this.boardFirstReset(5);
    // Step 3.8r: the reversal forgotten.
    if (this.reverseDip) this.reverseDipReset();
    // Step 3.9d: the exit forgotten.
    if (this.carveRelease) this.carveReleaseReset();
    // Step 3.8u: the entry forgotten.
    if (this.entryPace) this.entryPaceReset();
    // Step 3.9l: the throw forgotten.
    if (this.hipLead) this.hipLeadReset();
    // Step 3.9o: the pump forgotten.
    if (this.fpOn) this.frontPumpReset();
    this.metresExtra = 0;
    this.metresStickAsk = 0;
    this.metresStickWant = 0;
    this.dipClock = -1;
    this.dipSteerOut = false;
    this.edgeOn = false;
    this.edgeCut = 0;
    this.edgeSide = 0;
    this.edgeLast = 0;
    this.entryOn = false;
    this.tiltAsked = 0;
    this.feltLean = 0;
    this.resetTwistBody();
  }


  /** Agile, a launch running (`stampStep`'s clock): 1 while the tail is thrown, 0 in the recovery and otherwise. */
  private get launching(): number {
    if (!this.agile || !(this.stampTime >= 0)) return 0;
    return this.stampTime <= STAMP_TIME * (0.5 + 0.5 * this.stampDepth) ? this.stampDepth : 0;
  }

  /**
   * The agile legs (HIP_INERTIA) before the board's solve: the trunk's pitch and the hips' turn toward where the launch
   * or its recovery asks, each by a torque the legs can give, and the feet's forces on the board that make them (the
   * limbs' ledger). The trunk first: its split sets each foot's load, which bounds the feet's couple.
   */
  private legsStep(h: number, board: BoardBody): void {
    const launch = this.launching;
    const span = this.feet.front - this.feet.rear;
    const load = this.legLoad;
    const share = this.lineShare;
    // The trunk back for the launch: the front leg presses and the back leg lightens, neither past nothing.
    const trunkAsked = -launch * TRUNK_RANGE;
    let wanted = TRUNK_INERTIA * (AGILE_FREQUENCY * AGILE_FREQUENCY * (trunkAsked - this.trunk.angle) - 2 * AGILE_FREQUENCY * this.trunk.rate);
    this.trunkTorque = Math.max(-Math.min(TRUNK_TORQUE, (1 - share) * span * load), Math.min(Math.min(TRUNK_TORQUE, share * span * load), wanted));
    this.trunk.rate += (h * this.trunkTorque) / TRUNK_INERTIA;
    this.trunk.angle += h * this.trunk.rate;
    if (Math.abs(this.trunk.angle) > TRUNK_RANGE) {
      this.trunk.angle = Math.sign(this.trunk.angle) * TRUNK_RANGE;
      if (this.trunk.rate * this.trunk.angle > 0) this.trunk.rate = 0;
    }
    // The feet's loads with the split, and the couple the weaker foot's push across the deck allows.
    const front = load * Math.min(1, Math.max(0, share - this.trunkTorque / Math.max(1e-6, span * load)));
    const strength = LEG_SIDE_STRENGTH * this.mass * WATER.gravity;
    const most = span * Math.min(strength, FOOT_FRICTION * front, FOOT_FRICTION * (load - front));
    // The hips against the turn for the launch (the board comes round under them), square again after.
    const hipAsked = -launch * this.snapSide * HIP_RANGE;
    wanted = HIP_INERTIA * (AGILE_FREQUENCY * AGILE_FREQUENCY * (hipAsked - this.hip.angle) - 2 * AGILE_FREQUENCY * this.hip.rate);
    this.hipTorque = Math.max(-most, Math.min(most, wanted));
    this.hip.rate += (h * this.hipTorque) / HIP_INERTIA;
    this.hip.angle += h * this.hip.rate;
    if (Math.abs(this.hip.angle) > HIP_RANGE) {
      this.hip.angle = Math.sign(this.hip.angle) * HIP_RANGE;
      if (this.hip.rate * this.hip.angle > 0) this.hip.rate = 0;
    }
    // The ledger: each foot's push on the board (the hips' couple across the body, the trunk's along its up),
    // equal and opposite at the two feet, so their sum is no force and their moment is the torques' reaction.
    // The axes: across the body (its up crossed with the board's length), and the body's up square to the board's length.
    const along = this.scratch.set(0, 0, 1).applyQuaternion(board.orientation);
    const side = this.trunkAxis.crossVectors(this.up, along).normalize();
    const up = this.hipAxis.crossVectors(along, side);
    this.limbForce.set(0, 0, 0);
    this.limbTorque.set(0, 0, 0);
    this.limbs.length = 0;
    for (let foot = 0; foot < 2; foot += 1) {
      const sign = foot === 0 ? 1 : -1;
      const entry = this.footEntries[foot];
      entry.point.set(0, 0, foot === 0 ? this.feet.front : this.feet.rear);
      // About the up: the front foot pushes the board across, −torque / span; about the side axis: it presses down, torque / span.
      entry.force.copy(side).multiplyScalar((-sign * this.hipTorque) / span).addScaledVector(up, (sign * this.trunkTorque) / span);
      this.limbs.push(entry);
      this.limbForce.add(entry.force);
    }
    this.limbTorque.copy(up).multiplyScalar(-this.hipTorque).addScaledVector(side, -this.trunkTorque);
  }

  /**
   * The carve's flex asked of the legs, of CROUCH_DEPTH (CARVE_FLEX): the load along the leg over the rider's weight, of
   * what a full stick's lean carries, and no more than the stick's share.
   */
  private carveFlex(): number {
    const stick = Math.abs(this.steer) > STEER_DEADBAND ? Math.abs(this.steer) : 0;
    const depth = CARVE_FLEX * CROUCH_DEPTH;
    // The stick let go mid-turn: the legs sink no further, and stand up as the board rolls back flat under them.
    if (stick === 0) {
      if (!this.fromFlex) return 0;
      return CARVE_FLEX * Math.max(0, Math.min(1, -this.leg.rest / depth, Math.abs(this.bank.angle) / RAIL_RANGE));
    }
    const over = this.legLoad / (this.mass * WATER.gravity) - 1;
    return CARVE_FLEX * Math.max(0, Math.min(1, stick, over / (1 / Math.cos(RAIL_RANGE) - 1)));
  }

  /**
   * Snap's load on the legs now, of CROUCH_DEPTH, with `snapLegs: 'drive'` (SNAP_DRIVE_DEPTH): Snap's own depth until
   * the board turns the stick's way, then let out toward the drive's depth by how far the board has come round from
   * the furthest it went the other way (of SNAP_DRIVE_TURN, never back), as far as the stick is pushed.
   */
  private snapLoad(snap: number): number {
    if (!(snap > 0)) {
      this.snapDriveSide = 0;
      this.snapDriven = 0;
      return this.snapDepth;
    }
    const forward = this.scratch.set(0, 0, 1).applyQuaternion(this.heading);
    const yaw = Math.atan2(forward.x, forward.z);
    const stick = Math.abs(this.steer) > STEER_DEADBAND ? Math.min(1, Math.abs(this.steer)) : 0;
    const side = stick > 0 ? Math.sign(this.steer) : this.snapDriveSide;
    if (side !== this.snapDriveSide) {
      // Snap taken with the stick, or the stick thrown the other way under it: a new turn, loaded again.
      this.snapDriveSide = side;
      this.snapDriveTurn = 0;
      this.snapDriveLow = 0;
      this.snapDriven = 0;
    } else if (side !== 0) {
      // The board's left (+) turns from +z toward +x, as in `snapAim`.
      const by = yaw - this.snapDriveYaw;
      this.snapDriveTurn += side * Math.atan2(Math.sin(by), Math.cos(by));
      this.snapDriveLow = Math.min(this.snapDriveLow, this.snapDriveTurn);
      this.snapDriven = Math.max(this.snapDriven, Math.min(1, (this.snapDriveTurn - this.snapDriveLow) / SNAP_DRIVE_TURN));
    }
    this.snapDriveYaw = yaw;
    const drive = Math.min(this.snapDepth, SNAP_DRIVE_DEPTH);
    return this.snapDepth - stick * this.snapDriven * (this.snapDepth - drive);
  }

  /** The tilt of the water under the board across its heading, rad, in the balance's sign: + where the water falls away to the board's right. */
  private waterTiltAcross(): number {
    const up = this.waterUp;
    const y = 2 * Math.atan2(this.heading.y, this.heading.w);
    return -Math.atan2(up.x * Math.cos(y) - up.z * Math.sin(y), this.readsRoll ? up.dot(this.ownUp) : up.y);
  }

  /** Standing: the leg's state and load before the board's solve. */
  private prepareLeg(h: number, board: BoardBody, water: SurfWater): void {
    const stance = board.velocityAt(this.baseWorld, this.localScratch);
    if (this.legFresh) {
      // A fresh leg holds the rider's weight if the board is in the water, and nothing if it is in the
      // air: dropped with its board, it must not kick the light board away.
      this.legFresh = false;
      this.stanceVelocity.copy(stance);
      const under = water.sampleAt(board.position.x, board.position.y, board.position.z, this.sample);
      const floating = under.wet && !under.outsideDomain && board.lowestPoint() < under.surfaceY;
      this.specificForce.set(0, floating ? WATER.gravity : 0, 0);
      // The new surfer: as a board sliding on its face feels it, along the face's normal (the pitch's reference).
      if (floating && this.freeBody) this.specificForce.copy(this.waterUp).multiplyScalar(WATER.gravity * this.waterUp.y);
      if (this.newRider) this.bodyPush.copy(this.specificForce).multiplyScalar(this.mass);
    }
    const blend = 1 - Math.exp(-h / SPECIFIC_FORCE_TIME);
    this.specificForce.x += ((stance.x - this.stanceVelocity.x) / h - this.specificForce.x) * blend;
    this.specificForce.y += ((stance.y - this.stanceVelocity.y) / h + WATER.gravity - this.specificForce.y) * blend;
    this.specificForce.z += ((stance.z - this.stanceVelocity.z) / h - this.specificForce.z) * blend;
    this.stanceVelocity.copy(stance);
    this.legLoad = this.mass * Math.max(0, this.specificForce.dot(this.up));
    // The crouch: a shorter leg, reached no faster than the legs can move, and softer.
    // Critically damped, and going down no harder than keeps the feet loaded: a sudden drop of the leg would
    // have to pull the body down, and unloaded feet lose their grip.
    // Under a tube's curl full manual crouch folds into the deep tuck; anywhere else it is the pumping crouch.
    const crouchAsked = this.crouchAsked;
    const crouch = this.crouchShareAsked;
    const compress = Math.max(0, Math.min(1, this.compressAsked));
    const snap = this.snapping;
    // Snap's driving legs (`snapLegs: 'drive'`): its load let out as the board comes round (SNAP_DRIVE_DEPTH).
    const snapLoad = this.snapDrives ? this.snapLoad(snap) : this.snapDepth;
    const held = snap > 0 ? Math.max(crouch, compress, snap * snapLoad) : Math.max(crouch, compress);
    // The carve's flex (CARVE_FLEX): steering, the legs yield to the turn's load, as far as the stick asks at most.
    const flex = this.carveFlexes ? this.carveFlex() : 0;
    const flexing = flex > held;
    if (flexing) this.fromFlex = true;
    else if (held > 0) this.fromFlex = false;
    let asked = -(flexing ? flex : held) * CROUCH_DEPTH;
    // Step 3.8u (`entryPace`): the stance held this substep, before any sink, read by the next onset.
    if (this.entryPace) this.epStance = -asked;
    // Step 3.8r (`reverseDip: 'sink'`, `'sink-pace'`): the sink at the reversal deepens the target from the stance held
    // toward its low, never above the stance held (3.8n's and 3.8q's placement). Off (or idle), `asked` is as it ships.
    const rdDipping = this.rdSink && this.rdClock >= 0 && snap <= 0;
    if (this.rdSink) {
      this.rdStance = -asked;
      if (rdDipping) asked -= Math.max(0, this.rdLow + asked) * this.rdShare;
    }
    // Step 3.8u (`entryPace: 'sink-pace'`, `'compress'`): the sink at the entry, placed as 3.8q's E2 (`dipStep`'s share on
    // the gap from the target to the low), never above the stance held. Off (or idle), `asked` is as it ships.
    const epDipping = this.epSink && this.epClock >= 0 && snap <= 0;
    if (epDipping) asked -= Math.max(0, this.epLow + asked) * this.epShare;
    const dipping = rdDipping || epDipping;
    // Step 3.8a's diagnostic knob (`wobbleKnobs.ts`, `depthCap`; off by default, read by no address).
    if (WOBBLE.depthCap >= 0) asked = Math.max(asked, -WOBBLE.depthCap);
    // The new surfer standing (step 3.2): the stance held keys the balance's room; the balance's own knee drop
    // (`HumanBalance.strategies`) lowers the leg's rest within that stance's travel, at the crouch's pace.
    if (this.freeBody) {
      this.heldDepth = -asked;
      const room = stanceRoom(this.heldDepth, this.stanceReach);
      // Step 3.8a's diagnostic knob (`travelTo`; off by default, read by no address): the knee drop's reach.
      if (WOBBLE.travelTo >= 0) room.kneeTravel = Math.max(0, WOBBLE.travelTo - this.heldDepth);
      // `balanceKnees: 'off'`: no way for the balance to bend them, but in Snap, where today's balance rides with its own: what is left of Snap
      // in the command, which with `waterPicture` fades out over the half second after it.
      if (this.kneesOff) room.kneeTravel *= this.waterBalance ? this.waterBalance.snapLeft : snap;
      // The hip near its range: across (the swing) or in pitch (`StandingBody`'s hip), whichever is nearer.
      // `kneeEnd`: the time the bend comes back over, shorter once Compress is let go. Off, the one it ships with.
      this.human.strategies(h, Math.max(Math.abs(this.swing.angle), Math.abs(this.standingBody.hip.angle)), room, this.kneeRelease?.step(h, this.compressKept));
      // `kneeRoom: 'achieved'` (step 3.3f, opt-in): the knees' travel left is read at the depth the leg has actually
      // reached, not at the one the player commands, so the balance's own drop spends the travel it is using and the
      // drop self-limits at about 0.17 m instead of reaching CROUCH_DEPTH itself. The hip's range and the arms above
      // are deliberately left on the commanded stance, so the switch moves one quantity. See `kneeRoom`'s note.
      const travel = this.kneeRoomAchieved
        ? stanceRoom(Math.max(this.heldDepth, this.yawDepth), this.stanceReach).kneeTravel : room.kneeTravel;
      asked = Math.min(asked, -(this.heldDepth + this.human.knees * travel));
    }
    // Step 3.9o (`frontPump`): the pump's drop under whatever the stance and the balance ask. Off (or idle), `asked` is as it ships.
    const fpDown = this.fpOn && this.fpDip > 0;
    if (fpDown) asked -= this.fpDip;
    // Step 3.9p (`frontPump: 'legs'`): while the dip deepens the legs compress (the feet only push); any rise during a press
    // (its return, or a Compress exit under it) is caught (`projectionCatch`), as a turn's dip's; and the dip's rate and
    // acceleration are fed forward.
    const fpPress = this.fpLegs && this.fpClock >= 0 && this.fpDepth > 0;
    const fpRising = fpPress && this.fpDipRate < 0;
    // The projection rises tall (EXTENSION_TALL): Compress let go while planing, it rises to the riding stance as
    // before, then on over it, and settles back once there. The pumping crouch let go stands no taller than before.
    if (compress > 0 || snap > 0) this.fromCompress = true;
    else if (asked < 0) this.fromCompress = false;
    if (asked < 0 || !this.fromCompress || this.phase !== 'standing' || !this.planing || this.risePath.live) {
      this.tall = 0;
      this.tallReached = false;
      this.tallFrom = false;
    } else if (this.leg.rest < -TALL_FROM) {
      this.tall = 1;
      this.tallReached = false;
      this.tallFrom = false;
    }
    if (this.tall > 0 && this.leg.rest >= -TALL_START) this.tallFrom = true;
    if (this.tallFrom && !this.tallReached && this.leg.rest >= 0.9 * EXTENSION_TALL * this.tall) this.tallReached = true;
    if (this.tallReached) this.tall = Math.max(0, this.tall - h / EXTENSION_SETTLE);
    const rest = asked + (this.tallFrom ? EXTENSION_TALL * this.tall : 0);
    const down = rest < this.leg.rest;
    // Snap loads as Compress does: down at least as fast as the load, the legs only pushing.
    // The flex yields to the load as Compress does.
    const compressing = compress > CROUCH_SHARE * Math.max(0, Math.min(1, crouchAsked)) || snap * this.snapDepth > crouch || flexing || dipping || (fpDown && !fpRising);
    const accelerationLimit = !down ? EXTEND_ACCELERATION
      : compressing ? Math.max(CROUCH_ACCELERATION, this.legLoad / this.mass - COMPRESS_KEEP * WATER.gravity) : CROUCH_ACCELERATION;
    // Letting Compress go, the legs rise no faster than the stance's spring can catch the body (`projectionCatch`).
    const caught = (this.catches && !down && this.fromCompress) || (!down && this.fromFlex) || (!down && dipping) || (!down && fpPress)
      ? projectionCatch(this.mass, this.legStiffness) : Infinity;
    let speedLimit = down ? CROUCH_SPEED : Math.min(MAX_LEG_SPEED, caught);
    // While the feet brake the body's bank near their edges, the crouch's legs hold rather than drop (CROUCH_HOLD).
    const hold = this.banking && !compressing
      ? Math.max(0, Math.min(1, (Math.abs(this.ankleRest) / ANKLE_REST_RANGE - CROUCH_HOLD) / (1 - CROUCH_HOLD))) : 0;
    let foldLimit = accelerationLimit * (1 - hold);
    // `legPace: 'feet'`: what the feet need of the load to hold the board on its edge is what they carry times how near its edge they press, both as the last
    // substep left them (`project`). Folding takes load away now, so the fold speeds up by no more than the feet can spare. A rise takes it away as it stops, so the legs come
    // up no faster than the share of the load the feet don't need, and a rise under way is braked, not stopped. The braking at a rise's end stays as it is.
    if (this.legsWait && this.phase === 'standing' && this.freeBody && !fpPress && !dipping && !flexing && snap === 0) {
      if (down) foldLimit = Math.min(foldLimit, (this.legLoad / this.mass) * Math.max(0, Math.min(1, (this.rawMargin - LEG_PACE_KEEP) / (1 - LEG_PACE_KEEP))));
      else {
        const left = Math.max(0, Math.min(1, 1 - (this.feetLoad * (1 - this.rawMargin)) / Math.max(1, this.legLoad)));
        speedLimit = Math.max(Math.min(caught, MAX_LEG_SPEED * left), this.restRate - Math.max(LEG_PACE_BRAKE, (left * this.legLoad) / this.mass) * h);
      }
    }
    // `quickHands`: Compress let go quickly in a turn, the legs come up as fast as they can (MAX_LEG_SPEED) and wait neither for the spring nor for the feet, up to the deep lean's own speeds.
    if (this.quickHands && !down && !fpPress && this.quickHands.legs > 0 && snap === 0) speedLimit += this.quickHands.legsAt(this.quickSpeed) * (Math.max(speedLimit, MAX_LEG_SPEED) - speedLimit);
    const acceleration = fpPress
      ? Math.max(-foldLimit, Math.min(accelerationLimit,
        LEG_FREQUENCY * LEG_FREQUENCY * (rest - this.leg.rest) + 2 * LEG_FREQUENCY * (-this.fpDipRate - this.restRate) - this.fpDipAcc))
      : Math.max(-foldLimit, Math.min(accelerationLimit,
        LEG_FREQUENCY * LEG_FREQUENCY * (rest - this.leg.rest) - 2 * LEG_FREQUENCY * this.restRate));
    this.restRate = Math.max(-speedLimit * (1 - hold), Math.min(speedLimit, this.restRate + acceleration * h));
    // `turnForce`: a stance let go while the stick is out is one push of the legs, on a board no faster than it can drive. Off, on a faster board or without the stick, the law above.
    this.turnForce?.hear(h, -Math.max(this.playersDepth, CROUCH_DEPTH * this.turnForce.folded), Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : 0);
    if (this.turnForce && this.freeBody && this.phase === 'standing' && !fpPress && !dipping && snap === 0) this.restRate = this.turnForce.push(h, this.leg.rest, asked, Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : 0, this.kneeUsed, this.restRate) ?? this.restRate;
    // Compress keeps its old stop; a deeper manual target opens more travel. A released tuck
    // retains its current travel limit while extending, so release cannot snap the body up.
    const deepest = Math.max(-this.leg.rest, CROUCH_DEPTH, -rest);
    // Up to the riding stance, or over it as far as the projection's aim (EXTENSION_TALL); settling, down from where it is.
    const tallest = Math.max(0, rest, this.leg.rest);
    this.leg.rest = Math.max(-deepest, Math.min(tallest, this.leg.rest + this.restRate * h));
    if (this.risePath.live) {
      if ((this.leg.rest === tallest && this.restRate > 0) || this.leg.rest === -deepest) this.restRate = 0;
      this.followPath(h, Math.min(0, asked + held * CROUCH_DEPTH), fpPress);
    }
    if (rdDipping) {
      this.rdHome = this.rdShare <= 0 && this.leg.rest >= rest - REVERSE_DIP_HOME;
      this.reverseDipProbe.tg = -rest;
    }
    if (epDipping) {
      this.epHome = this.epShare <= 0 && this.leg.rest >= rest - ENTRY_SINK_HOME;
      this.entryPaceProbe.tg = -rest;
    }
    // Feet on a deck only push: compressing, the legs fold no faster than the body falls onto them, so a board
    // dropping or rolling away from under the rider unloads the feet rather than being pulled up by them.
    const slack = this.leg.extension - this.legLoad / this.legStiffness;
    // The new surfer's balance lowers the knees too (`human.knees`, the capture point off the feet or the hip near its
    // range), and the rule is the same for that drop: a foot on a deck has nothing to pull against, so the leg cannot
    // drag the body down onto a board that is falling away from under it. Without this the balance's knee drop in a
    // chop's trough left the rest 0.18 m under the body and the spring pulled it down with 3.6 kN — 5 body weights,
    // on a rider the water was carrying nothing of — and the body went 0.26 m off its posture and was separated by
    // RECOVERABLE_ERROR. (Step 3.2h; the trace is `3.2/README.md` Part 8 §3.)
    if ((compressing || (this.freeBody && this.human.knees > 0)) && this.leg.rest < slack) {
      this.leg.rest = Math.min(0, slack);
      this.restRate = Math.max(this.restRate, this.leg.rate);
    }
    if ((this.leg.rest === tallest && this.restRate > 0) || this.leg.rest === -deepest) this.restRate = 0;
    this.extending = this.restRate > 0 && this.leg.rest < rest;
    // The deeper tuck keeps the current bent-leg stiffness rather than softening below it; standing tall, the riding stance's.
    // The new surfer: the softer knees (KNEE_STIFFNESS), their strength capped in `project` (`kneeStrength`).
    // Step 3.6c's diagnostic knob (`wobbleKnobs.ts`, `knee`; identity by default, read by no address).
    this.legStiffness = this.freeBody ? (WOBBLE.knee === 1 ? KNEE_STIFFNESS : KNEE_STIFFNESS * WOBBLE.knee)
      : LEG_STIFFNESS * (1 - (CROUCH_SOFTENING * Math.min(CROUCH_DEPTH, Math.max(0, -this.leg.rest))) / CROUCH_DEPTH);
    this.legDamping = 2 * RIDER_LEG.axialDamping * Math.sqrt(this.legStiffness * this.mass);
    this.leg.height = this.localCenter.y - this.base.y;
    // Where the centre of mass is along the leg, and how fast it moves along it relative to where it is carried.
    this.leg.extension = this.scratch2.subVectors(this.position, this.target).dot(this.up);
    const carried = cross(this.boardSpin, this.carried, this.scratch2).add(this.boardVelocity).add(this.drive);
    this.leg.rate = this.localScratch.subVectors(this.velocity, carried).dot(this.up);
    this.leg.force = this.legLoad - this.legStiffness * (this.leg.extension - this.leg.rest) - this.legDamping * this.leg.rate;
  }

  /**
   * `snapMove: 'light'`, after the legs' own law has moved the fold on from `fold`: while the body goes over the board the legs fold, or push, just so fast that the feet carry a share of the weight (`SnapMove.carries`), never faster than
   * MAX_LEG_SPEED nor deeper than `SnapMove.deepest`. The spring under the body then gives that force and no more. Feet only push, so nothing is pulled up.
   */
  private lightFeet(h: number, fold: number): void {
    const share = this.snapMove!.carries(this.bank.angle);
    if (share <= 0) return;
    const { leg } = this, deepest = this.snapMove!.deepest(this.playersDepth), wanted = leg.extension + (share * this.mass * WATER.gravity - this.legLoad + this.legDamping * leg.rate) / this.legStiffness, most = MAX_LEG_SPEED * h;
    leg.rest = Math.max(Math.min(fold, -deepest), Math.min(0, Math.max(fold - most, Math.min(fold + most, wanted))));
    this.restRate = (leg.rest - fold) / h;
    leg.force = this.legLoad - this.legStiffness * (leg.extension - leg.rest) - this.legDamping * leg.rate;
  }

  /**
   * `standRise: 'path'`, after the legs' own law has moved the fold on: the fold that goes with the pose of this step, so the push under the feet is the path's (`RisePath.fold`).
   * Where the pose makes up the difference that is the legs' own fold; where it can't, the legs wait and their law goes on from here on the next step. `beside`: what is asked for
   * below the stance held, m: a dip, which goes through the leg's spring as in any ride and which neither the pose nor the waiting legs make up for.
   */
  private followPath(h: number, beside: number, fed: boolean): void {
    const path = this.risePath;
    const leg = this.pathLeg();
    if (beside < 0 || path.dip < 0) {
      // The legs' own law for the dip alone, folding as Compress does and rising no faster than the spring can catch the body.
      const quickest = Math.max(CROUCH_ACCELERATION, this.legLoad / this.mass - COMPRESS_KEEP * WATER.gravity);
      const [rate, acceleration] = fed ? [-this.fpDipRate, -this.fpDipAcc] : [0, 0];
      const pull = LEG_FREQUENCY * LEG_FREQUENCY * (beside - path.dip) + 2 * LEG_FREQUENCY * (rate - path.dipRate) + acceleration;
      path.dipRate = Math.max(-CROUCH_SPEED, Math.min(projectionCatch(this.mass, this.legStiffness), path.dipRate + Math.max(-quickest, Math.min(EXTEND_ACCELERATION, pull)) * h));
      path.dip = Math.min(0, path.dip + path.dipRate * h);
      if (path.dip === 0) path.dipRate = 0;
    }
    path.sink(h, leg);
    this.leg.rest = path.fold(h, leg) + path.dip;
    if (path.waits) this.restRate = Math.max(-CROUCH_SPEED, Math.min(MAX_LEG_SPEED, path.foldRate));
  }

  /**
   * Buoyancy and drag on each part in the water, as in the detached surfer, and
   * the paddling hands' drag against the local water; their sum and moment
   * about the centre of mass.
   */
  private waterForces(h: number, board: BoardBody, water: SurfWater): void {
    this.waterForce.set(0, 0, 0);
    this.waterMoment.set(0, 0, 0);
    this.buoyancy.set(0, 0, 0);
    this.covered = false;
    const frame = this.ownBody ? this.orientation : this.upright ? this.bodyFrame : board.orientation;
    this.bodyAxis.set(0, 0, 1).applyQuaternion(board.orientation);
    const shelter = this.upright ? 1 : ALONG_BODY_SHELTER;
    // Step 3.8h's diagnostic knob (`wobbleKnobs.ts`, `bodyWater`; identity by default, read by no address): 0 leaves the
    // standing body's parts dry. At identity this guard is false and the loop runs as it ships.
    const dryBody = WOBBLE.bodyWater === 0 && this.upright;
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      if (dryBody) break;
      this.partWorld.set(this.parts[i * 3], this.parts[i * 3 + 1], this.parts[i * 3 + 2]).sub(this.localCenter).applyQuaternion(frame);
      const offset = this.localScratch.copy(this.partWorld);
      this.partWorld.add(this.position).addScaledVector(this.up, this.legFold(i));
      this.partVelocity.copy(cross(this.angularVelocity, offset, this.scratch)).add(this.velocity);
      const radius = this.partRadii[i];
      // Lying on the board, the part of a body sphere inside the board is board, not wet body.
      const z = this.parts[i * 3 + 2];
      // Climbing on, a part beside the board (past its rail) is in the water, not over the deck (swim-back: its
      // buoyancy cut there put the swimmer's weight on the near rail and rolled the board over).
      const onDeck = !this.upright && Math.abs(z) < this.shape.length / 2 && (!this.climbing || Math.abs(this.parts[i * 3]) <= this.halfWidth(z));
      const deckY = onDeck ? board.toWorld(this.localScratch.set(this.parts[i * 3], deckHeight(this.shape, z), z), this.scratch2).y : -Infinity;
      const inBoard = this.climbsInWater && this.climbing && onDeck ? this.boardShare(board, z, deckY, radius) : undefined;
      const inWake = !this.upright && z < -this.shape.length / 2;
      this.hollowBoard = undefined;
      if (this.upright && board.hollowOpen) this.overHollow(board);
      this.applyWater(i, water, radius, this.partVolumes[i], Math.PI * radius * radius * PART_DRAG, h, inWake ? shelter * WAKE_SHELTER : shelter, deckY, inBoard);
      this.hollowBoard = undefined;
    }
    this.stroking = false;
    this.handLoad[0] = 0;
    this.handLoad[1] = 0;
    this.handYaw = 0;
    // Step 3.8h's knob (`bodyWater` 0): the reaching hand is the standing body's too, so it stays dry with the parts.
    if (this.upright && this.handSide !== 0 && !dryBody) this.standingHand(h, board, water);
    // The player's sprint comes in over SPRINT_PADDLE_TIME while paddling lying down, and goes as it stops.
    this.paddleSprintShare += ((this.sprintPaddling ? 1 : 0) - this.paddleSprintShare) * Math.min(1, h / SPRINT_PADDLE_TIME);
    // The skewed pool pulse can yaw the board during the release between
    // taps. Save only the paddler's heading. The hands still stop immediately.
    if (this.resumeSprintLine) {
      if (this.phase !== 'prone' || this.climbing || this.sweeping || this.duck.press > DUCK_BUSY) {
        this.releasedLine = undefined;
      } else if (this.paddle) {
        if (this.sprintPaddling && this.releasedLine !== undefined) this.line = this.releasedLine;
        this.releasedLine = undefined;
      } else if (this.line !== undefined) {
        this.releasedLine = this.line;
      }
    }
    if (this.phase !== 'prone' || this.climbing || (!this.paddle && !this.sweeping)) {
      this.line = undefined;
      this.hold = 0;
      return;
    }
    this.keepLine(h, board);
    this.advanceStroke(h, board, water);
    // A body of its own cruises with less push (`PADDLE.hand`): its board no longer rolls to the side that brakes. What steers, one arm's more than the other's, stays.
    const easy = this.own && this.ownBody && this.paddle ? (1 - STROKE.on) * (1 - PADDLE.hand) * this.own.loose * (1 - Math.max(this.sprint, this.paddleSprintShare)) : 0;
    const clips = this.ownStroke;
    const area = HAND_DRAG_AREA + (STROKE.area - HAND_DRAG_AREA) * clips;
    for (let side = 0; side < 2; side += 1) {
      const effort = this.strokeEffort(side) - easy;
      if (!(effort > 0)) continue;
      if (this.armPhase(side) >= this.pullShare) continue;
      // Pull: the hand sweeps from reach to hip beside the rail, fastest mid-stroke.
      const along = this.handLocal(side, this.localScratch);
      board.toWorld(this.localScratch, this.partWorld);
      board.velocityAt(this.partWorld, this.partVelocity).add(this.scratch.set(0, 0, along).applyQuaternion(board.orientation));
      // Sprinting, the arm deeper in the catch pushes broadside along the stroke (SPRINT_PADDLE_AREA).
      this.bladeArea = HAND_DRAG_AREA * (this.sprintArea - 1) * this.paddleSprintShare * effort * (1 - clips);
      this.pulling = this.feathers;
      this.applyWater(RIDER_PARTS.length + side, water, HAND_RADIUS, 0, area * effort, h, 1);
      this.pulling = false;
      this.bladeArea = 0;
    }
  }

  /** Standing, the hand reaching into the face or, compressing, toward the water on the inside of the turn: its drag on the body, and the moment it turns the board by. */
  private standingHand(h: number, board: BoardBody, water: SurfWater): void {
    const side = this.scratch2.set(this.handSide, 0, 0).applyQuaternion(board.orientation).setY(0);
    if (side.lengthSq() < 1e-9) return;
    side.normalize();
    // The shoulder: out from the hips along the bent upper body; the hand: down and out along the arm.
    const hand = this.partPosition(0, this.handPoint)
      .addScaledVector(this.up, HAND_TORSO * Math.cos(HAND_TORSO_ANGLE)).addScaledVector(side, HAND_TORSO * Math.sin(HAND_TORSO_ANGLE))
      .addScaledVector(this.up, -ARM_LENGTH * Math.cos(ARM_ANGLE)).addScaledVector(side, ARM_LENGTH * Math.sin(ARM_ANGLE));
    // Reaching in a turn, the hand is its own arm's (the +x side's arm leads for Regular, trails for Goofy), and
    // it touches the water rather than plunging.
    if (!this.hand) {
      hand.addScaledVector(this.scratch.set(0, 0, 1).applyQuaternion(board.orientation), this.handSide * this.stanceSign * REACH_ALONG);
      const surface = water.surfaceAt(hand.x, hand.z) + HAND_RADIUS - REACH_DIP;
      this.handOver = Math.max(0, hand.y - surface);
      hand.y = Math.max(hand.y, surface);
    } else this.handOver = 0;
    this.partWorld.copy(hand);
    this.partVelocity.copy(cross(this.angularVelocity, this.localScratch.subVectors(hand, this.position), this.scratch)).add(this.velocity);
    const moment = this.waterMoment.y;
    // The new surfer standing (step 3.2, ruling 29 item 4): the hand also leans on the water it skims (HAND_LIFT).
    this.supporting = this.freeBody;
    this.handSupport.set(0, 0, 0);
    this.applyWater(RIDER_PARTS.length + (this.handSide > 0 ? 0 : 1), water, HAND_RADIUS, 0, STANDING_HAND_DRAG, h, 1);
    this.supporting = false;
    this.handYaw = this.waterMoment.y - moment;
  }

  /** The hand in the face bends the body toward it; the hand reaching in a turn follows the lean and bends none. */
  private get handBend(): number {
    return this.hand ? this.handSide : 0;
  }

  /** The side paddle's fast share, 0–1: steering without paddling, from SWEEP_FAST_FROM of the stick to full. */
  private get sweepFast(): number {
    if (this.paddle) return 0;
    return Math.min(1, Math.max(0, (Math.abs(this.steer) - SWEEP_FAST_FROM) / (1 - SWEEP_FAST_FROM)));
  }

  /** Steering without paddling: one arm sweeps. */
  private get sweeping(): boolean {
    return Math.abs(this.steer) > STEER_DEADBAND;
  }

  /** How hard arm `side` (0 left, at +x; 1 right) strokes, from the paddle and steer input and the paddler's own line keeping. */
  private strokeEffort(side: number): number {
    // Ducking, the hands hold the rails.
    if (this.duck.press > DUCK_BUSY) return 0;
    const steer = Math.max(-1, Math.min(1, this.steer + this.hold));
    const outside = side === 1 ? steer : -steer;
    return this.paddle ? 1 + (STEER_STROKE + (STROKE.steer - STEER_STROKE) * this.ownStroke) * outside : Math.max(0, outside);
  }

  /** The lying body's readings for the drawing (`lying: 'body'`; `LyingPose`); undefined standing, off the board, or without the switch. */
  get lyingPose(): LyingPose | undefined {
    const { own } = this;
    if (!own || !this.attached || !this.ownBody) return undefined;
    const { parts } = this;
    const { axes } = own;
    const over = (i: number): number => parts[i * 3 + 1] - deckHeight(this.shape, parts[i * 3 + 2]);
    const up = this.lyingUp.set(0, 1, 0).applyQuaternion(this.orientation);
    const left = this.lyingLeft.set(1, 0, 0).applyQuaternion(this.orientation);
    const rising = own.rising && (this.phase === 'push' || this.phase === 'landing');
    // On the rails from the way up's first quarter of a second on; lying down again, and climbing on, as the hands' own clocks say.
    const on = rising ? Math.min(1, Math.max(0, own.riseTime / HANDS_RISE.down)) * Math.max(0, 1 - this.handClock(own) / FEET_DOWN.over) : this.phase === 'recover' ? own.hands
      : this.climbing ? Math.min(1, this.phaseTime / (CLIMB_HANDS * this.phaseDuration)) : 0;
    const front = this.stance === 'regular';
    const foot = (left: boolean): number => {
      const clock = rising ? own.riseTime - (left === front ? FEET_DOWN.front : FEET_DOWN.back) + FEET_DOWN.over
        : this.phase === 'recover' ? FEET_DOWN.off * this.phaseDuration + FEET_DOWN.over - this.phaseTime : 0;
      return Math.min(1, Math.max(0, clock / FEET_DOWN.over));
    };
    return {
      chest: over(1), chestLift: over(1) - 0.18, hips: [parts[0], over(0), parts[2]],
      roll: Math.asin(Math.max(-1, Math.min(1, left.x * axes[3] + left.y * axes[4] + left.z * axes[5]))),
      pitch: -Math.asin(Math.max(-1, Math.min(1, up.x * axes[6] + up.y * axes[7] + up.z * axes[8]))),
      bank: Math.asin(Math.max(-1, Math.min(1, left.y))), turn: 0,
      leftHand: on, rightHand: on, leftCarries: on * own.carry[0], rightCarries: on * own.carry[1], leftFoot: foot(true), rightFoot: foot(false),
      rise: rising ? own.riseTime : -1,
    };
  }
  private readonly lyingUp = new Vector3();
  private readonly lyingLeft = new Vector3();

  /** A surfer with a body of their own gets up (`lying: 'body'`): what the drawing goes by (`OwnRise`), it being `now` on the drawing's clock, until `RISE_TOLD` after the hands let go; undefined otherwise. Read for the drawing. */
  ownRiseAt(now: number): OwnRise | undefined {
    const { own, shape } = this;
    if (!own?.rising || !this.attached || !(this.phase === 'push' || this.phase === 'landing' || this.phase === 'standing')) return undefined;
    const clock = this.handClock(own);
    const off = this.phase === 'standing' || own.riseTime > own.letGo;
    if (off && clock > RISE_TOLD) return undefined;
    const c = shape.centerOfMass;
    const place = (x: number, z: number): [number, number, number] => [x - c.x, deckHeight(shape, z) - c.y, z - c.z];
    const { front, rear } = this.feet;
    const left = this.stance === 'regular';
    return { began: now - own.riseTime - (this.phase === 'standing' ? this.phaseTime : 0), left: off ? now - clock : Number.NaN, leftFoot: place(0, left ? front : rear), rightFoot: place(0, left ? rear : front), hands: HANDS_RISE.at - c.z };
  }

  /** How long the rider has been in its phase, s. Read for the drawing. */
  get inPhase(): number {
    return this.phaseTime;
  }

  /** The arms' strokes now (`PaddleStroke`), for the drawing: read from the ride, never written. */
  get paddleStroke(): PaddleStroke {
    const strokes = this.attached && this.phase === 'prone' && !this.climbing && (this.paddle || this.sweeping) && this.duck.press <= DUCK_BUSY;
    return {
      strokes, left: this.armPhase(0), right: this.armPhase(1), cycle: this.strokeCycle, pull: this.pullShare,
      leftEffort: strokes ? Math.max(0, this.strokeEffort(0)) : 0, rightEffort: strokes ? Math.max(0, this.strokeEffort(1)) : 0,
    };
  }

  /** Paddling straight, the correction that brings the board back to its line; steering, a new line. */
  private keepLine(h: number, board: BoardBody): void {
    const forward = this.scratch.set(0, 0, 1).applyQuaternion(board.orientation);
    const heading = Math.atan2(forward.x, forward.z);
    if (this.line === undefined || this.sweeping || !this.paddle) {
      this.line = heading;
      this.hold = 0;
      this.lineError = 0;
      this.lineRate = board.angularVelocity.y;
      return;
    }
    let error = heading - this.line;
    error -= 2 * Math.PI * Math.round(error / (2 * Math.PI));
    // Over the strokes under way; at once from rest.
    const smoothing = HOLD_SMOOTHING * Math.min(1, board.velocity.length() / HOLD_SMOOTHING_SPEED);
    const ease = smoothing > h ? h / smoothing : 1;
    this.lineError += (error - this.lineError) * ease;
    this.lineRate += (board.angularVelocity.y - this.lineRate) * ease;
    this.hold = Math.max(-1, Math.min(1, -(this.lineError + HOLD_RATE_TIME * this.lineRate) / HOLD_ANGLE));
  }

  /**
   * The hollow over a banked planing deck (deck-hollow, 2026-11-10; `HOLLOW`'s note; only on a board with
   * `deckHollow: 'on'` or `'dry'`): whether the standing rider's part at `partWorld` is over the deck, inside its planform (a part
   * outboard of the rail is in the water), and if so the deck plane's height straight under it, for `applyWater`.
   */
  private overHollow(board: BoardBody): void {
    const p = this.partWorld;
    const local = board.toLocal(p, this.localScratch);
    if (Math.abs(local.z) >= this.shape.length / 2 || Math.abs(local.x) > this.halfWidth(local.z)) return;
    this.hollowZ = local.z;
    const up = this.scratch.set(0, 1, 0).applyQuaternion(board.orientation);
    const deck = board.toWorld(local.setY(deckHeight(this.shape, local.z)), this.scratch2);
    this.hollowY = deck.y - ((p.x - deck.x) * up.x + (p.z - deck.z) * up.z) / up.y;
    this.hollowBoard = board;
  }

  /**
   * `climbWater: 'board'`: the share of a part's ball that is board, 0 … 1, for the part at `partWorld` whose place on the deck (at `z` along the board) is
   * `scratch2`, at height `deckY`: the ball below the deck, square to it, less what has come out under the bottom. A part resting on the deck is not in the
   * water below the board, so the bottom counts from where the ball's middle passes the deck, in full once it is through. On a level board, for a part on the deck: as it ships.
   */
  private boardShare(board: BoardBody, z: number, deckY: number, radius: number): number {
    const p = this.partWorld, deck = this.scratch2;
    const up = this.scratch.set(0, 1, 0).applyQuaternion(board.orientation);
    const over = (p.x - deck.x) * up.x + (p.y - deckY) * up.y + (p.z - deck.z) * up.z;
    const share = submergedFraction(-over, radius);
    if (over >= 0) return share;
    const thickness = this.shape.curves.thickness(z / this.shape.length + 0.5);
    return share - Math.min(1, -over / thickness) * submergedFraction(-over - thickness, radius);
  }

  /**
   * Water on one body point at `partWorld` moving at `partVelocity`: buoyancy of `volume` and drag over `dragArea`. `inBoard` (`climbWater: 'board'`) is the
   * share of the part that is board, in the place of all of it below `deckY`.
   */
  private applyWater(slot: number, water: SurfWater, radius: number, volume: number, dragArea: number, h: number, shelter: number, deckY = -Infinity, inBoard?: number): void {
    const p = this.partWorld;
    const sample = water.sampleAt(p.x, p.y, p.z, this.sample);
    if (sample.covered && slot < RIDER_PARTS.length) this.covered = true;
    if (!sample.wet || sample.outsideDomain) return;
    // Wet between the surface and what lies under the part: the deck it rests on, or the curl's underside where the
    // part is in the curl's water (the swept barrel, the Padang Padang spec, Part B, PR 4).
    const bottom = Math.min(sample.surfaceY, Math.max(deckY, sample.waterFloorY ?? -Infinity));
    let wet = submergedFraction(sample.surfaceY - p.y, radius) - (Number.isFinite(bottom) ? submergedFraction(bottom - p.y, radius) : 0);
    if (inBoard !== undefined) {
      const under = submergedFraction(sample.surfaceY - p.y, radius);
      const floor = sample.waterFloorY === undefined ? 0 : submergedFraction(Math.min(sample.surfaceY, sample.waterFloorY) - p.y, radius);
      wet = under - Math.max(Math.min(under, inBoard), floor);
    }
    // Over a planing board's open hollow the part is dry from the surface line down to the deck plane, by the hollow's
    // open share: no water there to float it or drag it (`overHollow`).
    if (this.hollowBoard && wet > 0 && sample.surfaceY > this.hollowY) {
      const share = this.hollowBoard.hollowWetAt(this.hollowZ, sample.surfaceY - this.hollowY, sample);
      if (share < 1) wet = share * wet + (1 - share) * submergedFraction(this.hollowY - p.y, radius);
    }
    // The curl's water is a falling jet, its pressure near the air's: it drags and does not float (the advisor, 2026-09-30).
    if (wet > 0) this.wetForce(slot, sample, wet, volume, dragArea, h, shelter, sample.waterFloorY === undefined);
    // A part in the tube's air whose sphere reaches the curl's underside feels the lip: its share between the underside
    // and the top, in the curl's water's own flow (the advisor's ruling 4), drag alone. Centre-only sampling would jump.
    if (sample.ceilingY !== undefined && sample.ceilingTopY !== undefined && sample.ceilingY - p.y < radius) {
      const share = submergedFraction(sample.ceilingTopY - p.y, radius) - submergedFraction(sample.ceilingY - p.y, radius);
      if (share > 0) {
        const lip = water.sampleAt(p.x, (sample.ceilingY + sample.ceilingTopY) / 2, p.z, this.lipSample);
        if (lip.wet && !lip.outsideDomain) this.wetForce(slot, lip, share, volume, dragArea, h, shelter, false);
      }
    }
  }

  /**
   * Buoyancy (unless `buoyant` is false: the curl's falling water) and drag from `sample` on the `wet` share of one body
   * point at `partWorld`, moving at `partVelocity`.
   */
  private wetForce(slot: number, sample: WaterSample, wet: number, volume: number, dragArea: number, h: number, shelter: number, buoyant = true): void {
    const p = this.partWorld;
    if (slot >= RIDER_PARTS.length) this.stroking = true;
    // Aerated water (the wipeout spec, Part B) is a lighter mixture to float and drag in.
    const mixture = SEAWATER * (1 - (sample.voidFraction ?? 0));
    const support = buoyant ? mixture * WATER.gravity * volume * wet : 0;
    const force = this.partForce.set(-support * sample.slopeX, support, -support * sample.slopeZ);
    this.buoyancy.add(force);
    const relative = this.flow.set(sample.flowX, sample.flowY, sample.flowZ).sub(this.partVelocity);
    // A pulling hand the board outruns slices in edge-on (`FEATHER_DRAG`): the water meets it from in front.
    const outrun = this.pulling && slot >= RIDER_PARTS.length && relative.dot(this.bodyAxis) < 0;
    const drag = 0.5 * mixture * dragArea * wet * relative.length() * (outrun ? FEATHER_DRAG : 1);
    // Inside a roller lens (the Canyon roller lens, S3; the advisor's ruling of 2026-10-06, provisional): the shelter
    // models streamlined ambient flow along a paddling body, but a roller overruns a prone rider from behind and strikes
    // its feet, legs and tail as bluff bodies. Where the lens's own flow is (its share, S(ζ)·g), none of it is sheltered;
    // everywhere else, as before.
    const lens = sample.lensShare;
    const along = lens !== undefined && lens > 0 ? shelter + (1 - shelter) * lens : shelter;
    force.addScaledVector(relative, drag).addScaledVector(this.bodyAxis, -drag * (1 - along) * relative.dot(this.bodyAxis));
    if (this.bladeArea > 0 && slot >= RIDER_PARTS.length && !outrun) {
      // A plate's drag acts along its normal: the arm broadside to the stroke pushes only along the board.
      const normal = relative.dot(this.bodyAxis);
      force.addScaledVector(this.bodyAxis, 0.5 * mixture * this.bladeArea * wet * normal * Math.abs(normal));
    }
    if (this.supporting && slot >= RIDER_PARTS.length) {
      // The flat hand skimming the face leans on it: a plate's lift, ½ ρ C_L A v², out of the water along its surface's
      // normal, capped with the drag at HAND_FORCE_LIMIT below.
      const lift = 0.5 * mixture * HAND_LIFT * HAND_AREA * wet * relative.lengthSq();
      this.handSupport.set(sample.normalX, sample.normalY, sample.normalZ).multiplyScalar(lift);
      force.add(this.handSupport);
    }
    if (slot >= RIDER_PARTS.length) {
      const prone = this.phase === 'prone' ? this.paddleSprintShare : 0;
      const today = HAND_FORCE_LIMIT + (SPRINT_PADDLE_LIMIT - HAND_FORCE_LIMIT) * prone;
      const own = this.phase === 'prone' ? this.ownStroke : 0;
      const limit = (today + (STROKE.limit + (STROKE.fastLimit - STROKE.limit) * prone - today) * own) * this.mass * WATER.gravity;
      const magnitude = force.length();
      if (magnitude > limit) force.multiplyScalar(limit / magnitude);
      this.handLoad[slot - RIDER_PARTS.length] = Math.min(magnitude, limit);
      const stroke = this.strokePool[slot - RIDER_PARTS.length];
      stroke.x = p.x;
      stroke.y = p.y;
      stroke.z = p.z;
      stroke.speed = relative.length();
      this.handWet[slot - RIDER_PARTS.length] = true;
    }
    this.waterForce.add(force);
    const arm = this.scratch.subVectors(p, this.position);
    this.waterMoment.add(cross(arm, force, this.scratch2));
    this.reaction[slot * 3] += force.x * h;
    this.reaction[slot * 3 + 1] += force.y * h;
    this.reaction[slot * 3 + 2] += force.z * h;
    this.reactionAt[slot * 2] += p.x * h;
    this.reactionAt[slot * 2 + 1] += p.z * h;
  }

  /**
   * Add the rider to the board's 6 × 6 system: m G_fᵀ G_v, with G_v carrying the
   * rider at `carried` and G_f pushing along its line through the centre of
   * mass (`arm`), plus the rider's inertia while it lies rigid on the deck.
   */
  couple(system: Float64Array, rhs: Float64Array, h: number): void {
    const m = this.mass;
    const a = this.arm;
    const b = this.carried;
    const av = [a.x, a.y, a.z];
    const bv = [b.x, b.y, b.z];
    const ab = a.x * b.x + a.y * b.y + a.z * b.z;
    for (let i = 0; i < 3; i += 1) system[i * 6 + i] += m;
    // Top right −m [b]×, bottom left m [a]×, bottom right m((a·b) I − b aᵀ).
    system[0 * 6 + 4] += m * b.z;
    system[0 * 6 + 5] += -m * b.y;
    system[1 * 6 + 3] += -m * b.z;
    system[1 * 6 + 5] += m * b.x;
    system[2 * 6 + 3] += m * b.y;
    system[2 * 6 + 4] += -m * b.x;
    system[3 * 6 + 1] += -m * a.z;
    system[3 * 6 + 2] += m * a.y;
    system[4 * 6 + 0] += m * a.z;
    system[4 * 6 + 2] += -m * a.x;
    system[5 * 6 + 0] += -m * a.y;
    system[5 * 6 + 1] += m * a.x;
    const I = this.worldInertia;
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        system[(3 + i) * 6 + 3 + j] += m * ((i === j ? ab : 0) - bv[i] * av[j]) + (this.upright ? 0 : I[i * 3 + j]);
      }
    }
    // The momentum the constraint must supply: v_rider' = v' + ω' × carried + drive.
    const mismatch = cross(this.boardSpin, b, this.scratch).add(this.boardVelocity).add(this.drive).sub(this.velocity);
    const f = this.scratch2.copy(this.external).multiplyScalar(h).addScaledVector(mismatch, -m);
    rhs[0] += f.x;
    rhs[1] += f.y;
    rhs[2] += f.z;
    const torque = cross(a, f, this.scratch);
    rhs[3] += torque.x;
    rhs[4] += torque.y;
    rhs[5] += torque.z;
    if (!this.upright) {
      // Lying rigid, the water's moment on the body turns the board with it.
      rhs[3] += h * this.waterMoment.x;
      rhs[4] += h * this.waterMoment.y;
      rhs[5] += h * this.waterMoment.z;
      const w = this.boardSpin;
      const own = this.angularVelocity;
      const dx = w.x - own.x;
      const dy = w.y - own.y;
      const dz = w.z - own.z;
      rhs[3] -= I[0] * dx + I[1] * dy + I[2] * dz;
      rhs[4] -= I[3] * dx + I[4] * dy + I[5] * dz;
      rhs[5] -= I[6] * dx + I[7] * dy + I[8] * dz;
    }
  }

  /**
   * After the board's solve (`du`, its velocity change): the contact impulse the
   * composite motion needs, and whether a body on a deck can give it. Returns
   * false with the projected impulse held for `pushBoard` when it cannot.
   */
  settle(du: Float64Array, h: number, board: BoardBody): boolean {
    const spin = this.scratch.set(this.boardSpin.x + du[3], this.boardSpin.y + du[4], this.boardSpin.z + du[5]);
    const velocity = cross(spin, this.carried, this.scratch2).add(this.boardVelocity);
    velocity.x += du[0];
    velocity.y += du[1];
    velocity.z += du[2];
    velocity.add(this.drive);
    this.impulse.copy(velocity).sub(this.velocity).multiplyScalar(this.mass).addScaledVector(this.external, -h);
    this.project(this.impulse, h, board, this.projected);
    this.feasible = this.projected.distanceTo(this.impulse) <= 1e-9 * Math.max(1, this.impulse.length());
    return this.feasible;
  }

  /**
   * The new surfer standing free: the rider's own yaw inertia turns with the board through the planted feet (step 3.2b,
   * the advisor's ruling 29f), now split (step 3.2e, ruling 29i). The point mass carries the body's translation; about its
   * long axis (`up`, the leg line):
   * - the board's share (`stanceAt`'s `lower`: the feet, shanks and knees) is held rigid to the board's turn while the feet
   *   are on the deck: I_L n nᵀ on the rotation and its own spin's momentum on the right-hand side, as 3.2b's whole was;
   * - the upper body's share (`upper`, and TWIST_BODY_ARMS with the arms out) turns on the legs' twist θ_t (the upper body's
   *   yaw less the board's), which puts τ_b = τ_a + k θ_t + c θ̇_t on the board and −τ_b on the upper body (TWIST_STIFFNESS,
   *   TWIST_DAMPING, the active torque τ_a; an end stop past TWIST_BODY_RANGE). Backward Euler over the substep, the upper
   *   body's spin eliminated: with α = h (k h + c), the board meets β n nᵀ, β = I_U α / (I_U + α), and on the right-hand
   *   side n [β (ω_u − Ω) + I_U / (I_U + α) h (τ_a + k θ_t)], Ω its own turn now. `finish` moves the twist on.
   * So the standing solve and the solves apart all carry it; no force but the legs' with its reaction. In flight the
   * lower body keeps its spin and the twist its angle and rate; back on the deck the coupling starts from the board's own
   * turn (no impulse).
   */
  coupleYaw(system: Float64Array, rhs: Float64Array, board: BoardBody): void {
    const active = this.freeBody && this.inContact && this.yawScale > 0;
    const tb = this.twistBody;
    if (!active) {
      this.yawCoupled = false;
      this.yawInertia = 0;
      tb.coupled = false;
      return;
    }
    const n = this.up;
    const w = board.angularVelocity;
    const turn = n.x * w.x + n.y * w.y + n.z * w.z;
    if (!this.yawCoupled) this.yawSpin = turn;
    // Step 3.6c's diagnostic knob (`wobbleKnobs.ts`, `splitDepth`; off by default, read by no address).
    const stance = stanceAt(WOBBLE.splitDepth < 0 ? this.yawDepth : WOBBLE.splitDepth, this.stanceDeepRow);
    const lower = this.yawScale * stance.lower;
    const upper = this.yawScale * (stance.upper + TWIST_BODY_ARMS * Math.max(0, Math.min(1, this.human.arms)));
    if (!tb.coupled) tb.upper = turn + tb.rate;
    const h = this.substep;
    const over = Math.abs(tb.angle) - TWIST_BODY_RANGE;
    let stiffness = this.twistStiffness + (over > 0 ? TWIST_STOP : 0);
    // Step 3.8a's diagnostic knob (`twistDamp`; identity by default, read by no address): the body's damping only.
    let damping = (WOBBLE.twistDamp === 1 ? this.twistDamping : this.twistDamping * WOBBLE.twistDamp) + (over > 0 ? TWIST_STOP_DAMPING : 0);
    // Step 3.8a (`legTwist: 'chain'`, off by default): the planted legs' passive resistance to the twist, the ankles'
    // spring and damper through (TWIST_HIP_HALF / D)², D the hip-to-ankle length now (as `project` reads the knees').
    let chain = 0;
    if (this.legChain) {
      const lever = TWIST_HIP_HALF / Math.max(0.1, this.parts[1] - this.base.y + this.leg.extension - ANKLE_HEIGHT);
      chain = HUMAN_ANKLE_STIFFNESS * lever * lever;
      stiffness += chain;
      const legs = this.legBraced ? PITCH_DAMPING_TIME * chain : HUMAN_ANKLE_DAMPING * lever * lever;
      // Step 3.8b (`legTwistDamp`, a sensitivity; 0 by default): the twist's damping moved toward CF8's by the share λ.
      damping += this.legDampShare > 0 ? legs + this.legDampShare * (LEG_TWIST_CF8_DAMPING - (this.twistDamping + legs)) : legs;
      this.chainTwist = chain;
    }
    const alpha = h * (stiffness * h + damping);
    const beta = (upper * alpha) / (upper + alpha);
    const gain = upper / (upper + alpha);
    tb.inertia = upper;
    tb.alpha = alpha;
    tb.beta = beta;
    tb.gain = gain;
    tb.turn = turn;
    tb.spring = chain === 0 ? tb.active + this.twistStiffness * tb.angle + (over > 0 ? TWIST_STOP * Math.sign(tb.angle) * over : 0)
      : tb.active + (this.twistStiffness + chain) * tb.angle + (over > 0 ? TWIST_STOP * Math.sign(tb.angle) * over : 0);
    const inertia = lower + beta;
    this.yawInertia = inertia;
    const kick = lower * (this.yawSpin - turn) + beta * (tb.upper - turn) + gain * h * tb.spring;
    const nv = [n.x, n.y, n.z];
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) system[(3 + i) * 6 + 3 + j] += inertia * nv[i] * nv[j];
      rhs[3 + i] += kick * nv[i];
    }
    // Step 3.3l, the bank ledger (read-only): the kick on the board's own rows, as a named source.
    if (bankLedger.on) bankLedger.bookTorque('yawCouple', kick * n.x, kick * n.y, kick * n.z);
    this.yawCoupled = true;
    tb.coupled = true;
  }

  /**
   * Standing: `couple` on an 8 x 8 system over (v, w, s', u'), the seventh unknown
   * the leg's rate and the eighth the bank's, the body's speed across the leg.
   * The rider moves at v + w x carried + drive + up s' + across u' and pushes
   * along its line through its centre of mass (G_v and G_f, as lying down, each
   * with the leg's column up and the bank's across). The leg's spring and damper
   * act on s', and the ankle's on u', implicitly. Carried rigidly over the
   * substep, the body banks with the board's change of roll, which leaves the
   * ankle's stretch to u' alone.
   */
  coupleStanding(system: Float64Array, rhs: Float64Array, h: number): void {
    // The new surfer standing: a 9 x 9 system, the ninth unknown the body's speed along its forward axis (`StandingBody`).
    const free = this.freeBody;
    const N = free ? 9 : 8;
    const m = this.mass;
    const a = this.arm;
    const b = this.carried;
    const n = this.up;
    const t = this.across;
    const av = [a.x, a.y, a.z];
    const bv = [b.x, b.y, b.z];
    const nv = [n.x, n.y, n.z];
    const tv = [t.x, t.y, t.z];
    const ab = a.x * b.x + a.y * b.y + a.z * b.z;
    const an = cross(a, n, this.localScratch).toArray();
    const bn = cross(b, n, this.scratch).toArray();
    const at = cross(a, t, this.localScratch).toArray();
    const bt = cross(b, t, this.scratch).toArray();
    for (let i = 0; i < 3; i += 1) {
      system[i * N + i] += m;
      // Columns and rows 6 and 7: m G_f^T up and m up^T G_v, and the same across.
      system[i * N + 6] += m * nv[i];
      system[6 * N + i] += m * nv[i];
      system[(3 + i) * N + 6] += m * an[i];
      system[6 * N + 3 + i] += m * bn[i];
      if (!this.banking) continue;
      system[i * N + 7] += m * tv[i];
      system[7 * N + i] += m * tv[i];
      system[(3 + i) * N + 7] += m * at[i];
      system[7 * N + 3 + i] += m * bt[i];
    }
    system[0 * N + 4] += m * b.z;
    system[0 * N + 5] += -m * b.y;
    system[1 * N + 3] += -m * b.z;
    system[1 * N + 5] += m * b.x;
    system[2 * N + 3] += m * b.y;
    system[2 * N + 4] += -m * b.x;
    system[3 * N + 1] += -m * a.z;
    system[3 * N + 2] += m * a.y;
    system[4 * N + 0] += m * a.z;
    system[4 * N + 2] += -m * a.x;
    system[5 * N + 0] += -m * a.y;
    system[5 * N + 1] += m * a.x;
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) system[(3 + i) * N + 3 + j] += m * ((i === j ? ab : 0) - bv[i] * av[j]);
    }
    system[6 * N + 6] += m + h * this.legDamping + h * h * this.legStiffness;
    const length = this.legLength;
    // Landing, the bank's unknown is held at nothing: the body is carried upright.
    // The new surfer standing: its own ankle across (`humanBank`).
    const ankleK = free ? HUMAN_ANKLE_STIFFNESS : ANKLE_STIFFNESS;
    // Step 3.8a's diagnostic knob (`ankleDamp`; identity by default, read by no address).
    const ankleC = free ? (WOBBLE.ankleDamp === 1 ? HUMAN_ANKLE_DAMPING : HUMAN_ANKLE_DAMPING * WOBBLE.ankleDamp) : ANKLE_DAMPING;
    if (free && (this.ankleLevered || WOBBLE.ankleLever >= 0)) {
      // Step 3.8c (`ankleLever`, the switch, or its diagnostic knob; both off by default): the same scale as the torque's.
      const s = this.ankleLeverScale();
      system[7 * N + 7] += this.banking ? m + (h * (ankleK * s * h + ankleC * s)) / (length * length) : 1;
    } else {
      system[7 * N + 7] += this.banking ? m + (h * (ankleK * h + ankleC)) / (length * length) : 1;
    }
    // The momentum the constraint must supply: v_rider' = v' + w' x carried + drive + up s'' + across u'.
    const mismatch = cross(this.boardSpin, b, this.scratch).add(this.boardVelocity).add(this.drive)
      .addScaledVector(n, this.leg.rate).addScaledVector(t, this.bankSpeed);
    if (free) mismatch.addScaledVector(this.forward, this.standingBody.speed);
    mismatch.sub(this.velocity);
    const f = this.scratch2.copy(this.external).multiplyScalar(h).addScaledVector(mismatch, -m);
    if (bankLedger.on) {
      // **Step 3.3l, the bank ledger (read-only)**: `f`'s four named parts, each spread over the same rows the lines
      // below spread `f` over. `external` is `gravity + waterForce + assistForce + carryForce + leanOutForce
      // (+ driveForce)`, and the last four are identically zero for the new surfer (`compressAssist` returns at once
      // on `newRider`); `assist` is booked anyway so the partition is read rather than assumed. The bookings are
      // recomputed beside the shipped lines and never through them, so the arithmetic below is untouched.
      const w = this.forward;
      const banking = this.banking;
      const g = this.gravity;
      const wf = this.waterForce;
      const ax = this.assistForce.x + this.carryForce.x + this.leanOutForce.x + (this.drives ? this.driveForce.x : 0);
      const ay = this.assistForce.y + this.carryForce.y + this.leanOutForce.y + (this.drives ? this.driveForce.y : 0);
      const az = this.assistForce.z + this.carryForce.z + this.leanOutForce.z + (this.drives ? this.driveForce.z : 0);
      bankLedger.bookBody('gravity', h * g.x, h * g.y, h * g.z, a.x, a.y, a.z, n.x, n.y, n.z, t.x, t.y, t.z, w.x, w.y, w.z, banking, free);
      bankLedger.bookBody('riderWater', h * wf.x, h * wf.y, h * wf.z, a.x, a.y, a.z, n.x, n.y, n.z, t.x, t.y, t.z, w.x, w.y, w.z, banking, free);
      bankLedger.bookBody('assist', h * ax, h * ay, h * az, a.x, a.y, a.z, n.x, n.y, n.z, t.x, t.y, t.z, w.x, w.y, w.z, banking, free);
      bankLedger.bookBody('carry', -m * mismatch.x, -m * mismatch.y, -m * mismatch.z, a.x, a.y, a.z, n.x, n.y, n.z, t.x, t.y, t.z, w.x, w.y, w.z, banking, free);
    }
    if (free) this.standingBody.couple(system, rhs, N, h, m, this.forward, a, b, f, this.legLength, this.across);
    rhs[0] += f.x;
    rhs[1] += f.y;
    rhs[2] += f.z;
    const torque = cross(a, f, this.scratch);
    rhs[3] += torque.x;
    rhs[4] += torque.y + h * this.handYaw;
    rhs[5] += torque.z;
    // Backward Euler on the leg: its force now, less what the current rate adds to the stretch over the substep.
    rhs[6] += n.dot(f) + h * (this.leg.force - h * this.legStiffness * this.leg.rate);
    // The ankle pushes the body back across the leg by its torque over the leg's length.
    if (this.banking) rhs[7] += t.dot(f) - (h * (this.ankleTorque + this.swingTorque)) / length;
    this.driveStep = h;
    if (this.drives) this.pushDrive(rhs);
    // The upper body's swing turns the body on its feet; the board feels only the push at the feet, not its couple.
    rhs[3] -= h * this.swingTorque * this.rollAxis.x;
    rhs[4] -= h * this.swingTorque * this.rollAxis.y;
    rhs[5] -= h * this.swingTorque * this.rollAxis.z;
    // The twist's hips turn the board the other way through the feet.
    rhs[3] -= h * this.twistTorque * n.x;
    rhs[4] -= h * this.twistTorque * n.y;
    rhs[5] -= h * this.twistTorque * n.z;
    if (this.agile) {
      // The limbs' ledger: the feet's forces on the board (and so on the two together, nothing: the body takes the
      // opposite). Rows 0–2 and 3–5 are the pair's momentum, so only the body's own rows and its arm's share see a net force.
      const force = this.limbForce;
      const lever = cross(a, force, this.scratch);
      rhs[3] += h * (this.limbTorque.x - lever.x);
      rhs[4] += h * (this.limbTorque.y - lever.y);
      rhs[5] += h * (this.limbTorque.z - lever.z);
      rhs[6] -= h * n.dot(force);
      if (this.banking) rhs[7] -= h * t.dot(force);
      if (free) rhs[8] -= h * this.forward.dot(force);
    }
    if (bankLedger.on) {
      // **Step 3.3l**: the joints' own entries, then the substep's attribution — `A` and `b` as the game has them,
      // before `solveLinear` destroys either. Read-only throughout.
      bankLedger.bookRow('leg', 6, h * (this.leg.force - h * this.legStiffness * this.leg.rate));
      if (this.banking) {
        bankLedger.bookRow('ankle', 7, -(h * this.ankleTorque) / length);
        bankLedger.bookRow('swing', 7, -(h * this.swingTorque) / length);
      }
      const ra = this.rollAxis;
      bankLedger.bookTorque('swing', -h * this.swingTorque * ra.x, -h * this.swingTorque * ra.y, -h * this.swingTorque * ra.z);
      bankLedger.bookTorque('twist', -h * this.twistTorque * n.x, -h * this.twistTorque * n.y, -h * this.twistTorque * n.z);
      bankLedger.bookRow('hand', 4, h * this.handYaw);
      if (free) {
        const sb = this.standingBody;
        bankLedger.bookRow('pitch', 8, -(h * (sb.torque + sb.hip.torque)) / length);
        if (sb.hip.torque !== 0) bankLedger.bookTorque('pitch', -h * sb.hip.torque * t.x, -h * sb.hip.torque * t.y, -h * sb.hip.torque * t.z);
      }
      if (this.drives) {
        const d = this.driveForce;
        const dt = cross(this.driveFoot, d, this.localScratch);
        bankLedger.bookBoard('drive', -h * d.x, -h * d.y, -h * d.z, -h * dt.x, -h * dt.y, -h * dt.z);
      }
      if (this.agile) {
        const force = this.limbForce;
        const lever = cross(a, force, this.localScratch);
        bankLedger.bookTorque('limbs', h * (this.limbTorque.x - lever.x), h * (this.limbTorque.y - lever.y), h * (this.limbTorque.z - lever.z));
        bankLedger.bookRow('limbs', 6, -h * n.dot(force));
        if (this.banking) bankLedger.bookRow('limbs', 7, -h * t.dot(force));
        if (free) bankLedger.bookRow('limbs', 8, -h * this.forward.dot(force));
      }
      // Step 3.3p: the body's own `across` and `up` as well, for the lateral unit reads (the effective sway mass, the
      // roll–sway cross terms and the yaw inertia the solve meets). Read-only, as every other argument here.
      bankLedger.solve(system, rhs, N, length, this.rollAxis.x, this.rollAxis.y, this.rollAxis.z, this.banking,
        t.x, t.y, t.z, n.x, n.y, n.z);
    }
  }

  /** Standing, after the 8 x 8 solve: the contact impulse the motion needs, and whether feet on a deck can give it (as `settle`). */
  settleStanding(x: Float64Array, h: number, board: BoardBody): boolean {
    const spin = this.scratch.set(this.boardSpin.x + x[3], this.boardSpin.y + x[4], this.boardSpin.z + x[5]);
    this.legRateAfter = this.leg.rate + x[6];
    this.bankSpeedAfter = this.bankSpeed + x[7];
    const velocity = cross(spin, this.carried, this.scratch2).add(this.boardVelocity).add(this.drive)
      .addScaledVector(this.up, this.legRateAfter).addScaledVector(this.across, this.bankSpeedAfter);
    if (this.freeBody) {
      this.standingBody.speedAfter = this.standingBody.speed + x[8];
      velocity.addScaledVector(this.forward, this.standingBody.speedAfter);
    }
    velocity.x += x[0];
    velocity.y += x[1];
    velocity.z += x[2];
    this.impulse.copy(velocity).sub(this.velocity).multiplyScalar(this.mass).addScaledVector(this.external, -h);
    this.project(this.impulse, h, board, this.projected);
    this.feasible = this.projected.distanceTo(this.impulse) <= 1e-9 * Math.max(1, this.impulse.length());
    return this.feasible;
  }

  /** The projected contact impulse acts on the board along the rider's line of action. */
  pushBoard(rhs: Float64Array): void {
    const j = this.projected;
    rhs[0] -= j.x;
    rhs[1] -= j.y;
    rhs[2] -= j.z;
    const torque = cross(this.arm, j, this.scratch);
    rhs[3] -= torque.x;
    rhs[4] -= torque.y;
    rhs[5] -= torque.z;
    if (this.drives && this.upright) this.pushDrive(rhs);
  }

  /** The leg drive's reaction on the board alone, as `pushBoard` adds it (`legPower: 'cap'`: the board under no push from the feet). */
  pushDrives(rhs: Float64Array): void {
    if (this.drives && this.upright) this.pushDrive(rhs);
  }

  /** `legPower: 'cap'`: an empty power window (a new mount). */
  private resetPower(): void {
    this.powerBudget = Infinity;
    this.powerClock = 0;
    this.powerHead = 0;
    this.powerCount = 0;
    this.powerSum = 0;
  }

  /**
   * `legPower: 'cap'`, before the solve: the net work the contact may still do over the substep of `h`, the least of
   * LEG_POWER_PEAK over it and LEG_POWER_HELD over the LEG_POWER_WINDOW it closes (the works of the substeps still in
   * it counted whole, absorbing ones too); standing only.
   */
  private preparePower(h: number): void {
    const end = this.powerClock + h;
    const capacity = this.powerEnds.length;
    while (this.powerCount > 0 && this.powerEnds[this.powerHead] <= end - LEG_POWER_WINDOW) {
      this.powerSum -= this.powerWorks[this.powerHead];
      this.powerHead = (this.powerHead + 1) % capacity;
      this.powerCount -= 1;
    }
    if (this.powerCount === 0) this.powerSum = 0;
    this.powerBudget = this.upright
      ? Math.max(0, Math.min(LEG_POWER_PEAK * this.mass * h, LEG_POWER_HELD * this.mass * LEG_POWER_WINDOW - this.powerSum)) : Infinity;
  }

  /** `legPower: 'cap'`, after the substep of `h`: its net contact work, J, into the power window (nothing while not standing). */
  private recordPower(h: number, work: number): void {
    this.powerClock += h;
    let capacity = this.powerEnds.length;
    if (this.powerCount === capacity) {
      const ends = new Float64Array(capacity * 2);
      const works = new Float64Array(capacity * 2);
      for (let i = 0; i < capacity; i += 1) {
        ends[i] = this.powerEnds[(this.powerHead + i) % capacity];
        works[i] = this.powerWorks[(this.powerHead + i) % capacity];
      }
      this.powerEnds = ends;
      this.powerWorks = works;
      this.powerHead = 0;
      capacity *= 2;
    }
    const at = (this.powerHead + this.powerCount) % capacity;
    this.powerEnds[at] = this.powerClock;
    this.powerWorks[at] = this.upright ? work : 0;
    this.powerSum += this.powerWorks[at];
    this.powerCount += 1;
  }

  /**
   * `legPower: 'cap'`, standing, after the coupled solve met the contact (`settleStanding`, `x` its solution): whether
   * the contact's net work in it, on the body and the board together (the push along the line of force, and the swing's,
   * the twist's and the agile legs' couples, as `finish` books them), is more than the legs may do this substep. If so,
   * the two are solved apart (`pushCapped`) from the impulse the solve asked for.
   */
  overPower(x: Float64Array, h: number): boolean {
    if (!this.upright) return false;
    const m = this.mass;
    const a = this.arm;
    const j = this.impulse;
    const ws = this.boardSpin;
    // The body's mean velocity over the substep less the board's at the line of force.
    const change = cross(this.powerScratch.set(x[3], x[4], x[5]), a, this.powerScratch);
    const board = cross(ws, a, this.powerScratch2).add(this.boardVelocity);
    let work = j.x * (this.velocity.x + (j.x + this.external.x * h) / (2 * m) - board.x - (x[0] + change.x) / 2)
      + j.y * (this.velocity.y + (j.y + this.external.y * h) / (2 * m) - board.y - (x[1] + change.y) / 2)
      + j.z * (this.velocity.z + (j.z + this.external.z * h) / (2 * m) - board.z - (x[2] + change.z) / 2);
    // The couples' work on the board at its mean spin, as `finish` books them.
    const sx = ws.x + x[3] / 2;
    const sy = ws.y + x[4] / 2;
    const sz = ws.z + x[5] / 2;
    if (this.swingTorque !== 0) work -= h * this.swingTorque * (this.rollAxis.x * sx + this.rollAxis.y * sy + this.rollAxis.z * sz);
    if (this.twistTorque !== 0) work -= h * this.twistTorque * (this.up.x * sx + this.up.y * sy + this.up.z * sz);
    // The new surfer's twist (step 3.2e): the legs' twist impulse on the board this substep, against the twist's rate.
    const tb = this.twistBody;
    if (tb.coupled && tb.inertia > 0) {
      const impulse = tb.beta * (tb.upper - tb.turn - (this.up.x * x[3] + this.up.y * x[4] + this.up.z * x[5])) + tb.gain * h * tb.spring;
      work += impulse * (this.up.x * sx + this.up.y * sy + this.up.z * sz - (tb.upper - impulse / (2 * tb.inertia)));
    }
    // The new surfer's hip in pitch: its couple on the pair, about the pitch axis.
    const hip = this.freeBody ? this.standingBody.hip.torque : 0;
    if (hip !== 0) work -= h * hip * (this.across.x * sx + this.across.y * sy + this.across.z * sz);
    if (this.agile && (this.hipTorque !== 0 || this.trunkTorque !== 0)) work += h * (this.limbTorque.x * sx + this.limbTorque.y * sy + this.limbTorque.z * sz);
    if (!(work > this.powerBudget)) return false;
    this.feasible = false;
    this.projected.copy(this.impulse);
    return true;
  }

  /**
   * `legPower: 'cap'`, the two solved apart: the body's velocity at its mean over the substep with no push from the
   * feet, less the board's at the line of force with its velocity change `x` (6), into `out`. The contact's net work
   * with the projected impulse j scaled by s is then W(s) = a s + b s², a = j·rel(base), b = j·j / 2m + j·rel(full) − a.
   */
  private apartRelative(x: Float64Array, h: number, out: Vector3): Vector3 {
    const m = this.mass;
    const change = cross(this.powerScratch.set(x[3], x[4], x[5]), this.arm, this.powerScratch);
    const board = cross(this.boardSpin, this.arm, out).add(this.boardVelocity);
    return out.set(
      this.velocity.x + (this.external.x * h) / (2 * m) - board.x - (x[0] + change.x) / 2,
      this.velocity.y + (this.external.y * h) / (2 * m) - board.y - (x[1] + change.y) / 2,
      this.velocity.z + (this.external.z * h) / (2 * m) - board.z - (x[2] + change.z) / 2,
    );
  }

  /** `legPower: 'cap'`, standing, the share of the projected push the leg's own force gives along the leg (its load, spring and damper, `prepareLeg`; feet only push). */
  private legShare(h: number): number {
    // The new surfer: the push is the legs' and ankles' own forces already (rule 1 is automatic), only its power capped.
    if (this.freeBody) return 1;
    const along = this.projected.dot(this.up);
    const most = h * Math.max(0, this.leg.force);
    return along > most ? most / along : 1;
  }

  /**
   * `legPower: 'cap'`, the two solved apart, `full` the board's velocity change under the whole projected push: whether
   * it stands as it is, making no energy (W(1) ≤ 0), or within both the leg's force and the legs' power.
   */
  pushKept(full: Float64Array, h: number): boolean {
    if (!this.upright) return true;
    const j = this.projected;
    const work = j.dot(this.apartRelative(full, h, this.powerScratch2)) + j.lengthSq() / (2 * this.mass);
    return !(work > 0) || (this.legShare(h) >= 1 && !(work > this.powerBudget));
  }

  /**
   * `legPower: 'cap'`, standing, the two solved apart (ruling 27's A-lite), from the board's velocity change with none
   * of the projected push (`base`) and with all of it (`full`; the solve is linear in the push). Rule 1: the feet resist
   * as hard as the push asks while that makes no energy (the share s₀ with W(s₀) ≤ 0: holding and absorbing cost the
   * legs nothing), and push beyond it only with the leg's own force, not the push the coupled solve sized for board and
   * body together. Rule 2: no more of that than keeps the net work within what the legs may still do this substep
   * (LEG_POWER_PEAK, LEG_POWER_HELD). The impulse keeps its line, so its centre of pressure and friction cone hold. Scales
   * the projected impulse and returns the share.
   */
  limitPush(base: Float64Array, full: Float64Array, h: number): number {
    const j = this.projected;
    const a = j.dot(this.apartRelative(base, h, this.powerScratch2));
    const b = j.lengthSq() / (2 * this.mass) + j.dot(this.apartRelative(full, h, this.powerScratch2)) - a;
    const free = a < 0 ? (b > 0 ? Math.min(1, -a / b) : 1) : 0;
    let s = Math.max(free, this.legShare(h));
    const budget = Math.max(0, this.powerBudget);
    if (a * s + b * s * s > budget) {
      // W(free) ≤ 0 ≤ budget, so the root lies past `free` (W convex for b > 0; linear or concave otherwise).
      if (b > 1e-12) s = (-a + Math.sqrt(Math.max(0, a * a + 4 * b * budget))) / (2 * b);
      else s = a > 0 ? budget / a : s;
      s = Math.max(free, Math.min(1, s));
    }
    this.projected.multiplyScalar(s);
    return s;
  }

  /** The leg drive's reaction on the board: the opposite push at the back foot, so the pair is nothing on the two together. */
  private pushDrive(rhs: Float64Array): void {
    const h = this.driveStep;
    const force = this.driveForce;
    const torque = cross(this.driveFoot, force, this.localScratch);
    rhs[0] -= h * force.x;
    rhs[1] -= h * force.y;
    rhs[2] -= h * force.z;
    rhs[3] -= h * torque.x;
    rhs[4] -= h * torque.y;
    rhs[5] -= h * torque.z;
  }

  /** After the board has moved: the rider's own motion and ledgers. */
  finish(h: number, board: BoardBody): void {
    this.ridden += h;
    if (this.own && this.ownBody) {
      this.finishOwn(this.own, h, board);
      return;
    }
    // The new surfer standing free (`coupleYaw`): the body's spin turned with the board through the feet this substep.
    if (this.yawCoupled) this.yawSpin = this.up.dot(board.angularVelocity);
    // The new surfer standing free (step 3.2e): the twist moved on with the board's turn after the solve (`coupleYaw`).
    const tb = this.twistBody;
    let twistWork = 0;
    if (tb.coupled && tb.inertia > 0) {
      const turned = this.up.dot(board.angularVelocity);
      const before = tb.upper;
      tb.upper = (tb.inertia * tb.upper - h * tb.spring + tb.alpha * turned) / (tb.inertia + tb.alpha);
      tb.rate = tb.upper - turned;
      tb.angle += h * tb.rate;
      tb.torque = (tb.inertia * (before - tb.upper)) / h;
      // The legs' twist work: on the board at its mean turn, on the upper body the other way at its mean spin.
      twistWork = h * tb.torque * ((tb.turn + turned) / 2 - (before + tb.upper) / 2);
      this.twist.angle = tb.angle;
      this.twist.rate = tb.rate;
    }
    // `legPower: 'cap'`: the contact's net work this substep, the leg drive's board share left out (`recordPower`).
    const ledger = this.windowed ? board.work.rider + this.work.contact : 0;
    let driveShare = 0;
    const before = this.scratch.copy(this.velocity);
    // Power of the contact on the board is the same at any point of its line; use the centre of mass.
    const boardBefore = cross(this.boardSpin, this.arm, this.localScratch).add(this.boardVelocity);
    const boardAfter = cross(board.angularVelocity, this.arm, this.target).add(board.velocity);
    const contact = this.impulse;
    const free = this.freeBody;
    if (this.feasible) {
      this.velocity.copy(cross(board.angularVelocity, this.carried, this.scratch2).add(board.velocity).add(this.drive));
      if (this.upright) this.velocity.addScaledVector(this.up, this.legRateAfter).addScaledVector(this.across, this.bankSpeedAfter);
      if (free) this.velocity.addScaledVector(this.forward, this.standingBody.speedAfter);
      contact.copy(this.velocity).sub(before).multiplyScalar(this.mass).addScaledVector(this.external, -h);
      if (this.upright) {
        this.angularVelocity.set(0, board.angularVelocity.y, 0).addScaledVector(this.rollAxis, this.bankSpeedAfter / this.legLength);
        // The new surfer (step 3.2): the bank's speed is the body's relative to the board, so its own bank rate adds the board's roll.
        if (free) this.angularVelocity.addScaledVector(this.rollAxis, board.angularVelocity.dot(this.rollAxis));
        if (free) {
          // The body pitching on its ankle: its rate on the deck after the solve, plus the board's own about the same axis.
          const pitched = (this.standingBody.speedAfter + this.drive.dot(this.forward)) / this.legLength + board.angularVelocity.dot(this.across);
          this.angularVelocity.addScaledVector(this.across, pitched);
        }
      } else {
        this.angularImpulseWork(board);
        this.angularVelocity.copy(board.angularVelocity);
      }
      this.inContact = true;
      this.flightTime = 0;
    } else {
      contact.copy(this.projected);
      this.velocity.addScaledVector(contact, 1 / this.mass).addScaledVector(this.external, h / this.mass);
      // Standing, the feet stay on the deck, unloaded, while the leg can still reach it.
      this.inContact = contact.lengthSq() > 0 || (this.upright && this.leg.extension < LEG_EXTENSION);
      this.flightTime = this.inContact ? 0 : this.flightTime + h;
      this.contact.feasible = false;
    }
    this.balanceMargin = this.upright ? this.balanceMargin + (this.rawMargin - this.balanceMargin) * (1 - Math.exp(-h / MARGIN_TIME)) : 1;
    // Step 3.5g: the arm carriage follows the player's own stick (`armCarry`), fast up and slow back. **Drawing only**:
    // nothing below this line reads `carriage`, no part mass moves and no force is added. Off the switch it does not run.
    if (this.armCarry) stepArmCarriage(this.carriage, h, this.steer, this.phase === 'standing' && this.attached, this.armCarry === 'rest');
    // Step 3.6z (`flows`): the reactions, drawing only. Nothing in the physics reads `reactionState`.
    if (this.flows) this.flowReact(h, board);
    const felt = this.contact;
    if (this.agile) {
      // The legs' split moves the feet's shares past the line of force's.
      this.lineShare = felt.frontShare;
      if (this.upright && this.legLoad > 0) felt.frontShare = Math.min(1, Math.max(0, felt.frontShare - this.trunkTorque / ((this.feet.front - this.feet.rear) * this.legLoad)));
    }
    felt.weight = !this.upright ? Number.NaN
      : Number.isNaN(felt.weight) ? felt.frontShare : felt.weight + (felt.frontShare - felt.weight) * (1 - Math.exp(-h / WEIGHT_TIME));
    const mean = before.add(this.velocity).multiplyScalar(0.5);
    this.work.gravity += h * this.gravity.dot(mean);
    this.work.water += h * this.waterForce.dot(mean);
    this.work.assist += h * this.assistForce.dot(mean);
    this.work.carry += h * this.carryForce.dot(mean);
    this.work.leanOut += h * this.leanOutForce.dot(mean);
    if (this.drives && this.driveForce.lengthSq() > 0) {
      this.work.legDrive += h * this.driveForce.dot(mean);
      const footBefore = cross(this.boardSpin, this.driveFoot, this.scratch2).add(this.boardVelocity);
      const footAfter = cross(board.angularVelocity, this.driveFoot, this.localScratch).add(board.velocity);
      board.work.rider -= (h * this.driveForce.dot(footBefore.add(footAfter))) / 2;
      if (this.windowed) driveShare = -(h * this.driveForce.dot(footBefore)) / 2;
    }
    if (this.upright && this.feasible && this.swingTorque !== 0) {
      // The swing's couple, which the board did not take with the push along the line of force.
      board.work.rider -= (h * this.swingTorque * this.rollAxis.dot(this.scratch2.addVectors(this.boardSpin, board.angularVelocity))) / 2;
    }
    if (free && this.feasible && this.standingBody.hip.torque !== 0) {
      // The new surfer's hip in pitch: the trunk's couple, which the pair took about the pitch axis.
      board.work.rider -= (h * this.standingBody.hip.torque * this.across.dot(this.scratch2.addVectors(this.boardSpin, board.angularVelocity))) / 2;
    }
    if (this.upright && this.feasible && this.twistTorque !== 0) {
      // The twist's reaction, which turned the board through the feet.
      board.work.rider -= (h * this.twistTorque * this.up.dot(this.scratch2.addVectors(this.boardSpin, board.angularVelocity))) / 2;
    }
    if (this.agile && this.upright && this.feasible && (this.hipTorque !== 0 || this.trunkTorque !== 0)) {
      // The agile legs' couples, which turned and pitched the board through the feet.
      board.work.rider += (h * this.limbTorque.dot(this.scratch2.addVectors(this.boardSpin, board.angularVelocity))) / 2;
    }
    if (this.upright && this.feasible && this.handYaw !== 0) {
      // The hand's moment turned the board through the feet.
      this.work.water += (h * this.handYaw * (this.boardSpin.y + board.angularVelocity.y)) / 2;
    }
    if (!this.upright && this.feasible) {
      const spin = this.boardSpin;
      const after = board.angularVelocity;
      this.work.water += (h * (this.waterMoment.x * (spin.x + after.x) + this.waterMoment.y * (spin.y + after.y) + this.waterMoment.z * (spin.z + after.z))) / 2;
    }
    this.work.contact += contact.dot(mean);
    board.work.rider -= contact.dot(boardBefore.add(boardAfter).multiplyScalar(0.5));
    if (twistWork !== 0) this.work.contact += twistWork;
    if (this.windowed) this.recordPower(h, board.work.rider + this.work.contact - ledger - driveShare);
    // Step 3.8l, the pitch ledger (read-only): the contact's moment on the board about its lateral axis (`−arm × J`,
    // the push along the line of force), the pitch hip's couple as `coupleStanding` put it on the board's rows, and the
    // feet's loads and places along the board. Recomputed beside the lines above and never through them.
    if (BoardBody.pitchLedger && this.upright) {
      const a = this.arm;
      const feet = board.pitchOf(-(a.y * contact.z - a.z * contact.y), -(a.z * contact.x - a.x * contact.z), -(a.x * contact.y - a.y * contact.x));
      const hipTorque = free && this.feasible ? this.standingBody.hip.torque : 0;
      const t = this.across;
      const hip = hipTorque !== 0 ? board.pitchOf(-h * hipTorque * t.x, -h * hipTorque * t.y, -h * hipTorque * t.z) : 0;
      const up = this.scratch2.set(0, 1, 0).applyQuaternion(board.orientation);
      const normal = contact.x * up.x + contact.y * up.y + contact.z * up.z;
      const ahead = this.localScratch.set(0, 0, 1).applyQuaternion(board.orientation);
      const shear = -(contact.x * ahead.x + contact.y * ahead.y + contact.z * ahead.z);
      // The weight line along the effective gravity, −(J/h + water)/m, from the centre of mass to the deck.
      const along = board.alongOf(this.position);
      const height = board.heightOf(this.position) - deckHeight(this.shape, along);
      const gx = -(contact.x / h + this.waterForce.x);
      const gy = -(contact.y / h + this.waterForce.y);
      const gz = -(contact.z / h + this.waterForce.z);
      const gUp = gx * up.x + gy * up.y + gz * up.z;
      const gAhead = gx * ahead.x + gy * ahead.y + gz * ahead.z;
      const line = gUp < 0 ? along + (height * gAhead) / -gUp : Number.NaN;
      board.bookPitchRider(feet, hip, normal, shear, this.contact.centreOfPressure.z, along, this.base.z, Number.isFinite(line) ? line : along, h, !this.feasible);
    }
    this.stepImpulse.add(contact);
    // The new surfer: the body's own push through the feet (the soles' sense), for the pitch reference's slow trim.
    if (this.newRider && this.upright) this.bodyPush.addScaledVector(this.scratch2.copy(contact).divideScalar(h).sub(this.bodyPush), 1 - Math.exp(-h / SPECIFIC_FORCE_TIME));
    this.up.set(0, 1, 0).applyQuaternion(board.orientation);
    const substepLoad = contact.dot(this.up) / (h * this.mass * WATER.gravity);
    this.stepLoad = Math.max(this.stepLoad, substepLoad);
    // The new surfer: the feet's own load this substep, in body weights, for the capture point's validity condition
    // (`humanBalance.ts` CAPTURE_LOAD, step 3.2h). A read-out for the probes as well.
    if (free) this.captureLoad = substepLoad;
    this.position.addScaledVector(this.velocity, h);
    this.frame(board);
    if (this.inContact) {
      this.orientation.copy(this.upright ? this.bodyFrame : board.orientation);
    } else {
      const w = this.angularVelocity;
      const q = this.orientation;
      const dq = this.spin.set(w.x * h * 0.5, w.y * h * 0.5, w.z * h * 0.5, 0).multiply(q);
      q.set(q.x + dq.x, q.y + dq.y, q.z + dq.z, q.w + dq.w).normalize();
    }
    if (this.upright) {
      // Along the leg, its travel is not an error: only how far past it the body has gone.
      const along = this.scratch2.subVectors(this.position, this.target).dot(this.up);
      this.overPose = along;
      const travel = Math.min(LEG_EXTENSION, Math.max(Math.min(-MAX_FLEX, this.leg.rest - 0.15), along));
      this.postureError = this.localScratch.copy(this.target).addScaledVector(this.up, travel).distanceTo(this.position);
    } else {
      this.postureError = this.target.distanceTo(this.position);
    }
    const decay = Math.exp(-h / CAUSE_MEMORY);
    for (const limit of Object.keys(this.limitTime) as (keyof typeof this.limitTime)[]) {
      this.limitTime[limit] = this.limitTime[limit] * decay + (this.limit === limit ? h : 0);
    }
    // The new surfer standing (step 3.2): the capture point against the feet (`HumanBalance`), which replaces the sway's
    // RECOVERABLE_ERROR as the balance's fall test. Step 3.2h gives it its validity condition: it is read only while the
    // feet carry the body (CAPTURE_LOAD), and while they do not, `RECOVERABLE_ERROR` below (the leg past its travel, the
    // lean past MAX_BANK or MAX_PITCH) and MAX_FLIGHT carry the window.
    if (free) this.captureStep(h, board, substepLoad);
    else this.pairFresh = true;
    // Pushed too far off the posture, swayed past recovery, or airborne too long: the rider lets go of the board.
    // Step 3.6z (Part A): `fallTest` names which test it was, for the probes; nothing reads it.
    if (this.flightTime > MAX_FLIGHT) { this.fallTest = 'flight'; this.separate('lost board'); }
    else if (free && this.fallCounts(h)) { this.fallTest = 'capture'; this.separate(this.limit === 'slip' ? 'foot slip' : 'balance'); }
    else if (this.upright && Math.hypot(this.sway.x, this.sway.z) > RECOVERABLE_ERROR) { this.fallTest = 'sway'; this.separate('balance'); }
    else if (this.postureError > RECOVERABLE_ERROR && this.limit !== 'none') { this.fallTest = 'posture'; this.separate(SEPARATION[this.dominantLimit()]); }
  }

  /** Whether the capture point's fall counts on this substep: at once, or with `quickHands: 'late'` once it has stood for LATE_FALL. */
  private fallCounts(h: number): boolean {
    const { fallen } = this.human;
    if (this.quickSaid !== 'late') return fallen;
    this.beyond = fallen ? this.beyond + h : 0;
    return this.beyond > LATE_FALL;
  }

  /**
   * The new surfer standing (step 3.2): the capture point against the feet (`HumanBalance.capture`), in the board's
   * frame: the centre of mass from the feet's middle, its velocity relative to the feet there, the felt vertical (the
   * feet's specific force, low-passed SPECIFIC_FORCE_TIME), the feet's extent (the support), and what the room left can
   * still catch past the edge: the rotor's angular impulse to its range (`rotorImpulse`) as a capture-point distance,
   * the hip across (the swing) across and the hip in pitch along. `load` is the feet's own load this substep, in body
   * weights: the test's validity condition (step 3.2h, `humanBalance.ts` CAPTURE_LOAD). The felt vertical's low pass
   * keeps running through a light window, so the test resumes on a current reading.
   */
  private captureStep(h: number, board: BoardBody, load: number): void {
    const support = this.support;
    const midX = (support.xMin + support.xMax) / 2;
    const midZ = (support.zMin + support.zMax) / 2;
    const feet = board.toWorld(this.localScratch.set(midX, deckHeight(this.shape, midZ), midZ), this.captureFeet);
    const inverse = this.spin.copy(board.orientation).invert();
    const offset = this.captureOffset.subVectors(this.position, feet).applyQuaternion(inverse);
    const velocity = this.captureVelocity.subVectors(this.velocity, board.velocityAt(feet, this.scratch)).applyQuaternion(inverse);
    // The felt vertical: the pair's (board and body together) specific force, low-passed SPECIFIC_FORCE_TIME. Only the
    // water and gravity move the pair's centre of mass, so the feet's own pushes on the light board (the balance's moves)
    // do not tilt it; the turn's pull and the drag do. (The feet's own specific force swung by a g and more as the body
    // pushed the 2.5 kg board, and the capture point read a fall in 0.07 s of a lean begun: the don't-retry list.)
    const momentum = this.captureScratch.copy(board.velocity).multiplyScalar(board.mass).addScaledVector(this.velocity, this.mass);
    const total = board.mass + this.mass;
    // `feltFrame: 'deck'` (step 3.3c): the filter's own state is kept on the DECK's axes, which is what a body-fixed
    // sensor does — `dG/dt = (A − G)/T` in the board's frame — so the 0.1 s costs `T · d(tilt)/dt` and not `Ω · T`. The
    // time constant, the reading and the smoothing are the same; only the frame the state is held in changes, and
    // nothing in the water is touched. Step 3.3b measured the world frame's rate-proportional cost at 0.084–0.132° of
    // tilt per degree of roll in all seven of its cells, over roll rates of 65–330 °/s.
    if (this.pairFresh) {
      // Step 3.4e (`mountAgree: 'felt'`): the seed is the **face's own normal** — `g (n̂·ŷ) n̂`, the specific force of
      // a body sliding freely down a plane of normal `n̂`, which is the vertical the mount's own placement argument
      // names [R, `reset`]. `waterUp` is the water's own normal under the board, set by `planingStep` in `prepare`
      // before the board's solve and so before this substep, and (0, 1, 0) off the water, where the two seeds are the
      // same vector. Off, it is the world's vertical, byte for byte the line that ships.
      if (this.mountFelt) {
        this.pairFelt.copy(this.waterUp).normalize();
        this.pairFelt.multiplyScalar(WATER.gravity * this.pairFelt.y);
      } else this.pairFelt.set(0, WATER.gravity, 0);
      // The mount's reading is the same vector either way: the world vertical, rotated into the deck's axes when that is
      // where the state lives, so the switch changes nothing on the first loaded substep.
      if (this.deckFelt) this.pairFelt.applyQuaternion(inverse);
      this.pairFresh = false;
    } else {
      const ax = (momentum.x - this.pairMomentum.x) / (h * total);
      const ay = (momentum.y - this.pairMomentum.y) / (h * total) + WATER.gravity;
      const az = (momentum.z - this.pairMomentum.z) / (h * total);
      const blend = 1 - Math.exp(-h / SPECIFIC_FORCE_TIME);
      // The reading on the state's own axes. `inverse` is the board's orientation inverted, built above.
      const a = this.deckFelt ? this.pairScratch.set(ax, ay, az).applyQuaternion(inverse) : this.pairScratch.set(ax, ay, az);
      this.pairFelt.x += (a.x - this.pairFelt.x) * blend;
      this.pairFelt.y += (a.y - this.pairFelt.y) * blend;
      this.pairFelt.z += (a.z - this.pairFelt.z) * blend;
    }
    this.pairMomentum.copy(momentum);
    // Already on the deck's axes with `feltFrame: 'deck'`; otherwise rotated into them here, as before.
    const felt = this.deckFelt ? this.captureFelt.copy(this.pairFelt) : this.captureFelt.copy(this.pairFelt).applyQuaternion(inverse);
    const height = Math.max(0.2, offset.length());
    const omega = Math.sqrt(Math.max(0.5, this.pairFelt.length()) / height);
    const room = stanceRoom(this.stanceDepth, this.stanceReach);
    // Step 3.2i measured `rotorReach`'s horizon cap here and did not keep it: it buys nothing on the chop (the cap does
    // not bind with the arms in, where the hip's inertia is 6 kg·m²) and costs the push bar 44 % of its saved shove,
    // because under a shove ω₀ is read from a felt gravity the impulse itself inflates to 13–19 m/s², so the horizon
    // 1/ω₀ is artificially short exactly where the felt gravity is least trustworthy (`3.2/README.md` Part 9 §3).
    const across = rotorImpulse(this.human.swingInertia, SWING_TORQUE, room.hipRange - Math.abs(this.swing.angle)) / (this.mass * height * omega);
    // Step 3.9l (`hipLead`): the hip's credit across, read-only, for the probe.
    if (this.hipLead) this.hipLeadProbe.ac = across;
    const along = rotorImpulse(HIP_PITCH_INERTIA, HIP_PITCH_TORQUE, room.hipRange - Math.abs(this.standingBody.hip.angle)) / (this.mass * height * omega);
    this.human.capture(offset, velocity, felt, (support.xMax - support.xMin) / 2, support.zMax - midZ, midZ - support.zMin, across, along, load, h);
  }

  /** The limit that bound the contact most in the recent past. */
  private dominantLimit(): Exclude<ContactLimit, 'none'> {
    let best: Exclude<ContactLimit, 'none'> = 'tip';
    for (const limit of Object.keys(this.limitTime) as (keyof typeof this.limitTime)[]) {
      if (this.limitTime[limit] > this.limitTime[best]) best = limit;
    }
    return best;
  }

  /** Name a separation by what it came with (a strike on the reef, the Teahupo'o Reef's Part C); only once separated. */
  relabelSeparation(cause: RiderSeparation): void {
    if (!this.attached) this.separation = cause;
  }

  private separate(cause: RiderSeparation): void {
    this.attached = false;
    this.endComeUp();
    this.endPress(this.footDown);
    this.climbing = false;
    this.inContact = false;
    this.separation = cause;
  }

  /**
   * The posture's frame on the board as it is now: the heading, the body's up,
   * the stance point in the world and the centre of mass target (`target`).
   * Standing, the body is banked as far as its centre of mass leans over the
   * feet (`measure`; a new mount starts upright), within MAX_BANK.
   */
  private frame(board: BoardBody, measure = true): void {
    if (this.own && this.ownBody) {
      this.ownFrame(this.own, board);
      return;
    }
    const forward = this.scratch2.set(0, 0, 1).applyQuaternion(board.orientation);
    if (forward.x * forward.x + forward.z * forward.z > 1e-6) this.heading.setFromAxisAngle(Y, Math.atan2(forward.x, forward.z));
    if (this.upright && this.freeBody) {
      // The new surfer standing (`StandingBody`): the heading, then the leg line's pitch (square to the deck on a new
      // mount), then its bank; the body's forward axis is the ninth unknown's.
      board.toWorld(this.base, this.baseWorld);
      const sway = this.localScratch.set(this.sway.x, 0, this.sway.z).applyQuaternion(board.orientation);
      const cx = this.localCenter.x - this.base.x;
      const cy = this.localCenter.y - this.base.y;
      const cz = this.localCenter.z - this.base.z;
      const boardUp = this.scratch.set(0, 1, 0).applyQuaternion(board.orientation);
      // `bodyRead: 'board'`: measured on the board while the body balances across; a landing carries it upright from the heading, as it ships.
      const own = this.readsBody && this.banking ? board.orientation : undefined;
      if (measure) {
        const lean = this.scratch2.subVectors(this.position, this.baseWorld).sub(sway);
        this.standingBody.measure(this.heading, boardUp, Math.atan2(cz, cy), lean, own);
        if (own) this.ownBank = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.standingBody.bankOf(own, lean) - Math.atan2(cx, Math.hypot(cy, cz))));
        if (this.banking) {
          const angle = this.standingBody.bankOf(this.heading, lean) - Math.atan2(cx, Math.hypot(cy, cz));
          // Step 3.4i: the reading, then the bound. `bankRaw` is the reading itself, recorded always and read by
          // nothing in the game; `bankMax` is MAX_BANK as it ships and Math.PI — no bound — with `bankClamp: 'off'`.
          this.bankRaw = angle;
          this.bank.angle = Math.max(-this.bankMax, Math.min(this.bankMax, angle));
          if (this.readsAnkle) this.ownAnkle = this.acrossDeck(lean, board) - Math.atan2(cx, Math.hypot(cy, cz));
        }
      } else {
        // A placed start's 'plumb' posture (`mountPosture`): the leg line measured as if along gravity, so the body
        // starts plumb in pitch (the pitch ankle at the deck's own pitch) and across; else square to the deck.
        const plumb = this.mountPosture === 'plumb';
        this.standingBody.measure(this.heading, boardUp, Math.atan2(cz, cy), plumb ? Y : undefined, own);
        if (own) this.ownBank = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.standingBody.bankOf(own, plumb ? Y : boardUp) - Math.atan2(cx, Math.hypot(cy, cz))));
        // A new mount on a planing board: square to the deck across as well (`mount`).
        if (this.banking) {
          const angle = this.standingBody.bankOf(this.heading, plumb ? Y : boardUp) - Math.atan2(cx, Math.hypot(cy, cz));
          this.bankRaw = angle;
          this.bank.angle = Math.max(-this.bankMax, Math.min(this.bankMax, angle));
          if (this.readsAnkle) this.ownAnkle = this.acrossDeck(plumb ? Y : boardUp, board) - Math.atan2(cx, Math.hypot(cy, cz));
        }
      }
      if (!this.banking) {
        this.bank.angle = 0;
        this.bank.rate = 0;
        this.bankRaw = 0;
      }
      if (own) this.standingBody.frame(own, this.ownBank, this.bodyFrame);
      else this.standingBody.frame(this.heading, this.bank.angle, this.bodyFrame);
      this.up.copy(Y).applyQuaternion(this.bodyFrame);
      this.across.copy(X).applyQuaternion(this.bodyFrame);
      this.forward.copy(Z).applyQuaternion(this.bodyFrame);
      this.target.copy(this.localCenter).sub(this.base).applyQuaternion(this.bodyFrame).add(this.baseWorld).add(sway);
    } else if (this.upright) {
      board.toWorld(this.base, this.baseWorld);
      const sway = this.localScratch.set(this.sway.x, 0, this.sway.z).applyQuaternion(board.orientation);
      if (measure && this.banking) {
        const lean = this.scratch2.subVectors(this.position, this.baseWorld).sub(sway);
        const side = this.scratch.copy(X).applyQuaternion(this.heading);
        const angle = Math.atan2(lean.dot(side), lean.y) - Math.atan2(this.localCenter.x - this.base.x, this.localCenter.y - this.base.y);
        this.bankRaw = angle;
        this.bank.angle = Math.max(-this.bankMax, Math.min(this.bankMax, angle));
      } else if (!this.banking) {
        this.bank.angle = 0;
        this.bank.rate = 0;
        this.bankRaw = 0;
      }
      this.bodyFrame.copy(this.heading).multiply(this.bankTurn.setFromAxisAngle(Z, -this.bank.angle));
      this.up.copy(Y).applyQuaternion(this.bodyFrame);
      this.across.copy(X).applyQuaternion(this.bodyFrame);
      this.target.copy(this.localCenter).sub(this.base).applyQuaternion(this.bodyFrame).add(this.baseWorld).add(sway);
    } else {
      this.bank.angle = 0;
      this.bank.rate = 0;
      this.bankRaw = 0;
      this.swing.angle = 0;
      this.swing.rate = 0;
      this.swingTorque = 0;
      this.resetTwist();
      this.up.set(0, 1, 0).applyQuaternion(board.orientation);
      board.toWorld(this.localCenter, this.target);
    }
    this.target.addScaledVector(this.up, this.flex);
  }

  /** How far `lean` (world) leans off the deck's normal across the board, rad, + toward its +x (`ankleRead: 'board'`). */
  private acrossDeck(lean: Vector3, board: BoardBody): number {
    const own = this.feltScratch.copy(lean).applyQuaternion(this.spin.copy(board.orientation).invert());
    return Math.atan2(own.x, own.y);
  }

  /** Standing, the velocity that keeps the body's bank as the board rolls and pitches under the stance point. */
  private uprightVelocity(board: BoardBody, out: Vector3): Vector3 {
    if (!this.upright) return out;
    const offset = this.scratch2.addVectors(this.carried, board.centerOfMass).sub(this.baseWorld);
    // The new surfer standing (step 3.2): none; the body keeps its bank by its own inertia and the ankle's forces.
    if (this.freeBody) return out;
    const w = this.scratch.set(-board.angularVelocity.x, 0, -board.angularVelocity.z);
    return out.add(cross(w, offset, this.localScratch));
  }

  /** Lying rigid, the rider turned with the board: book the angular impulse on both sides. */
  private angularImpulseWork(board: BoardBody): void {
    const I = this.worldInertia;
    const before = this.angularVelocity;
    const after = board.angularVelocity;
    const dx = after.x - before.x;
    const dy = after.y - before.y;
    const dz = after.z - before.z;
    const lx = I[0] * dx + I[1] * dy + I[2] * dz;
    const ly = I[3] * dx + I[4] * dy + I[5] * dz;
    const lz = I[6] * dx + I[7] * dy + I[8] * dz;
    this.work.contact += (lx * (before.x + after.x) + ly * (before.y + after.y) + lz * (before.z + after.z)) / 2;
    board.work.rider -= (lx * (this.boardSpin.x + after.x) + ly * (this.boardSpin.y + after.y) + lz * (this.boardSpin.z + after.z)) / 2;
  }

  /**
   * The nearest impulse a body on a deck can give: pushing only, along a line
   * through its centre of mass that meets the deck inside the support, within
   * the friction cone and the load cap.
   */
  private project(impulse: Vector3, h: number, board: BoardBody, out: Vector3): Vector3 {
    const local = board.toLocal(this.position, this.localScratch);
    const q = board.orientation;
    const j = this.scratch.copy(impulse).applyQuaternion(this.spin.copy(q).invert());
    const height = local.y - deckHeight(this.shape, local.z);
    if (!this.upright) return this.projectHold(j, h, local, out.set(0, 0, 0), q);
    if (!(j.y > 0) || !(height > 0)) {
      // Step 3.9p (`frontPump: 'legs'`): no contact, no feet's load.
      if (this.fpLegs) this.fpFeet = 0;
      this.feetLoad = 0;
      this.frictionUsed = 0;
      this.kneeUsed = 0;
      this.contact.centreOfPressure.set(local.x, local.y - height, local.z);
      this.rawMargin = 0;
      this.limit = 'flight';
      this.loaded = false;
      // Step 3.5i: a read-out only, cleared here so it can never be read stale through a flight substep.
      this.copRelief = 0;
      this.copMoment = 0;
      return out.set(0, 0, 0);
    }
    // The new surfer standing: the knees' strength (`kneeStrength`) at the leg's length now, in MAX_LOAD's place.
    // Step 3.8a's diagnostic knob (`wobbleKnobs.ts`, `kneeAt`; off by default, read by no address).
    const cap = (this.freeBody ? kneeStrength(WOBBLE.kneeAt < 0 ? this.parts[1] - this.base.y + this.leg.extension - ANKLE_HEIGHT : WOBBLE.kneeAt) : MAX_LOAD * this.mass * WATER.gravity) * h;
    const normal = Math.min(j.y, cap);
    // Step 3.9p (`frontPump: 'legs'`): the feet's load (N) for the press's drive.
    if (this.fpLegs) this.fpFeet = normal / h;
    if (this.legsWait) this.feetLoad = normal / h;
    let limit: ContactLimit = j.y > cap ? 'impact' : 'none';
    // Centre of pressure where the line of action meets the deck, kept inside the support.
    const support = this.support;
    /**
     * **Step 3.5i (`bodyBank: 'hip'`): the trunk rotor's own angular impulse, which the line below leaves out.**
     *
     * The moment balance about the body's own centre of mass, resolved about the board's local **−z** (the roll axis
     * the `swing` rotor turns on), is `(p_x − com_x)·N + height·F_x = −(dH/dt)_roll`, so
     *
     *     p_x = com_x − height·F_x/N − (dH/dt)_roll / N
     *
     * and `freeX` below is the first two terms: it asserts `dH/dt = 0`, i.e. that the contact force must pass through
     * the centre of mass. That is true of a point mass and false of a body with a trunk, and it is why a hip strategy
     * costs this rider sole pressure instead of buying it (see `AttachedRiderOptions.bodyBank`).
     *
     * `swingTorque` is the rotor's torque this substep, and `d(H_rotor · rollAxis)/dt = +swingTorque` — the drawn
     * swing turns about `+z` of the body frame while `rollAxis` is `−z` of the heading, and `humanSwingStep` writes
     * `swing.rate -= h·swingTorque/I`, so the two signs compose to `+`. `rollAxis` is resolved into the board's own
     * frame (`this.spin` holds `q⁻¹` from the line above) and its `−z` component taken, so the term is exact at any
     * roll and pitch rather than assuming the heading's axis is the board's.
     *
     * **Zero is the shipped expression, verbatim**, so with the switch off — or with the rotor's torque at 0 — not one
     * extra floating-point operation runs and the arithmetic cannot differ.
     */
    const moment = this.banksBody && this.swingTorque !== 0
      ? -h * this.swingTorque * this.rollLocal.copy(this.rollAxis).applyQuaternion(this.spin).z : 0;
    const freeX = moment === 0 ? local.x - (height * j.x) / j.y : local.x - (height * j.x + moment) / j.y;
    const freeZ = local.z - (height * j.z) / j.y;
    this.copRelief = moment === 0 ? 0 : -moment / j.y;
    this.copMoment = moment === 0 ? 0 : -moment / h;
    this.loaded = j.y > BALANCE_LOAD * this.mass * WATER.gravity * h;
    if (this.loaded) {
      this.desiredCop.x = freeX;
      this.desiredCop.z = freeZ;
    }
    const copX = Math.min(support.xMax, Math.max(support.xMin, freeX));
    const copZ = Math.min(support.zMax, Math.max(support.zMin, freeZ));
    if (limit === 'none' && (copX !== freeX || copZ !== freeZ)) limit = 'tip';
    // Step 3.5i: the same term inverted, so the tangential that realises a clamped centre of pressure carries the
    // rotor's moment too. Unclamped (`copX === freeX`) this returns `j.x` exactly, as it does off the switch.
    let tx = moment === 0 ? ((local.x - copX) * normal) / height : ((local.x - copX) * normal - moment) / height;
    let tz = ((local.z - copZ) * normal) / height;
    const friction = FOOT_FRICTION * normal;
    const tangential = Math.hypot(tx, tz);
    this.frictionUsed = friction > 0 ? Math.min(1, tangential / friction) : 1;
    this.kneeUsed = Math.min(1, j.y / cap);
    if (tangential > friction) {
      tx *= friction / tangential;
      tz *= friction / tangential;
      if (limit === 'none') limit = 'slip';
    }
    this.limit = limit;
    // How near a fall: the free centre of pressure against the support's edges across; along, only past a
    // foot toward the support's end (weight on one foot is a stance, not a fall); and the push across the
    // deck against the grip.
    const across = 1 - Math.abs(freeX - (support.xMin + support.xMax) / 2) / ((support.xMax - support.xMin) / 2);
    const feet = (this.feet.front - this.feet.rear) / 2;
    const beyond = Math.max(0, Math.abs(freeZ - (support.zMin + support.zMax) / 2) - feet);
    const along = 1 - beyond / Math.max(1e-6, (support.zMax - support.zMin) / 2 - feet);
    this.rawMargin = Math.max(0, Math.min(1, across, along, 1 - tangential / friction));
    const cx = local.x - (height * tx) / normal;
    const cz = local.z - (height * tz) / normal;
    this.contact.centreOfPressure.set(cx, deckHeight(this.shape, cz), cz);
    const span = this.feet.front - this.feet.rear;
    this.contact.frontShare = Math.min(1, Math.max(0, (cz - this.feet.rear) / span));
    return out.set(tx, normal, tz).applyQuaternion(q);
  }

  /**
   * Lying on the board (and pushing up, or lying back), the body holds it with
   * chest, arms and legs: the contact can pull up to PRONE_GRIP body weights,
   * and grips across the deck in proportion to how hard it presses plus that
   * hold. Only a pull beyond the hold lifts the rider off.
   */
  private projectHold(j: Vector3, h: number, local: Vector3, out: Vector3, q: Quaternion): Vector3 {
    const weight = this.mass * WATER.gravity * h;
    const grip = (this.duck.press > DUCK_BUSY ? DUCK_GRIP : PRONE_GRIP) * weight;
    this.contact.centreOfPressure.set(local.x, deckHeight(this.shape, local.z), local.z);
    this.contact.frontShare = 0;
    this.loaded = j.y > BALANCE_LOAD * weight;
    if (this.loaded) {
      const height = Math.max(0.05, local.y - deckHeight(this.shape, local.z));
      this.desiredCop.x = local.x - (height * j.x) / j.y;
      this.desiredCop.z = local.z - (height * j.z) / j.y;
    }
    if (j.y < -grip) {
      this.limit = 'flight';
      this.loaded = false;
      return out;
    }
    const cap = MAX_LOAD * weight;
    const normal = Math.min(j.y, cap);
    let limit: ContactLimit = j.y > cap ? 'impact' : 'none';
    let tx = j.x;
    let tz = j.z;
    const friction = PRONE_FRICTION * (normal + grip);
    const tangential = Math.hypot(tx, tz);
    if (tangential > friction) {
      tx *= friction / tangential;
      tz *= friction / tangential;
      if (limit === 'none') limit = 'slip';
    }
    this.limit = limit;
    return out.set(tx, normal, tz).applyQuaternion(q);
  }

  /**
   * The duck-dive's progress this substep: lying still on the board (not in a
   * posture change), the press moves toward the input over PRESS_TIME and the knee
   * follows once the press has been held KNEE_DELAY s; let go, both give back
   * over RELEASE_TIME. Anything else (standing, pushing up) holds none.
   */
  private duckStep(h: number): void {
    const { duck } = this;
    if (!this.attached || this.phase !== 'prone' || this.phaseDuration > 0) {
      duck.press = 0;
      duck.knee = 0;
      duck.held = 0;
      this.pressTrack.reset();
      this.kneeTrack.reset();
      return;
    }
    const target = Math.max(0, Math.min(1, this.duckDive));
    const holding = target > DUCK_HELD;
    duck.held = holding ? duck.held + h : 0;
    const pressTarget = holding ? target : 0;
    this.pressTrack.retarget(pressTarget, pressTarget > duck.press ? PRESS_TIME : RELEASE_TIME);
    this.pressTrack.step(h);
    duck.press = this.pressTrack.value;
    const kneeTarget = holding && duck.held >= KNEE_DELAY ? target : 0;
    this.kneeTrack.retarget(kneeTarget, kneeTarget > duck.knee ? KNEE_TIME : RELEASE_TIME);
    this.kneeTrack.step(h);
    duck.knee = this.kneeTrack.value;
  }

  /** The posture's parts, centre of mass and support for the current phase. */
  private updatePosture(): void {
    if (this.own && this.ownBody) {
      this.ownPosture(this.own);
      return;
    }
    const pose = riderPose(this.shape, this.posePhase(), this.stance, this.stanceForward);
    this.postureRate.set(0, 0, 0);
    if (this.phaseDuration > 0 && this.climbing) {
      // Climbing on: across and along the board on a minimum-jerk path over the first CLIMB_ACROSS of the time, up (the
      // board's y) over the time from CLIMB_RISE on.
      const s = Math.min(1, this.phaseTime / this.phaseDuration);
      const slide = Math.min(1, s / CLIMB_ACROSS);
      const up = Math.max(0, (s - CLIMB_RISE) / (1 - CLIMB_RISE));
      const rise = minimumJerk(up);
      const across = minimumJerk(slide);
      const riseRate = s > CLIMB_RISE ? minimumJerkRate(up) / ((1 - CLIMB_RISE) * this.phaseDuration) : 0;
      const acrossRate = s < CLIMB_ACROSS ? minimumJerkRate(slide) / (CLIMB_ACROSS * this.phaseDuration) : 0;
      const from = postureCenter(this.fromParts, this.partMasses);
      const to = postureCenter(pose.parts, this.partMasses);
      this.postureRate.set((to.x - from.x) * acrossRate, (to.y - from.y) * riseRate, (to.z - from.z) * acrossRate);
      for (let k = 0; k < this.parts.length; k += 1) {
        this.parts[k] = this.fromParts[k] + (pose.parts[k] - this.fromParts[k]) * (k % 3 === 1 ? rise : across);
      }
    } else if (this.risePath.begun && !this.risePath.arrived) {
      // `standRise: 'path'`: the pose is where the path has it on this step (`stepRisePath`), all of it as far on its way as it is up.
      const { height, rate } = this.risePath;
      const from = postureCenter(this.fromParts, this.partMasses);
      const to = postureCenter(pose.parts, this.partMasses);
      const rise = to.y - from.y;
      this.postureRate.set(((to.x - from.x) * rate) / rise, rate, ((to.z - from.z) * rate) / rise);
      this.pathRate = rate / rise;
      for (let k = 0; k < this.parts.length; k += 1) this.parts[k] = this.fromParts[k] + ((pose.parts[k] - this.fromParts[k]) * height) / rise;
    } else if (this.phaseDuration > 0 && !this.risePath.arrived) {
      // A minimum-jerk path from where the transition began to the phase's pose (`standRise: 'gentle'`: the rise after the landing by its own law).
      const s = Math.min(1, this.phaseTime / this.phaseDuration);
      const gentle = this.riseGentle && this.phase === 'standing';
      let blend = gentle ? gentleRise(s) : minimumJerk(s);
      let rate = (gentle ? gentleRiseRate(s) : minimumJerkRate(s)) / this.phaseDuration;
      this.pathRate = rate;
      if (gentle) {
        // By the game's own law on the same clock as far as a stance has folded the legs, all of it from RISE_FOLD: that law slows the body down just
        // when the fold is caught, and the two cancel. The third part of the rate is the way from the one law to the other. No fold, `gentleRise` to the digit.
        const fold = Math.min(1, Math.max(0, -this.leg.rest) / RISE_FOLD);
        let w = fold * fold * (3 - 2 * fold);
        let wRate = fold > 0 && fold < 1 ? (6 * fold * (1 - fold) * -this.restRate) / RISE_FOLD : 0;
        // But a stance deeper than Crouch, held while he still pushes himself up, keeps `gentleRise`, all of it in Compress; what is settled when the push ends holds to the rise's end.
        const asked = Math.max(this.crouchShareAsked, Math.max(0, Math.min(1, this.compressAsked)));
        const want = Math.max(0, Math.min(1, (asked - CROUCH_SHARE) / (1 - CROUCH_SHARE)));
        let deepRate = 0;
        if (s < RISE_PUSH && this.phaseStep > 0 && this.riseDeep !== want) {
          const most = RISE_DEEP_RATE * this.phaseStep;
          const next = want > this.riseDeep ? Math.min(want, this.riseDeep + most) : Math.max(want, this.riseDeep - most);
          deepRate = (next - this.riseDeep) / this.phaseStep;
          this.riseDeep = next;
        }
        wRate = wRate * (1 - this.riseDeep) - w * deepRate;
        w *= 1 - this.riseDeep;
        const u = Math.min(1, this.phaseTime / SETTLE_TIME);
        const own = minimumJerk(u);
        const ownRate = u < 1 ? minimumJerkRate(u) / SETTLE_TIME : 0;
        rate = (1 - w) * rate + w * ownRate + wRate * (own - blend);
        blend = (1 - w) * blend + w * own;
        this.pathRate = rate;
      }
      const from = postureCenter(this.fromParts, this.partMasses);
      const to = postureCenter(pose.parts, this.partMasses);
      if (gentle && this.own?.rising && to.y > from.y) {
        [blend, rate] = this.lowRise(this.own, to.y - from.y, blend, rate, s);
        this.pathRate = rate;
      }
      this.postureRate.set((to.x - from.x) * rate, (to.y - from.y) * rate, (to.z - from.z) * rate);
      for (let k = 0; k < this.parts.length; k += 1) this.parts[k] = this.fromParts[k] + (pose.parts[k] - this.fromParts[k]) * blend;
      if (this.phase === 'standing') {
        // Where a path would begin (`stepRisePath`).
        this.risePath.height = (to.y - from.y) * blend;
        this.risePath.rate = (to.y - from.y) * rate;
      }
    } else {
      this.parts.set(pose.parts);
    }
    if (this.own) this.carryParts(this.own, pose.parts);
    this.support = pose.support;
    const { press, knee } = this.duck;
    if (press > 0 || knee > 0) {
      // Ducking: from prone toward the press, then from the press toward the knee; the centre of mass moves with them.
      const duck = this.ducks[this.stance];
      for (let k = 0; k < this.parts.length; k += 1) {
        this.parts[k] += press * (duck.press[k] - pose.parts[k]) + knee * (duck.knee[k] - duck.press[k]);
      }
      this.postureRate.addScaledVector(duck.shiftPress, this.pressTrack.rate).addScaledVector(duck.shiftKnee, this.kneeTrack.rate);
      if (press > DUCK_BUSY) this.support = duck.support;
    }
    this.upright = pose.upright;
    this.base.set(pose.base.x, pose.base.y, pose.base.z);
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      if (!this.shifts(i)) continue;
      this.parts[i * 3] += this.balance.x + this.lean.x + this.armsGive;
      this.parts[i * 3 + 2] += this.balance.z + this.lean.z;
    }
    this.foldTrunk();
    const center = postureCenter(this.parts, this.partMasses);
    this.localCenter.set(center.x, center.y, center.z);
  }

  /**
   * **The trunk's fold in the mass model** (`trunk: 'mass'`, step 3.5h; rows 1 and 2 of
   * `docs/research/new-rider/3.5/engine-target.md`). The hip rotor's own parts - the torso, the head and both arms,
   * which is what `HIP_PITCH_INERTIA` is a model of - turn about the **physical pelvis** (part 0) by
   * `StandingBody.hip.angle`, in `this.parts`' own board-local frame.
   *
   * **The axis and the sign, stated rather than inferred.** `this.parts` are board-local and the whole posture is
   * carried into the world by `bodyFrame` (`frame()`, and `partPosition`), whose x axis **is** `this.across` - the
   * axis `StandingBody.couple` already puts the rotor's couple on (`rhs[3..5] -= h * hip.torque * across`). So a
   * right-handed rotation about local **+x** here is a rotation about `across` in the world, in every stance and at
   * every bank, with no frame correction: the bank is in `bodyFrame`, not in `parts`. Right-handed about +x takes +y
   * to +z, and +z is the heading, so a **positive** `hip.angle` pitches the trunk toward the **nose** - which is the
   * sense `hip.angle` is written in (`pitchOf` is `atan2(local.z, local.y)`, forward +) and the sense that pairs: the
   * same positive torque subtracts from `rhs[8]`, pushing the rest of the body **aft** along `forward`.
   *
   * Standing, every part of the posture sits on the stringer (x = 0, `riderPosture.regularPlaces`) and the goofy
   * mirror only swaps parts across it, so **regular and goofy fold identically** and the pivot is the same point.
   *
   * **No force and no drive.** The torque was already paired and already booked; this only states where the mass it
   * carries is. `postureRate` is left at 0 on purpose - the fold's own centre-of-mass motion arrives through the pair,
   * and feeding it to `this.drive` would be a hidden kinematic motor.
   */
  private foldTrunk(): void {
    this.trunkFold = 0;
    if (!this.trunkMass || !this.freeBody) return;
    const angle = this.standingBody.hip.angle;
    // Nothing asked, or a rotor that has gone non-finite: the posture stays as the balance left it. The finiteness
    // test is not decoration - a NaN here would turn every rotor part into NaN and take the whole body with it.
    if (!Number.isFinite(angle) || angle === 0) return;
    this.trunkFold = angle;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const pivotY = this.parts[1];
    const pivotZ = this.parts[2];
    for (let i = 1; i < RIDER_PARTS.length; i += 1) {
      // The rotor is the trunk, the head and the arms: the legs stand on the deck and the pelvis is the pivot.
      if (!this.shifts(i)) continue;
      const y = this.parts[i * 3 + 1] - pivotY;
      const z = this.parts[i * 3 + 2] - pivotZ;
      this.parts[i * 3 + 1] = pivotY + y * cos - z * sin;
      this.parts[i * 3 + 2] = pivotZ + y * sin + z * cos;
    }
  }

  /**
   * Snap's weight as its rail change lets it through (`snapCross: 'on'`): none while the body still leans against the
   * stick's side, as it did when Snap or that side began; all of it once it has come over, and for the rest of that Snap.
   */
  private crossStep(snap: number): number {
    if (!(snap > 0)) {
      this.crossSide = 0;
      this.crossed = true;
      return snap;
    }
    const side = Math.abs(this.steer) > STEER_DEADBAND ? Math.sign(this.steer) : this.crossSide;
    const against = this.banking ? -this.bank.angle * side : 0;
    if (side !== this.crossSide) {
      this.crossSide = side;
      this.crossed = false;
    }
    if (against <= UPRIGHT_BANK) this.crossed = true;
    return this.crossed ? snap : 0;
  }

  /** Standing, the feet stay put and the upper body shifts; lying down, the whole body does. */
  private shifts(part: number): boolean {
    return !this.upright || (RIDER_PARTS[part] !== 'leftLeg' && RIDER_PARTS[part] !== 'rightLeg');
  }

  private shiftedShare(): number {
    let shifted = 0;
    for (let i = 0; i < RIDER_PARTS.length; i += 1) if (this.shifts(i)) shifted += this.partMasses[i];
    return shifted / this.mass;
  }

  /** Move the body toward putting the centre of pressure where the rider wants it, within its reach. */
  private balanceStep(h: number, board: BoardBody): void {
    const reach = this.upright ? STANDING_SHIFT : PRONE_SHIFT;
    const support = this.support;
    const free = this.freeBody;
    this.copTarget.x = 0;
    // Standing, W/S set the pressure the rider holds along the board (TRIM_PRESSURE); landing and lying, the middle.
    this.copTarget.z = this.upright && this.phase === 'standing'
      ? (Math.max(-1, Math.min(1, this.trim)) * TRIM_PRESSURE * (this.feet.front - this.feet.rear)) / 2 : 0;
    // Snap: the pressure onto the back foot, over the fins (SNAP_PRESSURE), held closer (SNAP_FREEDOM).
    const snap = this.snapping;
    // Snap's rail change (`snapCross: 'on'`): the weight waits until the body is over the board.
    const weighted = this.snapCrosses ? this.crossStep(snap) : snap;
    if (weighted > 0) this.copTarget.z += weighted * ((-SNAP_PRESSURE * (this.feet.front - this.feet.rear)) / 2 - this.copTarget.z);
    // Snap's stamp (`snapStamp: 'on'`): a full steer slams the weight past the tail for STAMP_TIME, then back over the fins.
    const stamp = this.stamps ? this.stampStep(h, snap) : 0;
    // The agile launch (`agile: 'on'`, in the stamp's place and on its clock): the pressure forward off the fins while the tail is thrown.
    if (this.agile) {
      this.stampStep(h, snap);
      const span = this.feet.front - this.feet.rear;
      this.copTarget.z += snap * this.launching * ((-AGILE_PRESSURE * span) / 2 - this.copTarget.z);
    }
    // Step 3.9d (`carveRelease`): the exit's target and the ankle's push. Off, nothing is read or written.
    if (this.carveRelease) this.carveReleaseStep(h);
    // Step 3.9d: the feet's pressure target moved along the board by `copShift`, m (+ toward the nose); 0 but in `?carveRelease` and the lab.
    if (this.copShift !== 0 && this.upright && this.phase === 'standing') this.copTarget.z += this.copShift;
    // Snap let go standing, the weight is centred again, held as close as Snap held it, for up to RECENTRE_TIME.
    if (this.recentres) {
      if (snap > 0 || !this.upright || this.phase !== 'standing') this.recentreTime = Number.NaN;
      else if (this.snapBefore > 0) this.recentreTime = 0;
      else if (this.recentreTime >= 0) this.recentreTime += h;
      if (this.recentreTime > RECENTRE_TIME) this.recentreTime = Number.NaN;
      this.snapBefore = snap;
    }
    const recentring = this.recentreTime >= 0;
    const freedom = weighted > 0 ? TRIM_FREEDOM + weighted * (SNAP_FREEDOM - TRIM_FREEDOM) : TRIM_FREEDOM;
    const wantX = (support.xMin + support.xMax) / 2;
    const wantZ = (support.zMin + support.zMax) / 2 + this.copTarget.z;
    if (!this.upright && this.inContact) {
      // Toward the high rail (board +x is its left): the roll from the water's level (PRONE_ROLL_SHIFT), positive with
      // the left rail up, and its rate about the board's length.
      const side = this.scratch.set(1, 0, 0).applyQuaternion(board.orientation);
      const roll = Math.asin(Math.max(-1, Math.min(1, side.dot(this.waterUp))));
      const rate = this.scratch2.copy(board.angularVelocity).applyQuaternion(this.spin.copy(board.orientation).invert()).z;
      const ducking = this.duck.press > DUCK_BUSY;
      const onRails = ducking;
      const reachX = onRails ? DUCK_SHIFT : reach.x;
      this.armsGiveStep(roll, h);
      // Paddling, the level kept swings toward each arm as it pulls (board +x, the left arm's side, down is a negative
      // roll); pushing up, at once level.
      const rolling = this.paddle && !ducking && this.phase === 'prone' && !this.climbing ? Math.min(1, board.velocity.length() / STROKE_ROLL_SPEED) * this.waterCalm : 0;
      this.strokeRoll = this.phase === 'prone' ? this.strokeRoll + (rolling - this.strokeRoll) * Math.min(1, h / STROKE_ROLL_TIME) : 0;
      const swing = 2 * Math.PI * (this.strokePhase - this.pullShare / 2 + STROKE_ROLL_LEAD);
      // A body of its own is given no roll to keep: the arms and the shoulders roll the board (`PADDLE`).
      if (this.own && this.ownBody && PADDLE.rule === 0) this.strokeRoll = 0;
      const rollTo = -STROKE_ROLL * this.strokeRoll * Math.cos(swing);
      const rollRate = ((STROKE_ROLL * this.strokeRoll * 2 * Math.PI) / this.strokeCycle) * Math.sin(swing);
      let wanted: number;
      if (onRails) {
        wanted = DUCK_ROLL_SHIFT * roll + DUCK_ROLL_DAMPING * rate;
      } else {
        const hipsHold = this.own && this.ownBody ? 1 + (PADDLE.hipsHold - 1) * this.own.loose : 1;
        // The balance first: the hips level the board within their reach, and the stroke's swing has what is left.
        const level = Math.min(reachX, Math.max(-reachX, PRONE_ROLL_SHIFT * hipsHold * roll + PRONE_ROLL_DAMPING * rate));
        const spare = reachX - Math.abs(level);
        wanted = level + Math.min(spare, Math.max(-spare, -(PRONE_ROLL_SHIFT * rollTo + PRONE_ROLL_DAMPING * rollRate)));
      }
      const targetX = Math.min(reachX, Math.max(-reachX, wanted));
      this.shiftAxis('x', targetX, reachX, h);
      this.shiftAxis('z', 0, reach.z, h);
    } else if (this.inContact && this.loaded) {
      const smooth = Math.min(1, h / COP_SMOOTHING);
      this.smoothedCop.x += (this.desiredCop.x - this.smoothedCop.x) * smooth;
      this.smoothedCop.z += (this.desiredCop.z - this.smoothedCop.z) * smooth;
      const share = this.shiftedShare();
      // Standing, the bank balances across the board (`prepareBank`); landing, as along it, balance only keeps the load clear of the feet's edges.
      const keepX = this.upright ? Math.min(wantX + LATERAL_FREEDOM, Math.max(wantX - LATERAL_FREEDOM, this.smoothedCop.x)) : wantX;
      const targetX = this.banking ? 0 : Math.min(reach.x, Math.max(-reach.x, this.balance.x + (keepX - this.smoothedCop.x) / share));
      const keepZ = Math.min(wantZ + freedom, Math.max(wantZ - freedom, this.smoothedCop.z));
      // After Snap the hips go back over the stance's middle (the posture's own place); there, the balance's band again.
      if (recentring && Math.abs(this.balance.z) <= RECENTRE_HOME) this.recentreTime = Number.NaN;
      // The new surfer standing: along the board the body is its own (`StandingBody`): the pitch ankle's rest puts the
      // pressure at the trim's target, so the upper body does not shift along it.
      const targetZ = recentring || free ? 0 : Math.min(reach.z, Math.max(-reach.z, this.balance.z + (keepZ - this.smoothedCop.z) / share));
      this.shiftAxis('x', targetX, reach.x, h);
      this.shiftAxis('z', targetZ, reach.z, h);
    } else {
      this.shiftAxis('x', this.banking ? 0 : this.balance.x, reach.x, h);
      this.shiftAxis('z', free ? 0 : this.balance.z, reach.z, h);
    }
    // Carried upright, the steering lean (with the heading hold and the hand); banked, steering is the bank. The trim, standing only.
    const lean = this.upright && !this.banking ? Math.max(-1, Math.min(1, this.steer + this.standingHold + HAND_BEND * this.handBend)) * MAX_LEAN : 0;
    const level = this.upright ? Math.max(-1, Math.min(1, this.trim)) * TRIM_SHIFT : 0;
    // Snap: the upper body over the hips, which the pressure has put over the back foot (no lean back past it).
    // The new surfer: no shift along the board (the trim is the pitch ankle's rest).
    const trim = free ? 0 : snap > 0 ? level * (1 - snap) - snap * stamp * STAMP_BACK : level;
    this.leanAxis('x', lean, h);
    // The stamp and its return at Snap's full-effort pace (SNAP_SHIFT_TIME), the weight's own shift.
    if (this.stamps && snap > 0 && this.stampTime >= 0 && this.quick) this.leanAxis('z', trim, h, snap);
    else this.leanAxis('z', trim, h);
  }

  /**
   * Snap's stamp (snap-stamp; STAMP_STEER): returns how far the upper body is asked back past the hips now, 0–1. It starts
   * once per press-and-turn, when the steer passes STAMP_STEER with Snap held at least STAMP_SET; its depth is the steer
   * past the threshold, and it lasts STAMP_TIME (half of it for a steer just past). Then the return runs at the same pace
   * for STAMP_RETURN, the body back over the hips and the fins.
   */
  private stampStep(h: number, snap: number): number {
    if (snap <= 0) {
      this.snapHeldTime = 0;
      this.stampArmed = true;
      this.stampTime = Number.NaN;
      return 0;
    }
    this.snapHeldTime += h;
    const steer = Math.abs(this.steer);
    if (steer < STAMP_STEER - STAMP_REARM) this.stampArmed = true;
    if (this.stampArmed && steer > STAMP_STEER && this.snapHeldTime >= STAMP_SET) {
      this.stampArmed = false;
      this.stampTime = 0;
      this.stampDepth = Math.min(1, (steer - STAMP_STEER) / (1 - STAMP_STEER));
    }
    if (!(this.stampTime >= 0)) return 0;
    this.stampTime += h;
    const length = STAMP_TIME * (0.5 + 0.5 * this.stampDepth);
    if (this.stampTime > length + STAMP_RETURN) {
      this.stampTime = Number.NaN;
      return 0;
    }
    return this.stampTime <= length ? this.stampDepth : 0;
  }


  /**
   * Pushing up (the pop-up; the paddle-balance fix, 2026-10-22), the hips keep the
   * prone balance (PRONE_ROLL_SHIFT within PRONE_SHIFT) and the arms give. As the
   * chest leaves the deck the body rises on its hands, which hold the rails, and
   * the board rolls under them while the body's centre of mass stays over the
   * board's middle: the body shifts toward the high rail by its lift over the
   * prone posture times tan of the roll, within the hands' span on the rails
   * (DUCK_SHIFT). Carried rigidly with the deck, the rising body (its centre of
   * mass from 0.19 m to 0.45 m over it) swung across by its height for every
   * radian of roll; the hips' 0.1 m levels that only to 13°.
   *
   * The duck-dive's hold, which batch C gave the push (the hands on the rails,
   * DUCK_ROLL_SHIFT 1.0 m per rad), is made for a board under water, with no
   * waterplane and slow to roll. On a floating or planing board the body's shift,
   * critically damped over BALANCE_TIME, came a quarter cycle or more behind the
   * board's roll and drove it: in a probe on a static 15° face, popping up at
   * each tenth of a second through a stroke, the board rolled 22–79° in the rise
   * and the rider fell in 11 of 12 (none, the board within 18°, with the hips'
   * balance and the arms' give); popping up on a face catching the paddler, 17 of
   * 20, 12 in the rise (4 and 3 with this, the 3 nose-diving at the foot of an
   * 18° face).
   */
  private armsGiveStep(roll: number, h: number): void {
    if (this.phase !== 'push') {
      this.armsGive = 0;
      this.armsGiveRate = 0;
      return;
    }
    const lift = Math.max(0, this.localCenter.y - deckHeight(this.shape, this.localCenter.z) - this.proneHeight);
    const give = Math.max(-DUCK_SHIFT, Math.min(DUCK_SHIFT, lift * Math.tan(roll)));
    this.armsGiveRate = (give - this.armsGive) / h;
    this.armsGive = give;
  }

  /**
   * Standing, the side the hand reaches for: with the hand asked for, the wave side, where the water stands
   * higher beside the board; compressing into a lean without it, the side the body leans toward.
   */
  private waveSide(board: BoardBody, water: SurfWater): void {
    this.handSide = 0;
    if (this.phase !== 'standing' || !this.attached) return;
    if (!this.hand) {
      if (this.compressAsked >= REACH_FROM && Math.abs(this.bank.angle) >= REACH_LEAN) this.handSide = Math.sign(this.bank.angle);
      return;
    }
    const side = this.scratch.set(1, 0, 0).applyQuaternion(board.orientation).setY(0);
    if (side.lengthSq() < 1e-9) return;
    side.normalize();
    const { x, z } = board.position;
    const left = water.surfaceAt(x + side.x * WAVE_SIDE_REACH, z + side.z * WAVE_SIDE_REACH);
    const right = water.surfaceAt(x - side.x * WAVE_SIDE_REACH, z - side.z * WAVE_SIDE_REACH);
    if (Math.abs(left - right) >= WAVE_SIDE_MIN) this.handSide = left > right ? 1 : -1;
  }

  /** Critically damped motion of the lean toward `target` along one axis, within the shift's speed and acceleration. */
  private leanAxis(axis: 'x' | 'z', target: number, h: number, quick = 0): void {
    let frequency = 1 / BALANCE_TIME;
    let maxAcceleration = MAX_SHIFT_ACCELERATION;
    let maxSpeed = MAX_SHIFT_SPEED;
    if (quick > 0) {
      // Snap's stamp: as fast as Snap's own shift (`shiftAxis`): SNAP_SHIFT_TIME within the inverted pendulum's acceleration.
      const height = Math.max(0.4, this.leg.height + this.leg.extension);
      const pendulum = (WATER.gravity * (this.feet.front - this.feet.rear)) / 2 / height;
      frequency += quick * (1 / SNAP_SHIFT_TIME - frequency);
      maxAcceleration += quick * (Math.max(maxAcceleration, pendulum) - maxAcceleration);
      maxSpeed += quick * (Math.max(maxSpeed, SNAP_SHIFT_SPEED) - maxSpeed);
    }
    const acceleration = Math.min(maxAcceleration, Math.max(-maxAcceleration,
      frequency * frequency * (target - this.lean[axis]) - 2 * frequency * this.leanRate[axis]));
    this.leanRate[axis] = Math.min(maxSpeed, Math.max(-maxSpeed, this.leanRate[axis] + acceleration * h));
    this.lean[axis] += this.leanRate[axis] * h;
  }

  /**
   * Standing, with no lean asked for, the rider keeps the line it was on: its
   * own lean against the heading error and the yaw rate. Steering sets a new line.
   */
  private holdLine(h: number, board: BoardBody): void {
    const standing = this.phase === 'standing' && this.attached;
    if (!standing || Math.abs(this.steer) > STEER_DEADBAND || this.hand) {
      this.standingLine = undefined;
      this.standingHold = 0;
      this.holdRate = 0;
      this.standingLineError = Number.NaN;
      return;
    }
    const forward = this.scratch.set(0, 0, 1).applyQuaternion(board.orientation);
    const heading = Math.atan2(forward.x, forward.z);
    if (this.standingLine === undefined) {
      // Out of a turn the banked body carries the board on round a moment: the line is the heading it comes out on.
      if (Math.abs(board.angularVelocity.y) > STANDING_HOLD_SETTLE) {
        this.standingHold = 0;
        this.standingLineError = Number.NaN;
        return;
      }
      this.standingLine = heading;
      this.holdRate = board.angularVelocity.y;
    }
    this.holdRate += (board.angularVelocity.y - this.holdRate) * (1 - Math.exp(-h / STANDING_HOLD_RATE_SMOOTHING));
    let error = heading - this.standingLine;
    error -= 2 * Math.PI * Math.round(error / (2 * Math.PI));
    this.standingLineError = error;
    const turn = -(error + STANDING_HOLD_RATE_TIME * this.holdRate) / STANDING_HOLD_ANGLE;
    this.standingHold = Math.max(-STANDING_HOLD_SHARE, Math.min(STANDING_HOLD_SHARE, turn));
  }

  /**
   * The sway of a pushed body as an inverted pendulum over its feet, caught (or
   * not) by the centre of pressure the support allows.
   */
  private swayStep(h: number): void {
    if (!this.upright) {
      this.sway.set(0, 0, 0);
      this.swayRate.set(0, 0, 0);
      return;
    }
    if (this.sway.lengthSq() === 0 && this.swayRate.lengthSq() === 0) return;
    const omega = Math.sqrt(WATER.gravity / Math.max(0.3, this.localCenter.y - this.base.y));
    const recovery = 1 + 1 / (SWAY_RECOVERY * omega);
    const { support } = this;
    for (const axis of ['x', 'z'] as const) {
      const half = axis === 'x' ? (support.xMax - support.xMin) / 2 : (support.zMax - support.zMin) / 2;
      const capture = this.sway[axis] + this.swayRate[axis] / omega;
      const pressure = Math.max(-half, Math.min(half, capture * recovery));
      this.swayRate[axis] += h * omega * omega * (this.sway[axis] - pressure);
      this.sway[axis] += h * this.swayRate[axis];
    }
    if (this.sway.lengthSq() < 1e-10 && this.swayRate.lengthSq() < 1e-10) {
      this.sway.set(0, 0, 0);
      this.swayRate.set(0, 0, 0);
    }
  }

  /** Critically damped motion of the balance shift toward `target`, within speed, acceleration and reach limits. */
  private shiftAxis(axis: 'x' | 'z', target: number, reach: number, h: number): void {
    // Standing, the whole body leans quickly into a turn; lying down, the hips shift gently.
    let frequency = 1 / (this.upright ? STANDING_BALANCE_TIME : BALANCE_TIME);
    let maxAcceleration = this.upright ? STANDING_SHIFT_ACCELERATION : MAX_SHIFT_ACCELERATION;
    let maxSpeed = this.upright ? STANDING_SHIFT_SPEED : MAX_SHIFT_SPEED;
    const snap = axis === 'z' && this.quick ? this.snapping : 0;
    if (snap > 0) {
      // Snap held, the weight goes onto the tail as fast as the body can take it: the inverted pendulum's acceleration,
      // the pressure at the front foot ahead of the body over its height above the feet (SNAP_SHIFT_TIME).
      const height = Math.max(0.4, this.leg.height + this.leg.extension);
      const pendulum = (WATER.gravity * (this.feet.front - this.feet.rear)) / 2 / height;
      frequency += snap * (1 / SNAP_SHIFT_TIME - frequency);
      maxAcceleration += snap * (Math.max(maxAcceleration, pendulum) - maxAcceleration);
      maxSpeed += snap * (SNAP_SHIFT_SPEED - maxSpeed);
    }
    const acceleration = Math.min(maxAcceleration, Math.max(-maxAcceleration,
      frequency * frequency * (target - this.balance[axis]) - 2 * frequency * this.balanceRate[axis]));
    const rate = Math.min(maxSpeed, Math.max(-maxSpeed, this.balanceRate[axis] + acceleration * h));
    const next = this.balance[axis] + rate * h;
    const clamped = Math.min(reach, Math.max(-reach, next));
    this.balanceRate[axis] = clamped === next ? rate : 0;
    this.balance[axis] = clamped;
  }

  /** Inertia of the parts about the centre of mass (point masses and their spheres), in the world. */
  private updateInertia(board: BoardBody): void {
    const I = this.localInertia, c = this.localCenter, { parts } = this;
    let xx = 0, yy = 0, zz = 0, xy = 0, xz = 0, yz = 0;
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      const m = this.partMasses[i];
      const radius = this.partRadii[i];
      const x = parts[i * 3] - c.x, y = parts[i * 3 + 1] - c.y, z = parts[i * 3 + 2] - c.z;
      const r2 = x * x + y * y + z * z, own = 0.4 * m * radius * radius;
      xx += m * (r2 - x * x) + own;
      yy += m * (r2 - y * y) + own;
      zz += m * (r2 - z * z) + own;
      xy += m * (0 - x * y);
      xz += m * (0 - x * z);
      yz += m * (0 - y * z);
    }
    I[0] = xx; I[1] = xy; I[2] = xz;
    I[3] = xy; I[4] = yy; I[5] = yz;
    I[6] = xz; I[7] = yz; I[8] = zz;
    board.rotateTensor(I, this.worldInertia);
  }

  // --- `lying: 'body'` (`lyingBody.ts`): the body of every phase but standing. ---

  /**
   * `beginTransition` for a body of its own: a movement starts from where every part is and how it is moving, and nothing is dropped. The hips' levelling goes on through it.
   */
  private beginOwn(own: LyingBody, phase: RiderPhase, duration: number, board?: BoardBody): void {
    const { fromParts, parts } = this;
    const { fromRates, rates } = own;
    const { support } = riderPose(this.shape, phase === 'recover' ? 'prone' : phase, this.stance, this.stanceForward);
    this.desiredCop.x = this.smoothedCop.x = (support.xMin + support.xMax) / 2;
    this.desiredCop.z = this.smoothedCop.z = (support.zMin + support.zMax) / 2;
    // Nothing is left of the path of the last stand (`standRise: 'path'`): this one gets its own.
    this.risePath.reset();
    if (phase === 'standing') {
      this.standFromOwn(own, board!);
    } else if (phase === 'recover') {
      this.lieFromStanding(own, board!);
    } else {
      fromParts.set(parts);
      fromRates.set(rates);
      const upright = phase === 'landing';
      own.rising = phase === 'push' || (upright && own.rising);
      if (phase === 'prone') {
        // On from the water (`climbFrom` says where the parts are): the hips start over the middle.
        own.flesh = 0;
        this.balance.set(0, 0, 0);
        this.balanceRate.set(0, 0, 0);
        this.lean.set(0, 0, 0);
        this.leanRate.set(0, 0, 0);
      } else {
        for (let i = 0; i < RIDER_PARTS.length; i += 1) {
          // The feet stay where they came down; the rest goes on shifting with the hips.
          if (upright && (RIDER_PARTS[i] === 'leftLeg' || RIDER_PARTS[i] === 'rightLeg')) continue;
          fromParts[i * 3] -= this.balance.x + this.lean.x;
          fromParts[i * 3 + 2] -= this.balance.z + this.lean.z;
          fromRates[i * 3] -= this.balanceRate.x + this.leanRate.x;
          fromRates[i * 3 + 2] -= this.balanceRate.z + this.leanRate.z;
        }
        if (own.rising && !upright) {
          own.levelFrom = own.loose * PADDLE.level;
          own.turnFrom = own.turn;
          own.turnRateFrom = own.turnRate;
          own.stroke = own.strokeRate = own.loose = own.looseRate = 0;
          this.proneHand(0, 3, own.handLeft);
          this.proneHand(1, 4, own.handRight);
          own.letGo = Number.NaN;
          own.riseFrom.set(fromParts);
          for (let i = 0; i < RIDER_PARTS.length; i += 1) {
            const end = wayEnd(RISE, i, this.stance === 'regular', this.scratch);
            end.z += this.stanceForward;
            end.y += deckHeight(this.shape, end.z);
            end.toArray(own.landed, i * 3);
          }
        } else if (own.rising) {
          // The way up goes on as one path; what the parts are off it as the feet take over (the feet, by the hips' shift) dies away over the landing.
          riseAt(own.riseTime, this.stance === 'regular', own.riseFrom, own.landed, this.partMasses, this.riseParts, this.riseRates, (z) => deckHeight(this.shape, z));
          for (let k = 0; k < fromParts.length; k += 1) {
            fromParts[k] -= this.riseParts[k];
            fromRates[k] -= this.riseRates[k];
          }
        }
      }
      this.leg.extension = 0;
      this.leg.rate = 0;
      this.upright = upright;
      this.phase = phase;
    }
    this.armsGive = 0;
    this.armsGiveRate = 0;
    this.phaseTime = 0;
    this.phaseStep = 0;
    this.riseDeep = 0;
    this.phaseDuration = duration;
    this.climbing = false;
  }

  /**
   * Down from standing: the body starts turned as the standing one was, each part where it was and moving as it was. The standing body's one mass sits on a leg that folds, a
   * little off the middle of its parts (3 cm in Compress); this body's is the middle of its parts, so its place is read from them.
   */
  private lieFromStanding(own: LyingBody, board: BoardBody): void {
    const places = this.ownPlaces;
    const speeds = this.ownSpeeds;
    const middle = this.localScratch.set(0, 0, 0);
    const moving = this.partArm.set(0, 0, 0);
    for (let i = 0; i < RIDER_PARTS.length; i += 1) this.partSpeed(i, this.scratch).toArray(speeds, i * 3);
    for (let i = 0; i < RIDER_PARTS.length; i += 1) this.partPosition(i, this.scratch).toArray(places, i * 3);
    middle.set(0, 0, 0);
    moving.set(0, 0, 0);
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      const share = this.partMasses[i] / this.mass;
      middle.addScaledVector(this.scratch.fromArray(places, i * 3), share);
      moving.addScaledVector(this.scratch.fromArray(speeds, i * 3), share);
    }
    this.position.copy(middle);
    this.velocity.copy(moving);
    this.orientation.copy(this.bodyFrame);
    own.from.copy(board.orientation).invert().multiply(this.bodyFrame);
    const foot = board.toWorld(this.base, this.baseWorld);
    const back = this.spin.copy(this.bodyFrame).invert();
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      this.scratch.fromArray(places, i * 3).sub(foot).applyQuaternion(back).add(this.base).toArray(this.fromParts, i * 3);
      const arm = this.scratch.fromArray(places, i * 3).sub(this.position);
      this.scratch2.fromArray(speeds, i * 3).sub(this.velocity).sub(arm.crossVectors(this.angularVelocity, arm)).applyQuaternion(back).toArray(own.fromRates, i * 3);
    }
    this.balance.set(0, 0, 0);
    this.balanceRate.set(0, 0, 0);
    this.lean.set(0, 0, 0);
    this.leanRate.set(0, 0, 0);
    this.leg.extension = 0;
    this.leg.rate = 0;
    this.upright = false;
    this.phase = 'recover';
    // Lying, nothing ends the front pump: it is over.
    if (this.fpOn) this.frontPumpReset();
    own.flesh = 0;
    own.hands = 0;
    own.settled = false;
    own.waterPush.set(0, 0, 0);
    own.waterTurn.set(0, 0, 0);
  }

  /** The standing body takes over where the other one is, turned as its legs now stand, each part where it was and moving as it was. */
  private standFromOwn(own: LyingBody, board: BoardBody): void {
    const count = RIDER_PARTS.length;
    const places = this.ownPlaces;
    const speeds = this.ownSpeeds;
    for (let i = 0; i < count; i += 1) {
      this.partPosition(i, this.scratch).toArray(places, i * 3);
      this.partSpeed(i, this.scratch).toArray(speeds, i * 3);
    }
    this.phase = 'standing';
    this.upright = true;
    this.banked = true;
    // A new ride, and it may go the other way: the Snap knows no side of the wave yet.
    this.snapMove?.clear();
    this.wallTurn?.clear();
    this.upSide = 0;
    this.upRead = 0;
    this.upFor = 0;
    this.balance.set(0, 0, 0);
    this.balanceRate.set(0, 0, 0);
    this.lean.set(0, 0, 0);
    this.leanRate.set(0, 0, 0);
    this.sway.set(0, 0, 0);
    this.swayRate.set(0, 0, 0);
    this.flex = 0;
    this.flexRate = 0;
    this.leg.extension = 0;
    this.leg.rest = 0;
    this.restRate = 0;
    this.standingBody.idle();
    this.human.reset();
    // A new ride for the turn's rule: what an earlier one leaned and turned to says nothing here.
    this.turnForce?.clear();
    this.kneeRelease?.reset();
    this.swingLagged = 0;
    this.resetBalance();
    this.frame(board);
    this.leg.extension = this.scratch.subVectors(this.position, this.target).dot(this.up);
    this.orientation.copy(this.bodyFrame);
    // How the standing body turns (`finish`): its two leans as its middle moves over the feet, and the heading's own.
    const length = Math.max(0.4, this.localCenter.y - this.base.y + this.leg.extension);
    const relative = this.scratch.subVectors(this.velocity, board.velocityAt(this.position, this.scratch2));
    this.rollAxis.set(0, 0, -1).applyQuaternion(this.heading);
    const sideways = relative.dot(this.across) / length;
    const banking = sideways + board.angularVelocity.dot(this.rollAxis);
    const pitching = relative.dot(this.forward) / length + board.angularVelocity.dot(this.across);
    this.leg.rate = relative.dot(this.up);
    this.angularVelocity.set(0, board.angularVelocity.y, 0).addScaledVector(this.rollAxis, banking).addScaledVector(this.across, pitching);
    const back = this.spin.copy(this.bodyFrame).invert();
    for (let i = 0; i < count; i += 1) {
      const arm = this.scratch.fromArray(places, i * 3).sub(this.position);
      const moving = this.scratch2.fromArray(speeds, i * 3).sub(this.velocity).sub(this.localScratch.crossVectors(this.angularVelocity, arm)).applyQuaternion(back);
      arm.applyQuaternion(back);
      const leg = this.shifts(i) ? 0 : 0.5;
      this.fromParts[i * 3] = this.localCenter.x + arm.x;
      this.fromParts[i * 3 + 1] = this.localCenter.y + arm.y + leg * this.leg.extension;
      this.fromParts[i * 3 + 2] = this.localCenter.z + arm.z;
      own.fromRates[i * 3] = moving.x;
      own.fromRates[i * 3 + 1] = moving.y + leg * this.leg.rate;
      own.fromRates[i * 3 + 2] = moving.z;
    }
    this.legFresh = false;
    // The vertical is felt anew, not on from the last ride on the feet.
    this.pairFresh = true;
    own.low = undefined;
    // The ankles go on with what the body was already being given, across it and along it: a force at the middle of `length` metres of leg. With `ankleRead: 'board'` from the angle `predictiveBank` reads (`frame` has just written it).
    const held = -length * own.force.dot(this.across);
    const boardUp = this.scratch2.set(0, 1, 0).applyQuaternion(board.orientation);
    const side = this.localScratch.set(1, 0, 0).applyQuaternion(this.heading);
    const angle = this.readsAnkle ? this.ownAnkle : this.bank.angle - Math.atan2(boardUp.dot(side), boardUp.y);
    this.human.startRest(angle + ((HUMAN_ANKLE_STIFFNESS * this.substep + HUMAN_ANKLE_DAMPING) * sideways - held) / HUMAN_ANKLE_STIFFNESS);
    this.standingBody.startTorque(-length * own.force.dot(this.forward));
  }

  /** On the board from the water, the body keeps its place, its turn and its speed: nothing is joined rigidly (`climbFrom`; the parts' places and speeds, world). */
  private climbMoving(own: LyingBody, parts: ArrayLike<number>, rates: ArrayLike<number>): void {
    this.ownPlaces.set(parts);
    this.ownSpeeds.set(rates);
    own.reset();
    own.flesh = 0;
    own.climbs = true;
  }

  /** A new mount: at rest on the board, or as the swimmer was. */
  private mountOwn(own: LyingBody, board: BoardBody): void {
    if (!this.climbing || !own.climbs) own.reset();
    this.orientation.copy(this.upright ? this.bodyFrame : board.orientation);
    own.climbs = false;
    if (!this.climbing) return;
    // The two together: the middle's speed, and the turn that carries the parts' momentum about it.
    const places = this.ownPlaces;
    const speeds = this.ownSpeeds;
    this.position.set(0, 0, 0);
    this.velocity.set(0, 0, 0);
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      this.position.addScaledVector(this.scratch.fromArray(places, i * 3), this.partMasses[i] / this.mass);
      this.velocity.addScaledVector(this.scratch.fromArray(speeds, i * 3), this.partMasses[i] / this.mass);
    }
    this.ownInertia(own);
    const turn = this.angularVelocity.set(0, 0, 0);
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      const arm = this.scratch.fromArray(places, i * 3).sub(this.position);
      turn.addScaledVector(this.localScratch.crossVectors(arm, this.scratch2.fromArray(speeds, i * 3).sub(this.velocity)), this.partMasses[i]);
    }
    const I = own.inverseInertia;
    turn.set(I[0] * turn.x + I[1] * turn.y + I[2] * turn.z, I[3] * turn.x + I[4] * turn.y + I[5] * turn.z, I[6] * turn.x + I[7] * turn.y + I[8] * turn.z);
    const back = this.spin.copy(this.orientation).invert();
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      const arm = this.scratch.fromArray(places, i * 3).sub(this.position);
      this.scratch2.fromArray(speeds, i * 3).sub(this.velocity).sub(this.localScratch.crossVectors(turn, arm)).applyQuaternion(back).toArray(own.fromRates, i * 3);
    }
    this.ownPosture(own);
  }

  /** Before the board's solve: where the body should be and how it should move, what else pushes it, and what the hold may do. */
  private prepareOwn(own: LyingBody, h: number, board: BoardBody, water: SurfWater): void {
    this.duckStep(h);
    this.planingStep(board, water);
    this.holdLine(h, board);
    this.strokeStep(own, h);
    this.handSide = 0;
    if (this.upright) {
      // Landing: the hips come back over the feet, and the player may already lean and trim, as ever.
      this.shiftAxis('x', 0, STANDING_SHIFT.x, h);
      this.shiftAxis('z', this.overHands(own), STANDING_SHIFT.z, h);
      this.leanAxis('x', Math.max(-1, Math.min(1, this.steer)) * MAX_LEAN, h);
      this.leanAxis('z', Math.max(-1, Math.min(1, this.trim)) * TRIM_SHIFT, h);
    } else if (this.phase === 'push' && LEVEL.over > 0) {
      // The hands level the board (`LEVEL`): the hips come back over the middle.
      this.strokeRoll = 0;
      this.shiftAxis('x', 0, PRONE_SHIFT.x, h);
      this.shiftAxis('z', this.overHands(own), STANDING_SHIFT.z, h);
      this.leanAxis('x', 0, h);
      this.leanAxis('z', 0, h);
    } else {
      this.balanceStep(h, board);
    }
    this.flex = 0;
    this.flexRate = 0;
    this.leg.extension = 0;
    this.leg.rate = 0;
    this.leg.rest = 0;
    this.restRate = 0;
    this.ankleTorque = 0;
    this.sway.set(0, 0, 0);
    this.swayRate.set(0, 0, 0);
    this.ownPosture(own);
    this.boardVelocity.copy(board.velocity);
    this.boardSpin.copy(board.angularVelocity);
    this.ownInertia(own);
    this.armsSpin(own);
    this.ownFrame(own, board);
    this.leg.height = this.localCenter.y - this.base.y;
    // The load the deck will ask for next: its own push, smoothed as the standing leg's (`prepareLeg`).
    const stance = board.velocityAt(this.baseWorld, this.localScratch);
    if (!own.settled) {
      own.settled = true;
      this.stanceVelocity.copy(stance);
      if (this.phase !== 'recover') this.specificForce.set(0, WATER.gravity, 0);
      this.bodyPush.copy(this.specificForce).multiplyScalar(this.mass);
    }
    const blend = 1 - Math.exp(-h / SPECIFIC_FORCE_TIME);
    this.specificForce.x += ((stance.x - this.stanceVelocity.x) / h - this.specificForce.x) * blend;
    this.specificForce.y += ((stance.y - this.stanceVelocity.y) / h + WATER.gravity - this.specificForce.y) * blend;
    this.specificForce.z += ((stance.z - this.stanceVelocity.z) / h - this.specificForce.z) * blend;
    this.stanceVelocity.copy(stance);
    this.gravity.set(0, -this.mass * WATER.gravity, 0);
    this.assistForce.set(0, 0, 0);
    this.carryForce.set(0, 0, 0);
    this.leanOutForce.set(0, 0, 0);
    this.waterForces(h, board, water);
    this.external.copy(this.gravity).add(this.waterForce);
    own.waterPush.addScaledVector(this.scratch.subVectors(this.waterForce, own.waterPush), blend);
    const about = this.scratch.crossVectors(this.scratch2.subVectors(this.position, own.contact), this.waterForce).add(this.waterMoment);
    own.waterTurn.addScaledVector(about.sub(own.waterTurn), blend);
    this.ownHold(own, h);
  }

  /** Getting up: how far forward the chest goes over the hands now, m (`OVER_HANDS`). */
  private overHands(own: LyingBody): number {
    const t = this.phaseTime + (this.phase === 'landing' ? PUSH_TIME : 0);
    return own.rising && t >= OVER_HANDS.from && t < OVER_HANDS.until ? OVER_HANDS.by : 0;
  }

  /** What the hold may do now (`HoldLaw`), and how far the body is off its place. */
  private ownHold(own: LyingBody, h: number): void {
    const { law, off } = own.hold;
    const m = this.mass;
    const weight = m * WATER.gravity;
    const ducking = this.duck.press > DUCK_BUSY;
    const lies = this.phase === 'prone' && !this.climbing;
    own.flesh += ((lies ? 1 : 0) - own.flesh) * (1 - Math.exp(-h / FLESH_TIME));
    const ramp = (from: number, over: number): number => Math.min(1, Math.max(0, (this.phaseTime - from) / over));
    own.hands = this.phase === 'landing' && !own.rising ? 1 - ramp(HANDS_OFF.from, HANDS_OFF.over) : this.phase === 'recover' ? ramp(HANDS_DOWN.from * this.phaseDuration, HANDS_DOWN.over * this.phaseDuration) : 1;
    const { flesh, hands } = own;
    const { axes, contact } = own;
    // How far off: the body's own contact point from the deck's, and its turn from where it should be, board axes.
    const drift = this.scratch.subVectors(contact, this.target).applyQuaternion(this.spin.copy(own.frame).invert()).applyQuaternion(this.orientation).add(this.position).sub(contact);
    const turned = turnBetween(own.frame, this.orientation, this.scratch2, this.spin);
    for (let k = 0; k < 3; k += 1) {
      off[k] = axes[k * 3] * drift.x + axes[k * 3 + 1] * drift.y + axes[k * 3 + 2] * drift.z;
      off[3 + k] = axes[k * 3] * turned.x + axes[k * 3 + 1] * turned.y + axes[k * 3 + 2] * turned.z;
    }
    // The body's inertia about the contact, along the board's axes.
    const I = this.worldInertia;
    const arm = own.bodyArm;
    const reach = arm.lengthSq();
    const { stiffness: K, damping: C } = law;
    const wave = 2 * Math.PI * FLESH.frequency;
    const bed = m * wave * wave;
    const grip = 2 * Math.PI * GRIP_FREQUENCY;
    K[1] = LIMBS.stiffness + (bed - LIMBS.stiffness) * flesh;
    const limbC = 2 * LIMBS.damping * Math.sqrt(LIMBS.stiffness * m);
    C[1] = limbC + (2 * FLESH.damping * m * wave - limbC) * flesh;
    K[0] = K[2] = m * grip * grip + (bed - m * grip * grip) * flesh;
    C[0] = C[2] = 2 * TILT.damping * m * grip + (2 * FLESH.damping * m * wave - 2 * TILT.damping * m * grip) * flesh;
    const tilt = 2 * Math.PI * (TILT.feet + (TILT.hands - TILT.feet) * hands);
    const high = Math.max(0, -(axes[3] * arm.x + axes[4] * arm.y + axes[5] * arm.z));
    for (let k = 0; k < 3; k += 1) {
      const x = axes[k * 3];
      const y = axes[k * 3 + 1];
      const z = axes[k * 3 + 2];
      const along = x * arm.x + y * arm.y + z * arm.z;
      const inertia = x * (I[0] * x + I[1] * y + I[2] * z) + y * (I[3] * x + I[4] * y + I[5] * z) + z * (I[6] * x + I[7] * y + I[8] * z) + m * (reach - along * along);
      const limb = inertia * tilt * tilt + (k === 1 ? 0 : weight * high);
      const wide = k === 0 ? BED.along * BED.along : k === 2 ? BED.across * BED.across : BED.along * BED.along + BED.across * BED.across;
      K[3 + k] = limb + (bed * wide - limb) * flesh;
      C[3 + k] = 2 * (TILT.damping + (FLESH.damping - TILT.damping) * flesh) * Math.sqrt(K[3 + k] * inertia);
    }
    // What the muscles carry already: the body's weight on the moving deck less what the water takes, at its place.
    const load = this.scratch.copy(this.specificForce).multiplyScalar(m);
    const turn = this.scratch2.crossVectors(this.localScratch.subVectors(this.target, contact), load).sub(own.waterTurn);
    load.sub(own.waterPush);
    for (let k = 0; k < 3; k += 1) {
      law.carried[k] = axes[k * 3] * load.x + axes[k * 3 + 1] * load.y + axes[k * 3 + 2] * load.z;
      law.carried[3 + k] = axes[k * 3] * turn.x + axes[k * 3 + 1] * turn.y + axes[k * 3 + 2] * turn.z;
    }
    law.cap = MAX_LOAD * weight;
    law.grip = off[1] > OWN_REACH ? 0 : (ducking ? DUCK_GRIP : PRONE_GRIP) * weight * hands;
    law.friction = PRONE_FRICTION + (FOOT_FRICTION - PRONE_FRICTION) * (1 - hands);
    // Where the body presses: under it while lying; hands and feet while they are both down; the feet alone.
    const support = this.support;
    const feet = this.feet;
    const halfFoot = 0.06;
    const both = this.phase === 'landing' ? OWN_HANDS_AND_FEET : support;
    const at = this.base.z;
    law.xMin = -0.13 + (both.xMin + 0.13) * hands;
    law.xMax = 0.13 + (both.xMax - 0.13) * hands;
    law.zMin = feet.rear - halfFoot + (Math.min(both.zMin, feet.rear - halfFoot) - feet.rear + halfFoot) * hands - at;
    law.zMax = feet.front + halfFoot + (both.zMax - feet.front - halfFoot) * hands - at;
    this.balanceMargin = 1;
    this.rawMargin = 1;
  }

  /** The two solved together (`BoardBody`): `rhs` comes back as the board's velocity change. */
  holdBoard(system: Float64Array, rhs: Float64Array, h: number): void {
    const own = this.own!;
    const { motion } = own;
    motion[0] = this.boardVelocity.x; motion[1] = this.boardVelocity.y; motion[2] = this.boardVelocity.z;
    motion[3] = this.boardSpin.x; motion[4] = this.boardSpin.y; motion[5] = this.boardSpin.z;
    own.hold.solve(system, rhs, h, own.axes, own.boardArm, own.bodyArm, motion, own.follow, own.lead, this.mass, own.inverseInertia, this.velocity, this.angularVelocity, this.external, this.waterMoment);
  }

  /** After the board has moved: the body's own step, the ledgers, and whether it is still on. */
  private finishOwn(own: LyingBody, h: number, board: BoardBody): void {
    const { hold } = own;
    const { push, couple } = hold;
    const before = this.scratch.copy(this.velocity);
    const spun = this.scratch2.copy(this.angularVelocity);
    this.velocity.copy(hold.velocity);
    this.angularVelocity.copy(hold.spin);
    const mean = before.add(this.velocity).multiplyScalar(0.5);
    const turn = spun.add(this.angularVelocity).multiplyScalar(0.5);
    this.work.gravity += h * this.gravity.dot(mean);
    this.work.water += h * (this.waterForce.dot(mean) + this.waterMoment.dot(turn));
    this.work.contact += push.dot(mean) + push.dot(this.localScratch.crossVectors(turn, own.bodyArm)) + couple.dot(turn);
    const boardMean = this.localScratch.addVectors(this.boardVelocity, board.velocity).multiplyScalar(0.5);
    board.work.rider -= push.dot(boardMean);
    const boardTurn = this.localScratch.addVectors(this.boardSpin, board.angularVelocity).multiplyScalar(0.5);
    board.work.rider -= couple.dot(boardTurn) + push.dot(this.partArm.crossVectors(boardTurn, own.boardArm));
    own.force.copy(push).divideScalar(h);
    this.impulse.copy(push);
    this.projected.copy(push);
    this.stepImpulse.add(push);
    this.bodyPush.addScaledVector(this.scratch.copy(push).divideScalar(h).sub(this.bodyPush), 1 - Math.exp(-h / SPECIFIC_FORCE_TIME));
    const weight = this.mass * WATER.gravity * h;
    const normal = hold.impulse[1];
    this.stepLoad = Math.max(this.stepLoad, normal / weight);
    this.limit = hold.limit;
    this.contact.feasible = this.contact.feasible && hold.limit === 'none';
    this.loaded = normal > BALANCE_LOAD * weight;
    // Where the body presses on the deck.
    const at = this.base.z;
    const place = this.contact.centreOfPressure;
    if (normal > 0.02 * weight) {
      place.x = Math.max(hold.law.xMin, Math.min(hold.law.xMax, hold.impulse[5] / normal));
      place.z = at + Math.max(hold.law.zMin, Math.min(hold.law.zMax, -hold.impulse[3] / normal));
      place.y = deckHeight(this.shape, place.z);
      if (this.loaded) {
        this.desiredCop.x = place.x;
        this.desiredCop.z = place.z;
      }
    }
    this.contact.frontShare = this.upright ? Math.min(1, Math.max(0, (place.z - this.feet.rear) / (this.feet.front - this.feet.rear))) : 0;
    this.contact.weight = this.upright ? this.contact.frontShare : Number.NaN;
    // Up on the hands, the weight is shared between them and the hips, then the feet, by where it presses; and between the two hands by how far to the side.
    const under = this.phase === 'recover' ? 0 : own.rising ? Math.min(1, Math.max(0, (own.riseTime - FEET_UNDER.from) / FEET_UNDER.over)) : 0;
    const rest = this.parts[2] + ((this.feet.front + this.feet.rear) / 2 - this.parts[2]) * under;
    const share = this.phase === 'prone' && !this.climbing ? 0 : Math.min(1, Math.max(0, (place.z - rest) / Math.max(0.1, HANDS_RISE.at - rest)));
    const side = share > 0 ? Math.min(1, Math.max(0, 0.5 + place.x / (2 * HANDS_APART * share))) : 0.5;
    const held = Math.max(0, normal / weight) * share;
    own.carry[0] = held * side;
    own.carry[1] = held * (1 - side);
    // Getting up, the hands leave the deck when they stop carrying, the front foot down.
    if (own.rising && this.phase === 'landing' && !(own.letGo > 0) && own.riseTime >= FEET_DOWN.front && held < HANDS_RISE.light) own.letGo = own.riseTime;
    this.feetLoad = 0;
    if (this.armCarry) stepArmCarriage(this.carriage, h, this.steer, false, this.armCarry === 'rest');
    if (this.flows) this.flowReact(h, board);
    this.position.addScaledVector(this.velocity, h);
    const w = this.angularVelocity;
    const q = this.orientation;
    const dq = this.spin.set(w.x * h * 0.5, w.y * h * 0.5, w.z * h * 0.5, 0).multiply(q);
    q.set(q.x + dq.x, q.y + dq.y, q.z + dq.z, q.w + dq.w).normalize();
    this.ownFrame(own, board);
    this.inContact = normal > 0 || hold.limit !== 'flight';
    this.flightTime = hold.limit === 'flight' ? this.flightTime + h : 0;
    // Off its place across the deck, or further off it than the arms and legs reach; what they give is no error.
    const drift = this.scratch.subVectors(this.position, this.target);
    const along = drift.dot(this.up);
    drift.addScaledVector(this.up, -Math.max(Math.min(-MAX_FLEX, -OWN_GIVE), Math.min(LEG_EXTENSION, along)));
    this.postureError = drift.length();
    const decay = Math.exp(-h / CAUSE_MEMORY);
    for (const limit of Object.keys(this.limitTime) as (keyof typeof this.limitTime)[]) {
      this.limitTime[limit] = this.limitTime[limit] * decay + (this.limit === limit ? h : 0);
    }
    const tipped = this.scratch.set(0, 1, 0).applyQuaternion(q).dot(this.scratch2.set(0, 1, 0).applyQuaternion(own.frame)) < OWN_TIPPED;
    if (this.flightTime > MAX_FLIGHT) { this.fallTest = 'flight'; this.separate('lost board'); }
    else if ((this.postureError > RECOVERABLE_ERROR || tipped) && this.limit !== 'none') { this.fallTest = 'posture'; this.separate(SEPARATION[this.dominantLimit()]); }
  }

  /** Getting up: the body is at rest over the feet, so that the hands may let go (`HANDS_FREE`). */
  private overFeet(own: LyingBody, board: BoardBody): boolean {
    const base = board.toWorld(this.base, this.baseWorld);
    const arm = this.scratch.subVectors(this.position, base);
    const speed = this.scratch2.copy(this.velocity).sub(board.velocityAt(base, this.localScratch));
    if (!(Math.abs(speed.y) < HANDS_FREE.rise) || !(arm.y > 0.2)) return false;
    const { frame } = own;
    const felt = this.specificForce;
    const time = Math.sqrt(arm.y / WATER.gravity);
    const lean = arm.y / Math.max(0.3 * WATER.gravity, felt.y);
    const side = this.localScratch.set(1, 0, 0).applyQuaternion(frame);
    const across = side.dot(arm) + time * side.dot(speed) - lean * (side.x * felt.x + side.z * felt.z);
    const ahead = this.localScratch.set(0, 0, 1).applyQuaternion(frame);
    const along = ahead.dot(arm) + time * ahead.dot(speed) - lean * (ahead.x * felt.x + ahead.z * felt.z);
    return Math.abs(across) < HANDS_FREE.side && along > HANDS_FREE.back && along < HANDS_FREE.front;
  }

  /** The arms' parts where the stroke has them (`PADDLE`), and how they move: from the shoulder toward the hand. */
  private strokingArms(own: LyingBody): void {
    const { parts } = this;
    const { rates } = own;
    const share = own.loose * PADDLE.arms;
    const shareRate = own.looseRate * PADDLE.arms;
    const now = this.strokePhase;
    const ahead = 1e-3;
    for (let side = 0; side < 2; side += 1) {
      const i = (side === 0 ? RIDER_PARTS.indexOf('leftArm') : RIDER_PARTS.indexOf('rightArm')) * 3;
      const hand = this.scratch;
      this.handLocal(side, hand);
      this.strokePhase = (now + ahead) % 1;
      const next = this.scratch2;
      this.handLocal(side, next);
      this.strokePhase = now;
      const shoulder = this.localScratch.set((side === 0 ? 1 : -1) * PADDLE.shoulderX, deckHeight(this.shape, PADDLE.shoulderZ) + PADDLE.shoulderY, PADDLE.shoulderZ);
      for (let k = 0; k < 3; k += 1) {
        const at = hand.getComponent(k);
        const from = shoulder.getComponent(k);
        const way = from + PADDLE.middle * (at - from) - parts[i + k];
        rates[i + k] += shareRate * way + (share * PADDLE.middle * (next.getComponent(k) - at) * own.strokePace) / ahead;
        parts[i + k] += share * way;
      }
    }
  }

  /** The stroke's share in the body, its pace, and the shoulders' turn now (`PADDLE`). */
  private strokeStep(own: LyingBody, h: number): void {
    const paddles = this.phase === 'prone' && !this.climbing && this.duck.press <= DUCK_BUSY && this.paddle;
    const w = PADDLE.pace;
    const push = w * w * ((paddles ? 1 : 0) - own.stroke) - 2 * w * own.strokeRate;
    own.strokeRate += push * h;
    own.stroke = Math.min(1, Math.max(0, own.stroke + own.strokeRate * h));
    const gone = (this.strokePhase - own.strokeAt + 1) % 1;
    own.strokeAt = this.strokePhase;
    own.strokePace += ((gone < 0.5 ? gone / h : 0) - own.strokePace) * Math.min(1, h / 0.05);
    const quick = Math.max(this.sprint, this.paddleSprintShare);
    const late = PADDLE.late + (STROKE.late + (STROKE.fastLate - STROKE.late) * quick - PADDLE.late) * STROKE.on;
    const turn = PADDLE.turn + (STROKE.turn + (STROKE.fastTurn - STROKE.turn) * quick - PADDLE.turn) * STROKE.on;
    const angle = 2 * Math.PI * (this.strokePhase - this.pullShare / 2 - late);
    const calm = paddles ? this.waterCalm : 1;
    const f = calm < own.calm ? PADDLE.face : PADDLE.back;
    own.calmRate += (f * f * (calm - own.calm) - 2 * f * own.calmRate) * h;
    own.calm = Math.min(1, Math.max(0, own.calm + own.calmRate * h));
    const share = (own.loose = own.stroke * own.calm);
    const shareRate = (own.looseRate = own.strokeRate * own.calm + own.stroke * own.calmRate);
    own.turn = -turn * share * Math.cos(angle);
    own.turnRate = turn * (share * 2 * Math.PI * own.strokePace * Math.sin(angle) - shareRate * Math.cos(angle));
  }

  /** What the swinging arms gain in spin about the body's middle, the trunk loses. */
  private armsSpin(own: LyingBody): void {
    const lying = this.phase === 'prone' && !this.climbing && own.loose > 0 && PADDLE.swing > 0;
    const before = this.scratch2.copy(own.spin);
    const spin = own.spin.set(0, 0, 0);
    if (!lying) { own.spins = false; return; }
    const c = this.localCenter;
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      const arm = this.scratch.set(this.parts[i * 3] - c.x, this.parts[i * 3 + 1] - c.y, this.parts[i * 3 + 2] - c.z);
      const pace = this.localScratch.set(own.rates[i * 3] - own.centerRate.x, own.rates[i * 3 + 1] - own.centerRate.y, own.rates[i * 3 + 2] - own.centerRate.z);
      spin.addScaledVector(arm.cross(pace), this.partMasses[i] * PADDLE.swing);
    }
    spin.applyQuaternion(this.orientation);
    if (own.spins) {
      const I = own.inverseInertia;
      const x = before.x - spin.x, y = before.y - spin.y, z = before.z - spin.z;
      this.angularVelocity.x += I[0] * x + I[1] * y + I[2] * z;
      this.angularVelocity.y += I[3] * x + I[4] * y + I[5] * z;
      this.angularVelocity.z += I[6] * x + I[7] * y + I[8] * z;
    }
    own.spins = true;
  }

  private readonly levelTurn = new Quaternion();
  private readonly riseParts = new Float64Array(RIDER_PARTS.length * 3);
  private readonly riseRates = new Float64Array(RIDER_PARTS.length * 3);
  /** The posture asked for now, each part's place and rate on the board, and the middle of the two. */
  private ownPosture(own: LyingBody): void {
    const pose = riderPose(this.shape, this.posePhase(), this.stance, this.stanceForward);
    const { parts, fromParts } = this;
    const { rates } = own;
    this.upright = pose.upright;
    if (own.rising && (this.phase === 'push' || this.phase === 'landing')) {
      const landing = this.phase === 'landing';
      own.riseTime = this.phaseTime + (landing ? PUSH_TIME : 0);
      riseAt(own.riseTime, this.stance === 'regular', own.riseFrom, own.landed, this.partMasses, parts, rates, (z) => deckHeight(this.shape, z));
      if (landing) {
        const s = Math.min(1, this.phaseTime / this.phaseDuration);
        const left = 1 - minimumJerk(s);
        const leftRate = -minimumJerkRate(s) / this.phaseDuration;
        for (let k = 0; k < parts.length; k += 1) {
          parts[k] += fromParts[k] * left;
          rates[k] += fromParts[k] * leftRate;
        }
      }
      this.addCarried(own);
    } else if (this.phase === 'recover' && this.phaseDuration > 0) {
      wayAt(DOWN, this.phaseDuration, this.phaseTime, this.stance === 'regular', fromParts, pose.parts, parts, rates);
      this.addCarried(own);
    } else if (this.phaseDuration > 0) {
      const s = Math.min(1, this.phaseTime / this.phaseDuration);
      const slide = this.climbing ? Math.min(1, s / CLIMB_ACROSS) : s;
      const up = this.climbing ? Math.max(0, (s - CLIMB_RISE) / (1 - CLIMB_RISE)) : s;
      const across = minimumJerk(slide);
      const rise = minimumJerk(up);
      const acrossRate = slide < 1 ? minimumJerkRate(slide) / ((this.climbing ? CLIMB_ACROSS : 1) * this.phaseDuration) : 0;
      const riseRate = up > 0 ? minimumJerkRate(up) / ((this.climbing ? 1 - CLIMB_RISE : 1) * this.phaseDuration) : 0;
      for (let k = 0; k < parts.length; k += 1) {
        const way = pose.parts[k] - fromParts[k];
        const y = k % 3 === 1;
        parts[k] = fromParts[k] + way * (y ? rise : across);
        rates[k] = way * (y ? riseRate : acrossRate);
      }
      this.addCarried(own);
    } else {
      parts.set(pose.parts);
      rates.fill(0);
      if (own.loose > 0 && PADDLE.arms > 0) this.strokingArms(own);
    }
    this.support = pose.support;
    this.base.set(pose.base.x, pose.base.y, pose.base.z);
    const { press, knee } = this.duck;
    if (press > 0 || knee > 0) {
      const duck = this.ducks[this.stance];
      for (let k = 0; k < parts.length; k += 1) {
        const down = duck.press[k] - pose.parts[k];
        const over = duck.knee[k] - duck.press[k];
        parts[k] += press * down + knee * over;
        rates[k] += this.pressTrack.rate * down + this.kneeTrack.rate * over;
      }
      if (press > DUCK_BUSY) this.support = duck.support;
    }
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      if (!this.shifts(i)) continue;
      parts[i * 3] += this.balance.x + this.lean.x + this.armsGive;
      parts[i * 3 + 2] += this.balance.z + this.lean.z;
      rates[i * 3] += this.balanceRate.x + this.leanRate.x + this.armsGiveRate;
      rates[i * 3 + 2] += this.balanceRate.z + this.leanRate.z;
    }
    const center = postureCenter(parts, this.partMasses);
    this.localCenter.set(center.x, center.y, center.z);
    const rate = postureCenter(rates, this.partMasses);
    own.centerRate.set(rate.x, rate.y, rate.z);
    this.postureRate.copy(own.centerRate);
  }

  /** What each part was still doing as the movement began, dying out over CARRY_TIME. */
  private addCarried(own: LyingBody): void {
    const time = Math.min(CARRY_TIME, this.phaseDuration);
    const s = this.phaseTime / time;
    if (s >= 1) return;
    const place = time * carried(s);
    const speed = carriedRate(s);
    for (let k = 0; k < this.parts.length; k += 1) {
      this.parts[k] += own.fromRates[k] * place;
      own.rates[k] += own.fromRates[k] * speed;
    }
  }

  /** Standing up out of the landing (`updatePosture`'s own path): the parts' rates on it, with what they brought. */
  private carryParts(own: LyingBody, to: Float64Array): void {
    const { rates } = own;
    if (!(this.phaseDuration > 0)) {
      if (this.risePath.begun && !this.risePath.arrived) {
        // The rise's own time is over and its path (`standRise: 'path'`) still brings the pose up: nothing brought is left by then.
        for (let k = 0; k < rates.length; k += 1) rates[k] = (to[k] - this.fromParts[k]) * this.pathRate;
        own.centerRate.copy(this.postureRate);
        return;
      }
      if (rates[1] !== 0 || own.centerRate.y !== 0) {
        rates.fill(0);
        own.centerRate.set(0, 0, 0);
      }
      return;
    }
    for (let k = 0; k < rates.length; k += 1) rates[k] = (to[k] - this.fromParts[k]) * this.pathRate;
    const before = postureCenter(rates, this.partMasses);
    const x = before.x;
    const y = before.y;
    const z = before.z;
    this.addCarried(own);
    const rate = postureCenter(rates, this.partMasses);
    own.centerRate.set(rate.x, rate.y, rate.z);
    this.postureRate.x += rate.x - x;
    this.postureRate.y += rate.y - y;
    this.postureRate.z += rate.z - z;
  }

  /** The body's inertia as it is posed and turned now, and its inverse, world. */
  private ownInertia(own: LyingBody): void {
    const I = this.localInertia;
    I.fill(0);
    const c = this.localCenter;
    for (let i = 0; i < RIDER_PARTS.length; i += 1) {
      const m = this.partMasses[i];
      const x = this.parts[i * 3] - c.x;
      const y = this.parts[i * 3 + 1] - c.y;
      const z = this.parts[i * 3 + 2] - c.z;
      const ball = 0.4 * m * this.partRadii[i] * this.partRadii[i];
      I[0] += m * (y * y + z * z) + ball;
      I[4] += m * (x * x + z * z) + ball;
      I[8] += m * (x * x + y * y) + ball;
      I[1] -= m * x * y;
      I[2] -= m * x * z;
      I[5] -= m * y * z;
    }
    I[3] = I[1];
    I[6] = I[2];
    I[7] = I[5];
    rotateTensor(this.orientation, I, this.worldInertia);
    invertSymmetric(this.worldInertia, own.inverseInertia);
  }

  /**
   * **From the hands' letting go straight to Crouch**, for a surfer who holds it as the feet take over (the law of `?standRise=low`, `docs/research/stability/low-landing/` on `claude/low-landing`; here
   * for the own body only). The gentle rise takes the body up to the riding stance while the legs fold under it, and the feet go light just as the first lean comes. Here the body's height over the
   * landing crouch goes to Crouch's, critically damped, and the pose is set so that the leg carries it along: the leg pushes with its load less stiffness x (extension - rest) and damping x rate, so the
   * pose goes at `y' + (k (y - rest - pose) + m y'') / c`. `rise`: from the landing crouch's middle of the body to the riding stance's, m; `s`: the share of the rise's time gone; `blend` and `rate`: the
   * gentle rise's. Gives the share of the rise and its rate, 1/s.
   */
  private lowRise(own: LyingBody, rise: number, blend: number, rate: number, s: number): [number, number] {
    const asked = Math.max(this.crouchShareAsked, Math.max(0, Math.min(1, this.compressAsked)));
    const deepest = CROUCH_SHARE * CROUCH_DEPTH;
    if (!own.low) {
      // The player's trigger reaches the surfer on the first step of standing.
      if (this.phaseTime > LOW_RISE.within || !(this.crouchShareAsked > 0) || asked > CROUCH_SHARE) return [blend, rate];
      own.low = { height: rise * blend + this.leg.extension + Math.max(0, -deepest - this.leg.rest), speed: rise * rate + this.leg.rate, pose: rise * blend };
      return [blend, rate];
    }
    const { low } = own;
    const h = this.phaseStep;
    const acceleration = LOW_RISE.pace * LOW_RISE.pace * (rise - Math.min(CROUCH_SHARE, asked) * CROUCH_DEPTH - low.height) - 2 * LOW_RISE.pace * low.speed;
    low.speed += acceleration * h;
    low.height += low.speed * h;
    const speed = low.speed + (this.legStiffness * (low.height - Math.max(this.leg.rest, -deepest) - low.pose) + this.mass * acceleration) / Math.max(1, this.legDamping);
    low.pose += speed * h;
    const share = low.pose / rise;
    const u = Math.max(0, Math.min(1, (s - (1 - LOW_RISE.end)) / LOW_RISE.end));
    const e = u * u * (3 - 2 * u);
    return [share + (1 - share) * e, (speed / rise) * (1 - e) + ((1 - share) * 6 * u * (1 - u)) / (LOW_RISE.end * this.phaseDuration)];
  }

  /**
   * Where the body should be on the board as it is now: turned with the deck while lying and pushing up, over to upright on the heading through the landing,
   * and from the standing body's turn back to the deck lying down again.
   */
  private ownFrame(own: LyingBody, board: BoardBody): void {
    const q = board.orientation;
    const { axes, follow, lead, frame } = own;
    const x = this.scratch.set(1, 0, 0).applyQuaternion(q);
    axes[0] = x.x; axes[1] = x.y; axes[2] = x.z;
    x.set(0, 1, 0).applyQuaternion(q);
    axes[3] = x.x; axes[4] = x.y; axes[5] = x.z;
    x.set(0, 0, 1).applyQuaternion(q);
    axes[6] = x.x; axes[7] = x.y; axes[8] = x.z;
    if (x.x * x.x + x.z * x.z > 1e-6) this.heading.setFromAxisAngle(Y, Math.atan2(x.x, x.z));
    this.bank.angle = 0;
    this.bank.rate = 0;
    this.bankRaw = 0;
    this.bankSpeed = 0;
    this.swing.angle = 0;
    this.swing.rate = 0;
    this.swingTorque = 0;
    this.resetTwist();
    board.toWorld(this.base, this.baseWorld);
    own.contact.copy(this.baseWorld);
    follow.fill(0);
    lead.fill(0);
    let share = 1;
    let roll = 1;
    // The deck turned level across, about its own length.
    const levelled = this.levelTurn;
    const across = Math.hypot(x.x, x.z);
    if (across > 1e-3) levelled.setFromAxisAngle(x, -Math.atan2(axes[1] / across, this.scratch2.set(x.z / across, 0, -x.x / across).dot(this.localScratch.set(axes[0], axes[1], axes[2])))).multiply(q);
    else levelled.copy(q);
    if (this.phase === 'push' && this.phaseDuration > 0 && LEVEL.over > 0) {
      const s = Math.min(1, this.phaseTime / LEVEL.over);
      const over = own.levelFrom + (1 - own.levelFrom) * minimumJerk(s);
      roll = 1 - over;
      const whole = turnBetween(q, levelled, this.scratch2, this.spin);
      frame.copy(q).slerp(levelled, over);
      const rate = s < 1 ? (1 - own.levelFrom) * minimumJerkRate(s) / LEVEL.over : 0;
      lead[3] = whole.x * rate; lead[4] = whole.y * rate; lead[5] = whole.z * rate;
      if ((own.turnFrom !== 0 || own.turnRateFrom !== 0) && s < 1) {
        // The shoulders' turn of the last stroke dies away with it, from how it was moving.
        const rest = (1 - s) * (1 - s);
        const left = own.turnFrom * (1 - minimumJerk(s)) + own.turnRateFrom * LEVEL.over * s * rest * (1 - s);
        const leftRate = (-own.turnFrom * minimumJerkRate(s)) / LEVEL.over + own.turnRateFrom * rest * (1 - 4 * s);
        frame.premultiply(this.spin.setFromAxisAngle(x.set(axes[6], axes[7], axes[8]), left));
        lead[3] += axes[6] * leftRate; lead[4] += axes[7] * leftRate; lead[5] += axes[8] * leftRate;
      }
    } else if (this.phase === 'landing' && this.phaseDuration > 0) {
      const time = own.rising ? RISE_TIME - PUSH_TIME : this.phaseDuration;
      const s = Math.min(1, this.phaseTime / time);
      const over = minimumJerk(s);
      share = 1 - over;
      roll = LEVEL.over > 0 ? 0 : share;
      const start = LEVEL.over > 0 ? levelled : q;
      const whole = turnBetween(start, this.heading, this.scratch2, this.spin);
      frame.copy(start).slerp(this.heading, over);
      const rate = minimumJerkRate(s) / time;
      lead[3] = whole.x * rate; lead[4] = whole.y * rate; lead[5] = whole.z * rate;
    } else if (this.phase === 'recover' && this.phaseDuration > 0) {
      const s = Math.min(1, this.phaseTime / this.phaseDuration);
      frame.copy(own.from).slerp(OWN_LEVEL, minimumJerk(s)).premultiply(q);
      const whole = turnBetween(own.from, OWN_LEVEL, this.scratch2, this.spin).applyQuaternion(q);
      const rate = minimumJerkRate(s) / this.phaseDuration;
      lead[3] = whole.x * rate; lead[4] = whole.y * rate; lead[5] = whole.z * rate;
    } else {
      frame.copy(q);
      if (this.phase === 'prone' && own.loose > 0) {
        const over = own.loose * PADDLE.level;
        const rate = own.looseRate * PADDLE.level;
        const whole = turnBetween(q, levelled, this.scratch2, this.spin);
        frame.slerp(levelled, over).premultiply(this.spin.setFromAxisAngle(x.set(axes[6], axes[7], axes[8]), own.turn));
        roll = 1 - over;
        lead[3] = whole.x * rate + axes[6] * own.turnRate; lead[4] = whole.y * rate + axes[7] * own.turnRate; lead[5] = whole.z * rate + axes[8] * own.turnRate;
      }
    }
    let along = this.phase === 'push' || this.phase === 'landing' || this.phase === 'prone' ? roll : share;
    if (this.phase !== 'recover') {
      // Level in space is held against the water under the board. As the weight goes there is only the board to push on, and it spun up: the body goes along with the deck then (`WEIGHTLESS`).
      const felt = Math.max(0, Math.min(1, (this.specificForce.y / WATER.gravity - WEIGHTLESS.none) / (WEIGHTLESS.whole - WEIGHTLESS.none)));
      const level = felt * felt * (3 - 2 * felt);
      if (level < 1) {
        frame.slerp(q, 1 - level);
        share += (1 - share) * (1 - level);
        along += (1 - along) * (1 - level);
        for (let k = 3; k < 6; k += 1) lead[k] *= level;
      }
    }
    // How much of the deck's own turn the body goes along with: `share` about the line across the board, `along` about its length, all of it about the vertical. In the world's axes, as the hold turns.
    const s = across > 1e-3 ? axes[6] / across : 0;
    const c = across > 1e-3 ? axes[8] / across : 1;
    follow[0] = share * c * c + along * s * s;
    follow[8] = share * s * s + along * c * c;
    follow[2] = follow[6] = (along - share) * s * c;
    follow[4] = 1;
    const pace = this.scratch.copy(own.centerRate).applyQuaternion(frame);
    lead[0] = pace.x; lead[1] = pace.y; lead[2] = pace.z;
    this.bodyFrame.copy(this.orientation);
    this.up.set(axes[3], axes[4], axes[5]);
    this.across.set(1, 0, 0).applyQuaternion(this.orientation);
    this.target.copy(this.localCenter).sub(this.base).applyQuaternion(frame).add(this.baseWorld);
    own.boardArm.subVectors(own.contact, board.centerOfMass);
    own.bodyArm.subVectors(own.contact, this.position);
  }

  private flexStep(h: number): void {
    const acceleration = -FLEX_FREQUENCY * FLEX_FREQUENCY * this.flex - 2 * FLEX_FREQUENCY * this.flexRate;
    this.flexRate += h * acceleration;
    this.flex = Math.max(-MAX_FLEX, Math.min(0, this.flex + h * this.flexRate));
    if ((this.flex === 0 && this.flexRate > 0) || (this.flex === -MAX_FLEX && this.flexRate < 0)) this.flexRate = 0;
  }
}
