import { Quaternion, Vector3, type Bone, type Object3D } from 'three';
import { BONES, MIDDLE_FINGER, type Side } from './rig/humanoidBones';
import { orientBone } from './rig/orientBone';
import { solveTwoBone } from './rig/twoBoneIk';
import type { BeachFootPlacement } from './BeachWalkRig';
import { ROUND3_TUNING } from './beachRunGait';
import { createHumanPose, type HumanPose } from './BeachHumanWalk';
import { WALK_HUMAN_TUNING, WALK_SMOOTH_TUNING } from './walkGaitRef';

/**
 * Beach run round 2 (`?beachWalk=run`): the body for the walk-to-run gait. The walker (`BeachRunStepper`) places the
 * ankles and sets the trunk, arm and head channels; this rig puts them on any avatar. Built like walk-map round 1's
 * rig (the trunk and head turned in the walker's frame, the legs and the carrying arm by two-bone IK), but every
 * channel comes from the gait's numbers rather than from the videos' curves. Frames: the walker's (X its left, Y up,
 * Z forward).
 */
export interface BeachRunPose {
  /** The hips' offset from rest: across (+ left), up, and forward, m. */
  hipSide: number;
  hipHeight: number;
  hipForward: number;
  /** The pelvis's turn (+ left hip forward) and the trunk's forward lean and roll (+ toward the left), rad. */
  pelvisYaw: number;
  /**
   * The lean. With `trunkLine` 0 it is the turn given to the trunk from its rest pose (round 2); with 1 it is the
   * hips-to-neck line's angle from vertical, which the rig reaches on every body whatever its rest spine (round 3).
   */
  lean: number;
  trunkLine: number;
  roll: number;
  /** The chest's turn against the pelvis (+ left shoulder forward), rad. */
  chestYaw: number;
  headYaw: number;
  /** The free (left) arm: the upper arm's swing from hanging (+ forward) and the elbow's bend, rad. */
  armSwing: number;
  elbow: number;
  /** The free hand's fingers: 0 relaxed and slightly curled (walking), 1 loosely cupped (running). */
  handRun: number;
  /** Where the carrying hand's fingers point (world). */
  gripDirection: Vector3;
  /** The frame's time step (s), for the hips' rise after a leg lets them go. */
  dt: number;
  /**
   * Walk round 4 (`?walkGait=ref`), 0 off: how far the hips follow the legs' knee targets rather than `hipHeight` (1 at
   * a walk, 0 at a jog and run). Each leg's knee target (rad) counts with its weight (0-1): the hips ride as high as
   * the weighted legs' targets allow (a smooth minimum), so the stance knee follows the reference's curve.
   */
  ref: number;
  kneeTarget: Record<Side, number>;
  kneeWeight: Record<Side, number>;
  /**
   * Walk round 4: how far a foot rolling on its ball (push-off) rolls further up when its knee would be straighter
   * than its target (0-1), the hips being the other leg's. The rig writes the pitch and ankle it used back into the foot.
   */
  pushSolve: Record<Side, number>;
  /** Walk round 4: the pelvis's tilt in the frontal plane, + left hip up, rad (the swing side drops). */
  pelvisDrop: number;
  /** Walk round 5 (`?walkGait=smooth`): the hips' plan from the stepper (off unless that switch is on). */
  plan: SmoothHipPlan;
  /** Walk round 8 (`?walkGait=human`): the hand, the free arm, the board, the shoulders (its `on` is 0 without that switch). */
  human: HumanPose;
  /** `?beachSand=deep`: how far each foot is over the lowered stand (`SandFeet.raise`), m. The hips don't follow it; absent without the switch. */
  sand?: Readonly<Record<Side, number>>;
}

/**
 * Walk round 5: how the hips' height is carried. In mid-stance (`bridge` false) the hips ride exactly as high as the
 * `owner` leg allows at its knee target (round 4's rule for one leg). Through a double support (`bridge` true) they
 * follow a polynomial from their own height, speed and acceleration of the frame before to the leading leg's height,
 * slope and curvature at its loading peak (`tauE` s ahead), through its height at contact with the contact knee
 * (`tauC` s ahead; none once it has passed). Heights are given as rises of the root against the owner's, so the
 * stepper's prediction and the rig's exact solve share their offsets. Speeds in m/s, accelerations in m/s^2.
 */
export interface SmoothHipPlan {
  on: boolean;
  owner: Side;
  bridge: boolean;
  tauC: number;
  dC: number;
  tauE: number;
  dE: number;
  vE: number;
  aE: number;
  vNow: number;
  aNow: number;
  /** The hips' planned speed at contact (m/s), or NaN for none. */
  vC: number;
  /** Walk round 6: the leading leg's jerk at the bridge's end (m/s^3). */
  jE: number;
  /** Walk round 6: whether the walk has held its speed long enough for a bridge of least snap (else round 5's). */
  steady: boolean;
  /** How much each foot is on the sand (0 in the air, coming in to 1 over the start of its stance). */
  planted: Record<Side, number>;
}

/** Walk round 7b: set `pose` back to a new pose's values in place (its objects kept). */
export function resetRunPose(pose: BeachRunPose): void {
  const fresh = createRunPose();
  const { gripDirection, kneeTarget, kneeWeight, pushSolve, plan, human, ...rest } = fresh;
  Object.assign(pose, rest);
  pose.gripDirection.copy(gripDirection);
  Object.assign(pose.kneeTarget, kneeTarget);
  Object.assign(pose.kneeWeight, kneeWeight);
  Object.assign(pose.pushSolve, pushSolve);
  Object.assign(pose.human, human);
  const { planted, ...planRest } = plan;
  Object.assign(pose.plan, planRest);
  Object.assign(pose.plan.planted, planted);
}

export function createRunPose(): BeachRunPose {
  return { hipSide: 0, hipHeight: 0, hipForward: 0, pelvisYaw: 0, lean: 0, roll: 0, chestYaw: 0, headYaw: 0, armSwing: 0, elbow: 0.35, trunkLine: 0, handRun: 0, gripDirection: new Vector3(1, 0, 0), dt: 1 / 60,
    ref: 0, kneeTarget: { left: 0, right: 0 }, kneeWeight: { left: 0, right: 0 }, pushSolve: { left: 0, right: 0 }, pelvisDrop: 0,
    plan: { on: false, owner: 'left', bridge: false, tauC: -1, dC: 0, tauE: 0, dE: 0, vE: 0, aE: 0, vNow: 0, aNow: 0, vC: NaN, jE: 0, steady: false, planted: { left: 0, right: 0 } },
    human: createHumanPose() };
}

const SIDES = ['left', 'right'] as const;
const FORWARD = new Vector3(0, 0, 1);
const UP = new Vector3(0, 1, 0);
const ACROSS = new Vector3(1, 0, 0);
/** How the trunk's lean, roll and turn spread up the spine (pelvis, three spine bones). */
const SPINE_SHARE = [0.55, 0.85, 1] as const;
const PELVIS_LEAN = 0.35;
/**
 * How fast the hips may rise once no leg holds them down, m/s: a foot pushing off far behind (a reversal at a run)
 * lets them go in one frame, and its leg would straighten toward the old ankle target in a jump.
 */
const HIP_RISE = 0.8;
/** Walk round 5: how fast the hips come back up once a leg lets them go (rad/s, critically damped). */
const DROP_SETTLE = 16;
/** Walk round 4: the smooth minimum's width over the legs' hip heights, m, and the straightest knee the hips allow, rad. */
const SOFT_MIN = 0.015;
/** Walk round 4: how much higher than it needs a leg with no weight counts in the hips' smooth minimum, m. */
const HANDOVER = 0.1;
const KNEE_FLOOR = 2.5 * Math.PI / 180;
/** Walk round 4: the steepest a pushing foot rolls up on its ball, rad. */
/** Walk round 4: the furthest a leg counts its foot out for the hips (the squared share of its reach, 45 deg). */
const ACROSS_CAP = 0.5;
const PUSH_MAX = 66 * Math.PI / 180;
/** Walk round 5: the swinging knee's soft reach limit, from and to (deg; round 6 from 8 to 3, round 5 from 12 to 4). */
export const REACH_SMOOTH = [8, 3];
/** Walk round 6: the same limit while the walk starts, stops or changes pace (round 5's), deg. */
export const REACH_UNSTEADY = [12, 4];
/** Walk round 6: how long the swinging knee's reach limit takes to ease between the two, s. */
const STEADY_EASE = 0.25;

