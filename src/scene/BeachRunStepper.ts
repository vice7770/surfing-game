import { Vector3 } from 'three';
import type { BeachFootContact, BeachFootPlacement } from './BeachWalkRig';
import type { BeachRunPose } from './BeachRunRig';
import { BRAKING, createRunGait, groundAcceleration, groundSpeedShare, paceToSpeed, runGait, turnRate, type GroundFeel, type RunGait } from './beachRunGait';
import type { SurferSex } from '../game/SurferChoice';
import { REF_SPEED, smoother, stanceKnee, swingAngles, WALK_FIGURES, WALK_GAIT_TUNING, type WalkFigures } from './walkGaitRef';

/**
 * Beach run round 2 (`?beachWalk=run`): the walk-to-run stepping. Unlike the walk's one-foot-at-a-time steps, each
 * foot runs on one gait clock: it is down for the gait's duty share of each stride and swings for the rest, so a
 * walk has double support and a run has a flight. The speed eases toward the stick's (speeding up and braking at a
 * person's rates), the heading turns at the rate the speed allows (a pivot standing, an arc running), and a planted
 * foot never moves: through its stance the ankle only rolls about the heel (after a heel landing) or the ball (from
 * mid-stance to toe-off). The swinging foot lands where the hips will be at its landing, ahead by the gait's share.
 */
export interface RunTerrain {
  heightAt(x: number, z: number): number;
  canWalk(x: number, z: number, from?: { x: number; z: number }): boolean;
  /**
   * Round 3: how firm the sand is (1 wet and packed, 0 soft and dry), from the wash's memory of wet sand
   * (`beachFirmness`). Without it the sand is firm everywhere (round 2's ground).
   */
  firmnessAt?(x: number, z: number): number;
  /**
   * Round 3: the places the carried board must stay out of (the bar), apart from the ground the feet may not walk on
   * (the board may reach over water or a dune). Without it the board is not kept out of anything.
   */
  obstacleAt?(x: number, z: number): boolean;
}

/** A point of the carried board's outline in the walker's frame: `forward` along the heading, `lateral` to its right, m. */
export interface CarriedPoint { forward: number; lateral: number }

type Side = BeachFootContact['side'];
const SIDES: readonly Side[] = ['left', 'right'];
/** Half the feet's track width, walking and running (runners put their feet nearer the line), m. */
const TRACK_WALK = 0.087;
const TRACK_RUN = 0.055;
const FOOT_LENGTH = 0.25;
const SOLE_OFFSET = 0.052;
/** How far (in leg lengths, along the ground) a planted foot may trail the root before the body waits for it. */
const TETHER = 0.95;
/** Walk round 4: the share of the straight leg past which a pushing foot leaves the sand. */
const REACH_SHARE = 0.998;
/** Walk round 4: the share of the straight leg from which the steps quicken. */
const HURRY_FROM = 0.96;
/** Walk round 4: the fastest a foot leaves the sand (m/s) and turns as it leaves (rad/s). */
const LEAVE_SPEED = 3;
/** Walk round 4: how long a foot that left early lets go of the hips (s). */
const RELEASE_TIME = 0.12;
const LEAVE_TURN = 12;
/** The toes' tip ahead of the ball of the foot (the ball is the rig's toe bone), and the gap kept to a wall, m. */
const TOE_TIP = 0.06;
const WALL_GAP = 0.015;
/**
 * Half the width checked ahead for a wall: the feet's track and the foot's own half width, m. A line whose start is
 * already blocked (a table beside the walker) is not read, so the walker can still go along it.
 */
const WALL_HALF_WIDTH = 0.13;
/**
 * The carried board stops this far short of a wall (m): its nose moves a few centimetres with the arm's swing and the
 * hold's change from running to standing, after the walker stops.
 */
const BOARD_GAP = 0.09;
/** The board's outline is read ahead from its forward-most point in each lane this wide across the heading, m. */
const BOARD_LANE = 0.03;
/** The ground's slope is read this far either side of the hips along the heading, and both feel smoothed over (s). */
const GRADE_SPAN = 0.5;
const GROUND_SMOOTHING = 0.35;
/** The trunk leans into speeding up and back when braking, rad per m/s^2. */
const LEAN_PER_ACCEL = 0.03;
const GRAVITY = 9.81;
const MIN_CADENCE = 1.5;

/** Walk round 4: the rig's leg, as the reference walk's swing needs it (the hip joints as last posed, walker frame). */
interface RefLeg { thighLength: number; shinLength: number; hipJoints: Record<'left' | 'right', Vector3> }

interface FootState {
  stance: boolean;
  /** Walk round 4: the share of the stride the swing began at, its last share, and the swing's start against the FK. */
  swingFrom: number;
  lastPsi: number;
  e0: Vector3;
  fromY: number;
  /**
   * Walk round 4: the ankle as last drawn (world) and its velocity, and the foot's pitch and its rate; at toe-off, the
   * gap between the foot's velocity and the curves' (so the swing leaves at the speed the push-off had).
   */
  last: Vector3;
  velocity: Vector3;
  lastPitch: number;
  pitchRate: number;
  d0: Vector3;
  dp0: number;
  /** Walk round 4: the stance weight a foot that left early (out of reach) still holds the hips with, and for how long (s). */
  release: number;
  releaseT: number;
  /** The flat-foot ankle where the foot is planted (stance) or will land (swing). */
  plant: Vector3;
  /** The ankle as it left the sand: position (y = lift) and pitch and heading. */
  from: Vector3;
  fromPitch: number;
  fromHeading: number;
}

