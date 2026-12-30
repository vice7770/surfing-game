/**
 * How long a paddler needs along the beach, on still flat water in the ride's own switches: lying with the nose to the beach, turned to the side, paddled `far` m, turned back and stopped. Paddling at rest speed and sprinting.
 *   node_modules/.bin/rolldown docs/research/stability/wall-glide/tools/paddle.ts -o <out>/paddle.mjs --format esm --platform node && ADDRESS=<address file> node <out>/paddle.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession, type RideSessionOptions } from '../../../../../src/physics/RideSession';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const D = 180 / Math.PI;
(globalThis as Any).location = { search: `?${readFileSync(process.env.ADDRESS!, 'utf8').trim().replace(/^.*\?/, '')}` };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, true) as Any;
for (const sprint of [false, true]) for (const far of [5, 10, 15]) {
  const water = new PlaneWater({ depth: 3 }), session = new RideSession(config as RideSessionOptions), b = session.board as Any; session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  const told: string[] = []; let back = 0, done = 0, most = 0;
  for (let i = 0; i < 3600 && !done; i += 1) {
    const q = b.orientation, x = 2 * (q.x * q.z + q.w * q.y), z = 1 - 2 * (q.x * q.x + q.y * q.y), way = Math.atan2(-x, z) * D, gone = Math.abs(b.position.x), t = i / 60;
    if (!back && gone >= far - 1.2) back = t;
    const goal = back ? 0 : 90, off = goal - way, steer = Math.max(-1, Math.min(1, off / 25));
    session.step(1 / 60, water, { paddle: !back || Math.abs(off) > 12, sprint, popUp: false, steer: -steer } as Any);
    most = Math.max(most, Math.hypot(b.velocity.x, b.velocity.z));
    if (i % 60 === 0 && far === 15) told.push(`${t} s: ${gone.toFixed(1)} m, nose ${way.toFixed(0)}`);
    if (back && Math.abs(off) <= 12) done = t;
  }
  console.log(`${sprint ? 'sprint' : 'paddle'} ${far} m: turned back at ${back.toFixed(1)} s, nose to the beach again at ${done.toFixed(1)} s, ${Math.abs(b.position.x).toFixed(1)} m along and ${b.position.z.toFixed(1)} m toward the beach, fastest ${most.toFixed(2)} m/s`, told.filter((_, k) => k % 2 === 0).join(' | '));
}
