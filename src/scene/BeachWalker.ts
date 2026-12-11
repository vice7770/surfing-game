import { Color, Group, Mesh, Quaternion, Vector3, type Material } from 'three';
import { outfitFor, SUIT_COLORS, type SurferSettings } from '../game/SurferChoice';
import { buildBoardShape } from '../physics/boardShape';
import { createBoardMesh } from './BoardMesh';
import { BOARD_DESIGNS } from './board/boardDesigns';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { BeachWalkRig, type BeachCarryPose, type BeachFootContact, type BeachFootPlacement } from './BeachWalkRig';
import { sampleCarryStride, type CarryStrideFrame } from './beachCarryStride';
export type { BeachFootContact } from './BeachWalkRig';

export interface BeachWalkerTerrain {
  heightAt(x: number, z: number): number;
  canWalk(x: number, z: number, from?: { x: number; z: number }): boolean;
}

const BOARD_SHAPE = buildBoardShape();
const WALK_SPEED = 1.24;
const MAX_TURN_RATE = 9;
const GRIP_STATION = 0.64;
const FOOT_LATERAL = 0.087;
const FOOT_LENGTH = 0.25;
const SOLE_OFFSET = 0.052;
const BEACH_STRIDE = 0.98;
const TURN_STEP = 0.6;
const MAX_STANCE_REACH = 0.32;

interface FootSwing {
  side: BeachFootContact['side'];
  from: BeachFootPlacement;
  to: BeachFootPlacement;
  elapsed: number;
  duration: number;
  turning: boolean;
  stopping: boolean;
}

/** A local actor for Canyon's beach, with its own gait and carried board. */
export class BeachWalker {
  readonly group = new Group();
  readonly position = this.group.position;
  heading = Math.PI;

  private board = createBoardMesh(BOARD_SHAPE);
  private boardDesignId = BOARD_DESIGNS[0].id;
  private surfer?: SkinnedSurfer;
  private bodyId?: SurferSettings['body'];
  private walkRig?: BeachWalkRig;
  private assetRequest = 0;
  private cycle = 0;
  private strideBlend = 0;
  private feet = { left: this.footAt('left'), right: this.footAt('right') };
  private nextFoot: BeachFootContact['side'] = 'left';
  private swing?: FootSwing;
  private readonly landed: BeachFootContact[] = [];
  private readonly grip = new Vector3();
  private readonly boardOrientation = new Quaternion();
  private readonly carryPose: BeachCarryPose = {
    gripDirection: new Vector3(), headYaw: 0, hipSide: 0, hipHeight: 0,
    chestLean: 0, chestSide: 0, chestTwist: 0, freeHandFore: 0, freeHandLift: 0,
  };
  private readonly strideFrame: CarryStrideFrame = {
    advance: 0, lift: 0, pitch: 0, hipSide: 0, hipHeight: 0,
    chestLean: 0, chestSide: 0, chestTwist: 0, freeHandFore: 0, freeHandLift: 0,
  };
  private readonly carryGrip = (hipShift: number, sideShift: number): Vector3 => {
    // Keep the board against the ribs through the weight transfer.
    this.board.position.x = this.walkRig!.carrySide + sideShift;
    this.board.position.y = this.walkRig!.carryHeight + hipShift;
    return this.board.localToWorld(this.grip);
  };

  constructor() {
    this.group.add(this.board);
  }