export class BeachRunStepper {
  speed = 0;
  /**
   * The carried board's outline in the walker's frame (the walker sets it each frame from the hold). The walker stops
   * when the board's nose reaches a wall, as a person carrying one does, and does not turn it into one.
   */
  carried: readonly CarriedPoint[] = [];
  /** The left foot's place in its stride (0 its landing), and whether the clock stands (both feet down, at rest). */
  phase = 0;
  idle = true;
  readonly gait: RunGait = createRunGait();
  readonly feet: Record<Side, BeachFootPlacement> = {
    left: { x: 0, z: 0, heading: 0, lift: 0, pitch: 0 }, right: { x: 0, z: 0, heading: 0, lift: 0, pitch: 0 },
  };
  private readonly state: Record<Side, FootState> = {
    left: {
      stance: true, plant: new Vector3(), from: new Vector3(), fromPitch: 0, fromHeading: 0, swingFrom: 0, lastPsi: 0, e0: new Vector3(), fromY: 0,
      last: new Vector3(), velocity: new Vector3(), lastPitch: 0, pitchRate: 0, d0: new Vector3(), dp0: 0, release: 0, releaseT: 0,
    },
    right: {
      stance: true, plant: new Vector3(), from: new Vector3(), fromPitch: 0, fromHeading: 0, swingFrom: 0, lastPsi: 0, e0: new Vector3(), fromY: 0,
      last: new Vector3(), velocity: new Vector3(), lastPitch: 0, pitchRate: 0, d0: new Vector3(), dp0: 0, release: 0, releaseT: 0,
    },
  };
  /** Walk round 4 (`?walkGait=ref`): the reference walk's figures for the body's sex, and its weight (1 - gait.run). */
  private readonly figures?: WalkFigures;
  private refWeight = 0;
  private amplitude = 0;
  private readonly angles = { thigh: 0, knee: 0, ankle: 0 };
  private readonly fk = new Vector3();
  private readonly fkEnd = new Vector3();
  /** Which feet are on the sand. */
  readonly down: Record<Side, boolean> = { left: true, right: true };
  private lean = 0;
  /** Round 3: the ground as the walker feels it (soft sand, the slope along the heading), smoothed. */
  readonly ground: GroundFeel = { soft: 0, grade: 0 };
  private groundReady = false;
  private roll = 0;
  private headYaw = 0;
  private accel = 0;
  private readonly landed: BeachFootContact[] = [];
  private readonly scratch = new Vector3();
  private readonly probe: BeachFootPlacement = { x: 0, z: 0, heading: 0, lift: 0, pitch: 0 };
  private readonly probe2: BeachFootPlacement = { x: 0, z: 0, heading: 0, lift: 0, pitch: 0 };
  private readonly zero = new Vector3();
  private readonly fkA = new Vector3();
  private readonly fkRate = new Vector3();
  private readonly landRate = new Vector3();

  /** `ankleHeight` and `ballForward` are the rig's foot (the ankle's rest height, the ball ahead of the ankle). */
  constructor(private readonly foot: { ankleHeight: number; ballForward: number; heelBack: number; legLength: number } & Partial<RefLeg>,
    walk?: { ref: boolean; sex: SurferSex }) {
    if (walk?.ref && foot.thighLength && foot.shinLength && foot.hipJoints) this.figures = WALK_FIGURES[walk.sex];
  }

  /** Walk round 4: whether the reference walk is on (`?walkGait=ref`). */
  get reference(): boolean {
    return this.figures !== undefined;
  }

  reset(position: Vector3, heading: number): void {
    this.speed = 0;
    this.phase = 0;
    this.idle = true;
    this.lean = 0;
    this.roll = 0;
    this.headYaw = 0;
    this.accel = 0;
    this.groundReady = false;
    for (const side of SIDES) {
      const s = this.state[side];
      this.restAnkle(side, position, heading, 0, s.plant);
      s.stance = true;
      s.from.copy(s.plant);
      s.fromPitch = 0;
      s.fromHeading = heading;
      s.swingFrom = 0;
      s.lastPsi = 0;
      Object.assign(this.feet[side], { x: s.plant.x, z: s.plant.z, heading, lift: 0, pitch: 0 });
    }
  }

