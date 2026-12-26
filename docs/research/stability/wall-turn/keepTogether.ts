/**
 * `together.ts`, `own.ts` or `later.ts` for a computer that has no recordings: it runs the sea first and keeps the one wave the ride belongs to.
 *   env ADDRESS=<file> SWELL=big SEED=1 START=game TO=45 KEEPWAVE=7 (or @33.7) TOGETHERJOB=<json> (or OWNJOB, LATERJOB) BASE=<jsonl> [TABLE=<json>] [STARTSFILE=<json>] OUT=<jsonl> node dist/wall-turn/keepTogether.mjs
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { waveFile } from './keepOne';
import { useWave } from './wholeRide';
import { later } from './later';
import { own } from './own';
import { main } from './together';

const E = process.env;
if (!E.HELPER) { const file = waveFile(readFileSync(E.ADDRESS!, 'utf8').trim(), E.SWELL ?? 'big', Number(E.SEED ?? 1), Number(E.TO), E.KEEPWAVE!, E.START === 'game', `${E.OUT!}.wave.gz`); useWave(file); process.env.WAVEGZ = file; if (E.OWNJOB) own(); else if (E.LATERJOB) later(); else void main(); }
