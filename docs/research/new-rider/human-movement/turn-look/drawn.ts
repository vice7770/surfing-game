/** A stored ride (`ride.ts`) played through the page's own drawing (`RiderMotion`, `PosedBody`) on a surfer's real skeleton, and what two readers measured on stills of real turns, measured on the drawn bones after the last step. */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3, type Bone } from 'three';
import { readGlbSkeleton } from '../../../../../src/scene/rig/glbSkeleton';
import { BONES, type Side } from '../../../../../src/scene/rig/humanoidBones';
import { PosedBody } from '../../../../../src/scene/rig/posedBody';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { POINT, createRiderVisualState, type RiderVisualState } from '../../../../../src/scene/rig/riderVisualState';
import { RIG_SWITCHES, type RigSwitches } from '../../../../../src/scene/rig/stanceBlend';
import { COLUMNS, at, level, play, ready, type Taped } from './frames';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI, UP = new Vector3(0, 1, 0), SIDES = ['left', 'right'] as const;
/** The rig's switches at the owner's address (`PhysicalMode`). */
export const OWNERS: RigSwitches = { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: 'clips', backShape: 'human', fallUp: 'on', fallBody: 'muscles', fallStart: 'slow', turnOver: 'together', duckDrawn: 'trail' };
export function setSwitches(more: RigSwitches = {}): void {
  for (const key of Object.keys(RIG_SWITCHES)) delete RIG_SWITCHES[key as keyof RigSwitches];
  Object.assign(RIG_SWITCHES, OWNERS, more);
}
const files = new Map<string, Buffer>();
export function bonesOf(body: string): Map<string, Bone> {
  const file = `public/assets/surfers/new/${body}.glb`;
  if (!files.has(file)) files.set(file, readFileSync(file));
  const b = files.get(file)!;
  return readGlbSkeleton(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer).bones;
}

/** The joints kept for a picture, in the world. */
export interface Joints { hips: Vector3; spine: Vector3; chest: Vector3; neck: Vector3; head: Vector3; crown: Vector3; feet: Vector3; shoulder: Record<Side, Vector3>; elbow: Record<Side, Vector3>; wrist: Record<Side, Vector3>; knuckle: Record<Side, Vector3>; tip: Record<Side, Vector3>; hip: Record<Side, Vector3>; knee: Record<Side, Vector3>; ankle: Record<Side, Vector3>; toe: Record<Side, Vector3> }
/** One picture's numbers. Angles in degrees from upright in the plane across the board's nose, + toward its left (+ steer), and `in` toward the inside of the turn once the way is known. */
export interface Row {
  t: number; phase: string; steer: number;
  /** The middle between the feet to the hips' middle, to the top of the head; the hips' middle to the base of the neck. */
  hips: number; head: number; trunk: number;
  /** The same trunk toward the nose, and its whole angle from upright. */
  trunkNose: number; trunkAll: number; headAll: number;
  /** The water's slant under the board, the same sign (+: its upright leans to the left, so it rises to the right). */
  water: number;
  /** Square to the water, m: the lowest place of each hand (left, right), the hips' middle, the crown. */
  hands: [number, number]; hipWater: number; crownWater: number;
  /** 180 is straight: left, right. */
  knees: [number, number];
  /** The board's roll, and the ride's own body (feet to its middle), the same sign. */
  roll: number; ride: number;
  /** The same head line, hip line and trunk as a camera would show them that looks 30 degrees past the board's way, to either side (the readers' cameras were along it "within about 30"). */
  seen: { head: [number, number]; hips: [number, number]; trunk: [number, number] };
  reserve: number; speed: number; through: number; load: number; pull: number; lift: number;
}
const angleOf = (d: Vector3, left: Vector3): number => Math.atan2(d.dot(left), d.y) * DEG;

