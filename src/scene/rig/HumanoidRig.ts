import { Matrix4, Quaternion, Vector2, Vector3, type Bone } from 'three';
import { CLIMB_TIME, LANDING_TIME, PUSH_TIME, RECOVER_TIME } from '../../physics/AttachedRider';
import { DUCK_BODY } from '../../physics/duckingBody';
import { FRONT_PUMP_ARM_BACK, FRONT_PUMP_ARM_LIFT, FRONT_PUMP_ARM_REACH } from '../../physics/frontPump';
import { ArmSwing, armPendulum } from './armSwing';
import { ArmClearance, type Bar } from './armClearance';
import { levelHeading } from './boardFrame';
import { BodyMoves, DEEP, HAND_LATE, POSES, REST_FOLD, TOP, channelsOf, type ArmPose, type BodyPose, type HeldInput } from './bodyMoves';
import type { BoardNow } from './lipTurn';
import { Breathing } from './breathing';
import { Follower, balanceAlarmOf, type DrawnCues } from './causeFilter';
import { FEET_DOWN } from '../../physics/lyingBody';
import { GET_UP, OWN, footArc, footTurned, gettingUp, kneeRound, ownFrontKnee, ownGettingUp, ownHandLifts, ownTimes, ownWayUp, type GettingUp } from './getUp';
import { BONES, MIDDLE_FINGER, REQUIRED_BONES, type Side } from './humanoidBones';
import { LAP, lapFold, lapPoint, type Lap } from './lap';
import { orientBone } from './orientBone';
import { LYING, LyingStill, type LyingBody, type LyingInput } from './lyingStill';
import { PaddleMoves, type PaddleArm, type PaddleBody } from './paddleMoves';
import { STANDING_PELVIS } from './posturePoints';
import { SurferHand, type HandPose } from './surferHand';
import { POINT, type RiderVisualState } from './riderVisualState';
import { BOARD_CENTRE, BOARD_LENGTH, type ByBoard, deckAt, drawnDeckAt, outOfBoard, railHalfWidth } from './boardDeck';
import { ArmSettled, ArmTwist, halfTurn } from './armTwist';
import { fallenFrame, partsFrame } from './fallenSides';
import { FALL_READING, FallStages, type FallWeights } from './fallStages';
import { StageBlend, WaterStages } from './stageBlend';
import { HEAD_CENTRE, RAIL_MIDDLE } from './stanceGauge';
import { LEASH } from '../../physics/Leash';
import { RIG_SWITCHES, TURN_FULL, snapShare, stanceBlend, weightBack, type StanceBlend } from './stanceBlend';
import { LONG_ARMS, legsOut } from './stretchTurn';
import {
  FALL_POSES, LYING_POSES, SIT, TAKE_OFF, createStandingPose, lyingPose, sitScan, stagePose,
  type HandOffset, type LegAngles, type LyingPose, type StageWeights, type StandingPose, type WaterWeights,
} from './stagePoses';
import { DROP } from './dropTurn';
import { DIVE_TRAIL, DiveTrail, divesTrailing } from './diveTrail';
import { HELD, holdFeet, moveFeet, type HeldLeg } from './feetHeld';
import { pastKnee } from './pastKnee';
import { KNEE, kneeLift, kneeRoom, turnKnee, within } from './rearKnee';
import { solveTwoBone } from './twoBoneIk';
import { TOP_BODY } from './topBody';
import { BACK, HIP, NECK, backBend, neckLook } from './backShape';

const SIDES: readonly Side[] = ['left', 'right'];
/** The bind pose faces +z with +y up (glTF from Blender's −Y forward). */
const REST_FORWARD = new Vector3(0, 0, 1);
const REST_BACK = new Vector3(0, 0, -1);
const REST_UP = new Vector3(0, 1, 0);
const WORLD_UP = new Vector3(0, 1, 0);
const DEG = Math.PI / 180;
/** Gravity, m/s² (the lean's lead: the turn a lean holds, g tan θ / v). */
const GRAVITY = 9.81;
/** `?fallUp=on`: over this long after the feet leave, s, the drawn head comes to the physics'. */
const HEAD_SHIFT_IN = 0.3;
/** `?fallUp=on`: hands on the deck as the surfer is thrown off let go over this long, s. */
const HANDS_THROWN = 0.12;
/** With `?fallUp=on` or `?fallBody=muscles` the drawn crawl comes in and goes out over this long, s. */
const CRAWL_IN = 0.2;
/** With muscles, a drawn limb folds no closer than this share of its length. */
const LIMB_FOLDED = 0.3;
/** With muscles, the most an upper arm is drawn twisted about its own length, and a forearm with its hand, rad: each turns about 80° to 90° each way. */
const ARM_TWIST = (80 * Math.PI) / 180;
/**
 * With muscles, how an arm goes round the line from shoulder to hand to where its joints let it (`elbowRound`), all in rad: each radian over what holds it draws at it with `rate` a second, and it goes no faster than `most` a
 * second. `home`: how much where the pose has it draws, against a radian over; `twist`: the upper arm's own twist from which on it is held back, short of `ARM_TWIST`; `neck`: its swing from which on, short of `ARM_SWING`, `wary`
 * times as much.
 */
const ELBOW = { rate: 40, most: 10, home: 0.3, twist: 1.05, neck: 1.5, wary: 3 } as const;
/**
 * With muscles, a hand on the board: the arm goes round the line from its shoulder to there to where the board isn't in it (`elbowClear`). The `skin` about its bones, m, at the shoulder's end of the upper arm, the elbow and the
 * wrist; `each`: this deep in the board, m, draws as much as a radian past a joint's; the places looked at all `round`, and how much a radian from where the arm is counts against going there (`stays`); how soon it is there (`rate`)
 * and the fastest it goes (`most`), rad/s: at twice this the forearm is left behind and wrung; and how fast its bones turn about themselves (`spin`).
 * A hand whose shoulder is under the rail holds it from outside (`holdFromUnder`): the wrist `off` m out from the edge and `up` over it, from a shoulder `over` m above the edge on, all of it `under` m further down; one posed further
 * in than `by` m, as far in under the board, `low` m under its deck. A wrist over the deck is `on` m over it. A hand is `hand` m long and `thin` to its skin.
 */
const BOARD_ARM = { skin: [0.065, 0.06, 0.042], each: 0.012, round: 24, stays: 0.08, rate: 40, most: 20, spin: 11, off: 0.045, up: 0.012, under: 0.08, over: 0.05, by: 0.01, on: 0.02, low: 0.15, hand: 0.125, thin: 0.018 } as const;
/** With muscles, a fallen surfer's trunk to its hands: an oval this wide and deep, m from its middle, hips to neck, ending over `end`; the knuckles `hand` on from the wrist. */
const TRUNK = { wide: 0.15, deep: 0.11, end: 0.05, hand: 0.09 } as const;
/** With muscles, a hand on the board: the head to that arm, `round` m about a line this far up and ahead of its joint; the fingers `tips` on from the wrist; a hand is not posed nearer than `past`; all of it from `soon` of its hold on. */
const HEAD_ROUND = { from: 0.045, to: 0.125, ahead: 0.015, round: 0.112, tips: 0.13, past: 0.17, soon: 0.3 } as const;
/**
 * With muscles, how an arm's own way goes to where it is posed, rad/s: how soon a hand is there after a jump of the pose (`hand`), how soon a bone at the end of its twist goes back over (`twist`) and a hand so (`turn`); and the
 * fastest a hand goes round its shoulder (`round`), an arm's bone to another direction (`fast`) and about its own length (`spin`), and a hand either way (`wrist`).
 */
const ARM_EASE = { hand: 18, twist: 9, turn: 14, round: 12, fast: 10, spin: 12, wrist: 13 } as const;
/**
 * What a fallen surfer's joints take off the arms comes in over `in` from the fall on and goes out over `out` on the board again, s. Climbing onto it the hands keep it, all of the way within `grips`, and go from where they held it to
 * where the climb has them over `slides`.
 */
const LET_GO = { in: 0.2, out: 0.5, grips: 0.2, slides: 0.6 } as const;
/** With muscles, an upper arm swings no further than this from straight out to its side, rad: about 45° past the middle of the chest; on from there it goes into the neck. */
const ARM_SWING = (125 * Math.PI) / 180;
/**
 * With muscles, where an arm's joints end, rad: a bone still past there on its way back, because the one it hangs on turned away faster than an arm goes, is carried along by that one, the sooner the further it is over: `gives`
 * is the share of it a second, `fast` the most, rad/s.
 */
const JOINT_ENDS = { twist: ARM_TWIST, swing: (135 * Math.PI) / 180, gives: 20, fast: 8 } as const;
/** With muscles, an elbow folds no tighter than this angle between upper arm and forearm, rad: a real one bends about 145° to 150°. */
const ELBOW_FOLDED = (30 * Math.PI) / 180;
/** With muscles, climbing on from the water, the shares of the feet's way over (`climbOnFoot`) during which a leg comes to be laid on the deck (`layLeg`): by the first its foot is behind the hip. */
const CLIMB_LEG = { from: 0.7, to: 1 } as const;

const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
/**
 * A kept turn's step toward a wanted one `angle` rad away, over `dt` at no more
 * than `rate` rad/s: the turn eases in and out of the limit (a turn within it
 * closes in `KEEP_EASE` s), so its pace never jumps as the want comes within
 * the limit or leaves it (a hard limit jumped up to twice the rate in a frame,
 * and the bones' smoothing took each as a jump).
 */
const KEEP_EASE = 0.05;
function keptStep(angle: number, rate: number, dt: number): number {
  const step = rate * dt * Math.tanh(angle / (rate * KEEP_EASE));
  return Math.abs(step) > Math.abs(angle) ? angle : step;
}
/** A minimum-jerk path's share at `s` of its time (no speed or acceleration at either end). */
const minimumJerk = (x: number) => {
  const s = Math.max(0, Math.min(1, x));
  return s * s * s * (10 - 15 * s + 6 * s * s);
};

/**
 * `a` turned toward `b` by `t` of the angle between them (both unit), into
 * `out`: the short way round, falling back to a straight blend where they
 * point apart.
 */
function turnToward(a: Vector3, b: Vector3, t: number, out: Vector3): Vector3 {
  if (t <= 0) return out.copy(a);
  if (t >= 1) return out.copy(b);
  const cos = Math.max(-1, Math.min(1, a.dot(b)));
  const angle = Math.acos(cos);
  if (angle < 1e-6 || angle > Math.PI - 1e-3) return out.copy(a).lerp(b, t).normalize();
  const s = Math.sin(angle);
  const wa = Math.sin((1 - t) * angle) / s;
  const wb = Math.sin(t * angle) / s;
  return out.set(a.x * wa + b.x * wb, a.y * wa + b.y * wb, a.z * wa + b.z * wb);
}

/** A picture that comes later than this after the last one, s, is a late one: longer than a steady 20 a second. */
const LATE_PICTURE = 0.06;
/** After a picture longer than this, s, the drawn body starts over (`trackPhase`, `BodyInertia`). */
const LONGEST_PICTURE = 0.25;
/** A picture on time, s. */
const ONE_STEP = 1 / 60;

/** A fallen limb within this share of its length off its root's line to its end counts as coming straight (`aimLimb`'s `steady`). */
const STRAIGHT = 0.08;
/** In the water a thigh turns about its own length at most so far against the hips, degrees (`kneeWithHips`; a hip's own range is about 45 each way). */
const KNEE_TURN = 45;

/** How the upper body's own movements (`BodyMoves`, `?bodyMoves=clips`) sit on the ride's body (`HumanoidRig.clipsTrunk`, `clipsArm`). */
const CLIPS = {
  /** The ride's own trunk leans about 4° toward the tail, −17 to 8 over a ride (48 recorded rides): what it leans past that, this share of it, is the drawn trunk's too. */
  ride: { usual: -4, share: 0.6 },
  /** The trunk no further than this from upright, the ride's lean included, degrees (65-75 in clip 35, 87 in clip 42). */
  most: 80,
  /** The hips this near the feet, m (25 % of the body's height, and 15 %), the fold toward the toes comes up again by the share `up`, toward the nose by `back`: clip 43's first way down is a fold (hips 28 %, trunk 31/49), its second a squat (14-16 %, 25/19). Traced. */
  squat: { from: 0.445, whole: 0.267, up: 0.6, back: 0.2 },
  /** The head looks down by this share of what the trunk is folded past `from`, degrees: 5 down standing, 15-20 folded 50-60 (clips 42 and 43), 30 with the back level (42 at 14.39 s). Traced. */
  headDown: { from: 10, share: 0.36, top: 0.28 },
  /** Off the top the trunk is level over the drop and past it: 89 to 102 from upright (clip 51 at 5.60-5.68 s), and right over in clip 54 (126); eased over the last 12. Traced. */
  top: 138,
  /** The board's nose this far down or up, degrees, is all of a slope, followed at this rate, rad/s: half a second behind. Est. (the rides go from 19 down to 14 up in 4 s.) */
  slope: { whole: 11, rate: 5 },
  /** How fast the body follows the board standing up and lying down (`steepFollower`), rad/s: 0.1 s behind it. Est. */
  steep: 20,
  /** A hand at the water bends the trunk toward it by no more than this, and never past `most` from upright, degrees: the arm does the reaching (est.; clips 42 and 43 touch the deck at 58-73 from the fold itself). */
  reach: { more: 20, most: 65 },
  /** The pelvis's share of the fold, the spine rounded by the rest twice over (clip 42: a long back). */
  pelvis: 0.78,
  /** Hanging over the drop beside a standing board, the head's middle so far from the hips and at least so far off the deck's plane, m; eased over `band`, a share of that way. */
  head: { far: 0.75, off: 0.26, band: 0.15 },
  /** And hanging over the drop, off the top (clip 54). */
  straight: 0.9,
  /** The hips the other way from the fold: the trunk's, head's and arms' share of the mass (0.54, Winter 2009) at its height over the hips, m, and at most this far, m (clips 42 and 43 folded: 10-15 % of the body's height behind the feet). */
  hips: { lever: 0.16, most: 0.16 },
  /** Round at the top the drawn hips trail the ride's by this at most, m (`CAUSE_FILTER.leash` elsewhere). */
  trail: 0.04,
  /** A hanging hand beside the legs and over the deck, not in them: the palm this far past the wrist and the heel of the hand this far, m; the palm at least so far from the middle of a thigh, a shin and the trunk, m (half their thickness and half a hand's); eased over `band`; and the deck's half width, m, over whose last part the hand may be lower. */
  clear: { palm: 0.08, heel: 0.05, thigh: 0.115, shin: 0.09, trunk: 0.155, band: 0.03, deck: 0.27, edge: 0.08 },
  /** A hand's own pose comes in after the landing and goes out in a fall in this, s. */
  hand: { in: 0.3 },
};

/** In a turn toward the toes the hand at the water hangs under its shoulder by this share, and reaches out for the ride's point by the rest: clip 52's is 25 to 31 % of the body's height out over the toes, the ride's 48. */
const WATER_NEAR = 0.75;

/** How often a hand is brought off a standing deck and its arm out again (`clearOfBody`): each leaves about a half of what was left. */
const SLIDES = 4;

/** The lying head's look below the deck until the animation-realism plan's phase 3: its axis the deck's normal and 0.3 of the nose. */
const LYING_LOOK = Math.atan(0.3) / DEG;
/** `?bodyMoves=clips`: the fingers of a hand hanging loose before the stand, pressed flat on the deck (clip 43: straight, apart; `HandPose`), and round the rail in a duck-dive. */
const FINGERS_AT = { loose: { curl: 0.8, open: 0.15 }, flat: { curl: 0.1, open: 0.6 }, grip: { curl: 1.6, open: 0 } };
/** The switch turned in a ride, the fingers go from the one way of bending to the other in this long, s (108 degrees apart, and the hand turns too); turned on, so do the hands to their own poses. */
const HANDS_OVER = 0.6;
/** Lying, a board slower than this, m/s, carries a surfer who waits (`LyingStill`): on a wave the eyes stay ahead. */
const LIE_SLOW = 1.6;
/** Getting up, the elbows go back along the body, up and out by these shares: beside the ribs and over the deck, whichever way the arm points as the chest comes up. */
const ELBOWS = { up: 0.6, out: 0.5 };
/** A foot that steps off the deck keeps the speed it trailed at for about this, s. */
const FOOT_GLIDE = 0.05;
/** How far it glides in `time` s, for each m/s it had, m. */
const footGlide = (time: number) => FOOT_GLIDE * (1 - Math.exp(-time / FOOT_GLIDE));
/**
 * The foot, for the way onto the deck (`liftToes`): round balls that lie on the deck when it stands flat, fitted to the five bodies' skins (within
 * 5 mm of them, whichever side is down): `foot`, the ball's little toe's side and big toe's and the instep, and `toes`. Each how far to the little
 * toe's side and ahead of the toes' joint, in the foot's length (ankle to that joint), and how thick, m. The toes bend by up to
 * `bend` degrees, the foot tips up at the ankle by up to `tip`, then the ankle comes up, and the knee with it: that far out from the line from
 * the hip to the ankle, m. From how the foot lay it does so over the first `start` of its time, and it is over by the end, from `end` on.
 */
const TOES = {
  foot: [[0.28, 0.035, 0.013], [-0.16, 0.08, 0.016], [0.05, -0.686, 0.039]], toes: [[0.06, 0.246, 0.013], [-0.112, 0.282, 0.013]],
  bend: 25, tip: 5, start: 0.2, end: 0.85, knee: 0.35,
} as const;
/**
 * A hand planted on the deck (`layHand`): the skin under its bones as round balls, in the hand's length (the wrist to the middle finger's knuckle), as
 * the five bodies have it: the `heel` that far ahead of the wrist and that thick, the `knuckles`, and the `tips` that far past the last joint. The
 * deck's fall toward the rail is read `reach` m to each side of its `middle`; the thumb's side is `thumb` degrees higher over it: the thumb is under
 * it. It rolls no further than `roll` degrees and moves no further than `most` m.
 */
const PALM = { heel: [0.36, 0.255], knuckles: 0.21, tips: [0.22, 0.09], middle: 0.8, reach: 0.03, thumb: 8, roll: 45, most: 0.04 } as const;
/**
 * The knee as it comes down onto the deck: the skin under its joint and before it, m (4.5 cm on the men, 6 on the women, bent as it is then). It
 * goes out to its side (`liftKnee`), from `near` over the deck, m, by `out` degrees at most, coming to lie on it over `soft`, m.
 */
const KNEE_SKIN = { thick: 0.06, near: 0.04, soft: 0.006, out: 50 } as const;
/** Getting up, the shins this far up behind, degrees, are up; under it the feet come down onto their trailing line. */
const HEEL_DOWN = 30;
/** Paddling (`?bodyMoves=clips`), the eyes this far below the level, degrees. */
const PADDLE_LOOK = 6;

/**
 * `value` brought smoothly under `cap`: unchanged up to `band` below it, then
 * slowing at a steady rate to stop at the cap `band` past it (a hard stop kinks
 * the motion, which the smoothing layer takes for a jump).
 */
function softCap(value: number, cap: number, band: number): number {
  const start = cap - band;
  if (value <= start) return value;
  const past = Math.min(value - start, 2 * band);
  return start + past - (past * past) / (4 * band);
}

/** `value` where it is over nothing by more than `band`, 0 below that, with no kink between. */
function softOver(value: number, band: number): number {
  return value >= band ? value : value <= -band ? 0 : (value + band) ** 2 / (4 * band);
}

/** A driven bone's rest data: its axis toward its child and a body direction, both in its own frame. */
interface Rest {
  bone: Bone;
  axis: Vector3;
  hint: Vector3;
}

/**
 * The code-driven layer: what the physics does not say about the body (art
 * direction from surf photography, not measured). Angles in degrees.
 */
export { RIG_SWITCHES };

export const RIG_DETAIL = {
  /**
   * The stance's own numbers (the feet's angles, the knees standing tall, the
   * rear knee caving in, the hinge, where the hips and chest face, the shoulder
   * drop, the relaxed hands, the gaze's pitch, the ankle's reach) are the key
   * poses' (`stagePoses.ts`, the animation-realism plan), blended by the stages
   * read from the drawn state (`stageBlend.ts`). The hips and chest turn toward
   * the nose less as the weight goes back.
   *
   * Standing, a free arm (its hand not reaching down) takes the key pose's
   * relaxed hand over the physics' held-out hand, by `share` (the owner's
   * reference of 2026-10-22: hanging relaxed and close in, framing the knees).
   * In a redirect the trailing arm swings up toward the key pose's `trail.swing`°
   * from the trunk's down (45° at most: the animation-realism plan's phase 2,
   * the arms at chest height or below; the Bali camp's swung-around arm at 100°
   * drew an airplane), the elbow at `elbow`° (Kerr's drop: 150–160°). Losing balance
   * (step 5), the free arms go out toward `alarmElevation`° and straighten toward
   * `alarmElbow`° with the physics' alarm (`balanceAlarm`): outstretched arms
   * steady a challenging stance (Patel et al. 2014, Neurosci Lett 579: 97–100),
   * and restricting them impairs side-to-side balance (Objero et al. 2019, Gait
   * Posture 74: 71–75). `alarmShare` of it (0 in tests that read the arms without it), and `pointShare` of
   * the leading arm's pointing (`StandingPose.lead`'s lift and hold; 0 in tests that read the arms as phase 1 drew
   * them, at the knee).
   * The alarm moves the arms only for a real threat (the animation-realism plan's
   * §4): under `alarmDeadband` it counts as none (the rest rescaled, so a full
   * alarm still spreads them fully), and it rises within `alarmRise` s and falls
   * within `alarmFall` s (one pole each way, at a third of that: 95 %), so a
   * pump's dips and the margin's flutter do not lift the arms. The physics
   * smooths its margin over 0.1 s only.
   */
  arms: {
    share: 1, elbow: 155, alarmElevation: 90, alarmElbow: 175, alarmShare: 1, pointShare: 1,
    alarmDeadband: 0.25, alarmRise: 0.25, alarmFall: 0.6,
  },
  /**
   * Standing, a free hand swings with the body (step 4, `armSwing.ts`): a mass on
   * a critically damped spring about its cued place, at the arm's own pendulum
   * (Winter 2009's segments on the skeleton's arm, the hand taken as 0.74 of the
   * forearm: Drillis & Contini's 0.108 H to 0.146 H), so the body's pump and
   * turns leave it behind for a moment (Pontzer et al. 2009: the arms as passive
   * mass dampers). `share` of it (0 in tests that hold the arms to their cues);
   * within `most`° of the cued direction from the shoulder (provisional). The
   * animation-realism plan (§4) keeps a third of it, within 15°: landings and
   * big hits still swing the hands, the turns' and pumps' flop (11.7 and 9.0 cm
   * RMS pumping) read as arms moving with no intent.
   */
  swing: { share: 0.35, most: 15 },
  /**
   * The chest breathes (step 4, `breathing.ts`): the upper spine turns back and
   * forth about the body's left, its two bones taking half each, faster and
   * deeper with the physics' work; the neck and head keep their world directions.
   * `share` of it (0 in tests that hold the chest still).
   */
  breath: { share: 1 },
  /**
   * Standing, a clavicle follows its arm (step 3): lifting a `ratio` of the
   * arm's rise from the trunk's down above `from`° (the scapulohumeral rhythm,
   * Inman et al. 1944: about 2:1, the arm to the shoulder blade), and swinging
   * forward up to `protract`° as the arm reaches forward; `share` of it.
   */
  clavicle: { share: 1, from: 30, ratio: 1 / 3, protract: 15 },
  /** Standing elbows drop below the line from shoulder to hand, a little behind it. */
  elbowDrop: 1,
  elbowBack: 0.3,
  /** Finger curl: relaxed, and cupped while stroking. */
  fingerCurlRelaxed: 12,
  fingerCurlStroke: 32,
  /** A fallen limb reaches this share of its length through its centre point. */
  fallenReach: 0.92,
  /**
   * Legs stop this short of straight when the hips come down to reach the feet:
   * a knee at about 160°, soft, never locked (de Sousa 2022: 150° or more
   * extending; SurfDeeper: avoid locking out; at 0.97 the rig stopped it at 152°,
   * the stance map's finding). Arms reach `armReach`.
   */
  legReach: 0.985,
  /**
   * The legs come to their reach smoothly over this share of their length each
   * side of it (`softCap`): a hard stop kinked the knee's motion, which the
   * smoothing layer took for a jump and eased the leg off its foot (a pump's
   * rear foot slid 13 cm; it still slid at 0.015). The narrowest that held the
   * pump's feet, so standing tall gives up least (trim-back's front knee 159° →
   * 154.5° on the test humanoid).
   */
  legEase: 0.025,
  armReach: 0.97,
  /**
   * Lying, the arms come to their reach smoothly over this share of their length
   * each side of it (`softCap`; step 8). The paddle's hand is out of the drawn
   * arm's reach through most of the pull: at a hard stop the elbow snapped from
   * straight to 150° in a frame each time the hand came within it (four times a
   * stroke), which the smoothing took for jumps. The hand moves at up to 4.4 m/s,
   * so the band is wider than the legs'.
   */
  armEase: 0.1,
  /**
   * Standing, the trunk hinges at the hips toward the toes (the riding-body plan,
   * step 3): forward from the physics' trunk by the key pose's `hinge`, from
   * `tall` standing tall to `deep` at the crouch's full depth, blended by the
   * depth. The pelvis moves back along the level as the upper body comes
   * forward, as far as keeps the body's centre of mass where the unhinged body
   * has it (Winter 2009's segment shares, on the body the legs and the physics'
   * hands give). At most `hingeMost`°. Until the animation-realism plan it
   * hinged to a hip angle instead: the pelvis's way back undid most of each
   * degree, so the solved hinge moved ten times the legs' motion (the board's
   * wobble, 1.3° of the chest's 1.9° mid-turn) and its own tolerance.
   */
  hingeMost: 80,
  /**
   * The hinge stops where the trunk is the key pose's `tiltMost`° from the
   * world's vertical, the lean into a turn included (72° riding: the map's
   * Compress read 45–75° from pictures, and held longer the trunk had folded
   * past horizontal, the head below the hips; the bottom turn's 55°: the plan's
   * 40–60°), easing into it over `tiltEase`° (`softCap`).
   */
  tiltEase: 3,
  /**
   * The hinge swings no faster than this, rad/s: a brisk trunk bend. A full
   * Compress drops the hips in about 0.2 s, a swing of about 2.5 rad/s; faster
   * is the physics' posture jumping in a step (the body thrown off the board),
   * which the drawn trunk takes over the next frames.
   */
  hingeRate: 4,
  /**
   * The hinge and the spine's bend toward a reaching hand follow their solved
   * angles at `omega`, rad/s, critically damped (the animation-realism plan's
   * §4: the motion filter): both are solved afresh each frame from the legs on
   * the rolling board and the hand on the water, and drew the board's 3–5 Hz
   * wobble into the chest (1.3° and 0.9° RMS of its 1.9° mid-turn). At 12 rad/s
   * they pass 0.19× at 4 Hz and 0.78× at a pump's 1 Hz. The bend reaches for
   * the hand `bendSlack` of the arm short of its reach, so the elbow, not the
   * spine, takes what the follower holds back.
   */
  trunkFollow: { omega: 12, bend: 6, ankles: 8, bendSlack: 0.015, hingeSwing: 5 },
  /**
   * Turning backside, the trunk bends over the toes no further than this, °, on
   * the deck, blended in by the turn: the middle of the map's ±20° (Hobgood: the
   * backside bottom turn rotated with the hips rather than leaning over), the
   * inside hand reaching the water on the heels' side. Not in a redirect (the
   * stage reader's): the frontside top turn is on the heels' rail too.
   */
  backsideLean: 0,
  /**
   * Standing, the head looks where the board goes: along its travel, led into a
   * turn by the turn over `lookAhead`, s, within `neckTurn` of the chest, and
   * pitched down the face or up it by the climb against the speed, within the
   * key pose's `lookPitch` (de Sousa 2022: the head toward the lip in the bottom turn; the
   * stance map: 0.4 s left it at 75° from the toes in Compress, the lip within 70°).
   * The motion filter (the animation-realism plan's §4) holds the gaze steady
   * in the world (Pozzo et al. 1990: the head held toward the horizon while the
   * body moves): its heading, past the neck's reach, and its pitch follow at
   * `gazeFollow` rad/s, critically damped (0.25 s behind, 0.09× at 4 Hz), so
   * neither the board's yaw wobble (through the yaw rate, or the chest's facing
   * at the neck's reach) nor its heave over chop turns or nods it. The lead is
   * longer by the heading's lag, so a steady turn is looked into 0.45 s ahead
   * (0.6 s, at 0.85, until the phase-5 follow-up's W2: with the weight held back
   * the frontside cutback's head then turned 0.367 s before its chest, past the
   * cascade's 0.35; at 0.7 it turns 0.333 s before it, the lean's lead
   * `leanLead` raised to keep the head ahead of the board into a bottom turn).
   * Within `neckTurn`° of the chest: the neck's axial
   * rotation, about 80–90° (the backside bottom turn's look over the front
   * shoulder, 100–140° from the toes with the shoulders square, needs its
   * last degrees). Where the key pose looks further into a turn than the yaw
   * rate's lead (`StandingPose.lookTurn`: a redirect's destination), the pose's
   * lead stands in for it.
   */
  lookAhead: 0.7,
  neckTurn: 90,
  gazeFollow: 8,
  /**
   * The head leads from the body's lean (the phase-5 physics plan's items 2.1 A
   * and 2.12 A, the owner's decisions 10 and 11 of 2026-10-22; WSL flow: head,
   * shoulders, hips, knees, toes). Steered, the physics leans the body first (the
   * upper body's swing throws it in), and the board's yaw follows: in a bottom
   * turn steered at 8 m/s on flat water it first yaws about 7° the other way (the
   * counter-steer that leans it in: a bicycle steers out to lean in) and comes
   * into the turn about 0.45 s after the lean starts. The look led by the yaw rate
   * alone looked 13° the wrong way with it, and came 10° into the turn 0.07 s
   * after the board. So the head alone also leads by the turn the lean is
   * bringing: the yaw rate a lean holds grows as g/v times the lean's rate (a
   * turn's g tan θ / v), looked ahead over `time`, s, about the board's lag behind
   * the lean; below `slowest` m/s, read as at it (no bank is asked for off the
   * plane). It now looks at most 5° the wrong way and comes 10° in 0.05 s before
   * the board (0.5 s with `lookAhead` at 0.85; with it at 0.7, 0.55 s looks 4.7°
   * the wrong way and comes in 0.033 s before the board). Leaning out of a turn, the head comes back first too. Followed as
   * the gaze is, within the neck's reach; the leading arm keeps pointing along the
   * board's look (at 0.75 s the head turned 0.37 s before the chest in the
   * cutback, past the cascade's 0.35; led too, the chest broke the cascade's
   * order). Read from the drawn body (`RiderVisualState.leanRate`), so another
   * player's head leads alike, with nothing on the wire.
   */
  leanLead: { time: 0.55, slowest: 4 },
  /**
   * The anticipation cascade (the animation-realism plan's §3.2 and phase 2;
   * WSL flow: turns unwind head → shoulders → hips → board; the owner's reel,
   * step 4: the head is the steering wheel): each part is turned into the turn
   * ahead of the board by what the board turns over its lead, s, at the yaw
   * rate (the motion filter's, second order): the head by the look's 0.45 s
   * (`lookAhead` less its follow), the chest by `chest`, the hips by `hips`, so
   * each comes round before the next. The chest and hips within `twistMost`°
   * of where the key pose has them, each followed, critically damped (the key
   * poses' own turns come in by the stage weights): the chest at `chestFollow`
   * rad/s, the hips at `hipsFollow` (0.5 s and 0.71 s behind; the gaze's
   * 0.25 s), the neck's reach counted from where the chest is turning to, so
   * the head turns first: in a cutback the head's world turn rate peaks 0.1–0.3
   * s before the chest's, the chest's 0.05–0.25 s before the hips'. The pad's
   * twist (the movement-flow spec) turns the head and the chest at once and the
   * hips by `hipsTwist` of it. This replaces the instant
   * proportional twist (the chest by 0.25 s of the turn and the hips by a third
   * of that, together) and the snap's extra 45°: the redirect's key poses turn
   * the shoulders back to the pocket.
   */
  cascade: { chest: 0.3, hips: 0.12, hipsTwist: 0.35, twistMost: 45, chestFollow: 4, hipsFollow: 2.8 },
  /**
   * Anticipating the redirect (the owner's reel, steps 5 and 6: climbing with
   * the weight going back, at three quarters of the face already look where you
   * go next): the look turned up to `look`° toward the redirect's way (frontside
   * the heels', backside the toes') by the climb, from `climbFrom` to
   * `climbFull` m/s, times the weight back (`weightBack`); none in the kick-out.
   */
  anticipate: { look: 30, climbFrom: 0.3, climbFull: 1.2 },
  /**
   * The pump's arms (the plan's §5.13; Rapture, compression and extension:
   * small arm motions in time, pushing down, never rising): the free arms'
   * elevation lowered by `gain`°/(m/s) of the pelvis's rise over the deck (pushing
   * down as the body extends), within `most`° (the hands' swing pumping stays
   * under the motion filter's 4 cm), none as it drops (a compression
   * lifting them read as the alarm); the rise read through a critically damped
   * follower at `follow` rad/s (the motion filter's pelvis passes the ~1 Hz pump).
   */
  pump: { gain: 7, most: 4, follow: 16 },
  /**
   * The lead shoulder drawn at least the key pose's `shoulderDrop` below the
   * trailing one against the level, as a picture shows it (the plan's phase 1
   * left it 9–16° high: the chest turned toward the nose and hinged over the
   * toes about the feet's line raises it): the upper spine bent toward the nose
   * within `pitch`°, then sideways about where the chest faces within `side`°,
   * as far as brings it there, each followed at `follow` rad/s; never bent the
   * other way (a lean that drops it further is left).
   */
  shoulderBend: { pitch: 8, side: 22, follow: 6 },
  /**
   * Standing, in a turn the leading arm (the front foot's side) points (the
   * plan's §3.2: arms as pointer): toward where the head looks, blended in by
   * the turn over `armLeadRate`, rad/s, within the key pose's `lead.turn`° of
   * its relaxed hand's heading, raised `lead.lift` of the way to its
   * `lead.raise`° (de Sousa 2022: the leading arm toward the lip; the owner's
   * reel, step 7: the leading hand dropped at the top), at no more than
   * `leadReach` of the arm where it does not lift (its elbow bent), the key
   * pose's `lead.reach` where it does. A hand reaching down past
   * the hips (E's, or Compress's inside hand) is the physics' own: the spine
   * bends toward it, in the plane of the shoulder and the hand, up to
   * `reachBend`° (folding forward over the toes frontside: the reference's hips
   * flexed to 90° or less), until the arm reaches. The bend comes in, and the
   * leading arm hands over to the physics' hand, over the first `reachFade` m
   * below the hips (the riding-body plan: at once, the chest turned 58° in a
   * frame), and in time over `reachHandover` s.
   */
  armLeadRate: TURN_FULL,
  leadReach: 0.9,
  /**
   * The arms' share of the turn (the leading arm's reach, the trailing arm's
   * swing) follows the turn no faster than this, per second: a full swing in a
   * quarter second, the pace of the hinge's Compress. Read straight from the yaw
   * rate the arm whipped 150° in 0.12 s as a weave reversed (step 3's review);
   * step 4's secondary motion is the fuller answer.
   */
  armRate: 4,
  /**
   * It lets go of the turn no faster than this, per second: through a rail
   * change the yaw rate passes through none, and the pointing arm dropped to the
   * knee and rose again between the turns (a weave's hands bobbed 6 cm).
   */
  armFall: 1.5,
  reachBend: 60,
  reachFade: 0.1,
  reachHandover: 0.25,
  /**
   * Snap's arms (snap-carve, the owner's feedback of 2026-11-08: "the surfer doesn't move the arms"; drawn only, from the
   * drawn state, so other players' riders draw them alike; `RIG_SWITCHES.snapArms`). The poses are read from the owner's
   * reference, Surf Analytica's "JJF and one perfect full rail carve", and the animation-realism plan's §5.11:
   * - **The shoulders lead, the arms with them:** Snap read from the drawn state (`snapShare`: the weight back with the
   *   shoulders wound) counts as the turn for the arms' share (`armTurn`),
   *   as a yaw rate does: the leading arm points along the look, which the twist turns (Rapture: the head and shoulders
   *   rotate first; de Sousa 2022: the chest and the leading arm to the lip), before the board comes round.
   * - **The trailing arm swings up and back** (the reference's 6–9 s): opposite the look, `trailSwing`° from the
   *   trunk's down (the plan's top turn: 55° at most, the arms at chest height or below), the elbow soft (`arms.elbow`).
   * - **The inside hand at the water** (the reference's 0–2 s; de Sousa 2022: the body leans in until the inside hand
   *   nears the water; Kerr at the turn's base: the lead hand at the water): with the weight back, the legs loaded
   *   (`stanceBlend` depth from `depthFrom` to `depthFull`) and the board on its rail (rolled `rollFrom`° to
   *   `rollFull`°), in a bottom turn (not yet climbing: the board rising slower than `climbFrom` to `climbFull` m/s; the
   *   stage reader reads a weight-back turn as a redirect), the inside arm (frontside the trailing, backside the leading:
   *   the physics' own rule for Compress's hand, `REACH_ALONG`) reaches for the water off the low rail, `railOut` m out
   *   and `along` m toward its own end of the board; the spine bends toward it as for Compress's hand (`reachBend`).
   */
  /**
   * The turning body (2026-11-10, the owner's "the movement of the surfer is very off"; the study and its fixes in
   * docs/research/turn-body-2026-11-10; each opt-in by `RIG_SWITCHES`, drawn only, every motion from the stick, the
   * board's roll or the turn's weight).
   * - `turnTrunk: 'lean'`: by the turn's weight (the stage reader's), the key pose's forward hinge comes down to
   *   `hinge`° (it folded the chest over the toes: on the toes' rail on top of the lean, on the heels' against it), and
   *   the drawn trunk (the spine's base to the neck) is kept within `line`° of the physics' lean line across the board
   *   (the pelvis to the torso's centre) and within the key pose's `tiltMost` of upright, both eased over `ease`°: the
   *   reach bend passed them (the heels' side 72° against the physics' 38°). `turnTrunk: 'into'` (`?flows=three`): the
   *   same, by the larger of the turn's weight and twice the stick's look (`RiderVisualState.steer`), and not dropped
   *   in the deep Crouch: the key pose's fold over the toes had the trunk arc out of every heel-side turn; and the
   *   drawn trunk folded at least `forward`° toward the nose (the physics' line leans back toward the tail in Crouch),
   *   growing with the stance's depth to `forwardDeep`° at the full Compress or Crouch (the chest down over the front knee).
   * - `turnLead: 'on'`: the stick (`RiderVisualState.steer`), followed at `follow` rad/s (0.1 s behind), turns the head
   *   `head`° into the turn; followed again (0.1 s later) the chest `chest`°; again, the hips `hips`°; and it counts as
   *   `turn` of a full turn for the turn's pose (`StanceBlend.turn`), so the pose starts with the stick and the measured
   *   turn rate takes over as the board comes round (never more than the larger of the two).
   * - `cutbackHand: 'back'`: on the heels' rail in a frontside redirect (the stage reader's weight), Snap's hand at
   *   the water is the back hand's and the front arm points where the board goes: `pointReach` of the arm from its
   *   shoulder along the nose, turned into the turn by `pointLead` s of the turn rate (`pointMost`° at most), `pointDrop` m below it.
   */
  turnBody: { hinge: 12, line: 10, ease: 4, forward: 10, forwardDeep: 42, follow: 20, head: 35, chest: 24, hips: 14, turn: 0.5, pointReach: 0.85, pointLead: 0.3, pointMost: 40, pointDrop: 0.05 },
  snapArms: { trailSwing: 55, depthFrom: 0.6, depthFull: 0.9, rollFrom: 10, rollFull: 25, climbFrom: 0.3, climbFull: 1, railOut: 0.08, along: 0.2 },
  /** The tube's grabbing wrist over its rail's edge, m (the hand's thickness on the rail). */
  grabAbove: 0.035,
  /**
   * The wipeout spec. Ducking, the head tucks down toward the deck and the arms
   * straighten onto the rails (the hands slide along the rail to an arm's
   * reach). Swimming, the arms crawl round the shoulders at `crawlRate` strokes a
   * second each, alternating, `crawlReach` of the arm out, and the feet flutter
   * `kick` m at `kickRate` a second.
   */
  duckArmReach: 0.97,
  /**
   * The crawl's arm cycles a second: an adult's at 1.0 m/s (Kjendlie et al.
   * 2004: 0.38 ± 0.04), the physics' swimmer's own speed (step 8; it drew 0.8).
   */
  crawlRate: 0.38,
  /**
   * Swimming, the body's roll about its spine, degrees (step 8): at most `away`
   * toward the side the swimmer does not breathe to and `breath` toward the side
   * it does (Payton et al. 1999: 57 ± 4° and 66 ± 5° at race pace), breathing
   * each cycle to its right (provisional: a recreational swimmer's habit); the
   * hips roll `hips` as far (Barden and Barber 2022: 45–54° at the hips).
   */
  crawlRoll: { away: 57, breath: 66, hips: 0.8 },
  /**
   * Lying, the elbow's side through the paddle stroke (step 8): high, out and
   * trailing the hand, as a paddler's high elbow. The arm sweeps forward, down
   * under the shoulder and back to the hip, then forward again out beside the
   * shoulder: this stays 36° or more off every way it points. An elbow pointing
   * up met the arm head on under the shoulder, one pointing out beside it, and
   * each flipped the elbow in a frame.
   */
  strokeElbow: { out: 1, up: 1, forward: -1 },
  /**
   * Lying, the hand's back through the stroke (step 8): up, out and toward the
   * nose, so the palm pushes back while pulling and faces the water swinging
   * forward, 36° or more off the forearm's every way. The deck's normal, falling
   * back to the chest's facing (the deck, lying), spun the hand half a turn as
   * the forearm passed under the shoulder.
   */
  strokeHand: { out: 1, up: 1, forward: 1 },
  /** Short of breath the crawl quickens, up to (1 + `panic`) times at none (Part B's body cue). */
  panic: 1,
  crawlReach: 0.85,
  kick: 0.15,
  kickRate: 2,
};

/**
 * The drawn two-body duck-dive (duck-drawn, 2026-10-31: the two-body plan's step 6). Ducking, the snapshot's points
 * are the swimmer's own parts (`DetachedSurfer`'s centres; its arms' and legs' are the limbs' middles, `SWIM_BITS.ducking`),
 * and the rig draws the body as the physics holds it, with no clip:
 * - **the hands on the rails** where the physics' grips are (`DuckingBody.gripPoint`: `DUCK_BODY.gripAhead` m ahead of the
 *   board's middle as the press comes on, back to `gripBack` as it is let go), the wrist `FALL_POSES.climb.above` over
 *   the rail, within the arm's reach of the drawn shoulder, the elbows out to the sides, back off the chest and toward the
 *   hips (`elbow`, in the body's own frame);
 * - **the trunk** the physics' own (its pelvis, chest and head parts), the chest facing the deck, the head tucked by the
 *   press as before, its drawn press following the physics' no faster than `duckRate` a second (another player's comes
 *   on and off whole: its press is not sent);
 * - **each leg** straight through its part's centre, as a fallen body's (`RIG_DETAIL.fallenReach`), and the back leg's
 *   knee on the tail where the physics' knee presses (`DUCK_BODY.kneeAt`) as its part comes there: all of it within
 *   `kneeNear` m of that point on the deck (the knee's spring holds the part `DUCK_BODY.kneeContact` from it), none past
 *   `kneeFar`; the thigh from the hip to the knee, `kneeAbove` m over the deck, the shin back along the deck `shinLift`°
 *   off it (Barefoot Surf's duck-dive: the knee or the foot on the tail, the other leg trailing).
 * - **The chest's facing** square to the spine and the board's across (`diveFacing`): the deck's down along the board,
 *   the tail as the head goes down to the deck; each elbow's bend carried on from the last frame round its arm
 *   (`keepElbow`), as a fallen arm's.
 * - **In** over `in` s, the press's own time, from the lying pose as last drawn (the hands from beside the chest over the
 *   rail, out and up by at most `handArc` m; the feet from the deck's tail); **out**, as the physics climbs back on from
 *   the water (`AttachedRider.climbFrom`), as a climb from the water is drawn (`CLIMB_TIME`): the feet, knees, elbows
 *   and facing from how the dive drew them, the hands sliding back along the rails from its grips over the climb's
 *   first `handsBack`.
 * The page's other layers keep out of it (`PointInertia` and `BodyInertia` read the body in the world, and the bones'
 * layer takes nothing in the dive or the climb straight after it for a jump).
 */
export const DIVE_DRAWN = {
  in: DUCK_BODY.pressTime,
  kneeNear: DUCK_BODY.kneeContact + 0.03,
  kneeFar: 0.4,
  kneeAbove: 0.05,
  shinLift: 15,
  duckRate: 6,
  handArc: 0.08,
  handsBack: 0.25,
  elbow: { out: 1, back: 0.7, hips: 0.5 },
} as const;


/**
 * The stick's lead on a part already turned `turned` by the board's own turn (`turnLead`): what is left of `asked` past
 * it the same way (the stick starts the turn, the board's yaw rate takes it over), all of it against the other way.
 */
function leadPast(turned: number, asked: number): number {
  if (turned * asked <= 0) return asked;
  return Math.sign(asked) * Math.max(0, Math.abs(asked) - Math.abs(turned));
}

/**
 * Poses a Mixamo-named skeleton from a `RiderVisualState` each frame: the hips
 * at the pelvis point, the spine toward the torso and head points, and the
 * limbs to the hand and foot points by two-bone IK, with `RIG_DETAIL` choosing
 * what the physics leaves open. Only rotations change (and the hips' place),
 * so no bone ever stretches.
 */
export class HumanoidRig {
  /** World joint positions after `solve`. */
  readonly joints = {
    hip: { left: new Vector3(), right: new Vector3() },
    knee: { left: new Vector3(), right: new Vector3() },
    ankle: { left: new Vector3(), right: new Vector3() },
    shoulder: { left: new Vector3(), right: new Vector3() },
    elbow: { left: new Vector3(), right: new Vector3() },
    wrist: { left: new Vector3(), right: new Vector3() },
  };
  /** Where the chest faces after `solve`. */
  readonly facing = new Vector3();
  /** How far the thighs and what is worn on them stand off their bones, where that is known (the rebuilt surfers): sitting, the hands lie on them. */
  lap?: Lap;
  private readonly lapThigh = { hip: new Vector3(), knee: new Vector3() };
  /** Sitting with a `lap`, each hand's way along the thigh and the thigh's up under it (unit). */
  private readonly lapWay = { left: { along: new Vector3(), up: new Vector3() }, right: { along: new Vector3(), up: new Vector3() } };
  /** Swimming, the facing before the crawl's roll, the head's share of the roll, rad, and the rolled body's back (step 8). */
  private readonly swimFacing = new Vector3();
  private headRoll = 0;
  private readonly crawlBack = new Vector3();
  /** Standing, where the head looks after `solve` (unit). */
  readonly look = new Vector3();
  /** The ankle's height above the sole at rest (MPFB stands the body on y = 0), m. */
  readonly soleHeight: number;
  /** From the ankle to mid-foot along the foot, m. */
  readonly heelToMidfoot: number;
  readonly legLength: number;
  readonly armLength: number;
  /** From the wrist to the middle finger's knuckle, m. */
  private readonly handLength: number;
  private readonly rest = new Map<string, Rest>();
  /** The back's joints as every pose lays them, along one straight line, and in the surfer's own curve (`?backShape=human`: laid over it, `layBack`); whether this solve. */
  private readonly backRests: { name: string; straight: Rest; own: Rest }[];
  /** The body's left, up and forward at rest as a turn, and from the chest's, the neck's and the head's own axes to them. */
  private readonly bodyAxes: Quaternion;
  private readonly neckRests: readonly [Quaternion, Quaternion, Quaternion];
  /** Each thigh at rest, in the hips' own axes. */
  private readonly thighRest: Record<Side, Vector3>;
  private ownBack = false;
  private readonly upperLeg: number;
  private readonly lowerLeg: number;
  private readonly upperArm: number;
  private readonly lowerArm: number;
  /** At rest, how far the hip joints sit below the hips bone and out from it, m. */
  private readonly hipDrop: number;
  private readonly hipHalfWidth: number;
  /** The foot's rest pitch: how far the ball sits below and ahead of the ankle. */
  private readonly footDrop: number;
  private readonly footRun: number;
  private readonly fingerRests = new Map<Bone, Quaternion>();
  /** The clavicles' and toes' rest turns against their parents: where they return when not driven. */
  private readonly localRests = new Map<Bone, Quaternion>();
  /** How far each upper arm, forearm and hand is twisted about its length; with muscles, kept within `ARM_TWIST` (`settleArms`). */
  private readonly armTwist: Record<Side, ArmTwist>;
  private readonly foreTwist: Record<Side, ArmTwist>;
  private readonly handTwist: Record<Side, ArmTwist>;
  /** Standing, the free arms' elevation turned by the pump this solve, rad (`RIG_DETAIL.pump`), and the pelvis's height over the deck followed for its rise. */
  private pumpLift = 0;
  private readonly riseFollower = new Follower(RIG_DETAIL.pump.follow);
  /** The shoulder drop's bends, rad, followed (`RIG_DETAIL.shoulderBend`): sideways, and toward the nose. */
  private readonly dropFollower = new Follower(RIG_DETAIL.shoulderBend.follow);
  private readonly pitchFollower2 = new Follower(RIG_DETAIL.shoulderBend.follow);
  /** The anticipation cascade's chest and hips, ° toward the nose from the toes, followed (`RIG_DETAIL.cascade`). */
  private readonly chestFollower = new Follower(RIG_DETAIL.cascade.chestFollow);
  /** Where the chest is turning to this solve (its target, before it follows): the neck's reach is the head's from there, so the head leads. */
  private readonly chestAim = new Vector3();
  private readonly aimFollower = new Follower(RIG_DETAIL.gazeFollow);
  /** The chest's line this solve (the upper spine, bent for the lead shoulder's drop): the free arms spread from its down. */
  private readonly chestLine = new Vector3(0, 1, 0);
  private readonly hipsFollower = new Follower(RIG_DETAIL.cascade.hipsFollow);
  /** The cascade's own turn of the chest and of the hips, followed as they are: what the stick's lead goes past (`leadPast`). */
  private readonly chestTurned = new Follower(RIG_DETAIL.cascade.chestFollow);
  private readonly hipsTurned = new Follower(RIG_DETAIL.cascade.hipsFollow);
  /** Standing, how far the trunk hinges forward at the hips this solve, rad (step 3), and at which clock. */
  private hingeAngle = 0;
  /**
   * Step 3.5h (`RIG_SWITCHES.trunk`): standing, the physics owns the trunk and the pelvis. Set in `hinge()` and read
   * in `poseHinge`, where it stands `backForMass` down, so the pelvis has exactly **one** owner from the first
   * standing frame - including while the rate limiter is still walking the landing's own carried-in hinge out to 0.
   */
  private physicsTrunk = false;
  private hingeClock = Number.NaN;
  /** Standing, the arms' share of the turn this solve, 0 to 1 (`armRate`), and at which clock. */
  private armTurn = 0;
  /** Standing, how near the physics says the rider is to letting go, 0 (at ease) to 1, this solve (step 5), past its deadband and smoothed, and at which clock. */
  private alarm = 0;
  private alarmClock = Number.NaN;
  private armClock = Number.NaN;
  /** The motion filter's followers in the rig (`trunkFollow`, `gazeFollow`): the hinge's angle, the reach bend's turn (on the board's levelled frame), the gaze's pitch and heading. */
  private readonly hingeFollower = new Follower(RIG_DETAIL.trunkFollow.omega);
  private readonly roomFollower = new Follower(RIG_DETAIL.trunkFollow.omega);
  private readonly tallFollower = new Follower(RIG_DETAIL.trunkFollow.hingeSwing);
  private readonly deepFollower = new Follower(RIG_DETAIL.trunkFollow.hingeSwing);
  private readonly bendFollower = [0, 1, 2].map(() => new Follower(RIG_DETAIL.trunkFollow.bend));
  private readonly pitchFollower = new Follower(RIG_DETAIL.gazeFollow);
  private readonly yawFollower = new Follower(RIG_DETAIL.gazeFollow);
  /** The head's own lead from the body's lean (`leanLead`), rad about the up, followed as the gaze is; and the head's level look with it. */
  private readonly leanFollower = new Follower(RIG_DETAIL.gazeFollow);
  private readonly headLook = new Vector3();
  private readonly blend: StanceBlend = { stance: 'regular', depth: 0, turn: 0, back: 0 };
  /** The turning body (`RIG_DETAIL.turnBody`): the stick followed for the head, the chest and the hips (0 with `turnLead` off), and the trunk's share of the lean this solve. */
  private readonly steerFollowers = [0, 1, 2].map(() => new Follower(RIG_DETAIL.turnBody.follow));
  private readonly steerLead = { head: 0, chest: 0, hips: 0 };
  private leanIn = 0;
  private readonly leanScratch = { nose: new Vector3(), across: new Vector3(), trunk: new Vector3(), line: new Vector3(), axis: new Vector3(), base: new Vector3(), neck: new Vector3(), point: new Vector3() };
  /** Upright, the stages read from the drawn state (`stageBlend.ts`) and the key pose they blend (`stagePoses.ts`), this solve. */
  private readonly stages = new StageBlend();
  /** The stages' weights this solve (read only: for tests and the dev views). */
  get stageWeights(): Readonly<StageWeights> {
    return this.stages.weights;
  }
  /** The alarm the free arms show this solve, 0–1, past its deadband and smoothed (read only: for tests). */
  get alarmShown(): number {
    return this.alarm;
  }
  readonly pose: StandingPose = createStandingPose();
  /** Lying, the water stages read from the drawn state (`WaterStages`) and the lying key pose they blend, this solve. */
  private readonly water = new WaterStages();
  readonly lying: LyingPose = { ...LYING_POSES.paddle };
  /** The water stages' weights this solve (read only: for tests and the dev views). */
  get waterWeights(): Readonly<WaterWeights> {
    return this.water.weights;
  }
  /** How far the lying key pose is drawn this solve, 0–1 (prone 1 less a duck; handing over in the push and the lie-down). */
  lyingShare = 0;
  /** Lying, how the body moves with the stroke (`?bodyMoves=clips`; none for a surfer whose stroke isn't known), and how much of it is drawn. */
  private readonly paddleMoves = new PaddleMoves();
  private paddle?: PaddleBody;
  private paddleShare = 0;
  /** What the lying body does besides the stroke (`?bodyMoves=clips`, `LyingStill`), and how far it lies still this solve: 0 while the arms stroke. */
  private readonly lyingStill = new LyingStill();
  private readonly lyingNow: LyingInput = { clock: 0, strokes: false, height: 0, roll: 0, pitch: 0, sea: 180, slow: true, white: { time: Infinity, from: 0 } };
  private lie?: LyingBody;
  private still = 0;
  /** How far the stick leaves the rear hand to the tube's rail (`?bodyMoves=clips`). */
  private readonly grabs = new Follower(LYING.rate);
  /** Lying still, how far ahead of its shoulder each hand lies, and how far it is there (a steer's sweep takes it off). */
  private readonly restAhead = { left: new Follower(LYING.rate), right: new Follower(LYING.rate) };
  private readonly restOn = { left: new Follower(LYING.rate), right: new Follower(LYING.rate) };
  private readonly restShare = { left: 0, right: 0 } as Record<Side, number>;
  /** Getting up (`?bodyMoves=clips`, `GET_UP`): the push's start on the state's clock, the way up this solve (none past the hands' leaving), and each hand's place before, on the board. */
  private riseSince = Number.NaN;
  private rising?: GettingUp;
  /** How much of the trunk's line is a body's own, just up (`OWN.trunk`), 0 to 1. */
  private ownTrunk = 0;
  private readonly risingNow = {} as GettingUp;
  /** Getting up, the toes' way on the deck (the stance's). */
  private readonly risingToes = new Vector3();
  private readonly toesAt = new Vector3();
  private readonly handLies = new Quaternion();
  private readonly swingBy = new Quaternion();
  /** Paddling, the side each elbow is drawn on, on the board: getting up it turns from there. */
  private readonly laidElbow = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly riseHands = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  /** Where the wrists were last drawn planted, in the board's frame, and how much of it (`plantHands`). */
  private readonly plantedAt = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private plantShare = 0;
  /** How far the heels are up behind, lying (the last strokes before a wave), 0 to 1. */
  private readonly heelsUp = new Follower(6);
  /** Fallen, the stages read from the drawn state (`FallStages`: the reflexes, surfacing, the reel, the climb), this solve. */
  private readonly fall = new FallStages();
  /** The fall's stages' weights this solve (read only: for tests and the dev views). */
  get fallWeights(): Readonly<FallWeights> {
    return this.fall.weights;
  }
  /** Fallen: the trunk's turn toward upright this solve (treading water), the neck's line, and the head's centre. */
  private readonly treadTurn = new Quaternion();
  private readonly fallUp = new Vector3();
  private readonly headCentre = new Vector3();
  /** `?fallUp=on`: how far the fallen body is moved so that its head is where the physics' head is; it goes as the body climbs back on. */
  private readonly headShift = new Vector3();
  /** Reeling, how far through its pulls (each hand's cycle, 0–1), the hand that began, and the clock it was advanced to. */
  private reelPhase = 0;
  private reelFirst: Side = 'right';
  private reelClock = Number.NaN;
  /** The hand on the cord this solve, reeling (none: ''). */
  private reelGrip: Side | '' = '';
  /** The swimmer's strokes counted (its sight every few), both arms. */
  private crawlStrokes = 0;
  /** The last fallen solve held the board (a climb), and where its ankles were on the board; when the prone pose after it began. */
  private climbing = false;
  private readonly climbFeet = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private climbOnSince = Number.NaN;
  /**
   * How long the drawn climb-on takes, s: the physics' own climb (CLIMB_TIME; swim-back, 2026-10-29), its points carrying
   * the body from the water onto the deck, or the climb's `on` after a body that snapped to prone (`swim: 'old'`).
   */
  private climbOnTime: number = FALL_POSES.climb.on;
  /**
   * The two-body duck-dive (`DIVE_DRAWN`): when this dive's drawing began (−∞: met mid-dive), the last solve's clock and
   * whether it drew the dive, and whether the climb drawn now follows one; the drawn press and its clock.
   */
  private diveSince = Number.NaN;
  private diveClock = Number.NaN;
  private diveWas = false;
  /** Ducking, the last solve's clock (the elbows' bends carried on from it, `keepElbow`); none not ducking. */
  private diveElbowClock = Number.NaN;
  private climbFromDive = false;
  private drawnDuck = 0;
  private duckClock = Number.NaN;
  /** Lying, the trunk's points, the hands' and the ankles' targets as last drawn (the board's frame), whether set: the dive comes in from them. */
  private readonly diveFrom = [new Vector3(), new Vector3(), new Vector3()];
  private readonly diveHandFrom = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly diveFootFrom = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private diveFromSet = false;
  /** Ducking, the hands' targets as last drawn (the board's frame): the climb back on slides them back from there. */
  private readonly diveHands = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly diveScratch = { a: new Vector3(), b: new Vector3(), c: new Vector3(), d: new Vector3() };
  /** Ducking, each leg's kneel on the tail as drawn (`followKneel`), and at which clock. */
  private readonly kneelDrawn: Record<Side, number> = { left: 0, right: 0 };
  private readonly kneelClock: Record<Side, number> = { left: Number.NaN, right: Number.NaN };
  /** Where the chest faced at the last solve before the fall (the fallen facing turns from it), and whether one was. */
  private readonly fallFrom = new Vector3();
  private fallFromSet = false;
  private readonly fallScratch = { a: new Vector3(), b: new Vector3(), c: new Vector3(), d: new Vector3(), e: new Vector3() };
  /** The phase drawn last, when it began (none: long since, or unknown), and the last solve's clock. */
  private phaseName = '';
  private phaseSince = Number.NaN;
  /** This solve is the first of its phase. */
  private phaseFresh = false;
  /** When the landing began, s. */
  private landedSince = Number.NaN;
  private phaseClock = Number.NaN;
  /**
   * The pop-up's feet (`TAKE_OFF.touch`): each lying ankle's place on the board
   * at the last lying solve (where the reach lifts it from), and, swinging, the
   * foot's place it swings from (the board's frame) and when the swing began.
   */
  private readonly liftOff = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private liftOffClock = Number.NaN;
  /** How fast each lying ankle moves over the board, m/s: a foot steps off with it. */
  private readonly lieClock = { left: Number.NaN, right: Number.NaN } as Record<Side, number>;
  private readonly liftOffHips = new Vector3();
  private readonly liftOffRate = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly swingFrom = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private swingStart = Number.NaN;
  /** How far through its swing this solve (1: planted, or none), its time's share, and each lying foot's turn on the board, where it swings from. */
  private swingShare = 1;
  /** Where each foot stands on the deck, as solved, and whether it does (`markFeet`). */
  private readonly held: [HeldLeg, HeldLeg];
  private stands = false;
  /** By how much each foot was moved for it, and when. */
  private readonly heldBy: [Vector3, Vector3] = [new Vector3(), new Vector3()];
  private heldAt = Number.NaN;
  /** Each foot's own (`GET_UP.feet`: the rear one lands first; before, both together). */
  private readonly footSwing = { left: { share: 1, time: 1, lift: 0 }, right: { share: 1, time: 1, lift: 0 } } as Record<Side, { share: number; time: number; lift: number }>;
  /** Getting up as in the clips (`GET_UP`): the feet step under; each ankle's place on the board as it began. */
  private stepping = false;
  /** How those feet go: the clips' way, or a body's own (`OWN.feet`). */
  private stepFeet: { lift: { rear: number; front: number }; from: number; by: number } = GET_UP.feet;
  /** Just off the deck (`GET_UP.off`): how far the trunk, the head and the hands have gone over from the way up to the stand's own, and how far the hips and the legs, 0 to 1; 1 otherwise. */
  private goesOver = 1;
  /** Getting up on a body of its own, how far the front knee is held over its foot (`OWN.frontKnee`), the hips' part and the knee's, 0 to 1; and how far forward the hips came for it, m. */
  private readonly frontKnee = { hips: 0, knee: 0 };
  private hipsCame = 0;
  private readonly frontLeg = { hip: new Vector3(), knee: new Vector3(), ankle: new Vector3(), up: new Vector3() };
  private settles = 1;
  /** The body on the way up, on the board, as it was last solved (`keepWay`): its lines and facings, the hips' place, the neck's, the head's and the hands' turns. */
  private readonly way = {
    up: new Vector3(), chest: new Vector3(), facing: new Vector3(), hipsForward: new Vector3(), kneeFacing: new Vector3(), hips: new Vector3(),
    neck: new Quaternion(), head: new Quaternion(), left: new Quaternion(), right: new Quaternion(),
  };
  private readonly stepFrom = new Vector3();
  private readonly swungFrom = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly stepAt = new Vector3();
  private readonly liftOffFoot = { left: new Quaternion(), right: new Quaternion() } as Record<Side, Quaternion>;
  private readonly liftOffToe = { left: new Quaternion(), right: new Quaternion() } as Record<Side, Quaternion>;
  /** Pushing, each hand's target about its shoulder, on the board's turn, at the last push solve (where the landing's arms come from). */
  private readonly liftOffHand = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private liftOffHandClock = Number.NaN;
  /** Swinging, the stance's foot points this solve (the physics' own), before the swing moves them. */
  private readonly stancePoint = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly footTurn = new Quaternion();
  /** Stepping onto the deck (`liftToes`): the toes lying flat, and the foot and the toes as they are turned; where they point, their up, their place. */
  private readonly toeFlat = new Quaternion();
  private readonly footKept = new Quaternion();
  private readonly toeKept = new Quaternion();
  private readonly toeAhead = new Vector3();
  private readonly toeUp = new Vector3();
  private readonly toeAt = new Vector3();
  private readonly toeBend = new Quaternion();
  private readonly toeSpot = new Vector3();
  private readonly toeLocal = new Vector3();
  private readonly placeLocal = new Vector3();
  /** A planted hand (`layHand`), scratch: its line, across it to the thumb, its back, a place on it and another, and its roll. */
  private readonly palmAlong = new Vector3();
  private readonly palmAcross = new Vector3();
  private readonly palmBack = new Vector3();
  private readonly palmSpot = new Vector3();
  private readonly palmFrom = new Vector3();
  private readonly palmDeck = new Vector3();
  /** The places under it, as laid: how `long` from the wrist, how far `down` from it and how far `over` the deck, m. */
  private readonly palmParts: { long: number; down: number; over: number }[] = [];
  private readonly palmRoll = new Quaternion();
  /** A knee over the deck (`liftKnee`), scratch: the line from the hip to the ankle, the place on it beside the knee, and from there to the knee and out to its side. */
  private readonly kneeAxis = new Vector3();
  private readonly kneeMiddle = new Vector3();
  private readonly kneeDown = new Vector3();
  private readonly kneeOut = new Vector3();
  /** The push's start (`TAKE_OFF.press`): its phase's start read, the hips as they lay and the planted hands (the board's frame); scratch. */
  private pressSince = Number.NaN;
  private readonly pressHips = new Vector3();
  private readonly pressHands = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly pressAt = new Vector3();
  private readonly pressLine = new Vector3();
  private readonly pressUp = new Vector3();
  /** The press's chest drawn last, rad, and at which clock (its rate's limit). */
  private pressAngle = 0;
  private pressClock = Number.NaN;
  private readonly boardInverse = new Quaternion();
  private readonly sitNose = new Vector3();
  private readonly sitAt = new Vector3();
  private readonly sitThigh = new Vector3();
  private readonly sitShin = new Vector3();
  /** The knees about the hips on the board's levelled frame, followed (the relaxed hands frame them without the board's wobble). */
  private readonly kneeFollowers: Record<Side, Follower[]> = {
    left: [0, 1, 2].map(() => new Follower(RIG_DETAIL.trunkFollow.omega)),
    right: [0, 1, 2].map(() => new Follower(RIG_DETAIL.trunkFollow.omega)),
  };
  private readonly calmKnee = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly ankleFollowers: Record<Side, Follower[]> = {
    left: [0, 1, 2].map(() => new Follower(RIG_DETAIL.trunkFollow.ankles)),
    right: [0, 1, 2].map(() => new Follower(RIG_DETAIL.trunkFollow.ankles)),
  };
  private readonly kneeSquare = new Vector3();
  private readonly kneeDrive = new Vector3();
  private readonly kneeNose = new Vector3();
  private readonly kneeOff = new Vector3();
  private readonly relaxedAt = new Vector3();
  private readonly spreadAt = new Vector3();
  private readonly handNose = new Vector3();
  private readonly handToes = new Vector3();
  private readonly handScratch = new Vector3();
  private readonly leadAim = new Vector3();
  /** Each hand's reach down this solve, handed over at `reachHandover` (`followReach`), and at which clock. */
  private readonly reaching: Record<Side, number> = { left: 0, right: 0 };
  /** The upper body's own movements (`?bodyMoves=clips`): the parts' clocks, their pose this solve (none off the switch), and the solve's scratch. */
  private readonly bodyMoves = new BodyMoves();
  private clips: BodyPose | undefined;
  private readonly clipsLine = new Vector3();
  private readonly clipsChest = new Vector3();
  private readonly clipsHand = new Vector3();
  private readonly rideHand = new Vector3();
  private readonly aimAcross = new Vector3();
  private readonly rideSwing = { nose: 0, toes: 0 };
  /** Landing, where the upper body was last drawn, how fast it moved, and when (`keepUpperBody`). */
  private readonly drawnUpper = channelsOf(POSES.normal);
  /** How far the ride's own body leans toward the toes, degrees. */
  private rideAcross = 0;
  /** How far the board stands on its tail (`TOP`), followed: it lies down again in the turn a little before the body comes up. */
  private readonly steepFollower = new Follower(CLIPS.steep);
  /** How far the rear knee is turned up off the tail, rad (`liftRearKnee`). */
  private readonly kneeLifts = new Follower(DROP.knee.lifts);
  /** When that was last asked for, s. */
  private kneeLiftedAt = Number.NaN;
  /** How far the drawn hips trail the ride's own (`DrawnCues.behind`), and the ride's own. */
  private readonly behind = new Vector3();
  private readonly rideHips = new Vector3();
  /** What the board and the hips on it do, for the turn at the top (`LipTurn`). */
  private readonly board = { climb: 0, heading: 0, points: 0, nose: 0, lean: 0, out: 0, legs: 0, hang: 0, twist: 0 };
  private readonly slopeFollower = new Follower(CLIPS.slope.rate);
  private readonly heldNow: HeldInput = { stick: 0, crouch: 0, compress: 0 };
  /** The same in the picture before. */
  private readonly heldWas: HeldInput = { stick: 0, crouch: 0, compress: 0 };
  /** How far the drawn trunk is from upright, degrees. */
  private clipsOver = 0;
  private readonly clipsArmNow: ArmPose = { ...POSES.normal.rear };
  /** Each hand's own pose this solve, the two hands, and how much of each is its own (`drawHand`). */
  private readonly clipsHandNow: Record<Side, HandPose> = { left: { ...POSES.normal.front.hand }, right: { ...POSES.normal.rear.hand } };
  private readonly hands: Record<Side, SurferHand>;
  private readonly handShare: Record<Side, number> = { left: 0, right: 0 };
  private readonly handClock: Record<Side, number> = { left: Number.NaN, right: Number.NaN };
  private readonly handBend = new Vector3();
  private readonly handElbow = new Vector3();
  private readonly forearms: Record<Side, ArmClearance> = { left: new ArmClearance(), right: new ArmClearance() };
  /** Thigh, shin, thigh, shin. */
  private readonly legs: Bar[] = [CLIPS.clear.thigh, CLIPS.clear.shin, CLIPS.clear.thigh, CLIPS.clear.shin].map((least) => ({ from: new Vector3(), to: new Vector3(), least }));
  private readonly handWrist = new Vector3();
  private readonly clearAlong = new Vector3();
  private readonly deck = { up: new Vector3(), high: 0, over: 0 };
  private readonly clearPalm = new Vector3();
  private readonly clearFrom = new Vector3();
  private readonly pushes = { left: { was: new Vector3(), at: Number.NaN }, right: { was: new Vector3(), at: Number.NaN } };
  private readonly shoulderScratch = { root: new Vector3(), across: new Vector3(), back: new Vector3(), upper: new Vector3(), turn: new Quaternion() };
  private readonly clearLine = new Vector3();
  private readonly clearChest = new Vector3();
  /** The switch as last solved, and when it was turned in a ride (its row in the settings), s. */
  private switchWas: typeof RIG_SWITCHES.bodyMoves | null = null;
  private turnedAt = -Infinity;
  /** How much of each hand's fingers is bent toward the palm (`FINGERS_AT`), over the fingers of before, now and as the switch was turned, 0 to 1. */
  private readonly palmward: Record<Side, number> = { left: 0, right: 0 };
  private readonly palmwardWas: Record<Side, number> = { left: 0, right: 0 };
  /** How many pictures of this landing have been drawn so. */
  private drawnCount = 0;
  private readonly drawnSpeed = channelsOf(POSES.normal).map(() => 0);
  private drawnClock = Number.NaN;
  /** Snap's hand on its way to the water (`snapHands`), 0–1. */
  private readonly snapReach: Record<Side, number> = { left: 0, right: 0 };
  /** Standing, how far into Snap the drawn state reads this solve (`snapShare`; 0 with `snapArms: 'old'`). */
  private snapBack = 0;
  /** Each hand this solve: the physics' point, or toward the water in Snap's loaded bottom turn (`snapArms`). */
  private readonly drawnHand: Record<Side, Vector3> = { left: new Vector3(), right: new Vector3() };
  private reachClock = Number.NaN;
  /** The body's line this solve, before the hinge: the physics' trunk, followed; and less its pitch along the board (the standing lift's). */
  private readonly bodyUp = new Vector3();
  private readonly liftUp = new Vector3();
  private readonly bodyNose = new Vector3();
  private readonly leadLevel = new Vector3();
  /** The skeleton's trunk at rest: the hips bone to the spine's base, the spine's base to the neck, the neck to the head, m. */
  private readonly spineBase: number;
  private readonly trunkLength: number;
  private readonly neckLength: number;
  private readonly unhinged = { up: new Vector3(), hipsForward: new Vector3(), facing: new Vector3(), hips: new Vector3(), chestUp: new Vector3(), mass: new Vector3() };
  private readonly mass = {
    sum: new Vector3(), point: new Vector3(), body: new Vector3(), spine: new Vector3(), neck: new Vector3(), hip: new Vector3(), modelHip: new Vector3(), knee: new Vector3(), ankle: new Vector3(), pole: new Vector3(),
  };
  /** Where the knees bend toward standing: the chest's facing before the trunk hinges. */
  private readonly kneeFacing = new Vector3();
  private readonly levelForward = new Vector3();
  /** This solve's ankle targets and knee poles, for the hinge's model (they do not change as the trunk hinges). */
  private readonly legAim = {
    ankle: { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>,
    pole: { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>,
  };
  /** Standing, the free hands' swing (step 4). */
  private readonly swing: ArmSwing;
  /** The chest's breathing (step 4), and turning scratch. */
  private readonly breathing = new Breathing();
  /** `?duckDrawn=trail`: the duck-dive's own shape on the board (`diveTrail.ts`), and whether this solve draws it. */
  private readonly trail = new DiveTrail();
  private trailing = false;
  /** The trunk's own turns as it paddled, degrees. */
  private readonly laidChest = { lifted: 0, up: 0, roll: 0, hips: 0, reach: 0 };
  private readonly turnWorld = new Quaternion();
  private readonly turnBy = new Quaternion();
  private readonly turnParent = new Quaternion();
  private readonly aimFrom = new Vector3();
  private readonly aimTo = new Vector3();
  private readonly handHint = new Vector3();
  private readonly legAnkle = new Vector3();
  // Scratch, one per role so helpers never share one.
  private readonly up = new Vector3();
  private readonly forward = new Vector3();
  private readonly left = new Vector3();
  private readonly boardUp = new Vector3();
  /** Between the feet (`offDeck`). */
  private readonly feetMiddle = new Vector3();
  /** The board's nose on the level (`levelHeading`). */
  private readonly boardNose = new Vector3(0, 0, 1);
  private readonly boardForward = new Vector3();
  private readonly chestUp = new Vector3();
  private readonly hipsForward = new Vector3();
  private readonly target = new Vector3();
  private readonly hipsAt = new Vector3();
  private readonly bendAxis = new Vector3();
  private readonly pivot = new Vector3();
  private readonly strokeOffset = new Vector3();
  private readonly pole2 = new Vector3();
  private readonly headHint = new Vector3();
  private readonly chestBase = new Vector3();
  private readonly pole = new Vector3();
  private readonly direction = new Vector3();
  private readonly hint = new Vector3();
  private readonly footDirection = new Vector3();
  private readonly scratch = new Vector3();
  private readonly nose = new Vector3();
  private readonly bend = new Vector3();
  private readonly middle = new Vector3();
  private readonly turn = new Quaternion();
  private readonly curl = new Quaternion();
  private readonly xAxis = new Vector3(1, 0, 0);

  constructor(private readonly bones: ReadonlyMap<string, Bone>) {
    const missing = REQUIRED_BONES.filter((name) => !bones.has(name));
    if (missing.length) throw new Error(`The surfer's skeleton lacks ${missing.join(', ')}`);
    this.held = SIDES.map((side) => ({ up: bones.get(BONES.upLeg[side])!, leg: bones.get(BONES.leg[side])!, foot: bones.get(BONES.foot[side])!, ankle: new Vector3(), turn: new Quaternion() })) as unknown as [HeldLeg, HeldLeg];
    bones.get(BONES.hips)!.updateMatrixWorld(true);
    const world = (name: string) => bones.get(name)!.getWorldPosition(new Vector3());
    const capture = (name: string, toward: Vector3 | string, hintWorld: Vector3) => {
      const bone = bones.get(name)!;
      const inverse = bone.getWorldQuaternion(new Quaternion()).invert();
      const axis = typeof toward === 'string' ? world(toward).sub(world(name)) : toward.clone();
      this.rest.set(name, { bone, axis: axis.applyQuaternion(inverse).normalize(), hint: hintWorld.clone().applyQuaternion(inverse) });
    };
    capture(BONES.hips, BONES.spine[0], REST_FORWARD);
    capture(BONES.spine[0], BONES.spine[1], REST_FORWARD);
    capture(BONES.spine[1], BONES.spine[2], REST_FORWARD);
    capture(BONES.spine[2], BONES.neck, REST_FORWARD);
    capture(BONES.neck, BONES.head, REST_FORWARD);
    // `?backShape=human`: each against the whole trunk's line instead, so that along one line they stand in the surfer's own curve.
    const trunkLine = world(BONES.neck).sub(world(BONES.spine[0]));
    this.backRests = [BONES.hips, ...BONES.spine].map((name) => {
      const straight = this.rest.get(name)!;
      capture(name, trunkLine, REST_FORWARD);
      const own = this.rest.get(name)!;
      this.rest.set(name, straight);
      return { name, straight, own };
    });
    const across = world(BONES.upLeg.left).sub(world(BONES.upLeg.right)).normalize();
    this.bodyAxes = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across, REST_UP, across.clone().cross(REST_UP).normalize()));
    this.neckRests = [BONES.spine[2], BONES.neck, BONES.head].map((name) => bones.get(name)!.getWorldQuaternion(new Quaternion()).invert().multiply(this.bodyAxes)) as [Quaternion, Quaternion, Quaternion];
    const ownHips = bones.get(BONES.hips)!.getWorldQuaternion(new Quaternion()).invert();
    const thighOf = (side: Side) => world(BONES.leg[side]).sub(world(BONES.upLeg[side])).normalize().applyQuaternion(ownHips);
    this.thighRest = { left: thighOf('left'), right: thighOf('right') };
    capture(BONES.head, REST_UP, REST_FORWARD);
    for (const side of SIDES) {
      capture(BONES.upLeg[side], BONES.leg[side], REST_FORWARD);
      capture(BONES.leg[side], BONES.foot[side], REST_FORWARD);
      capture(BONES.foot[side], BONES.toe[side], REST_UP);
      capture(BONES.shoulder[side], BONES.arm[side], REST_UP);
      capture(BONES.toe[side], REST_FORWARD, REST_UP);
      for (const name of [BONES.shoulder[side], BONES.toe[side]]) this.localRests.set(bones.get(name)!, bones.get(name)!.quaternion.clone());
      // Elbows point backward at rest.
      capture(BONES.arm[side], BONES.foreArm[side], REST_BACK);
      capture(BONES.foreArm[side], BONES.hand[side], REST_BACK);
      capture(BONES.hand[side], BONES.fingers[side][MIDDLE_FINGER][0], REST_UP);
      for (const finger of BONES.fingers[side]) {
        for (const name of finger) {
          const bone = bones.get(name);
          if (bone) this.fingerRests.set(bone, bone.quaternion.clone());
        }
      }
    }
    const twists = (of: Record<Side, string>) => Object.fromEntries(SIDES.map((side) => { const { bone, axis, hint } = this.rest.get(of[side])!; return [side, new ArmTwist(bone, axis, hint)]; })) as Record<Side, ArmTwist>;
    this.armTwist = twists(BONES.arm);
    this.foreTwist = twists(BONES.foreArm);
    this.handTwist = twists(BONES.hand);
    this.hands = { left: new SurferHand(bones, 'left'), right: new SurferHand(bones, 'right') };
    this.upperLeg = world(BONES.leg.left).distanceTo(world(BONES.upLeg.left));
    this.lowerLeg = world(BONES.foot.left).distanceTo(world(BONES.leg.left));
    this.upperArm = world(BONES.foreArm.left).distanceTo(world(BONES.arm.left));
    this.lowerArm = world(BONES.hand.left).distanceTo(world(BONES.foreArm.left));
    this.legLength = this.upperLeg + this.lowerLeg;
    const hips = world(BONES.hips);
    const hip = world(BONES.upLeg.left);
    this.hipDrop = hips.y - hip.y;
    this.hipHalfWidth = Math.hypot(hip.x - hips.x, hip.z - hips.z);
    this.armLength = this.upperArm + this.lowerArm;
    this.handLength = world(BONES.fingers.left[MIDDLE_FINGER][0]).distanceTo(world(BONES.hand.left));
    const ankle = world(BONES.foot.left);
    const ball = world(BONES.toe.left);
    this.soleHeight = ankle.y;
    this.spineBase = world(BONES.spine[0]).distanceTo(hips);
    this.trunkLength = world(BONES.neck).distanceTo(world(BONES.spine[0]));
    this.swing = new ArmSwing(armPendulum(this.upperArm, this.lowerArm, 0.74 * this.lowerArm), Math.PI);
    this.neckLength = world(BONES.head).distanceTo(world(BONES.neck));
    this.footDrop = ankle.y - ball.y;
    this.footRun = Math.hypot(ball.x - ankle.x, ball.z - ankle.z);
    this.heelToMidfoot = this.footRun / 2;
  }

  /** The crawl's phase, in strokes, and the clock it was advanced to. */
  private crawlPhase = 0;
  private crawlClock = Number.NaN;

  /**
   * Poses the skeleton from `state`. `cues`: what the motion filter read from
   * the physics' own points before it moved them (`PosedBody`); without them
   * the rig reads the points it is given.
   */
  solve(state: RiderVisualState, cues?: DrawnCues): void {
    this.advanceCrawl(state);
    this.followDuck(state);
    const { up, forward, left, boardUp, boardForward, chestUp, hipsForward, target, pole } = this;
    const p = state.points;
    if (cues) this.behind.copy(cues.behind);
    else this.behind.set(0, 0, 0);
    this.carried = cues?.carried ?? false;
    boardUp.set(0, 1, 0).applyQuaternion(state.boardQuaternion);
    levelHeading(state.boardQuaternion, RIG_SWITCHES.bodyMoves === 'clips', this.boardNose);
    boardForward.set(0, 0, 1).applyQuaternion(state.boardQuaternion);
    const upright = state.phase === 'standing' || state.phase === 'landing';
    const lying = state.phase === 'prone' || state.phase === 'push' || state.phase === 'recover';
    const fallen = state.phase === 'fallen';
    const phaseTime = this.trackPhase(state);
    this.ownBack = RIG_SWITCHES.backShape === 'human';
    this.collarsBack();
    // Fallen, the reflexes and the recovery's stages (the animation-realism plan's phase 4); back on the board after a
    // climb, the prone pose comes in over the climb's `on` (it snapped to prone).
    const fw = fallen ? this.fall.update(state) : undefined;
    // With muscles the parts bend and guard themselves: the drawn reflexes rest, the limbs go where the parts are.
    const ownLimbs = fallen && RIG_SWITCHES.fallBody === 'muscles';
    if (fw && ownLimbs) fw.guard = fw.bend = fw.cause = fw.curl = fw.air = fw.surfacing = 0;
    if (!fallen) this.fall.reset();
    const crawl = this.followCrawl(state, fallen);
    this.reelGrip = '';
    // The two-body duck-dive (`DIVE_DRAWN`): its drawing's share, coming in; once it is over and the body climbs back on,
    // that climb is drawn as one from the water (another player's too: the climbing bit is local).
    const diving = state.phase === 'prone' && state.swim.ducking;
    const dive = this.diveShare(state, diving);
    // `?duckDrawn=trail`: the arms, thrown from the stroke onto the rails, take a little longer than the press.
    const arms = divesTrailing(state) && diving ? minimumJerk((state.clock - this.diveSince) / DIVE_TRAIL.arms) : dive;
    const fromDive = state.phase === 'prone' && !diving && this.diveWas;
    const climbingOn = state.phase === 'prone' && state.swim.climbing;
    // The first picture of a climb may come a step or more after it began: asked for the very moment, that climb had no way over and the legs were laid at once.
    const climbs = this.climbing || climbingOn, late = climbs && this.phaseFresh;
    if (state.phase === 'prone' && ((climbs && (phaseTime === 0 || late)) || fromDive)) {
      this.climbOnSince = late ? this.phaseSince : state.clock;
      this.climbOnTime = climbingOn || fromDive ? CLIMB_TIME : FALL_POSES.climb.on;
      this.climbFromDive = fromDive;
    } else if (state.phase !== 'prone') this.climbOnSince = Number.NaN;
    const climbOn = state.phase === 'prone' && state.clock - this.climbOnSince < this.climbOnTime ? (state.clock - this.climbOnSince) / this.climbOnTime : 1;
    // Lying, the water stages and their key pose (the animation-realism plan's phase 3), and the pop-up's drawn places.
    if (lying) lyingPose(this.water.update(state), this.lying);
    else this.water.reset();
    // `?duckDrawn=trail`: the dive's own shape (`diveTrail.ts`).
    this.trailing = divesTrailing(state);
    const climbsBack = this.trailing && state.phase === 'prone' && !diving && this.climbFromDive && climbOn < 1;
    // Ducking, the trunk's points come in from where the lying body was drawn.
    if (diving && dive < 1) this.trunkIntoDive(state, dive);
    if (RIG_SWITCHES.duckDrawn === 'trail') this.trail.trunk(state, this.trailing && diving, this.trailing && diving && this.drawnDuck > 0.5, this.armLength);
    this.rising = this.wayUp(state);
    this.goesOver = upright && !this.rising ? this.handsOff(state) : 1;
    this.settles = upright && !this.rising ? this.handsOff(state, GET_UP.off.body) : 1;
    this.ownTrunk = upright && state.ownRise ? 1 - smooth((ownTimes(state).off - OWN.trunk.from) / (OWN.trunk.by - OWN.trunk.from)) : 0;
    this.frontKnee.hips = this.frontKnee.knee = 0;
    if (upright && state.ownRise) ownFrontKnee(state, this.frontKnee);
    this.hipsCame = 0;
    this.lyingShare = lying ? (diving ? 1 - dive : this.lyingPoseShare(state, phaseTime)) * smooth(climbOn) : 0;
    const sit = state.phase === 'prone' || state.phase === 'push' ? this.water.weights.sit : 0;
    this.paddle = this.lie = undefined;
    if (RIG_SWITCHES.bodyMoves === 'clips' && (state.phase === 'prone' || state.phase === 'push') && !diving && Number.isFinite(state.stroke.left)) {
      this.lie = this.lieOn(state);
      this.paddle = this.paddleMoves.update(state.stroke, state.clock, 1 - this.lie.brace);
      this.paddleShare = this.lyingShare * (1 - sit);
      this.still = 1 - this.paddle.share;
      if (this.trailing) {
        const { paddle, lie, laidChest } = this;
        laidChest.lifted = paddle.prop + 0.5 * (paddle.lift + this.chestStill());
        laidChest.up = paddle.prop + paddle.lift + this.chestStill();
        laidChest.roll = paddle.roll + this.still * lie.roll;
        laidChest.hips = paddle.hips + this.still * lie.hips;
        laidChest.reach = paddle.reach;
      }
    } else {
      this.paddleMoves.reset();
      this.lyingStill.reset();
    }
    // `?duckDrawn=trail`: into the dive, the paddling's lift and roll of the trunk go as the dive comes, not at once.
    const leaves = this.trailing && diving && dive < 1 && this.diveFromSet ? this.laidChest : undefined;
    if (lying) this.placeLying(state, phaseTime);
    if (this.rising) this.placeRising(state, this.rising);
    if (upright) this.swingFeet(state);

    // 1. The body's frame: up along the spine, forward where the chest faces.
    up.subVectors(p[POINT.torso], p[POINT.pelvis]);
    if (up.lengthSq() < 1e-10) up.copy(boardUp);
    up.normalize();
    // Pushing, the chest pushed up by the arms (`TAKE_OFF.press`), handing over to the physics' trunk past the straight arms.
    let pressed = Number.NaN;
    let handover = 0;
    const rising = this.rising;
    if (rising) {
      // The chest as high as the arms push it from the planted hands, all the way until they leave (`GET_UP`).
      this.pressUp.copy(up);
      pressed = this.followPress(state, this.chestOverHands(state, rising, p[POINT.pelvis])) / DEG;
      this.overDeck(rising.arch * pressed + rising.round, up);
    } else if (state.phase === 'push') {
      const s = Math.min(1, phaseTime / PUSH_TIME);
      const { press } = TAKE_OFF;
      this.pressUp.copy(up);
      // No faster than a brisk trunk bend (`TAKE_OFF.press.rate`), from the last solve's: rising with the elbows and
      // falling back as the hips come over the hands it swung 30° in 0.07 s. A fresh push takes it as it is.
      pressed = this.followPress(state, this.pressChest(state, s), this.phaseFresh) / DEG;
      handover = smooth((s - press.handover) / (1 - press.handover));
      turnToward(this.overDeck(press.arch * pressed, this.direction), this.pressUp, handover, up);
    }
    // Lying, the lower back along the deck (the lying key pose's); sitting, upright over the hips.
    if (this.lyingShare > 0) {
      const lifted = this.paddle ? this.paddleShare * (this.paddle.prop + 0.5 * (this.paddle.lift + this.chestStill())) : leaves ? this.lyingShare * leaves.lifted : 0;
      turnToward(up, this.overDeck(this.lyingLine('back') + lifted, this.direction), this.lyingShare, up);
    }
    if (sit > 0) turnToward(up, this.sitUp(SIT.lean, this.direction), sit, up);
    if (upright) {
      // Hips open along the feet: the chest faces left × up (regular faces the −x rail). Swinging the feet onto the deck
      // (the pop-up's reach), turning from lying (facing the deck) to the stance's as the swing goes: the swung feet's
      // own line turns 90° in a tenth of a second as the front foot passes the rear one.
      this.scratch.subVectors(p[POINT.leftFoot], p[POINT.rightFoot]);
      forward.crossVectors(this.scratch, up);
      if (rising || this.settles < 1) {
        // The trunk passes level over the hands, where the feet's line lies along it: the toes' way on the deck, whatever the trunk does.
        const feet = this.swingShare < 1 ? this.stancePoint : { left: p[POINT.leftFoot], right: p[POINT.rightFoot] };
        this.perpendicular(this.risingToes.subVectors(feet.left, feet.right).cross(boardUp), boardUp);
      }
      if (rising) {
        turnToward(this.perpendicular(this.scratch.copy(boardUp).negate(), up), this.perpendicular(forward.copy(this.risingToes), up), this.swingShare, forward);
      } else if (this.swingShare < 1) {
        const stance = this.perpendicular(this.scratch.subVectors(this.stancePoint.left, this.stancePoint.right).cross(up), up);
        turnToward(this.perpendicular(forward.copy(boardUp).negate(), up), stance, this.swingShare, forward);
      }
    } else if (lying) {
      forward.copy(boardUp).negate();
      // Sitting, the chest faces the nose.
      if (sit > 0) turnToward(forward, this.sitUp(SIT.lean + 90, this.direction), sit, forward);
      // Ducking, the chest turned with the spine about the board's across: facing the deck along it, the tail as the head
      // goes down to the deck (the deck's down square to a spine that dives at it vanished, and the arms' sides with it);
      // climbing back on after, handed back to the deck's down as the lying pose comes in.
      const turned = diving ? dive : this.climbFromDive && climbOn < 1 ? 1 - smooth(climbOn) : 0;
      if (turned > 0 && this.trailing) turnToward(this.perpendicular(forward, up), this.trail.facing(state, up, this.diveScratch.d), turned, forward);
      else if (turned > 0) this.diveFacing(state, up, turned, forward);
    } else {
      // Fallen: the heading square to the spine, as far as the spine rises, and the water's down square to it. Upright
      // the heading leads, lying flat or diving the down: a swimmer faces the water (step 8: the heading alone vanished
      // as the spine lay along it, and the swimmer faced wherever its spine leaned, on its side or up). Rising in the
      // heading's plane the two agree, so neither cancels the other.
      if (ownLimbs) partsFrame(state, up, forward);
      else fallenFrame(state, up, forward);
      // The fall's start: from where the rider's chest faced (`FALL_POSES.turn`).
      if (fw && this.fallFromSet && fw.since < FALL_POSES.turn) {
        const from = this.perpendicular(this.fallScratch.a.copy(this.fallFrom), up);
        turnToward(from, forward, smooth(fw.since / FALL_POSES.turn), forward);
      }
      // Tumbling, the facing followed (the heading's share of it comes and goes with the spine's rise, kinked level: the
      // limbs drawn about it swung in a frame); then, treading water (up, reeling, holding the board), the trunk turned
      // toward upright over its pelvis, facing the cord or the board.
      if (fw) this.followFacing(state, up, forward);
      if (fw) this.treadTrunk(state, fw, up, forward);
    }
    this.perpendicular(forward, up);
    left.crossVectors(up, forward).normalize();
    this.bodyUp.copy(up);
    if (upright) {
      stanceBlend(state, this.blend);
      // The feet swinging to their places (`swingFeet`) pass each other: the stance is the places'.
      if (RIG_SWITCHES.bodyMoves === 'clips' && this.swingShare < 1) this.blend.stance = this.stancePoint.left.dot(this.boardForward) >= this.stancePoint.right.dot(this.boardForward) ? 'regular' : 'goofy';
      this.clips = this.moveUpperBody(state);
      this.followSteer(state);
      stagePose(this.stages.update(state, this.blend), this.pose);
      // A board standing on its tail has the body low and behind the feet as the tube's crouch does: no hand on the rail there.
      if (this.clips) this.pose.grab.share *= 1 - Math.max(this.bodyMoves.offTop, this.bodyMoves.atLip);
      // Nor in a turn: low with the stick out right after the stand the stages read a tube, and the hand went for the rail and back in 0.25 s.
      if (this.clips) this.pose.grab.share *= this.grabs.follow(1 - smooth(2 * Math.abs(state.held.stick)), state.clock);
    } else {
      this.stages.reset();
      this.clips = undefined;
      this.followSteer(state);
    }
    if (state.phase === 'standing' && this.pose.grab.share > 0) this.grabRail(state);
    // Where the key pose has the hips and the chest face (toward the nose, or past the toes toward the tail), then the
    // anticipation cascade: each turned into the turn ahead of the board by its lead (the head's is the look's).
    // Each followed (`cascade.chestFollow`, `hipsFollow`): the hips after the chest after the head (whose gaze follows).
    let chest = upright ? this.pose.chest : 0;
    let hips = upright ? this.pose.hips : 0;
    if (state.phase === 'standing') {
      const { cascade } = RIG_DETAIL;
      const most = cascade.twistMost;
      const blend = state.standingBlend;
      const toNose = (this.blend.stance === 'regular' ? 1 : -1) * (180 / Math.PI);
      const chestTurn = Math.max(-most, Math.min(most, toNose * blend * (cascade.chest * state.yawRate + state.twist)));
      // The new surfer (`RIG_SWITCHES.twistHips`): its twist is the pelvis's too, so the hips turn by all of it.
      const hipsTwist = RIG_SWITCHES.twistHips === 'whole' ? 1 : cascade.hipsTwist;
      const hipsTurn = Math.max(-most, Math.min(most, toNose * blend * (cascade.hips * state.yawRate + hipsTwist * state.twist)));
      chest += chestTurn;
      hips += hipsTurn;
      // The neck's reach from where the chest is turning to, followed as the gaze is (its yaw-rate lead carries what
      // is left of the board's wobble in the yaw rate).
      this.turnTowardNose(this.chestAim.copy(forward), this.aimFollower.follow(chest, state.clock));
      chest = this.chestFollower.follow(chest, state.clock);
      hips = this.hipsFollower.follow(hips, state.clock);
      const chestTurned = this.chestTurned.follow(chestTurn, state.clock);
      const hipsTurned = this.hipsTurned.follow(hipsTurn, state.clock);
      // The stick's lead (`turnLead`): the chest and the hips into the turn before the board, after the head.
      if (this.steerLead.chest !== 0 || this.steerLead.hips !== 0) {
        // Ahead of the turn the board's yaw rate already gives, not on top of it (`leadPast`).
        const way = (this.blend.stance === 'regular' ? 1 : -1) * blend;
        const chestLead = leadPast(chestTurned, way * this.steerLead.chest * RIG_DETAIL.turnBody.chest);
        chest += chestLead;
        hips += leadPast(hipsTurned, way * this.steerLead.hips * RIG_DETAIL.turnBody.hips);
        this.turnTowardNose(this.chestAim, chestLead);
      }
    } else {
      this.chestFollower.seed(chest, state.clock);
      this.aimFollower.seed(chest, state.clock);
      this.hipsFollower.seed(hips, state.clock);
      this.chestTurned.seed(0, state.clock);
      this.hipsTurned.seed(0, state.clock);
    }
    const landing = state.phase !== 'standing';
    this.turnTowardNose(hipsForward.copy(forward), hips, landing);
    this.turnTowardNose(this.facing.copy(forward), chest, landing);
    if (rising && upright) {
      // The hands on both rails, the chest still faces the deck; the hips have begun to turn with the swinging legs.
      this.perpendicular(this.facing.copy(boardUp).negate(), up);
      this.turnTowardNose(this.kneeFacing.copy(this.risingToes), hips, true, boardUp);
      turnToward(this.scratch.copy(this.facing), this.perpendicular(this.hint.copy(this.risingToes), up), 0.5 * this.swingShare, hipsForward);
    }
    if (state.phase !== 'standing') this.chestAim.copy(this.facing);
    // Swimming, the body rolls about its spine toward each pulling arm (step 8); the head keeps the unrolled facing,
    // turning with the roll only to breathe.
    this.swimFacing.copy(this.facing);
    this.headRoll = 0;
    if (crawl > 0) {
      const { roll, head } = this.crawlRoll(state);
      this.headRoll = head * crawl;
      this.facing.applyAxisAngle(up, roll * crawl);
      hipsForward.applyAxisAngle(up, roll * crawl * RIG_DETAIL.crawlRoll.hips);
    }
    // Paddling, the shoulders roll with the arms, the hips after them: the pulling side down.
    if (leaves) {
      this.facing.applyAxisAngle(up, -this.lyingShare * leaves.roll * DEG);
      hipsForward.applyAxisAngle(up, -this.lyingShare * leaves.hips * DEG);
    }
    if (this.paddle) {
      // Lying still, the board rolls under them; stroking, the board's roll is the stroke's own.
      this.facing.applyAxisAngle(up, -this.paddleShare * (this.paddle.roll + this.still * (this.lie?.roll ?? 0)) * DEG);
      hipsForward.applyAxisAngle(up, -this.paddleShare * (this.paddle.hips + this.still * (this.lie?.hips ?? 0)) * DEG);
    }
    // Sitting, the chest turns a share of the head's scan.
    const scan = sit > 0 ? sitScan(this.water.sitTime(state.clock)) * DEG : 0;
    if (sit > 0) this.facing.applyAxisAngle(up, sit * SIT.scan.chest * scan);

    // 2. The hips at the pelvis point (standing, raised to the model's extended legs), brought down if the legs cannot reach the feet.
    // Raised and lowered along the trunk's line less its pitch along the board, so the hips keep the physics' place
    // along the stance (the weight): along a trunk pitched toward the nose the lift had carried them 0.06 forward.
    // The hands just off the deck: how far everything has gone over from there to the stand's own.
    const off = this.goesOver;
    const lift = rising ? this.liftUp.copy(boardUp) : this.liftUp.copy(up).addScaledVector(boardForward, -up.dot(boardForward));
    if (lift.lengthSq() < 1e-8) lift.copy(up);
    lift.normalize();
    // Just up on a body of its own the trunk is flat, and passes level: that part of its line points down, then sideways, then up.
    if (this.ownTrunk > 0) turnToward(lift, this.scratch.copy(boardUp), this.ownTrunk, lift);
    const hipsAt = this.hipsAt.copy(p[POINT.pelvis]);
    // Sitting, the hips on the deck over the prone body's mass.
    if (sit > 0) hipsAt.lerp(this.sitHips(state, this.sitAt), sit);
    // `?fallUp=on`, climbing back on: the last of the fallen body's move (`headShift`).
    if (climbOn < 1 && RIG_SWITCHES.fallUp) hipsAt.addScaledVector(this.headShift, 1 - smooth(climbOn));
    else if (!fallen) this.headShift.setScalar(0);
    // Getting up, on their own way over the hands (`placeRising`).
    if (upright && !rising) {
      // The lift is for a body over its feet: round at the top, and in the long turn back, the hips hang out past them, and stay the ride's own.
      const over = this.clips ? 1 - this.bodyMoves.ownHips : 1;
      // It is over in 0.4 s: the hips trail the ride's by no more than its board's wobble there.
      const trail = this.behind.length();
      if (over < 1 && trail > 1e-6) hipsAt.addScaledVector(this.behind, (1 - over) * (1 - softCap(trail, CLIPS.trail, 0.02) / trail));
      hipsAt.addScaledVector(lift, over * (state.uprightBlend * this.standingLift(state) - (state.phase === 'standing' ? state.standingBlend * this.pose.sink * (1 - this.frontKnee.hips) : 0)));
      this.weighBack(state, hipsAt);
    }
    if (!(rising && upright)) this.kneeFacing.copy(this.facing);
    if (this.clips) {
      this.rideAcross = this.swingOf(up, WORLD_UP, this.rideSwing).toes;
      this.faced(this.clips.hips + this.deepShare(this.clips.rear) * DEEP.hips, up, this.kneeFacing);
    }
    if (this.clips) this.clipsTrunk(this.clips, p[POINT.pelvis].distanceTo(this.feetMiddle.addVectors(p[POINT.leftFoot], p[POINT.rightFoot]).multiplyScalar(0.5)), hipsAt);
    if (rising) this.keepWay(state, this.overDeck(pressed, this.direction), hipsAt);
    else if (this.settles < 1) this.handOver(state, hipsAt);
    if (this.frontKnee.hips > 0) this.hipsToFrontKnee(state, hipsAt);
    this.placeHips(hipsAt);
    // In the long turn back they push out from the feet till the longer leg is long (`legsOut`).
    if (upright && this.clips && this.bodyMoves.stretch.body > 0) {
      let longest = 0;
      for (const side of SIDES) {
        this.ankleTarget(state, side, target);
        longest = Math.max(longest, this.bones.get(BONES.upLeg[side])!.getWorldPosition(this.scratch).distanceTo(target));
      }
      const by = this.bodyMoves.stretch.body * legsOut(longest / this.legLength) * this.legLength;
      if (by > 0) this.placeHips(hipsAt.addScaledVector(this.scratch.subVectors(hipsAt, this.feetMiddle).normalize(), by));
    }
    if (upright) {
      let drop = 0;
      for (const side of SIDES) {
        this.ankleTarget(state, side, target);
        const hip = this.bones.get(BONES.upLeg[side])!.getWorldPosition(this.scratch);
        // Getting up as in the clips, a foot in the air comes along behind the hips (`trailFoot`); only one that lands holds them.
        const holds = this.stepping ? smooth((this.footSwing[side].share - 0.7) / 0.3) : 1;
        if (holds > 0) drop = Math.max(drop, holds * this.dropToReach(hip, target, RIG_DETAIL.legReach * this.legLength, lift));
      }
      if (drop > 0) this.placeHips(this.carried ? this.towardFeet(state, hipsAt) : hipsAt.addScaledVector(lift, -drop));
    }
    const hinged = this.hingeAngle;
    this.hingeAngle = 0;
    // The upright body's own shape (the hinge, the relaxed arms) eases in from the landing (the animation-realism plan's
    // phase 3: the trunk hinges in the landing too), and is whole standing after it.
    const body = this.bodyBlend(state);
    if (upright && body > 0 && !this.clips && !rising) this.hinge(state, hinged, body);
    else {
      this.hingeClock = state.clock;
      this.hingeFollower.seed(0, state.clock);
    }

    // 3. Spine, neck and head: the chest turns toward the nose, the head looks where the board goes.
    chestUp.subVectors(p[POINT.head], p[POINT.torso]);
    if (chestUp.lengthSq() < 1e-10) chestUp.copy(up);
    chestUp.normalize();
    if (Number.isFinite(pressed)) turnToward(this.overDeck(pressed, this.direction), chestUp, handover, chestUp);
    // Fallen, the chest turned with the trunk toward upright (treading water), and curled forward tumbling.
    if (fw) this.fallenChest(fw, chestUp, left);
    // Lying, the chest lifted only as far as the lying key pose's (paddling's low chest, the catch's cobra); sitting, upright.
    if (this.lyingShare > 0) turnToward(chestUp, this.overDeck(this.lyingLine('chest'), this.direction), this.lyingShare, chestUp);
    if (sit > 0) turnToward(chestUp, this.sitUp(SIT.lean + SIT.chest, this.direction), sit, chestUp);
    // Paddling, the chest lifts with the pull, and bends to the side so that the reaching arm's shoulder goes ahead.
    if (leaves) {
      chestUp.applyAxisAngle(left, -this.lyingShare * leaves.up * DEG);
      chestUp.applyAxisAngle(this.facing, this.lyingShare * leaves.reach * DEG);
    }
    if (this.paddle) {
      chestUp.applyAxisAngle(left, -this.paddleShare * (this.paddle.prop + this.paddle.lift + this.chestStill()) * DEG);
      chestUp.applyAxisAngle(this.facing, this.paddleShare * this.paddle.reach * DEG);
    }
    if (this.hingeAngle) chestUp.applyAxisAngle(left, this.hingeAngle);
    // The lead shoulder dropped: the spine bent toward the lead (the nose's) side, about where the chest faces, as far
    // as shows the key pose's drop against the level.
    if (this.clips) chestUp.copy(this.clipsChest);
    if (off < 1) turnToward(this.offWay(state, 'chest', this.direction), this.scratch.copy(chestUp), off, chestUp);
    else if (!this.clips && state.phase === 'standing') this.shoulderBend(state, chestUp);
    this.chestLine.copy(state.phase === 'standing' ? chestUp : this.up);
    if (state.phase !== 'standing' || this.clips) {
      this.dropFollower.seed(0, state.clock);
      this.pitchFollower2.seed(0, state.clock);
    }
    if (this.hipsCame > 0) this.trunkFollows(chestUp);
    this.orientSpine(chestUp);
    this.snapHands(state);
    this.followReach(state);
    if (state.phase === 'standing') {
      this.bendToReach(state, chestUp);
      if (this.leanIn > 0 && !this.clips) this.keepLeanLine(state, chestUp);
    } else {
      for (const follower of this.bendFollower) follower.seed(0, state.clock);
      this.pitchFollower.seed(0, state.clock);
      this.yawFollower.reset();
      this.leanFollower.seed(0, state.clock);
    }
    if (this.ownBack) this.layBack(state, chestUp, upright, rising !== undefined);
    // The chest breathes: the upper spine turned back (inhaling) and forward about the body's left, half at each bone.
    // Paddling, the chest goes with the stroke, and the breath shows less.
    const breath = RIG_DETAIL.breath.share * this.breathing.update(state, this.trunkLength / 2) * (this.paddle ? 1 - 0.7 * this.paddleShare * this.paddle.share : 1);
    if (breath) {
      this.turnBone(BONES.spine[1], left, -breath / 2);
      this.turnBone(BONES.spine[2], left, -breath / 2);
    }
    // Folded forward, the neck brings the head back up: half way between the chest and the head, which looks ahead.
    if (this.clips) this.orient(BONES.neck, turnToward(chestUp, WORLD_UP, 0.5, this.direction), this.kneeFacing);
    else if (rising) this.orient(BONES.neck, turnToward(chestUp, boardUp, 0.35 * rising.hands, this.direction), this.facing);
    else this.orient(BONES.neck, chestUp, this.facing);
    if (lying) {
      // Looking ahead along the deck, its look below the deck's plane the lying key pose's (neutral, the eyes forward;
      // lifting to scan; down in the catch). Ducking, the head tucks from looking ahead to facing the deck, crown toward
      // the nose. Sitting, upright, looking about the level as the scan turns it.
      const duck = state.phase === 'prone' ? this.drawnDuck : 0;
      const look = (LYING_LOOK + (this.lying.look - LYING_LOOK) * this.lyingShare) * DEG;
      this.direction.copy(boardUp).addScaledVector(boardForward, Math.tan(look)).lerp(this.scratch.copy(boardForward).addScaledVector(boardUp, 0.2), duck);
      this.hint.copy(boardForward).lerp(this.middle.copy(boardUp).negate(), duck);
      if (sit > 0) {
        const level = this.sitUp(90, this.scratch).applyAxisAngle(WORLD_UP, scan);
        const tip = SIT.look * DEG;
        this.direction.normalize().lerp(this.middle.copy(WORLD_UP).multiplyScalar(Math.cos(tip)).addScaledVector(level, Math.sin(tip)), sit);
        this.hint.lerp(level.multiplyScalar(Math.cos(tip)).addScaledVector(WORLD_UP, -Math.sin(tip)), sit);
      }
      if (this.paddle) this.lyingHead(state, sit);
      if (rising) this.risingHead(chestUp, 1 - this.lyingShare);
      this.orient(BONES.head, this.direction, this.hint);
    }
    else if (rising) {
      this.risingHead(chestUp, 1);
      this.orient(BONES.head, this.direction, this.hint);
    }
    else if (state.phase === 'standing') this.lookWhereGoing(state);
    else if (upright) this.orient(BONES.head, WORLD_UP, this.hint.copy(boardForward).lerp(this.facing, 0.25));
    else if (fw) this.fallenHead(state, fw, chestUp, up);
    else this.orient(BONES.head, chestUp, this.direction.copy(this.swimFacing).applyAxisAngle(up, this.headRoll));
    if (this.ownBack) {
      this.neckHeld = this.neckHolds(state);
      this.shareLook();
    }
    for (const [name, key] of [[BONES.neck, 'neck'], [BONES.head, 'head']] as const) this.keepTurn(state, name, this.way[key]);
    if (fw) this.bones.get(BONES.head)!.getWorldPosition(this.headCentre).addScaledVector(chestUp, HEAD_CENTRE);
    if (fw && RIG_SWITCHES.fallUp) {
      // The whole body moved, the legs and the hands placed after it: they keep their hold. It comes in as the fall begins.
      this.headShift.subVectors(p[POINT.head], this.headCentre).multiplyScalar(smooth(Math.min(1, fw.since / HEAD_SHIFT_IN)));
      this.headCentre.add(this.headShift);
      this.placeHips(hipsAt.add(this.headShift));
    }

    // 4. Legs and feet (before the arms: the relaxed hands frame the knees).
    for (const side of SIDES) {
      const hip = this.bones.get(BONES.upLeg[side])!.getWorldPosition(this.joints.hip[side]);
      const foot = p[side === 'left' ? POINT.leftFoot : POINT.rightFoot];
      if (upright) {
        this.ankleTarget(state, side, target);
        if (this.stepping && this.footSwing[side].share < 1) this.trailFoot(hip, target);
        // The body thrown off its board, the feet leave the deck where the legs end.
        if (this.carried) target.sub(hip).clampLength(0, RIG_DETAIL.legReach * this.legLength).add(hip);
        this.kneePole(state, side, pole);
        // In a turn the rear knee may not hang down onto the tail.
        if (this.clips && this.isRearFoot(state, side)) this.liftRearKnee(state, hip, target, pole);
      } else {
        // The leg goes where the drawn hips have gone from the physics' (the drawn head is kept on the physics' head): measured from them to a point that hasn't, the foot went twice as far as they.
        if (ownLimbs) this.partsEnd(hip, this.legPoint.copy(foot).add(this.bones.get(BONES.hips)!.getWorldPosition(this.scratch)).sub(p[POINT.pelvis]), this.legLength, target);
        else if (fallen) target.subVectors(foot, hip).setLength(RIG_DETAIL.fallenReach * this.legLength).add(hip);
        else target.copy(foot);
        if (crawl > 0) {
          // The flutter kick: the feet beat up and down, alternating.
          const beat = Math.cos(2 * Math.PI * (RIG_DETAIL.kickRate * state.clock + (side === 'left' ? 0 : 0.5)));
          target.addScaledVector(this.facing, RIG_DETAIL.kick * beat * crawl);
        }
        if (lying) this.lyingKnees(state, pole);
        else pole.copy(this.facing);
        // Ducking, straight through its part, or the back knee on the tail (`DIVE_DRAWN`).
        if (diving) {
          this.divingLeg(state, side, hip, foot, dive, target, pole);
          this.kneeWas[side].copy(pole);
        }
        // Fallen, the reflexes and the stages' legs over the ragdoll's; back on the board after a climb, the feet swung on,
        // the knees turning from how they kicked to how they lie.
        if (fw) {
          this.fallenLeg(state, fw, side, hip, target, pole);
          this.kneeWas[side].copy(pole);
        }
        // Back on from the dive, onto the legs as they lie, the heels up behind (laid after, they went up in a picture).
        const layFirst = lying && climbsBack;
        if (layFirst) this.layLeg(state, side, hip, sit, target);
        if (lying && climbOn < 1) {
          // The feet swung on from where they were drawn in the water: over the physics' climb (onto its points), or,
          // snapped to prone, over the climb's `on`.
          if (layFirst) this.trail.swing(state, side, hip, minimumJerk(climbOn), FALL_POSES.climb.lift * Math.sin(Math.PI * climbOn), target);
          else this.climbOnFoot(state, side, climbOn, target);
          if (RIG_SWITCHES.fallBody === 'muscles' && !this.climbFromDive) this.climbingKnee(hip, target, pole);
          turnToward(this.fallScratch.a.copy(this.kneeWas[side]).normalize(), this.fallScratch.b.copy(pole).normalize(), smooth(climbOn), pole);
        }
        // Sitting, straddling: the thighs over the rails, the shins hanging in the water (`SIT`); out to the side first,
        // so the swinging foot clears the tail.
        if (sit > 0) this.sitLeg(state, side, hip, sit, target, pole);
        if (lying && !diving && !layFirst) this.layLeg(state, side, hip, sit, target, climbOn);
        if (lying) {
          const was = this.stepAt.copy(this.liftOff[side]);
          this.toBoard(state, target, this.liftOff[side]);
          const dt = state.clock - this.lieClock[side];
          if (!(dt >= 0 && dt < LONGEST_PICTURE)) this.liftOffRate[side].set(0, 0, 0);
          else if (dt > 0) this.liftOffRate[side].lerp(this.scratch.subVectors(this.liftOff[side], was).divideScalar(dt), 1 - Math.exp(-dt / FOOT_GLIDE));
          this.liftOffClock = this.lieClock[side] = state.clock;
          this.toBoard(state, p[POINT.pelvis], this.liftOffHips);
        }
      }
      if (RIG_SWITCHES.turnOver === 'together' && !upright && !diving && (fallen || climbOn < 1)) this.kneeWithHips(hip, target, pole);
      // Lying, where the foot was drawn: a dive comes in from it.
      if (state.phase === 'prone' && !diving) this.toBoard(state, target, this.diveFootFrom[side]);
      if (this.trailing && state.phase === 'prone' && !diving) this.trail.lay(state, side, 'knee', pole);
      if (this.trailing && (diving || climbsBack)) this.trail.keepBack(state, 'knee', side, !Number.isNaN(this.diveElbowClock), this.direction.subVectors(target, hip).normalize(), pole);
      if (state.ownRise) this.kneeOverDeck(state, side, hip, target, pole);
      solveTwoBone(hip, this.upperLeg, this.lowerLeg, target, pole, this.joints.knee[side], this.joints.ankle[side]);
      // A body of its own has its knees off the deck already (`kneeOverDeck`), and one of the two moves a knee.
      if (this.rising && !upright && !state.ownRise) this.liftKnee(state, side, hip, target, pole);
      // The ball, where the flat foot meets the deck ahead of the ankle.
      const ball = this.pivot;
      if (upright) {
        this.footForward(state, side, this.footDirection);
        ball.copy(target).addScaledVector(this.footDirection, this.footRun).addScaledVector(boardUp, -this.footDrop);
        // Past the ankle's reach under load the heel lifts, the foot turning about the ball (step 3): the ankle's
        // flexion is how far the shin has closed on the flat foot from their angle at rest.
        const shin = this.direction.subVectors(this.joints.knee[side], this.joints.ankle[side]);
        const foot = this.scratch.subVectors(ball, this.joints.ankle[side]);
        const flexion = Math.PI / 2 + Math.atan2(this.footDrop, this.footRun) - shin.angleTo(foot);
        const lift = state.phase === 'standing'
          ? state.standingBlend * Math.max(0, Math.min(Math.PI / 4, flexion - (this.pose.maxDorsiflexion * Math.PI) / 180))
          : 0;
        if (lift > 0) {
          const axis = this.bendAxis.crossVectors(boardUp, this.footDirection).normalize();
          target.sub(ball).applyAxisAngle(axis, lift).add(ball);
          solveTwoBone(hip, this.upperLeg, this.lowerLeg, target, pole, this.joints.knee[side], this.joints.ankle[side]);
        }
      }
      this.aimLimb(BONES.upLeg[side], BONES.leg[side], hip, this.joints.knee[side], this.joints.ankle[side], pole, fallen);
      if (upright) this.followKnee(state, side);
      if (upright) {
        // The sole on the deck: from the ankle to the ball (its rest pitch standing flat), the toes along the deck.
        this.orient(BONES.foot[side], this.direction.subVectors(ball, this.joints.ankle[side]), boardUp);
        // Swinging onto the deck (the pop-up's reach), the foot and toes turn from how they lay to how they land as it swings.
        if (this.swingShare < 1) this.turnFootFrom(state, BONES.foot[side], this.liftOffFoot[side], this.footTurn01(side));
        this.orient(BONES.toe[side], this.footDirection, boardUp);
        if (this.swingShare < 1) {
          this.toeFlat.copy(this.bones.get(BONES.toe[side])!.getWorldQuaternion(this.turnWorld));
          this.turnFootFrom(state, BONES.toe[side], this.liftOffToe[side], this.footTurn01(side));
          if (this.stepping) this.liftToes(state, side, hip, target, pole);
        }
      } else {
        // Toes pointed along the shin; lying, the top of the foot faces the deck.
        this.direction.subVectors(this.joints.ankle[side], this.joints.knee[side]);
        if (lying) this.hint.copy(boardUp).negate();
        // Ducking (`?duckDrawn=trail`), it faces as the chest does: a leg straight up off the deck has no down of the deck to turn by.
        if (lying && this.trailing) turnToward(this.hint, this.facing, diving ? dive : this.climbFromDive && climbOn < 1 ? 1 - smooth(climbOn) : 0, this.hint);
        if (diving && this.trailing) this.trail.shows(state, side, this.hint);
        if (this.trailing && (diving || climbsBack)) this.trail.keepBack(state, 'foot', side, !Number.isNaN(this.diveElbowClock), this.direction.normalize(), this.hint);
        this.orient(BONES.foot[side], this.direction, lying ? this.hint : this.facing);
        this.restLocal(BONES.toe[side]);
        // How it lay, on the board: where the pop-up's reach swings it from.
        if (lying) {
          this.boardInverse.copy(state.boardQuaternion).invert();
          this.bones.get(BONES.foot[side])!.getWorldQuaternion(this.liftOffFoot[side]).premultiply(this.boardInverse);
          this.bones.get(BONES.toe[side])!.getWorldQuaternion(this.liftOffToe[side]).premultiply(this.boardInverse);
        }
      }
    }

    this.followArmTurn(state);
    this.followAlarm(state, cues);
    this.followPump(state);
    // 5. Arms.
    for (const side of SIDES) {
      // Pushing, the elbows back along the body (from the stroke's high elbow as the hands are placed).
      if (state.phase === 'push') {
        this.strokeSide(side, RIG_DETAIL.strokeElbow, this.handScratch);
        this.pushElbow(side, rising !== undefined, pole).lerp(this.handScratch.normalize(), 1 - smooth(phaseTime / TAKE_OFF.hand.place));
        if (rising && this.laidElbow[side].lengthSq() > 0) turnToward(this.handScratch.copy(this.laidElbow[side]).applyQuaternion(state.boardQuaternion), pole.normalize(), rising.turned, pole);
      }
      else if (upright) {
        pole.copy(WORLD_UP).multiplyScalar(-RIG_DETAIL.elbowDrop).addScaledVector(this.facing, -RIG_DETAIL.elbowBack);
        // Swinging the feet onto the deck, the elbows still back along the body, as the push had them, handing over as the
        // feet plant: the arm comes off the deck straight, and a straight arm spun with the turning facing.
        // Getting up as in the clips, until the hands leave.
        if (this.swingShare < 1 || rising) {
          turnToward(this.pushElbow(side, rising !== undefined, this.handScratch), pole.normalize(), rising ? 0 : this.swingShare, pole);
        }
      }
      else pole.copy(this.facing).negate();
      // The clavicle at rest against the chest (it follows its arm below, standing): the shoulder read from this solve.
      this.restLocal(BONES.shoulder[side]);
      const shoulder = this.bones.get(BONES.arm[side])!.getWorldPosition(this.joints.shoulder[side]);
      if (this.paddle) this.shrug(side, this.paddleShare * this.paddle.shrug[side], shoulder);
      // The hands go where they went on the straight back: each arm is set from where its shoulder was on that.
      if (this.ownBack) shoulder.add(this.shoulderOff[side]);
      const hand = state.phase === 'standing' ? this.drawnHand[side] : p[side === 'left' ? POINT.leftHand : POINT.rightHand];
      if (state.phase === 'prone') this.strokeSide(side, RIG_DETAIL.strokeElbow, pole);
      const paddles = this.paddle && state.phase === 'prone' ? this.paddle : undefined;
      // Ducking, the elbows out to the sides, back off the chest and toward the hips, in the body's own frame (`DIVE_DRAWN.elbow`):
      // square enough to wherever the arm reaches its rail from, ahead, below or outboard of it (a pole along the board
      // turned the elbow over as the arm swung from reaching forward to back; one out to the side, as the body hung off
      // that side of the board).
      if (diving) turnToward(pole.normalize(), this.diveElbow(side, this.diveScratch.c), arms, pole);
      // Back on the board after a climb, the elbows turning from how they held the rail.
      if (state.phase === 'prone' && climbOn < 1) turnToward(this.fallScratch.a.copy(this.elbowWas[side]).normalize(), this.fallScratch.b.copy(pole).normalize(), smooth(climbOn), pole);
      const between = crawl > 0 && crawl < 1;
      if (between) this.strokePole.copy(pole).normalize();
      if (crawl >= 1) this.crawlHand(state, side, shoulder, target);
      else if (ownLimbs) {
        this.partsEnd(shoulder, hand, this.armLength, target);
        this.armTwist[side].neutral(this.armAim.subVectors(target, shoulder), pole);
      }
      else if (fallen) target.subVectors(hand, shoulder).setLength(RIG_DETAIL.fallenReach * this.armLength).add(shoulder);
      if (between) {
        this.about(shoulder, target, this.crawlHand(state, side, shoulder, this.handScratch), crawl);
        turnToward(pole.normalize(), this.strokePole, crawl, pole);
      }
      // Fallen, the reflexes (the shield, the cause's shape, surfacing, the reach) and the stages that hold something
      // (the cord, the rail) over the ragdoll's.
      if (fw) this.fallenArm(state, fw, side, shoulder, hand, target, pole);
      // The two-body duck-dive: the hand on its rail at the physics' grip (`DIVE_DRAWN`).
      else if (diving) this.divingHand(state, side, shoulder, arms, target);
      else if (state.phase === 'prone' && state.duck > 0.3) this.straightOnRail(hand, shoulder, target);
      // Lying, and landing (the crouched landing's hand passed through the arm's full reach, the elbow snapping), the
      // hand brought within the arm's reach smoothly; in the catch the arm reaches all of it (the lying key pose's).
      else if (state.phase === 'prone' || state.phase === 'landing') {
        const reach = RIG_DETAIL.armReach + (this.lying.reach - RIG_DETAIL.armReach) * (state.phase === 'prone' ? this.lyingShare : 0);
        this.softReach(shoulder, hand, target, reach);
      } else if (state.phase === 'push') {
        // The planted hand comes off the deck smoothly as the straight arm runs out of reach (the reach begins).
        this.softReach(shoulder, hand, target, 1, TAKE_OFF.hand.lift);
      } else target.copy(hand);
      if (paddles) this.paddleArm(paddles.arms[side], side, shoulder, target, pole);
      if (paddles) this.restArm(state, side, shoulder, target, pole);
      // Back on after a dive (the climb from the water), the hand slides back along the rail from the dive's grip.
      if (state.phase === 'prone' && !diving && climbOn < 1 && this.climbFromDive) {
        const back = minimumJerk(climbOn / DIVE_DRAWN.handsBack);
        target.lerp(this.fromBoard(state, this.diveHands[side], this.diveScratch.a), 1 - back);
      }
      // Sitting, the hands rest on the thighs, the elbows out and back.
      if (sit > 0) this.sitHand(state, side, shoulder, sit, target, pole);
      // Pushing, where each hand is: the landing's arms come from it (`TAKE_OFF.armsIn`).
      if (state.phase === 'push') {
        // About its shoulder, on the board's turn: the landing's arm starts moving with the body, as the push's was.
        this.liftOffHand[side].subVectors(target, shoulder).applyQuaternion(this.boardInverse.copy(state.boardQuaternion).invert());
        this.liftOffHandClock = state.clock;
      }
      const fromPush = state.phase === 'landing' && phaseTime < TAKE_OFF.armsIn && Number.isFinite(this.phaseSince) && this.phaseSince - this.liftOffHandClock < 0.25;
      if (this.clips) {
        const which = this.isRearFoot(state, side) ? 'rear' : 'front';
        const arm = Object.assign(this.clipsArmNow, this.clips[which]);
        const deep = this.deepShare(arm);
        arm.nose += deep * DEEP[which].nose;
        arm.toes += deep * DEEP[which].toes;
        arm.reach += deep * DEEP[which].reach;
        const own = Object.assign(this.clipsHandNow[side], this.clips[which].hand);
        own.drop += deep * DEEP[which].hand.drop;
        own.side += deep * DEEP[which].hand.side;
        own.open += deep * DEEP[which].hand.open;
        this.clipsArm(arm, deep, DEEP[which].elbow, which === 'front' ? state.pumpSwing : -state.pumpSwing, side, shoulder, target, pole, this.bodyMoves.stretch.arm(which));
      }
      // Getting up, the hand is planted.
      else if (rising) this.softReach(shoulder, hand, target, 1, TAKE_OFF.hand.lift);
      else if (fromPush) this.landingArm(state, side, shoulder, target, phaseTime);
      else if (upright) this.freeArm(state, side, shoulder, target, 1 - this.reaching[side]);
      if (state.phase === 'standing' && !this.clips && !this.isRearFoot(state, side)) this.leadArm(state, shoulder, target, 1 - this.reaching[side]);
      // A falling hand that holds nothing goes along with its shoulder: held where it was, the arm folded and stretched with the back.
      if (this.ownBack && fw) target.addScaledVector(this.shoulderOff[side], Math.max(fw.reach, fw.reel, fw.climb, fw.stroke) - 1);
      if (this.ownBack) this.ownShoulder(side, shoulder, target, state.phase === 'standing' ? 1 - this.reaching[side] : rising || this.handsOff(state) < 1 ? 1 : 0);
      if (state.phase === 'standing') {
        this.driveClavicle(state, side, shoulder, target, chestUp, 1 - this.reaching[side]);
        if (this.ownBack && !this.clips) this.straightCollar(state, side);
      }
      // A free hand swings with the body; one on a point keeps it, and lying, pushing or fallen the swing rests.
      if (state.phase === 'standing') {
        const free = RIG_DETAIL.swing.share * state.standingBlend * (1 - this.reaching[side]);
        this.swing.follow(side, shoulder, target, free, state.clock, (RIG_DETAIL.swing.most * Math.PI) / 180);
      } else this.swing.still(side, shoulder, state.clock);
      if (this.clips && this.bodyMoves.upWave > 0) this.withinShoulder(shoulder, target, pole, smooth(this.bodyMoves.upWave / TOP_BODY.shoulder) * (1 - this.reaching[side]));
      const off = this.handsOff(state);
      if (this.clips && !this.isRearFoot(state, side)) this.roundKnee(side, shoulder, target, off * (1 - this.reaching[side]));
      if (this.clips) this.clearOfBody(state, side, shoulder, target, off * (1 - this.reaching[side]));
      // The hands just off the deck: the elbows from behind, where the push had them, to the arm's own.
      if (this.clips && off < 1) turnToward(this.pushElbow(side, true, this.scratch), pole.normalize(), off, pole);
      // Fallen, the arm comes straight smoothly (the reflexes' and the holds' aims reach all of it, and past): solved
      // all the way, the upper arm swung onto the line in the last frames, faster the nearer it came, and stopped dead.
      // Eased from the ragdoll's own reach (`fallenReach`) to the arm's (`armReach`).
      if (fallen) this.softReach(shoulder, target, target, RIG_DETAIL.armReach, RIG_DETAIL.armReach - RIG_DETAIL.fallenReach);
      // Lying, where the hand was drawn (a dive comes in from it); ducking, where it holds (the climb back on leaves from it),
      // and the elbow's bend carried on from where it was, round the arm toward its pole (`keepElbow`: whichever way the
      // pole is set, an arm reaching its rail from some side lies along it, and the elbow went over in a frame).
      if (state.phase === 'prone') this.toBoard(state, target, diving ? this.diveHands[side] : this.diveHandFrom[side]);
      if (diving) {
        if (this.trailing && this.diveFromSet) this.trail.from(state, side, 'elbow', arms, pole);
        this.keepElbow(state, side, shoulder, target, pole, this.diveElbowClock);
        this.elbowWas[side].copy(pole);
      } else if (climbsBack) this.keepElbow(state, side, shoulder, target, pole, this.diveElbowClock);
      if (state.phase === 'prone') this.laidElbow[side].copy(paddles && !diving ? pole : this.scratch.set(0, 0, 0)).normalize().applyQuaternion(this.boardInverse.copy(state.boardQuaternion).invert());
      // Told further than it reaches, or moved there clear of a leg, the arm comes near to straight and back softly: its elbow isn't there or
      // back in a picture, which the smoothing carried on past the line, the arm bent the wrong way.
      const softly = this.ownBack && this.clips !== undefined;
      // In the long turn back the arms are long (the clips' elbows 4 to 15 from straight).
      const soft = BACK.arms.soft * (1 - LONG_ARMS * (this.clips ? this.bodyMoves.stretch.arm(this.isRearFoot(state, side) ? 'rear' : 'front') : 0));
      if (softly) this.softReach(shoulder, target, target, 1, soft);
      if (this.clips) this.clearForearm(side, shoulder, target, pole, state.clock);
      if (state.ownRise) this.elbowsOut(state, side, pole);
      if (softly) this.softReach(shoulder, target, target, 1, soft);
      if (this.ownBack) this.elbowSide[side].copy(pole).normalize();
      solveTwoBone(shoulder, this.upperArm, this.lowerArm, target, pole, this.joints.elbow[side], this.joints.wrist[side]);
      // Straight on the planted hand the arm has no bend to turn by: from the elbow's side, as fallen.
      this.aimLimb(BONES.arm[side], BONES.foreArm[side], shoulder, this.joints.elbow[side], this.joints.wrist[side], pole, fallen || this.gettingUp !== undefined);
      // The hand's back toward the deck's normal, turning to the chest's facing as the forearm comes along the normal
      // (a hint along the forearm spun the hand).
      const forearm = this.direction.subVectors(this.joints.wrist[side], this.joints.elbow[side]).normalize();
      const handHint = this.handHint.copy(fallen ? this.facing : boardUp);
      // Holding the board, the palm on the rail. Fallen, the hint kept off the forearm's line: with the forearms across
      // the head (the shield) the chest's facing ran along them, and the hand turned over in a frame.
      // With muscles a hand that holds nothing lies as its forearm does.
      if (ownLimbs) handHint.crossVectors(forearm, this.bend).multiplyScalar(side === 'left' ? 1 : -1).normalize();
      else if (fw) this.fallenHandHint(side, forearm, handHint);
      if (fw && fw.climb > 0) handHint.lerp(boardUp, fw.climb).normalize();
      if (fw) this.offLine(forearm, handHint);
      if (fw && !ownLimbs) this.keepHand(state, side, forearm, handHint);
      if (state.phase === 'prone') this.strokeSide(side, RIG_DETAIL.strokeHand, handHint);
      else if (!fallen) {
        const off = this.scratch.copy(boardUp).addScaledVector(forearm, -boardUp.dot(forearm)).length();
        const keep = Math.min(1, Math.max(0, (off - 0.15) / 0.2));
        handHint.multiplyScalar(keep).addScaledVector(this.facing, 1 - keep);
      }
      // Pushing, the hand flat on the deck (`TAKE_OFF.hand`): its back up, the fingers toward the nose.
      if (state.phase === 'push') {
        const flat = smooth(phaseTime / TAKE_OFF.hand.place);
        forearm.lerp(boardForward, flat).normalize();
        this.strokeSide(side, RIG_DETAIL.strokeHand, handHint).normalize().lerp(boardUp, flat);
      }
      if (rising) this.plantedHand(rising, forearm, handHint);
      if (paddles && this.restShare[side] > 0) {
        turnToward(forearm, boardForward, this.restShare[side], forearm);
        handHint.normalize().lerp(boardUp, this.restShare[side]);
      }
      // Sitting, the hand's back up on the thigh; on a thigh that is known the palm lies along it, half way over from the forearm's way across it.
      if (sit > 0 && this.lap) {
        const { along, up } = this.lapWay[side];
        this.scratch.copy(forearm).addScaledVector(up, -forearm.dot(up)).normalize().add(along).normalize();
        turnToward(forearm, this.scratch, sit, forearm);
        handHint.normalize().lerp(up, sit);
      } else if (sit > 0) handHint.lerp(WORLD_UP, sit);
      // Ducking (`?duckDrawn=trail`), the palm on the rail and the fingers round it, not on along the forearm through the board.
      const holds = !this.trailing || state.phase !== 'prone' ? 0 : diving ? arms : this.climbFromDive && climbOn < 1 ? 1 - minimumJerk(climbOn / DIVE_DRAWN.handsBack) : 0;
      if (this.trailing && diving && this.diveFromSet) {
        this.trail.from(state, side, 'line', arms, forearm);
        this.trail.from(state, side, 'back', arms, handHint);
      }
      if (holds > 0) this.trail.grip(state, side, holds * this.trail.grips(side), forearm, handHint);
      if (this.trailing && (diving || climbsBack)) this.trail.keepBack(state, 'hand', side, climbsBack, forearm, handHint);
      if (this.trailing && state.phase === 'prone' && !diving) {
        this.trail.lay(state, side, 'elbow', pole);
        this.trail.lay(state, side, 'line', forearm);
        this.trail.lay(state, side, 'back', handHint);
      }
      this.orient(BONES.hand[side], forearm, handHint);
      this.keepTurn(state, BONES.hand[side], this.way[side]);
      if (ownLimbs || (climbingOn && this.settling)) {
        const { wrist, hand: turned } = this.solvedArm[side];
        wrist.copy(this.joints.wrist[side]);
        this.bones.get(BONES.hand[side])!.getWorldQuaternion(turned);
      }
      // Ducking, the hands grip the rails as hard as a stroke's pull.
      const curl = state.phase === 'prone'
        ? RIG_DETAIL.fingerCurlRelaxed + (RIG_DETAIL.fingerCurlStroke - RIG_DETAIL.fingerCurlRelaxed) * Math.max(state.stroking, diving ? dive : 0)
        : RIG_DETAIL.fingerCurlRelaxed;
      // `?bodyMoves=clips`: the fingers bend toward the palm (`curlFingers` bends the surfers' own skeletons away from it), flat on the deck and the rail.
      const known = RIG_SWITCHES.bodyMoves === 'clips' && ((diving && Number.isFinite(state.stroke.left)) || (state.phase === 'landing' && Number.isFinite(state.held.stick)));
      const own = rising || this.lie || this.clips || known ? 1 : 0;
      // At once, but where the switch is turned in a ride (`HANDS_OVER`).
      const turned = smooth((state.clock - this.turnedAt) / HANDS_OVER);
      const palmward = this.palmward[side] = turned < 1 ? this.palmwardWas[side] + (own - this.palmwardWas[side]) * turned : own;
      if (palmward < 1) this.curlFingers(side, curl);
      if (palmward > 0) {
        const { loose, flat, grip } = FINGERS_AT;
        const on = Math.max(rising ? rising.hands : 0, paddles ? this.restShare[side] : 0, this.lap ? sit : 0);
        const held = this.trailing ? holds * this.trail.holding[side] * this.trail.grips(side) : state.phase === 'prone' && diving ? dive : 0;
        const of = (key: 'curl' | 'open') => { const free = loose[key] + (flat[key] - loose[key]) * on; return free + (grip[key] - free) * held; };
        this.hands[side].fingers(of('curl'), of('open'), palmward);
      }
    }
    this.keepUpperBody(state, chestUp);
    // Sitting, the feet hang in the water: what draws from the state after the rig (the leash) follows them.
    if (sit > 0) for (const side of SIDES) p[side === 'left' ? POINT.leftFoot : POINT.rightFoot].lerp(this.joints.ankle[side], sit);
    // Fallen, the leash is drawn from the drawn ankle (the physics' leg point is the leg's middle), and, reeling, from the
    // hand on the cord. Holding the board, where the feet are on it: back on the board they swing on from there.
    state.leash.gripped = false;
    if (fw) {
      for (const side of SIDES) p[side === 'left' ? POINT.leftFoot : POINT.rightFoot].copy(this.joints.ankle[side]);
      if (this.reelGrip && fw.reel > 0.5) {
        state.leash.grip.copy(this.joints.wrist[this.reelGrip]);
        state.leash.gripped = true;
      }
      this.fallenClock = state.clock;
      this.climbing = fw.climb > 0.5;
      // Where the drawn ankles were on the board: the climb's feet start there (a board held to climb, or one the physics
      // climbs straight onto: swim-back).
      for (const side of SIDES) this.toBoard(state, this.joints.ankle[side], this.climbFeet[side]);
    } else {
      this.climbing = false;
      this.gripSet = false;
      this.fallFrom.copy(this.ownBack ? this.laidFrom.facing : this.facing);
      this.fallFromSet = true;
    }
    // Ducking, the leash from the drawn ankle (the physics' leg point is the leg's middle), and the drawn feet where the
    // climb back on starts; lying, the trunk's points, where a dive comes in from.
    if (diving) {
      for (const side of SIDES) {
        p[side === 'left' ? POINT.leftFoot : POINT.rightFoot].copy(this.joints.ankle[side]);
        this.toBoard(state, this.joints.ankle[side], this.climbFeet[side]);
        if (this.trailing) this.trail.leave(state, side, this.joints.hip[side], this.joints.ankle[side]);
      }
    } else if (state.phase === 'prone') {
      for (let i = 0; i < 3; i += 1) this.toBoard(state, p[i], this.diveFrom[i]);
    }
    this.diveFromSet = state.phase === 'prone' && !diving ? true : diving && this.diveFromSet;
    this.diveWas = diving;
    this.diveElbowClock = diving || climbsBack ? state.clock : Number.NaN;
  }

  /**
   * Standing, hinges the trunk forward at the hips (about the body's left) to the
   * key pose's hinge (`hinge` by the crouch's depth), the pelvis
   * moving back along the level so the centre of mass stays, eased in by
   * `blend` (`bodyBlend`). Never hinges back: a body already folded further is left.
   */
  private hinge(state: RiderVisualState, last: number, blend: number): void {
    const { unhinged, levelForward } = this;
    const { depth } = this.blend;
    // The key poses' hinge, as the stages swing between them, followed slower than the hinge itself (`hingeSwing`): a
    // rail change swings the turn's pose in 0.3 s, and its trunk with it drew the swing's edges into the wobble band.
    const tall = this.tallFollower.follow(this.pose.hinge.tall, state.clock);
    const deep = this.deepFollower.follow(this.pose.hinge.deep, state.clock);
    let wanted = ((tall + (deep - tall) * depth) * Math.PI) / 180;
    /**
     * **One trunk state, read by both** (`trunk: 'mass'`, step 3.5h; rows 1 and 2 of 3.5/engine-target.md).
     *
     * The defect this answers is narrower than "the drawn trunk is a function of leg depth", and the narrower
     * statement is the true one: the line above is affine in `this.blend.depth` **within one stage**, but the stage
     * itself changes, `tallFollower`/`deepFollower` move `tall` and `deep` as the stages swing, and `leanIn` bends
     * the result - so the drawn trunk *can* move at a fixed depth today. **What it has never had is a channel of its
     * own that is coupled to the body's mass.** Every input above is a drawn quantity, and none of them moves
     * `AttachedRider.parts`, so a convincing crouch sits over mass that never folded. With the switch the physics'
     * hip rotor folds the trunk, moves the mass with it, and arrives here already in `state.points`' pelvis, torso
     * and head - read into `up` (§1) and `chestUp` (§3) before this runs. So standing, the rig adds nothing of its
     * own, and `physicsTrunk` also stands `poseHinge`'s `backForMass` down: **one fold, one pelvis, one correction,
     * and the physics owns all three.**
     *
     * **The landing's own hinge is left alone** - there is no rotor there (`AttachedRider.freeBody` wants
     * `phase === 'standing'`), so the drawing's fold is the only trunk the landing has and its own compensation is
     * honest. Coming out of it, `wanted` drops to 0 while `hingeAngle` still carries the landing's fold, and the
     * follower and the rate limiter below walk it out smoothly rather than snapping it.
     *
     * **No timing claim is needed for the guarantee, and none is made.** `physicsTrunk` holds for every standing
     * frame, carried-in angle or not, so **exactly one owner applies the pelvis translation** - and two compensations
     * that cannot both be applied cannot stack, however long any blend takes. (A rate bound here would be a floor on
     * the walk-out, not a ceiling: `hingeRate` is a maximum rate, and the follower slows as it nears 0.)
     */
    this.physicsTrunk = RIG_SWITCHES.trunk === 'mass' && state.phase === 'standing';
    if (this.physicsTrunk) wanted = 0;
    // In a turn the trunk leans with the body's line rather than folding over the toes (`turnTrunk`), by the turn's weight;
    // not in the tube's crouch, folded under the lip with a hand on the rail.
    this.leanIn = state.phase !== 'standing' ? 0
      : RIG_SWITCHES.turnTrunk === 'lean' ? state.standingBlend * this.stages.weights.turn * (1 - this.stages.weights.tube)
      // `'into'` (`?flows=three`, 2026-12-01, the owner's "the trunk folding"): from the stick's look (`steer`, full
      // at half the stick's ask), not only the turn's weight, which comes ~0.4 s after the stick with the key pose
      // folding the chest over the toes - outside a heel-side turn - until then; and in the deep Crouch too, which the
      // stage reader takes for the tube's crouch by its depth alone (its weight 1 on open water).
      : RIG_SWITCHES.turnTrunk === 'into' ? state.standingBlend * Math.max(this.stages.weights.turn, Math.min(1, 2 * Math.abs(Number.isFinite(state.steer) ? state.steer : 0)))
      : 0;
    if (this.leanIn > 0) wanted += (Math.min(wanted, (RIG_DETAIL.turnBody.hinge * Math.PI) / 180) - wanted) * this.leanIn;
    unhinged.up.copy(this.up);
    unhinged.hipsForward.copy(this.hipsForward);
    unhinged.facing.copy(this.facing);
    this.bones.get(BONES.hips)!.getWorldPosition(unhinged.hips);
    unhinged.chestUp.subVectors(state.points[POINT.head], state.points[POINT.torso]);
    if (unhinged.chestUp.lengthSq() < 1e-10) unhinged.chestUp.copy(this.up);
    unhinged.chestUp.normalize();
    levelForward.copy(this.forward).setY(0);
    if (levelForward.lengthSq() < 1e-8) return;
    levelForward.normalize();
    for (const side of SIDES) {
      this.ankleTarget(state, side, this.legAim.ankle[side]);
      this.calmAnkle(state, side, this.legAim.ankle[side]);
      this.kneePole(state, side, this.legAim.pole[side]);
    }
    this.massAt(state, 0, 0, unhinged.mass);
    // Backside, the trunk no further over the toes than `backsideLean` on the deck.
    const toes = this.scratch.set(this.blend.stance === 'regular' ? -1 : 1, 0, 0).applyQuaternion(state.boardQuaternion);
    const leaning = Math.atan2(unhinged.up.dot(toes), unhinged.up.dot(this.boardUp));
    // The backside bottom turn's (on the heels' rail, not a redirect: a frontside top turn is on the heels too).
    // Standing only: landing, the turn's rail is not yet ridden.
    const backside = state.phase === 'standing' ? Math.max(0, -this.blend.turn) * (1 - this.stages.weights.redirect) : 0;
    const allowed = Math.PI / 2 + ((RIG_DETAIL.backsideLean * Math.PI) / 180 - Math.PI / 2) * backside - leaning;
    // Nor further than keeps the trunk (the model's, between the body's up and the chest's) within the key pose's
    // `tiltMost` of the world's vertical, the lean into the turn included.
    const room = this.tiltRoom(this.aimFrom.copy(unhinged.up).add(unhinged.chestUp).normalize());
    const most = (RIG_DETAIL.hingeMost * Math.PI) / 180;
    // Followed (the motion filter: the crouch's depth reads the rolling deck, and the backside bound the deck's roll),
    // within the bounds; and brought under the tilt's room smoothly once followed (`tiltEase` each side of it), so a
    // lean building faster than the follower does not fold the trunk past it. The backside bound holds only what is
    // followed: as a cap it passed the deck's roll wobble whenever it held the hinge. No faster than a brisk trunk bend
    // since the last solve; a clock standing still keeps the last (a display frame drawn twice from one snapshot), a
    // fresh solve takes it all.
    const angle = Math.max(0, Math.min(wanted, most, allowed, room));
    const followed = this.hingeFollower.follow(angle * blend, state.clock);
    // The tilt's room followed too (it reads the physics' lean, the board's wobble in it): binding (the bottom turn's
    // 58°), the raw room drew the wobble into the chest.
    const roomFollowed = Number.isFinite(room) ? this.roomFollower.follow(Math.max(0, Math.min(most, room)), state.clock) : most;
    if (!Number.isFinite(room)) this.roomFollower.seed(most, state.clock);
    let hinge = Math.max(0, softCap(followed, Math.max(0, Math.min(most, roomFollowed)), (RIG_DETAIL.tiltEase * Math.PI) / 180));
    const dt = state.clock - this.hingeClock;
    if (dt === 0) hinge = last;
    else if (dt > 0 && dt < 0.25) hinge = last + Math.max(-RIG_DETAIL.hingeRate * dt, Math.min(RIG_DETAIL.hingeRate * dt, hinge - last));
    this.hingeClock = state.clock;
    this.hingeAngle = hinge;
    this.poseHinge(state, this.hingeAngle);
    // The pelvis gone back may carry the hips past the legs' reach: they come down again, straight down, which leaves
    // the centre of mass where the hinge kept it.
    let drop = 0;
    for (const side of SIDES) {
      const hip = this.bones.get(BONES.upLeg[side])!.getWorldPosition(this.scratch);
      drop = Math.max(drop, this.dropToReach(hip, this.legAim.ankle[side], RIG_DETAIL.legReach * this.legLength, WORLD_UP));
    }
    if (drop > 0) this.placeHips(this.carried ? this.towardFeet(state, this.hipsAt) : this.hipsAt.addScaledVector(WORLD_UP, -drop));
  }


  /**
   * The hinge's model of the legs stands on calm ankles: each ankle target about
   * the board on its levelled frame, followed (`trunkFollow.ankles`), so the
   * board's roll and pitch under the feet, which the drawn legs take, do not
   * move the hinge (the motion filter). In place.
   */
  private calmAnkle(state: RiderVisualState, side: Side, ankle: Vector3): void {
    const { nose, toes } = this.levelled(this.handNose, this.handToes);
    const offset = this.handScratch.subVectors(ankle, state.boardPosition);
    const followers = this.ankleFollowers[side];
    const calm = [offset.dot(nose), offset.y, offset.dot(toes)].map((value, i) => followers[i].follow(value, state.clock));
    ankle.copy(state.boardPosition).addScaledVector(nose, calm[0]).addScaledVector(WORLD_UP, calm[1]).addScaledVector(toes, calm[2]);
  }

  /**
   * How far, rad, the trunk `trunk` may turn forward about the body's left
   * before it is the key pose's `tiltMost` from the world's vertical; negative, how far it
   * is past, turning further over. Turned by θ its height is a·cos θ + b·sin θ + c
   * (Rodrigues), coming down to the bound at φ + acos. A trunk leaning back
   * rises as it turns forward (b > 0): its room runs to where it comes down on
   * the far side; one the turn never brings within the bound is not bounded.
   */
  private tiltRoom(trunk: Vector3): number {
    const { left } = this;
    const most = (this.pose.tiltMost * Math.PI) / 180;
    const floor = Math.cos(most);
    const c = left.dot(trunk) * left.y;
    const a = trunk.y - c;
    const b = this.aimTo.crossVectors(left, trunk).y;
    const r = Math.hypot(a, b);
    if (r < 1e-9 || (floor - c) / r >= 1) return Infinity;
    if (a + c <= floor && b <= 0) return most - Math.acos(Math.max(-1, Math.min(1, trunk.y)));
    return Math.atan2(b, a) + Math.acos(Math.max(-1, (floor - c) / r));
  }

  /**
   * Standing, the alarm the arms show (step 5, `balanceAlarmOf`), past its
   * deadband and smoothed (`RIG_DETAIL.arms`): rising fast, falling slower. A
   * clock standing still keeps it; a fresh solve takes the alarm as it is; not
   * standing it is none.
   */
  private followAlarm(state: RiderVisualState, cues?: DrawnCues): void {
    const { arms } = RIG_DETAIL;
    const raw = state.phase === 'standing' ? (cues?.alarm ?? balanceAlarmOf(state.points)) : 0;
    const wanted = arms.alarmShare * Math.max(0, (raw - arms.alarmDeadband) / (1 - arms.alarmDeadband));
    const dt = state.clock - this.alarmClock;
    this.alarmClock = state.clock;
    if (dt === 0) return;
    if (!(dt > 0 && dt < 0.25)) {
      this.alarm = wanted;
      return;
    }
    const time = (wanted > this.alarm ? arms.alarmRise : arms.alarmFall) / 3;
    this.alarm += (wanted - this.alarm) * (1 - Math.exp(-dt / time));
  }

  /**
   * The arms' share of the turn, by the yaw rate over `armLeadRate`, followed at
   * `armRate` since the last solve; a clock standing still keeps it, a fresh solve
   * takes it all.
   */
  private followArmTurn(state: RiderVisualState): void {
    // In Snap the wound shoulders count as the turn (`snapArms`): the arms go with them before the board comes round.
    const now = Math.min(1, Math.max(Math.abs(state.yawRate) / RIG_DETAIL.armLeadRate, this.snapBack));
    const dt = state.clock - this.armClock;
    const up = RIG_DETAIL.armRate * dt;
    const down = RIG_DETAIL.armFall * dt;
    if (dt > 0 && dt < 0.25) this.armTurn += Math.max(-down, Math.min(up, now - this.armTurn));
    else if (dt !== 0) this.armTurn = now;
    this.armClock = state.clock;
  }

  /**
   * Standing, the pump's arms (`RIG_DETAIL.pump`): the free arms' elevation
   * lowered by the pelvis's rise over the deck, its rate read through a
   * critically damped follower; none off the board's standing phase.
   */
  private followPump(state: RiderVisualState): void {
    const { pump } = RIG_DETAIL;
    const height = this.scratch.subVectors(state.points[POINT.pelvis], state.boardPosition).dot(this.boardUp);
    if (state.phase !== 'standing') {
      this.riseFollower.seed(height, state.clock);
      this.pumpLift = 0;
      return;
    }
    this.riseFollower.follow(height, state.clock);
    const most = (pump.most * Math.PI) / 180;
    // Pushing down as the body rises, never lifting the arms (the plan: small motions pushing down, never rising).
    this.pumpLift = -state.standingBlend * Math.min(most, (pump.gain * Math.max(0, this.riseFollower.rate) * Math.PI) / 180);
  }

  /**
   * The tube's rail grab (decision 12; the key pose's `grab`): the trailing
   * hand's point moved onto its rail (the toes' or the heels'), at its place
   * between the rear foot and the front along the board, the wrist just over
   * the rail's edge: a hand on a point, as E's in the face, so the arm reaches
   * it and the spine bends toward it (`bendToReach`), handed over in time
   * (`reachHandover`). Drawn only: the physics' hand is not moved.
   */
  private grabRail(state: RiderVisualState): void {
    const { grab } = this.pose;
    const p = state.points;
    const regular = this.blend.stance === 'regular';
    const rear = p[regular ? POINT.rightFoot : POINT.leftFoot];
    const front = p[regular ? POINT.leftFoot : POINT.rightFoot];
    const inverse = this.turnParent.copy(state.boardQuaternion).invert();
    const along = (point: Vector3) => this.scratch.subVectors(point, state.boardPosition).applyQuaternion(inverse).add(BOARD_CENTRE).z;
    const z = along(rear) + (along(front) - along(rear)) * grab.along;
    // Regular's toes are the board's −x rail.
    const x = (regular ? -1 : 1) * Math.max(-1, Math.min(1, grab.rail)) * railHalfWidth(z);
    const rail = this.middle.set(x, deckAt(z) + RIG_DETAIL.grabAbove, z).sub(BOARD_CENTRE).applyQuaternion(state.boardQuaternion).add(state.boardPosition);
    p[regular ? POINT.rightHand : POINT.leftHand].lerp(rail, Math.max(0, Math.min(1, grab.share)) * state.standingBlend);
  }

  /**
   * The lead shoulder dropped (`RIG_DETAIL.shoulderBend`): `chestUp` bent as far
   * as brings the shoulders' line to the key pose's drop against the level (the
   * lead side lower), none where it already shows that much. First toward the
   * nose (the upper body over the front foot: the lead shoulder low, pointing
   * down the line), within `pitch`°, which keeps the trunk's tilt over the toes;
   * then sideways about where the chest faces for the rest, within `side`° (a
   * chest open toward the nose and tilted over the toes raises the lead
   * shoulder: geometry, not a choice). Each followed.
   */
  private shoulderBend(state: RiderVisualState, chestUp: Vector3): void {
    const { shoulderBend } = RIG_DETAIL;
    // The front foot's shoulder (Regular's left: the body's left), whichever way the chest faces.
    const lead = this.blend.stance === 'regular' ? 1 : -1;
    const wanted = -Math.sin((state.standingBlend * this.pose.shoulderDrop * Math.PI) / 180);
    const across = this.aimFrom;
    // The lead shoulder's height on the shoulders' line (unit), for the chest's up turned by `angle` about `axis`.
    const height = (axis: Vector3, angle: number) => {
      across.crossVectors(this.aimTo.copy(chestUp).applyAxisAngle(axis, angle), this.facing);
      const length = across.length();
      return length < 1e-9 ? 0 : (lead * across.y) / length;
    };
    // The least turn about `axis`, within `mostDegrees` either way (`toward`: one way only), that brings it down there,
    // or all of it the way it comes down.
    const solve = (axis: Vector3, mostDegrees: number, toward = 0) => {
      const now = height(axis, 0);
      if (now <= wanted || mostDegrees <= 0) return 0;
      const reach = (mostDegrees * Math.PI) / 180;
      const way = toward || (height(axis, reach) <= height(axis, -reach) ? 1 : -1);
      const most = way * reach;
      const far = height(axis, most);
      if (far >= now) return 0;
      if (far > wanted) return most;
      let low = 0;
      let high = most;
      for (let i = 0; i < 16; i += 1) {
        const middle = (low + high) / 2;
        if (height(axis, middle) > wanted) low = middle;
        else high = middle;
      }
      return high;
    };
    const nose = this.nose.copy(this.boardForward).setY(0);
    if (nose.lengthSq() > 1e-8) {
      // About the level axis across the nose: a turn toward the nose.
      const pitchAxis = this.pole2.crossVectors(WORLD_UP, nose.normalize()).normalize();
      chestUp.applyAxisAngle(pitchAxis, this.pitchFollower2.follow(solve(pitchAxis, shoulderBend.pitch, 1), state.clock));
    }
    chestUp.applyAxisAngle(this.facing, this.dropFollower.follow(solve(this.facing, shoulderBend.side), state.clock));
  }

  /**
   * The phase's own clock: how long the drawn phase has run, s, from the drawn
   * state's clock (remote surfers alike); unknown (a fresh solve, a gap) counts
   * as long since.
   */
  private trackPhase(state: RiderVisualState): number {
    const dt = state.clock - this.phaseClock;
    if (!(dt >= 0 && dt < 0.25)) this.phaseSince = Number.NaN;
    else if (state.phase !== this.phaseName) {
      // When the ride says it began (`phaseBegan`), since the last picture; else now, as a slow picture first shows it.
      this.phaseSince = state.phaseBegan > this.phaseClock - 0.02 && state.phaseBegan <= state.clock ? state.phaseBegan : state.clock;
    }
    if (!(dt >= 0 && dt < 0.25)) this.turnedAt = -Infinity;
    else if (this.switchWas !== RIG_SWITCHES.bodyMoves) {
      this.turnedAt = state.clock;
      Object.assign(this.palmwardWas, this.palmward);
      // Halfway up, the rest of the way is as without the switch: the hands from there over to where that has them (`plantHands`).
      if (Number.isFinite(this.riseSince)) for (const side of SIDES) this.pressHands[side].x = this.handPlace(side, this.pressHands[side].z + BOARD_CENTRE.z, TAKE_OFF.hand) - BOARD_CENTRE.x;
      this.riseSince = Number.NaN;
    }
    this.switchWas = RIG_SWITCHES.bodyMoves;
    this.phaseFresh = state.phase !== this.phaseName && Number.isFinite(this.phaseSince);
    this.phaseName = state.phase;
    this.phaseClock = state.clock;
    if (state.ownRise) this.followOwnRise(state);
    return Number.isFinite(this.phaseSince) ? state.clock - this.phaseSince : Number.POSITIVE_INFINITY;
  }

  /**
   * The upright body's own shape's share (the hinge, the relaxed arms): from the
   * landing's start (`uprightBlend`), and standing whole once landed (the
   * standing cues' own blend eases in only from standing). A rider read fresh
   * standing has `standingBlend` ahead of `uprightBlend`, as before.
   */
  private bodyBlend(state: RiderVisualState): number {
    if (state.phase === 'standing') return Math.max(state.standingBlend, state.uprightBlend);
    return state.phase === 'landing' ? state.uprightBlend : 0;
  }

  /**
   * How far the lying key pose is drawn (`TAKE_OFF.fade`): prone, all of it but
   * where a duck-dive's press takes over (the physics' own posture); pushing, it
   * hands over to the push's points over the push's first `fade`; lying back
   * down, it comes in over the last `fade` of it.
   */
  private lyingPoseShare(state: RiderVisualState, phaseTime: number): number {
    const { fade } = TAKE_OFF;
    // Handed over by 0.15 of the press, before its hands slide forward to straight arms on the rails at 0.3: still handing
    // over then, the switch's blend swung the arms across the body.
    if (state.phase === 'prone') return 1 - smooth(state.duck / 0.15);
    if (state.phase === 'push') return 1 - smooth(phaseTime / (this.rising ? GET_UP.chest.fade : PUSH_TIME * fade));
    if (state.phase === 'recover') return smooth((phaseTime / RECOVER_TIME - (1 - fade)) / fade);
    return 0;
  }

  /** A point in the board's frame (about its centre of mass), into `out`. */
  private toBoard(state: RiderVisualState, point: Vector3, out: Vector3): Vector3 {
    return out.copy(point).sub(state.boardPosition).applyQuaternion(this.boardInverse.copy(state.boardQuaternion).invert());
  }

  /** A point of the board's frame in the world, into `out`. */
  private fromBoard(state: RiderVisualState, local: Vector3, out: Vector3): Vector3 {
    return out.copy(local).applyQuaternion(state.boardQuaternion).add(state.boardPosition);
  }

  /**
   * Lying, the drawn places the physics leaves open, moved in the state's
   * points: the legs together (the lying key pose's, by its share); pushing,
   * the hips held low through the press and the hands flat beside the lower ribs
   * (`TAKE_OFF.press`, `hand`).
   */
  private placeLying(state: RiderVisualState, phaseTime: number): void {
    const p = state.points;
    const local = this.placeLocal;
    if (this.lyingShare > 0) {
      const half = this.lying.feet / 2;
      for (const index of [POINT.leftFoot, POINT.rightFoot]) {
        this.toBoard(state, p[index], local);
        local.x += (Math.sign(local.x) * Math.min(Math.abs(local.x), half) - local.x) * this.lyingShare;
        this.fromBoard(state, local, p[index]);
      }
    }
    if (state.phase !== 'push' || this.rising) return;
    const s = Math.min(1, phaseTime / PUSH_TIME);
    const { press, hand } = TAKE_OFF;
    // Where the push began (its first solve, or this one): the hips as they lay, and the hands' places beside the lower
    // ribs, planted on the deck (the board's frame, about its centre of mass).
    if (this.pressSince !== this.phaseSince || !Number.isFinite(this.phaseSince)) {
      this.pressSince = this.phaseSince;
      this.toBoard(state, p[POINT.pelvis], this.pressHips);
      const z = this.pressHips.z + BOARD_CENTRE.z + hand.ribs * (this.spineBase + this.trunkLength);
      for (const side of SIDES) {
        this.pressHands[side].set(this.handPlace(side, z, hand), deckAt(z) + hand.above, z).sub(BOARD_CENTRE);
      }
    }
    // The hips held where they lay through the press, the physics' pelvis shown as the press comes on.
    this.toBoard(state, p[POINT.pelvis], local);
    local.lerp(this.pressHips, 1 - smooth((s - press.from) / (1 - press.from)));
    this.fromBoard(state, local, p[POINT.pelvis]);
    // The hands placed flat on their places.
    const place = smooth(phaseTime / hand.place);
    for (const side of SIDES) {
      const index = side === 'left' ? POINT.leftHand : POINT.rightHand;
      this.toBoard(state, p[index], local).lerp(this.pressHands[side], place);
      this.fromBoard(state, local, p[index]);
    }
  }

  /**
   * Pushing (`TAKE_OFF.press`), the chest's line over the deck, rad, the arms
   * push it to: the elbows extending on their schedule, the shoulders as far
   * from the planted hands as the arms then reach, found on the skeleton (its
   * hips at the drawn pelvis, the lower back lifting `arch` of the chest) by
   * halving. Leaves the hips and spine posed for it (the solve poses them again).
   */
  private pressChest(state: RiderVisualState, s: number): number {
    const { press } = TAKE_OFF;
    const reach = this.elbowReach(press.elbow + (180 - press.elbow) * smooth((s - press.begin) / (press.straight - press.begin)));
    // The chest high, within `lift`° of the physics' own trunk (the push's end is its), brought under it smoothly
    // (`softCap` over `liftEase`°): a hard cap kinked the chest's rate as it took hold and let go, and the nearly
    // straight arms read the kink as a jump at the elbows. Never lower than the physics' own trunk (eased the same
    // way): the hips rising over the planted hands would fold the chest flat over them; instead the straight arms
    // lift the hands off the deck (the reach begins).
    const own = Math.asin(Math.max(-1, Math.min(1, this.pressUp.dot(this.boardUp)))) / DEG;
    const most = Math.max(0, own + press.lift);
    const top = 85;
    const solved = this.chestAt(state, state.points[POINT.pelvis], press.arch, reach, 0, top);
    const capped = softCap(solved, Math.min(top, most), press.liftEase);
    const floored = -softCap(-capped, -Math.max(0, own), press.liftEase);
    return Math.max(0, floored) * DEG;
  }

  /**
   * The chest's line over the deck, degrees between `least` and `top`, that has the shoulders `reach` m from the planted hands: found on the
   * skeleton (its hips at `hips`, the lower back lifting `arch` of the chest, and `round` degrees more) by halving. Leaves the hips and spine posed for it.
   */
  private chestAt(state: RiderVisualState, hips: Vector3, arch: number, reach: number, least: number, top: number, round = 0): number {
    const p = state.points;
    const distanceAt = (degrees: number) => {
      this.overDeck(arch * degrees + round, this.up);
      this.forward.copy(this.boardUp).negate();
      this.perpendicular(this.forward, this.up);
      this.hipsForward.copy(this.forward);
      this.facing.copy(this.forward);
      this.placeHips(this.pressAt.copy(hips));
      this.orientSpine(this.overDeck(degrees, this.pressLine));
      let sum = 0;
      for (const side of SIDES) sum += this.bones.get(BONES.arm[side])!.getWorldPosition(this.pressAt).distanceTo(p[side === 'left' ? POINT.leftHand : POINT.rightHand]);
      return sum / 2;
    };
    if (distanceAt(top) <= reach) return top;
    if (distanceAt(least) >= reach) return least;
    let low = least;
    let high = top;
    // To 0.08°, far under what shows (each step poses the hips and the spine).
    for (let i = 0; i < 10; i += 1) {
      const middle = (low + high) / 2;
      if (distanceAt(middle) < reach) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  }

  /** The chest's line over the deck, degrees, that has the drawn shoulders on a body's own trunk (`line` rad over the deck, from its `hips`), the lower back as `rising` has it: found by halving (as `chestAt`). */
  private chestAlong(hips: Vector3, rising: GettingUp, line: number): number {
    const over = (degrees: number): number => {
      this.overDeck(rising.arch * degrees + rising.round, this.up);
      this.forward.copy(this.boardUp).negate();
      this.perpendicular(this.forward, this.up);
      this.hipsForward.copy(this.forward);
      this.facing.copy(this.forward);
      this.placeHips(this.pressAt.copy(hips));
      this.orientSpine(this.overDeck(degrees, this.pressLine));
      const neck = this.bones.get(BONES.neck)!.getWorldPosition(this.pressAt).sub(hips);
      return Math.atan2(neck.dot(this.boardUp), neck.dot(this.boardForward));
    };
    let [low, high] = [-40, 85];
    if (over(low) >= line) return low;
    if (over(high) <= line) return high;
    for (let i = 0; i < 11; i += 1) {
      const middle = (low + high) / 2;
      if (over(middle) < line) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  }

  /** The chest's pushed line, rad, no faster than a brisk trunk bend (`TAKE_OFF.press.rate`) from the last solve's; a `fresh` push takes it as it is. */
  private followPress(state: RiderVisualState, solved: number, fresh = this.phaseFresh && state.phase === 'push'): number {
    const dt = state.clock - this.pressClock;
    const most = TAKE_OFF.press.rate * dt;
    const angle = fresh || !(dt > 0 && dt < 0.25) ? solved : this.pressAngle + Math.max(-most, Math.min(most, solved - this.pressAngle));
    if (dt !== 0) {
      this.pressAngle = angle;
      this.pressClock = state.clock;
    }
    return this.pressAngle;
  }

  /**
   * `?bodyMoves=clips`: how far the surfer is on the way up (`GET_UP`), from the push's start until the hands leave the deck in the landing;
   * none for one whose push wasn't seen beginning, or whose buttons aren't known (another player's), who gets up as before.
   */
  private wayUp(state: RiderVisualState): GettingUp | undefined {
    if (RIG_SWITCHES.bodyMoves !== 'clips' || !Number.isFinite(state.held.stick) || !Number.isFinite(this.phaseSince)) return undefined;
    if (state.phase === 'push') {
      // Switched on since the push began, the surfer gets up as they began to.
      if (this.phaseSince < this.turnedAt) return undefined;
      this.riseSince = this.phaseSince;
    } else if (state.phase !== 'landing' || !(Math.abs(this.phaseSince - this.riseSince - PUSH_TIME) < 0.1)) return undefined;
    const t = state.clock - this.riseSince;
    if (state.ownRise) {
      const { time, off } = ownTimes(state);
      // The hands left while a picture was late: the way up's end is drawn once more, for the stand to take over from, not from where the body had been before.
      if (t < GET_UP.hands.leave || (this.rising && state.clock - this.drawnClock > LATE_PICTURE)) return ownGettingUp(time, t < GET_UP.hands.leave ? off : -1, this.risingNow);
      return undefined;
    }
    return t < GET_UP.hands.leave ? gettingUp(t, this.risingNow) : undefined;
  }

  /**
   * A surfer with a body of their own (`state.ownRise`): the way up is as far on as that body is (`ownWayUp`). Everything drawn of it reads its time from when it began, so that is moved to
   * where it would have begun, and what else began with it.
   */
  private followOwnRise(state: RiderVisualState): void {
    const { time, off } = ownTimes(state);
    if (!Number.isFinite(this.phaseSince)) return;
    const was = this.riseSince;
    const began = state.clock - ownWayUp(time, off);
    if (state.phase === 'push') this.phaseSince = began;
    else if (!Number.isFinite(was)) return;
    else if (state.phase === 'landing') this.phaseSince = began + PUSH_TIME;
    if (this.pressSince === was) this.pressSince = began;
    if (Number.isFinite(this.swingStart)) this.swingStart += began - was;
    this.riseSince = began;
  }

  /**
   * Getting up, the planted hands stay where they are on the deck, however the drawn trunk is still catching up with the solve (the smoothing
   * layer carries the trunk and each arm on by themselves): the arm from its drawn shoulder to the hand's place, bent as it was drawn.
   */
  private plantHands(state: RiderVisualState): void {
    const { rising } = this;
    const since = state.clock - this.riseSince;
    // `?fallUp=on`: thrown off with the hands down, they let go with the body. Without, they were back on the deck for as long as getting up has them there, the body gone.
    const thrown = RIG_SWITCHES.fallUp === 'on' && state.phase === 'fallen';
    const up = !thrown && (rising !== undefined || (since >= 0 && since < GET_UP.hands.leave + GET_UP.off.hands));
    // That, or the switch turned off with the hands down: let go of where they are over a moment, not in one picture.
    const lets = up ? 1 : 1 - smooth(thrown ? this.fall.weights.since / HANDS_THROWN : (state.clock - this.turnedAt) / CLIPS.hand.in);
    if (up) this.plantShare = rising ? smooth((rising.hands - 0.6) / 0.4) : 1 - this.handsOff(state);
    const share = this.plantShare * lets;
    if (!(share > 0)) {
      this.plantShare = 0;
      return;
    }
    const { shoulder: from, elbow, wrist } = this.joints;
    for (const side of SIDES) {
      const hand = this.bones.get(BONES.hand[side])!;
      hand.updateWorldMatrix(true, false);
      const lies = hand.getWorldQuaternion(this.handLies);
      from[side].setFromMatrixPosition(this.bones.get(BONES.arm[side])!.matrixWorld);
      elbow[side].setFromMatrixPosition(this.bones.get(BONES.foreArm[side])!.matrixWorld);
      wrist[side].setFromMatrixPosition(hand.matrixWorld);
      const place = this.placeLocal.copy(this.pressHands[side]);
      place.y += GET_UP.tips.up * (rising ? rising.tips : 1);
      const lifted = this.layHand(state, side, share, lies, up ? this.fromBoard(state, place, this.stepAt) : undefined);
      // A body of its own takes its hands off the deck again before it lets go: from where they lie on it.
      if (state.ownRise) ownHandLifts(state, place);
      const target = up ? this.fromBoard(state, place, this.stepAt).addScaledVector(this.boardUp, lifted).lerp(wrist[side], 1 - share) : this.fromBoard(state, this.plantedAt[side], this.stepAt).lerp(wrist[side], 1 - lets);
      // Leaving, the hand comes up off the deck before it goes anywhere: hanging down already, its fingers went through.
      if (up && !rising) target.addScaledVector(this.boardUp, GET_UP.off.lift * Math.sin((Math.PI * (since - GET_UP.hands.leave)) / GET_UP.off.hands) ** 2);
      const pole = this.handScratch.copy(elbow[side]).sub(this.middle.copy(from[side]).lerp(wrist[side], 0.5));
      // Nearly straight, the elbow stays behind: on the round back where the solve had it, whichever side of the line the smoothing has left it on.
      if (this.ownBack) pole.addScaledVector(this.elbowSide[side], BACK.arms.side);
      else pole.addScaledVector(this.boardForward, -0.02);
      const upper = this.direction.subVectors(elbow[side], from[side]).normalize();
      const upperAt = this.hint.subVectors(wrist[side], elbow[side]).normalize();
      solveTwoBone(from[side], this.upperArm, this.lowerArm, target, pole, elbow[side], wrist[side]);
      this.swingBone(BONES.arm[side], upper, this.scratch.subVectors(elbow[side], from[side]).normalize());
      // The forearm turned with the upper arm: from where that left it.
      upperAt.applyQuaternion(this.swingBy);
      this.swingBone(BONES.foreArm[side], upperAt, this.scratch.subVectors(wrist[side], elbow[side]).normalize());
      // As the shoulders pass over it at their highest a straight arm ends a little over the hand's place: further up on the fingertips, until
      // the first of its places is down again.
      const over = this.scratch.subVectors(wrist[side], target).dot(this.boardUp);
      if (rising && over > 0 && this.palmParts.length > 0) {
        const lowest = Math.min(...this.palmParts.map((part) => part.over));
        const steeper = Math.min(...this.palmParts.map(({ long, down, over: clear }) =>
          Math.asin(Math.min(0.99, (down + over + clear - lowest) / long)) - Math.asin(Math.min(0.99, down / long))));
        // About the hand's own width: it doesn't roll on the deck that falls off there.
        const across = this.palmAcross.applyQuaternion(this.palmRoll).normalize();
        if (across.dot(this.scratch.crossVectors(this.boardUp, this.palmAlong)) < 0) across.negate();
        lies.premultiply(this.swingBy.setFromAxisAngle(across, Math.max(0, steeper)));
      }
      hand.quaternion.copy(hand.parent!.getWorldQuaternion(this.turnParent).invert().multiply(lies));
      hand.updateMatrixWorld(true);
      if (up) this.toBoard(state, wrist[side], this.plantedAt[side]);
    }
  }

  /**
   * A planted hand lies on the deck as it is made: rolled about its own line, by `share`, until its knuckles lie along the deck (at rest
   * the surfers' hands lie some 30 degrees over to the little finger's side), into `lies`. How much higher its wrist is to be than at `place`, m, for
   * the lowest of it to touch: the heel, or the fingertips once it is up on those.
   */
  private layHand(state: RiderVisualState, side: Side, share: number, lies: Quaternion, place?: Vector3): number {
    this.palmParts.length = 0;
    const fingers = BONES.fingers[side].slice(1).map((finger) => finger.map((name) => this.bones.get(name)));
    if (fingers.some((finger) => finger.some((bone) => !bone))) return 0;
    const wrist = this.joints.wrist[side];
    const off = (bone: Bone | undefined, out: Vector3) => bone!.getWorldPosition(out).sub(wrist);
    const { palmAlong: along, palmAcross: across, palmBack: back, palmSpot: spot, palmFrom: from } = this;
    const long = off(fingers[1][0], along).length();
    along.divideScalar(long);
    off(fingers[0][0], across).sub(off(fingers[3][0], from)).projectOnPlane(along);
    back.crossVectors(along, across);
    // The deck there falls off toward the rail, and the palm with it.
    const { x, z } = this.toBoard(state, spot.copy(along).multiplyScalar(PALM.middle * long).add(place ?? wrist), from).add(BOARD_CENTRE);
    const reach = PALM.reach;
    const falls = (drawnDeckAt(x + reach, z) - drawnDeckAt(x - reach, z)) / (2 * reach);
    const deck = this.palmDeck.set(-falls, 1, 0).normalize().applyQuaternion(state.boardQuaternion);
    const up = back.dot(deck);
    const roll = PALM.thumb * DEG * Math.sign(up) - Math.atan(across.dot(deck) / up);
    this.palmRoll.setFromAxisAngle(along, Math.max(-PALM.roll * DEG, Math.min(PALM.roll * DEG, roll)) * share);
    lies.premultiply(this.palmRoll);
    if (!place) return 0;
    const under = (thick: number) => {
      const down = -spot.dot(this.boardUp);
      const reaches = spot.length();
      const at = this.toBoard(state, spot.add(place), from).add(BOARD_CENTRE);
      this.palmParts.push({ long: reaches, down, over: at.y - drawnDeckAt(at.x, at.z) - thick * long });
    };
    spot.copy(along).multiplyScalar(PALM.heel[0] * long);
    under(PALM.heel[1]);
    for (const [first, middle, last] of fingers) {
      off(first, spot).applyQuaternion(this.palmRoll);
      under(PALM.knuckles);
      off(last, spot);
      off(middle, from).sub(spot).setLength(-PALM.tips[0] * long);
      spot.add(from).applyQuaternion(this.palmRoll);
      under(PALM.tips[1]);
    }
    return Math.max(-PALM.most, Math.min(PALM.most, -Math.min(...this.palmParts.map((part) => part.over))));
  }

  /** A hand's place across the board pressed on the deck `z` m along it, m. */
  private handPlace(side: Side, z: number, { apart, inboard }: { apart: number; inboard: number }): number {
    return (side === 'left' ? 1 : -1) * Math.min(apart / 2, railHalfWidth(z) - inboard);
  }

  /** A bone turned the shortest way so that what pointed along `was` points along `now` (its turn left in `swingBy`). */
  private swingBone(name: string, was: Vector3, now: Vector3): void {
    const bone = this.bones.get(name)!;
    this.swingBy.setFromUnitVectors(was, now);
    const turned = bone.getWorldQuaternion(this.turnWorld).premultiply(this.swingBy);
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.turnParent).invert().multiply(turned));
    bone.updateMatrixWorld(true);
  }

  /** How far the hands have let go of the deck after getting up, over `time` s (`GET_UP.off`), 0 to 1; 1 for one who didn't just get up. */
  private handsOff(state: RiderVisualState, time: number = GET_UP.off.hands): number {
    const since = state.clock - this.riseSince - GET_UP.hands.leave;
    // Standing in the very step the hands of a body of its own let go: still where the way up left it, though the clock's rounding has it a hair before.
    if (since < 0 && state.ownRise && state.phase === 'standing') return 0;
    return since >= 0 && since < time ? minimumJerk(since / time) : 1;
  }

  /** Getting up, in the state's points: the hips held where they lay, then the ride's; each hand from where it was drawn to its place on the deck, and there until it leaves. */
  private placeRising(state: RiderVisualState, rising: GettingUp): void {
    const p = state.points;
    const local = this.placeLocal;
    const { hands, tips } = GET_UP;
    if (this.pressSince !== this.riseSince) {
      this.pressSince = this.riseSince;
      this.toBoard(state, p[POINT.pelvis], this.pressHips);
      const z = state.ownRise ? state.ownRise.hands + BOARD_CENTRE.z : this.pressHips.z + BOARD_CENTRE.z + hands.ribs * (this.spineBase + this.trunkLength);
      for (const side of SIDES) {
        const x = this.handPlace(side, z, hands);
        this.pressHands[side].set(x, drawnDeckAt(x, z) + hands.above, z).sub(BOARD_CENTRE);
        this.riseHands[side].copy(this.diveHandFrom[side]);
      }
    }
    // Their own way over the board; across it, with the ride's balance as far as the planted hands let them.
    const across = this.toBoard(state, p[POINT.pelvis], local).x;
    local.copy(this.pressHips);
    local.x += rising.hips * (Math.sign(across) * softCap(Math.abs(across), 0.025, 0.02) - local.x);
    local.y += rising.over;
    local.z += rising.ahead;
    // A body of its own has them where it has them.
    if (!state.ownRise) this.fromBoard(state, local, p[POINT.pelvis]);
    else this.trunkOnDeck(state);
    for (const side of SIDES) {
      local.copy(this.riseHands[side]).lerp(this.pressHands[side], rising.hands);
      local.x += (side === 'left' ? 1 : -1) * hands.round * rising.arc;
      local.y += hands.over * rising.arc + tips.up * rising.tips;
      if (state.ownRise) ownHandLifts(state, local);
      this.fromBoard(state, local, p[side === 'left' ? POINT.leftHand : POINT.rightHand]);
    }
  }

  /** Getting up on a body of its own, in the state's points: the trunk no lower than its skin lies on the deck (`OWN.rests`), its line the same. */
  private trunkOnDeck(state: RiderVisualState): void {
    const { rests } = OWN;
    const hips = this.toBoard(state, state.points[POINT.pelvis], this.scratch);
    const up = smooth(ownTimes(state).time / rests.in) * softOver(rests.hips - (hips.y - deckAt(hips.z + BOARD_CENTRE.z) + BOARD_CENTRE.y), rests.band);
    if (up > 0) for (const index of [POINT.pelvis, POINT.torso, POINT.head]) state.points[index].addScaledVector(this.boardUp, up);
  }

  /** Getting up, the solved body on the board: what the stand takes over from as the hands leave (`handOver`). `chest`: its line. */
  private keepWay(state: RiderVisualState, chest: Vector3, hipsAt: Vector3): void {
    const inverse = this.boardInverse.copy(state.boardQuaternion).invert();
    const { way } = this;
    way.up.copy(this.up).applyQuaternion(inverse);
    way.chest.copy(chest).applyQuaternion(inverse);
    way.facing.copy(this.facing).applyQuaternion(inverse);
    way.hipsForward.copy(this.hipsForward).applyQuaternion(inverse);
    way.kneeFacing.copy(this.kneeFacing).applyQuaternion(inverse);
    this.toBoard(state, hipsAt, way.hips);
  }

  /** One of the way up's lines in the world, into `out`. */
  private offWay(state: RiderVisualState, key: 'up' | 'chest' | 'facing' | 'hipsForward' | 'kneeFacing', out: Vector3): Vector3 {
    return out.copy(this.way[key]).applyQuaternion(state.boardQuaternion);
  }

  /** The hands off the deck: the hips' place and turn and the trunk's go over from the way up's to the stand's, in their place. */
  private handOver(state: RiderVisualState, hipsAt: Vector3): void {
    hipsAt.lerp(this.fromBoard(state, this.way.hips, this.scratch), 1 - this.settles);
    for (const [key, to] of [['up', this.up], ['facing', this.facing], ['hipsForward', this.hipsForward], ['kneeFacing', this.kneeFacing]] as const) {
      turnToward(this.offWay(state, key, this.direction), this.scratch.copy(to).normalize(), key === 'kneeFacing' ? this.settles : this.goesOver, to);
    }
    this.perpendicular(this.hipsForward, this.up);
    this.bodyUp.copy(this.up);
  }

  /** A bone's turn on the board, kept while getting up (`way`), and gone over from as the hands leave. */
  private keepTurn(state: RiderVisualState, name: string, kept: Quaternion): void {
    if (!this.rising && !(this.goesOver < 1)) return;
    const bone = this.bones.get(name)!;
    const now = bone.getWorldQuaternion(this.turnWorld);
    if (this.rising) {
      kept.copy(this.boardInverse.copy(state.boardQuaternion).invert()).multiply(now);
      return;
    }
    const from = this.footTurn.copy(state.boardQuaternion).multiply(kept).slerp(now, this.goesOver);
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.turnParent).invert().multiply(from));
    bone.updateMatrixWorld(true);
  }

  /** How much of the get-up is drawn on its own clock, from start to end without a jump (`BodyInertia.apply`): all of the body on the way up, the hips and the legs as the hands leave. */
  get gettingUp(): 'body' | 'legs' | undefined {
    if (this.rising) return 'body';
    return this.settles < 1 ? 'legs' : undefined;
  }

  /** Remembers where the feet stand, before the smoothing of the bones (`PosedBody.update`). */
  markFeet(state: RiderVisualState): void {
    this.stands = RIG_SWITCHES.bodyMoves === 'clips' && state.phase === 'standing' && this.swingShare >= 1 && !this.gettingUp;
    if (!this.stands) return;
    for (const { foot, ankle, turn } of this.held) {
      foot.getWorldPosition(ankle);
      foot.getWorldQuaternion(turn);
    }
  }

  /** The neck half way between the chest and the head again, after the smoothing of each bone by itself (`?backShape=human`). */
  shareNeck(clock: number): void {
    if (this.ownBack) this.shareLook(clock);
  }

  /** The feet kept there after it (`feetHeld.ts`), and their soles as the rig has them if `flat`; fallen, the body goes on from there. */
  holdFeet(state: RiderVisualState, flat = true): void {
    const hips = this.bones.get(BONES.hips)!;
    const dt = state.clock - this.heldAt;
    this.heldAt = state.clock;
    if (this.stands) holdFeet(hips, this.held, this.upperLeg, this.lowerLeg, this.heldBy, flat);
    else if (this.heldBy.some((way) => way.lengthSq() > 0)) {
      const left = dt >= 0 && dt < 0.25 ? Math.exp(-HELD.rate * dt) : 0;
      for (const way of this.heldBy) if (way.multiplyScalar(left).lengthSq() < 1e-8) way.set(0, 0, 0);
      moveFeet(hips, this.held, this.upperLeg, this.lowerLeg, this.heldBy);
    }
  }

  /** The hips moved back (`CLIPS.hips`) as the trunk's `line` goes further over than the ride's (`up`), by `share`: the body stays over its feet. */
  private hipsBack(up: Vector3, line: Vector3, share: number, hipsAt: Vector3): void {
    const { hips } = CLIPS;
    for (const direction of [this.levelled(this.handNose, this.handToes).nose, this.handToes]) {
      const back = hips.lever * (line.dot(direction) - up.dot(direction));
      hipsAt.addScaledVector(direction, -share * Math.sign(back) * softCap(Math.abs(back), hips.most, 0.03));
    }
  }

  /** Getting up, the chest's line over the deck, rad: the arms open on their clock, then keep the shoulders over the hands while the hips come up. */
  private chestOverHands(state: RiderVisualState, rising: GettingUp, hips: Vector3): number {
    if (state.ownRise) return this.chestAlong(hips, rising, Math.asin(Math.max(-1, Math.min(1, this.pressUp.dot(this.boardUp))))) * DEG;
    const { press } = TAKE_OFF;
    const top = Math.min(85, Math.max(0, Math.asin(Math.max(-1, Math.min(1, this.pressUp.dot(this.boardUp)))) / DEG + press.lift));
    const { lay, low } = GET_UP.chest;
    return softCap(this.chestAt(state, hips, rising.arch, this.elbowReach(rising.elbow), lay + (low - lay) * rising.hips, 85, rising.round), top, press.liftEase) * DEG;
  }

  /** Getting up, the head (into `direction`, its up, and `hint`, where it looks): the eyes ahead over the water, as far up as the neck bends back. */
  private risingHead(chestUp: Vector3, share: number): void {
    const chest = Math.asin(Math.max(-1, Math.min(1, chestUp.dot(WORLD_UP)))) / DEG;
    const down = Math.max(GET_UP.look, 90 - GET_UP.neck - chest) * DEG;
    this.middle.copy(this.boardNose).multiplyScalar(Math.cos(down)).addScaledVector(WORLD_UP, -Math.sin(down));
    this.hint.normalize().lerp(this.middle, share);
    this.direction.normalize().lerp(this.scratch.copy(WORLD_UP).multiplyScalar(Math.cos(down)).addScaledVector(this.boardNose, Math.sin(down)), share);
  }

  /** Pushing, the elbow's side: back along the body, a little up; getting up as in the clips (`rises`) also out (`ELBOWS`). */
  private pushElbow(side: Side, rises: boolean, out: Vector3): Vector3 {
    out.copy(this.boardForward).negate().addScaledVector(this.boardUp, rises ? ELBOWS.up : 0.3);
    if (rises) out.addScaledVector(this.left, side === 'left' ? ELBOWS.out : -ELBOWS.out);
    return out.normalize();
  }

  /** Getting up, the planted hand: flat on the deck, the fingers to the nose, then tilted up onto the fingertips (into `forearm`, its line, and `hint`, its back). */
  private plantedHand(rising: GettingUp, forearm: Vector3, hint: Vector3): void {
    const flat = rising.hands;
    const tilt = -GET_UP.tips.tilt * rising.tips;
    turnToward(forearm, this.overDeck(tilt, this.scratch), flat, forearm);
    hint.normalize().lerp(this.overDeck(90 + tilt, this.scratch), flat);
  }

  /**
   * `?bodyMoves=clips`, lying: the heels up behind in the last strokes before a wave (the catch) and as the hands go down; getting up, the
   * legs long behind the hips, the toes trailing on the deck, until the feet swing under (the ride's come in along the deck, on the knees).
   */
  private layLeg(state: RiderVisualState, side: Side, hip: Vector3, sit: number, target: Vector3, climbOn = 1): void {
    if (RIG_SWITCHES.bodyMoves !== 'clips' || !Number.isFinite(state.held.stick)) return;
    const { rising } = this;
    const caught = this.water.weights.catch * (1 - sit);
    const before = state.phase === 'prone' ? this.heelsUp.follow(LYING.shins * (1 - sit) + (1 - LYING.shins) * caught, state.clock) : this.heelsUp.value;
    const comes = rising ? smooth((state.clock - this.riseSince) / GET_UP.heels.from) : 0;
    const own = before * (1 - comes);
    const up = rising ? own + (1 - own) * rising.heels : before;
    const local = this.toBoard(state, hip, this.kneeDrive);
    const foot = this.toBoard(state, target, this.kneeNose);
    const long = this.trailLength;
    if (rising) {
      foot.z = Math.min(foot.z, this.trailBehind(local, foot.y));
      // Straight behind the hips: the ride's drift across under them.
      foot.x += rising.trail * (this.toBoard(state, state.points[POINT.pelvis], this.scratch).x + (side === 'left' ? 1 : -1) * GET_UP.heels.apart - foot.x);
    }
    if (up > 1e-4) {
      const { heels } = GET_UP;
      const turned = up * ((side === 'left') === (state.stance === 'regular') ? heels.front : heels.rear) * DEG;
      // Coming down again the knee ends as bent as that reach has it: straighter, and bent again as the heel arrived, it was thrown 10 cm.
      const least = rising ? comes * Math.acos((long * long - this.upperLeg ** 2 - this.lowerLeg ** 2) / (2 * this.upperLeg * this.lowerLeg)) : 0;
      const bend = Math.hypot(turned, least);
      // The thigh stays where it lies, the shin turns up about the knee.
      const line = this.scratch.subVectors(foot, local).normalize();
      const rise = this.handScratch.set(0, 1, 0).addScaledVector(line, -line.y).normalize();
      const raised = this.stepAt.copy(local).addScaledVector(line, this.upperLeg + this.lowerLeg * Math.cos(bend)).addScaledVector(rise, this.lowerLeg * Math.sin(bend));
      // Sitting, the leg is the sit's.
      // Climbing on, a leg is laid once its foot is behind the hip: on its way under it there is no line to lie along, and the foot went round about the hip at a whole leg's length.
      const laid = climbOn < 1 && RIG_SWITCHES.fallBody === 'muscles' && !this.climbFromDive ? smooth((climbOn - CLIMB_LEG.from) / (CLIMB_LEG.to - CLIMB_LEG.from)) : 1;
      foot.lerp(raised, laid * (rising ? (comes < 1 ? 1 : smooth(turned / (HEEL_DOWN * DEG))) : (1 - sit) * smooth(up / LYING.shins)));
    }
    this.fromBoard(state, foot, target);
  }

  /**
   * Getting up, as the hips leave and the shins come down a knee would go into the deck: it goes out to its side, about the line from the hip to
   * the ankle, just as far as it takes for it to lie on the deck (`KNEE_SKIN`), and where that isn't enough the ankle comes up by the rest.
   */
  private liftKnee(state: RiderVisualState, side: Side, hip: Vector3, target: Vector3, pole: Vector3): void {
    const knee = this.joints.knee[side];
    const over = () => {
      const { x, y, z } = this.toBoard(state, knee, this.scratch).add(BOARD_CENTRE);
      // Behind the tail more, by as much as it is off it.
      return y - drawnDeckAt(x, z) - KNEE_SKIN.thick + Math.max(0, Math.abs(z) - BOARD_LENGTH / 2);
    };
    const height = over();
    if (!(height < KNEE_SKIN.near)) return;
    // From `near` on it comes to lie there softly: where the depth begins, the way out to the side would begin with a jump.
    const wanted = KNEE_SKIN.soft * Math.log(1 + Math.exp(height / KNEE_SKIN.soft));
    const axis = this.kneeAxis.subVectors(target, hip).normalize();
    const middle = this.kneeMiddle.subVectors(knee, hip).projectOnVector(axis).add(hip);
    const down = this.kneeDown.subVectors(knee, middle);
    const out = this.kneeOut.crossVectors(axis, down);
    if (out.dot(this.strokeOffset.crossVectors(this.boardUp, this.boardForward)) < 0 === (side === 'left')) out.negate();
    const turn = (angle: number) => {
      knee.copy(middle).addScaledVector(down, Math.cos(angle)).addScaledVector(out, Math.sin(angle));
      return over();
    };
    let least = 0;
    let most = KNEE_SKIN.out * DEG;
    const short = wanted - turn(most);
    if (short < 0) for (let n = 0; n < 10; n += 1) {
      const angle = (least + most) / 2;
      if (turn(angle) < wanted) least = angle;
      else most = angle;
    }
    pole.copy(down).multiplyScalar(Math.cos(most)).addScaledVector(out, Math.sin(most));
    if (short > 0) target.addScaledVector(this.boardUp, (short * (this.upperLeg + this.lowerLeg)) / this.upperLeg);
    solveTwoBone(hip, this.upperLeg, this.lowerLeg, target, pole, knee, this.joints.ankle[side]);
  }

  /** A leg trailing behind the hips: within the reach the landing's legs have before the hips come down for them (`dropToReach`). */
  private get trailLength(): number {
    return (RIG_DETAIL.legReach - 1.5 * RIG_DETAIL.legEase) * this.legLength;
  }

  /** How far along the board (its z) an ankle `height` over it trails behind a `hip`, the leg at its length. */
  private trailBehind(hip: Vector3, height: number): number {
    const down = hip.y - height;
    return hip.z - Math.sqrt(Math.max(0, this.trailLength ** 2 - down * down));
  }

  /** Getting up as in the clips, a foot in the air comes no further from its hip than the leg reaches: a wave's face throws the hips well ahead of the feet. */
  private trailFoot(hip: Vector3, target: Vector3): void {
    const leg = this.kneeNose.subVectors(target, hip);
    const distance = leg.length();
    const reach = softCap(distance, RIG_DETAIL.legReach * this.legLength, RIG_DETAIL.legEase * this.legLength);
    if (reach < distance) target.copy(hip).addScaledVector(leg, reach / distance);
  }

  /**
   * The pop-up's feet planted (`TAKE_OFF.touch`, `lift`): from the landing's
   * start each foot point swings on a minimum-jerk arc above the deck from where
   * its lying ankle was to its stance point, and lands on it at `touch` of the
   * reach, both together; they never slide along the deck. The front foot is
   * lifted through under the body, the back one turned across the stringer. In
   * the state's points, so everything drawn after reads the swung feet.
   */
  private swingFeet(state: RiderVisualState): void {
    const p = state.points;
    const local = this.placeLocal;
    const recent = state.clock - this.liftOffClock;
    if (state.phase === 'landing' && this.phaseFresh && recent >= 0 && recent < 0.25) {
      for (const side of SIDES) {
        // The lying ankle's place, as the foot point an upright ankle stands over (the sole under it, the heel behind).
        // Getting up as in the clips, drawn on after the rising hips until the landing began, where a slow picture took that in.
        const from = this.swungFrom[side].copy(this.liftOff[side]);
        const rate = this.liftOffRate[side];
        const missed = this.phaseSince - this.liftOffClock;
        if (missed > 0.002) {
          const hips = this.toBoard(state, p[POINT.pelvis], local);
          from.x += hips.x - this.liftOffHips.x;
          rate.z = (this.trailBehind(hips, from.y) - this.trailBehind(this.liftOffHips, from.y)) / recent;
          from.z += rate.z * missed;
        }
        rate.setX(0).setY(0);
        this.swingFrom[side].copy(this.liftOff[side]).add(local.set(0, -this.soleHeight, this.heelToMidfoot));
      }
      this.swingStart = this.phaseSince;
    }
    this.swingShare = 1;
    for (const side of SIDES) this.footSwing[side].share = this.footSwing[side].time = 1;
    if (!Number.isFinite(this.swingStart)) return;
    this.stepping = Math.abs(this.swingStart - this.riseSince - PUSH_TIME) < 0.1;
    const { feet } = GET_UP;
    const touch = this.stepping ? feet.front : TAKE_OFF.touch;
    this.stepFeet = state.ownRise ? OWN.feet : feet;
    const lift = this.stepping ? this.stepFeet.lift : TAKE_OFF.lift;
    const s = (state.clock - this.swingStart) / (LANDING_TIME * touch);
    if (!(s >= 0 && s < 1) || (!Number.isFinite(this.phaseSince) && state.phase === 'landing')) {
      this.swingStart = Number.NaN;
      return;
    }
    this.swingShare = minimumJerk(s);
    this.stancePoint.left.copy(p[POINT.leftFoot]);
    this.stancePoint.right.copy(p[POINT.rightFoot]);
    const left = this.toBoard(state, p[POINT.leftFoot], this.middle).z;
    const right = this.toBoard(state, p[POINT.rightFoot], this.middle).z;
    for (const side of SIDES) {
      const index = side === 'left' ? POINT.leftFoot : POINT.rightFoot;
      const front = side === 'left' ? left >= right : right > left;
      // Getting up as in the clips, the rear foot lands first.
      const own = this.stepping && !front ? Math.min(1, (s * touch) / feet.rear) : s;
      const height = this.stepping ? footArc(own) : 16 * own * own * (1 - own) * (1 - own);
      this.footSwing[side].share = minimumJerk(own);
      this.footSwing[side].time = own;
      this.footSwing[side].lift = height * (front ? lift.front : lift.rear);
      this.toBoard(state, p[index], local);
      local.sub(this.swingFrom[side]).multiplyScalar(minimumJerk(own)).add(this.swingFrom[side]);
      local.y += height * (front ? lift.front : lift.rear);
      this.fromBoard(state, local, p[index]);
    }
  }

  /**
   * Landing, a hand from where the push left it about its shoulder (on the
   * deck, or lifted by the straight arm) straight to its relaxed place low and forward over
   * `TAKE_OFF.armsIn` s: the physics' landing hands are held out along the
   * board, nearly opposite the relaxed ones about the shoulder, and turning
   * between them flipped the arm.
   */
  private landingArm(state: RiderVisualState, side: Side, shoulder: Vector3, target: Vector3, phaseTime: number): void {
    const relaxed = this.relaxedHand(state, side, shoulder, this.relaxedAt);
    target.copy(this.liftOffHand[side]).applyQuaternion(state.boardQuaternion).add(shoulder).lerp(relaxed, smooth(phaseTime / TAKE_OFF.armsIn));
  }

  /** How far a swinging foot has turned from how it lay to how it lands. */
  private footTurn01(side: Side): number {
    const { share, time } = this.footSwing[side];
    return this.stepping ? footTurned(time, this.stepFeet) : share;
  }

  /** A swinging foot's bone (the foot, the toes) turned from how it lay (`lay`, on the board) toward how it lands, by its swing's `share`. */
  private turnFootFrom(state: RiderVisualState, name: string, lain: Quaternion, share: number): void {
    const bone = this.bones.get(name)!;
    const landed = bone.getWorldQuaternion(this.turnWorld);
    const lay = this.footTurn.copy(state.boardQuaternion).multiply(lain);
    lay.slerp(landed, share);
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.turnParent).invert().multiply(lay));
    bone.updateMatrixWorld(true);
  }

  /**
   * Stepping onto the deck (`?bodyMoves=clips`), the toes still trail as the ankle comes down on its arc: where they would go into the deck
   * they bend, the foot tips up a little, and by as much as is left the ankle comes higher.
   */
  private liftToes(state: RiderVisualState, side: Side, hip: Vector3, target: Vector3, pole: Vector3): void {
    const foot = this.bones.get(BONES.foot[side])!;
    const toe = this.bones.get(BONES.toe[side])!;
    foot.getWorldQuaternion(this.footKept);
    toe.getWorldQuaternion(this.toeKept);
    // How the toes are turned from where they lie flat, and with that where they point and what is up for them.
    const turned = this.toeFlat.invert().premultiply(this.toeKept);
    const ahead = this.toeAhead.copy(this.footDirection).applyQuaternion(turned);
    const over = this.toeUp.copy(this.boardUp).applyQuaternion(turned);
    toe.getWorldPosition(this.toeAt);
    const { time } = this.footSwing[side];
    const share = smooth(time / TOES.start) * (1 - smooth((time - TOES.end) / (1 - TOES.end)));
    const bendUp = (by: number, most: number): Quaternion => {
      this.toeBend.setFromAxisAngle(this.toeSpot.crossVectors(ahead, this.boardUp).normalize(), Math.min(by, most * DEG * share));
      ahead.applyQuaternion(this.toeBend);
      over.applyQuaternion(this.toeBend);
      this.toeKept.premultiply(this.toeBend);
      return this.toeBend;
    };
    const deeper = this.toesUnder(state, side, TOES.toes) - Math.max(0, this.toesUnder(state, side, TOES.foot));
    if (deeper > 0) bendUp(deeper / (TOES.toes[1][1] * this.footRun), TOES.bend);
    const under = Math.max(this.toesUnder(state, side, TOES.foot), this.toesUnder(state, side, TOES.toes));
    if (under > 0) {
      const long = this.toeSpot.subVectors(this.toeAt, this.joints.ankle[side]).projectOnPlane(this.boardUp).length();
      const tip = bendUp(under / Math.max(this.footRun / 2, long), TOES.tip);
      this.toeAt.sub(this.joints.ankle[side]).applyQuaternion(tip).add(this.joints.ankle[side]);
      this.footKept.premultiply(tip);
    }
    const lift = Math.max(this.toesUnder(state, side, TOES.foot), this.toesUnder(state, side, TOES.toes)) * share;
    if (lift > 0) {
      target.addScaledVector(this.boardUp, lift);
      // The knee comes up with it.
      pole.normalize().addScaledVector(this.boardUp, lift / TOES.knee);
      solveTwoBone(hip, this.upperLeg, this.lowerLeg, target, pole, this.joints.knee[side], this.joints.ankle[side]);
      this.aimLimb(BONES.upLeg[side], BONES.leg[side], hip, this.joints.knee[side], this.joints.ankle[side], pole, false);
    } else if (!(deeper > 0 || under > 0)) return;
    for (const [bone, kept] of [[foot, this.footKept], [toe, this.toeKept]] as const) {
      bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.turnParent).invert().multiply(kept));
      bone.updateMatrixWorld(true);
    }
  }

  /**
   * How far the deepest of the `balls` (`TOES`) reaches into the deck, m. Beside the board or behind it less, by as much as it is off it: it comes
   * up as it comes over the edge.
   */
  private toesUnder(state: RiderVisualState, side: Side, balls: (typeof TOES)['foot' | 'toes']): number {
    const { toeSpot, toeLocal, toeAhead, toeUp } = this;
    let deepest = -Infinity;
    for (const [out, ahead, thick] of balls) {
      toeLocal.crossVectors(toeUp, toeAhead).multiplyScalar((side === 'left' ? out : -out) * this.footRun);
      toeSpot.copy(this.toeAt).add(toeLocal).addScaledVector(toeAhead, ahead * this.footRun).addScaledVector(toeUp, thick - (this.soleHeight - this.footDrop));
      const { x, y, z } = this.toBoard(state, toeSpot, toeLocal).add(BOARD_CENTRE);
      deepest = Math.max(deepest, deckAt(z) + thick - y - Math.max(0, Math.abs(z) - BOARD_LENGTH / 2, Math.abs(x) - railHalfWidth(z)));
    }
    return deepest;
  }

  /** The board's nose turned `degrees` up off the deck toward its normal (a lying line over the deck), into `out`. */
  private overDeck(degrees: number, out: Vector3): Vector3 {
    const angle = degrees * DEG;
    return out.copy(this.boardForward).multiplyScalar(Math.cos(angle)).addScaledVector(this.boardUp, Math.sin(angle));
  }

  /** The world's up turned `degrees` toward the board's levelled nose (sitting, the trunk's line), into `out`. */
  private sitUp(degrees: number, out: Vector3): Vector3 {
    const nose = this.sitNose.copy(this.boardForward).setY(0);
    if (nose.lengthSq() < 1e-8) nose.set(0, 0, 1);
    nose.normalize();
    const angle = degrees * DEG;
    return out.copy(WORLD_UP).multiplyScalar(Math.cos(angle)).addScaledVector(nose, Math.sin(angle));
  }

  /**
   * Sitting (`SIT.hipsOver`), where the hips bone goes: the hip joints on the
   * deck's stringer between the physics' pelvis and torso points along it (the
   * prone body's mass, where the board floats it), the bone above them along
   * the seated trunk.
   */
  private sitHips(state: RiderVisualState, out: Vector3): Vector3 {
    const p = state.points;
    const z = (this.toBoard(state, p[POINT.pelvis], this.middle).z + this.toBoard(state, p[POINT.torso], this.middle).z) / 2 + BOARD_CENTRE.z;
    this.middle.set(0, deckAt(z) + SIT.hipsOver, z).sub(BOARD_CENTRE);
    this.fromBoard(state, this.middle, out);
    return out.addScaledVector(this.sitUp(SIT.lean, this.middle), this.hipDrop);
  }

  /** A way in the board's frame (out across toward the side's rail, up, toward the nose; `SIT`'s), in the world, into `out` (unit). */
  private sitWay(state: RiderVisualState, way: readonly number[], side: Side, out: Vector3): Vector3 {
    return out.set((side === 'left' ? 1 : -1) * way[0], way[1], way[2]).normalize().applyQuaternion(state.boardQuaternion);
  }

  /**
   * Sitting, a leg's ankle target and knee pole blended toward the straddle's
   * (`SIT`): the thigh out over the rail, the shin hanging from the knee, the
   * knee bending toward the nose; the foot out to the side before it drops, so
   * it clears the tail as it swings from lying.
   */
  private sitLeg(state: RiderVisualState, side: Side, hip: Vector3, sit: number, target: Vector3, pole: Vector3): void {
    const thigh = this.sitWay(state, SIT.thigh, side, this.sitThigh);
    const shin = this.sitWay(state, SIT.shin, side, this.sitShin);
    const ankle = this.sitAt.copy(hip).addScaledVector(thigh, this.upperLeg).addScaledVector(shin, this.lowerLeg);
    const from = this.toBoard(state, target, this.placeLocal);
    const to = this.toBoard(state, ankle, this.middle);
    from.x += (to.x - from.x) * smooth(2 * sit);
    from.y += (to.y - from.y) * sit;
    from.z += (to.z - from.z) * sit;
    this.fromBoard(state, from, target);
    pole.lerp(this.middle.copy(thigh).sub(shin).normalize(), sit);
  }

  /** Sitting, a hand target and elbow pole blended toward the straddle's: on its thigh (`SIT.hands`), within `reach` of the arm, the elbow out and back. */
  private sitHand(state: RiderVisualState, side: Side, shoulder: Vector3, sit: number, target: Vector3, pole: Vector3): void {
    const { along, above, inside, reach } = SIT.hands;
    const rest = this.sitAt.copy(this.joints.hip[side]).lerp(this.joints.knee[side], along).addScaledVector(WORLD_UP, above);
    rest.addScaledVector(this.sitWay(state, [-1, 0, 0], side, this.middle), inside);
    if (this.lap) this.layOnLap(state, this.lap[side], side, shoulder, sit, rest);
    // Resting, within a soft elbow's reach: where the thigh is further, the hand rests short of it, above it.
    this.softReach(shoulder, this.pressAt.copy(rest), rest, reach);
    target.lerp(rest, sit);
    pole.lerp(this.sitWay(state, [1, 0, -0.8], side, this.middle), sit);
  }

  /**
   * Sitting with a `lap`: where the wrist of a hand lying on this thigh goes (`LAP`), into `out`, and the hand's way on from it (`lapWay`). Until the
   * surfer sits it goes to where the thigh will lie, not after the thigh as it swings round from behind.
   */
  private layOnLap(state: RiderVisualState, heights: readonly number[], side: Side, shoulder: Vector3, sit: number, out: Vector3): Vector3 {
    const { along, up } = this.lapWay[side], { hip, knee } = this.lapThigh;
    this.sitHips(state, hip).addScaledVector(this.sitUp(SIT.lean, up), -this.hipDrop).addScaledVector(this.sitWay(state, [1, 0, 0], side, up), this.hipHalfWidth);
    knee.copy(hip).addScaledVector(this.sitWay(state, SIT.thigh, side, up), this.upperLeg);
    const there = smooth((sit - LAP.there) / (1 - LAP.there));
    hip.lerp(this.joints.hip[side], there);
    knee.lerp(this.joints.knee[side], there);
    const hand = this.handLength, most = SIT.hands.reach * this.armLength;
    along.subVectors(knee, hip);
    const long = along.length();
    along.divideScalar(long);
    up.copy(WORLD_UP).addScaledVector(along, -along.y).normalize();
    // How far along the thigh the arm reaches: the distance only grows from its top to the knee.
    let near = LAP.at[0], far = LAP.at[LAP.at.length - 1];
    for (let i = 0; i < 24; i += 1) {
      const t = (near + far) / 2;
      if (lapPoint(hip, knee, up, heights, t, hand, out).distanceTo(shoulder) < most) near = t; else far = t;
    }
    const at = softCap(LAP.along, near, LAP.ease);
    lapPoint(hip, knee, up, heights, at + hand / long, hand, along);
    lapPoint(hip, knee, up, heights, at, hand, out);
    // A fold of the cloth between the wrist and the fingers lifts the whole hand.
    const fold = lapFold(heights, at, hand / long);
    along.sub(out).normalize();
    out.addScaledVector(up, fold);
    up.addScaledVector(along, -along.dot(up)).normalize();
    return out;
  }

  /** Forgets the last solve's motion: the next hinges, and swings its arms, at once (a new tile of the surfer sheet, a teleport). */
  reset(): void {
    this.fall.reset();
    this.fallFromSet = false;
    this.diveSince = Number.NaN;
    this.diveClock = Number.NaN;
    this.trail.reset();
    this.diveWas = false;
    this.climbFromDive = false;
    this.duckClock = Number.NaN;
    this.diveFromSet = false;
    this.reelClock = Number.NaN;
    this.climbing = false;
    this.climbOnSince = Number.NaN;
    this.phaseClock = Number.NaN;
    this.phaseSince = Number.NaN;
    this.liftOffClock = Number.NaN;
    this.swingStart = Number.NaN;
    this.pressSince = Number.NaN;
    this.liftOffHandClock = Number.NaN;
    this.water.reset();
    this.bodyMoves.reset();
    this.paddleMoves.reset();
    this.riseSince = Number.NaN;
    this.drawnClock = Number.NaN;
    this.hingeClock = Number.NaN;
    this.hingeAngle = 0;
    this.physicsTrunk = false;
    this.armClock = Number.NaN;
    this.alarmClock = Number.NaN;
    this.reachClock = Number.NaN;
    this.hingeFollower.reset();
    this.roomFollower.reset();
    this.tallFollower.reset();
    this.deepFollower.reset();
    this.stages.reset();
    for (const follower of this.bendFollower) follower.reset();
    this.pitchFollower.reset();
    this.yawFollower.reset();
    this.leanFollower.reset();
    for (const side of SIDES) for (const follower of [...this.kneeFollowers[side], ...this.ankleFollowers[side]]) follower.reset();
    this.swing.reset();
    this.breathing.reset();
    this.armTurn = 0;
    this.riseFollower.reset();
    this.dropFollower.reset();
    this.pitchFollower2.reset();
    this.chestFollower.reset();
    this.aimFollower.reset();
    this.hipsFollower.reset();
    this.chestTurned.reset();
    this.hipsTurned.reset();
    for (const follower of this.steerFollowers) follower.reset();
    this.pumpLift = 0;
  }

  /** Poses the hips and the trunk's frame hinged by `angle`, rad, the pelvis back as far as keeps the centre of mass. */
  private poseHinge(state: RiderVisualState, angle: number): void {
    const { unhinged, left, levelForward } = this;
    this.up.copy(unhinged.up).applyAxisAngle(left, angle);
    this.hipsForward.copy(unhinged.hipsForward).applyAxisAngle(left, angle);
    this.facing.copy(unhinged.facing).applyAxisAngle(left, angle);
    // Step 3.5h: with the physics owning the trunk, it owns the mass-position correction too - `partPosition`
    // subtracts the physics' own `localCenter`, so the drawn pelvis already moves back as the trunk folds. A second
    // shift here would move it twice, and `physicsTrunk` holds whatever angle is still being walked out.
    const back = angle <= 0 || this.physicsTrunk ? 0 : this.backForMass(state, angle);
    this.placeHips(this.hipsAt.copy(unhinged.hips).addScaledVector(levelForward, -back));
  }

  /**
   * `?bodyMoves=clips` (docs/superpowers/specs/2026-12-23-human-movement-design.md): the upper body from what the player
   * holds, each part on its own clock (`BodyMoves`), standing; undefined off the switch, before the stand, and for a surfer
   * whose buttons aren't known (another player's), whose body is drawn as before. Taken over from the landing where it
   * was drawn, with the speed it had.
   */
  private moveUpperBody(state: RiderVisualState): BodyPose | undefined {
    if (RIG_SWITCHES.bodyMoves !== 'clips' || !Number.isFinite(state.held.stick)) return undefined;
    const { bodyMoves, drawnUpper, drawnSpeed } = this;
    Object.assign(this.heldWas, this.heldNow);
    const nose = Math.asin(Math.max(-1, Math.min(1, this.boardForward.y))) / DEG;
    // Down the face or up it, as the board has lain for a while (`RIDING`): its small nods are the legs' business.
    const slope = Math.max(-1, Math.min(1, this.slopeFollower.follow(nose, state.clock) / CLIPS.slope.whole));
    if (state.phase === 'landing') {
      const held = Object.assign(this.heldNow, state.held, { steep: 0, slope, snap: 0, board: undefined });
      if (this.rising) return undefined;
      if (bodyMoves.movement === 'stand' && bodyMoves.running(state.clock)) return bodyMoves.update(state.clock, held, this.blend.stance);
      this.landedSince = this.phaseSince;
      // Off the deck, once its place has been seen in two pictures.
      if (this.drawnCount < 2 || !(state.clock > this.drawnClock && state.clock - this.drawnClock < LONGEST_PICTURE)) return undefined;
      return this.standUp(state, held);
    }
    // How far the board stands on its tail, its nose up: a turn there is the turn off the top (`TOP`).
    const steep = Math.max(0, this.steepFollower.follow(smooth((nose - TOP.from) / (TOP.whole - TOP.from)), state.clock));
    const held = Object.assign(this.heldNow, state.held, { steep, slope, snap: Number.isFinite(state.snap) ? state.snap : 0, board: this.boardNow(state, nose) });
    if (!bodyMoves.running(state.clock) && state.clock > this.drawnClock && state.clock - this.drawnClock < LONGEST_PICTURE) {
      // A slow picture took in the hands' leaving and the stand: the same way up all the same.
      if (state.clock - this.riseSince - GET_UP.hands.leave < state.clock - this.drawnClock) {
        this.landedSince = this.riseSince + PUSH_TIME;
        return this.standUp(state, held);
      }
      return bodyMoves.take(state.clock, held, this.blend.stance, drawnUpper, drawnSpeed);
    }
    return bodyMoves.update(state.clock, held, this.blend.stance);
  }

  /** What the board, its nose `nose` degrees up, and the hips over it do in the ride (`BoardNow`). */
  private boardNow(state: RiderVisualState, nose: number): BoardNow {
    const { board } = this;
    const heels = this.blend.stance === 'regular' ? 1 : -1;
    const p = state.points;
    // Its left rail up is toward Regular's toes.
    const across = this.scratch.set(1, 0, 0).applyQuaternion(state.boardQuaternion).y;
    const feet = [p[POINT.leftFoot], p[POINT.rightFoot]] as const;
    const pelvis = this.rideHips.addVectors(p[POINT.pelvis], this.behind);
    const hips = this.handScratch.addVectors(...feet).multiplyScalar(-0.5).add(pelvis);
    board.climb = state.climb;
    board.heading = Math.atan2(this.boardNose.x, this.boardNose.z);
    // The nose itself (`boardForward`), seen from above.
    board.points = Math.atan2(this.boardForward.x, this.boardForward.z);
    board.nose = nose;
    board.lean = (-heels * Math.asin(Math.max(-1, Math.min(1, across)))) / DEG;
    // Heels: the board's left for Regular, square to its nose on the level.
    board.out = heels * (hips.x * this.boardNose.z - hips.z * this.boardNose.x);
    // Square to the nose itself: on a standing board the level heading is another one.
    board.hang = Math.atan2((heels * (hips.z * this.boardForward.x - hips.x * this.boardForward.z)) / Math.max(1e-3, Math.hypot(this.boardForward.x, this.boardForward.z)), hips.y) / DEG;
    board.twist = (heels * state.twist) / DEG;
    board.legs = (pelvis.distanceTo(feet[0]) + pelvis.distanceTo(feet[1])) / (2 * this.legLength);
    return board;
  }

  /** Up off the deck (`BodyMoves.stand`), from the moment the hands left it, whichever picture shows it first. */
  private standUp(state: RiderVisualState, held: Parameters<BodyMoves['stand']>[2]): BodyPose {
    const left = this.riseSince + GET_UP.hands.leave;
    const at = left > this.drawnClock && left < state.clock ? left : state.clock;
    // A button first seen with it was pressed after it, as far as anyone knows.
    const pose = this.bodyMoves.stand(at, this.landedSince, at < state.clock ? this.heldWas : held, this.blend.stance, this.drawnUpper);
    return at < state.clock ? this.bodyMoves.update(state.clock, held, this.blend.stance) : pose;
  }

  /** The body's line `nose`° and `toes`° from the world's upright, turned over toward them together, in the heading's frame (`levelled`). */
  private swung(nose: number, toes: number, from: Vector3, out: Vector3): Vector3 {
    const angle = Math.hypot(nose, toes);
    out.copy(from);
    if (angle < 1e-6) return out;
    const frame = this.levelled(this.handNose, this.handToes);
    const s = Math.sin(angle * DEG) / angle;
    return out.multiplyScalar(Math.cos(angle * DEG)).addScaledVector(frame.nose, nose * s).addScaledVector(frame.toes, toes * s);
  }

  /** A body part's facing, `yaw`° from the nose toward the toes upright, turned over with its line `up` the shortest way. */
  private faced(yaw: number, up: Vector3, out: Vector3): Vector3 {
    const { nose, toes } = this.levelled(this.handNose, this.handToes);
    out.copy(nose).multiplyScalar(Math.cos(yaw * DEG)).addScaledVector(toes, Math.sin(yaw * DEG));
    return out.applyQuaternion(this.turn.setFromUnitVectors(WORLD_UP, up));
  }

  /** Where a part faces, taken back upright from its line `up` (`faced`, the other way about), degrees from the nose toward the toes. */
  private facedYaw(facing: Vector3, up: Vector3): number {
    const { nose, toes } = this.levelled(this.handNose, this.handToes);
    const level = this.scratch.copy(facing).applyQuaternion(this.turn.setFromUnitVectors(up, WORLD_UP));
    return Math.atan2(level.dot(toes), level.dot(nose)) / DEG;
  }

  /** How far a direction is swung over from `from` (the world's up or down), degrees toward the nose and toward the toes (`swung`, the other way about). */
  private swingOf(direction: Vector3, from: Vector3, out: { nose: number; toes: number }): { nose: number; toes: number } {
    const frame = this.levelled(this.handNose, this.handToes);
    const n = direction.dot(frame.nose);
    const t = direction.dot(frame.toes);
    const level = Math.hypot(n, t);
    const angle = Math.atan2(level, direction.dot(from)) / DEG;
    out.nose = level < 1e-9 ? 0 : (angle * n) / level;
    out.toes = level < 1e-9 ? 0 : (angle * t) / level;
    return out;
  }

  /** How much of the deep turn toward the heels (`DEEP`) the ride's own lean brings in, as far as the arm has come into the turn. */
  private deepShare(arm: ArmPose): number {
    return (arm.deep ?? 0) * smooth((-this.rideAcross - DEEP.from) / (DEEP.whole - DEEP.from));
  }

  /**
   * The trunk where the upper body's own movement has it (`clips`): toward the nose from the world's upright, with a share
   * of how the ride's body leans more or less than it usually does (`CLIPS.ride`), and toward the toes past the
   * share of the ride's own lean across it keeps, less in a squat (`CLIPS.squat`; `hipsHigh` the ride's hips from its feet, m). The pelvis takes most of the fold and the spine the rest, rounded; and the hips go the other way as
   * far as keeps the body over the feet, back over the rear foot (`CLIPS.hips`). `hipsAt`, `up`, the facings and `clipsChest`.
   */
  private clipsTrunk(clips: BodyPose, hipsHigh: number, hipsAt: Vector3): void {
    const { up } = this;
    const ride = this.swingOf(up, WORLD_UP, this.rideSwing);
    // Below a quarter of the body's height the hips go on down and the trunk comes up again: a squat, not more fold.
    const low = minimumJerk(Math.max(0, Math.min(1, (CLIPS.squat.from - hipsHigh) / (CLIPS.squat.from - CLIPS.squat.whole))));
    // Off the top the clip's shape is whole: neither the ride's lean nor the squat comes in (`alone`).
    const own = clips.trunk.alone ?? 0;
    let nose = clips.trunk.nose * (1 - CLIPS.squat.back * low * (1 - own)) + (1 - own) * CLIPS.ride.share * (ride.nose - CLIPS.ride.usual);
    let toes = clips.trunk.lean * ride.toes + clips.trunk.toes * (1 - CLIPS.squat.up * low * (1 - own));
    // The resting fold, less and less as the board leans toward the heels; round at the top the body has its own shape.
    const rides = 1 - this.bodyMoves.ownHips;
    const fold = (clips.fold ?? 0) * rides * (1 - this.bodyMoves.drop.share) * (1 - smooth((-ride.toes - REST_FOLD.from) / (REST_FOLD.whole - REST_FOLD.from)));
    nose += fold * REST_FOLD.nose;
    toes += fold * REST_FOLD.toes;
    const angle = Math.hypot(nose, toes);
    const kept = softCap(angle, CLIPS.most + own * (CLIPS.top - CLIPS.most), 12);
    if (angle > kept) {
      nose *= kept / angle;
      toes *= kept / angle;
    }
    this.clipsOver = Math.min(angle, kept);
    const line = this.swung(nose, toes, WORLD_UP, this.clipsLine);
    // Just up on a body of its own, the trunk is that body's until the surfer is up. That one comes up straight over the board and the surfer rests folded to the toes: it goes round there about as far
    // over as the surfer rests, not up past it and down again.
    if (this.ownTrunk > 0) {
      const { meets, folds } = OWN.trunk;
      const over = kept + this.ownTrunk * (folds + softOver(Math.hypot(ride.nose, ride.toes) - folds, meets) - kept);
      const to = Math.atan2(toes, nose);
      const round = to + this.ownTrunk * (Math.atan2(ride.toes, ride.nose) - to);
      this.swung(over * Math.cos(round), over * Math.sin(round), WORLD_UP, line);
    }
    this.offDeck(line, this.bodyMoves.drop.share, hipsAt);
    const over = up.angleTo(line);
    const axis = this.bendAxis.crossVectors(up, line);
    // Round at the top the hips are the ride's own (clip 53: over the board, wherever the trunk goes).
    // So they are in the long turn back: the trunk laid over inward doesn't push them back over the board.
    this.hipsBack(up, line, rides, hipsAt);
    // As low as the shape has them (`BodyPose.sink`): the knees bend by it.
    hipsAt.addScaledVector(this.liftUp, -rides * (clips.sink ?? 0));
    this.clipsChest.copy(line);
    if (axis.lengthSq() > 1e-12) {
      axis.normalize();
      const pelvis = (CLIPS.pelvis + (CLIPS.straight - CLIPS.pelvis) * (clips.trunk.straight ?? 0)) * over;
      this.clipsChest.copy(up).applyAxisAngle(axis, 2 * over - pelvis);
      up.applyAxisAngle(axis, pelvis);
    }
    // Where the shoulders and the hips face, as from upright: turned over with the trunk, no twist of its own comes in.
    const deep = this.deepShare(clips.rear);
    const chest = clips.chest + deep * DEEP.chest;
    this.faced(chest, this.clipsChest, this.facing);
    this.faced(clips.hips + deep * DEEP.hips, up, this.hipsForward);
    this.faced(chest, WORLD_UP, this.chestAim);
    this.left.crossVectors(this.clipsChest, this.facing).normalize();
  }

  /** The body's line from the hips kept from leading the head through a standing deck (`CLIPS.head`), by `share`. In place. */
  private offDeck(line: Vector3, share: number, hipsAt: Vector3): void {
    if (share <= 0) return;
    const { far, off, band } = CLIPS.head;
    const normal = this.clearLine.copy(this.boardUp).normalize();
    const high = this.scratch.subVectors(hipsAt, this.feetMiddle).dot(normal);
    const at = line.dot(normal);
    const least = Math.min(0.9, (off - high) / far);
    const short = least + band - at;
    if (short <= 0) return;
    const to = at + share * (short < 2 * band ? (short * short) / (4 * band) : short - band);
    const level = Math.sqrt(Math.max(1e-6, 1 - at * at));
    line.addScaledVector(normal, -at).multiplyScalar(Math.sqrt(Math.max(0, 1 - to * to)) / level).addScaledVector(normal, to).normalize();
  }

  /**
   * An arm where its own movement has it (`arm`), hanging from its shoulder in the world's frame, so it hangs straight
   * whatever the trunk does; swung with a front pump (`swing`, + forward) as far as the ride swings its own hand; handed
   * over to a hand really at the water, on its rail or in the face as far as it is (`reaching`); and out to the sides as
   * the balance goes (`alarm`), as before. `target` in is the ride's hand, out the drawn wrist; `pole` the elbow's side.
   */
  private clipsArm(arm: ArmPose, deep: number, further: ArmPose['elbow'], swing: number, side: Side, shoulder: Vector3, target: Vector3, pole: Vector3, own = 0): void {
    const { arms } = RIG_DETAIL;
    const ride = this.rideHand.copy(target);
    const direction = this.swung(arm.nose, arm.toes, this.nose.copy(WORLD_UP).negate(), this.clipsHand);
    target.copy(shoulder).addScaledVector(direction, arm.reach * this.armLength);
    const { nose, toes } = this.levelled(this.handNose, this.handToes);
    const { elbow } = arm;
    pole.copy(WORLD_UP).multiplyScalar(elbow.up + deep * further.up).addScaledVector(nose, elbow.nose + deep * further.nose)
      .addScaledVector(toes, elbow.toes + deep * further.toes).normalize();
    if (Math.abs(swing) > 0) {
      const swung = this.spreadAt.copy(target).addScaledVector(this.boardForward, (swing > 0 ? 1 : FRONT_PUMP_ARM_BACK) * FRONT_PUMP_ARM_REACH * swing)
        .addScaledVector(this.boardUp, FRONT_PUMP_ARM_LIFT * Math.max(0, swing));
      this.blendAim(shoulder, target, swung, 1);
    }
    // Laid out in the long turn back the arms are out already, and keep their way there with the balance low.
    const alarm = this.alarm * (1 - own);
    if (alarm > 0) {
      const down = this.bend.copy(this.chestLine).negate();
      const out = this.aimAcross.copy(direction).addScaledVector(down, -direction.dot(down));
      if (out.lengthSq() < 0.04) out.addScaledVector(this.left, side === 'left' ? 0.3 : -0.3);
      const spread = this.spreadArm(shoulder, down, out.normalize(), Math.min(arms.alarmElevation, this.pose.alarm), Math.min(arms.alarmElbow, this.pose.alarmElbow), this.spreadAt);
      this.blendAim(shoulder, target, spread, alarm, Math.max(RIG_DETAIL.armReach * this.armLength, spread.distanceTo(shoulder), this.longArm(shoulder, target, own, alarm)));
    }
    if (this.reaching[side] > 0) this.blendAim(shoulder, target, ride, this.reaching[side], Math.max(RIG_DETAIL.armReach * this.armLength, this.longArm(shoulder, target, own, this.reaching[side])));
  }

  /** How long an arm of the long turn back (`own`, its share) may stay while it is handed over by `weight`, m: its own length with none of that, `armReach` with all of it. */
  private longArm(shoulder: Vector3, target: Vector3, own: number, weight: number): number {
    const least = RIG_DETAIL.armReach * this.armLength;
    return least + Math.max(0, shoulder.distanceTo(target) - least) * Math.min(1, 4 * own) * (1 - weight);
  }

  /**
   * `?topBody=on`, in the turn steeply up the wave: the whole arm swung forward about its shoulder, its elbow bent as it was, by what its upper arm points further behind the chest than a shoulder lets it
   * (`TOP_BODY.behind`), by `share`. The chest as this solve has it: from one collar bone's root to the other, and up to the neck.
   */
  private withinShoulder(shoulder: Vector3, target: Vector3, pole: Vector3, share: number): void {
    const { root, across, back, upper, turn } = this.shoulderScratch;
    const at = (name: string, out: Vector3) => out.setFromMatrixPosition(this.bones.get(name)!.matrixWorld);
    at(BONES.shoulder.left, across).sub(at(BONES.shoulder.right, root));
    at(BONES.neck, back).sub(at(BONES.spine[2], root)).cross(across).normalize();
    solveTwoBone(shoulder, this.upperArm, this.lowerArm, target, pole, upper, root);
    upper.sub(shoulder).normalize();
    const [most, band] = TOP_BODY.behind;
    const behind = Math.asin(Math.max(-1, Math.min(1, upper.dot(back)))) / DEG;
    const over = share * (behind - softCap(behind, most, band)) * DEG;
    if (over <= 1e-6) return;
    turn.setFromAxisAngle(across.crossVectors(back, upper).normalize(), over);
    target.sub(shoulder).applyQuaternion(turn).add(shoulder);
    pole.applyQuaternion(turn);
  }

  /** Round at the top toward the toes the front arm comes down past the outside of its own knee (`pastKnee`): swung about its shoulder, as long as it was. */
  private roundKnee(side: Side, shoulder: Vector3, target: Vector3, free: number): void {
    const share = free * this.bodyMoves.drop.rounding;
    if (share <= 0) return;
    const { hip, knee, ankle } = this.joints;
    const reach = target.distanceTo(shoulder);
    const toes = this.blend.stance === 'regular' ? 1 : -1;
    const palm = reach + CLIPS.clear.palm;
    // The palm, and the arm where it goes past the knee.
    for (const far of [palm, Math.min(knee[side].distanceTo(shoulder), palm)]) {
      const at = this.clearPalm.subVectors(target, shoulder).multiplyScalar(far / reach).add(shoulder);
      const push = pastKnee(hip[side], knee[side], ankle[side], at, toes, this.clearFrom);
      if (push.lengthSq() > 1e-12) target.copy(at).addScaledVector(push, share).sub(shoulder).setLength(reach).add(shoulder);
    }
  }

  /** A free hand kept out of the legs, the trunk and the deck (`CLIPS.clear`): pushed the shortest way out, and rather forward, by `share`. */
  private clearOfBody(state: RiderVisualState, side: Side, shoulder: Vector3, target: Vector3, share: number): void {
    if (share <= 0) return;
    const { clear } = CLIPS;
    const { hip, knee, ankle } = this.joints;
    // Up the wave at the top it gives way sooner and wider (`TOP_BODY.wide`): the push comes in softly there.
    const wide = smooth(this.bodyMoves.upWave / TOP_BODY.shoulder);
    const band = clear.band + wide * TOP_BODY.wide[1];
    const along = this.clearAlong.subVectors(target, shoulder).normalize();
    const palm = this.clearPalm.copy(target).addScaledVector(along, clear.palm);
    const from = this.clearFrom.copy(palm);
    const push = (a: Vector3, b: Vector3, apart: number) => {
      const least = apart + wide * TOP_BODY.wide[0];
      const line = this.clearLine.subVectors(b, a);
      const at = Math.max(0, Math.min(1, this.scratch.subVectors(palm, a).dot(line) / line.lengthSq()));
      const out = this.scratch.copy(a).addScaledVector(line, at).negate().add(palm);
      const near = out.length();
      if (near >= least + band) return;
      // Near the middle the nearest side turns over in a frame: there, in front.
      out.addScaledVector(this.kneeFacing, 0.15).normalize();
      const deep = least + band - near;
      palm.addScaledVector(out, deep < 2 * band ? (deep * deep) / (4 * band) : deep - band);
    };
    for (const leg of SIDES) {
      push(hip[leg], knee[leg], clear.thigh);
      push(knee[leg], ankle[leg], clear.shin);
    }
    push(this.hipsAt, this.bones.get(BONES.spine[2])!.getWorldPosition(this.clearChest), clear.trunk);
    target.addScaledVector(this.softPush(side, palm.sub(from), state.clock), share);
    // The wrist over the deck by the palm's length at the lowest (the hand bends up over it, `SurferHand`), out past the rail as low as it likes.
    const reach = target.distanceTo(shoulder);
    // On a board that stands on its tail the deck is beside the arm, not under it: the arm swings along it as long as it was, and folds only where it points straight at it.
    const into = -along.dot(this.clearLine.set(0, 1, 0).applyQuaternion(state.boardQuaternion));
    const slides = share * this.bodyMoves.offTop * (1 - smooth((into - 0.6) / 0.35));
    for (let i = 0; i < (slides > 0 ? SLIDES : 1); i += 1) {
      const { up, high, over } = this.deckUnder(state, palm.copy(target).addScaledVector(along, clear.heel));
      const low = clear.band - high;
      if (!(over > 0 && low > 0)) break;
      target.addScaledVector(up, share * over * low * Math.min(1, low / clear.band));
      if (slides <= 0) break;
      along.subVectors(target, shoulder);
      const now = along.length();
      target.addScaledVector(along.divideScalar(now), slides * (reach - now));
    }
  }

  /**
   * `?topBody=on`, in the turn steeply up the wave: the push that keeps a hand out of the body, followed softly (`TOP_BODY.push`), by as much as this is such a turn. The rear arm goes past the hip there within a tenth of a second,
   * and the push came and turned over in one picture: the elbow snapped by 14 degrees. In any other ride the push as it is.
   */
  private softPush(side: Side, push: Vector3, clock: number): Vector3 {
    const { was, at } = this.pushes[side];
    const dt = clock - at;
    this.pushes[side].at = clock;
    const { upWave } = this.bodyMoves;
    if (upWave > 0 && dt >= 0 && dt < 0.25) {
      was.lerp(push, 1 - Math.exp(-TOP_BODY.push * dt));
      push.lerp(was, smooth(upWave / TOP_BODY.shoulder));
    } else was.copy(push);
    return push;
  }

  /** A forearm kept out of both legs: the elbow gives way, and a free hand (`ArmClearance`). */
  private clearForearm(side: Side, shoulder: Vector3, target: Vector3, pole: Vector3, clock: number): void {
    const { hip, knee, ankle } = this.joints;
    const { legs } = this;
    for (const [i, leg] of SIDES.entries()) {
      legs[2 * i].from.copy(hip[leg]);
      legs[2 * i].to.copy(knee[leg]);
      legs[2 * i + 1].from.copy(knee[leg]);
      legs[2 * i + 1].to.copy(ankle[leg]);
    }
    this.forearms[side].clear(shoulder, this.upperArm, this.lowerArm, target, pole, legs, this.kneeFacing, 1 - this.reaching[side], clock);
  }

  /** How high a point is over the deck, m, along the deck's normal `up`, and how much of it is inside the rails, 0 to 1. */
  private deckUnder(state: RiderVisualState, point: Vector3): { up: Vector3; high: number; over: number } {
    const { clear } = CLIPS;
    const { deck } = this;
    const p = state.points;
    const from = this.scratch.subVectors(point, state.boardPosition);
    const across = Math.abs(from.dot(deck.up.set(1, 0, 0).applyQuaternion(state.boardQuaternion)));
    deck.over = smooth((clear.deck + clear.edge - across) / clear.edge);
    deck.up.set(0, 1, 0).applyQuaternion(state.boardQuaternion);
    deck.high = from.dot(deck.up) - this.scratch.copy(p[POINT.leftFoot]).add(p[POINT.rightFoot]).multiplyScalar(0.5).sub(state.boardPosition).dot(deck.up);
    return deck;
  }

  /**
   * `?bodyMoves=clips`: standing, the hands' own poses and their fingers (`SurferHand`) over the hands as drawn before, coming in
   * after the landing and going out in a fall over `CLIPS.hand.in` s. After the smoothing layer (`PosedBody.update`): a hand
   * follows its forearm as drawn. A hand on the tube's rail stays the rig's own. The switch turned off in a ride (its row in
   * the settings), they go out as in a fall, and turned on, come in as after the landing, slower (`HANDS_OVER`).
   */
  drawHands(state: RiderVisualState): void {
    // With muscles, thrown off the deck, they were let go before the arms' limits (`settleArms`).
    if (!this.settling) this.plantHands(state);
    for (const side of SIDES) {
      if (RIG_SWITCHES.bodyMoves !== 'clips' && this.handShare[side] === 0) {
        this.handClock[side] = state.clock;
        this.hands[side].reset();
      } else this.drawHand(state, side);
    }
  }

  private drawHand(state: RiderVisualState, side: Side): void {
    const dt = state.clock - this.handClock[side];
    this.handClock[side] = state.clock;
    const grabs = state.phase === 'standing' && this.isRearFoot(state, side) ? Math.max(0, Math.min(1, this.pose.grab.share)) * state.standingBlend : 0;
    const paddle = state.phase === 'prone' ? this.paddle : undefined;
    const wanted = this.clips ? 1 - grabs : paddle ? smooth(this.paddleShare * paddle.share) : 0;
    if (dt > 0 && dt < 0.25) {
      const turnedOn = RIG_SWITCHES.bodyMoves === 'clips' && state.clock - this.turnedAt < HANDS_OVER;
      const most = dt / (turnedOn ? HANDS_OVER : CLIPS.hand.in);
      this.handShare[side] += Math.max(-most, Math.min(most, wanted - this.handShare[side]));
    } else if (dt !== 0) {
      this.handShare[side] = wanted;
      this.hands[side].reset();
    }
    const share = smooth(this.handShare[side]);
    if (share <= 0) return;
    const { nose, toes } = this.levelled(this.handNose, this.handToes);
    const own = this.clipsHandNow[side];
    const shoulder = this.middle.setFromMatrixPosition(this.bones.get(BONES.arm[side])!.matrixWorld);
    const elbow = this.handElbow.setFromMatrixPosition(this.bones.get(BONES.foreArm[side])!.matrixWorld);
    const wrist = this.handWrist.setFromMatrixPosition(this.bones.get(BONES.hand[side])!.matrixWorld);
    const forearm = this.direction.subVectors(wrist, elbow).normalize();
    this.handBend.copy(elbow).sub(shoulder.lerp(wrist, 0.5));
    if (paddle) {
      // Paddling, the palm looks where the stroke has it: the elbow's side that gives such a back (`SurferHand`).
      const { back } = paddle.arms[side];
      const out = this.strokeOffset.crossVectors(this.boardUp, this.boardForward).multiplyScalar(side === 'left' ? 1 : -1);
      this.scratch.copy(out).multiplyScalar(back.out).addScaledVector(this.boardUp, back.up).addScaledVector(this.boardForward, back.nose);
      this.handBend.crossVectors(this.scratch, forearm).normalize().multiplyScalar(side === 'left' ? 0.1 : -0.1);
    }
    // The forearm takes half of the palm's turn.
    if (own.turn !== 0) this.turnBone(BONES.foreArm[side], forearm, (side === 'left' ? -0.5 : 0.5) * own.turn * DEG * share);
    this.hands[side].solve({
      forearm, bend: this.handBend, nose, toes, clock: state.clock, share, late: HAND_LATE,
      // The arm's own share of the touch: the ride's comes and goes in a frame.
      touch: this.clips ? this.reaching[side] : 0,
      // The older resting shape's hands stay as they were.
      withArm: this.clips && state.phase === 'standing' && RIG_SWITCHES.restPose !== 'tall',
      together: paddle !== undefined,
      deck: state.phase === 'standing' ? this.deckUnder(state, wrist) : undefined,
    }, own);
  }

  /** Before the stand, where the upper body is drawn and how fast it moves (`BodyMoves.take`'s channels): its own movements take over from there. */
  private keepUpperBody(state: RiderVisualState, chestUp: Vector3): void {
    if (RIG_SWITCHES.bodyMoves !== 'clips' || state.phase !== 'landing') {
      this.drawnCount = 0;
      return;
    }
    if (this.clips) return;
    const { drawnUpper: now, drawnSpeed: speed } = this;
    const dt = state.clock - this.drawnClock;
    if (dt === 0) return;
    this.drawnCount += 1;
    const set = (i: number, value: number) => {
      speed[i] = dt > 0 && dt < 0.1 ? (value - now[i]) / dt : 0;
      now[i] = value;
    };
    // The round back's as it was laid straight.
    const { up, hipsForward, facing } = this.ownBack ? this.laidFrom : this.laid;
    const chest = this.ownBack ? this.laidFrom.chestUp : chestUp;
    const trunk = this.swingOf(this.scratch.copy(up).add(chest).normalize(), WORLD_UP, this.rideSwing);
    // Its own whole, whatever the ride leans (`alone`).
    set(0, trunk.nose);
    set(1, trunk.toes);
    set(3, this.facedYaw(facing, chest));
    set(4, this.facedYaw(hipsForward, up));
    set(11, 0);
    set(12, 0);
    set(13, 0);
    set(now.length - 1, 1);
    for (const side of SIDES) {
      const i = this.isRearFoot(state, side) ? 8 : 5;
      const arm = this.scratch.subVectors(this.joints.wrist[side], this.joints.shoulder[side]);
      if (this.ownBack) arm.copy(this.straightArm[side]).clampLength(0, this.armLength);
      const length = arm.length();
      if (length < 1e-6) continue;
      const swing = this.swingOf(arm.divideScalar(length), this.nose.copy(WORLD_UP).negate(), this.rideSwing);
      set(i, swing.nose);
      set(i + 1, swing.toes);
      set(i + 2, length / this.armLength);
    }
    this.drawnClock = state.clock;
  }

  /** How far back along the level the pelvis goes, m, for the body hinged by `angle` to keep its centre of mass (a secant search). */
  private backForMass(state: RiderVisualState, angle: number): number {
    const miss = (back: number) => this.scratch.subVectors(this.massAt(state, angle, back, this.middle), this.unhinged.mass).dot(this.levelForward);
    let a = 0;
    let fa = miss(a);
    let b = 0.1;
    let fb = miss(b);
    for (let i = 0; i < 3 && Math.abs(fb) > 1e-4 && fb !== fa; i += 1) {
      const next = b - (fb * (b - a)) / (fb - fa);
      a = b;
      fa = fb;
      b = Math.max(0, Math.min(0.5, next));
      fb = miss(b);
    }
    return b;
  }

  /**
   * The body's centre of mass, hinged by `angle` with the pelvis `back` m along
   * the level, from the skeleton's lengths, the legs' reach to their ankles and
   * the physics' hands (Winter 2009's segment shares), into `out`. A model of the
   * body the solve will draw, before it draws it.
   */
  private massAt(state: RiderVisualState, angle: number, back: number, out: Vector3): Vector3 {
    const { unhinged, left, mass } = this;
    const up = this.hint.copy(unhinged.up).applyAxisAngle(left, angle);
    const chestUp = this.pole2.copy(unhinged.chestUp).applyAxisAngle(left, angle);
    const hips = mass.body.copy(unhinged.hips).addScaledVector(this.levelForward, -back);
    const sum = mass.sum.set(0, 0, 0);
    let total = 0;
    const add = (share: number, point: Vector3) => {
      sum.addScaledVector(point, share);
      total += share;
    };
    const spine = mass.spine.copy(hips).addScaledVector(up, this.spineBase);
    const neck = mass.neck.copy(chestUp).add(up).normalize().multiplyScalar(this.trunkLength).add(spine);
    add(0.081, this.direction.copy(neck).addScaledVector(chestUp, this.neckLength));
    add(0.355, this.direction.copy(spine).add(neck).multiplyScalar(0.5));
    for (const side of SIDES) {
      const hip = mass.modelHip.copy(hips).addScaledVector(up, -this.hipDrop).addScaledVector(left, side === 'left' ? this.hipHalfWidth : -this.hipHalfWidth);
      add(0.071, hip);
      mass.ankle.copy(this.legAim.ankle[side]);
      solveTwoBone(hip, this.upperLeg, this.lowerLeg, mass.ankle, this.legAim.pole[side], mass.knee, this.legAnkle);
      add(0.1, this.direction.copy(hip).add(mass.knee).multiplyScalar(0.5));
      add(0.0465, this.direction.copy(mass.knee).add(mass.ankle).multiplyScalar(0.5));
      add(0.0145, mass.ankle);
      // An arm from its shoulder (about the neck) to the physics' hand.
      add(0.05, this.direction.copy(neck).add(state.points[side === 'left' ? POINT.leftHand : POINT.rightHand]).multiplyScalar(0.5));
    }
    return out.copy(sum).divideScalar(total);
  }

  /**
   * How far the back goes over to what the law says for the fold (`backBend`), 0 to 1, and how much of the law that is (`lawNow`). Getting up
   * as in the clips, flatter (`BACK.rising`), as the legs swing under; stood up, from there to the whole law over `BACK.in` s; lying, pushing
   * up and fallen, none. A fresh solve takes it as it is.
   */
  private roundNow(state: RiderVisualState, upright: boolean, rising: boolean): number {
    const dt = state.clock - this.roundClock;
    this.roundClock = state.clock;
    if (rising || !upright) {
      this.roundIn = 0;
      this.roundFrom = upright ? smooth(Math.max(0, Math.min(1, (state.clock - this.phaseSince) / BACK.rising.in))) : 0;
      this.lawFrom = this.lawNow = upright ? BACK.rising.law : 1;
      this.roundOver = 0;
      return this.roundFrom;
    }
    if (dt > 0 && dt < 0.25) this.roundIn = Math.min(1, this.roundIn + dt / BACK.in);
    else if (dt !== 0) this.roundIn = 1;
    const over = smooth(this.roundIn);
    this.roundOver = over;
    this.lawNow = this.lawFrom + (1 - this.lawFrom) * over;
    return this.roundFrom + (1 - this.roundFrom) * over;
  }

  private lawFrom = 1;
  /** How far the back has gone over from getting up to the ride's own, 0 to 1. */
  private roundOver = 1;
  private lawNow = 1;
  private roundFrom = 0;
  private roundIn = 0;
  private roundClock = Number.NaN;

  /**
   * The back laid again as a body has it (`?backShape=human`), over the straight one of every pose: in the surfer's own curve,
   * and by its share (`roundNow`) as round as the body is folded (`backBend`), the pelvis left behind the trunk and the chest a little
   * ahead of it. The trunk's line (the spine's base to the neck) stays, and the neck as near as may be. A bend to the side
   * and the chest's turn stay too, as far as a back goes (`BACK.bent`; the turn only as the body stands: thrown about, it has no way round of its own).
   * Turns `up`, the hips, their facing, the chest's and `chestUp`.
   */
  private layBack(state: RiderVisualState, chestUp: Vector3, upright: boolean, rising: boolean): void {
    const { up, hipsForward, facing } = this;
    const { line, forward, side, thigh, neck } = this.backScratch;
    const at = (name: string, into: Vector3) => this.bones.get(name)!.getWorldPosition(into);
    const { laidFrom } = this;
    laidFrom.up.copy(up);
    laidFrom.hipsForward.copy(hipsForward);
    laidFrom.facing.copy(facing);
    laidFrom.chestUp.copy(chestUp);
    for (const one of SIDES) {
      this.restLocal(BONES.shoulder[one]);
      at(BONES.arm[one], this.shoulderOff[one]);
      this.collarLine[one].subVectors(this.shoulderOff[one], at(BONES.shoulder[one], this.scratch));
    }
    this.bones.get(BONES.spine[2])!.getWorldQuaternion(this.chestStraight);
    line.subVectors(at(BONES.neck, neck), at(BONES.spine[0], this.scratch)).normalize();
    this.perpendicular(forward.copy(hipsForward).add(facing), line);
    side.crossVectors(line, forward);
    let fold = 0;
    if (upright) for (const leg of SIDES) {
      const hip = at(BONES.upLeg[leg], this.backScratch.hip);
      this.thighAt(state, leg, hip, thigh);
      // Only as far as the thigh is ahead of the trunk: bent back over it, or out to the side, the back doesn't round.
      fold += (Math.PI - thigh.angleTo(line)) * smooth(Math.max(0, Math.min(1, (thigh.dot(forward) + Math.max(0, thigh.dot(line))) / 0.35))) / DEG / 2;
    }
    const share = this.roundNow(state, upright, rising);
    const hipWas = share > 0 ? this.hipBent(state) : 0;
    if (upright) for (const leg of SIDES) this.legWas[leg] = at(BONES.upLeg[leg], this.backScratch.hip).distanceTo(this.ankleTarget(state, leg, this.backScratch.target));
    for (const { name, own } of this.backRests) this.rest.set(name, own);
    this.hipsWere.copy(this.hipsAt);
    this.layRound(chestUp, share, fold, 0, upright);
    // A hip bends only so far: folded further, the pelvis tucks in under the trunk and the low back takes the rest.
    const bent = share > 0 ? this.hipBent(state) : 0;
    const past = share > 0 ? this.tuck(bent, hipWas) * share : 0;
    // Laid again by what that takes as a rule, and once more by what is left of it.
    for (let more = 0, n = 0; past > 0.05 && n < 2; n += 1) {
      more += (past - (n > 0 ? bent - this.hipBent(state) : 0)) / HIP.tucked;
      up.copy(laidFrom.up);
      hipsForward.copy(laidFrom.hipsForward);
      facing.copy(laidFrom.facing);
      chestUp.copy(laidFrom.chestUp);
      this.hipsAt.copy(this.hipsWere);
      this.layRound(chestUp, share, fold, more, upright);
    }
    if (upright && !rising) this.keepLegs(state, chestUp, share);
    for (const { name, straight } of this.backRests) this.rest.set(name, straight);
    for (const one of SIDES) this.shoulderOff[one].sub(at(BONES.arm[one], this.scratch));
    this.back.fold = fold;
  }

  private readonly hipsWere = new Vector3();
  private readonly legWas = { left: 0, right: 0 };
  /** `?topBody=on`: the board carries the body round (`TopBody.carries`). */
  private carried = false;

  /** A leg nearly straight stays as long as it was on the straight back: a centimetre more at its hip throws its knee ten. */
  private keepLegs(state: RiderVisualState, chestUp: Vector3, share: number): void {
    const { hip, target, thigh } = this.backScratch;
    thigh.set(0, 0, 0);
    for (const leg of SIDES) {
      const way = this.ankleTarget(state, leg, target).sub(this.bones.get(BONES.upLeg[leg])!.getWorldPosition(hip));
      const long = way.length();
      const near = smooth(Math.max(0, Math.min(1, (Math.max(long, this.legWas[leg]) / this.legLength - BACK.legs.from) / (BACK.legs.whole - BACK.legs.from))));
      // A foot out of its reach leaves the deck (`towardFeet`): it pulls no hip after it.
      const holds = this.carried ? 1 - smooth(Math.max(0, Math.min(1, (this.legWas[leg] / this.legLength - RIG_DETAIL.legReach) / 0.06))) : 1;
      if (near > 0) thigh.addScaledVector(way, (near * holds * (long - this.legWas[leg])) / long);
    }
    if (thigh.lengthSq() < 1e-10) return;
    this.placeHips(this.hipsAt.add(thigh));
    this.curveSpine(chestUp, share);
  }

  /** Where a thigh goes from its hip, the foot where it is going to be drawn (step 4), into `out`. */
  private thighAt(state: RiderVisualState, leg: Side, hip: Vector3, out: Vector3): Vector3 {
    const { target, knee, ankle, pole } = this.backScratch;
    this.ankleTarget(state, leg, target);
    if (this.stepping && this.footSwing[leg].share < 1) this.trailFoot(hip, target);
    solveTwoBone(hip, this.upperLeg, this.lowerLeg, target, this.kneePole(state, leg, pole), knee, ankle);
    return out.subVectors(knee, hip).normalize();
  }

  /** How far the thigh bent the more is on the pelvis as laid, degrees. */
  private hipBent(state: RiderVisualState): number {
    const { hip, pole, thigh } = this.backScratch;
    const hips = this.bones.get(BONES.hips)!.getWorldQuaternion(this.turnWorld);
    let most = 0;
    for (const leg of SIDES) {
      this.bones.get(BONES.upLeg[leg])!.getWorldPosition(hip);
      this.thighAt(state, leg, hip, thigh);
      most = Math.max(most, thigh.angleTo(pole.copy(this.thighRest[leg]).applyQuaternion(hips)) / DEG);
    }
    return most;
  }

  /**
   * How much less the hip is to be bent, `bent`° on the back as laid and `was`° on the straight one, degrees, the back rounding for it: what
   * it is past its limit (`HIP`), getting up only as far as the back is no rounder than `BACK.rising.most`, and all of it as the back goes over
   * to the ride's own; but never left further past the limit than it was.
   */
  private tuck(bent: number, was: number): number {
    const past = bent - softCap(bent, HIP.most, HIP.band);
    const room = Math.max(0, BACK.rising.most - this.back.round) * HIP.tucked + past * this.roundOver;
    const { never, soft } = HIP;
    const over = Math.max(0, bent - Math.max(never, was) + soft);
    return Math.max(Math.min(past, room), over < 2 * soft ? over ** 2 / (4 * soft) : over - soft);
  }

  /** The back bent by the law for a body folded `fold`° and `more` on top, over the trunk's line (`layBack`). */
  private layRound(chestUp: Vector3, share: number, fold: number, more: number, upright: boolean): void {
    const { up, hipsForward, facing } = this;
    const { line, forward, side, knee, ankle, pole, turn, was } = this.backScratch;
    const neck = this.backScratch.reach.copy(this.backScratch.neck);
    const at = (name: string, into: Vector3) => this.bones.get(name)!.getWorldPosition(into);
    turn.crossVectors(up, chestUp);
    const now = turn.length() < 1e-9 ? 0 : up.angleTo(chestUp);
    if (now > 0) turn.setLength(now);
    const { back, front, across, band } = BACK.bent;
    const wanted = (turn.dot(side) + (this.lawNow * backBend(fold) * DEG - turn.dot(side)) * share) / DEG + more;
    const round = wanted < 0 ? -softCap(-wanted, back, band) : softCap(wanted, front, band);
    const over = turn.dot(forward) / DEG;
    turn.copy(side).multiplyScalar(round * DEG).addScaledVector(forward, Math.sign(over) * softCap(Math.abs(over), across, band) * DEG);
    // Nor to the side of the hips, which a chest turned over them bends to as it bends forward.
    const ahead = this.perpendicular(knee.copy(hipsForward), line);
    const aside = turn.dot(ahead) / DEG;
    turn.addScaledVector(ahead, -Math.sign(aside) * (Math.abs(aside) - softCap(Math.abs(aside), across, band)) * DEG);
    const bend = turn.length();
    if (bend > 1e-9) turn.divideScalar(bend);
    // The hips turned after the chest, as far as the back alone doesn't reach.
    if (share > 0) {
      const from = this.perpendicular(knee.copy(hipsForward), line);
      const to = this.perpendicular(ankle.copy(facing), line);
      const turned = Math.atan2(pole.crossVectors(from, to).dot(line), from.dot(to));
      const far = Math.abs(turned) / DEG;
      // One turned nearly right round has no way round that is its own.
      const own = share * (1 - smooth(Math.max(0, Math.min(1, (far - 90) / 40))));
      hipsForward.applyAxisAngle(line, Math.sign(turned) * own * (far - softCap(far, BACK.bent.turn, band)) * DEG);
    }
    was.copy(chestUp);
    chestUp.copy(line).applyAxisAngle(turn, bend / 2);
    facing.applyQuaternion(this.turnBy.setFromUnitVectors(was, chestUp));
    was.copy(up);
    up.copy(line).applyAxisAngle(turn, -bend / 2);
    hipsForward.applyQuaternion(this.turnBy.setFromUnitVectors(was, up));
    this.orient(BONES.hips, up, hipsForward);
    this.curveSpine(chestUp, share);
    // The trunk's line as it was: how the bend is spread, the back's own curve and a bend to the side leave it some degrees off.
    const off = at(BONES.neck, this.backScratch.target);
    const drawn = this.turnBy.setFromUnitVectors(was.subVectors(off, at(BONES.spine[0], this.scratch)).normalize(), line);
    for (const v of [up, chestUp, hipsForward, facing, off.sub(this.hipsAt)]) v.applyQuaternion(drawn);
    // The neck, and the arms with it, as near as may be to where they were: the pelvis tipped back takes the spine's base with it.
    neck.sub(this.hipsAt);
    turn.crossVectors(off, neck.sub(off)).divideScalar(Math.max(1e-6, off.lengthSq()));
    const lean = turn.length();
    if (lean > 1e-6) {
      turn.divideScalar(lean);
      const by = softCap(lean, BACK.lean * DEG, 0.5 * BACK.lean * DEG);
      for (const v of [up, chestUp, hipsForward, facing]) v.applyAxisAngle(turn, by);
      neck.sub(this.scratch.crossVectors(turn, off).multiplyScalar(by));
    }
    const far = neck.length();
    const shift = BACK.shift * (upright ? BACK.lying + (1 - BACK.lying) * share : BACK.lying);
    if (far > 1e-6) this.hipsAt.addScaledVector(neck, softCap(far, shift, 0.5 * shift) / far);
    this.left.crossVectors(chestUp, facing).normalize();
    this.placeHips(this.hipsAt);
    this.curveSpine(chestUp, share);
    this.back.round = round;
  }

  /** The spine from the hips' up to the chest's, the bend and the turn spread as a back has them (`BACK`) by `share`, by thirds without. */
  private curveSpine(chestUp: Vector3, share: number): void {
    BONES.spine.forEach((name, i) => {
      const third = (i + 1) / 3;
      this.direction.copy(this.up).lerp(chestUp, third + (BACK.spread[i] - third) * share);
      this.orient(name, this.direction, this.hint.copy(this.hipsForward).lerp(this.facing, third + (BACK.turn[i] - third) * share));
    });
  }

  /**
   * The arm from where its shoulder is on the laid back (`layBack`), no straighter for it than it was or than an arm is drawn: the shoulder
   * comes along for what is short, as far as it goes (`BACK.shoulder`).
   * By `free`, how far its hand holds nothing (or is put on its place on the deck afterwards, `plantHands`), an arm all but straight stays as
   * straight as it was: from a little bent to straight its elbow is there in a few pictures, for a centimetre at the shoulder.
   */
  private ownShoulder(side: Side, shoulder: Vector3, target: Vector3, free: number): void {
    const reached = this.straightArm[side].subVectors(target, shoulder).length() / this.armLength;
    const most = Math.max(RIG_DETAIL.armReach, reached);
    shoulder.sub(this.shoulderOff[side]);
    const short = target.distanceTo(shoulder) - most * this.armLength;
    if (short > 0) {
      const name = BONES.shoulder[side];
      const collar = this.scratch.subVectors(shoulder, this.bones.get(name)!.getWorldPosition(this.direction));
      const axis = this.hint.crossVectors(collar, this.direction.subVectors(target, shoulder).normalize());
      const lever = axis.length();
      if (lever > 0.02) {
        const { quaternion } = this.bones.get(name)!;
        const back = this.collarBack[side].copy(quaternion);
        this.turnBone(name, axis.divideScalar(lever), softCap(short / lever, BACK.shoulder * DEG, 0.3 * BACK.shoulder * DEG));
        back.premultiply(this.turnBy.copy(quaternion).invert());
        this.bones.get(BONES.arm[side])!.getWorldPosition(shoulder);
      }
    }
    const { from, whole } = BACK.arms;
    const straight = free * smooth(Math.max(0, Math.min(1, (reached - from) / (whole - from))));
    if (straight > 0) {
      const far = target.distanceTo(shoulder);
      target.sub(shoulder).multiplyScalar(1 + (straight * (Math.min(1, reached) * this.armLength - far)) / far).add(shoulder);
    }
    this.softReach(shoulder, target, target, most, 0.01);
  }

  /** The body's directions on the straight back, before `layBack` turned them: what is carried on from picture to picture stays those. */
  private readonly laidFrom = { up: new Vector3(), hipsForward: new Vector3(), facing: new Vector3(), chestUp: new Vector3() };
  /** The same as this picture has them. */
  private readonly laid = { up: this.up, hipsForward: this.hipsForward, facing: this.facing };
  /** What takes each shoulder's coming along back out of its collarbone (`ownShoulder`): the next picture measures from the bones as this one left them. */
  private readonly collarBack = { left: new Quaternion(), right: new Quaternion() };
  private collarsBack(): void {
    for (const side of SIDES) {
      const back = this.collarBack[side];
      if (back.w === 1) continue;
      this.bones.get(BONES.shoulder[side])!.quaternion.multiply(back);
      back.identity();
    }
  }

  /** The chest on the straight back, and each collarbone's line on it at rest (`straightCollar`). */
  private readonly chestStraight = new Quaternion();
  private readonly collarLine = { left: new Vector3(), right: new Vector3() };

  /**
   * The next picture finds this collarbone as the straight back would have left it (`collarsBack`): from the shoulders the older movements choose
   * which hand out of reach the trunk bends to, and for a centimetre they chose the other, the trunk up to 32 degrees elsewhere for half a second.
   */
  private straightCollar(state: RiderVisualState, side: Side): void {
    const name = BONES.shoulder[side];
    const bone = this.bones.get(name)!;
    const { up, facing, chestUp } = this.laidFrom;
    const along = this.hint.copy(this.collarLine[side]).normalize();
    const back = this.collarBack[side].copy(bone.quaternion);
    if (this.collarTurned(RIG_DETAIL.clavicle.share * state.standingBlend, along, this.direction.copy(this.straightArm[side]), up, facing, chestUp)) {
      this.orient(name, along, chestUp);
      this.turnBy.copy(this.chestStraight).invert().multiply(bone.getWorldQuaternion(this.turnWorld));
      bone.quaternion.copy(back);
      bone.updateMatrixWorld(true);
    } else this.turnBy.copy(this.localRests.get(bone)!);
    back.invert().multiply(this.turnBy);
  }

  /** Each arm from its shoulder on the straight back to its hand: as it would be without the round one, m. */
  private readonly straightArm = { left: new Vector3(), right: new Vector3() };
  /** Which way each elbow is solved to (`plantHands`). */
  private readonly elbowSide = { left: new Vector3(), right: new Vector3() };
  /** From each shoulder on the laid back to where it was on the straight one, m. */
  private readonly shoulderOff = { left: new Vector3(), right: new Vector3() };

  /**
   * The neck and the head share the look (`?backShape=human`): how the head, as aimed, is turned from the chest, no further than the two
   * can together (`NECK`, as far as those limits hold), half of it at each joint. Drawn (at `clock`, s), it also turns no faster than a neck does.
   */
  private shareLook(clock?: number): void {
    const [chestRest, neckRest, headRest] = this.neckRests;
    const { chest, look, twist, half } = this.neckScratch;
    const head = this.bones.get(BONES.head)!;
    this.bones.get(BONES.spine[2])!.getWorldQuaternion(chest).multiply(chestRest);
    look.copy(chest).invert().multiply(head.getWorldQuaternion(half).multiply(headRest));
    if (look.w < 0) look.set(-look.x, -look.y, -look.z, -look.w);
    if (this.neckHeld > 0) {
      const asked = this.turnBy.copy(look);
      neckLook(look, twist);
      if (this.neckHeld < 1) look.slerp(asked, 1 - this.neckHeld);
    }
    if (clock !== undefined) this.neckAsFast(chest, look, clock);
    for (const [name, rest, share] of [[BONES.neck, neckRest, NECK.neck], [BONES.head, headRest, 1]] as const) {
      const bone = this.bones.get(name)!;
      half.identity().slerp(look, share).premultiply(chest).multiply(this.turnBy.copy(rest).invert());
      bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.turnParent).invert().multiply(half));
      bone.updateMatrixWorld(true);
    }
  }

  /**
   * The look no further from the one drawn last than a neck turns it by `clock`, s (`NECK.fast`). As the body rolls over in the water or onto the
   * board, each bone comes round by itself, and where the head is the other way round from the chest its limits held it over one shoulder in one
   * picture and over the other in the next: now it goes from there to there by the front. Where the chest is thrown round under a head that
   * stays (a board flung over in the push) it is let: only what turns the head itself less.
   */
  private neckAsFast(chest: Quaternion, look: Quaternion, clock: number): void {
    const { lookWas, headWas, half, twist } = this.neckScratch;
    const time = clock - this.neckAt;
    this.neckAt = clock;
    if (this.neckHeld > 0 && time >= 0 && time < 0.25) {
      const way = lookWas.angleTo(look);
      const most = NECK.fast * DEG * time;
      if (way > most) {
        const slow = twist.copy(lookWas).slerp(look, most / way);
        const turned = headWas.angleTo(half.copy(chest).multiply(look));
        if (headWas.angleTo(half.copy(chest).multiply(slow)) < turned) look.copy(slow);
      }
    }
    lookWas.copy(look);
    headWas.copy(chest).multiply(look);
  }

  /**
   * How far the neck's limits hold, 0 to 1 (`?backShape=human`): with the clips' movements. The older ones ask for more than a neck can and lose
   * their look into the turn without it (25 degrees off the nose toward the heels, 4 within the limits), so theirs is as free as it was, and so is
   * another player's. The switch turned in a ride, the limits come and go with the hands (`HANDS_OVER`).
   */
  private neckHolds(state: RiderVisualState): number {
    if (!Number.isFinite(state.held.stick)) return 0;
    const turned = smooth((state.clock - this.turnedAt) / HANDS_OVER);
    return RIG_SWITCHES.bodyMoves === 'clips' ? turned : 1 - turned;
  }

  private neckHeld = 0;
  /** When the look was drawn last, s, how, and with it the head (`neckScratch.lookWas`, `headWas`). */
  private neckAt = Number.NaN;
  private readonly neckScratch = { chest: new Quaternion(), look: new Quaternion(), twist: new Quaternion(), half: new Quaternion(), lookWas: new Quaternion(), headWas: new Quaternion() };

  /** How far the body is folded and its back rounded this solve, degrees (`layBack`). */
  readonly back = { fold: 0, round: 0 };
  private readonly backScratch = { line: new Vector3(), forward: new Vector3(), side: new Vector3(), thigh: new Vector3(), knee: new Vector3(), ankle: new Vector3(), pole: new Vector3(), turn: new Vector3(), was: new Vector3(), neck: new Vector3(), reach: new Vector3(), hip: new Vector3(), target: new Vector3() };

  /** The spine from the hips' up to `chestUp`, turning from the hips' facing to the chest's. */
  private orientSpine(chestUp: Vector3): void {
    BONES.spine.forEach((name, i) => {
      const w = (i + 1) / 3;
      this.orient(name, this.direction.copy(this.up).lerp(chestUp, w), this.hint.copy(this.hipsForward).lerp(this.facing, w));
    });
  }

  /**
   * How far a hand reaches down, 0 to 1: a hand below the hips reaches (the
   * physics' hand in the face or toward the water), not held out, coming in over
   * `reachFade` m.
   */
  private reachDepth(hand: Vector3): number {
    return Math.max(0, Math.min(1, (this.hipsAt.y - hand.y) / RIG_DETAIL.reachFade));
  }

  /**
   * `?bodyMoves=clips`: 1 for a hand that really is at the water, in the face, on a rail or on its way to one, 0 for one
   * at rest, however low the ride asks for it: at rest the ride's rear hand is 60-70 cm over the deck and 80 cm behind
   * the middle, out of the arm's reach, and counted as reaching it pulled the trunk back over the tail. Off the switch,
   * or where the touch isn't known (another player's), every low hand counts, as before.
   */
  private touching(state: RiderVisualState, side: Side): number {
    const touch = state.touch[side === 'left' ? 0 : 1];
    if (RIG_SWITCHES.bodyMoves !== 'clips' || !Number.isFinite(touch)) return 1;
    // The tube's hand on its rail (`grabRail`), and Snap's at the water (`snapHands`), are the rig's own.
    const trailing = (side === 'right') === (this.blend.stance === 'regular');
    return Math.max(touch, trailing ? Math.min(1, this.pose.grab.share) : 0, this.snapReach[side]);
  }

  /**
   * Each hand this solve (`drawnHand`): the physics' point; standing in Snap's loaded bottom turn (`snapArms`), the
   * inside hand toward the water off the low rail, by how far the weight is back, the legs loaded and the board on its
   * rail, before it climbs. Sets `snapBack` for the arms' turn and the trailing arm's swing.
   */
  private snapHands(state: RiderVisualState): void {
    const { snapArms } = RIG_DETAIL;
    for (const side of SIDES) {
      this.drawnHand[side].copy(state.points[side === 'left' ? POINT.leftHand : POINT.rightHand]);
      this.snapReach[side] = 0;
    }
    this.snapBack = RIG_SWITCHES.snapArms === 'old' || state.phase !== 'standing' ? 0 : state.standingBlend * snapShare(state);
    if (this.snapBack <= 0) return;
    const ramp = (x: number, from: number, full: number) => Math.max(0, Math.min(1, (x - from) / (full - from)));
    const across = this.handScratch.set(1, 0, 0).applyQuaternion(state.boardQuaternion);
    const roll = Math.asin(Math.max(-1, Math.min(1, across.y))) / DEG;
    const share = this.snapBack * ramp(this.blend.depth, snapArms.depthFrom, snapArms.depthFull)
      * ramp(Math.abs(roll), snapArms.rollFrom, snapArms.rollFull) * (1 - ramp(state.climb, snapArms.climbFrom, snapArms.climbFull));
    if (share <= 0) return;
    // The low rail: the board's local +x side when it is rolled down (Regular's toes are on its −x rail).
    const low = roll < 0 ? 1 : -1;
    const toes = this.blend.stance === 'regular' ? -1 : 1;
    const frontside = low === toes;
    // On the heels' rail in a frontside redirect (the cutback), the back hand's share of the reach (`cutbackHand`): the
    // stage reader's weights, which swing, so the hands hand over rather than switch.
    const back = RIG_SWITCHES.cutbackHand === 'back' && !frontside ? this.stages.weights.redirect * (1 - this.stages.weights.backside) : 0;
    for (const side of SIDES) {
      const rear = this.isRearFoot(state, side);
      const part = back > 0 ? (rear ? back : 1 - back) : rear === frontside ? 1 : 0;
      // The front arm then points where the board goes: along the nose turned into the turn, from its shoulder.
      if (back > 0 && !rear) {
        const { turnBody } = RIG_DETAIL;
        const L = this.leanScratch;
        const nose = L.nose.copy(this.boardForward).setY(0);
        if (nose.lengthSq() > 1e-8) {
          const most = (turnBody.pointMost * Math.PI) / 180;
          nose.normalize().applyAxisAngle(WORLD_UP, Math.max(-most, Math.min(most, turnBody.pointLead * state.yawRate)));
          const point = this.bones.get(BONES.arm[side])!.getWorldPosition(L.point).addScaledVector(nose, turnBody.pointReach * this.armLength);
          point.y -= turnBody.pointDrop;
          if (part > 0) this.drawnHand[side].lerp(this.cutbackWater(state, low, 1, L.axis), share * part);
          this.drawnHand[side].lerp(point, share * back);
        }
        continue;
      }
      if (part <= 0) continue;
      this.snapReach[side] = share * part;
      if (back > 0) {
        this.drawnHand[side].lerp(this.cutbackWater(state, low, -1, this.leanScratch.axis), share * part);
        continue;
      }
      const end = frontside ? -1 : 1;
      // In the board's shape frame (`boardDeck`): beside the hips, toward the arm's own end, out off the low rail at its
      // bottom (the water line of a board on its rail).
      const z = this.scratch.copy(state.points[POINT.pelvis]).sub(state.boardPosition).applyQuaternion(this.boardInverse.copy(state.boardQuaternion).invert()).add(BOARD_CENTRE).z
        + end * snapArms.along;
      const water = this.scratch.set(low * (railHalfWidth(z) + snapArms.railOut), 0, z).sub(BOARD_CENTRE).applyQuaternion(state.boardQuaternion).add(state.boardPosition);
      this.drawnHand[side].lerp(water, share);
    }
  }

  /** Snap's hand at the water (`snapHands`): beside the hips toward the arm's `end` of the board (−1 the tail), off the `low` rail at its bottom. */
  private cutbackWater(state: RiderVisualState, low: number, end: number, out: Vector3): Vector3 {
    const { snapArms } = RIG_DETAIL;
    const z = out.copy(state.points[POINT.pelvis]).sub(state.boardPosition).applyQuaternion(this.boardInverse.copy(state.boardQuaternion).invert()).add(BOARD_CENTRE).z
      + end * snapArms.along;
    return out.set(low * (railHalfWidth(z) + snapArms.railOut), 0, z).sub(BOARD_CENTRE).applyQuaternion(state.boardQuaternion).add(state.boardPosition);
  }

  /**
   * The stick followed for the turn's lead (`turnLead`, `RIG_DETAIL.turnBody`): the head's, then the chest's, then the
   * hips' (each the last followed again), and its share of the turn added to the stance's (`StanceBlend.turn`) so the
   * turn's pose starts with the stick. None off the switch, off the standing phase, or with no stick (another player's).
   */
  private followSteer(state: RiderVisualState): void {
    const lead = this.steerLead;
    const on = (RIG_SWITCHES.turnLead === 'on' || this.clips !== undefined) && state.phase === 'standing';
    const steer = on && Number.isFinite(state.steer) ? Math.max(-1, Math.min(1, state.steer)) : 0;
    if (!on) {
      for (const follower of this.steerFollowers) follower.seed(0, state.clock);
      lead.head = 0;
      lead.chest = 0;
      lead.hips = 0;
      return;
    }
    if (this.clips) {
      // Each on its own clock (`BodyMoves`), + toward the toes' side: Regular's right, the stick's −.
      const way = this.blend.stance === 'regular' ? -1 : 1;
      lead.head = way * this.clips.head;
      lead.chest = 0;
      lead.hips = 0;
    } else {
      lead.head = this.steerFollowers[0].follow(steer, state.clock);
      lead.chest = this.steerFollowers[1].follow(lead.head, state.clock);
      lead.hips = this.steerFollowers[2].follow(lead.chest, state.clock);
    }
    // Looking back over the toe side out of a turn toward the heels (`WIDE`), the head doesn't take the stance out of the turn.
    if (lead.head === 0 || (this.clips && lead.head * steer < 0)) return;
    // + steer turns the board toward its left, the heading growing: off Regular's toes (`stanceBlend`).
    const asked = (this.blend.stance === 'regular' ? -1 : 1) * lead.head * RIG_DETAIL.turnBody.turn;
    const most = Math.max(Math.abs(this.blend.turn), Math.abs(asked));
    this.blend.turn = Math.max(-most, Math.min(most, this.blend.turn + asked));
  }

  /**
   * In a turn (`turnTrunk`, by `leanIn`), keeps the drawn trunk (the spine's base to the neck, as solved) within the
   * key pose's `tiltMost` of upright (or the physics' own trunk's, past it) and within `turnBody.line`° of the physics'
   * lean line across the board (the pelvis to the torso's centre), turning the chest back by what is past, eased (`softCap`): the reach bend and the lead
   * shoulder's drop carried it past both. Leaves `chestUp` as the spine is.
   */
  private keepLeanLine(state: RiderVisualState, chestUp: Vector3): void {
    const { turnBody } = RIG_DETAIL;
    const L = this.leanScratch;
    const nose = L.nose.copy(this.boardForward).setY(0);
    if (nose.lengthSq() < 1e-8) return;
    nose.normalize();
    const across = L.across.crossVectors(WORLD_UP, nose).normalize();
    const line = L.line.subVectors(state.points[POINT.torso], state.points[POINT.pelvis]);
    if (line.lengthSq() < 1e-10) return;
    const wanted = Math.atan2(line.dot(across), line.y);
    const band = (turnBody.ease * Math.PI) / 180;
    const within = (turnBody.line * Math.PI) / 180;
    // No less than the physics' own trunk is from upright: a rider going over is drawn going over.
    const most = Math.max((this.pose.tiltMost * Math.PI) / 180, Math.acos(Math.max(-1, Math.min(1, line.y / line.length()))));
    const trunk = () => this.bones.get(BONES.neck)!.getWorldPosition(L.neck).sub(this.bones.get(BONES.spine[0])!.getWorldPosition(L.base));
    const inward = RIG_SWITCHES.turnTrunk === 'into' && Number.isFinite(state.steer) ? Math.sign(state.steer) : 0;
    // The chest turns about twice what the trunk's line does (the lower spine stays with the hips): a few passes settle it.
    for (let pass = 0; pass < 3; pass += 1) {
      const t = L.trunk.copy(trunk());
      if (t.lengthSq() < 1e-10) return;
      const off = Math.atan2(t.dot(across), t.y) - wanted;
      // `'into'`: no band on the turn's outside (the stick's way: + toward the board's left), the trunk no further out
      // than the physics' own line.
      const kept = inward !== 0 && off * inward < 0 ? 0 : Math.sign(off) * softCap(Math.abs(off), within, band);
      const turn = this.leanIn * 1.6 * (off - kept);
      // + about the nose turns the up toward the board's right.
      if (Math.abs(turn) > 1e-5) this.orientSpine(chestUp.applyAxisAngle(nose, turn));
      // `'into'`: and folded toward the nose (the front foot) by at least `forward`°, not back over the tail as the
      // physics' line is in the deep stances (his photos: the chest down over the front foot, the hips back).
      let fold = 0;
      if (RIG_SWITCHES.turnTrunk === 'into') {
        const f = L.trunk.copy(trunk());
        // By the stance's depth, from `forward`° tall to `forwardDeep`° at the full Compress or Crouch (2026-12-01, the
        // owner: "puts the knees down but the back stays straight"; no footage angle may be quoted, so the number is
        // the coordinator's choice in the brief's 35-50° band).
        const forward = turnBody.forward + (turnBody.forwardDeep - turnBody.forward) * Math.max(0, Math.min(1, this.blend.depth));
        fold = this.leanIn * Math.max(0, (forward * Math.PI) / 180 - Math.atan2(f.dot(nose), f.y));
        // + about the board's left turns the up toward the nose.
        if (fold > 1e-5) this.orientSpine(chestUp.applyAxisAngle(across, fold));
      }
      const now = pass === 0 && Math.abs(turn) <= 1e-5 && fold <= 1e-5 ? t : L.trunk.copy(trunk());
      const tilt = Math.acos(Math.max(-1, Math.min(1, now.y / now.length())));
      const over = this.leanIn * 1.6 * (tilt - softCap(tilt, most, band));
      if (over > 1e-5) {
        const axis = L.axis.crossVectors(now, WORLD_UP);
        if (axis.lengthSq() > 1e-10) this.orientSpine(chestUp.applyAxisAngle(axis.normalize(), over));
      }
      if (Math.abs(turn) <= 1e-5 && over <= 1e-5 && fold <= 1e-5) break;
    }
  }

  /**
   * Each hand's reach down (`reachDepth`), handed over no faster than in
   * `reachHandover` s (the animation-realism plan: the relaxed hand at the knee
   * and the physics' spread hand dipping to the water in a banked carve are far
   * apart, and the hand crossed between them in a frame or two); a clock
   * standing still keeps it, a fresh solve takes it as it is.
   */
  private followReach(state: RiderVisualState): void {
    const dt = state.clock - this.reachClock;
    this.reachClock = state.clock;
    if (dt === 0) return;
    for (const side of SIDES) {
      // On the way out of the low turn, from where it is let go, and round at the top the arms are the body's own, off the water.
      const now = state.phase === 'standing' ? this.reachDepth(this.drawnHand[side]) * this.touching(state, side) * (this.clips ? (1 - Math.max(this.bodyMoves.atLip, this.bodyMoves.low.lets)) * (1 - WATER_NEAR * Math.max(0, this.bodyMoves.pose.trunk.side ?? 0)) * (1 - this.bodyMoves.stretch.lets((side === 'left') === (this.blend.stance === 'regular') ? 'front' : 'rear')) : 1) : 0;
      if (dt > 0 && dt < 0.25) {
        const most = dt / RIG_DETAIL.reachHandover;
        this.reaching[side] += Math.max(-most, Math.min(most, now - this.reaching[side]));
      } else this.reaching[side] = now;
    }
  }

  /**
   * Standing, bends the spine toward a hand reaching down past the arm's length
   * (the physics' hand in the face, or Compress's inside hand at the water), in the
   * plane of the shoulder and the hand about the hips, so it folds forward over the
   * toes as well as sideways: the least bend that reaches, within `reachBend`,
   * checked on the solved shoulder (the spine spreads a bend over its bones) and
   * eased in by the standing blend, then followed on the board's levelled frame
   * (`trunkFollow`). Leaves `chestUp` bent as the spine is.
   */
  private bendToReach(state: RiderVisualState, chestUp: Vector3): void {
    const base = this.bendBase.copy(chestUp);
    const turn = this.bendTurn.set(0, 0, 0);
    if (this.reachBend(state, chestUp)) turn.copy(this.bendAxis).multiplyScalar(this.bendAngle);
    // Followed on the board's levelled frame (the motion filter): the bend's axis turns with the board.
    const nose = this.nose.copy(this.boardForward).setY(0);
    if (nose.lengthSq() < 1e-8) nose.set(0, 0, 1);
    nose.normalize();
    const across = this.pole2.crossVectors(WORLD_UP, nose).normalize();
    const local = [turn.dot(across), turn.y, turn.dot(nose)].map((value, i) => this.bendFollower[i].follow(value, state.clock));
    turn.copy(across).multiplyScalar(local[0]).addScaledVector(WORLD_UP, local[1]).addScaledVector(nose, local[2]);
    const angle = turn.length();
    if (angle < 1e-6) {
      if (!chestUp.equals(base)) this.orientSpine(chestUp.copy(base));
      return;
    }
    this.orientSpine(chestUp.copy(base).applyAxisAngle(turn.divideScalar(angle), angle));
  }

  /** The reach bend this solve, unfollowed (`bendToReach`): its axis (`bendAxis`) and angle, eased, or false for none. */
  private readonly bendBase = new Vector3();
  private readonly bendTurn = new Vector3();
  private bendAngle = 0;

  private reachBend(state: RiderVisualState, chestUp: Vector3): boolean {
    const { bendAxis, pivot, middle } = this;
    if (state.standingBlend <= 0) return false;
    this.bones.get(BONES.hips)!.getWorldPosition(pivot);
    const reach = (RIG_DETAIL.armReach - RIG_DETAIL.trunkFollow.bendSlack) * this.armLength;
    // The reaching hand farthest out of reach, weighed by how far it reaches down.
    let side: Side | undefined;
    let short = 0;
    let depth = 0;
    for (const candidate of SIDES) {
      const hand = this.drawnHand[candidate];
      const down = this.reaching[candidate];
      if (down <= 0) continue;
      const gap = (this.bones.get(BONES.arm[candidate])!.getWorldPosition(this.target).distanceTo(hand) - reach) * down;
      if (gap > short) {
        short = gap;
        side = candidate;
        depth = down;
      }
    }
    if (!side) return false;
    const hand = middle.subVectors(this.drawnHand[side], pivot);
    const shoulderOf = () => this.bones.get(BONES.arm[side])!.getWorldPosition(this.target).sub(pivot);
    bendAxis.crossVectors(shoulderOf(), hand);
    if (bendAxis.lengthSq() < 1e-10) return false;
    bendAxis.normalize();
    const base = this.chestBase.copy(chestUp);
    const own = this.clips ? Math.max(0, Math.min(CLIPS.reach.more, CLIPS.reach.most - this.clipsOver)) : RIG_DETAIL.reachBend;
    const most = (Math.min(own, this.pose.reachBend) * Math.PI) / 180;
    let total = 0;
    for (let pass = 0; pass < 4 && total < most; pass += 1) {
      const shoulder = shoulderOf();
      if (shoulder.distanceTo(hand) <= reach) break;
      // A rigid turn of the solved shoulder toward the hand about the axis: the least that reaches, or the nearest.
      const s = this.bend.copy(shoulder).addScaledVector(bendAxis, -shoulder.dot(bendAxis));
      const h = this.nose.copy(hand).addScaledVector(bendAxis, -hand.dot(bendAxis));
      const toward = Math.min(most - total, Math.max(0, Math.atan2(this.scratch.crossVectors(s, h).dot(bendAxis), s.dot(h))));
      // Turning toward the hand brings the shoulder nearer all the way to `toward`: the least turn that reaches, found
      // by halving (a search in steps jumped between them, a jitter), or all of it if none reaches.
      const distanceAt = (angle: number) => this.hint.copy(shoulder).applyAxisAngle(bendAxis, angle).distanceTo(hand);
      let best = toward;
      if (distanceAt(toward) <= reach) {
        let low = 0;
        let high = toward;
        for (let i = 0; i < 24; i += 1) {
          const middleAngle = (low + high) / 2;
          if (distanceAt(middleAngle) <= reach) high = middleAngle;
          else low = middleAngle;
        }
        best = high;
      }
      if (best <= 1e-6) break;
      total = Math.min(most, total + best);
      this.orientSpine(chestUp.copy(base).applyAxisAngle(bendAxis, total));
    }
    this.bendAngle = state.standingBlend * depth * total;
    return total > 0;
  }

  /**
   * Standing, the leading arm as pointer (the animation-realism plan's §3.2 and
   * phase 2): turned toward where the head looks, within the key pose's
   * `lead.turn`° of its relaxed hand's heading, raised `lead.lift` of the way
   * from the relaxed hand's elevation to `lead.raise`° above the level and
   * reaching `lead.reach` of the arm as it does (phase 1 kept it at the relaxed
   * hand's height, within 20°: trim's pose still does), blended in by the turn
   * (`armTurn`, rate-limited) or held at `lead.hold` with none (the tube's lead
   * arm at the exit); `share` of it, handing over to a hand reaching down.
   */
  private leadArm(state: RiderVisualState, shoulder: Vector3, target: Vector3, share: number): void {
    const { lead } = this.pose;
    const pointing = RIG_DETAIL.arms.pointShare;
    const lift = lead.lift * pointing;
    const weight = share * state.standingBlend * Math.max(this.armTurn, lead.hold * pointing);
    if (weight <= 0) return;
    const reach = this.leadAim.subVectors(target, shoulder).length();
    const level = this.leadLevel.copy(this.look).setY(0);
    if (reach < 1e-6 || level.lengthSq() < 1e-8) return;
    level.normalize();
    // Toward the look, no more than `lead.turn` from the hand's own heading, and less as the look comes round behind it
    // (none past 150°: which way to turn is no longer clear, and it flipped).
    const own = Math.atan2(this.leadAim.x, this.leadAim.z);
    const toward = Math.atan2(level.x, level.z);
    const most = (lead.turn * Math.PI) / 180;
    const apart = Math.atan2(Math.sin(toward - own), Math.cos(toward - own));
    const fade = Math.max(0, Math.min(1, (150 - (Math.abs(apart) * 180) / Math.PI) / 60));
    const heading = own + fade * Math.max(-most, Math.min(most, apart));
    level.set(Math.sin(heading), 0, Math.cos(heading));
    const relaxed = Math.asin(Math.max(-1, Math.min(1, this.leadAim.y / reach)));
    const raise = relaxed + ((lead.raise * Math.PI) / 180 - relaxed) * lift;
    const aim = level.multiplyScalar(Math.cos(raise)).addScaledVector(WORLD_UP, Math.sin(raise));
    // At no more than `leadReach` of the arm unlifted (an arm straight as it swings round spins about itself), the
    // pose's reach lifted; or the free arm's own where losing balance has straightened it (step 5).
    const loose = Math.min(reach, RIG_DETAIL.leadReach * this.armLength);
    const length = loose + (lead.reach * this.armLength - loose) * lift;
    const goal = this.direction.copy(shoulder).addScaledVector(aim, length);
    this.blendAim(shoulder, target, goal, weight, Math.max(RIG_DETAIL.armReach * this.armLength, reach));
  }

  /**
   * Blends a hand's target about its shoulder toward `toward` by `weight`: its
   * direction turned the short way and its reach eased, within the arm's reach
   * (a straight line between two targets passes inside it and folds the elbow).
   */
  private blendAim(shoulder: Vector3, target: Vector3, toward: Vector3, weight: number, most = RIG_DETAIL.armReach * this.armLength): void {
    const from = this.aimFrom.subVectors(target, shoulder);
    const to = this.aimTo.subVectors(toward, shoulder);
    const reach = Math.min(most, from.length() + (to.length() - from.length()) * weight);
    const angle = from.angleTo(to);
    if (from.lengthSq() < 1e-12 || to.lengthSq() < 1e-12 || angle > Math.PI - 1e-3) {
      target.lerp(toward, weight);
      return;
    }
    from.normalize();
    to.normalize();
    if (angle > 1e-6) {
      const s = Math.sin(angle);
      from.multiplyScalar(Math.sin((1 - weight) * angle) / s).addScaledVector(to, Math.sin(weight * angle) / s);
    }
    target.copy(shoulder).addScaledVector(from.normalize(), reach);
  }

  /** A clavicle's line `along`, turned with its arm's `reach` by the body's directions (`driveClavicle`); false where the arm leaves it at rest. */
  private collarTurned(share: number, along: Vector3, reach: Vector3, up: Vector3, facing: Vector3, chestUp: Vector3): boolean {
    const { clavicle } = RIG_DETAIL;
    if (reach.lengthSq() < 1e-8) return false;
    reach.normalize();
    const rise = Math.atan2(this.scratch.crossVectors(reach, up).length(), -reach.dot(up));
    const lift = share * clavicle.ratio * Math.max(0, rise - (clavicle.from * Math.PI) / 180);
    const swing = (share * clavicle.protract * Math.PI * Math.max(0, reach.dot(facing))) / 180;
    if (lift <= 0 && swing <= 0) return false;
    const toward = (direction: Vector3, angle: number) => {
      const perpendicular = this.bendAxis.copy(direction).addScaledVector(along, -direction.dot(along));
      if (perpendicular.lengthSq() < 1e-8) return;
      along.multiplyScalar(Math.cos(angle)).addScaledVector(perpendicular.normalize(), Math.sin(angle));
    };
    toward(chestUp, lift);
    toward(facing, swing);
    return true;
  }

  /**
   * Standing, turns a clavicle with its arm (`RIG_DETAIL.clavicle`): up toward the
   * chest's up with the arm's rise above `from`, forward with its reach forward;
   * moves `shoulder` with it.
   */
  private driveClavicle(state: RiderVisualState, side: Side, shoulder: Vector3, target: Vector3, chestUp: Vector3, free: number): void {
    const { clavicle } = RIG_DETAIL;
    const share = clavicle.share * state.standingBlend;
    if (share <= 0) return;
    const bone = this.bones.get(BONES.shoulder[side])!;
    const along = this.hint.subVectors(shoulder, bone.getWorldPosition(this.chestBase)).normalize();
    if (!this.collarTurned(share, along, this.direction.subVectors(target, shoulder), this.up, this.facing, chestUp)) return;
    this.orient(BONES.shoulder[side], along, chestUp);
    bone.updateMatrixWorld(true);
    // A free hand goes where its shoulder goes (its target was set from the shoulder); a hand holding a point stays.
    const before = this.middle.copy(shoulder);
    this.bones.get(BONES.arm[side])!.getWorldPosition(shoulder);
    target.addScaledVector(before.sub(shoulder).negate(), free);
  }

  /**
   * Standing, a free arm toward the key pose's relaxed hand (`relaxedHand`,
   * framing its knee), its elevation turned by the pump (`pumpLift`); in a
   * redirect the trailing arm swings up toward the key pose's `trail.swing`°
   * from the trunk's down (by the turn, or `trail.hold` of it with none); losing balance (step 5) both go out
   * toward `alarmElevation`° along the physics' hand's heading about the trunk,
   * straightening toward `alarmElbow`°, by the alarm. `share` of it, none for a
   * hand reaching down.
   */
  private freeArm(state: RiderVisualState, side: Side, shoulder: Vector3, target: Vector3, share: number): void {
    const { arms } = RIG_DETAIL;
    const weight = arms.share * share * this.bodyBlend(state);
    if (weight <= 0) return;
    // From the chest's down (the shoulders' girdle), bent for the lead shoulder's drop.
    const down = this.bend.copy(this.chestLine).negate();
    // The physics' hand's heading about the trunk: its direction from the shoulder, off the trunk's axis.
    const out = this.nose.subVectors(target, shoulder).addScaledVector(down, -this.scratch.subVectors(target, shoulder).dot(down));
    if (out.lengthSq() < 1e-8) out.copy(this.boardForward).addScaledVector(down, -this.boardForward.dot(down));
    if (out.lengthSq() < 1e-8) return;
    out.normalize();
    const relaxed = this.relaxedHand(state, side, shoulder, this.relaxedAt);
    // The pump: small arm motions in time, pushing down as the body extends.
    if (this.pumpLift) {
      const arm = this.handScratch.subVectors(relaxed, shoulder);
      const axis = this.bendAxis.crossVectors(down, arm);
      if (axis.lengthSq() > 1e-10) relaxed.copy(shoulder).add(arm.applyAxisAngle(axis.normalize(), this.pumpLift));
    }
    let most = Math.max(RIG_DETAIL.armReach * this.armLength, relaxed.distanceTo(shoulder));
    // In a redirect the trailing arm swings up (the key pose's), as far as the turn has come in.
    const { trail } = this.pose;
    const swingUp = this.isRearFoot(state, side) && trail.swing > 1 ? Math.max(this.armTurn, trail.hold) : 0;
    // Swung round in front of the chest (the Bali camp: round to lead the carve), not out to the side as the physics
    // holds its hand: the arms close in (the owner's principle).
    if (swingUp > 0) {
      const ahead = this.handNose.copy(this.facing).addScaledVector(down, -this.facing.dot(down));
      if (ahead.lengthSq() > 1e-8) ahead.normalize().lerp(out, 0.3).normalize();
      else ahead.copy(out);
      this.blendAim(shoulder, relaxed, this.spreadArm(shoulder, down, ahead, trail.swing, arms.elbow, this.spreadAt), swingUp, most);
    }
    // In Snap the trailing arm swings up and back, opposite where the shoulders lead (`snapArms`).
    const snapTrail = this.isRearFoot(state, side) ? this.snapBack * this.armTurn : 0;
    if (snapTrail > 0) {
      const behind = this.handNose.copy(this.look).negate().addScaledVector(down, this.look.dot(down));
      if (behind.lengthSq() > 1e-8) {
        behind.normalize();
        const swung = this.spreadArm(shoulder, down, behind, RIG_DETAIL.snapArms.trailSwing, arms.elbow, this.spreadAt);
        most = Math.max(most, swung.distanceTo(shoulder));
        this.blendAim(shoulder, relaxed, swung, snapTrail, most);
      }
    }
    // Losing balance the arms go out, straightening: out to the straight arm's own reach.
    if (this.alarm > 0) {
      const spread = this.spreadArm(shoulder, down, out, Math.min(arms.alarmElevation, this.pose.alarm), Math.min(arms.alarmElbow, this.pose.alarmElbow), this.spreadAt);
      most = Math.max(most, spread.distanceTo(shoulder));
      this.blendAim(shoulder, relaxed, spread, this.alarm, most);
    }
    this.blendAim(shoulder, target, relaxed, weight, most);
  }

  /** A spread arm's hand: its upper arm `degrees` from the trunk's `down` along `out`, the elbow at `elbowDegrees` (the wrist above the upper arm by half the bend). */
  private spreadArm(shoulder: Vector3, down: Vector3, out: Vector3, degrees: number, elbowDegrees: number, into: Vector3): Vector3 {
    const elevation = ((degrees + (180 - elbowDegrees) / 2) * Math.PI) / 180;
    const reach = this.elbowReach(elbowDegrees);
    return into.copy(shoulder).addScaledVector(down, Math.cos(elevation) * reach).addScaledVector(out, Math.sin(elevation) * reach);
  }

  /** From the shoulder to the wrist with the elbow at `degrees` (included), m. */
  private elbowReach(degrees: number): number {
    const elbow = (degrees * Math.PI) / 180;
    return Math.sqrt(this.upperArm ** 2 + this.lowerArm ** 2 - 2 * this.upperArm * this.lowerArm * Math.cos(elbow));
  }

  /**
   * The relaxed free hand (the key pose's `hands`; the owner's reference of
   * 2026-10-22): about its knee, followed on the board's levelled frame (so the
   * legs' absorption of the board's wobble does not bob it), offset toward the
   * nose, the toes and up, at no more than the soft elbow's reach from the
   * shoulder (standing tall the arm hangs toward it, in front of the thigh) and
   * no less than its most bent.
   */
  private relaxedHand(state: RiderVisualState, side: Side, shoulder: Vector3, out: Vector3): Vector3 {
    const offset: HandOffset = this.isRearFoot(state, side) ? this.pose.hands.trail : this.pose.hands.lead;
    const { nose, toes, up } = this.bodyFrame();
    out.copy(this.calmKnee[side]);
    // Swinging the feet onto the deck, in front of the hips (`TAKE_OFF.hands`), framing the knees once they plant:
    // a swinging knee whips round under the body.
    if (this.swingShare < 1) {
      const { hands } = TAKE_OFF;
      const lead = this.isRearFoot(state, side) ? 0 : 1;
      this.handScratch.copy(this.hipsAt).addScaledVector(nose, hands.nose * (2 * lead - 1)).addScaledVector(toes, hands.toes).addScaledVector(up, hands.up);
      out.lerp(this.handScratch, 1 - this.swingShare);
    }
    out.addScaledVector(nose, offset.nose).addScaledVector(toes, offset.toes).addScaledVector(up, offset.up);
    const offsetFromShoulder = this.handScratch.subVectors(out, shoulder);
    const distance = offsetFromShoulder.length();
    if (distance < 1e-6) return out;
    const reach = Math.max(this.elbowReach(this.pose.elbowLeast), Math.min(this.elbowReach(this.pose.elbowMost), distance));
    return out.copy(shoulder).addScaledVector(offsetFromShoulder, reach / distance);
  }

  /**
   * The body's frame this solve: along its line (`bodyUp`, the physics' trunk
   * followed), toward the toes (where the feet's line faces) and toward the nose
   * across them. The relaxed hands lean with the body into a turn.
   */
  private bodyFrame(): { nose: Vector3; toes: Vector3; up: Vector3 } {
    const nose = this.bodyNose.crossVectors(this.bodyUp, this.forward).normalize();
    // Toward the board's nose; where that is unclear (the landing's start, the body still facing the deck: this lies
    // square to the nose), the last frame's way, so it never flips between frames.
    const along = nose.dot(this.boardForward);
    if (Math.abs(along) > 0.3) this.noseSign = along < 0 ? -1 : 1;
    if (this.noseSign < 0) nose.negate();
    return { nose, toes: this.forward, up: this.bodyUp };
  }
  private noseSign = 1;

  /** The board's levelled frame: its nose on the level, and toward the stance's toes (Regular faces the −x rail). */
  private levelled(nose: Vector3, toes: Vector3): { nose: Vector3; toes: Vector3 } {
    nose.copy(this.boardNose);
    toes.crossVectors(WORLD_UP, nose).normalize();
    if (this.blend.stance === 'regular') toes.negate();
    return { nose, toes };
  }

  /**
   * Standing, the knee about the hips followed on the board's levelled frame
   * (`calmKnee`, for the relaxed hands); otherwise the followers rest at it.
   */
  private followKnee(state: RiderVisualState, side: Side): void {
    const { nose, toes, up } = this.bodyFrame();
    const knee = this.handScratch.subVectors(this.joints.knee[side], this.hipsAt);
    const local = [knee.dot(nose), knee.dot(up), knee.dot(toes)];
    const followers = this.kneeFollowers[side];
    const calm = state.phase === 'standing' || state.phase === 'landing'
      ? local.map((value, i) => followers[i].follow(value, state.clock))
      : local.map((value, i) => followers[i].seed(value, state.clock));
    this.calmKnee[side].copy(this.hipsAt).addScaledVector(nose, calm[0]).addScaledVector(up, calm[1]).addScaledVector(toes, calm[2]);
  }

  /** Standing, the head along the board's travel led into the turn, within the neck's reach, pitched with the climb. */
  private lookWhereGoing(state: RiderVisualState): void {
    const { look, hint, direction } = this;
    look.copy(state.travel).setY(0);
    if (look.lengthSq() < 1e-8) look.copy(this.boardForward).setY(0);
    if (look.lengthSq() < 1e-8) look.set(0, 0, 1);
    // Turning, from where the board points: carving hard it points into the turn ahead of where it travels (35–50°
    // on flat water), and the look leads from there.
    const turnShare = Math.min(1, Math.abs(state.yawRate) / RIG_DETAIL.armLeadRate);
    const pointing = this.leadLevel.copy(this.boardForward).setY(0);
    if (pointing.lengthSq() > 1e-8 && look.lengthSq() > 1e-8) look.normalize().lerp(pointing.normalize(), turnShare);
    if (look.lengthSq() < 1e-8) look.copy(this.boardForward).setY(0);
    // The head looks where the pad's twist turns the shoulders, too (the movement-flow spec); further into a turn by the
    // key pose's lead (where the turn goes next); and, climbing with the weight going back, toward the redirect to come.
    const { anticipate } = RIG_DETAIL;
    const rising = Math.max(0, Math.min(1, (state.climb - anticipate.climbFrom) / (anticipate.climbFull - anticipate.climbFrom)));
    // The redirect turns frontside onto the heels (Regular's heading growing), backside onto the toes.
    const way = (this.blend.stance === 'regular' ? 1 : -1) * (1 - 2 * this.stages.weights.backside);
    const coming = way * rising * weightBack(state) * (1 - this.stages.weights.kickOut) * anticipate.look;
    // The key pose's lead stands in for the yaw rate's where it looks further (a redirect's destination), not on top.
    // The gaze's follow lags a turning target by its own time (`lag`): that is added to what it follows, below, so the
    // head reaches where it looks (and the neck's reach) while the body comes round, rather than trailing it.
    const lag = 2 / RIG_DETAIL.gazeFollow;
    const ahead = Math.sign(state.yawRate) * Math.max(Math.abs((RIG_DETAIL.lookAhead - lag) * state.yawRate), (state.standingBlend * turnShare * this.pose.lookTurn * Math.PI) / 180);
    look.normalize().applyAxisAngle(WORLD_UP, ahead + state.standingBlend * (state.twist + (coming * Math.PI) / 180));
    // Within the neck's reach of where the chest is turning to: the head turns first, the chest comes round after it.
    hint.copy(this.chestAim).setY(0);
    if (hint.lengthSq() > 1e-8) {
      hint.normalize();
      const turn = Math.atan2(this.scratch.crossVectors(hint, look).y, hint.dot(look));
      const most = (RIG_DETAIL.neckTurn * Math.PI) / 180;
      if (Math.abs(turn) > most) look.copy(hint).applyAxisAngle(WORLD_UP, Math.sign(turn) * most);
    }
    // The gaze held steady in the world (the motion filter): its heading followed, so the board's yaw wobble and what
    // is left of it in the yaw rate (and in the chest's facing, at the neck's reach) do not turn the head.
    const heading = Math.atan2(look.x, look.z);
    const last = this.yawFollower.value;
    const followed = this.yawFollower.follow(last + Math.atan2(Math.sin(heading - last), Math.cos(heading - last)) + lag * state.yawRate, state.clock);
    look.set(Math.sin(followed), 0, Math.cos(followed));
    // The head alone leads on by the turn the body's lean is bringing (`leanLead`), before the board turns, followed as
    // the gaze is and within the neck's reach; the look the leading arm points along stays the board's.
    const { leanLead } = RIG_DETAIL;
    const leaning = (leanLead.time * GRAVITY * state.leanRate) / Math.max(state.speed, leanLead.slowest);
    // And by the stick (`turnLead`): the head first into the turn the player asks for.
    // Past where the gaze already is off the nose, not on top of it (`leadPast`).
    const nose = this.clips ? this.scratch.copy(this.boardNose) : this.scratch.copy(this.boardForward).setY(0);
    const off = nose.lengthSq() > 1e-8 ? Math.atan2(nose.z * look.x - nose.x * look.z, nose.dot(look)) : 0;
    const asked = leadPast(off, (state.standingBlend * this.steerLead.head * RIG_DETAIL.turnBody.head * Math.PI) / 180);
    const led = this.headLook.copy(look).applyAxisAngle(WORLD_UP, this.leanFollower.follow(state.standingBlend * (RIG_DETAIL.lookAhead - lag) * leaning, state.clock) + asked);
    if (this.clips?.look) {
      // Along the wave, wherever the board points meanwhile.
      const { yaw, share } = this.clips.look;
      const to = this.scratch.copy(this.boardNose).applyAxisAngle(WORLD_UP, (this.blend.stance === 'regular' ? -1 : 1) * yaw * DEG);
      led.applyAxisAngle(WORLD_UP, share * Math.atan2(led.z * to.x - led.x * to.z, led.dot(to)));
    }
    if (hint.lengthSq() > 1e-8) {
      const turn = Math.atan2(this.scratch.crossVectors(hint, led).y, hint.dot(led));
      const most = (RIG_DETAIL.neckTurn * Math.PI) / 180;
      if (Math.abs(turn) > most) led.copy(hint).applyAxisAngle(WORLD_UP, Math.sign(turn) * most);
    }
    const pitchMost = (this.pose.lookPitch * Math.PI) / 180;
    const climbing = Math.atan2(state.climb, Math.max(state.speed, 1)) - (this.pose.gazeDown * Math.PI) / 180;
    let pitch = this.pitchFollower.follow(Math.max(-pitchMost, Math.min(pitchMost, climbing)), state.clock);
    if (this.clips) pitch -= (CLIPS.headDown.share + (this.clips.trunk.alone ?? 0) * CLIPS.headDown.top) * Math.max(0, this.clipsOver - CLIPS.headDown.from) * DEG;
    // Folded over the drop the head hangs, further than the eyes go down by themselves.
    const down = this.clips?.look?.down;
    if (down !== undefined) pitch += (-down * DEG - pitch) * this.clips!.look!.share * (this.clips!.look!.deep ?? 1);
    direction.copy(WORLD_UP).multiplyScalar(Math.cos(pitch)).addScaledVector(led, -Math.sin(pitch));
    look.multiplyScalar(Math.cos(pitch)).addScaledVector(WORLD_UP, Math.sin(pitch));
    led.multiplyScalar(Math.cos(pitch)).addScaledVector(WORLD_UP, Math.sin(pitch));
    // Easing in from the landing's head: world up, facing mostly the nose.
    const blend = state.standingBlend;
    if (blend < 1) {
      direction.multiplyScalar(blend).addScaledVector(WORLD_UP, 1 - blend).normalize();
      this.headHint.copy(this.boardForward).lerp(this.facing, 0.25).multiplyScalar(1 - blend).addScaledVector(led, blend);
      this.orient(BONES.head, direction, this.headHint);
      return;
    }
    this.orient(BONES.head, direction, led);
  }

  /**
   * Lying, a direction on the arm's side of the board (step 8): `out` from the
   * body, `up` off the deck and `forward` toward the nose (negative: toward the
   * tail), in the board's frame.
   */
  private strokeSide(side: Side, direction: { out: number; up: number; forward: number }, result: Vector3): Vector3 {
    const outward = this.strokeOffset.copy(this.left).multiplyScalar(side === 'left' ? 1 : -1);
    return result.copy(outward).multiplyScalar(direction.out).addScaledVector(this.boardUp, direction.up).addScaledVector(this.boardForward, direction.forward);
  }

  /**
   * The swimmer's crawl: the hand circles the shoulder in the plane of the
   * heading and the vertical, reaching forward, pulling down and back under the
   * body, recovering over the water; the arms half a stroke apart.
   */
  private crawlHand(state: RiderVisualState, side: Side, shoulder: Vector3, out: Vector3): Vector3 {
    const angle = 2 * Math.PI * (this.crawlPhase + (side === 'left' ? 0 : 0.5));
    const reach = RIG_DETAIL.crawlReach * this.armLength;
    this.nose.set(Math.sin(state.heading), 0, Math.cos(state.heading));
    // The circle in the plane of the heading and the rolled body's back (step 8): swinging forward, the arm goes out
    // over the water as the body rolls away from it.
    const back = this.crawlBack.copy(this.facing).negate();
    return out.copy(shoulder).addScaledVector(this.nose, reach * Math.cos(angle)).addScaledVector(back, reach * Math.sin(angle));
  }

  /**
   * The swimmer's roll about its spine now, rad (positive: the left shoulder up),
   * and the head's share of it (step 8, `RIG_DETAIL.crawlRoll`): toward each arm
   * as its hand passes under its shoulder, further toward the breathing side,
   * where the head turns with the body; the head stays down otherwise, and
   * holding its breath (under water or diving) it never turns, and the roll is
   * even.
   */
  private crawlRoll(state: RiderVisualState): { roll: number; head: number } {
    const { away, breath } = RIG_DETAIL.crawlRoll;
    const held = state.swim.under || state.swim.diving;
    const wave = Math.sin(2 * Math.PI * this.crawlPhase);
    const roll = ((wave >= 0 || held ? away : breath) * Math.PI * wave) / 180;
    return { roll, head: held ? 0 : Math.min(0, roll) };
  }

  /**
   * How far the drawn crawl is in, 0 to 1: whole while the surfer strokes. With `?fallUp=on` or `?fallBody=muscles` it comes and goes over `CRAWL_IN`: there the get-up button swims too,
   * and each time the hands took the board the arms went from the stroke to the rail in one picture.
   */
  private followCrawl(state: RiderVisualState, fallen: boolean): number {
    const to = fallen && state.swim.stroking ? 1 : 0, dt = state.clock - this.crawlSince;
    this.crawlSince = state.clock;
    if (!fallen || !(RIG_SWITCHES.fallUp || RIG_SWITCHES.fallBody)) return (this.crawlIn = to);
    if (dt > 0) this.crawlIn += Math.max(-dt / CRAWL_IN, Math.min(dt / CRAWL_IN, to - this.crawlIn));
    return smooth(this.crawlIn);
  }
  private crawlIn = 0;
  private readonly strokePole = new Vector3();
  private crawlSince = Number.NaN;

  /** The crawl advances with the clock, quicker as the breath runs low; a jump in the clock restarts nothing. */
  private advanceCrawl(state: RiderVisualState): void {
    const step = state.clock - this.crawlClock;
    this.crawlClock = state.clock;
    if (!(step > 0 && step < 0.5)) return;
    const breath = Math.min(1, Math.max(0, state.breath));
    const cycles = step * RIG_DETAIL.crawlRate * (1 + RIG_DETAIL.panic * (1 - breath));
    this.crawlPhase = (this.crawlPhase + cycles) % 1;
    if (state.phase === 'fallen' && state.swim.stroking) this.crawlStrokes += 2 * cycles;
  }

  /**
   * Lying, the knees' side: down toward the deck, and toward the side the feet's
   * line turns (their line crossed with the deck's normal, as the standing chest
   * faces): the toes' side while the feet stand in the stance, the nose's once
   * they lie side by side. Lying down from standing (and popping up) the leg
   * sweeps from under the body to behind it, and the deck's down alone lay along
   * the standing leg at the switch: the knee turned to whichever side and swung
   * back over as the leg straightened (up to 10 m/s). This stays 45° or more off
   * the leg's every way.
   */
  private lyingKnees(state: RiderVisualState, out: Vector3): Vector3 {
    const feet = this.scratch.subVectors(state.points[POINT.leftFoot], state.points[POINT.rightFoot]).cross(this.boardUp);
    out.copy(this.boardUp).negate();
    return feet.lengthSq() > 1e-8 ? out.add(feet.normalize()) : out;
  }

  /** Lying, the back's or the chest's line over the deck, degrees: the lying key pose's; while the arms stroke, low onto the last strokes before a wave too (the clips' paddlers come down for them; the key pose rises). */
  private lyingLine(part: 'back' | 'chest'): number {
    const own = this.lying[part];
    return this.paddle ? own + (LYING_POSES.paddle[part] - own) * this.paddle.share : own;
  }

  /**
   * Paddling, the head: still in the world while the board and the shoulders roll under it, the eyes on the water ahead (into `direction`,
   * its up, and `hint`, where it looks).
   */
  private lyingHead(state: RiderVisualState, sit: number): void {
    const share = this.lyingShare * (1 - sit) * (1 - state.duck);
    if (share <= 0) return;
    const down = PADDLE_LOOK * DEG;
    const nose = this.fallScratch.a.copy(this.boardNose);
    if (this.lie) nose.applyAxisAngle(WORLD_UP, this.lie.look * DEG);
    this.middle.copy(nose).multiplyScalar(Math.cos(down)).addScaledVector(WORLD_UP, -Math.sin(down));
    this.hint.normalize().lerp(this.middle, share);
    this.direction.normalize().lerp(this.scratch.copy(WORLD_UP).multiplyScalar(Math.cos(down)).addScaledVector(nose, Math.sin(down)), share);
  }

  /** What the lying body is told this solve (`LyingInput`), and what it does. */
  private lieOn(state: RiderVisualState): LyingBody {
    const { lyingNow: now } = this;
    const nose = this.boardForward;
    now.clock = state.clock;
    now.strokes = state.stroke.strokes;
    now.height = state.boardPosition.y;
    now.roll = -Math.asin(Math.max(-1, Math.min(1, this.scratch.crossVectors(this.boardUp, nose).y))) / DEG;
    now.pitch = Math.asin(Math.max(-1, Math.min(1, nose.y))) / DEG;
    // The waves run toward +z, the beach: the sea is behind them.
    const sea = 180 - Math.atan2(nose.x, nose.z) / DEG;
    now.sea = sea > 180 ? sea - 360 : sea;
    now.slow = !state.cue && state.speed < LIE_SLOW;
    now.white.time = state.white.time;
    now.white.from = state.white.from;
    return this.lyingStill.update(now);
  }

  /** The chest over how it lies, degrees, besides the stroke: propped lying still, giving with the board, up in white water. */
  private chestStill(): number {
    return this.lie ? this.lie.chest + this.still * (1 - this.lie.brace) * LYING.rest.prop : 0;
  }

  /** Lying still, or in white water: the hand on the rail and the forearm along it, unless a steer's sweep has the hand in the water. */
  private restArm(state: RiderVisualState, side: Side, shoulder: Vector3, target: Vector3, pole: Vector3): void {
    const { rest } = LYING;
    const { lie, paddle } = this;
    this.restShare[side] = 0;
    if (!lie || !paddle) return;
    const out = side === 'left' ? 1 : -1;
    const chest = this.toBoard(state, state.points[POINT.torso], this.placeLocal);
    const z = chest.z + BOARD_CENTRE.z;
    const hand = this.toBoard(state, state.points[side === 'left' ? POINT.leftHand : POINT.rightHand], this.handScratch);
    const off = Math.hypot(hand.x - out * railHalfWidth(z), hand.y - (deckAt(z) - BOARD_CENTRE.y), hand.z - chest.z);
    const on = this.restOn[side].follow(1 - smooth((off - rest.near) / (rest.away - rest.near)), state.clock);
    const ahead = this.restAhead[side].follow(rest.ahead + rest.apart * Math.cos(2 * Math.PI * state.stroke[side]), state.clock);
    const share = this.paddleShare * Math.max(lie.brace, this.still * Math.max(0, Math.min(1, on)));
    if (share <= 0) return;
    const place = this.toBoard(state, shoulder, this.placeLocal);
    const along = place.z + BOARD_CENTRE.z + ahead + (rest.pressed - ahead) * lie.brace;
    place.set(out * (railHalfWidth(along) - rest.inboard), deckAt(along) + rest.above, along).sub(BOARD_CENTRE);
    target.lerp(this.fromBoard(state, place, this.stepAt), share);
    const outward = this.strokeOffset.crossVectors(this.boardUp, this.boardForward).multiplyScalar(out);
    this.middle.copy(this.boardForward).negate().addScaledVector(outward, 0.45).addScaledVector(this.boardUp, 0.1 * lie.brace).normalize();
    turnToward(pole.normalize(), this.middle, share, pole);
    this.restShare[side] = share;
  }

  /** Paddling, the collarbone goes toward the head by `degrees` as its arm reaches; moves `shoulder` with it. */
  private shrug(side: Side, degrees: number, shoulder: Vector3): void {
    if (Math.abs(degrees) < 1e-6) return;
    this.turnBone(BONES.shoulder[side], this.facing, (side === 'left' ? 1 : -1) * degrees * DEG);
    this.bones.get(BONES.arm[side])!.getWorldPosition(shoulder);
  }

  /** Paddling, the arm on its way forward over the water, its own from the shoulder (`PaddleArm`), and the elbow and the hand all round. */
  private paddleArm(arm: PaddleArm, side: Side, shoulder: Vector3, target: Vector3, pole: Vector3): void {
    const share = this.paddleShare * (this.paddle?.share ?? 0);
    if (share <= 0) return;
    const out = this.strokeOffset.crossVectors(this.boardUp, this.boardForward).multiplyScalar(side === 'left' ? 1 : -1);
    const own = this.scratch.copy(shoulder).addScaledVector(this.boardForward, arm.along).addScaledVector(this.boardUp, arm.up).addScaledVector(out, arm.out);
    target.lerp(own, this.paddleShare * arm.free);
    this.softReach(shoulder, target, target, this.lying.reach);
    const { elbow } = arm;
    this.middle.copy(out).multiplyScalar(elbow.out).addScaledVector(this.boardUp, elbow.up).addScaledVector(this.boardForward, elbow.nose).normalize();
    turnToward(pole.normalize(), this.middle, share, pole);
    Object.assign(this.clipsHandNow[side], arm.hand);
  }

  /** Lying, the hand's point brought within `most` of the arm's reach smoothly (`armEase`): along the line from the shoulder. */
  private softReach(shoulder: Vector3, hand: Vector3, out: Vector3, most = RIG_DETAIL.armReach, ease = RIG_DETAIL.armEase): Vector3 {
    const offset = out.subVectors(hand, shoulder);
    const distance = offset.length();
    if (distance < 1e-9) return out.copy(hand);
    const reach = softCap(distance, most * this.armLength, ease * this.armLength);
    return offset.multiplyScalar(reach / distance).add(shoulder);
  }

  /**
   * The duck-dive's press as drawn, 0–1: the physics' (the snapshot's), followed no faster than `DIVE_DRAWN.duckRate` a
   * second (the physics' own press is slower; another player's comes on and off whole).
   */
  private followDuck(state: RiderVisualState): void {
    const dt = state.clock - this.duckClock;
    const wanted = Math.min(1, Math.max(0, state.duck));
    const most = DIVE_DRAWN.duckRate * dt;
    this.drawnDuck = dt >= 0 && dt < 0.25 ? this.drawnDuck + Math.max(-most, Math.min(most, wanted - this.drawnDuck)) : wanted;
    this.duckClock = state.clock;
  }

  /**
   * The two-body duck-dive's drawing's share this solve (`DIVE_DRAWN.in`), 0 not ducking; a dive met mid-way (a new
   * rig, a long frame) is drawn whole at once.
   */
  private diveShare(state: RiderVisualState, diving: boolean): number {
    const dt = state.clock - this.diveClock;
    const fresh = !(dt >= 0 && dt < 0.25);
    this.diveClock = state.clock;
    if (fresh) this.diveWas = false;
    if (!diving) {
      this.diveSince = Number.NaN;
      return 0;
    }
    if (Number.isNaN(this.diveSince)) this.diveSince = fresh || !this.diveFromSet ? Number.NEGATIVE_INFINITY : state.clock;
    return minimumJerk((state.clock - this.diveSince) / DIVE_DRAWN.in);
  }

  /**
   * Ducking, where the chest faces (`DIVE_DRAWN`): square to the spine `up` and to the board's across (its +x, the lying
   * body's left), on the deck's side: the deck's down while the spine lies along the board, turning toward the tail as
   * the head goes down to the deck; from the lying facing in `out` by `dive`. Undefined only for a spine along the
   * board's across, where the lying facing is kept.
   */
  private diveFacing(state: RiderVisualState, up: Vector3, dive: number, out: Vector3): Vector3 {
    const across = this.diveScratch.c.set(1, 0, 0).applyQuaternion(state.boardQuaternion);
    across.addScaledVector(up, -across.dot(up));
    if (across.lengthSq() < 1e-6) return out;
    const facing = this.diveScratch.d.crossVectors(across.normalize(), up).normalize();
    this.perpendicular(out, up);
    return turnToward(out, facing, dive, out);
  }

  /** Ducking, an elbow's pole (`DIVE_DRAWN.elbow`): out to its side, back off the chest and toward the hips, unit, into `out`. */
  private diveElbow(side: Side, out: Vector3): Vector3 {
    const { elbow } = DIVE_DRAWN;
    return out.copy(this.left).multiplyScalar((side === 'left' ? 1 : -1) * elbow.out).addScaledVector(this.facing, -elbow.back)
      .addScaledVector(this.up, -elbow.hips).normalize();
  }

  /** Ducking, coming in: the trunk's points from where the lying body was drawn (the board's frame), `dive` of the way. */
  private trunkIntoDive(state: RiderVisualState, dive: number): void {
    if (!this.diveFromSet) return;
    for (let i = 0; i < 3; i += 1) state.points[i].lerp(this.fromBoard(state, this.diveFrom[i], this.diveScratch.a), 1 - dive);
  }

  /**
   * Ducking, a hand's target (`DIVE_DRAWN`): on its rail where the physics' grip is (`DuckingBody.gripPoint`, by the
   * drawn press), coming in from where the lying hand was drawn, within the arm's reach of the shoulder.
   */
  private divingHand(state: RiderVisualState, side: Side, shoulder: Vector3, dive: number, out: Vector3): void {
    const z = DUCK_BODY.gripBack + (DUCK_BODY.gripAhead - DUCK_BODY.gripBack) * this.drawnDuck;
    const local = this.diveScratch.a.set((side === 'left' ? 1 : -1) * (railHalfWidth(z) - 0.02), deckAt(z) + FALL_POSES.climb.above, z).sub(BOARD_CENTRE);
    if (this.trailing) this.trail.wrist(side, z, local);
    // Coming in, from where the lying hand was (beside the chest, or mid-stroke in the water) over the rail: out and up
    // `handArc` m at most on the way, as the climb's feet come over it.
    if (dive < 1 && this.diveFromSet) {
      local.lerp(this.diveScratch.b.copy(this.diveHandFrom[side]), 1 - dive);
      const arc = DIVE_DRAWN.handArc * Math.sin(Math.PI * dive);
      local.x += (side === 'left' ? 1 : -1) * arc;
      local.y += arc;
    }
    this.fromBoard(state, local, out);
    if (this.trailing) this.trail.reach(state, side, shoulder, this.armLength, this.diveScratch.b.copy(out), this.softReach(shoulder, out, out, RIG_DETAIL.duckArmReach));
    else this.softReach(shoulder, out, out, RIG_DETAIL.duckArmReach);
  }

  /**
   * Ducking, a leg's ankle target and knee pole (`DIVE_DRAWN`): straight through its part's centre (`centre`), and the
   * back leg's knee on the tail as its part comes onto the physics' knee point, the shin back along the deck; coming in
   * from where the lying foot was drawn.
   */
  private divingLeg(state: RiderVisualState, side: Side, hip: Vector3, centre: Vector3, dive: number, target: Vector3, pole: Vector3): void {
    const { a: spot, b: knee, c: shin, d: ankle } = this.diveScratch;
    if (this.trailing) {
      // Its own shape (`diveTrail.ts`): the back knee on the tail while the board is pressed.
      const kneels = this.followKneel(state, side, this.diveBackLeg(state, side) ? smooth(2 * this.drawnDuck) : 0, dive);
      this.trail.leg(state, side, hip, centre, this.bodyUp, this.left, this.drawnDuck, kneels, this.upperLeg, this.lowerLeg, target, pole);
      if (dive < 1 && this.diveFromSet) target.lerp(this.fromBoard(state, this.diveFootFrom[side], spot), 1 - dive);
      if (this.diveFromSet) this.trail.from(state, side, 'knee', dive, pole);
      return;
    }
    target.subVectors(centre, hip).setLength(RIG_DETAIL.fallenReach * this.legLength).add(hip);
    // The knees toward the deck and the nose, as lying (`lyingKnees` with the feet in order; it reads its way across from
    // the feet, and ducking those are the legs' parts, which move about: the near-straight legs spun about themselves).
    pole.copy(this.boardForward).sub(this.boardUp).normalize();
    const kneel = this.followKneel(state, side, this.diveBackLeg(state, side) ? this.kneelShare(state, centre) : 0, dive);
    if (kneel > 0) {
      this.kneeSpot(state, spot).addScaledVector(this.boardUp, DIVE_DRAWN.kneeAbove);
      this.kneeOnDeck(hip, spot, knee);
      const lift = DIVE_DRAWN.shinLift * DEG;
      shin.copy(this.boardForward).multiplyScalar(-Math.cos(lift)).addScaledVector(this.boardUp, Math.sin(lift));
      ankle.copy(knee).addScaledVector(shin, this.lowerLeg);
      target.lerp(ankle, kneel);
      // The knee bends toward where it kneels.
      const bend = shin.copy(knee).sub(this.middle.copy(hip).lerp(ankle, 0.5));
      if (bend.lengthSq() > 1e-10 && pole.lengthSq() > 1e-10) turnToward(pole.normalize(), bend.normalize(), kneel, pole);
    }
    if (dive < 1 && this.diveFromSet) target.lerp(this.fromBoard(state, this.diveFootFrom[side], spot), 1 - dive);
  }

  /**
   * Ducking, a leg's kneel as drawn: its reading (`kneelShare`) followed no faster than the physics' knee comes on
   * (`DUCK_BODY.kneeTime` for all of it), easing in and out of that pace (`keptStep`): the knee's spring draws the leg's
   * part in faster than that once it is near, and the kneel's share by distance jumped with it.
   */
  private followKneel(state: RiderVisualState, side: Side, wanted: number, dive: number): number {
    const dt = state.clock - this.kneelClock[side];
    this.kneelClock[side] = state.clock;
    const fresh = !(dt >= 0 && dt < 0.25) || dive === 0;
    this.kneelDrawn[side] = fresh ? wanted : this.kneelDrawn[side] + keptStep(wanted - this.kneelDrawn[side], 1 / DUCK_BODY.kneeTime, dt);
    return this.kneelDrawn[side];
  }

  /** Ducking, where the physics' knee presses the tail (`DUCK_BODY.kneeAt`), on the deck, in the world, into `out`. */
  private kneeSpot(state: RiderVisualState, out: Vector3): Vector3 {
    return this.fromBoard(state, out.set(0, deckAt(DUCK_BODY.kneeAt), DUCK_BODY.kneeAt).sub(BOARD_CENTRE), out);
  }

  /** Ducking, how far a leg kneels on the tail, 0–1: by how near its part (`centre`) is to the knee's point (`DIVE_DRAWN`). */
  private kneelShare(state: RiderVisualState, centre: Vector3): number {
    const distance = centre.distanceTo(this.kneeSpot(state, this.diveScratch.d));
    return 1 - smooth((distance - DIVE_DRAWN.kneeNear) / (DIVE_DRAWN.kneeFar - DIVE_DRAWN.kneeNear));
  }

  /** Ducking, whether `side` is the back leg (the knee's): by the stance where the drawing knows it, else the leg whose part is nearer the tail's knee point. */
  private diveBackLeg(state: RiderVisualState, side: Side): boolean {
    if (state.stance) return side === (state.stance === 'regular' ? 'right' : 'left');
    const spot = this.kneeSpot(state, this.diveScratch.d);
    const left = state.points[POINT.leftFoot].distanceToSquared(spot);
    const right = state.points[POINT.rightFoot].distanceToSquared(spot);
    return side === (right <= left ? 'right' : 'left');
  }

  /**
   * Kneeling, the knee as near `spot` as the thigh lets it be: beyond the thigh's reach of the hip, toward it; within
   * it, on the deck's plane through the spot at the thigh's length from the hip, nearest the spot (the thigh's reach
   * meets the deck in a circle through which the spot is passed), so past the spot along the deck. The two meet at the
   * reach (the spot itself).
   */
  private kneeOnDeck(hip: Vector3, spot: Vector3, out: Vector3): Vector3 {
    const up = this.boardUp;
    if (hip.distanceToSquared(spot) >= this.upperLeg * this.upperLeg) return out.subVectors(spot, hip).setLength(this.upperLeg).add(hip);
    const height = (hip.x - spot.x) * up.x + (hip.y - spot.y) * up.y + (hip.z - spot.z) * up.z;
    const centre = this.diveScratch.d.copy(hip).addScaledVector(up, -height);
    const radius = Math.sqrt(this.upperLeg * this.upperLeg - height * height);
    const way = out.subVectors(spot, centre);
    if (way.lengthSq() < 1e-10) way.copy(this.boardForward).negate();
    return way.setLength(radius).add(centre);
  }

  /** Ducking, a hand on its rail slid forward along the board until the arm from the shoulder is straight. */
  private straightOnRail(hand: Vector3, shoulder: Vector3, out: Vector3): Vector3 {
    const reach = RIG_DETAIL.duckArmReach * this.armLength;
    const offset = this.middle.subVectors(hand, shoulder);
    // |offset + t F| = reach, the forward root: t = −(o·F) + √((o·F)² − (|o|² − reach²)).
    const along = offset.dot(this.boardForward);
    const discriminant = along * along - (offset.lengthSq() - reach * reach);
    const t = discriminant > 0 ? Math.max(0, -along + Math.sqrt(discriminant)) : 0;
    return out.copy(hand).addScaledVector(this.boardForward, t);
  }

  /**
   * With muscles, fallen, after the smoothing layer (`PosedBody.update`), which turns every bone by itself and so twists an arm's bones against each other and folds it past what an elbow does. Each arm stays as the smoothing
   * left it, which is calm, and only what its joints do not do is taken off, little by little: the hand goes its own way to where it is posed (`CatchUp`), the arm goes with it, and round the line from its shoulder to its hand as
   * far as its joints ask (`elbowRound`); no bone twists past `ARM_TWIST`, no upper arm swings past `ARM_SWING` into the neck, no elbow folds tighter than `ELBOW_FOLDED`, and the hand stays out of the trunk. No bone is drawn
   * going faster than `ARM_EASE` lets it, but for one its body carries along at the end of its joint (`JOINT_ENDS`), so for a moment one can be past its limit while it goes. Climbing onto the board the hands hold it still: let go, the
   * smoothing threw them up beside the neck, a good 20 cm off the rail, for half a second. Lying on it, what each bone was drawn off goes out over `LET_GO.out`.
   */
  settleArms(state: RiderVisualState): void {
    const since = state.clock - this.settledClock, carried = this.settling && since > 0 && since < 0.25, muscles = RIG_SWITCHES.fallBody === 'muscles', climbs = muscles && carried && state.phase === 'prone' && state.swim.climbing;
    const fallen = muscles && (state.phase === 'fallen' || climbs);
    this.settledClock = state.clock;
    if (fallen) this.fellClock = state.clock;
    if (fallen && !carried) this.fallenAt = state.clock - 1 / 60;
    const left = 1 - smooth((state.clock - this.fellClock) / LET_GO.out);
    this.settling = fallen || (carried && left > 0);
    if (!this.settling) return;
    this.plantHands(state);
    if (!fallen) {
      for (const side of SIDES) this.unsettleArm(side, left);
      return;
    }
    const { trunk } = this, at = (name: string, out: Vector3): Vector3 => out.setFromMatrixPosition(this.bones.get(name)!.matrixWorld);
    at(BONES.neck, trunk.line).sub(at(BONES.hips, trunk.hips));
    trunk.long = trunk.line.length();
    trunk.line.normalize();
    at(BONES.arm.left, trunk.across).sub(at(BONES.arm.right, this.scratch));
    trunk.across.addScaledVector(trunk.line, -trunk.across.dot(trunk.line)).normalize();
    trunk.front.crossVectors(trunk.line, trunk.across);
    const head = this.bones.get(BONES.head)!.matrixWorld;
    trunk.jaw.set(0, HEAD_ROUND.from, HEAD_ROUND.ahead).applyMatrix4(head);
    trunk.crown.set(0, HEAD_ROUND.to, HEAD_ROUND.ahead).applyMatrix4(head);
    if (climbs) this.gripped = Math.min(1, this.gripped + since / LET_GO.grips);
    else { this.gripped = this.fall.weights.climb; this.climbClock = state.clock; }
    const holds = this.gripped, keeps = smooth(climbs ? holds : Math.max(holds, this.fall.weights.reel)), dt = carried ? since : 1 / 60, share = smooth((state.clock - this.fallenAt) / LET_GO.in);
    for (const side of SIDES) {
      const { wrist } = this.solvedArm[side];
      if (climbs) wrist.lerp(this.fromBoard(state, this.grippedAt[side], this.scratch), 1 - smooth((state.clock - this.climbClock) / LET_GO.slides));
      else this.toBoard(state, wrist, this.grippedAt[side]);
      if (holds > 0) this.holdFromUnder(state, side, wrist, holds);
      this.settleArm(state, side, dt, share, keeps, holds, !carried);
    }
  }

  private settleArm(state: RiderVisualState, side: Side, dt: number, share: number, keeps: number, holds: number, starts: boolean): void {
    const names = [BONES.arm[side], BONES.foreArm[side], BONES.hand[side]], [arm, fore, hand] = names.map((name) => this.bones.get(name)!), [upper, lower, held] = this.armLies, { upperArm: u, lowerArm: l } = this, on = this.settled[side];
    arm.getWorldQuaternion(upper); fore.getWorldQuaternion(lower); hand.getWorldQuaternion(held);
    const posed = this.armPosed, head = smooth(holds / HEAD_ROUND.soon);
    this.armLies.forEach((turn, k) => posed[k].copy(turn));
    const from = this.joints.shoulder[side].setFromMatrixPosition(arm.matrixWorld), elbow = this.joints.elbow[side].setFromMatrixPosition(fore.matrixWorld), end = this.joints.wrist[side].setFromMatrixPosition(hand.matrixWorld);
    const line = this.settledLine.subVectors(end, from).normalize(), goal = this.middle.copy(end), inHand = this.handLies.copy(hand.quaternion);
    // A hand that has the board, or the cord, keeps it: the smoothing carried the arm on past it, 10 to 57 cm off the rail for a second.
    if (keeps > 0) { goal.lerp(this.solvedArm[side].wrist, keeps); held.slerp(this.solvedArm[side].hand, keeps); }
    if (holds > 0) {
      // Not to a place in the head: past it, on the side it is on.
      const skull = this.fromHead(this.scratch.copy(goal)), far = skull.length(), lack = head * HEAD_ROUND.past - far;
      if (lack > 0) goal.addScaledVector(skull, lack / Math.max(1e-3, far));
    }
    // The hand on its own way from the shoulder: a pose that puts it elsewhere in one picture has it go there. (Not on the body, whose own jerks would throw it.)
    const to = this.scratch.subVectors(goal, from);
    if (starts) on.start(to);
    on.hand.follow(to, dt, ARM_EASE.hand);
    // Close by its shoulder a hand would be round on the other side in a picture, the whole arm with it.
    const about = on.at.angleTo(to), least = ARM_EASE.round * dt;
    if (about > least) {
      const long = to.length();
      on.hand.held(to.copy(turnToward(on.at.normalize(), to.divideScalar(long), least / about, on.at)).multiplyScalar(long));
    }
    on.at.copy(to);
    goal.copy(to.add(from));
    // The whole arm to there; bent as far as the hand's distance has it, on the side it is on: straight, on the bone's own.
    const way = this.direction.subVectors(goal, from), far = way.length();
    way.divideScalar(far);
    const turn = this.armRound.setFromUnitVectors(line, way), folded = Math.sqrt(u * u + l * l - 2 * u * l * Math.cos(ELBOW_FOLDED));
    line.copy(way);
    const away = Math.max(folded, Math.min((u + l) * 0.9999, far)), along = (away * away + u * u - l * l) / (2 * away), off = Math.sqrt(Math.max(0, u * u - along * along));
    const was = this.armAim.subVectors(elbow, from).applyQuaternion(turn).normalize(), goes = this.armPole.subVectors(end, elbow).applyQuaternion(turn).normalize();
    upper.premultiply(turn); lower.premultiply(turn);
    const pole = this.settledPole.copy(was).addScaledVector(line, -was.dot(line)), own = this.hint.copy(this.rest.get(names[0])!.hint).applyQuaternion(upper), bent = pole.length(), keep = Math.min(1, (bent * u) / (STRAIGHT * this.armLength));
    own.addScaledVector(line, -own.dot(line)).normalize();
    pole.multiplyScalar(bent > 1e-6 ? keep / bent : 0).addScaledVector(own, 1 - keep).normalize();
    end.copy(from).addScaledVector(line, away);
    // Round the line as far as its joints ask for.
    const hinge = this.hint.copy(this.rest.get(names[0])!.hint).applyQuaternion(upper), round = this.armRound.setFromAxisAngle(line, holds > 0 ? this.elbowClear(state, side, dt, from, line, along, off, pole, hinge, holds) : this.elbowRound(side, dt, line, along, off, pole, hinge));
    upper.premultiply(round); lower.premultiply(round); was.applyQuaternion(round); goes.applyQuaternion(round); pole.applyQuaternion(round);
    elbow.copy(from).addScaledVector(line, along).addScaledVector(pole, off);
    // The upper arm goes there no faster than an arm does, and past the neck, not through it.
    const aim = this.scratch.subVectors(elbow, from).normalize(), drawn = this.direction.copy(aim);
    if (starts) on.way.copy(aim);
    const turns = on.way.angleTo(aim), most = ARM_EASE.fast * dt;
    if (turns > most) turnToward(on.way, aim, most / turns, drawn);
    const body = arm.parent!.getWorldQuaternion(this.armBody);
    this.armTwist[side].keepsTo(ARM_SWING, drawn.applyQuaternion(this.armLess.copy(body).invert()));
    on.way.copy(aim.copy(drawn.applyQuaternion(body)));
    this.turnTo(arm, upper.premultiply(this.turn.setFromUnitVectors(was, aim)));
    this.armTwist[side].stop(on.upper, dt, ARM_EASE.twist, ARM_TWIST);
    if (share < 1) this.turnTo(arm, arm.getWorldQuaternion(upper).slerp(posed[0], 1 - share));
    const spin = (ARM_EASE.spin + (BOARD_ARM.spin - ARM_EASE.spin) * holds) * dt;
    this.armTwist[side].paces(on.drawn[0], ARM_EASE.fast * dt, spin, starts);
    const ends = JOINT_ENDS.twist + (Math.PI - JOINT_ENDS.twist) * (1 - share);
    this.armTwist[side].within(on.upper, ends, JOINT_ENDS.swing + (Math.PI - JOINT_ENDS.swing) * (1 - share), dt, JOINT_ENDS, on.drawn[0]);
    // From where the elbow is now to the hand, past the trunk.
    elbow.setFromMatrixPosition(fore.matrixWorld);
    arm.getWorldQuaternion(upper);
    const clear = this.settledPole.copy(this.clearTrunk(side, elbow, end, held, this.direction, head)).normalize();
    lower.premultiply(this.turn.setFromUnitVectors(goes, clear));
    this.openElbow(side, ELBOW_FOLDED, from, elbow, end.copy(elbow).addScaledVector(clear, l), upper, lower);
    this.turnTo(fore, lower);
    this.foreTwist[side].stop(on.fore, dt, ARM_EASE.twist, ARM_TWIST);
    if (share < 1) this.turnTo(fore, fore.getWorldQuaternion(lower).slerp(posed[1], 1 - share));
    this.foreTwist[side].paces(on.drawn[1], ARM_EASE.fast * dt, spin, starts);
    this.foreTwist[side].within(on.fore, ends, Math.PI, dt, JOINT_ENDS, on.drawn[1]);
    // A free hand lies on its forearm as posed, on from the elbow's hinge no further than a forearm turns; one that holds something as it holds it.
    this.turnTo(hand, held);
    const holding = held.copy(hand.quaternion);
    hand.quaternion.slerp(inHand, 1 - keeps);
    this.handTwist[side].stop(on.turned, dt, ARM_EASE.turn, ends, this.foreTwist[side].now());
    if (holds > 0) {
      hand.quaternion.slerp(holding, smooth(holds));
      this.layByBoard(state, side, hand, holds);
    }
    this.handTwist[side].paces(on.drawn[2], ARM_EASE.wrist * dt, ARM_EASE.wrist * dt, starts);
    if (head > 0 && this.outOfHead(side, fore, hand, head)) { fore.getWorldQuaternion(on.drawn[1]); hand.getWorldQuaternion(on.drawn[2]); }
    [arm, fore, hand].forEach((bone, k) => on.off[k].copy(posed[k].invert()).premultiply(bone.getWorldQuaternion(this.turnWorld)));
  }

  /** On the board again: what each bone of an arm was drawn off the smoothing's when it was last settled, `left` of it. */
  private unsettleArm(side: Side, left: number): void {
    [BONES.arm[side], BONES.foreArm[side], BONES.hand[side]].forEach((name, k) => this.bones.get(name)!.getWorldQuaternion(this.armLies[k]));
    [BONES.arm[side], BONES.foreArm[side], BONES.hand[side]].forEach((name, k) => this.turnTo(this.bones.get(name)!, this.armLies[k].premultiply(this.armRound.identity().slerp(this.settled[side].off[k], left))));
  }

  /**
   * How far round the line from shoulder to hand an arm goes, rad, `dt` s after the last picture: a spring draws it back to where the pose has it, others hold its upper arm from the ends of its twist and from the neck (`ELBOW`), and it gives way to them no faster than an elbow goes.
   * So it moves with the pose, which moves smoothly, and never changes over from one side of a joint's range to the other at once. The elbow is `along` the `line`, m, and `off` it to the side `pole`; `hinge`: the bone's own side for it.
   */
  private elbowRound(side: Side, dt: number, line: Vector3, along: number, off: number, pole: Vector3, hinge: Vector3): number {
    const twist = this.armTwist[side], on = this.settled[side], way = this.easeFrom, bend = this.easeFore;
    const costs = (angle: number): number => {
      way.copy(line).multiplyScalar(along).addScaledVector(bend.copy(pole).applyAxisAngle(line, angle), off).normalize();
      const turned = Math.max(0, Math.abs(twist.of(way, bend.copy(hinge).applyAxisAngle(line, angle))) - ELBOW.twist), swung = Math.max(0, twist.swings(way) - ELBOW.neck);
      return ELBOW.home * (1 - Math.cos(angle)) + (turned * turned + ELBOW.wary * swung * swung) / 2;
    };
    const h = 0.02, at = costs(on.last), less = costs(on.last - h), more = costs(on.last + h), slope = (more - less) / (2 * h), bends = Math.max(0, (more + less - 2 * at) / (h * h)), by = ELBOW.rate * dt;
    return on.last = halfTurn(on.last - Math.max(-ELBOW.most * dt, Math.min(ELBOW.most * dt, (slope * by) / (1 + bends * by))));
  }

  /**
   * The same for an arm whose hand has the board: it goes round to where neither the board nor its joints are in the way, by the `share` it holds. Looked for all the way round, as on one side the board shuts it in: an elbow
   * under the deck with the hand on top is out of it only round the rail.
   */
  private elbowClear(state: RiderVisualState, side: Side, dt: number, from: Vector3, line: Vector3, along: number, off: number, pole: Vector3, hinge: Vector3, share: number): number {
    const twist = this.armTwist[side], on = this.settled[side], way = this.easeFrom, bend = this.easeFore, inverse = this.boardInverse.copy(state.boardQuaternion).invert(), { byBoard: by } = this;
    const { root, axis, aside, over, skull } = this.armByBoard;
    root.copy(from).sub(state.boardPosition).applyQuaternion(inverse).add(BOARD_CENTRE);
    skull.copy(this.trunk.jaw).lerp(this.trunk.crown, 0.5).sub(state.boardPosition).applyQuaternion(inverse).add(BOARD_CENTRE);
    axis.copy(line).applyQuaternion(inverse);
    aside.copy(pole).applyQuaternion(inverse);
    over.crossVectors(axis, aside);
    const long = along + Math.sqrt(Math.max(0, this.lowerArm * this.lowerArm - off * off)), [r0, r1, r2] = BOARD_ARM.skin;
    const deep = (cos: number, sin: number): number => {
      let most = 0, above = 0;
      // Down the arm from a third of the upper arm to the wrist: how deep its skin is in the board, and where it goes through, from the edge.
      for (let k = 0; k < 9; k += 1) {
        const t = k < 5 ? 0.36 + 0.16 * k : (k - 4) / 4 - 0.02, u = k < 5 ? along * t : along + (long - along) * t, w = k < 5 ? off * t : off * (1 - t), skin = k < 5 ? r0 + (r1 - r0) * t : r1 + (r2 - r1) * t;
        const x = root.x + axis.x * u + (aside.x * cos + over.x * sin) * w, y = root.y + axis.y * u + (aside.y * cos + over.y * sin) * w, z = root.z + axis.z * u + (aside.z * cos + over.z * sin) * w;
        outOfBoard(x, y, z, by);
        most = Math.max(most, skin - by.out, k > 1 ? skin + HEAD_ROUND.round - Math.hypot(x - skull.x, y - skull.y, z - skull.z) : 0, k > 0 && by.over * above < 0 ? skin + by.inward : 0);
        above = by.over;
      }
      return most;
    };
    const joints = (angle: number): number => {
      way.copy(line).multiplyScalar(along).addScaledVector(bend.copy(pole).applyAxisAngle(line, angle), off).normalize();
      const turned = Math.max(0, Math.abs(twist.of(way, bend.copy(hinge).applyAxisAngle(line, angle))) - ELBOW.twist), swung = Math.max(0, twist.swings(way) - ELBOW.neck);
      return (turned * turned + ELBOW.wary * swung * swung) / 2;
    };
    const step = (2 * Math.PI) / BOARD_ARM.round;
    let least = Number.POSITIVE_INFINITY, to = 0;
    // From where it is on, to one side and the other; the joints are only asked where the rest doesn't rule a place out.
    for (let n = 0; n < BOARD_ARM.round; n += 1) {
      const by = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * step, angle = on.last + by, cos = Math.cos(angle), rest = BOARD_ARM.stays * Math.abs(by) + ELBOW.home * (1 - cos);
      if (rest >= least) continue;
      const board = (share * deep(cos, Math.sin(angle))) / BOARD_ARM.each, so = rest + (board * board) / 2, cost = so < least ? so + joints(angle) : so;
      if (cost < least) { least = cost; to = by; }
    }
    return on.last = halfTurn(on.last + Math.max(-BOARD_ARM.most * dt, Math.min(BOARD_ARM.most * dt, to * (1 - Math.exp(-BOARD_ARM.rate * dt)))));
  }
  private readonly byBoard: ByBoard = { out: 0, inward: 0, over: 0, thick: 0 };
  private readonly armByBoard = { root: new Vector3(), axis: new Vector3(), aside: new Vector3(), over: new Vector3(), skull: new Vector3() };

  /**
   * A wrist on the deck with its shoulder under the board, in the world: by the rail it is out over the edge, so the forearm comes up past the board; further in it is as far in under the board, and goes round the rail as the shoulder comes up.
   * One posed under the board or in it is under it.
   */
  private holdFromUnder(state: RiderVisualState, side: Side, wrist: Vector3, share: number): void {
    const at = this.toBoard(state, wrist, this.scratch).add(BOARD_CENTRE), z = Math.max(-BOARD_LENGTH / 2, Math.min(BOARD_LENGTH / 2, at.z)), half = Math.max(0.01, railHalfWidth(z)), rail = Math.sign(at.x), inward = half - Math.abs(at.x);
    const { off, up, under, by, low } = BOARD_ARM, edge = drawnDeckAt(half, z), { over, thick } = outOfBoard(at.x, at.y, at.z, this.byBoard);
    const from = this.toBoard(state, this.direction.setFromMatrixPosition(this.bones.get(BONES.arm[side])!.matrixWorld), this.direction).add(BOARD_CENTRE), below = smooth((edge + BOARD_ARM.over - from.y) / under);
    if (over > -thick / 2) {
      const near = share * (1 - smooth((over - 0.1) / 0.1)) * smooth(1 + inward / 0.05);
      if (near <= 0) return;
      const on = Math.max(0, inward), goes = on - 2 * below * Math.max(0, on - by), turn = Math.max(-1, Math.min(1, goes / (2 * by))) * (Math.PI / 2), x = rail * (half + off * Math.cos(turn) - Math.max(0, Math.abs(goes) - 2 * by) - 2 * by * (1 - Math.cos(turn)));
      const top = Math.max(at.y, at.y - over + thick / 2 + BOARD_ARM.on), y = goes >= 0 ? edge + up + Math.sin(turn) * (top - edge - up) : edge + up + Math.sin(turn) * (edge + up - deckAt(z) + low);
      at.x += (x - at.x) * near * below;
      at.y += (y + (top - y) * (1 - below) - at.y) * near;
    } else at.y -= share * smooth(inward / 0.05) * Math.max(0, at.y - (deckAt(z) - low));
    this.fromBoard(state, at.sub(BOARD_CENTRE), wrist);
  }

  /** The way from the line up the head to a place in the world, m, in place. */
  private fromHead(at: Vector3): Vector3 {
    const { jaw, crown } = this.trunk, up = this.headUp.subVectors(crown, jaw), share = Math.max(0, Math.min(1, (at.dot(up) - jaw.dot(up)) / up.lengthSq()));
    return at.sub(jaw).addScaledVector(up, -share);
  }
  private readonly headUp = new Vector3();
  private readonly headAt = new Vector3();

  /** Turns the `way` from an elbow to its wrist, with the hand on from there `along`, off what it has in the head, by its `share`; the most of it there was, m. */
  private offHead(elbow: Vector3, way: Vector3, along: Vector3, share: number): number {
    let most = 0;
    for (const on of [0, TRUNK.hand, HEAD_ROUND.tips]) {
      const at = this.fromHead(this.headAt.copy(elbow).add(way).addScaledVector(along, on)), far = at.length(), lack = share * HEAD_ROUND.round - far;
      if (lack <= 1e-4) continue;
      most = Math.max(most, lack);
      way.addScaledVector(at, lack / Math.max(1e-3, far));
    }
    return most;
  }

  /** What the head still has of a hand that has the board, having come to it faster than an arm goes: the forearm turns out of it at once. Whether it did. */
  private outOfHead(side: Side, fore: Bone, hand: Bone, share: number): boolean {
    const elbow = this.scratch.setFromMatrixPosition(fore.matrixWorld), wrist = this.easeFrom.setFromMatrixPosition(hand.matrixWorld), along = this.easeFore.copy(this.rest.get(BONES.hand[side])!.axis).applyQuaternion(hand.getWorldQuaternion(this.turnWorld)).normalize();
    const was = this.direction.subVectors(wrist, elbow).normalize(), way = this.settledPole.subVectors(wrist, elbow);
    let moved = false;
    for (let pass = 0; pass < 4 && this.offHead(elbow, way, along, share) > 0; pass += 1) {
      way.setLength(this.lowerArm);
      moved = true;
    }
    if (moved) this.turnTo(fore, fore.getWorldQuaternion(this.turnWorld).premultiply(this.armRound.setFromUnitVectors(was, way.normalize())));
    return moved;
  }

  /** Tips a hand by the board out of it, by the `share` it holds: over the deck with the wrist over it or beside its edge, under its bottom with the wrist under. */
  private layByBoard(state: RiderVisualState, side: Side, hand: Bone, share: number): void {
    const { byBoard: by } = this, { root: wrist, axis: along, aside: way } = this.armByBoard, inverse = this.boardInverse.copy(state.boardQuaternion).invert(), turn = hand.getWorldQuaternion(this.turnWorld);
    wrist.setFromMatrixPosition(hand.matrixWorld).sub(state.boardPosition).applyQuaternion(inverse).add(BOARD_CENTRE);
    along.copy(this.rest.get(BONES.hand[side])!.axis).applyQuaternion(turn).applyQuaternion(inverse).normalize();
    const { hand: long, thin } = BOARD_ARM, up = outOfBoard(wrist.x, wrist.y, wrist.z, by).over > -0.02 ? 1 : -1;
    outOfBoard(wrist.x + along.x * long, wrist.y + along.y * long, wrist.z + along.z * long, by);
    const lack = share * smooth(1 + by.inward / 0.02) * (by.thick / 2 + thin - up * by.over);
    if (lack <= 0) return;
    way.copy(along).multiplyScalar(long);
    way.y += up * Math.min(lack, 1.5 * long);
    this.turnTo(hand, turn.premultiply(this.armRound.setFromUnitVectors(along.applyQuaternion(state.boardQuaternion), way.normalize().applyQuaternion(state.boardQuaternion))));
  }
  /** With muscles, what is taken off each arm, on its way. */
  private readonly settled = { left: new ArmSettled(), right: new ArmSettled() } as Record<Side, ArmSettled>;
  /** Whether the arms are settled, fallen or still on their way from it on the board again; when they were last, when last fallen, and since when. */
  private settling = false;
  private settledClock = Number.NaN;
  private fellClock = Number.NaN;
  private fallenAt = Number.NaN;
  /** How far the hands have the board, 0 to 1; when they last had it from the water, and where on it (the board's frame). */
  private gripped = 0;
  private climbClock = Number.NaN;
  private readonly grippedAt = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly settledLine = new Vector3();
  private readonly settledPole = new Vector3();
  private readonly armLies = [new Quaternion(), new Quaternion(), new Quaternion()] as const;
  private readonly armPosed = [new Quaternion(), new Quaternion(), new Quaternion()] as const;
  private readonly armRound = new Quaternion();
  private readonly armBody = new Quaternion();
  private readonly armLess = new Quaternion();
  private readonly easeFrom = new Vector3();
  private readonly easeFore = new Vector3();
  /** With muscles, where the solve last had each wrist and hand, in the world. */
  private readonly solvedArm = { left: { wrist: new Vector3(), hand: new Quaternion() }, right: { wrist: new Vector3(), hand: new Quaternion() } } as Record<Side, { wrist: Vector3; hand: Quaternion }>;

  /**
   * The way from an elbow toward a hand's place `end`, into `out`, m: where the forearm would leave the hand inside the trunk (`TRUNK`), past it, on the side it is on.
   * `lies`: the hand's turn in the world; `head`: how much of the head is in its way too.
   */
  private clearTrunk(side: Side, elbow: Vector3, end: Vector3, lies: Quaternion, out: Vector3, head: number): Vector3 {
    const { hips, line, across, front } = this.trunk, along = this.armAim.copy(this.rest.get(BONES.hand[side])!.axis).applyQuaternion(lies).normalize();
    out.subVectors(end, elbow).setLength(this.lowerArm);
    const long = this.trunk.long, off = this.trunkOff[side];
    for (let pass = 0; pass < 3; pass += 1) {
      let most = 0, x = 0, z = 0;
      for (const on of [0, TRUNK.hand]) {
        const at = this.scratch.copy(elbow).add(out).addScaledVector(along, on).sub(hips), up = at.dot(line);
        const there = Math.min(1, Math.max(0, 1 + up / TRUNK.end)) * Math.min(1, Math.max(0, 1 + (long - up) / TRUNK.end));
        if (there <= 0) continue;
        const px = at.dot(across), pz = at.dot(front), far = Math.hypot(px / TRUNK.wide, pz / TRUNK.deep);
        if (far >= there) continue;
        // Its side: where it is off the middle, or near that, where it was.
        const sure = Math.min(1, far / 0.4), wx = (px / TRUNK.wide) * sure + off.x * (1 - sure), wz = (pz / TRUNK.deep) * sure + off.y * (1 - sure), size = Math.hypot(wx, wz) || 1;
        const nx = (wx / size) * there * TRUNK.wide - px, nz = (wz / size) * there * TRUNK.deep - pz, push = Math.hypot(nx, nz);
        if (push > most) { most = push; x = nx; z = nz; off.set(wx / size, wz / size); }
      }
      if (most >= 1e-4) out.addScaledVector(across, x).addScaledVector(front, z);
      // And out of the head, a hand that has the board.
      const near = head > 0 ? this.offHead(elbow, out, along, head) : 0;
      if (most < 1e-4 && near === 0) break;
      out.setLength(this.lowerArm);
    }
    return out;
  }
  private readonly trunk = { hips: new Vector3(), line: new Vector3(), across: new Vector3(), front: new Vector3(), jaw: new Vector3(), crown: new Vector3(), long: 0 };
  private readonly trunkOff = { left: new Vector2(1, 0), right: new Vector2(-1, 0) } as Record<Side, Vector2>;

  /** Turns a bone to a rotation in the world. */
  private turnTo(bone: Bone, world: Quaternion): void {
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.turnParent).invert().multiply(world));
    bone.updateMatrixWorld(true);
  }

  /** Opens an elbow folded tighter than `least`, rad: `end`, the hand, goes out from the upper arm with the forearm (`arm`, `lower`: their turns in the world), near the fold to the side the upper arm's own bend has. */
  private openElbow(side: Side, least: number, from: Vector3, elbow: Vector3, end: Vector3, arm: Quaternion, lower: Quaternion): void {
    const up = this.direction.subVectors(from, elbow).normalize(), fore = this.scratch.subVectors(end, elbow), length = fore.length(), angle = up.angleTo(fore);
    if (angle >= least) return;
    const was = this.armAim.copy(fore).normalize();
    fore.addScaledVector(up, -fore.dot(up));
    const own = this.hint.copy(this.rest.get(BONES.arm[side])!.hint).applyQuaternion(arm).negate();
    own.addScaledVector(up, -own.dot(up)).normalize();
    const sure = smooth(angle / least), off = fore.length();
    fore.multiplyScalar(off > 1e-9 ? sure / off : 0).addScaledVector(own, 1 - sure).normalize();
    fore.multiplyScalar(Math.sin(least)).addScaledVector(up, Math.cos(least));
    lower.premultiply(this.turn.setFromUnitVectors(was, fore));
    end.copy(elbow).addScaledVector(fore, length);
  }

  private readonly legPoint = new Vector3();

  /** With muscles: a limb's end from its physics' point, the middle between root and end (`fallMuscles.ts`); as far as the drawn limb goes. */
  private partsEnd(root: Vector3, point: Vector3, length: number, out: Vector3): Vector3 {
    out.subVectors(point, root).multiplyScalar(2);
    return out.clampLength(LIMB_FOLDED * length, RIG_DETAIL.fallenReach * length).add(root);
  }

  /**
   * Fallen and up (treading water), reeling or holding the board: the trunk
   * turned toward upright about its pelvis (`FALL_POSES.tread`: at most its
   * `most`° from the physics' trunk, which floats flat), into `treadTurn` (the
   * chest turns with it); reeling, it faces the cord, holding the board, the board.
   */
  private treadTrunk(state: RiderVisualState, fw: FallWeights, up: Vector3, forward: Vector3): void {
    this.treadTurn.identity();
    // Holding the board, only part of the way up: hanging on its rail, the hands reach it.
    const tread = Math.max(fw.surfaced * (1 - fw.stroke) * (1 - fw.climb), fw.reel, fw.climb * (1 - fw.pull) * FALL_POSES.climb.upright);
    if (tread <= 0) return;
    const angle = Math.acos(Math.max(-1, Math.min(1, up.y)));
    const axis = this.fallScratch.a.crossVectors(up, WORLD_UP);
    const turn = Math.min(angle, FALL_POSES.tread.most * DEG) * tread;
    if (turn > 1e-6 && axis.lengthSq() > 1e-10) {
      this.treadTurn.setFromAxisAngle(axis.normalize(), turn);
      up.applyQuaternion(this.treadTurn);
      forward.applyQuaternion(this.treadTurn);
    }
    // Hanging on the rail, the trunk leans onto the board (its shoulders over the rail, the hands' reach of it).
    const lean = fw.climb * (1 - fw.pull) * FALL_POSES.climb.lean * DEG;
    if (lean > 0) {
      const onto = this.fallScratch.b.subVectors(this.fall.nearest, state.points[POINT.pelvis]).setY(0);
      const turnAxis = this.fallScratch.c.crossVectors(up, onto);
      if (onto.lengthSq() > 1e-6 && turnAxis.lengthSq() > 1e-8) {
        const q = this.turn.setFromAxisAngle(turnAxis.normalize(), Math.min(lean, up.angleTo(onto.normalize())));
        up.applyQuaternion(q);
        forward.applyQuaternion(q);
        this.treadTurn.premultiply(q);
      }
    }
    const face = Math.max(fw.reel, fw.climb * (1 - fw.pull));
    if (face <= 0) return;
    const toward = this.fallScratch.b.subVectors(fw.reel >= fw.climb ? state.leash.plug : this.fall.nearest, state.points[POINT.pelvis]);
    toward.addScaledVector(up, -toward.dot(up));
    if (toward.lengthSq() < 1e-6) return;
    this.perpendicular(forward, up);
    turnToward(forward, toward.normalize(), face, forward);
  }

  /** The fallen facing's two followers (`FALL_POSES.facing`), and the clock they were followed to. */
  private readonly facingFollow = [new Vector3(), new Vector3()];
  private facingClock = Number.NaN;
  /** With muscles: the spine the followers were last square to; they turn over with it. */
  private readonly facingUp = new Vector3();

  /**
   * Fallen, `forward` (square to `up`) followed in two stages at
   * `FALL_POSES.facing` rad/s each: a second order, so neither its turn nor its
   * rate jumps. A clock standing still, or after a gap, takes it as it is.
   */
  private followFacing(state: RiderVisualState, up: Vector3, forward: Vector3): void {
    const dt = state.clock - this.facingClock;
    this.facingClock = state.clock;
    const [first, second] = this.facingFollow;
    if (!(dt > 0 && dt < 0.25)) {
      first.copy(forward);
      second.copy(forward);
      this.facingUp.copy(up);
      return;
    }
    if (RIG_SWITCHES.fallBody === 'muscles') {
      // Tumbling, the chest goes over with the spine: only made square to it, it turned round in one picture as the spine passed through where it faced.
      const over = this.turn.setFromUnitVectors(this.facingUp, up);
      first.applyQuaternion(over);
      second.applyQuaternion(over);
      this.facingUp.copy(up);
    }
    const k = 1 - Math.exp(-FALL_POSES.facing * dt);
    turnToward(this.perpendicular(first, up), forward, k, first);
    turnToward(this.perpendicular(second, up), this.perpendicular(first, up), k, second);
    forward.copy(this.perpendicular(second, up));
  }

  /** Fallen, the chest turned with the trunk toward upright (`treadTurn`), and curled forward tumbling (`FALL_POSES.spine`). */
  private fallenChest(fw: FallWeights, chestUp: Vector3, left: Vector3): void {
    chestUp.applyQuaternion(this.treadTurn);
    const { spine } = FALL_POSES;
    const curl = (fw.shape === 'falls' ? spine.ball : spine.curl) * fw.curl * (1 - fw.stroke);
    if (curl) chestUp.applyAxisAngle(left, curl * DEG);
    this.fallUp.copy(chestUp);
  }

  /**
   * Fallen, the head: the chin tucked behind the shield, the pearl's throw and
   * the ball (`FALL_POSES.tuck`); up, reeling or holding the board, lifted
   * upright and turned to the board (then the look round's scan), the cord or
   * the rail within the neck's reach; swimming, lifted every few strokes to
   * sight the board (`FALL_POSES.sight`).
   */
  private fallenHead(state: RiderVisualState, fw: FallWeights, chestUp: Vector3, up: Vector3): void {
    const F = FALL_POSES;
    const sight = this.sight(state, fw);
    const dir = this.fallScratch.a.copy(chestUp);
    const face = this.fallScratch.b.copy(this.swimFacing).applyAxisAngle(up, this.headRoll * (1 - sight));
    const tuck = F.tuck * Math.max(0.5 * fw.guard, fw.cause, fw.shape === 'falls' ? fw.curl : 0) * (1 - fw.stroke);
    if (tuck) dir.applyAxisAngle(this.left, tuck * DEG);
    const look = Math.max(fw.surfaced * (1 - fw.stroke), fw.reel, fw.climb);
    const head = this.bones.get(BONES.head)!.getWorldPosition(this.fallScratch.c);
    if (look > 0) {
      const holding = Math.max(fw.reel, fw.climb);
      const at = fw.reel >= fw.climb && fw.reel > 0 ? state.leash.plug : fw.climb > 0 ? this.fall.nearest : state.boardPosition;
      const bearing = this.fallScratch.d.subVectors(at, head).setY(0);
      if (bearing.lengthSq() > 1e-8) {
        bearing.normalize().applyAxisAngle(WORLD_UP, fw.lookYaw * (1 - holding) * DEG);
        this.withinNeck(bearing, F.tread.neck);
        turnToward(dir, WORLD_UP, F.tread.head * look, dir);
        face.addScaledVector(dir, -face.dot(dir));
        if (face.lengthSq() > 1e-8) turnToward(face.normalize(), bearing, look, face);
      }
    }
    if (sight > 0) {
      const bearing = this.fallScratch.d.subVectors(state.boardPosition, head).setY(0);
      const heading = this.fallScratch.e.set(Math.sin(state.heading), 0, Math.cos(state.heading));
      if (bearing.lengthSq() > 1e-8 && bearing.normalize().dot(heading) >= Math.cos(F.sight.within * DEG)) heading.copy(bearing);
      dir.applyAxisAngle(this.fallScratch.c.crossVectors(dir, WORLD_UP).normalize(), Math.min(dir.angleTo(WORLD_UP), F.sight.lift * DEG * sight));
      face.lerp(heading, sight).normalize();
    }
    this.orient(BONES.head, dir, face);
  }

  /** `bearing` (level, unit) brought within `degrees` of where the chest faces (level), about the up. */
  private withinNeck(bearing: Vector3, degrees: number): void {
    const chest = this.fallScratch.e.copy(this.facing).setY(0);
    if (chest.lengthSq() < 1e-8) return;
    chest.normalize();
    const angle = Math.atan2(this.scratch.crossVectors(chest, bearing).y, chest.dot(bearing));
    const most = degrees * DEG;
    if (Math.abs(angle) <= most) return;
    bearing.copy(chest).applyAxisAngle(WORLD_UP, Math.sign(angle) * most);
  }

  /** Swimming, how far the head is lifted to sight the board, 0–1: a bump every `sight.every` strokes, `sight.time` s long. */
  private sight(state: RiderVisualState, fw: FallWeights): number {
    if (!state.swim.stroking || state.swim.under || fw.stroke <= 0) return 0;
    const { every, time } = FALL_POSES.sight;
    const breath = Math.min(1, Math.max(0, state.breath));
    const span = time * 2 * RIG_DETAIL.crawlRate * (1 + RIG_DETAIL.panic * (1 - breath));
    const into = this.crawlStrokes % every;
    return into < span ? fw.stroke * Math.sin((Math.PI * into) / span) : 0;
  }

  /**
   * A leg's ankle at its pose (`LegAngles`) from its hip in the body's frame,
   * into `out`, its knee's way into `knee`: the thigh flexed from `down` toward
   * the chest's facing and spread out to its side, the shin bent back from it.
   */
  private legAt(hip: Vector3, side: Side, angles: LegAngles, down: Vector3, out: Vector3, knee: Vector3): Vector3 {
    const outward = this.fallScratch.c.copy(this.left).multiplyScalar(side === 'left' ? 1 : -1);
    // Where the kneecap faces: the chest's facing square to the leg's down, handing over to the spine's line where the
    // facing comes along the down (feet first from a body lying flat, facing the water: it spun the legs in a frame).
    const front = this.fallScratch.d.copy(this.facing).addScaledVector(down, -this.facing.dot(down));
    const along = front.length();
    const spine = this.middle.copy(this.up).addScaledVector(down, -this.up.dot(down));
    if (spine.lengthSq() > 1e-8) spine.normalize();
    if (spine.dot(this.facing) < 0) spine.negate();
    const keep = Math.max(0, Math.min(1, (along - 0.2) / 0.3));
    front.multiplyScalar(along > 1e-8 ? keep / along : 0).addScaledVector(spine, 1 - keep);
    if (front.lengthSq() < 1e-8) front.copy(this.forward);
    front.normalize();
    const spread = angles.spread * DEG;
    const leg = this.fallScratch.e.copy(down).multiplyScalar(Math.cos(spread)).addScaledVector(outward, Math.sin(spread)).normalize();
    const hipFlex = angles.hip * DEG;
    const kneeFlex = angles.knee * DEG;
    // The thigh and where its kneecap faces, then the shin bent back from the thigh.
    const thigh = out.copy(leg).multiplyScalar(Math.cos(hipFlex)).addScaledVector(front, Math.sin(hipFlex));
    knee.copy(front).multiplyScalar(Math.cos(hipFlex)).addScaledVector(leg, -Math.sin(hipFlex));
    const shin = this.middle.copy(thigh).multiplyScalar(Math.cos(kneeFlex)).addScaledVector(knee, -Math.sin(kneeFlex));
    return out.multiplyScalar(this.upperLeg).addScaledVector(shin, this.lowerLeg).add(hip);
  }

  /** Two leg poses blended, `t` of the way from `a` to `b`, into `out`. */
  private static mixLeg(a: LegAngles, b: LegAngles, t: number, out: LegAngles): LegAngles {
    out.hip = a.hip + (b.hip - a.hip) * t;
    out.knee = a.knee + (b.knee - a.knee) * t;
    out.spread = a.spread + (b.spread - a.spread) * t;
    return out;
  }

  private readonly legPose: LegAngles = { hip: 0, knee: 0, spread: 0 };

  /**
   * Fallen, a leg's target over the ragdoll's (`target`, `pole`): the knees'
   * reflex bend (flat onto reef), seat first off the back, feet first in the air
   * (down toward the water), the loose curl tumbling (the ball over the falls),
   * treading water once up, the kick pulling onto the board; by the stages'
   * weights, at most `FALL_POSES.most` of the way, never past the leg's reach of
   * the physics' leg point.
   */
  private fallenLeg(state: RiderVisualState, fw: FallWeights, side: Side, hip: Vector3, target: Vector3, pole: Vector3): void {
    const { legs, most } = FALL_POSES;
    const pose = Object.assign(this.legPose, fw.shape === 'flat' ? legs.flat : legs.bend);
    if (fw.shape === 'back') HumanoidRig.mixLeg(pose, legs.seat, fw.cause, pose);
    if (fw.shape !== 'flat') HumanoidRig.mixLeg(pose, legs.pencil, fw.air, pose);
    HumanoidRig.mixLeg(pose, fw.shape === 'falls' ? legs.ball : legs.curl, fw.curl, pose);
    const tread = Math.max(fw.surfaced * (1 - fw.stroke), fw.reel, fw.climb * (1 - fw.pull));
    if (tread > 0) {
      const { tread: t } = legs;
      const swing = t.swing * Math.sin(2 * Math.PI * t.rate * state.clock + (side === 'left' ? 0 : Math.PI));
      HumanoidRig.mixLeg(pose, { hip: t.hip + swing, knee: t.knee - swing / 2, spread: t.spread }, tread, pose);
    }
    if (fw.pull > 0) {
      const { kick } = legs;
      const flutter = kick.flutter * Math.sin(2 * Math.PI * kick.rate * state.clock + (side === 'left' ? 0 : Math.PI));
      HumanoidRig.mixLeg(pose, { hip: kick.hip + flutter / 2, knee: kick.knee + flutter, spread: kick.spread }, fw.pull, pose);
    }
    const weight = most * Math.max(fw.bend, fw.cause, fw.air, fw.curl, tread, fw.pull) * (1 - fw.stroke);
    if (weight <= 0) return;
    // Feet first, the legs reach down toward the water, whichever way the trunk lies.
    const down = this.fallScratch.a.copy(this.up).negate();
    if (fw.air > 0 && fw.shape !== 'flat') turnToward(down, this.fallScratch.b.set(0, -1, 0), fw.air, down);
    const knee = this.fallScratch.b;
    const at = this.legAt(hip, side, pose, down, this.handScratch, knee);
    this.about(hip, target, at, weight);
    this.withinReach(fw, hip, target, state.points[side === 'left' ? POINT.leftFoot : POINT.rightFoot], this.legLength);
    this.swingPole(hip, target, pole, knee.normalize(), weight, this.facing);
  }

  /**
   * Fallen, the back of the hand off the elbow's bend (the bend's plane's
   * normal, the palm toward the arm's inside, Goofy's and Regular's alike by
   * side), into `hint`, handing over to the chest's facing as the arm comes
   * straight: the facing alone ran along the forearm across the head (the
   * shield), and the hand spun over in a frame.
   */
  private fallenHandHint(side: Side, forearm: Vector3, hint: Vector3): void {
    const upper = this.fallScratch.c.subVectors(this.joints.elbow[side], this.joints.shoulder[side]);
    const normal = this.fallScratch.d.crossVectors(upper, forearm);
    const bend = normal.length() / Math.max(1e-6, upper.length());
    if (bend < 1e-6) return;
    normal.multiplyScalar(side === 'left' ? -1 / normal.length() : 1 / normal.length());
    const keep = Math.max(0, Math.min(1, (bend - 0.15) / 0.25));
    hint.multiplyScalar(1 - keep).addScaledVector(normal, keep);
  }

  /**
   * `hint` made square to `line` (unit) and kept off it: where it comes within
   * about 25° of the line it hands over smoothly to the line's square with the
   * body's up (which is square to the facing, so the two are never both on the line).
   */
  private offLine(line: Vector3, hint: Vector3): void {
    hint.addScaledVector(line, -hint.dot(line));
    const off = hint.length();
    const other = this.fallScratch.e.crossVectors(line, this.up);
    if (other.lengthSq() < 1e-8) return;
    other.normalize();
    if (hint.dot(other) < 0) other.negate();
    const keep = Math.max(0, Math.min(1, (off - 0.2) / 0.25));
    hint.multiplyScalar(off > 1e-8 ? keep / off : 0).addScaledVector(other, 1 - keep);
  }

  /**
   * `point` moved `t` of the way toward `to` about `origin` (a limb's root),
   * in place: its way from the root turned and its reach changed, not along the
   * chord between (from an arm out to the side to the forearms across the face,
   * the chord passed by the shoulder: the arm folded shut and its elbow spun).
   * The way turns through the two's middle, which leans to where the chest
   * faces as they come apart: between two ways nearly opposite (the sculling
   * hands low, the rail above) the turn's side flipped from frame to frame, and
   * a sum of the two swung the arm through the middle at 13 m/s; this way it
   * passes in front of the body, at an even pace. With `via` (unit), it passes
   * that way instead, at an even pace along both legs (`keptVia`).
   */
  private about(origin: Vector3, point: Vector3, to: Vector3, t: number, via?: Vector3): void {
    if (t <= 0) return;
    if (t >= 1) {
      point.copy(to);
      return;
    }
    const a = this.aboutA.subVectors(point, origin);
    const b = this.aboutB.subVectors(to, origin);
    const la = a.length();
    const lb = b.length();
    if (la < 1e-6 || lb < 1e-6) {
      point.lerp(to, t);
      return;
    }
    a.divideScalar(la);
    b.divideScalar(lb);
    // Through a given way (`keptVia`): at an even pace along both legs, so the pace keeps as the two legs' share changes.
    if (via) {
      const first = Math.acos(Math.max(-1, Math.min(1, a.dot(via))));
      const second = Math.acos(Math.max(-1, Math.min(1, via.dot(b))));
      const along = t * (first + second);
      if (along < first) turnToward(a, via, along / first, a);
      else turnToward(via, b, second > 1e-9 ? (along - first) / second : 1, a);
      if (a.lengthSq() < 1e-10) a.copy(via);
      point.copy(origin).addScaledVector(a.normalize(), la + (lb - la) * t);
      return;
    }
    const middle = this.aboutC.copy(a).add(b);
    middle.addScaledVector(this.facing, Math.max(0, 1 - middle.length()));
    if (middle.lengthSq() < 1e-10) middle.copy(this.facing);
    middle.normalize();
    if (t < 0.5) turnToward(a, middle, 2 * t, a);
    else turnToward(middle, b, 2 * t - 1, a);
    point.copy(origin).addScaledVector(a.normalize(), la + (lb - la) * t);
  }

  private readonly aboutC = new Vector3();
  private readonly aboutA = new Vector3();
  private readonly aboutB = new Vector3();

  /**
   * Fallen, the way an arm's blend passes from the ragdoll's (`point`, about
   * `origin`) to the drawn aim (`to`): `about`'s middle (leaning to the chest's
   * front as the two come apart), kept in the chest's frame and turned toward it
   * no faster than `FALL_POSES.viaRate` (unit, in the world; a new fall's, or
   * after a gap, as it is).
   */
  private keptVia(state: RiderVisualState, side: Side, origin: Vector3, point: Vector3, to: Vector3): Vector3 {
    const want = this.viaWant;
    const a = this.aboutA.subVectors(point, origin);
    const b = this.aboutB.subVectors(to, origin);
    if (a.lengthSq() < 1e-12 || b.lengthSq() < 1e-12) want.copy(this.facing);
    else {
      want.copy(a.normalize()).add(b.normalize());
      want.addScaledVector(this.facing, Math.max(0, 1 - want.length()));
      if (want.lengthSq() < 1e-10) want.copy(this.facing);
    }
    want.normalize();
    const up = this.fallUp;
    const front = this.viaFront.copy(this.facing).addScaledVector(up, -this.facing.dot(up));
    if (front.lengthSq() < 1e-8) return want;
    front.normalize();
    const across = this.viaAcross.crossVectors(up, front);
    const kept = this.viaKept[side];
    const way = this.viaWay;
    const dt = state.clock - this.viaClock[side];
    if (dt >= 0 && dt < 0.25 && kept.lengthSq() > 0.5) {
      way.set(0, 0, 0).addScaledVector(across, kept.x).addScaledVector(up, kept.y).addScaledVector(front, kept.z);
      const angle = Math.acos(Math.max(-1, Math.min(1, way.dot(want))));
      const step = keptStep(angle, FALL_POSES.viaRate, dt);
      if (angle < 1e-6) way.copy(want);
      else if (angle < Math.PI - 1e-3) turnToward(way, want, step / angle, way);
      else way.applyAxisAngle(up, step);
      if (way.lengthSq() < 1e-10) way.copy(want);
      way.normalize();
    } else way.copy(want);
    kept.set(way.dot(across), way.dot(up), way.dot(front));
    this.viaClock[side] = state.clock;
    return way;
  }

  private readonly viaWant = new Vector3();
  private readonly viaFront = new Vector3();
  private readonly viaAcross = new Vector3();
  private readonly viaWay = new Vector3();
  /** Each arm's kept way (`keptVia`) in the chest's frame (across, up, front), and the clock it was kept at. */
  private readonly viaKept = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;
  private readonly viaClock = { left: Number.NaN, right: Number.NaN } as Record<Side, number>;

  /**
   * `target` kept so the limb's middle (between its root and `target`) is
   * within `reach` of `point`, the physics' mass point for the limb (it sits at
   * the limb's centre): the drawn limb never wanders past its reach of it, so
   * its apparent mass stays (the plan's §7). From `FALL_READING.settle` into
   * the fall, in over `FALL_POSES.keepIn`, `weight` of the way: before, the
   * fall's switch is still blending the drawn trunk and points from the rider's
   * (the points in their frame, the physics' own ahead of them), and a limb
   * kept to either folded through its shoulder.
   */
  private withinReach(fw: FallWeights, root: Vector3, target: Vector3, point: Vector3, reach: number, weight = 1): void {
    const share = weight * smooth((fw.since - FALL_READING.settle) / FALL_POSES.keepIn);
    if (share <= 0) return;
    const middle = this.middle.copy(root).add(target).multiplyScalar(0.5);
    const offset = middle.sub(point);
    if (offset.length() <= reach) return;
    const kept = this.reachKept.copy(point).add(offset.setLength(reach)).multiplyScalar(2).sub(root);
    target.lerp(kept, share);
  }

  private readonly reachKept = new Vector3();

  private readonly armAim = new Vector3();
  private readonly armPole = new Vector3();

  /**
   * Fallen, an arm's target over the ragdoll's (`target`, `pole`): the shield
   * (the protective cage), the cause's own throw (the pearl's arms round the
   * head, off the back's out and back), the near hand for the board, sculling
   * up, each at most `FALL_POSES.most` of the way; the arms crossed overhead
   * rising to the surface (a thing the swimmer does, not a reflex), the hands on
   * the cord (reeling) and on the rail (holding the board) all of it. Never past
   * the arm's reach of the physics' arm point.
   */
  private fallenArm(state: RiderVisualState, fw: FallWeights, side: Side, shoulder: Vector3, hand: Vector3, target: Vector3, pole: Vector3): void {
    const F = FALL_POSES;
    const outward = this.fallScratch.a.copy(this.left).multiplyScalar(side === 'left' ? 1 : -1);
    const up = this.fallUp;
    const face = this.facing;
    const head = this.headCentre;
    const aim = this.armAim;
    const elbow = this.armPole;
    // The cage: the wrists before the head, crossed; the elbows forward and out.
    aim.copy(head).addScaledVector(up, F.cage.up).addScaledVector(face, F.cage.forward).addScaledVector(outward, -F.cage.across);
    elbow.copy(face).multiplyScalar(F.cage.elbowForward).addScaledVector(outward, F.cage.elbowOut);
    let reflex = fw.guard;
    if (fw.cause > 0) {
      const thrown = this.fallScratch.b;
      const way = this.fallScratch.c;
      if (fw.shape === 'pearl') {
        thrown.copy(head).addScaledVector(up, F.pearl.up).addScaledVector(face, F.pearl.forward).addScaledVector(outward, F.pearl.out);
        way.copy(outward).multiplyScalar(F.pearl.elbowOut).addScaledVector(face, F.pearl.elbowForward);
      } else {
        way.copy(outward).multiplyScalar(F.back.out).addScaledVector(face, -F.back.back).addScaledVector(up, F.back.up).normalize();
        thrown.copy(shoulder).addScaledVector(way, F.back.reach * this.armLength);
        way.copy(up).negate().addScaledVector(face, 0.3);
      }
      this.about(shoulder, aim, thrown, fw.cause);
      elbow.lerp(way.normalize(), fw.cause);
      reflex = Math.max(reflex, fw.cause);
    }
    if (fw.surfacing > 0) {
      const over = this.fallScratch.b.copy(head).addScaledVector(up, F.overhead.up).addScaledVector(face, F.overhead.forward).addScaledVector(outward, -F.overhead.across);
      this.about(shoulder, aim, over, fw.surfacing);
      elbow.lerp(this.fallScratch.c.copy(outward).multiplyScalar(F.overhead.elbowOut).addScaledVector(up, F.overhead.elbowUp), fw.surfacing);
    }
    // Up, treading water: the hands low in front, sculling.
    const scull = fw.surfaced * (1 - fw.stroke) * (1 - Math.max(fw.reel, fw.climb));
    if (scull > 0) {
      const { scull: sc } = F;
      const sway = sc.sway * Math.sin(2 * Math.PI * sc.rate * state.clock);
      const low = this.fallScratch.b.copy(shoulder).addScaledVector(face, sc.forward).addScaledVector(up, -sc.down).addScaledVector(outward, sc.out + sway);
      this.about(shoulder, aim, low, scull);
      elbow.lerp(this.fallScratch.c.copy(outward).addScaledVector(up, -0.5), scull);
      reflex = Math.max(reflex, scull);
    }
    // Calm by the board, the near hand reaches for it.
    // The near hand: the one on the board's side of the body, handing over smoothly as the body turns side on to it.
    const near = fw.reach > 0 ? fw.reach * Math.max(0, Math.min(1, (this.fallScratch.b.subVectors(this.fall.nearest, shoulder).dot(outward) + 0.05) / 0.1)) : 0;
    if (near > 0) {
      this.about(shoulder, aim, this.fall.nearest, near);
      elbow.lerp(this.fallScratch.c.copy(outward).addScaledVector(up, -0.5), near);
      reflex = Math.max(reflex, near);
    }
    // The stages the swimmer does (no reflex: Rapture's arms kept overhead rising), and those that hold something (the
    // cord, the rail), all the way.
    let hold = fw.surfacing;
    if (fw.reel > 0) {
      this.reelHand(state, fw, side, outward, this.fallScratch.b);
      this.about(shoulder, aim, this.fallScratch.b, fw.reel);
      elbow.lerp(this.fallScratch.c.copy(outward).multiplyScalar(0.7).addScaledVector(up, -0.7), fw.reel);
      hold = Math.max(hold, fw.reel);
    }
    if (fw.climb > 0) {
      this.railGrip(state, fw, side, shoulder, this.fallScratch.b);
      this.about(shoulder, aim, this.fallScratch.b, fw.climb);
      elbow.lerp(this.fallScratch.c.copy(outward).addScaledVector(face, -0.3).addScaledVector(WORLD_UP, -0.5), fw.climb);
      hold = Math.max(hold, fw.climb);
    }
    // The reflex's share and the hold's together, softly (the larger of the two had a kink as one passed the other:
    // with the ragdoll's arm opposite the aim, the last fifth of the hold's fade swung the hand back in 0.08 s, 6 m/s).
    const weight = (1 - (1 - F.most * reflex) * (1 - hold)) * (1 - fw.stroke);
    if (weight <= 0) {
      // With muscles the arm is the parts' own; its elbow is still carried on, for the hold that comes next.
      if (RIG_SWITCHES.fallBody === 'muscles') {
        this.keepElbow(state, side, shoulder, target, pole);
        this.elbowWas[side].copy(pole);
      }
      return;
    }
    this.about(shoulder, target, aim, weight, this.keptVia(state, side, shoulder, target, aim));
    // A hand holding something (the cord, the rail) is where that is (handed over as the hold comes in); a reflex
    // never past the arm's reach of its point.
    if (hold < 0.5) this.withinReach(fw, shoulder, target, hand, this.armLength, 1 - smooth(2 * hold));
    if (elbow.lengthSq() > 1e-8) this.swingPole(shoulder, target, pole, elbow.normalize(), weight, this.fallScratch.b.copy(up).negate().add(outward).normalize());
    this.keepElbow(state, side, shoulder, target, pole);
    this.elbowWas[side].copy(pole);
  }

  /** The elbows' way at the last fallen solve (back on the board, they turn from it). */
  private readonly elbowWas = { left: new Vector3(1, 0, 0), right: new Vector3(-1, 0, 0) } as Record<Side, Vector3>;

  /** Fallen, each hand's back as drawn at the last solve (it carries on from there). */
  private readonly handBack = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;

  /**
   * Fallen, the back of a hand (`hint`, square to `forearm`) carried on from
   * where the last solve drew it, turned toward the hint no faster than
   * `FALL_POSES.elbowRate` rad/s about the forearm (folding the arm, the bend's
   * plane takes over from the chest's facing, and the hand spun).
   */
  private keepHand(state: RiderVisualState, side: Side, forearm: Vector3, hint: Vector3): void {
    const back = this.handBack[side];
    const dt = state.clock - this.fallenClock;
    if (dt > 0 && dt < 0.25 && back.lengthSq() > 0.5) {
      const last = this.fallScratch.e.copy(back).addScaledVector(forearm, -back.dot(forearm));
      const want = this.middle.copy(hint).addScaledVector(forearm, -hint.dot(forearm));
      if (last.lengthSq() > 1e-6 && want.lengthSq() > 1e-6) {
        last.normalize();
        want.normalize();
        const angle = Math.atan2(this.scratch.crossVectors(last, want).dot(forearm), last.dot(want));
        hint.copy(last).applyAxisAngle(forearm, keptStep(angle, FALL_POSES.elbowRate, dt));
      }
    }
    back.copy(hint).normalize();
  }

  /** The clock of the last fallen solve: an elbow drawn then carries on from where it was. */
  private fallenClock = Number.NaN;

  /**
   * Fallen, an elbow's bend carried on from where the last solve aimed it:
   * turned from there round the arm's line toward `pole` no faster than
   * `FALL_POSES.elbowRate` rad/s, into `pole`. Folded tight (the shield), the
   * elbow's bend runs round a wide circle, and where its aim came along the
   * arm's line it went over to the other side in a frame; the arm straight
   * (reaching for the rail), the aim is the arm's turn about itself. `since`:
   * the clock of the last solve that kept it (the two-body duck-dive's too).
   */
  private keepElbow(state: RiderVisualState, side: Side, shoulder: Vector3, target: Vector3, pole: Vector3, since = this.fallenClock): void {
    const dt = state.clock - since;
    const kept = this.elbowPole[side];
    const axis = this.fallScratch.c.subVectors(target, shoulder);
    if (axis.lengthSq() < 1e-8) return;
    axis.normalize();
    if (!(dt > 0 && dt < 0.25)) {
      kept.copy(pole).addScaledVector(axis, -pole.dot(axis));
      if (kept.lengthSq() > 1e-10) kept.normalize();
      return;
    }
    // From the bend's side the last solve aimed at (kept square to the arm, so it stays off the arm's line as it moves).
    const last = this.fallScratch.e.copy(kept).addScaledVector(axis, -kept.dot(axis));
    if (last.lengthSq() < 1e-6) {
      kept.copy(pole).addScaledVector(axis, -pole.dot(axis));
      if (kept.lengthSq() > 1e-10) kept.normalize();
      return;
    }
    last.normalize();
    const want = this.middle.copy(pole).addScaledVector(axis, -pole.dot(axis));
    if (want.lengthSq() < 1e-8) {
      pole.copy(last);
      kept.copy(pole);
      return;
    }
    want.normalize();
    const angle = Math.atan2(this.scratch.crossVectors(last, want).dot(axis), last.dot(want));
    pole.copy(last).applyAxisAngle(axis, keptStep(angle, FALL_POSES.elbowRate, dt));
    kept.copy(pole);
  }

  /** Fallen, each elbow's bend's side as the last solve aimed it (`keepElbow`). */
  private readonly elbowPole = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;

  /**
   * A limb's bend turned `t` of the way from `pole` to `to` round the limb's own
   * line (from `root` to `end`), into `pole`: the knee or elbow swings round
   * the limb, never through its line, always the way past `via` (an arm's
   * elbow by its side's down, coming up from the side to the head; a knee by
   * where the chest faces). Blended straight, a spread arm's bend passed along
   * the arm as it came to the shield, and taken the short way it flipped sides
   * where the two faced apart: the elbow went over in a frame, and the bones'
   * smoothing swung the hand 0.4 m off as it blended the flip out.
   */
  private swingPole(root: Vector3, end: Vector3, pole: Vector3, to: Vector3, t: number, via: Vector3): void {
    const axis = this.fallScratch.c.subVectors(end, root);
    if (axis.lengthSq() < 1e-8) return;
    axis.normalize();
    const flat = (v: Vector3, into: Vector3) => {
      into.copy(v).addScaledVector(axis, -v.dot(axis));
      if (into.lengthSq() < 1e-6) into.copy(via).addScaledVector(axis, -via.dot(axis));
      return into.normalize();
    };
    const a = flat(pole, this.fallScratch.d);
    const b = flat(to, this.fallScratch.e);
    const c = flat(via, this.middle);
    const turn = (from: Vector3, into: Vector3) => {
      const angle = Math.atan2(this.scratch.crossVectors(from, into).dot(axis), from.dot(into));
      return angle < 0 ? angle + 2 * Math.PI : angle;
    };
    // The way round from a to b that passes `via`: forward if `via` comes first, else back; the short way where `via`
    // lies at either end (a knee's pole is where the chest faces: taken the long way, a knee a few degrees off spun round).
    const forward = turn(a, b);
    const toVia = turn(a, c);
    const near = (angle: number) => Math.min(angle, 2 * Math.PI - angle) < 0.1;
    const short = forward <= Math.PI ? forward : forward - 2 * Math.PI;
    const angle = near(toVia) || near(turn(b, c)) ? short : toVia <= forward ? forward : forward - 2 * Math.PI;
    pole.copy(a).applyAxisAngle(axis, angle * t);
  }

  /**
   * Reeling, a hand's place on the cord now (`FALL_POSES.reel`), into `out`:
   * hand over hand along the line from the chest to the plug, each pull drawing
   * the cord in at the leash's rate, the other hand going back for the next;
   * the hand pulling is the cord's (`reelGrip`). The first pull is the back
   * foot's side's (the leash's ankle).
   */
  private reelHand(state: RiderVisualState, fw: FallWeights, side: Side, outward: Vector3, out: Vector3): void {
    const R = FALL_POSES.reel;
    const dt = state.clock - this.reelClock;
    if (!(dt >= 0 && dt < 0.25) || fw.reel < 1e-3) {
      // A new reel: the back foot's hand pulls first.
      const stance = state.stance ?? this.blend.stance;
      this.reelFirst = stance === 'regular' ? 'right' : 'left';
      this.reelPhase = 0;
    } else if (side === 'left' && dt > 0) {
      this.reelPhase = (this.reelPhase + (dt * LEASH.reelRate) / R.pull / 2) % 1;
    }
    if (side === 'left') this.reelClock = state.clock;
    const chest = this.bones.get(BONES.spine[2])!.getWorldPosition(this.fallScratch.d);
    const cord = this.fallScratch.e.subVectors(state.leash.plug, chest);
    if (cord.lengthSq() < 1e-6) cord.copy(this.facing);
    cord.normalize();
    const up = this.fallUp;
    const phase = (this.reelPhase + (side === this.reelFirst ? 0 : 0.5)) % 1;
    const ahead = this.handScratch.copy(chest).addScaledVector(cord, R.ahead).addScaledVector(up, R.up);
    const behind = this.middle.copy(chest).addScaledVector(cord, -R.behind).addScaledVector(up, -R.down);
    if (phase < 0.5) {
      out.copy(ahead).lerp(behind, phase / 0.5);
      this.reelGrip = side;
    } else {
      const s = (phase - 0.5) / 0.5;
      out.copy(behind).lerp(ahead, minimumJerk(s)).addScaledVector(outward, R.lift * Math.sin(Math.PI * s)).addScaledVector(up, 0.5 * R.lift * Math.sin(Math.PI * s));
    }
    out.addScaledVector(outward, R.apart);
  }

  /**
   * Holding the board, a hand's place (`FALL_POSES.climb`), into `out`: on the
   * near rail by its middle, either side of the chest's place along it (the
   * left hand the one on the body's left), pressing on the deck under the
   * shoulder as the chest comes over it.
   */
  private railGrip(state: RiderVisualState, fw: FallWeights, side: Side, shoulder: Vector3, out: Vector3): void {
    const C = FALL_POSES.climb;
    const chest = this.toBoard(state, state.points[POINT.torso], this.fallScratch.c).add(BOARD_CENTRE);
    const near = this.fall.nearRail;
    const middle = Math.max(-C.middle, Math.min(C.middle, chest.z));
    const grip = (z: number, into: Vector3) => {
      const along = Math.max(-RAIL_MIDDLE, Math.min(RAIL_MIDDLE, z));
      return this.fromBoard(state, into.set(near * railHalfWidth(along), deckAt(along) + C.above, along).sub(BOARD_CENTRE), into);
    };
    const a = grip(middle + C.apart, this.fallScratch.d);
    const b = grip(middle - C.apart, this.fallScratch.e);
    // The nose's grip the hand whose shoulder is nearer the nose as the hold begins, kept while it holds (read each frame
    // off the body's left, a body lying across the rail swapped the hands' grips back and forth).
    if (side === 'left' && (fw.climb < 0.05 || !this.gripSet)) {
      const left = this.toBoard(state, this.joints.shoulder.left, this.fallScratch.c).z;
      this.gripNose = left >= this.toBoard(state, this.joints.shoulder.right, this.fallScratch.c).z ? 'left' : 'right';
      this.gripSet = true;
    }
    out.copy(side === this.gripNose ? a : b);
    if (fw.pull > 0) {
      const at = this.toBoard(state, shoulder, this.fallScratch.c).add(BOARD_CENTRE);
      const half = BOARD_LENGTH / 2;
      const z = Math.max(-half, Math.min(half, at.z));
      const inside = Math.max(0, railHalfWidth(z) - C.inside);
      at.set(Math.max(-inside, Math.min(inside, at.x)), deckAt(z) + 0.02, z).sub(BOARD_CENTRE);
      out.lerp(this.fromBoard(state, at, at), fw.pull);
    }
  }

  /**
   * With muscles, which way a knee bends while climbing on: on the belly's side of the leg as that comes from under the hip to behind it (as `risingKnee` has it getting up), a little down and to the nose for a leg out to the
   * side. The lying knees' own way comes of the line between the feet, and that turns over as the feet cross on their way.
   */
  private climbingKnee(hip: Vector3, foot: Vector3, out: Vector3): Vector3 {
    const leg = this.kneeDrive.subVectors(foot, hip), ahead = leg.dot(this.boardForward), below = -leg.dot(this.boardUp), aside = 0.15 * leg.length();
    return out.copy(this.boardForward).multiplyScalar(below + aside).addScaledVector(this.boardUp, ahead - aside);
  }

  /** The knees' way at the last fallen solve (back on the board, they turn from it). */
  private readonly kneeWas = { left: new Vector3(), right: new Vector3() } as Record<Side, Vector3>;

  /** Holding the board, the hand on the nose's grip (chosen as the hold begins), and whether one is chosen. */
  private gripNose: Side = 'left';
  private gripSet = false;

  /**
   * Back on the board after a climb, a foot's target swung on over the rail
   * (`FALL_POSES.climb`): from where the ankle was holding the board to its
   * lying place, on a minimum-jerk path lifted `lift` m, `s` of the way.
   */
  private climbOnFoot(state: RiderVisualState, side: Side, s: number, target: Vector3): void {
    const to = this.toBoard(state, target, this.fallScratch.a);
    const local = this.fallScratch.b.copy(this.climbFeet[side]).lerp(to, minimumJerk(s));
    local.y += FALL_POSES.climb.lift * Math.sin(Math.PI * s);
    this.fromBoard(state, local, target);
  }

  /** Turns a bone by `angle` rad about the world's `axis`, its children with it. */
  private turnBone(name: string, axis: Vector3, angle: number): void {
    const bone = this.bones.get(name)!;
    const world = bone.getWorldQuaternion(this.turnWorld);
    const turned = this.turnBy.setFromAxisAngle(axis, angle).multiply(world);
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.turnParent).invert().multiply(turned));
    bone.updateMatrixWorld(true);
  }

  private orient(name: string, direction: Vector3, hint: Vector3): void {
    const rest = this.rest.get(name)!;
    orientBone(rest.bone, rest.axis, rest.hint, direction, hint);
  }

  /** Makes `v` a unit vector perpendicular to `axis`, falling back to face down or along +z when it lies along it. */
  private perpendicular(v: Vector3, axis: Vector3): Vector3 {
    v.addScaledVector(axis, -v.dot(axis));
    if (v.lengthSq() < 1e-8) v.set(0, -1, 0).addScaledVector(axis, axis.y);
    if (v.lengthSq() < 1e-8) v.set(0, 0, 1).addScaledVector(axis, -axis.z);
    return v.normalize();
  }

  /**
   * Turns `v` (perpendicular to the body's up, about the toes' way) about up by
   * `degrees` toward the board's nose, or toward its tail where negative (the
   * key poses' chest and hips, past the nose in a redirect).
   */
  private turnTowardNose(v: Vector3, degrees: number, capped = false, up = this.up): Vector3 {
    if (degrees === 0) return v;
    const { nose } = this;
    nose.copy(this.boardForward).addScaledVector(up, -this.boardForward.dot(up));
    if (nose.lengthSq() < 1e-8) return v;
    nose.normalize();
    const sign = this.scratch.crossVectors(v, nose).dot(up) >= 0 ? 1 : -1;
    // Landing, no further than the nose (or the tail): the feet still arriving, their line swings.
    let angle = (degrees * Math.PI) / 180;
    if (capped) {
      const toNose = Math.acos(Math.min(1, Math.max(-1, v.dot(nose))));
      angle = angle > 0 ? Math.min(angle, toNose) : Math.max(angle, toNose - Math.PI);
    }
    return v.applyQuaternion(this.turn.setFromAxisAngle(up, sign * angle));
  }

  private placeHips(position: Vector3): void {
    const hips = this.rest.get(BONES.hips)!.bone;
    hips.position.copy(position);
    if (hips.parent) {
      hips.parent.updateMatrixWorld(true);
      hips.parent.worldToLocal(hips.position);
    }
    this.orient(BONES.hips, this.up, this.hipsForward);
  }

  /**
   * How far above the physics' pelvis the hips go standing: the model's hips over
   * its ankles with both knees at the key pose's `kneeTall` for this stance, less the
   * physics' standing pelvis over its ankles (`STANDING_PELVIS`). Constant while
   * the feet stay put, so the physics' crouch drop moves the hips as it comes.
   */
  private standingLift(state: RiderVisualState): number {
    const { liftUp: up, target, middle } = this;
    const knee = ((180 - this.pose.kneeTall) * Math.PI) / 180;
    const reach = Math.sqrt(this.upperLeg ** 2 + this.lowerLeg ** 2 - 2 * this.upperLeg * this.lowerLeg * Math.cos(knee));
    let height = 0;
    for (const side of SIDES) {
      this.ankleTarget(state, side, target);
      middle.copy(state.points[POINT.pelvis]).addScaledVector(this.left, side === 'left' ? this.hipHalfWidth : -this.hipHalfWidth).sub(target);
      middle.addScaledVector(up, -middle.dot(up));
      height += Math.sqrt(Math.max(0, reach * reach - middle.lengthSq())) + this.hipDrop;
    }
    return height / SIDES.length - (STANDING_PELVIS - this.soleHeight);
  }

  /**
   * How far the hips must come down along `axis` (the body's up) for a hip to be
   * within `reach` of its ankle target, the leg's stretch brought under `reach`
   * smoothly (`softCap` over `legEase` of the leg's length).
   */
  /** `?topBody=on`, the board carrying the body round (`TopBody`): the hips moved the shortest way to the feet the legs don't reach, by `TOP_BODY.most` together. */
  private towardFeet(state: RiderVisualState, hipsAt: Vector3): Vector3 {
    const reach = RIG_DETAIL.legReach * this.legLength;
    const way = this.pivot.set(0, 0, 0);
    for (const side of SIDES) {
      this.ankleTarget(state, side, this.target);
      const leg = this.middle.subVectors(this.target, this.bones.get(BONES.upLeg[side])!.getWorldPosition(this.scratch));
      const far = leg.length();
      way.addScaledVector(leg, (far - softCap(far, reach, RIG_DETAIL.legEase * this.legLength)) / far);
    }
    const far = way.length();
    return far > 1e-9 ? hipsAt.addScaledVector(way, softCap(far, TOP_BODY.most, TOP_BODY.most / 2) / far) : hipsAt;
  }

  private dropToReach(hip: Vector3, target: Vector3, reach: number, axis: Vector3 = this.up): number {
    const offset = this.middle.subVectors(hip, target);
    const distance = offset.length();
    const wanted = softCap(distance, reach, RIG_DETAIL.legEase * this.legLength);
    if (wanted >= distance) return 0;
    const along = offset.dot(axis);
    const discriminant = along * along - (distance * distance - wanted * wanted);
    return Math.max(0, discriminant >= 0 ? along - Math.sqrt(discriminant) : along);
  }

  private isRearFoot(state: RiderVisualState, side: Side): boolean {
    // Getting up as in the clips the feet pass each other: the places they swing to.
    const own = this.stepping && this.swingShare < 1;
    const foot = own ? this.stancePoint[side] : state.points[side === 'left' ? POINT.leftFoot : POINT.rightFoot];
    const other = own ? this.stancePoint[side === 'left' ? 'right' : 'left'] : state.points[side === 'left' ? POINT.rightFoot : POINT.leftFoot];
    return this.middle.subVectors(other, foot).dot(this.boardForward) > 0;
  }

  /** Where the stance's toes point: getting up, across the deck; going over from there, to where the trunk has them. */
  private stanceToes(): Vector3 {
    if (this.rising) return this.risingToes;
    return this.settles < 1 ? turnToward(this.risingToes, this.toesAt.copy(this.forward).normalize(), this.settles, this.toesAt) : this.forward;
  }

  /** A standing foot points across the deck toward the chest's side, turned toward the nose to the key pose's angle to the stringer. */
  private footForward(state: RiderVisualState, side: Side, out: Vector3): Vector3 {
    const { boardUp, nose } = this;
    const toes = this.stanceToes();
    out.copy(toes).addScaledVector(boardUp, -toes.dot(boardUp)).normalize();
    nose.copy(this.boardForward).addScaledVector(boardUp, -this.boardForward.dot(boardUp)).normalize();
    const degrees = 90 - (this.isRearFoot(state, side) ? this.pose.foot.rear : this.pose.foot.front);
    const turn = (degrees * Math.PI) / 180;
    return out.multiplyScalar(Math.cos(turn)).addScaledVector(nose, Math.sin(turn)).normalize();
  }

  /**
   * Which way a standing knee bends: the front one where the chest faces before
   * the hinge; the rear one caving in toward the front foot, its foot's line
   * turned toward the nose and down by the key pose's `rearKneeIn`.
   */
  private kneePole(state: RiderVisualState, side: Side, out: Vector3): Vector3 {
    this.standingKneePole(state, side, out);
    // Swinging onto the deck (the pop-up's reach), the knees drive forward and up under the chest (from the lying
    // legs' down and forward, `TAKE_OFF.knee`), turning out to the stance's over the swing's second half: the swinging
    // foot passes right under the hip, and a folded leg's knee goes wherever its pole points.
    const swung = this.footSwing[side].time;
    if (this.rising) this.risingKnee(state, side, swung, out);
    else if (this.settles < 1) turnToward(this.risingKnee(state, side, 1, this.kneeOff.copy(out)), out.normalize(), this.settles, out);
    else if (swung < 1) {
      const { knee } = TAKE_OFF;
      const lay = this.kneeNose.copy(this.boardForward).addScaledVector(this.boardUp, -knee.lay).normalize();
      const drive = this.kneeDrive.copy(this.boardForward).addScaledVector(this.boardUp, knee.drive).normalize();
      turnToward(lay, drive, smooth(swung / knee.up), lay);
      turnToward(lay, out.normalize(), smooth((swung - knee.out) / (1 - knee.out)), out);
    }
    return out;
  }

  /** Getting up on a body of its own, the elbows go out to the sides while the front knee comes through between the arms (`OWN.elbows`). */
  private elbowsOut(state: RiderVisualState, side: Side, pole: Vector3): void {
    const { out, up, from, by, back, there } = OWN.elbows;
    const { time } = ownTimes(state);
    const share = out * smooth((time - from) / (by - from)) * (1 - smooth((time - back) / (there - back)));
    if (share <= 0) return;
    const aside = this.fallScratch.a.crossVectors(this.boardUp, this.boardForward).multiplyScalar(side === 'left' ? 1 : -1).addScaledVector(this.boardUp, up).normalize();
    turnToward(this.fallScratch.b.copy(pole).normalize(), aside, share, pole);
  }

  /** Where the front knee belongs while getting up on a body of its own (`OWN.frontKnee`): over the front ankle. */
  private kneeOverFoot(state: RiderVisualState, ankle: Vector3, out: Vector3): Vector3 {
    const { behind, lean } = OWN.frontKnee;
    const aside = Math.sin(lean * DEG) * this.lowerLeg;
    out.crossVectors(this.boardUp, this.boardForward).multiplyScalar(state.stance === 'regular' ? -aside : aside).addScaledVector(this.boardForward, -behind);
    return out.addScaledVector(this.boardUp, Math.sqrt(this.lowerLeg ** 2 - aside * aside - behind * behind)).add(ankle);
  }

  /** The trunk's line with the hips forward by `hipsCame`: it pivots about a point further up it, so that the shoulders stay nearer to where they were. */
  private trunkFollows(line: Vector3): Vector3 {
    const { pivot, up } = OWN.frontKnee;
    return line.multiplyScalar(pivot).addScaledVector(this.boardForward, -this.hipsCame).addScaledVector(this.boardUp, -up * this.hipsCame).normalize();
  }

  /** Getting up on a body of its own: the hips forward along the board, and up by a share of that, only as far as the front knee needs to be over its foot. */
  private hipsToFrontKnee(state: RiderVisualState, hipsAt: Vector3): void {
    const { hip, knee, ankle, up } = this.frontLeg;
    const side = this.isRearFoot(state, 'left') ? 'right' : 'left';
    const bone = this.bones.get(BONES.upLeg[side])!;
    up.copy(this.up);
    this.kneeOverFoot(state, this.ankleTarget(state, side, ankle), knee);
    // Thrown off, to a side or down past the deck, the hip is out of that knee's reach: it is let go.
    this.placeHips(hipsAt);
    bone.getWorldPosition(hip).sub(knee);
    const { astray } = OWN.frontKnee;
    const off = Math.max(Math.abs(hip.dot(this.middle.crossVectors(this.boardUp, this.boardForward))), -hip.dot(this.boardUp) - astray.under);
    const reach = 1 - smooth((off - astray.from) / (astray.by - astray.from));
    this.frontKnee.hips *= reach;
    this.frontKnee.knee *= reach;
    if (this.frontKnee.hips <= 0) return;
    // The hip's joint goes round with the trunk as that pivots: three rounds are within a millimetre.
    for (let i = 0; i < 3; i += 1) {
      const came = this.hipsCame;
      this.trunkFollows(this.up.copy(up));
      this.placeHips(this.middle.copy(hipsAt).addScaledVector(this.boardForward, came).addScaledVector(this.boardUp, OWN.frontKnee.up * came));
      bone.getWorldPosition(hip).sub(knee).negate();
      const ahead = hip.dot(this.boardForward);
      const room = Math.sqrt(Math.max(0.04 * this.upperLeg ** 2, this.upperLeg ** 2 - hip.lengthSq() + ahead * ahead));
      this.hipsCame = this.frontKnee.hips * softCap(softOver(came / this.frontKnee.hips + ahead - room, 0.04), OWN.frontKnee.most, 0.03);
    }
    this.trunkFollows(this.up.copy(up));
    this.perpendicular(this.hipsForward, this.up);
    this.bodyUp.copy(this.up);
    hipsAt.addScaledVector(this.boardForward, this.hipsCame).addScaledVector(this.boardUp, OWN.frontKnee.up * this.hipsCame);
  }

  /** Getting up on a body of its own, whose hips are still low as the legs come under: the knees go round to the toes' side, at least as far as keeps them off the deck (`OWN.knees`). */
  private kneeOverDeck(state: RiderVisualState, side: Side, hip: Vector3, ankle: Vector3, pole: Vector3): void {
    const { knees } = OWN;
    const { time, off } = ownTimes(state);
    const { a: belly, b: toes } = this.fallScratch;
    toes.crossVectors(this.boardUp, this.boardForward).multiplyScalar(state.stance === 'regular' ? -1 : 1);
    // Lying, the knees rest on the pad: off it in the first moments, not in one picture. Standing, the ride's own knees come back as gently: the hips can still be low.
    const begun = smooth(time / knees.off) * (1 - smooth((off - knees.stands.from) / (knees.stands.by - knees.stands.from)));
    const reach = this.upperLeg + this.lowerLeg;
    const part = this.upperLeg / reach;
    const deckOver = (z: number): number => deckAt(z + BOARD_CENTRE.z) - BOARD_CENTRE.y + knees.over;
    // The leg straight out behind has no knee to turn: its foot comes up as far as the knee needs.
    const { y: hipUp, z: hipAt } = this.toBoard(state, hip, this.placeLocal);
    const foot = this.toBoard(state, ankle, this.scratch);
    const low = (deckOver(hipAt + (foot.z - hipAt) * part) - hipUp * (1 - part)) / part - foot.y;
    if (low > 0) ankle.addScaledVector(this.boardUp, begun * low * smooth((ankle.distanceTo(hip) / reach - 0.8) / 0.15));
    // Nor does it ever stretch quite out: from dead straight the first bend throws the knee aside.
    const far = ankle.distanceTo(hip);
    const bends = smooth((time - knees.bend.from) / 0.15) * (1 - smooth((time - knees.bend.to) / 0.3));
    ankle.sub(hip).multiplyScalar(1 + bends * (softCap(far, knees.bend.reach * reach, 0.06 * reach) / far - 1)).add(hip);
    const along = this.kneeNose.subVectors(ankle, hip);
    const long = Math.min(along.length(), reach * (1 - 1e-6));
    along.normalize();
    const mine = smooth((time - knees.from) / (knees.by - knees.from)) * (1 - smooth((time - knees.back) / (knees.there - knees.back)));
    if (mine > 0) {
      const round = (this.isRearFoot(state, side) ? knees.rear : knees.front) * DEG;
      belly.copy(this.boardForward).multiplyScalar(-along.dot(this.boardUp)).addScaledVector(this.boardUp, along.dot(this.boardForward)).normalize();
      belly.multiplyScalar(Math.cos(round)).addScaledVector(toes, Math.sin(round));
      turnToward(this.perpendicular(pole, along), this.perpendicular(belly, along), mine, pole);
    }
    // From the front foot's landing on the front knee is over it, not wherever the folded pelvis faces: that is down at the deck.
    if (this.frontKnee.knee > 0 && !this.isRearFoot(state, side)) {
      const over = this.kneeOverFoot(state, ankle, this.frontLeg.knee).sub(hip);
      turnToward(this.perpendicular(pole, along), this.perpendicular(over, along), this.frontKnee.knee, pole);
    }
    const share = (this.upperLeg ** 2 + long * long - this.lowerLeg ** 2) / (2 * long);
    const bent = Math.sqrt(Math.max(0, this.upperLeg ** 2 - share * share));
    const under = this.kneeDrive.copy(this.boardUp).addScaledVector(along, -this.boardUp.dot(along));
    const steep = under.length();
    if (bent * steep < 1e-3) return;
    under.divideScalar(-steep);
    const middle = this.toBoard(state, this.scratch.copy(hip).addScaledVector(along, share), this.placeLocal);
    const need = kneeRound((deckOver(middle.z) - middle.y) / (bent * steep));
    if (need <= 0) return;
    const out = this.stepAt.crossVectors(along, under).normalize();
    if (out.dot(toes) < 0) out.negate();
    // A knee turned to the top and a little past it is still clear of the deck: counted on from the toes' side, or the angle's own jump from half a turn to minus half a turn threw it round by over a metre in one picture.
    let has = Math.atan2(pole.dot(out), pole.dot(under));
    if (has < -0.75 * Math.PI) has += 2 * Math.PI;
    // On its foot, bent the other way and clear of the deck there, it stays: to the toes' side it would go down through its lowest place, all in one picture.
    if (time > FEET_DOWN.front && -has >= need) return;
    const round = has + begun * ((need - has + Math.hypot(has - need, 0.15 * Math.min(1, need / 0.3))) / 2);
    pole.copy(under).multiplyScalar(Math.cos(round)).addScaledVector(out, Math.sin(round));
  }

  /**
   * Getting up as in the clips (`GET_UP.knees`), which way a knee bends, `swung` of its foot's way done: on the belly's side of the leg as
   * that comes from behind the hip to under it and ahead (down, forward, up), between the arms: the front one leaning toward the toes' side
   * off the chest; the rear one a little out as it passes over the deck, then the stance's own (`out` in).
   */
  private risingKnee(state: RiderVisualState, side: Side, swung: number, out: Vector3): Vector3 {
    const { knees } = GET_UP;
    const hip = this.bones.get(BONES.upLeg[side])!.getWorldPosition(this.kneeNose);
    const leg = this.kneeDrive.subVectors(this.ankleTarget(state, side, this.kneeDrive), hip);
    const ahead = leg.dot(this.boardForward);
    const below = -leg.dot(this.boardUp);
    const belly = this.kneeNose.copy(this.boardForward).multiplyScalar(below).addScaledVector(this.boardUp, ahead).normalize();
    if (!this.isRearFoot(state, side)) {
      const lean = knees.lean * minimumJerk(Math.max(0, Math.min(1, (swung - knees.from) / (knees.by - knees.from)))) * DEG;
      return out.copy(belly).multiplyScalar(Math.cos(lean)).addScaledVector(this.risingToes, Math.sin(lean)).normalize();
    }
    belly.addScaledVector(this.risingToes, 16 * swung * swung * (1 - swung) * (1 - swung) * knees.aside).normalize();
    return turnToward(belly, out.normalize(), knees.stance * smooth((swung - TAKE_OFF.knee.out) / (1 - TAKE_OFF.knee.out)), out);
  }

  /** In a turn the rear knee may not hang down onto the tail (`kneeLift`), least of all round at the top toward the toes. */
  private liftRearKnee(state: RiderVisualState, hip: Vector3, ankle: Vector3, pole: Vector3): void {
    const { drop: { kneeUp }, kneeTurn: { share: turning } } = this.bodyMoves;
    const toes = this.blend.stance === 'regular' ? -1 : 1;
    const lift = (least?: number) => kneeLift(hip, ankle, this.upperLeg, this.lowerLeg, pole, this.boardUp, toes, least);
    const wanted = (kneeUp > 0 ? kneeUp * lift() : 0) + (turning > 0 && kneeUp < 1 ? (1 - kneeUp) * turning * this.kneeWithin(lift(KNEE.turning), hip, ankle, pole, toes) : 0);
    if (this.phaseFresh && state.phase === 'standing' && !(state.clock - this.kneeLiftedAt < 1.5 * ONE_STEP)) {
      // A late picture is the first to show the stand: the knee, at rest till then, has been coming up since that, and isn't there at once.
      const since = Math.min(this.phaseSince, state.clock - ONE_STEP);
      this.kneeLifts.seed(0, since);
      this.kneeLifts.follow(wanted, since + ONE_STEP);
    }
    this.kneeLiftedAt = state.clock;
    const by = this.kneeLifts.follow(wanted, state.clock);
    if (Math.abs(by) > 1e-4) turnKnee(hip, ankle, pole, toes, by);
    else if (wanted === 0) this.kneeLifts.seed(0, state.clock);
  }

  /** The rear knee brought up by so much, rad, or as far as the hip lets the thigh out. */
  private kneeWithin(wanted: number, hip: Vector3, ankle: Vector3, pole: Vector3, toes: 1 | -1): number {
    if (wanted <= 0) return 0;
    const rear = this.blend.stance === 'regular' ? 'right' : 'left';
    const side = this.kneeSquare.subVectors(hip, this.bones.get(BONES.upLeg[rear === 'right' ? 'left' : 'right'])!.getWorldPosition(this.kneeNose)).normalize();
    return within(wanted, kneeRoom(hip, ankle, this.upperLeg, this.lowerLeg, pole, side, toes));
  }

  private standingKneePole(state: RiderVisualState, side: Side, out: Vector3): Vector3 {
    if (!this.isRearFoot(state, side)) return out.copy(this.kneeFacing);
    const { boardUp } = this;
    const { kneeSquare: square, kneeNose: nose } = this;
    const toes = this.stanceToes();
    square.copy(toes).addScaledVector(boardUp, -toes.dot(boardUp)).normalize();
    nose.copy(this.boardForward).addScaledVector(boardUp, -this.boardForward.dot(boardUp)).normalize();
    const turn = ((90 - this.pose.foot.rear + this.pose.rearKneeIn.toward) * Math.PI) / 180;
    const down = (this.pose.rearKneeIn.down * Math.PI) / 180;
    out.copy(square).multiplyScalar(Math.cos(turn)).addScaledVector(nose, Math.sin(turn)).normalize();
    return out.multiplyScalar(Math.cos(down)).addScaledVector(boardUp, -Math.sin(down));
  }

  /**
   * Upright, the drawn hips moved back along the stance toward the key pose's
   * weight (`StandingPose.weight`), eased in by the body's blend (`bodyBlend`):
   * drawn only.
   */
  private weighBack(state: RiderVisualState, hipsAt: Vector3): void {
    const { pivot, keep, most } = this.pose.weight;
    // Along the deck, as the stance gauge reads the weight: a board planing nose up under an upright body sits its
    // hips forward along the deck, and the front knee bends for it.
    const nose = this.boardForward;
    // The stance's feet (the physics' own), not the swinging ones: the weight is the stance's.
    const feet = this.swingShare < 1 ? this.stancePoint : { left: state.points[POINT.leftFoot], right: state.points[POINT.rightFoot] };
    const front = feet[this.blend.stance === 'regular' ? 'left' : 'right'].dot(nose);
    const rear = feet[this.blend.stance === 'regular' ? 'right' : 'left'].dot(nose);
    const span = front - rear;
    if (span < 0.1) return;
    const weight = (hipsAt.dot(nose) - rear) / span;
    if (weight <= pivot) return;
    // Not in a turn: the bottom turn's preparation goes to the front foot (the owner's call, §10.2).
    const turning = state.phase === 'standing' ? Math.abs(this.blend.turn) : 0;
    const back = Math.min(most, (1 - keep) * (weight - pivot) * span) * (1 - turning);
    hipsAt.addScaledVector(nose, -this.bodyBlend(state) * back);
  }


  /** Where a standing ankle goes: above the foot point by the sole's height, behind it by half the foot. */
  private ankleTarget(state: RiderVisualState, side: Side, out: Vector3): Vector3 {
    const swing = this.footSwing[side];
    const own = this.stepping && swing.share < 1;
    const point = own ? this.stancePoint[side] : state.points[side === 'left' ? POINT.leftFoot : POINT.rightFoot];
    this.footForward(state, side, this.footDirection);
    out.copy(point).addScaledVector(this.boardUp, this.soleHeight).addScaledVector(this.footDirection, -this.heelToMidfoot);
    // Getting up as in the clips, the ankle swings from where it was, not half a foot beside it, and with the speed it had, which dies away.
    if (own) {
      const from = this.stepFrom.copy(this.swungFrom[side]).addScaledVector(this.liftOffRate[side], footGlide(state.clock - this.swingStart));
      out.lerp(this.fromBoard(state, from, this.stepAt), 1 - swing.share).addScaledVector(this.boardUp, swing.lift);
    }
    return out;
  }

  /**
   * Aims a limb's two bones at its solved joints, their fronts toward the bend
   * (or the pole when straight). `steady` (fallen): handing over to the pole's
   * side as the limb comes straight (within `STRAIGHT` of its length off the
   * line), not at once: a fallen arm reaching all of its length for the rail
   * turned over about itself in a frame as its bend's few millimetres swung.
   */
  private aimLimb(upperName: string, lowerName: string, root: Vector3, mid: Vector3, end: Vector3, pole: Vector3, steady = false): void {
    const { bend } = this;
    bend.subVectors(mid, this.middle.copy(root).lerp(end, 0.5));
    if (steady) {
      const line = this.fallScratch.e.subVectors(end, root);
      const length = line.length();
      if (length > 1e-6) {
        line.divideScalar(length);
        const off = bend.length() / (root.distanceTo(mid) + mid.distanceTo(end));
        const side = this.middle.copy(pole).addScaledVector(line, -pole.dot(line));
        if (side.lengthSq() > 1e-10) {
          side.normalize();
          const keep = Math.max(0, Math.min(1, off / STRAIGHT));
          bend.multiplyScalar(bend.lengthSq() > 1e-12 ? keep / bend.length() : 0).addScaledVector(side, 1 - keep);
        }
      }
    }
    if (bend.lengthSq() < 1e-10) bend.copy(pole);
    this.orient(upperName, this.direction.subVectors(mid, root), bend);
    this.orient(lowerName, this.direction.subVectors(end, mid), bend);
  }

  /**
   * `?turnOver=together`, in the water: a knee points at most `KNEE_TURN` away from where the hips face about its own leg. The
   * hips roll over at once as the body climbs back on, the knees over the climb: the thighs were drawn turned round in their
   * sockets, up to half a turn for up to a second. Beyond the bound less and less, none at half a turn, so nothing jumps there.
   */
  private kneeWithHips(hip: Vector3, ankle: Vector3, pole: Vector3): void {
    const { a: line, b: ahead, c: knee } = this.fallScratch;
    line.subVectors(ankle, hip);
    if (line.lengthSq() < 1e-8) return;
    line.normalize();
    // Where the kneecap faces with the thigh swung from the hips' down onto the leg's line the short way.
    ahead.copy(this.hipsForward).applyQuaternion(this.kneeSwing.setFromUnitVectors(knee.copy(this.up).negate(), line));
    ahead.addScaledVector(line, -ahead.dot(line));
    knee.copy(pole).addScaledVector(line, -pole.dot(line));
    if (ahead.lengthSq() < 1e-8 || knee.lengthSq() < 1e-8) return;
    const turned = Math.atan2(line.dot(this.kneeCross.crossVectors(ahead, knee)), ahead.dot(knee));
    const most = KNEE_TURN * DEG;
    if (Math.abs(turned) <= most) return;
    pole.copy(ahead).normalize().applyAxisAngle(line, Math.sign(turned) * most * (Math.PI - Math.abs(turned)) / (Math.PI - most));
  }

  private readonly kneeSwing = new Quaternion();
  private readonly kneeCross = new Vector3();

  /** Returns a bone to its rest turn against its parent (a clavicle or toes not driven this solve). */
  private restLocal(name: string): void {
    const bone = this.bones.get(name)!;
    bone.quaternion.copy(this.localRests.get(bone)!);
    bone.updateMatrixWorld(true);
  }

  /** Curls each finger joint by `degrees` about its local x axis from its rest. */
  private curlFingers(side: Side, degrees: number): void {
    this.curl.setFromAxisAngle(this.xAxis, (degrees * Math.PI) / 180);
    for (const finger of BONES.fingers[side]) {
      for (const name of finger) {
        const bone = this.bones.get(name);
        const rest = bone && this.fingerRests.get(bone);
        if (!bone || !rest) continue;
        bone.quaternion.copy(rest).multiply(this.curl);
        bone.updateMatrixWorld(true);
      }
    }
  }
}
