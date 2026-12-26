import { describe, expect, it } from 'vitest';
import { CURL_FIELD as C, CURL_STRIDE } from '../wave/SpillingCurl';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE } from '../wave/steepMap';
import { LIP_GOES, SteepLip } from './steepLip';

/** One wave along x -20 to 24, its crest at z -80, with `share` of the wall's shape in every lane. */
function lanesAt(share: number): Float32Array {
  const lanes = new Float32Array(STEEP_FLOATS);
  lanes.set([-20, STEEP_LANES, -95, -60, -10, -1, 7]);
  for (let n = 0; n < STEEP_LANES; n += 1) lanes.set([-80, 5, 2.2, 1.6, -0.8, 0.4, share, 8], STEEP_HEAD + n * STEEP_LANE_STRIDE);
  return lanes;
}

/** The sea's lip at x 0 as its wave throws it, clear and 0.4 s old. */
function lip(x = 0): Float32Array {
  const s = new Float32Array(CURL_STRIDE);
  s[C.x] = x; s[C.z] = -80; s[C.length] = 1.65; s[C.width] = 0.65; s[C.thickness] = 0.15; s[C.height] = 2.2; s[C.age] = 0.4; s[C.wave] = 7;
  return s;
}

const over = (share: number, pieces: boolean, x = 0) => Float32Array.from(new SteepLip().over(lip(x), 1, lanesAt(share), () => 1, pieces));

describe('the sea\'s lip on the steep face', () => {
  it('stays the sea\'s own, to the bit, where no wall stands', () => {
    expect(over(0, true)).toEqual(lip());
    expect(over(0.6, true, 60)).toEqual(lip(60));
  });

  it('goes with the live foam on between two small shares of the wall, never at once', () => {
    expect(over(LIP_GOES.from, true)[C.white]).toBe(0);
    expect(over(LIP_GOES.gone + 1e-4, true)[C.white]).toBe(1);
    expect(over(0.18, true)[C.white]).toBe(1);
    // A wall grows by 0.9 of its shape a second at the most (`SHARE.rate`): in a sixtieth of a second no more than a third of the lip goes.
    let before = 0;
    for (let share = 0; share < 0.13; share += 0.9 / 60) {
      const white = over(share, true)[C.white];
      expect(white - before).toBeGreaterThanOrEqual(0);
      expect(white - before).toBeLessThan(0.34);
      before = white;
    }
    expect(before).toBe(1);
  });

  it('is left to today\'s foam as it was: it lands under its own crest and whitens there', () => {
    const today = over(0.18, false);
    expect(today[C.white]).toBeLessThan(0.1);
    expect(today[C.length]).toBeLessThan(1.65);
    expect(today[C.width]).toBeGreaterThan(0);
  });
});
