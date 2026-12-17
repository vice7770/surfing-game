/**
 * **The press of the back foot** (`AttachedRiderOptions.backFoot: 'press'`, the `?backFoot=press` dev switch;
 * `docs/research/stability/water-picture/BRIEF-8.md`): a button held for up to a second takes the surfer's weight toward the tail, and a turn
 * begins about 0.3 s sooner. This is the rule of the weight's place alone; what else a press asks of the rider is `AttachedRider.backFootStep`.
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
/** The times of the way back, and of the way home: once the stick has been over in this press, and if it hasn't, s. */
const GOES = 0.35;
const HOME_TURNING = 0.42;
const HOME = 0.6;
/** It starts once he leans this far to the stick's side, or, with the stick in the middle, less than CALM, deg. */
const LEANS = 2;
const CALM = 12;
/** The share of the way at the lean it starts from: all of it up to 10 deg, none from 40. */
const NONE_FROM = 40;
const ALL_UNDER = 30;
/** The stick counts as over from here; a goal this near the one he goes to starts no new move, m; nearer home than HOME_AT, m, the press is over. */
const OVER = 0.05;
const SAME = 0.02;
const HOME_AT = 0.005;
const EPS = 1e-9;

export interface BackFootInput {
  /** The button is down on this step. */
  down: boolean;
  /** The surfer can make the move: he stands on the board on the water, with neither Snap nor the front pump. Without it the press ends and the weight comes home. */
  able: boolean;
  /** The stick, −1 to 1. */
  steer: number;
  /** His lean, rad, + to the same side as the stick. */
  lean: number;
  /** Where the right stick has his weight, m from the middle of the feet (− back). */
  trimmed: number;
}

export class BackFootPress {
  /** Where his weight goes on purpose along the board, m from where the right stick has it (− toward the tail), and how fast, m/s. */
  place = 0;
  pace = 0;
  /** The press counts, or the weight is on its way. */
  on = false;
  /** The time since it was last on, s. */
  since = Number.POSITIVE_INFINITY;
  private acceleration = 0;
  private down = false;
  /** The time since the press, s, and when the move began. */
  private t = 0;
  private began = 0;
  private went = false;
  private ended = true;
  /** The stick has been over since the press. */
  private turned = false;
  private share = 1;
  /** The move under way: where to, m, when it began and how long it takes, s, and its polynomial. */
  private goal = 0;
  private from = 0;
  private takes = 0;
  private readonly path = new Float64Array(6);

  /** The surfer doesn't stand: the weight is home at once, and a button still down is an old press. */
  clear(down = false): void {
    this.place = 0;
    this.pace = 0;
    this.acceleration = 0;
    this.on = false;
    this.since = Number.POSITIVE_INFINITY;
    this.down = down;
    this.went = false;
    this.ended = true;
    this.goal = 0;
    this.takes = 0;
  }

  step(dt: number, { down, able, steer, lean, trimmed }: BackFootInput): void {
    if (down && !this.down) {
      // The move under way goes on from where it is; its clock starts again with the press.
      this.from -= this.t;
      this.t = 0;
      this.went = false;
      this.turned = false;
      this.share = 1;
      this.ended = false;
    } else this.t += dt;
    this.down = down;
    if (!able) this.ended = true;
    const { t } = this;
    const held = down && !this.ended && t < HOLD - EPS;
    const over = Math.abs(steer) > OVER;
    const can = over ? Math.sign(steer) * lean * DEG >= LEANS : Math.abs(lean) * DEG <= CALM;
    if (!this.went && !this.ended && (held || t < WAIT - EPS) && can) {
      this.went = true;
      this.began = t;
      this.share = Math.max(0, Math.min(1, (NONE_FROM - Math.abs(lean) * DEG) / ALL_UNDER));
    }
    // A move begun is finished before it turns back. Held back, the right stick adds nothing to the press.
    let goal = this.went && !this.ended && (held || t < this.began + GOES - EPS) ? -BACK * this.share : 0;
    if (trimmed < 0) goal = Math.min(0, goal - trimmed);
    if (over) this.turned = true;
    if (Math.abs(goal - this.goal) > SAME) this.moveTo(goal, goal < this.goal ? GOES : this.turned ? HOME_TURNING : HOME);
    if (this.takes > 0) this.along();
    this.on = held || this.goal < 0 || Math.abs(this.place) > HOME_AT;
    this.since = this.on ? 0 : this.since + dt;
  }

  /** One smooth move from where the weight is, as fast as it is, to `goal` at rest in `T` s. */
  private moveTo(goal: number, T: number): void {
    const { place: x, pace: v, acceleration: a, path } = this;
    const d = goal - x - v * T - (a / 2) * T * T;
    const dv = -v - a * T;
    const da = -a;
    path[0] = x;
    path[1] = v;
    path[2] = a / 2;
    path[3] = (10 * d) / T ** 3 - (4 * dv) / T ** 2 + da / (2 * T);
    path[4] = (-15 * d) / T ** 4 + (7 * dv) / T ** 3 - da / T ** 2;
    path[5] = (6 * d) / T ** 5 - (3 * dv) / T ** 4 + da / (2 * T ** 3);
    this.goal = goal;
    this.from = this.t;
    this.takes = T;
  }

  private along(): void {
    const c = this.path;
    const gone = this.t - this.from;
    const u = Math.min(this.takes, gone);
    if (gone >= this.takes - EPS) {
      this.place = this.goal;
      this.pace = 0;
      this.acceleration = 0;
      return;
    }
    this.place = c[0] + u * (c[1] + u * (c[2] + u * (c[3] + u * (c[4] + u * c[5]))));
    this.pace = c[1] + u * (2 * c[2] + u * (3 * c[3] + u * (4 * c[4] + u * 5 * c[5])));
    this.acceleration = 2 * c[2] + u * (6 * c[3] + u * (12 * c[4] + u * 20 * c[5]));
  }
}
