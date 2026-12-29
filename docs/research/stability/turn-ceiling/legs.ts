/**
 * Part 2, the push of the legs with the game's own balance: full stick in Compress on level water until the turn is steady, then the leg's length is led
 * 0.3 m longer in `T` s (a smooth path) while the stick stays. `T` 0 leaves the turn alone; `game` lets go of Compress as a player does.
 *   env ADDRESS=<file> OUT=<f> node …/legs.mjs     SPEEDS, TIMES=0,0.4,0.6,1,game  STICK=1  LET=0|1 (Compress let go as the push starts)
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { G, STEP, holdLean, read, riderOptions, session, tow, type Any, type Hold } from './lab';

const options = riderOptions(process.env.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', process.env.EXTRA ?? '');
const SPEEDS = (process.env.SPEEDS ?? '7,8,9,10').split(',').map(Number);
const TIMES = (process.env.TIMES ?? '0,0.4,0.6,1,game').split(',');
const STANCE = process.env.STANCE ?? 'compress';
const STICK = Number(process.env.STICK ?? 1), LET = Number(process.env.LET ?? 0), BY = Number(process.env.BY ?? 0.3), FOR = Number(process.env.FOR ?? 2.5), BEFORE = Number(process.env.BEFORE ?? 3);
const water = new PlaneWater({ depth: 6 });
const out: string[] = [];
const f = new Vector3(), was = new Vector3();
for (const speed of SPEEDS) for (const time of TIMES) {
  const T = Number(time) || 0;
  const s = session(options, speed, water);
  const rider = s.rider as Any;
  const hold: Hold = { on: false, lean: 0, rate: 3, torque: 0, time: 0, rail: Number.NaN, seek: 0, moment: 0, calm: 0, yaw: 0 };
  holdLean(s, hold);
  const input: Any = { paddle: false, steer: 0, [STANCE]: 1 };
  for (let i = 0; i < 90; i += 1) { s.step(STEP, water, input); tow(s, speed, STEP); }
  input.steer = STICK;
  let push = 0;
  const steady = Math.round(BEFORE / STEP);
  for (let i = 0; i < steady && rider.attached; i += 1) { s.step(STEP, water, input); const p = tow(s, speed, STEP); if (i >= steady - 30) push += p / 30; }
  const from = rider.legLength as number;
  let turned = 0;
  if (time === 'game' || (LET && T > 0)) input[STANCE] = 0;
  for (let i = 0; i < Math.round(FOR / STEP) && rider.attached; i += 1) {
    const t = (i + 1) * STEP, u = T > 0 ? Math.min(1, t / T) : 0;
    if (T > 0) hold.leg = { at: from + BY * u * u * u * (10 + u * (6 * u - 15)), rate: u < 1 ? (BY / T) * 30 * u * u * (1 - u) * (1 - u) : 0 };
    was.copy(s.board.velocity);
    s.step(STEP, water, input);
    if (!rider.attached) break;
    // The path's own pull: how fast the way over the ground turns, before the push forward is given back.
    const v = s.board.velocity, bend = (was.z * v.x - was.x * v.z) / Math.max(1e-6, Math.hypot(was.x, was.z)) / STEP / G;
    f.set(0, 0, 1).applyQuaternion(rider.heading).multiplyScalar(push * STEP);
    s.board.velocity.add(f); rider.velocity.add(f);
    const r = read(s);
    turned += r.yaw * STEP;
    out.push(JSON.stringify({ v0: speed, ask: STICK, mode: `${STANCE === 'crouch' ? 'cr ' : ''}${LET ? 'let' : 'kept'}`, T: time, t, turned, bend, power: r.load * G * (rider.leg.rate as number), legRate: rider.leg.rate, reserve: rider.balanceReserve, ...r }, (_k, v2) => (typeof v2 === 'number' ? Number(v2.toFixed(4)) : v2)));
  }
}
writeFileSync(process.env.OUT ?? '/dev/stdout', `${out.join('\n')}\n`);
