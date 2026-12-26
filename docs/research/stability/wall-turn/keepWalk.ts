/**
 * `walk.ts` for a computer that has no recordings: it runs the sea first, keeps the one wave that is to be ridden, and walks the ride into it.
 *   env ADDRESS=<file> SWELL=big SEED=2 TO=22.5 KEEPWAVE=1 (or @6.9: the wave whose wall stands then) WALKJOB=<json> BASE=<jsonl> OUT=<jsonl> node dist/wall-turn/keepWalk.mjs
 * START=game: the sea is spun up as the game does it (`seaOf`). SWELL0, SEED0, TO0, KEEPWAVE0, START0: the sea and the wave the ride comes from, where it is a recorded one too; the walk goes by mixtures of
 * the two waves, or with CHANGE='at once' over to the other wave at the share the ride stands at (`swap`).
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SteepWave } from '../../../../src/dev/steepWave';
import { seaOf, WaveKeeper } from './keepOne';
import { comeFrom, useWave } from './wholeRide';
import { walk } from './walk';

const E = process.env, address = readFileSync(E.ADDRESS!, 'utf8').trim(), began = Date.now();
/** One wave of a sea, ten times a second, as a small file. `which`: its number, or `@` and a moment of the sea: the wave whose wall stands highest 2 s after it (a sea spun up as the game does it counts its waves from there on). */
function keepOne(swell: string, seed: number, to: number, which: string, game: boolean, file: string): string {
  const at = which.startsWith('@') ? Number(which.slice(1)) : undefined, sim = seaOf(swell, seed, address, game ? 'spun-up' : 'warm'), keeper = new WaveKeeper(sim, swell, seed); let n = 0; while (sim.solver.time < to - 1e-9) { sim.step(1 / 60); n += 1; if (n % 6 === 1 && !(sim.solver.time < at! - 8)) keeper.look(); }
  const all = keeper.files(), high = (b: Buffer): number => { const g = gunzipSync(b), w = new SteepWave(g.buffer.slice(g.byteOffset, g.byteOffset + g.byteLength) as ArrayBuffer); w.seek(at! + 2); const x = w.front + 2 * w.way; return w.shareAt(x) >= 0.8 ? w.highAt(x) : 0; };
  const one = at === undefined ? all.find((x) => x.id === Number(which)) : all.filter((x) => x.from <= at - 0.3 && x.to >= at + 4).sort((a, b) => high(b.bytes) - high(a.bytes))[0]; if (!one) throw new Error(`no wave ${which} with a steep wall until ${to} s, only ${all.map((x) => `${x.id} (${x.from.toFixed(1)} to ${x.to.toFixed(1)} s)`).join(', ')}`);
  writeFileSync(file, one.bytes); console.log(`${((Date.now() - began) / 60000).toFixed(1)} min: ${swell} ${seed}, wave ${one.id} kept from ${one.from.toFixed(1)} to ${one.to.toFixed(1)} s, ${one.bytes.length} bytes`); return file;
}
const first = E.KEEPWAVE0 ? keepOne(E.SWELL0 ?? 'big', Number(E.SEED0 ?? 1), Number(E.TO0), E.KEEPWAVE0, E.START0 === 'game', `${E.OUT!}.wave0.gz`) : undefined, own = keepOne(E.SWELL ?? 'big', Number(E.SEED ?? 1), Number(E.TO), E.KEEPWAVE!, E.START === 'game', `${E.OUT!}.wave.gz`);
if (first && E.CHANGE === 'at once') { useWave(first); walk({ swap: own }); } else { if (first) comeFrom(first); useWave(own); walk(); }
