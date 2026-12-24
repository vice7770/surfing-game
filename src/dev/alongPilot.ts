/**
 * Dev only: the hands of a surfer who takes a wave of the Canyon's reef and rides along it, for `foamFilm.ts`. The same rules as in the
 * count of the straight map's rides (its style `along`): paddle, sprint in the last two seconds, stand at the player's own cue, Compress
 * from 0.2 s on, and from 1 s on steer so that the board's nose points 47 to 67 degrees from the way in, toward −x.
 * It reads the sea and the board as they stand before a step and changes nothing in them.
 */
import { inTakeOffWindow, playerCue, speedThroughWater } from '../physics/takeOffCue';
import { WaveFrameGauge } from '../physics/waveFrame';
import { createWaterSample } from '../physics/SurfWater';
import type { RideInput, RideSession } from '../physics/RideSession';

const STEP = 1 / 60;
const AIM = 55;

/** The pilot for the surfer just placed; asked once a step, before it. */
export function alongPilot(runner: { session: RideSession; water: Parameters<typeof speedThroughWater>[1] }): () => RideInput & { retry: false } {
  const gauge = new WaveFrameGauge({ directionX: 0, directionZ: 1 }), under = createWaterSample();
  let seen = false, sprints = false, popped = false, trimmed = false, stood = -1;
  return () => {
    const { session, water } = runner, { board, phase } = session;
    const wave = gauge.update(water, board.centerOfMass, board.velocity, STEP, AIM);
    if (wave.valid && wave.aheadOfCrest > 3 && wave.crestSpeed > 2) seen = true;
    const closes = wave.crestSpeed - wave.speedShoreward, prone = phase === 'prone', standing = phase === 'standing';
    const today = prone && (session.rider.popUpCue || inTakeOffWindow(wave));
    const pop = prone && !popped && seen && playerCue(today, today ? speedThroughWater(board, water, under) : 0, true);
    if (prone && !popped && seen && wave.valid && wave.aheadOfCrest > 0 && closes > 0.5 && wave.aheadOfCrest / closes <= 2) sprints = true;
    if (pop) popped = true;
    if (standing) stood += stood < 0 ? 1 + STEP : STEP;
    const input: RideInput & { retry: false } = { paddle: prone && !popped, sprint: prone && sprints && !popped, popUp: pop, steer: 0, retry: false };
    if (standing) {
      if (stood >= 0.2) input.compress = 1;
      if (!trimmed && speedThroughWater(board, water, under) >= 4.4) trimmed = true;
      if (!trimmed) input.trim = 1;
      const q = board.orientation, nose = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x ** 2 + q.y ** 2)) * 180 / Math.PI;
      if (stood >= 1) input.steer = -nose < AIM - 8 ? -1 : -nose > AIM + 12 ? 1 : 0;
    }
    return input;
  };
}
