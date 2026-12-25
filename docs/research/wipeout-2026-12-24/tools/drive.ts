/** The rider of the counts: lies, paddles, stands and rides until the fall, as in `canyon-straight-2026-12-23/probe/catch.ts`. One session a rider, on water that is only read. */
import { Vector3 } from 'three';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import type { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { STEP } from './common';

type Any = any;
const DEG = 180 / Math.PI;
export interface Surfer { key: string; placed: number; session: Any; gauge: WaveFrameGauge; style: string; seen: boolean; sprint: boolean; popAt?: number; standAt?: number; trimmed?: boolean; arrival?: number }

/** `clock` the sea's second, `CUE` the later cue of the owner's address, `way` the wave's open side. */
export function makeRide(water: SurfWater, clock: () => number, CUE: boolean, way: number): (q: Surfer) => true | 'gone' | undefined {
const vs = createWaterSample(), nose = new Vector3();
// One step of a rider; true once the surfer has fallen from a ride, 'gone' when nothing more will come.
return function ride(q: Surfer): true | 'gone' | undefined {
  const { session } = q, { board } = session, t = clock() - q.placed, p = board.centerOfMass;
  const f = q.gauge.update(water, p, board.velocity, STEP, 55), prone = session.phase === 'prone';
  if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) q.seen = true;
  if (q.arrival === undefined && q.seen && f.valid && f.aheadOfCrest <= 0.5 && f.crestSpeed > 2) q.arrival = t;
  const closing = f.crestSpeed - f.speedShoreward, to = q.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(f)), cue = prone && playerCue(today, today && CUE ? speedThroughWater(board, water, vs) : 0, CUE);
  if (prone && q.popAt === undefined && to <= 2) q.sprint = true;
  const pop = prone && q.popAt === undefined && q.seen && cue; if (pop) q.popAt = t;
  const input: Any = { paddle: prone && !pop && q.popAt === undefined, sprint: prone && q.sprint && !pop, popUp: pop, steer: 0 };
  if (session.phase === 'standing') {
    const since = t - q.standAt!; nose.set(0, 0, 1).applyQuaternion(board.orientation); const off = way * Math.atan2(nose.x, nose.z) * DEG;
    if (q.style !== 'tall' && since >= 0.2) input.compress = 1;
    if (!q.trimmed) { if (speedThroughWater(board, water, vs) >= 4.4) q.trimmed = true; else input.trim = 1; }
    if (since >= 1) input.steer = q.style === 'along' || q.style === 'tall' ? (off < 47 ? way : off > 67 ? -way : 0) : q.style === 'left' ? -way : 0;
  }
  session.step(STEP, water, input);
  if (session.phase === 'standing' && q.standAt === undefined) q.standAt = t;
  if (!session.rider.attached) return q.popAt !== undefined ? true : 'gone';
  if (session.board.outsideDomain || (q.standAt !== undefined && t - q.standAt > 12)) return 'gone';
  if (q.standAt === undefined && ((q.arrival !== undefined && t > q.arrival + 4) || t > 24)) return 'gone';
  return undefined;
};
}
