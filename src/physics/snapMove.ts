/**
 * **The Snap in the rhythm of the surfers in the clips** (`AttachedRiderOptions.snapMove: 'rhythm'`, the `?snapMove=rhythm` dev switch; `docs/research/stability/top-turn/README.md`, "The Snap in the rhythm of the turn"):
 * bent in the low turn, long and upright on the climb, bent again as the board comes round at the top. The button only says when; the balance the surfer rides with otherwise rides the Snap too, where the older one took over
 * for as long as Snap was held (`WaterBalance.snapping`).
 *
 * **Pressed on the climb** the lean comes out of the turn (`climb`) and the legs come up. **With the stick over to the other side the turn is thrown:** the body is taken over the quick way (`AttachedRider.acrossStep`), the legs fold
 * to the depth of Low, and the lean over the new side is deep whatever the stick says (`lean`). All of it lasts as long as the button and the stick are held; the moment of both is the player's.
 *
 * **A stick that still holds the low turn throws nothing** (`turned`): it has to be in the middle or on the other side first. Until then the surfer stays long and nearly upright, however far the lean has come out under it.
 * The low turn is the one that takes the nose up the wave (`up`), whatever came before it: that side never throws, the turn just begun or long under way. Until the water has told that side, it is the side of the first turn the surfer
 * leaned into (`low`), and before that of the turn the stick asks for now. A stick over to the other side throws at once however late the button comes, the surfer still over the old side, upright or in the turn back already.
 *
 * **From the button on the hips go back** toward the rear foot (`place`), as the surfers in the clips stand when the wall meets the board: it slows the board, and a surfer in the middle of it has to press the nose down in front of themselves,
 * which holds the board in the wave. At the throw the legs say how much of the way it stays (`weigh`): all of it on long legs, `bent` of it on legs as deep as Low, for a low surfer so far back falls over the tail. That share stays, whatever
 * the legs do then, and the hips come home when the Snap is let go.
 *
 * **`light`** (`'light'`): while the body goes over the new side the legs fold just so fast that the feet carry only a share of the weight (`carries`), as the surfers in the clips do, whose feet are nearly empty while the board comes
 * round. A loaded board that turns pushes the feet back under the body and holds it up. The turn is quicker with it, and more of the surfers are down within the second after.
 */
const DEG = 180 / Math.PI;
/** `climb`: the lean asked at most from the button on, the stick not over yet, rad; `lean`: the lean asked over the new side at least, rad; `back`: how far the hips go toward the tail on long legs, m (the rear foot stands 0.315 behind the feet's middle), and `bent`: the share of it with the legs as deep as Low. */
export const SNAP_MOVE = { climb: 12 / DEG, lean: 50 / DEG, back: 0.18, bent: 1 / 3 };
/** `light`: the share of the weight on the feet from upright on, the lean over the new side it lasts to, rad, and how deep the legs fold for it at most, m from the riding stance. */
export const SNAP_LIGHT = { share: 0.35, until: 30 / DEG, depth: 0.38 };
/** The hips follow as a spring without a swing, there and home, 1/s, as with the press of the back foot. */
const FOLLOWS = 9;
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
  /** The side of the first turn the surfer leaned into, −1 or 1; 0 before it. */
  private low = 0;
  /** Where the hips are asked, m from where they stand without the Snap (− toward the tail), and how fast they go there, m/s. */
  place = 0;
  pace = 0;
  /** The share of `back` this Snap goes: all of it until the throw, then what the legs were at it; and whether it has been thrown since it was pressed. */
  private share = 1;
  private thrown = false;
  /** How deep the legs are asked to fold, 0–1 of Low's depth, beside the stance the player holds: the deeper of the two counts. */
  fold = 0;
  /** The lean asked over the new side at least, rad. */
  lean = 0;
  /** The lean asked at most on the climb, rad; Infinity: the stick's own. */
  climb = Infinity;
  /** SNAP_MOVE, for the bench to set. */
  its = SNAP_MOVE;

  constructor(private readonly light = false) {}

  /**
   * One step: the button at `held`, 0–1, the stick, −1 to 1, and the surfer's lean, rad, + to the side a + stick leans to; `able`: they stand on the board and have come up from the pop-up; `up`: the side of the stick, −1 or 1, on which a
   * turn takes the nose up the wave, 0 as long as that isn't known, and then the first turn counts as the low one.
   */
  step(held: number, steer: number, lean: number, able: boolean, up = 0): void {
    this.held = able ? Math.max(0, Math.min(1, held)) : 0;
    const out = Math.abs(steer) >= STICK_OVER ? Math.sign(steer) : 0, leans = able && Math.abs(steer) > STICK_HOME && Math.sign(steer) * lean >= LOW_TURN;
    if (this.low === 0 && leans) this.low = Math.sign(steer);
    const rises = up || this.low || out;
    if (steer * this.turned <= STICK_HOME) this.turned = 0;
    if (this.held <= 0 || steer * this.side < 0 || (this.side !== 0 && Math.abs(steer) <= STICK_HOME)) this.side = 0;
    if (this.side === 0 && leans && Math.sign(steer) !== -rises) this.turned = Math.sign(steer);
    if (this.held > 0 && this.side === 0 && out !== 0 && out !== rises && out !== this.turned) this.side = out;
    this.fold = this.side === 0 ? 0 : this.held;
    this.lean = this.fold * this.its.lean;
    this.climb = this.held > 0 && this.side === 0 ? this.its.climb : Infinity;
  }

  /** `light`: the share of the body's weight the feet are to carry now, the surfer leaning by `lean`, rad; 0: nothing asked. */
  carries(lean: number): number { return this.light && this.side !== 0 && this.side * lean >= 0 && this.side * lean <= SNAP_LIGHT.until ? SNAP_LIGHT.share : 0; }

  /** The hips' way toward the tail and home, over `dt` s; `long`: how long the legs are, 1 as they stand, 0 as deep as Low. */
  weigh(dt: number, long = 1): void {
    if (this.held <= 0) this.thrown = false;
    else if (!this.thrown) { this.thrown = this.side !== 0; this.share = this.thrown ? this.its.bent + (1 - this.its.bent) * Math.max(0, Math.min(1, long)) : 1; }
    const goal = -this.held * this.its.back * this.share;
    if (goal === 0 && Math.abs(this.place) < 0.001 && Math.abs(this.pace) < 0.01) { this.place = 0; this.pace = 0; return; }
    this.pace += (FOLLOWS * FOLLOWS * (goal - this.place) - 2 * FOLLOWS * this.pace) * dt;
    this.place += this.pace * dt;
  }

  clear(): void { this.held = 0; this.side = 0; this.turned = 0; this.low = 0; this.fold = 0; this.lean = 0; this.climb = Infinity; this.place = 0; this.pace = 0; this.share = 1; this.thrown = false; }
}
