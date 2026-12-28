import { describe, expect, it } from 'vitest';
import { nextWord } from './nextWord';

const box = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });

describe('one step with an arrow on a page of the magazine', () => {
  // The main menu at 1440 by 810, as it stands: the big word is much wider than the ones under it.
  const words = { surf: box(0, 144, 457, 232), school: box(0, 409, 301, 70), multiplayer: box(0, 475, 291, 70), logbook: box(0, 541, 241, 70), lab: box(54, 736, 75, 29), settings: box(157, 736, 62, 29), full: box(246, 736, 80, 29), sound: box(354, 736, 76, 29), steam: box(1107, 586, 203, 29) };
  const names = Object.keys(words) as (keyof typeof words)[], rects = Object.values(words);
  const step = (from: keyof typeof words, direction: Parameters<typeof nextWord>[2]) => { const next = nextWord(rects, names.indexOf(from), direction); return next === undefined ? undefined : names[next]; };

  it('goes down through the words one by one, and back up', () => {
    const down = ['surf', 'school', 'multiplayer', 'logbook'] as const;
    down.slice(1).forEach((word, n) => {
      expect(step(down[n], 'down')).toBe(word);
      expect(step(word, 'up')).toBe(down[n]);
    });
    expect(['lab', 'settings']).toContain(step('logbook', 'down'));
    expect(step('lab', 'up')).toBe('logbook');
  });

  it('goes along the small words, and has none beyond the last', () => {
    expect([step('lab', 'right'), step('settings', 'right'), step('full', 'right')]).toEqual(['settings', 'full', 'sound']);
    expect(step('lab', 'left')).toBeUndefined();
    expect(step('surf', 'up')).toBeUndefined();
    expect(step('steam', 'right')).toBeUndefined();
  });

  it('reaches every word from the first', () => {
    const found = new Set<keyof typeof words>(['surf']);
    for (const word of found) for (const direction of ['up', 'down', 'left', 'right'] as const) { const next = step(word, direction); if (next) found.add(next); }
    expect([...found].sort()).toEqual([...names].sort());
  });
});
