import { Quaternion, Vector3 } from 'three';

const turn = new Quaternion();
const from = new Quaternion();
const arm = new Vector3();

/** How the board turned over the last picture, for what rode on it and now leaves it (`?fallStart=slow`). */
export class BoardSpin {
  /** About the world's axes, rad/s. */
  readonly rate = new Vector3();
  private over = 0;

  /** The board went from `was` to `now` in `dt` s. */
  turned(now: Quaternion, was: Quaternion, dt: number): void {
    turn.copy(now).multiply(from.copy(was).invert());
    if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
    const s = Math.sqrt(Math.max(0, 1 - turn.w * turn.w));
    this.rate.set(turn.x, turn.y, turn.z).multiplyScalar(s < 1e-9 ? 2 / dt : (2 * Math.atan2(s, turn.w)) / (s * dt));
    this.over = dt;
  }

  /**
   * Adds to `rate`, against the board `at` its place and in its own axes, what the board's turn gave a thing at `place` in the world. The rate is
   * the mean over the picture, so the turn counts where the thing was in the middle of it: a body that stood still then comes out at rest.
   */
  carry(place: Vector3, at: Vector3, rate: Vector3, board: Quaternion): void {
    rate.applyQuaternion(board);
    arm.copy(place).sub(at).addScaledVector(rate, -this.over / 2);
    rate.sub(arm.cross(this.rate)).applyQuaternion(from.copy(board).invert());
  }
}
