import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import type { SurfaceGrid } from '../WaterSurface';

/**
 * The water's own white under the live pieces of foam (part 5 of the foam engine). Between two pieces one sees the water, and
 * there it is as full of air as the foam on it: where the fronts carry loose foam, the water is fresh whitewater, by its own
 * look and light.
 *
 * It comes from the rows of `foamFront` (`FoamBirths.front`), which the page has as numbers, and goes into the foam and the air
 * the water uploads anyway (`WaterSurface.foamTone`). So nothing is read back from the card, the water's program is the same
 * with the engine on and off, and it takes no texture: on the Canyon that program holds 17 already, one over the sixteen.
 */
export const FOAM_UNDER = {
  /** Loose foam on the water, m, from which it begins to be white under it, and is white whole (P). */
  depth: [0.01, 0.05] as const,
  /** Behind the crest the foam falls by e in so many s, and is gone after the second (LAWS, "wake"). */
  wake: [0.45, 1.1] as const,
  /** The mean of the law's lens over its length, over its top (`foamMotion`'s `LENS`). */
  lens: 0.66,
} as const;

const smooth = (from: number, to: number, v: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };

export class FoamUnder {
  private deep = new Float32Array(0);
  /** The nodes some front reaches, so the rest is never looked at. */
  private readonly touched: number[] = [];

  /**
   * Whiten `surface` (height, foam) and `air` (air, plume depth), two numbers a node of `grid`, under `count` rows of `front`.
   * The rows stand where their crests were `lag` s ago: they are carried on at their own pace. It never takes white away.
   */
  write(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, front: Float32Array, count: number, lag = 0): void {
    const { nx, nz, spacing, xMin, zMin } = grid;
    if (this.deep.length !== nx * nz) this.deep = new Float32Array(nx * nz);
    const { deep, touched } = this;
    const U = FOAM_UNDER;
    for (let row = 0; row < count; row += 1) {
      const o = row * FOAM_FRONT_STRIDE;
      const thick = front[o + R.thick];
      const long = front[o + R.length];
      if (!(thick > 0) || !(long > 0) || front[o + R.foam] < 1e-3) continue;
      const nX = front[o + R.normalX];
      const nZ = front[o + R.normalZ];
      const pace = Math.max(1, front[o + R.pace]);
      const x = front[o + R.x] + nX * pace * lag;
      const z = front[o + R.z] + nZ * pace * lag;
      // Neighbours share the metre between them. Narrower than a node's own metre a front would slip between two nodes.
      const wide = Math.max(front[o + R.width], spacing);
      const back = U.wake[1] * pace;
      // Its strip, from behind the crest to its toe, and the nodes round that.
      const xs = [x - nX * back, x + nX * long];
      const zs = [z - nZ * back, z + nZ * long];
      const [sx, sz] = [Math.abs(nZ) * wide, Math.abs(nX) * wide];
      const i0 = Math.max(0, Math.ceil((Math.min(...xs) - sx - xMin) / spacing));
      const i1 = Math.min(nx - 1, Math.floor((Math.max(...xs) + sx - xMin) / spacing));
      const j0 = Math.max(0, Math.ceil((Math.min(...zs) - sz - zMin) / spacing));
      const j1 = Math.min(nz - 1, Math.floor((Math.max(...zs) + sz - zMin) / spacing));
      for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) {
        const dx = xMin + i * spacing - x;
        const dz = zMin + j * spacing - z;
        const beside = 1 - Math.abs(dx * nZ - dz * nX) / wide;
        const ahead = dx * nX + dz * nZ;
        if (beside <= 0 || ahead >= long || ahead <= -back) continue;
        const lies = ahead >= 0 ? (1 - ahead / long) ** 0.75 : Math.exp(ahead / (pace * U.wake[0])) * smooth(-back, -0.6 * back, ahead);
        const n = j * nx + i;
        if (deep[n] === 0) touched.push(n);
        deep[n] += (beside * lies * thick) / U.lens;
      }
    }
    for (const n of touched) {
      const white = smooth(U.depth[0], U.depth[1], deep[n]);
      deep[n] = 0;
      if (white > surface[2 * n + 1]) surface[2 * n + 1] = white;
      if (white > air[2 * n]) air[2 * n] = white;
    }
    touched.length = 0;
  }
}
