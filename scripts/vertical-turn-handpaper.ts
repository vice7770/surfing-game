/**
 * Dev only (order 19, step 1): what a hand in the wave would give the surfer who can't fall, on stored rides, beside what the outside hand gave them.
 *   env ADDRESS=<file> RIDES=<jsonl of specs> OUT=<jsonl> node dist/scripts/vertical-turn-handpaper.mjs
 * One line a ride, every tick from 0.36 s before the highest nose (`best.t` of the line) to 0.72 s after it: weight on the feet, what the outside hand gives about the nose's line, how deep the body's middle, hips, chest and head are in the wave, m, and `handPaper` (`src/dev/handPaper.ts`; not with `only`).
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { options, wave } from './vertical-turn-plan';
import { StiffRide, compressed } from '../src/dev/stiffRide';
import { deepAt, handPaper } from '../src/dev/handPaper';
import { createWaterSample } from '../src/physics/SurfWater';

const DEG = 180 / Math.PI, r = (x: number, d = 3): number => Math.round(x * 10 ** d) / 10 ** d, OUT = process.env.OUT!, w = createWaterSample();
writeFileSync(OUT, '');
for (const line of readFileSync(process.env.RIDES!, 'utf8').trim().split('\n')) {
  const old = JSON.parse(line), ride = new StiffRide(old.spec, options, old.spec.moment === undefined ? undefined : wave), { board } = ride, crouch = compressed(options), whole = crouch.reduce((a, o) => a + o.mass, 0), off = new Vector3(crouch[0].point.x, crouch[0].point.y, crouch[0].point.z), first = new Vector3(crouch[0].point.x, crouch[0].point.y, crouch[0].point.z), hips = new Vector3(), ticks: unknown[] = []; let roll = 0;
  for (const o of crouch) off.addScaledVector(new Vector3(o.point.x, o.point.y, o.point.z), -o.mass / whole);
  for (let n = 1; n <= Math.round((old.best.t + 1) * 60); n += 1) {
    ride.step(); const torque = (ride.gave.roll - roll) * 60; roll = ride.gave.roll; if (ride.time < old.best.t - 0.36 || ride.time > old.best.t + 0.72) continue;
    const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation), c = board.position; ride.water.sampleAt(c.x, c.y, c.z, w); const x = new Vector3(1, 0, 0).applyQuaternion(board.orientation), y = new Vector3(0, 1, 0).applyQuaternion(board.orientation), go = board.velocity.clone().sub(new Vector3(w.flowX, w.flowY, w.flowZ));
    ticks.push({ t: r(ride.time - old.best.t), pitch: r(Math.asin(nose.y) * DEG, 1), n: nose.toArray().map((a) => r(a)), way: [go.dot(x), go.dot(y), go.dot(nose)].map((a) => r(a, 2)), load: r(ride.load, 2), roll: r(torque, 1), yaw: r(board.angularVelocity.dot(y), 2), deep: [ride.body.clone(), ...[0, 1, 2].map((i) => new Vector3(crouch[i].point.x, crouch[i].point.y, crouch[i].point.z).add(off).sub(first).applyQuaternion(board.orientation).add(ride.body))].map((p) => deepAt(ride.water as never, p)), hands: old.only ? [] : handPaper(board, ride.water as never, hips.copy(off).applyQuaternion(board.orientation).add(ride.body), ride.body) });
  }
  appendFileSync(OUT, `${JSON.stringify({ side: old.spec.side, stand: old.spec.stand ?? 'deck', nose: old.best.nose, high: old.best.high, kind: old.kind, only: old.only, half: old.half, round: old.clip?.round ?? null, low: old.low ?? null, ticks })}\n`);
}
