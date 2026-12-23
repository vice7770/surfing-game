import { describe, expect, it } from 'vitest';
import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import { pickFronts } from './foamPick';

/** Fronts a metre wide along x, each with `foam` m2. */
const line = (foams: number[]) => {
  const front = new Float32Array(foams.length * FOAM_FRONT_STRIDE);
  foams.forEach((foam, n) => { const o = n * FOAM_FRONT_STRIDE; front[o + R.x] = n; front[o + R.width] = 1; front[o + R.foam] = foam; front[o + R.length] = foam > 0 ? 1 : 0; });
  return front;
};
const grain = (far: number) => Math.max(0.035, 0.004 * far);

describe('which front an empty place looks at', () => {
  it('is picked as often as it says, and by the pieces it needs', () => {
    const front = line(Array.from({ length: 200 }, () => 0.5));
    const seen = new Array(200).fill(0), said = new Array(200).fill(0);
    const into = new Float32Array(2 * 256);
    for (let turn = 0; turn < 4000; turn += 1) {
      expect(pickFronts(front, 200, { x: 0, y: 1, z: 0 }, grain, into, (turn + 0.5) / 4000)).toBe(true);
      for (let n = 0; n < 256; n += 1) { seen[into[2 * n]] += 1 / 256 / 4000; said[into[2 * n]] = into[2 * n + 1]; }
    }
    // Some thousand looks at the nearest, a hundred at the one 60 m away.
    for (const n of [0, 5, 20, 60]) expect(seen[n] / said[n]).toBeCloseTo(1, 1);
    expect(said.reduce((a, b) => a + b)).toBeCloseTo(1, 4);
    // Twenty times as many a metre before the eye as 24 m away.
    expect(said[2] / said[24]).toBeCloseTo((0.096 / 0.035) ** 3, 0);
  });

  it('passes over fronts without foam, and says when there is none', () => {
    const into = new Float32Array(2 * 64);
    expect(pickFronts(line([0, 0.3, 0]), 3, { x: 0, y: 1, z: 0 }, grain, into)).toBe(true);
    for (let n = 0; n < 64; n += 1) expect([into[2 * n], into[2 * n + 1]]).toEqual([1, 1]);
    expect(pickFronts(line([0, 0]), 2, { x: 0, y: 1, z: 0 }, grain, into)).toBe(false);
    expect(Math.max(...into)).toBe(0);
  });
});
