import type { SurferSex } from '../game/SurferChoice';
import { REF_SPEED, smoother, WALK_HUMAN_TUNING as TUNING } from './walkGaitRef';

/**
 * Walk round 8 (`?walkGait=human`): a person's upper body on `smooth`'s legs, from footage of surfers carrying a board
 * and of free walkers (`WALK_HUMAN_TUNING` names the source of each figure). The stepper asks it once a frame and puts
 * the answer in the run pose; the rig and the board's hold read it from there. Everything is a smooth function of the
 * stride's clock, the speed and a few slow followers, so nothing here can jump.
 */
export interface HumanPose {
  /** How much of this body is on: 1 at a walk, 0 at a jog and a run (and always 0 without the switch). */
  on: number;
  /** The free arm: the upper arm's swing from hanging (+ ahead), the elbow's bend, how far the upper arm stands out from the body and how far the forearm leans in toward the midline, rad. */
  upper: number;
  elbow: number;
  out: number;
  across: number;
  /** The free palm's turn from facing the thigh (0) toward facing back (90 deg), and the hand's bend from the forearm's line in the swing's plane (+ ahead), rad. */
  palm: number;
  hand: number;
  /** The carried board's nose down from level, rad. */
  board: number;
  /** The shoulders' turn (+ the left one ahead) and the chest's tilt (+ the board side higher), rad. */
  turn: number;
  tilt: number;
}

export function createHumanPose(): HumanPose {
  return { on: 0, upper: 0, elbow: 0, out: 0, across: 0, palm: 0, hand: 0, board: 0, turn: 0, tilt: 0 };
}

/** What the stepper knows this frame. */
export interface HumanInput {
  /** The left foot's place in its stride (0 its landing), and whether the clock stands (the walker does). */
  phase: number;
  idle: boolean;
  /** The walk's weight against the jog's (0-1), and the speed, m/s. */
  weight: number;
  speed: number;
}

/** A value that follows its target critically damped: no jump in its speed whatever the target does. */
class Follow {
  x = 0;
  v = 0;
  to(target: number, tau: number, dt: number): number {
    // Exact for a target that holds over the frame, so a long frame cannot overshoot.
    const d = this.x - target;
    const c = this.v + d / tau;
    const e = Math.exp(-dt / tau);
    this.x = target + (d + c * dt) * e;
    this.v = (this.v - c * dt / tau) * e;
    return this.x;
  }
  set(x: number): void { this.x = x; this.v = 0; }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (x: number) => x - Math.floor(x);

/** Once a stride, 1 at `share` 0 and near 0 for about 40 % of the stride: the free arm goes ahead quickly, comes back slower, and waits. */
export function armShape(share: number): number {
  const a = 2 * Math.PI * share;
  const c = (1 + Math.cos(a - TUNING.armSkew * (1 - Math.cos(a)))) / 2;
  return c * c;
}

/** A figure that differs from stride to stride by a fixed list, changing while the arm waits (the list's value at `place` strides). */
function varied(list: readonly number[], place: number): number {
  // The arm waits, and the board is level, about the left heel's contact (a whole number of strides).
  const at = place + 0.12;
  const n = Math.floor(at);
  const of = (k: number) => list[((k % list.length) + list.length) % list.length];
  return mix(of(n - 1), of(n), smoother((at - n) / 0.24));
}

export class BeachHumanWalk {
  /** The speed as the upper body feels it, and how far it has come to life from a stand (0-1). */
  private readonly pace = new Follow();
  private gain = 0;
  /** From a stroll (0) to the walk at REF_SPEED (1). */
  private walk = 0;
  /**
   * The upper body's own place in the walk, strides from the first (whole at the left heel's contacts). It is the legs'
   * clock, but where the legs start again from another place in the stride it catches up over a few tenths of a second.
   */
  private strides = 0;
  private readonly behind = new Follow();
  private phase = 0;
  private still = true;

  constructor(private readonly sex: SurferSex) {}

  reset(): void {
    this.pace.set(0);
    this.gain = 0;
    this.walk = 0;
    this.strides = 0;
    this.behind.set(0);
    this.phase = 0;
    this.still = true;
  }

  update(dt: number, now: HumanInput, out: HumanPose): void {
    const speed = this.pace.to(now.speed, TUNING.paceTau, dt);
    this.gain = smoother(speed / TUNING.stroll);
    this.walk = smoother((speed - TUNING.stroll + 0.15) / (REF_SPEED - TUNING.stroll + 0.3));
    out.on = Math.max(0, Math.min(1, now.weight));

    const moved = wrap(now.phase - this.phase + 0.5) - 0.5;
    if (this.still && !now.idle) this.behind.x -= moved;
    this.strides += moved;
    this.phase = now.phase;
    this.still = now.idle;
    const place = this.strides + this.behind.to(0, TUNING.catchUp, dt);

    const arm = this.arm(place);
    const late = this.arm(place - TUNING.handLag);
    const front = this.gain * armShape(place - 0.5 - TUNING.armPeak - TUNING.elbowLag);
    out.upper = arm.upper;
    out.elbow = arm.elbow;
    out.out = mix(TUNING.outHang, TUNING.outFront, front);
    out.across = mix(TUNING.acrossHang, TUNING.acrossFront[this.sex], front);
    out.palm = mix(TUNING.palmHang, TUNING.palmFront, front);
    const dip = (1 + Math.cos(2 * Math.PI * (place - 0.5 - TUNING.boardPeak))) / 2;
    const rock = mix(TUNING.boardLevel, TUNING.boardDip * varied(TUNING.boardVaries, place), dip);
    out.board = mix(TUNING.boardStand, rock, this.gain);
    // The hips turn first, then the chest, the upper arm, the forearm and the hand, each a little after the one before.
    const chest = 2 * Math.PI * (place - 0.5 - TUNING.chestLag);
    out.turn = this.gain * mix(TUNING.shoulderTurn[0], TUNING.shoulderTurn[1], this.walk) * Math.cos(chest);
    out.tilt = mix(TUNING.tiltStand, TUNING.tilt - TUNING.tiltSwing * Math.cos(chest), this.gain);
    out.hand = late.upper + late.elbow - arm.upper - arm.elbow - TUNING.handDroop * front;
  }

  /** The free arm's swing and elbow at a place in the walk. */
  private arm(place: number): { upper: number; elbow: number } {
    const at = (pair: readonly number[]) => mix(pair[0], pair[1], this.walk);
    const share = place - 0.5 - TUNING.armPeak;
    const reach = varied(TUNING.armVaries, place);
    const upper = mix(at(TUNING.armBack), at(TUNING.armFront) * reach, armShape(share));
    const elbow = mix(at(TUNING.elbowBack), at(TUNING.elbowFront) * reach, armShape(share - TUNING.elbowLag));
    return { upper: mix(TUNING.armStand, upper, this.gain), elbow: mix(TUNING.elbowStand, elbow, this.gain) };
  }
}