  /** A failed replacement retains the previous avatar. A first load can be retried from Surf. */
  async setSurfer(choice: SurferSettings): Promise<boolean> {
    const request = ++this.assetRequest;
    if (choice.body !== this.bodyId) {
      try {
        const surfer = await SkinnedSurfer.load(`assets/surfers/${choice.body}.glb`);
        if (request !== this.assetRequest) return this.surfer !== undefined;
        const rig = new BeachWalkRig(surfer.group);
        this.surfer?.group.traverse((object) => {
          if (object instanceof Mesh) for (const material of ([] as Material[]).concat(object.material)) material.dispose();
        });
        this.surfer?.group.removeFromParent();
        this.surfer = surfer;
        this.walkRig = rig;
        this.bodyId = choice.body;
        this.group.add(surfer.group);
      } catch (error) {
        console.warn(`Canyon beach avatar ${choice.body} unavailable.`, error);
        return this.surfer !== undefined;
      }
    }
    this.setBoardDesign(choice.board);
    this.surfer?.setOutfit(outfitFor(choice), { accent: new Color(SUIT_COLORS[choice.color]) });
    return true;
  }

  reset(position: Vector3): void {
    this.position.copy(position);
    this.heading = Math.PI;
    this.cycle = 0;
    this.strideBlend = 0;
    this.feet = { left: this.footAt('left'), right: this.footAt('right') };
    this.nextFoot = 'left';
    this.swing = undefined;
    this.landed.length = 0;
    this.carryPose.headYaw = 0;
    this.blendCarryPose(0, 1);
    this.pose();
  }

  update(dt: number, input: Vector3, terrain: BeachWalkerTerrain): readonly BeachFootContact[] {
    this.landed.length = 0;
    if (!(dt > 0) || !Number.isFinite(dt)) return this.landed;
    const magnitude = Math.min(1, Math.hypot(input.x, input.z));
    let distance = 0;
    let turn = 0;
    let step = 0;
    let travel = false;
    if (magnitude > 1e-4) {
      turn = angleTo(this.heading, Math.atan2(input.x, input.z));
      step = Math.max(-MAX_TURN_RATE * dt, Math.min(MAX_TURN_RATE * dt, turn));
      const heading = this.heading + step;
      if (Math.abs(turn) > TURN_STEP) {
        // Turn the root around the support foot while the other foot steps around it.
        const moving = this.swing?.side ?? this.liftNext(turn > 0 ? 'right' : 'left');
        const pivot = this.feet[otherFoot(moving)];
        const x = this.position.x - pivot.x;
        const z = this.position.z - pivot.z;
        const nextX = pivot.x + x * Math.cos(step) + z * Math.sin(step);
        const nextZ = pivot.z + z * Math.cos(step) - x * Math.sin(step);
        travel = this.moveRoot(nextX, nextZ, terrain, moving);
      } else {
        const requested = magnitude * WALK_SPEED * dt * (0.50 + 0.50 * this.strideBlend) * Math.cos(turn - step);
        const { x, z } = this.position;
        travel = this.moveRoot(x + Math.sin(heading) * requested, z + Math.cos(heading) * requested, terrain);
        distance = Math.hypot(this.position.x - x, this.position.z - z);
      }
      this.heading = heading;
    }

    this.stepFeet(dt, travel, magnitude, turn - step, terrain);
    this.cycle = (this.cycle + (distance + (travel ? Math.abs(step) * 0.11 : 0)) / BEACH_STRIDE) % 1;
    const walking = travel ? 1 : this.swing ? 0.4 : 0;
    this.strideBlend += (walking - this.strideBlend) * (1 - Math.exp(-14 * dt));
    const capturedStride = this.swing && !this.swing.turning && !this.swing.stopping;
    this.blendCarryPose(capturedStride ? this.strideBlend : 0, 1 - Math.exp(-20 * dt), this.swing?.side);
    const lookAhead = Math.max(-0.26, Math.min(0.26, (turn - step) * 0.65));
    this.carryPose.headYaw += (lookAhead - this.carryPose.headYaw) * (1 - Math.exp(-18 * dt));
    this.pose(terrain.heightAt);
    return this.landed;
  }

