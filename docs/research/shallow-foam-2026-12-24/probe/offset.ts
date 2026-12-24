/** How far the page's clock (`status.seaTime`) is ahead of the solver's, for each size and two seeds: where in its planned set the sea is started. Env: ADDRESS (a file). */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
(globalThis as any).location = { search: readFileSync(process.env.ADDRESS!, 'utf8').trim() };
for (const swell of ['small', 'practice', 'medium', 'big']) for (const seed of [1, 3743]) {
  const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
  const sim: any = new SurfZoneSimulation({ ...surfZoneConfigFor(settings as any, seed, true), compute: 'cpu' } as any, 'warm');
  console.log(swell, seed, 'the page\'s clock less the solver\'s', (sim.seaTime - sim.solver.time).toFixed(3), 'Tp', sim.config.peakPeriod, 'spin-up', sim.spinUpSeconds);
}
