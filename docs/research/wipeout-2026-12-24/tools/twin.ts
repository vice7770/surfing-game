/** Does a copy of a ride go on as the ride does, to the last bit? In flat water, no sea needed: copies made standing, in a turn, and after a pop-up press. Env: KEYS, ADDRESS. */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { copyFall, copyRide, STEP, watchGrab } from './common';
type Any = any;
(globalThis as Any).location = { search: readFileSync(process.env.ADDRESS!, 'utf8').trim() };
const config: Any = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any) as Any, 1, true);
const opts: Any = {}; for (const key of readFileSync(process.env.KEYS!, 'utf8').trim().split(',')) if (config[key] !== undefined) opts[key] = config[key];
const water = new PlaneWater({ depth: 6 });
for (const [name, at] of [['standing', 0.5], ['in a turn', 1.6], ['late', 3]] as const) {
  const a: Any = new RideSession(opts), b: Any = new RideSession(opts); a.place({ x: 0, z: 0, heading: 0.3, speed: 9, phase: 'standing', followSurface: true }, water);
  const input = (t: number): Any => ({ paddle: false, popUp: false, steer: t > 1 ? 0.8 : 0, compress: t > 0.2 ? 1 : 0 });
  let n = 0; for (; n * STEP < at; n += 1) a.step(STEP, water, input(n * STEP));
  copyRide(a, b, water);
  let apart = 0; for (let k = 0; k < 600; k += 1, n += 1) { for (const s of [a, b]) s.step(STEP, water, input(n * STEP)); apart = Math.max(apart, a.board.position.distanceTo(b.board.position), Math.abs(a.rider.position.y - b.rider.position.y)); }
  console.log(name, 'attached', a.rider.attached, b.rider.attached, 'apart at most', apart);
}
{ const a: Any = new RideSession(opts), b: Any = new RideSession(opts); a.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'standing', followSurface: true }, water);
  for (let n = 0; n < 30; n += 1) a.step(STEP, water, { paddle: false, popUp: false, steer: 0 });
  a.separate('balance'); a.step(STEP, water, { paddle: false, popUp: false, steer: 0 }); copyFall(a, b, water); let clock = 0; const grabs = watchGrab(b, () => clock);
  let apart = 0; for (let k = 0; k < 900; k += 1) { clock += STEP; for (const s of [a, b]) s.step(STEP, water, { paddle: false, popUp: k === 150, reel: k > 60, steer: 0 }); apart = Math.max(apart, a.board.position.distanceTo(b.board.position)); }
  console.log('a fall and the climb', a.phase, b.phase, 'apart at most', apart, 'watched:', JSON.stringify(grabs)); }
