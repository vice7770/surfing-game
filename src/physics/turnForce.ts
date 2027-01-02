/**
 * **The turn follows the force** (`?turnForce=on`; `docs/research/stability/turn-force/README.md`). The owner's rule: the stick sets how tight the turn is, the lean follows the force of that turn in every
 * stance, straightening the legs in the turn makes it sharper, and the balance only judges. This file says how far the surfer has to lean for the turn asked, how the legs push, and how near it all is to what can be
 * held; the balance rides it (`PlannedWaterBalance`).
 */
import { StanceHand } from './stanceHand';

const DEG = 180 / Math.PI;
const G = 9.81;
/**
 * The hardest pull this board and body can hold in a steady turn, g, by the speed through the water, m/s (`stability/turn-ceiling`, level water): the rail at the 48 degrees it bites to, and from about 10 m/s on the
 * feet near the edge of the sole. Slower than the first the board goes round no tighter than TIGHTEST.
 */
const HOLD_AT = [6, 7, 8, 9, 10.5, 12];
const HOLD = [1.02, 1.1, 1.1, 1.05, 0.86, 0.8];
/** Where the feet press in that turn, m from the board's middle line, at the same speeds: they press inside the turn, so the body leans over further than the force by that much. */
const PRESS = [0.022, 0.042, 0.063, 0.092, 0.117, 0.132];
/** The tightest turn of the board, m. */
const TIGHTEST = 3.2;
/** The rail HOLD was read at, rad: the board's to the water, which is what bites. The turn asks for no more of it, and the balance goes no deeper from there on: past it the ankles have no bite left to bring the surfer up with. */
const RAIL_HOLDS = 48 / DEG;
/** The stick asks for this share of the pull that can be held, all the way out, and less before by this power: gentle over the first half, sharp at the end. */
const ASK_MOST = 1.2;
const ASK_POWER = 1.2;
/**
 * The deepest lean from which the surfer still comes up again is that of a circle of COMES_UP m at the speed the board has (`stability/turn-ceiling`, 2,900 rides on level water, one curve for all three stances). The stick
 * asks for no more than COMES_UP_SHARE of it over three quarters of its way and for all of it at the end, at the speed the board will have in COMES_UP_AHEAD s, and never for more than DEEPEST.
 * A very fast board gives the other end of it: there the feet stand at the edge of the sole already, and a deeper lean pulls no harder and falls (at 12 m/s 0.68 g with 35 degrees and with 50, and 0 against 20 falls of
 * 45). So over those three quarters the lean asked is no deeper than FAST_MOST at FAST_FROM m/s through the water, coming down smoothly to FAST_LEAST at FAST_FULL.
 */
const COMES_UP = 4.5;
const COMES_UP_SHARE = 0.75;
const COMES_UP_AHEAD = 0.5;
const DEEPEST = 54 / DEG;
const FAST_FROM = 10.5;
const FAST_FULL = 12;
const FAST_MOST = 50 / DEG;
const FAST_LEAST = 35 / DEG;
/** In a turn the balance reads its picture of the water at this speed at most, m/s (`WaterBalance.aimTop`): on a faster board it has no steady turn deep enough. */
const AIM_TOP = 10.5;
/** The turn is asked for so far ahead, s: the body takes that long to get to a lean, and the board slows down in the turn and climbs the face. So it leans for the speed and the water it will have when it is there. */
const ASK_AHEAD = 0.35;
/** How the speed and the water's tilt change is read over this, s. */
const CHANGE_TIME = 0.2;
/**
 * The light board can slip under the surfer: it runs ahead from under them or brakes, and comes back to their speed, while the two together hardly change theirs. In the Wave Pool, where the short steep face ends in the flat, it
 * brakes with 9 m/s2 for a tenth of a second (13 at a moment), surfer and board together with 2 to 3, and then goes on at about the speed of the two. While that goes on the board's own slowing says nothing of what is to come. SLIPS: from so much on that
 * the board has lost against the two together, m/s (both followed over CHANGE_TIME), wholly at SLIPS_EASE more. With the stick out 99 of 100 steps on the Canyon stay under 0.38 (Medium 0.34 to 0.38, Big 0.36 to 0.38, Small 0.19); README, section 21.
 */
