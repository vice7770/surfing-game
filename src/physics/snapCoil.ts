import { CONTROL_STEP } from './predictiveBalance';

// A short shoulder lead at RB release. Wait for a committed press, the
// rider leaning into the new turn and enough face left to finish it on.
const SET = Math.round(0.1 / CONTROL_STEP);
const HOLD = Math.round(0.2 / CONTROL_STEP);
const STEEP = Math.cos(35 * Math.PI / 180);
const LEAN = 10 * Math.PI / 180;
const TORQUE = 90; // N·m before the rider's strength and foot-grip limits

/** One rider's release, sampled on the balance clock (60 Hz). */
export class SnapCoil {
  private side = 0;
  private pressed = 0;
  private left = 0;

  reset(): void {
    this.side = this.pressed = this.left = 0;
  }

  /** Controller twist in N·m, or undefined to leave the balance in charge. */
  tick(snap: number, steer: number, normalY: number, bank: number, supported: boolean, turn: number): number | undefined {
    const side = Math.abs(steer) >= 0.5 ? Math.sign(steer) : 0;
    if (side !== this.side || !side) this.reset();
    if (snap > 0) {
      this.side = side;
      this.pressed = side && snap >= 0.5 ? this.pressed + 1 : 0;
      this.left = 0;
      return;
    }
    // Winding the shoulders pushes the board the other way. Only take that
    // reaction once the board itself has started turning into the new edge.
    if (this.pressed >= SET && normalY <= STEEP && side * bank >= LEAN && side * turn > 0) this.left = HOLD;
    this.pressed = 0;
    if (!supported || side * bank <= 0) this.left = 0;
    if (!this.left) return;
    this.left--;
    // Controller signs oppose the physical board torque. Lead with the
    // shoulders first, then let the face planner unwind them into the turn.
    return side * Math.min(1, Math.abs(steer)) * TORQUE;
  }
}
