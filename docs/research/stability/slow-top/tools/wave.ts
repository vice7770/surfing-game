/** Where the white begins on a recorded wave, and the wave's line across the shore at one place. */
import type { SurfWater } from '../../../../../src/physics/SurfWater';
import { createWaterSample } from '../../../../../src/physics/SurfWater';

const s = createWaterSample();
/** From this breaking strength on the water counts as white: `BORE` in `PhysicalSurfWater`, where the flow under the surface becomes the broken water's. */
export const WHITE = 0.3;
export interface Line { crestZ: number; crestY: number; troughY: number; white: number; whiteZ: number; steep: number; steepZ: number }
/** The crest within `reach` m of the z `near` at x: its place and height, the lowest water within 12 m in front of it, the strongest breaking from 1 m behind it to the trough, the steepest slope (deg). */
export function lineAt(water: SurfWater, x: number, near: number, reach = 6): Line {
  let crestZ = near, crestY = -Infinity;
  for (let z = near - reach; z <= near + reach; z += 0.25) { const y = water.surfaceAt(x, z); if (y > crestY) { crestY = y; crestZ = z; } }
  let troughY = crestY, white = 0, whiteZ = crestZ, steep = 0, steepZ = crestZ;
  for (let z = crestZ - 1; z <= crestZ + 12; z += 0.25) {
    const y = water.surfaceAt(x, z), b = water.sampleAt(x, y, z, s).breaking;
    if (z >= crestZ && y < troughY) troughY = y;
    if (b > white) { white = b; whiteZ = z; }
    const slope = (Math.atan((water.surfaceAt(x, z - 0.1) - water.surfaceAt(x, z + 0.1)) / 0.2) * 180) / Math.PI;
    if (slope > steep) { steep = slope; steepZ = z; }
  }
  return { crestZ, crestY, troughY, white, whiteZ, steep, steepZ };
}

/** The white's edge along the wave in a recorded step's window: the first place, coming from the side the surfer rides to (-x), whose front is white, and the crest's z there. NaN when the window holds none. */
export function edgeOf(sim: { solver: unknown }, water: SurfWater, f: { c0: number; r0: number; w: number; n: number }): { x: number; z: number } {
  const { xCenters: xs, zCenters: zs } = sim.solver as { xCenters: number[]; zCenters: number[] }, x0 = xs[f.c0 + 5], x1 = xs[f.c0 + f.w - 6], z0 = zs[f.r0 + 8], z1 = zs[f.r0 + f.n - 14];
  let near = z0, best = -Infinity;
  for (let z = z0 + 12; z <= z1 - 14; z += 0.5) { const y = water.surfaceAt(x0, z); if (y > best) { best = y; near = z; } }
  let from = near;
  for (let x = x0; x <= x1; x += 1) {
    let l = lineAt(water, x, from); from = l.crestZ;
    if (l.white <= WHITE) continue;
    for (let k = 1; k <= 10; k += 1) { const m = lineAt(water, x - 0.1 * k, from); if (m.white <= WHITE) return { x: x - 0.1 * (k - 1), z: l.crestZ }; l = m; }
    return { x: x - 1, z: l.crestZ };
  }
  return { x: Number.NaN, z: from };
}
