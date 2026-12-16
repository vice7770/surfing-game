import { describe, expect, it } from 'vitest';
import { BoussinesqSolver } from './BoussinesqSolver';
import { CANYON_HOLD, CanyonHold } from './CanyonHold';
import { uniformEdges } from './ShallowWaterSolver';

/** A flat sea 3 m deep, 40 columns by 40 rows of 1 m, its last three rows 0.3 m deep; a peak's tip at x 20. */
function sea() {
  const solver = new BoussinesqSolver({ nx: 40, xMin: 0, dx: 1, zEdges: uniformEdges(-40, 0, 40), xBoundary: 'open' }, (_x, z) => (z > -3 ? 0.3 : 3),
    { breaking: { onset: 0.65, onsetAt: () => 0.65, joinAt: () => 0.5 } });
  const cell = (column: number, row: number) => row * solver.nx + column;
  const white = (column: number, rows: number[], on = true) => { for (const row of rows) solver.breakingStrength[cell(column, row)] = on ? 0.6 : 0; };
  const heldRows = (column: number) => { const out: number[] = []; for (let row = 0; row < solver.nz; row += 1) if (solver.breakIsHeld(cell(column, row))) out.push(row); return out; };
  return { solver, cell, white, heldRows };
}
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const ARMS = [{ tip: 20, to: 0 }, { tip: 20, to: 39.5 }];

