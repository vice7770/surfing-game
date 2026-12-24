import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { NoColorSpace, Texture } from 'three';
import { describe, expect, it } from 'vitest';
import { PIECE_KIND, kindCells, pieceCell, readPieces, type PiecesInfo } from './piecesAsset';

const file = (name: string) => `public/assets/foam-engine/${name}`;
const info = JSON.parse(readFileSync(file('pieces.json'), 'utf8')) as PiecesInfo;
/** A picture's own bytes, for the PNGs our scripts write (8 bits, four channels) with any row filter. */
function png(name: string): { width: number; height: number; at(x: number, y: number, c: number): number } {
  const b = readFileSync(file(name));
  const width = b.readUInt32BE(16);
  const height = b.readUInt32BE(20);
  expect([b[24], b[25]]).toEqual([8, 6]);
  const parts: Buffer[] = [];
  for (let o = 8; o < b.length;) { const n = b.readUInt32BE(o); if (b.toString('latin1', o + 4, o + 8) === 'IDAT') parts.push(b.subarray(o + 8, o + 8 + n)); o += n + 12; }
  const raw = inflateSync(Buffer.concat(parts));
  const wide = width * 4;
  const out = new Uint8Array(wide * height);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < wide; x += 1) {
    const left = x > 3 ? out[y * wide + x - 4] : 0;
    const up = y ? out[(y - 1) * wide + x] : 0;
    const both = x > 3 && y ? out[(y - 1) * wide + x - 4] : 0;
    const p = left + up - both;
    const near = Math.abs(p - left) <= Math.abs(p - up) && Math.abs(p - left) <= Math.abs(p - both) ? left : Math.abs(p - up) <= Math.abs(p - both) ? up : both;
    out[y * wide + x] = raw[y * (wide + 1) + 1 + x] + [0, left, up, (left + up) >> 1, near][raw[y * (wide + 1)]];
  }
  return { width, height, at: (x, y, c) => out[y * wide + 4 * x + c] / 255 };
}
const picture = (width: number, height: number) => Object.assign(new Texture(), { image: { width, height } });

describe('the sheet of single pieces', () => {
  it('is read as numbers, not as colours, and the right way up', () => {
    const wide = info.cells[0] * info.pixels;
    const high = info.cells[1] * info.pixels;
    const asset = readPieces(info, picture(wide, high), picture(wide, high));
    for (const sheet of [asset.a, asset.b]) {
      expect(sheet.colorSpace).toBe(NoColorSpace);
      expect(sheet.flipY).toBe(false);
      expect(sheet.premultiplyAlpha).toBe(false);
      expect(sheet.generateMipmaps).toBe(true);
    }
    expect(asset.bytes).toBeLessThan(8 * 2 ** 20);
  });

  it('is refused when pictures and numbers do not fit', () => {
    const wide = info.cells[0] * info.pixels;
    const high = info.cells[1] * info.pixels;
    expect(() => readPieces(info, picture(wide, high), picture(wide, high / 2))).toThrow();
    const swap = (change: (piece: PiecesInfo['pieces'][number]) => object) => ({ ...info, pieces: info.pieces.map((piece) => ({ ...piece, ...change(piece) })) });
    const read = (said: PiecesInfo) => () => readPieces(said, picture(wide, high), picture(wide, high));
    expect(read(swap(() => ({})))).not.toThrow();
    expect(read({ ...info, pieces: info.pieces.slice(1) })).toThrow();
    // Two forms that changed places with another kind's: the program would draw a drop for a clump.
    expect(read(swap(({ cell }) => ({ cell: cell === 1 ? 20 : cell === 20 ? 1 : cell })))).toThrow();
    expect(read(swap(({ cell }) => (cell === 3 ? { light: [0, 0, 0, 0, 0, 0] } : {})))).toThrow();
  });

  it('gives every kind its own cells, at every age, and never one of another', () => {
    const seen = new Map<number, string>();
    for (const [name, kind] of Object.entries(PIECE_KIND)) for (let age = 0; age < 3; age += 1) for (let n = 0; n < 200; n += 1) {
      const cell = pieceCell(info, kind, (n + 0.5) / 200, age);
      expect(cell).toBeGreaterThanOrEqual(0);
      expect(cell).toBeLessThan(info.cells[0] * info.cells[1]);
      expect(seen.get(cell) ?? name).toBe(name);
      seen.set(cell, name);
    }
    expect(seen.size).toBe(info.cells[0] * info.cells[1]);
  });

  it('has clumps that are closed in the middle and torn at the rim, and that open with age', () => {
    const a = png('pieces-a.png');
    const cell = info.pixels;
    const [columns] = info.cells;
    const { count, ages } = kindCells(info, PIECE_KIND.clump);
    const share = (n: number, from: number, to: number) => {
      let full = 0;
      let all = 0;
      for (let y = 0; y < cell; y += 1) for (let x = 0; x < cell; x += 1) {
        const r = Math.hypot((x + 0.5) / cell - 0.5, (y + 0.5) / cell - 0.5) * 2;
        if (r < from || r >= to) continue;
        all += 1;
        full += a.at((n % columns) * cell + x, Math.floor(n / columns) * cell + y, 3);
      }
      return full / all;
    };
    for (let form = 0; form < count; form += 1) {
      const n = pieceCell(info, PIECE_KIND.clump, (form + 0.5) / count, 0);
      expect(share(n, 0, 0.25)).toBeGreaterThan(0.9);
      expect(share(n, 0.95, 1.5)).toBeLessThan(0.05);
      // Enough of its square that some hundred a square metre close (Blender's thinnest has 0.23, 0.27 in the mean), and not so
      // much that it is a disc.
      expect(share(n, 0, 1.5)).toBeGreaterThan(0.2);
      expect(share(n, 0, 1.5)).toBeLessThan(0.65);
      const old = pieceCell(info, PIECE_KIND.clump, (form + 0.5) / count, ages - 1);
      expect(share(old, 0, 1.5)).toBeLessThan(0.9 * share(n, 0, 1.5));
    }
  });
});
