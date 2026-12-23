import { describe, expect, it } from 'vitest';
import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';
import { FOAM_CLOSING, FOAM_FAR_BEHIND, FOAM_FAR_CELLS, FoamRows, frontsNeed, pickFar, pickFronts } from './foamPick';

/** Fronts a metre wide along x, each with `foam` m2. */
const line = (foams: number[]) => {
  const front = new Float32Array(foams.length * FOAM_FRONT_STRIDE);
  foams.forEach((foam, n) => { const o = n * FOAM_FRONT_STRIDE; front[o + R.x] = n; front[o + R.width] = 1; front[o + R.foam] = foam; front[o + R.length] = foam > 0 ? 1 : 0; });
  return front;
};
const grain = (far: number) => Math.max(0.035, 0.004 * far);

describe('which front an empty place looks at', () => {
  it('asks for more places the more foam there is and the smaller its pieces are', () => {
    const eye = { x: 0, y: 2, z: 5 }, one = frontsNeed(line([0.25]), 1, eye, () => 0.05);
    expect(one).toBeCloseTo(0.25 / 0.05 ** 3, 0);
    expect(frontsNeed(line([0.25, 0, 0.25]), 3, eye, () => 0.05)).toBeCloseTo(2 * one, 0);
    expect(frontsNeed(line([0.25]), 1, eye, () => 0.1)).toBeCloseTo(one / 8, 0);
  });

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

describe('the fronts beyond the grid', () => {
  /** Fronts that run toward the beach: where along it, how far out, how wide and with how much foam. */
  const fronts = (all: [x: number, z: number, width: number, foam: number][]) => {
    const front = new Float32Array(all.length * FOAM_FRONT_STRIDE);
    all.forEach(([x, z, width, foam], n) => { const o = n * FOAM_FRONT_STRIDE; front[o + R.x] = x; front[o + R.z] = z; front[o + R.normalZ] = 1; front[o + R.width] = width; front[o + R.foam] = foam; front[o + R.length] = 2; });
    return front;
  };
  const pick = (all: Parameters<typeof fronts>[0], from = 96) => { const into = new Float32Array(FOAM_FAR_CELLS * FOAM_FAR_BEHIND); const held = pickFar(fronts(all), all.length, { x: 0, z: 0 }, from, into); return { held, at: (x: number) => [0, 1].map((k) => into[((x % FOAM_FAR_CELLS) + FOAM_FAR_CELLS) % FOAM_FAR_CELLS + k * FOAM_FAR_CELLS] - 1) }; };

  it('gives every metre of a front its row, on both sides of the zero, and none near the eye', () => {
    const { held, at } = pick(Array.from({ length: 200 }, (_, n) => [-200 + 2 * n, -60, 2, 1] as [number, number, number, number]));
    for (const x of [-180, -101, 100, 150]) { expect(at(x)[0]).toBeGreaterThanOrEqual(0); expect(Math.abs(-200 + 2 * at(x)[0] - x - 0.5)).toBeLessThanOrEqual(1.5); expect(at(x)[1]).toBe(-1); }
    expect(at(0)[0]).toBe(-1);
    expect(held).toBeGreaterThan(190);
  });

  it('keeps two fronts behind each other in the same order, whichever row comes first', () => {
    expect(pick([[150, -120, 1, 1], [150, -40, 1, 1]]).at(150)).toEqual([0, 1]);
    expect(pick([[150, -40, 1, 1], [150, -120, 1, 1]]).at(150)).toEqual([1, 0]);
    // Of three, the two with most foam.
    expect(pick([[150, -40, 1, 1], [150, -120, 1, 0.1], [150, -200, 1, 2]]).at(150)).toEqual([2, 0]);
  });

  it('takes the larger foam where two rows of one front share a metre, and leaves out what holds none', () => {
    expect(pick([[150, -40, 1, 1], [150.2, -41, 1, 2]]).at(150)).toEqual([1, -1]);
    expect(pick([[150, -40, 1, 0]]).held).toBe(0);
  });
});

describe('the rows of the ring in use', () => {
  const rows = () => new FoamRows(32, 240, 512, 6000);
  const go = (r: FoamRows, needs: number, seconds: number, each?: () => void) => { for (let t = 0; t < seconds - 1e-6; t += 1 / 60) { r.take(needs, 1 / 60); each?.(); } };

  it('opens at once what the fronts need, and all of it when they need more than there is', () => {
    const r = rows();
    r.take(9000, 1 / 60);
    expect(r.open).toBe(32 + 16 * Math.ceil(15000 / 8192));
    expect(r.filled).toBe(r.open);
    r.take(3e5, 1 / 60);
    expect([r.open, r.filled]).toEqual([240, 240]);
  });

  it('gives a row up only after it has been closed for as long as its pieces may take to go', () => {
    const r = rows();
    go(r, 3e5, 1);
    const closed = new Array(240).fill(0);
    // The need swings, falls away and comes back.
    for (const [needs, seconds] of [[20000, 1.5], [60000, 1], [9000, 3], [40000, 0.5], [9000, 12], [0, 12]]) {
      go(r, needs, seconds, () => {
        for (let row = 32; row < 240; row += 1) {
          closed[row] = row >= r.open ? closed[row] + 1 / 60 : 0;
          if (row >= r.filled) expect(closed[row]).toBeGreaterThan(FOAM_CLOSING);
        }
        expect(r.filled).toBeGreaterThanOrEqual(r.open);
      });
    }
    expect([r.open, r.filled]).toEqual([32, 32]);
  });

  it('thins the foam slowly and never closes for a moment of less', () => {
    const r = rows();
    go(r, 3e5, 1);
    r.take(9000, 1 / 60);
    expect(r.open).toBe(240);
    go(r, 9000, 1);
    expect(r.open).toBeGreaterThan(140);
  });
});
