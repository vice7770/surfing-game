/**
 * canyon-middle W4b (2026-12-12): the switch check every probe bundle of round W4b prints first. Checkpoint 6 found a
 * stale bundle that ignored `?canyonMiddle`; this line shows, in each run's own log, that the bundle's config path and
 * bed know the layout asked for. It reads the probe's own arguments (`--search`, or `--middle` and `--bar-break` as the
 * frame probe builds its query), takes the config down the game's path (`surfZoneConfigFor`), and prints the layout it
 * got, the middle bar's tip and the still depth at (41, −100): `shifted`'s tip, 100 m out. Only `shifted` has its bar's
 * tip there; on B the point is the open floor.
 *
 * Bundled ahead of a probe through a two-line entry, so both share one copy of the source:
 *   import '<round>/switch-check'; import '<round>/frame-probe';
 *   npx rolldown <entry>.ts -o <scratch>/frame-probe.mjs --format esm --platform node
 */
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { CANYON_B, canyonBars, canyonSeaDepth, canyonShape } from '../../../src/wave/Bathymetry';

const option = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : undefined; };
const middle = option('middle');
const barBreak = option('bar-break');
const search = option('search') ?? `?canyonWaves=true${middle ? `&canyonMiddle=${middle}` : ''}${barBreak ? `&barBreak=${barBreak}` : ''}`;
const g = globalThis as unknown as { location?: { search: string } };
const before = g.location;
g.location = { search };
const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as never, { stage: 2, compute: 'cpu' } as never);
const config = surfZoneConfigFor(settings as never, 1, false, { stage: 2, compute: 'cpu' } as never) as { canyonBed?: 'b'; canyonMiddle?: 'joined' | 'rips' | 'shifted' | 'whole' };
g.location = before;
const shape = canyonShape(config.canyonBed ?? 'reef', config.canyonMiddle);
const mid = canyonBars(shape)[2];
console.log(`switch check (${search}): config canyonBed ${config.canyonBed ?? 'none'}, canyonMiddle ${config.canyonMiddle ?? 'none'}; `
  + `middle bar ${mid ? `tip x ${mid.x}, arms −${mid.reach} / +${mid.plusReach} m` : 'none'}; `
  + `still depth at (41, −100) ${canyonSeaDepth(41, -100, shape).toFixed(2)} m (B ${canyonSeaDepth(41, -100, CANYON_B).toFixed(2)} m)`);
