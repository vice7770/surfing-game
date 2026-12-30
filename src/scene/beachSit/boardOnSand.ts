import { Quaternion, Vector3 } from 'three';
import { BEACH_BOARD_SHAPE as BOARD } from '../board/beachBoardShape';
import { BOARD_WEIGHT, boardAtRest, boardHeight, type BoardRest } from '../sand/sandStamps';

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
/**
 * Down, both arms lean on it and bed it in from its tail to its nose (the sand's builder's figures: the belly leaves its long mark only under such a push): the push, N,
 * 47 % of a body of 70 kg, and how far ahead of the board's middle it begins and ends, m.
 */
export const PRESS = { force: 320, tail: -0.4, nose: 0.35 };
/** The push comes on over the last of the way down, rad, and this height, m. */
const COMES_TO_REST = 0.4;
const EASED = 0.03;

type Lies = Pick<BoardRest, 'height' | 'pitch'>;

/** The board on its bottom at one place, its nose toward `yaw`, on the slope the sand has there and by the sand's own law (`sandStamps.ts`). */
export class BoardPlace {
  private readonly up: number;
  private readonly side: number;
  private readonly ground: number;
  /** Down with the push at its tail; and as the arms leave it: on its fins and its belly, the tail clear and the nose down. Sand doesn't spring back. */
  readonly first: Lies;
  readonly rest: Lies;
  private now: Lies;
  private along: number = PRESS.tail;

  constructor(sand: SandAt, x: number, z: number, private readonly yaw: number, private readonly firm: number) {
    const [n, a] = [Math.sin(yaw), Math.cos(yaw)];
    this.up = Math.atan(sand(x + n * 0.5, z + a * 0.5) - sand(x - n * 0.5, z - a * 0.5));
    this.side = Math.atan((sand(x + a * 0.2, z - n * 0.2) - sand(x - a * 0.2, z + n * 0.2)) / 0.4);
    this.ground = sand(x, z);
    this.first = this.pressed(PRESS.tail);
    this.rest = this.pressed(PRESS.nose);
    this.now = this.first;
  }

  private pressed(along: number): Lies {
    return boardAtRest(false, this.firm, { force: PRESS.force, along });
  }

  /** The turn and the middle's height of the board pressed down, the push `k` of its way from the tail to the nose. Asked anew only as `k` moves: the balance costs 0.7 ms. */
  bedded(k: number, quaternion: Quaternion): number {
    const along = PRESS.tail + (PRESS.nose - PRESS.tail) * k;
    if (along !== this.along) {
      this.along = along;
      this.now = k >= 1 ? this.rest : k <= 0 ? this.first : this.pressed(along);
    }
    boardTurn(this.yaw, this.up + this.now.pitch, this.side, quaternion);
    return this.ground + this.now.height;
  }

  /** Its turn and its middle's height with the nose raised by `pitch` off the sand and the board touching it, on its way to or from how it `lies`. */
  tilted(pitch: number, lies: Lies, quaternion: Quaternion): number {
    boardTurn(this.yaw, this.up + pitch, this.side, quaternion);
    const off = pitch - lies.pitch;
    if (off <= 0) return this.ground + lies.height;
    const force = LAID_WITH + (BOARD_WEIGHT + PRESS.force - LAID_WITH) * Math.max(0, 1 - off / COMES_TO_REST);
    // The hands ease it onto its belly: no jolt as that meets the sand.
    const over = boardHeight(false, pitch, this.firm, force) - lies.height;
    return this.ground + lies.height + (over + Math.hypot(over, EASED) - EASED) / 2;
  }
}
