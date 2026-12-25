/**
 * Dev only (step 3): does a ride put back to an earlier moment go on exactly as it went (`src/dev/keepRide.ts`)? Rides a plan to `AT` s, keeps it, rides `ON` s further, puts it back and rides the same again, twice; then a
 * whole new ride to the same moment. Prints the largest difference in the board's and the body's place, and what a keep, a put-back and a step cost.
 *   env ADDRESS=<file> FROM=<jsonl of rides with their spec> node dist/scripts/vertical-turn-keep.mjs
 */
import './vertical-turn';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { FaceRide, RIDER_KEYS } from '../src/dev/faceRide';
import { keep, putBack } from '../src/dev/keepRide';
import { recordedWave } from './vertical-turn-wave';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as Any, options: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
const wave = await recordedWave(), AT = Number(process.env.AT ?? 1), ON = Number(process.env.ON ?? 1);
const state = (run: FaceRide): number[] => { const { board, rider } = run.session as Any, q = board.orientation; return [board.position.x, board.position.y, board.position.z, q.x, q.y, q.z, q.w, board.velocity.x, board.velocity.y, board.velocity.z, rider.position.x, rider.position.y, rider.position.z, rider.velocity.x, rider.velocity.y, rider.velocity.z, rider.attached ? 1 : 0]; };
const go = (run: FaceRide, seconds: number): number[] => { for (let i = 0; i < Math.round(seconds * 60); i += 1) run.step(); return state(run); };
const far = (a: number[], b: number[]): number => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
readFileSync(process.env.FROM!, 'utf8').trim().split('\n').slice(0, Number(process.env.MOST ?? 6)).forEach((line, i) => {
  const { spec } = JSON.parse(line) as Any, run = new FaceRide(spec, options, wave);
  go(run, AT);
  let t = performance.now(); const kept = keep([run], new Set<object>([run.face, run.session.board.shape as object, spec, ...(wave ? [wave] : [])])), cost = [performance.now() - t], time = run.face.time;
  t = performance.now(); const a = go(run, ON); cost.push((performance.now() - t) / (ON * 60));
  const again: number[][] = [];
  for (let k = 0; k < 2; k += 1) { t = performance.now(); putBack(kept); cost.push(performance.now() - t); run.face.time = time; again.push(go(run, ON)); }
  const fresh = go(new FaceRide(spec, options, wave), AT + ON);
  console.log(i, 'put back once', far(a, again[0]), 'twice', far(a, again[1]), 'a new ride', far(a, fresh), 'up', a[a.length - 1], '| keep, step, put back ms', cost.map((x) => x.toFixed(2)).join(' '), '| objects', kept.objects.length, 'arrays', kept.arrays.length, 'typed', kept.numbers.length, 'numbers in them', kept.numbers.reduce((s, [x]) => s + x.length, 0));
});
