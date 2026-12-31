import { Color, Group, Mesh, Quaternion, Vector3, type Material } from 'three';
import { outfitFor, sexOf, SUIT_COLORS, type SurferSettings } from '../game/SurferChoice';
import { createBoardMesh } from './BoardMesh';
import { riderLit } from './character/riderLight';
import { BEACH_BOARD_SHAPE } from './board/beachBoardShape';
import { BOARD_DESIGNS } from './board/boardDesigns';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { surferFile } from './character/surferFiles';
import { BeachWalkRig, type BeachCarryPose, type BeachFootContact, type BeachFootPlacement } from './BeachWalkRig';
import { sampleCarryStride, type CarryStrideFrame } from './beachCarryStride';
import { BeachWalkFullRig } from './BeachWalkFullRig';
import { CARRY_HOLD, fullCarryHold, type BoardHold, type CarryHold } from './beachCarryHold';
import { BeachRunRig, createRunPose, resetRunPose } from './BeachRunRig';
import { BeachRunStepper, type CarriedPoint } from './BeachRunStepper';
import { carryAngles } from './beachRunGait';
import { GAIT_EVENTS, walkGait, type WalkGait } from './beachWalkMap';
import { beachWalkMode, type BeachWalkMode } from './beachWalkSwitch';
import { WALK_HUMAN_TUNING, walkGaitMode, type WalkGaitMode } from './walkGaitRef';
import { SandFeet } from './sand/sandFeet';
import type { GivingSand } from './sand/DeepSand';
import { beachSitOn } from './beachSit/beachSitSwitch';
import type { BeachSit } from './beachSit/BeachSit';
export type { BeachFootContact } from './BeachWalkRig';

