import { Quaternion, Vector3 } from 'three';
import { BEACH_BOARD_SHAPE as BOARD } from '../board/beachBoardShape';
import { BOARD_WEIGHT, boardAtRest, boardHeight } from '../sand/sandStamps';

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

const turn = new Quaternion();
/** The board's turn by its nose's way, how far its nose is up, and its roll (0 on its bottom), rad. */
export function boardTurn(yaw: number, pitch: number, roll: number, out: Quaternion): Quaternion {
  return out.setFromAxisAngle(Y, yaw).multiply(turn.setFromAxisAngle(X, -pitch)).multiply(turn.setFromAxisAngle(Z, roll));
}

/** What the sand carries of the board as it is rolled down onto its bottom: its weight and a light hand, N. */
const LAID_WITH = 60;
/** Down, both arms rest on it with their own weight before they let go: each is 4.9 % of a body of 70 kg (de Leva 1996), N, between the two hands, m ahead of its middle. */
export const ARMS = { force: 2 * 0.049 * 70 * 9.81, along: -0.04 };
/** Over the last of the way down, rad. */
const COMES_TO_REST = 0.05;

/** The board on its bottom at one place, its nose toward `yaw`, on the slope the sand has there and by the sand's own law (`sandStamps.ts`). */
export class BoardPlace {
  private readonly up: number;
  private readonly side: number;
  private readonly rest: { height: number; pitch: number };
  private readonly ground: number;

  constructor(sand: SandAt, x: number, z: number, private readonly yaw: number, private readonly firm: number) {
    const [n, a] = [Math.sin(yaw), Math.cos(yaw)];
    this.up = Math.atan(sand(x + n * 0.5, z + a * 0.5) - sand(x - n * 0.5, z - a * 0.5));
    this.side = Math.atan((sand(x + a * 0.2, z - n * 0.2) - sand(x - a * 0.2, z + n * 0.2)) / 0.4);
    this.ground = sand(x, z);
    this.rest = boardAtRest(false, firm, ARMS);
  }

  /** As the arms leave it: on its fins, which go in 2 to 3 cm, the tail clear and the nose down. Sand doesn't spring back. */
  get pitch(): number {
    return this.rest.pitch;
  }

  /** Its turn and its middle's height with the nose raised by `pitch` off the sand and the board touching it. */
  tilted(pitch: number, quaternion: Quaternion): number {
    boardTurn(this.yaw, this.up + pitch, this.side, quaternion);
    const off = pitch - this.rest.pitch;
    if (off <= 0) return this.ground + this.rest.height;
    return this.ground + boardHeight(false, pitch, this.firm, LAID_WITH + (BOARD_WEIGHT + ARMS.force - LAID_WITH) * Math.max(0, 1 - off / COMES_TO_REST));
  }
}
