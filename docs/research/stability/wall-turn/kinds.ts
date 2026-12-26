/**
 * Every steep wall of a sea by how fast its water runs over the crest (order 24, "How fast a wall the turn can bear" in LINE.md): the sea is run the game's way, its waves are kept (`keepOne.ts`) and each is read five times a second, 2.5 m along from the white's end.
 * `over`: the wall's own water at the crest as the wave sees it, by the game's law (`SteepPatch`: the pace it is reckoned from squared, less 2 g times the height, the flow in front counted in), m/s; 0 where the water is too slow to reach the top. It is what `through` is on the test wall.
 *   env ADDRESS=<file> SWELL=big SEED=1 TO=210 [START=warm] [KEEP=<folder/name>: each wave as a file too, <name>-w<number>.wave.gz] OUT=<jsonl> node dist/wall-turn/kinds.mjs
 *   env READ=<file.wave.gz,file.wave.gz,…> OUT=<jsonl> node dist/wall-turn/kinds.mjs: the same from waves that are kept already
 * OUT: a line for each wave whose wall stood a second or longer: `{ wave, from, to, rows: [[s of the sea, height, over, the pace it is reckoned from, the crest's own pace, the flow in front of the foot toward the beach, share of the wall's shape, its steepest, the white's end; where it is read: x, z of the crest, z of the foot; how high over the still water the crest and the foot lie, m; the still water's depth under the crest and under the foot, m; how fast the water really goes up the wall, as the wave sees it, at the crest (never under 0.17 of the pace, `leastHalf`), at 0.8 and at 0.5 of the height, m/s], …] }`; its number is the one `climbs.ts` writes down for a surfer's wall.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SteepWave } from '../../../../src/dev/steepWave';
import { emptyTouch } from '../../../../src/physics/SteepPatch';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { WaveKeeper, seaOf } from './keepOne';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const touch = emptyTouch(), sample = createWaterSample(), r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d;
export function readKind(bytes: Uint8Array): number[][] {
  const g = gunzipSync(bytes), w = new SteepWave(g.buffer.slice(g.byteOffset, g.byteOffset + g.byteLength) as ArrayBuffer) as Any, rows: number[][] = [];
  for (let t = Math.ceil((w.from + 0.35) * 5) / 5; t <= w.to - 0.15; t += 0.2) {
    w.seek(t); const x = w.front + 2.5 * w.way, crest = w.crestAt(x), foot = w.footAt(x), share = w.shareAt(x), high = w.highAt(x); if (!Number.isFinite(crest) || share < 0.3) continue;
    let steep = 0; for (let z = crest; z < foot; z += 0.15) { w.sampleAt(x, w.surfaceAt(x, z), z, sample); steep = Math.max(steep, Math.acos(Math.min(1, sample.normalY))); }
    const at = crest + 0.02; if (!w.patch.touch(x, w.surfaceAt(x, at) - 0.01, at, w.offset, touch)) continue; const over = touch.energy > 0 ? Math.sqrt(touch.energy) : 0, pace = touch.runs; w.sampleAt(x, w.surfaceAt(x, foot + 1) - 0.1, foot + 1, sample); const flow = sample.flowZ;
    const climbs = (part: number): number => { const low = w.surfaceAt(x, foot), want = low + part * (w.surfaceAt(x, crest) - low); let z = crest + 0.02; while (part < 1 && z < foot && w.surfaceAt(x, z) > want) z += 0.02; return w.patch.touch(x, w.surfaceAt(x, z) - 0.01, z, w.offset, touch) ? touch.up : NaN; }, ups = [1, 0.8, 0.5].map((part) => r(climbs(part)));
    w.seek(t - 0.1); const before = w.crestAt(x); w.seek(t + 0.1); const after = w.crestAt(x); w.seek(t); rows.push([r(t, 1), r(high), r(over), r(pace), r((after - before) / 0.2), r(flow), r(share), r((steep * 180) / Math.PI, 0), r(w.front, 1), r(x, 1), r(crest, 1), r(foot, 1), r(w.surfaceAt(x, crest)), r(w.surfaceAt(x, foot)), r(w.sampleAt(x, 0, crest, sample).stillDepth), r(w.sampleAt(x, 0, foot, sample).stillDepth), ...ups]);
  }
  return rows;
}
if (process.env.OUT && process.env.TO && !process.env.KEEPWAVE) {
  const E = process.env, OUT = E.OUT!, began = Date.now(), swell = E.SWELL ?? 'big', seed = Number(E.SEED ?? 1), sim = seaOf(swell, seed, readFileSync(E.ADDRESS!, 'utf8').trim(), E.START === 'warm' ? 'warm' : 'spun-up'), keeper = new WaveKeeper(sim, swell, seed); writeFileSync(OUT, `${JSON.stringify({ kind: 'control', swell, seed, to: Number(E.TO), start: E.START ?? 'game' })}\n`);
  let n = 0, told = 0; while (sim.solver.time < Number(E.TO) - 1e-9) { sim.step(1 / 60); n += 1; if (n % 6 === 1) keeper.look(); if (sim.solver.time > told + 20) { told = sim.solver.time; console.log(`${told.toFixed(0)} s of the sea, ${((Date.now() - began) / 60000).toFixed(1)} min`); } }
  for (const { id, bytes, from, to } of keeper.files()) { if (E.KEEP) writeFileSync(`${E.KEEP}-w${id}.wave.gz`, bytes); appendFileSync(OUT, `${JSON.stringify({ wave: id, from: r(from, 1), to: r(to, 1), rows: readKind(bytes) })}\n`); } appendFileSync(OUT, `${JSON.stringify({ kind: 'done', minutes: r((Date.now() - began) / 60000, 1) })}\n`); console.log(`${((Date.now() - began) / 60000).toFixed(1)} min`);
}
if (process.env.READ) { const E = process.env; writeFileSync(E.OUT!, `${JSON.stringify({ kind: 'control', read: true })}\n`); for (const f of E.READ!.split(',')) { const rows = readKind(readFileSync(f)); if (rows.length) appendFileSync(E.OUT!, `${JSON.stringify({ wave: Number(/-w(\d+)\.wave/.exec(f)![1]), from: rows[0][0], to: rows[rows.length - 1][0], rows })}\n`); } }
