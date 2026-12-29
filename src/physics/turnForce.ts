/**
 * **The turn follows the force** (`?turnForce=on`; `docs/research/stability/turn-force/README.md`). The owner's rule: the stick sets how tight the turn is, the lean follows the force of that turn in every
 * stance, straightening the legs in the turn makes it sharper, and the balance only judges. This file says how far the surfer has to lean for the turn asked; the balance rides it.
 */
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
/**
 * The push of the legs, a stance let go while the stick is out: PUSH_FAR metres take PUSH_TIME seconds (a shorter way less, as its root), most of it in the first half and a long gentle end. A leg stopped quickly takes the
 * weight off the board just as the surfer hangs furthest over (`level.ts`: at 9 m/s with the full stick 6 of 9 stayed up when pushed evenly over 0.6 s; so, 9 of 9).
 */
const PUSH_TIME = 0.9;
const PUSH_FAR = 0.3;
/** Less than this to go is no push, m. */
const PUSH_LEAST = 0.05;
/** The water's tilt under the board is followed over this, s: chop is no hill. */
const TILT_TIME = 0.12;
/** How the speed and the tilt change is read over this, s. */
const AHEAD_TIME = 0.2;
/** For the warning: how the lean changes is read over this, s, and it looks this far ahead. */
const LEAN_TIME = 0.06;
const WARN_AHEAD = 0.25;
/** The stick is out past this, and a turn is over with less than this asked, rad. */
const STICK_OUT = 0.05;
const TURN_OVER = 0.5 / DEG;
/** The bar is red from this share of the lean a board brings up again on; and it goes over from the straight ride's reserve and back over this, s. */
const RED_AT = 0.8;
const BAR_TIME = 0.15;
/** The stick's share of what can be held at which the bar turns red, 0: the bar shows the lean alone; and how long it has to ask for it, s. At speed the feet lose the board within a tenth of a second, and only the stick says it in time (the README, "The warning"). */
const ASK_RED = 1;
const ASK_TIME = 0.1;
/** No lean past this, rad. */
const DEEPEST = 68 / DEG;
/**
 * The deepest lean from which the surfer still comes up again, rad, at a speed through the water, m/s (`stability/turn-ceiling`, 2,900 rides on level water, one curve for all three stances): that of a circle of COMES_UP m.
 */
const COMES_UP = 4.5;
export const comesUpFrom = (speed: number, circle = COMES_UP): number => Math.atan((speed * speed) / (G * circle));

const between = (v: number, y: readonly number[]): number => {
  if (v <= HOLD_AT[0]) return y[0];
  let i = 0;
  while (i < HOLD_AT.length - 2 && v > HOLD_AT[i + 1]) i += 1;
  return y[i] + (y[i + 1] - y[i]) * Math.min(1, (v - HOLD_AT[i]) / (HOLD_AT[i + 1] - HOLD_AT[i]));
};
/** The rail HOLD was read at, rad: the board's to the water, which is what bites. */
const HELD_AT = 48 / DEG;
/**
 * The hardest pull that can be held at a speed through the water, g, with the water tilted by `tilt`, rad (+ up on the inside of the turn: on the way up the face, where the board can lie that much less far over; down
 * on the inside in the turn back at the top, where it can lie over further).
 */
export const holdable = (speed: number, tilt = 0): number => Math.min((speed * speed) / (G * TIGHTEST), (between(speed, HOLD) * Math.tan(Math.max(0.2, Math.min(1.1, HELD_AT - tilt)))) / Math.tan(HELD_AT));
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
  return Math.min(DEEPEST, lean);
}

/** The other way round: the pull that a lean at a speed needs to be held, g; more than any where the board can't go round tightly enough for it. */
export function pullFor(lean: number, speed: number, length: number): number {
  const t = Math.tan(Math.max(0, Math.min(DEEPEST, lean) - between(speed, PRESS) / length)), a = (length * Math.sin(Math.max(0, lean)) * G) / Math.max(0.25, speed * speed), room = 1 - 4 * a * t;
  return a < 1e-6 ? t : room <= 0 ? 9 : (1 - Math.sqrt(room)) / (2 * a);
}

