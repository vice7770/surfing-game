import { Matrix4, Quaternion, Vector3, type Bone, type Object3D } from 'three';
import { BACK } from '../rig/backShape';
import { BONES, MIDDLE_FINGER, type Side } from '../rig/humanoidBones';
import { orientBone } from '../rig/orientBone';
import { SurferHand } from '../rig/surferHand';
import { twistAbout, halfTurn } from '../rig/armTwist';
import { solveTwoBone } from '../rig/twoBoneIk';

export const SIDES = ['left', 'right'] as const;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const FORWARD = Z;

/** Where a hand is and how it lies, in the sitting place's frame. */
export interface HandTarget {
  /** The wrist. */
  at: Vector3;
  /** How the hand is turned: its Z along the fingers, its Y out of its back. */
  turn: Quaternion;
  /** Which way the elbow stands off the line from the shoulder to the wrist. */
  elbow: Vector3;
}

export function createHand(): HandTarget {
  return { at: new Vector3(), turn: new Quaternion(), elbow: new Vector3(0, 0, -1) };
}

const basis = new Matrix4();
const across = new Vector3();
const upright = new Vector3();
const ahead = new Vector3();
/** The turn of a hand whose fingers point `along` and whose back faces `back` (made square to them). */
export function handTurn(along: Vector3, back: Vector3, out: Quaternion): Quaternion {
  ahead.copy(along).normalize();
  upright.copy(back).addScaledVector(ahead, -back.dot(ahead)).normalize();
  across.crossVectors(upright, ahead);
  return out.setFromRotationMatrix(basis.makeBasis(across, upright, ahead));
}

/** A foot as it stands: the flat foot's ankle on the sand (`x`, `z`), the sand's height under it, how far its heel is up about the ball, and how far the whole foot is off the sand. */
export interface SitFoot {
  x: number;
  z: number;
  ground: number;
  heading: number;
  /** Heel up, rad (toes up, less than 0). */
  pitch: number;
  lift: number;
  /** The sand's slope along the foot, rad (+ up toward the toes). */
  slope: number;
}

/** The body in the sitting place's frame: X to the surfer's left, Y up, Z the way they face. Angles rad. */
export interface SitPose {
  /** The middle between the hip joints, m. */
  hips: Vector3;
  /** The pelvis: tipped forward (+; back, rolled onto the seat, −), turned to its left (+) and its left side up (+). */
  tip: number;
  turn: number;
  tilt: number;
  /** The chest against the pelvis: bent forward (+), its left side up (+) and turned to the left (+). */
  bend: number;
  side: number;
  twist: number;
  /** The head, in the place's own frame: turned to the left (+), looking down (+) and leaning to its left shoulder (−). */
  look: number;
  nod: number;
  cant: number;
  /** Each shoulder: up toward the ear and forward, rad at the collarbone. */
  shrug: Record<Side, number>;
  round: Record<Side, number>;
  feet: Record<Side, SitFoot>;
  /** How far each knee points out from the foot's heading, rad. */
  knees: Record<Side, number>;
  /** The hands' fingers: 0 straight, 1 at rest, 2 half closed; and apart, 0 together to 1. */
  curl: Record<Side, number>;
  open: Record<Side, number>;
}

export function createSitPose(): SitPose {
  const foot = (): SitFoot => ({ x: 0, z: 0, ground: 0, heading: 0, pitch: 0, lift: 0, slope: 0 });
  return {
    hips: new Vector3(), tip: 0, turn: 0, tilt: 0, bend: 0, side: 0, twist: 0, look: 0, nod: 0, cant: 0,
    shrug: { left: 0, right: 0 }, round: { left: 0, right: 0 }, feet: { left: foot(), right: foot() }, knees: { left: 0, right: 0 },
    curl: { left: 1, right: 1 }, open: { left: 0, right: 0 },
  };
}

interface Joint { bone: Bone; axis: Vector3; hint: Vector3; length: number }

