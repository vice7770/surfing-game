/**
 * `together.ts`, `own.ts`, `later.ts` or `join.ts` for a computer that has no recordings: it runs the sea first and keeps the one wave the ride belongs to; for `join.ts` the ride's own wave (SWELL0, SEED0, START0, TO0, KEEPWAVE0) and then the surfer's.
 *   env ADDRESS=<file> SWELL=big SEED=1 START=game TO=45 KEEPWAVE=7 (or @33.7) TOGETHERJOB=<json> (or OWNJOB, LATERJOB, JOINJOB with FELT=<jsonl>) BASE=<jsonl> [TABLE=<json>] [STARTSFILE=<json>] OUT=<jsonl> node dist/wall-turn/keepTogether.mjs
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { waveFile } from './keepOne';
import { comeFrom, useWave } from './wholeRide';
import { join } from './join';
import { later } from './later';
import { own } from './own';
import { main } from './together';

const E = process.env;
if (!E.HELPER) {
  const address = readFileSync(E.ADDRESS!, 'utf8').trim(), first = E.KEEPWAVE0 ? waveFile(address, E.SWELL0 ?? 'big', Number(E.SEED0 ?? 1), Number(E.TO0), E.KEEPWAVE0, E.START0 === 'game', `${E.OUT!}.wave0.gz`) : undefined, file = waveFile(address, E.SWELL ?? 'big', Number(E.SEED ?? 1), Number(E.TO), E.KEEPWAVE!, E.START === 'game', `${E.OUT!}.wave.gz`);
  if (first) { comeFrom(first); process.env.WAVEGZ0 = first; } useWave(file); process.env.WAVEGZ = file; if (E.JOINJOB) join(); else if (E.OWNJOB) own(); else if (E.LATERJOB) later(); else void main();
}
