/**
 * `seek.ts` for a computer that has no recordings: it runs the sea first, keeps the one wave that is to be ridden, and looks for the turn on it by many tries.
 *   env ADDRESS=<file> SWELL=big SEED=3 START=game TO=<s> KEEPWAVE=@<s> (the wave whose wall stands then) SEEKJOB=<json> BASE=<jsonl> OUT=<jsonl> [SLOWWALL=face] node dist/wall-turn/keepSeek.mjs
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { waveFile } from './keepOne';
import { seek } from './seek';
import { useWave } from './wholeRide';

const E = process.env; useWave(waveFile(readFileSync(E.ADDRESS!, 'utf8').trim(), E.SWELL ?? 'big', Number(E.SEED ?? 1), Number(E.TO), E.KEEPWAVE!, E.START === 'game', `${E.OUT!}.wave.gz`)); seek();