/** The parts of a body, their share of its weight and where along them it is: men and women, de Leva 1996 (J. Biomech. 29: 1223-1230, table 4). */
const PARTS = {
  male: { head: 0.0694, trunk: 0.4346, arm: [0.0271, 0.5772], fore: [0.0162, 0.4574], hand: 0.0061, thigh: [0.1416, 0.4095], shank: [0.0433, 0.4459], foot: 0.0137 },
  female: { head: 0.0668, trunk: 0.4257, arm: [0.0255, 0.5754], fore: [0.0138, 0.4559], hand: 0.0056, thigh: [0.1478, 0.3612], shank: [0.0481, 0.4416], foot: 0.0129 },
} as const;
/** The trunk's middle of weight, from the hip joints' middle to the neck's foot (de Leva's trunk, 0.51 to 0.55 of the way from the hips' middle up). */
const TRUNK_AT = 0.5;

/** The lowest skin of the seat under the hip joints with the knees up, m, on the five surfers as drawn: 0.048 and 0.049, 0.052 to 0.057 (the test measures it again). */
const SEAT = { female: 0.048, male: 0.055 };

/** From this share of its length an arm slows, and it never gets straighter than this. */
const STRAIGHT = { from: 0.94, most: 0.992 };

/** How much of a palm's turn the forearm takes, the rest being the hand's own (the radius turns over the ulna along the whole forearm). */
const FORE_SHARE = 0.6;

/**
 * Poses the skeleton from a `SitPose` and the two hands' targets: the pelvis and the back turned as given, the legs from the hips to the feet and the arms
 * from the shoulders to the hands by two-bone chains. It knows nothing of the movement (`sitPlan.ts`). Made on the skeleton as the file has it, before a walk is drawn.
 */
export class SitBody {
  private readonly rel = new Map<Bone, Quaternion>();
  private readonly bones = new Map<string, Bone>();
  private readonly hips: Bone;
  private readonly spine: Bone[];
  private readonly neck: Bone;
  private readonly head: Bone;
  /** From the hips' bone to the middle between the hip joints, in the pelvis's own frame, m. */
  private readonly hipsAt: Vector3;
  private readonly collar: Record<Side, { bone: Bone; rest: Quaternion }>;
  private readonly arm: Record<Side, [Joint, Joint]>;
  private readonly leg: Record<Side, [Joint, Joint]>;
  private readonly foot: Record<Side, { bone: Bone; rest: Quaternion; toe: Bone; toeRest: Quaternion; before: Quaternion; after: Quaternion }>;
  private readonly hand: Record<Side, { bone: Bone; along: Vector3; back: Vector3; rest: Quaternion; fingers: SurferHand }>;
  /** The flat foot: its ankle over the sand, the toes' joint ahead of it and over the sand, and the heel behind it, m. */
  readonly ankleHeight: number;
  readonly ballForward: number;
  readonly toeHeight: number;
  readonly heelBack = 0.055;
  readonly thigh: number;
  readonly shank: number;
  readonly upperArm: number;
  readonly foreArm: number;
  /** From the hip joints' middle to the neck's foot at rest, m; between the hip joints. */
  readonly trunk: number;
  readonly hipWidth: number;
  /** From the hip joints' middle down to the lowest skin, sat with the knees up, m. */
  readonly seat: number;

  /** The sitting place in the world. */
  readonly place = new Matrix4();
  private readonly placeTurn = new Quaternion();
  private readonly placeBack = new Matrix4();

  private readonly q = new Quaternion();
  private readonly q2 = new Quaternion();
  private readonly parent = new Quaternion();
  private readonly pelvis = new Quaternion();
  private readonly chest = new Quaternion();
  private readonly gaze = new Quaternion();
  private readonly a = new Vector3();
  private readonly b = new Vector3();
  private readonly c = new Vector3();
  private readonly d = new Vector3();
  private readonly e = new Vector3();
  private readonly pole = new Vector3();