function softplus(x: number, k: number): number {
  return x > 20 * k ? x : k * Math.log1p(Math.exp(x / k));
}
/** The foot's sole lies along the slope: read over this far either side of the ankle, m. */
const SOLE_SPAN = 0.1;
/** The trunk's turn each segment of the hips-to-neck line takes, as a share of the lean (pelvis, three spine bones). */
const SEGMENT_SHARE = [PELVIS_LEAN, ...SPINE_SHARE.map((share) => PELVIS_LEAN + (1 - PELVIS_LEAN) * share)] as const;
/**
 * The free hand's finger curl (rad, knuckle to tip; the thumb's three joints): relaxed and a little curled at a walk;
 * at a run a loose fist, the fingers curled into the palm with the thumb resting over them and nothing clenched, as the
 * running footage shows at the front of each swing (Pexels 7660363, 8-11 s).
 */
const FINGER_WALK = [0.35, 0.5, 0.25] as const;
const FINGER_RUN = [0.95, 1.25, 0.6] as const;
const THUMB_WALK = [0.12, 0.18, 0.12] as const;
const THUMB_RUN = [0.35, 0.4, 0.3] as const;

interface Joint { bone: Bone; axis: Vector3; hint: Vector3 }
interface Limb {
  upper: Joint; lower: Joint; end: Bone;
  upperLength: number; lowerLength: number;
  restEnd: Vector3; restEndRotation: Quaternion;
}

export class BeachRunRig {
  private readonly hips: Bone;
  private readonly restHips: Vector3;
  private readonly spine: Bone[];
  private readonly neck: Bone;
  private readonly head: Bone;
  private readonly restRel = new Map<Bone, Quaternion>();
  private readonly legs: Record<Side, Limb>;
  private readonly arms: Record<Side, Limb>;
  private readonly gripHand: Joint;
  /** The rest hips-to-neck segments in the walker's sagittal plane (forward z, up y), for the trunk-line lean. */
  private readonly trunkSegments: { y: number; z: number }[];
  /** The rest pose's hips-to-neck line from vertical (+ forward), rad: about -2.7 deg on surfer1 and 2, 0 on 3 and 4. */
  readonly restTrunkLean: number;
  /** Walk round 8: the free hand at rest on its forearm, and its palm's facing (away from the hand's back) in its own frame. */
  private readonly freeHand: { bone: Bone; rest: Quaternion; palm: Vector3 };
  /**
   * Walk round 9: each foot's toe bone, its turn from the foot at rest (before and after the bend about the foot's own
   * side axis), how far it is bent by the sand (up, rad) and how fast, and its own bend over that (`x`, `v`)
   * on its way to `aim`.
   */
  private readonly toes: Record<Side, { bone: Bone; rest: Quaternion; before: Quaternion; after: Quaternion; sand: number; rate: number; x: number; v: number; aim: number }>;
  private readonly freeFingers: { bone: Bone; rest: Quaternion; human: Quaternion; finger: number; joint: number }[] = [];
  /** Each foot's ankle at rest above the sand, its ball (from the ankle: forward, down) and heel, m. */
  readonly ankleHeight: number;
  readonly ballForward: number;
  /** Walk round 9: the toes' joint above the sand when the foot is flat (`ballForward` is how far it is ahead of the ankle), m. */
  readonly toeHeight: number;
  readonly heelBack = 0.055;
  readonly legLength: number;
  readonly hipHeightRest: number;
  /** Walk round 4: each hip joint in the walker's frame from its root (X its left, Y up, Z forward), as last posed. */
  readonly hipJoints: Record<Side, Vector3>;
  readonly thighLength: number;
  readonly shinLength: number;
  private hipDrop = 0;
  /** Walk round 5: how fast `hipDrop` is changing (m/s). */
  private hipDropRate = 0;
  /** Walk round 5: the planned hips' height (world, m), speed and acceleration as last posed, and whether they are set. */
  private planY = 0;
  private planV = 0;
  private planA = 0;
  private planJ = 0;
  private planReady = false;
  /** Walk round 5: the owner's last two heights while the hips ride it (for its speed and acceleration). */
  private readonly followed = { y1: 0, y2: 0, y3: 0, n: 0, dt: 0 };
  /** Walk round 5: the gap left when the bridge hands the hips back to the owner, and how long it has been closing (s). */
  private readonly settle = { y: 0, v: 0, a: 0, t: Infinity };
  private wasBridge = false;
  /** Walk round 5: the bridge's polynomial (coefficients in time from a frame before it was planned) and the time along it. */
  private readonly poly: number[] = [];
  private readonly snap: SnapPlan = { c1: [], c2: [], t1: 0, T: 0 };
  private polyT = 0;
  /** Walk round 5: how far the planned root rises over the next `dt` (m), 0 off the plan (the stepper's swing uses it). */
  planRise(dt: number): number {
    return this.planReady ? this.planV * dt + this.planA * dt * dt / 2 : 0;
  }
  /**
   * Walk round 6: how far the planned root rises from where it was last posed to `tau` s later (m), along the bridge of
   * least snap as last planned (NaN off it, or with `held` until it is held): the stepper brings the swinging foot in
   * to the hips as they will be.
   */
  planAhead(tau: number, held = false): number {
    if (!this.planReady || !this.wasBridge || (held && !this.held) || this.snap.c1.length === 0 || this.polyT + tau > this.snap.T) return NaN;
    return evalSnap(this.snap, this.polyT + tau).y - this.planY;
  }
  /**
   * Walk round 7b: forget the hips' plan (rounds 5-7, `smooth`), so a reset walker plans from its stand as a new one
   * does rather than carrying on the bridge it was on.
   */
  resetPlan(): void {
    this.planY = this.planV = this.planA = this.planJ = 0;
    this.planReady = false;
    Object.assign(this.followed, { y1: 0, y2: 0, y3: 0, n: 0, dt: 0 });
    Object.assign(this.settle, { y: 0, v: 0, a: 0, t: Infinity });
    this.wasBridge = false;
    this.poly.length = 0;
    this.snap.c1.length = 0;
    this.snap.c2.length = 0;
    this.snap.t1 = this.snap.T = 0;
    this.polyT = 0;
    this.held = false;
    this.snapMode = false;
    this.steadyW = 0;
    this.planJerk = 0;
    for (const side of SIDES) Object.assign(this.toes[side], { sand: 0, rate: 0, x: 0, v: 0, aim: 0 });
  }
  private held = false;
  private snapMode = false;
  /** Walk round 6: how steady the walk is for the swinging knee's reach limit (0 to 1, eased). */
  private steadyW = 0;
  /** Walk round 5: the bridge's own peak jerk over its span as last planned (m/s^3), for measuring. */
  planJerk = 0;
  private readonly rotation = new Quaternion();
  private readonly parent = new Quaternion();
  private readonly world = new Quaternion();
  private readonly turn = new Quaternion();
  private readonly trunk = new Quaternion();
  private readonly pelvis = new Quaternion();
  private readonly neckTurn = new Quaternion();
  private readonly footYaw = new Quaternion();
  private readonly footPitch = new Quaternion();
  private readonly origin = new Vector3();
  private readonly forward = new Vector3();
  private readonly target = new Vector3();
  private readonly start = new Vector3();
  private readonly mid = new Vector3();
  private readonly end = new Vector3();
  private readonly pole = new Vector3();
  private readonly direction = new Vector3();
  private readonly shoulder = new Vector3();
  private readonly upperDir = new Vector3();
  private readonly lowerDir = new Vector3();

