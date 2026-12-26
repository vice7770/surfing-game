import { describe, expect, it } from 'vitest';
import { STEEP_FLOATS, STEEP_LANES, STEEP_LANE_SPACING, STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../wave/steepMap';
import { createStripGeometry, stripRun } from './SteepStripMesh';
import { STRIP } from './water/steepGlsl';

describe('the steep face\'s strip', () => {
  it('draws every triangle that touches a wall, and none of the waves before the first and past the last wall\'s end', () => {
    const geometry = createStripGeometry();
    const { array } = geometry.index!;
    const position = geometry.getAttribute('position');
    /** `steepLaneAt`, whether it finds a lane: the vertex program puts any other corner nowhere. */
    const found = (count: number, station: number) => {
      const s = (2 + STRIP.apart * station) / STEEP_LANE_SPACING;
      const i = Math.min(Math.floor(s), count - 3);
      return !(count < 3.5 || i < 0.5 || s - i > 1.001);
    };
    for (const counts of [[0, 0, 0], [STEEP_LANES, 0, 0], [0, 9, 0], [4, 0, 12], [0, 7, STEEP_LANES], [3, 0, 0]]) {
      const lanes = new Float32Array(STEEP_FLOATS);
      counts.forEach((count, slot) => { lanes[slot * STEEP_SLOT_FLOATS + 1] = count; });
      const { start, count } = stripRun(lanes);
      let first = Infinity;
      let last = 0;
      for (let k = 0; k < array.length; k += 3) {
        const touches = [0, 1, 2].some((c) => found(counts[position.getZ(array[k + c])], position.getX(array[k + c])));
        if (!touches) continue;
        first = Math.min(first, k);
        last = k + 3;
      }
      expect([start, start + count]).toEqual(last ? [first, last] : [0, 0]);
    }
    expect(geometry.getAttribute('normal')).toBeDefined();
    expect(array.length / 3).toBe(STEEP_SLOTS * 2 * (STRIP.stations - 1) * 82);
  });
});