  constructor(private readonly avatar: Object3D, private readonly sex: 'male' | 'female') {
    avatar.updateWorldMatrix(true, true);
    avatar.traverse((object) => { if ((object as Bone).isBone) this.bones.set(object.name, object as Bone); });
    const bone = (name: string) => {
      const found = this.bones.get(name);
      if (!found) throw new Error(`The surfer who sits lacks ${name}`);
      return found;
    };
    const turn = avatar.getWorldQuaternion(new Quaternion()).invert();
    const own = (b: Bone) => turn.clone().multiply(b.getWorldQuaternion(new Quaternion()));
    const at = (name: string) => avatar.worldToLocal(bone(name).getWorldPosition(new Vector3()));
    this.hips = bone(BONES.hips);
    this.spine = BONES.spine.map(bone);
    this.neck = bone(BONES.neck);
    this.head = bone(BONES.head);
    for (const b of [this.hips, ...this.spine, this.neck, this.head]) this.rel.set(b, own(b));
    this.hipsAt = at(BONES.upLeg.left).add(at(BONES.upLeg.right)).multiplyScalar(0.5).sub(at(BONES.hips));
    const joint = (name: string, child: string, hint: Vector3): Joint => ({
      bone: bone(name), axis: bone(child).position.clone().normalize(), length: at(name).distanceTo(at(child)),
      hint: hint.clone().applyQuaternion(own(bone(name)).invert()),
    });
    const both = <T>(of: (side: Side) => T): Record<Side, T> => ({ left: of('left'), right: of('right') });
    const backward = new Vector3(0, 0, -1);
    this.collar = both((side) => ({ bone: bone(BONES.shoulder[side]), rest: bone(BONES.shoulder[side]).quaternion.clone() }));
    this.arm = both((side) => [joint(BONES.arm[side], BONES.foreArm[side], backward), joint(BONES.foreArm[side], BONES.hand[side], backward)]);
    this.leg = both((side) => [joint(BONES.upLeg[side], BONES.leg[side], FORWARD), joint(BONES.leg[side], BONES.foot[side], FORWARD)]);
    this.foot = both((side) => {
      const foot = bone(BONES.foot[side]);
      const toe = bone(BONES.toe[side]);
      return { bone: foot, rest: own(foot), toe, toeRest: toe.quaternion.clone(), before: own(foot).invert(), after: own(toe) };
    });
    this.hand = both((side) => {
      const hand = bone(BONES.hand[side]);
      const wrist = at(BONES.hand[side]);
      const knuckle = (n: number) => at(BONES.fingers[side][n][0]).sub(wrist);
      const along = knuckle(MIDDLE_FINGER).normalize();
      const back = knuckle(1).cross(knuckle(4)).multiplyScalar(side === 'left' ? 1 : -1);
      back.addScaledVector(along, -back.dot(along)).normalize();
      const inverse = own(hand).invert();
      return { bone: hand, along: along.applyQuaternion(inverse), back: back.applyQuaternion(inverse), rest: hand.quaternion.clone(), fingers: new SurferHand(this.bones, side) };
    });
    const ankle = at(BONES.foot.left);
    const toe = at(BONES.toe.left);
    this.ankleHeight = ankle.y;
    this.ballForward = toe.z - ankle.z;
    this.toeHeight = toe.y;
    this.thigh = (this.leg.left[0].length + this.leg.right[0].length) / 2;
    this.shank = (this.leg.left[1].length + this.leg.right[1].length) / 2;
    this.upperArm = this.arm.left[0].length;
    this.foreArm = this.arm.left[1].length;
    const middle = at(BONES.upLeg.left).add(at(BONES.upLeg.right)).multiplyScalar(0.5);
    this.trunk = at(BONES.neck).distanceTo(middle);
    this.hipWidth = at(BONES.upLeg.left).distanceTo(at(BONES.upLeg.right));
    this.seat = SEAT[sex];
  }

  /** The sitting place: where in the world its frame stands. */
  stand(x: number, y: number, z: number, heading: number): void {
    this.heading = heading;
    this.placeTurn.setFromAxisAngle(Y, heading);
    this.place.compose(this.a.set(x, y, z), this.placeTurn, this.b.set(1, 1, 1));
    this.placeBack.copy(this.place).invert();
  }

  /** Which way the sitting place faces, rad. */
  heading = 0;
  private readonly spot = { x: 0, z: 0 };

  /** A place in the world, in the sitting place's frame, seen from above. */
  flat(x: number, z: number): { x: number; z: number } {
    this.a.set(x, 0, z).applyMatrix4(this.placeBack);
    this.spot.x = this.a.x;
    this.spot.z = this.a.z;
    return this.spot;
  }

  /** A turn in the sitting place's frame, in the world. */
  placeQuaternion(turn: Quaternion, out: Quaternion): Quaternion {
    return out.copy(this.placeTurn).multiply(turn);
  }

  /** An object's place and turn in the sitting place's frame. */
  toPlace(object: Object3D, position: Vector3, quaternion: Quaternion): void {
    position.setFromMatrixPosition(object.matrixWorld).applyMatrix4(this.placeBack);
    object.getWorldQuaternion(quaternion).premultiply(this.q.copy(this.placeTurn).invert());
  }

