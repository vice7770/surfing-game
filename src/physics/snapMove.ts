/**
 * **The Snap in the rhythm of the surfers in the clips** (`AttachedRiderOptions.snapMove: 'rhythm'`, the `?snapMove=rhythm` dev switch; `docs/research/stability/top-turn/README.md`, "The Snap in the rhythm of the turn"):
 * bent in the low turn, long and upright on the climb, bent again as the board comes round at the top. The button only says when; the balance the surfer rides with otherwise rides the Snap too, where the older one took over
 * for as long as Snap was held (`WaterBalance.snapping`).
 *
 * **Pressed on the climb** the lean comes out of the turn (`climb`) and the legs come up. **With the stick over to the other side the turn is thrown:** the body is taken over the quick way (`AttachedRider.acrossStep`), the legs fold
 * to the depth of Low, and the lean over the new side is deep whatever the stick says (`lean`). All of it lasts as long as the button and the stick are held; the moment of both is the player's.
 *
 * **A stick that still holds the low turn throws nothing** (`turned`): it has to be in the middle or on the other side first. Until then the surfer stays long and nearly upright, however far the lean has come out under it.
 * The low turn is the one that takes the nose up the wave (`up`), whatever came before it: that side never throws, the turn just begun or long under way. A stick over to the other side throws at once however late the button comes, the surfer still over the old side, upright or in the turn back already.
 */
const DEG = 180 / Math.PI;
/** `climb`: the lean asked at most from the button on, the stick not over yet, rad; `lean`: the lean asked over the new side at least, rad. */
export const SNAP_MOVE = { climb: 12 / DEG, lean: 50 / DEG };
/** The stick is over from here; and the turn is on until it is nearer the middle than STICK_HOME. */
const STICK_OVER = 0.5;
const STICK_HOME = 0.05;
/** Leaned further than this, rad, to the stick's side and up the wave, the surfer is in the low turn. */
const LOW_TURN = 10 / DEG;

export class SnapMove {
  /** The button, 0–1. */
  held = 0;
  /** The turn is thrown and still on: the side the stick is over to, −1 or 1; 0 before it. */
  side = 0;
  /** The side of the stick that holds the low turn, and throws no Snap until it has left it. 0: none. */
  private turned = 0;
  /** How deep the legs are asked to fold, 0–1 of Low's depth, beside the stance the player holds: the deeper of the two counts. */
  fold = 0;
  /** The lean asked over the new side at least, rad. */
  lean = 0;
  /** The lean asked at most on the climb, rad; Infinity: the stick's own. */
  climb = Infinity;
  /** SNAP_MOVE, for the bench to set. */
  its = SNAP_MOVE;

  /**
   * One step: the button at `held`, 0–1, the stick, −1 to 1, and the surfer's lean, rad, + to the side a + stick leans to; `able`: they stand on the board and have come up from the pop-up; `up`: the side of the stick, −1 or 1, on which a
   * turn takes the nose up the wave, 0 as long as that isn't known, and then a turn the surfer leans in already counts as the low one.
   */
  step(held: number, steer: number, lean: number, able: boolean, up = 0): void {
    this.held = able ? Math.max(0, Math.min(1, held)) : 0;
    const out = Math.abs(steer) >= STICK_OVER ? Math.sign(steer) : 0;
    if (steer * this.turned <= STICK_HOME) this.turned = 0;
    if (this.held <= 0 || steer * this.side < 0 || (this.side !== 0 && Math.abs(steer) <= STICK_HOME)) this.side = 0;
    if (this.side === 0 && Math.abs(steer) > STICK_HOME && Math.sign(steer) !== -up && Math.sign(steer) * lean >= LOW_TURN) this.turned = Math.sign(steer);
    if (this.held > 0 && this.side === 0 && out !== 0 && out !== up && out !== this.turned) this.side = out;
    this.fold = this.side === 0 ? 0 : this.held;
    this.lean = this.fold * this.its.lean;
    this.climb = this.held > 0 && this.side === 0 ? this.its.climb : Infinity;
  }

  clear(): void { this.held = 0; this.side = 0; this.turned = 0; this.fold = 0; this.lean = 0; this.climb = Infinity; }
}
