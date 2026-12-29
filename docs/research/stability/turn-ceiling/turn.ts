/**
 * A whole turn on level water with the game's own balance: straight, the stick out for `FOR` s, back, and 2 s more. The speed gets the push that kept it
 * straight and no more. Run it from bundles with other constants (the rail rule, the lean caps) to see what each costs and brings.
 *   env ADDRESS=<file> node …/turn.mjs        SPEEDS, STANCES, STICKS=1, FOR=1,2
 */
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { STEP, read, riderOptions, session, stanceInput, tow, type Any, type Stance } from './lab';

const options = riderOptions(process.env.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', process.env.EXTRA ?? '');
const SPEEDS = (process.env.SPEEDS ?? '6,7,8,9,10.5,12').split(',').map(Number), STANCES = (process.env.STANCES ?? 'stand,crouch,compress').split(',') as Stance[];
const STICKS = (process.env.STICKS ?? '1').split(',').map(Number), FORS = (process.env.FOR ?? '1,2').split(',').map(Number);
const water = new PlaneWater({ depth: 6 });
const f = new Vector3();
const best = (x: number[], n: number): number => { let m = -9; for (let i = 0; i + n <= x.length; i += 1) { let s = 0; for (let j = 0; j < n; j += 1) s += x[i + j]; m = Math.max(m, s / n); } return m; };
for (const stance of STANCES) for (const speed of SPEEDS) for (const stick of STICKS) for (const long of FORS) {
  const s = session(options, speed, water);
  const rider = s.rider as Any;
  const input: Any = { paddle: false, steer: 0, ...stanceInput(stance) };
  let push = 0;
  for (let i = 0; i < 90; i += 1) { s.step(STEP, water, input); const p = tow(s, speed, STEP); if (i >= 60) push += p / 30; }
  const pull: number[] = [];
  let turned = 0, one = 0, rail = 0, lean = 0, press = 0, least = 1, up = 0, at = 0;
  for (let i = 1; i <= Math.round((long + 2) / STEP); i += 1) {
    input.steer = i * STEP <= long ? stick : 0;
    s.step(STEP, water, input);
    if (!rider.attached) break;
    f.set(0, 0, 1).applyQuaternion(rider.heading).multiplyScalar(push * STEP);
    s.board.velocity.add(f); rider.velocity.add(f);
    const r = read(s);
    pull.push(r.pull); turned += r.yaw * STEP; up = i * STEP;
    if (i === 60) one = turned;
    if (i * STEP <= long + 0.5) { rail = Math.max(rail, r.rail); lean = Math.max(lean, r.lean); press = Math.max(press, Math.abs(r.press)); }
    if (i === Math.round(long / STEP)) at = r.ground;
    least = Math.min(least, rider.balanceReserve);
  }
  console.log(JSON.stringify({ stance, v0: speed, stick, long, up: Number(up.toFixed(2)), fell: rider.attached ? 0 : 1, b3: Number(best(pull, 18).toFixed(2)), b5: Number(best(pull, 30).toFixed(2)), one: Math.round(one), all: Math.round(turned), rail: Math.round(rail), lean: Math.round(lean), press: Math.round(press * 1000), least: Number(least.toFixed(2)), at: Number(at.toFixed(1)) }));
}
