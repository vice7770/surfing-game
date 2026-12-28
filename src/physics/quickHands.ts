/**
 * **A quick hand gets a quick turn** (`?quickHands=off|on|late`; `docs/research/stability/real-turns/README.md`): the surfers of the owner's clips go round about twice as fast as ours in the low turn, and their legs are long
 * again in half the time. What held ours back was not the body but three limits of its balance. So a quick push of the stick, and Compress let go quickly, ask for more:
 *   - the stick: for `QUICK_FOR` the balance goes for up to QUICK_LEAN of lean, twice as fast, and pays more for being late with it (`lean`). Over the next QUICK_FADES it comes back to today's limits;
 *   - Compress let go with the stick out: the legs come up as fast as they can, and wait neither for the stance's spring nor for the feet (`legs`). With the stick in the middle they come up as today: a surfer who
 *     pumps with Compress alone, straight along the wave, would be thrown by them (down after 1.8 s where today's is after 5.5; the README's "The legs").
 * A slow hand asks for nothing, and the ride is today's to the last digit. How quick a hand is, is the time it takes, not how far the axis went in one picture: see `HandPace`.
 * Only what is asked for changes. The forces stay those of the feet, the legs and the body's swing, so the turn costs what it costs: at the edge of the feet the surfer still falls.
 */

/** The game's own step, s: a hand is read once in it, however finely the body is worked out. */
const TICK = 1 / 60;
/**
 * The pace of a hand, whole travels a second at its quickest, from which it asks for something, and from which for all of it. A thumb starts and stops gently, so its quickest moment is 1.875 times its mean: over the whole
 * travel in 0.30 s it reads 6.0, in 0.15 s 10.7 to 11.0. A gamepad's dead zone (0.15, `Sticks.ts`) is cut off
 * and the rest stretched to the whole travel, so there the thumb of 0.30 s reads 7.1 and one of 0.20 s 10.2: the gate begins above the first. A key's ramp reads 5 (`RAMP_TIME`), so keys ride as today.
 */
export const HAND_SLOW = 7.2;
export const HAND_QUICK = 10.7;
/** The most lean the balance goes for after a quick hand, rad, in place of `plannedLeanLimit`'s 35 to 45 degrees. The clips' boards lie at 46 to 74 at the top. */
export const QUICK_LEAN = (50 * Math.PI) / 180;
/** How long after the quick hand it holds in full, s, and over how long it then comes back to today's: a low turn of the clips lasts 0.8 s, and a board that has slowed in it can't bring a body up from so far over. */
export const QUICK_FOR = 0.8;
export const QUICK_FADES = 0.3;
/**
 * Up to this speed through the water, m/s, the deep lean and the legs' free rise hold in full, and from the second not at all: faster, the feet are at the edge of the sole before the lean is there, and legs that come up
 * freely mostly throw the surfer (three Big seas: the same pull, 39 of 48 held turns down in place of 41, and 25 of 96 surfers up a second after the stick is thrown over in place of 14).
 */
export const QUICK_SPEED: readonly [number, number] = [10, 11.5];
/** What the plan pays for being off the lean asked, against today's (`PLAN_LEAN` 0.5 to 0.35). */
export const QUICK_COST = 1 / 0.7 ** 2;
/** `late`: the balance is lost once the body's fall has passed what the feet can catch for this long, s, and not at once. */
export const LATE_FALL = 0.3;
/** The legs' rise is given this long to begin, s, before one that doesn't rise counts as over. */
const RISE_BEGINS = 0.1;
/** An axis that moved less than this in four ticks stands still. */
const STILL = 0.02;

const share = (x: number): number => Math.max(0, Math.min(1, x));
/** How much of what a quick hand asks for a speed through the water allows, 0 to 1. */
const slowEnough = (speed: number): number => share((QUICK_SPEED[1] - speed) / (QUICK_SPEED[1] - QUICK_SPEED[0]));

/**
 * How quick a hand is, from an axis read once a tick: whole travels a second, + outward. It is the travel over the last three ticks or over the last four, whichever is slower, because at 30 pictures a second the axis
 * goes on every second tick only and three ticks can hold two of its steps. An axis thrown over from the other side has twice the way to go: its whole travel is counted from where the hand started.
 */
export class HandPace {
  /** The axis now, and one to four ticks ago. */
  private readonly was = new Float64Array(5);
  /** Where the hand started from: the last place it stood still or turned round. */
  private from = 0;
  private way = 0;
  /** Not read yet: the first reading is where the hand stands, and a stick or a key already out is no push. */
  private fresh = true;
  /** `least`: the axis's other end, −1 of a stick, 0 of a trigger. */
  constructor(private readonly least: -1 | 0) {}

