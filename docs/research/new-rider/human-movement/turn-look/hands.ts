/** A player's hands as a list of places: the stick (+ toward the wave), Crouch (`l2`) and Compress (`r2`), each `[from s after the stand, to, in s]`, gently from one place to the next (least jerk). */
import { STEP, type Any } from './sea';

export type Move = [from: number, to: number, time: number];
export interface Plan {
  name: string; stick?: Move[]; l2?: Move[]; r2?: Move[];
  /** Leans forward until the board runs 4.4 m/s through the water, as the owner does. */
  trims?: boolean;
  /** How long the ride is followed, s after the stand. */
  ends: number;
  /** What is set on this surfer alone. */
  set?: Any;
  /** A player who watches the bar: with the reserve under `below` the stick goes to `to` of what the hand wants, `late` s later, until it is over `over`. */
  eases?: { below: number; to: number; late: number; over: number };
  /** Rows are kept (default) or only the count. */
  rows?: boolean;
}
export class Axis {
  private from = 0; private to = 0; private begun = 0; private over = 0; now = 0;
  constructor(private readonly moves: Move[] = []) {}
  at(t: number, most = 1): number {
    let to = 0, time = 0.1;
    for (const [from, place, long] of this.moves) if (t >= from - 1e-9) { to = place; time = long; }
    to *= most;
    if (to !== this.to) { this.from = this.now; this.to = to; this.begun = t; this.over = Math.max(STEP, time); }
    const x = Math.max(0, Math.min(1, (t - this.begun + STEP) / this.over));
    this.now = this.from + (this.to - this.from) * x ** 3 * (10 - 15 * x + 6 * x * x);
    return this.now;
  }
}
