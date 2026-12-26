/**
 * Runs one of the Canyon's seas as the game does and keeps the waves with a steep wall, twice (order 24, step B):
 *  - every step and every digit, in a window that goes with the wave (`seaKeep.ts`), for the waves named in WAVES;
 *  - ten times a second as a small file for `src/dev/steepWave.ts`, for every wave whose wall stands.
 * The recordings that the table of the walls was read from hold no flow; these do.
 *   env SWELL=big SEED=1 ADDRESS=<file> TO=46.7 OUT=<folder/name> WAVES='[{"name":"a","from":27,"to":46.5,"x":[lo,hi],"z":[[t,z],...]}]' node dist/wall-turn/keep.mjs
 * START=game: the sea is spun up as the game does it (`seaOf`).
 * WAVES: from when to when, s of the sea; how much of the shore, m; and where the wave's crest is, by the time: the window goes from BEHIND m seaward of it to AHEAD m toward the beach.
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { seaOf, WaveKeeper } from './keepOne';
import { Keeper } from './seaKeep';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, STEP = 1 / 60, SWELL = E.SWELL ?? 'medium', SEED = Number(E.SEED ?? 1), TO = Number(E.TO), OUT = E.OUT!, BEHIND = Number(E.BEHIND ?? 26), AHEAD = Number(E.AHEAD ?? 44);
const sim = seaOf(SWELL, SEED, readFileSync(E.ADDRESS!, 'utf8').trim(), E.START === 'game' ? 'spun-up' : 'warm'), s = sim.solver as Any, small = new WaveKeeper(sim, SWELL, SEED);
interface Wanted { name: string; from: number; to: number; x: [number, number]; z: [number, number][]; keeper?: Keeper }
const wanted = JSON.parse(E.WAVES ?? '[]') as Wanted[];
const along = (list: [number, number][], t: number): number => { let i = 1; while (i < list.length - 1 && list[i][0] < t) i += 1; const [t0, a] = list[i - 1], [t1, b] = list[i]; return a + ((b - a) * Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))); };
const began = Date.now(); let n = 0, told = 0;
while (s.time < TO - 1e-9) {
  sim.step(STEP); n += 1; const t = s.time as number;
  for (const o of wanted) {
    if (t < o.from || t > o.to) { if (o.keeper && t > o.to) { o.keeper.close(); console.log(`${o.name}: ${o.keeper.head.frames.length} steps, ${(o.keeper.head.bytes / 1e6).toFixed(0)} MB`); o.keeper = undefined; } continue; }
    o.keeper ??= new Keeper(sim, `${OUT}-${o.name}`, o.name, SWELL, SEED); const z = along(o.z, t); o.keeper.frame(o.x[0], o.x[1], z - BEHIND, z + AHEAD);
  }
  if (n % 6 === 1) small.look();
  if (t > told + 10) { told = t; console.log(`${t.toFixed(0)} s, ${((Date.now() - began) / n).toFixed(0)} ms a step`); }
}
for (const o of wanted) o.keeper?.close();
for (const { id, bytes, from, to } of small.files()) { const file = `${OUT}-w${id}.wave.gz`; writeFileSync(file, bytes); console.log(`${file.split('/').pop()}: ${from.toFixed(1)} to ${to.toFixed(1)} s, ${(bytes.length / 1024).toFixed(0)} kB`); }
console.log(`${n} steps to ${s.time.toFixed(2)} s in ${((Date.now() - began) / 60000).toFixed(1)} min`);