  read(now: number): number {
    const { was } = this;
    if (this.fresh) { this.fresh = false; was.fill(now); this.from = now; }
    was.copyWithin(1, 0, 4);
    was[0] = now;
    const way = Math.sign(now - was[1]);
    if (Math.abs(now - was[4]) < STILL) { this.from = now; this.way = 0; } else if (way !== 0 && way !== this.way) { this.from = was[1]; this.way = way; }
    const three = (now - was[3]) / (3 * TICK);
    const four = (now - was[4]) / (4 * TICK);
    if (three * four <= 0) return 0;
    const pace = Math.abs(three) < Math.abs(four) ? three : four;
    return pace / Math.max(1, Math.abs((pace > 0 ? 1 : this.least) - this.from));
  }

  clear(): void {
    this.fresh = true;
    this.way = 0;
  }
}

/** What the player's hands are on this tick. */
export interface HandsNow {
  /** The stick, −1 to 1, and whether it is out of its dead band. */
  steer: number;
  out: boolean;
  /** Compress, 0 to 1. */
  compress: number;
  /** The button of the back foot is down: whatever a hand does then is quick, a key's too. */
  foot: boolean;
  /** The surfer stands and has got up, and isn't in Snap: else nothing begins, and nothing goes on. */
  able: boolean;
  /** The legs are coming up. */
  rises: boolean;
}

/** The gate and its memory: one for a surfer, stepped with the ride. */
export class QuickHands {
  /** How much of the quick turn's limits holds now, 0 to 1. */
  lean = 0;
  /** How free the legs' rise is now, 0 to 1. */
  legs = 0;
  private readonly stick = new HandPace(-1);
  private readonly trigger = new HandPace(0);
  /** Since the hands were last read, s. */
  private since = TICK;
  /** The side of the quick move under way (0: none), how quick its hand was, and how long ago it was, s. */
  private side = 0;
  private quick = 0;
  private clock = 0;
  /** How much of `lean` goes a tick once its time is over. */
  private fades = 0;
  /** How long ago Compress was let go, s. */
  private freed = 0;

  step(dt: number, now: HandsNow): void {
    this.since += dt;
    if (this.since < TICK - 1e-9) return;
    this.since = 0;
    const stick = this.stick.read(now.steer);
    const trigger = this.trigger.read(now.compress);
    if (!now.able) { this.rest(); return; }
    const of = (pace: number): number => (now.foot && pace !== 0 ? 1 : share((Math.abs(pace) - HAND_SLOW) / (HAND_QUICK - HAND_SLOW)));

    // The stick. A move begins as it goes out quickly, and is over with its time, in the middle, or on the other side, where the next one begins.
    const side = now.out ? Math.sign(now.steer) : 0;
    this.clock += TICK;
    if (side !== this.side) this.side = 0;
    const asked = side !== 0 && stick * side > 0 ? of(stick) : 0;
    if (asked > 0) {
      if (this.side === 0 || this.clock > QUICK_FOR + QUICK_FADES) { this.side = side; this.quick = asked; this.clock = 0; } else this.quick = Math.max(this.quick, asked);
    }
    const full = this.side !== 0 && this.clock <= QUICK_FOR + 1e-9 ? this.quick : 0;
    if (full >= this.lean) { this.lean = full; this.fades = (full * TICK) / QUICK_FADES; } else this.lean = Math.max(full, this.lean - this.fades);
    if (this.lean < 1e-9) this.lean = 0;

    // Compress let go in a turn. The rise is free until the legs are up, or until it is pressed again.
    this.freed += TICK;
    const loose = trigger < 0 && now.out ? of(trigger) : 0;
    if (loose > 0) {
      if (this.legs === 0) this.freed = 0;
      this.legs = Math.max(this.legs, loose);
    } else if (trigger > 0 || (this.freed > RISE_BEGINS && !now.rises)) this.legs = 0;
  }

  /** The share of the quick turn's limits at a speed through the water, m/s. */
  leanAt(speed: number): number {
    return this.lean > 0 ? this.lean * slowEnough(speed) : 0;
  }

  /** The same for the legs' free rise. Live, not as it was when Compress was let go: the board speeds up in the turn, so a share kept from its beginning would leave the legs free at 12 m/s. */
  legsAt(speed: number): number {
    return this.legs > 0 ? this.legs * slowEnough(speed) : 0;
  }

  /** Nothing goes on; the hands are still read. */
  private rest(): void {
    this.lean = 0;
    this.legs = 0;
    this.side = 0;
    this.quick = 0;
  }

  /** As at the start of a ride. */
  clear(): void {
    this.rest();
    this.stick.clear();
    this.trigger.clear();
    this.since = TICK;
    this.clock = 0;
    this.freed = 0;
  }
}
