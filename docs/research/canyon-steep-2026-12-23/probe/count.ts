/**
 * How often a steep wave comes: the game's own sea with `?canyonFace=steep`, nothing drawn, and every wave whose white runs over the reef.
 * Env: SWELL, SEED, FROM (s, 20), TO (s, 140), HIGH (m, 1.6), ADDRESS (a file with the whole address). A wave's height is the middle one (median) at the leading end of its white while that is over the
 * reef (x 55 to -45); its shape is whole from a share of 0.9.
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { Tally } from './tally';

const E = process.env, STEP = 1 / 60, FROM = Number(E.FROM ?? 20), TO = Number(E.TO ?? 140), HIGH = Number(E.HIGH ?? 1.6);
(globalThis as any).location = { search: `${E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : '?canyonLine=reef&foamLayer=steady&foamBody=band&bandReach=lens'}&canyonFace=steep` };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const sim: any = new SurfZoneSimulation({ ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: 1 } as any, 'warm');
const { solver } = sim, tally = new Tally();
if (!sim.steep) throw new Error('no steep face here');
while (solver.time < TO - 1e-9) {
  sim.step(STEP);
  if (solver.time >= FROM) tally.see(sim.steep, solver.time);
}
console.log(`${E.SWELL ?? 'medium'} ${E.SEED ?? 1}, ${FROM}-${TO} s: ${tally.report(HIGH)}`);
