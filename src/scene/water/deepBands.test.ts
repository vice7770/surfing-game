import { Matrix4, PerspectiveCamera, Vector4 } from 'three';
import { describe, expect, it } from 'vitest';
import { BAND_PIECES, BAND_ROWS, DeepBands } from './deepBands';

const nx = 21;
const nz = 121;
const grid = { xMin: -20, zMin: -240, spacing: 2, nx, nz };
let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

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
      bands.set(surface, rows);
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

  it('draws them all until a camera looks, and in one run', () => {
    const bands = new DeepBands(nx, nz);
    const surface = new Float32Array(2 * nx * nz);
    bands.set(surface, 77);
    expect(bands.pieces.map(({ start, count }) => [start, count])).toEqual([[0, 77 * 6 * (nx - 1)], ...Array(BAND_PIECES - 1).fill([0, 0])]);
    const camera = new PerspectiveCamera(50, 1.5, 0.1, 3000);
    camera.position.set(0, 3, -100);
    camera.lookAt(0, 0, -240);
    camera.updateMatrixWorld();
    bands.look(camera, grid);
    const [first, ...rest] = bands.pieces;
    expect([first.start, first.count / (6 * (nx - 1)) % BAND_ROWS]).toEqual([0, 77 % BAND_ROWS]);
    expect(rest.every(({ count }) => count === 0)).toBe(true);
    bands.set(surface, 0);
    expect(bands.pieces.every(({ count }) => count === 0)).toBe(true);
  });
});
