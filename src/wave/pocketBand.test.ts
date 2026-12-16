import { describe, expect, it } from 'vitest';
import { POCKET_BAND, PocketBand } from './pocketBand';
import { BAND_LOOK_FIELD, BAND_LOOK_STRIDE } from './SpillingCurl';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from './SpillingRoller';

const nx = 24, dx = 1, DT = 1 / 60;
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const shareOf = (metres: number) => smooth((metres - POCKET_BAND.bodyFrom) / (POCKET_BAND.bodyFull - POCKET_BAND.bodyFrom));

/** A drawn table and its look with slot 0's entries: [column, crest, reach, strength, age]. */
function drawn(entries: number[][]): { table: Float32Array; look: Float32Array } {
  const table = new Float32Array(ROLLER_SLOTS * nx * ROLLER_STRIDE), look = new Float32Array(ROLLER_SLOTS * nx * BAND_LOOK_STRIDE);
  for (const [column, crest, reach, strength, age] of entries) {
    const o = column * ROLLER_STRIDE;
    table.set([crest, reach, strength, 0.23, 0.5, 4, 0.3, 0.4], o);
    look[column * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.since] = age;
    look[column * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.height] = 1.7;
  }
  return { table, look };
}
const at = (t: Float32Array, column: number, field: number) => t[column * ROLLER_STRIDE + field];
const age = (look: Float32Array, column: number) => look[column * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.since];
const height = (look: Float32Array, column: number) => look[column * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.height];
/** A long run of mature foam, columns 2 to 21, its crest moving 0.1 m a build. */
const long = (n: number, change?: (row: number[]) => void) => drawn(Array.from({ length: 20 }, (_, i) => { const row = [i + 2, -70 + 0.1 * n, 3, 1, 2 + n * DT]; change?.(row); return row; }));

