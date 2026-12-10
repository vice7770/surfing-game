/**
 * 3.9q 1c (the coordinator's amendment 1, REGISTRATION.md): the body tap's skeleton and its measures, shared by
 * `sline-probe.ts` (`BODY=on`) and `body-control.ts` (the still-frame control). Read only.
 *
 * The skeleton is surfer1's GLB, read by `readGlbSkeleton` (the skin's joints and their rest transforms: the bones
 * `SkinnedSurfer` poses when the page loads `surfer1`). The gauge is built on it at rest, before any pose, then the drawer
 * the page uses (`PosedBody`, at its defaults, as `SkinnedSurfer` builds it). The measures, in the board's frame (x across,
 * y the deck's normal, z the nose): the stance gauge's (`measureJoints` through `gauge.measure`, `measureHands` on
 * `gauge.joints()`) and each wrist from its shoulder.
 */
import { Quaternion, Vector3 } from 'three';
import type { StanceName } from '../../../../src/physics/riderPosture';
import { readGlbSkeleton } from '../../../../src/scene/rig/glbSkeleton';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { PosedBody } from '../../../../src/scene/rig/posedBody';
import type { RiderVisualState } from '../../../../src/scene/rig/riderVisualState';
import { StanceGauge, measureHands } from '../../../../src/scene/rig/stanceGauge';

/** surfer1's standing height, m (`public/assets/surfers/surfers.json`). */
export const SURFER1_HEIGHT = 1.654;

export interface BodyRig { gauge: StanceGauge; body: PosedBody; headLength: number }

/**
 * A fresh skeleton, its gauge (at rest) and its drawer. The head length: the standing height less the rest height of the
 * head joint (the skull's base) above the lower rest toe joint (the soles' stand-in); the model has no head-top joint.
 */
export function bodyRig(bytes: ArrayBuffer): BodyRig {
  const { bones } = readGlbSkeleton(bytes);
  const gauge = new StanceGauge(bones);
  const head = bones.get(BONES.head)!.getWorldPosition(new Vector3());
  const toe = Math.min(bones.get(BONES.toe.left)!.getWorldPosition(new Vector3()).y, bones.get(BONES.toe.right)!.getWorldPosition(new Vector3()).y);
  return { gauge, body: new PosedBody(bones), headLength: SURFER1_HEIGHT - (head.y - toe) };
}

const r = (x: number, n: number): number | null => (Number.isFinite(x) ? Number(x.toFixed(n)) : null);
const DEG = 180 / Math.PI;
const UP = new Vector3(0, 1, 0);

/**
 * 3.9q, the coordinator's amendment 2 to 1c (REGISTRATION.md 2.2): the plane square to the board's horizontal heading, a
 * camera straight behind. `h` the nose's direction on the level, `l` the level unit square to it on the toes' side, `a`
 * the board's axis toward the toes' rail (world).
 */
export interface BehindFrame { h: Vector3; l: Vector3; a: Vector3 }
export function behindFrame(q: Quaternion, stance: StanceName): BehindFrame {
  const h = new Vector3(0, 0, 1).applyQuaternion(q);
  h.y = 0;
  h.normalize();
  const a = new Vector3(stance === 'regular' ? -1 : 1, 0, 0).applyQuaternion(q);
  const l = new Vector3().crossVectors(UP, h).normalize();
  if (l.dot(a) < 0) l.negate();
  return { h, l, a };
}
/** A line's angle from the world's vertical in the plane behind, deg, + toward the toes. */
export function behindLean(v: Vector3, f: BehindFrame): number { return Math.atan2(v.dot(f.l), v.dot(UP)) * DEG; }
/** A line's angle from the world's vertical in the vertical plane holding the heading, deg, + toward the nose. */
export function foreAft(v: Vector3, f: BehindFrame): number { return Math.atan2(v.dot(f.h), v.dot(UP)) * DEG; }
/** The board's line across from the world's horizontal in the plane behind, deg, + the toes' rail down. */
export function behindRoll(f: BehindFrame): number { return Math.atan2(-f.a.dot(UP), f.a.dot(f.l)) * DEG; }
const inv = new Quaternion();
const tmp = new Vector3();

/** Amendment 2 (2.2): the body lean, the trunk lean, the board's roll and the body line's fore-aft angle, deg. */
function behind(joints: ReturnType<StanceGauge['joints']>, state: RiderVisualState, stance: StanceName): Record<string, number | null> {
  const f = behindFrame(state.boardQuaternion, stance);
  const feet = new Vector3().add(joints.ankle.left).add(joints.ankle.right).add(joints.toe.left).add(joints.toe.right).multiplyScalar(0.25);
  const shoulders = joints.shoulder.left.clone().add(joints.shoulder.right).multiplyScalar(0.5);
  const hips = joints.hip.left.clone().add(joints.hip.right).multiplyScalar(0.5);
  const body = shoulders.clone().sub(feet);
  return { bL: r(behindLean(body, f), 3), tL: r(behindLean(shoulders.clone().sub(hips), f), 3), bR: r(behindRoll(f), 3), bF: r(foreAft(body, f), 3) };
}

/** The drawn body's measures as posed now on `state`'s board. */
export function bodyMeasures(rig: BodyRig, state: RiderVisualState, stance: StanceName): Record<string, unknown> {
  const a = rig.gauge.measure(state, stance);
  const joints = rig.gauge.joints();
  const hands = measureHands(joints, state, stance);
  inv.copy(state.boardQuaternion).invert();
  const local = (p: Vector3) => { tmp.copy(p).sub(state.boardPosition).applyQuaternion(inv); return [r(tmp.x, 4), r(tmp.y, 4), r(tmp.z, 4)]; };
  const from = (p: Vector3, o: Vector3) => { tmp.copy(p).sub(o).applyQuaternion(inv); return [r(tmp.x, 4), r(tmp.y, 4), r(tmp.z, 4)]; };
  return {
    kF: r(180 - a.kneeFront, 3), kR: r(180 - a.kneeRear, 3), hD: r(a.hipsDeck, 4), hDh: r(a.hipsDeck / rig.headLength, 4),
    tF: r(a.trunkFlexion, 3), tP: r(a.trunkPitch, 3), tT: r(a.trunkTilt, 3), lean: r(a.lean, 3),
    cT: r(a.chestTwist, 3), hT: r(a.hipTwist, 3), tw: r(a.chestTwist - a.hipTwist, 3), hY: r(a.headYaw, 3), hP: r(a.headPitch, 3),
    lA: r(a.leadArm, 3), tA: r(a.trailArm, 3), lE: r(a.leadElbow, 3), tE: r(a.trailElbow, 3), sD: r(a.shoulderDrop, 3),
    hands: Object.fromEntries(Object.entries(hands).map(([k, x]) => [k, r(x as number, 4)])),
    wL: from(joints.wrist.left, joints.shoulder.left), wR: from(joints.wrist.right, joints.shoulder.right),
    xL: local(joints.wrist.left), xR: local(joints.wrist.right), xH: local(joints.hips), xN: local(joints.neck), xHd: local(joints.head),
    ...behind(joints, state, stance),
  };
}
