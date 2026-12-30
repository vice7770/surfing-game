import { type Object3D, Quaternion, Vector3 } from 'three';
import { solveTwoBone } from './twoBoneIk';

/**
 * A foot up to `from` m off its place is left where the smoothing of the bones has it, one `whole` off is put back whole; from `lets` on less and less, at `gone` no more: that body is off its board. Once it has fallen, what
 * the feet were moved by goes out at `rate` a second.
 */
export const HELD = { from: 0.015, whole: 0.05, lets: 0.2, gone: 0.4, rate: 25 } as const;

/** A leg's bones, and where its ankle and its foot belong: on the deck, as the rig solved them. */
export interface HeldLeg { up: Object3D; leg: Object3D; foot: Object3D; ankle: Vector3; turn: Quaternion }

const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
const world = new Quaternion();
const parent = new Quaternion();
const by = new Quaternion();
const was = new Vector3();
const now = new Vector3();
const hip = new Vector3();
const pole = new Vector3();
const knee = new Vector3();
const end = new Vector3();
const shift = new Vector3();
const sole = new Quaternion();
const goals = [new Vector3(), new Vector3()];

/** Turns a bone so that what pointed along `from` points along `to`, in the world. */
function aim(bone: Object3D, from: Vector3, to: Vector3): void {
  bone.getWorldQuaternion(world).premultiply(by.setFromUnitVectors(from.normalize(), to.normalize()));
  setTurn(bone, world);
}

function setTurn(bone: Object3D, turn: Quaternion): void {
  bone.parent!.getWorldQuaternion(parent).invert();
  bone.quaternion.copy(parent.multiply(turn));
  bone.updateMatrixWorld(true);
}

/** The feet moved by `ways`, in the world, their soles turned to the deck by `flat`: the whole body goes by the half of both, and each leg closes the rest, its knee where it was drawn. */
export function moveFeet(hips: Object3D, legs: readonly [HeldLeg, HeldLeg], upper: number, lower: number, ways: readonly [Vector3, Vector3], flat = 0): void {
  hips.updateWorldMatrix(true, true);
  legs.forEach(({ foot }, i) => foot.getWorldPosition(goals[i]).add(ways[i]));
  hips.getWorldPosition(shift).addScaledVector(ways[0], 0.5).addScaledVector(ways[1], 0.5);
  hips.position.copy(hips.parent ? hips.parent.worldToLocal(shift) : shift);
  hips.updateWorldMatrix(false, true);
  legs.forEach(({ up, leg, foot, turn }, i) => {
    foot.getWorldQuaternion(sole).slerp(turn, flat);
    up.getWorldPosition(hip);
    leg.getWorldPosition(was);
    pole.subVectors(was, hip);
    solveTwoBone(hip, upper, lower, goals[i], pole, knee, end);
    aim(up, was.sub(hip), now.subVectors(knee, hip));
    leg.getWorldPosition(knee);
    aim(leg, foot.getWorldPosition(was).sub(knee), now.subVectors(end, knee));
    setTurn(foot, sole);
  });
}

/**
 * **The feet stay on the deck.** A body flung about over a board without weight on it (0.65 s after the top of a ride straight up the wave) is a jump to `BodyInertia`: it draws the hips and the legs on along their old way,
 * and both feet went 9 cm off their places with them. Here they are put back (`moveFeet`); `ways`: by how much each was; `flat`: their soles too. How much of it was done, 0 to 1.
 */
export function holdFeet(hips: Object3D, legs: readonly [HeldLeg, HeldLeg], upper: number, lower: number, ways: readonly [Vector3, Vector3], flat = true): number {
  hips.updateWorldMatrix(true, true);
  legs.forEach(({ foot, ankle }, i) => ways[i].copy(ankle).sub(foot.getWorldPosition(was)));
  const off = Math.max(ways[0].length(), ways[1].length());
  const share = smooth((off - HELD.from) / (HELD.whole - HELD.from)) * (1 - smooth((off - HELD.lets) / (HELD.gone - HELD.lets)));
  for (const way of ways) way.multiplyScalar(share);
  if (share > 0) moveFeet(hips, legs, upper, lower, ways, flat ? share : 0);
  return share;
}