  private blendCarryPose(weight: number, blend: number, swinging?: BeachFootContact['side']): void {
    const pose = this.carryPose;
    const frame = this.strideFrame;
    // Retain the tracked hip path and load the support farther as the other ankle clears.
    const supportShift = (swinging === 'right' ? 1 : -1) * frame.lift * 0.56;
    pose.hipSide += ((frame.hipSide * 1.25 + supportShift) * weight - pose.hipSide) * blend;
    pose.hipHeight += (frame.hipHeight * 1.15 * weight - pose.hipHeight) * blend;
    pose.chestLean += (frame.chestLean * weight - pose.chestLean) * blend;
    pose.chestSide += ((frame.chestSide * 1.15 - supportShift * 0.55) * weight - pose.chestSide) * blend;
    pose.chestTwist += (frame.chestTwist * weight - pose.chestTwist) * blend;
    pose.freeHandFore += (frame.freeHandFore * weight - pose.freeHandFore) * blend;
    pose.freeHandLift += (frame.freeHandLift * weight - pose.freeHandLift) * blend;
  }

  private moveRoot(x: number, z: number, terrain: BeachWalkerTerrain,
    moving = this.swing?.side ?? this.liftNext(this.nextFoot)): boolean {
    if (!terrain.canWalk(x, z, this.position)) return false;
    const support = this.feet[otherFoot(moving)];
    const reach = Math.hypot(x - support.x, z - support.z);
    if (reach > MAX_STANCE_REACH) {
      x = support.x + (x - support.x) * MAX_STANCE_REACH / reach;
      z = support.z + (z - support.z) * MAX_STANCE_REACH / reach;
    }
    if (terrain.canWalk(x, z, this.position)) this.position.set(x, terrain.heightAt(x, z), z);
    return true;
  }

  /** Lift the farther foot if keeping it down would hold back the next step. */
  private liftNext(preferred: BeachFootContact['side']): BeachFootContact['side'] {
    const other = otherFoot(preferred);
    const far = this.feet[other];
    const near = this.feet[preferred];
    const { x, z } = this.position;
    const farReach = Math.hypot(far.x - x, far.z - z);
    const nearReach = Math.hypot(near.x - x, near.z - z);
    return farReach > 0.24 && farReach > nearReach + 0.055 ? other : preferred;
  }

  private stepFeet(dt: number, travel: boolean, speed: number, turn: number, terrain: BeachWalkerTerrain): void {
    if (!this.swing && travel) {
      const turning = Math.abs(turn) > TURN_STEP;
      const side = this.liftNext(turning ? (turn > 0 ? 'right' : 'left') : this.nextFoot);
      const heading = this.heading + turn;
      const duration = turning ? 0.25 : 0.49 + 0.13 * (1 - speed);
      const ahead = turning ? 0.04 : speed * (WALK_SPEED * duration * (0.85 + 0.15 * this.strideBlend) + 0.19);
      const target = this.footAt(side, heading, ahead);
      if (terrain.canWalk(target.x, target.z, this.feet[side])) {
        this.swing = { side, from: { ...this.feet[side] }, to: target, duration, elapsed: 0, turning, stopping: false };
      } else {
        const near = this.footAt(side, heading, 0.035);
        if (terrain.canWalk(near.x, near.z, this.feet[side])) {
          this.swing = { side, from: { ...this.feet[side] }, to: near, duration, elapsed: 0, turning, stopping: false };
        }
      }
    }
    const swing = this.swing;
    if (!swing) return;
    const foot = this.feet[swing.side];
    if (!travel && !swing.stopping) {
      const rest = this.footAt(swing.side);
      swing.from = { ...foot };
      if (terrain.canWalk(rest.x, rest.z, foot)) swing.to = rest;
      swing.elapsed = 0;
      swing.duration = 0.22;
      swing.stopping = true;
    }
    swing.elapsed += dt;
    const t = Math.min(1, swing.elapsed / swing.duration);
    const tracked = !swing.stopping && !swing.turning;
    if (tracked) sampleCarryStride(swing.side, t, this.strideFrame);
    const ease = tracked ? this.strideFrame.advance : t * t * (3 - 2 * t);
    foot.x = swing.from.x + (swing.to.x - swing.from.x) * ease;
    foot.z = swing.from.z + (swing.to.z - swing.from.z) * ease;
    // A quick change of direction can leave the old destination behind the body.
    const reach = Math.hypot(foot.x - this.position.x, foot.z - this.position.z);
    if (reach > MAX_STANCE_REACH) {
      foot.x = this.position.x + (foot.x - this.position.x) * MAX_STANCE_REACH / reach;
      foot.z = this.position.z + (foot.z - this.position.z) * MAX_STANCE_REACH / reach;
    }
    foot.heading = swing.from.heading + angleTo(swing.from.heading, swing.to.heading) * ease;
    const lift = tracked ? this.strideFrame.lift : Math.sin(t * Math.PI) * (swing.stopping ? 0.02 : 0.065);
    foot.lift = swing.from.lift * (1 - ease) + lift;
    foot.pitch = swing.from.pitch * (1 - ease) + (tracked ? this.strideFrame.pitch : 0);
    if (t < 1) return;
    foot.lift = 0;
    foot.pitch = 0;
    this.swing = undefined;
    this.nextFoot = otherFoot(swing.side);
    if (Math.hypot(foot.x - swing.from.x, foot.z - swing.from.z) <= 0.015 || !terrain.canWalk(foot.x, foot.z)) return;
    this.landed.push({
      side: swing.side, heading: foot.heading, length: FOOT_LENGTH,
      x: foot.x + Math.sin(foot.heading) * SOLE_OFFSET, z: foot.z + Math.cos(foot.heading) * SOLE_OFFSET,
    });
  }

