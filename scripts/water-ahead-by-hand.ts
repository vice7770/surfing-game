/**
 * `?waterAhead=one` on a sea that steps on the processor (dev only), where the switch itself does nothing: what the bodies push after a step enters the water one step later, as on
 * the card (`SurfZoneSimulation.sendsAhead`; docs/research/m1-30fps-2026-12-25/WATER-AHEAD.md). The stability rides step this way.
 */
import type { BoussinesqSolver } from '../src/wave/BoussinesqSolver';

export function aheadByHand(solver: BoussinesqSolver): void {
  let pushes: [cell: number, qx: number, qz: number, dqx: number, dqz: number][] = [], marks = 0;
  const { beforePush, markWater, step } = solver;
  solver.beforePush = function (cell, dqx, dqz) { pushes.push([cell, solver.qx[cell], solver.qz[cell], dqx, dqz]); beforePush.call(solver, cell, dqx, dqz); };
  solver.markWater = function (cell) { marks += 1; markWater.call(solver, cell); };
  solver.step = function (dt) {
    const given = pushes, { h, qx, qz } = solver;
    if (marks !== given.length) throw new Error('Something other than a push wrote this water: the switch would not have sent it ahead');
    pushes = [];
    for (let n = given.length - 1; n >= 0; n -= 1) { const [cell, x, z] = given[n]; qx[cell] = x; qz[cell] = z; }
    step.call(solver, dt);
    for (const [cell, , , dqx, dqz] of given) if (h[cell] > 1e-4) { qx[cell] += dqx; qz[cell] += dqz; }
    marks = 0;
  };
}
