import { Vector3 } from 'three';
import { solveTwoBone } from './twoBoneIk';

/** A limb as a round bar: its middle line, and how near another's middle line may come, m. */
export interface Bar {
  from: Vector3;
  to: Vector3;
  least: number;
}

/** Eased over this, m. */
const BAND = 0.03;
/** The elbow swings no further than this round the line from the shoulder to the wrist, rad. */
const SWING = 1;
/** The forearm's end nearest the wrist is the hand's own business, and nearest the elbow a wrist can't move it: shares of its length. */
const NEAREST = { wrist: 0.8, elbow: 0.5 };
/** Seconds behind, steps to find a free hand's way, and the most it goes, m. */
const FOLLOW = 0.08;
const STEPS = 5;
const MOST = 0.2;

const d1 = new Vector3();
const d2 = new Vector3();
const apart = new Vector3();

/** The gap between the middle lines of two bars, how far along the first it is (0 to 1), and `off` from the second to the first there. */
export function between(p1: Vector3, q1: Vector3, p2: Vector3, q2: Vector3, off: Vector3): { gap: number; at: number } {
  d1.subVectors(q1, p1);
  d2.subVectors(q2, p2);
  apart.subVectors(p1, p2);
  const a = Math.max(1e-9, d1.lengthSq());
  const e = Math.max(1e-9, d2.lengthSq());
  const b = d1.dot(d2);
  const c = d1.dot(apart);
  const f = d2.dot(apart);
  const across = a * e - b * b;
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  let at = across > 1e-9 ? clamp((b * f - c * e) / across) : 0;
  let on = (b * at + f) / e;
  if (on < 0 || on > 1) {
    on = clamp(on);
    at = clamp((b * on - c) / a);
  }
  off.copy(apart).addScaledVector(d1, at).addScaledVector(d2, -on);
  return { gap: off.length(), at };
}

/**
 * A forearm kept out of the legs. The elbow swings round the line from the shoulder to the wrist first, which leaves the hand
 * where it is; what is still too near, a free hand moves on for (`free`, 0 at the water to 1). Both go over `FOLLOW` s: a leg
 * that comes through the arm turns the nearest side over in a frame. One for each arm.
 */
export class ArmClearance {
  private readonly elbow = new Vector3();
  private readonly wrist = new Vector3();
  private readonly off = new Vector3();
  private readonly push = new Vector3();
  private readonly line = new Vector3();
  private readonly side = new Vector3();
  private readonly aside = new Vector3();
  private readonly start = new Vector3();
  private clock = Number.NaN;
  private swing = 0;
  private readonly moved = new Vector3();

  reset(): void {
    this.clock = Number.NaN;
  }

  /** `target` the wrist and `pole` the elbow's side, both in and out; `front` where a limb right through the middle is left. */
  clear(shoulder: Vector3, upper: number, lower: number, target: Vector3, pole: Vector3, bars: readonly Bar[], front: Vector3, free: number, clock: number): void {
    const { elbow, push, line, side, aside, moved } = this;
    const dt = clock - this.clock;
    this.clock = clock;
    const share = dt >= 0 && dt < 0.25 ? 1 - Math.exp(-dt / FOLLOW) : 1;
    // The elbow, a point on its circle: along it, as far as it takes.
    let swing = 0;
    const near = this.pushed(shoulder, upper, lower, target, pole, bars, front, true);
    line.subVectors(target, shoulder).normalize();
    side.subVectors(elbow, shoulder);
    side.addScaledVector(line, -side.dot(line));
    const round = side.length();
    if (round > 1e-4) {
      side.divideScalar(round);
      aside.crossVectors(line, side);
      if (near) swing = SWING * Math.tanh(Math.atan2(push.dot(aside), round + Math.max(0, push.dot(side))) / SWING);
    }
    this.swing += (swing - this.swing) * share;
    if (Math.abs(this.swing) > 1e-4 && round > 1e-4) pole.copy(side).multiplyScalar(Math.cos(this.swing)).addScaledVector(aside, Math.sin(this.swing));
    // The rest by a free hand: again from where the first step took it.
    const start = this.start.copy(target);
    for (let i = 0; free > 0 && i < STEPS && this.pushed(shoulder, upper, lower, target, pole, bars, front, false); i += 1) target.add(push);
    push.subVectors(target, start).clampLength(0, MOST).multiplyScalar(free);
    moved.lerp(push, share);
    target.copy(start).add(moved);
  }

  /** `push`: how far the elbow, or else the wrist, must go for the forearm to clear every bar. */
  private pushed(shoulder: Vector3, upper: number, lower: number, target: Vector3, pole: Vector3, bars: readonly Bar[], front: Vector3, byElbow: boolean): boolean {
    const { elbow, wrist, off, push } = this;
    solveTwoBone(shoulder, upper, lower, target, pole, elbow, wrist);
    push.set(0, 0, 0);
    let any = false;
    for (const bar of bars) {
      const { gap, at } = between(elbow, wrist, bar.from, bar.to, off);
      const deep = bar.least + BAND - gap;
      if (deep <= 0) continue;
      any = true;
      // Near the middle the nearest side turns over in a frame: there, in front.
      off.addScaledVector(front, 0.15 * bar.least).normalize();
      const eased = deep < 2 * BAND ? (deep * deep) / (4 * BAND) : deep - BAND;
      const lever = byElbow ? 1 - Math.min(at, NEAREST.wrist) : Math.max(at, NEAREST.elbow);
      push.addScaledVector(off, eased / lever);
    }
    return any;
  }
}
