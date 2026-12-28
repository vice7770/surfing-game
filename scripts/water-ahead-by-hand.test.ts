import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BoardBody } from '../src/physics/BoardBody';
import { PhysicalSurfWater } from '../src/physics/PhysicalSurfWater';
import { RideSession } from '../src/physics/RideSession';
import { BoussinesqSolver } from '../src/wave/BoussinesqSolver';
import { uniformEdges } from '../src/wave/ShallowWaterSolver';
import { aheadByHand } from './water-ahead-by-hand';

// `?waterAhead=one` (docs/research/m1-30fps-2026-12-25/WATER-AHEAD.md): what a body does on flat water while the water feels its pushes a step later.
const STEP = 1 / 60;
const flat = (depth: number, ahead: boolean) => {
  const solver = new BoussinesqSolver({ nx: 40, xMin: -20, dx: 1, zEdges: uniformEdges(-20, 20, 40), xBoundary: 'open' }, () => depth);
  if (ahead) aheadByHand(solver);
  return { solver, water: new PhysicalSurfWater(solver, { peakPeriod: 10 }) };
};
/** Over the last five of `seconds`: how deep the board lies (its centre of mass, m), between which heights it goes, how far its nose tips, deg, and how fast it still goes, m/s. */
function rest(depth: number, ahead: boolean, what: 'board' | 'surfer', seconds = 20) {
  const { solver, water } = flat(depth, ahead), session = what === 'surfer' ? new RideSession({}) : undefined, board = session?.board ?? new BoardBody();
  if (session) session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  else board.place(new Vector3(0, 0.25, 0), new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.1), new Vector3(0.6, 0, 0.8));
  const heights: number[] = [], tips: number[] = []; let highest = 0;
  for (let k = 0; k < seconds * 60; k += 1) {
    solver.step(STEP);
    if (session) session.step(STEP, water, { paddle: false, popUp: false, steer: 0 }); else board.step(STEP, water);
    if (k < (seconds - 5) * 60) continue;
    heights.push(board.position.y); tips.push(Math.asin(new Vector3(0, 0, 1).applyQuaternion(board.orientation).y) * 180 / Math.PI);
    for (let i = 0; i < solver.h.length; i += 1) highest = Math.max(highest, Math.abs(solver.h[i] - depth));
  }
  const [low, high] = [Math.min(...heights), Math.max(...heights)];
  return { deep: heights.reduce((a, b) => a + b) / heights.length, rock: high - low, tip: Math.max(...tips) - Math.min(...tips), speed: board.velocity.length(), highest };
}

describe('the pushes a step later, on flat water', () => {
  it.each([['board', 3], ['board', 0.6], ['surfer', 3], ['surfer', 0.6]] as const)('lets a %s come to rest in %s m of water as today, and not rock', (what, depth) => {
    const today = rest(depth, false, what), ahead = rest(depth, true, what);
    if (process.env.TELL) console.log(what, depth, JSON.stringify({ today, ahead }));
    expect(Math.abs(ahead.deep - today.deep)).toBeLessThan(0.0005);
    expect(ahead.rock).toBeLessThan(today.rock + 0.0005);
    expect(ahead.tip).toBeLessThan(today.tip + 0.05);
    expect(ahead.highest).toBeLessThan(today.highest + 0.0005);
  });

  it('gives a step\'s pushes and holds to the water after the next one, and stands still for anything else that writes it', () => {
    const plain = flat(2, false).solver, { solver } = flat(2, true), cell = 20 * 40 + 20;
    const push = (s: BoussinesqSolver) => { s.beforePush(cell, 0.3, -0.2); s.qx[cell] += 0.3; s.qz[cell] -= 0.2; s.markWater(cell); };
    push(solver); solver.step(STEP);
    expect([solver.qx[cell], solver.qz[cell]]).toEqual([0.3, -0.2]); expect(solver.h).toEqual(plain.h);
    push(plain); solver.step(STEP); plain.step(STEP);
    expect(solver.qx).toEqual(plain.qx); expect(solver.qz).toEqual(plain.qz); expect(solver.h).toEqual(plain.h);
    solver.markWater(cell); expect(() => solver.step(STEP)).toThrow('Something other than a push');
  });
});
