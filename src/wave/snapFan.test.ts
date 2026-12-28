import { describe, expect, it } from 'vitest';
import { fanVelocity, SNAP_FAN } from './snapFan';

const DEGREE = Math.PI / 180;
/** The law's middle at so many degrees, 5 m/s, outward along x; the nose is toward z. */
const middle = (degrees: number) => [5 * Math.cos(degrees * DEGREE), 5 * Math.sin(degrees * DEGREE), 0];
const thrown = (degrees: number, foot: number, opening: number, speed = 1) => { const v = [0, 0, 0]; fanVelocity(middle(degrees), [0, 2], foot, opening, speed, v); return v; };
const rises = ([x, y, z]: number[]) => Math.atan2(y, Math.hypot(x, z)) / DEGREE, ahead = ([x, , z]: number[]) => Math.atan2(z, x) / DEGREE;

describe('how a turn\'s water opens (snapFan)', () => {
  it('has the law\'s own water in its middle', () => {
    for (const [k, v] of thrown(44, 0, 0).entries()) expect(v).toBeCloseTo(middle(44)[k], 9);
  });

  it('opens up and out, as fast every way', () => {
    expect(rises(thrown(44, 0, -1))).toBeCloseTo(22, 6);
    expect(rises(thrown(44, 0, 1))).toBeCloseTo(75, 6);
    expect(rises(thrown(44, 0, 0.5))).toBeCloseTo(44 + SNAP_FAN.over / 2, 6);
    for (const opening of [-1, -0.4, 0, 0.7, 1]) for (const foot of [-1, 0, 1]) expect(Math.hypot(...thrown(44, foot, opening, 1.25))).toBeCloseTo(6.25, 9);
    // The flat side flies outward as the steep side flies up.
    expect(thrown(44, 0, -1)[0]).toBeGreaterThan(4.5);
    expect(thrown(44, 0, 1)[1]).toBeGreaterThan(4.5);
  });

  it('never leaves steeper than 80 degrees', () => {
    for (const degrees of [60, 75, 88]) for (const opening of [0, 0.5, 1]) expect(rises(thrown(degrees, 0, opening))).toBeLessThanOrEqual(SNAP_FAN.most + 1e-6);
  });

  it('opens along the edge: astern at the tail, ahead at the front foot', () => {
    expect(ahead(thrown(44, -1, 0))).toBeCloseTo(-SNAP_FAN.along, 6);
    expect(ahead(thrown(44, 1, 0))).toBeCloseTo(SNAP_FAN.along, 6);
    expect(ahead(thrown(44, 0.5, -1))).toBeCloseTo(SNAP_FAN.along / 2, 6);
    expect(rises(thrown(44, 1, 0))).toBeCloseTo(44, 6);
  });

  it('stays the middle\'s where nothing is said of the edge, or the water goes straight up', () => {
    const v = [0, 0, 0];
    fanVelocity([3, 3, 0], [1, 0], 1, 0, 1, v);
    expect(ahead(v)).toBeCloseTo(0, 9);
    fanVelocity([0, 4, 0], [0, 1], 1, -1, 0.5, v);
    expect(v).toEqual([0, 2, 0]);
  });
});
