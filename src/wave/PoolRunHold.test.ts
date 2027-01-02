import { describe, expect, it, vi } from 'vitest';
import { BoussinesqSolver } from './BoussinesqSolver';
import { PoolRunHold, poolRunBreaking } from './PoolRunHold';
import { poolRunShape } from './poolRun';

const shape = poolRunShape(1.8);

/** Five columns centred on the tip. Use a level bed so the white can be put anywhere. */
function patch(dx: number) {
  const grid = {
    nx: 5, xMin: -2.5 * dx, dx,
    zEdges: Float64Array.from({ length: 34 }, (_, i) => shape.tipZ - 2.5 + i),
  };
  const solver = new BoussinesqSolver(grid, () => 2, {
    breaking: poolRunBreaking(shape),
  });
  return { solver, hold: new PoolRunHold(solver, shape) };
}

describe('the pool break', () => {
  it('holds a mature bore too, and honours the chosen onset on the free side', () => {
    const { onsetAt, endAt, joinAt } = poolRunBreaking(shape, 0.42);
    expect(onsetAt!(0, shape.tipZ)).toBe(0.42);
    expect(joinAt!(0, shape.tipZ)).toBe(0);
    expect(endAt!(0, shape.tipZ)).toBe(0.15);
    expect(endAt!(0, shape.tipZ - 1)).toBeGreaterThan(1);
  });

  it('tells both arms once, then tells every cell again on reset', () => {
    const { solver, hold } = patch(10);
    const tell = vi.spyOn(solver, 'holdBreak');
    // At |x| = 0, 10, 20 the first free rows are 2, 3 and 17 respectively.
    const expected = Array.from({ length: solver.nx * solver.nz }, (_, i) => (
      [i, Math.floor(i / 5) < [17, 3, 2, 3, 17][i % 5]]
    ));
    hold.update(0);
    expect(tell.mock.calls).toEqual(expected);
    expect(hold.held).toBe(42);
    tell.mockClear();
    solver.breakingStrength.fill(1);
    hold.update(1);
    expect(tell).not.toHaveBeenCalled();

    // Simulate a restore that lost every held cell and left the others held.
    for (let i = 0; i < expected.length; i += 1) solver.holdBreak(i, !solver.breakIsHeld(i));
    tell.mockClear();
    hold.reset(1);
    expect(tell.mock.calls).toEqual(expected);
    expect(hold.held).toBe(42);
    expected.forEach(([, held], i) => expect(solver.breakIsHeld(i)).toBe(held));
  });

  it('reports the seaward end of each stretch at 20 Hz and starts foam only near the tip', () => {
    const { solver, hold } = patch(10);
    const cell = (column: number, row: number) => row * solver.nx + column;
    const white = (column: number, row: number) => { solver.breakingStrength[cell(column, row)] = 0.16; };
    white(0, 17);
    white(1, 3);
    white(1, 4);
    white(1, 6); // One dark row belongs to the same stretch.
    white(1, 9);
    white(2, 2); // x = 0 belongs to arm 1.
    white(2, 27); // Exactly 25 m behind the line.
    white(3, 29);
    white(4, 17);
    solver.breakingStrength[cell(0, 21)] = 0.15;
    white(2, 12);
    solver.h[cell(2, 12)] = 0.05;
    white(4, 23);
    solver.bed[cell(4, 23)] = -0.5;

    const seen = vi.fn(), z = solver.zCenters;
    hold.onWhite = seen;
    hold.reset(0);
    const expected = [
      [0, 0, z[17], false], [0, 1, z[3], true], [0, 1, z[9], true],
      [1, 2, z[2], true], [1, 2, z[27], true], [1, 3, z[29], false], [1, 4, z[17], false],
    ];
    expect(seen.mock.calls).toEqual(expected);
    seen.mockClear();
    hold.update(0.049);
    expect(seen).not.toHaveBeenCalled();
    hold.update(0.05);
    expect(seen.mock.calls).toEqual(expected);
    hold.onWhite = undefined;
    Object.defineProperty(solver, 'breakingStrength', { get: () => { throw new Error('unobserved white'); } });
    hold.update(0.1);
  });
});
