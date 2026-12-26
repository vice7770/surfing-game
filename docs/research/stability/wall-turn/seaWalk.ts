/**
 * `walk.ts` on the game's own water: a wave kept step by step and digit by digit (`keep.ts`, `seaKeep.ts`), read by the game's own water code, in place of the small file with ten moments a second. The last check of a ride before the game itself.
 *   env ADDRESS=<file> SWELL=big SEED=1 SEA=<folder/name of the kept wave> KEEPWAVE=9 WALKJOB=<json> OUT=<jsonl> node dist/wall-turn/seaWalk.mjs
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { seaOf } from './keepOne';
import { KeptSea, KeptWave } from './seaKeep';
import { useWave } from './wholeRide';
import { walk } from './walk';

const E = process.env, began = Date.now(), sea = new KeptSea(seaOf(E.SWELL ?? 'big', Number(E.SEED ?? 1), readFileSync(E.ADDRESS!, 'utf8').trim()), E.SEA!), own = new KeptWave(sea, Number(E.KEEPWAVE));
console.log(`${((Date.now() - began) / 1000).toFixed(0)} s: the kept sea from ${own.from.toFixed(1)} to ${own.to.toFixed(1)} s`); useWave(own); walk(); console.log(`asked for outside the window: ${own.outside} times`);
