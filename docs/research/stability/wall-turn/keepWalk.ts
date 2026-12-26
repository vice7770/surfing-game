/**
 * `walk.ts` for a computer that has no recordings: it runs the sea first, keeps the one wave that is to be ridden, and walks the ride into it.
 *   env ADDRESS=<file> SWELL=big SEED=2 TO=22.5 KEEPWAVE=1 (or @6.9: the wave whose wall stands then) WALKJOB=<json> BASE=<jsonl> OUT=<jsonl> node dist/wall-turn/keepWalk.mjs
 * START=game: the sea is spun up as the game does it (`seaOf`). SWELL0, SEED0, TO0, KEEPWAVE0, START0: the sea and the wave the ride comes from, where it is a recorded one too; the walk goes by mixtures of
 * the two waves, or with CHANGE='at once' over to the other wave at the share the ride stands at (`swap`).
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { waveFile } from './keepOne';
import { comeFrom, useWave } from './wholeRide';
import { walk } from './walk';

const E = process.env, address = readFileSync(E.ADDRESS!, 'utf8').trim();
const first = E.KEEPWAVE0 ? waveFile(address, E.SWELL0 ?? 'big', Number(E.SEED0 ?? 1), Number(E.TO0), E.KEEPWAVE0, E.START0 === 'game', `${E.OUT!}.wave0.gz`) : undefined, own = waveFile(address, E.SWELL ?? 'big', Number(E.SEED ?? 1), Number(E.TO), E.KEEPWAVE!, E.START === 'game', `${E.OUT!}.wave.gz`);
if (first && E.CHANGE === 'at once') { useWave(first); walk({ swap: own }); } else { if (first) comeFrom(first); useWave(own); walk(); }
