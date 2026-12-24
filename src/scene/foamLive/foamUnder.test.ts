import { describe, expect, it } from 'vitest';
import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import { FOAM_UNDER, FoamUnder } from './foamUnder';

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 41, nz: 41 };
const PACE = 6;
/** A crest along x at z = 20 from x = 10 to 30 that runs toward +z, `thick` m of foam in the mean on `long` m. */
function crest(thick: number, long = 4, turned = 0): Float32Array {
  const rows = new Float32Array(21 * FOAM_FRONT_STRIDE);
  for (let n = 0; n < 21; n += 1) {
    const o = n * FOAM_FRONT_STRIDE;
    const [u, c, s] = [n - 10, Math.cos(turned), Math.sin(turned)];
    rows[o + R.x] = 20 + u * c; rows[o + R.z] = 20 - u * s;
    rows[o + R.normalX] = s; rows[o + R.normalZ] = c;
    rows[o + R.width] = 1; rows[o + R.pace] = PACE; rows[o + R.foam] = thick * long; rows[o + R.length] = long; rows[o + R.thick] = thick;
  }
  return rows;
}
function white(front: Float32Array, count = 21, lag = 0, under = new FoamUnder(), was = 0) {
  const surface = new Float32Array(2 * 41 * 41).map((_, n) => (n % 2 ? was : 7));
  const air = new Float32Array(2 * 41 * 41).map((_, n) => (n % 2 ? 3 : was));
  under.write(surface, air, grid, front, count, lag);
  return { surface, air, at: (x: number, z: number) => surface[2 * (z * 41 + x) + 1] };
}

describe('the water\'s white under the live pieces of foam', () => {
  it('is white where a front carries its foam, and nowhere else', () => {
    const { at, surface, air } = white(crest(0.3));
    for (const z of [18, 20, 22]) expect(at(20, z)).toBeGreaterThan(0.95);
    // Its toe is at 24: half white there, and on either side within a node and a half all or nothing.
    expect(at(20, 24)).toBeCloseTo(0.5, 1);
    expect(at(20, 23)).toBeGreaterThan(0.8);
    expect(at(20, 25)).toBeLessThan(0.2);
    expect(at(20, 5)).toBe(0);
    expect(at(20, 26)).toBe(0);
    expect(at(8, 21)).toBe(0);
    for (let n = 0; n < 41 * 41; n += 1) {
      // The heights and how deep the air goes are the sea's; the air is under closed foam, and none round its edge.
      expect(surface[2 * n]).toBe(7);
      expect(air[2 * n + 1]).toBe(3);
      expect(air[2 * n]).toBeLessThanOrEqual(surface[2 * n + 1]);
      if (surface[2 * n + 1] <= 0.5) expect(air[2 * n]).toBe(0);
    }
  });

  it('opens slowly behind the crest, with no line across the water, and is dull long before it is torn', () => {
    const { at, air } = white(crest(0.3));
    const bright = (z: number) => air[2 * (z * 41 + 20)];
    expect(bright(20)).toBeGreaterThan(0.95);
    for (let z = 20; z > 0; z -= 1) {
      expect(at(20, z - 1)).toBeLessThanOrEqual(at(20, z) + 1e-6);
      // At six metres a second no metre of it takes more than a fifth of the white away: it was nine tenths over two of them.
      expect(at(20, z) - at(20, z - 1)).toBeLessThan(0.2);
      expect(bright(z)).toBeLessThanOrEqual(at(20, z) + 1e-6);
    }
    // A second behind the crest: still closed for the most part, and its light gone.
    expect(at(20, 14)).toBeGreaterThan(0.6);
    expect(bright(14)).toBeLessThan(0.2);
    expect(at(20, 20 - Math.ceil(PACE * FOAM_UNDER.opens[1]))).toBe(0);
  });

  it('ends along the front, and not in steps from node to node', () => {
    for (const turned of [0.07, 0.15, 0.4]) {
      const { at } = white(crest(0.3, 4, turned));
      // Along the beach, where the drawn white (straight from node to node) is one half, against where the toe is.
      for (let x = 15; x <= 26; x += 0.25) {
        const drawn = (z: number) => { const [i, j] = [Math.floor(x), Math.floor(z)]; const [u, v] = [x - i, z - j]; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
        let z = 30;
        while (drawn(z) < 0.5) z -= 0.01;
        const toe = 20 + (4 - (x - 20) * Math.sin(turned)) / Math.cos(turned);
        expect(Math.abs(z - toe)).toBeLessThan(0.15);
      }
    }
  });

  it('is as white under a crest that runs aslant', () => {
    const { at } = white(crest(0.3, 4, 0.6));
    expect(at(21, 21)).toBeGreaterThan(0.95);
    expect(at(24, 20)).toBeGreaterThan(0.95);
  });

  it('leaves the water alone under a centimetre of foam, and is half white under three', () => {
    expect(white(crest(0.006)).at(20, 20)).toBe(0);
    const some = white(crest(0.03 * FOAM_UNDER.lens)).at(20, 20);
    expect(some).toBeGreaterThan(0.3);
    expect(some).toBeLessThan(0.7);
  });

  it('goes with the crest between two states of the sea, never takes white away, and starts anew each time', () => {
    const under = new FoamUnder();
    expect(white(crest(0.3), 21, 0.5, under).at(20, 26)).toBeGreaterThan(0.5);
    const later = white(crest(0.3), 21, 0, under);
    expect(later.at(20, 26)).toBe(0);
    expect(white(crest(0.015), 21, 0, under, 0.8).at(20, 20)).toBeCloseTo(0.8, 5);
    expect(Math.max(...white(crest(0.3), 0, 0, under).surface.filter((_, n) => n % 2))).toBe(0);
  });
});
