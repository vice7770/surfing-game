/**
 * How deep an arm's skin is in the board as it is drawn (`drawnDeckAt`; its bottom's rocker; its outline), and in the head, m. An arm is its bones with the skin the surfers have about them, 4.8 cm on the upper arm,
 * 3.9 to 2.4 cm on the forearm, 1.4 cm over and under a hand; its first third, in the shoulder, is the trunk's. The head is an oval about its middle, 8.5 cm up from its joint and 1.5 cm ahead.
 */
import { type Quaternion, Vector3 } from 'three';
import { buildBoardShape } from '../../../../src/physics/boardShape';
import { BOARD_CENTRE, drawnDeckAt, railHalfWidth } from '../../../../src/scene/rig/boardDeck';

const BOARD = buildBoardShape(), HALF = BOARD.length / 2, p = new Vector3(), q = new Vector3();
export const PARTS = ['upper arm', 'elbow', 'forearm', 'hand'] as const;
const HEAD = { up: 0.085, ahead: 0.015, half: [0.078, 0.115, 0.095] } as const, HAND = 0.014;
/** A point's way out of the board's skin, m, `at` in the shape's frame: under 0 inside it. */
export function outOfBoard(at: Vector3): number {
  const z = Math.max(-HALF, Math.min(HALF, at.z)), half = Math.max(1e-3, railHalfWidth(z)), slope = (railHalfWidth(Math.min(HALF, z + 0.02)) - railHalfWidth(Math.max(-HALF, z - 0.02))) / 0.04;
  const x = Math.max(-half, Math.min(half, at.x)), over = at.y - drawnDeckAt(x, z), under = BOARD.curves.rocker(z / BOARD.length + 0.5) - at.y;
  const side = Math.max((Math.abs(at.x) - half) / Math.hypot(1, slope), Math.abs(at.z) - HALF), up = Math.max(over, under);
  return side < 0 && up < 0 ? Math.max(side, up) : Math.hypot(Math.max(0, side), Math.max(0, up));
}
/** A world point in the shape's frame. */
export const onBoard = (at: Vector3, board: Vector3, inverse: Quaternion, out = new Vector3()): Vector3 => out.copy(at).sub(board).applyQuaternion(inverse).add(BOARD_CENTRE);
/** How deep the skin of each of an arm's `PARTS` is in the board, m (0 and less: clear by so much); `at`: shoulder, elbow, wrist and the middle knuckle in the shape's frame. */
export function armIn(at: readonly Vector3[]): number[] {
  const [from, elbow, wrist, knuckle] = at, most = (a: Vector3, b: Vector3, first: number, last: number, r0: number, r1: number): number => { let deep = -1; for (let k = 0; k <= 10; k += 1) { const t = first + ((last - first) * k) / 10; deep = Math.max(deep, r0 + (r1 - r0) * t - outOfBoard(p.lerpVectors(a, b, t))); } return deep; };
  return [most(from, elbow, 0.35, 0.9, 0.048, 0.046), 0.042 - outOfBoard(elbow), most(elbow, wrist, 0.1, 0.95, 0.039, 0.024), most(wrist, knuckle, 0, 1.3, HAND, HAND)];
}
/** How deep a hand is in the head, m: over and under it `HAND` thick; `turn` the head's turn in the world, its joint at `head`. */
export function handInHead(wrist: Vector3, knuckle: Vector3, head: Vector3, inverse: Quaternion): number {
  let deep = -1;
  for (let k = 0; k <= 8; k += 1) { p.lerpVectors(wrist, knuckle, 0.1 + (1.4 * k) / 8).sub(head).applyQuaternion(inverse); q.set(p.x / HEAD.half[0], (p.y - HEAD.up) / HEAD.half[1], (p.z - HEAD.ahead) / HEAD.half[2]); const far = q.length(); deep = Math.max(deep, HAND + (1 - far) * (far > 1e-6 ? p.set(p.x, p.y - HEAD.up, p.z - HEAD.ahead).length() / far : 0.078)); }
  return deep;
}
/** How deep the skin of an arm from the elbow to the wrist is in the head, m. */
export function foreInHead(elbow: Vector3, wrist: Vector3, head: Vector3, inverse: Quaternion): number {
  let deep = -1;
  for (let k = 0; k <= 8; k += 1) { p.lerpVectors(elbow, wrist, k / 8).sub(head).applyQuaternion(inverse); q.set(p.x / HEAD.half[0], (p.y - HEAD.up) / HEAD.half[1], (p.z - HEAD.ahead) / HEAD.half[2]); const far = q.length(); deep = Math.max(deep, 0.04 - 0.016 * (k / 8) + (1 - far) * (far > 1e-6 ? p.set(p.x, p.y - HEAD.up, p.z - HEAD.ahead).length() / far : 0.078)); }
  return deep;
}
