import { describe, expect, it } from 'vitest';
import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import { FoamUnder } from './foamUnder';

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
    for (const z of [18, 20, 22, 23]) expect(at(20, z)).toBeGreaterThan(0.95);
    expect(at(20, 25)).toBe(0);
    expect(at(20, 12)).toBe(0);
    expect(at(20, 26)).toBe(0);
    expect(at(8, 21)).toBe(0);
    for (let n = 0; n < 41 * 41; n += 1) {
      // The heights and how deep the air goes are the sea's, and the air is what the foam is.
      expect(surface[2 * n]).toBe(7);
      expect(air[2 * n + 1]).toBe(3);
      expect(air[2 * n]).toBe(surface[2 * n + 1]);
    }
  });

  it('is as white under a crest that runs aslant', () => {
    const { at } = white(crest(0.3, 4, 0.6));
    expect(at(21, 21)).toBeGreaterThan(0.95);
    expect(at(24, 20)).toBeGreaterThan(0.95);
  });

  it('leaves the water alone under a centimetre of foam, and is half white under three', () => {
    expect(white(crest(0.006)).at(20, 20)).toBe(0);
    const some = white(crest(0.03 * 0.66)).at(20, 20);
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
