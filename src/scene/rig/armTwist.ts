import { Quaternion, type Object3D, Vector3 } from 'three';

const from = new Vector3();
const to = new Vector3();
const side = new Vector3();
const swing = new Quaternion();
const parent = new Quaternion();
/** A bone's turn from its rest: its swing, a turn's axis times its angle, and then its twist about its length, rad. */
type Split = { swing: Vector3; twist: number };
const start: Split = { swing: new Vector3(), twist: 0 };
const goal: Split = { swing: new Vector3(), twist: 0 };
/** How much nearer the other end of its range a twist past it has to be to change over, rad. */
const KEEPS = 0.7;

/**
 * How far an upper arm is twisted about its own length, against the clavicle it hangs on: none where it was swung from its
 * rest the short way (`neutral`). A shoulder turns about 90° each way; past that the skin under the arm pinches, and what
 * is left of a turn belongs to the forearm.
 */
export class ArmTwist {
  private readonly rest: Quaternion;

  /** The bone at rest; its own direction and the elbow's side, in its own frame (`HumanoidRig.rest`). */
  constructor(private readonly bone: Object3D, private readonly axis: Vector3, private readonly hint: Vector3) {
    this.rest = bone.quaternion.clone();
  }

  /** The elbow's side for an upper arm along `way` with no twist, square to it, unit, world. */
  neutral(way: Vector3, out: Vector3): Vector3 {
    this.bone.parent!.getWorldQuaternion(parent).multiply(this.rest);
    from.copy(this.axis).applyQuaternion(parent).normalize();
    to.copy(way).normalize();
    out.copy(this.hint).applyQuaternion(parent).applyQuaternion(swing.setFromUnitVectors(from, to));
    return out.addScaledVector(to, -out.dot(to)).normalize();
  }

  /** The twist of an upper arm along `way` whose elbow bends to `bend`, rad, about `way`. */
  of(way: Vector3, bend: Vector3): number {
    const none = this.neutral(way, side);
    from.crossVectors(none, bend);
    return Math.atan2(from.dot(to), none.dot(bend));
  }

  /** The twist the bone has as it is posed now, rad: about its own length, from its rest turn against its parent. */
  now(): number {
    return twistAbout(swing.copy(this.rest).invert().multiply(this.bone.quaternion), this.axis);
  }

  /**
   * Turns the bone from how it was, `was`, toward how it is posed now, no further than `turn`, rad, and to within what the joint does: swung no more than `swing` from its rest direction,
   * twisted from `least` to `most`. Swing (as a turn about an axis square to the bone) and twist each go straight from where they were, so nothing on the way is past what both ends are within;
   * of two bones turned toward each other as wholes the way between led out through the neck, and the twist over.
   */
  hold(was: Quaternion, turn: number, swing: number, least: number, most: number): void {
    const { bone } = this, a = this.split(was, start), b = this.split(bone.quaternion, goal), far = b.swing.length();
    if (far > swing) b.swing.multiplyScalar(swing / far);
    // Past its range, a twist stops at the end nearer to it, or for as long as they are about as near, at the one it was nearer to.
    const over = (end: number): number => Math.abs(b.twist - end - 2 * Math.PI * Math.round((b.twist - end) / (2 * Math.PI)));
    if (b.twist < least || b.twist > most) {
      const less = over(least) - over(most), middle = (least + most) / 2;
      b.twist = less < -KEEPS || (less < KEEPS && a.twist < middle) ? least : most;
    }
    this.join(b, 1, a, bone.quaternion);
    for (let k = 0, share = 1; k < 4; k += 1) {
      const angle = was.angleTo(bone.quaternion);
      if (angle <= turn * 1.001) break;
      share *= turn / angle;
      this.join(b, share, a, bone.quaternion);
    }
    bone.updateMatrixWorld(true);
  }

  private split(turn: Quaternion, out: Split): Split {
    swing.copy(this.rest).invert().multiply(turn);
    out.twist = twistAbout(swing, this.axis);
    swing.multiply(parent.setFromAxisAngle(this.axis, -out.twist));
    if (swing.w < 0) swing.set(-swing.x, -swing.y, -swing.z, -swing.w);
    const sine = Math.hypot(swing.x, swing.y, swing.z), angle = 2 * Math.atan2(sine, swing.w);
    out.swing.set(swing.x, swing.y, swing.z).multiplyScalar(sine > 1e-9 ? angle / sine : 2);
    return out;
  }

  /** The turn `share` of the way from `a` to `b`. */
  private join(b: Split, share: number, a: Split, out: Quaternion): void {
    from.copy(a.swing).lerp(b.swing, share);
    const angle = from.length();
    out.copy(this.rest).multiply(swing.setFromAxisAngle(angle > 1e-9 ? from.divideScalar(angle) : this.hint, angle))
      .multiply(swing.setFromAxisAngle(this.axis, a.twist + (b.twist - a.twist) * share));
  }

  /** How far the arm is swung from its rest direction, rad: near half a turn, along the shoulders into the neck, no twist is told from any other. */
  swung(): number {
    return from.copy(this.axis).applyQuaternion(this.rest).angleTo(to.copy(this.axis).applyQuaternion(this.bone.quaternion));
  }
}

/** A turn's share about `axis`, a unit vector, rad. */
export function twistAbout(turn: Quaternion, axis: Vector3): number {
  const twist = 2 * Math.atan2(turn.x * axis.x + turn.y * axis.y + turn.z * axis.z, turn.w);
  return twist > Math.PI ? twist - 2 * Math.PI : twist < -Math.PI ? twist + 2 * Math.PI : twist;
}
