/**
 * A hand told as a list of steps, each ended by what a player can see. All of it holds until a later step changes it.
 * The stick: + toward the wave, - toward the beach. Angles of the nose as the beach sees it (`noseNext`) or from above (0 along the wave, + toward it).
 */
/** Where a held thing goes: the place, s after the step's begin, and in how many seconds (default: at once, 0.1 s). */
export type Go = number | [to: number, after: number, over?: number];
/**
 * The step ends at the first of these: s in the step, the nose seen from the beach at or over (`seen`, once the board points no more than 45 degrees to the beach: before that it only looks steep) or at or under (`down`),
 * the nose from above at or `under`; the surfer straight to the beach for `beach` s: the nose from above within STRAIGHT of it and the lean under LEANS;
 * the feet carrying `light` body weights or less (looked for from 0.15 s in the step on), the nose from above at or over, the share of the face at or over (gated the same way); `since`: s after the stand; `near`: the crest is no further behind than so many m. `most`: after so many s in the step the hand gives the move up and goes to its last step.
 */
export interface Until { most?: number; t?: number; seen?: number; down?: number; round?: number; face?: number; since?: number; near?: number; light?: number; under?: number; beach?: number }
export interface Step { until?: Until; stick?: Go; l2?: Go; r2?: Go; snap?: Go; trim?: Go; back?: Go }
export interface Plan {
  name: string; steps: Step[];
  /** Leans forward from the stand until the board runs 4.4 m/s through the water, as the owner does. */
  trims?: boolean;
  /**
   * Instead of paddling in: the surfer is put on the wave standing, `t` s after the wave's own stand, `along` m the way the surfer rides from the usual start, `ahead` m in front of the crest there (looked for within 5 m of the z `crest`, `faces.ts`),
   * the nose `round` degrees from along the wave (- toward the beach), with `speed` m/s along it through the water. The clock of the hand then begins there.
   * `foot`: instead of `ahead` and `speed`: in front of the crest where the face first stands so many deg, over the ground `vx` m/s along the wave and toward the beach `behind` m/s slower than the crest there (told from where it was half a second before);
   * the nose along the way through the water and then `round` degrees more toward the wave; `lean`: the surfer leans so far into the low turn already, deg, body and board with him.
   * `tilt`: the nose so many degrees up against the water instead of flat on it; `legs`: the legs already folded so far, m (0.3 is Low, 0.2 Crouch; the hand holds the stance from its first step on, `[1, 0, 0.001]`).
   */
  place?: { t: number; along: number; crest: number; ahead: number; round: number; speed: number; tilt?: number; legs?: number; foot?: number; vx?: number; behind?: number; lean?: number };
  /** The ride is not followed further once the hand has given the move up. */
  only?: boolean;
  /** Goes on from a copy of the ride of the plan `of`, from the moment that ride's hand has begun its step `step` (0 the first), with the fingers where they are then. The clock stays: s after the stand. */
  from?: { of: string; step: number };
  /** Followed for so long after the stand, s. */
  ends: number;
  /** What the player sees is so old, s (0: a hand that knows the moment). */
  late?: number;
  /** The hand presses keys and buttons that are only up or down: the ride hears them as the page sends them, on the ramps of `InputAxes.ts` and with `keyTurn` (the ride's own business, `ride.ts`). Asked for a half or more a key is down. */
  keys?: boolean;
  /** Rides only in these arms. */
  arms?: string[];
  /** What is changed on this surfer alone (`settings.ts`). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  set?: any;
}
const NAMES = ['stick', 'l2', 'r2', 'snap', 'trim', 'back'] as const;
export type Name = (typeof NAMES)[number];
export type Held = Record<Name, number>;
export interface Eyes { seen: number; round: number; face: number | null; ahead: number | null; load?: number; /** The lean, deg, either side. */ lean?: number }
const STRAIGHT = 15, LEANS = 10;
const STEP = 1 / 60, gentle = (x: number): number => x ** 3 * (10 - 15 * x + 6 * x * x);
class Finger {
  private from = 0; private to = 0; private begun = 0; private over = 0.1; now = 0;
  private queue: { at: number; to: number; over: number }[] = [];
  rest(x: number): void { this.from = x; this.to = x; this.now = x; }
  tell(at: number, to: number, over: number): void { this.queue = this.queue.filter((q) => q.at < at - 1e-9); this.queue.push({ at, to, over }); }
  at(t: number): number {
    while (this.queue.length && t >= this.queue[0].at - 1e-9) { const q = this.queue.shift()!; this.from = this.now; this.to = q.to; this.begun = t; this.over = Math.max(STEP, q.over); }
    this.now = this.from + (this.to - this.from) * gentle(Math.max(0, Math.min(1, (t - this.begun + STEP) / this.over)));
    return this.now;
  }
}
export class Player {
  private at = -1; private begun = 0;
  private readonly fingers = Object.fromEntries(NAMES.map((n) => [n, new Finger()])) as Record<Name, Finger>;
  /** When each step began, s after the stand. */
  readonly begins: number[] = [];
  private readonly looks: Eyes[] = [];
  /** The moment it waited for never came. */
  gaveUp = false;
  /** So long the surfer has run straight to the beach, s. */
  private beach = 0;
  /** A branch: the fingers where they are (`held`), and what the trunk's hand has just told them (`told`, at `t`). */
  constructor(private readonly plan: Plan, held?: Held, told?: Step, t = 0) {
    if (held) for (const n of NAMES) this.fingers[n].rest(held[n]);
    if (told) this.tell(told, t);
  }
  get step(): number { return this.at; }
  private next(t: number): void {
    this.at += 1; this.begun = t;
    const step = this.plan.steps[this.at];
    if (!step) return;
    this.begins.push(Math.round(t * 1000) / 1000);
    this.tell(step, t);
  }
  private tell(step: Step, t: number): void {
    for (const n of NAMES) { const g = step[n]; if (g !== undefined) { const [to, after, over] = typeof g === 'number' ? [g, 0, 0.1] : [g[0], g[1], g[2] ?? 0.1]; this.fingers[n].tell(t + after, to, over); } }
  }
  /** `t`: s after the stand. */
  hold(t: number, eyes: Eyes): Held {
    this.looks.push(eyes);
    const e = this.looks[Math.max(0, this.looks.length - 1 - Math.round((this.plan.late ?? 0) / STEP))];
    this.beach = Math.abs(((e.round + 270) % 360 + 360) % 360 - 180) <= STRAIGHT && Math.abs(e.lean ?? 0) < LEANS ? this.beach + STEP : 0;
    if (this.at < 0) this.next(t);
    else {
      const u = this.plan.steps[this.at]?.until, i = t - this.begun;
      if (u?.most !== undefined && i >= u.most - 1e-9) { this.at = Math.max(this.at, this.plan.steps.length - 2); this.gaveUp = true; this.next(t); } else if (u && ((u.t !== undefined && i >= u.t - 1e-9) || (u.since !== undefined && t >= u.since - 1e-9) || (u.seen !== undefined && e.round > -45 && e.seen >= u.seen) || (u.down !== undefined && e.seen <= u.down) || (u.round !== undefined && e.round >= u.round) || (u.under !== undefined && e.round <= u.under) || (u.beach !== undefined && this.beach >= u.beach - 1e-9) || (u.light !== undefined && i >= 0.15 - 1e-9 && e.load !== undefined && e.load <= u.light) || (u.near !== undefined && e.ahead !== null && e.ahead <= u.near) || (u.face !== undefined && e.round > -45 && e.face !== null && e.face >= u.face))) this.next(t);
    }
    return Object.fromEntries(NAMES.map((n) => [n, this.fingers[n].at(t)])) as Held;
  }
}