  constructor(private readonly avatar: Object3D) {
    const bones = new Map<string, Bone>();
    avatar.traverse((object) => {
      if ((object as Bone).isBone) bones.set(object.name, object as Bone);
      if (object.name === 'LOD1') object.visible = false;
    });
    avatar.updateWorldMatrix(true, true);
    const bone = (name: string) => {
      const joint = bones.get(name);
      if (!joint) throw new Error(`Missing beach animation bone ${name}`);
      return joint;
    };
    const toAvatar = avatar.getWorldQuaternion(new Quaternion()).invert();
    const joint = (name: string, child: string, hint: Vector3): Joint => ({
      bone: bone(name),
      axis: bone(child).position.clone().normalize(),
      hint: hint.clone().applyQuaternion(bone(name).getWorldQuaternion(new Quaternion()).invert()),
    });
    this.hips = bone(BONES.hips);
    this.restHips = avatar.worldToLocal(this.hips.getWorldPosition(new Vector3()));
    this.spine = BONES.spine.map(bone);
    this.neck = bone(BONES.neck);
    this.head = bone(BONES.head);
    for (const b of [this.hips, ...this.spine, this.neck, this.head]) this.restRel.set(b, toAvatar.clone().multiply(b.getWorldQuaternion(new Quaternion())));
    const limb = (first: string, middle: string, last: string): Limb => {
      const upper = joint(first, middle, FORWARD);
      const lower = joint(middle, last, FORWARD);
      const end = bone(last);
      const upperPos = upper.bone.getWorldPosition(new Vector3());
      const lowerPos = lower.bone.getWorldPosition(new Vector3());
      const endPos = end.getWorldPosition(new Vector3());
      return {
        upper, lower, end,
        upperLength: upperPos.distanceTo(lowerPos),
        lowerLength: lowerPos.distanceTo(endPos),
        restEnd: avatar.worldToLocal(endPos.clone()),
        restEndRotation: toAvatar.clone().multiply(end.getWorldQuaternion(new Quaternion())),
      };
    };
    this.legs = { left: limb(BONES.upLeg.left, BONES.leg.left, BONES.foot.left), right: limb(BONES.upLeg.right, BONES.leg.right, BONES.foot.right) };
    this.arms = { left: limb(BONES.arm.left, BONES.foreArm.left, BONES.hand.left), right: limb(BONES.arm.right, BONES.foreArm.right, BONES.hand.right) };
    this.gripHand = joint(BONES.hand.right, BONES.fingers.right[MIDDLE_FINGER][0], UP);
    const ankle = this.legs.left.restEnd;
    const toe = avatar.worldToLocal(bone(BONES.toe.left).getWorldPosition(new Vector3()));
    this.ankleHeight = ankle.y;
    this.ballForward = toe.z - ankle.z;
    this.toeHeight = toe.y;
    const toeOf = (side: Side) => {
      const b = bone(BONES.toe[side]);
      return { bone: b, rest: b.quaternion.clone(), before: this.legs[side].restEndRotation.clone().invert(),
        after: toAvatar.clone().multiply(b.getWorldQuaternion(new Quaternion())), sand: 0, rate: 0, x: 0, v: 0, aim: 0 };
    };
    this.toes = { left: toeOf('left'), right: toeOf('right') };
    this.legLength = (this.legs.left.upperLength + this.legs.left.lowerLength + this.legs.right.upperLength + this.legs.right.lowerLength) / 2;
    this.hipHeightRest = this.restHips.y;
    this.thighLength = (this.legs.left.upperLength + this.legs.right.upperLength) / 2;
    this.shinLength = (this.legs.left.lowerLength + this.legs.right.lowerLength) / 2;
    this.hipJoints = {
      left: avatar.worldToLocal(this.legs.left.upper.bone.getWorldPosition(new Vector3())),
      right: avatar.worldToLocal(this.legs.right.upper.bone.getWorldPosition(new Vector3())),
    };
    const trunkPoints = [this.hips, ...this.spine, this.neck].map((b) => avatar.worldToLocal(b.getWorldPosition(new Vector3())));
    this.trunkSegments = trunkPoints.slice(1).map((p, i) => ({ y: p.y - trunkPoints[i].y, z: p.z - trunkPoints[i].z }));
    this.restTrunkLean = this.trunkAngle(0);
    const freeHand = this.arms.left.end;
    const wrist = freeHand.getWorldPosition(new Vector3());
    const knuckle = (finger: number) => bone(BONES.fingers.left[finger][0]).getWorldPosition(new Vector3());
    // The hand's own frame at rest: along it, toward the thumb's side, and out of the palm (on the left hand, from the
    // first finger's knuckle to the little finger's, cross the hand's length).
    const along = knuckle(MIDDLE_FINGER).sub(wrist).normalize();
    const palm = knuckle(4).sub(knuckle(1)).cross(along).normalize();
    const thumbSide = new Vector3().crossVectors(palm, along);
    this.freeHand = { bone: freeHand, rest: freeHand.quaternion.clone(), palm: palm.clone().applyQuaternion(freeHand.getWorldQuaternion(new Quaternion()).invert()) };
    for (const [finger, joints] of BONES.fingers.left.entries()) {
      const parent = freeHand.getWorldQuaternion(new Quaternion());
      for (const [joint, name] of joints.entries()) {
        const b = bones.get(name);
        if (!b) continue;
        // Walk round 8: each bone (its length along its own Y) turned the short way from rest to where a relaxed hand has it.
        const world = b.getWorldQuaternion(new Quaternion());
        const to = new Vector3();
        if (finger === 0) {
          const [a, t, p] = WALK_HUMAN_TUNING.thumb[joint];
          to.addScaledVector(along, a).addScaledVector(thumbSide, t).addScaledVector(palm, p).normalize();
        } else {
          const { lean, side } = WALK_HUMAN_TUNING.fingers[finger - 1];
          const l = lean[joint] * Math.PI / 180;
          const s = side * Math.PI / 180;
          to.addScaledVector(along, Math.cos(l) * Math.cos(s)).addScaledVector(thumbSide, Math.cos(l) * Math.sin(s)).addScaledVector(palm, Math.sin(l));
        }
        world.premultiply(new Quaternion().setFromUnitVectors(UP.clone().applyQuaternion(world), to));
        this.freeFingers.push({ bone: b, rest: b.quaternion.clone(), human: parent.clone().invert().multiply(world), finger, joint });
        parent.copy(world);
      }
    }
    const curl = new Quaternion();
    const fingerAxis = new Vector3(1, 0, 0);
    for (const [finger, joints] of BONES.fingers.right.entries()) {
      for (const [jointIndex, name] of joints.entries()) {
        const angle = finger === 0 ? 0.18 : [0.36, 0.55, 0.31][jointIndex];
        bones.get(name)?.quaternion.multiply(curl.setFromAxisAngle(fingerAxis, angle));
      }
    }
  }

