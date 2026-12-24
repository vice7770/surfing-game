import { Follower } from './causeFilter';

/**
 * **What a lying body does besides the stroke** (`?bodyMoves=clips`; the clip reads of 2026-12-23). Before, it lay on the board like a
 * plank with the elbows out as in a push-up. Every move has its cause: the board heaves and rolls, white water comes, the arms have stopped
 * and the eyes look for the next wave. On still water only the head moves (and the chest breathes, `Breathing`).
 *
 * `chest`, `roll`, `hips` and `brace` (the hands on the rails) lead the drawing; a ride that knows them can give them in this class's place.
 * The elbows, the wrists, the fingers and the eyes are the drawing's.
 */
export const LYING = {
  /**
   * Lying still, the chest is propped `prop` degrees more; the hands lie on the rails, `ahead` m ahead of the shoulders (the one that stroked
   * last further, by `apart`), `inboard` of the rail and `above` the deck, the forearms along them, the elbows back beside the ribs. In white
   * water the hands are at `pressed`, under the shoulders.
   */
  rest: { prop: 5, ahead: 0.17, apart: 0.05, inboard: 0.02, above: 0.03, pressed: -0.03, near: 0.08, away: 0.2 },
  /** Each hand's place comes and goes at this rate, 1/s. */
  rate: 8,
  /** The lower legs just off the board, a share of the heels' way up behind. */
  shins: 0.12,
  /** The board heaves under a chest that gives: a spring, 1/s, its damping, how far it goes from the deck, m (down, up), over this lever, m. */
  give: { omega: 9.4, damping: 0.5, down: 0.02, up: 0.035, lever: 0.42 },
  /** The board rolls under the body: this share of its roll reaches the shoulders and the hips, each this late, s. */
  roll: { shoulders: 0.55, hips: 0.8, lateShoulders: 0.16, lateHips: 0.08 },
  /**
   * The look over the shoulder toward the sea: the first `first` s after the arms stop, then after each pause (which runs on through strokes: no look in every gap of a tapped one); turned in `turn` s, held; back in
   * `quick` s when a stroke or white water cuts it short; no two alike in a row (the lists have different lengths). At most `most` degrees, none with the sea within `ahead` degrees of the nose.
   */
  look: { first: 0.6, turn: 0.4, back: 0.5, quick: 0.35, most: 78, ahead: 25, sizes: [1, 0.78, 0.92, 0.7], holds: [0.4, 0.62, 0.45], pauses: [3.4, 4.6, 2.9, 5.3, 3.9] },
  /**
   * White water: the hands go to the rails `before` s before it comes; the chest is up in `in` s, by `ahead` degrees for one from ahead, `behind`
   * for one from behind; down again over `out` s once it has been gone `gone` s, and never sooner than `least` s. On a board that rears up the
   * chest goes down to it: from a deck `steep` degrees nose up, whole at `most`.
   */
  brace: { before: 0.3, in: 0.35, out: 0.5, gone: 0.2, least: 0.7, ahead: 32, behind: 14, steep: 14, most: 38 },
};

export interface LyingInput {
  clock: number;
  /** An arm pulls. */
  strokes: boolean;
  /** The board's height under the chest, m, and its roll, degrees (+ left side down). */
  height: number;
  roll: number;
  /** The deck's slope, degrees, + nose up. */
  pitch: number;
  /** Where the sea is from the nose, degrees (+ to the left). */
  sea: number;
  /** The board is slow, off a wave: the surfer waits. */
  slow: boolean;
  /** White water: s until it is at the board (0: on it), and from which side: 1 ahead, -1 behind. */
  white: { time: number; from: number };
}

export interface LyingBody {
  /** The chest over how it lies, degrees; the shoulders' and the hips' roll against the board, degrees (+ left side down). */
  chest: number;
  roll: number;
  hips: number;
  /** The hands pressed on the rails and the arms' stroke out, 0 to 1. */
  brace: number;
  /** The head's turn from the nose, degrees (+ to the left). */
  look: number;
}

const jerk = (s: number): number => {
  const x = Math.max(0, Math.min(1, s));
  return x * x * x * (10 - 15 * x + 6 * x * x);
};
const cap = (value: number, most: number): number => most * Math.tanh(value / most);

export class LyingStill {
  readonly body: LyingBody = { chest: 0, roll: 0, hips: 0, brace: 0, look: 0 };
  private clock = Number.NaN;
  private height = 0;
  private climb = Number.NaN;
  /** The chest against the deck, m, and its speed. */
  private give = 0;
  private giving = 0;
  private readonly shoulders = new Follower(2 / LYING.roll.lateShoulders);
  private readonly pelvis = new Follower(2 / LYING.roll.lateHips);
  /** How far on the brace is, its way as it began, and when white water was last near. */
  private braced = 0;
  private from = 1;
  private readonly rise = new Follower(12);
  private bracedAt = Number.NaN;
  private nearAt = Number.NaN;
  /** The looks: how many so far (never set back, so the next differs), when the next one starts, its side; and the one cut short: from where, when. */
  private looks = 0;
  private lookAt = Number.NaN;
  private side = 1;
  private cut = 0;
  private cutAt = Number.NaN;
  /** When the next look may start, after the pause since the last. */
  private restsTo = -Infinity;

