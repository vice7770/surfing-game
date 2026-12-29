/**
 * What pulls the board round: every force of the water on the board in a steady turn on level water, split into along the deck (inward +), square to the deck, and
 * the horizontal pull inward, as shares of the pair's weight.
 *   env ADDRESS=<file> node …/parts.mjs     SPEEDS=7.1, STANCES=crouch, RAILS=30,34,40,46,50,55
 */
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { DEG, G, STEP, holdLean, meanOf, read, riderOptions, session, stanceInput, tow, type Any, type Hold, type Read, type Stance } from './lab';

const options = riderOptions(process.env.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', process.env.EXTRA ?? '');
const SPEEDS = (process.env.SPEEDS ?? '7.1').split(',').map(Number), STANCES = (process.env.STANCES ?? 'crouch').split(',') as Stance[], RAILS = (process.env.RAILS ?? '30,34,40,46,50,55').split(',').map(Number);
const water = new PlaneWater({ depth: 6 });
for (const stance of STANCES) for (const speed of SPEEDS) {
  const s = session(options, speed, water), rider = s.rider as Any, board = s.board as Any;
  const hold: Hold = { on: true, lean: 0, rate: 3, torque: 0, time: 0, rail: 0, seek: 0.004, moment: 0, calm: 60, yaw: 0 };
  holdLean(s, hold);
  const input = { paddle: false, steer: 0, ...stanceInput(stance) };
  for (let i = 0; i < 90; i += 1) { s.step(STEP, water, input); tow(s, speed, STEP); }
  let from = 0;
  const weight = (rider.mass + board.mass) * G, side = new Vector3(), up = new Vector3(), flat = new Vector3();
  for (const rail of RAILS) {
    const steps = Math.round((Math.abs(rail - from) / 20 + 4) / STEP), sums = new Map<string, [number, number, number]>(), rows: Read[] = [];
    for (let i = 0; i < steps; i += 1) {
      hold.rail = (from + (rail - from) * Math.min(1, (i * STEP * 20) / Math.max(1e-6, Math.abs(rail - from)))) / DEG;
      s.step(STEP, water, input);
      const r = read(s);
      r.drag = tow(s, speed, STEP);
      if (i < steps - 60) continue;
      rows.push(r);
      side.set(1, 0, 0).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation); flat.set(1, 0, 0).applyQuaternion(rider.heading);
      for (const [name, force] of Object.entries(board.forces) as [string, Vector3][]) {
        const had = sums.get(name) ?? [0, 0, 0];
        sums.set(name, [had[0] + force.dot(side) / 60 / weight, had[1] + force.dot(up) / 60 / weight, had[2] + force.dot(flat) / 60 / weight]);
      }
    }
    from = rail;
    const m = meanOf(rows);
    console.log(`${stance} ${speed} m/s rail ${m.rail.toFixed(1)} lean ${m.lean.toFixed(1)} pull ${m.pull.toFixed(2)} g (tan rail ${Math.tan(m.rail / DEG).toFixed(2)}) slip ${m.slip.toFixed(1)} pitch ${m.pitch.toFixed(1)} wet ${m.wet.toFixed(2)} m2 loss ${m.drag.toFixed(1)}`);
    console.log('   along deck inward / square to it / pull inward:  ' + [...sums].filter(([, v]) => v.some((x) => Math.abs(x) > 0.004)).map(([n, v]) => `${n} ${v.map((x) => x.toFixed(2)).join('/')}`).join('   '));
  }
}
