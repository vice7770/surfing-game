import { Data3DTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { seededRandom } from '../../wave/random';

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
export const LUMP_CELLS = 32, SLOPE_RANGE = 8;
let lumpMap: Data3DTexture | undefined;
/** Where water stands: its height in soft lumps five cells wide (A) and that height's slope (RGB, one in the mean for a way along the skin; 0.5 is level). It repeats, and is averaged away with the distance. */
export function waterLumps(): Data3DTexture {
  if (lumpMap) return lumpMap;
  const n = LUMP_CELLS, random = seededRandom(73019), cells = new Uint8Array(4 * n ** 3);
  const soft = (count: number) => {
    const grid = Float32Array.from({ length: count ** 3 }, () => random()), step = count / n;
    const ease = (t: number) => t * t * (3 - 2 * t), at = (x: number, y: number, z: number) => grid[(x % count) + count * ((y % count) + count * (z % count))];
    return (x: number, y: number, z: number) => {
      const [a, b, c] = [x, y, z].map((v) => Math.floor(v * step)), [u, v, w] = [x * step - a, y * step - b, z * step - c].map(ease);
      const row = (j: number, k: number) => at(a, b + j, c + k) * (1 - u) + at(a + 1, b + j, c + k) * u;
      return (row(0, 0) * (1 - v) + row(1, 0) * v) * (1 - w) + (row(0, 1) * (1 - v) + row(1, 1) * v) * w;
    };
  };
  const wide = soft(6), small = soft(11), height = new Float32Array(n ** 3), place = (x: number, y: number, z: number) => (x + n) % n + n * ((y + n) % n + n * ((z + n) % n));
  for (let z = 0; z < n; z += 1) for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) height[place(x, y, z)] = 0.68 * wide(x, y, z) + 0.32 * small(x, y, z);
  const slope = (x: number, y: number, z: number) => [height[place(x + 1, y, z)] - height[place(x - 1, y, z)], height[place(x, y + 1, z)] - height[place(x, y - 1, z)], height[place(x, y, z + 1)] - height[place(x, y, z - 1)]];
  let sum = 0;
  for (let z = 0; z < n; z += 1) for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) for (const v of slope(x, y, z)) sum += v * v;
  const mean = Math.sqrt(sum / (3 * n ** 3));
  for (let z = 0; z < n; z += 1) for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
    const i = 4 * place(x, y, z);
    slope(x, y, z).forEach((v, k) => { cells[i + k] = 255 * clamp(0.5 + v / (mean * SLOPE_RANGE), 0, 1); });
    cells[i + 3] = 255 * clamp(0.5 + 1.5 * (height[place(x, y, z)] - 0.5), 0, 1);
  }
  lumpMap = new Data3DTexture(cells, n, n, n);
  lumpMap.wrapS = lumpMap.wrapT = lumpMap.wrapR = RepeatWrapping;
  lumpMap.generateMipmaps = true;
  lumpMap.minFilter = LinearMipmapLinearFilter;
  lumpMap.magFilter = LinearFilter;
  lumpMap.needsUpdate = true;
  return lumpMap;
}
