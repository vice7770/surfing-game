/** How far the time owed may be from the last picture's own steps before a picture takes another number of them, steps. */
const ROOM = 0.75;
/** The most time the sea may be behind the clock, steps: what a stall leaves beyond that is let go. */
const MOST_OWED = 4;

/**
 * How many fixed steps of the sea a picture takes (with `?pictureGuard=on`, docs/research/picture-guard-2026-12-31).
 *
 * As many whole steps as fit into the time since the last picture is a count that stands on an edge: a sea begins with nothing owed, and on a screen of
 * 60 a second a picture is exactly as long as a step. A tenth of a millisecond in the screen's times then decides between no step and two, and a picture
 * without a step of its own is left out (`pictureHold.ts`): 43 to 48 pictures a second in the first two seconds of every ride, with the card half idle.
 *
 * So a picture takes as many steps as the one before it until the time owed is three quarters of a step off. The sea is never further from the clock than
 * that, 12 ms, and doesn't drift from it.
 */
export class StepClock {
  /** The time the sea has not had yet, s; under 0 what it has had ahead. */
  owed = 0;
  private last = 1;

  /** The steps for a picture `elapsed` s after the last one, at most `most`. */
  steps(elapsed: number, step: number, most: number): number {
    this.owed = Math.min(this.owed + elapsed, MOST_OWED * step);
    const wanted = this.owed / step;
    // (A picture without a step is no habit to keep: in slow motion the steps are spread evenly.)
    const keeps = this.last > 0 && Math.abs(wanted - this.last) < ROOM;
    const count = keeps ? this.last : Math.min(most, Math.max(0, Math.round(wanted)));
    this.owed -= count * step;
    this.last = count;
    return count;
  }

  /** A new sea. */
  reset(): void {
    this.owed = 0;
    this.last = 1;
  }
}