  /**
   * Pose the body. `feet` are ankle targets (x, z, and `lift` above the ankle's rest height over the sand there) with
   * the foot's heading and pitch (+ toes down). `grip` gets the right shoulder joint in the walker's frame and returns
   * the carrying wrist's target in the world.
   */
  update(pose: BeachRunPose, feet: Readonly<Record<Side, BeachFootPlacement>>, grip: (shoulder: Vector3) => Vector3,
    heightAt?: (x: number, z: number) => number, planted: Readonly<Record<Side, boolean>> = { left: true, right: true }): void {
    // The bones' parents must be where the walker is this frame (they are read to place the hips and the limbs).
    this.avatar.updateWorldMatrix(true, true);
    this.avatar.getWorldQuaternion(this.rotation);
    this.avatar.getWorldPosition(this.origin);
    this.forward.copy(FORWARD).applyQuaternion(this.rotation);

    // Trunk: the pelvis takes part of the lean and roll, the spine the rest; the chest turns against the pelvis. Moving,
    // the lean is the trunk line's angle, so the turn that reaches it depends on the body's rest spine.
    const lean = pose.trunkLine > 0 ? pose.lean + (this.leanForLine(pose.lean) - pose.lean) * Math.min(1, pose.trunkLine) : pose.lean;
    this.pelvis.setFromAxisAngle(ACROSS, lean * PELVIS_LEAN)
      .premultiply(this.turn.setFromAxisAngle(FORWARD, -pose.roll * PELVIS_LEAN));
    // Walk round 4: the pelvis tilts in the frontal plane (the swing side's hip drops); the chest stays level.
    if (pose.ref > 0) this.pelvis.premultiply(this.turn.setFromAxisAngle(FORWARD, pose.pelvisDrop));
    this.pelvis.premultiply(this.turn.setFromAxisAngle(UP, -pose.pelvisYaw));
    // Walk round 8: the chest tilts on the pelvis (the board-side shoulder a little higher).
    const roll = pose.human.on > 0 ? pose.roll + pose.human.tilt * pose.human.on : pose.roll;
    this.trunk.setFromAxisAngle(ACROSS, lean)
      .premultiply(this.turn.setFromAxisAngle(FORWARD, -roll))
      .premultiply(this.turn.setFromAxisAngle(UP, -pose.pelvisYaw - pose.chestYaw));
    this.setWorld(this.hips, this.pelvis);
    for (const [index, bone] of this.spine.entries()) this.setWorld(bone, this.turn.copy(this.pelvis).slerp(this.trunk, SPINE_SHARE[index]));
    // The head holds level and looks where the walker is going; the neck takes half.
    const look = this.turn.setFromAxisAngle(UP, pose.headYaw);
    this.setWorld(this.neck, this.neckTurn.copy(this.trunk).slerp(look, 0.5));
    this.setWorld(this.head, look);

    // Hips: their offset, then as low as each leg needs to reach its ankle: a planted foot, or a swinging foot reaching
    // ahead to land (so the hips settle into the landing smoothly). A swinging foot behind (the heel kick) only
    // straightens its leg if it is out of reach.
    this.target.set(this.restHips.x + pose.hipSide, this.restHips.y + pose.hipHeight, this.restHips.z + pose.hipForward);
    this.avatar.localToWorld(this.target);
    this.hips.position.copy(this.hips.parent!.worldToLocal(this.end.copy(this.target)));
    this.hips.updateMatrixWorld(true);
    if (!(pose.ref > 0) || !pose.plan.on) this.planReady = false;
    if (pose.plan.on) this.steadyW += ((pose.plan.steady ? 1 : 0) - this.steadyW) * Math.min(1, Math.max(0, pose.dt) / STEADY_EASE);
    if (pose.ref > 0 && pose.plan.on) {
      // Walk round 5: the owner's height exactly in mid-stance, the planned bridge through a double support.
      const plan = pose.plan;
      const own = this.legHeight(plan.owner, pose, feet, heightAt);
      const dt = Math.max(1e-6, pose.dt);
      if (!this.planReady || !plan.bridge) {
        // Riding the owner: its speed and acceleration from the last three heights (a parabola through them), so the
        // bridge starts on the path the hips were on; the stepper's rates until three are known.
        const h = this.followed;
        if (this.planReady && h.n >= 2 && Math.abs(pose.dt - h.dt) < 1e-9) {
          this.planV = (3 * own - 4 * h.y1 + h.y2) / (2 * dt);
          this.planA = (own - 2 * h.y1 + h.y2) / (dt * dt);
          this.planJ = h.n >= 3 ? Math.max(-500, Math.min(500, (own - 3 * h.y1 + 3 * h.y2 - h.y3) / (dt * dt * dt))) : 0;
        } else {
          this.planJ = 0;
          this.planV = plan.vNow;
          this.planA = plan.aNow;
        }
        h.y3 = h.y2; h.y2 = h.y1; h.y1 = own; h.n = this.planReady ? Math.min(3, h.n + 1) : 1; h.dt = pose.dt;
        // Off the bridge onto the owner: the gap the bridge ended with (height, speed, acceleration) closes over
        // SETTLE_TIME on a quintic, rather than in a frame.
        const o = this.settle;
        if (this.planReady && this.wasBridge) {
          o.y = this.planY + this.planV * dt + this.planA * dt * dt / 2 - own;
          o.v = this.planV + this.planA * dt - (Number.isFinite(plan.vNow) ? plan.vNow : this.planV);
          o.a = this.planA - (Number.isFinite(plan.aNow) ? plan.aNow : this.planA);
          o.t = 0;
        }
        this.planY = own;
        this.planJerk = 0;
        if (o.t < SETTLE_TIME) {
          const g = settleGap(o.y, o.v, o.a, o.t, SETTLE_TIME);
          o.t += dt;
          this.planY = own + g.y;
          this.planV += g.v;
          this.planA += g.a;
          h.n = 0;
        }
        this.wasBridge = false;
      } else {
        this.followed.n = 0;
        this.settle.t = SETTLE_TIME;
        if (!this.wasBridge) {
          this.poly.length = 0;
          this.snap.c1.length = 0;
          // Walk round 6: a bridge entered at a steady walk follows the path of least snap to its end; one entered as
          // the walk starts, stops or changes pace keeps round 5's (its contact moves as the stride does).
          this.snapMode = WALK_SMOOTH_TUNING.planner === 1 && plan.steady;
        }
        this.wasBridge = true;
        // Re-planned every frame until the last FREEZE_TIME, then held (a short horizon would magnify any change).
        if (this.snapMode) {
          // Walk round 6: the path of least snap, its jerk continuous from the hips' own.
          // Re-planned every frame until the last FREEZE_TIME, then held.
          const keep = this.snap.c1.length > 0 && (plan.tauE < FREEZE_TIME || (plan.tauC > 0 && plan.tauC < WALK_SMOOTH_TUNING.contactHold));
          const next = keep ? evalSnap(this.snap, (this.polyT += dt))
            : snapBridge(this.planY, this.planV, this.planA, this.planJ, dt, own + plan.dE, plan.vE, plan.aE, plan.jE, plan.tauE, plan.tauC, own + plan.dC, this.snap, plan.vC);
          if (!keep) this.polyT = dt;
          this.held = keep;
          this.planY = next.y;
          this.planV = next.v;
          this.planA = next.a;
          this.planJ = next.j;
          this.planJerk = next.jerk;
        } else {
        const frozen = this.poly.length > 0 && plan.tauE < FREEZE_TIME;
        const next = frozen ? evalPoly(this.poly, (this.polyT += dt))
          : bridgeStep(this.planY, this.planV, this.planA, dt, own + plan.dE, plan.vE, plan.aE, plan.tauE, plan.tauC > WALK_SMOOTH_TUNING.waypointFrom ? plan.tauC : -1, own + plan.dC, plan.vC, this.poly);
        if (!frozen) this.polyT = dt;
        this.planY = next.y;
        this.planV = next.v;
        this.planA = next.a;
        this.planJerk = next.jerk;
        }
      }
      this.planReady = true;
      // A planted leg on its heel or flat cannot be straighter than CAP_SMOOTH's knee: the hips stay that much under it
      // (a soft cap, so it only bends the plan where the plan would overreach the leg).
      let posed = this.planY;
      for (const side of SIDES) {
        const weight = plan.planted[side];
        if (!(weight > 0) || feet[side].pitch > 0) continue;
        const cap = this.legHeight(side, pose, feet, heightAt, CAP_SMOOTH[0] * Math.PI / 180);
        posed -= weight * (posed - cap + softplus(cap - posed, CAP_SMOOTH[1]));
      }
      this.target.y += (posed - this.target.y) * Math.min(1, pose.ref);
      this.hips.position.copy(this.hips.parent!.worldToLocal(this.end.copy(this.target)));
      this.hips.updateMatrixWorld(true);
    } else if (pose.ref > 0) {
      // Walk round 4: the hips as high as the weighted legs' knee targets allow (a smooth minimum, so a leg that
      // starts to count does not move them in a jump), blended with `hipHeight` by `ref`.
      let sum = 0;
      let any = false;
      for (const side of SIDES) {
        const weight = pose.kneeWeight[side];
        if (!(weight > 0)) continue;
        const leg = this.legs[side];
        const foot = feet[side];
        leg.upper.bone.getWorldPosition(this.start);
        const ankleY = (heightAt?.(foot.x, foot.z) ?? this.origin.y) + leg.restEnd.y + foot.lift;
        const k = Math.max(KNEE_FLOOR, pose.kneeTarget[side]);
        const d2 = leg.upperLength ** 2 + leg.lowerLength ** 2 + 2 * leg.upperLength * leg.lowerLength * Math.cos(k);
        // A foot further out than the leg reaches at 45 deg (a landing pulled ahead as the walker speeds up) counts as
        // if at 45 deg: it would otherwise pull the hips down to the sand.
        const out = (this.start.x - foot.x) ** 2 + (this.start.z - foot.z) ** 2;
        const across = out - softplus(out - ACROSS_CAP * d2, 0.03 * d2);
        const height = this.target.y + ankleY + Math.sqrt(Math.max(0, d2 - across)) - this.start.y;
        // A leg coming in (or letting go) counts as if it needed the hips higher by up to HANDOVER, so its pull grows
        // with its weight instead of arriving at a tiny weight.
        sum += Math.exp(-(height + (1 - Math.min(1, weight)) * HANDOVER - this.target.y) / SOFT_MIN);
        any = true;
      }
      if (any && sum > 0) {
        const y = this.target.y - SOFT_MIN * Math.log(sum);
        this.target.y += (y - this.target.y) * Math.min(1, pose.ref);
        this.hips.position.copy(this.hips.parent!.worldToLocal(this.end.copy(this.target)));
        this.hips.updateMatrixWorld(true);
      }
    }
    if (pose.ref > 0) for (const side of SIDES) if (pose.pushSolve[side] > 0) this.push(side, pose, feet as Record<Side, BeachFootPlacement>, heightAt);
    let drop = 0;
    for (const side of SIDES) {
      const leg = this.legs[side];
      const foot = feet[side];
      leg.upper.bone.getWorldPosition(this.start);
      if (!planted[side] && (foot.x - this.start.x) * this.forward.x + (foot.z - this.start.z) * this.forward.z <= 0) continue;
      const ankleY = (heightAt?.(foot.x, foot.z) ?? this.origin.y) + leg.restEnd.y + foot.lift;
      // Walk round 4 lets the knee straighten to its floor (the reference's stance is nearly straight).
      let radius = (leg.upperLength + leg.lowerLength) * 0.995;
      if (pose.ref > 0) radius += (Math.sqrt(leg.upperLength ** 2 + leg.lowerLength ** 2 + 2 * leg.upperLength * leg.lowerLength * Math.cos(KNEE_FLOOR)) - radius) * Math.min(1, pose.ref);
      const dx = this.start.x - foot.x;
      const dz = this.start.z - foot.z;
      const highest = ankleY + Math.sqrt(Math.max(0, radius * radius - dx * dx - dz * dz));
      // Walk round 4: a swinging leg does not pull the hips down (its ankle is kept in reach instead, below), nor does
      // a pushing leg that has run out of reach behind (it leaves the sand next frame; holding it would drop the hips
      // to the sand).
      const free = !planted[side] || (pose.pushSolve[side] > 0 && dx * dx + dz * dz >= radius * radius * 0.98);
      drop = Math.max(drop, (this.start.y - highest) * (!free || !(pose.ref > 0) ? 1 : 1 - Math.min(1, pose.ref)));
    }
    // The hips come back up at a person's pace once a leg lets them go (round 3; round 2 let them rise in a frame).
    if (pose.plan.on) {
      // Walk round 5: the hips come back up on a critically damped spring rather than at a set pace (which stopped them
      // dead where the other leg caught them).
      const dt = Math.max(0, pose.dt);
      const was = this.hipDrop;
      if (drop >= was) this.hipDropRate = dt > 0 ? (drop - was) / dt : 0;
      else {
        const k = DROP_SETTLE;
        this.hipDropRate += (-k * k * (was - drop) - 2 * k * this.hipDropRate) * dt;
        drop = Math.max(drop, was + this.hipDropRate * dt);
        if (drop <= 0) this.hipDropRate = 0;
      }
    } else drop = Math.max(drop, this.hipDrop - HIP_RISE * Math.max(0, pose.dt));
    this.hipDrop = Math.max(0, drop);
    if (drop > 0) {
      this.target.y -= drop;
      this.hips.position.copy(this.hips.parent!.worldToLocal(this.end.copy(this.target)));
      this.hips.updateMatrixWorld(true);
    }

    if (pose.ref > 0) for (const side of SIDES) if (!planted[side]) this.reach(side, pose, feet as Record<Side, BeachFootPlacement>, heightAt);
    for (const side of SIDES) {
      const leg = this.legs[side];
      const foot = feet[side];
      this.target.set(foot.x, (heightAt?.(foot.x, foot.z) ?? this.origin.y) + leg.restEnd.y + foot.lift, foot.z);
      if (pose.sand) this.target.y += pose.sand[side];
      // Knees bend forward along the foot's heading.
      // (Walk round 9: they follow only a share of the foot's turn out.)
      const knee = foot.heading - (pose.human.on > 0 ? pose.human.toeOut[side] * pose.human.on * (1 - WALK_HUMAN_TUNING.kneeOut) : 0);
      this.pole.set(Math.sin(knee), 0, Math.cos(knee));
      this.solve(leg, this.target, this.pole);
      // On a slope the sole lies along the sand (toes up going uphill), not level (round 3).
      const sx = Math.sin(foot.heading) * SOLE_SPAN;
      const sz = Math.cos(foot.heading) * SOLE_SPAN;
      const slope = heightAt ? Math.atan((heightAt(foot.x + sx, foot.z + sz) - heightAt(foot.x - sx, foot.z - sz)) / (2 * SOLE_SPAN)) : 0;
      leg.end.quaternion.copy(leg.end.parent!.getWorldQuaternion(this.parent).invert())
        .multiply(this.footYaw.setFromAxisAngle(UP, foot.heading)).multiply(this.footPitch.setFromAxisAngle(ACROSS, foot.pitch - slope))
        .multiply(leg.restEndRotation);
      if (pose.human.on > 0 || this.toesBent) this.bendToes(side, pose, planted[side], foot.pitch);
      leg.end.updateMatrixWorld(true);
    }
    this.toesBent = pose.human.on > 0;

    for (const side of SIDES) this.avatar.worldToLocal(this.legs[side].upper.bone.getWorldPosition(this.hipJoints[side]));

    // The free arm: its swing and elbow, as directions in the walker's frame (the hand a little toward the midline).
    const free = this.arms.left;
    const a = pose.armSwing;
    const e = pose.elbow;
    this.upperDir.set(0.1, -Math.cos(a), Math.sin(a)).normalize();
    this.lowerDir.set(-0.12 * Math.sin(e), -Math.cos(a + e), Math.sin(a + e)).normalize();
    if (pose.human.on > 0) {
      // Walk round 8: the upper arm held out from the body, the forearm leaning in as it comes ahead.
      const { on, out, across } = pose.human;
      const side = (direction: Vector3, angle: number, swing: number) => direction.lerp(this.direction.set(Math.sin(angle), -Math.cos(angle) * Math.cos(swing), Math.cos(angle) * Math.sin(swing)), on).normalize();
      side(this.upperDir, out, a);
      side(this.lowerDir, -across, a + e);
    }
    this.upperDir.applyQuaternion(this.rotation);
    this.lowerDir.applyQuaternion(this.rotation);
    orientBone(free.upper.bone, free.upper.axis, free.upper.hint, this.upperDir, this.forward);
    orientBone(free.lower.bone, free.lower.axis, free.lower.hint, this.lowerDir, this.forward);
    if (pose.human.on > 0 || this.handTurned) this.turnFreeHand(pose.human);
    // Its fingers: relaxed walking, loosely cupped running (each joint curls about its own X, as the carrying hand's).
    const h = Math.max(0, Math.min(1, pose.handRun));
    const own = pose.human.on * (1 - h);
    for (const f of this.freeFingers) {
      const angle = ROUND3_TUNING.fingerCurl * (f.finger === 0 ? THUMB_WALK[f.joint] + (THUMB_RUN[f.joint] - THUMB_WALK[f.joint]) * h
        : FINGER_WALK[f.joint] + (FINGER_RUN[f.joint] - FINGER_WALK[f.joint]) * h);
      f.bone.quaternion.copy(f.rest).multiply(this.turn.setFromAxisAngle(ACROSS, angle));
      if (own > 0) f.bone.quaternion.slerp(f.human, own);
    }

    // The carrying arm: IK to the board's grip, the elbow out and back.
    const right = this.arms.right;
    right.upper.bone.getWorldPosition(this.start);
    this.avatar.updateMatrixWorld(true);
    const wrist = grip(this.avatar.worldToLocal(this.shoulder.copy(this.start)));
    this.pole.set(-1, 0, -0.22).applyQuaternion(this.rotation);
    this.solve(right, wrist, this.pole);
    orientBone(this.gripHand.bone, this.gripHand.axis, this.gripHand.hint, pose.gripDirection, this.forward);
  }

