/**
 * Up the wall, as the wall itself sees its water: the flow that a board reads (`sampleAt`) less the wall's own way toward the beach, along the steepest line up the surface, at six heights; beside it the wall's height and pace.
 *   env IN=<file.wave.gz> AT=<moments, s, comma> [ALONG=2.5: m ahead of the white's end] [SLOWWALL=face] node dist/wall-turn/upflow.mjs
 */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SteepWave } from '../../../../src/dev/steepWave';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import './slowWall';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const g = gunzipSync(readFileSync(process.env.IN!)), wave = new SteepWave(g.buffer.slice(g.byteOffset, g.byteOffset + g.byteLength) as ArrayBuffer) as Any, s = createWaterSample(), h = 0.1, s0 = Number(process.env.ALONG ?? 2.5);
for (const time of process.env.AT!.split(',').map(Number)) {
  wave.seek(time); const x = wave.front + wave.way * s0; wave.seek(time + h); const c1 = wave.crestAt(x); wave.seek(time - h); const c0 = wave.crestAt(x), pace = (c1 - c0) / (2 * h); wave.seek(time); const crest = wave.crestAt(x), foot = wave.footAt(x), low = wave.surfaceAt(x, foot), top = wave.surfaceAt(x, crest), out: string[] = [];
  for (const want of [0.15, 0.3, 0.5, 0.65, 0.8, 0.9]) {
    let z = crest + 0.01; while (z < foot && wave.surfaceAt(x, z) > low + want * (top - low)) z += 0.01; const y = wave.surfaceAt(x, z); wave.sampleAt(x, y - 0.0005, z, s);
    const n = [s.normalX, s.normalY, s.normalZ], v = [s.flowX, s.flowY, s.flowZ - pace], u = [-n[0] * n[1], 1 - n[1] * n[1], -n[2] * n[1]], long = Math.hypot(u[0], u[1], u[2]) || 1; out.push(((v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / long).toFixed(1));
  }
  console.log(`${time} s: high ${(top - low).toFixed(2)}, pace ${pace.toFixed(2)}, up the wall at 0.15 0.3 0.5 0.65 0.8 0.9: ${out.join(' ')}`);
}
