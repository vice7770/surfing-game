import { describe, expect, it } from 'vitest';
import type { ClipMove } from './timing-clips';
import { picture } from './timing-picture';
import { apartIn, apartRides, clipSpread, gaps, linesFor, spread, table, type OurMove } from './timing-table';

const clip = (n: number, measures: Record<string, number | null>, checked: string[] = []): ClipMove => ({ clip: n, readers: ['A'], move: 'bottom-top', ride: 1, at: 0, checked, moments: {}, why: {}, measures });
const mine = (ride: string, measures: Record<string, number | null>, list: 'a' | 'b' = 'a'): OurMove => ({ list, ride, size: 'medium', move: 'bottom-top', moments: {}, why: {}, measures });
const sides = (clips: ClipMove[], ours: OurMove[]) => ({ clips, published: [], older: [], ours });

describe('the time map, side by side', () => {
  it('gives the middle and the whole range of a few, the middle eighty of a hundred of many, and leaves out what is missing', () => {
    expect(spread([3, null, 1, undefined, 2])).toEqual({ middle: 2, low: 1, high: 3, n: 3 });
    const many = spread(Array.from({ length: 101 }, (_, i) => i))!;
    expect(many.low).toBeCloseTo(10, 6); expect(many.high).toBeCloseTo(90, 6);
    expect(spread([null, Number.NaN])).toBeNull();
  });
  it('lets every clip count once, however many turns it has, and says when both ends were looked at again', () => {
    const s = clipSpread([clip(52, { 'C0-T1': 0.5 }, ['C0', 'T1']), clip(52, { 'C0-T1': 0.5 }, ['C0', 'T1']), clip(52, { 'C0-T1': 0.5 }, ['C0', 'T1']), clip(53, { 'C0-T1': 0.3 }, ['T1'])], 'bottom-top', 'C0-T1')!;
    expect(s.middle).toBeCloseTo(0.4, 6); expect(s.n).toBe(4); expect(s.clips).toBe(2); expect(s.checked).toBe(false);
    expect(clipSpread([clip(52, { 'C0-T1': 0.5 }, ['C0', 'T1'])], 'bottom-top', 'C0-T1')!.checked).toBe(true);
    expect(clipSpread([clip(52, { 'C0-T1': null })], 'bottom-top', 'C0-T1')).toBeNull();
  });
  it('says how far apart two numbers are, and doesn\'t divide by next to nothing', () => {
    expect(apartIn('s', 0.5, 1)).toEqual({ words: '2.0 times slower', gap: Math.log(2) });
    expect(apartIn('m/s', 3, 1.5).words).toBe('2.0 times less');
    expect(apartIn('s', 0.5, 0.52).words).toBe('the same');
    expect(apartIn('s', 0.2, -0.16).words).toBe('after, not before');
    expect(apartIn('s', 0.26, 0.02)).toEqual({ words: '0.24 s less', gap: null });
    expect(apartIn('body weights', -0.08, 0.09).gap).toBeNull();
  });
  it('names the three biggest gaps, first a move that hardly ever comes off, and none from fewer than three of our rides', () => {
    const real = [clip(52, { 'C0-T1': 0.4, 'T1-T5': 0.3, rise: 3 })], ours = ['1', '2', '3'].map((r) => mine(r, { 'C0-T1': 1.2, 'T1-T5': 0.45, rise: 1.8 }));
    const three = gaps(linesFor(sides(real, ours)), [{ move: 'bottom-top', words: 'The turn at the top', did: 1, of: 30 }]);
    expect(three).toHaveLength(3); expect(three[0]).toContain('1 of 30'); expect(three[1]).toContain('3.0 times slower'); expect(three[2]).toContain('1.7 times less');
    expect(gaps(linesFor(sides(real, ours.slice(0, 2))), [])).toEqual([]);
    expect(gaps(linesFor(sides([], ours)), [])).toEqual([]);
  });
  it('counts a turn from above only once it is finished, and holds its speed against a source\'s two means', () => {
    const above = (deg: number, sec: number | null): OurMove => ({ ...mine('w', { topDeg: deg, topSec: sec, topRate: sec ? deg / sec : null, rollLate: 0.1 }), move: 'from-above' });
    const paper = (key: string, value: number, ci: number) => ({ source: 'A paper, table 1', key, value, ci, each: [], turns: 9, read: '' });
    const lines = linesFor({ clips: [], older: [], published: [paper('topDeg', 140, 7), paper('topSec', 1, 0)], ours: [above(90, 0.5), above(100, 0.5), above(80, 0.5), above(20, null)] }), get = (key: string) => lines.find((l) => l.move === 'from-above' && l.key === key)!;
    expect(get('topDeg').ours).toMatchObject({ middle: 90, n: 3 }); expect(get('rollLate').ours!.n).toBe(4);
    expect(get('topRate').sensors[0]).toMatchObject({ value: 140 }); expect(get('topRate').sensors[0].ci).toBeCloseTo(7, 6); expect(get('topRate').ours!.middle).toBe(180);
    // Stopping early is no quicker turn: the gap is how far, not how long.
    expect(gaps(lines, []).join(' ')).toMatch(/How far the turn back brings the board round: real 140 degrees, ours 90 degrees: 1\.6 times less/); expect(gaps(lines, []).join(' ')).not.toContain('How long');
  });
  it('tells a missing moment as missing, on both sides', () => {
    const lines = linesFor(sides([clip(52, { 'C0-T1': 0.4 })], [mine('1', { 'T1-T5': 0.3, 'C0-T1': null })])), text = table(lines, (l) => l.key === 'C0-T1' || l.key === 'T1-T5', false).join('\n');
    expect(text).toMatch(/leaving the bottom, to the highest nose \| \*\*0\.40\*\* \(one; 1 in 1 clip\) ° \| never \| *\|/);
    expect(text).toMatch(/highest nose, to 45 below \| not read \| \*\*0\.30\*\* \(one; 1\)/);
    expect(table(lines, () => false, false)).toEqual([]);
  });
  it('lays two lists side by side ride by ride: the same list twice has no difference', () => {
    const a = [mine('w1', { rise: 2 }), mine('w1', { rise: 3 }), mine('w2', { rise: 1 })], same = apartRides([...a, ...a.map((m) => ({ ...m, list: 'b' as const }))]);
    expect(same).toEqual([{ key: 'rise', move: 'bottom-top', pairs: 3, same: 3, middle: 0 }]);
    // The second turn of a ride is laid beside the second one; a ride only one list has is no pair.
    expect(apartRides([...a, mine('w1', { rise: 2 }, 'b'), mine('w1', { rise: 3.5 }, 'b'), mine('w9', { rise: 9 }, 'b')])).toEqual([{ key: 'rise', move: 'bottom-top', pairs: 2, same: 1, middle: 0.25 }]);
  });
  it('draws a picture without a number that isn\'t there', () => {
    const base = { published: [], older: [], legs: { a: [], b: [] }, tries: { did: 0, of: 4 }, other: null }, none = picture({ ...base, clips: [clip(52, { 'B0-C0': 0.3, 'C0-T1': 0.4, 'T1-T3': 0.2 })], ours: [] });
    expect(none).not.toMatch(/NaN|undefined|Infinity/); expect(none).toContain('never seen: turning at the bottom');
    expect(picture({ ...base, clips: [], ours: [] })).not.toMatch(/NaN|undefined|Infinity/);
  });
});
