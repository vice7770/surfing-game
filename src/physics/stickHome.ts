/**
 * **A stick let go ends the turn** (`?letGo=up`; `docs/research/stability/low-turn-speed/README.md`). The stick sets the turn. Let go, it asks for none, but the body needs 0.7 s to come up out of the lean at its own pace, and the board turns on
 * for as long: 50 to 80 degrees. So the wave's face arrives under a surfer who still leans into the turn, tilts the board back under them, and they fall into the wave.
 * This is the clock of it: from a stick that was let go, and not eased, until the body is nearly upright the surfer comes up the game's own quick way (`comeUp: 'quick'`, which until now needs the stance let go too): the lean asked four times
 * as fast, the plan's quick gains on. The stance stays what the player holds.
 */
const DEG = 180 / Math.PI;
/** The stick is home within this, and it was out past OUT. */
const HOME = 0.05;
const OUT = 0.4;
/** Let go: from OUT to home in no more than this, s. A stick's spring needs 0.03 and a key's ramp 0.07, a thumb that brings it home on purpose in half a second 0.13: that one is eased, and the lean follows it at the body's own pace, as ever. */
const LET_GO = 0.1;
/** It has to stay home for this long, s: a stick thrown over to the other side only passes. */
const STAYS = 0.03;
/** It begins with the body leaning more than FROM, rad, and ends at UPRIGHT. */
const FROM = 20 / DEG;
const UPRIGHT = 12 / DEG;

export class StickHome {
  /** The surfer comes up the quick way on this step. */
  comes = false;
  /** Since the stick was last out past OUT, and since it came home, s. */
  private since = Infinity;
  private home = Infinity;
  /** The way home was a quick one, and it hasn't been used yet. */
  private quick = false;

  /** A step of `h` s with the stick at `stick`, −1 to 1, and the body leaning `lean` rad. `rides`: standing free, no Snap. */
  step(h: number, stick: number, lean: number, rides: boolean): boolean {
    if (!rides) { this.clear(); return false; }
    const out = Math.abs(stick);
    this.since = out >= OUT ? 0 : this.since + h;
    if (out > HOME) { this.home = 0; this.quick = false; this.comes = false; return false; }
    if (this.home === 0) this.quick = this.since <= LET_GO + 1e-9;
    this.home += h;
    if (this.quick && this.home >= STAYS - 1e-9) { this.quick = false; this.comes = Math.abs(lean) > FROM; }
    if (Math.abs(lean) <= UPRIGHT) this.comes = false;
    return this.comes;
  }

  clear(): void { this.comes = false; this.since = Infinity; this.home = Infinity; this.quick = false; }
}
