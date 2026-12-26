import { describe, expect, it } from 'vitest';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, SteepMap, SteepStack, emptyLane, steepForward, writeLane } from './steepMap';
import { SteepOrder } from './steepOrder';

/** Each wave: its number, its crest at x 0 and how that runs along the shore, m a metre, and its share. */
interface Wave { id: number; zc: number; slant?: number; g?: number; slot?: number }

function lanes(waves: readonly Wave[]): Float64Array {
  const data = new Float64Array(STEEP_FLOATS);
  waves.forEach(({ id, zc, slant = 0, g = 0.8, slot }, i) => {
    const head = (slot ?? i) * STEEP_SLOT_FLOATS;
    data.set([-22, STEEP_LANES, -200, 200, -10, -1, id], head);
    for (let n = 0; n < STEEP_LANES; n += 1) {
      const lane = { ...emptyLane(), zc: zc + slant * (STEEP_LANE_SPACING * n - 22), L: 8, m: 3.5, top: 1.4, low: -0.3, g, c: 6 };
      lane.d = steepForward(lane, 0.5);
      writeLane(data, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
    }
  });
  return data;
}
/** The waves' numbers in the order their shapes are laid. */
const told = (order: SteepOrder, ...waves: Wave[]): number[] => {
  const data = lanes(waves), map = new SteepMap(data);
  order.rank(data);
  return waves.map(({ id, slot }, i) => ({ id, rank: map.rank(slot ?? i) })).sort((a, b) => a.rank - b.rank).map(({ id }) => id);
};

describe('the order of the waves that move the same water', () => {
  it('is one for their whole length: where two crests cross the water has no step along the shore', () => {
    const data = lanes([{ id: 1, zc: -100, slant: -0.1 }, { id: 2, zc: -99.7, slant: 0.1, g: 0.5 }]), stack = new SteepStack(), at = { z: 0, y: 0 };
    new SteepOrder().rank(data);
    const map = new SteepMap(data), high = (x: number, z: number): number => { stack.at(map, x); return stack.put(stack.own(z), 0.2 * Math.sin(0.4 * z), at).y; };
    let step = 0;
    // (The crests meet at x -1.5.) Two lines a tenth of a millimetre apart, everywhere along the shore.
    for (let x = -16; x < 16; x += 0.5) for (let z = -112; z < -76; z += 0.25) for (const mid of [x, -1.5]) step = Math.max(step, Math.abs(high(mid + 5e-5, z) - high(mid - 5e-5, z)));
    expect(step).toBeLessThan(0.002);
  });

  it('puts the one further out first, whichever slot it has, by where they stand over the length they share', () => {
    expect(told(new SteepOrder(), { id: 1, zc: -100 }, { id: 2, zc: -90 })).toEqual([1, 2]);
    expect(told(new SteepOrder(), { id: 1, zc: -90 }, { id: 2, zc: -100 })).toEqual([2, 1]);
    expect(told(new SteepOrder(), { id: 1, zc: -90, slot: 2 }, { id: 2, zc: -100, slot: 0 })).toEqual([2, 1]);
    expect(told(new SteepOrder(), { id: 3, zc: -80 }, { id: 1, zc: -100 }, { id: 2, zc: -90 })).toEqual([1, 2, 3]);
    // Of two equally far out the one in the later slot lies on top.
    expect(told(new SteepOrder(), { id: 9, zc: -90 }, { id: 2, zc: -90 })).toEqual([9, 2]);
  });

  it('is kept while they share water, however far the one has run past the other, and given anew once they have shared none', () => {
    const order = new SteepOrder();
    expect(told(order, { id: 1, zc: -109 }, { id: 2, zc: -100 })).toEqual([1, 2]);
    for (let zc = -108; zc < -82; zc += 1) expect(told(order, { id: 1, zc }, { id: 2, zc: -100 }), `${zc + 100} m past it`).toEqual([1, 2]);
    // From 34 m apart on (foot at 8 m, 12 m more, 10 m behind the other's crest, 4 m to spare) neither moves the other's water.
    expect(told(order, { id: 1, zc: -65 }, { id: 2, zc: -100 })).toEqual([2, 1]);
    expect(told(order, { id: 1, zc: -84 }, { id: 2, zc: -100 })).toEqual([2, 1]);
    // Without a share on the same lines they share none either.
    expect(told(order, { id: 1, zc: -110, g: 0 }, { id: 2, zc: -100 })).toEqual([1, 2]);
    // Another wave in the same slot is another pair.
    expect(told(order, { id: 1, zc: -105 }, { id: 3, zc: -110 })).toEqual([3, 1]);
  });

  it('is set before two waves move the same water at all: a wave that begins on a crest that has one stays where it was put from its first share on', () => {
    const order = new SteepOrder();
    expect(told(order, { id: 1, zc: -100 }, { id: 2, zc: -99, g: 0 })).toEqual([1, 2]);
    expect(told(order, { id: 1, zc: -100 }, { id: 2, zc: -99, g: 1e-6 })).toEqual([1, 2]);
    for (let g = 0.1; g < 1; g += 0.1) expect(told(order, { id: 1, zc: -100 }, { id: 2, zc: -99 - 8 * g, g })).toEqual([1, 2]);
  });

  it('goes round no circle of three: the older answers stand and the new pair takes the one they give', () => {
    const order = new SteepOrder(), far = 60;
    // 1 before 2, and 2 before 3, while 1 and 3 share none.
    expect(told(order, { id: 1, zc: -120 }, { id: 2, zc: -100 }, { id: 3, zc: -80 })).toEqual([1, 2, 3]);
    // 1 runs past both of them, or 3 falls behind both: seen by itself the pair would now be 3 before 1.
    expect(told(order, { id: 1, zc: -82 }, { id: 2, zc: -100 }, { id: 3, zc: -90 })).toEqual([1, 2, 3]);
    expect(told(order, { id: 1, zc: -90 }, { id: 2, zc: -90 }, { id: 3, zc: -100 })).toEqual([1, 2, 3]);
    // Once 2 is far off, the two others keep what they were told, until they too have been apart.
    expect(told(order, { id: 1, zc: -90 }, { id: 2, zc: -100 - far }, { id: 3, zc: -100 })).toEqual([2, 1, 3]);
    expect(told(order, { id: 1, zc: -90 }, { id: 2, zc: -100 - far }, { id: 3, zc: -100 - far })).toEqual([2, 3, 1]);
    expect(told(order, { id: 1, zc: -90 }, { id: 2, zc: -100 - far }, { id: 3, zc: -100 })).toEqual([2, 3, 1]);
  });

  it('always gives each wave its own rank, whatever three waves do', () => {
    let seed = 7;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const order = new SteepOrder(), at = [-120, -100, -80], going = [0, 0, 0], kept = new Map<string, boolean>();
    for (let n = 0; n < 4000; n += 1) {
      for (let k = 0; k < 3; k += 1) { if (random() < 0.05) going[k] = 1.5 * random() - 0.75; at[k] = Math.min(-60, Math.max(-140, at[k] + going[k])); }
      const list = told(order, ...at.map((zc, k) => ({ id: k + 1, zc })));
      expect([...list].sort()).toEqual([1, 2, 3]);
      // No two of them change places while they share water.
      for (const [a, b] of [[1, 2], [1, 3], [2, 3]]) {
        const first = list.indexOf(a) < list.indexOf(b), key = `${a} ${b}`;
        if (Math.abs(at[a - 1] - at[b - 1]) > 34) kept.delete(key);
        else { if (kept.has(key)) expect(first).toBe(kept.get(key)); kept.set(key, first); }
      }
    }
  });
});