  /**
   * One frame. `input` is the stick in the world (its length the pace, 0-1). Moves `position` and returns the new
   * heading and the feet that landed this frame.
   */
  update(dt: number, input: Vector3, position: Vector3, heading: number, terrain: RunTerrain, pose: BeachRunPose): { heading: number; landed: readonly BeachFootContact[] } {
    this.landed.length = 0;
    pose.dt = dt;
    this.feel(dt, position, heading, terrain);
    const pace = Math.min(1, Math.hypot(input.x, input.z));
    let want = paceToSpeed(pace);
    want *= groundSpeedShare(want, this.ground);
    let error = 0;
    if (pace > 1e-4) {
      error = angleTo(heading, Math.atan2(input.x, input.z));
      // A sharp change of direction is made slowly: brake into it, and slow with the angle still to turn.
      if (Math.abs(error) > Math.PI / 2) want = Math.min(want, 0.5);
      else want *= 0.55 + 0.45 * Math.cos(Math.min(Math.abs(error), Math.PI / 2));
    }
    // A wall ahead: the speed that still stops with the toes at the wall (`room`, its distance along the heading).
    const room = this.room(position, heading, terrain);
    const blocked = pace > 1e-4 && room < 0.02;
    want = blocked ? 0 : Math.min(want, Math.sqrt(2 * BRAKING * room));
    const before = this.speed;
    // Walk round 4: a walk comes to rest over about two steps (round 3 stopped in one), mixed in by the walk's weight.
    const braking = this.figures ? BRAKING + (WALK_BRAKING - BRAKING) * this.refWeight : BRAKING;
    this.speed = want > this.speed ? Math.min(want, this.speed + groundAcceleration(this.ground) * dt) : Math.max(want, this.speed - braking * dt);
    const rate = turnRate(this.speed);
    const turned = Math.max(-rate * dt, Math.min(rate * dt, error));
    // The board is not swung into a wall: a turn that would put more of it inside is held (the walker goes on
    // straight until it clears, or stops).
    if (turned === 0 || this.boardInside(position, heading + turned, terrain) <= this.boardInside(position, heading, terrain)) heading += turned;

    // The root moves along the heading unless the body's front would enter a blocked place, or a planted foot would be
    // left out of the leg's reach (the body waits for that foot's step).
    if (this.speed > 0 && !this.idle) {
      const reach = TETHER * this.foot.legLength;
      for (const side of SIDES) {
        const plant = this.state[side].plant;
        const away = (position.x - plant.x) * Math.sin(heading) + (position.z - plant.z) * Math.cos(heading);
        if (this.down[side] && away > 0 && Math.hypot(position.x - plant.x, position.z - plant.z) > reach) this.speed = Math.max(0, this.speed - BRAKING * 3 * dt);
      }
    }
    if (this.speed > 0) {
      // Never past the stopping line (the braking lands on it; a turn toward the wall can bring it closer).
      const step = Math.min(this.speed * dt, this.room(position, heading, terrain));
      const x = position.x + Math.sin(heading) * step;
      const z = position.z + Math.cos(heading) * step;
      if (step > 0 && terrain.canWalk(x, z, position)) {
        position.set(x, terrain.heightAt(x, z), z);
        if (step < this.speed * dt) this.speed = step / dt;
      } else this.speed = 0;
    }
    this.accel += ((this.speed - before) / dt - this.accel) * (1 - Math.exp(-8 * dt));

    const g = runGait(this.speed, this.gait, this.ground);
    if (this.figures) this.refGait(g);
    // Pushing the stick into a wall stands still (a turn away from it still steps round).
    const wantsMove = (pace > 1e-4 && !blocked) || this.speed > 0.02;
    if (this.idle && (wantsMove || !this.atRest(position, heading))) {
      this.idle = false;
      // The first step is taken by the foot furthest from where the walker is going (the one left behind a turn).
      const toward = pace > 1e-4 ? Math.atan2(input.x, input.z) : heading;
      const off = (side: Side) => {
        const rest = this.restAnkle(side, position, toward, 0.1, this.scratch);
        return Math.hypot(this.state[side].plant.x - rest.x, this.state[side].plant.z - rest.z) + 0.3 * Math.abs(angleTo(this.feet[side].heading, toward));
      };
      this.phase = off('left') >= off('right') ? g.duty : (g.duty + 0.5) % 1;
    }
    if (!this.idle) {
      this.phase = (this.phase + dt * Math.max(MIN_CADENCE, g.cadence) / 2 * this.hurry(position, heading, terrain)) % 1;
      this.stepFeet(dt, position, heading, terrain);
      if (!wantsMove && this.state.left.stance && this.state.right.stance && this.atRest(position, heading)) this.idle = true;
    }
    if (this.idle) for (const side of SIDES) { this.feet[side].lift = 0; this.feet[side].pitch = 0; this.down[side] = true; }

    // The body's channels.
    const w = this.idle ? 0 : Math.min(1, this.speed / 0.6);
    const cycle = 2 * Math.PI * this.phase;
    // Walking, the hips are lowest just after each landing (both legs spread) and highest over the planted foot;
    // running, lowest at mid-stance (the leg's spring) and highest in the flight.
    const low = 0.03 + (g.duty / 2 - 0.03) * g.run;
    pose.hipHeight = (-g.sink - g.bounce * (1 + Math.cos(4 * Math.PI * (this.phase - low))) / 2) * w;
    pose.hipForward = 0;
    // The hips sway over the planted foot walking, less running.
    pose.hipSide = Math.sin(cycle - g.duty * Math.PI) * 0.018 * (1 - 0.6 * g.run) * w;
    const leanTarget = (g.lean + LEAN_PER_ACCEL * Math.max(-3, Math.min(3, this.accel))) * Math.min(1, this.speed / 0.4 + 0.2);
    this.lean += (leanTarget - this.lean) * (1 - Math.exp(-6 * dt));
    pose.lean = this.lean;
    // The lean is the trunk line's from vertical once moving (the rig turns each body to it); standing, the rest pose.
    pose.trunkLine = Math.min(1, this.speed / 0.6) * (this.idle ? 0 : 1);
    pose.handRun = g.run;
    // Into a turn, the body leans as the turn's acceleration asks (limited), toward the inside.
    const omega = dt > 0 ? turned / dt : 0;
    const rollTarget = Math.max(-0.25, Math.min(0.25, Math.atan(this.speed * omega / GRAVITY)));
    this.roll += (rollTarget - this.roll) * (1 - Math.exp(-6 * dt));
    pose.roll = -this.roll;
    pose.hipSide += Math.sin(-this.roll) * 0.25;
    // The left hip comes forward as the left leg reaches (its landing at phase 0); the chest turns against it.
    pose.pelvisYaw = g.pelvisTurn * Math.cos(cycle) * w;
    pose.chestYaw = -(g.pelvisTurn + g.chestTurn) * Math.cos(cycle) * w;
    // The free (left) arm swings forward with the right leg.
    pose.armSwing = -g.armSwing * Math.cos(cycle) * w + 0.06 * g.run;
    pose.elbow = g.elbow * Math.max(w, 0.4) + 0.35 * (1 - Math.max(w, 0.4));
    if (this.figures) this.refBody(pose, cycle, w);
    const look = Math.max(-0.35, Math.min(0.35, (error - turned) * 0.6));
    this.headYaw += (look - this.headYaw) * (1 - Math.exp(-10 * dt));
    pose.headYaw = this.headYaw;
    return { heading, landed: this.landed };
  }

  /**
   * How far the hips may still go along the heading before the toes of a foot at rest beside them would reach a
   * blocked place (less a small gap), m; Infinity with nothing within the braking distance. Three lines are read
   * (the middle and either foot's outside edge), each in 4 cm steps and then to the centimetre.
   */
  private room(position: Vector3, heading: number, terrain: RunTerrain): number {
    const front = this.foot.ballForward + TOE_TIP + WALL_GAP;
    const reach = front + this.speed * this.speed / (2 * BRAKING) + 0.6;
    const sin = Math.sin(heading);
    const cos = Math.cos(heading);
    let best = Infinity;
    for (const lateral of [0, WALL_HALF_WIDTH, -WALL_HALF_WIDTH]) {
      const ox = position.x + cos * lateral;
      const oz = position.z - sin * lateral;
      const free = (d: number) => terrain.canWalk(ox + sin * d, oz + cos * d, position);
      if (lateral !== 0 && !free(0)) continue;
      let clear = 0;
      for (let d = 0.04; d <= Math.min(reach, best + front); d += 0.04) {
        if (!free(d)) {
          let lo = clear;
          let hi = d;
          while (hi - lo > 0.005) { const mid = (lo + hi) / 2; if (free(mid)) lo = mid; else hi = mid; }
          best = Math.min(best, lo - front);
          break;
        }
        clear = d;
      }
    }
    // The carried board's front along each line across the heading (its forward-most point in each lane).
    if (terrain.obstacleAt && this.carried.length) {
      const lanes = new Map<number, CarriedPoint>();
      for (const p of this.carried) {
        const lane = Math.round(p.lateral / BOARD_LANE);
        if (p.forward > (lanes.get(lane)?.forward ?? -Infinity)) lanes.set(lane, p);
      }
      const boardReach = this.speed * this.speed / (2 * BRAKING) + 0.6;
      for (const { forward, lateral } of lanes.values()) {
        const ox = position.x + cos * lateral + sin * forward;
        const oz = position.z - sin * lateral + cos * forward;
        const free = (d: number) => !terrain.obstacleAt!(ox + sin * d, oz + cos * d);
        if (!free(0)) continue;
        let clear = 0;
        for (let d = 0.04; d <= Math.min(boardReach, best + BOARD_GAP); d += 0.04) {
          if (!free(d)) {
            let lo = clear;
            let hi = d;
            while (hi - lo > 0.005) { const mid = (lo + hi) / 2; if (free(mid)) lo = mid; else hi = mid; }
            best = Math.min(best, lo - BOARD_GAP);
            break;
          }
          clear = d;
        }
      }
    }
    return Number.isFinite(best) ? Math.max(0, best) : Infinity;
  }