const SLIPS = 0.4;
const SLIPS_EASE = 0.1;
/** The water's tilt under the board is followed over this, s: chop is no hill. */
const TILT_TIME = 0.12;
/**
 * A stance let go with the stick still out is one push of the legs on a board no faster than LEGS_FULL m/s through the water: `time` seconds for PUSH_FAR, its pace x^rise (1-x)^fall over that time, so it ends more quickly than it begins:
 * the load goes up while the legs drive the board, and off it as they stop, the light moment. And the weight goes back in it, `back` m along the board, `follows` 1/s. From LEGS_NONE on there is nothing of it, the legs come up by their
 * own law, which waits for the feet, and between the two a share of each: at that speed the feet stand near the edge of the sole and have little to spare, and any push of its own time threw the surfer (README, section 16).
 */
const LEGS = { time: 0.5, rise: 3, fall: 2, back: 0.13, follows: 9, knee: 0.85, ease: 0.2 };
const PUSH_FAR = 0.3;
const LEGS_FULL = 9;
const LEGS_NONE = 10;
/** Less than this to go is no push, m. */
const PUSH_LEAST = 0.05;
/** And with the body still leaning this far to the side away from the stick, rad, there is no rail to push against: the legs come up by their own law. */
const OTHER_SIDE = 5 / DEG;
/**
 * After a stance let go with the stick still out the lean comes back out of the turn while the legs go long, `ahead` s before them, for the body follows the lean asked that much later: from the force's own lean at the stance's depth (from
 * `crouch` m down, up from the deepest stance to the crouch is no stance let go) to `lean` rad in the riding stance, today's limit there (`plannedLeanLimit`). In the owner's clip the lean is deepest with the legs bent, and as they are
 * longest the board lies nearly flat; a surfer on long legs at 45 degrees doesn't come over any more when the stick goes to the other side (README, section 18).
 */
const YIELD = { ahead: 0.2, crouch: 0.195, lean: 35 / DEG };
/**
 * The long turn back (`?turnBack=long`; `docs/research/stability/long-turn-back/README.md`). As the stick goes over to the turn back and asks for a lean there that is a turn (TURNED_LEAN), the surfer folds their legs by themselves for
 * `time` s as if Low were held, and then they go long in the one push of a stance let go (LEGS). On long legs the body has to go over slowly: quicker, the board goes light under it and the balance stops the
 * lean half way. Folded it goes over at twice the pace and keeps its load (`reverseDip`, step 3.8r). In the owner's clips 61 to 63 the legs are bent as the turn back begins and long 0.3 to 0.7 s later.
 */
const FOLD = { time: 0.5 };
/** The bar is red from this share of the lean a board brings up again on; and it goes over from the straight ride's reserve and back over this, s. */
const RED_AT = 0.8;
const BAR_TIME = 0.15;
/** The stick's share of what can be held at which the bar turns red, 0: the bar shows the lean alone; and how long it has to ask for it, s. At speed the feet lose the board within a tenth of a second, and only the stick says it in time (the README, "The warning"). */
const ASK_RED = 1;
const ASK_TIME = 0.1;
/**
 * At speed the way into the lean ends softly: the lean asked goes no faster than what is left of its way in `soft` seconds, and never slower than SOFT_LEAST, rad/s; not at all below SOFT_FROM m/s through the water, all of
 * it from SOFT_FULL on. A body that falls into the lean at 80 to 100 degrees a second takes load off the board, and stopped it puts load on: the board is thrown up and drops away under the feet (`stability/turn-ceiling`).
 */