export class TurnForce {
  /** Benches alone: the stick asks for this lean, degrees at the full stick, whatever the speed and the stance. */
  lift = 0;
  liftHeld = false;
  /** Benches alone: where the rail stops biting, rad, in place of `RAIL_BITE`'s 48 degrees. */
  bite?: number;
  /** Benches alone: this surfer leans and is held as without the switch. */
  idle = false;
  /** The balance is told how much of the ankles' command the rail's bite lets through. */
  tells = true;
  /** What the stick asks for: a share of the pull that can be held at the speed the board has, `over` of it at the full stick, less before by the stick to this power: gentle over the first half, sharp at the end. */
  over = 1.2;
  power = 1.2;
  /** How fast the lean asked goes on the way out, times the rider's own pace, and how much the balance's plan hurries, 0 to 1. */
  pace = 1;
  hurry = 0;
  /** Over how much of the capture point's margin the plan slows down before it is used up (`PlannedWaterBalance.spare`); 0: not at all. */
  spare = 0.25;
  /** The plan goes no deeper from this rail to the water on, degrees, and slows down over the ten before it: past it the ankles have no bite left to bring the surfer up with. 0: it doesn't look at it. Benches alone, `slowOld`: today's balance rides the slow turns of a tall surfer. */
  railStop = 48;
  slowOld = false;
  /** With the ride this much nearer to the lean asked than the balance's plan, degrees, the plan goes on from where the ride is; 0: never. */
  onFrom = 3;
  /** The water's tilt across the board, rad, + with its left side down, followed over TILT_TIME; benches alone: `level`, taken as none. */
  private tilt = 0;
  level = false;
  /** The body's lean less the board's rail to the water, rad, followed the same way; and the rail the lean asked goes to at the most, degrees (0: it doesn't look at the rail the ride has). */
  private body = 0;
  railHold = 48;
  /** The speed through the water, m/s, and the tilt, rad, followed over AHEAD_TIME: how far the ride is before them says how fast they change. NaN: not yet read. */
  private wasFast = Number.NaN;
  private wasTilt = 0;
  /** How far ahead the turn is asked for, s: the body takes that long to get to a lean, and the board slows down in the turn and climbs the face. So it leans for the speed and the water it will have when it is there. */
  ahead = 0.35;
  /** The water and the ride now: its tilt across the board, the body's lean and the board's rail to the water, rad, the speed through the water, m/s, and how far the body's middle is from the feet, m, over a step of `h` s. */
  feel(tilt: number, lean: number, rail: number, speed: number, length: number, h: number): void {
    const body = lean - rail;
    this.leans = lean;
    this.fast = speed;
    this.turning += ((this.on ? 1 : 0) - this.turning) * (1 - Math.exp(-h / BAR_TIME));
    this.asked = Math.min(this.asks, this.asked + h / ASK_TIME);
    if (Number.isNaN(this.wasFast)) { this.wasFast = speed; this.wasTilt = tilt; this.tilt = tilt; this.body = body; this.wasLean = lean; }
    const by = 1 - Math.exp(-h / TILT_TIME), slow = 1 - Math.exp(-h / AHEAD_TIME);
    this.tilt += (tilt - this.tilt) * by;
    this.body += (body - this.body) * by;
    this.wasFast += (speed - this.wasFast) * slow;
    this.wasTilt += (this.tilt - this.wasTilt) * slow;
    this.wasLean += (lean - this.wasLean) * (1 - Math.exp(-h / LEAN_TIME));
    const soon = lean + ((lean - this.wasLean) / LEAN_TIME) * WARN_AHEAD, side = Math.sign(soon), v = Math.max(1, speed + Math.min(0, speed - this.wasFast) * (WARN_AHEAD / AHEAD_TIME));
    this.needs = pullFor(Math.abs(soon), v, length) / holdable(v, -side * (this.tilt + (this.tilt - this.wasTilt) * (WARN_AHEAD / AHEAD_TIME)));
  }
  /** The stick's share of what can be held; and the pull the lean the surfer will have in WARN_AHEAD needs, by what can be held then: over 1 the lean can't be held. */
  asks = 0;
  needs = 0;
  private wasLean = 0;
  private leans = 0;
  private fast = 0;
  /** The lean asked is never deeper than the surfer comes up from (`comesUpFrom`) at the speed the board will have in `capAhead` s, nor than `capMost` degrees; 0 for the circle, m: it isn't looked at. */
  capCircle = 0;
  capAhead = 0.5;
  capMost = 54;
  /** How much of that lean the stick may ask for, up to three quarters of its way and all the way out. */
  capLow = 1;
  capHigh = 1;
  /** The pull the stick asks for now, g, and the deepest lean the balance is asked on this tick, rad; undefined: its own limits. */
  pull = 0;
  most?: number;

