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
const HOLD = [1.02, 1.1, 1.12, 1.19, 1.24, 1.27];
/** Where the feet press in that turn, m from the board's middle line, at the same speeds: they press inside the turn, so the body leans over further than the force by that much. */
const PRESS = [0.022, 0.042, 0.063, 0.092, 0.117, 0.132];
/** The tightest turn of the board, m. */
const TIGHTEST = 3.2;
/** The push of the legs, a stance let go while the stick is out: PUSH_FAR metres take PUSH_TIME seconds (a shorter way less, as its root), begun and ended gently. Quicker than that and the feet lose the board. */
const PUSH_TIME = 0.6;
const PUSH_FAR = 0.3;
/** Less than this to go is no push, m. */
const PUSH_LEAST = 0.05;
/** The rail bites no more past RAIL_GONE to the water, rad; the bar falls over the RAIL_WARN before it. */
const RAIL_GONE = 52 / DEG;
const RAIL_WARN = 20 / DEG;
/** The water's tilt under the board is followed over this, s: chop is no hill. */
const TILT_TIME = 0.12;
/** No lean past this, rad. */
const DEEPEST = 68 / DEG;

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

export class TurnForce {
  /** Benches alone: the stick asks for this lean, degrees at the full stick, whatever the speed and the stance. */
  lift = 0;
  /** Benches alone: where the rail stops biting, rad, in place of `RAIL_BITE`'s 48 degrees. */
  bite?: number;
  /** Benches alone: this surfer leans and is held as without the switch. */
  idle = false;
  /** The balance is told how much of the ankles' command the rail's bite lets through. */
  tells = true;
  /** What the full stick asks for: `pull`, OVER times what can be held at the speed; `tight`, a turn of this radius, m, at every speed. */
  scale: 'pull' | 'tight' = 'pull';
  over = 1.05;
  radius = 4;
  /** How fast the lean asked goes on the way out, times the rider's own pace, and how much the balance's plan hurries, 0 to 1. */
  pace = 2;
  hurry = 0;
  /** The water's tilt across the board, rad, + with its left side down, followed over TILT_TIME; benches alone: `level`, taken as none. */
  private tilt = 0;
  level = false;
  tilted(tilt: number, h: number): void { this.tilt += (tilt - this.tilt) * (1 - Math.exp(-h / TILT_TIME)); }
  /** The pull the stick asks for now, g, and the deepest lean the balance is asked on this tick, rad; undefined: its own limits. */
  pull = 0;
  most?: number;

  /** The lean the stick asks, rad, with its sign: `stick` −1 to 1, the speed through the water, m/s, and how far the body's middle is from the feet, m. Undefined: today's. */
  lean(stick: number, speed: number, length: number): number | undefined {
    if (this.lift > 0) { this.most = this.lift / DEG; return stick * this.most; }
    if (this.idle) { this.most = undefined; return undefined; }
    const v = Math.max(0, speed), out = Math.abs(stick);
    this.pull = this.scale === 'pull' ? out * this.over * holdable(v, this.level ? 0 : Math.sign(stick) * -this.tilt) : (v * v * out) / (G * this.radius);
    this.most = DEEPEST;
    return Math.sign(stick) * leanFor(this.pull, v, length);
  }

  /** The board's rail to the water now, rad; the rider sets it. */
  rail = 0;
  /** What is left of the rail's bite, 1 to 0 (`RAIL_GONE`), for the bar. */
  railRoom(): number {
    return Math.max(0, Math.min(1, ((this.bite ? this.bite + RAIL_GONE - 48 / DEG : RAIL_GONE) - Math.abs(this.rail)) / RAIL_WARN));
  }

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
    return ((this.to - this.from) / this.time) * 30 * x * x * (1 - x) * (1 - x);
  }
  clear(): void { this.since = Number.NaN; this.tilt = 0; this.rail = 0; this.pull = 0; }
}