const SOFT_LEAST = 8 / DEG;
const SOFT_FROM = 8.5;
const SOFT_FULL = 9.5;
/** The stick is out past this; a turn is over with less than this asked, rad; and the surfer still comes up out of it for this long, s. */
const STICK_OUT = 0.05;
const TURN_OVER = 0.5 / DEG;
const COMING_UP = 1.5;
/** The first turn since the stand counts once the surfer has leaned past this, rad, to one side for this long, s: a tap to the wrong side before the low turn is none. */
const TURNED_LEAN = 10 / DEG;
const TURNED_FOR = 0.4;

export const comesUpFrom = (speed: number): number => Math.atan((speed * speed) / (G * COMES_UP));
/** The deepest lean three quarters of the stick ask for, rad: `now` the speed through the water, `soon` the one the board is about to have, m/s. */
export const askedMost = (now: number, soon: number): number => {
  const x = Math.max(0, Math.min(1, (now - FAST_FROM) / (FAST_FULL - FAST_FROM)));
  return Math.min(COMES_UP_SHARE * comesUpFrom(soon), FAST_MOST + (FAST_LEAST - FAST_MOST) * x * x * (3 - 2 * x));
};

const between = (v: number, y: readonly number[]): number => {
  if (v <= HOLD_AT[0]) return y[0];
  let i = 0;
  while (i < HOLD_AT.length - 2 && v > HOLD_AT[i + 1]) i += 1;
  return y[i] + (y[i + 1] - y[i]) * Math.min(1, (v - HOLD_AT[i]) / (HOLD_AT[i + 1] - HOLD_AT[i]));
};
/**
 * The hardest pull that can be held at a speed through the water, g, with the water tilted by `tilt`, rad (+ up on the inside of the turn: on the way up the face, where the board can lie that much less far over; down
 * on the inside in the turn back at the top, where it can lie over further).
 */
export const holdable = (speed: number, tilt = 0): number => Math.min((speed * speed) / (G * TIGHTEST), (between(speed, HOLD) * Math.tan(Math.max(0.2, Math.min(1.1, RAIL_HOLDS - tilt)))) / Math.tan(RAIL_HOLDS));
/**
 * How far the body leans in a steady turn of `pull` g at a speed, m/s, with its middle `length` m from the feet, rad. The body goes round inside the board's own circle, so its force is less than the board's by that part of
 * the radius; and the feet press inside, which costs the body's line that much more.
 */
export function leanFor(pull: number, speed: number, length: number): number {
  if (!(pull > 0) || !(speed > 0.5)) return 0;
  const radius = (speed * speed) / (G * pull);
  const press = between(speed, PRESS) * Math.min(1, pull / between(speed, HOLD));
  let lean = Math.atan(pull);
  for (let k = 0; k < 12; k += 1) lean += 0.5 * (Math.atan(pull * Math.max(0.3, 1 - (length * Math.sin(lean)) / radius)) + press / length - lean);
  return lean;
}

/** The pace of a way of 1 gone in a time of 1, at `x` of that time: gentle at both ends, x^a (1-x)^b. */
const way = (x: number, a: number, b: number): number => {
  if (x <= 0 || x >= 1) return 0;
  let whole = a + b + 1;
  for (let i = 1; i <= b; i += 1) whole *= (a + i) / i;
  return whole * x ** a * (1 - x) ** b;
};

