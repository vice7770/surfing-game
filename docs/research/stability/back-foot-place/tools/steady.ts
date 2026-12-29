/**
 * The steady turn on level water with the rear foot at different places (after `turn-ceiling/steady.ts`): the rail goes up in steps, the lean finds itself, the speed is kept, and the last second of each step is written down.
 *   env ADDRESS OUT  SPEEDS STANCES RAILS FEET=0.3,0.22,… SHARES=0.5,0.4,0.15 (on the front foot) SETTLE
 *   LEDGER=1: who holds the board in the turn as well: the push toward the inside (N) and the torque that turns the nose in (N m) of the hull's pressure, the fins and the rails, and of the surfer (the rest)
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { Weight, feet, setFoot } from './foot';
import { DEG, STEP, holdLean, meanOf, read, riderOptions, session, stanceInput, tow, type Any, type Hold, type Read, type Stance } from './lab';

const E = process.env, nums = (v: string): number[] => v.split(',').map(Number);
const options = riderOptions(E.ADDRESS!, E.EXTRA ?? ''), water = new PlaneWater({ depth: 6 }), out: string[] = [];
const SPEEDS = nums(E.SPEEDS ?? '6,8,10'), STANCES = (E.STANCES ?? 'stand,crouch,compress').split(',') as Stance[], RAILS = nums(E.RAILS ?? '0,20,30,40,45,48'), FEET = nums(E.FEET ?? '0.3,0.22,0.15,0.09'), SHARES = nums(E.SHARES ?? '0.5,0.4,0.15'), SETTLE = Number(E.SETTLE ?? 2.5);
if (E.LEDGER) BoardBody.yawLedger = true;
const inside = new Vector3();
for (const foot of FEET) for (const share of SHARES) for (const stance of STANCES) for (const speed of SPEEDS) {
  const s = session(options, speed, water), rider = s.rider as Any;
  const hold: Hold = { on: true, lean: 0, rate: 3, torque: 0, time: 0, rail: 0, seek: 0.004, moment: 0, calm: 60, yaw: 0 };
  holdLean(s, hold); setFoot(rider, foot); const weight = new Weight(rider, foot); weight.go(0.4, share, Number(E.SHIFT ?? 1.5));
  const input = { paddle: false, steer: 0, ...stanceInput(stance) }; let t = 0;
  const step = (): void => { t += STEP; weight.step(t); s.step(STEP, water, input); };
  for (let i = 0; i < 180; i += 1) { step(); tow(s, speed, STEP); }
  let from = 0;
  for (const rail of RAILS) {
    // Toppled over the nose or the tail (across it can't, the lean is held): nothing after it is read.
    if (hold.fell) { out.push(JSON.stringify({ foot, front: share, stance, v0: speed, ask: rail, fell: hold.fell.test, at: Number(hold.fell.t.toFixed(2)) })); break; }
    const rows: (Read & Any)[] = [], ramp = Math.abs(rail - from) / 20, steps = Math.round((SETTLE + ramp) / STEP);
    for (let i = 0; i < steps; i += 1) {
      hold.rail = (from + (rail - from) * Math.min(1, ramp > 0 ? (i * STEP) / ramp : 1)) / DEG;
      step();
      const r = read(s) as Read & Any, f = feet(rider); r.drag = tow(s, speed, STEP); r.place = f.place; r.share = f.share; r.backKnee = f.knee; r.edge = f.edge; r.moment = hold.moment;
      if (E.LEDGER) { inside.set(1, 0, 0).applyQuaternion(rider.heading); for (const k of ['pressure', 'fins', 'rails'] as const) { r[`in_${k}`] = s.board.forces[k].dot(inside); r[`yaw_${k}`] = s.board.yaw[k]; } r.yaw_rider = s.board.yaw.rider; r.yaw_rest = s.board.yaw.friction + s.board.yaw.addedMass + s.board.yaw.radiation + s.board.yaw.buoyancy + s.board.yaw.gyro; }
      if (i >= steps - 60) rows.push(r);
    }
    from = rail;
    const m = meanOf(rows) as Read & Any, spread = (k: string): number => Math.max(...rows.map((r) => r[k])) - Math.min(...rows.map((r) => r[k]));
    out.push(JSON.stringify({ foot, front: share, stance, v0: speed, ask: rail, ...m, sLean: spread('lean'), sPull: spread('pull'), sLoad: spread('load'), fell: hold.fell?.test }, (_k, v) => (typeof v === 'number' ? Number(v.toFixed(4)) : v)));
    if (!Number.isFinite(m.lean)) break;
  }
}
writeFileSync(E.OUT!, `${out.join('\n')}\n`);