export class Drawing {
  readonly bones: Map<string, Bone>;
  readonly body: PosedBody;
  readonly state: RiderVisualState = createRiderVisualState();
  readonly motion = new RiderMotion();
  private readonly own: Map<number, Any>;
  readonly left = new Vector3();
  readonly nose = new Vector3();
  constructor(readonly ride: Taped, readonly surfer = 'surfer1') {
    this.bones = bonesOf(surfer);
    this.body = new PosedBody(this.bones);
    this.own = new Map(ride.own);
    ready(this.state, ride.address);
  }
  /** Frame `i` drawn; every frame in order. */
  step(i: number): void {
    play(this.state, this.motion, this.ride, i, this.own);
    this.body.update(this.state);
    this.bones.get(BONES.hips)!.updateWorldMatrix(true, true);
    this.nose.set(0, 0, 1).applyQuaternion(this.state.boardQuaternion).setY(0).normalize();
    this.left.crossVectors(UP, this.nose).normalize();
  }
  joints(): Joints {
    const w = (name: string): Vector3 => this.bones.get(name)!.getWorldPosition(new Vector3());
    const both = (names: Record<Side, string>): Record<Side, Vector3> => ({ left: w(names.left), right: w(names.right) });
    const ankle = both(BONES.foot), toe = both(BONES.toe), hip = both(BONES.upLeg), head = w(BONES.head);
    const up = new Vector3(0, 1, 0).applyQuaternion(this.bones.get(BONES.head)!.getWorldQuaternion(new Quaternion()));
    const tip = (side: Side): Vector3 => { const a = w(BONES.fingers[side][2][1]), b = w(BONES.fingers[side][2][2]); return b.clone().addScaledVector(b.clone().sub(a).normalize(), 0.025); };
    return { hips: hip.left.clone().add(hip.right).multiplyScalar(0.5), spine: w(BONES.spine[0]), chest: w(BONES.spine[2]), neck: w(BONES.neck), head, crown: head.clone().addScaledVector(up, 0.21), feet: ankle.left.clone().add(ankle.right).add(toe.left).add(toe.right).multiplyScalar(0.25),
      shoulder: both(BONES.arm), elbow: both(BONES.foreArm), wrist: both(BONES.hand), knuckle: { left: w(BONES.fingers.left[2][0]), right: w(BONES.fingers.right[2][0]) }, tip: { left: tip('left'), right: tip('right') }, hip, knee: both(BONES.leg), ankle, toe };
  }
  measure(i: number, j = this.joints()): Row {
    const { ride, left, nose, state } = this, f = ride.rows.subarray(i * COLUMNS.length, (i + 1) * COLUMNS.length), water = (p: Vector3): number => level(ride, i, p.x, p.z);
    // The plane through the water about the feet's middle, 0.9 m to each side.
    const side = (d: Vector3): number => (water(j.feet.clone().addScaledVector(d, 0.9)) - water(j.feet.clone().addScaledVector(d, -0.9))) / 1.8;
    const a = side(left), b = side(nose), flat = 1 / Math.sqrt(1 + a * a + b * b), off = (p: Vector3): number => (p.y - water(p)) * flat;
    const knee = (s: Side): number => j.hip[s].clone().sub(j.knee[s]).angleTo(j.ankle[s].clone().sub(j.knee[s])) * DEG;
    const trunk = j.neck.clone().sub(j.hips), headLine = j.crown.clone().sub(j.feet), p = state.points, feet = p[POINT.leftFoot].clone().add(p[POINT.rightFoot]).multiplyScalar(0.5), ride3 = new Vector3(f[at.bx], f[at.by], f[at.bz]).sub(feet);
    const across = new Vector3(1, 0, 0).applyQuaternion(state.boardQuaternion);
    const turned = [-30, 30].map((by) => left.clone().applyAxisAngle(UP, by / DEG)), seen = (d: Vector3): [number, number] => [angleOf(d, turned[0]), angleOf(d, turned[1])];
    const low = (s: Side): number => Math.min(off(j.wrist[s]), off(j.knuckle[s]), off(j.tip[s]));
    return {
      t: f[at.t] - ride.stand!, phase: state.phase, steer: f[at.steer], hips: angleOf(j.hips.clone().sub(j.feet), left), head: angleOf(headLine, left), trunk: angleOf(trunk, left), trunkNose: angleOf(trunk, nose), trunkAll: trunk.angleTo(UP) * DEG, headAll: headLine.angleTo(UP) * DEG,
      water: -Math.atan(a) * DEG, hands: [low('left'), low('right')], hipWater: off(j.hips), crownWater: off(j.crown), knees: [knee('left'), knee('right')], roll: -Math.asin(Math.max(-1, Math.min(1, across.y))) * DEG, ride: angleOf(ride3, left),
      seen: { head: seen(headLine), hips: seen(j.hips.clone().sub(j.feet)), trunk: seen(trunk) },
      reserve: f[at.reserve], speed: f[at.speed], through: f[at.through], load: f[at.load], pull: (f[at.wy] * f[at.speed]) / 9.81, lift: j.hips.y - j.feet.y,
    };
  }
}
export { SIDES, DEG };