export class TurnForce {
  /** A turn is on: from the stick's first way out until it is back and the lean asked is gone. */
  private on = false;
  private over = Infinity;
  /** Under way, or over for less than COMING_UP: then the balance is told what is known here. A ride without the stick never is. */
  get rides(): boolean { return this.on || this.over < COMING_UP; }
  /** The side of the first turn since the stand, 0 before it: the low turn; and for how long the surfer has leaned past TURNED_LEAN, s, with the side's sign. */
  private first = 0;
  private leant = 0;
  /** The stick has been over to the other side, and the surfer hasn't ridden straight since: the turn back and what follows it. `COMES_UP` was found in turns one way, and here it asks for too little: never for less than today's game. */
  back = false;
  /** `turnHold=free`: in the turn back, with the full stick, the balance's plan goes over at its own pace, whatever margin the capture point has left (`PlannedWaterBalance.loose`). A stick held too long can then throw the surfer over: the bar says so, and it is the player's to let go. */
  free = false;
  /** `turnBack=long`: the turn back is the long one (`docs/research/stability/long-turn-back/README.md`). */
  long = false;
  /** FOLD, for the bench to set. */
  folds = FOLD;
  /** How much of Low the surfer folds their legs to by themselves now, 0 or 1; whether that begins on this step; and since when in this turn, s. */
  folded = 0;
  foldBegins = false;
  private foldFor = 0;
  /** The lean asked last, toward the stick, rad. */
  private wants = 0;
  /** How much of that slowing is left out now, 0 to 1: all of it with the full stick, none at three quarters of it and below, and none in a Snap. */
  loose = 0;
  /** The Snap's button is held on this step; the rider says so before it asks for the lean. */
  snaps = false;
  /** This turn is a Snap: the button has been held in it, and it stays one to its end, with the stick back in the middle or over to the other side without the button. */
  private snapped = false;
  /** The side the stick was out to on the last step, 0 the middle. */
  private was = 0;
  /** What the stick asks for, by what can be held; the pull that is, g; and the deepest lean the balance is asked on this tick, rad. Undefined: its own limits. */
  asks = 0;
  pull = 0;
  most?: number;
  /** The water's tilt across the board, rad, + with its left side down, and the body's lean less the board's rail to the water, both followed over TILT_TIME; the body's lean, rad, and the speed through the water, m/s, now. */
  private tilt = 0;
  private body = 0;
  private leans = 0;
  private fast = 9;
  /** The speed and the tilt followed over CHANGE_TIME: how far the ride is before them says how fast they change. NaN: not yet read. */
  private wasFast = Number.NaN;
  private wasTilt = 0;
  /** The same of surfer and board together, m/s; and how much of a slip of the board under the surfer there is now, 0 to 1. */
  private wasPair = 0;
  private slips = 0;

  /** The water and the ride now: the water's tilt across the board, the body's lean and the board's rail to the water, rad, and the speed through the water, m/s, over a step of `h` s; `pair` that of surfer and board together, by their weights. */
  feel(tilt: number, lean: number, rail: number, speed: number, h: number, pair = speed): void {
    const body = lean - rail;
    this.leans = lean;
    this.fast = speed;
    this.over = this.on ? 0 : this.over + h;
    this.leant = Math.abs(lean) < TURNED_LEAN ? 0 : this.leant + Math.sign(lean) * h;
    if (this.first === 0 && this.on && Math.abs(this.leant) > TURNED_FOR) this.first = Math.sign(this.leant);
    this.turning += ((this.rides ? 1 : 0) - this.turning) * (1 - Math.exp(-h / BAR_TIME));
    this.asked = Math.min(this.asks, this.asked + h / ASK_TIME);
    if (Number.isNaN(this.wasFast)) { this.wasFast = speed; this.wasPair = pair; this.wasTilt = tilt; this.tilt = tilt; this.body = body; }
    const by = 1 - Math.exp(-h / TILT_TIME), slow = 1 - Math.exp(-h / CHANGE_TIME);
    this.tilt += (tilt - this.tilt) * by;
    this.body += (body - this.body) * by;
    this.wasFast += (speed - this.wasFast) * slow;
    this.wasPair += (pair - this.wasPair) * slow;
    // Seen at once, and forgotten over CHANGE_TIME: so long the speed followed still has the slip in it.
    const slip = pair - this.wasPair - (speed - this.wasFast), slips = Math.max(this.slips * (1 - slow), Math.min(1, (slip - SLIPS) / SLIPS_EASE));
    this.slips = slips > 0.01 ? slips : 0;
    this.wasTilt += (this.tilt - this.wasTilt) * slow;
  }

