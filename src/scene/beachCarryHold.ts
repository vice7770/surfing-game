import { Matrix4, Quaternion, Vector3 } from 'three';
import type { BoardVisualShape } from './BoardMesh';

/**
 * Walk-map round 1's board hold (`?beachWalk=full`), from Ross's clip (Pexels 8775689: a shortboard under the right
 * arm, the game's kind of board). Measured by eye on gridded crops at six moments of one stride; the tolerances are
 * what the 3/4 rear view allows (see the doc):
 * - the board lies level along the walking line (pitch 0 +- 8 deg) with its nose toed in 6 deg (+- 10) toward the
 *   body's midline;
 * - it stands on its rail, the top rail tucked against the ribs under the armpit, rolled 15 deg (+- 15) so the lower
 *   rail sits out from the hip; the game takes 22 deg, inside that, which lets the upper arm pass outside the top
 *   rail (at 15 deg the arm's capsule runs 3 cm into the board);
 * - about 35 % of it is behind the trunk's centre (+- 8 %), so the top rail beside the trunk is at station 0.39;
 * - the hand holds the lower rail at station 0.47 (+- 0.05), palm on the bottom, fingers round the rail; the game
 *   takes 0.45, where every avatar's arm reaches.
 * Which face is against the body is not visible at that size; the deck faces the body as in Codex's hold.
 */
export const CARRY_HOLD = {
  pitch: 0,
  toeIn: 6 * Math.PI / 180,
  roll: 22 * Math.PI / 180,
  trunkStation: 0.39,
  gripStation: 0.45,
  /** The top rail under the armpit: below the shoulder joint, and in from it (the ribs), m. */
  armpitDrop: 0.11,
  ribsIn: 0.04,
  /** The wrist on the bottom face: up from the lower rail along the board, and out from the bottom, m. */
  wristFromRail: 0.12,
  palm: 0.022,
};

/** A hold's numbers (`CARRY_HOLD` is Ross's walk; the run switch blends toward a running hold). */
export type CarryHold = { -readonly [K in keyof typeof CARRY_HOLD]: number };

export interface BoardHold {
  /** The board's origin (its centre of mass) and rotation in the walker's frame. */
  position: Vector3;
  quaternion: Quaternion;
  /** The wrist's target in the board's frame (the frame the board mesh is built in, centred on its mass). */
  grip: Vector3;
  /** Where the fingers point, in the board's frame (toward the lower rail, curling round it). */
  fingers: Vector3;
}

const basis = new Matrix4();
const nose = new Vector3();
const deck = new Vector3();
const across = new Vector3();
const anchor = new Vector3();
const local = new Vector3();
const turn = new Quaternion();
const vertical = new Vector3(0, 1, 0);

/**
 * The hold for one avatar, from its right shoulder joint where it is this frame (in the walker's frame, X left, Y up,
 * Z forward): the board rides the trunk, under the armpit. `shape` is the board being carried: since the port onto
 * his ride build, main's carry board `BEACH_BOARD_SHAPE` (the hold is set in stations and rails, so it follows the
 * board). `yaw` turns it with the chest's stride swing. Board frame: x across, y the deck's normal, z toward the
 * nose; with the deck toward the body, +x points at the lower rail.
 */
export function fullCarryHold(shape: BoardVisualShape, shoulder: Vector3, out: BoardHold, yaw = 0, hold: CarryHold = CARRY_HOLD): BoardHold {
  const { width, rocker, thickness } = shape.curves;
  const { length, centerOfMass } = shape;
  const h = hold;
  nose.set(Math.sin(h.toeIn) * Math.cos(h.pitch), Math.sin(h.pitch), Math.cos(h.toeIn) * Math.cos(h.pitch));
  deck.set(Math.cos(h.roll), -Math.sin(h.roll), 0);
  deck.addScaledVector(nose, -deck.dot(nose)).normalize();
  across.crossVectors(deck, nose);
  out.quaternion.setFromRotationMatrix(basis.makeBasis(across, deck, nose));
  // The chest's turn through the stride carries the board with it (about the vertical).
  if (yaw !== 0) out.quaternion.premultiply(turn.setFromAxisAngle(vertical, yaw));
  // The top rail (board -x) at the trunk's station goes under the armpit.
  const station = (s: number) => (s - 0.5) * length - centerOfMass.z;
  const ts = h.trunkStation;
  local.set(-width(ts) / 2 - centerOfMass.x, rocker(ts) + thickness(ts) / 2 - centerOfMass.y, station(ts));
  anchor.set(shoulder.x + h.ribsIn, shoulder.y - h.armpitDrop, shoulder.z);
  out.position.copy(anchor).sub(local.applyQuaternion(out.quaternion));
  const gs = h.gripStation;
  out.grip.set(width(gs) / 2 - h.wristFromRail - centerOfMass.x, rocker(gs) - h.palm - centerOfMass.y, station(gs));
  out.fingers.set(0.95, 0.3, 0).normalize();
  return out;
}
