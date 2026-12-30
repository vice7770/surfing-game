/**
 * What can still be brought up: the deepest lean from which the surfer still stands 2 s after the stick is back, by speed and stance. Level water, today's address.
 * The body is held at a lean in a turn at a kept speed, the stick out, the board on the rail at which nothing is needed from outside (or, where no such rail exists, the nearest: `moment` is
 * what was left). Then the outside hand lets go, the stick goes back in 0.1 s, and the game's own balance does the rest.
 *   hands: keep           the stance as it was
 *          r2>crouch      Compress let go to Crouch (L2 held);  r2>stand, l2>stand: to standing
 *          push           the legs driven to their full length in 0.4 s, by the bench (not by a button)
 *   slope: 1              from then on a constant push along the nose as strong as the drag riding straight at that speed (in place of the wave's slope);  0: nothing, as in the flat before it
 *   env SPEEDS STANCES HANDS LEANS=0:72:4 STICK=1 (0: the stick is back all the while the body is held over) OUT=<f> node …/up.mjs
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { DEG, STEP, holdLean, read, riderOptions, session, stanceInput, tow, type Any, type Hold, type Stance } from './lab';

const E = process.env, options = riderOptions(E.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', E.EXTRA ?? '');
const SPEEDS = (E.SPEEDS ?? '3,4,5,6,7,8,9,10.5').split(',').map(Number), STANCES = (E.STANCES ?? 'stand,crouch,compress').split(',') as Stance[];
const [low, high, by] = (E.LEANS ?? '0:72:4').split(':').map(Number);
const water = new PlaneWater({ depth: 6 }), f = new Vector3(), out: string[] = [], LONG = 0.866, STICK = Number(E.STICK ?? 1);
const ways: Record<Stance, string[]> = { stand: ['keep'], crouch: ['keep', 'l2>stand', 'push'], compress: ['keep', 'r2>crouch', 'r2>stand', 'push'] };
for (const stance of STANCES) for (const speed of SPEEDS) for (let ask = low; ask <= high; ask += by) for (const hands of ways[stance].filter((h) => !E.HANDS || E.HANDS.split(',').includes(h))) for (const slope of [1, 0]) {
  const s = session(options, speed, water), rider = s.rider as Any;
  const hold: Hold = { on: true, lean: 0, rate: 3, torque: 0, time: 0, rail: 0, seek: 0, moment: 0, calm: 60, yaw: 0 };
  holdLean(s, hold);
  const first = stanceInput(stance) as { crouch?: number; compress?: number };
  if (hands === 'r2>crouch') first.crouch = 1;
  const input: Any = { paddle: false, steer: 0, ...first };
  let drag = 0;
  for (let i = 0; i < 90; i += 1) { s.step(STEP, water, input); const p = tow(s, speed, STEP); if (i >= 60) drag += p / 30; }
  input.steer = STICK;
  // In over the lean's angle at 40 deg/s, then 1.5 s to settle.
  const ramp = Math.round(ask / 40 / STEP);
  let moment = 0;
  for (let i = 1; i <= ramp + 90; i += 1) {
    hold.lean = (ask * Math.min(1, i / ramp)) / DEG;
    s.step(STEP, water, input); tow(s, speed, STEP);
    // The rail that needs nothing from outside: too much of a couple onto the rail = less rail.
    hold.rail = Math.max(0, Math.min(65 / DEG, hold.rail - Math.max(-0.8, Math.min(0.8, 0.004 * hold.moment)) * STEP));
    if (i > ramp + 60) moment += hold.moment / 30;
  }
  const a = read(s), from = rider.legLength as number, reserve0 = rider.balanceReserve as number;
  hold.on = false; hold.rail = Number.NaN; hold.calm = 0;
  let up = 0, least = 1, press = 0, knees = 0, deepest = a.lean, level = -1, low2 = a.ground, last = a;
  for (let i = 1; i <= 126; i += 1) {
    const t = i * STEP, b = Math.max(0, 1 - t / 0.1);
    input.steer = b;
    if (hands === 'r2>crouch' || hands === 'r2>stand') input.compress = b;
    if (hands === 'l2>stand') input.crouch = b;
    if (hands === 'push') { const k = Math.min(1, t / 0.4); hold.leg = { at: from + (LONG - from) * k, rate: k < 1 ? (LONG - from) / 0.4 : 0 }; }
    s.step(STEP, water, input);
    if (!rider.attached) break;
    if (slope) { f.set(0, 0, 1).applyQuaternion(rider.heading).multiplyScalar(drag * STEP); s.board.velocity.add(f); rider.velocity.add(f); }
    last = read(s); up = t; least = Math.min(least, rider.balanceReserve); press = Math.max(press, Math.abs(last.press) * 1000); knees = Math.max(knees, last.knees);
    deepest = Math.max(deepest, last.lean); low2 = Math.min(low2, last.ground);
    if (level < 0 && last.lean < 10) level = t;
  }
  out.push(JSON.stringify({ stance, speed, ask, hands, slope, moment, pull: a.pull, roll: a.rail, slip: a.slip, load: a.load, push0: a.press * 1000, drag, reserve0, fell: rider.attached ? null : up, cause: rider.attached ? null : `${rider.fallTest}`, least, press, knees, deepest, level, end: last.lean, slow: low2, speedEnd: last.ground }, (_k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)));
}
writeFileSync(E.OUT ?? '/dev/stdout', `${out.join('\n')}\n`);