  /** Whether a turn is on, with the stick at `stick` and the lean asked at `asked`, rad. Without one nothing here has a say. */
  turns(stick: number, asked: number): boolean {
    const way = Math.abs(stick) > STICK_OUT ? Math.sign(stick) : 0;
    if (this.snaps || way === 0 || way !== this.was) this.snapped = this.snaps;
    if (this.snaps) this.loose = 0;
    this.was = way;
    if (way !== 0) this.on = true;
    else if (Math.abs(asked) < TURN_OVER) this.on = false;
    this.most = undefined;
    if (!this.on) { this.asks = 0; this.pull = 0; }
    return this.on;
  }

  /** The lean the stick asks, rad, with its sign: `stick` −1 to 1, the speed through the water, m/s, how far the body's middle is from the feet, m, the lean asked so far, and the one `today`'s game asks. Undefined: today's. */
  lean(stick: number, speed: number, length: number, asked = 0, today = 0): number | undefined {
    if (!this.rides) this.back = false;
    if (Math.abs(stick) > STICK_OUT && this.first !== 0 && Math.sign(stick) !== this.first) this.back = true;
    const on = this.turns(stick, asked);
    this.loose = this.free && this.back && !this.snapped ? Math.max(0, Math.min(1, Math.abs(stick) * 4 - 3)) : 0;
    if (!on) return undefined;
    const out = Math.abs(stick), side = Math.sign(stick), soon = ASK_AHEAD / CHANGE_TIME, slows = this.slows(speed);
    // Slower soon, and steeper on the inside soon: never the other way, a lean for a speed the board doesn't have yet is a fall to the inside.
    const v = Math.max(0, speed + slows * soon), tilt = -side * this.tilt + Math.max(0, -side * (this.tilt - this.wasTilt)) * soon;
    this.asks = ASK_MOST * out ** ASK_POWER;
    this.pull = this.asks * holdable(v, tilt);
    const then = Math.max(1, speed + slows * (COMES_UP_AHEAD / CHANGE_TIME)), most = askedMost(speed, then);
    this.most = most + (Math.min(DEEPEST, comesUpFrom(then)) - most) * Math.max(0, out * 4 - 3);
    let lean = Math.min(this.most, leanFor(this.pull, v, length), Math.max(0.2, RAIL_HOLDS + side * this.body));
    if (this.bent < 1) { const long = Math.min(this.yields!.lean, side * today); lean = Math.min(lean, long + (lean - long) * this.bent); }
    this.wants = this.back ? Math.max(lean, side * today) : lean;
    return side * this.wants;
  }

  /** How much slower the board has become over CHANGE_TIME, m/s, 0 or less: a board that only slips under the surfer is not slower. */
  private slows(speed: number): number { return Number.isNaN(this.wasFast) ? 0 : Math.min(0, speed - this.wasFast) * (1 - this.slips); }

  /** Through the water, m/s, as last told. */
  get speed(): number { return this.fast; }

  /** The deepest lean from which the surfer still comes up again at the speed the board will have in COMES_UP_AHEAD s, rad; `speed` through the water now, m/s, or as it was last told. */
  comesUp(speed = this.fast): number { return comesUpFrom(Math.max(1, speed + this.slows(speed) * (COMES_UP_AHEAD / CHANGE_TIME))); }

  /** The long turn back's fold over a step of `h` s, after `lean` or `turns`. None in the low turn, in a Snap, and in the turn that follows the turn back. */
  fold(h: number): void {
    const back = this.long && this.back && !this.snapped && this.was !== 0 && this.was !== this.first;
    if (!back) this.foldFor = 0;
    // Only for the change of side: with the body over the new side already there is nothing to fold for.
    this.foldBegins = back && this.foldFor === 0 && this.wants > TURNED_LEAN && this.leans * this.was < TURNED_LEAN;
    if (back && (this.foldBegins || this.foldFor > 0)) this.foldFor += h;
    this.folded = this.foldFor > 0 && this.foldFor <= this.folds.time ? 1 : 0;
  }
  /** The seconds in which the lean asked goes what is left of its way, at speed; 0: at its own pace to the end. */
  soft = 0.3;
  /** AIM_TOP, for the bench to set. */
  aimTop = AIM_TOP;
  /** The pace of the lean asked on its way out, rad/s, with `left` rad to go and `pace` without this. */
  softly(pace: number, left: number): number {
    if (!(this.soft > 0) || !this.on) return pace;
    const slow = Math.min(pace, Math.max(SOFT_LEAST, left / this.soft));
    return pace + (slow - pace) * Math.max(0, Math.min(1, (this.fast - SOFT_FROM) / (SOFT_FULL - SOFT_FROM)));
  }