  /** A bone's place in the sitting place's frame. */
  at(name: string, out: Vector3): Vector3 {
    return out.setFromMatrixPosition(this.bones.get(name)!.matrixWorld).applyMatrix4(this.placeBack);
  }

  bone(name: string): Bone {
    return this.bones.get(name)!;
  }

  /** A hand as it is drawn now (by the walk, say), into a target; the elbow's side too. */
  readHand(side: Side, out: HandTarget): HandTarget {
    const { bone, along, back } = this.hand[side];
    this.at(BONES.hand[side], out.at);
    const turn = bone.getWorldQuaternion(this.q).premultiply(this.q2.copy(this.placeTurn).invert());
    handTurn(this.a.copy(along).applyQuaternion(turn), this.b.copy(back).applyQuaternion(turn), out.turn);
    const shoulder = this.at(BONES.arm[side], this.a);
    const line = this.b.subVectors(out.at, shoulder).normalize();
    this.at(BONES.foreArm[side], out.elbow).sub(shoulder);
    out.elbow.addScaledVector(line, -out.elbow.dot(line));
    if (out.elbow.lengthSq() < 1e-8) out.elbow.set(0, 0, -1);
    out.elbow.normalize();
    return out;
  }

  /** The middle between the hip joints as drawn now, and the pelvis's, the chest's and the head's turns (out of the bones), for a pose that goes on from there. */
  readTrunk(hips: Vector3, pelvis: Quaternion, chest: Quaternion, head: Quaternion): void {
    this.at(BONES.upLeg.left, hips).add(this.at(BONES.upLeg.right, this.a)).multiplyScalar(0.5);
    const own = (bone: Bone, out: Quaternion) => out.copy(this.placeTurn).invert().multiply(bone.getWorldQuaternion(this.q)).multiply(this.q2.copy(this.rel.get(bone)!).invert());
    own(this.hips, pelvis);
    own(this.spine[2], chest);
    own(this.head, head);
  }

  /** How the chest is turned, in the sitting place's frame, as last posed. */
  get chestTurn(): Quaternion {
    return this.chest;
  }

  get pelvisTurn(): Quaternion {
    return this.pelvis;
  }

  /** The pelvis's and the chest's turns for a pose, without drawing it. */
  private trunkTurns(pose: SitPose): void {
    this.pelvis.setFromAxisAngle(Y, pose.turn)
      .multiply(this.q.setFromAxisAngle(X, pose.tip))
      .multiply(this.q.setFromAxisAngle(Z, pose.tilt));
  }

