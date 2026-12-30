import { Quaternion, Vector3 } from 'three';

const DEG = Math.PI / 180;

/**
 * **The turn at the top** (`?topBody=on`): the board has gone steeply up the wave (`nose`) and goes over under the surfer's feet by a hundred degrees in a third of a second, and the body with it. All of it only there: in any other
 * turn, an ordinary wave's Snap too, the body is drawn as without it, to the last digit.
 * - The motion filter (`CauseFilter`) keeps the board's wobble out of the drawn trunk by letting the hips follow softly: 2/16 s behind, held within 0.15 m. Hips that go faster than those
 *   two make, 1.2 m/s against the board, it can only drag along at the end of its leash; there they stood up to 27 cm from the physics' own, and the legs between them and the deck folded up. So by as
 *   much as they really go that fast, the drawn hips are let go to the physics' own; the trunk keeps its softness.
 * - The bones' smoothing (`BodyInertia`) sees the body from the board: a board kicked round looked to it like a surfer flung off it, and it drew both feet up to 0.9 m away while they stood on
 *   the deck. While the board turns so, nothing the body does is taken for a jump (`carries`).
 * - Thrown off the board, with no weight on the feet, the hips are out of the legs' reach 0.15 s before the fall is called one (by up to 0.4 m), and were drawn back to the deck down the trunk's line, one leg folded up under
 *   them. While the board turns so they come to a foot they can't reach the shortest way and by `most`; past that the legs go out straight and the feet leave the deck. And the trunk is let go too (`thrown`).
 * Measured in docs/research/draw-top-2026-12-30.
 */
export const TOP_BODY = {
  /**
   * Only with the nose up from the one to the other, degrees (`LIP.steep`), and for `turn` s after it stood highest. Neither the hips' speed nor the board's tells that turn from another: in an ordinary wave's Snap the hips go at 2.6 m/s and the
   * deck over at 330 degrees a second too, but its nose is 8 to 14 up; let go there, the hips came 2 cm nearer to the physics' and went twice as unevenly.
   */
  nose: [14, 20], turn: 1,
  /** How fast the physics' hips go against the board, m/s, heard with a pole of `hears` s: nothing is let go till `from` (the filter's own leash over its lag), all of it from `whole`. */
  from: 1.2, whole: 2.4, hears: 0.05,
  /** Between these two, m/s, the body is thrown off the board: faster than the hips go in that turn (2.3) till the board leaves the feet. */
  thrown: [3, 4.5],
  /** The hips come to a foot out of their reach by no more than this, m. */
  most: 0.05,
  /** It comes in over so long at the quickest, s, and goes out again over so long: in the middle of the turn the hips stand still over the board for a tenth of a second. Est. */
  comes: 0.1, goes: 0.4,
  /**
   * The upper arm points no further behind the chest than this, degrees, eased over the second either way: shaped as clip 53's while the ride turns the chest its own way, the rear one stood 60 to 72 degrees behind it on the five surfers, the collar
   * bone at rest, and the shoulder's head came through as a point. A person's arm goes 60 back past the hip and 45 back from out at the side at most (AAOS joint ranges, recalled); moving freely, less.
   */
  behind: [40, 10],
  /** All of that limit from this share of the turn on: the arm swings back as the turn's shape comes in. */
  shoulder: 0.25,
  /** The push that keeps a hand out of the hip and the thigh is followed with this there, rad/s: spread over some three pictures. Est. */
  /** And there it begins so much sooner, m: the hand is kept so much further out, over a band so much wider. Est.: the palm stays out of the knee it goes past. */
  wide: [0.04, 0.08],
  push: 20,
  /** The deck going over faster than this, degrees a second, the board is kicked round; and for so long after it, s. */
  kick: 300, after: 0.4,
} as const;

/** A gap in the drawing longer than this, s, starts over. */
const GAP = 0.25;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };

/** How much of the drawn hips is let go to the physics' own, 0 to 1: exactly 0 in any turn whose board doesn't go steeply up the wave. */
export class TopBody {
  share = 0;
  /** How far the body is thrown off the board, 0 to 1. */
  thrown = 0;
  /** How far it is that turn, 0 to 1 (`TOP_BODY.nose`), and when the nose stood highest. */
  private high = 0;
  private top = 0;
  private kicked = -Infinity;
  private clock = Number.NaN;
  private readonly rate = [0, 0, 0];
  private readonly was = [0, 0, 0];
  private readonly deck = new Vector3();
  private readonly deckWas = new Vector3();
  private readonly ahead = new Vector3();

  reset(): void {
    this.share = this.thrown = this.high = 0;
    this.kicked = -Infinity;
    this.clock = Number.NaN;
    this.rate.fill(0);
  }

  /** The board turns so under the surfer now: the body's bones go with it, and none of it is a jump. */
  get carries(): boolean {
    return this.high >= 0.5 && (this.share > 0 || this.clock - this.kicked < TOP_BODY.after);
  }

  /** `place`: the physics' hips on the board's levelled frame (across, up, along), m, at `clock`, s. */
  follow(place: readonly number[], board: Quaternion, clock: number): number {
    const dt = clock - this.clock;
    if (dt === 0) return this.share;
    this.deckWas.copy(this.deck);
    this.deck.set(0, 1, 0).applyQuaternion(board);
    if (!(dt > 0 && dt < GAP)) {
      this.reset();
    } else {
      const { nose, turn, from, whole, thrown, hears, comes, goes, kick } = TOP_BODY;
      if (this.deck.angleTo(this.deckWas) / DEG / dt > kick) this.kicked = clock;
      const hear = 1 - Math.exp(-dt / hears);
      for (let i = 0; i < 3; i += 1) this.rate[i] += ((place[i] - this.was[i]) / dt - this.rate[i]) * hear;
      const up = smooth((Math.asin(Math.max(-1, Math.min(1, this.ahead.set(0, 0, 1).applyQuaternion(board).y))) / DEG - nose[0]) / (nose[1] - nose[0]));
      if (up > 0 && up >= this.high) {
        this.high = up;
        this.top = clock;
      } else if (clock - this.top > turn) this.high = Math.max(up, this.high - dt / goes);
      const fast = Math.hypot(this.rate[0], this.rate[1], this.rate[2]);
      const eased = (now: number, wanted: number) => (wanted > now ? Math.min(wanted, now + dt / comes) : Math.max(wanted, now - dt / goes));
      this.share = eased(this.share, this.high * smooth((fast - from) / (whole - from)));
      this.thrown = eased(this.thrown, this.high * smooth((fast - thrown[0]) / (thrown[1] - thrown[0])));
    }
    for (let i = 0; i < 3; i += 1) this.was[i] = place[i];
    this.clock = clock;
    return this.share;
  }
}
