/**
 * Part 2, the push of the legs inside a steady turn on level water: the turn of `steady.ts` in Compress, then 0.3 m of leg let out in `T` s (a smooth
 * path), and the same turn without it beside it. Two ways to read it:
 *   lean:  the ankles keep the body's lean; the press that takes is read.
 *   press: the ankles keep the press they had; the lean goes where the push sends it.
 * The board is free in both. The speed keeps the steady pull forward it had (as a slope would give it), no more.
 *   env ADDRESS=<file> OUT=<f> node …/push.mjs     SPEEDS, RAILS, TIMES=0,0.4,0.6,1, MODES=lean,press, BY=0.3
 */
import { writeFileSync } from 'node:fs';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { DEG, G, STEP, holdLean, read, riderOptions, session, tow, type Any, type Hold } from './lab';
import { Vector3 } from 'three';

const options = riderOptions(process.env.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', process.env.EXTRA ?? '');
const list = (name: string, was: string): number[] => (process.env[name] ?? was).split(',').map(Number);
const SPEEDS = list('SPEEDS', '7,9,10.5'), RAILS = list('RAILS', '30,40,48'), TIMES = list('TIMES', '0,0.4,0.6,1');
const MODES = (process.env.MODES ?? 'rail').split(',');
const BY = Number(process.env.BY ?? 0.3), AFTER = Number(process.env.AFTER ?? 2), MOST = Number(process.env.MOST ?? 0.13);
const water = new PlaneWater({ depth: 6 });
const out: string[] = [];
const f = new Vector3();
for (const speed of SPEEDS) for (const rail of RAILS) for (const mode of MODES) for (const T of TIMES) {
  const s = session(options, speed, water);
  const hold: Hold = { on: true, lean: 0, rate: 3, torque: 0, time: 0, rail: 0, seek: 0.004, moment: 0, calm: 60, yaw: 0 };
  holdLean(s, hold);
  const input = { paddle: false, steer: 0, [process.env.STANCE ?? 'compress']: 1 };
  for (let i = 0; i < 90; i += 1) { s.step(STEP, water, input); tow(s, speed, STEP); }
  let push = 0;
  const steady = Math.round((rail / 20 + 5) / STEP);
  for (let i = 0; i < steady; i += 1) {
    hold.rail = Math.min(rail, i * STEP * 20) / DEG;
    s.step(STEP, water, input);
    const p = tow(s, speed, STEP);
    if (i >= steady - 60) push += p / 60;
    if (process.env.DEBUG && i % 30 === 0) { const r = read(s); console.error(i, r.lean.toFixed(1), r.rail.toFixed(1), r.press.toFixed(3), r.load.toFixed(2), r.legs.toFixed(3), hold.moment.toFixed(1)); }
  }
  const base = read(s), from = base.legs;
  if (process.env.DEBUG) console.error(JSON.stringify({ speed, rail, mode, T, lean: base.lean, r: base.rail, press: base.press, load: base.load, pull: base.pull, legs: base.legs, moment: hold.moment, push }));
  hold.rail = Number.NaN;
  hold.lean = base.lean / DEG;
  if (mode !== 'lean') hold.press = base.press;
  if (mode === 'rail') hold.board = { rail: base.rail / DEG, most: MOST };
  let turned = 0;
  const rider = s.rider as Any;
  for (let i = 0; i < Math.round(AFTER / STEP); i += 1) {
    const t = (i + 1) * STEP, u = T > 0 ? Math.min(1, t / T) : 0;
    // A path that starts and ends at rest with no jerk at its ends.
    hold.leg = { at: from + BY * u * u * u * (10 + u * (6 * u - 15)), rate: T > 0 && u < 1 ? (BY / T) * 30 * u * u * (1 - u) * (1 - u) : 0 };
    s.step(STEP, water, input);
    f.set(0, 0, 1).applyQuaternion(rider.heading).multiplyScalar(push * STEP);
    s.board.velocity.add(f); rider.velocity.add(f);
    const r = read(s);
    turned += r.yaw * STEP;
    const legRate = rider.leg.rate as number;
    out.push(JSON.stringify({ v0: speed, ask: rail, mode, T, t, turned, power: (r.load * G * legRate), legRate, ...r }, (_k, v) => (typeof v === 'number' ? Number(v.toFixed(4)) : v)));
    if (!Number.isFinite(r.lean) || Math.abs(r.rail) > 88 || Math.abs(r.lean) > 85) break;
  }
}
writeFileSync(process.env.OUT ?? '/dev/stdout', `${out.join('\n')}\n`);