  private toesBent = false;
  /**
   * Walk round 9: the toes of a foot whose heel is up stay on the sand: they bend back by as much as the foot is drawn
   * pitched (along a slope, as the flat foot lies), up to a soft limit. Off the sand, and as the heel lands, they go where
   * `human` has them, from the bend and the speed they had. At `on` 0 the bone is at rest, as every other walk leaves it.
   */
  private bendToes(side: Side, { human, dt }: BeachRunPose, planted: boolean, pitch: number): void {
    const toe = this.toes[side];
    if (!(human.on > 0)) {
      toe.bone.quaternion.copy(toe.rest);
      toe.sand = toe.rate = toe.x = toe.v = toe.aim = 0;
      return;
    }
    const { toeMost, toeSoft, toeTau } = WALK_HUMAN_TUNING;
    if (planted) {
      const sand = pitch > 0 ? toeMost - softplus(toeMost - pitch, toeSoft) : 0;
      toe.rate = dt > 0 ? (sand - toe.sand) / dt : 0;
      toe.sand = sand;
    } else if (toe.sand !== 0) {
      toe.x += toe.sand;
      toe.v += toe.rate;
      toe.sand = toe.rate = 0;
      // They let go from where they were going, not in a jerk.
      toe.aim = toe.x + toe.v * toeTau;
    }
    // Critically damped behind an aim that eases to its place itself (each exact for a target that holds over the frame).
    const e = Math.exp(-dt / toeTau);
    const to = planted ? 0 : human.toes[side];
    toe.aim = to + (toe.aim - to) * e;
    const gap = toe.x - toe.aim;
    const c = toe.v + gap / toeTau;
    toe.x = toe.aim + (gap + c * dt) * e;
    toe.v = (toe.v - c * dt / toeTau) * e;
    toe.bone.quaternion.copy(toe.before).multiply(this.turn.setFromAxisAngle(ACROSS, -(toe.sand + toe.x) * human.on)).multiply(toe.after);
  }

