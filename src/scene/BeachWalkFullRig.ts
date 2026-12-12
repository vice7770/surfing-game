import { Quaternion, Vector3, type Bone, type Object3D } from 'three';
import { BONES, MIDDLE_FINGER, type Side } from './rig/humanoidBones';
import { orientBone } from './rig/orientBone';
import { solveTwoBone } from './rig/twoBoneIk';
import type { BeachFootPlacement } from './BeachWalkRig';
import { CARRY_TWIST, LEFT_LEG_SHIFT, createWalkMapSample, sampleWalkMap, walkMapMean, type WalkMapChannel, type WalkMapSample } from './beachWalkMap';

const SIDES = ['left', 'right'] as const;
/** A segment's direction from its mapped pitch (forward) and roll (to the left) off straight down. */
const hanging = (out: Vector3, pitch: number, roll: number) => out.set(Math.tan(roll), -1, Math.tan(pitch)).normalize();
const FORWARD = new Vector3(0, 0, 1);
const UP = new Vector3(0, 1, 0);
const ACROSS = new Vector3(1, 0, 0);
const SPINE_SHARE = [1 / 3, 2 / 3, 1] as const;
/** Channels that belong to carrying the board, not to the stride: they hold while standing. */
const CARRY_MEANS: readonly WalkMapChannel[] = ['trunkRoll'];

interface Joint {
  bone: Bone;
  axis: Vector3;
  hint: Vector3;
}

interface Limb {
  upper: Joint;
  lower: Joint;
  end: Bone;
  upperLength: number;
  lowerLength: number;
  restEnd: Vector3;
  restEndRotation: Quaternion;
  hipOffset: Vector3;
}

export interface BeachFullPose {
  /** Gait phase, 0 = left heel strike. */
  phase: number;
  /** How much of the videos' swing plays (speed), 0..1. */
  amplitude: number;
  /** 0 standing, 1 walking: blends the stride's standing offsets in. */
  blend: number;
  headYaw: number;
  gripDirection: Vector3;
  /** The foot whose swing follows the mapped leg (its ankle's height comes from the hips, not from the ground). */
  following?: Side;
  /** The following foot while its toes are still down (before the videos' toe-off): it rolls over its ball. */
  rolling?: Side;
  /** false: the legs take the mapped angles alone, with no contact layer (for the round-trip check). */
  contact?: boolean;
}

/** One frame's mapped targets and what the contact layer did to them, for measuring. */
export interface BeachFullReport {
  /** Mapped segment directions in the avatar's frame (before the contact layer). */
  mapped: Record<'thighL' | 'thighR' | 'shinL' | 'shinR' | 'upperArm' | 'forearm' | 'trunk', Vector3>;
  /** Angle between each leg segment's mapped direction and the one the contact layer (two-bone IK to the walker's foot) set, rad. */
  correction: Record<'thighL' | 'thighR' | 'shinL' | 'shinR', number>;
  /** How far the contact layer moved the hips from the mapped height, m (+ up). */
  hipsLift: number;
  sample: WalkMapSample;
}

/**
 * Walk-map round 1's rig (`?beachWalk=full`): every bone from the walking videos' angles, mapped as angles so it
 * fits any avatar. The pelvis turns and drops, the spine leans, bends and twists, the head holds level, and the free
 * arm swings from the videos. The legs are the only part a contact layer adjusts: a two-bone IK puts each ankle on
 * the walker's foot (planted feet stay planted, terrain still works), bending the knee toward the mapped knee. The
 * right arm stays IK'd to the board's rail, as in Codex's rig.
 */
