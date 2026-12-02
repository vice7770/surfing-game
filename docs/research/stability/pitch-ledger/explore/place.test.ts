import '../../../../../scripts/stability-location';
import { it } from 'vitest';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
type Any = any;
const ADDRESS = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced';
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'deepen', 'cueLater', 'plantFloor', 'flows', 'legTwist', 'deckHollow'];
function options(extra = ''): Record<string, unknown> {
  (globalThis as Any).location = { search: ADDRESS + extra };
  const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
  const config = surfZoneConfigFor(settings, 1, true) as Any;
  const out: Record<string, unknown> = {};
  for (const key of KEYS) if (config[key] !== undefined) out[key] = config[key];
  return out;
}
it('place', () => {
  for (const deg of [0, 5, 10]) for (const stance of ['none', 'compress']) {
    const water = new PlaneWater({ depth: 3, slopeZ: -Math.tan(deg * Math.PI / 180) });
    const s = new RideSession(options() as Any);
    s.place({ x: 0, z: 0, heading: 0, speed: 7, phase: 'standing' }, water);
    const rd = s.rider as Any; const b = s.board as Any;
    let n = 0;
    for (; n < 300; n += 1) {
      const t = n / 60; const input: Any = { paddle: false, popUp: false, steer: 0 }; if (t >= 0.2 && stance !== 'none') input[stance] = 1;
      s.step(1 / 60, water, input);
      if (!rd.attached) break;
    }
    console.log(`slope ${deg} ${stance}: frames ${n} attached ${rd.attached} cause ${rd.separation ?? rd.lastSeparation ?? JSON.stringify(rd.fallReport ?? '')} v ${b.velocity.length().toFixed(2)}`);
  }
});