  /** How many of the carried board's outline points would be inside an obstacle at this place and heading. */
  private boardInside(position: Vector3, heading: number, terrain: RunTerrain): number {
    if (!terrain.obstacleAt || !this.carried.length) return 0;
    const sin = Math.sin(heading);
    const cos = Math.cos(heading);
    let inside = 0;
    for (const p of this.carried) {
      if (terrain.obstacleAt(position.x + cos * p.lateral + sin * p.forward, position.z - sin * p.lateral + cos * p.forward)) inside += 1;
    }
    return inside;
  }

  /** The ground under the hips as the walker feels it: the sand's softness and the slope along the heading. */
  private feel(dt: number, position: Vector3, heading: number, terrain: RunTerrain): void {
    const soft = 1 - Math.max(0, Math.min(1, terrain.firmnessAt?.(position.x, position.z) ?? 1));
    const sx = Math.sin(heading) * GRADE_SPAN;
    const sz = Math.cos(heading) * GRADE_SPAN;
    const grade = (terrain.heightAt(position.x + sx, position.z + sz) - terrain.heightAt(position.x - sx, position.z - sz)) / (2 * GRADE_SPAN);
    const k = this.groundReady ? 1 - Math.exp(-dt / GROUND_SMOOTHING) : 1;
    this.ground.soft += (soft - this.ground.soft) * k;
    this.ground.grade += ((Number.isFinite(grade) ? grade : 0) - this.ground.grade) * k;
    this.groundReady = true;
  }

  private atRest(position: Vector3, heading: number): boolean {
    for (const side of SIDES) {
      this.restAnkle(side, position, heading, 0, this.scratch);
      const s = this.state[side];
      if (Math.hypot(s.plant.x - this.scratch.x, s.plant.z - this.scratch.z) > 0.05) return false;
      if (Math.abs(angleTo(this.feet[side].heading, heading)) > 0.35) return false;
    }
    return true;
  }

  private restAnkle(side: Side, position: Vector3, heading: number, ahead: number, out: Vector3, track = TRACK_WALK): Vector3 {
    const lateral = side === 'left' ? track : -track;
    return out.set(position.x + Math.cos(heading) * lateral + Math.sin(heading) * ahead, 0,
      position.z - Math.sin(heading) * lateral + Math.cos(heading) * ahead);
  }

  private stepFeet(dt: number, position: Vector3, heading: number, terrain: RunTerrain): void {
    const g = this.gait;
    const stride = 2 / Math.max(MIN_CADENCE, g.cadence);
    for (const side of SIDES) {
      const s = this.state[side];
      const foot = this.feet[side];
      const psi = side === 'left' ? this.phase : (this.phase + 0.5) % 1;
      if (this.figures) {
        // The ankle as the rig last drew it (it writes a pushing foot back), and its velocity.
        const y = terrain.heightAt(foot.x, foot.z) + this.foot.ankleHeight + foot.lift;
        if (dt > 0) {
          s.velocity.set(foot.x - s.last.x, y - s.last.y, foot.z - s.last.z).divideScalar(dt);
          s.pitchRate = (foot.pitch - s.lastPitch) / dt;
        }
        s.last.set(foot.x, y, foot.z);
        s.lastPitch = foot.pitch;
      }
      let stance = psi < g.duty;
      // Walk round 4: a foot that has left the sand swings until its stride wraps (its landing), even if the duty share
      // grows past it as the gait slows from a jog: round 3 put it back down in the air, 9 cm from where it hung.
      if (this.figures && !s.stance) stance = psi < s.lastPsi - 0.5;
      // Walk round 4: a pushing foot the leg no longer reaches (speeding up from a stand) leaves the sand, as a
      // person's does once the leg is straight, rather than holding the hips down to it.
      else if (this.figures && this.refWeight > 0 && stance && s.stance && psi > 0.5 && this.outOfReach(side, position, heading, terrain)) {
        stance = false;
        s.release = 1 - smoother((psi - 0.5) / Math.max(0.04, g.duty - 0.51));
        s.releaseT = 0;
      }
      if (!s.stance) s.releaseT += dt;
      else if (stance) s.release = 0;
      const lastPsi = s.lastPsi;
      s.lastPsi = psi;
      this.down[side] = stance;
      if (stance && !s.stance) {
        // Landing: the foot is where its swing ended.
        s.stance = true;
        // Where the swing put it: the flat ankle under the landing ankle (the landing pitch's offset taken off).
        foot.heading = heading;
        const touch = this.ankleAt(this.scratch.set(0, 0, 0), heading, this.stancePitch(0), this.probe);
        s.plant.set(foot.x - touch.x, 0, foot.z - touch.z);
        this.ankleAt(s.plant, foot.heading, this.stancePitch(0), foot);
        if (Math.hypot(s.plant.x - s.from.x, s.plant.z - s.from.z) > 0.015 && terrain.canWalk(s.plant.x, s.plant.z)) {
          this.landed.push({
            side, heading: foot.heading, length: FOOT_LENGTH,
            x: s.plant.x + Math.sin(foot.heading) * SOLE_OFFSET, z: s.plant.z + Math.cos(foot.heading) * SOLE_OFFSET,
          });
        }
      } else if (!stance && s.stance) {
        s.stance = false;
        s.from.set(foot.x, foot.lift, foot.z);
        s.fromPitch = foot.pitch;
        s.fromHeading = foot.heading;
        if (this.figures) {
          // The swing starts where the foot was last drawn (the frame before), so this frame already moves it on.
          s.swingFrom = lastPsi < psi ? lastPsi : psi;
          s.fromY = terrain.heightAt(foot.x, foot.z) + this.foot.ankleHeight + foot.lift;
          const back = (psi - s.swingFrom) * stride * this.speed;
          const then = this.fkA.set(position.x - Math.sin(heading) * back, position.y, position.z - Math.cos(heading) * back);
          const fk = this.swingFk(side, s.swingFrom, then, heading, this.fkEnd);
          s.e0.set(foot.x - fk.x, s.fromY - fk.y, foot.z - fk.z);
          // The foot leaves at the speed it had: the gap to the curves' own (the hip carried at the body's speed).
          this.fkVelocity(side, s.swingFrom, position, heading, stride, s.d0);
          // (No faster than a walker's foot can leave: a jump in the drawn foot is not carried into the swing.)
          s.d0.subVectors(s.velocity.clampLength(0, LEAVE_SPEED), s.d0);
          s.dp0 = Math.max(-LEAVE_TURN, Math.min(LEAVE_TURN, s.pitchRate)) - this.swingPitchRate(s.swingFrom, stride);
        }
      }
      if (stance) {
        this.ankleAt(s.plant, foot.heading, this.stancePitch(psi / g.duty), foot);
        continue;
      }
      if (this.figures && this.refWeight > 0) {
        this.refSwing(dt, side, psi, position, heading, stride, terrain);
        continue;
      }
      // Swing: from where it left toward where it will land (updated each frame, so it follows the heading and speed).
      const t = (psi - g.duty) / (1 - g.duty);
      const left = (1 - psi) * stride;
      this.landing(side, position, heading, stride, s.plant, terrain, left);
      const end = this.ankleAt(s.plant, heading, this.stancePitch(0), { x: 0, z: 0, heading: 0, lift: 0, pitch: 0 });
      const along = smooth(Math.pow(t, g.heelKick));
      // A foot swings no faster than a person's can (about three times the body's speed at a run): a sudden turn
      // moves the landing, and the foot follows it rather than jumping.
      const limit = Math.max(4.5, 3 * this.speed) * dt;
      const nx = s.from.x + (end.x - s.from.x) * along;
      const nz = s.from.z + (end.z - s.from.z) * along;
      const move = Math.hypot(nx - foot.x, nz - foot.z);
      const k = move > limit ? limit / move : 1;
      foot.x += (nx - foot.x) * k;
      foot.z += (nz - foot.z) * k;
      const arc = Math.sin(Math.PI * Math.pow(t, 0.8));
      foot.lift = s.from.y * (1 - t) + end.lift * t + g.swingLift * arc * Math.min(1, this.speed / 0.5 + 0.35);
      foot.heading = s.fromHeading + angleTo(s.fromHeading, heading) * smooth(t);
      // Toes trail down after toe-off, then the foot sets for its landing.
      foot.pitch = s.fromPitch * (1 - smooth(t / 0.6)) + end.pitch * smooth((t - 0.5) / 0.5);
    }
  }

