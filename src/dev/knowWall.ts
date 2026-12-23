/**
 * Dev only, trials on the steep test face, one at a time, each put on the game's surfer from outside (no file of the ride is changed). Off, the ride is the game's to the last digit.
 *
 * - `wall`: the balance is told which way "square to the water" will be `ahead` seconds from now, on the water the board is about to be on, and takes it for its upright: the lean it senses and the lean it is
 *   asked are read from there and no longer from the world's vertical. It comes in between `from` and `full` degrees of the steepest water between now and then, so on gentle water nothing changes.
 *   With `rise`, `from` and `full` are how many degrees steeper the water will be then than it is now, and what comes in goes out again over about 0.6 s: a wall that comes quickly counts, a steady slope doesn't.
 *   `as: 'lean'` moves only the lean it is asked; `as: 'frame'` moves what it senses too.
 * - `speed`: the balance reads the board's speed through the water along the nose, also up a face, and no longer its level part alone.
 * - `options`: the game's own switches of the surfer, set otherwise.
 */
import { Vector3 } from 'three';
import { createWaterSample } from '../physics/SurfWater';
import { CONTROL_STEP } from '../physics/predictiveBalance';
import type { FaceRide } from './faceRide';

export interface Trials { wall?: { ahead: number; from: number; full: number; as: 'lean' | 'frame'; share?: number; rise?: boolean }; speed?: boolean; options?: Record<string, unknown> }
const DEG = 180 / Math.PI;

export function tryOn(ride: FaceRide, trials: Trials): { tilt: number; weight: number } {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rider = ride.session.rider as any, { board } = ride.session, own = rider.predictor.tick.bind(rider.predictor), sample = createWaterSample(), at = new Vector3(), forward = new Vector3(), said = { tilt: 0, weight: 0 };
  let last: number | undefined, rate = 0, held = 0;
  rider.predictor.tick = (sense: number[], speed: number, depth: number, lean: number, ...rest: unknown[]): unknown => {
    let pace = speed, asked = lean;
    if (trials.speed) {
      forward.set(0, 0, 1).applyQuaternion(board.orientation);
      ride.water.sampleAt(board.position.x, board.position.y, board.position.z, sample);
      pace = board.velocity.dot(forward) - sample.flowX * forward.x - sample.flowY * forward.y - sample.flowZ * forward.z;
    }
    if (trials.wall) {
      const { ahead, from, full, as, share = 1 } = trials.wall, now = ride.face.time, y = 2 * Math.atan2(rider.heading.y, rider.heading.w);
      let steep = 0, tilt = 0, here = 0;
      for (const part of [0, 0.5, 1]) {
        const t = ahead * part;
        ride.face.time = now + t;
        at.copy(board.position).addScaledVector(board.velocity, t);
        ride.water.sampleAt(at.x, at.y, at.z, sample);
        const slope = Math.acos(Math.min(1, sample.normalY)) * DEG;
        if (part === 0) here = slope;
        steep = Math.max(steep, slope);
        tilt = -Math.atan2(sample.normalX * Math.cos(y) - sample.normalZ * Math.sin(y), Math.max(0.02, sample.normalY));
      }
      ride.face.time = now;
      const x = Math.max(0, Math.min(1, ((trials.wall.rise ? steep - here : steep) - from) / (full - from))), ease = x * x * (3 - 2 * x);
      held = trials.wall.rise ? Math.max(ease, held * Math.exp(-CONTROL_STEP / 0.6)) : ease;
      const weight = share * (held < 1e-3 ? 0 : held), by = weight * Math.max(-1.4, Math.min(1.4, tilt));
      said.tilt = tilt * DEG; said.weight = weight;
      if (weight > 0 || (last ?? 0) !== 0) {
        rate += (((by - (last ?? by)) / CONTROL_STEP) - rate) * (1 - Math.exp(-CONTROL_STEP / 0.04));
        // `tilt` is in the balance's own signs (+ when square to the water leans to the board's right), as is the lean it is asked.
        if (as === 'lean') asked = Math.max(-1.2, Math.min(1.2, lean + by));
        else { sense[0] -= by; sense[1] -= rate; if (rider.waterBalance) rider.waterBalance.waterTilt -= by; }
      }
      last = by;
    }
    return own(sense, pace, depth, asked, ...rest);
  };
  return said;
}
