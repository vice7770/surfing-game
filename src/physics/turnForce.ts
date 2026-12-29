/**
 * **The turn follows the force** (`?turnForce=on`; `docs/research/stability/turn-force/README.md`). The owner's rule: the stick sets how tight the turn is, the lean follows the force of that turn in every
 * stance, straightening the legs in the turn makes it sharper, and the balance only judges. This file says how far the surfer has to lean for the turn asked; the balance rides it.
 */
const DEG = 180 / Math.PI;

export class TurnForce {
  /** Benches alone: the stick asks for this lean, degrees at the full stick, whatever the speed and the stance. 0: today's lean and limits. */
  lift = 0;
  /** Benches alone: where the rail stops biting, rad, in place of `RAIL_BITE`'s 48 degrees. */
  bite?: number;
  /** The deepest lean the balance is asked on this tick, rad; undefined: its own limits. */
  most?: number;

  /** The lean the stick asks, rad, with its sign: `stick` −1 to 1. Undefined: today's. */
  lean(stick: number): number | undefined {
    if (!(this.lift > 0)) { this.most = undefined; return undefined; }
    this.most = this.lift / DEG;
    return stick * this.most;
  }
}