  /**
   * Walk round 4: how much quicker the steps come while a planted foot behind nears the end of the leg's reach (a
   * walker speeding up from a stand steps quicker, rather than leave the foot behind: up to twice the cadence).
   */
  private hurry(position: Vector3, heading: number, terrain: RunTerrain): number {
    // Only while speeding up: a steady walk's trailing leg is near straight at every toe-off.
    const speeding = smoother((this.accel - 0.2) / 0.8);
    if (!this.figures || !(this.refWeight > 0) || !(speeding > 0)) return 1;
    let most = 0;
    for (const side of SIDES) {
      if (!this.state[side].stance) continue;
      const share = this.reachShare(side, position, heading, terrain, true);
      most = Math.max(most, share);
    }
    return 1 + this.refWeight * speeding * smoother((most - HURRY_FROM) / (REACH_SHARE - HURRY_FROM));
  }

  /** Walk round 4: whether the hip joint (as last drawn) is further from the foot's ankle than the straight leg. */
  private outOfReach(side: Side, position: Vector3, heading: number, terrain: RunTerrain): boolean {
    return this.reachShare(side, position, heading, terrain, false) > REACH_SHARE;
  }

  /** Walk round 4: the hip joint's distance to a foot's ankle as a share of the straight leg (0 if `behind` and it is ahead). */
  private reachShare(side: Side, position: Vector3, heading: number, terrain: RunTerrain, behind: boolean): number {
    const foot = this.feet[side];
    const j = this.foot.hipJoints![side];
    const sin = Math.sin(heading);
    const cos = Math.cos(heading);
    const hx = position.x + cos * j.x + sin * j.z;
    const hz = position.z - sin * j.x + cos * j.z;
    if (behind && (hx - foot.x) * sin + (hz - foot.z) * cos <= 0) return 0;
    const dy = position.y + j.y - (terrain.heightAt(foot.x, foot.z) + this.foot.ankleHeight + foot.lift);
    return Math.hypot(hx - foot.x, dy, hz - foot.z) / (this.foot.thighLength! + this.foot.shinLength!);
  }

  /** Walk round 4: the walk's numbers from the reference figures, weighted by 1 - gait.run (the jog and run are round 3's). */
  private refGait(g: RunGait): void {
    const fig = this.figures!;
    const w = 1 - g.run;
    this.refWeight = w;
    if (w <= 0) { this.amplitude = 0; return; }
    const v = Math.max(0, this.speed);
    const soft = Math.max(0, Math.min(1, this.ground.soft));
    const grade = Math.max(-0.3, Math.min(0.3, this.ground.grade));
    const asked = v / groundSpeedShare(v, { soft, grade: 0 });
    // Cadence: the body's own figure at the reference walk, growing with the square root of the speed.
    const todayWalk = 1.35 + 0.42 * Math.min(asked, 2.3);
    const refWalk = fig.cadence * Math.sqrt(Math.max(asked, 0.05) / REF_SPEED);
    const hillCadence = grade >= 0 ? 1 + 0.64 * grade : 1 + 0.4 * grade;
    g.cadence += w * (refWalk - todayWalk) * (1 - 0.04 * soft) * hillCadence;
    // How big this step is against the reference walk's (angles scale with it).
    const step = v / Math.max(MIN_CADENCE, g.cadence);
    this.amplitude = Math.min(1, step / (REF_SPEED / fig.cadence));
    g.lean += w * ((1 * DEG + (fig.lean - 1 * DEG) * Math.min(1, v / REF_SPEED)) - (1.0 * DEG + 0.75 * DEG * Math.min(v, 2)));
    g.pelvisTurn += w * (fig.pelvisTurn - 4 * DEG) * smooth(v / REF_SPEED);
    g.chestTurn += w * (fig.shoulderTurn - 3 * DEG) * smooth(v / REF_SPEED);
    // The heel lands about 15 deg toes up (the shank's lean, the ankle neutral); toe-off about 55 deg toes down.
    g.landPitch += w * 5 * DEG * smooth(v / 1.2);
    g.pushPitch += w * 10 * DEG * smooth(v / 1.2);
    // The heel lands ahead of the hips by the body's figure (the leg nearly straight at contact).
    g.landAhead += w * (fig.landAhead - 0.42);
  }

