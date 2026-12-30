/**
 * **The Snap in the rhythm of the surfers in the clips** (`AttachedRiderOptions.snapMove: 'rhythm'`, the `?snapMove=rhythm` dev switch; `docs/research/stability/top-turn/README.md`, "The Snap in the rhythm of the turn"):
 * bent in the low turn, long on the climb, and bent again as the board comes round at the top. The button only says when; the balance the surfer rides with otherwise rides the Snap too, where the older one took over
 * for as long as Snap was held (`WaterBalance.snapping`).
 *
 * Held on the climb it asks for nothing yet: the legs come up out of the low turn. With the stick over to the other side the turn is thrown: the body is taken over the quick way (`AttachedRider.acrossStep`), the legs
 * fold to the depth of Low and the weight goes to the back foot. All of it lasts as long as the button and the stick are held; the moment of both is the player's.
 */
const DEG = 180 / Math.PI;
/** `fold`: how deep the legs go, a share of Low's depth; `back`: how far the weight goes toward the tail, m, a spring of `follows` 1/s without a swing, once the body leans no more than `from` to the old side, rad (- the old side), `known`: the share of that way the balance is told of;
 * `wait`: the feet don't roll the board over ahead of the body until it leans so far over the new side, rad (NaN: no such rule); `climb`: the lean asked on the climb at most, rad, the button held and the stick not over yet; `lean`: the lean asked over the new side at least, rad (0: the stick's own). */
export const SNAP_MOVE = { fold: 1, back: 0, from: -10 / DEG, follows: 9, known: 0.5, climb: Infinity, lean: 50 / DEG, wait: Number.NaN };
/** The stick is over from here; and the turn is on until it is nearer the middle than STICK_HOME. */
const STICK_OVER = 0.5;
const STICK_HOME = 0.05;
/** A stick over to the side the surfer leans to already, further than this, rad, is that turn held on, and no Snap. */
const SAME_SIDE = 10 / DEG;

export class SnapMove {
  /** The turn is thrown and still on: the side the stick is over to, −1 or 1; 0 before it. */
  side = 0;
  /** How deep the legs are asked to fold, 0–1 of Low's depth; the lean asked over the new side at least, rad. */
  fold = 0;
  lean = 0;
  /** Where the weight goes on purpose along the board, m (− toward the tail), and how fast, m/s. */
  place = 0;
  pace = 0;
  /** The body has come over the board in this Snap. */
  over = false;
  /** The side the feet wait on (`wait`), 0: they don't; and that they have waited already in this Snap. */
  waits = 0;
  private waited = false;
  /** The lean asked on the climb at most, rad; Infinity: the stick's own. */
  climb = Infinity;
  /** SNAP_MOVE, for the bench to set. */
  its = SNAP_MOVE;
  /** The button, 0–1. */
  held = 0;

  /** One step of `h` s: the button at `held`, 0–1, the stick, −1 to 1, and the surfer's lean, rad, + to the side a + stick leans to; `able`: they stand on the board and have come up from the pop-up. */
  step(h: number, held: number, steer: number, lean: number, able: boolean): void {
    this.held = able ? Math.max(0, Math.min(1, held)) : 0;
    const out = Math.abs(steer) >= STICK_OVER ? Math.sign(steer) : 0;
    if (this.held <= 0 || steer * this.side < 0 || (this.side !== 0 && Math.abs(steer) <= STICK_HOME)) this.side = 0;
    if (this.held > 0 && this.side === 0 && out !== 0 && out * lean < SAME_SIDE) this.side = out;
    const on = this.side === 0 ? 0 : this.held, { back, follows } = this.its;
    this.fold = on * this.its.fold;
    this.lean = on * this.its.lean;
    this.over = on > 0 && (this.over || this.side * lean >= this.its.from);
    this.climb = this.held > 0 && this.side === 0 ? this.its.climb : Infinity;
    if (on === 0) this.waited = false;
    else if (!(this.side * lean < this.its.wait)) this.waited = true;
    this.waits = on > 0 && !this.waited ? this.side : 0;
    const goal = this.over ? -on * back : 0;
    if (goal === 0 && Math.abs(this.place) < 0.001 && Math.abs(this.pace) < 0.01) { this.place = 0; this.pace = 0; return; }
    this.pace += (follows * follows * (goal - this.place) - 2 * follows * this.pace) * h;
    this.place += this.pace * h;
  }

  clear(): void { this.side = 0; this.fold = 0; this.lean = 0; this.place = 0; this.pace = 0; this.held = 0; this.over = false; this.climb = Infinity; this.waits = 0; this.waited = false; }
}
