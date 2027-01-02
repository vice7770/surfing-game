import { HELD_ONSET, KENNEDY_END, type BoussinesqSolver, type KennedyOptions } from './BoussinesqSolver';
import { CANYON_HOLD } from './CanyonHold';
import { POOL_RUN, poolRunHeld, poolRunLineZ, type PoolRunShape } from './poolRun';

export function poolRunBreaking(shape: PoolRunShape, onset: number = POOL_RUN.onset): KennedyOptions {
  // holdBreak blocks new onsets and diagonal joins. A mature bore can still pass its age
  // straight across the line, so keep its end threshold high on the fixed mask too.
  return {
    onset, onsetAt: () => onset, joinAt: () => POOL_RUN.join,
    endAt: (x, z) => poolRunHeld(x, z, shape) ? HELD_ONSET * onset : KENNEDY_END,
  };
}

/** The floor fixes the break line. The foam follows the water that actually breaks there. */
export class PoolRunHold {
  private tick = Number.NaN;
  held = 0;
  onWhite?: (arm: number, column: number, z: number, first: boolean) => void;

  constructor(private readonly solver: BoussinesqSolver, private readonly shape: PoolRunShape) {}

  /** A restored sea needs the whole mask before it takes its first step. */
  reset(time: number): void {
    this.tick = Number.NaN;
    this.update(time);
  }

  update(time: number): void {
    const tick = Math.floor(time * POOL_RUN.ticks + 1e-9);
    if (tick === this.tick) return;
    if (Number.isNaN(this.tick)) this.setHold();
    this.tick = tick;
    if (!this.onWhite) return;

    const { nx, nz, xCenters, zCenters, breakingStrength, h, restLevel, bed } = this.solver;
    for (let column = 0; column < nx; column += 1) {
      const x = xCenters[column], line = poolRunLineZ(x, this.shape);
      const nearTip = Math.abs(x) <= POOL_RUN.half + POOL_RUN.startPast;
      let lastWhite = -3;
      for (let row = 0; row < nz; row += 1) {
        const cell = row * nx + column;
        if (!(breakingStrength[cell] > CANYON_HOLD.white && h[cell] > 0.05 && restLevel - bed[cell] > CANYON_HOLD.shallow)) continue;
        // CanyonRun counts a new stretch only after two dark rows.
        if (row - lastWhite > 2) {
          const z = zCenters[row];
          this.onWhite(x < 0 ? 0 : 1, column, z, nearTip && z >= line && z <= line + POOL_RUN.startBehind);
        }
        lastWhite = row;
      }
    }
  }

  private setHold(): void {
    const { nx, nz, xCenters, zCenters } = this.solver;
    this.held = 0;
    for (let row = 0; row < nz; row += 1) {
      for (let column = 0; column < nx; column += 1) {
        const held = poolRunHeld(xCenters[column], zCenters[row], this.shape);
        this.solver.holdBreak(row * nx + column, held);
        if (held) this.held += 1;
      }
    }
  }
}