  /** Draws the pelvis, the back, the head, the shoulders and the legs. The arms come after (`drawArm`), when their targets are known. */
  draw(pose: SitPose): void {
    this.avatar.updateWorldMatrix(true, false);
    this.trunkTurns(pose);
    this.set(this.hips, this.pelvis);
    this.a.copy(this.hipsAt).applyQuaternion(this.pelvis);
    this.b.copy(pose.hips).sub(this.a).applyMatrix4(this.place);
    this.hips.position.copy(this.hips.parent!.worldToLocal(this.b));
    this.hips.updateMatrixWorld(true);
    // The back bends low down and turns high up (`BACK.spread`, `BACK.turn`).
    for (const [i, bone] of this.spine.entries()) {
      this.chest.copy(this.pelvis)
        .multiply(this.q.setFromAxisAngle(Y, pose.twist * BACK.turn[i]))
        .multiply(this.q.setFromAxisAngle(X, pose.bend * BACK.spread[i]))
        .multiply(this.q.setFromAxisAngle(Z, pose.side * BACK.spread[i]));
      this.set(bone, this.chest);
    }
    this.gaze.setFromAxisAngle(Y, pose.look).multiply(this.q.setFromAxisAngle(X, pose.nod)).multiply(this.q.setFromAxisAngle(Z, pose.cant));
    this.set(this.neck, this.q2.copy(this.chest).slerp(this.gaze, 0.5));
    this.set(this.head, this.gaze);
    for (const side of SIDES) {
      const way = side === 'left' ? 1 : -1;
      const { bone, rest } = this.collar[side];
      // Up: about the chest's forward; forward: about its up. In the chest's frame, over the bone at rest on it.
      bone.quaternion.copy(rest);
      if (pose.shrug[side] !== 0 || pose.round[side] !== 0) {
        bone.updateMatrixWorld(true);
        const turn = this.q.copy(this.placeTurn).multiply(this.chest);
        const world = this.q2.copy(turn).multiply(new Quaternion().setFromAxisAngle(Z, way * pose.shrug[side]))
          .multiply(new Quaternion().setFromAxisAngle(Y, -way * pose.round[side])).multiply(turn.invert());
        world.multiply(bone.getWorldQuaternion(this.parent));
        bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.parent).invert().multiply(world)).normalize();
      }
      bone.updateMatrixWorld(true);
      this.drawLeg(side, pose);
    }
  }

  /** How far a hip is folded, as last drawn, rad: the thigh against the pelvis. */
  fold(side: Side): number {
    const thigh = this.at(BONES.leg[side], this.a).sub(this.at(BONES.upLeg[side], this.b)).normalize();
    return thigh.angleTo(this.c.set(0, -1, 0).applyQuaternion(this.pelvis));
  }

  /** The ankle of a foot as it stands, in the place's frame. */
  ankle(foot: SitFoot, out: Vector3): Vector3 {
    const { ankleHeight: a, ballForward: b, toeHeight: h, heelBack } = this;
    let forward = 0;
    let up = a;
    if (foot.pitch > 0) {
      const c = Math.cos(foot.pitch);
      const s = Math.sin(foot.pitch);
      forward = b - b * c + (a - h) * s;
      up = h + b * s + (a - h) * c;
    } else if (foot.pitch < 0) {
      const c = Math.cos(foot.pitch);
      const s = -Math.sin(foot.pitch);
      forward = -heelBack + heelBack * c - a * s;
      up = heelBack * s + a * c;
    }
    return out.set(foot.x + Math.sin(foot.heading) * forward, foot.ground + up + foot.lift, foot.z + Math.cos(foot.heading) * forward);
  }

  private drawLeg(side: Side, pose: SitPose): void {
    const foot = pose.feet[side];
    const [upper, lower] = this.leg[side];
    const target = this.ankle(foot, this.a).applyMatrix4(this.place);
    const out = foot.heading + (side === 'left' ? 1 : -1) * pose.knees[side];
    // The knee stands ahead of the line from the hip to the ankle, over the way it points; folded with the ankle ahead of the hip, over it too.
    this.pole.set(Math.sin(out), 0.6, Math.cos(out)).applyQuaternion(this.placeTurn).normalize();
    upper.bone.getWorldPosition(this.b);
    solveTwoBone(this.b, upper.length, lower.length, target, this.pole, this.c, this.d);
    this.squareToLine();
    orientBone(upper.bone, upper.axis, upper.hint, this.e.subVectors(this.c, this.b), this.pole);
    orientBone(lower.bone, lower.axis, lower.hint, this.e.subVectors(this.d, this.c), this.pole);
    const { bone, rest, toe, toeRest, before, after } = this.foot[side];
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.parent).invert()).multiply(this.placeTurn)
      .multiply(this.q.setFromAxisAngle(Y, foot.heading)).multiply(this.q.setFromAxisAngle(X, foot.pitch - foot.slope)).multiply(rest);
    // The toes stay flat on the sand while the heel is up.
    if (foot.pitch > 0) toe.quaternion.copy(before).multiply(this.q.setFromAxisAngle(X, -foot.pitch)).multiply(after);
    else toe.quaternion.copy(toeRest);
    bone.updateMatrixWorld(true);
  }

  /**
   * The side the knee or the elbow stands on, square to the limb's line from end to end (`b` to `d`), for the twist of both its bones. A slanting pole will not
   * do: a thigh that points higher than it has it behind, and is drawn half a turn round in its shorts.
   */
  private squareToLine(): void {
    const line = this.e.subVectors(this.d, this.b).normalize();
    this.pole.addScaledVector(line, -this.pole.dot(line)).normalize();
  }

  /** How a foot is turned in the world: its Z along the sole to the toes. */
  footTurn(side: Side): Quaternion {
    const { bone, before } = this.foot[side];
    return bone.getWorldQuaternion(new Quaternion()).multiply(before);
  }

  /** The shoulder joint, in the place's frame. */
  shoulder(side: Side, out: Vector3): Vector3 {
    return this.at(BONES.arm[side], out);
  }

  drawArm(side: Side, target: HandTarget, curl: number, open: number): void {
    const [upper, lower] = this.arm[side];
    const { bone: hand, along, back, rest, fingers } = this.hand[side];
    const wrist = this.a.copy(target.at).applyMatrix4(this.place);
    upper.bone.getWorldPosition(this.b);
    // An arm slows before it is straight: the elbow never snaps, and a hand that asks for more than the arm falls a little short.
    const far = wrist.distanceTo(this.b);
    const [soft, most] = [STRAIGHT.from * (upper.length + lower.length), STRAIGHT.most * (upper.length + lower.length)];
    if (far > soft) wrist.sub(this.b).multiplyScalar((soft + (most - soft) * (1 - Math.exp((soft - far) / (most - soft)))) / far).add(this.b);
    this.pole.copy(target.elbow).applyQuaternion(this.placeTurn).normalize();
    solveTwoBone(this.b, upper.length, lower.length, wrist, this.pole, this.c, this.d);
    this.squareToLine();
    orientBone(upper.bone, upper.axis, upper.hint, this.e.subVectors(this.c, this.b), this.pole);
    const fore = this.e.subVectors(this.d, this.c).normalize();
    orientBone(lower.bone, lower.axis, lower.hint, fore, this.pole);
    // The hand where it should be, then the forearm turned under it by its share.
    const alongWorld = this.c.copy(Z).applyQuaternion(target.turn).applyQuaternion(this.placeTurn);
    const backWorld = this.d.copy(Y).applyQuaternion(target.turn).applyQuaternion(this.placeTurn);
    orientBone(hand, along, back, alongWorld, backWorld);
    const world = hand.getWorldQuaternion(this.q2);
    const off = this.q.copy(rest).invert().multiply(hand.quaternion);
    const own = this.b.copy(lower.axis).applyQuaternion(this.parent.copy(rest).invert());
    const twist = halfTurn(twistAbout(off, own));
    lower.bone.quaternion.multiply(this.parent.setFromAxisAngle(lower.axis, twist * FORE_SHARE));
    lower.bone.updateMatrixWorld(true);
    hand.quaternion.copy(lower.bone.getWorldQuaternion(this.parent).invert().multiply(world)).normalize();
    fingers.fingers(curl, open);
    hand.updateMatrixWorld(true);
  }

  /** The body's middle of weight in the place's frame, with a load of `loadKg` at `load` beside a body of `kg`. */
  weight(out: Vector3, load?: Vector3, loadShare = 0): Vector3 {
    const parts = PARTS[this.sex];
    const p = this.a;
    const q = this.b;
    out.set(0, 0, 0);
    let sum = 0;
    const add = (v: Vector3, share: number) => { out.addScaledVector(v, share); sum += share; };
    this.at(BONES.upLeg.left, p).add(this.at(BONES.upLeg.right, q)).multiplyScalar(0.5);
    add(p.lerp(this.at(BONES.neck, q), TRUNK_AT), parts.trunk);
    // The skull's middle stands about a tenth of a metre over the head's joint.
    add(this.at(BONES.head, p).add(q.set(0, 0.09, 0.02).applyQuaternion(this.gaze)), parts.head);
    for (const side of SIDES) {
      const along = (from: string, to: string, [share, at]: readonly [number, number]) => add(this.at(from, p).lerp(this.at(to, q), at), share);
      along(BONES.arm[side], BONES.foreArm[side], parts.arm);
      along(BONES.foreArm[side], BONES.hand[side], parts.fore);
      add(this.at(BONES.fingers[side][MIDDLE_FINGER][0], p), parts.hand);
      along(BONES.upLeg[side], BONES.leg[side], parts.thigh);
      along(BONES.leg[side], BONES.foot[side], parts.shank);
      add(this.at(BONES.foot[side], p).lerp(this.at(BONES.toe[side], q), 0.5), parts.foot);
    }
    if (load) add(load, loadShare);
    return out.divideScalar(sum);
  }

  /** Every bone this draws. */
  get drawn(): Bone[] {
    return [...this.bones.values()];
  }

  /** Turns a bone as it stands at rest by `turn`, in the place's frame. */
  private set(bone: Bone, turn: Quaternion): void {
    this.q.copy(this.placeTurn).multiply(turn).multiply(this.rel.get(bone)!);
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.parent).invert().multiply(this.q)).normalize();
    bone.updateMatrixWorld(true);
  }
}