  reset(): void {
    this.clock = Number.NaN;
  }

  update(input: LyingInput): LyingBody {
    const { body } = this;
    const { clock } = input;
    const dt = clock - this.clock;
    if (dt === 0) return body;
    const fresh = !(dt > 0 && dt < 0.25);
    if (fresh) {
      this.give = this.giving = this.braced = 0;
      this.climb = this.bracedAt = this.nearAt = this.lookAt = this.cutAt = Number.NaN;
      this.restsTo = -Infinity;
    }
    this.clock = clock;
    this.heave(input.height, fresh ? 0 : dt);
    this.lean(input, fresh);
    this.brace(input, fresh ? 0 : dt);
    this.lookOut(input, fresh);
    body.chest = (cap(this.give, this.give > 0 ? LYING.give.up : LYING.give.down) / LYING.give.lever) * (180 / Math.PI) + body.brace * this.rise.value * (1 - this.rears(input.pitch));
    return body;
  }

  /** The chest on its spring against the deck: only a changing climb moves it. */
  private heave(height: number, dt: number): void {
    const { omega, damping } = LYING.give;
    if (dt > 0) {
      const climb = (height - this.height) / dt;
      if (Number.isFinite(this.climb)) this.giving -= climb - this.climb;
      this.climb = climb;
      const steps = Math.ceil(dt / 0.008);
      const h = dt / steps;
      for (let i = 0; i < steps; i += 1) {
        this.giving += h * (-omega * omega * this.give - 2 * damping * omega * this.giving);
        this.give += h * this.giving;
      }
    }
    this.height = height;
  }

  private lean({ roll, clock }: LyingInput, fresh: boolean): void {
    const { shoulders, hips } = LYING.roll;
    this.body.roll = (fresh ? this.shoulders.seed(shoulders * roll, clock) : this.shoulders.follow(shoulders * roll, clock)) - roll;
    this.body.hips = (fresh ? this.pelvis.seed(hips * roll, clock) : this.pelvis.follow(hips * roll, clock)) - roll;
  }

  private brace({ white, clock }: LyingInput, dt: number): void {
    const { before, out, gone, least, ahead, behind } = LYING.brace;
    const near = white.time < before;
    if (near) {
      if (!(this.braced > 0)) {
        this.from = white.from;
        this.bracedAt = clock;
        this.rise.seed(this.from < 0 ? behind : ahead, clock);
      }
      this.nearAt = clock;
    }
    const holds = near || clock - this.nearAt < gone || clock - this.bracedAt < least;
    this.braced = holds ? Math.min(1, this.braced + dt / LYING.brace.in) : Math.max(0, this.braced - dt / out);
    // Another one from the other side while the first is still there; in it, the board may be turned round: still the same one.
    if (near && white.time > 0) this.from = white.from;
    this.rise.follow(this.from < 0 ? behind : ahead, clock);
    this.body.brace = jerk(this.braced);
  }

  private rears(pitch: number): number {
    return jerk((pitch - LYING.brace.steep) / (LYING.brace.most - LYING.brace.steep));
  }

  private lookOut({ strokes, slow, sea, clock }: LyingInput, fresh: boolean): void {
    const { first, turn, back, quick, most, ahead, sizes, holds, pauses } = LYING.look;
    const waits = !strokes && slow && this.braced === 0;
    const n = this.looks;
    const hold = holds[n % holds.length];
    if (!waits) {
      // A look cut short counts: the next one is another.
      if (clock > this.lookAt) {
        this.looks += 1;
        this.restsTo = clock + pauses[n % pauses.length];
      }
      if (Number.isFinite(this.lookAt)) {
        this.cut = this.body.look;
        this.cutAt = clock;
      }
      this.lookAt = Number.NaN;
      this.body.look = fresh || !Number.isFinite(this.cutAt) ? 0 : this.cut * (1 - jerk((clock - this.cutAt) / quick));
      return;
    }
    if (!Number.isFinite(this.lookAt)) this.lookAt = Math.max(clock + first, this.restsTo);
    const since = clock - this.lookAt;
    if (since <= 0) {
      this.side = sea < 0 ? -1 : 1;
      this.body.look = Number.isFinite(this.cutAt) ? this.cut * (1 - jerk((clock - this.cutAt) / quick)) : 0;
      return;
    }
    const to = Math.min(most, Math.max(0, Math.abs(sea) - ahead)) * sizes[n % sizes.length];
    this.body.look = this.side * to * jerk(since / turn) * (1 - jerk((since - turn - hold) / back));
    if (since > turn + hold + back) {
      this.looks += 1;
      this.lookAt = this.restsTo = clock + pauses[n % pauses.length];
    }
  }
}
