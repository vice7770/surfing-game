import { Data3DTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { seededRandom } from '../../wave/random';

/** Cells a side of the picture; the slope and the square of it that its brightest value stands for, when the slope along each way is one in the mean. */
export const GRAIN_CELLS = 64, GRAIN_RANGE = 8, GRAIN_SQUARE = 6;
let grain: Data3DTexture | undefined;

/**
 * The grain of a knitted cloth, bump beside bump two cells wide: the slope of its height (RGB, 0.5 is level) and that slope's square, of the three ways together (A). From afar the picture is its
 * own mean: the slopes cancel out and their square stays, and what the one lacks of the other is how much rougher the cloth shines there (Olano & Baker 2010, "LEAN Mapping").
 */
export function suitGrain(): Data3DTexture {
  if (grain) return grain;
  const n = GRAIN_CELLS, all = n ** 3, random = seededRandom(40961), at = (x: number, y: number, z: number) => (x & (n - 1)) + n * ((y & (n - 1)) + n * (z & (n - 1)));
  let height = Float32Array.from({ length: all }, () => random());
  // Each cell shares with its neighbours along each way.
  for (const [x, y, z] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
    const from = height, step = [0, 1, 2].map((i) => [x, y, z][i]);
    height = new Float32Array(all);
    for (let k = 0; k < n; k += 1) for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) {
      height[at(i, j, k)] = 0.5 * from[at(i, j, k)] + 0.25 * (from[at(i + step[0], j + step[1], k + step[2])] + from[at(i - step[0], j - step[1], k - step[2])]);
    }
  }
  const slope = new Float32Array(3 * all);
  let sum = 0;
  for (let k = 0; k < n; k += 1) for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) {
    const o = 3 * at(i, j, k);
    slope[o] = height[at(i + 1, j, k)] - height[at(i - 1, j, k)];
    slope[o + 1] = height[at(i, j + 1, k)] - height[at(i, j - 1, k)];
    slope[o + 2] = height[at(i, j, k + 1)] - height[at(i, j, k - 1)];
    sum += slope[o] ** 2 + slope[o + 1] ** 2 + slope[o + 2] ** 2;
  }
  const one = 1 / Math.sqrt(sum / (3 * all)), cells = new Uint8Array(4 * all), byte = (v: number) => Math.round(255 * Math.min(1, Math.max(0, v)));
  for (let c = 0; c < all; c += 1) {
    let square = 0;
    for (let w = 0; w < 3; w += 1) {
      const v = one * slope[3 * c + w];
      cells[4 * c + w] = byte(0.5 + v / GRAIN_RANGE);
      square += v * v / 3;
    }
    cells[4 * c + 3] = byte(square / GRAIN_SQUARE);
  }
  grain = new Data3DTexture(cells, n, n, n);
  grain.wrapS = grain.wrapT = grain.wrapR = RepeatWrapping;
  grain.generateMipmaps = true;
  grain.minFilter = LinearMipmapLinearFilter;
  grain.magFilter = LinearFilter;
  grain.needsUpdate = true;
  return grain;
}