  private handTurned = false;
  /**
   * Walk round 8: turn the free palm to where it should face (`palm`, from facing the body toward facing back, about the
   * forearm), the forearm taking its share of the turn and the hand the rest, and bend the hand by `hand` in the swing's
   * plane. At `on` 0 it is the hand at rest on its forearm, as every other walk leaves it.
   */
  private turnFreeHand(human: HumanPose): void {
    const { bone: hand, rest, palm } = this.freeHand;
    const fore = this.arms.left.lower.bone;
    const along = this.lowerDir;
    fore.getWorldQuaternion(this.world);
    const square = (v: Vector3) => v.addScaledVector(along, -v.dot(along)).normalize();
    // Where the palm faces with the hand at rest, and where it should: from toward the body (the walker's right) round
    // toward its back, both square to the forearm.
    const faces = square(this.start.copy(palm).applyQuaternion(this.neckTurn.copy(this.world).multiply(rest)));
    const inward = square(this.mid.set(-1, 0, 0).applyQuaternion(this.rotation));
    const back = square(this.end.copy(this.forward).negate());
    const facing = inward.multiplyScalar(Math.cos(human.palm)).addScaledVector(back, Math.sin(human.palm));
    square(facing);
    const turn = Math.atan2(this.pole.crossVectors(faces, facing).dot(along), faces.dot(facing)) * human.on;
    // The hand's place in the world: the whole turn about the forearm, then its bend about the walker's side axis
    // (turning about its left axis takes a hanging hand back, so ahead is the other way).
    this.neckTurn.premultiply(this.turn.setFromAxisAngle(along, turn));
    this.neckTurn.premultiply(this.turn.setFromAxisAngle(this.pole.set(1, 0, 0).applyQuaternion(this.rotation), -human.hand * human.on));
    this.world.premultiply(this.turn.setFromAxisAngle(along, turn * WALK_HUMAN_TUNING.forearmShare));
    fore.quaternion.copy(fore.parent!.getWorldQuaternion(this.parent).invert().multiply(this.world)).normalize();
    if (human.on > 0) hand.quaternion.copy(this.parent.copy(this.world).invert().multiply(this.neckTurn)).normalize();
    else hand.quaternion.copy(rest);
    this.handTurned = human.on > 0;
    fore.updateMatrixWorld(true);
  }

  /**
   * Walk round 5: the root's height (world) at which `side`'s hip joint is as far from its ankle as the leg at its knee
   * target reaches (round 4's rule for one leg, with the same cap on a foot far out).
   */
  private legHeight(side: Side, pose: BeachRunPose, feet: Readonly<Record<Side, BeachFootPlacement>>, heightAt?: (x: number, z: number) => number, knee?: number): number {
    const leg = this.legs[side];
    const foot = feet[side];
    leg.upper.bone.getWorldPosition(this.start);
    const ankleY = (heightAt?.(foot.x, foot.z) ?? this.origin.y) + leg.restEnd.y + foot.lift;
    const k = knee ?? Math.max(KNEE_FLOOR, pose.kneeTarget[side]);
    const d2 = leg.upperLength ** 2 + leg.lowerLength ** 2 + 2 * leg.upperLength * leg.lowerLength * Math.cos(k);
    const out = (this.start.x - foot.x) ** 2 + (this.start.z - foot.z) ** 2;
    const across = out - softplus(out - ACROSS_CAP * d2, 0.03 * d2);
    return this.target.y + ankleY + Math.sqrt(Math.max(0, d2 - across)) - this.start.y;
  }

  /**
   * Walk round 4: a foot rolling on its ball rolls further up if its knee would be straighter than its target (the hips
   * are the other leg's), weighted by `pushSolve`. The ball stays where it is; the foot is written back.
   */
  private push(side: Side, pose: BeachRunPose, feet: Record<Side, BeachFootPlacement>, heightAt?: (x: number, z: number) => number): void {
    const foot = feet[side];
    if (foot.pitch < 0) return;
    const leg = this.legs[side];
    // (Walk round 9: `human` rolls about the toes' joint, `hinge` over the sand, so the bent toes neither sink nor slide.)
    const h = pose.human.hinge[side];
    const a = this.ankleHeight - h;
    const b = this.ballForward;
    const fx = Math.sin(foot.heading);
    const fz = Math.cos(foot.heading);
    const reachOut = b * Math.cos(foot.pitch) - a * Math.sin(foot.pitch);
    const ballX = foot.x + fx * reachOut;
    const ballZ = foot.z + fz * reachOut;
    const ground = heightAt?.(foot.x, foot.z) ?? this.origin.y;
    leg.upper.bone.getWorldPosition(this.start);
    const k = Math.max(KNEE_FLOOR, pose.kneeTarget[side]);
    const want = Math.sqrt(leg.upperLength ** 2 + leg.lowerLength ** 2 + 2 * leg.upperLength * leg.lowerLength * Math.cos(k));
    const distance = (q: number) => {
      const back = -b * Math.cos(q) + a * Math.sin(q);
      const x = ballX + fx * back;
      const z = ballZ + fz * back;
      const y = ground + h + b * Math.sin(q) + a * Math.cos(q);
      return Math.hypot(this.start.x - x, this.start.y - y, this.start.z - z);
    };
    // The distance falls as the foot rolls up (the ankle comes up and forward toward the hip): bisect for the pitch
    // that bends the knee to its floor, and roll up that far only when the walker's own pitch would leave the knee
    // straighter (a soft maximum, so the foot's speed stays continuous).
    let lo = 0;
    let hi = 1.6;
    if (distance(hi) > want) lo = hi;
    else if (distance(lo) < want) hi = lo;
    else for (let i = 0; i < 24; i += 1) { const mid = (lo + hi) / 2; if (distance(mid) > want) lo = mid; else hi = mid; }
    // Never past about 66 deg, reached softly (a hard stop would jolt the foot at toe-off).
    const needed = PUSH_MAX - softplus(PUSH_MAX - (lo + hi) / 2, 0.06);
    const q = foot.pitch + Math.min(1, pose.pushSolve[side]) * Math.min(1, pose.ref) * softplus(needed - foot.pitch, 0.03);
    const back = -b * Math.cos(q) + a * Math.sin(q);
    foot.x = ballX + fx * back;
    foot.z = ballZ + fz * back;
    foot.lift = b * Math.sin(q) + a * Math.cos(q) - a; // (from the hinge, at rest and turned: its height cancels)
    foot.pitch = q;
  }

