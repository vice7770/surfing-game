import { Quaternion, type Object3D, Vector3 } from 'three';
import { CatchUp } from './catchUp';

const from = new Vector3();
const to = new Vector3();
const side = new Vector3();
const swing = new Quaternion();
const parent = new Quaternion();
const turned = new Quaternion();
const from4 = new Quaternion();
const still = new Quaternion();
/** A bone's turn from its rest: its swing, a turn's axis times its angle, and then its twist about its length, rad. */
type Split = { swing: Vector3; twist: number };
const goal: Split = { swing: new Vector3(), twist: 0 };
const at = new Vector3();

/** A joint that stops: an angle goes on past what the joint does, and its bone stays at that end, until the angle is one the joint does again; if that is from the other end, the bone goes back over smoothly. */
export class JointStop {
  private end = 0;
  private starts = true;
  /** The bone's twist as it was drawn last, rad (`ArmTwist.within`). */
  drawn = 0;
  private readonly way = new CatchUp();

  /** Starts over, at the next angle. */
  start(): void {
    this.end = 0;
    this.drawn = 0;
    this.starts = true;
  }

  /** Where the bone is `dt` s after the last time, no further than `most` either way, the angle now `angle`, within half a turn. */
  follow(angle: number, most: number, dt: number, rate: number): number {
    if (Math.abs(angle) <= most) this.end = 0;
    else if (this.end === 0) this.end = Math.sign(angle);
    if (this.starts) this.way.start(at.set(angle, 0, 0));
    this.starts = false;
    return Math.max(-most, Math.min(most, this.way.follow(at.set(this.end === 0 ? angle : this.end * most, 0, 0), dt, rate).x));
  }
}

/** A fallen surfer's arm on its way (`HumanoidRig.settleArms`). */
export class ArmSettled {
  /** The hand's own way to where it is posed, from the shoulder, m, and where it was drawn last. */
  readonly hand = new CatchUp();
  readonly at = new Vector3();
  /** Where the upper arm was drawn to last, a direction, world. */
  readonly way = new Vector3();
  /** How the upper arm, the forearm and the hand were drawn last, world. */
  readonly drawn = [new Quaternion(), new Quaternion(), new Quaternion()] as const;
  /** What the upper arm, the forearm and the hand were last drawn off how the smoothing left them. */
  readonly off = [new Quaternion(), new Quaternion(), new Quaternion()] as const;
  /** How far round the line from shoulder to hand the arm was last, off the smoothing's, rad. */
  last = 0;
  /** What the twists of its three bones stop at. */
  readonly upper = new JointStop();
  readonly fore = new JointStop();
  readonly turned = new JointStop();

