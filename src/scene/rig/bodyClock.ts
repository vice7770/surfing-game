/** One step of a movement: from the time `at`, s, to `goal` in `lasts` s. */
export interface ClockStep { at: number; goal: number; lasts: number }

/** A move cut short toward a goal ahead of it takes no less than this, s; and one already there, this for a small change of its goal. */
const LEAST = 0.15;
const AGAIN = 0.3;

/**
 * **One part of the drawn body on its own clock** (docs/superpowers/specs/2026-12-23-human-movement-design.md): it goes to
 * its goal in its own time, starting from where it is with the speed and the acceleration it has, and comes to rest there.
 * The path is the smoothest one there is (the least jerk: Flash & Hogan 1985, how a person's hand moves), and a goal
 * that changes on the way changes the rest of it without a break (Hoff & Arbib 1993). Written out as one curve in time, so
 * it is the same at any frame rate, and nothing in it is random. Times are absolute; ask it for times going forward.
 */
export class BodyClock {
  /** Where the part is, its speed (a second) and its acceleration, at the last time asked. */
  value = 0;
  speed = 0;
  acceleration = 0;
  /** Where it is going, once every step has run. */
  goal = 0;
  private now = 0;
  // The curve it is on: from `start` for `lasts`, its value a polynomial of the share of that time gone.
  private start = 0;
  private lasts = 0;
  private readonly curve = [0, 0, 0, 0, 0, 0];
  private steps: ClockStep[] = [];

  /** At rest at `value`. */
  seed(value: number, now: number): void {
    this.steps.length = 0;
    this.now = now;
    this.value = this.goal = value;
    this.speed = this.acceleration = 0;
    this.lasts = 0;
    this.curve.fill(0);
    this.curve[0] = value;
  }

  /** From `value` at `speed` now to `goal` in `lasts` s (a body taken over while it moves). */
  take(value: number, speed: number, goal: number, lasts: number, now: number): void {
    this.seed(value, now);
    this.goal = goal;
    this.speed = speed;
    this.begin(goal, lasts);
  }

  /** The movement from now on, step by step; what it replaces runs on until the first step's time. */
  move(steps: readonly ClockStep[]): void {
    if (!steps.length) return;
    this.steps = steps.map((step) => ({ ...step }));
    this.goal = steps[steps.length - 1].goal;
    this.run(this.now);
  }

  /** The movement it is in, changed on the way (a trigger pressed further): the step under way still ends in its time, or `LEAST` s from now where that is later (`AGAIN` where it had ended), and the ones to come are the new ones. */
  change(steps: readonly ClockStep[]): void {
    if (!steps.length) return;
    let under = -1;
    while (under + 1 < steps.length && steps[under + 1].at <= this.now) under += 1;
    this.steps = steps.slice(under + 1).map((step) => ({ ...step }));
    this.goal = steps[steps.length - 1].goal;
    if (under < 0) return;
    const left = steps[under].at + steps[under].lasts - this.now;
    this.begin(steps[under].goal, left > 0 ? Math.max(LEAST, left) : AGAIN);
  }

  /** When it comes to rest at its goal. */
  get end(): number {
    const last = this.steps.at(-1);
    return last ? last.at + last.lasts : this.start + this.lasts;
  }

  at(now: number): number {
    if (now > this.now) this.run(now);
    return this.value;
  }

  private run(now: number): void {
    while (this.steps.length && this.steps[0].at <= now) {
      const step = this.steps.shift()!;
      this.read(Math.max(this.now, step.at));
      this.begin(step.goal, step.lasts);
    }
    this.read(now);
  }

  private read(now: number): void {
    this.now = now;
    const { curve: c, lasts } = this;
    const s = lasts > 0 ? (now - this.start) / lasts : 1;
    if (s >= 1) {
      // Arrived (or never moving): at rest, to the bit.
      if (lasts > 0) {
        this.value = c[0] + c[1] + c[2] + c[3] + c[4] + c[5];
        if (Math.abs(this.value - this.to) < 1e-6) this.value = this.to;
      }
      this.speed = this.acceleration = 0;
      return;
    }
    this.value = c[0] + s * (c[1] + s * (c[2] + s * (c[3] + s * (c[4] + s * c[5]))));
    this.speed = (c[1] + s * (2 * c[2] + s * (3 * c[3] + s * (4 * c[4] + s * 5 * c[5])))) / lasts;
    this.acceleration = (2 * c[2] + s * (6 * c[3] + s * (12 * c[4] + s * 20 * c[5]))) / (lasts * lasts);
  }

  /** The goal of the curve it is on. */
  private to = 0;

  private begin(goal: number, wanted: number): void {
    const way = goal - this.value;
    // Going there already, no longer than gets there without running past it: the longest the least-jerk curve can
    // take, from this speed and acceleration, and still come in from this side.
    let lasts = wanted;
    const v = this.speed * Math.sign(way);
    const a = this.acceleration * Math.sign(way);
    const past = (t: number) => 4 * v * t + (a * t * t) / 2 > 10 * Math.abs(way);
    if (way !== 0 && past(lasts)) {
      let low = 0;
      for (let i = 0; i < 20; i += 1) {
        const middle = (low + lasts) / 2;
        if (past(middle)) lasts = middle;
        else low = middle;
      }
      lasts = Math.max(Math.min(LEAST, wanted), low);
    }
    const p = this.speed * lasts;
    const q = (this.acceleration * lasts * lasts) / 2;
    const c = this.curve;
    c[0] = this.value;
    c[1] = p;
    c[2] = q;
    c[3] = 10 * way - 6 * p - 3 * q;
    c[4] = -15 * way + 8 * p + 3 * q;
    c[5] = 6 * way - 3 * p - q;
    this.start = this.now;
    this.lasts = lasts;
    this.to = goal;
  }
}
