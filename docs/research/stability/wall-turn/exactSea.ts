/**
 * The exact piece of a sea (`keep.ts` with WAVES, `seaKeep.ts`) as the wave that any tool here rides on, in place of the small recording: the game's own water code on every step of the sea, with its white water, and all along the wave. The small
 * recording ends about 6 m behind the white's end; whoever comes down in front of the white leaves it some three seconds after the turn.
 *   env SEA=<folder/name of the kept piece> KEEPWAVE=<the wave's number> SWELL=big SEED=1 ADDRESS=<file> [PUSH=0|1 CELLS=0|1: whether the surfer pushes the tick's water and whether the wall is worked out in the game's cells; without them as the piece was kept]
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { seaOf } from './keepOne';
import { KeptSea, KeptWave } from './seaKeep';
import { useWave } from './wholeRide';

/** Uses it, if the environment names one. */
export function exactSea(): KeptWave | undefined {
  const E = process.env; if (!E.SEA) return undefined;
  const sea = new KeptSea(seaOf(E.SWELL ?? 'big', Number(E.SEED ?? 1), readFileSync(E.ADDRESS!, 'utf8').trim()), E.SEA), as = (name: string): boolean => (E[name] === undefined ? sea.head.before === true : E[name] === '1'), own = new KeptWave(sea, Number(E.KEEPWAVE), { push: as('PUSH'), cells: as('CELLS') }); useWave(own); console.log(`on the exact sea from ${own.from.toFixed(1)} to ${own.to.toFixed(1)} s`); return own;
}
