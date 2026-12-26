import { WALK_HUMAN_TUNING as TUNING } from './walkGaitRef';

/**
 * Walk round 8 (`?walkGait=human`): a person's upper body on `smooth`'s legs, from footage of surfers carrying a board
 * and of free walkers (`WALK_HUMAN_TUNING` names the source of each figure). The stepper asks it once a frame and puts
 * the answer in the run pose; the rig and the board's hold read it from there. Everything is a smooth function of the
 * stride's clock, the speed and a few slow followers, so nothing here can jump.
 */
export interface HumanPose {
  /** How much of this body is on: 1 at a walk, 0 at a jog and a run (and always 0 without the switch). */
  on: number;
  /** The palm's turn from facing the thigh (0) toward facing back (90 deg), rad. */
  palm: number;
  /** The hand's bend from the forearm's line in the swing's plane, + ahead of it, rad. */
  hand: number;
}

export function createHumanPose(): HumanPose {
  return { on: 0, palm: 0, hand: 0 };
}

/** What the stepper knows this frame. */
export interface HumanInput {
  /** The left foot's place in its stride (0 its landing), and the walk's weight against the jog's (0-1). */
  phase: number;
  weight: number;
  speed: number;
}

/** A value that follows its target critically damped: no jump in its speed whatever the target does. */
class Follow {
  x = 0;
  v = 0;
  to(target: number, tau: number, dt: number): number {
    // Exact for a target that holds over the frame, so a long frame cannot overshoot.
    const k = 1 / tau;
    const e = Math.exp(-k * dt);
    const d = this.x - target;
    const c = this.v + k * d;
    this.x = target + (d + c * dt) * e;
    this.v = (this.v - k * c * dt) * e;
    return this.x;
  }
  set(x: number): void { this.x = x; this.v = 0; }
}

const smoother = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * t * (t * (t * 6 - 15) + 10); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export class BeachHumanWalk {
  /** How far the upper body has come to life from a stand (0-1). */
  private readonly gain = new Follow();

  reset(): void {
    this.gain.set(0);
  }

  update(dt: number, now: HumanInput, swing: (phase: number) => { upper: number; elbow: number }, out: HumanPose): void {
    const gain = this.gain.to(smoother(now.speed / TUNING.stroll), TUNING.gainTau, dt);
    out.on = Math.max(0, Math.min(1, now.weight));
    const front = gain * (1 - Math.cos(2 * Math.PI * now.phase)) / 2;
    out.palm = mix(TUNING.palmHang, TUNING.palmFront, front);
    const here = swing(now.phase);
    const late = swing(now.phase - TUNING.handLag);
    out.hand = late.upper + late.elbow - here.upper - here.elbow - TUNING.handDroop * front;
  }
}
