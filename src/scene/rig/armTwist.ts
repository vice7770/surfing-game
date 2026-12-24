import { Quaternion, type Object3D, Vector3 } from 'three';

const from = new Vector3();
const to = new Vector3();
const side = new Vector3();
const swing = new Quaternion();
const parent = new Quaternion();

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
    swing.copy(this.rest).invert().multiply(this.bone.quaternion);
    const along = swing.x * this.axis.x + swing.y * this.axis.y + swing.z * this.axis.z;
    const twist = 2 * Math.atan2(along, swing.w);
    return twist > Math.PI ? twist - 2 * Math.PI : twist < -Math.PI ? twist + 2 * Math.PI : twist;
  }
}