  /** Walk round 4: the knee targets the hips follow, the pelvis's drop, the hips' sway and the free arm. */
  private refBody(pose: BeachRunPose, cycle: number, moving: number): void {
    const w = this.refWeight;
    pose.ref = 0;
    pose.pelvisDrop = 0;
    if (w <= 0) return;
    const fig = this.figures!;
    const g = this.gait;
    const amp = this.amplitude;
    // The hips follow the knee targets once walking (they come from the standing pose's height over the first 0.3 m/s).
    pose.ref = w * (this.idle ? 0 : smoother(this.speed / 0.3));
    for (const side of SIDES) {
      const psi = side === 'left' ? this.phase : (this.phase + 0.5) % 1;
      // The stance leg holds the hips through the other's landing (it lets go from 50 % to just before its toe-off, as
      // the other leg reaches down to land from 88 %), so the hips sink in the double support; the pushing foot rolls
      // up on its ball as far as its knee asks.
      if (this.state[side].stance) {
        pose.kneeTarget[side] = stanceKnee(psi, fig.kneeLoad, amp);
        pose.kneeWeight[side] = 1 - smoother((psi - 0.5) / Math.max(0.04, g.duty - 0.51));
        pose.pushSolve[side] = smoother((psi - 0.4) / 0.08);
      } else {
        pose.kneeTarget[side] = swingAngles(psi, fig.kneePeak, amp, this.angles).knee;
        pose.kneeWeight[side] = smoother((psi - 0.75) / 0.25);
        pose.pushSolve[side] = 0;
        // A foot that left early lets go of the hips over RELEASE_TIME (the hips do not jump up in a frame).
        const s = this.state[side];
        const release = s.release * (1 - smoother(s.releaseT / RELEASE_TIME));
        if (release > pose.kneeWeight[side]) {
          pose.kneeTarget[side] = stanceKnee(Math.min(psi, g.duty), fig.kneeLoad, amp);
          pose.kneeWeight[side] = release;
        }
      }
    }
    // The swing side's hip drops (the left most at 65 %, after its toe-off), and the hips sway over the stance foot
    // (the left most at 25 %, so the head, a little behind, is over the foot at about 30 %).
    pose.pelvisDrop = w * moving * fig.pelvisDrop * amp * Math.cos(2 * Math.PI * (this.phase - 0.15));
    const todaySway = Math.sin(cycle - g.duty * Math.PI) * 0.018 * (1 - 0.6 * g.run) * moving;
    pose.hipSide += w * (fig.sway * amp * Math.cos(2 * Math.PI * (this.phase - 0.25)) * moving - todaySway);
    // The free arm swings opposite its leg (forward at the right heel's contact), joining as the first step ends.
    const arm = smoother((this.speed - 0.25) / 0.9);
    const range = fig.armRange * WALK_GAIT_TUNING.armSwing;
    const swing = (fig.armMean - range / 2 * Math.cos(cycle)) * arm;
    const elbow = 0.35 + (fig.elbowBack + (fig.elbowForward - fig.elbowBack) * (1 - Math.cos(cycle)) / 2 - 0.35) * arm;
    pose.armSwing += (swing - pose.armSwing) * w;
    pose.elbow += (elbow - pose.elbow) * w;
  }

  /** Walk round 4: the swing ankle (world) by forward kinematics from the hip joint, at a share of the stride. */
  private swingFk(side: Side, share: number, position: Vector3, heading: number, out: Vector3): Vector3 {
    const a = swingAngles(share, this.figures!.kneePeak, this.amplitude, this.angles);
    const L1 = this.foot.thighLength!;
    const L2 = this.foot.shinLength!;
    const j = this.foot.hipJoints![side];
    const sin = Math.sin(heading);
    const cos = Math.cos(heading);
    const hx = position.x + cos * j.x + sin * j.z;
    const hz = position.z - sin * j.x + cos * j.z;
    const f = L1 * Math.sin(a.thigh) + L2 * Math.sin(a.thigh - a.knee);
    const d = L1 * Math.cos(a.thigh) + L2 * Math.cos(a.thigh - a.knee);
    return out.set(hx + sin * f, position.y + j.y - d, hz + cos * f);
  }

  /**
   * Walk round 4: the swinging side's hip joint height when its foot lands (the hips `travel` further on): the rig's
   * smooth minimum of the landing leg at its contact knee and the other leg at its knee for its own 50 %.
   */
  private landingHips(side: Side, position: Vector3, heading: number, travel: number, end: BeachFootPlacement, endY: number, terrain: RunTerrain): number {
    const fig = this.figures!;
    const L1 = this.foot.thighLength!;
    const L2 = this.foot.shinLength!;
    const reach = (k: number) => Math.sqrt(L1 * L1 + L2 * L2 + 2 * L1 * L2 * Math.cos(k));
    const sin = Math.sin(heading);
    const cos = Math.cos(heading);
    const height = (s: Side, ax: number, ay: number, az: number, k: number) => {
      const j = this.foot.hipJoints![s];
      const hx = position.x + cos * j.x + sin * j.z + sin * travel;
      const hz = position.z - sin * j.x + cos * j.z + cos * travel;
      return ay + Math.sqrt(Math.max(0, reach(k) ** 2 - (hx - ax) ** 2 - (hz - az) ** 2)) + (this.foot.hipJoints![side].y - j.y);
    };
    const lead = height(side, end.x, endY, end.z, Math.max(2.5 * DEG, swingAngles(1, fig.kneePeak, this.amplitude, this.angles).knee));
    const other: Side = side === 'left' ? 'right' : 'left';
    const o = this.state[other];
    const ankle = this.ankleAt(o.plant, this.feet[other].heading, this.stancePitch(0.5 / this.gait.duty), this.probe2);
    const trail = height(other, ankle.x, terrain.heightAt(ankle.x, ankle.z) + this.foot.ankleHeight + ankle.lift, ankle.z, stanceKnee(0.5, fig.kneeLoad, this.amplitude));
    const low = Math.min(lead, trail);
    return low - SOFT_MIN_HIPS * Math.log(Math.exp(-(lead - low) / SOFT_MIN_HIPS) + Math.exp(-(trail - low) / SOFT_MIN_HIPS));
  }

