import { Quaternion, Vector3, type Bone, type Object3D } from 'three';
import { BONES, MIDDLE_FINGER, type Side } from './rig/humanoidBones';
import { orientBone } from './rig/orientBone';
import { solveTwoBone } from './rig/twoBoneIk';

const SIDES = ['left', 'right'] as const;
const FORWARD = new Vector3(0, 0, 1);
const UP = new Vector3(0, 1, 0);
const ACROSS = new Vector3(1, 0, 0);
const STANCE_SHARE = 0.58;
export const BEACH_STRIDE = 0.98;

export interface BeachFootContact {
  side: 'left' | 'right';
  x: number;
  z: number;
  heading: number;
  length: number;
}

export interface BeachFootPlacement {
  x: number;
  z: number;
  heading: number;
  lift: number;
  pitch: number;
}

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

export interface BeachCarryPose {
  gripDirection: Vector3;
  headYaw: number;
  hipSide: number;
  hipHeight: number;
  chestLean: number;
  chestSide: number;
  chestTwist: number;
  freeHandFore: number;
  freeHandLift: number;
}

/** Retarget the land gait and carry to each avatar's limb lengths. */
export class BeachWalkRig {
  private readonly hips: Bone;
  private readonly restHips: Vector3;
  private readonly legs: Record<Side, Limb>;
  private readonly arms: Record<Side, Limb>;
  private readonly gripHand: Joint;
  private readonly chest: Bone;
  private readonly restChest: Quaternion;
  private readonly chestPitchAxis: Vector3;
  private readonly chestYawAxis: Vector3;
  private readonly chestRollAxis: Vector3;
  private readonly chestTurn = new Quaternion();
  private readonly restFreeHand: Vector3;
  private readonly head: Bone;
  private readonly restHead: Quaternion;
  private readonly headUp: Vector3;
  private readonly headTurn = new Quaternion();
  private readonly footYaw = new Quaternion();
  private readonly footPitch = new Quaternion();
  private readonly origin = new Vector3();
  private readonly legOffset = new Vector3();
  private readonly rotation = new Quaternion();
  private readonly parentRotation = new Quaternion();
  private readonly forward = new Vector3();
  private readonly pole = new Vector3();
  private readonly start = new Vector3();
  private readonly mid = new Vector3();
  private readonly end = new Vector3();
  private readonly target = new Vector3();
  private readonly direction = new Vector3();
  private readonly handAcross = new Vector3();
  /** Board centre's lateral anchor, measured from this avatar's bind-pose arm. */
  readonly carrySide: number;
  readonly carryHeight: number;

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
    const joint = (name: string, child: string, hint: Vector3): Joint => ({
      bone: bone(name),
      axis: bone(child).position.clone().normalize(),
      hint: hint.clone().applyQuaternion(bone(name).getWorldQuaternion(new Quaternion()).invert()),
    });
    this.hips = bone(BONES.hips);
    this.restHips = avatar.worldToLocal(this.hips.getWorldPosition(new Vector3()));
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
        restEnd: avatar.worldToLocal(endPos),
        restEndRotation: avatar.getWorldQuaternion(new Quaternion()).invert().multiply(end.getWorldQuaternion(new Quaternion())),
        hipOffset: avatar.worldToLocal(upperPos).sub(this.restHips),
      };
    };
    const leg = (side: Side) => limb(BONES.upLeg[side], BONES.leg[side], BONES.foot[side]);
    const arm = (side: Side) => limb(BONES.arm[side], BONES.foreArm[side], BONES.hand[side]);
    this.legs = { left: leg('left'), right: leg('right') };
    this.arms = { left: arm('left'), right: arm('right') };
    this.gripHand = joint(BONES.hand.right, BONES.fingers.right[MIDDLE_FINGER][0], UP);
    this.chest = bone(BONES.spine[1]);
    this.restChest = this.chest.quaternion.clone();
    const chestToLocal = this.chest.getWorldQuaternion(new Quaternion()).invert();
    this.chestPitchAxis = ACROSS.clone().applyQuaternion(chestToLocal);
    this.chestYawAxis = UP.clone().applyQuaternion(chestToLocal);
    this.chestRollAxis = FORWARD.clone().applyQuaternion(chestToLocal);
    const freeArm = this.arms.left;
    this.restFreeHand = avatar.worldToLocal(freeArm.upper.bone.getWorldPosition(new Vector3()));
    this.restFreeHand.x += 0.045;
    this.restFreeHand.y -= (freeArm.upperLength + freeArm.lowerLength) * 0.96;
    this.restFreeHand.z += 0.015;
    this.head = bone(BONES.head);
    this.restHead = this.head.quaternion.clone();
    this.headUp = UP.clone().applyQuaternion(this.head.getWorldQuaternion(new Quaternion()).invert());
    const curl = new Quaternion();
    const fingerAxis = new Vector3(1, 0, 0);
    for (const [finger, joints] of BONES.fingers.right.entries()) {
      for (const [jointIndex, name] of joints.entries()) {
        const angle = finger === 0 ? 0.18 : [0.36, 0.55, 0.31][jointIndex];
        bones.get(name)?.quaternion.multiply(curl.setFromAxisAngle(fingerAxis, angle));
      }
    }
    const armRoot = avatar.worldToLocal(this.arms.right.upper.bone.getWorldPosition(new Vector3()));
    // Fit the real board size against each avatar's shoulder, with the top rail below the upper arm.
    this.carrySide = armRoot.x + 0.025;
    this.carryHeight = armRoot.y - 0.33;
  }

  update(cycle: number, strideBlend: number, grip: Vector3 | ((hipShift: number, sideShift: number) => Vector3), heightAt?: (x: number, z: number) => number,
    carry?: BeachCarryPose,
    feet?: Readonly<Record<Side, BeachFootPlacement>>): void {
    this.avatar.getWorldQuaternion(this.rotation);
    this.avatar.getWorldPosition(this.origin);
    this.forward.copy(FORWARD).applyQuaternion(this.rotation);
    this.target.copy(this.restHips);
    // Load the supporting leg during swing. Foot targets stay fixed in world space.
    const sideShift = carry?.hipSide ?? (feet ? (feet.right.lift - feet.left.lift) * 0.18 : 0);
    this.target.x += sideShift;
    this.target.y += -0.010 + (carry?.hipHeight ?? -0.026 * strideBlend);
    this.avatar.localToWorld(this.target);
    if (feet) {
      for (const side of SIDES) {
        const leg = this.legs[side];
        const foot = feet[side];
        const offset = this.legOffset.copy(leg.hipOffset).applyQuaternion(this.rotation);
        const x = this.target.x + offset.x - foot.x;
        const z = this.target.z + offset.z - foot.z;
        const radius = leg.upperLength + leg.lowerLength - 0.001;
        const height = (heightAt?.(foot.x, foot.z) ?? this.origin.y) + leg.restEnd.y + foot.lift;
        this.target.y = Math.min(this.target.y, height + Math.sqrt(Math.max(0, radius * radius - x * x - z * z)) - offset.y);
      }
    }
    const hipShift = this.target.y - this.origin.y - this.restHips.y;
    this.hips.position.copy(this.hips.parent!.worldToLocal(this.target));
    this.chest.quaternion.copy(this.restChest)
      .multiply(this.chestTurn.setFromAxisAngle(this.chestYawAxis, carry?.chestTwist ?? 0))
      .multiply(this.chestTurn.setFromAxisAngle(this.chestRollAxis, carry?.chestSide ?? 0))
      .multiply(this.chestTurn.setFromAxisAngle(this.chestPitchAxis, carry?.chestLean ?? 0));
    this.hips.updateMatrixWorld(true);
    this.head.quaternion.copy(this.restHead).multiply(this.headTurn.setFromAxisAngle(this.headUp, carry?.headYaw ?? 0));
    this.head.updateMatrixWorld(true);

    for (const [index, side] of SIDES.entries()) {
      const leg = this.legs[side];
      const phase = (cycle + index * 0.5) % 1;
      const swing = Math.max(0, (phase - STANCE_SHARE) / (1 - STANCE_SHARE));
      const limit = BEACH_STRIDE * STANCE_SHARE / 2;
      const fore = phase < STANCE_SHARE ? limit - phase * BEACH_STRIDE : limit * -Math.cos(swing * Math.PI);
      const foot = feet?.[side];
      const lift = foot?.lift ?? Math.sin(swing * Math.PI) * 0.10 * strideBlend;
      if (foot) {
        this.target.set(foot.x, this.origin.y, foot.z);
      } else {
        this.target.copy(leg.restEnd);
        this.target.x *= 0.67;
        this.target.y = 0;
        this.target.z += fore * strideBlend;
        this.avatar.localToWorld(this.target);
      }
      this.target.y = (heightAt?.(this.target.x, this.target.z) ?? this.target.y) + leg.restEnd.y + lift;
      this.solve(leg, this.target, this.forward);
      // Apply swing pitch in the foot's heading frame, independently of the knee.
      const yaw = foot ? this.footYaw.setFromAxisAngle(UP, foot.heading) : this.rotation;
      leg.end.quaternion.copy(leg.end.parent!.getWorldQuaternion(this.parentRotation).invert())
        .multiply(yaw).multiply(this.footPitch.setFromAxisAngle(ACROSS, foot?.pitch ?? 0))
        .multiply(leg.restEndRotation);
      leg.end.updateMatrixWorld(true);
    }

    const free = this.arms.left;
    this.target.copy(this.restFreeHand);
    this.target.x += sideShift;
    this.target.y += hipShift + (carry?.freeHandLift ?? 0);
    this.target.z += carry?.freeHandFore ?? Math.cos(cycle * Math.PI * 2) * 0.08 * strideBlend;
    this.avatar.localToWorld(this.target);
    this.pole.copy(this.forward).negate();
    this.solve(free, this.target, this.pole);
    this.pole.set(-1, 0, -0.22).applyQuaternion(this.rotation);
    this.solve(this.arms.right, typeof grip === 'function' ? grip(hipShift, sideShift) : grip, this.pole);
    if (carry) this.handAcross.copy(carry.gripDirection);
    else this.handAcross.set(1, -0.1, 0).applyQuaternion(this.rotation);
    orientBone(this.gripHand.bone, this.gripHand.axis, this.gripHand.hint, this.handAcross, this.forward);
  }

  private solve(limb: Limb, target: Vector3, pole: Vector3): void {
    limb.upper.bone.getWorldPosition(this.start);
    solveTwoBone(this.start, limb.upperLength, limb.lowerLength, target, pole, this.mid, this.end);
    orientBone(limb.upper.bone, limb.upper.axis, limb.upper.hint, this.direction.subVectors(this.mid, this.start), this.forward);
    orientBone(limb.lower.bone, limb.lower.axis, limb.lower.hint, this.direction.subVectors(this.end, this.mid), this.forward);
  }
}
