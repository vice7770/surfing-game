import { Quaternion, Vector3 } from 'three';

const DEG = Math.PI / 180;

/**
 * **The turn at the top** (`?topBody=on`): the board goes over under the surfer's feet by a hundred degrees in a third of a second, and the body with it.
 * - The motion filter (`CauseFilter`) keeps the board's wobble out of the drawn trunk by letting the hips follow softly: 2/16 s behind, held within 0.15 m. Hips that go faster than those
 *   two make, 1.2 m/s against the board, it can only drag along at the end of its leash; there they stood up to 27 cm from the physics' own, and the legs between them and the deck folded up. So by as
 *   much as they really go that fast, the drawn hips and trunk are let go to the physics' own.
 * - The bones' smoothing (`BodyInertia`) sees the body from the board: a board kicked round looked to it like a surfer flung off it, and it drew both feet up to 0.9 m away while they stood on
 *   the deck. While the board turns so, nothing the body does is taken for a jump (`carries`).
 * Measured in docs/research/draw-top-2026-12-30.
 */
export const TOP_BODY = {
  /** How fast the physics' hips go against the board, m/s, heard with a pole of `hears` s: nothing is let go till `from` (the filter's own leash over its lag), all of it from `whole`. */
  from: 1.2, whole: 2.4, hears: 0.05,
  /** It comes in over so long at the quickest, s, and goes out again over so long: in the middle of the turn the hips stand still over the board for a tenth of a second. Est. */
  comes: 0.1, goes: 0.4,
  /** The deck going over faster than this, degrees a second, the board is kicked round (at the most 199 in the snap of an ordinary wave); and for so long after it, s. */
  kick: 300, after: 0.4,
} as const;

/** A gap in the drawing longer than this, s, starts over. */
const GAP = 0.25;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };

/** How much of the drawn hips and trunk is let go to the physics' own, 0 to 1: exactly 0 as long as the hips go no faster than `TOP_BODY.from`. */
export class TopBody {
  share = 0;
  private kicked = -Infinity;
  private clock = Number.NaN;
  private readonly rate = [0, 0, 0];
  private readonly was = [0, 0, 0];
  private readonly deck = new Vector3();
  private readonly deckWas = new Vector3();

  reset(): void {
    this.share = 0;
    this.kicked = -Infinity;
    this.clock = Number.NaN;
    this.rate.fill(0);
  }

  /** The board turns so under the surfer now: the body's bones go with it, and none of it is a jump. */
  get carries(): boolean {
    return this.share > 0 || this.clock - this.kicked < TOP_BODY.after;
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
      const { from, whole, hears, comes, goes, kick } = TOP_BODY;
      if (this.deck.angleTo(this.deckWas) / DEG / dt > kick) this.kicked = clock;
      const hear = 1 - Math.exp(-dt / hears);
      for (let i = 0; i < 3; i += 1) this.rate[i] += ((place[i] - this.was[i]) / dt - this.rate[i]) * hear;
      const wanted = smooth((Math.hypot(this.rate[0], this.rate[1], this.rate[2]) - from) / (whole - from));
      this.share = wanted > this.share ? Math.min(wanted, this.share + dt / comes) : Math.max(wanted, this.share - dt / goes);
    }
    for (let i = 0; i < 3; i += 1) this.was[i] = place[i];
    this.clock = clock;
    return this.share;
  }
}