export interface BeachWalkerTerrain {
  heightAt(x: number, z: number): number;
  canWalk(x: number, z: number, from?: { x: number; z: number }): boolean;
  /** How firm the sand is (1 wet, 0 soft and dry); read only by `?beachWalk=run` (round 3). */
  firmnessAt?(x: number, z: number): number;
  /** `?beachWalk=run`: the places the carried board must stay out of (the bar). */
  obstacleAt?(x: number, z: number): boolean;
  /** `?walkGait=human`: the way to the sea (a heading, rad); the Canyon's without it. */
  sea?: number;
  /** `?beachSand=deep`: the sand gives way (absent without it): what it is like at a place, and what feet and other bodies do to it. */
  sand?: GivingSand;
}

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

  private board = createBoardMesh(BEACH_BOARD_SHAPE);
  private boardDesignId = BOARD_DESIGNS[0].id;
  private surfer?: SkinnedSurfer;
  private bodyId?: SurferSettings['body'];
  private walkRig?: BeachWalkRig;
  /** `?beachWalk=full`: walk-map round 1's whole-body mapping (otherwise undefined and Codex's rig runs). */
  private fullRig?: BeachWalkFullRig;
  /** `?beachWalk=run`: beach run round 2's walk-to-run gait (otherwise undefined). */
  private runRig?: BeachRunRig;
  private runStepper?: BeachRunStepper;
  /** `?beachSit=on`: laying the board down, sitting beside it and getting up again (otherwise undefined). */
  private sit?: BeachSit;
  private readonly runPose = createRunPose();
  private readonly runHold: CarryHold = { ...CARRY_HOLD };
  /** `?beachWalk=run`: the board's outline (its own frame) and that outline in the walker's frame, for the stepper. */
  private readonly boardOutline = boardOutline();
  private readonly carried: CarriedPoint[] = [...this.boardOutline, ...this.boardOutline].map(() => ({ forward: 0, lateral: 0 }));
  /** The standing hold the board settles into once the walker stops (its nose reaches further than the running one's). */
  private readonly restHold: CarryHold = { ...CARRY_HOLD };
  private readonly restBoard: BoardHold = { position: new Vector3(), quaternion: new Quaternion(), grip: new Vector3(), fingers: new Vector3() };
  private readonly outlinePoint = new Vector3();
  /** The board hold's walk-to-run blend (0-1), eased behind the gait's. */
  private carryRun = 0;
  private readonly gait: WalkGait = { speed: 0, stepLength: 0, stepTime: 0.5, amplitude: 0, lead: 0 };
  private phase = 0;
  private startGap = 0;
  private lastDt = 0;
  /** Full mapping: the swinging foot while its toes are still down. */
  private rolling?: BeachFootContact['side'];
  private readonly legProbe = { forward: 0, drop: 0 };
  private readonly hold: BoardHold = { position: new Vector3(), quaternion: new Quaternion(), grip: new Vector3(), fingers: new Vector3() };
  private assetRequest = 0;
  private cycle = 0;
  private strideBlend = 0;
  private feet = { left: this.footAt('left'), right: this.footAt('right') };
  private nextFoot: BeachFootContact['side'] = 'left';
  private swing?: FootSwing;
  private readonly landed: BeachFootContact[] = [];
  /** `?beachSand=deep`: the feet in the sand, and the body that stands in it (surfer and board, lower than the walker's place by the feet's depth). */
  private sandFeet?: SandFeet;
  private lower = 0;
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

  /**
   * `gaitMode`: walk round 4's `?walkGait=ref` (the walk rebuilt from the smooth-walk reference), read only with
   * `?beachWalk=run`; 'today' keeps round 3's walk.
   */
  constructor(readonly mode: BeachWalkMode = beachWalkMode(), readonly gaitMode: WalkGaitMode = walkGaitMode(), private readonly canSit = beachSitOn()) {
    this.group.add(this.board);
  }

  get carriedBoard() {
    return this.board;
  }

  get skinned(): SkinnedSurfer | undefined {
    return this.surfer;
  }

  /** The full mapping's rig, for measuring (undefined with the switch off). */
  get mappedRig(): BeachWalkFullRig | undefined {
    return this.fullRig;
  }

  /** The gait the full mapping is walking (speed, step, cadence, amplitude). */
  get mappedGait(): Readonly<WalkGait> {
    return this.gait;
  }

  /** `?beachSit=on`: the surfer's sitting down, for the button and for measuring; undefined with it off. */
  get sitting(): BeachSit | undefined {
    return this.sit;
  }

  /** `?beachSand=deep`: how deep each foot stands. */
  get feetInSand(): SandFeet | undefined {
    return this.sandFeet;
  }

  /** A failed replacement retains the previous avatar. A first load can be retried from Surf. */
  async setSurfer(choice: SurferSettings): Promise<boolean> {
    const request = ++this.assetRequest;
    if (choice.body !== this.bodyId) {
      try {
        const sits = this.canSit && this.mode === 'run' ? await import('./beachSit/BeachSit') : undefined;
        const surfer = await SkinnedSurfer.load(surferFile(choice.body));
        if (request !== this.assetRequest) return this.surfer !== undefined;
        const sit = sits && new sits.BeachSit(surfer.group, sexOf(choice.body));
        const full = this.mode === 'full' ? new BeachWalkFullRig(surfer.group) : undefined;
        const run = this.mode === 'run' ? new BeachRunRig(surfer.group) : undefined;
        const rig = full || run ? undefined : new BeachWalkRig(surfer.group);
        this.surfer?.resetOcean();
        this.surfer?.group.traverse((object) => {
          if (object instanceof Mesh) for (const material of ([] as Material[]).concat(object.material)) material.dispose();
        });
        this.surfer?.group.removeFromParent();
        riderLit(surfer.group);
        this.surfer = surfer;
        this.walkRig = rig;
        this.fullRig = full;
        this.runRig = run;
        this.sit = sit;
        this.runStepper = run ? new BeachRunStepper(run, this.gaitMode !== 'today' ? { ref: true, smooth: this.gaitMode !== 'ref', human: this.gaitMode === 'human', sex: sexOf(choice.body) } : undefined) : undefined;
        this.runStepper?.reset(this.position, this.heading);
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
    this.phase = 0;
    this.strideBlend = 0;
    this.feet = { left: this.footAt('left'), right: this.footAt('right') };
    this.nextFoot = 'left';
    this.swing = undefined;
    this.landed.length = 0;
    this.carryPose.headYaw = 0;
    this.blendCarryPose(0, 1);
    // Walk round 7b: `smooth` starts each arrival from a new walker's pose and hips' plan (the run pose and the rig's
    // bridge were kept from the walk before, and the first frames jumped from them: a 13-95 rad/s per frame leg snap).
    if (this.gaitMode === 'smooth' || this.gaitMode === 'human') {
      resetRunPose(this.runPose);
      this.runRig?.resetPlan();
    }
    this.runStepper?.reset(this.position, this.heading);
    this.sit?.reset();
    this.carryRun = 0;
    this.sandFeet?.reset();
    this.standLower(0);
    this.pose();
    this.surfer?.hair?.reset();
  }

  /** The run switch's stepper (speed, gait, feet), for measuring; undefined with it off. */
  get runner(): BeachRunStepper | undefined {
    return this.runStepper;
  }

  update(dt: number, input: Vector3, terrain: BeachWalkerTerrain): readonly BeachFootContact[] {
    this.landed.length = 0;
    if (!(dt > 0) || !Number.isFinite(dt)) return this.landed;
    if (this.runStepper) {
      const landed = this.sit ? this.sit.update(dt, input, terrain, this, (stick) => this.runOn(dt, stick, terrain)) : this.runOn(dt, input, terrain);
      this.surfer?.hair?.update(dt);
      return landed;
    }
    const magnitude = Math.min(1, Math.hypot(input.x, input.z));
    if (this.fullRig) walkGait(magnitude, this.fullRig.leg, this.gait);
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
        const speed = this.fullRig ? this.gait.speed : magnitude * WALK_SPEED;
        const requested = speed * dt * (0.50 + 0.50 * this.strideBlend) * Math.cos(turn - step);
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
    this.surfer?.hair?.update(dt);
    return this.landed;
  }

  /** `?beachWalk=run`: a frame of the walk or the run. */
  private runOn(dt: number, input: Vector3, terrain: BeachWalkerTerrain): readonly BeachFootContact[] {
    const stepper = this.runStepper!;
    const step = stepper.update(dt, input, this.position, this.heading, terrain, this.runPose);
    this.heading = step.heading;
    // The board moves between its walking and running holds over about half a second (the arm re-grips it), not
    // in the 0.1 s the gait takes to cross from a run to a walk when braking.
    this.carryRun += (stepper.gait.run - this.carryRun) * (1 - Math.exp(-dt / 0.25));
    if (terrain.sand) this.poseInSand(dt, terrain, terrain.sand);
    else this.pose(terrain.heightAt);
    return step.landed;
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
    // Full mapping: its leading foot lands well ahead of the hips (the mapped reach at heel strike), so a far foot
    // that is ahead is not holding the step back; lifting it again would swing it in place while the trailing foot
    // pins the hips at its reach (the walk stuck after a turn from standing).
    if (this.fullRig && (far.x - x) * Math.sin(this.heading) + (far.z - z) * Math.cos(this.heading) > 0) return preferred;
    const farReach = Math.hypot(far.x - x, far.z - z);
    const nearReach = Math.hypot(near.x - x, near.z - z);
    return farReach > 0.24 && farReach > nearReach + 0.055 ? other : preferred;
  }

  private stepFeet(dt: number, travel: boolean, speed: number, turn: number, terrain: BeachWalkerTerrain): void {
    if (!this.swing && travel) {
      const turning = Math.abs(turn) > TURN_STEP;
      const side = this.liftNext(turning ? (turn > 0 ? 'right' : 'left') : this.nextFoot);
      const heading = this.heading + turn;
      const duration = turning ? 0.25 : this.fullRig ? this.gait.stepTime : 0.49 + 0.13 * (1 - speed);
      // Full mapping: the root's travel through the step, then the leading foot lands ahead of the hips by the
      // mapped reach at heel strike (the planted foot's line, beachWalkMap's stanceLine).
      const ahead = turning ? 0.04 : this.fullRig
        ? this.gait.speed * duration * (0.5 + 0.5 * this.strideBlend) + this.gait.lead + this.fullRig.hipForward
        : speed * (WALK_SPEED * duration * (0.85 + 0.15 * this.strideBlend) + 0.19);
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
    this.lastDt = dt;
    const t = Math.min(1, swing.elapsed / swing.duration);
    const tracked = !swing.stopping && !swing.turning;
    // The full mapping's gait phase: the right foot swings from the left heel strike to its own, then the left.
    if (this.fullRig) this.phase = ((swing.side === 'right' ? GAIT_EVENTS.leftDown : GAIT_EVENTS.rightDown) + 0.5 * t) % 1;
    if (tracked) sampleCarryStride(swing.side, t, this.strideFrame);
    const ease = tracked ? this.strideFrame.advance : t * t * (3 - 2 * t);
    const lift = tracked ? this.strideFrame.lift : Math.sin(t * Math.PI) * (swing.stopping ? 0.02 : 0.065);
    const mapped = this.fullRig !== undefined && tracked;
    this.rolling = undefined;
    if (mapped) this.mappedSwing(swing.side, t, swing, foot);
    else {
      foot.x = swing.from.x + (swing.to.x - swing.from.x) * ease;
      foot.z = swing.from.z + (swing.to.z - swing.from.z) * ease;
    }
    // A quick change of direction can leave the old destination behind the body.
    const reach = Math.hypot(foot.x - this.position.x, foot.z - this.position.z);
    // (The mapped path stays within the leg's reach on its own, and its toe-off foot is still down.)
    if (reach > MAX_STANCE_REACH && !mapped) {
      foot.x = this.position.x + (foot.x - this.position.x) * MAX_STANCE_REACH / reach;
      foot.z = this.position.z + (foot.z - this.position.z) * MAX_STANCE_REACH / reach;
    }
    foot.heading = swing.from.heading + angleTo(swing.from.heading, swing.to.heading) * ease;
    if (!mapped) foot.lift = swing.from.lift * (1 - ease) + lift;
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

  /**
   * Full mapping: the swinging foot follows the mapped ankle: the hips plus the mapped ankle's reach from them. From
   * the other foot's heel strike to the videos' toe-off its toes are still down and the ankle rolls forward over
   * them as the heel rises; then it swings. The small gap to where it was (at the start) eases out over the first
   * third and the gap to its landing target eases in over the last, so it leaves and lands exactly. Its height is
   * set by the rig from the hips (the mapped leg's length), not here.
   */
  private mappedSwing(side: BeachFootContact['side'], t: number, swing: NonNullable<BeachWalker['swing']>, foot: BeachFootPlacement): void {
    const rig = this.fullRig!;
    const start = side === 'right' ? GAIT_EVENTS.leftDown : GAIT_EVENTS.rightDown;
    const shape = { amplitude: this.gait.amplitude, blend: this.strideBlend };
    const phase = start + t * 0.5;
    this.rolling = phase <= (side === 'right' ? GAIT_EVENTS.rightOff + 1 : GAIT_EVENTS.leftOff) ? side : undefined;
    const swingDrop = rig.legAt(side, phase, shape, this.legProbe).drop;
    const supportDrop = rig.legAt(otherFoot(side), phase, shape, this.legProbe).drop;
    foot.lift = Math.max(1e-3 + 1e-6, supportDrop - swingDrop);
    const sin = Math.sin(this.heading);
    const cos = Math.cos(this.heading);
    // Along the walking line (f) and across it (to the walker's left, l).
    const along = (x: number, z: number) => (x - this.position.x) * sin + (z - this.position.z) * cos;
    const across = (x: number, z: number) => (x - this.position.x) * cos - (z - this.position.z) * sin;
    const reachNow = rig.legAt(side, phase, shape, this.legProbe).forward + rig.hipForward;
    if (swing.elapsed <= this.lastDt + 1e-9) this.startGap = along(swing.from.x, swing.from.z) - reachNow;
    const ease = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
    const remaining = this.gait.speed * (0.5 + 0.5 * this.strideBlend) * Math.max(0, swing.duration - swing.elapsed);
    const reachEnd = rig.legAt(side, start + 0.5, shape, this.legProbe).forward + rig.hipForward + remaining;
    const landGap = along(swing.to.x, swing.to.z) - reachEnd;
    const forward = reachNow + this.startGap * (1 - ease(t / 0.35)) + landGap * ease((t - 0.65) / 0.35);
    // Across, the foot keeps its track until it leaves the ground, then moves to its landing track.
    const toeOffShare = ((side === 'right' ? GAIT_EVENTS.rightOff + 1 : GAIT_EVENTS.leftOff) - start) / 0.5;
    const w = ease((t - toeOffShare) / (1 - toeOffShare));
    const side_ = across(swing.from.x, swing.from.z) * (1 - w) + across(swing.to.x, swing.to.z) * w;
    foot.x = this.position.x + sin * forward + cos * side_;
    foot.z = this.position.z + cos * forward - sin * side_;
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
    this.board = createBoardMesh(BEACH_BOARD_SHAPE, design);
    this.boardDesignId = design.id;
    this.group.add(this.board);
  }

  /** `?beachSand=deep`: the same pose, stood as deep as the feet have gone in; then the soles press the sand. */
  private poseInSand(dt: number, { heightAt }: BeachWalkerTerrain, sand: NonNullable<BeachWalkerTerrain['sand']>): void {
    const { feet, down, speed } = this.runStepper!;
    const inSand = this.sandFeet ??= new SandFeet();
    inSand.step(dt, feet, down, speed, sand.under);
    const { body } = inSand;
    this.standLower(body);
    this.runPose.sand = inSand.raise;
    this.pose((x, z) => heightAt(x, z) - body);
    inSand.soles(feet, this.runRig!, (sole) => sand.press(sole, dt));
  }

  /** The surfer and the board, `by` m under the walker's place. The walker's own place stays on the beach: the camera and the shades follow it. */
  private standLower(by: number): void {
    this.lower = by;
    if (this.surfer) this.surfer.group.position.y = 0 - by;
  }

  private pose(heightAt?: BeachWalkerTerrain['heightAt']): void {
    if (this.runRig) {
      this.group.rotation.y = this.heading;
      this.runRig.update(this.runPose, this.runStepper!.feet, this.runGrip, heightAt, this.runStepper!.down);
      return;
    }
    if (this.fullRig) {
      this.poseFull(heightAt);
      return;
    }
    const rig = this.walkRig;
    if (!rig) return;
    this.group.rotation.y = this.heading;
    this.board.position.set(rig.carrySide, rig.carryHeight, -0.20);
    // Fins out, nose slightly raised, with the upper rail braced toward the ribs.
    this.board.rotation.set(-0.28, 0, -Math.PI / 2 - 0.16);
    const { width, rocker } = BEACH_BOARD_SHAPE.curves;
    const { centerOfMass, length } = BEACH_BOARD_SHAPE;
    this.grip.set(width(GRIP_STATION) / 2 + 0.009 - centerOfMass.x,
      rocker(GRIP_STATION) - 0.038 - centerOfMass.y,
      (GRIP_STATION - 0.5) * length - centerOfMass.z);
    this.carryPose.gripDirection.set(0.12, 0.99, 0.04).applyQuaternion(this.board.getWorldQuaternion(this.boardOrientation));
    rig.update(this.cycle, this.strideBlend, this.carryGrip, heightAt, this.carryPose, this.feet);
  }

  /** `?beachWalk=full`: the board held as in Ross's clip, and every bone from the videos. */
  private poseFull(heightAt?: BeachWalkerTerrain['heightAt']): void {
    const rig = this.fullRig!;
    this.group.rotation.y = this.heading;
    rig.update({ phase: this.phase, amplitude: this.gait.amplitude, blend: this.strideBlend, headYaw: this.carryPose.headYaw,
      gripDirection: this.carryPose.gripDirection, following: this.swing && !this.swing.stopping && !this.swing.turning ? this.swing.side : undefined,
      rolling: this.rolling },
    this.feet, this.fullGrip, heightAt);
  }

  /**
   * `?beachWalk=run`: the board's hold blends from Ross's walking hold (nose about level) to the running hold of the
   * run footage (Pexels 7660363, 7660618: the board on its rail beside the hip, the arm near straight with the hand
   * under the lower rail, nose down about 30 deg, pinned without bobbing). It turns with the trunk.
   */
  private readonly runGrip = (shoulder: Vector3): Vector3 => {
    const h = this.runHold;
    const r = this.carryRun;
    const angles = carryAngles(this.runStepper!.speed, r);
    h.pitch = -angles.pitch;
    h.roll = angles.roll;
    h.toeIn = CARRY_HOLD.toeIn * (1 - 0.4 * r);
    h.trunkStation = CARRY_HOLD.trunkStation + 0.04 * r;
    h.gripStation = CARRY_HOLD.gripStation + 0.05 * r;
    h.armpitDrop = CARRY_HOLD.armpitDrop + 0.05 * r;
    h.ribsIn = CARRY_HOLD.ribsIn + 0.01 * r;
    // Walk round 8 (`?walkGait=human`): the board rocks with the stride instead of holding the walk's one angle. It turns
    // under the armpit, so its middle would rise and fall with the nose: the arm takes up part of that.
    const { on, board, nose } = this.runPose.human;
    let steady = 0;
    let turn = -(this.runPose.pelvisYaw + this.runPose.chestYaw);
    if (on > 0) {
      const share = (1 - r) * on;
      h.pitch -= (board - carryAngles(this.runStepper!.speed, 0).pitch) * share;
      turn += (nose - turn) * share;
      h.toeIn += (WALK_HUMAN_TUNING.boardToeIn - h.toeIn) * share;
      h.gripStation -= WALK_HUMAN_TUNING.boardGrip * share;
      const ahead = (0.5 - h.trunkStation) * BEACH_BOARD_SHAPE.length;
      steady = share * WALK_HUMAN_TUNING.boardSteady * ahead * (Math.sin(board) - Math.sin(WALK_HUMAN_TUNING.boardDip / 2));
    }
    fullCarryHold(BEACH_BOARD_SHAPE, shoulder, this.hold, turn, h);
    this.hold.position.y += steady;
    this.board.position.copy(this.hold.position);
    this.board.position.y -= this.lower;
    this.board.quaternion.copy(this.hold.quaternion);
    this.board.updateMatrixWorld(true);
    // The board's outline in the walker's frame (+z ahead, +x to the side), for the stepper to keep it out of walls:
    // as held now, and as it will be held standing (the hold settles into that after a stop, its nose further ahead).
    const rest = carryAngles(0, 0);
    this.restHold.pitch = -rest.pitch;
    this.restHold.roll = rest.roll;
    fullCarryHold(BEACH_BOARD_SHAPE, shoulder, this.restBoard, 0, this.restHold);
    const n = this.boardOutline.length;
    for (const [k, held] of [this.hold, this.restBoard].entries()) {
      this.boardOutline.forEach((p, i) => {
        this.outlinePoint.copy(p).applyQuaternion(held.quaternion).add(held.position);
        this.carried[k * n + i].forward = this.outlinePoint.z;
        this.carried[k * n + i].lateral = this.outlinePoint.x;
      });
    }
    this.runStepper!.carried = this.carried;
    this.runPose.gripDirection.copy(this.hold.fingers).applyQuaternion(this.board.getWorldQuaternion(this.boardOrientation));
    return this.board.localToWorld(this.grip.copy(this.hold.grip));
  };

  private readonly fullGrip = (shoulder: Vector3): Vector3 => {
    // The board rides the trunk under the armpit, turning with the chest's stride swing.
    const { sample } = this.fullRig!.report;
    fullCarryHold(BEACH_BOARD_SHAPE, shoulder, this.hold, -sample.chestYaw * this.gait.amplitude * this.strideBlend);
    this.board.position.copy(this.hold.position);
    this.board.quaternion.copy(this.hold.quaternion);
    this.board.updateMatrixWorld(true);
    this.carryPose.gripDirection.copy(this.hold.fingers).applyQuaternion(this.board.getWorldQuaternion(this.boardOrientation));
    return this.board.localToWorld(this.grip.copy(this.hold.grip));
  };
}

function angleTo(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function otherFoot(side: BeachFootContact['side']): BeachFootContact['side'] {
  return side === 'left' ? 'right' : 'left';
}

/** The board's rails and ends in its own frame, at its deck and its bottom (24 stations a side, the ends included). */
function boardOutline(): Vector3[] {
  const { width, rocker, thickness } = BEACH_BOARD_SHAPE.curves;
  const { centerOfMass, length } = BEACH_BOARD_SHAPE;
  const points: Vector3[] = [];
  for (let i = 0; i <= 23; i += 1) {
    const s = i / 23;
    const half = width(s) / 2;
    for (const side of [-1, 1]) {
      for (const up of [0, 1]) {
        points.push(new Vector3(side * half - centerOfMass.x, rocker(s) + up * thickness(s) - centerOfMass.y, (s - 0.5) * length - centerOfMass.z));
      }
    }
  }
  return points;
}
