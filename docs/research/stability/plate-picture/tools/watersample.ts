/**
 * The water under the board at every stored tick of the runs, from the recorded seas, with nothing ridden: for each tick how high the board's middle of mass stands over the surface, square to it, the surface's own up there and the water's flow.
 *   env SEA (the recorder's folder), RUNS (one run of that sea without its ending), OUT (.f32).   A row: ride, tick, gap, up x y z, flow x y z
 */
import { closeSync, openSync, readFileSync, writeSync } from 'node:fs';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { Player, seaOf, type Any } from '../../turn-force/tools/sea';

const E = process.env, DIR = E.SEA!, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, run = E.RUNS!, file = openSync(E.OUT!, 'w'), began = performance.now();
const lines = readFileSync(`${run}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any), names = lines[0].columns as string[], W = names.length, [T, X, Y, Z] = ['t', 'x', 'y', 'z'].map((c) => names.indexOf(c));
const bytes = readFileSync(`${run}.f32`), all = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4), sea = seaOf(lines[0].address, info.swell, info.seed), { sim, water } = sea, u = createWaterSample();
const rides = lines.filter((l) => l.kind === 'ride').map((l, i) => ({ ...l, id: i + 1 })); let n = 0, missed = 0;
for (const wave of new Set(rides.map((r) => r.wave as number))) {
  const player = new Player(sim, DIR, wave), here = rides.filter((r) => r.wave === wave && r.stand !== null), last = Math.max(...here.map((r) => r.stand + r.count / 60)), out: number[] = [], next = here.map(() => 0);
  for (let i = 0; i < player.head.frames.length; i += 1) {
    player.apply(i); const now = sim.solver.time as number; if (now > last + 0.1) break;
    here.forEach((r, j) => {
      while (next[j] < r.count && r.stand + all[(r.at + next[j]) * W + T] < now - 0.004) { next[j] += 1; missed += 1; }
      if (next[j] >= r.count || Math.abs(r.stand + all[(r.at + next[j]) * W + T] - now) > 0.004) return;
      const a = (r.at + next[j]) * W, y = all[a + Y]; water.sampleAt(all[a + X], y, all[a + Z], u);
      out.push(r.id, next[j], (y - u.surfaceY) * u.normalY, u.normalX, u.normalY, u.normalZ, u.flowX, u.flowY, u.flowZ); next[j] += 1; n += 1;
    });
  }
  player.close(); writeSync(file, new Uint8Array(new Float32Array(out).buffer));
}
closeSync(file); console.log(JSON.stringify({ rides: rides.length, ticks: n, missed, s: Math.round((performance.now() - began) / 1000) }));
