import { Matrix4, PerspectiveCamera, Vector4 } from 'three';
import { describe, expect, it } from 'vitest';
import { BAND_PIECES, BAND_ROWS, DeepBands } from './deepBands';
import { DEEP_LEAST, deepCoarseRows } from './deepWater';
import { DRY_DROP, ShorelineFill } from './shoreline';

const nx = 21;
const nz = 121;
const grid = { xMin: -20, zMin: -240, spacing: 2, nx, nz };
let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** Water this far over its bed is deep in every row. */
const abyss = new Float32Array(nx * nz).fill(-100);

/** The two walks that the one in `deepCoarseRows` took the place of: the deep rows, then each band's own nodes. */
function twoWalks(surface: Float32Array, bed: Float32Array): { rows: number; low: number[]; high: number[] } {
  const deep = (j: number) => {
    let least = Infinity;
    let top = -Infinity;
    for (let k = j * nx; k < (j + 2) * nx; k += 1) {
      least = Math.min(least, surface[2 * k]);
      top = Math.max(top, bed[k]);
    }
    return least - top > DEEP_LEAST;
  };
  let rows = 0;
  while (rows < nz - 1 && deep(rows)) rows += 1;
  const low: number[] = [];
  const high: number[] = [];
  for (let from = 0; from < rows; from += BAND_ROWS) {
    const heights = [];
    for (let k = from * nx; k < (Math.min(rows, from + BAND_ROWS) + 1) * nx; k += 1) heights.push(surface[2 * k]);
    low.push(Math.min(...heights));
    high.push(Math.max(...heights));
  }
  return { rows, low, high };
}

describe('the deep rows the camera sees', () => {
  it('leaves out no triangle that any camera could see', () => {
    const bands = new DeepBands(nx, nz);
    const surface = new Float32Array(2 * nx * nz);
    const camera = new PerspectiveCamera();
    const seen = new Matrix4();
    let left = 0;
    let wrong = 0;
    for (let round = 0; round < 300; round += 1) {
      // A steep sea, up to 12 m high, and a camera in it, over it or under it, pointed anywhere, upside down too, in a
      // window from a narrow phone's to one six times as wide as high.
      const tall = 12 * random();
      const length = 0.2 + random();
      for (let j = 0; j < nz; j += 1) for (let i = 0; i < nx; i += 1) surface[2 * (j * nx + i)] = tall * Math.sin(j * length + i * 0.1) + random();
      const rows = Math.floor(random() * nz);
      deepCoarseRows(surface, abyss, nx, nz, bands.spans);
      bands.set(rows);
      camera.fov = 10 + 100 * random();
      camera.aspect = 0.2 + 6 * random() ** 2;
      camera.near = 0.05 + random();
      camera.far = 50 + 3000 * random();
      camera.position.set(80 * (random() - 0.5), 40 * (random() - 0.3), -260 + 300 * random());
      camera.rotation.set(7 * random(), 7 * random(), 7 * random());
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      bands.look(camera, grid);
      seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      const drawn = new Uint8Array(rows);
      for (const { start, count } of bands.pieces) drawn.fill(1, start / (6 * (nx - 1)), (start + count) / (6 * (nx - 1)));
      const corners = Array.from({ length: nx * (rows + 1) }, (_, k) => new Vector4(-20 + 2 * (k % nx), surface[2 * k], -240 + 2 * Math.floor(k / nx), 1).applyMatrix4(seen));
      for (let j = 0; j < rows; j += 1) {
        if (drawn[j]) continue;
        left += 1;
        for (let i = 0; i < nx - 1; i += 1) {
          const cell = [j * nx + i, j * nx + i + 1, (j + 1) * nx + i, (j + 1) * nx + i + 1].map((k) => corners[k]);
          // Drawn in the picture only if no one plane of the view has the whole cell outside.
          const out = (['x', 'y', 'z'] as const).some((axis) => cell.every((c) => c[axis] < -c.w) || cell.every((c) => c[axis] > c.w));
          if (!out) wrong += 1;
        }
      }
    }
    expect(wrong).toBe(0);
    expect(left).toBeGreaterThan(5000);
  });

  it('has its rows and boxes from one walk over the water, the same as from two', () => {
    const bands = new DeepBands(nx, nz);
    const shoreline = new ShorelineFill();
    const surface = new Float32Array(2 * nx * nz);
    const bed = new Float32Array(nx * nz);
    const found = new Set<number>();
    for (let round = 0; round < 300; round += 1) {
      // A beach that falls dry at any row or at none, a bank in every third sea, and dry nodes as the sea writes them,
      // then filled at the shore's edge; a roller's top as a lone high node.
      const shore = 200 * random();
      const tall = 3 * random();
      const bank = round % 3 === 0 ? Math.floor(random() * nx * nz) : -1;
      for (let k = 0; k < nx * nz; k += 1) {
        const j = Math.floor(k / nx);
        bed[k] = k === bank ? 1 : 0.15 * (j - shore) + 0.2 * random();
        const y = tall * Math.sin(0.4 * j + 0.2 * (k % nx)) + (random() < 0.01 ? 2 * random() : 0);
        surface[2 * k] = y - bed[k] > 0.01 ? y : bed[k] - DRY_DROP;
        surface[2 * k + 1] = random();
      }
      shoreline.reset();
      shoreline.fill(surface, bed, nx, nz);
      const kept = surface.slice();
      const rows = deepCoarseRows(surface, bed, nx, nz, bands.spans);
      bands.set(rows);
      const two = twoWalks(surface, bed);
      expect(rows).toBe(two.rows);
      expect(rows).toBe(deepCoarseRows(surface, bed, nx, nz));
      expect([...bands.low.slice(0, two.low.length)]).toEqual(two.low);
      expect([...bands.high.slice(0, two.high.length)]).toEqual(two.high);
      expect(surface).toEqual(kept);
      found.add(rows);
    }
    expect(found.size).toBeGreaterThan(50);
    expect(found.has(0) && found.has(nz - 1)).toBe(true);
  });

  it('draws them all until a camera looks, and in one run', () => {
    const bands = new DeepBands(nx, nz);
    const surface = new Float32Array(2 * nx * nz);
    deepCoarseRows(surface, abyss, nx, nz, bands.spans);
    bands.set(77);
    expect(bands.pieces.map(({ start, count }) => [start, count])).toEqual([[0, 77 * 6 * (nx - 1)], ...Array(BAND_PIECES - 1).fill([0, 0])]);
    const camera = new PerspectiveCamera(50, 1.5, 0.1, 3000);
    camera.position.set(0, 3, -100);
    camera.lookAt(0, 0, -240);
    camera.updateMatrixWorld();
    bands.look(camera, grid);
    const [first, ...rest] = bands.pieces;
    expect([first.start, first.count / (6 * (nx - 1)) % BAND_ROWS]).toEqual([0, 77 % BAND_ROWS]);
    expect(rest.every(({ count }) => count === 0)).toBe(true);
    bands.set(0);
    expect(bands.pieces.every(({ count }) => count === 0)).toBe(true);
  });
});
