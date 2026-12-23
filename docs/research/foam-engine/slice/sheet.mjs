// The sprite sheet of the baked particles, made up until Blender's own is there: node sheet.mjs <out.png>
// 4 x 4 cells of 128, from the upper left: eight torn clumps, two round drops and two stretched ones (along the cell's
// width), four of mist. Red and green the normal (green up), blue how light in its own hollows, alpha how much it covers.
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const CELL = 128, SIDE = 4 * CELL;
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => {
  const i = Math.floor(x), j = Math.floor(y), e = (t) => t * t * (3 - 2 * t), a = e(x - i), b = e(y - j);
  return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b;
};
const rough = (x, y, s) => (noise(x, y, s) + 0.5 * noise(2.1 * x, 2.1 * y, s + 1) + 0.25 * noise(4.3 * x, 4.3 * y, s + 2) + 0.12 * noise(8.7 * x, 8.7 * y, s + 3)) / 1.87;
const smooth = (l, h, v) => { const t = Math.min(1, Math.max(0, (v - l) / (h - l))); return t * t * (3 - 2 * t); };
/** Each clump's crumbs: where, how wide, how far up the pile. */
const CRUMBS = Array.from({ length: 8 }, (_, cell) => {
  const long = 1 + 0.9 * hash(cell, 1, 91), turn = 3.1416 * hash(cell, 2, 91);
  return Array.from({ length: 260 }, (_, n) => {
    const a = 6.283 * hash(n, cell, 11), d = hash(n, cell, 12) ** 1.1 * 0.86, w = 0.018 + 0.13 * hash(n, cell, 13) ** 4 * (1.15 - d);
    const u = d * Math.cos(a), v = (d * Math.sin(a)) / long;
    return [u * Math.cos(turn) - v * Math.sin(turn), u * Math.sin(turn) + v * Math.cos(turn), w, 0.35 * (1 - d) * hash(n, cell, 14)];
  });
});
/** How far a cell stands out at a place, -1 ... 1 across it, and how much it covers there. */
function form(cell, x, y) {
  const r = Math.hypot(x, y), rim = smooth(0.97, 0.8, r);
  if (cell < 8) {
    // Crumbs of foam: close together and piled up in the middle, single at the rim.
    let h = 0, cover = 0;
    for (const [px, py, w, up] of CRUMBS[cell]) {
      const off = Math.hypot(x - px, y - py) * (0.75 + 1.1 * noise(21 * x + 7 * px, 21 * y + 7 * py, 77 + cell)) / w;
      if (off >= 1) continue;
      h = Math.max(h, up + w * Math.sqrt(1 - off * off));
      cover = Math.max(cover, smooth(1, 0.6, off));
    }
    return [1.5 * h + 0.06 * rough(12 * x, 12 * y, 57 + cell), cover * rim];
  }
  if (cell < 12) {
    const q = cell < 10 ? Math.hypot(x, y * (cell === 9 ? 1.2 : 1)) : Math.hypot(x, y * (cell === 10 ? 1.7 : 2) * (1 + 0.35 * x));
    return [Math.sqrt(Math.max(0, 1 - q * q)), smooth(1, 0.75, q) * rim];
  }
  const cloud = rough(2.2 * x + 5, 2.2 * y + 5, 211 + cell);
  return [0.5 * cloud, (1 - r * r) ** 2 * smooth(0.2, 0.75, cloud) * rim * (r < 1 ? 1 : 0)];
}
const pixels = Buffer.alloc(SIDE * (4 * SIDE + 1));
for (let cell = 0; cell < 16; cell += 1) for (let j = 0; j < CELL; j += 1) for (let i = 0; i < CELL; i += 1) {
  const x = ((i + 0.5) / CELL) * 2 - 1, y = 1 - ((j + 0.5) / CELL) * 2, e = 2 / CELL;
  const [h, cover] = form(cell, x, y);
  const strong = cell < 8 ? 0.9 : cell < 12 ? 0.6 : 0.5;
  const nx = (strong * (form(cell, x - e, y)[0] - form(cell, x + e, y)[0])) / (2 * e), ny = (strong * (form(cell, x, y - e)[0] - form(cell, x, y + e)[0])) / (2 * e), long = Math.hypot(nx, ny, 1);
  let round = 0;
  for (let n = 0; n < 12; n += 1) round += Math.max(0, form(cell, x + 0.14 * Math.cos(n * 0.5236), y + 0.14 * Math.sin(n * 0.5236))[0] - h) / 12;
  const o = (Math.floor(cell / 4) * CELL + j) * (4 * SIDE + 1) + 1 + 4 * ((cell % 4) * CELL + i);
  pixels.set([127.5 + (127.5 * nx) / long, 127.5 + (127.5 * ny) / long, 255 * Math.max(0.25, 1 - 2.6 * round), 255 * cover].map(Math.round), o);
}
const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), b = Buffer.alloc(body.length + 8); b.writeUInt32BE(data.length); body.copy(b, 4); b.writeUInt32BE(crc32(body), body.length + 4); return b; };
const head = Buffer.alloc(13);
head.writeUInt32BE(SIDE, 0); head.writeUInt32BE(SIDE, 4); head.set([8, 6, 0, 0, 0], 8);
writeFileSync(process.argv[2], Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(pixels, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
