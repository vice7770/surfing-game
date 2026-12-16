import { describe, expect, it } from 'vitest';
import {
  AHEAD, BACK, EDGE_DOWN, EDGE_UP, MAX_K, POCKET_FLOATS, POCKET_HEAD, POCKET_LANE_SPACING, POCKET_LANE_STRIDE, POCKET_SLOT_FLOATS, PocketMap, laneReachAhead,
  laneReachBack, laneShift,
} from './pocketMap';

/** One run in slot `slot`: `count` lanes from x0, each [pivot, k, up, down]. */
function lanes(slot: number, x0: number, rows: number[][]): Float32Array {
  const data = new Float32Array(POCKET_FLOATS);
  const head = slot * POCKET_SLOT_FLOATS;
  let zMin = Infinity, zMax = -Infinity;
  rows.forEach((row, i) => {
    data.set(row, head + POCKET_HEAD + i * POCKET_LANE_STRIDE);
    if (row[1] > 0) { zMin = Math.min(zMin, row[0] - laneReachBack(row[2])); zMax = Math.max(zMax, row[0] + laneReachAhead(row[3])); }
  });
  data.set([x0, rows.length, zMin, zMax], head);
  return data;
}

describe('pocketMap', () => {
  it('squeezes a lane about its pivot by 1 − k, moves the crest and the trough whole, and gives both shifts back', () => {
    const out = [0, 0, 0];
    const k = 0.6, up = 2.2, down = 2.5;
    laneShift(0, k, up, down, out);
    expect(out[0]).toBeCloseTo(0, 12);
    for (const u of [-1.5, -0.7, 0.4, 1.6]) {
      laneShift(u, k, up, down, out);
      expect(out[0]).toBeCloseTo(-k * u, 12);
      expect(out[1]).toBeCloseTo(-k, 12);
      expect(out[2]).toBe(1);
    }
    // Past the squeeze's corners the crest's side is moved shoreward by k·up and the trough's seaward by k·down, less the
    // little already given back there.
    laneShift(-up - 0.5 * EDGE_UP, k, up, down, out);
    expect(out[0]).toBeGreaterThan(0.95 * k * up);
    expect(out[0]).toBeLessThanOrEqual(k * up);
    laneShift(down + 0.5 * EDGE_DOWN, k, up, down, out);
    expect(out[0]).toBeLessThan(-0.96 * k * down);
    expect(out[0]).toBeGreaterThanOrEqual(-k * down);
    laneShift(-up - BACK - 0.01, k, up, down, out);
    expect(out[0]).toBeCloseTo(0, 12);
    laneShift(down + AHEAD + 0.01, k, up, down, out);
    expect(out[0]).toBeCloseTo(0, 12);
  });

  it('never folds: the shift\'s slope across shore is never under −k, and it is the shift\'s own derivative', () => {
    const out = [0, 0, 0], next = [0, 0, 0];
    for (const [k, up, down] of [[MAX_K, 1.2, 1.4], [0.5, 3.5, 3.8], [0.3, 2, 2.6]]) {
      for (let u = -16; u <= 14; u += 0.01) {
        laneShift(u, k, up, down, out);
        expect(out[1]).toBeGreaterThanOrEqual(-k - 1e-12);
        laneShift(u + 1e-5, k, up, down, next);
        expect((next[0] - out[0]) / 1e-5).toBeCloseTo(out[1], 3);
      }
    }
  });

  it('blends lanes along shore without folding, gives the source back, and is nothing outside its box', () => {
    const rows = [[-100, 0, 2, 2], [-100.4, 0, 2, 2], [-100.9, 0.3, 2.1, 2.3], [-101.3, MAX_K, 2.2, 2.4], [-101.8, 0.65, 2.2, 2.5],
      [-102.2, 0.4, 2.3, 2.5], [-102.6, 0, 2, 2], [-103, 0, 2, 2]];
    const map = new PocketMap(lanes(1, -150, rows));
    expect(map.live).toBe(true);
    for (let x = -152; x <= -134; x += 0.37) {
      for (let z = -118; z <= -88; z += 0.23) {
        const shift = map.shiftAt(x, z);
        const { s, sx, sz } = shift;
        expect(sz).toBeGreaterThanOrEqual(-MAX_K - 1e-9);
        // The slopes are the shift's own derivatives.
        expect((map.shiftAt(x, z + 1e-4).s - s) / 1e-4).toBeCloseTo(sz, 2);
        expect((map.shiftAt(x + 1e-4, z).s - s) / 1e-4).toBeCloseTo(sx, 2);
        expect(map.sourceZ(x, z + s)).toBeCloseTo(z, 6);
      }
    }
    // Outside: along shore past the spline's reach, and across shore past the lanes' own.
    expect(map.shiftAt(-150 - 2 * POCKET_LANE_SPACING, -101).s).toBe(0);
    expect(map.shiftAt(-150 + (rows.length + 1) * POCKET_LANE_SPACING, -101).s).toBe(0);
    expect(map.shiftAt(-142, -101.5 - 16).s).toBe(0);
    expect(map.sourceZ(-142, -60)).toBe(-60);
    expect(new PocketMap(new Float32Array(POCKET_FLOATS)).live).toBe(false);
  });

  it('keeps a wave\'s volume when its back gives the crest\'s shift back near the crest', () => {
    // A wave 1.6 m high: the face 5.5 m long, the back 9 m; squeezed by 0.6 about its half-height point.
    const eta = (z: number) => (z < 0 ? 0.8 * (1 + Math.cos(Math.PI * Math.max(-1, z / 9))) : 0.8 * (1 + Math.cos(Math.PI * Math.min(1, z / 5.5))));
    const out = [0, 0, 0];
    let own = 0, moved = 0;
    for (let z = -20; z <= 20; z += 0.001) {
      laneShift(z - 2.75, 0.6, 1.9, 1.9, out);
      own += eta(z) * 0.001;
      moved += eta(z) * (1 + out[1]) * 0.001;
    }
    // Against the water under it (2.5 m deep over 40 m): well inside the order's half a per cent.
    expect(Math.abs(moved - own) / (own + 2.5 * 40)).toBeLessThan(0.005);
  });
});
