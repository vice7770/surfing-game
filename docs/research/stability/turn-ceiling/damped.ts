/**
 * How hard the water holds the board up and down: a surfer planing on level water, held at a rail as in `steady.ts`, then board and surfer together given a small speed down (`w`) or moved down
 * (`z`), and the water's upward force read against the same run left alone (the runs are the same to the last digit until then). Beside it the same from planing theory:
 *   - Savitsky (1964): lift goes with the trim to the power 1.1, and sinking at w adds w / V to the trim;
 *   - a slender plate (Zarnick 1978, half a cylinder of water of the beam's width): pi/8 rho b^2 V.
 * And a free swing: the pair kicked down by 0.3 m/s, its height against the run left alone.
 *   env ADDRESS=<file> SPEEDS=10.5 RAILS=0,40 STANCES=crouch OUT=<f> node …/damped.mjs
 */
import { writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { REFERENCE_BOARD } from '../../../../src/physics/boardReference';
import { WATER } from '../../../../src/physics/hullForces';
import { DEG, G, STEP, holdLean, read, riderOptions, session, stanceInput, tow, type Any, type Hold, type Stance } from './lab';

const E = process.env, options = riderOptions(E.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', E.EXTRA ?? ''), water = new PlaneWater({ depth: 6 });
const list = (x: string | undefined, d: string): string[] => (x ?? d).split(','), out: string[] = [], up = new Vector3();
const PARTS = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'suction'] as const;
function run(stance: Stance, speed: number, rail: number, change: { w?: number; z?: number; kick?: number }): Any {
  const s = session(options, speed, water), rider = s.rider as Any, board = s.board as Any;
  const hold: Hold = { on: true, lean: 0, rate: 3, torque: 0, time: 0, rail: 0, seek: 0.004, moment: 0, calm: 60, yaw: 0 };
  holdLean(s, hold);
  const input = { paddle: false, steer: 0, ...stanceInput(stance) }, ramp = rail / 20;
  const steps = Math.round((2 + ramp + 3) / STEP);
  for (let i = 0; i < steps; i += 1) { hold.rail = (rail * Math.min(1, Math.max(0, i * STEP - 2) / Math.max(0.01, ramp))) / DEG; s.step(STEP, water, input); tow(s, speed, STEP); }
  const now = read(s);
  if (change.kick !== undefined) {
    board.velocity.y -= change.kick; rider.velocity.y -= change.kick;
    const y: number[] = [], load: number[] = [];
    for (let i = 0; i < 120; i += 1) { s.step(STEP, water, input); tow(s, speed, STEP); y.push(board.position.y); load.push(read(s).load); }
    return { y, load };
  }
  if (change.w) { board.velocity.y -= change.w; rider.velocity.y -= change.w; }
  // `BoardBody.step` takes a board moved between two steps along; the surfer goes with it.
  if (change.z) { board.position.y -= change.z; rider.position.y -= change.z; }
  s.step(STEP / 16, water, input);
  up.set(0, 1, 0).applyQuaternion(board.orientation);
  const force: Record<string, number> = {};
  for (const k of PARTS) force[k] = board.forces[k].y;
  return { force, now, mass: board.mass + rider.mass, upY: up.y };
}
for (const stance of list(E.STANCES, 'crouch') as Stance[]) for (const speed of list(E.SPEEDS, '10.5').map(Number)) for (const rail of list(E.RAILS, '0,40').map(Number)) {
  const still = run(stance, speed, rail, {}), m = still.mass as number, { now, upY } = still;
  const per = (change: { w?: number; z?: number }, size: number): Record<string, number> => {
    const a = run(stance, speed, rail, change).force, o: Record<string, number> = {};
    for (const k of PARTS) o[k] = (a[k] - still.force[k]) / size;
    // The water's own inertia is no damping: it is named apart.
    o.sum = o.buoyancy + o.pressure + o.friction + o.fins + o.rails + o.suction + o.radiation;
    return o;
  };
  const c = per({ w: 0.1 }, 0.1), cUp = per({ w: -0.1 }, -0.1), k = per({ z: 0.005 }, 0.005);
  // Theory. The bottom's own push along the board's normal, and the angle at which it meets the water: from the push and the wetted area by the game's law is not used here, only the trim read.
  const push = still.force.pressure / upY, trim = now.pitch, beam = REFERENCE_BOARD.width;
  const savitsky = ((1.1 * push) / (trim / DEG) / speed) * upY * upY, slender = (Math.PI / 8) * WATER.density * beam * beam * speed * upY * upY;
  const a = run(stance, speed, rail, { kick: 0.3 }), b = run(stance, speed, rail, { kick: 0 });
  const swing = a.y.map((y: number, i: number) => (b.y[i] - y) * 1000), first = Math.max(...swing.slice(0, 60)), at = swing.indexOf(first), back = Math.min(...swing.slice(at, at + 60));
  out.push(JSON.stringify({ stance, speed, rail, trim, load: now.load, wet: now.wet, mass: m, still: still.force, c, cUp, k, savitsky, slender, weightPer01: { down: (c.sum * 0.1) / (m * G), up: (cUp.sum * 0.1) / (m * G), savitsky: (savitsky * 0.1) / (m * G), slender: (slender * 0.1) / (m * G) },
    period: (2 * Math.PI) / Math.sqrt(k.sum / m), ratio: c.sum / (2 * Math.sqrt(k.sum * m)), kick: { first, atS: (at + 1) * STEP, back, swing: swing.filter((_: number, i: number) => i % 3 === 0) } }, (_k, v) => (typeof v === 'number' ? Number(v.toPrecision(4)) : v)));
}
writeFileSync(E.OUT!, `${out.join('\n')}\n`);
