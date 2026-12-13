/**
 * `?beachWalk=run` only: the bar's walls as the Medão pavilion draws them.
 *
 * The bar's `blocked` test (CanyonBar.ts) is a clearance box drawn round the procedural kiosk. The streamed pavilion
 * (medium and up) keeps that box but stands planters along its inland side and its front corners whose pots and leaves
 * reach up to 0.4 m past it, at the height of the carried board. The run adds those six places (each 5 cm clear of the
 * leaves) so neither the feet nor the board enter them. With the switch off the walk keeps `blocked` alone.
 * BeachRun3.test.ts samples the pavilion's surfaces from the ground to 1.9 m and checks every point lies inside.
 */

/** Local (u along the counter, +u inland; v toward the approach) rectangles: [uMin, uMax, vMin, vMax], m. */
export const PAVILION_PLANTERS: readonly (readonly [number, number, number, number])[] = [
  [3.9, 4.40, -2.02, 0.98], // the three planters along the inland wall
  [3.9, 4.31, 2.36, 2.65], // leaves of the inland front corner
  [2.84, 3.93, 2.8, 3.29], // the inland front pot
  [-3.60, -3.11, 2.8, 3.17], // the seaward front pot
  [-4.01, -3.9, 2.42, 2.54], // a leaf of the seaward front corner
  [-4.35, -3.9, -1.83, -1.27], // the seaward back pot, behind the surf rack
];

/** The bar's `blocked` test plus the pavilion's planters, in world x, z (the bar's layout as `barLayout` gives it). */
export function barAsDrawn(bar: { x: number; z: number; blocked(x: number, z: number): boolean }) {
  return (wx: number, wz: number): boolean => {
    if (bar.blocked(wx, wz)) return true;
    const u = wz - bar.z, v = bar.x - wx;
    return PAVILION_PLANTERS.some(([u0, u1, v0, v1]) => u > u0 && u < u1 && v > v0 && v < v1);
  };
}
