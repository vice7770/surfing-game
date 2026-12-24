import { describe, expect, it } from 'vitest';
import { BREAK_LINE_FIELD as F, BREAK_LINE_STRIDE } from '../../wave/foamEngine/breakLine';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE } from '../../wave/steepMap';
import { STEEP_LIP } from './foamSteep';
import { SteepBreak } from './steepBreak';

const H = 2.4, FALLS = STEEP_LIP.falls * Math.sqrt(H);

/** One wave along x -20 to 24, its crest at z -80 and its step 0.4 m, whole but for its last lanes behind; the white runs toward -x, its end at `front`. */
function lanesAt(front: number, wave = 7): Float32Array {
  const lanes = new Float32Array(STEEP_FLOATS);
  lanes.set([-20, STEEP_LANES, -95, -60, front, -1, wave]);
  for (let n = 0; n < STEEP_LANES; n += 1) lanes.set([-80, 5, 2.2, 1.6, -0.8, 0.4, n < 16 ? 1 : 0.2, 8], STEEP_HEAD + n * STEEP_LANE_STRIDE);
  return lanes;
}

const line = (at: readonly (readonly number[])[]) => {
  const rows = new Float32Array(60 * BREAK_LINE_STRIDE);
  at.forEach(([x, z, id], row) => { rows[row * BREAK_LINE_STRIDE + F.x] = x; rows[row * BREAK_LINE_STRIDE + F.z] = z; rows[row * BREAK_LINE_STRIDE + F.id] = id; rows[row * BREAK_LINE_STRIDE + F.depth] = 1.5; });
  return { rows, count: at.length };
};
const read = (l: { rows: Float32Array; count: number }) => Array.from({ length: l.count }, (_, row) => { const o = row * BREAK_LINE_STRIDE; return Object.fromEntries(Object.entries(F).map(([name, field]) => [name, l.rows[o + field]])) as Record<keyof typeof F, number>; });

describe('the breaking line on the steep face', () => {
  it('leaves the sea\'s own places alone without a wall, and takes the place of those on it', () => {
    const same = line([[0.5, -80, 1], [2.5, -82, 2]]), before = same.rows.slice();
    new SteepBreak().write(same, new Float32Array(STEEP_FLOATS), 10);
    new SteepBreak().write(same, undefined, 10);
    expect(same.count).toBe(2);
    expect(same.rows).toEqual(before);

    const l = line([[0.5, -82, 1], [-6.5, -120, 2], [18.5, -82, 3], [60.5, -82, 4]]);
    new SteepBreak().write(l, lanesAt(-5), 10);
    const rows = read(l), own = rows.filter((r) => r.id < 1e6);
    expect(own.map((r) => r.id)).toEqual([2, 3, 4]);
    // Far off and beside the wall nothing moves; where the wall fades out a crest closes up to it.
    expect(own[0].z).toBe(-120);
    expect(own[2].z).toBe(-82);
    expect(own[1].z).toBeGreaterThan(-81.5);
    // The wall's own: every metre from the white's end back to where the shape is half, on the drawn crest.
    const wall = rows.filter((r) => r.id > 1e6).sort((a, b) => a.x - b.x);
    expect(wall[0].x).toBe(-4.5);
    expect(wall.every((r, n) => r.x === n - 4.5 && Math.abs(r.z + 79.6) < 0.01 && r.depth === 1.5)).toBe(true);
    expect(wall[wall.length - 1].x).toBeGreaterThan(8);
    expect(new Set(wall.map((r) => r.id)).size).toBe(wall.length);
  });

  it('has every metre throw its lip as the white\'s end passes, and roll on once that has landed', () => {
    const walls = new SteepBreak(), at: Record<string, number>[] = [];
    // The white runs 6 m a second past x = 0.5.
    for (let step = 0; step <= 120; step += 1) {
      const time = 10 + step / 60, l = line([]);
      walls.write(l, lanesAt(3 - 6 * (step / 60)), time);
      const row = read(l).find((r) => r.x === 0.5);
      if (row) at.push({ ...row, time });
    }
    const passed = 10 + 2.5 / 6;
    expect(at[0].time).toBeCloseTo(passed, 1);
    expect(at[0].since).toBeCloseTo(-FALLS, 1);
    expect(new Set(at.map((r) => r.id)).size).toBe(1);
    // Its water, once.
    expect(at.reduce((sum, r) => sum + r.lip / 60, 0)).toBeCloseTo(0.06 * H * H, 1);
    const falling = at.filter((r) => r.since < 0), lies = at.filter((r) => r.since > 0.6 * FALLS);
    expect(falling.every((r) => r.down < 0.7 && r.ahead < STEEP_LIP.ahead * H)).toBe(true);
    expect(falling[0].rolling).toBe(0);
    expect(lies.every((r) => r.lip === 0 && r.rolling > 2e4 && r.rolling < 1e5)).toBe(true);
    // A face hit aslant throws less of it up than level water would.
    const landing = at.find((r) => r.since > 0)!;
    expect(landing.down).toBeGreaterThan(0);
    expect(landing.down).toBeLessThan(0.6 * Math.sqrt(2 * 9.81 * H));
    expect(landing.forward).toBeGreaterThan(8);
  });

  it('takes a white it meets half way as broken for as long as it needed to run there, and forgets a wave that is gone', () => {
    const walls = new SteepBreak(), first = line([]), second = line([]);
    walls.write(first, lanesAt(-5), 10);
    const back = read(first).find((r) => r.x === 7.5)!;
    expect(back.since).toBeCloseTo(12.5 / 6 - FALLS, 2);
    walls.write(second, lanesAt(-5, 8), 10.02);
    walls.write(first, lanesAt(-5), 10.04);
    expect(read(first).find((r) => r.x === 7.5)!.since).toBeCloseTo(12.5 / 6 - FALLS, 2);
  });
});
