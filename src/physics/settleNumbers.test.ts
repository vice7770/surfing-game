import { describe, expect, it } from 'vitest';
import { settleNumbers } from './settleNumbers';

describe('settleNumbers', () => {
  it('leaves every value as it is, through a ring of objects, lists, typed arrays, and what may not be written', () => {
    let asked = 0;
    const held = Object.freeze({ depth: 3 }), list = [{ a: 1 }, undefined, { a: 2.5 }], floats = new Float64Array([1, 2]);
    const thing: Record<string, unknown> = { none: 0, less: -0, most: Infinity, nothing: Number.NaN, half: 0.5, whole: 7, word: 'a', no: undefined, held, list, floats, get told() { asked += 1; return 1; } };
    thing.itself = thing;
    const before = { ...thing };
    asked = 0;
    settleNumbers(thing);
    expect(asked).toBe(0);
    for (const key of Object.keys(before)) expect(Object.is(thing[key], before[key]), key).toBe(true);
    expect(held).toEqual({ depth: 3 });
    expect(list).toEqual([{ a: 1 }, undefined, { a: 2.5 }]);
    expect([...floats]).toEqual([1, 2]);
  });
});
