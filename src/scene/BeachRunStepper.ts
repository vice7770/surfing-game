import { Vector3 } from 'three';
import type { BeachFootContact, BeachFootPlacement } from './BeachWalkRig';
import type { BeachRunPose } from './BeachRunRig';
import { ACCELERATION, BRAKING, createRunGait, paceToSpeed, runGait, turnRate, type RunGait } from './beachRunGait';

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
}

type Side = BeachFootContact['side'];
const SIDES: readonly Side[] = ['left', 'right'];
/** Half the feet's track width, walking and running (runners put their feet nearer the line), m. */
const TRACK_WALK = 0.087;
const TRACK_RUN = 0.055;
const FOOT_LENGTH = 0.25;
const SOLE_OFFSET = 0.052;
/** The body's front edge (toes) ahead of the hips: no root step may put it in a blocked place, m. */
/** How far (in leg lengths, along the ground) a planted foot may trail the root before the body waits for it. */
const TETHER = 0.95;
const BODY_FRONT = 0.26;
/** The trunk leans into speeding up and back when braking, rad per m/s^2. */
const LEAN_PER_ACCEL = 0.03;
const GRAVITY = 9.81;
const MIN_CADENCE = 1.5;

interface FootState {
  stance: boolean;
  /** The flat-foot ankle where the foot is planted (stance) or will land (swing). */
  plant: Vector3;
  /** The ankle as it left the sand: position (y = lift) and pitch and heading. */
  from: Vector3;
  fromPitch: number;
  fromHeading: number;
}

export class BeachRunStepper {
  speed = 0;
  /** The left foot's place in its stride (0 its landing), and whether the clock stands (both feet down, at rest). */
  phase = 0;
  idle = true;
  readonly gait: RunGait = createRunGait();
  readonly feet: Record<Side, BeachFootPlacement> = {
    left: { x: 0, z: 0, heading: 0, lift: 0, pitch: 0 }, right: { x: 0, z: 0, heading: 0, lift: 0, pitch: 0 },
  };
  private readonly state: Record<Side, FootState> = {
    left: { stance: true, plant: new Vector3(), from: new Vector3(), fromPitch: 0, fromHeading: 0 },
    right: { stance: true, plant: new Vector3(), from: new Vector3(), fromPitch: 0, fromHeading: 0 },
  };
  /** Which feet are on the sand. */
  readonly down: Record<Side, boolean> = { left: true, right: true };
  private lean = 0;
  private roll = 0;
  private headYaw = 0;
  private accel = 0;
  private readonly landed: BeachFootContact[] = [];
  private readonly scratch = new Vector3();
  private readonly probe: BeachFootPlacement = { x: 0, z: 0, heading: 0, lift: 0, pitch: 0 };

  /** `ankleHeight` and `ballForward` are the rig's foot (the ankle's rest height, the ball ahead of the ankle). */
  constructor(private readonly foot: { ankleHeight: number; ballForward: number; heelBack: number; legLength: number }) {}

  reset(position: Vector3, heading: number): void {
    this.speed = 0;
    this.phase = 0;
    this.idle = true;
    this.lean = 0;
    this.roll = 0;
    this.headYaw = 0;
    this.accel = 0;
    for (const side of SIDES) {
      const s = this.state[side];
      this.restAnkle(side, position, heading, 0, s.plant);
      s.stance = true;
      s.from.copy(s.plant);
      s.fromPitch = 0;
      s.fromHeading = heading;
      Object.assign(this.feet[side], { x: s.plant.x, z: s.plant.z, heading, lift: 0, pitch: 0 });
    }
  }

