import { Vector2, Vector3 } from 'three';
import type { BeachFootContact, BeachFootPlacement } from './BeachWalkRig';
import type { BeachRunPose } from './BeachRunRig';
import { BRAKING, createRunGait, groundAcceleration, groundSpeedShare, paceToSpeed, runGait, turnRate, type GroundFeel, type RunGait } from './beachRunGait';
import { BeachHumanWalk } from './BeachHumanWalk';
import type { SurferSex } from '../game/SurferChoice';
import { REF_SPEED, smoother, stanceKnee, swingAngles, WALK_FIGURES, WALK_GAIT_TUNING, WALK_HUMAN_TUNING, WALK_SMOOTH_TUNING, type WalkFigures } from './walkGaitRef';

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
  /** Walk round 8: the way to the sea (a heading, rad). Without it, the Canyon's. */
  sea?: number;
}

/** The Canyon's sea lies toward -Z (the walker is put on its beach facing it). */
const CANYON_SEA = Math.PI;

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
/** Walk round 5: a swing that ends this near its landing (m) lands there. */
const LAND_KEEP = 0.01;
/** Walk round 6: how near the speed asked for a walk counts as steady (m/s). */
const STEADY_SPEED = 0.02;
/** Walk round 5: how far a swinging sole may graze into the sand (m). */
const SOLE_SINK = 0.002;
/** Walk round 5: how fast a stopped walker's feet settle flat (rad/s, critically damped). */
const SETTLE_RATE = 14;
/** Walk round 5: the share of the stance over which the landing leg's cap on the hips lets go, ending where they ride it. */
const CAP_FADE = 0.05;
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
interface RefLeg { thighLength: number; shinLength: number; hipJoints: Record<'left' | 'right', Vector3>; planRise?(dt: number): number; planAhead?(tau: number, held?: boolean): number }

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
  /**
   * Walk round 5: the swing's share when its approach to the landing began (-1 before), and the ankle then and its
   * velocity (world across, its lift over the sand up).
   */
  approachT: number;
  /** Walk round 6: where the polar approach began (its share of the swing, -1 none) and the leg's length and angle then. */
  polarT: number;
  polar0: Polar;
  /** Walk round 6: how far the landing has moved to meet the leg (m). */
  shift: number;
  /** Walk round 7: whether this swing set off while the walk was not steady (1), was (0), or not yet known (-1). */
  startMode: number;
  ap0: Vector3;
  av0: Vector3;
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
      last: new Vector3(), velocity: new Vector3(), lastPitch: 0, pitchRate: 0, d0: new Vector3(), dp0: 0, release: 0, releaseT: 0, approachT: -1, polarT: -1, polar0: { r: 0, phi: 0, dr: 0, dphi: 0 }, shift: 0, startMode: -1, ap0: new Vector3(), av0: new Vector3(),
    },
    right: {
      stance: true, plant: new Vector3(), from: new Vector3(), fromPitch: 0, fromHeading: 0, swingFrom: 0, lastPsi: 0, e0: new Vector3(), fromY: 0,
      last: new Vector3(), velocity: new Vector3(), lastPitch: 0, pitchRate: 0, d0: new Vector3(), dp0: 0, release: 0, releaseT: 0, approachT: -1, polarT: -1, polar0: { r: 0, phi: 0, dr: 0, dphi: 0 }, shift: 0, startMode: -1, ap0: new Vector3(), av0: new Vector3(),
    },
  };
  /** Walk round 4 (`?walkGait=ref`): the reference walk's figures for the body's sex, and its weight (1 - gait.run). */
  private readonly figures?: WalkFigures;
  private refWeight = 0;
  /** Walk round 6: how long the speed has held, s. */
  private steadyFor = 0;
  /** Walk round 7: the speed asked for this frame (m/s). */
  private wanted = 0;
  /** Walk round 7: the free arm's followed swing size, offset and elbow (rad) and their rates, for `smooth`. */
  private readonly arm = { ready: false, amp: 0, off: 0, elbow: 0, vAmp: 0, vOff: 0, vElbow: 0, wReady: false, w: 0, vW: 0 };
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
  /** Walk round 6: the polar approach's end (the leg at contact). */
  private readonly polar1: Polar = { r: 0, phi: 0, dr: 0, dphi: 0 };
  /** Walk round 5: each foot's pitch rate (x) and lift rate (y) as it settles flat at a stop. */
  private readonly settling: Record<Side, Vector2> = { left: new Vector2(), right: new Vector2() };

  /** `ankleHeight` and `ballForward` are the rig's foot (the ankle's rest height, the ball ahead of the ankle). */
  constructor(private readonly foot: { ankleHeight: number; ballForward: number; heelBack: number; legLength: number; toeHeight?: number } & Partial<RefLeg>,
    walk?: { ref: boolean; sex: SurferSex; smooth?: boolean; human?: boolean }) {
    if (walk?.ref && foot.thighLength && foot.shinLength && foot.hipJoints) this.figures = WALK_FIGURES[walk.sex];
    this.smoothWalk = this.figures !== undefined && walk?.smooth === true;
    this.sex = walk?.sex ?? 'male';
    if (this.smoothWalk && walk?.human) this.human = new BeachHumanWalk(this.sex);
  }

  /** Walk round 5: whether the smooth walk is on (`?walkGait=smooth`, on top of round 4's figures). */
  readonly smoothWalk: boolean;
  /** Walk round 8: a person's upper body on the smooth walk (`?walkGait=human`). */
  private readonly human?: BeachHumanWalk;
  private readonly sex: SurferSex;
  /**
   * Walk round 9: how high over the sand a foot rolls up: about the toes' joint for `human` (its toes stay flat), else
   * about the sole under it (0), m. For the next foot to land, and for each foot as it landed: a planted foot keeps its own.
   */
  private hinge = 0;
  private readonly hinges: Record<Side, number> = { left: 0, right: 0 };
  /** Walk round 9: how far each foot is turned out from the way the walker goes, for `human` (+ to its left; else 0), rad. */
  private readonly out: Record<Side, number> = { left: 0, right: 0 };

  /** Walk round 4: whether the reference walk is on (`?walkGait=ref`). */
  get reference(): boolean {
    return this.figures !== undefined;
  }

  reset(position: Vector3, heading: number): void {
    this.speed = 0;
    this.phase = 0;
    this.arm.ready = false;
    this.human?.reset();
    this.idle = true;
    this.lean = 0;
    this.roll = 0;
    this.headYaw = 0;
    this.accel = 0;
    this.groundReady = false;
    this.turnOut(1);
    for (const side of SIDES) {
      const s = this.state[side];
      this.restAnkle(side, position, heading, 0, s.plant);
      s.stance = true;
      s.from.copy(s.plant);
      s.fromPitch = 0;
      s.fromHeading = heading + this.out[side];
      this.hinges[side] = this.human ? this.foot.toeHeight ?? 0 : 0;
      s.swingFrom = 0;
      s.lastPsi = 0;
      Object.assign(this.feet[side], { x: s.plant.x, z: s.plant.z, heading: heading + this.out[side], lift: 0, pitch: 0 });
    }
    // Walk round 7b: `smooth` forgets the walk it was in, so a reset walker starts as a new one does (the game reuses
    // its walker at each beach arrival). `ref` and the default walk keep round 4's reset.
    if (this.smoothWalk) {
      this.steadyFor = 0;
      this.wanted = 0;
      this.refWeight = 0;
      this.amplitude = 0;
      for (const side of SIDES) {
        const s = this.state[side];
        s.last.set(0, 0, 0);
        s.velocity.set(0, 0, 0);
        s.lastPitch = 0;
        s.pitchRate = 0;
        s.release = 0;
        s.releaseT = 0;
        s.approachT = -1;
        s.polarT = -1;
        s.shift = 0;
        s.startMode = -1;
        this.settling[side].set(0, 0);
      }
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
    // Walk round 6: how long the walk has kept to the speed asked for (a start, a stop or a change of pace resets it).
    this.wanted = want;
    this.steadyFor = want > 0 && Math.abs(this.speed - want) < STEADY_SPEED ? this.steadyFor + dt : 0;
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
    if (this.human) {
      this.hinge = (this.foot.toeHeight ?? 0) * this.refWeight;
      this.turnOut(this.refWeight);
    }
    // Pushing the stick into a wall stands still (a turn away from it still steps round).
    const wantsMove = (pace > 1e-4 && !blocked) || this.speed > 0.02;
    if (this.idle && (wantsMove || !this.atRest(position, heading))) {
      this.idle = false;
      // The first step is taken by the foot furthest from where the walker is going (the one left behind a turn).
      const toward = pace > 1e-4 ? Math.atan2(input.x, input.z) : heading;
      const off = (side: Side) => {
        const rest = this.restAnkle(side, position, toward, 0.1, this.scratch);
        return Math.hypot(this.state[side].plant.x - rest.x, this.state[side].plant.z - rest.z) + 0.3 * Math.abs(angleTo(this.feet[side].heading, toward + this.out[side]));
      };
      this.phase = off('left') >= off('right') ? g.duty : (g.duty + 0.5) % 1;
      // Walk round 5: each foot's last share is where the stride starts, so the first swing starts at its toe-off (round
      // 4 kept the share the walker last stopped with, and the first frame could draw the foot well into its swing).
      if (this.smoothWalk) {
        this.state.left.lastPsi = this.phase;
        this.state.right.lastPsi = (this.phase + 0.5) % 1;
        // Walk round 7: standing, each foot's last drawn place is where it stands (the stand does not update it), so
        // the first foot leaves at rest. A fresh or reset walker's was the origin: its first foot left upward at the
        // 3 m/s cap, the start's worst snap.
        if (WALK_SMOOTH_TUNING.standLast > 0) for (const side of SIDES) {
          const f = this.feet[side];
          this.state[side].last.set(f.x, terrain.heightAt(f.x, f.z) + this.foot.ankleHeight + f.lift, f.z);
          this.state[side].lastPitch = f.pitch;
        }
      }
    }
    if (!this.idle) {
      this.phase = (this.phase + dt * Math.max(MIN_CADENCE, g.cadence) / 2 * this.hurry(position, heading, terrain)) % 1;
      this.stepFeet(dt, position, heading, terrain);
      if (!wantsMove && this.state.left.stance && this.state.right.stance && this.atRest(position, heading)) {
        this.idle = true;
        // Walk round 5: the feet settle flat from how they were moving (a foot just landed is still on its heel).
        if (this.smoothWalk) for (const side of SIDES) this.settling[side].set(this.state[side].pitchRate, this.state[side].velocity.y);
      }
    }
    if (this.idle && this.smoothWalk) {
      // A critically damped settle to flat, so neither the foot's turn nor its height stops in a frame.
      const k = SETTLE_RATE;
      for (const side of SIDES) {
        const foot = this.feet[side];
        const v = this.settling[side];
        v.x += (-k * k * foot.pitch - 2 * k * v.x) * dt;
        v.y += (-k * k * foot.lift - 2 * k * v.y) * dt;
        foot.pitch += v.x * dt;
        foot.lift += v.y * dt;
        this.down[side] = true;
      }
    } else if (this.idle) for (const side of SIDES) { this.feet[side].lift = 0; this.feet[side].pitch = 0; this.down[side] = true; }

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
    if (this.smoothWalk && WALK_SMOOTH_TUNING.armTau > 0) {
      // Walk round 7: `smooth` brings the free arm's swing size, its forward offset and the elbow to a new walk or jog
      // through a critically damped follow (`armTau`), so they change with no jump in speed. Between a walk and a jog
      // the gait's run share goes from 1 to 0 in 0.4 m/s of speed and took the elbow from 88 to 30 deg in 70 ms: the
      // walk-jog drive's worst snap. At a steady walk or jog the targets are constant and the follow changes nothing.
      const arm = this.arm;
      const amp = g.armSwing * w;
      const off = 0.06 * g.run;
      if (!arm.ready) { arm.amp = amp; arm.off = off; arm.elbow = pose.elbow; arm.vAmp = arm.vOff = arm.vElbow = 0; arm.ready = true; arm.wReady = false; }
      const k = 1 / WALK_SMOOTH_TUNING.armTau;
      arm.vAmp += (k * k * (amp - arm.amp) - 2 * k * arm.vAmp) * dt; arm.amp += arm.vAmp * dt;
      arm.vOff += (k * k * (off - arm.off) - 2 * k * arm.vOff) * dt; arm.off += arm.vOff * dt;
      arm.vElbow += (k * k * (pose.elbow - arm.elbow) - 2 * k * arm.vElbow) * dt; arm.elbow += arm.vElbow * dt;
      const wRef = this.figures ? this.refWeight : 0;
      if (!arm.wReady) { arm.w = wRef; arm.vW = 0; arm.wReady = true; }
      arm.vW += (k * k * (wRef - arm.w) - 2 * k * arm.vW) * dt; arm.w += arm.vW * dt;
      pose.armSwing = -arm.amp * Math.cos(cycle) + arm.off;
      pose.elbow = arm.elbow;
    }
    this.human?.update(dt, { phase: this.phase, idle: this.idle, weight: this.arm.w, speed: this.speed, wanted: this.wanted,
      error: error - turned, turning: turned / dt, heading, sea: terrain.sea ?? CANYON_SEA }, pose.human);
    if (this.figures) this.refBody(pose, cycle, w);
    if (this.human) { Object.assign(pose.human.hinge, this.hinges); Object.assign(pose.human.toeOut, this.out); }
    if (this.human) pose.chestYaw += (pose.human.turn - pose.pelvisYaw - pose.chestYaw) * pose.human.on;
    if (this.smoothWalk) this.smoothPlan(pose, position, heading, terrain);
    const look = Math.max(-0.35, Math.min(0.35, (error - turned) * 0.6));
    this.headYaw += (look - this.headYaw) * (1 - Math.exp(-10 * dt));
    pose.headYaw = this.headYaw;
    if (this.human) pose.headYaw += (pose.human.gaze - pose.headYaw) * pose.human.on;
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
    // (Walk round 9: `human`'s toes stand further out.)
    const half = WALL_HALF_WIDTH + Math.sin(this.out.left) * (this.foot.ballForward + TOE_TIP);
    for (const lateral of [0, half, -half]) {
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

  /** Walk round 9: `human`'s feet turned out by this share of its figure (the jog's and the run's point straight ahead). */
  private turnOut(share: number): void {
    if (!this.human) return;
    this.out.left = WALK_HUMAN_TUNING.toeOut[this.sex] * share;
    this.out.right = -this.out.left;
  }

  private atRest(position: Vector3, heading: number): boolean {
    for (const side of SIDES) {
      this.restAnkle(side, position, heading, 0, this.scratch);
      const s = this.state[side];
      if (Math.hypot(s.plant.x - this.scratch.x, s.plant.z - this.scratch.z) > 0.05) return false;
      if (Math.abs(angleTo(this.feet[side].heading, heading + this.out[side])) > 0.35) return false;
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
        foot.heading = heading + this.out[side];
        const touch = this.ankleAt(this.scratch.set(0, 0, 0), foot.heading, this.stancePitch(0), this.probe);
        // Walk round 5: the swing's approach ended on its landing (still in s.plant) at the heel's speed, so the foot
        // lands there and rolls on from it this frame, rather than standing a frame where the swing last drew it.
        const onApproach = this.smoothWalk && this.refWeight > 0 && s.approachT >= 0
          && Math.hypot(s.plant.x + touch.x - foot.x, s.plant.z + touch.z - foot.z) < LAND_KEEP;
        if (!onApproach) s.plant.set(foot.x - touch.x, 0, foot.z - touch.z);
        this.hinges[side] = this.hinge;
        this.ankleAt(s.plant, foot.heading, this.stancePitch(onApproach ? psi / g.duty : 0), foot);
        if (Math.hypot(s.plant.x - s.from.x, s.plant.z - s.from.z) > 0.015 && terrain.canWalk(s.plant.x, s.plant.z)) {
          this.landed.push({
            side, heading: foot.heading, length: FOOT_LENGTH,
            x: s.plant.x + Math.sin(foot.heading) * SOLE_OFFSET, z: s.plant.z + Math.cos(foot.heading) * SOLE_OFFSET,
          });
        }
      } else if (!stance && s.stance) {
        s.stance = false;
        s.from.set(foot.x, foot.lift, foot.z);
        s.approachT = -1;
        s.polarT = -1;
        s.startMode = -1;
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
          // Walk round 6: the curves' ankle rises with the hips as planned (the swing adds their rise each frame), so
          // the gap's speed leaves that out too, or the first frame of the swing would carry it twice.
          if (this.smoothWalk && this.refWeight > 0 && WALK_SMOOTH_TUNING.leaveRise > 0 && dt > 0) s.d0.y -= (this.foot.planRise?.(dt) ?? 0) / dt;
          s.dp0 = Math.max(-LEAVE_TURN, Math.min(LEAVE_TURN, s.pitchRate)) - this.swingPitchRate(s.swingFrom, stride);
        }
      }
      if (stance) {
        this.ankleAt(s.plant, foot.heading, this.stancePitch(psi / g.duty), foot, this.hinges[side]);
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
      const end = this.ankleAt(s.plant, heading + this.out[side], this.stancePitch(0), { x: 0, z: 0, heading: 0, lift: 0, pitch: 0 });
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
      foot.heading = s.fromHeading + angleTo(s.fromHeading, heading + this.out[side]) * smooth(t);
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
    // (Walk round 7: `smooth` does not hurry a walk speeding up to a walk: the hurry's doubled cadence came on within a
    // step and snapped the second step. Speeding up to a jog or a run, which would leave the foot behind, it does.)
    // (Eased in over `hurryBand` above that speed, so the hurry never switches on within a frame.)
    const toJog = this.smoothWalk ? smoother((this.wanted - WALK_SMOOTH_TUNING.hurryAbove) / WALK_SMOOTH_TUNING.hurryBand) : 1;
    return 1 + this.refWeight * speeding * toJog * smoother((most - HURRY_FROM) / (REACH_SHARE - HURRY_FROM));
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
    g.landPitch += (this.smoothWalk ? w * WALK_SMOOTH_TUNING.landPitch : w * 5 * DEG) * smooth(v / 1.2);
    g.pushPitch += w * 10 * DEG * smooth(v / 1.2);
    // The heel lands ahead of the hips by the body's figure (the leg nearly straight at contact).
    g.landAhead += w * ((this.smoothWalk ? WALK_SMOOTH_TUNING.landAhead[this.sex] : fig.landAhead) - 0.42);
  }

  /** Walk round 4: the knee targets the hips follow, the pelvis's drop, the hips' sway and the free arm. */
  private refBody(pose: BeachRunPose, cycle: number, moving: number): void {
    const w = this.refWeight;
    pose.ref = 0;
    pose.pelvisDrop = 0;
    // (Walk round 7: `smooth` blends the free arm into the walk's by the followed weight, as it follows the jog's arm.)
    const wArm = this.smoothWalk && WALK_SMOOTH_TUNING.armTau > 0 && this.arm.wReady ? Math.max(0, Math.min(1, this.arm.w)) : w;
    if (w <= 0) { if (wArm > 0) this.refArm(pose, cycle, wArm); return; }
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
        pose.kneeTarget[side] = stanceKnee(psi, fig.kneeLoad, amp, this.smoothWalk);
        pose.kneeWeight[side] = 1 - smoother((psi - 0.5) / Math.max(0.04, g.duty - 0.51));
        pose.pushSolve[side] = smoother((psi - 0.4) / 0.08);
      } else {
        pose.kneeTarget[side] = swingAngles(psi, fig.kneePeak, amp, this.angles, this.smoothWalk).knee;
        pose.kneeWeight[side] = smoother((psi - 0.75) / 0.25);
        pose.pushSolve[side] = 0;
        // A foot that left early lets go of the hips over RELEASE_TIME (the hips do not jump up in a frame).
        const s = this.state[side];
        const release = s.release * (1 - smoother(s.releaseT / RELEASE_TIME));
        if (release > pose.kneeWeight[side]) {
          pose.kneeTarget[side] = stanceKnee(Math.min(psi, g.duty), fig.kneeLoad, amp, this.smoothWalk);
          pose.kneeWeight[side] = release;
        }
      }
    }
    // The swing side's hip drops (the left most at 65 %, after its toe-off), and the hips sway over the stance foot
    // (the left most at 25 %, so the head, a little behind, is over the foot at about 30 %).
    pose.pelvisDrop = w * moving * fig.pelvisDrop * amp * Math.cos(2 * Math.PI * (this.phase - 0.15));
    const todaySway = Math.sin(cycle - g.duty * Math.PI) * 0.018 * (1 - 0.6 * g.run) * moving;
    pose.hipSide += w * (fig.sway * amp * Math.cos(2 * Math.PI * (this.phase - 0.25)) * moving - todaySway);
    this.refArm(pose, cycle, wArm);
  }

  /** The free arm swings opposite its leg (forward at the right heel's contact), joining as the first step ends. */
  private refArm(pose: BeachRunPose, cycle: number, w: number): void {
    // Walk round 8: `human` has its own arm (it goes ahead quickly, comes back and waits).
    if (this.human) {
      pose.armSwing += (pose.human.upper - pose.armSwing) * w;
      pose.elbow += (pose.human.elbow - pose.elbow) * w;
      return;
    }
    const fig = this.figures!;
    const arm = smoother((this.speed - 0.25) / 0.9);
    const range = fig.armRange * WALK_GAIT_TUNING.armSwing;
    const swing = (fig.armMean - range / 2 * Math.cos(cycle)) * arm;
    const elbow = 0.35 + (fig.elbowBack + (fig.elbowForward - fig.elbowBack) * (1 - Math.cos(cycle)) / 2 - 0.35) * arm;
    pose.armSwing += (swing - pose.armSwing) * w;
    pose.elbow += (elbow - pose.elbow) * w;
  }

  /**
   * Walk round 5: how far the root must rise from where it was last posed for `side`'s leg to reach its foot at its knee
   * target `tau` s from now (m): the walker carried on at its speed and heading, the hip joint where it was last posed
   * against the root, the foot planted (or, swinging, at its landing) and turned by the stance's rocker at that share.
   * The rig's exact solve of the same rule is `BeachRunRig.legHeight`. `knee` (rad) overrides the target.
   */
  private predictRise(side: Side, tau: number, position: Vector3, heading: number, terrain: RunTerrain, knee?: number): number {
    const g = this.gait;
    const fig = this.figures!;
    const s = this.state[side];
    const stride = 2 / Math.max(MIN_CADENCE, g.cadence);
    const psi0 = side === 'left' ? this.phase : (this.phase + 0.5) % 1;
    let psi = psi0 + tau / stride;
    if (!s.stance) psi -= 1;
    const share = Math.max(0, psi);
    const ankle = this.ankleAt(s.plant, s.stance ? this.feet[side].heading : heading + this.out[side], this.stancePitch(Math.min(1, share / g.duty)), this.probe2, s.stance ? this.hinges[side] : this.hinge);
    const ay = terrain.heightAt(ankle.x, ankle.z) + this.foot.ankleHeight + ankle.lift;
    const L1 = this.foot.thighLength!;
    const L2 = this.foot.shinLength!;
    const k = Math.max(2.5 * DEG, knee ?? stanceKnee(share, fig.kneeLoad, this.amplitude, this.smoothWalk));
    const d2 = L1 * L1 + L2 * L2 + 2 * L1 * L2 * Math.cos(k);
    const j = this.foot.hipJoints![side];
    const sin = Math.sin(heading);
    const cos = Math.cos(heading);
    const travel = this.speed * tau;
    const rx = position.x + sin * travel;
    const rz = position.z + cos * travel;
    const hx = rx + cos * j.x + sin * j.z;
    const hz = rz - sin * j.x + cos * j.z;
    const out = (hx - ankle.x) ** 2 + (hz - ankle.z) ** 2;
    const across = out - softplus(out - 0.5 * d2, 0.03 * d2);
    return ay + Math.sqrt(Math.max(0, d2 - across)) - (terrain.heightAt(rx, rz) + j.y);
  }

  /**
   * Walk round 5 (`?walkGait=smooth`): the hips' plan. In mid-stance (a planted leg between WALK_SMOOTH_TUNING.followFrom and
   * WALK_SMOOTH_TUNING.followTo of its stride) the hips ride on that leg at its knee target, as round 4's. From there to the
   * leading leg's WALK_SMOOTH_TUNING.followFrom they are carried on a polynomial bridge (the rig's `bridgeStep`) to that leg's
   * height, slope and curvature, through its height at contact with the contact knee. Neither leg's knee is held to its
   * target on the bridge: the trailing foot rolls up on its ball (push-off) and the leading knee bends as it loads.
   */
  private smoothPlan(pose: BeachRunPose, position: Vector3, heading: number, terrain: RunTerrain): void {
    const plan = pose.plan;
    plan.on = this.refWeight > 0;
    if (!plan.on) return;
    const stride = 2 / Math.max(MIN_CADENCE, this.gait.cadence);
    const psiOf = (side: Side) => (side === 'left' ? this.phase : (this.phase + 0.5) % 1);
    // The landing leg's reach caps the hips from just after its contact until the hips ride it.
    const f = WALK_SMOOTH_TUNING.followFrom;
    for (const side of SIDES) {
      const psi = psiOf(side);
      plan.planted[side] = this.state[side].stance && psi < 0.5 ? smoother(psi / WALK_SMOOTH_TUNING.capFrom) * (1 - smoother((psi - f + CAP_FADE) / CAP_FADE)) : 0;
    }
    const rise = (side: Side, tau: number, knee?: number) => this.predictRise(side, tau, position, heading, terrain, knee);
    const rates = (side: Side, tau: number) => {
      const e = SMOOTH_PROBE;
      const a = rise(side, tau - e);
      const b = rise(side, tau);
      const c = rise(side, tau + e);
      return { v: (c - a) / (2 * e), a: (c - 2 * b + a) / (e * e) };
    };
    let follow: Side | undefined;
    for (const side of SIDES) {
      const psi = psiOf(side);
      if (this.state[side].stance && psi >= WALK_SMOOTH_TUNING.followFrom && psi <= WALK_SMOOTH_TUNING.followTo) follow = side;
    }
    if (follow) {
      const r = rates(follow, 0);
      plan.owner = follow;
      plan.bridge = false;
      plan.vNow = r.v;
      plan.aNow = r.a;
      plan.tauC = -1;
      return;
    }
    // The trailing leg is past its mid-stance (its share in WALK_SMOOTH_TUNING.followTo, WALK_SMOOTH_TUNING.followTo + 0.5]; the other leads.
    const late = psiOf('left') - WALK_SMOOTH_TUNING.followTo;
    const trail: Side = late > 0 && late <= 0.5 ? 'left' : 'right';
    const lead: Side = trail === 'left' ? 'right' : 'left';
    const psiLead = psiOf(lead);
    const landed = this.state[lead].stance && psiLead < 0.5;
    plan.owner = landed || !this.state[trail].stance ? lead : trail;
    plan.bridge = true;
    plan.tauC = landed ? -1 : (1 - psiLead) * stride;
    plan.tauE = ((WALK_SMOOTH_TUNING.followFrom - psiLead + 1) % 1) * stride;
    const now = rise(plan.owner, 0);
    plan.dE = rise(lead, plan.tauE) - now;
    const end = rates(lead, plan.tauE);
    plan.vE = end.v;
    plan.aE = end.a;
    if (WALK_SMOOTH_TUNING.planner === 1) {
      // Walk round 6: the leading leg's jerk there too, so the path joins it with its jerk continuous.
      const e = 0.01;
      plan.jE = (rise(lead, plan.tauE + 2 * e) - 2 * rise(lead, plan.tauE + e) + 2 * rise(lead, plan.tauE - e) - rise(lead, plan.tauE - 2 * e)) / (2 * e * e * e);
    }
    plan.dC = plan.tauC > 0 ? rise(lead, plan.tauC, WALK_SMOOTH_TUNING.contactKnee) - now : 0;
    plan.steady = this.steadyFor >= WALK_SMOOTH_TUNING.steadyAfter;
    plan.vC = WALK_SMOOTH_TUNING.contactRate;
    const r = rates(plan.owner, 0);
    plan.vNow = r.v;
    plan.aNow = r.a;
  }

  /** Walk round 4: the swing ankle (world) by forward kinematics from the hip joint, at a share of the stride. */
  private swingFk(side: Side, share: number, position: Vector3, heading: number, out: Vector3): Vector3 {
    const a = swingAngles(share, this.figures!.kneePeak, this.amplitude, this.angles, this.smoothWalk);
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
    const a = swingAngles(share, this.figures!.kneePeak, this.amplitude, this.angles, this.smoothWalk);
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
    if (this.smoothWalk && w > 0 && WALK_SMOOTH_TUNING.landMatch > 0) this.meetLeg(side, psi, position, heading, stride, terrain, dt, s.plant);
    const end = this.ankleAt(s.plant, heading + this.out[side], this.stancePitch(0), this.probe);
    const endY = terrain.heightAt(end.x, end.z) + a + end.lift;
    // The hip carries on forward until the landing: where the curves would put the ankle then, against the landing.
    const travel = this.speed * (1 - psi) * stride;
    // And the hips will have come down into the double support by then: as low as the two legs allow at their knee
    // targets for the landing (the rig's smooth minimum at that moment), against the height they are at now.
    // Walk round 5: the hip joint as it will be posed this frame (the plan's rise since it was last posed), not a frame late.
    const lag = this.smoothWalk ? this.foot.planRise?.(dt) ?? 0 : 0;
    const hipNow = position.y + this.foot.hipJoints![side].y + (lag ? lag : 0);
    // Walk round 5: the hips' plan passes through the landing leg's height at contact with the contact knee.
    const hipThen = this.smoothWalk ? hipNow + this.predictRise(side, (1 - psi) * stride, position, heading, terrain, WALK_SMOOTH_TUNING.contactKnee)
      : this.landingHips(side, position, heading, travel, end, endY, terrain);
    const fkEnd = this.swingFk(side, 1, position, heading, this.fkEnd);
    if (lag) fkEnd.y += lag;
    const e1 = fkEnd.set(end.x - fkEnd.x - Math.sin(heading) * travel, endY - fkEnd.y + (hipNow - hipThen) * (1 - (this.smoothWalk ? smoother((t - 1 + WALK_SMOOTH_TUNING.landingFade) / WALK_SMOOTH_TUNING.landingFade) : smoother((t - 0.8) / 0.2))), end.z - fkEnd.z - Math.cos(heading) * travel);
    const fk = this.swingFk(side, psi, position, heading, this.fk);
    if (lag) fk.y += lag;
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
    const h1 = -span * (1 - t) * (1 - u1) * (1 - u1) * (this.smoothWalk ? WALK_SMOOTH_TUNING.landingMatch : 1);
    const d1 = this.fkVelocity(side, 1, position, heading, stride, this.fkRate);
    this.landingVelocity(heading + this.out[side], stride, this.landRate);
    d1.subVectors(this.landRate, d1);
    const dp1 = this.landPitchRate(stride) - this.swingPitchRate(1, stride);
    // (Walk round 7: `smooth` matches the landing's pitch rate over a longer last part of the swing, so the foot's turn
    // toes-down into the landing is spread out: its peak angular acceleration was the steady walk's worst snap.)
    const pitchSpan = this.smoothWalk && WALK_SMOOTH_TUNING.pitchSpan > 0 ? WALK_SMOOTH_TUNING.pitchSpan : HERMITE_SPAN;
    const u1p = Math.min(1, (1 - t) / pitchSpan);
    const h1p = -span * (1 - t) * (1 - u1p) * (1 - u1p) * (this.smoothWalk ? WALK_SMOOTH_TUNING.landingMatch : 1);
    let x = fk.x + (1 - k0) * s.e0.x + k1 * e1.x + h0 * s.d0.x + h1 * d1.x;
    let y = fk.y + (1 - k0) * s.e0.y + k1 * e1.y + h0 * s.d0.y + h1 * d1.y;
    let z = fk.z + (1 - k0) * s.e0.z + k1 * e1.z + h0 * s.d0.z + h1 * d1.z;
    let pitch = this.swingPitch(psi) + (1 - k0) * (s.fromPitch - this.swingPitch(s.swingFrom)) + k1 * (end.pitch - this.swingPitch(1))
      + h0 * s.dp0 + h1p * dp1;
    let lift = y - terrain.heightAt(x, z) - a;
    // The sole clears the sand by about a centimetre mid-swing (a soft floor, so the foot's speed stays continuous).
    const { ballForward: b, heelBack: h } = this.foot;
    // (Walk round 7: the clearance as the round-6 pitch would have it, so the longer pitch match changes only the foot.)
    const clearPitch = pitch + (h1 - h1p) * dp1;
    const sp = Math.sin(clearPitch);
    const cp = Math.cos(clearPitch);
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
    if (this.smoothWalk && w > 0) {
      // Walk round 5: over the swing's last APPROACH share the ankle goes from where and how fast it was last drawn to
      // its landing at the heel's own speed there, so the heel meets the sand without being stopped.
      const from = 1 - WALK_SMOOTH_TUNING.approach;
      if (t >= from && t < 1) {
        if (!(s.approachT >= 0)) {
          s.approachT = t;
          s.ap0.copy(s.last);
          s.av0.copy(s.velocity);
          // Heights are carried over the sand under the foot (its lift), so a swell or slope on the way is followed.
          const e = 0.01;
          const g0 = terrain.heightAt(s.ap0.x, s.ap0.z);
          const ground = (terrain.heightAt(s.ap0.x + e, s.ap0.z) - g0) / e * s.av0.x + (terrain.heightAt(s.ap0.x, s.ap0.z + e) - g0) / e * s.av0.z;
          s.ap0.y -= g0 + a;
          s.av0.y -= ground;
        }
        const T = Math.max(1e-4, (1 - s.approachT) * span);
        const u = Math.min(1, (t - s.approachT) / Math.max(1e-6, 1 - s.approachT));
        // A quintic: it leaves at the drawn ankle's speed and arrives at the heel's with no acceleration of its own, as
        // the planted foot has none.
        const u3 = u * u * u;
        const u4 = u3 * u;
        const u5 = u4 * u;
        const h00 = 1 - 10 * u3 + 15 * u4 - 6 * u5;
        const h10 = u - 6 * u3 + 8 * u4 - 3 * u5;
        const h01 = 10 * u3 - 15 * u4 + 6 * u5;
        const h11 = -4 * u3 + 7 * u4 - 3 * u5;
        const k = w * smoother(u / WALK_SMOOTH_TUNING.approachBlend);
        const r = WALK_SMOOTH_TUNING.approachRate;
        const ax = h00 * s.ap0.x + h10 * T * s.av0.x + h01 * end.x + h11 * T * this.landRate.x * r;
        const ay = h00 * s.ap0.y + h10 * T * s.av0.y + h01 * end.lift + h11 * T * this.landRate.y * r;
        const az = h00 * s.ap0.z + h10 * T * s.av0.z + h01 * end.z + h11 * T * this.landRate.z * r;
        if (WALK_SMOOTH_TUNING.polar > 0) {
          // Walk round 6: in the sagittal plane the ankle comes in about the hip joint, by the leg's length and its
          // angle from straight down (each a quintic from where and how fast it was to the landing at contact, against
          // the hips as planned then): the knee bends in at the rate the planted leg will take on, so the leg is never
          // reached straight ahead of hips still coming down.
          const fx = Math.sin(heading);
          const fz = Math.cos(heading);
          const j = this.foot.hipJoints![side];
          const hipF = (position.x + fz * j.x + fx * j.z) * fx + (position.z - fx * j.x + fz * j.z) * fz;
          const hipV = lag / Math.max(1e-6, dt);
          if (!(s.polarT >= 0)) {
            s.polarT = t;
            const rf = s.ap0.x * fx + s.ap0.z * fz - hipF;
            const ry = s.ap0.y + terrain.heightAt(s.ap0.x, s.ap0.z) + a - hipNow;
            const vf = s.av0.x * fx + s.av0.z * fz - this.speed;
            const vy = s.av0.y - hipV;
            polarOf(rf, ry, vf, vy, s.polar0);
          }
          const tau = (1 - t) * span;
          // The hips at contact as their bridge of least snap has them. Else (starting, stopping or changing pace) where
          // the leg reaches the landing at the contact knee, coming down at `startRate`, giving way over the approach to
          // the hips as they are going (so the heel lands on the sand, not into it, whatever the hips do).
          const e = 2e-3;
          const ahead = this.foot.planAhead?.(dt + tau) ?? NaN;
          const planned = Number.isFinite(ahead) && Number.isFinite(this.foot.planAhead?.(dt + tau + e) ?? NaN);
          const hipC = planned ? position.y + j.y + ahead : hipThen + (hipNow + hipV * tau - hipThen) * smoother(u);
          const hipCV = planned ? (this.foot.planAhead!(dt + tau + e) - ahead) / e : WALK_SMOOTH_TUNING.startRate;
          const rf1 = end.x * fx + end.z * fz - (hipF + this.speed * tau);
          const ry1 = endY - hipC;
          const lr = WALK_SMOOTH_TUNING.approachRate;
          polarOf(rf1, ry1, (this.landRate.x * fx + this.landRate.z * fz) * lr - this.speed, this.landRate.y * lr - hipCV, this.polar1);
          const p0 = s.polar0;
          const p1 = this.polar1;
          const L1 = this.foot.thighLength!;
          const L2 = this.foot.shinLength!;
          const most = Math.sqrt(L1 * L1 + L2 * L2 + 2 * L1 * L2 * Math.cos(WALK_SMOOTH_TUNING.polarKnee * DEG));
          // (No straighter than `polarKnee` on the way, softly.)
          const R0 = h00 * p0.r + h10 * T * p0.dr + h01 * p1.r + h11 * T * p1.dr;
          const R = most - softplus(most - R0, WALK_SMOOTH_TUNING.polarWidth);
          const phi = h00 * p0.phi + h10 * T * p0.dphi + h01 * p1.phi + h11 * T * p1.dphi;
          const along = hipF + R * Math.sin(phi);
          const across = ax * fz - az * fx;
          const px = fx * along + fz * across;
          const pz = fz * along - fx * across;
          const py = hipNow - R * Math.cos(phi) - terrain.heightAt(px, pz) - a;
          x += (px - x) * k;
          z += (pz - z) * k;
          lift += (py - lift) * k;
        } else {
          x += (ax - x) * k;
          z += (az - z) * k;
          lift += (ay - lift) * k;
        }
      }
    }
    if (this.smoothWalk && w > 0) {
      // Walk round 5: the swinging sole may graze the sand but not sink into it (a floor SOLE_SINK under the sand, soft
      // over SOLE_SINK either side of it, so it changes nothing on a sole that stays clear). The sole lies along the
      // slope, as the rig lays it.
      const fx = Math.sin(heading + this.out[side]);
      const fz = Math.cos(heading + this.out[side]);
      const slope = Math.atan((terrain.heightAt(x + fx * 0.1, z + fz * 0.1) - terrain.heightAt(x - fx * 0.1, z - fz * 0.1)) / 0.2);
      const ps = Math.sin(pitch - slope);
      const pc = Math.cos(pitch - slope);
      const over = a + lift + Math.min(h * ps - a * pc, -b * ps - a * pc, -(b + TOE_TIP) * ps - a * pc) + SOLE_SINK;
      // (Not as the toes leave: a pushing foot's are on the sand.)
      if (over < SOLE_SINK) lift += ((over > -SOLE_SINK ? (over + SOLE_SINK) ** 2 / (4 * SOLE_SINK) : 0) - over) * w * smoother((t - 0.1) / 0.2);
    }
    const limit = (Math.max(4.5, 3 * this.speed) + 4 * w) * dt;
    const move = Math.hypot(x - foot.x, z - foot.z);
    const c = move > limit ? limit / move : 1;
    foot.x += (x - foot.x) * c;
    foot.z += (z - foot.z) * c;
    foot.lift = lift;
    foot.pitch = pitch;
    foot.heading = s.fromHeading + angleTo(s.fromHeading, heading + this.out[side]) * smooth(t);
    void y;
  }

  /**
   * Walk round 6: while the hips' bridge is held before a contact, the swinging foot lands where the leg meets the
   * sand at the contact knee from the hip joint as the bridge will have it then (along the heading, by at most
   * `landShift`), so a prediction made before the hold does not land the leg straighter or more bent than planned.
   */
  private meetLeg(side: Side, psi: number, position: Vector3, heading: number, stride: number, terrain: RunTerrain, dt: number, plant: Vector3): void {
    const tau = (1 - psi) * stride;
    // Off a steady walk (starting, stopping, changing pace) the hips are on round 5's bridge, which cannot bring them
    // far down before a landing that moves with the stride: the foot lands where the leg meets the sand from the hips
    // as they are, coming down at `startSink` (so the first steps from a stand are shorter).
    // (Walk round 7: decided once per swing, as it sets off, so the walk turning steady mid-swing does not move the landing.)
    const sm = this.state[side];
    if (sm.startMode < 0) sm.startMode = this.steadyFor < WALK_SMOOTH_TUNING.steadyAfter && this.speed > 0 && (WALK_SMOOTH_TUNING.startOnlyUp === 0 || this.wanted > 0.02) ? 1 : 0;
    const starting = WALK_SMOOTH_TUNING.startMeet > 0 && (WALK_SMOOTH_TUNING.startLatch > 0 ? sm.startMode === 1 : this.steadyFor < WALK_SMOOTH_TUNING.steadyAfter && this.speed > 0);
    let rise = starting ? -WALK_SMOOTH_TUNING.startSink * tau + (this.foot.planRise?.(dt) ?? 0) : this.foot.planAhead?.(dt + tau, WALK_SMOOTH_TUNING.landHeld > 0);
    if (rise === undefined || !Number.isFinite(rise)) { this.state[side].shift = 0; return; }
    const L1 = this.foot.thighLength!;
    const L2 = this.foot.shinLength!;
    const k = WALK_SMOOTH_TUNING.contactKnee;
    const R2 = L1 * L1 + L2 * L2 + 2 * L1 * L2 * Math.cos(k);
    const j = this.foot.hipJoints![side];
    const sin = Math.sin(heading);
    const cos = Math.cos(heading);
    const travel = this.speed * tau;
    const hx = position.x + sin * travel + cos * j.x + sin * j.z;
    const hz = position.z + cos * travel - sin * j.x + cos * j.z;
    const hy = position.y + j.y + rise;
    const end = this.ankleAt(plant, heading + this.out[side], this.stancePitch(0), this.probe2);
    const ay = terrain.heightAt(end.x, end.z) + this.foot.ankleHeight + end.lift;
    const along = (end.x - hx) * sin + (end.z - hz) * cos;
    const across = (end.x - hx) * cos - (end.z - hz) * sin;
    const want = Math.sqrt(Math.max(0, R2 - (hy - ay) ** 2 - across * across));
    const most = starting ? WALK_SMOOTH_TUNING.startShift : WALK_SMOOTH_TUNING.landShift;
    let shift = Math.max(-most, Math.min(most, want - along)) * WALK_SMOOTH_TUNING.landMatch;
    // Never further on into a blocked place than the landing already was (the toes must stay out too).
    if (shift > 0) {
      const reachX = plant.x + sin * (shift + this.foot.ballForward + TOE_TIP + WALL_GAP);
      const reachZ = plant.z + cos * (shift + this.foot.ballForward + TOE_TIP + WALL_GAP);
      if (!terrain.canWalk(plant.x + sin * shift, plant.z + cos * shift) || !terrain.canWalk(reachX, reachZ)) shift = 0;
    }
    // Eased in from where the hold began (no jump in the landing the swing aims at).
    const s = this.state[side];
    s.shift += (shift - s.shift) * Math.min(1, dt / 0.02);
    plant.x += sin * s.shift;
    plant.z += cos * s.shift;
  }

  /** The flat ankle where the swinging foot will land: the hips' place then, plus the gait's share ahead. */
  private landing(side: Side, position: Vector3, heading: number, stride: number, out: Vector3, terrain: RunTerrain, timeLeft = 0): void {
    const g = this.gait;
    const stanceTime = g.duty * stride;
    let ahead = this.speed * timeLeft + g.landAhead * this.speed * stanceTime + 0.02;
    const stopping = this.wanted <= 0.02 && WALK_SMOOTH_TUNING.stopBeside > 0;
    if (this.smoothWalk && this.refWeight > 0 && WALK_SMOOTH_TUNING.stopPredict > 0 && (stopping || this.wanted < this.speed)) {
      // Walk round 7: slowing, the foot lands where the walker will be at the speed it will have then (at the present
      // deceleration until it reaches the asked speed, then at that speed), so the landing does not run back under a
      // swinging foot as the walk slows; stopping, beside where it will come to stand. Weighted in by the deceleration
      // as it builds; the prediction comes to today's landing as the speed comes to the asked one, so it moves smoothly.
      const a = Math.min(-1e-3, this.accel);
      const t = Math.min(timeLeft, (this.speed - this.wanted) / -a);
      const vC = Math.max(0, this.speed + a * t);
      const predicted = stopping ? this.speed * this.speed / (-2 * a)
        : this.speed * t + a * t * t / 2 + vC * (timeLeft - t) + g.landAhead * vC * stanceTime + 0.02;
      // (Stopping, fully in once nearly stood, so the landing stays beside the stance as the deceleration eases off.)
      const k = stopping && this.speed < 0.1 ? 1 : smoother(-this.accel / WALK_SMOOTH_TUNING.stopDecel);
      // (By the walk's weight: a jog's quick swing toes-up cannot take its landing moving back without the heel dipping.)
      ahead += (Math.min(ahead, predicted) - ahead) * WALK_SMOOTH_TUNING.stopPredict * k * this.refWeight;
    }
    const toes = heading + this.out[side];
    const track = TRACK_WALK + (TRACK_RUN - TRACK_WALK) * g.run;
    this.restAnkle(side, position, heading, ahead, out, track);
    // Not into a blocked place: the toes must stay out too.
    for (let i = 0; i < 4; i += 1) {
      const toeX = out.x + Math.sin(toes) * (this.foot.ballForward + TOE_TIP + WALL_GAP);
      const toeZ = out.z + Math.cos(toes) * (this.foot.ballForward + TOE_TIP + WALL_GAP);
      if (terrain.canWalk(out.x, out.z) && terrain.canWalk(toeX, toeZ)) return;
      this.restAnkle(side, position, heading, ahead * (0.6 - 0.2 * i), out, track);
    }
    // Still blocked (a table or a corner beside the hips): the foot comes in under them.
    if (!terrain.canWalk(out.x, out.z) || !terrain.canWalk(out.x + Math.sin(toes) * (this.foot.ballForward + TOE_TIP + WALL_GAP), out.z + Math.cos(toes) * (this.foot.ballForward + TOE_TIP + WALL_GAP))) {
      this.restAnkle(side, position, heading, 0, out, 0.01);
    }
  }

  /** Foot pitch through the stance (0 landing to 1 toe-off): from the landing pitch to flat, then rolling to toe-off. */
  private stancePitch(t: number): number {
    const g = this.gait;
    if (this.figures && this.refWeight > 0) {
      // Walk round 4: flat by 8 % of the stride, the heel off at 46 %, rolling onto the ball to toe-off; smooth in speed.
      const w = this.refWeight;
      // (Walk round 6: `smooth` sets its own share of the stride for the foot to come flat.)
      const flat = this.smoothWalk ? WALK_SMOOTH_TUNING.flatAt : 0.08;
      const settle = flat / g.duty + (0.12 + 0.06 * (1 - g.run) - flat / g.duty) * (1 - w);
      const roll = 0.46 / g.duty + (0.5 - 0.1 * g.run - 0.46 / g.duty) * (1 - w);
      if (t < settle) {
        if (this.smoothWalk && WALK_SMOOTH_TUNING.heelRoll > 0) {
          // Walk round 5: the foot comes down about the heel at the turn the swing brought it in with (a cubic to flat).
          const u = t / settle;
          const stride = 2 / Math.max(MIN_CADENCE, g.cadence);
          const rate = Math.max(0, Math.min(6, this.swingPitchRate(1, stride))) * WALK_SMOOTH_TUNING.heelRoll;
          const slope = Math.min(rate * g.duty * stride * settle, -2.5 * g.landPitch);
          return g.landPitch * (2 * u * u * u - 3 * u * u + 1) + slope * (u * u * u - 2 * u * u + u);
        }
        return g.landPitch * (1 - smoother(t / settle));
      }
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
  private ankleAt(plant: Vector3, heading: number, pitch: number, out: BeachFootPlacement, hinge = 0): BeachFootPlacement {
    const { ankleHeight: a, ballForward: b, heelBack: h } = this.foot;
    // In the foot's plane: forward f, up y, with the ankle at (0, a) over the sand when flat.
    let f = 0;
    let y = a;
    if (pitch > 0) {
      // About the ball (b ahead, on the sand): the ankle at (-b, a) from it turns by -pitch.
      const c = Math.cos(pitch);
      const s = Math.sin(pitch);
      // (Walk round 9: `hinge` over the sand, for `human`.)
      f = b + (-b * c + (a - hinge) * s);
      y = hinge + b * s + (a - hinge) * c;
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
/** Walk round 5: where in its stride a planted leg carries the hips alone, the contact knee (rad), the rates' probe (s). */
const SMOOTH_PROBE = 1 / 240;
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

/** Walk round 6: a leg vector by its length and its angle from straight down (+ forward), and their rates. */
interface Polar { r: number; phi: number; dr: number; dphi: number }

/** Walk round 6: the length and angle (from straight down, + forward) of a sagittal leg vector and their rates. */
function polarOf(f: number, y: number, vf: number, vy: number, out: Polar): Polar {
  const r2 = Math.max(1e-9, f * f + y * y);
  out.r = Math.sqrt(r2);
  out.phi = Math.atan2(f, -y);
  out.dr = (f * vf + y * vy) / out.r;
  out.dphi = (vf * -y - f * -vy) / r2;
  return out;
}
