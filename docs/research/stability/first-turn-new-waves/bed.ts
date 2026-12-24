/** The still depth where the surfers start, are told to stand and stand, on both maps. Rides nothing. */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { createSpot } from '../../../../src/wave/Bathymetry';
for (const [name, file, x, zs] of [['old', process.env.OLD!, -122, [-184, -174, -165, -157, -146, -134, -123, -114, -106, -97, -90]], ['new', process.env.NEW!, 105, [-225, -215, -206, -203, -195, -187, -179, -171, -160, -150, -140]]] as const) for (const swell of ['medium', 'big'] as const) {
  (globalThis as any).location = { search: readFileSync(file, 'utf8').trim() };
  const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
  const c: any = surfZoneConfigFor(settings as any, 1, true);
  const spot = createSpot(c.spot, c.seed, { canyonBed: c.canyonBed, canyonMiddle: c.canyonMiddle, canyonLine: c.canyonLine, canyonHeight: c.significantHeight });
  console.log(name, swell, 'tide', c.tide, zs.map((z) => `${z}: ${(spot.depthAt(x, z) + (c.tide ?? 0)).toFixed(2)}`).join(' | '));
}