  /**
   * The bar in a turn, 1 to 0, the further of two shares: the lean by the deepest one a board of that speed brings up again (`comesUpFrom`), red (0.3) from RED_AT of it on and empty at it; and what the stick asks by what
   * can be held, red from ASK_RED on. It comes in as the turn begins and goes once the
   * surfer has had the time to come up out of it: with the stick back and still far over they may yet fall. Without a turn the bar is `today`'s reserve, and in one never better than it: what warns of a fall may not look better than the balance is.
   */
  bar(today: number): number {
    const x = Math.abs(this.leans) / comesUpFrom(Math.max(1, this.fast)), lean = x < RED_AT ? 1 - (0.7 * x) / RED_AT : Math.max(0, (0.3 * (1 - x)) / (1 - RED_AT));
    const left = ASK_RED > 0 ? Math.min(lean, Math.max(0, 1 - (0.7 * this.asked) / ASK_RED)) : lean;
    return Math.min(today, today + (left - today) * this.turning);
  }
  /** How much of the bar is the turn's; and what the stick has asked for, by what can be held, for ASK_TIME: a flick doesn't show. */
  private turning = 0;
  private asked = 0;

  /** The push: from where to where the legs go, m, for how long, s, and since when (NaN: no push). */
  private from = 0;
  private to = 0;
  private time = 1;
  private since = Number.NaN;
  /** LEGS, for the bench to set; `undefined`: no push at any speed, the weight where it is. */
  legs: typeof LEGS | undefined = LEGS;
  /** How much of LEGS the speed lets in, 0 to 1, as the push begins. */
  private quick = 0;
  /** How far the knees let the legs drive, 0 to 1. */
  private drives = 1;
  /** Where the surfer takes their weight along the board on purpose, m (- toward the tail), and how fast, m/s: 0 but in a push and as it comes home. */
  place = 0;
  pace = 0;
  /** The player's own hand on the stance. */
  private readonly hand = new StanceHand();
  /**
   * The stance the player's own hand holds, m (0 the riding stance, less the deeper), on every step of `h` s, with a push or without, the stick to the side `out`. Only a stance let go with the stick out is a push: with the stick in the
   * middle nothing is remembered. What the game asks of the legs beside that says nothing here: a stance let go together with the stick is held on for the player while the surfer comes up (`comeUp`), and ends in one step as the stick goes
   * out again, which was taken for a stance let go just then and pushed the legs long into the new turn with the body still over the old side.
   */
  hear(h: number, held: number, out = 1): void {
    this.hand.hear(h, held);
    if (out === 0) this.hand.forget();
  }
  /** The side the stick was on as the push began, and whether it has gone over to the other since: then what is left of the way is no push any more, until the legs are there or a stance is pressed. */
  private outTo = 0;
  private spent = false;
  /**
   * The pace the legs lengthen at now, m/s, on a push, over a step of `h` s: from the legs' rest `rest` to the one asked, `asked` (m, 0 the riding stance, less the deeper), the stick to the side `out` (-1, 0 the middle, 1), `knee` the share of the knees' strength used, `own` the pace of the legs' own law, m/s.
   * Undefined: no push, the legs' own law. It ends as a stance is pressed again and as the stick goes over to the other side.
   */
  push(h: number, rest: number, asked: number, out: number, knee: number, own: number): number | undefined {
    this.yield(h, rest, asked, out);
    if (asked - rest < PUSH_LEAST) this.spent = false;
    if (!Number.isNaN(this.since) && out * this.outTo < 0) { this.since = Number.NaN; this.spent = true; }
    if (Number.isNaN(this.since)) {
      const quick = this.legs ? Math.max(0, Math.min(1, (LEGS_NONE - this.fast) / (LEGS_NONE - LEGS_FULL))) : 0;
      if (this.spent || out === 0 || quick === 0 || asked - rest < PUSH_LEAST || !this.hand.letGo || this.leans * out < -OTHER_SIDE) return undefined;
      this.outTo = out;
      this.from = rest;
      this.to = rest;
      this.since = 0;
      this.drives = 1;
      this.quick = quick;
    }
    // A button let go more slowly: the way grows as far as it says.
    if (asked > this.to) { this.to = asked; this.time = Math.sqrt((asked - this.from) / PUSH_FAR); }
    const legs = this.legs!;
    // The legs drive no harder than the knees can: near their limit the push waits for the load to come down.
    this.drives += (Math.max(0, Math.min(1, (legs.knee - knee) / legs.ease)) - this.drives) * this.quick * (1 - Math.exp(-h / 0.02));
    this.since += h * this.drives;
    const all = legs.time * this.time, x = this.since / all;
    // Over, or a stance pressed again.
    if (x >= 1 || asked < this.to - PUSH_LEAST) { this.since = Number.NaN; return undefined; }
    return this.quick * ((this.to - this.from) / all) * way(x, legs.rise, legs.fall) * this.drives + (1 - this.quick) * own;
  }

