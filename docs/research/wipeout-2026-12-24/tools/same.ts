/** The same numbers with the switch off as in the code before it? A digest of every step in flat water: a ride with a turn, a fall, the climb, lying, paddling, a duck dive and a second fall. Built from both, the digests must be equal. Env: KEYS, ADDRESS. */
import '../../../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../src/physics/RideSession';
type Any = any;
(globalThis as Any).location = { search: readFileSync(process.env.ADDRESS!, 'utf8').trim() };
const config: Any = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any) as Any, 1, true);
const own: Any = {}; for (const key of readFileSync(process.env.KEYS!, 'utf8').trim().split(',')) if (config[key] !== undefined) own[key] = config[key];
for (const [name, opts] of [['the owner\'s address', own], ['no switches', {}], ['the owner\'s, climbWater=board', { ...own, climbWater: 'board' }]] as [string, Any][]) {
  const water: Any = new PlaneWater({ depth: 6 });
  const s: Any = new RideSession(opts), hash = createHash('sha256'), DT = 1 / 60, phases = new Set<string>(); let climbs = 0, was = true;
  s.place({ x: 0, z: 0, heading: 0.3, speed: 7, phase: 'standing', followSurface: true }, water);
  for (let n = 0; n < 2400; n += 1) {
    const t = n * DT, on = s.rider.attached; if (t === 2) s.separate('balance'); if (n === 1500 && on) s.separate('balance');
    s.step(DT, water, { paddle: on && t > 14 && t < 17, steer: t > 1 && t < 2 ? 0.8 : 0, compress: t > 0.2 && t < 2 ? 1 : 0, popUp: !on && n % 40 === 0, reel: !on && (t < 25 ? t > 3 : t > 26), duckDive: t > 18 && t < 20 ? 1 : 0 });
    const b = s.board; phases.add(s.phase); if (!was && s.rider.attached) climbs += 1; was = s.rider.attached;
    hash.update(new Float64Array([...b.position.toArray(), ...b.velocity.toArray(), ...b.orientation.toArray(), ...b.angularVelocity.toArray(), ...s.rider.position.toArray(), ...s.rider.velocity.toArray(), ...s.surfer.nodes.flatMap((k: Any) => k.position.toArray())]));
  }
  console.log(name, 'climbs', climbs, [...phases].join(' '), hash.digest('hex').slice(0, 16));
}