describe('PocketBand (the steep pocket\'s drawn foam, checkpoint 2)', () => {
  it('takes a column\'s drop in reach, age and strength over about 0.3 s, where it changed hands between two pieces', () => {
    const band = new PocketBand(nx, dx);
    const a = long(0);
    band.apply(a.table, a.look, 0, nx - 1, 10, -1);
    expect(at(a.table, 10, ROLLER_FIELD.length)).toBeCloseTo(3, 5);
    // Column 10 changes hands: the old foam's young front in place of the piece that stood there.
    const hand = (row: number[]) => { if (row[0] === 10) { row[2] = 0.5; row[3] = 0.4; row[4] = 0.1; } };
    const b = long(1, hand);
    band.apply(b.table, b.look, 0, nx - 1, 10 + DT, -1);
    expect(at(b.table, 10, ROLLER_FIELD.length)).toBeGreaterThan(2.3);
    expect(at(b.table, 10, ROLLER_FIELD.scale)).toBeGreaterThan(0.85);
    expect(age(b.look, 10)).toBeGreaterThan(1.5);
    // The same build asked for again at the same time gives the same table.
    const again = long(1, hand);
    band.apply(again.table, again.look, 0, nx - 1, 10 + DT, -1);
    expect(Array.from(again.table)).toEqual(Array.from(b.table));
    expect(Array.from(again.look)).toEqual(Array.from(b.look));
    let c = b;
    for (let n = 2; n <= 19; n += 1) { c = long(n, hand); band.apply(c.table, c.look, 0, nx - 1, 10 + n * DT, -1); }
    expect(at(c.table, 10, ROLLER_FIELD.length)).toBeLessThan(0.7);
    expect(at(c.table, 10, ROLLER_FIELD.scale)).toBeLessThan(0.45);
    // A reach, an age or a strength that rises is taken at once.
    const d = long(20, (row) => { if (row[0] === 10) row[2] = 3; });
    band.apply(d.table, d.look, 0, nx - 1, 10 + 20 * DT, -1);
    expect(at(d.table, 10, ROLLER_FIELD.length)).toBeCloseTo(3, 5);
  });

  it('draws a short piece\'s raised body lower, growing with the piece, and leaves the painted foam\'s fields alone', () => {
    const band = new PocketBand(nx, dx);
    // A piece two columns long, alone, and a long one beside it (a free column between), young at its leading end.
    const rows = [[2, -70, 1.5, 1, 0.8], [3, -70, 1.5, 1, 0.8], ...Array.from({ length: 10 }, (_, i) => [5 + i, -70, 0.5 + Math.min(3, 0.8 * i), 1, 0.1 + 0.26 * i])];
    const a = drawn(rows), before = drawn(rows);
    band.apply(a.table, a.look, 0, nx - 1, 5, -1);
    for (const column of [2, 3]) {
      expect(band.bodyShare(0, column)).toBeCloseTo(shareOf(2), 5);
      expect(at(a.table, column, ROLLER_FIELD.thickness)).toBeCloseTo(0.23 * shareOf(2), 5);
      expect(height(a.look, column)).toBeCloseTo(1.7 * shareOf(2), 5);
    }
    // The long piece keeps its whole body (its ages rise 0.26 s a column: one piece)…
    for (let column = 5; column < 15; column += 1) expect(band.bodyShare(0, column)).toBeCloseTo(1, 6);
    for (let column = 7; column <= 12; column += 1) {
      expect(at(a.table, column, ROLLER_FIELD.thickness)).toBeCloseTo(0.23, 6);
      expect(height(a.look, column)).toBeCloseTo(1.7, 5);
    }
    // …but for where its foam reaches under `reachFull` m down the face: its young leading end.
    expect(at(a.table, 5, ROLLER_FIELD.thickness)).toBeCloseTo(0.23 * smooth(0.5 / POCKET_BAND.reachFull), 5);
    expect(at(a.table, 6, ROLLER_FIELD.thickness)).toBeCloseTo(0.23 * smooth(1.3 / POCKET_BAND.reachFull), 5);
    // What the water's painted band reads (crest, strength, flow, roughness) is as it was; the reach is only ever cut.
    for (let column = 0; column < nx; column += 1) {
      for (const field of [ROLLER_FIELD.crest, ROLLER_FIELD.scale, ROLLER_FIELD.flowX, ROLLER_FIELD.flowZ, ROLLER_FIELD.roughness]) expect(at(a.table, column, field)).toBe(at(before.table, column, field));
      expect(at(a.table, column, ROLLER_FIELD.length)).toBeLessThanOrEqual(at(before.table, column, ROLLER_FIELD.length) + 1e-6);
    }
    // As the short piece grows to six columns its body's share rises by `bodyRate` a second at most, to the whole.
    let last = shareOf(2);
    for (let n = 1; n <= 80; n += 1) {
      const g = drawn(Array.from({ length: Math.min(8, 2 + Math.floor(n / 8)) }, (_, i) => [2 + i, -70 + 0.1 * n, 1.5, 1, 0.8 + n * DT]));
      band.apply(g.table, g.look, 0, nx - 1, 5 + n * DT, -1);
      const now = band.bodyShare(0, 2);
      expect(now - last).toBeLessThanOrEqual(POCKET_BAND.bodyRate * DT + 1e-6);
      expect(now).toBeGreaterThanOrEqual(last - 1e-6);
      last = now;
    }
    expect(last).toBeCloseTo(1, 5);
  });

  it.each([-1, 1])('tells a piece that broke ahead from the older foam by the dip in age between them (way %i)', (way) => {
    // The foam runs toward `way`: a piece four columns long ahead of the older foam's young front.
    const ahead = [0.5, 0.9, 1.0, 0.8], older = [0.1, 0.35, 0.6, 0.85, 1.1, 1.4, 1.7, 2.0, 2.3, 2.6];
    const column = (i: number) => (way < 0 ? 4 + i : 19 - i);
    const rows = [...ahead, ...older].map((since, i) => [column(i), -70, 3, 1, since]);
    const band = new PocketBand(nx, dx), a = drawn(rows);
    band.apply(a.table, a.look, 0, nx - 1, 3, way);
    for (let i = 0; i < 4; i += 1) expect(band.bodyShare(0, column(i)), `the piece ahead, ${i}`).toBeCloseTo(shareOf(4), 5);
    // The older foam is whole, rising to it from the piece beside it by `bodySlope` a metre.
    expect(band.bodyShare(0, column(4))).toBeCloseTo(shareOf(4) + POCKET_BAND.bodySlope, 5);
    for (let i = 6; i < 14; i += 1) expect(band.bodyShare(0, column(i))).toBeCloseTo(1, 6);
    for (let i = 0; i < 13; i += 1) expect(Math.abs(band.bodyShare(0, column(i + 1)) - band.bodyShare(0, column(i)))).toBeLessThanOrEqual(POCKET_BAND.bodySlope + 1e-6);
    // Without the dip (the older foam's own leading end) it is one piece, whole.
    const one = new PocketBand(nx, dx), b = drawn(older.map((since, i) => [column(i), -70, 3, 1, since]));
    one.apply(b.table, b.look, 0, nx - 1, 3, way);
    for (let i = 0; i < older.length; i += 1) expect(one.bodyShare(0, column(i))).toBeCloseTo(1, 6);
  });

  it('keeps a gap that was bridged a moment ago filled for a while, fading, and fills none that was never drawn', () => {
    const band = new PocketBand(nx, dx);
    const rows = (n: number, gap: boolean) => Array.from({ length: 12 }, (_, i) => [4 + i, -70 + 0.1 * n + 0.2 * i, 3, 1, 2 + n * DT]).filter((row) => !gap || (row[0] !== 9 && row[0] !== 10));
    const a = drawn(rows(0, false));
    band.apply(a.table, a.look, 0, nx - 1, 8, -1);
    // The bridge lets go of columns 9 and 10: they stay, between their two neighbours.
    const b = drawn(rows(2, true));
    band.apply(b.table, b.look, 0, nx - 1, 8 + 2 * DT, -1);
    for (const column of [9, 10]) {
      expect(at(b.table, column, ROLLER_FIELD.scale)).toBeCloseTo(1, 5);
      expect(at(b.table, column, ROLLER_FIELD.crest)).toBeCloseTo(-70 + 0.2 + 0.2 * (column - 4), 4);
      expect(at(b.table, column, ROLLER_FIELD.length)).toBeCloseTo(3, 4);
      expect(age(b.look, column)).toBeCloseTo(2 + 2 * DT, 4);
      expect(band.bodyShare(0, column)).toBeCloseTo(1, 5);
    }
    // Still open 0.2 s on: fading. Past `linger`: gone.
    const c = drawn(rows(12, true));
    band.apply(c.table, c.look, 0, nx - 1, 8 + 12 * DT, -1);
    expect(at(c.table, 9, ROLLER_FIELD.scale)).toBeGreaterThan(0.3);
    expect(at(c.table, 9, ROLLER_FIELD.scale)).toBeLessThan(0.7);
    const d = drawn(rows(20, true));
    band.apply(d.table, d.look, 0, nx - 1, 8 + 20 * DT, -1);
    expect([9, 10].map((column) => at(d.table, column, ROLLER_FIELD.scale))).toEqual([0, 0]);
    // Two pieces with water never drawn white between them stay two.
    const fresh = new PocketBand(nx, dx), e = drawn(rows(0, true));
    fresh.apply(e.table, e.look, 0, nx - 1, 8, -1);
    expect([9, 10].map((column) => at(e.table, column, ROLLER_FIELD.scale))).toEqual([0, 0]);
  });

  it('eases the age, the strength and the lower edge along a run, and only inside its own stretch', () => {
    const band = new PocketBand(nx, dx);
    // A new piece (older, long reaches) beside the old foam's young front.
    const rows = [[4, -66, 3.5, 0.4, 0.6], [5, -66.3, 4.8, 0.6, 1.0], [6, -66.8, 5.9, 0.8, 1.2], [7, -66.5, 1.5, 1, 0.1], [8, -67.3, 2.7, 1, 0.3], [9, -67.7, 3.5, 1, 0.6], [10, -68, 4.2, 1, 0.9],
      ...Array.from({ length: 8 }, (_, i) => [11 + i, -68.2, 4.5, 1, 1.2 + 0.26 * i])];
    const a = drawn(rows), before = drawn(rows);
    band.apply(a.table, a.look, 0, 12, 7, -1);
    const toe = (t: Float32Array, column: number) => at(t, column, ROLLER_FIELD.crest) + at(t, column, ROLLER_FIELD.length);
    for (let column = 4; column < 12; column += 1) {
      expect(Math.abs(toe(a.table, column + 1) - toe(a.table, column)), `lower edge, columns ${column} and ${column + 1}`).toBeLessThanOrEqual(POCKET_BAND.toeStep + 1e-5);
      expect(Math.abs(age(a.look, column + 1) - age(a.look, column)), `age, ${column}`).toBeLessThanOrEqual(POCKET_BAND.ageStep + 1e-5);
      expect(Math.abs(at(a.table, column + 1, ROLLER_FIELD.scale) - at(a.table, column, ROLLER_FIELD.scale)), `strength, ${column}`).toBeLessThanOrEqual(POCKET_BAND.strengthStep + 1e-5);
    }
    // Columns past the stretch are as they were.
    for (let column = 13; column < nx; column += 1) for (let f = 0; f < ROLLER_STRIDE; f += 1) expect(at(a.table, column, f)).toBe(at(before.table, column, f));
    for (let column = 13; column < nx; column += 1) expect(age(a.look, column)).toBe(age(before.look, column));
    // No foam, no change; and it works without a look (the body by length and reach, and the lower edge).
    const none = drawn([]), copy = Float32Array.from(none.table);
    new PocketBand(nx, dx).apply(none.table, none.look, 0, nx - 1, 1, -1);
    expect(Array.from(none.table)).toEqual(Array.from(copy));
    const bare = drawn(rows);
    new PocketBand(nx, dx).apply(bare.table, undefined, 0, 12, 7, -1);
    expect(Math.abs(toe(bare.table, 7) - toe(bare.table, 6))).toBeLessThanOrEqual(POCKET_BAND.toeStep + 1e-5);
  });
});
