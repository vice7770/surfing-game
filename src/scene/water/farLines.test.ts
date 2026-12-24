import { PlaneGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { FAR_BAND, FAR_EVERY, FAR_STEPS, FarLines, farBandError, farBandFits, farBandIndex } from './farLines';

const own = (nx: number, nz: number) => new PlaneGeometry(nx - 1, nz - 1, nx - 1, nz - 1).index!.array;
type Sides = Map<string, number>;
/** Every triangle's sides, counted with their direction, and the ground it covers (its winding must be the grid's own). */
function sides(index: ArrayLike<number>, nx: number, start = 0, count = index.length): { sides: Sides; area: number } {
  const found: Sides = new Map();
  let area = 0;
  let turned = false;
  for (let k = start; k < start + count; k += 3) {
    const t = [index[k], index[k + 1], index[k + 2]];
    const [a, b, c] = t.map((n) => [n % nx, Math.floor(n / nx)]);
    const twice = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    turned ||= twice <= 0;
    area += twice / 2;
    for (let s = 0; s < 3; s += 1) {
      const key = `${t[s]} ${t[(s + 1) % 3]}`;
      found.set(key, (found.get(key) ?? 0) + 1);
    }
  }
  expect(turned).toBe(false);
  return { sides: found, area };
}
/** The sides no neighbour shares: the rim, and any crack. */
const open = (found: Sides) => [...found.keys()].filter((key) => !found.has(key.split(' ').reverse().join(' '))).sort();

describe('the far water with fewer lines', () => {
  it('covers a band once, wound like the grid, and keeps every corner of its rim', () => {
    for (const nx of [33, 35, 36]) {
      const full = own(nx, FAR_BAND + 1);
      const grid = sides(full, nx);
      for (const step of FAR_STEPS) {
        const list: number[] = [];
        farBandIndex(nx, 0, step, list);
        const band = sides(list, nx);
        expect(band.area).toBe((nx - 1) * FAR_BAND);
        expect([...band.sides.values()].every((n) => n === 1)).toBe(true);
        expect(open(band.sides)).toEqual(open(grid.sides));
        expect(list.length).toBeLessThan(full.length * (step === 2 ? 0.5 : 0.4));
      }
    }
  });

  it('draws every cell of the deep rows once, whatever the bands choose', () => {
    const nx = 35;
    const nz = 16 * FAR_BAND + 6;
    const far = new FarLines(own(nx, nz), nx, nz);
    far.setBed(new Float32Array(nx * nz).fill(-20));
    let seed = 3;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const seen = new Set<number>();
    for (let round = 0; round < 40; round += 1) {
      const surface = new Float32Array(2 * nx * nz);
      // A hollow whose middle a step of two misses by `curve`, one of four by four times that.
      const curve = [0, 0.015, 0.05][round % 3];
      for (let k = 0; k < nx * nz; k += 1) surface[2 * k] = curve * (k % nx) ** 2;
      for (let band = 0; band < 16; band += 1) {
        const rough = random() < 0.25 ? 1 : 0;
        for (let k = band * FAR_BAND * nx + nx; k < (band + 1) * FAR_BAND * nx; k += 1) surface[2 * k] += rough * random();
      }
      const rows = Math.floor(random() * nz);
      for (let k = 0; k < FAR_EVERY; k += 1) far.choose(surface, new Float32Array(2 * nx * nz), rows, () => 0.03);
      const all: number[] = [];
      for (const { start, count } of far.pieces) for (let k = start; k < start + count; k += 1) all.push(far.index[k]);
      const drawn = sides(all, nx);
      expect(drawn.area).toBe((nx - 1) * rows);
      expect(open(drawn.sides)).toEqual(open(sides(own(nx, nz), nx, 0, 6 * (nx - 1) * rows).sides));
      far.steps.forEach((step) => seen.add(step));
    }
    expect([...seen].sort()).toEqual([1, 2, 4]);
    far.all(37);
    expect(far.pieces.reduce((sum, piece) => sum + piece.count, 0)).toBe(37 * 6 * (nx - 1));
  });

  it('lets a plane through at every step, and a bump only up to its height', () => {
    const nx = 33;
    const data = new Float32Array(2 * nx * (FAR_BAND + 1));
    const air = new Float32Array(data.length);
    for (let k = 0; k < data.length / 2; k += 1) data[2 * k] = 0.25 * (k % nx) - 0.5 * Math.floor(k / nx);
    for (const step of FAR_STEPS) expect(farBandFits(data, air, nx, 0, step, 1e-5)).toBe(true);
    for (const [i, j] of [[7, 5], [6, 7], [31, 15], [1, 0], [0, 1]]) {
      const bumped = data.slice();
      bumped[2 * (j * nx + i)] += 0.75;
      for (const step of FAR_STEPS) {
        const seen = i % step !== 0 || j % step !== 0;
        if (seen) expect(farBandFits(bumped, air, nx, 0, step, 0.74)).toBe(false);
        if (seen) expect(farBandFits(bumped, air, nx, 0, step, 0.76)).toBe(true);
      }
    }
    const bed = new Float32Array(nx * (FAR_BAND + 1)).fill(-10);
    bed[5 * nx + 7] = -9;
    for (const step of FAR_STEPS) expect(farBandError(bed, nx, 0, step)).toBeCloseTo(1, 6);
  });

  it('draws only what the camera sees, and looks at a band anew when it comes into view', () => {
    const nx = 33;
    const nz = 8 * FAR_BAND + 6;
    const far = new FarLines(own(nx, nz), nx, nz);
    far.setBed(new Float32Array(nx * nz).fill(-10));
    const surface = new Float32Array(2 * nx * nz);
    const air = new Float32Array(2 * nx * nz);
    const area = () => {
      const all: number[] = [];
      for (const { start, count } of far.pieces) for (let k = start; k < start + count; k += 1) all.push(far.index[k]);
      return sides(all, nx).area / (nx - 1);
    };
    // Bands 0 and 1, 5 and the last five rows, which are always drawn.
    far.choose(surface, air, nz - 1, () => 0.05, (band) => band < 2 || band === 5);
    expect(area()).toBe(3 * FAR_BAND + 5);
    for (let k = 0; k < nx * nz; k += 1) surface[2 * k] = 0.2 * (k % 2);
    far.choose(surface, air, nz - 1, () => 0.05, (band) => band === 5 || band === 7);
    expect(area()).toBe(2 * FAR_BAND + 5);
    expect(far.steps[7]).toBe(1);
    far.all(nz - 1);
    expect(area()).toBe(nz - 1);
  });

  it('looks at a quarter of the bands a picture, and at once where the camera comes nearer', () => {
    const nx = 33;
    const nz = 8 * FAR_BAND + 1;
    const far = new FarLines(own(nx, nz), nx, nz);
    far.setBed(new Float32Array(nx * nz).fill(-10));
    const surface = new Float32Array(2 * nx * nz);
    const air = new Float32Array(2 * nx * nz);
    far.choose(surface, air, nz - 1, () => 0.05);
    expect([...far.steps]).toEqual(Array(8).fill(4));
    for (let k = 0; k < nx * nz; k += 1) surface[2 * k] = 0.04 * (k % 2);
    far.choose(surface, air, nz - 1, () => 0.05);
    expect([...far.steps]).toEqual(Array(8).fill(4));
    far.choose(surface, air, nz - 1, (band) => (band === 3 ? 0.03 : 0.05));
    expect(far.steps[3]).toBe(1);
    far.choose(surface, air, nz - 1, () => 0.03);
    expect([...far.steps]).toEqual(Array(8).fill(1));
    // Flat again: each band finds out in its own turn.
    surface.fill(0);
    const sparse = Array.from({ length: FAR_EVERY }, () => {
      far.choose(surface, air, nz - 1, () => 0.03);
      return far.steps.filter((step) => step === 4).length;
    });
    expect(sparse).toEqual([2, 4, 6, 8]);
  });

  it('keeps every line where the foam, the air or the bed changes', () => {
    const nx = 33;
    const nz = 3 * FAR_BAND + 1;
    const at = (band: number) => (band * FAR_BAND + 5) * nx + 9;
    const far = new FarLines(own(nx, nz), nx, nz);
    const surface = new Float32Array(2 * nx * nz);
    const air = new Float32Array(2 * nx * nz);
    const bed = new Float32Array(nx * nz).fill(-10);
    surface[2 * at(0) + 1] = 0.1;
    air[2 * at(1)] = 0.1;
    bed[at(2)] = -9;
    far.setBed(new Float32Array(nx * nz).fill(-10));
    far.choose(surface, air, nz - 1, () => 0.01);
    expect([...far.steps]).toEqual([1, 1, 4]);
    far.setBed(bed);
    for (let k = 0; k < FAR_EVERY; k += 1) far.choose(surface, air, nz - 1, () => 0.01);
    expect([...far.steps]).toEqual([1, 1, 1]);
  });
});
