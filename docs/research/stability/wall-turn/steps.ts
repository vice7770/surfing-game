/**
 * What the body does round the top of a ride, every tenth of a second: the four steps of a snap (compress, press the tail, turn the body, fall on the right side) with the weight that stands on the board at that moment.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz>] node dist/wall-turn/steps.mjs <file.jsonl>[:line] …
 */
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { judgeOf, type Row } from '../../../../scripts/vertical-turn-free';
import { valueAt } from '../../../../src/dev/bodyPlan';
import { bench } from './answers';
import { seen, snapOf } from './snap';
import { STEP, rideOf, wallOf, type Any } from './wholeRide';

const D = 180 / Math.PI;
for (const arg of process.argv.slice(2)) {
  const [file, which] = arg.split(':'), all = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = all[Number(which ?? all.length - 1)], ride = rideOf(line.spec), b = bench(ride, wallOf(line)), { run, body } = b, { read } = judgeOf(run, {}), rider = run.session.rider as Any, rows: Row[] = [], more: Any[] = [];
  for (let k = 0; k < 330; k += 1) { b.step(); if (b.fell()) break; rows.push(read()); const p = rider.position, c = run.session.board.centerOfMass, foot = rider.baseWorld, grip = 0.8 * Math.max(0, rider.legLoad ?? 0) * 0.315; more.push({ shoulders: run.side * rider.twistBody.angle * D, rate: run.side * rider.twistBody.rate * D, swing: run.side * rider.swing.angle * D, along: valueAt(body.along, body, run.time) ?? 0, legs: valueAt(body.legs, body, run.time) ?? NaN, long: Math.hypot(p.x - foot.x, p.y - foot.y, p.z - foot.z), press: rider.contact?.centreOfPressure?.z ?? 0, up: run.session.board.velocity.y, hips: run.side * rider.twistBody.torque, most: Math.min(100, grip), yaw: run.side * D * run.session.board.angularVelocity.dot(new Vector3(0, 1, 0).applyQuaternion(run.session.board.orientation)), speed: Math.hypot(run.session.board.velocity.x, run.session.board.velocity.y, run.session.board.velocity.z), c }); if ((run.face as Any).over) break; }
  const s = snapOf(rows)!, top = Math.round(s.t / STEP) - 1; console.log(`${arg.split('/').pop()}: ${JSON.stringify(s.ok)}\n  s from the top | nose seen, deg | high | weight on the feet | legs folded | body over the feet, m | tail pressed (ankles), rad | foot pressure along, m (- tail) | shoulders, deg | their pace, deg/s | upper body's lean, deg | deck off level, deg | tail in the water, m | board up, m/s | hips' torque, N m | the most the feet's grip lets them have | the board's turning about its own upright, deg/s`);
  for (let d = -72; d <= 60; d += 6) { const o = rows[top + d], m = more[top + d]; if (!o) continue; console.log(`  ${(d * STEP).toFixed(1).padStart(5)} |${seen(o).toFixed(0).padStart(5)} |${o.high.toFixed(2).padStart(6)} |${o.load.toFixed(2).padStart(6)} |${m.legs.toFixed(2).padStart(6)} |${m.long.toFixed(2).padStart(6)} |${m.along.toFixed(2).padStart(6)} |${m.press.toFixed(2).padStart(6)} |${m.shoulders.toFixed(0).padStart(5)} |${m.rate.toFixed(0).padStart(6)} |${m.swing.toFixed(0).padStart(5)} |${o.deck.toFixed(0).padStart(5)} |${o.tail.toFixed(2).padStart(6)} |${m.up.toFixed(1).padStart(6)} |${m.hips.toFixed(0).padStart(5)} |${m.most.toFixed(0).padStart(4)} |${m.yaw.toFixed(0).padStart(5)}`); }
}