  /** YIELD, for the bench to set; `undefined`: the lean stays the force's own whatever the legs do. */
  yields: typeof YIELD | undefined = YIELD;
  /** How much of the force's own lean is left as the legs go long: 1 all of it, 0 no more than `lean`. How deep the legs were with a stance held in this turn, m; the least that was asked of them since; the side of the stick; where they were. */
  private bent = 1;
  private deep = 0;
  private high = 0;
  private side = 0;
  private wasAt = Number.NaN;
  /** `bent`, from the legs as `push` is told of them: a stance held with the stick out and then let go; whole again with a stance pressed or the stick out anew. */
  private yield(h: number, rest: number, asked: number, out: number): void {
    const y = this.yields, pace = Number.isNaN(this.wasAt) ? 0 : Math.max(0, Math.min(1.5, (rest - this.wasAt) / h));
    this.wasAt = rest;
    if (!y || out === 0 || out !== this.side || asked < this.high - PUSH_LEAST) {
      this.side = out;
      this.bent = 1;
      this.deep = 0;
      this.high = asked;
      if (!y || out === 0) return;
    }
    this.high = Math.max(this.high, asked);
    this.deep = Math.max(this.deep, Math.min(-rest, -asked));
    if (this.deep < PUSH_LEAST) return;
    // What the stance still held keeps of the lean, and of the rest as much as the legs have left of their way to it.
    const keeps = Math.min(1, Math.max(0, -asked) / Math.min(this.deep, y.crouch));
    const left = Math.max(0, Math.min(1, (asked - rest - pace * y.ahead) / Math.max(PUSH_LEAST, asked + this.deep)));
    this.bent = Math.min(this.bent, keeps + (1 - keeps) * left);
  }

  /** The weight's way back in the push and home after it, over a step of `h` s, with the stick out or not: a spring without a swing. */
  weigh(h: number, out: boolean): void {
    if (!this.legs) return;
    const goal = !out || Number.isNaN(this.since) ? 0 : -this.legs.back * this.quick, f = this.legs.follows;
    if (goal === 0 && Math.abs(this.place) < 0.001 && Math.abs(this.pace) < 0.01) { this.place = 0; this.pace = 0; return; }
    this.pace += (f * f * (goal - this.place) - 2 * f * this.pace) * h;
    this.place += this.pace * h;
  }

  clear(): void { Object.assign(this, new TurnForce(), { most: undefined, free: this.free, long: this.long, folds: this.folds }); }
}
