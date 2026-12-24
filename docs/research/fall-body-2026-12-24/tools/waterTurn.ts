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
