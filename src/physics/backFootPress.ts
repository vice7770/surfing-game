/**
 * **The press of the back foot** (`AttachedRiderOptions.backFoot: 'press'`, the `?backFoot=press` dev switch;
 * `docs/research/stability/water-picture/BRIEF-8.md`, `BRIEF-8b.md` and `BRIEF-8c.md`): a button held for up to a second takes the surfer's weight toward the tail, as far as
 * the nose stays low and the speed allows, and a turn begins about 0.15 s sooner. This is the rule of the weight's place alone; what else a press asks of the rider is `AttachedRider.backFootStep`.
 *
 * The rule is the bench's, sum for sum (`footStep` of `recorded-sea/press.ts`), so the rides are the bench's in every digit. Its clock runs from the
 * press in steps of the ride, so its ends are read with a tolerance.
 */
const DEG = 180 / Math.PI;
/** How far the weight goes toward the tail, m, wherever the stick is. */
const BACK = 0.15;
/** A press counts for this long, s; then the button has to be let go before it counts again. */
const HOLD = 1;
/** A press that can't start yet may start within this time, s, let go or not. */
const WAIT = 0.4;
/** A press begun takes the weight back for at least this long, s. */
const GOES = 0.35;
/** The weight goes only as far back as the nose stays low: all of the way with the nose NOSE_FREE above the water or less, none from NOSE_MOST on, deg, as it will stand AHEAD s from now. Its rate is smoothed, SMOOTH of the new one a step. */
const NOSE_FREE = 2;
const NOSE_MOST = 8;
const AHEAD = 0.15;
const SMOOTH = 0.3;
/**
 * And only as far as the speed allows: all of the way up to FAST_FREE through the water, none from FAST_MOST on, m/s. With the weight back a fast board comes round faster
 * than his lean can hold: in a first turn at 9 to 11 m/s the feet carried twice his weight and he was thrown.
 */
const FAST_FREE = 7;
const FAST_MOST = 9;
/** The weight follows as a spring without a swing, there and home, 1/s. */
const FOLLOWS = 9;
/** It starts once he leans this far to the stick's side, or, with the stick in the middle, less than CALM, deg. With the stick let go in a turn the weight comes home until he leans less than CALM. */
const LEANS = 2;
const CALM = 12;
/** The share of the way at the lean it starts from: all of it up to 10 deg, none from 40. */
const NONE_FROM = 40;
const ALL_UNDER = 30;
/** The stick counts as over from here; nearer home than HOME_AT, m, the press is over. */
const OVER = 0.05;
const HOME_AT = 0.005;
const EPS = 1e-9;

export interface BackFootInput {
  /** The button is down on this step. */
  down: boolean;
  /** The surfer can make the move: he stands on the board on the water, with neither Snap nor the front pump. Without it the press ends and the weight comes home. */
  able: boolean;
  /** He has come up from the pop-up's landing: before that a press does nothing, and a button still down starts it then. */
  ready: boolean;
  /** The stick, −1 to 1. */
  steer: number;
  /** His lean, rad, + to the same side as the stick. */
  lean: number;
  /** Where the right stick has his weight, m from the middle of the feet (− back). */
  trimmed: number;
  /** The nose above the water under the board, along it, deg. */
  nose: number;
  /** The board's speed through the water, m/s. */
  speed: number;
}

export class BackFootPress {
  /** Where his weight goes on purpose along the board, m from where the right stick has it (− toward the tail), and how fast, m/s. */
  place = 0;
  pace = 0;
  /** The press counts, or the weight is on its way. */
  on = false;
  /** The time since it was last on, s. */
  since = Number.POSITIVE_INFINITY;
  private down = false;
  /** The time since the press, s, and when the move began. */
  private t = 0;
  private began = 0;
  private went = false;
  private ended = true;
  /** The stick has been over since the press. */
  private turned = false;
  private share = 1;
  /** The nose on the last step, deg, none before the press's first; and its rate, deg/s. */
  nose = Number.NaN;
  private rise = 0;
  /** The speed on the last step, m/s. */
  private speed = 0;
  /** The share of the way the nose and the speed let the weight go on this step, 0–1. */
  lets = 1;

  /** The weight is away, or a press let go may still take it: the nose is read on every step of it. */
  get live(): boolean {
    return this.on || (!this.ended && this.t < HOLD);
  }

  /** The surfer doesn't stand: the weight is home at once, and a button still down is an old press. */
  clear(down = false): void {
    this.place = 0;
    this.pace = 0;
    this.on = false;
    this.since = Number.POSITIVE_INFINITY;
    this.down = down;
    this.went = false;
    this.ended = true;
  }

  step(dt: number, { down, able, ready, steer, lean, trimmed, nose, speed }: BackFootInput): void {
    if (down && !this.down) {
      // The weight goes on from where it is; its clock and the nose's reading start again with the press.
      this.t = 0;
      this.went = false;
      this.turned = false;
      this.share = 1;
      this.ended = false;
      this.nose = Number.NaN;
    } else this.t += dt;
    this.down = down;
    if (!able) this.ended = true;
    const { t } = this;
    const held = down && ready && !this.ended && t < HOLD - EPS;
    const turns = Math.abs(steer) > OVER;
    const leans = Math.abs(lean) * DEG;
    const can = turns ? Math.sign(steer) * lean * DEG >= LEANS : leans <= CALM;
    if (!this.went && !this.ended && (held || t < WAIT - EPS) && can && ready) {
      this.went = true;
      this.began = t;
      this.share = Math.max(0, Math.min(1, (NONE_FROM - leans) / ALL_UNDER));
    }
    // A move begun is finished before it turns back. Held back, the right stick adds nothing to the press.
    let goal = this.went && !this.ended && (held || t < this.began + GOES - EPS) ? -BACK * this.share : 0;
    if (trimmed < 0) goal = Math.min(0, goal - trimmed);
    if (turns) this.turned = true;
    else if (this.turned && leans > CALM) goal = Math.max(0, goal);
    // He keeps the nose low with his weight.
    const rate = Math.round(1 / dt);
    const up = Number.isFinite(nose) ? nose : Number.isFinite(this.nose) ? this.nose : 0;
    this.rise = Number.isFinite(this.nose) ? this.rise + SMOOTH * ((up - this.nose) * rate - this.rise) : 0;
    this.nose = up;
    // Without a reading of the water the last speed stands, as the last nose does.
    if (Number.isFinite(speed)) this.speed = speed;
    this.lets = Math.max(0, Math.min(1, (NOSE_MOST - (up + AHEAD * this.rise)) / (NOSE_MOST - NOSE_FREE), (FAST_MOST - this.speed) / (FAST_MOST - FAST_FREE)));
    const to = goal < 0 ? goal * this.lets : goal;
    this.pace += (FOLLOWS * FOLLOWS * (to - this.place) - 2 * FOLLOWS * this.pace) / rate;
    this.place += this.pace / rate;
    this.on = held || goal < 0 || Math.abs(this.place) > HOME_AT;
    this.since = this.on ? 0 : this.since + dt;
  }
}
