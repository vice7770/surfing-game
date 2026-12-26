/** Dev only: the water round a surfer for the film's cameras (`src/dev/surfCamera.ts`): `[t, x0, z0]`, then heights, cm, and white, percent, a metre apart, row by row in z. */
import type { SurfZoneRunner } from '../../src/wave/SurfZoneRunner';

export const NX = 66, NZ = 60;
export function waterRound(runner: SurfZoneRunner, row: number[]): { at: number[]; h: number[]; w: number[] } {
  const x0 = Math.round(row[2]) - 44, z0 = Math.round(row[4]) - 24, h: number[] = [], w: number[] = [], solver = runner.simulation.solver as any, { water } = runner as any;
  water.withSurfaceNodeCache(() => { for (let k = 0; k < NZ; k += 1) for (let i = 0; i < NX; i += 1) {
    const x = x0 + i, z = z0 + k, c = Math.min(solver.nx - 1, Math.max(0, Math.round((x - solver.xCenters[0]) / solver.dx)));
    h.push(Math.round(water.surfaceAt(x, z) * 100)); w.push(Math.round(100 * Math.min(1, solver.breakingStrength[solver.rowBelow(z) * solver.nx + c])));
  } });
  return { at: [row[0], x0, z0], h, w };
}
