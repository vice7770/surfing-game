/**
 * Dev only: a stored ride that was found in the game's own running sea (`docs/research/stability/wall-turn/rides/*-game-*.jsonl` with `sea`, `start` and `running`) made ready for `ride.ts` and the film page: no kept wave and no bench is needed,
 * for the file itself says where the ride begins. Env: ADDRESS (a file), RIDE (a `.jsonl`), LINE, OUT (a JSON file).
 */
import '../stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../src/game/SurfConditions';

type Any = any;
const E = process.env, line = JSON.parse(readFileSync(E.RIDE!, 'utf8').trim().split('\n')[Number(E.LINE ?? 0)]), { at, sea, start, running, spec } = line;
if (!sea || !start || !running) throw new Error('This file does not say how the ride goes in the running sea: take bench.ts');
const settings = physicalSettingsFor('canyon', { swell: sea.swell, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
(globalThis as Any).location.search = readFileSync(E.ADDRESS!, 'utf8').trim();
const config = { ...surfZoneConfigFor(settings as Any, sea.seed, true), compute: 'cpu' }, way = Math.sign(start.x - start.whiteEnd) || 1;
writeFileSync(E.OUT!, JSON.stringify({ found: { at: { moment: start.moment, high: at.high }, spec, crest: start.crest }, swell: sea.swell, seed: sea.seed, config, placed: start.moment, front: start.whiteEnd, way, running, bench: { plan: { fell: running.fell, rows: [[0, start.x, 0, start.z, 0, 0, 0, 1, start.x, 0, start.z, 0, 0, 0]] } } }));
console.log(`${sea.swell} ${sea.seed}, wave ${sea.wave}: begins at ${start.moment} s, x ${start.x}, z ${start.z}, white's end ${start.whiteEnd}, way ${way}; highest nose at ${running.top} s, falls at ${running.fell} s`);
