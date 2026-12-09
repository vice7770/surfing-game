/**
 * 3.9m: the board-volume knobs from the environment, for a process that does not read `KNOBS` itself (the stability
 * report's ride, `scripts/stability-ride.ts`). `KNOBS='boardVolume=32,boardSplit=0.5,proneShift=0.042'` sets those fields of
 * `WOBBLE` (`src/physics/wobbleKnobs.ts`) before any board is built; only the three board-volume knobs are accepted. The
 * knobs read go to stderr (the ride's log). Unset, nothing is written and every knob stays at its identity.
 */
import { WOBBLE, wobbleOff } from '../../../../../src/physics/wobbleKnobs';

const ALLOWED = ['boardVolume', 'boardSplit', 'proneShift'];
for (const pair of (process.env.KNOBS ?? '').split(',').filter(Boolean)) {
  const [k, v] = pair.split('=');
  if (!ALLOWED.includes(k)) throw new Error(`knobs-env: only ${ALLOWED.join(', ')}, not ${k}`);
  (WOBBLE as Record<string, number>)[k] = Number(v);
}
process.stderr.write(`knobs-env: boardVolume ${WOBBLE.boardVolume} boardSplit ${WOBBLE.boardSplit} proneShift ${WOBBLE.proneShift} off ${wobbleOff()}\n`);
