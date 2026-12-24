import { CanvasTexture, RepeatWrapping, Texture } from 'three';
import { seededRandom } from '../../wave/random';

let print: Texture | undefined;

/** Monochrome palm print, dyed in the shader. Paint once, then use the
 * GPU's mip chain to filter individual leaflets at chase distance. */
export function surfPrint(): Texture {
  if (print) return print;
  if (typeof document === 'undefined') return new Texture();
  const tile = document.createElement('canvas');
  const size = tile.width = tile.height = 768;
  const ctx = tile.getContext('2d');
  if (!ctx) return new Texture();
  const random = seededRandom(431);
  const ink = (value: number) => 'rgb(' + [value, value, value].join(',') + ')';
  ctx.fillStyle = ink(42);
  ctx.fillRect(0, 0, size, size);
  for (let n = 0; n < 37; n++) {
    const x = random() * size, y = random() * size;
    const angle = random() * Math.PI * 2;
    const length = 200 + random() * 310;
    const stem = new Path2D();
    stem.moveTo(0, 0);
    stem.quadraticCurveTo(length * 0.5, -81, length, 0);
    const leaves = new Path2D();
    for (const side of [-1, 1]) {
      for (let k = 1; k < 20; k++) {
        const t = (k + random() * 0.45) / 21;
        const u = length * t, v = -162 * t * (1 - t);
        const span = (62 + 89 * random()) * Math.sin(Math.PI * t) ** 0.65;
        const endX = u + span * (0.25 + 0.68 * t), endY = v + side * span * (1.0 - t * 0.44);
        const midX = u + 0.19 * span, midY = v + 0.89 * (endY - v);
        leaves.moveTo(u, v);
        leaves.quadraticCurveTo(midX - 10, midY, endX, endY);
        leaves.quadraticCurveTo(midX + length * 0.047, midY, u + 6, v);
        leaves.closePath();
      }
    }
    const tone = n % 3 ? 68 + random() * 169 : 4 + random() * 29;
    ctx.fillStyle = ink(tone);
    ctx.strokeStyle = ink(tone * 0.75);
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.6 + 0.32 * random();
    for (const i of [-size, 0, size]) for (const j of [-size, 0, size]) {
      ctx.setTransform(1, 0, 0, 1, x + i, y + j);
      ctx.rotate(angle);
      ctx.fill(leaves);
      ctx.stroke(stem);
    }
  }
  print = new CanvasTexture(tile);
  print.wrapS = print.wrapT = RepeatWrapping;
  print.anisotropy = 4;
  return print;
}