  /**
   * Walk round 4: a swinging foot is kept within the leg's reach (a smooth limit from a 10 deg knee to a 3 deg one,
   * so the knee never snaps straight), and written back, so it lands where it is drawn.
   */
  private reach(side: Side, pose: BeachRunPose, feet: Record<Side, BeachFootPlacement>, heightAt?: (x: number, z: number) => number): void {
    const leg = this.legs[side];
    const foot = feet[side];
    leg.upper.bone.getWorldPosition(this.start);
    const ground = heightAt?.(foot.x, foot.z) ?? this.origin.y;
    this.direction.set(foot.x, ground + leg.restEnd.y + foot.lift, foot.z).sub(this.start);
    const distance = this.direction.length();
    const length = (k: number) => Math.sqrt(leg.upperLength ** 2 + leg.lowerLength ** 2 + 2 * leg.upperLength * leg.lowerLength * Math.cos(k));
    // Walk round 5 keeps the landing knee off the straight (its plan lands it at the contact knee).
    // (Walk round 6: at a steady walk from REACH_SMOOTH's knees; starting, stopping or changing pace from round 5's,
    // eased between them.)
    const w = this.steadyW;
    const soft = length((pose.plan.on ? REACH_UNSTEADY[0] + (REACH_SMOOTH[0] - REACH_UNSTEADY[0]) * w : 10) * Math.PI / 180);
    const most = length((pose.plan.on ? REACH_UNSTEADY[1] + (REACH_SMOOTH[1] - REACH_UNSTEADY[1]) * w : 3) * Math.PI / 180);
    if (!(distance > soft)) return;
    const limited = soft + (most - soft) * Math.tanh((distance - soft) / (most - soft));
    const kept = distance + (limited - distance) * Math.min(1, pose.ref);
    this.direction.multiplyScalar(kept / distance).add(this.start);
    foot.x = this.direction.x;
    foot.z = this.direction.z;
    foot.lift = this.direction.y - (heightAt?.(foot.x, foot.z) ?? this.origin.y) - leg.restEnd.y;
  }

  /** The hips-to-neck line's angle from vertical (+ forward) when the trunk is turned forward by `lean`, rad. */
  trunkAngle(lean: number): number {
    let y = 0;
    let z = 0;
    for (const [i, segment] of this.trunkSegments.entries()) {
      const a = lean * SEGMENT_SHARE[i];
      const c = Math.cos(a);
      const s = Math.sin(a);
      y += segment.y * c - segment.z * s;
      z += segment.y * s + segment.z * c;
    }
    return Math.atan2(z, y);
  }

  /** The trunk turn that puts the hips-to-neck line at `line` from vertical (a few Newton steps), rad. */
  leanForLine(line: number): number {
    let lean = (line - this.restTrunkLean) / 0.78;
    for (let i = 0; i < 3; i += 1) {
      const f = this.trunkAngle(lean) - line;
      const slope = (this.trunkAngle(lean + 1e-3) - this.trunkAngle(lean - 1e-3)) / 2e-3;
      lean -= f / slope;
    }
    return lean;
  }

  private solve(limb: Limb, target: Vector3, pole: Vector3): void {
    limb.upper.bone.getWorldPosition(this.start);
    solveTwoBone(this.start, limb.upperLength, limb.lowerLength, target, pole, this.mid, this.end);
    orientBone(limb.upper.bone, limb.upper.axis, limb.upper.hint, this.direction.subVectors(this.mid, this.start), this.forward);
    orientBone(limb.lower.bone, limb.lower.axis, limb.lower.hint, this.direction.subVectors(this.end, this.mid), this.forward);
  }

  /** Give a bone the walker-frame rotation `turn` applied to its rest orientation. */
  private setWorld(bone: Bone, turn: Quaternion): void {
    this.world.copy(this.rotation).multiply(turn).multiply(this.restRel.get(bone)!);
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.parent).invert().multiply(this.world)).normalize();
    bone.updateMatrixWorld(true);
  }
}

/** Walk round 5: how long the hips take to close the gap the bridge ends with (s). */
const SETTLE_TIME = 0.1;
/** Walk round 5: the bridge is no longer re-planned this close to its end (s). */
export const FREEZE_TIME = 0.05;
/** Walk round 5: the straightest knee (deg) a planted leg on its heel or flat is posed at, and the soft cap's width (m). */
export const CAP_SMOOTH = [4, 0.004];

/**
 * Walk round 5: a gap of height `y`, speed `v` and acceleration `a` at time 0 closing to nothing by `T` on a quintic;
 * its value, speed and acceleration at `t`.
 */
export function settleGap(y: number, v: number, a: number, t: number, T: number): { y: number; v: number; a: number } {
  if (t >= T) return { y: 0, v: 0, a: 0 };
  // p(t) = y + v t + a/2 t^2 + c3 t^3 + c4 t^4 + c5 t^5 with p, p', p'' zero at T.
  const T2 = T * T;
  const c3 = -(20 * y + 12 * v * T + 3 * a * T2) / (2 * T2 * T);
  const c4 = (30 * y + 16 * v * T + 3 * a * T2) / (2 * T2 * T2);
  const c5 = -(12 * y + 6 * v * T + a * T2) / (2 * T2 * T2 * T);
  return {
    y: y + v * t + a / 2 * t * t + c3 * t ** 3 + c4 * t ** 4 + c5 * t ** 5,
    v: v + a * t + 3 * c3 * t * t + 4 * c4 * t ** 3 + 5 * c5 * t ** 4,
    a: a + 6 * c3 * t + 12 * c4 * t * t + 20 * c5 * t ** 3,
  };
}

/**
 * Walk round 5: one frame along the hips' bridge. The polynomial in time starts at the last frame (`dt` ago) with height
 * `y`, speed `v` and acceleration `a`, ends `tauE` s from now at `yE`, `vE`, `aE`, and passes through `yC` at `tauC`
 * with speed `vC` if that is ahead (degree 7; degree 5 without it). Returns the height, speed and acceleration now and
 * the polynomial's largest jerk over its span. A span shorter than half a frame lands on the end.
 */
