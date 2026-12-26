import { Vector3 } from 'three';
import { createWaterSample } from '../../../../src/physics/SurfWater';

type Any = any;
const w = createWaterSample();
/** How fast the water itself turns about the axis across the waves at a place, rad/s (half its vorticity there, over 0.6 m; the way a wave rolls over is positive): undefined where it isn't water on all four sides. */
export function waterTurn(water: Any, x: number, y: number, z: number, d = 0.3): number | undefined {
  const at = (dy: number, dz: number, up: boolean): number | undefined => { water.sampleAt(x, y + dy, z + dz, w); return w.wet && y + dy < w.surfaceY ? (up ? w.flowY : w.flowZ) : undefined; };
  // Near the surface the upper point comes down into the water.
  water.sampleAt(x, y, z, w); const top = Math.min(d, w.surfaceY - y - 0.02); if (!w.wet || top < -0.6 * d) return undefined;
  const a = at(top, 0, false), b = at(-d, 0, false), c = at(Math.min(0, top), d, true), e = at(Math.min(0, top), -d, true);
  return a === undefined || b === undefined || c === undefined || e === undefined ? undefined : ((a - b) / (top + d) - (c - e) / (2 * d)) / 2;
}
/** The trunk's lean in the plane across which waves roll, rad: 0 upright, forward (shoreward) positive. */
export const lean = (hips: Vector3, chest: Vector3): number => Math.atan2(chest.z - hips.z, chest.y - hips.y);
export const turned = (from: number, to: number): number => { let d = to - from; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const D = 180 / Math.PI;
/** The hip joint's bend from the points, degrees (0: straight): a leg's point is the middle between the hip and the foot, so its distance tells the knee. */
export function hipBend(trunk: Vector3, leg: Vector3): number {
  const thigh = 0.43, shin = 0.44, d = Math.min(0.999 * (thigh + shin), Math.max(0.1, 2 * leg.length())), knee = Math.acos((thigh * thigh + d * d - shin * shin) / (2 * thigh * d));
  return (Math.PI - trunk.angleTo(leg) + knee) * D;
}
/** A hand and a foot in the trunk's own frame, m, from the points (each the middle of its limb): left, up the spine, front; the left ones first. The trunk's sides are those of its limbs. */
export function limbEnds(P: (i: number) => Vector3): Vector3[] {
  const up = P(1).clone().sub(P(0)).normalize(), left = P(3).clone().sub(P(4)).add(P(5)).sub(P(6)); left.addScaledVector(up, -left.dot(up)).normalize();
  const front = left.clone().cross(up);
  return [3, 4, 5, 6].map((i) => { const from = i < 5 ? 1 : 0, end = P(i).clone().sub(P(from)).multiplyScalar(2); return new Vector3(end.dot(left), end.dot(up), end.dot(front)); });
}
