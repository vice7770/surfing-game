/**
 * **The High stance, the release** (`?highStance=on`; `docs/research/stability/high-stance/README.md`): on the climb a stance let go is one push that goes on past the riding stance until the legs are nearly straight, the board gets
 * light as they stop, and they give again by themselves as the board comes over the top or the stick goes over to the other side. A stance pressed takes over at once. It waits while the surfer still leans deep into the low turn. In 57 turns at the top of real surfers the legs are longest 0.46 s after the
 * deepest crouch and 0.14 s before the nose is highest.
 */
import { StanceHand } from './stanceHand';

const DEG = 180 / Math.PI;
/** So far past the riding stance the legs stand nearly straight, m: 12 degrees at the knee, 15 with the load on them (two bones of 0.45 m; 42 in the riding stance, 0.84 m from hip to ankle). */
export const HIGH = 0.055;
/** The push from Compress's depth to there takes this long, s, a shorter way less, as its root; its pace x^rise (1-x)^fall over that time. It waits for the knees as the push of the low turn does (`turnForce.ts`). */
const PUSH = { time: 0.45, far: 0.3 + HIGH, rise: 2, fall: 2, knee: 0.85, ease: 0.2 };
/** Less than this to go is no push, m; what counts as let go is the hand's (`StanceHand`). */
const PUSH_LEAST = 0.05;
/** Leaning more than this the legs don't go past the riding stance, rad: long legs on a deep lean never came over (`stability/turn-force/README.md`, section 18). The stance let go is remembered for WAIT s. */
const LEAN = 35 / DEG;
const WAIT = 1.5;
/** They give over this long, s, and stay long for this long at most. */
const GIVE = 0.3;
const STAY = 0.8;
/**
 * The climb: the water's slope is TILT at least, rad, and the board points no further down it than DOWN (the cosine between the way it points and the way up the slope), or no further than TURNING while the stick turns it up. Over the top: the
 * board has pointed up the slope, and by TURNED less than at its most.
 */
const TILT = 6 / DEG;
const DOWN = -0.6;
const TURNING = -0.95;
const TURNED = 0.25;
/**
 * No push from this speed through the water on, m/s: there the feet stand near the edge of the sole and any push of its own time threw the surfer (`stability/turn-force/README.md`, section 16). The legs come up by their own law and go on from
 * NEAR short of the riding stance.
 */
const FAST = 10;
const NEAR = 0.05;

/** The pace of a way of 1 gone in a time of 1, at `x` of that time: x^a (1-x)^b. */
const way = (x: number, a: number, b: number): number => {
  if (x <= 0 || x >= 1) return 0;
  let whole = a + b + 1;
  for (let i = 1; i <= b; i += 1) whole *= (a + i) / i;
  return whole * x ** a * (1 - x) ** b;
};

/** What the legs are told of on every step: their rest, the one asked and the stance the player's own hand holds, m (0 the riding stance, less the deeper), their pace, m/s, the stick, the lean, rad, the share of the knees' strength used, the water's slope, rad, the board's way up it (-1 to 1), and the speed, m/s. */
export interface HighStep { rest: number; asked: number; held: number; own: number; stick: number; lean: number; knee: number; slope: number; up: number; speed: number; can: boolean }

export class HighStance {
  /** The way from where, m, for how long, s, and since when; `giving` back to the riding stance. */
  private state: 'off' | 'push' | 'stay' | 'give' = 'off';
  private from = 0;
  private time = 1;
  private since = 0;
  private drives = 1;
  /** The pace the legs had as the push took them over, m/s, and for how long yet a stance let go is remembered, s. */
  private had = 0;
  private waits = 0;
  /** The side the stick was on last while the stance was held (0: never out), the most the board has pointed up the slope since, and whether this letting go is over and done with. */
  private side = 0;
  private spent = false;
  private most = -1;
  private hand = new StanceHand();
  /** The settings, for the bench. */
  knobs = { ...PUSH, high: HIGH, give: GIVE, stay: STAY, down: DOWN, turning: TURNING, lean: LEAN, wait: WAIT };

  /** Whether the legs are its own now. */
  get live(): boolean { return this.state !== 'off'; }
  /** How far up the legs may go now, m. */
  get reach(): number { return this.live ? this.knobs.high : 0; }

  /** The legs' pace now, m/s, over a step of `h` s; undefined: not on it, the legs' own law. */
  step(h: number, s: HighStep): number | undefined {
    const k = this.knobs;
    this.hand.hear(h, s.held);
    const quick = this.hand.letGo;
    if (!s.can || (s.held < -PUSH_LEAST && !quick)) {
      this.state = 'off';
      this.waits = 0;
      this.spent = false;
      if (Math.abs(s.stick) > 0.05) this.side = Math.sign(s.stick);
      return undefined;
    }
    if (this.state === 'off') {
      this.waits = Math.max(0, this.waits - h);
      if (quick && !this.spent && s.rest < -PUSH_LEAST) {
        if (this.waits === 0) this.most = s.up;
        this.waits = k.wait;
      }
      if (this.waits === 0) return undefined;
      this.most = Math.max(this.most, s.up);
      if (s.held < -PUSH_LEAST || s.asked < -PUSH_LEAST || Math.abs(s.lean) > k.lean || s.slope < TILT || s.up < (this.side !== 0 && s.stick * this.side > 0.05 ? k.turning : k.down) || (s.speed >= FAST && s.rest < -NEAR)) return undefined;
      if (this.over(s)) { this.waits = 0; this.spent = true; return undefined; }
      const far = k.high - s.rest;
      this.had = Math.max(0, s.own);
      this.begin('push', s.rest, Math.min(k.time * Math.sqrt(far / k.far), this.had > 0 ? (3 * far) / this.had : Infinity));
      this.drives = 1;
      this.waits = 0;
      this.spent = true;
    }
    this.most = Math.max(this.most, s.up);
    const over = this.over(s);
    if (this.state === 'push') {
      this.drives += (Math.max(0, Math.min(1, (k.knee - s.knee) / k.ease)) - this.drives) * (1 - Math.exp(-h / 0.02));
      this.since += h * this.drives;
      if (over && s.rest >= 0) this.begin('give', s.rest, k.give * Math.sqrt(Math.max(0.1, s.rest / k.high)));
      else if (over) { this.state = 'off'; return undefined; }
      else if (this.since < this.time) {
        // What the legs had runs out over the push (a quarter of its time's way), the rest of the way is the push's own.
        const x = this.since / this.time;
        return (this.had * (1 - x) ** 3 + ((k.high - this.from) / this.time - this.had / 4) * way(x, k.rise, k.fall)) * this.drives;
      }
      else this.begin('stay', s.rest, k.stay);
    }
    if (this.state === 'stay') {
      this.since += h;
      if (!over && this.since < this.time) return 0;
      this.begin('give', s.rest, k.give);
    }
    this.since += h;
    if (this.since >= this.time || s.rest <= 0) { this.state = 'off'; return undefined; }
    return (-this.from / this.time) * way(this.since / this.time, 2, 2);
  }

  /** The stick on the other side, the board come over the top, or the slope left behind. */
  private over(s: HighStep): boolean { return (this.side !== 0 && s.stick * this.side < -0.05) || (this.most > 0 && s.up < this.most - TURNED) || s.slope < TILT / 2; }

  private begin(state: 'push' | 'stay' | 'give', from: number, time: number): void { this.state = state; this.from = from; this.time = time; this.since = 0; }

  clear(): void { this.state = 'off'; this.waits = 0; this.side = 0; this.spent = false; this.hand = new StanceHand(); }
}
