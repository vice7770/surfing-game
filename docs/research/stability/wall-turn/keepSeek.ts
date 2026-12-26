/**
 * `seek.ts` for a computer that has no recordings: it runs the sea first, keeps the one wave that is to be ridden, and looks for the turn on it by many tries.
 *   env ADDRESS=<file> SWELL=big SEED=3 START=game TO=<s> KEEPWAVE=@<s> (the wave whose wall stands then) SEEKJOB=<json> BASE=<jsonl> OUT=<jsonl> [SLOWWALL=face] node dist/wall-turn/keepSeek.mjs
 * COME=big:1:41:@33.7: the wave that the ride comes from, of another sea (its swell, its number, how far it is run, the wave), kept first: for a job that takes a ride from one recorded wave to another (`to: { from, share, high }`).
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { waveFile } from './keepOne';
import { seek } from './seek';
import { comeFrom, useWave } from './wholeRide';

const E = process.env; if (E.COME) { const [swell, seed, to, which] = E.COME.split(':'); comeFrom(waveFile(readFileSync(E.ADDRESS!, 'utf8').trim(), swell, Number(seed), Number(to), which, true, `${E.OUT!}.from.wave.gz`)); }
useWave(waveFile(readFileSync(E.ADDRESS!, 'utf8').trim(), E.SWELL ?? 'big', Number(E.SEED ?? 1), Number(E.TO), E.KEEPWAVE!, E.START === 'game', `${E.OUT!}.wave.gz`)); seek();
