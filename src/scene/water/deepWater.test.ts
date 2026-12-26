import { describe, expect, it } from 'vitest';
import { sampleSurfaceBed } from '../WaterSurface';
import { sampleCubicHeight } from './cubicSurface';
import { DEEP_LEAST, deepCoarseRows, deepEverywhere, deepPatchRows } from './deepWater';

const NX = 24;
const NZ = 40;
const grid = { xMin: -10, zMin: -30, spacing: 1, nx: NX, nz: NZ };
const water = (height: (i: number, j: number) => number) => {
  const data = new Float32Array(2 * NX * NZ);
  for (let j = 0; j < NZ; j += 1) for (let i = 0; i < NX; i += 1) data[2 * (j * NX + i)] = height(i, j);
  return data;
};
/** A beach: 6 m deep offshore, dry at the last rows. */
const beach = (bank?: number) => {
  const bed = new Float32Array(NX * NZ);
  for (let j = 0; j < NZ; j += 1) for (let i = 0; i < NX; i += 1) bed[j * NX + i] = bank === j && i === 7 ? -0.2 : -6 + 0.18 * j;
  return bed;
};

describe('the deep rows of the ride\'s water', () => {
  it('end before the first row of cells that touches water no deeper than the wash reaches', () => {
    const bed = beach();
    const rows = deepCoarseRows(water(() => 0), bed, NX, NZ);
    expect(-bed[rows * NX]).toBeGreaterThan(DEEP_LEAST);
    expect(-bed[(rows + 1) * NX]).toBeLessThanOrEqual(DEEP_LEAST);
  });

  it('end early at a bank or a trough offshore, on either side of its node', () => {
    expect(deepCoarseRows(water(() => 0), beach(12), NX, NZ)).toBe(11);
    expect(deepCoarseRows(water((i, j) => (i === 3 && j === 9 ? -5 : 0)), beach(), NX, NZ)).toBe(8);
    expect(deepCoarseRows(water(() => 0), beach(0), NX, NZ)).toBe(0);
  });

  it('take no patch row whose cubic surface comes nearer the bed than that anywhere', () => {
    const rect = { x0: -8, z0: -28, x1: 8, z1: 6 };
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let round = 0; round < 40; round += 1) {
      const tall = 3 * random();
      const heights = water(() => tall * (random() - 0.5));
      const bed = beach();
      const rows = deepPatchRows(heights, bed, grid, rect, 68);
      let least = Infinity;
      for (let row = 0; row < rows; row += 1) {
        for (let u = 0; u < 32; u += 1) {
          const x = rect.x0 + (u + random()) / 2;
          const z = rect.z0 + (row + random()) / 2;
          least = Math.min(least, sampleCubicHeight(heights, grid, x, z) - sampleSurfaceBed(bed, grid, x, z));
        }
      }
      expect(least).toBeGreaterThan(DEEP_LEAST);
    }
    expect(deepPatchRows(water(() => 0), beach(), grid, rect, 68)).toBeGreaterThan(40);
  });

  it('say of a place whether all its water is deeper than asked, on the cubic surface, and never of one past the grid', () => {
    const rect = { x0: -5.2, z0: -26, x1: 9.4, z1: -9.5 };
    const swell = water((i, j) => 0.6 * Math.sin(i + 0.7 * j));
    const bed = beach();
    const least = (heights: Float32Array) => {
      let shallowest = Infinity;
      for (let z = rect.z0; z <= rect.z1; z += 0.1) for (let x = rect.x0; x <= rect.x1; x += 0.1) shallowest = Math.min(shallowest, sampleCubicHeight(heights, grid, x, z) - sampleSurfaceBed(bed, grid, x, z));
      return shallowest;
    };
    for (const deep of [0.5, 1, 1.5, 2, 2.5]) if (deepEverywhere(swell, bed, grid, rect, deep)) expect(least(swell)).toBeGreaterThan(deep);
    expect(deepEverywhere(swell, bed, grid, rect, 0.5)).toBe(true);
    expect(deepEverywhere(swell, bed, grid, rect, 2.5)).toBe(false);
    for (const past of [{ x0: -10.5 }, { x1: 14 }, { z0: -31 }, { z1: 12 }]) expect(deepEverywhere(water(() => 50), bed, grid, { ...rect, ...past }, 0.5)).toBe(false);
  });
});