export function bridgeStep(y: number, v: number, a: number, dt: number, yE: number, vE: number, aE: number, tauE: number, tauC: number, yC: number, vC = NaN,
  out: number[] = []): { y: number; v: number; a: number; jerk: number } {
  const T = tauE + dt;
  if (!(tauE > dt * 0.5)) { out.length = 0; return { y: yE, v: vE, a: aE, jerk: 0 }; }
  const waypoint = tauC > dt * 0.5 && tauC < tauE - dt * 0.5;
  const withRate = waypoint && Number.isFinite(vC);
  const n = 3 + (waypoint ? 1 : 0) + (withRate ? 1 : 0);
  const c = new Array<number>(3 + n).fill(0);
  c[0] = y; c[1] = v; c[2] = a / 2;
  const pow = (x: number, k: number) => (k < 0 ? 0 : x ** k);
  // d-th derivative of x^k, and of the known part (c0..c2).
  const term = (x: number, k: number, d: number) => { let f = 1; for (let j = 0; j < d; j += 1) f *= k - j; return f * pow(x, k - d); };
  const known = (x: number, d: number) => term(x, 0, d) * c[0] + term(x, 1, d) * c[1] + term(x, 2, d) * c[2];
  const m: number[][] = [];
  const row = (x: number, d: number, value: number) => m.push([...Array.from({ length: n }, (_, i) => term(x, i + 3, d)), value - known(x, d)]);
  row(T, 0, yE);
  row(T, 1, vE);
  row(T, 2, aE);
  if (waypoint) row(tauC + dt, 0, yC);
  if (withRate) row(tauC + dt, 1, vC);
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let r = col + 1; r < n; r += 1) if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    for (let r = col + 1; r < n; r += 1) {
      const f = m[r][col] / m[col][col];
      for (let k = col; k <= n; k += 1) m[r][k] -= f * m[col][k];
    }
  }
  for (let r = n - 1; r >= 0; r -= 1) {
    let sum = m[r][n];
    for (let k = r + 1; k < n; k += 1) sum -= m[r][k] * c[k + 3];
    c[r + 3] = sum / m[r][r];
  }
  const p = (x: number, d: number) => { let out = 0; for (let k = 0; k < c.length; k += 1) out += c[k] * term(x, k, d); return out; };
  let jerk = 0;
  for (let i = 0; i <= 16; i += 1) jerk = Math.max(jerk, Math.abs(p(T * i / 16, 3)));
  out.length = 0;
  out.push(...c);
  return { y: p(dt, 0), v: p(dt, 1), a: p(dt, 2), jerk };
}

/** Walk round 5: a polynomial's (coefficients `c`) height, speed and acceleration at `x`, and its jerk there. */
export function evalPoly(c: readonly number[], x: number): { y: number; v: number; a: number; jerk: number } {
  let y = 0; let v = 0; let a = 0; let j = 0;
  for (let k = 0; k < c.length; k += 1) {
    y += c[k] * x ** k;
    if (k >= 1) v += k * c[k] * x ** (k - 1);
    if (k >= 2) a += k * (k - 1) * c[k] * x ** (k - 2);
    if (k >= 3) j += k * (k - 1) * (k - 2) * c[k] * x ** (k - 3);
  }
  return { y, v, a, jerk: Math.abs(j) };
}

/**
 * Walk round 6: one frame along the hips' bridge as the path of least snap (the fourth derivative squared, summed over
 * the span). It starts at the last frame (`dt` ago) with height `y`, speed `v`, acceleration `a` and jerk `j`, ends
 * `tauE` s from now at `yE`, `vE`, `aE`, `jE`, and passes through `yC` at `tauC` if that is ahead (two septics joined
 * with their first six derivatives continuous; one septic without it). So the hips' jerk is continuous at both ends
 * and through the contact, and re-planning from the state it reaches gives back the same path. Returns the state now
 * and the plan's largest jerk.
 */
export function snapBridge(y: number, v: number, a: number, j: number, dt: number, yE: number, vE: number, aE: number, jE: number, tauE: number, tauC: number, yC: number,
  out?: SnapPlan, vC = NaN): { y: number; v: number; a: number; j: number; jerk: number } {
  const T = tauE + dt;
  if (out) out.c1.length = 0;
  if (!(tauE > dt * 0.5)) return { y: yE, v: vE, a: aE, j: jE, jerk: 0 };
  const waypoint = tauC > dt * 0.5 && tauC < tauE - dt * 0.5;
  const t1 = waypoint ? tauC + dt : T;
  const term = (x: number, k: number, d: number) => { if (k < d) return 0; let f = 1; for (let i = 0; i < d; i += 1) f *= k - i; return f * x ** (k - d); };
  const head = [y, v, a / 2, j / 6];
  // Unknowns: the first septic's a4..a7, then (with a waypoint) the second's b1..b7 (b0 = yC), or b1..b8 with the
  // waypoint's speed set too (then b1 = vC, and the derivatives from the second on are continuous there).
  const rate = waypoint && Number.isFinite(vC);
  const ks2 = rate ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7];
  const n = waypoint ? 4 + ks2.length : 4;
  const m: number[][] = [];
  const known1 = (x: number, d: number) => head.reduce((s, c, k) => s + c * term(x, k, d), 0);
  const ends = [yE, vE, aE, jE];
  if (!waypoint) {
    for (let d = 0; d < 4; d += 1) m.push([...[4, 5, 6, 7].map((k) => term(T, k, d)), ends[d] - known1(T, d)]);
  } else {
    const S = T - t1;
    const r = (cols1: number[], cols2: number[], value: number) => m.push([...cols1, ...cols2, value]);
    const none = ks2.map(() => 0);
    // Through the waypoint.
    r([4, 5, 6, 7].map((k) => term(t1, k, 0)), none, yC - known1(t1, 0));
    if (rate) {
      r([4, 5, 6, 7].map((k) => term(t1, k, 1)), none, vC - known1(t1, 1));
      r([0, 0, 0, 0], ks2.map((k) => term(0, k, 1)), vC);
    }
    // Continuous in its derivatives there: seg1^(d)(t1) - seg2^(d)(0) = 0.
    for (let d = rate ? 2 : 1; d <= 6; d += 1) r([4, 5, 6, 7].map((k) => term(t1, k, d)), ks2.map((k) => -term(0, k, d)), -known1(t1, d));
    // The end.
    for (let d = 0; d < 4; d += 1) r([0, 0, 0, 0], ks2.map((k) => term(S, k, d)), ends[d] - yC * term(S, 0, d));
  }
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let r = col + 1; r < n; r += 1) if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    for (let r = col + 1; r < n; r += 1) {
      const f = m[r][col] / m[col][col];
      for (let k = col; k <= n; k += 1) m[r][k] -= f * m[col][k];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r -= 1) {
    let sum = m[r][n];
    for (let k = r + 1; k < n; k += 1) sum -= m[r][k] * x[k];
    x[r] = sum / m[r][r];
  }
  const c1 = [...head, ...x.slice(0, 4)];
  const c2 = waypoint ? [yC, ...x.slice(4)] : [];
  if (out) { out.c1.push(...c1); out.c2.length = 0; out.c2.push(...c2); out.t1 = t1; out.T = T; }
  const p = (t: number, d: number) => (t <= t1 || !waypoint ? c1.reduce((s, c, k) => s + c * term(t, k, d), 0) : c2.reduce((s, c, k) => s + c * term(t - t1, k, d), 0));
  let jerk = 0;
  for (let i = 0; i <= 24; i += 1) jerk = Math.max(jerk, Math.abs(p(T * i / 24, 3)));
  return { y: p(dt, 0), v: p(dt, 1), a: p(dt, 2), j: p(dt, 3), jerk };
}

/** Walk round 6: a planned bridge kept for its last frames (the first septic up to `t1`, then the second). */
export interface SnapPlan { c1: number[]; c2: number[]; t1: number; T: number }

/** Walk round 6: a kept bridge's height, speed, acceleration and jerk at `t` (s from its start). */
export function evalSnap(plan: SnapPlan, t: number): { y: number; v: number; a: number; j: number; jerk: number } {
  const second = plan.c2.length > 0 && t > plan.t1;
  const c = second ? plan.c2 : plan.c1;
  const x = second ? t - plan.t1 : t;
  const r = [0, 0, 0, 0];
  for (let k = 0; k < c.length; k += 1) {
    for (let d = 0; d < 4; d += 1) {
      if (k < d) continue;
      let f = 1;
      for (let i = 0; i < d; i += 1) f *= k - i;
      r[d] += c[k] * f * x ** (k - d);
    }
  }
  return { y: r[0], v: r[1], a: r[2], j: r[3], jerk: Math.abs(r[3]) };
}
