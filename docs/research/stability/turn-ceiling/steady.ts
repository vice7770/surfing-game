/**
 * Part 1, the steady turn on level water: for each stance and speed the rail goes up in steps, the lean finds itself (`lab.ts`), and the last part of each
 * step is written down with how steady it was.
 *   env ADDRESS=<file> OUT=<f> node …/steady.mjs       SPEEDS, STANCES, RAILS=5,10,…  TRIM=-1…1  SETTLE=<s>
 */
import { writeFileSync } from 'node:fs';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { DEG, STEP, holdLean, meanOf, read, riderOptions, session, stanceInput, tow, type Hold, type Read, type Stance } from './lab';

const options = riderOptions(process.env.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', process.env.EXTRA ?? '');
const SPEEDS = (process.env.SPEEDS ?? '6,7,8,9,10.5,12').split(',').map(Number);
const STANCES = (process.env.STANCES ?? 'stand,crouch,compress').split(',') as Stance[];
const RAILS = (process.env.RAILS ?? '0,5,10,15,20,25,30,35,40,45,48,50,52,55,58,60,65,70,75').split(',').map(Number);
const TRIM = Number(process.env.TRIM ?? 0);
const SETTLE = Number(process.env.SETTLE ?? 3);
const STEER = Number(process.env.STEER ?? 0);
const water = new PlaneWater({ depth: 6 });
const out: string[] = [];
for (const stance of STANCES) for (const speed of SPEEDS) {
  const s = session(options, speed, water);
  const hold: Hold = { on: true, lean: 0, rate: 3, torque: 0, time: 0, rail: 0, seek: Number(process.env.SEEK ?? 0.004), moment: 0, calm: Number(process.env.CALM ?? 60), yaw: 0 };
  holdLean(s, hold);
  const input = { paddle: false, steer: 0, ...stanceInput(stance), ...(TRIM ? { trim: TRIM } : {}) };
  for (let i = 0; i < 120; i += 1) { s.step(STEP, water, input); tow(s, speed, STEP); }
  input.steer = STEER;
  let from = 0;
  for (const rail of RAILS) {
    const rows: Read[] = [], moments: number[] = [];
    const steps = Math.round((SETTLE + Math.abs(rail - from) / 20) / STEP);
    const ramp = Math.abs(rail - from) / 20;
    for (let i = 0; i < steps; i += 1) {
      hold.rail = (from + (rail - from) * Math.min(1, ramp > 0 ? (i * STEP) / ramp : 1)) / DEG;
      s.step(STEP, water, input);
      const r = read(s);
      r.drag = tow(s, speed, STEP);
      if (i >= steps - 60) { rows.push(r); moments.push(hold.moment); }
    }
    from = rail;
    const m = meanOf(rows);
    const spread = (k: keyof Read): number => Math.max(...rows.map((r) => r[k])) - Math.min(...rows.map((r) => r[k]));
    out.push(JSON.stringify({ stance, v0: speed, trim: TRIM, ask: rail, ...m, moment: moments.reduce((a, b) => a + b, 0) / moments.length, sLean: spread('lean'), sPull: spread('pull'), sLoad: spread('load'), test: hold.fell?.test }, (_k, v) => (typeof v === 'number' ? Number(v.toFixed(4)) : v)));
    if (!Number.isFinite(m.lean)) break;
  }
}
writeFileSync(process.env.OUT ?? '/dev/stdout', `${out.join('\n')}\n`);