  /** Walk round 4: the curves' ankle velocity (world) at a share of the stride, the hip carried at the body's speed. */
  private fkVelocity(side: Side, share: number, position: Vector3, heading: number, stride: number, out: Vector3): Vector3 {
    const e = 1e-3;
    this.swingFk(side, share - e, position, heading, this.fkA);
    this.swingFk(side, share, position, heading, out);
    out.sub(this.fkA).divideScalar(e * stride);
    out.x += Math.sin(heading) * this.speed;
    out.z += Math.cos(heading) * this.speed;
    return out;
  }

  /** The curves' foot pitch rate, rad/s. */
  private swingPitchRate(share: number, stride: number): number {
    const e = 1e-3;
    return (this.swingPitch(share) - this.swingPitch(share - e)) / (e * stride);
  }

  /** A planted foot's ankle velocity just after its heel lands (it rolls about the heel toward flat), m/s. */
  private landingVelocity(heading: number, stride: number, out: Vector3): Vector3 {
    const e = 1e-3;
    const g = this.gait;
    const a = this.ankleAt(this.zero, heading, this.stancePitch(0), this.probe2);
    const ax = a.x; const ay = a.lift; const az = a.z;
    const b = this.ankleAt(this.zero, heading, this.stancePitch(e / g.duty), this.probe2);
    return out.set(b.x - ax, b.lift - ay, b.z - az).divideScalar(e * stride);
  }

  /** A planted foot's pitch rate just after its heel lands, rad/s. */
  private landPitchRate(stride: number): number {
    const e = 1e-3;
    return (this.stancePitch(e / this.gait.duty) - this.stancePitch(0)) / (e * stride);
  }

  /** The swing foot's pitch (+ toes down) the angles give: the shank's lean and the ankle. */
  private swingPitch(share: number): number {
    const a = swingAngles(share, this.figures!.kneePeak, this.amplitude, this.angles);
    return -(a.thigh - a.knee) - a.ankle;
  }

  /**
   * Walk round 4: the swing from the reference's thigh and knee curves (forward kinematics from the hip), carried from
   * where the foot left to where it lands by a blend that adds nothing to the joints' speed at either end. Mixed with
   * round 3's swing by the walk's weight.
   */
  private refSwing(dt: number, side: Side, psi: number, position: Vector3, heading: number, stride: number, terrain: RunTerrain): void {
    const g = this.gait;
    const s = this.state[side];
    const foot = this.feet[side];
    const w = this.refWeight;
    const a = this.foot.ankleHeight;
    const t = Math.max(0, Math.min(1, (psi - s.swingFrom) / Math.max(1e-6, 1 - s.swingFrom)));
    this.landing(side, position, heading, stride, s.plant, terrain, (1 - psi) * stride);
    const end = this.ankleAt(s.plant, heading, this.stancePitch(0), this.probe);
    const endY = terrain.heightAt(end.x, end.z) + a + end.lift;
    // The hip carries on forward until the landing: where the curves would put the ankle then, against the landing.
    const travel = this.speed * (1 - psi) * stride;
    // And the hips will have come down into the double support by then: as low as the two legs allow at their knee
    // targets for the landing (the rig's smooth minimum at that moment), against the height they are at now.
    const hipNow = position.y + this.foot.hipJoints![side].y;
    const hipThen = this.landingHips(side, position, heading, travel, end, endY, terrain);
    const fkEnd = this.swingFk(side, 1, position, heading, this.fkEnd);
    const e1 = fkEnd.set(end.x - fkEnd.x - Math.sin(heading) * travel, endY - fkEnd.y + (hipNow - hipThen) * (1 - smoother((t - 0.8) / 0.2)), end.z - fkEnd.z - Math.cos(heading) * travel);
    const fk = this.swingFk(side, psi, position, heading, this.fk);
    // The gap to where the foot left fades by mid-swing, the gap to the landing comes in from 30 % (each with no speed
    // of its own at either end), so the late swing is the curves' own leg and stays within its reach.
    const k0 = smoother(t / 0.5);
    const k1 = smoother((t - 0.3) / 0.7);
    // The foot leaves at the push-off's speed and lands at the stance's (a planted foot rolling on its heel): terms
    // that add those speeds' gaps to the curves' over the swing's first and last third and nothing to the place.
    const span = Math.max(1e-3, (1 - s.swingFrom) * stride);
    const u0 = Math.min(1, t / HERMITE_SPAN);
    const u1 = Math.min(1, (1 - t) / HERMITE_SPAN);
    const h0 = span * t * (1 - u0) * (1 - u0);
    const h1 = -span * (1 - t) * (1 - u1) * (1 - u1);
    const d1 = this.fkVelocity(side, 1, position, heading, stride, this.fkRate);
    this.landingVelocity(heading, stride, this.landRate);
    d1.subVectors(this.landRate, d1);
    const dp1 = this.landPitchRate(stride) - this.swingPitchRate(1, stride);
    let x = fk.x + (1 - k0) * s.e0.x + k1 * e1.x + h0 * s.d0.x + h1 * d1.x;
    let y = fk.y + (1 - k0) * s.e0.y + k1 * e1.y + h0 * s.d0.y + h1 * d1.y;
    let z = fk.z + (1 - k0) * s.e0.z + k1 * e1.z + h0 * s.d0.z + h1 * d1.z;
    let pitch = this.swingPitch(psi) + (1 - k0) * (s.fromPitch - this.swingPitch(s.swingFrom)) + k1 * (end.pitch - this.swingPitch(1))
      + h0 * s.dp0 + h1 * dp1;
    let lift = y - terrain.heightAt(x, z) - a;
    // The sole clears the sand by about a centimetre mid-swing (a soft floor, so the foot's speed stays continuous).
    const { ballForward: b, heelBack: h } = this.foot;
    const sp = Math.sin(pitch);
    const cp = Math.cos(pitch);
    const lowest = Math.min(h * sp - a * cp, -b * sp - a * cp, -(b + TOE_TIP) * sp - a * cp);
    const middle = smoother(t / 0.3) * smoother((1 - t) / 0.3);
    lift += middle * softplus(0.014 - (a + lift + lowest), 0.008);
    if (w < 1) {
      // Round 3's swing, as in `stepFeet`.
      const t3 = Math.max(0, Math.min(1, (psi - g.duty) / (1 - g.duty)));
      const along = smooth(Math.pow(t3, g.heelKick));
      const arc = Math.sin(Math.PI * Math.pow(t3, 0.8));
      const lift3 = s.from.y * (1 - t3) + end.lift * t3 + g.swingLift * arc * Math.min(1, this.speed / 0.5 + 0.35);
      const pitch3 = s.fromPitch * (1 - smooth(t3 / 0.6)) + end.pitch * smooth((t3 - 0.5) / 0.5);
      x = s.from.x + (end.x - s.from.x) * along + (x - s.from.x - (end.x - s.from.x) * along) * w;
      z = s.from.z + (end.z - s.from.z) * along + (z - s.from.z - (end.z - s.from.z) * along) * w;
      lift = lift3 + (lift - lift3) * w;
      pitch = pitch3 + (pitch - pitch3) * w;
    }
    const limit = (Math.max(4.5, 3 * this.speed) + 4 * w) * dt;
    const move = Math.hypot(x - foot.x, z - foot.z);
    const c = move > limit ? limit / move : 1;
    foot.x += (x - foot.x) * c;
    foot.z += (z - foot.z) * c;
    foot.lift = lift;
    foot.pitch = pitch;
    foot.heading = s.fromHeading + angleTo(s.fromHeading, heading) * smooth(t);
    void y;
  }

