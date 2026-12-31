import { describe, expect, it } from 'vitest';
import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import { plumeReach, plumeWhiteness } from '../water/richWaterGlsl';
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
function white(front: Float32Array, count = 21, lag = 0, under = new FoamUnder(), was = 0, carried = new Float32Array(21).fill(10)) {
  const surface = new Float32Array(2 * 41 * 41).map((_, n) => (n % 2 ? was : 7));
  const air = new Float32Array(2 * 41 * 41).map((_, n) => (n % 2 ? 3 : was));
  under.write(surface, air, grid, front, count, carried, lag);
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
      // The heights are the sea's; the air is under closed foam, and none round its edge.
      expect(surface[2 * n]).toBe(7);
      expect(air[2 * n]).toBeLessThanOrEqual(surface[2 * n + 1]);
      if (surface[2 * n + 1] <= 0.5) expect(air[2 * n]).toBe(0);
    }
  });

  it('lays no white behind the crest from before that front carried foam, so a break that runs along the wave leaves an aslant edge', () => {
    const whole = white(crest(0.3)), young = white(crest(0.3), 21, 0, undefined, 0, new Float32Array(21).map((_, n) => 0.1 * n));
    for (let n = 0; n < 21; n += 1) {
      const x = 10 + n, reach = 0.1 * n * PACE;
      for (let z = 0; z <= 20; z += 1) if (20 - z > reach) expect(young.at(x, z), `${x} ${z}`).toBe(0);
      // Ahead of the crest nothing changes, and well inside what it has crossed neither.
      for (const z of [21, 22, 23]) expect(young.at(x, z)).toBe(whole.at(x, z));
    }
    expect(young.at(28, 16)).toBeCloseTo(whole.at(28, 16), 5);
    // Behind the crest there is no hard edge from one column to the next: never white beside water.
    for (let z = 5; z < 20; z += 1) for (let x = 11; x < 30; x += 1) expect(Math.abs(young.at(x, z) - young.at(x + 1, z))).toBeLessThan(0.75);
  });

  it('leaves the water\'s own glow as it was, at the nodes and between them', () => {
    // The glow (`plumeWhiteness`) is air times how deep it goes, laid out straight from node to node each by itself. A sea with air on one
    // side only, 0.2 of it as the sea's own at the most, whose depth stays where no air is any more; and a plume cut off by the bottom.
    const sea = (n: number) => { const [i, j] = [n % 41, Math.floor(n / 41)]; return [Math.min(0.2, 0.05 * Math.max(0, i - 17)), j > 21 ? 0.3 : 1.5]; };
    const surface = new Float32Array(2 * 41 * 41);
    const air = new Float32Array(2 * 41 * 41).map((_, n) => sea(n >> 1)[n % 2]);
    const own = air.slice();
    new FoamUnder().write(surface, air, grid, crest(0.3), 21, new Float32Array(21).fill(10));
    const between = (values: Float32Array, x: number, z: number, part: number) => { const [i, j] = [Math.floor(x), Math.floor(z)]; const [u, v] = [x - i, z - j]; const at = (a: number, b: number) => values[2 * ((j + b) * 41 + i + a) + part]; return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v; };
    const glow = (values: Float32Array, x: number, z: number) => plumeWhiteness(between(values, x, z, 0), plumeReach(between(values, x, z, 1), 9));
    const raised = Array.from({ length: 41 * 41 }, (_, n) => n).filter((n) => air[2 * n] > own[2 * n]);
    expect(raised.length).toBeGreaterThan(100);
    for (const n of raised) expect(air[2 * n] * air[2 * n + 1]).toBeCloseTo(own[2 * n] * own[2 * n + 1], 6);
    let most = 0, alone = 0;
    const only = air.map((v, n) => (n % 2 ? own[n] : v));
    for (let x = 5; x < 35; x += 0.25) {
      for (let z = 5; z < 30; z += 0.25) {
        // What closed foam hides is not seen.
        const seen = 1 - Math.min(1, between(surface, x, z, 1));
        most = Math.max(most, seen * Math.abs(glow(air, x, z) - glow(own, x, z)));
        alone = Math.max(alone, seen * Math.abs(glow(only, x, z) - glow(own, x, z)));
      }
    }
    // With the air raised and its depth left the water beside the foam was white in squares of the grid.
    expect(alone).toBeGreaterThan(0.4);
    expect(most).toBeLessThan(0.12);
    // Two nodes from the nearest raised one nothing is touched.
    for (let n = 0; n < 41 * 41; n += 1) {
      if (raised.every((m) => Math.max(Math.abs((m % 41) - (n % 41)), Math.abs(Math.floor(m / 41) - Math.floor(n / 41))) > 1)) expect(air[2 * n + 1]).toBe(own[2 * n + 1]);
    }
  });

  it('`?foamGlow=own`: lights no water where the foam has only begun beside closed foam', () => {
    // Half the crest carries closed foam, on the other half it grows from nothing: there the nodes are raised by a hair at first, and as deep as before.
    const between = (values: Float32Array, x: number, z: number, part: number) => [0, 1, 41, 42].reduce((sum, d) => sum + values[2 * (z * 41 + x + d) + part], 0) / 4;
    const glow = (values: Float32Array, x: number, z: number) => plumeWhiteness(between(values, x, z, 0), plumeReach(between(values, x, z, 1), 9));
    const most = (law: 'own' | undefined) => {
      let best = 0;
      for (let thick = 0.021; thick < 0.2; thick += 0.002) {
        const front = crest(0.3);
        for (let n = 11; n < 21; n += 1) { const o = n * FOAM_FRONT_STRIDE; front[o + R.foam] = 4 * thick; front[o + R.thick] = thick; }
        const surface = new Float32Array(2 * 41 * 41), air = new Float32Array(2 * 41 * 41).map((_, n) => (n % 2 ? 1.5 : 0.004)), own = air.slice(), under = new FoamUnder();
        under.glow = law;
        under.write(surface, air, grid, front, 21, new Float32Array(21).fill(10));
        for (let x = 5; x < 35; x += 1) for (let z = 5; z < 30; z += 1) best = Math.max(best, glow(air, x, z) - glow(own, x, z));
      }
      return best;
    };
    expect(most(undefined)).toBeGreaterThan(0.3);
    expect(most('own')).toBeLessThan(0.12);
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
