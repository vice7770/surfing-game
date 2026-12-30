/**
 * The player's own hand on a stance: was it let go, or eased off? Let go is LET_GO of the depth held and more within WINDOW s, whatever the stance: a button at once, a key over its 0.2 s (`RAMP_TIME`), from Crouch as from Compress. A trigger eased off
 * over 0.3 s or more is less at 60 and at 30 pictures a second (0.17, and 0.22 where two steps of it fall into one window), and it is the player's own pace: the legs follow it by their own law (`TurnForce.push`, `HighStance`).
 */
const WINDOW = 0.05;
const LET_GO = 0.235;
/** The window is looked at in so many slices. */
const SLICES = 5;
/** Moving less than this in the window, m, the hand is still, and what it holds is the stance the next letting go is measured by. */
const STILL = 0.001;

export class StanceHand {
  /** What was held at the begin of each slice, the oldest first, m (0 the riding stance, less the deeper), and the deepest since the hand was still. */
  private readonly past: number[] = new Array<number>(SLICES).fill(Number.NaN);
  private held = Number.NaN;
  private deep = 0;
  private clock = 0;

  /** The stance held now, on every step of `h` s. */
  hear(h: number, held: number): void {
    this.held = held;
    if (Number.isNaN(this.past[0])) { this.forget(); return; }
    this.clock += h;
    if (this.clock >= WINDOW / SLICES - h / 2) { this.clock = 0; this.past.shift(); this.past.push(held); }
    if (held - this.past[0] < STILL) this.deep = held;
  }

  /** What was held before says nothing any more. */
  forget(): void { this.past.fill(this.held); this.deep = this.held; this.clock = 0; }

  /** Let go in this moment. */
  get letGo(): boolean { return this.deep < 0 && this.held - this.past[0] >= -LET_GO * this.deep; }
}
