/**
 * The surfer stands straight on level water at 10 m/s and lets the board run out: how much speed a second costs at each speed, by where along the board the feet press. The whole game's surfer and board, nothing held.
 * Env: SEA (for its address), LINES (json: name to { m: metres forward (`copShift`), l2, r2, slope: the water falls away along the way, share }).
 */
import { readFileSync } from 'node:fs';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { withExtra } from '../../../../../scripts/stability-address';
import { STEP, optionsOf, type Any } from './sea';

const info = JSON.parse(readFileSync(`${process.env.SEA}/sea.json`, 'utf8')) as Any, lines = JSON.parse(process.env.LINES!) as Record<string, Any>, G = 9.81, DEG = 57.29578;
for (const [name, l] of Object.entries(lines)) {
  const session = new RideSession(optionsOf(withExtra(info.address, l.arm ?? ''), info.swell, info.seed)) as Any, water = new PlaneWater({ slopeZ: l.slope ?? 0 }), out: string[] = [];
  session.place({ x: 0, z: 0, heading: 0, speed: 10, phase: 'standing', followSurface: true }, water);
  let t = 0, next = 9, from = { v: 10, t: 0, n: 0, up: 0, load: 0, cop: 0 }, fell = '';
  while (t < 9 && next >= 3) {
    session.rider.copShift = t > 0.3 ? l.m ?? 0 : 0;
    session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: 0, ...(l.l2 ? { crouch: l.l2 } : {}), ...(l.r2 ? { compress: l.r2 } : {}) });
    t += STEP;
    const { board, rider } = session, q = board.orientation, noseUp = -Math.asin(Math.max(-1, Math.min(1, 2 * (q.y * q.z - q.w * q.x)))) * DEG, v = Math.hypot(board.velocity.x, board.velocity.z);
    if (!rider.attached) { fell = `fell at ${t.toFixed(2)} s, ${v.toFixed(1)} m/s (${session.separation ?? '?'}, ${rider.fallTest ?? '?'})`; break; }
    from.n += 1; from.up += noseUp; from.load += rider.legLoad / (rider.mass * G); from.cop += rider.contact.point ? 0 : 0;
    if (v <= next) {
      if (t > 0.8) out.push(`${from.v.toFixed(0)}-${next}: ${((from.v - v) / (t - from.t) / G).toFixed(3)} g, nose ${(from.up / from.n).toFixed(1)}, load ${(from.load / from.n).toFixed(2)}`);
      from = { v, t, n: 0, up: 0, load: 0, cop: 0 }; next -= 1;
    }
  }
  console.log(`${name.padEnd(16)} | ${out.join(' | ')} ${fell}`);
}
