import { MathUtils, Quaternion, Vector3 } from 'three';
import { BEACH_BOARD_SHAPE as BOARD } from '../board/beachBoardShape';
import { BOARD_WEIGHT, boardAtRest, boardBed, boardHeight, type BoardRest } from '../sand/sandStamps';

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
/** Down, both palms press it near its tail, before they shove it into its bed (the figures of the sand's builder): the push, N, 47 % of a body of 70 kg, and how far ahead of the board's middle, m. */
const PRESS = { force: 320, along: -0.4 };
/** The push comes on over the last of the way down, rad, and this height, m; and it comes up out of its bed over this much of its nose's way, rad. */
const COMES_TO_REST = 0.4;
const EASED = 0.03;
const COMES_OUT = 0.3;

type Lies = Pick<BoardRest, 'height' | 'pitch'>;

/** The board on its bottom at one place, its nose toward `yaw`, on the slope the sand has there and by the sand's own law (`sandStamps.ts`). */
export class BoardPlace {
  private readonly up: number;
  private readonly side: number;
  /** The sand's height under it, m. */
  readonly ground: number;
  /** As it comes down with the palms on it, its nose down; and in the bed they shove it into, almost level: there it stays, sand doesn't spring back. */
  readonly laid: Lies;
  readonly bed: Lies;
  /** How far under the sand's bare hold it lies in the bed: the shove has made the room. */
  private readonly sunk: number;

  constructor(sand: SandAt, x: number, z: number, private readonly yaw: number, private readonly firm: number) {
    const [n, a] = [Math.sin(yaw), Math.cos(yaw)];
    this.up = Math.atan(sand(x + n * 0.5, z + a * 0.5) - sand(x - n * 0.5, z - a * 0.5));
    this.side = Math.atan((sand(x + a * 0.2, z - n * 0.2) - sand(x - a * 0.2, z + n * 0.2)) / 0.4);
    this.ground = sand(x, z);
    this.laid = boardAtRest(false, firm, PRESS);
    this.bed = boardBed(firm);
    this.sunk = boardHeight(false, this.bed.pitch, firm, LAID_WITH) - this.bed.height;
  }

  /** The turn and the middle's height of the board, `k` of the way from how it is laid into its bed. */
  bedded(k: number, quaternion: Quaternion): number {
    const { laid, bed } = this;
    boardTurn(this.yaw, this.up + laid.pitch + (bed.pitch - laid.pitch) * k, this.side, quaternion);
    return this.ground + laid.height + (bed.height - laid.height) * k;
  }

  /** On its way down: its turn and its middle's height, the nose raised by `pitch` off the sand and the board touching it. */
  comesDown(pitch: number, quaternion: Quaternion): number {
    const { laid } = this;
    boardTurn(this.yaw, this.up + pitch, this.side, quaternion);
    const off = pitch - laid.pitch;
    if (off <= 0) return this.ground + laid.height;
    const force = LAID_WITH + (BOARD_WEIGHT + PRESS.force - LAID_WITH) * Math.max(0, 1 - off / COMES_TO_REST);
    // The hands ease it onto its belly: no jolt as that meets the sand.
    const over = boardHeight(false, pitch, this.firm, force) - laid.height;
    return this.ground + laid.height + (over + Math.hypot(over, EASED) - EASED) / 2;
  }

  /** The same on its way up out of the bed: the nose first, the tail turning in it, the fins last. */
  comesUp(pitch: number, quaternion: Quaternion): number {
    const { bed, sunk } = this;
    boardTurn(this.yaw, this.up + pitch, this.side, quaternion);
    const off = pitch - bed.pitch;
    if (off <= 0) return this.ground + bed.height;
    return this.ground + Math.max(bed.height, boardHeight(false, pitch, this.firm, LAID_WITH) - sunk * (1 - MathUtils.smoothstep(off, 0, COMES_OUT)));
  }
}
