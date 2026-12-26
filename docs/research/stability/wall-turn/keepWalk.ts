/**
 * `walk.ts` for a computer that has no recordings: it runs the sea first, keeps the one wave that is to be ridden, and walks the ride into it.
 *   env ADDRESS=<file> SWELL=big SEED=2 TO=22.5 KEEPWAVE=1 WALKJOB=<json> BASE=<jsonl> OUT=<jsonl> node dist/wall-turn/keepWalk.mjs
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { seaOf, WaveKeeper } from './keepOne';
import { useWave } from './wholeRide';
import { walk } from './walk';

const E = process.env, address = readFileSync(E.ADDRESS!, 'utf8').trim(), swell = E.SWELL ?? 'big', seed = Number(E.SEED ?? 1), file = `${E.OUT!}.wave.gz`, began = Date.now();
{ const sim = seaOf(swell, seed, address), keeper = new WaveKeeper(sim, swell, seed); let n = 0; while (sim.solver.time < Number(E.TO) - 1e-9) { sim.step(1 / 60); n += 1; if (n % 6 === 1) keeper.look(); }
  const one = keeper.files().find((x) => x.id === Number(E.KEEPWAVE)); if (!one) throw new Error(`no wave ${E.KEEPWAVE} with a steep wall until ${E.TO} s`); writeFileSync(file, one.bytes); console.log(`${((Date.now() - began) / 60000).toFixed(1)} min: ${swell} ${seed}, wave ${E.KEEPWAVE} kept from ${one.from.toFixed(1)} to ${one.to.toFixed(1)} s, ${one.bytes.length} bytes`); }
useWave(file); walk();
