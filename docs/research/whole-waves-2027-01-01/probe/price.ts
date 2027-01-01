/**
 * What the sea's step costs on the processor, today's sea and whole waves by turns (so that other work on the machine falls on both), what one picture of the far sea costs,
 * and what making the sea ready costs before a ride (without the seconds it then runs in).
 * env ADDRESS (a file) [ROUNDS=12] [STEPS=30]. Prints ms a step: middle of the rounds.
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { FarFieldProfile } from '../../../../src/wave/FarFieldProfile';
import { FarWholeRows } from '../../../../src/wave/FarWholeRows';
import { SurfZoneSimulation, surfZoneSea, surfZoneWholeSea, tankLayout } from '../../../../src/wave/SurfZoneSimulation';

const E = process.env, ROUNDS = Number(E.ROUNDS ?? 12), STEPS = Number(E.STEPS ?? 30), middle = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const config = (swell: string, tier: boolean, extra: string): any => {
  (globalThis as any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() + extra };
  return { ...surfZoneConfigFor(physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any), 118, tier), compute: 'cpu' };
};
for (const swell of ['big', 'medium']) for (const tier of [true, false]) {
  const made: number[][] = [[], []], built = (k: number) => { const c = config(swell, tier, k ? '&swellForm=whole' : ''), from = process.cpuUsage().user, sim = new SurfZoneSimulation(c); made[k].push((process.cpuUsage().user - from) / 1000); return sim; };
  for (let n = 0; n < 3; n += 1) for (const k of n % 2 ? [1, 0] : [0, 1]) built(k);
  const two = [built(0), built(1)], spent: number[][] = [[], []];
  for (let round = 0; round < ROUNDS; round += 1) for (const k of round % 2 ? [1, 0] : [0, 1]) {
    const from = process.cpuUsage().user;
    for (let n = 0; n < STEPS; n += 1) two[k].step(1 / 60);
    spent[k].push((process.cpuUsage().user - from) / 1000 / STEPS);
  }
  const c = config(swell, tier, '&swellForm=whole'), sea = surfZoneSea(c), { whole, depthAt } = surfZoneWholeSea(c, sea), tank = tankLayout(c);
  const profile = new FarFieldProfile(sea, { referenceZ: tank.offshore, shoreZ: tank.shore, offshoreZ: -1500, shoreSamples: 181, offshoreSamples: 391, offshoreDepth: (z) => tank.edgeDepth + Math.max(0, tank.offshore - z) * 0.02, leftDepth: depthAt, rightDepth: depthAt });
  const rows = new FarWholeRows(whole, profile, { inner: tank.zoneInner, offshore: tank.offshore }), from = process.cpuUsage().user;
  for (let n = 0; n < 600; n += 1) rows.update(200 + n / 60);
  const far = (process.cpuUsage().user - from) / 1000 / 600;
  console.log(`${swell} ${tier ? '64 parts (High, Ultra)' : '24 parts (Low, Medium)'}: a step today ${middle(spent[0]).toFixed(2)} ms, whole ${middle(spent[1]).toFixed(2)} ms; the far sea's rows ${far.toFixed(2)} ms a picture, ${profile.samples} samples a side; the sea made ready today ${middle(made[0]).toFixed(0)} ms, whole ${middle(made[1]).toFixed(0)} ms`);
}
