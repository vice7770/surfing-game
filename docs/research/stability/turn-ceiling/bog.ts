/**
 * Does the board bog past 48 degrees of rail (what `RAIL_BITE` was made for)? A turn in balance at a rail is reached at a kept speed (`steady.ts`), then the
 * push forward is let go and the lean and the rail stay: the speed after 0.3, 0.6 and 1 s, and what is taken from it.
 *   env ADDRESS=<file> EXTRA='&…' node …/bog.mjs       SPEEDS=6,8,10.5 STANCES, RAILS
 */
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { DEG, STEP, holdLean, read, riderOptions, session, stanceInput, tow, type Hold, type Stance } from './lab';

const options = riderOptions(process.env.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', process.env.EXTRA ?? '');
const SPEEDS = (process.env.SPEEDS ?? '6,8,10.5').split(',').map(Number);
const STANCES = (process.env.STANCES ?? 'compress').split(',') as Stance[];
const RAILS = (process.env.RAILS ?? '30,40,48,55,60,65').split(',').map(Number);
const water = new PlaneWater({ depth: 6 });
console.log('stance speed rail | lean, pull g, loss m/s2 while kept | let go: speed after 0.3, 0.6, 1 s | way round in 1 s, pull and lean at 1 s');
for (const stance of STANCES) for (const speed of SPEEDS) for (const rail of RAILS) {
  const s = session(options, speed, water);
  const hold: Hold = { on: true, lean: 0, rate: 3, torque: 0, time: 0, rail: 0, seek: 0.004, moment: 0, calm: 60, yaw: 0 };
  holdLean(s, hold);
  const input = { paddle: false, steer: 0, ...stanceInput(stance) };
  for (let i = 0; i < 90; i += 1) { s.step(STEP, water, input); tow(s, speed, STEP); }
  const steady = Math.round((rail / 20 + 4) / STEP);
  let loss = 0;
  for (let i = 0; i < steady; i += 1) { hold.rail = Math.min(rail, i * STEP * 20) / DEG; s.step(STEP, water, input); const p = tow(s, speed, STEP); if (i >= steady - 60) loss += p / 60; }
  const a = read(s), v: string[] = [];
  let turned = 0;
  for (let i = 1; i <= 60; i += 1) { s.step(STEP, water, input); const r = read(s); turned += r.yaw * STEP; if (i === 18 || i === 36 || i === 60) v.push(r.ground.toFixed(1)); }
  const z = read(s);
  console.log(stance.padEnd(8), String(speed).padStart(5), String(rail).padStart(4), '|', a.lean.toFixed(0), a.pull.toFixed(2), loss.toFixed(1), '|', v.join(' '), '|', turned.toFixed(0), z.pull.toFixed(2), z.lean.toFixed(0));
}
