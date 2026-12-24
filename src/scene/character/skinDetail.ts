import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { seededRandom } from '../../wave/random';

let detail: DataTexture | undefined;

/** Shared, tileable pore slopes (RG), flushing (B) and sun pigment (A).
 * Average the slopes before shading so subpixel pores don't sparkle. */
export function skinDetail(): DataTexture {
  if (detail) return detail;
  const random = seededRandom(32859);
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  const index = (x: number, y: number) => (y & 255) * size + (x & 255);
  const heights = Float32Array.from({ length: size * size }, () => random());
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = index(x, y) * 4;
      pixels[i] = 128 + 126 * (heights[index(x + 1, y)] - heights[index(x - 1, y)]);
      pixels[i + 1] = 128 + 126 * (heights[index(x, y + 1)] - heights[index(x, y - 1)]);
      pixels[i + 2] = 128;
    }
  }
  for (let k = 0; k < 180; k++) {
    const x = random() * size, y = random() * size;
    const flush = k < 90;
    const radius = flush ? 6 + random() * 22 : 0.8 + random() * 2.8;
    const strength = flush ? (random() - 0.5) * 135 : random() * 240;
    for (let v = Math.floor(y - radius); v <= y + radius; v++) {
      for (let u = Math.floor(x - radius); u <= x + radius; u++) {
        const d = ((u - x) ** 2 + 1.4 * (v - y) ** 2) / (radius * radius);
        if (d >= 1) continue;
        const i = index(u, v) * 4 + (flush ? 2 : 3);
        pixels[i] = Math.min(255, Math.max(0, pixels[i] + strength * (1 - d) ** 2));
      }
    }
  }
  detail = new DataTexture(pixels, size, size);
  detail.wrapS = detail.wrapT = RepeatWrapping;
  detail.generateMipmaps = true;
  detail.minFilter = LinearMipmapLinearFilter;
  detail.magFilter = LinearFilter;
  detail.needsUpdate = true;
  return detail;
}
