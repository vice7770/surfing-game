/**
 * What a rider's ten states are and its senses leave out (`curved.ts`, `told`): the slide, rad, and the two muscles' lags, rad and N*m, as they stand before a step, in the balance's own signs.
 * The orchestration's (`claude/measured-answer` 4a66aa261, `linear.ts`, `preOf`). Read only: nothing here is written into the game.
 */
import { Vector3 } from 'three';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export function untold(session: Any): number[] {
  const rd = session.rider, hf = new Vector3(0, 0, 1).applyQuaternion(rd.heading), left = new Vector3(1, 0, 0).applyQuaternion(rd.heading);
  const x = rd.boardVelocity.x - rd.waterFlow.x, z = rd.boardVelocity.z - rd.waterFlow.z;
  return [-Math.atan2(x * left.x + z * left.z, x * hf.x + z * hf.z), -rd.ankleRest, -rd.twistBody.active];
}
