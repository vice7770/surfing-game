import { Vector3 } from 'three';

/** A goal that is this much faster or slower than it was, m/s, has jumped; it is gone along with up to `most` m/s; how fast it goes is told over `tell` s. */
const JUMP = { by: 4, most: 7, tell: 0.03 } as const;

const now = new Vector3();
const rest = new Vector3();

/**
 * A point drawn along with its goal, whose jumps, and whatever it goes faster than a hand does, it catches up smoothly: how far it is off the goal goes out as a spring with no swing past does it. Where the goal
 * only moves, the point is on it, with nothing of a lag: a hand on a rail stays there however the body goes.
 */
export class CatchUp {
  private readonly goal = new Vector3();
  private readonly pace = new Vector3();
  private readonly last = new Vector3();
  private readonly off = new Vector3();
  private readonly offPace = new Vector3();

  /** Starts over at `at`, standing still, with nothing to catch up. */
  start(at: Vector3): void {
    this.goal.copy(at);
    for (const v of [this.pace, this.last, this.off, this.offPace]) v.set(0, 0, 0);
  }

  /** Where the point is `dt` s after the last time, its goal now `goal`; `rate`, rad/s: how soon it is there again. `goal` becomes the point. */
  follow(goal: Vector3, dt: number, rate: number): Vector3 {
    const { pace, last, off, offPace } = this;
    now.subVectors(goal, this.goal).divideScalar(dt);
    this.goal.copy(goal);
    // One picture at another pace is a jump; two alike, and the goal goes on at that one.
    const jumped = now.distanceTo(pace) > JUMP.by && now.distanceTo(last) > JUMP.by;
    last.copy(now);
    if (jumped) off.addScaledVector(now.sub(pace), -dt);
    else {
      const fast = now.length();
      if (fast > JUMP.most) { off.addScaledVector(now, -dt * (1 - JUMP.most / fast)); now.multiplyScalar(JUMP.most / fast); }
      pace.lerp(now, 1 - Math.exp(-dt / JUMP.tell));
    }
    const fade = Math.exp(-rate * dt);
    rest.copy(offPace).addScaledVector(off, rate);
    off.addScaledVector(rest, dt).multiplyScalar(fade);
    offPace.addScaledVector(rest, -rate * dt).multiplyScalar(fade);
    return goal.add(off);
  }

  /** Takes the point to be at `at` instead of where it was going, its goal the same: held off its way, it goes on from there. */
  held(at: Vector3): void {
    this.off.subVectors(at, this.goal);
  }
}
