import { Quaternion, Vector3 } from 'three';

const WORLD_UP = new Vector3(0, 1, 0);
const DEG = Math.PI / 180;
/** A deck tilted further than `from` degrees off level: its nose, flattened, no longer says where the board faces; from `whole` on the heading is the turn about the deck's own normal. */
const STANDING = { from: 50, whole: 70 };

const forward = new Vector3();
const normal = new Vector3();
const heading = new Vector3();
const turn = new Quaternion();

/**
 * Where a board faces on the level, for the drawn body: its nose flattened, and for a board standing on its tail or its nose
 * (`?bodyMoves=clips`, the turn off the top) the nose as the board would have it lain down again the shortest way. At 78
 * degrees up a turn of 12 degrees on the face swings the flattened nose by 45, and straight up it flips; this turns by 12.
 */
export function levelHeading(board: Quaternion, standing: boolean, out: Vector3): Vector3 {
  forward.set(0, 0, 1).applyQuaternion(board);
  out.copy(forward).setY(0);
  if (out.lengthSq() < 1e-8) out.set(0, 0, 1);
  out.normalize();
  if (!standing) return out;
  normal.set(0, 1, 0).applyQuaternion(board);
  const x = Math.max(0, Math.min(1, (Math.acos(Math.max(-1, Math.min(1, normal.y))) / DEG - STANDING.from) / (STANDING.whole - STANDING.from)));
  // A deck facing down has no such heading: a board gone over in a fall.
  if (x <= 0 || normal.y < -0.9) return out;
  heading.copy(forward).applyQuaternion(turn.setFromUnitVectors(normal, WORLD_UP)).setY(0).normalize();
  const angle = Math.atan2(out.z * heading.x - out.x * heading.z, out.dot(heading));
  return out.applyAxisAngle(WORLD_UP, x * x * (3 - 2 * x) * angle);
}
