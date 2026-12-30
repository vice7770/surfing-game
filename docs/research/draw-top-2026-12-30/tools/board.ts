/** Dev only: where the drawn feet and hips are on the board, cm: to its left, off its deck, toward its nose. Args as `table.ts`. */
import '../../../../scripts/stability-location';
import type { Vector3 } from 'three';
import { lay, statesOf, type Plan } from './lay';
const [, , file, from = '10.4', to = '11.5', step = '4'] = process.argv, plan: Plan = JSON.parse(process.env.PLAN ?? '{}');
const { stand, frames } = statesOf(file), t0 = frames[0].t + stand, v = (p: Vector3) => p.toArray().map((x) => (x * 100).toFixed(1).padStart(6)).join('');
lay(file, plan).filter((q) => q.t - t0 >= +from - 1e-6 && q.t - t0 <= +to + 1e-6).forEach((q, i) => {
  if (i % +step === 0) console.log(`${(q.t - t0).toFixed(2)} load ${q.load.toFixed(2)} | drawn L ${v(q.on.feet[0])} R ${v(q.on.feet[1])} | solve L ${v(q.on.solved[0])} R ${v(q.on.solved[1])} | ride L ${v(q.on.rideFeet[0])} R ${v(q.on.rideFeet[1])} | hips drawn ${v(q.on.hips)} ride ${v(q.on.rideHips)}`);
});
