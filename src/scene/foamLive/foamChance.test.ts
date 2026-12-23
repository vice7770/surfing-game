import { describe, expect, it } from 'vitest';
import { EDDY_SIZES, FoamEddies, foamChancePicture, foamDice } from './foamChance';

describe('the shared chance of the live foam', () => {
  it('keeps two layers that follow each other, so one look gives both ends of a step in time', () => {
    const data = foamChancePicture().image.data as Uint8Array;
    const at = (x: number, y: number, c: number) => data[4 * (((y % 256) * 256) + (x % 256)) + c];
    for (const [x, y] of [[0, 0], [17, 200], [255, 255]]) expect(at(x, y, 1)).toBe(at(x + 57, y + 113, 0));
    let sum = 0, square = 0;
    const own = 4 * 256 * 256;
    for (let i = 0; i < own; i += 4) { const v = data[i] / 127.5 - 1; sum += v; square += v * v; }
    expect(Math.abs((4 * sum) / own)).toBeLessThan(0.01);
    expect((4 * square) / own).toBeCloseTo(1 / 3, 1);
    expect(foamDice(1, 2, 3)).not.toBe(foamDice(2, 1, 3));
  });

  it('repeats past its last row, and has the four corners of a place in one look', () => {
    const data = foamChancePicture().image.data as Uint8Array;
    const at = (x: number, y: number, c: number) => data[4 * (y * 256 + x) + c];
    for (const x of [0, 91, 255]) for (const c of [0, 1, 2, 3]) expect(at(x, 256, c)).toBe(at(x, 0, c));
    for (const [x, y] of [[0, 0], [17, 200], [255, 40], [3, 255], [255, 255]]) {
      expect([0, 1, 2, 3].map((c) => at(x, 512 + y, c))).toEqual([[0, 0], [1, 0], [0, 1], [1, 1]].map(([right, up]) => at((x + right) % 256, (y + up) % 256, 0)));
    }
  });

  it('gives every size of eddy the same strength, without sources, at any time', () => {
    const eddies = new FoamEddies(), data = eddies.picture.image.data as Float32Array;
    const strong: number[] = [];
    for (let t = 0; t < 40; t += 1) {
      eddies.at(3.7 * t, 1, 0.6, 0.5);
      for (let row = 0; row < EDDY_SIZES; row += 1) {
        let square = 0;
        for (let i = 0; i < 16; i += 1) {
          const [x, y, z, , wx, wy, wz] = data.subarray(8 * (row * 16 + i), 8 * (row * 16 + i) + 8);
          square += 0.5 * (x * x + y * y + z * z);
          // It pushes across its own direction: that way water flows round and nowhere out of nothing.
          expect(Math.abs(x * wx + y * wy + z * wz)).toBeLessThan(0.01 * Math.hypot(wx, wy, wz));
        }
        strong.push(Math.sqrt(square));
      }
    }
    for (const s of strong) expect(s).toBeCloseTo(1, 2);
  });
});