  start(hand: Vector3): void {
    this.hand.start(hand);
    this.at.copy(hand);
    this.last = 0;
    for (const stop of [this.upper, this.fore, this.turned]) stop.start();
  }
}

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

  /** How far an upper arm along `way` is swung from its rest, rad. */
  swings(way: Vector3): number {
    return from.copy(this.axis).applyQuaternion(this.bone.parent!.getWorldQuaternion(parent).multiply(this.rest)).angleTo(way);
  }

  /** The twist the bone has as it is posed now, rad: about its own length, from its rest turn against its parent. */
  now(): number {
    return twistAbout(swing.copy(this.rest).invert().multiply(this.bone.quaternion), this.axis);
  }

  /** Brings the twist of the bone as it is posed, on from `hinge`, to within what its joint does: no more than `most` either way (`JointStop`). */
  stop(joint: JointStop, dt: number, rate: number, most: number, hinge = 0): void {
    const b = this.split(this.bone.quaternion, goal), twist = halfTurn(b.twist + hinge);
    b.twist = joint.follow(twist, most, dt, rate) - hinge;
    this.join(b, this.bone.quaternion);
    this.bone.updateMatrixWorld(true);
  }

  /**
   * Draws the bone going no further from how it was drawn last, `drawn`, in the world, than `most` to another direction and `spin` about its own length, rad. `starts`: it was not drawn before.
   */
  paces(drawn: Quaternion, most: number, spin: number, starts: boolean): void {
    const { bone } = this;
    bone.updateMatrixWorld(true);
    const now = bone.getWorldQuaternion(turned);
    if (!starts) {
      const was = side.copy(this.axis).applyQuaternion(drawn), goes = to.copy(this.axis).applyQuaternion(now), far = was.angleTo(goes);
      swing.setFromUnitVectors(was, goes);
      const about = twistAbout(parent.copy(now).multiply(from4.copy(drawn).premultiply(swing).invert()), goes);
      if (far > most || Math.abs(about) > spin) {
        if (far > most) swing.slerp(still, 1 - most / far);
        goes.copy(was).applyQuaternion(swing);
        now.copy(drawn).premultiply(swing).premultiply(parent.setFromAxisAngle(goes, Math.max(-spin, Math.min(spin, about))));
        bone.quaternion.copy(bone.parent!.getWorldQuaternion(parent).invert().multiply(now));
        bone.updateMatrixWorld(true);
      }
    }
    drawn.copy(now);
  }

  /** Carries the bone along where its joint ends, its twist `most` and its swing `swung` from its rest, rad: of what it is over, the share `gives` a second goes in `dt` s, no faster than `fast` rad/s. `drawn` becomes how it is drawn, world. */
  within(joint: JointStop, most: number, swung: number, dt: number, { gives, fast }: { gives: number; fast: number }, drawn: Quaternion): void {
    const { bone } = this, b = this.split(bone.quaternion, goal), far = b.swing.length();
    // On from how it was twisted last: past half a turn it is over the same end still.
    const twist = joint.drawn + halfTurn(b.twist - joint.drawn);
    const end = (angle: number, limit: number): number => angle - Math.min((angle - limit) * (1 - Math.exp(-gives * dt)), fast * dt);
    joint.drawn = Math.abs(twist) > most ? Math.sign(twist) * end(Math.abs(twist), most) : twist;
    if (joint.drawn === twist && far <= swung) return;
    if (far > swung) b.swing.multiplyScalar(end(far, swung) / far);
    b.twist = joint.drawn;
    this.join(b, bone.quaternion);
    bone.updateMatrixWorld(true);
    bone.getWorldQuaternion(drawn);
  }

  /** Brings a direction of the bone, unit, against its parent, to no further than `swing` from its rest's, rad. In place. */
  keepsTo(swing: number, way: Vector3): void {
    const out = from.copy(this.axis).applyQuaternion(this.rest), far = out.angleTo(way);
    if (far <= swing) return;
    to.copy(way).addScaledVector(out, -way.dot(out)).normalize();
    way.copy(out).multiplyScalar(Math.cos(swing)).addScaledVector(to, Math.sin(swing));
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

  /** The bone's turn with this swing and twist. */
  private join({ swing: about, twist }: Split, out: Quaternion): void {
    const angle = about.length();
    out.copy(this.rest).multiply(swing.setFromAxisAngle(angle > 1e-9 ? from.copy(about).divideScalar(angle) : this.hint, angle)).multiply(swing.setFromAxisAngle(this.axis, twist));
  }

  /** How far the arm is swung from its rest direction, rad: near half a turn, along the shoulders into the neck, no twist is told from any other. */
  swung(): number {
    return from.copy(this.axis).applyQuaternion(this.rest).angleTo(to.copy(this.axis).applyQuaternion(this.bone.quaternion));
  }
}

/** An angle within half a turn, rad. */
export const halfTurn = (angle: number): number => angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI));

/** A turn's share about `axis`, a unit vector, rad. */
export function twistAbout(turn: Quaternion, axis: Vector3): number {
  const twist = 2 * Math.atan2(turn.x * axis.x + turn.y * axis.y + turn.z * axis.z, turn.w);
  return twist > Math.PI ? twist - 2 * Math.PI : twist < -Math.PI ? twist + 2 * Math.PI : twist;
}
