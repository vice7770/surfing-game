import { Frustum, Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../wave/steepMap';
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

  it('leaves out what the camera cannot see, and never a place of a wall that it can', () => {
    let seed = 5;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const across = 6 * 82;
    const cells = STRIP.stations - 1;
    const camera = new PerspectiveCamera(60, 1.7, 0.1, 500);
    let [none, some] = [0, 0];
    for (let round = 0; round < 300; round += 1) {
      const lanes = new Float32Array(STEEP_FLOATS);
      const crest = [0, 1, 2].map(() => -120 * random());
      const x0 = [0, 1, 2].map(() => 2 * Math.round(60 * (random() - 0.5)));
      const counts = [STEEP_LANES, random() < 0.5 ? 0 : 12, random() < 0.5 ? 0 : 20];
      for (let slot = 0; slot < 3; slot += 1) {
        const o = slot * STEEP_SLOT_FLOATS;
        lanes.set([x0[slot], counts[slot]], o);
        for (let k = 0; k < counts[slot]; k += 1) lanes.set([crest[slot] + k, 5, 2.5, 2, 0, 1.5, 1, 6], o + STEEP_HEAD + k * STEEP_LANE_STRIDE);
      }
      camera.position.set(80 * (random() - 0.5), 1 + 5 * random(), -130 * random());
      camera.rotation.set(-0.5 * random(), 7 * random(), 0, 'YXZ');
      camera.updateMatrixWorld();
      const view = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem);
      const { start, count } = stripRun(lanes, view);
      const all = stripRun(lanes);
      expect(start).toBeGreaterThanOrEqual(count ? all.start : 0);
      expect(start + count).toBeLessThanOrEqual(all.start + all.count);
      expect((start % across) + (count % across)).toBe(0);
      if (count) some += 1; else none += 1;
      for (let slot = 0; slot < 3; slot += 1) for (let s = 0; s <= 4 * (counts[slot] - 3); s += 1) {
        const lane = 1 + s / 4;
        // From behind the crest to the flat water ahead, at the water and at the crest.
        let sees = false;
        for (let u = -10.5; u <= 17.5; u += 1) for (const y of [0, 2]) sees ||= view.containsPoint(new Vector3(x0[slot] + 2 * lane, y, crest[slot] + lane + u));
        if (!sees) continue;
        // Both the cells that meet at this station.
        for (const cell of [Math.max(0, s - 1), Math.min(cells - 1, s)]) {
          if (cell >= 4 * (counts[slot] - 3)) continue;
          expect(start).toBeLessThanOrEqual((slot * cells + cell) * across);
          expect(start + count).toBeGreaterThanOrEqual((slot * cells + cell + 1) * across);
        }
      }
    }
    expect(none).toBeGreaterThan(20);
    expect(some).toBeGreaterThan(100);
  });
});