  private footAt(side: BeachFootContact['side'], heading = this.heading, ahead = 0.025): BeachFootPlacement {
    // Mixamo's glTF convention puts the left leg on +X in the avatar frame.
    const lateral = side === 'left' ? FOOT_LATERAL : -FOOT_LATERAL;
    return {
      x: this.position.x + Math.cos(heading) * lateral + Math.sin(heading) * ahead,
      z: this.position.z - Math.sin(heading) * lateral + Math.cos(heading) * ahead,
      heading, lift: 0, pitch: 0,
    };
  }

  private setBoardDesign(id: string): void {
    const design = BOARD_DESIGNS.find((candidate) => candidate.id === id) ?? BOARD_DESIGNS[0];
    if (design.id === this.boardDesignId) return;
    this.board.removeFromParent();
    this.board.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      for (const material of ([] as Material[]).concat(object.material)) material.dispose();
    });
    this.board = createBoardMesh(BOARD_SHAPE, design);
    this.boardDesignId = design.id;
    this.group.add(this.board);
  }

  private pose(heightAt?: BeachWalkerTerrain['heightAt']): void {
    const rig = this.walkRig;
    if (!rig) return;
    this.group.rotation.y = this.heading;
    this.board.position.set(rig.carrySide, rig.carryHeight, -0.20);
    // Fins out, nose slightly raised, with the upper rail braced toward the ribs.
    this.board.rotation.set(-0.28, 0, -Math.PI / 2 - 0.16);
    const { width, rocker } = BOARD_SHAPE.curves;
    const { centerOfMass, length } = BOARD_SHAPE;
    this.grip.set(width(GRIP_STATION) / 2 + 0.009 - centerOfMass.x,
      rocker(GRIP_STATION) - 0.038 - centerOfMass.y,
      (GRIP_STATION - 0.5) * length - centerOfMass.z);
    this.carryPose.gripDirection.set(0.12, 0.99, 0.04).applyQuaternion(this.board.getWorldQuaternion(this.boardOrientation));
    rig.update(this.cycle, this.strideBlend, this.carryGrip, heightAt, this.carryPose, this.feet);
  }
}

function angleTo(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function otherFoot(side: BeachFootContact['side']): BeachFootContact['side'] {
  return side === 'left' ? 'right' : 'left';
}