  /**
   * One frame. `input` is the stick in the world (its length the pace, 0-1). Moves `position` and returns the new
   * heading and the feet that landed this frame.
   */
  update(dt: number, input: Vector3, position: Vector3, heading: number, terrain: RunTerrain, pose: BeachRunPose): { heading: number; landed: readonly BeachFootContact[] } {
    this.landed.length = 0;
    const pace = Math.min(1, Math.hypot(input.x, input.z));
    let want = paceToSpeed(pace);
    let error = 0;
    if (pace > 1e-4) {
      error = angleTo(heading, Math.atan2(input.x, input.z));
      // A sharp change of direction is made slowly: brake into it, and slow with the angle still to turn.
      if (Math.abs(error) > Math.PI / 2) want = Math.min(want, 0.5);
      else want *= 0.55 + 0.45 * Math.cos(Math.min(Math.abs(error), Math.PI / 2));
    }
    want = Math.min(want, this.room(position, heading, terrain));
    const before = this.speed;
    this.speed = want > this.speed ? Math.min(want, this.speed + ACCELERATION * dt) : Math.max(want, this.speed - BRAKING * dt);
    const rate = turnRate(this.speed);
    const turned = Math.max(-rate * dt, Math.min(rate * dt, error));
    heading += turned;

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
      const step = this.speed * dt;
      const x = position.x + Math.sin(heading) * step;
      const z = position.z + Math.cos(heading) * step;
      const fx = x + Math.sin(heading) * BODY_FRONT;
      const fz = z + Math.cos(heading) * BODY_FRONT;
      if (terrain.canWalk(x, z, position) && terrain.canWalk(fx, fz, position)) position.set(x, terrain.heightAt(x, z), z);
      else this.speed = 0;
    }
    this.accel += ((this.speed - before) / dt - this.accel) * (1 - Math.exp(-8 * dt));

    const g = runGait(this.speed, this.gait);
    const wantsMove = pace > 1e-4 || this.speed > 0.02;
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
      this.phase = (this.phase + dt * Math.max(MIN_CADENCE, g.cadence) / 2) % 1;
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
    const look = Math.max(-0.35, Math.min(0.35, (error - turned) * 0.6));
    this.headYaw += (look - this.headYaw) * (1 - Math.exp(-10 * dt));
    pose.headYaw = this.headYaw;
    return { heading, landed: this.landed };
  }

  /** The speed that still stops short of the nearest blocked place ahead, m/s. */
  private room(position: Vector3, heading: number, terrain: RunTerrain): number {
    const reach = this.speed * this.speed / (2 * BRAKING) + 0.6;
    for (const share of [0.25, 0.5, 0.75, 1]) {
      const d = BODY_FRONT + reach * share;
      if (!terrain.canWalk(position.x + Math.sin(heading) * d, position.z + Math.cos(heading) * d, position)) {
        return Math.sqrt(2 * BRAKING * Math.max(0, d - BODY_FRONT - 0.3));
      }
    }
    return Infinity;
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
      const stance = psi < g.duty;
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
      }
      if (stance) {
        this.ankleAt(s.plant, foot.heading, this.stancePitch(psi / g.duty), foot);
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

  /** The flat ankle where the swinging foot will land: the hips' place then, plus the gait's share ahead. */
  private landing(side: Side, position: Vector3, heading: number, stride: number, out: Vector3, terrain: RunTerrain, timeLeft = 0): void {
    const g = this.gait;
    const stanceTime = g.duty * stride;
    const ahead = this.speed * timeLeft + g.landAhead * this.speed * stanceTime + 0.02;
    const track = TRACK_WALK + (TRACK_RUN - TRACK_WALK) * g.run;
    this.restAnkle(side, position, heading, ahead, out, track);
    // Not into a blocked place: the toes must stay out too.
    for (let i = 0; i < 4; i += 1) {
      const toeX = out.x + Math.sin(heading) * (this.foot.ballForward + 0.06);
      const toeZ = out.z + Math.cos(heading) * (this.foot.ballForward + 0.06);
      if (terrain.canWalk(out.x, out.z) && terrain.canWalk(toeX, toeZ)) return;
      this.restAnkle(side, position, heading, ahead * (0.6 - 0.2 * i), out, track);
    }
  }

  /** Foot pitch through the stance (0 landing to 1 toe-off): from the landing pitch to flat, then rolling to toe-off. */
  private stancePitch(t: number): number {
    const g = this.gait;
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

function smooth(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

function angleTo(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}
