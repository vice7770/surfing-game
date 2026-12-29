/**
 * One line every `EVERY` steps of a turn held by the game's own balance on level water at a kept speed: to see how a fall comes.
 *   env ADDRESS=<file> OUT=<f> node …/free.mjs       SPEEDS, STANCES, STICKS=0.3,0.6,1
 */
import { writeFileSync } from 'node:fs';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { STEP, meanOf, read, riderOptions, session, stanceInput, tow, type Any, type Read, type Stance } from './lab';

const options = riderOptions(process.env.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', process.env.EXTRA ?? '');
const SPEEDS = (process.env.SPEEDS ?? '6,7,8,9,10.5,12').split(',').map(Number);
const STANCES = (process.env.STANCES ?? 'stand,crouch,compress').split(',') as Stance[];
const STICKS = (process.env.STICKS ?? '0.3,0.6,1').split(',').map(Number);
const water = new PlaneWater({ depth: 6 });
const out: string[] = [];
for (const stance of STANCES) for (const speed of SPEEDS) for (const stick of STICKS) {
  const s = session(options, speed, water);
  const input = { paddle: false, steer: 0, ...stanceInput(stance) };
  for (let i = 0; i < 90; i += 1) { s.step(STEP, water, input); tow(s, speed, STEP); }
  input.steer = stick;
  const rows: Read[] = [];
  let up = 0;
  for (let i = 0; i < 300 && s.rider.attached; i += 1) {
    s.step(STEP, water, input);
    if (!s.rider.attached) break;
    const r = read(s);
    r.drag = tow(s, speed, STEP);
    rows.push(r); up = (i + 1) * STEP;
    if (i % Number(process.env.EVERY ?? 6) === 0) console.log(up.toFixed(2), `asked ${((s.rider as Any).leanAsked * 57.2958).toFixed(0)} lean ${r.lean.toFixed(1)} rail ${r.rail.toFixed(1)} press ${(r.press * 1000).toFixed(0)} rest ${((s.rider as Any).ankleRest * 57.2958).toFixed(1)} load ${r.load.toFixed(2)} pull ${r.pull.toFixed(2)} slip ${r.slip.toFixed(1)} pitch ${r.pitch.toFixed(1)} wet ${r.wet.toFixed(2)} loss ${r.drag.toFixed(1)} swing ${((s.rider as Any).swing.angle * 57.2958).toFixed(0)} twist ${r.twist.toFixed(0)} reserve ${(s.rider as Any).balanceReserve.toFixed(2)} bodyWater ${r.body.toFixed(3)} share ${((s.rider as Any).human.predictor?.share ?? NaN)}`);
  }
  const last = rows.slice(-60), m = last.length ? meanOf(last) : undefined;
  const spread = (k: keyof Read): number => Math.max(...last.map((r) => r[k])) - Math.min(...last.map((r) => r[k]));
  out.push(JSON.stringify({ stance, v0: speed, ask: stick, up, reserve: (s.rider as Any).balanceReserve, ...m, sLean: spread('lean'), sPull: spread('pull'), sLoad: spread('load'), moment: 0, test: s.rider.attached ? undefined : `${(s.rider as Any).fallTest}` }, (_k, v) => (typeof v === 'number' ? Number(v.toFixed(4)) : v)));
}
if (process.env.OUT) writeFileSync(process.env.OUT, `${out.join('\n')}\n`);
