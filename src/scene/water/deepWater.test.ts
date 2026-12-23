import { describe, expect, it } from 'vitest';
import { DEEP_LEAST, deepCoarseRows } from './deepWater';

const NX = 24;
const NZ = 40;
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
});