  /** A turn is on: from the stick's first way out until it is back and the lean asked is gone. Without one nothing here has a say. */
  private on = false;
  /** Whether a turn is on, with the stick at `stick` and the lean asked at `asked`, rad; also for a board too slow to be asked for one. */
  turns(stick: number, asked: number): boolean {
    if (Math.abs(stick) > STICK_OUT) this.on = true;
    else if (Math.abs(asked) < TURN_OVER) this.on = false;
    if (!this.on) { this.most = undefined; this.asks = 0; this.pull = 0; }
    return this.on;
  }
  /** The lean the stick asks, rad, with its sign: `stick` −1 to 1, the speed through the water, m/s, how far the body's middle is from the feet, m, and the lean asked so far. Undefined: today's. */
  lean(stick: number, speed: number, length: number, asked = 0): number | undefined {
    if (!this.turns(stick, asked)) return undefined;
    if (this.lift > 0) { this.most = Math.min(this.lift / DEG, this.liftHeld ? Math.atan((speed * speed) / (G * 4.5)) : 9); return Math.max(-this.most, Math.min(this.most, (stick * 50) / DEG)); }
    if (this.idle) { this.most = undefined; return undefined; }
    const out = Math.abs(stick), side = Math.sign(stick), soon = this.ahead / AHEAD_TIME;
    // Slower soon, and steeper on the inside soon: never the other way, a lean for a speed the board doesn't have yet is a fall to the inside.
    const v = Math.max(0, speed + (Number.isNaN(this.wasFast) ? 0 : Math.min(0, speed - this.wasFast) * soon));
    const tilt = this.level ? 0 : -side * this.tilt + Math.max(0, -side * (this.tilt - this.wasTilt)) * soon;
    this.asks = this.over * out ** this.power;
    this.pull = this.asks * holdable(v, tilt);
    this.most = this.capCircle > 0 ? Math.min(this.capMost / DEG, comesUpFrom(Math.max(1, speed + (Number.isNaN(this.wasFast) ? 0 : Math.min(0, speed - this.wasFast) * (this.capAhead / AHEAD_TIME))), this.capCircle) * (this.capLow + (this.capHigh - this.capLow) * Math.max(0, out * 4 - 3))) : DEEPEST;
    const lean = Math.min(this.most, leanFor(this.pull, v, length));
    return side * (this.railHold > 0 ? Math.min(lean, Math.max(0.2, this.railHold / DEG + side * this.body)) : lean);
  }

  /**
   * The bar in a turn, 1 to 0, the further of two shares: the lean by the deepest one a board of that speed brings up again (`comesUpFrom`, `stability/turn-ceiling`), red (0.3) from RED_AT of it on and empty at it; and what the
   * stick asks by what can be held, red from ASK_RED on. It comes in as the turn begins and goes with it; without a turn the bar is `today`'s reserve.
   */
  bar(today: number): number {
    const x = Math.abs(this.leans) / comesUpFrom(Math.max(1, this.fast)), lean = x < RED_AT ? 1 - (0.7 * x) / RED_AT : Math.max(0, (0.3 * (1 - x)) / (1 - RED_AT));
    const left = ASK_RED > 0 ? Math.min(lean, Math.max(0, 1 - (0.7 * this.asked) / ASK_RED)) : lean;
    return today + (left - today) * this.turning;
  }
  /** What the stick has asked for, by what can be held, for ASK_TIME: a flick doesn't show. */
  private asked = 0;
  private turning = 0;

  /** The push: from where to where the legs go, m, for how long, s, and since when (NaN: no push). */
  private from = 0;
  private to = 0;
  private time = 1;
  private since = Number.NaN;
  /** How long PUSH_FAR takes, s; 0: no push, the legs' own pace. */
  pushTime = PUSH_TIME;
  /** The pace the legs lengthen at now, m/s, on a push, over a step of `h` s: from the legs' rest `rest` to the one asked, `asked` (m, 0 the riding stance, less the deeper). Undefined: no push, the legs' own law. */
  push(h: number, rest: number, asked: number, out: boolean): number | undefined {
    if (Number.isNaN(this.since)) {
      if (!out || !(this.pushTime > 0) || asked - rest < PUSH_LEAST) return undefined;
      this.from = rest;
      this.to = rest;
      this.since = 0;
    }
    // A button let go more slowly: the way grows as far as it says.
    if (asked > this.to) { this.to = asked; this.time = this.pushTime * Math.sqrt((asked - this.from) / PUSH_FAR); }
    this.since += h;
    const x = this.since / this.time;
    // Over, or a stance pressed again.
    if (x >= 1 || asked < this.to - PUSH_LEAST) { this.since = Number.NaN; return undefined; }
    return ((this.to - this.from) / this.time) * 105 * x * x * (1 - x) ** 4;
  }
  clear(): void { this.on = false; this.most = undefined; this.since = Number.NaN; this.tilt = 0; this.body = 0; this.wasFast = Number.NaN; this.wasTilt = 0; this.pull = 0; this.asks = 0; this.needs = 0; this.wasLean = 0; this.leans = 0; this.fast = 9; this.turning = 0; this.asked = 0; }
}