export class BeachWalkFullRig {
  private readonly hips: Bone;
  private readonly restHips: Vector3;
  private readonly restRel = new Map<Bone, Quaternion>();
  private readonly spine: Bone[];
  private readonly neck: Bone;
  private readonly head: Bone;
  private readonly legs: Record<Side, Limb>;
  private readonly arms: Record<Side, Limb>;
  private readonly gripHand: Joint;
  readonly legLength: number;
  /** The mean thigh and shin, m. */
  readonly leg: { upper: number; lower: number };
  /** How far the hip joints sit ahead of the walker's root, m (some avatars' are behind it). */
  readonly hipForward: number;
  /** The right shoulder joint in the avatar's frame at rest, and the arm's reach. */
  readonly rightShoulder: Vector3;
  readonly armReach: number;
  readonly restHipsHeight: number;
  readonly report: BeachFullReport = {
    mapped: { thighL: new Vector3(), thighR: new Vector3(), shinL: new Vector3(), shinR: new Vector3(), upperArm: new Vector3(), forearm: new Vector3(), trunk: new Vector3() },
    correction: { thighL: 0, thighR: 0, shinL: 0, shinR: 0 },
    hipsLift: 0,
    sample: createWalkMapSample(),
  };

  private readonly sample = createWalkMapSample();
  private readonly legSample = createWalkMapSample();
  private readonly rotation = new Quaternion();
  private readonly origin = new Vector3();
  private readonly forward = new Vector3();
  private readonly pelvis = new Quaternion();
  private readonly chest = new Quaternion();
  private readonly turn = new Quaternion();
  private readonly neckTurn = new Quaternion();
  private readonly shoulder = new Vector3();
  private readonly probe = createWalkMapSample();
  private readonly world = new Quaternion();
  private readonly parent = new Quaternion();
  private readonly target = new Vector3();
  private readonly start = new Vector3();
  private readonly mid = new Vector3();
  private readonly end = new Vector3();
  private readonly pole = new Vector3();
  private readonly direction = new Vector3();
  private readonly offset = new Vector3();
  private readonly handAcross = new Vector3();
  private readonly footYaw = new Quaternion();
  private readonly footPitch = new Quaternion();
  private readonly thigh = { left: new Vector3(), right: new Vector3() };
  /** A planted foot behind its hip while the other carries the hips: its heel may lift. */
  private readonly trailing = { left: false, right: false };
  private readonly pitch = { left: { thigh: 0, shin: 0 }, right: { thigh: 0, shin: 0 } };
  /** Ankle to the ball of the foot, m. */
  private readonly ball: Record<Side, number>;
  private readonly rocker: Record<Side, { radius: number; elevation: number; height: number }>;
  private readonly toes: Record<Side, Bone>;
  /** Where a rolling foot's ball stays on the sand. */
  private readonly ballAnchor: Record<Side, Vector3 | undefined> = { left: undefined, right: undefined };
  private readonly heading = new Vector3();
  private readonly toward = new Vector3();
  private readonly shin = { left: new Vector3(), right: new Vector3() };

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
    this.restHipsHeight = this.restHips.y;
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
        hipOffset: avatar.worldToLocal(upperPos.clone()).sub(this.restHips),
      };
    };
    this.legs = { left: limb(BONES.upLeg.left, BONES.leg.left, BONES.foot.left), right: limb(BONES.upLeg.right, BONES.leg.right, BONES.foot.right) };
    const ball = (side: Side) => bone(BONES.foot[side]).getWorldPosition(new Vector3()).distanceTo(bone(BONES.toe[side]).getWorldPosition(new Vector3()));
    this.ball = { left: ball('left'), right: ball('right') };
    // The ankle seen from the ball of the foot at rest, in the walking plane: its distance and elevation.
    const rocker = (side: Side) => {
      const toe = avatar.worldToLocal(bone(BONES.toe[side]).getWorldPosition(new Vector3()));
      const ankle = this.legs[side].restEnd;
      return { radius: Math.hypot(toe.z - ankle.z, toe.y - ankle.y), elevation: Math.atan2(ankle.y - toe.y, toe.z - ankle.z), height: toe.y };
    };
    this.rocker = { left: rocker('left'), right: rocker('right') };
    this.toes = { left: bone(BONES.toe.left), right: bone(BONES.toe.right) };
    this.arms = { left: limb(BONES.arm.left, BONES.foreArm.left, BONES.hand.left), right: limb(BONES.arm.right, BONES.foreArm.right, BONES.hand.right) };
    this.gripHand = joint(BONES.hand.right, BONES.fingers.right[MIDDLE_FINGER][0], UP);
    this.leg = { upper: (this.legs.left.upperLength + this.legs.right.upperLength) / 2, lower: (this.legs.left.lowerLength + this.legs.right.lowerLength) / 2 };
    this.hipForward = this.restHips.z + (this.legs.left.hipOffset.z + this.legs.right.hipOffset.z) / 2;
    this.legLength = (this.legs.left.upperLength + this.legs.left.lowerLength + this.legs.right.upperLength + this.legs.right.lowerLength) / 2;
    this.rightShoulder = avatar.worldToLocal(this.arms.right.upper.bone.getWorldPosition(new Vector3()));
    this.armReach = this.arms.right.upperLength + this.arms.right.lowerLength;
    // The carrying hand's fingers curl round the rail, as in Codex's rig.
    const curl = new Quaternion();
    const fingerAxis = new Vector3(1, 0, 0);
    for (const [finger, joints] of BONES.fingers.right.entries()) {
      for (const [jointIndex, name] of joints.entries()) {
        const angle = finger === 0 ? 0.18 : [0.36, 0.55, 0.31][jointIndex];
        bones.get(name)?.quaternion.multiply(curl.setFromAxisAngle(fingerAxis, angle));
      }
    }
  }

  /** A channel at this frame: standing offset (blended in) plus the stride's swing about it (scaled by speed). */
  private value(sample: WalkMapSample, name: WalkMapChannel, pose: BeachFullPose): number {
    const mean = walkMapMean(name);
    const standing = CARRY_MEANS.includes(name) ? mean : mean * pose.blend;
    return standing + (sample[name] - mean) * pose.amplitude * pose.blend;
  }

  /**
   * Where the mapped leg puts its ankle at a phase, from its hip joint: `forward` along the walking line and `drop`
   * below the hip, m. The walker steps the swinging foot along this path, so the contact layer has little to correct.
   */
  legAt(side: Side, phase: number, pose: Pick<BeachFullPose, 'amplitude' | 'blend'>, out: { forward: number; drop: number }): typeof out {
    const shifted = side === 'left' ? phase + LEFT_LEG_SHIFT : phase;
    sampleWalkMap(((shifted % 1) + 1) % 1, this.probe);
    const full = { ...pose, phase, headYaw: 0, gripDirection: this.handAcross };
    const leg = this.legs[side];
    const thigh = this.value(this.probe, 'thighPitch', full);
    const shin = this.value(this.probe, 'shinPitch', full);
    out.forward = Math.sin(thigh) * leg.upperLength + Math.sin(shin) * leg.lowerLength;
    out.drop = Math.cos(thigh) * leg.upperLength + Math.cos(shin) * leg.lowerLength;
    return out;
  }

  update(pose: BeachFullPose, feet: Readonly<Record<Side, BeachFootPlacement>>, grip: (shoulder: Vector3) => Vector3,
    heightAt?: (x: number, z: number) => number): void {
    const v = (name: WalkMapChannel) => this.value(this.sample, name, pose);
    sampleWalkMap(((pose.phase % 1) + 1) % 1, this.sample);
    Object.assign(this.report.sample, this.sample);
    this.avatar.getWorldQuaternion(this.rotation);
    this.avatar.getWorldPosition(this.origin);
    this.forward.copy(FORWARD).applyQuaternion(this.rotation);

    // Segment directions in the avatar's frame, from the mapped pitch (forward) and roll (to the left) of each.
    sampleWalkMap(((pose.phase + LEFT_LEG_SHIFT) % 1 + 1) % 1, this.legSample);
    const leftPitch = (name: 'thighPitch' | 'shinPitch') => this.value(this.legSample, name, pose);
    this.pitch.right.thigh = v('thighPitch');
    this.pitch.right.shin = v('shinPitch');
    this.pitch.left.thigh = leftPitch('thighPitch');
    this.pitch.left.shin = leftPitch('shinPitch');
    hanging(this.thigh.right, this.pitch.right.thigh, v('thighRollR'));
    hanging(this.shin.right, this.pitch.right.shin, v('shinRollR'));
    hanging(this.thigh.left, this.pitch.left.thigh, v('thighRollL'));
    hanging(this.shin.left, this.pitch.left.shin, v('shinRollL'));
    // The legs' forward reach and drop in the walking plane: the feet keep the walker's track width (Codex's), so the
    // contact layer works in that plane and the mapped side lean of the legs shows only in the swing.
    const reachOf = (side: Side) => Math.sin(this.pitch[side].thigh) * this.legs[side].upperLength + Math.sin(this.pitch[side].shin) * this.legs[side].lowerLength;
    const dropOf = (side: Side) => Math.cos(this.pitch[side].thigh) * this.legs[side].upperLength + Math.cos(this.pitch[side].shin) * this.legs[side].lowerLength;
    const { mapped } = this.report;
    mapped.thighL.copy(this.thigh.left); mapped.thighR.copy(this.thigh.right);
    mapped.shinL.copy(this.shin.left); mapped.shinR.copy(this.shin.right);

    // Pelvis: side sway, and the height its legs give it at their mapped angles.
    const sway = v('pelvisSway') * this.legLength;
    this.target.copy(this.restHips);
    this.target.x += sway;
    this.avatar.localToWorld(this.target);
    // The hips ride as high as the longer of the two mapped legs allows (a continuous height: the swinging leg
    // takes over as it reaches down for the ground). A foot behind its hip, or swinging, may lift its heel to its
    // mapped length (it rolls onto its toes); a planted foot ahead of its hip stays flat, so the hips stay low
    // enough for it to be reached. Turning and stopping steps (Codex's) only count when both feet are up.
    let mappedHeight = -Infinity;
    let reachHeight = Infinity;
    let counted = 0;
    this.trailing.left = this.trailing.right = false;
    for (const pass of [0, 1]) {
      if (pass === 1 && counted > 0) break;
      for (const side of SIDES) {
        const leg = this.legs[side];
        const foot = feet[side];
        const following = pose.following === side;
        const planted = foot.lift <= 1e-3 && !following;
        if (pass === 0 && !planted && !following) continue;
        const offset = this.offset.copy(leg.hipOffset).applyQuaternion(this.rotation);
        const ground = (heightAt?.(foot.x, foot.z) ?? this.origin.y) + leg.restEnd.y + (following ? 0 : foot.lift);
        this.trailing[side] = planted && reachOf(side) < 0;
        mappedHeight = Math.max(mappedHeight, ground + dropOf(side) - offset.y);
        counted += 1;
        if (planted && !this.trailing[side]) {
          const x = this.target.x + offset.x - foot.x;
          const z = this.target.z + offset.z - foot.z;
          const radius = leg.upperLength + leg.lowerLength - 0.001;
          reachHeight = Math.min(reachHeight, ground + Math.sqrt(Math.max(0, radius * radius - x * x - z * z)) - offset.y);
        }
      }
    }
    this.target.y = Math.min(mappedHeight, reachHeight);
    this.report.hipsLift = this.target.y - mappedHeight;
    this.hips.position.copy(this.hips.parent!.worldToLocal(this.target));

    // Pelvis rotation (turn, drop), then the spine to the chest's mapped lean, side bend and twist.
    const pelvisYaw = v('pelvisYaw');
    this.pelvis.setFromAxisAngle(FORWARD, v('pelvisRoll')).multiply(this.turn.setFromAxisAngle(UP, -pelvisYaw));
    // Both yaws are against the walking line; the carry's standing twist turns the chest further.
    const twist = v('chestYaw') + CARRY_TWIST;
    const trunkPitch = v('trunkPitch');
    const trunkRoll = v('trunkRoll');
    // The trunk's line (hips to shoulders) leans by the mapped pitch and side bend in the walker's frame, and the
    // chest turns about it.
    mapped.trunk.set(Math.tan(trunkRoll), 1, Math.tan(trunkPitch)).normalize();
    this.chest.setFromUnitVectors(UP, mapped.trunk).multiply(this.turn.setFromAxisAngle(UP, -twist));
    this.setWorld(this.hips, this.pelvis);
    for (const [index, bone] of this.spine.entries()) this.setWorld(bone, this.turn.copy(this.pelvis).slerp(this.chest, SPINE_SHARE[index]));
    // The head holds level and looks ahead (the videos' heads stay steady to within the model's noise); the neck takes half.
    const look = this.turn.setFromAxisAngle(UP, pose.headYaw);
    this.setWorld(this.neck, this.neckTurn.copy(this.chest).slerp(look, 0.5));
    this.setWorld(this.head, look);
    this.hips.updateMatrixWorld(true);

    // Legs: the contact layer. Each ankle goes to the walker's foot; the knee bends toward the mapped knee.
    for (const side of SIDES) {
      const leg = this.legs[side];
      const foot = feet[side];
      this.target.set(foot.x, 0, foot.z);
      this.target.y = (heightAt?.(foot.x, foot.z) ?? this.origin.y) + leg.restEnd.y + foot.lift;
      const thigh = this.direction.copy(this.thigh[side]).applyQuaternion(this.rotation);
      const shin = this.end.copy(this.shin[side]).applyQuaternion(this.rotation);
      // The mapped knee's bend: from the hip-ankle line toward the mapped knee.
      this.mid.copy(thigh).multiplyScalar(leg.upperLength);
      this.pole.copy(this.mid).addScaledVector(shin, leg.lowerLength).normalize();
      this.pole.multiplyScalar(-this.mid.dot(this.pole)).add(this.mid);
      // A straight or overstraightened mapped knee (the pictures read a few degrees past straight at heel strike)
      // bends forward, the only way a knee bends.
      if (this.pole.dot(this.forward) < 0.25 * this.pole.length()) this.pole.copy(this.forward);
      this.pole.normalize();
      leg.upper.bone.getWorldPosition(this.start);
      const groundAnkle = this.target.y - foot.lift;
      if (pose.following === side || (pose.contact !== false && this.trailing[side])) {
        // A following foot's ankle hangs where the mapped leg puts it below the hip joint, above the sand; so does a
        // trailing planted one, rolling onto its toes.
        const drop = dropOf(side);
        this.target.y = Math.max(this.target.y - foot.lift, this.start.y - drop);
      }
      let pitch = foot.pitch;
      if (pose.rolling === side && pose.contact !== false) {
        // Rolling over the ball: the ankle turns about the planted ball, as near the mapped ankle as that circle
        // allows (the heel never below flat), and the foot pitches with it.
        if (!this.ballAnchor[side]) {
          // The ball is read before this leg is posed, so it has moved with the hips this frame; after a turn that
          // can put it in the sand (3-4 cm), so it never starts below the ball's height at rest above the sand.
          const anchor = this.ballAnchor[side] = this.toeWorld(side, new Vector3());
          anchor.y = Math.max(anchor.y, (heightAt?.(anchor.x, anchor.z) ?? this.origin.y) + this.rocker[side].height);
        }
        const ball = this.ballAnchor[side]!;
        const { radius, elevation } = this.rocker[side];
        this.heading.set(Math.sin(foot.heading), 0, Math.cos(foot.heading));
        this.toward.subVectors(this.target, ball);
        const along = this.toward.dot(this.heading);
        const angle = Math.max(elevation, Math.min(elevation + 1.0, Math.atan2(this.toward.y, -along)));
        this.target.copy(ball).addScaledVector(this.toward.setY(0), 1).addScaledVector(this.heading, -along)
          .addScaledVector(this.heading, -radius * Math.cos(angle));
        this.target.y = ball.y + radius * Math.sin(angle);
        pitch = angle - elevation;
      } else if (pose.rolling !== side) this.ballAnchor[side] = undefined;
      const mappedThigh = this.offset.copy(thigh);
      const mappedShin = shin.clone();
      if (pose.contact === false) {
        this.mid.copy(this.start).addScaledVector(mappedThigh, leg.upperLength);
        this.end.copy(this.mid).addScaledVector(mappedShin, leg.lowerLength);
      } else solveTwoBone(this.start, leg.upperLength, leg.lowerLength, this.target, this.pole, this.mid, this.end);
      const key = side === 'left' ? 'L' : 'R';
      this.direction.subVectors(this.mid, this.start).normalize();
      this.report.correction[`thigh${key}`] = this.direction.angleTo(mappedThigh);
      orientBone(leg.upper.bone, leg.upper.axis, leg.upper.hint, this.direction, this.forward);
      this.direction.subVectors(this.end, this.mid).normalize();
      this.report.correction[`shin${key}`] = this.direction.angleTo(mappedShin);
      orientBone(leg.lower.bone, leg.lower.axis, leg.lower.hint, this.direction, this.forward);
      // The sole keeps Codex's foot pitch in the foot's heading (the videos' ankles fail the check; see the doc); a
      // trailing planted heel lifted by the contact layer pitches the foot onto its ball.
      const rise = this.trailing[side] ? Math.max(0, this.target.y - groundAnkle) : 0;
      pitch = Math.max(pitch, Math.asin(Math.min(1, rise / this.ball[side])));
      leg.end.quaternion.copy(leg.end.parent!.getWorldQuaternion(this.parent).invert())
        .multiply(this.footYaw.setFromAxisAngle(UP, foot.heading)).multiply(this.footPitch.setFromAxisAngle(ACROSS, pitch))
        .multiply(leg.restEndRotation);
      leg.end.updateMatrixWorld(true);
    }

    // The free (left) arm, straight from the videos: upper arm and forearm directions.
    const free = this.arms.left;
    hanging(mapped.upperArm, v('upperArmPitch'), v('upperArmRoll'));
    hanging(mapped.forearm, v('forearmPitch'), v('forearmRoll'));
    orientBone(free.upper.bone, free.upper.axis, free.upper.hint, this.direction.copy(mapped.upperArm).applyQuaternion(this.rotation), this.forward);
    orientBone(free.lower.bone, free.lower.axis, free.lower.hint, this.direction.copy(mapped.forearm).applyQuaternion(this.rotation), this.forward);

    // The carrying arm: IK to the board's rail, as in Codex's rig.
    this.pole.set(-1, 0, -0.22).applyQuaternion(this.rotation);
    const right = this.arms.right;
    right.upper.bone.getWorldPosition(this.start);
    this.avatar.updateMatrixWorld(true);
    solveTwoBone(this.start, right.upperLength, right.lowerLength, grip(this.avatar.worldToLocal(this.shoulder.copy(this.start))), this.pole, this.mid, this.end);
    orientBone(right.upper.bone, right.upper.axis, right.upper.hint, this.direction.subVectors(this.mid, this.start), this.forward);
    orientBone(right.lower.bone, right.lower.axis, right.lower.hint, this.direction.subVectors(this.end, this.mid), this.forward);
    this.handAcross.copy(pose.gripDirection);
    orientBone(this.gripHand.bone, this.gripHand.axis, this.gripHand.hint, this.handAcross, this.forward);
  }

  private toeWorld(side: Side, out: Vector3): Vector3 {
    return this.toes[side].getWorldPosition(out);
  }

  /** Give a bone the avatar-frame rotation `turn` applied to its rest orientation. */
  private setWorld(bone: Bone, turn: Quaternion): void {
    this.world.copy(this.rotation).multiply(turn).multiply(this.restRel.get(bone)!);
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.parent).invert().multiply(this.world)).normalize();
    bone.updateMatrixWorld(true);
  }
}
