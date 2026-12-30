import { Quaternion, Vector3 } from 'three';
import { THRUSTER } from '../../physics/finForces';
import { BEACH_BOARD_SHAPE as BOARD } from '../board/beachBoardShape';
import { finOutline } from '../board/finGeometry';
import { boardAtRest } from '../sand/sandStamps';

/** The sand's height at a place, in the sitting place's frame, m. */
export type SandAt = (x: number, z: number) => number;

const { width, rocker, thickness } = BOARD.curves;
const { length, centerOfMass } = BOARD;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);

/** A point of the board in its own frame (its origin the middle of its weight): `s` along it from the tail (0 to 1), `u` across (−1 the right rail, 1 the left), `up` from the bottom (0) to the deck (1). */
export function boardPoint(s: number, u: number, up: number, out: Vector3): Vector3 {
  const deck = up > 0 ? up * thickness(s) * (1 - BOARD.taper * u * u) : 0;
  return out.set((u * width(s)) / 2 - centerOfMass.x, rocker(s) + deck - centerOfMass.y, (s - 0.5) * length - centerOfMass.z);
}

/** The bottom's two edges and its middle, and each fin's two lowest corners. */
const HULL: readonly Vector3[] = Array.from({ length: 25 }, (_, i) => [-1, 0, 1].map((u) => boardPoint(i / 24, u, 0, new Vector3()))).flat();
const FIN_TIPS: readonly Vector3[] = THRUSTER.flatMap((fin) => {
  const s = fin.fromTail / length;
  const x = fin.side * (width(s) / 2 - fin.fromRail);
  return finOutline(fin).points.slice(1, 3).map(([along, down]) => new Vector3(
    x - fin.side * along * Math.sin(fin.toe) - centerOfMass.x, rocker(s) - down - centerOfMass.y, (s - 0.5) * length + along * Math.cos(fin.toe) - centerOfMass.z));
});

const turned = new Vector3();
/** How high the board's origin stands at (`x`, `z`), turned by `turn`, when its bottom is let into the sand by `hull` and its fins by `fins` at most, m. */
export function boardHeight(sand: SandAt, x: number, z: number, turn: Quaternion, hull: number, fins: number): number {
  let y = -Infinity;
  const over = (points: readonly Vector3[], deep: number) => {
    for (const p of points) {
      turned.copy(p).applyQuaternion(turn);
      y = Math.max(y, sand(x + turned.x, z + turned.z) - deep - turned.y);
    }
  };
  over(HULL, hull);
  over(FIN_TIPS, fins);
  return y;
}

const turn = new Quaternion();
/** The board's turn by its nose's way, how far its nose is up, and its roll (0 on its bottom, its right rail down more than 0), rad. */
export function boardTurn(yaw: number, pitch: number, roll: number, out: Quaternion): Quaternion {
  return out.setFromAxisAngle(Y, yaw).multiply(turn.setFromAxisAngle(X, -pitch)).multiply(turn.setFromAxisAngle(Z, roll));
}

/**
 * How the board lies on its bottom at (`x`, `z`) with its nose toward `yaw`, let go: on its fins, which go in 1 to 2 cm, its tail clear and its nose down, by the sand's own
 * law (`boardAtRest`), on the slope the sand has there.
 */
export function boardLying(sand: SandAt, x: number, z: number, yaw: number, firm: number, position: Vector3, quaternion: Quaternion): void {
  const { height, pitch } = boardAtRest(false, firm);
  const [n, a] = [Math.sin(yaw), Math.cos(yaw)];
  const up = (sand(x + n * 0.5, z + a * 0.5) - sand(x - n * 0.5, z - a * 0.5));
  const side = (sand(x + a * 0.2, z - n * 0.2) - sand(x - a * 0.2, z + n * 0.2)) / 0.4;
  boardTurn(yaw, Math.atan(up) + pitch, Math.atan(side), quaternion);
  position.set(x, sand(x, z) + height, z);
}
