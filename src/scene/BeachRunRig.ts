import { Quaternion, Vector3, type Bone, type Object3D } from 'three';
import { BONES, MIDDLE_FINGER, type Side } from './rig/humanoidBones';
import { orientBone } from './rig/orientBone';
import { solveTwoBone } from './rig/twoBoneIk';
import type { BeachFootPlacement } from './BeachWalkRig';
import { ROUND3_TUNING } from './beachRunGait';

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
}

export function createRunPose(): BeachRunPose {
  return { hipSide: 0, hipHeight: 0, hipForward: 0, pelvisYaw: 0, lean: 0, roll: 0, chestYaw: 0, headYaw: 0, armSwing: 0, elbow: 0.35, trunkLine: 0, handRun: 0, gripDirection: new Vector3(1, 0, 0), dt: 1 / 60,
    ref: 0, kneeTarget: { left: 0, right: 0 }, kneeWeight: { left: 0, right: 0 }, pushSolve: { left: 0, right: 0 }, pelvisDrop: 0 };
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
/** Walk round 4: the smooth minimum's width over the legs' hip heights, m, and the straightest knee the hips allow, rad. */
const SOFT_MIN = 0.015;
/** Walk round 4: how much higher than it needs a leg with no weight counts in the hips' smooth minimum, m. */
const HANDOVER = 0.1;
const KNEE_FLOOR = 2.5 * Math.PI / 180;
/** Walk round 4: the steepest a pushing foot rolls up on its ball, rad. */
/** Walk round 4: the furthest a leg counts its foot out for the hips (the squared share of its reach, 45 deg). */
const ACROSS_CAP = 0.5;
const PUSH_MAX = 66 * Math.PI / 180;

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
  private readonly freeFingers: { bone: Bone; rest: Quaternion; finger: number; joint: number }[] = [];
  /** Each foot's ankle at rest above the sand, its ball (from the ankle: forward, down) and heel, m. */
  readonly ankleHeight: number;
  readonly ballForward: number;
  readonly heelBack = 0.055;
  readonly legLength: number;
  readonly hipHeightRest: number;
  /** Walk round 4: each hip joint in the walker's frame from its root (X its left, Y up, Z forward), as last posed. */
  readonly hipJoints: Record<Side, Vector3>;
  readonly thighLength: number;
  readonly shinLength: number;
  private hipDrop = 0;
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
    for (const [finger, joints] of BONES.fingers.left.entries()) {
      for (const [joint, name] of joints.entries()) {
        const b = bones.get(name);
        if (b) this.freeFingers.push({ bone: b, rest: b.quaternion.clone(), finger, joint });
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
    this.trunk.setFromAxisAngle(ACROSS, lean)
      .premultiply(this.turn.setFromAxisAngle(FORWARD, -pose.roll))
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
    if (pose.ref > 0) {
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
    drop = Math.max(drop, this.hipDrop - HIP_RISE * Math.max(0, pose.dt));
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
      // Knees bend forward along the foot's heading.
      this.pole.set(Math.sin(foot.heading), 0, Math.cos(foot.heading));
      this.solve(leg, this.target, this.pole);
      // On a slope the sole lies along the sand (toes up going uphill), not level (round 3).
      const sx = Math.sin(foot.heading) * SOLE_SPAN;
      const sz = Math.cos(foot.heading) * SOLE_SPAN;
      const slope = heightAt ? Math.atan((heightAt(foot.x + sx, foot.z + sz) - heightAt(foot.x - sx, foot.z - sz)) / (2 * SOLE_SPAN)) : 0;
      leg.end.quaternion.copy(leg.end.parent!.getWorldQuaternion(this.parent).invert())
        .multiply(this.footYaw.setFromAxisAngle(UP, foot.heading)).multiply(this.footPitch.setFromAxisAngle(ACROSS, foot.pitch - slope))
        .multiply(leg.restEndRotation);
      leg.end.updateMatrixWorld(true);
    }

    for (const side of SIDES) this.avatar.worldToLocal(this.legs[side].upper.bone.getWorldPosition(this.hipJoints[side]));

    // The free arm: its swing and elbow, as directions in the walker's frame (the hand a little toward the midline).
    const free = this.arms.left;
    const a = pose.armSwing;
    const e = pose.elbow;
    this.upperDir.set(0.1, -Math.cos(a), Math.sin(a)).normalize().applyQuaternion(this.rotation);
    this.lowerDir.set(-0.12 * Math.sin(e), -Math.cos(a + e), Math.sin(a + e)).normalize().applyQuaternion(this.rotation);
    orientBone(free.upper.bone, free.upper.axis, free.upper.hint, this.upperDir, this.forward);
    orientBone(free.lower.bone, free.lower.axis, free.lower.hint, this.lowerDir, this.forward);
    // Its fingers: relaxed walking, loosely cupped running (each joint curls about its own X, as the carrying hand's).
    const h = Math.max(0, Math.min(1, pose.handRun));
    for (const f of this.freeFingers) {
      const angle = ROUND3_TUNING.fingerCurl * (f.finger === 0 ? THUMB_WALK[f.joint] + (THUMB_RUN[f.joint] - THUMB_WALK[f.joint]) * h
        : FINGER_WALK[f.joint] + (FINGER_RUN[f.joint] - FINGER_WALK[f.joint]) * h);
      f.bone.quaternion.copy(f.rest).multiply(this.turn.setFromAxisAngle(ACROSS, angle));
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

  /**
   * Walk round 4: a foot rolling on its ball rolls further up if its knee would be straighter than its target (the hips
   * are the other leg's), weighted by `pushSolve`. The ball stays where it is; the foot is written back.
   */
  private push(side: Side, pose: BeachRunPose, feet: Record<Side, BeachFootPlacement>, heightAt?: (x: number, z: number) => number): void {
    const foot = feet[side];
    if (foot.pitch < 0) return;
    const leg = this.legs[side];
    const a = this.ankleHeight;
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
      const y = ground + b * Math.sin(q) + a * Math.cos(q);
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
    foot.lift = b * Math.sin(q) + a * Math.cos(q) - a;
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
    const soft = length(10 * Math.PI / 180);
    const most = length(3 * Math.PI / 180);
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