describe('CanyonHold (the Canyon\'s held break, canyon-hold)', () => {
  it('holds an arm\'s water until the white has reached the column beside it, a column a tick, and leaves the tip and the shallows free', () => {
    const { solver, white, heldRows } = sea();
    const hold = new CanyonHold(solver, ARMS, 5, -40);
    expect(CANYON_HOLD).toMatchObject({ pace: 5, tip: 6, across: 8, white: 0.15, shallow: 0.5, behind: 2, crest: 2, reach: 2, lost: 3, face: 12 });
    hold.update(10);
    // No white anywhere: every arm column is held down to the shallows (the last three rows); the tip's 6 m either side is free.
    for (const column of [0, 5, 13, 14, 26, 27, 39]) expect(heldRows(column), `column ${column}`).toEqual(range(0, 36));
    for (const column of [15, 16, 20, 24, 25]) expect(heldRows(column), `column ${column}`).toEqual([]);
    expect(hold.held).toBe((15 + 14) * 37);
    // White at the tip zone's edge, on rows 18 to 20: the next column out is free within 8 m across shore of it; the one after waits.
    white(15, [18, 19, 20]);
    hold.update(10.05);
    expect(heldRows(14)).toEqual(range(0, 36));
    hold.update(10.2);
    expect(heldRows(14)).toEqual([...range(0, 9), ...range(29, 36)]);
    expect(heldRows(13)).toEqual(range(0, 36));
    expect(heldRows(26)).toEqual(range(0, 36));
    // It breaks there; a tick later the white has moved one column on, and the column's own white keeps it free.
    white(14, [19, 20, 21]);
    white(15, [18, 19, 20], false);
    hold.update(10.4);
    expect(heldRows(14)).toEqual([...range(0, 10), ...range(30, 36)]);
    expect(heldRows(13)).toEqual([...range(0, 10), ...range(30, 36)]);
    expect(heldRows(12)).toEqual(range(0, 36));
    // The white gone from column 14, on flat water: with no crest to follow there its place is carried on at the wave's
    // speed (5.4 m/s in 3 m of water) for three ticks and then let go. Column 13, which the white never came to, is
    // held again at once.
    white(14, [19, 20, 21], false);
    hold.update(10.6);
    expect(heldRows(14)).toEqual([...range(0, 17), ...range(29, 36)]);
    expect(heldRows(13)).toEqual(range(0, 36));
    hold.update(11.0);
    expect(heldRows(14)).toEqual([...range(0, 19), ...range(31, 36)]);
    hold.update(11.2);
    hold.update(11.4);
    for (const column of [12, 13, 14]) expect(heldRows(column)).toEqual(range(0, 36));
    // The pace is the tick: at 3.8 m/s the same 0.2 s is not yet a tick.
    const slow = sea();
    const slower = new CanyonHold(slow.solver, ARMS, 3.8, -40);
    slower.update(10);
    slow.white(15, [18, 19, 20]);
    slower.update(10.2);
    expect(slow.heldRows(14)).toEqual(range(0, 36));
    slower.update(10.3);
    expect(slow.heldRows(14)).toEqual([...range(0, 9), ...range(29, 36)]);
    // Restored at a time: the next tick is the next whole one.
    slower.reset(20.01);
    slow.white(15, [18, 19, 20], false);
    slower.update(20.02);
    expect(slow.heldRows(14)).toEqual([...range(0, 9), ...range(29, 36)]);
    slower.update(20.3);
    expect(slow.heldRows(14)).toEqual(range(0, 36));
  });

  it('follows a crest that has broken in a column and keeps it free until it has passed the beach, and holds the crest behind it', () => {
    const { solver, cell, white, heldRows } = sea();
    const hold = new CanyonHold(solver, ARMS, 5, -40);
    /** Column 14's water: a crest 1 m high on each of `rows` (none: flat). */
    const crests = (...rows: number[]) => {
      for (let row = 0; row <= 36; row += 1) solver.h[cell(14, row)] = 3 + Math.max(0, ...rows.map((at) => 1 - Math.abs(row - at) / 4));
    };
    // A crest on row 20, its white on rows 22 to 24 (the face ahead of its top), and a crest behind it on row 8 that has not broken.
    crests(8, 20);
    hold.update(10);
    white(15, [22, 23, 24]);
    hold.update(10.2);
    white(14, [22, 23, 24]);
    white(15, [22, 23, 24], false);
    hold.update(10.4);
    expect(hold.followed).toBe(1);
    // Its white gone: the crest is followed by its own place, a row a tick, and its rows stay free (2 m behind it, 8 m ahead).
    white(14, [22, 23, 24], false);
    crests(9, 21);
    hold.update(10.6);
    expect(heldRows(14)).toEqual([...range(0, 18), ...range(30, 36)]);
    crests(10, 22);
    hold.update(10.8);
    expect(heldRows(14)).toEqual([...range(0, 19), ...range(31, 36)]);
    // However long the white is gone: 20 s later it is still free where it stands, and the crest behind it is held as it was.
    crests(14, 24);
    hold.update(30.8);
    expect(heldRows(14)).toEqual([...range(0, 21), ...range(33, 36)]);
    expect(hold.followed).toBe(1);
    // It runs in (10 m in 1.6 s) to the shallows' edge and is let go there: the column is held again from end to end.
    crests(18, 34);
    hold.update(32.4);
    expect(heldRows(14)).toEqual(range(0, 31));
    crests(19, 36);
    hold.update(32.6);
    expect(heldRows(14)).toEqual(range(0, 33));
    crests(22);
    hold.update(32.8);
    expect(heldRows(14)).toEqual(range(0, 36));
    expect(hold.followed).toBe(0);
    // Restored: no crest is followed.
    crests(20);
    white(15, [22, 23, 24]);
    hold.update(33);
    white(14, [22, 23, 24]);
    hold.update(33.2);
    expect(hold.followed).toBe(1);
    hold.reset(33.21);
    white(14, [22, 23, 24], false);
    white(15, [22, 23, 24], false);
    hold.update(33.4);
    expect(hold.followed).toBe(0);
    expect(heldRows(14)).toEqual(range(0, 36));
  });

  it('tells of each stretch of white in each arm column once a tick: the arm, the column and its most seaward row', () => {
    const { solver, white } = sea();
    const hold = new CanyonHold(solver, ARMS, 5, -40);
    const told: (number | boolean)[][] = [];
    hold.onWhite = (arm, column, z, first) => told.push([arm, column, z, first]);
    hold.update(10);
    expect(told).toEqual([]);
    // Two stretches in column 13 (rows 18 to 20, and 30), one in column 30, one in the tip's own column 17 (the −x arm's side).
    white(13, [18, 19, 20, 30]);
    white(30, [12]);
    white(17, [18]);
    hold.update(10.1);
    expect(told).toEqual([]);
    hold.update(10.2);
    // The tip's own columns and the arm's first three beside it (14, 13, 12) may start a crest's foam; column 30 is the other arm's fifth.
    expect(told).toEqual([[0, 17, solver.zCenters[18], true], [0, 13, solver.zCenters[18], true], [0, 13, solver.zCenters[30], true], [1, 30, solver.zCenters[12], false]]);
  });

  it('with a limit, frees a crest whose height has passed that share of its still depth, wherever its white is', () => {
    const steep = (limit?: number) => {
      const { solver, cell, heldRows } = sea();
      // A crest 2.7 m over its trough in column 5, on row 20, in 3 m of water: 0.9 of the depth.
      for (let row = 16; row <= 24; row += 1) solver.h[cell(5, row)] = 3 + 2.7 * Math.max(0, 1 - Math.abs(row - 20) / 4);
      new CanyonHold(solver, ARMS, 5, -40, limit).update(10);
      return heldRows(5);
    };
    expect(steep()).toEqual(range(0, 36));
    expect(steep(0.95)).toEqual(range(0, 36));
    expect(steep(0.85)).toEqual([...range(0, 16), ...range(29, 36)]);
  });
});
