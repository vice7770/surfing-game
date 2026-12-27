import { describe, expect, it } from 'vitest';
import { RIDER_PHASES } from '../src/wave/SurfZoneRunner';
import { buildBoardShape } from '../src/physics/boardShape';
import { deckHeight, stanceFeet } from '../src/physics/riderPosture';
import { FEET, bottomTops, type Move } from './timing-moments';
import { PHASES, readStored, rowsOf } from './timing-stored';

/** The two snaps of 26 December in the game's running sea. The numbers were worked out apart from this program, straight from the files (speeds over two rows either side). */
const KNOWN = {
  fast1: { T1: 2.267, nose: 63.8, Lo: 0.933, Hi: 2.517, T2: 2.454, T3: 2.51, T4: 2.557, T5: 2.582, fell: 3.133, climbed: 1.654, rise: 2.129 },
  r2: { T1: 2.267, nose: 59, Lo: 0.933, Hi: 2.483, T2: 2.438, T3: 2.517, T4: 2.61, T5: 2.653, fell: null, climbed: 1.389, rise: 1.677 },
} as const;
const read = (name: string): { move: Move; t0: number } => { const { ride, rows } = readStored(`docs/research/timing/known/${name}.json`); return { move: bottomTops(rows, ride.way)[0], t0: rows[0].t }; };

describe('stored rides whose numbers are known', () => {
  for (const [name, known] of Object.entries(KNOWN)) {
    it(`${name} comes out the same within 0.02 s and 0.1 m/s`, () => {
      const { move, t0 } = read(name);
      for (const key of ['T1', 'Lo', 'Hi', 'T2', 'T3', 'T4', 'T5'] as const) expect(Math.abs(move.moments[key]!.t - t0 - known[key]), key).toBeLessThan(0.02);
      expect(Math.abs(move.moments.T1!.angle! - known.nose)).toBeLessThan(0.5);
      if (known.fell === null) expect(move.moments.F).toBeNull(); else expect(Math.abs(move.moments.F!.t - t0 - known.fell)).toBeLessThan(0.02);
      expect(Math.abs(move.measures.climbed! - known.climbed)).toBeLessThan(0.01);
      expect(Math.abs(move.measures.rise! - known.rise)).toBeLessThan(0.1);
      // What the owner saw: from the lowest point to the highest in about one and a half seconds, a third of the weight on the feet over the top.
      expect(Math.abs(move.measures['Lo-Hi']! - 1.55)).toBeLessThan(0.05); expect(move.measures.pushTop!).toBeGreaterThan(0.3); expect(move.measures.pushTop!).toBeLessThan(0.5);
      // Seen from above the board comes round about 48 degrees, where a real low turn is 80.
      expect(Math.abs(move.measures.lowDeg! - 48)).toBeLessThan(3);
    });
  }
  it('stands the feet where the game does', () => { const shape = buildBoardShape(), { rear, front } = stanceFeet(shape); expect(FEET[2]).toBeCloseTo((rear + front) / 2, 6); expect(FEET[1]).toBeCloseTo(deckHeight(shape, FEET[2]), 2); });
  it('names the phases as the game does', () => { expect(PHASES).toEqual(RIDER_PHASES); });
  it('refuses a file without the columns it reads, and reads a missing number as missing', () => {
    expect(() => rowsOf({ way: -1, columns: ['t'], rows: [[0]] })).toThrow('no column phase');
    const { ride } = readStored('docs/research/timing/known/fast1.json'), [row] = rowsOf({ ...ride, columns: undefined, rows: [ride.rows[0].slice(0, 24)] });
    expect(row.shoulders).toBeNull(); expect(row.load).toBeNull(); expect(row.phase).toBe('standing');
  });
});
