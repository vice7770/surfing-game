import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { LatePicture, jumped, shorten } from './latePicture';

const STEP = 1 / 60;
/** How late each of these pictures is, ms. */
const late = (...steps: number[]) => {
  const pictures = new LatePicture();
  return steps.map((n) => Math.round(1000 * pictures.by(n * STEP)));
};

describe('a late picture', () => {
  it('is one that took longer than usual, by the time beyond that', () => {
    expect(late(1, 1, 6, 1, 1)).toEqual([0, 0, 83, 0, 0]);
    // A second one straight after it is late too; two pictures of a step's length between two steps are not.
    expect(late(1, 1, 6, 6, 1)).toEqual([0, 0, 83, 83, 0]);
    expect(late(0.4, 0.4, 1, 0.4)).toEqual([0, 0, 0, 0]);
  });

  it('is none on a display that is slow all the time', () => {
    expect(late(2, 2, 2, 2, 2).slice(2)).toEqual([0, 0, 0]);
    expect(late(3, 3, 3, 3, 3).slice(2)).toEqual([0, 0, 0]);
  });

  it('is none while the clock stands still, nor the first after it', () => {
    expect(late(1, 1, 0, 0, 1)).toEqual([0, 0, 0, 0, 0]);
  });

  it('has its jump in the middle of what went unseen, and may have gone the further the more pictures that were', () => {
    expect(jumped(0, Number.NaN)).toEqual({ ago: 0, missed: 0 });
    expect(jumped(0, STEP / 2)).toEqual({ ago: 0, missed: 0 });
    expect(jumped(3 * STEP, Number.NaN).ago).toBeCloseTo(1.5 * STEP, 12);
    expect(jumped(3 * STEP, Number.NaN).missed).toBeCloseTo((1 + 2 + 3) * STEP, 12);
  });

  it('has a new phase\'s jump where that began, if the ride tells it', () => {
    expect(jumped(3 * STEP, 2 * STEP)).toEqual({ ago: 2 * STEP, missed: 2 * STEP });
    // Begun in the first picture not seen; and long before, which is no news.
    expect(jumped(3 * STEP, 3.5 * STEP)).toEqual({ ago: 3 * STEP, missed: 3 * STEP });
    expect(jumped(3 * STEP, 9 * STEP).ago).toBeCloseTo(1.5 * STEP, 12);
  });

  it('takes from a jump what went unseen, but no more than its goal left its own path by', () => {
    expect(shorten(new Vector3(0, 3, 4), 2, 10).toArray()).toEqual([0, expect.closeTo(1.8, 12), expect.closeTo(2.4, 12)]);
    expect(shorten(new Vector3(0, 3, 4), 2, 0).length()).toBeCloseTo(5, 12);
    expect(shorten(new Vector3(0, 3, 4), 9, 10).length()).toBe(0);
  });
});
