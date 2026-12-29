/**
 * The check of the steady table: the same water and tow, but the game's own balance holds the turn with the stick out. What it settles at must lie on the table.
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
  }
  const last = rows.slice(-60), m = last.length ? meanOf(last) : undefined;
  const spread = (k: keyof Read): number => Math.max(...last.map((r) => r[k])) - Math.min(...last.map((r) => r[k]));
  out.push(JSON.stringify({ stance, v0: speed, ask: stick, up, reserve: (s.rider as Any).balanceReserve, ...m, sLean: spread('lean'), sPull: spread('pull'), sLoad: spread('load'), moment: 0, test: s.rider.attached ? undefined : `${(s.rider as Any).fallTest}` }, (_k, v) => (typeof v === 'number' ? Number(v.toFixed(4)) : v)));
}
writeFileSync(process.env.OUT ?? '/dev/stdout', `${out.join('\n')}\n`);
