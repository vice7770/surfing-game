import { readFileSync } from 'node:fs';
import type { FrontOptions } from './BreakingFront';
import { readBarrelCases } from './nodeBarrelCases';
import type { OnsetTables } from './sliceClock';

/**
 * Recorded waves for the tests alone: the eight level-12 runs of three transects whose places left the game on 2026-12-26
 * (Padang Padang's 1:19 wedge, the Reef's 1:4.2 ledge, the Point's 1:21.5 flank). No place of the game loads them and the
 * built game holds neither them nor this file; the tests keep them as plain test bottoms, for what several sizes on one
 * slope and several slopes in one library show, and for the bounded-C tube shape, whose evaluated domain they are
 * (`BOUNDED_C_CASES`).
 */
export type TestTransect = 'padang' | 'reef' | 'point';

export interface TestCase { id: string; transect: TestTransect; slope: number; nonlinearity: number; flatDepth: number }

export const TEST_CASES: readonly TestCase[] = [
  { id: 'pad19-a20-l12', transect: 'padang', slope: 0.0526316, nonlinearity: 0.2, flatDepth: 0.1785714 },
  { id: 'pad19-a30-l12', transect: 'padang', slope: 0.0526316, nonlinearity: 0.3, flatDepth: 0.1785714 },
  { id: 'pad19-a45-l12', transect: 'padang', slope: 0.0526316, nonlinearity: 0.45, flatDepth: 0.1785714 },
  { id: 'periodic-padang19s-l12', transect: 'padang', slope: 0.0526316, nonlinearity: 0.1414, flatDepth: 0.1785714 },
  { id: 'periodic-reef42-l12', transect: 'reef', slope: 0.238095, nonlinearity: 0.2127, flatDepth: 0.15 },
  { id: 'periodic-point21-a15-l12', transect: 'point', slope: 0.0465116, nonlinearity: 0.1498, flatDepth: 0.05 },
  { id: 'periodic-point21-a23-l12', transect: 'point', slope: 0.0465116, nonlinearity: 0.2304, flatDepth: 0.05 },
  { id: 'periodic-point21-a30-l12', transect: 'point', slope: 0.0465116, nonlinearity: 0.2999, flatDepth: 0.05 },
];

/** One transect's test cases as bytes, or all eight. */
export function readTestCases(transect?: TestTransect): Uint8Array[] {
  return TEST_CASES.filter((entry) => transect === undefined || entry.transect === transect)
    .map((entry) => new Uint8Array(readFileSync(`src/wave/barrel/testCases/${entry.id}.bin`)));
}

/** The test cases and every case the game draws, as one library's bytes. */
export function readEveryCase(): Uint8Array[] {
  return [...readTestCases(), ...readBarrelCases()];
}

/** The test transects' slopes along the wave's path and their runs' feet, m (as `BARREL_SPOTS` gives a place's). */
export const TEST_TRANSECTS = {
  padang: { slope: 1 / 19, footDepth: 7 },
  reef: { slope: 0.238095, footDepth: 10 },
  point: { slope: 0.0465116, footDepth: 7 },
} as const;

/** The 1:19 wedge's front rule: a sized crest continues as the furthest crest within 10 m ahead of it in its column. */
export const TEST_FRONT: FrontOptions = { jumpReach: 10 };

/**
 * The 1:19 wedge's onset tables, measured on its 7 m foot (the periodicOnset probe and four level-12 runs, 2026-09-30): the
 * solver's fresh onset per period against the crest's height over the band, and the throw as a line in the foot crest.
 */
export const TEST_ONSET: OnsetTables = {
  h0: 7,
  band: [6, 5],
  join: [
    { period: 14, rows: [[1.2, 2.29], [1.75, 2.82], [2.29, 3.24], [2.74, 3.61], [3.15, 3.92]] },
    { period: 16, rows: [[1.19, 2.61], [1.6, 3.18], [1.84, 3.66], [2.21, 4.13], [2.68, 4.55]] },
    { period: 17, rows: [[1.29, 2.61], [1.74, 3.13], [2.16, 3.5], [2.51, 3.82], [2.82, 3.92]] },
    { period: 18, rows: [[1.29, 2.55], [1.82, 2.92], [2.37, 3.34], [2.86, 3.71], [3.3, 3.82]] },
  ],
  throwDepth: { intercept: 1.56, slope: 0.56, heights: [0.99, 2.5] },
};