  /** The flat ankle where the swinging foot will land: the hips' place then, plus the gait's share ahead. */
  private landing(side: Side, position: Vector3, heading: number, stride: number, out: Vector3, terrain: RunTerrain, timeLeft = 0): void {
    const g = this.gait;
    const stanceTime = g.duty * stride;
    let ahead = this.speed * timeLeft + g.landAhead * this.speed * stanceTime + 0.02;
    const track = TRACK_WALK + (TRACK_RUN - TRACK_WALK) * g.run;
    this.restAnkle(side, position, heading, ahead, out, track);
    // Not into a blocked place: the toes must stay out too.
    for (let i = 0; i < 4; i += 1) {
      const toeX = out.x + Math.sin(heading) * (this.foot.ballForward + TOE_TIP + WALL_GAP);
      const toeZ = out.z + Math.cos(heading) * (this.foot.ballForward + TOE_TIP + WALL_GAP);
      if (terrain.canWalk(out.x, out.z) && terrain.canWalk(toeX, toeZ)) return;
      this.restAnkle(side, position, heading, ahead * (0.6 - 0.2 * i), out, track);
    }
    // Still blocked (a table or a corner beside the hips): the foot comes in under them.
    if (!terrain.canWalk(out.x, out.z) || !terrain.canWalk(out.x + Math.sin(heading) * (this.foot.ballForward + TOE_TIP + WALL_GAP), out.z + Math.cos(heading) * (this.foot.ballForward + TOE_TIP + WALL_GAP))) {
      this.restAnkle(side, position, heading, 0, out, 0.01);
    }
  }

  /** Foot pitch through the stance (0 landing to 1 toe-off): from the landing pitch to flat, then rolling to toe-off. */
  private stancePitch(t: number): number {
    const g = this.gait;
    if (this.figures && this.refWeight > 0) {
      // Walk round 4: flat by 8 % of the stride, the heel off at 46 %, rolling onto the ball to toe-off; smooth in speed.
      const w = this.refWeight;
      const settle = 0.08 / g.duty + (0.12 + 0.06 * (1 - g.run) - 0.08 / g.duty) * (1 - w);
      const roll = 0.46 / g.duty + (0.5 - 0.1 * g.run - 0.46 / g.duty) * (1 - w);
      if (t < settle) return g.landPitch * (1 - smoother(t / settle));
      if (t < roll) return 0;
      const x = (t - roll) / (1 - roll);
      // Rising slowly from flat, and still rising at toe-off (the swing carries the foot on), so its speed is continuous.
      return g.pushPitch * (x * x * (2.2 - 1.2 * x)) * Math.min(1, this.speed / 0.5);
    }
    const settle = 0.12 + 0.06 * (1 - g.run);
    const roll = 0.5 - 0.1 * g.run;
    if (t < settle) return g.landPitch * (1 - smooth(t / settle));
    if (t < roll) return 0;
    return g.pushPitch * smooth((t - roll) / (1 - roll)) * Math.min(1, this.speed / 0.5);
  }

  /**
   * The ankle for a planted flat ankle `plant` at a pitch: toes down rolls about the ball, toes up about the heel, so
   * the touching point never moves.
   */
  private ankleAt(plant: Vector3, heading: number, pitch: number, out: BeachFootPlacement): BeachFootPlacement {
    const { ankleHeight: a, ballForward: b, heelBack: h } = this.foot;
    // In the foot's plane: forward f, up y, with the ankle at (0, a) over the sand when flat.
    let f = 0;
    let y = a;
    if (pitch > 0) {
      // About the ball (b ahead, on the sand): the ankle at (-b, a) from it turns by -pitch.
      const c = Math.cos(pitch);
      const s = Math.sin(pitch);
      f = b + (-b * c + a * s);
      y = b * s + a * c;
    } else if (pitch < 0) {
      // About the heel (h behind, on the sand): the ankle at (h, a) from it turns toes-up by -pitch.
      const q = -pitch;
      const c = Math.cos(q);
      const s = Math.sin(q);
      f = -h + (h * c - a * s);
      y = h * s + a * c;
    }
    out.x = plant.x + Math.sin(heading) * f;
    out.z = plant.z + Math.cos(heading) * f;
    out.lift = y - a;
    out.pitch = pitch;
    out.heading = heading;
    return out;
  }
}

const DEG = Math.PI / 180;
/** The rig's smooth minimum's width for the hips (BeachRunRig SOFT_MIN), m. */
const SOFT_MIN_HIPS = 0.004;
/** Walk round 4: the share of the swing over which its start and end speeds are matched. */
const HERMITE_SPAN = 0.35;
/** Walk round 4: the walk's braking, m/s^2 (round 3: BRAKING at every pace). */
const WALK_BRAKING = 2.6;

function softplus(x: number, k: number): number {
  return x > 20 * k ? x : k * Math.log1p(Math.exp(x / k));
}

function smooth(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

function angleTo(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}
