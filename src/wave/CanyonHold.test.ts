import { describe, expect, it } from 'vitest';
import { BoussinesqSolver } from './BoussinesqSolver';
import { CANYON_HOLD, CANYON_RUN, CanyonHold, CanyonRun } from './CanyonHold';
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
    expect(CANYON_HOLD).toMatchObject({ pace: 5, tip: 6, across: 8, white: 0.15, shallow: 0.5, keep: 2, slow: 4, run: 8, behind: 2 });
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
    // The white gone from column 14: it stays free for that crest, over where the crest can be by then (it was last seen
    // on row 19; it runs in at 4 to 8 m/s; 2 m of slack behind it and 8 m ahead), for 2 s. Column 13, which the white
    // never came to, is held again at once.
    white(14, [19, 20, 21], false);
    hold.update(10.6);
    expect(heldRows(14)).toEqual([...range(0, 17), ...range(29, 36)]);
    expect(heldRows(13)).toEqual(range(0, 36));
    hold.update(11.4);
    expect(heldRows(14)).toEqual([...range(0, 20), 36]);
    hold.update(12.6);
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

describe("CanyonRun (the straight map's one run of the white, canyon-reef)", () => {
  // The start patch: columns 26 to 30 (4 m either side of x 30, its far side the run's), from row 10 in; the run to x 8.
  const PLAN = { tip: 30, startHalf: 4, startZ: -30, end: 8 };
  /** Steps of 1/20 s (a reading each on 1 m columns) from `from` to `to`. */
  const run = (hold: CanyonRun, from: number, to: number) => { for (let k = Math.round(from * 20); k <= Math.round(to * 20); k += 1) hold.update(k / 20); };

  it('by a line on the map: held seaward of it, free shoreward, whatever the water does; the white still told to the foam', () => {
    const { solver, heldRows, white } = sea();
    // From z -30 at the start patch in to z -8 at the run's end, a metre a column (row 0 is z -39.5).
    const hold = new CanyonRun(solver, { ...PLAN, line: (x: number) => (x >= 30 ? -30 : -30 + (30 - x)) }, 6, -40);
    hold.reset(10);
    const lie = () => {
      for (const column of [30, 31, 33]) expect(heldRows(column), `column ${column}`).toEqual(range(0, 9));
      // A column's middle is half a metre on from its number: 0.5 m of line, so the row beginning there is free.
      for (const column of [29, 20, 10, 8]) expect(heldRows(column), `column ${column}`).toEqual(range(0, 9 + (29 - column)));
      for (const column of [7, 0, 35, 39]) expect(heldRows(column), `column ${column}`).toEqual(range(0, 36));
    };
    lie();
    const { held } = hold;
    const told: number[][] = [];
    hold.onWhite = (_arm, column, z) => told.push([column, z]);
    white(20, [18, 19]);
    run(hold, 10.05, 12);
    lie();
    expect([hold.held, new Set(told.map(String)).size]).toEqual([held, 1]);
    expect(told[0]).toEqual([20, solver.zCenters[18]]);
  });

  it("frays the white's end behind the start: each wave's own, the shore break free past it, the run untouched", () => {
    const { solver, heldRows, white } = sea();
    // The end 2 m past the start patch (x 34) for four seconds, then 3 m short of its edge, from z -20 in.
    const fray = (z: number, time: number) => (z < -20 ? 34 : time < 14 ? 36 : 31);
    const line = (x: number) => (x >= 30 ? -30 : -30 + (30 - x));
    const hold = new CanyonRun(solver, { ...PLAN, line, fray, fringe: 4 }, 6, -40);
    hold.reset(10);
    const before = [29, 20, 10].map(heldRows);
    expect([heldRows(33), heldRows(34), heldRows(35), heldRows(36)]).toEqual([range(0, 9), [...range(0, 19)], [...range(0, 19)], range(0, 36)]);
    run(hold, 10.05, 14.5);
    expect([heldRows(30), heldRows(31), heldRows(33), heldRows(35)]).toEqual([range(0, 9), [...range(0, 9), ...range(20, 36)], [...range(0, 9), ...range(20, 36)], range(0, 36)]);
    expect([29, 20, 10].map(heldRows)).toEqual(before);
    // Its white is told to the foam as the start patch's is, but starts no wave of its own.
    const told: [number, boolean][] = [];
    hold.onWhite = (_arm, column, _z, first) => told.push([column, first]);
    for (const column of [32, 35, 37]) white(column, [25, 26]);
    run(hold, 14.55, 14.6);
    expect([...new Set(told.map(String))].sort()).toEqual(['32,true', '35,false', '37,false']);
    // By the clock there is no such end.
    const clock = new CanyonRun(sea().solver, { ...PLAN, fray, fringe: 4 }, 6, -40);
    clock.reset(10);
    expect(clock.held).toBeGreaterThan(0);
  });

  // The white's end is set four times a second. A copied sea set it anew for the moment of the copy, so up to a quarter of a second other water was held there than in its original (step-cure).
  it("takes over the moment the white's end was last set, so a copied sea holds the same water as its original until the next is due, and from then on", () => {
    const line = (x: number) => (x >= 30 ? -30 : -30 + (30 - x)), fray = (z: number, time: number) => 31 + ((time * 10 + z) % 4 + 4) % 4;
    const original = sea(), hold = new CanyonRun(original.solver, { ...PLAN, line, fray, fringe: 4 }, 6, -40);
    const held = ({ heldRows }: ReturnType<typeof sea>) => range(28, 39).map(heldRows);
    hold.reset(10);
    run(hold, 10.05, 10.4);
    expect(hold.frayedAt).toBe(10.25);
    const copy = sea(), copied = new CanyonRun(copy.solver, { ...PLAN, line, fray, fringe: 4 }, 6, -40);
    copied.reset(3);
    copied.reset(10.4, hold.frayedAt);
    expect(copied.frayedAt).toBe(10.25);
    for (let k = 208; k < 240; k += 1) {
      expect(held(copy), `at ${k / 20} s`).toEqual(held(original));
      expect(copied.held).toBe(hold.held);
      hold.update((k + 1) / 20);
      copied.update((k + 1) / 20);
    }
    // Without it: the end as it is due at the moment of the copy.
    const anew = sea();
    new CanyonRun(anew.solver, { ...PLAN, line, fray, fringe: 4 }, 6, -40).reset(10.4);
    const then = sea(), original2 = new CanyonRun(then.solver, { ...PLAN, line, fray, fringe: 4 }, 6, -40);
    original2.reset(10);
    run(original2, 10.05, 10.4);
    expect(held(anew)).not.toEqual(held(then));
  });

  it('holds every wave until it is in at the start patch, and everything beside the run but the shore break', () => {
    const { solver, heldRows } = sea();
    expect(CANYON_RUN).toEqual({ frays: 4, ticks: 20, lead: 6, rise: 0.15, ahead: 0.45, soonest: 0.02, seaward: 25, crest: 5.5, beside: 4, run: 9, memory: 1.6, open: 0.35, shore: 1.6 });
    const hold = new CanyonRun(solver, PLAN, 6, -40);
    hold.update(10);
    // The start patch (x 26 to 34 would be both sides; the run takes the near one): free in from z -30, held further out.
    for (const column of [30, 31, 33]) expect(heldRows(column), `column ${column}`).toEqual(range(0, 9));
    // The run, the way out past its end and the start's far side: held down to the shallows.
    for (const column of [29, 20, 8, 7, 0, 35, 39]) expect(heldRows(column), `column ${column}`).toEqual(range(0, 36));
    // A sea just built and given a whole swell (`reset`) is held before its first step.
    const taken = sea();
    new CanyonRun(taken.solver, PLAN, 6, -40).reset(10);
    for (const column of [31, 20, 8, 0, 39]) expect(taken.heldRows(column), `column ${column}, taken over`).toEqual(heldRows(column));
  });

  it('runs its white along the wave at the pace asked for, moving in with the crest', () => {
    const { solver, white, heldRows } = sea();
    const hold = new CanyonRun(solver, PLAN, 6, -40);
    run(hold, 9, 10);
    // White in the start patch's columns, on rows 14 to 16. A column 6 m along opens 6 m / (6 - 0.45) m/s less 0.15 s later: 0.93 s.
    for (const column of [30, 31, 32]) white(column, [14, 15, 16]);
    run(hold, 10.05, 10.95);
    expect(heldRows(24)).toEqual(range(0, 36));
    // The column beside the patch looks at its edge, a moment later.
    expect(heldRows(29)).not.toContain(16);
    run(hold, 11, 11.05);
    // Column 24: from 8 m seaward of where the white was (row 14) to where a crest at 9 m/s can have brought it, and 8 m more.
    expect(heldRows(24)).toEqual([...range(0, 5), ...range(32, 36)]);
    expect(heldRows(23)).toEqual(range(0, 36));
  });

  it("keeps a column free round its own white, and for that crest a while after, and then holds it again", () => {
    const { solver, white, heldRows } = sea();
    const hold = new CanyonRun(solver, PLAN, 6, -40);
    hold.update(10);
    white(20, [18, 19]);
    hold.update(10.05);
    expect(heldRows(20)).toEqual([...range(0, 9), ...range(28, 36)]);
    white(20, [18, 19], false);
    // 0.5 s on: from 2 m seaward of a 4 m/s crest to 8 m past a 9 m/s one.
    run(hold, 10.1, 10.55);
    expect(heldRows(20)).toEqual([...range(0, 17), ...range(31, 36)]);
    run(hold, 10.6, 12.1);
    expect(heldRows(20)).toEqual(range(0, 36));
    expect(hold.held).toBe(Array.from({ length: 40 }, (_, column) => heldRows(column).length).reduce((a, b) => a + b));
  });

  it('takes white it finds at its first reading, or after a reset, as running already: the next columns open without a lag', () => {
    const waits = (found: boolean) => {
      const { solver, white, heldRows } = sea();
      const hold = new CanyonRun(solver, PLAN, 6, -40);
      if (!found) hold.update(10);
      for (let column = 18; column <= 32; column += 1) white(column, [18, 19]);
      hold.reset(10);
      if (!found) return Number.NaN;
      for (let k = 1; k <= 40; k += 1) { hold.update(10 + k / 20); if (!heldRows(17).includes(18)) return k / 20; }
      return Infinity;
    };
    expect(waits(true)).toBeLessThanOrEqual(0.3);
  });

  it("tells of each stretch of white in the start patch and the run once a reading; a wave's foam starts by the start patch alone", () => {
    const { solver, white } = sea();
    const hold = new CanyonRun(solver, PLAN, 6, -40);
    hold.update(10);
    const told: (number | boolean)[][] = [];
    hold.onWhite = (arm, column, z, first) => told.push([arm, column, z, first]);
    white(31, [12, 13]); white(29, [14]); white(15, [20, 21, 30]); white(3, [20]);
    hold.update(10.05);
    expect(told).toEqual([[0, 31, solver.zCenters[12], true], [0, 29, solver.zCenters[14], true], [0, 15, solver.zCenters[20], false], [0, 15, solver.zCenters[30], false]]);
    hold.update(10.09);
    expect(told).toHaveLength(4);
  });
});
