/**
 * Where the wave of a recorded sea is steep, and when: for every wave, each EVERY s after the stand and each metre along it, the face's height, its steepest metre (deg), how high on the face that is, and how broken the crest is.
 * Env: SEA, OUT (jsonl), WAVES, EVERY (0.5), ADDRESS as in ride.ts. x is told from the start's x, + the way the surfer rides.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { recordedWaves } from '../../recorded-sea/seaRecord';
import { Player as Tape, seaOf, type Any } from './sea';
const E = process.env, DIR = E.SEA!, OUT = E.OUT!, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, sea = seaOf(E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : info.address, info.swell, info.seed), { sim, water } = sea, sample = createWaterSample(), DEG = 180 / Math.PI, EVERY = Number(E.EVERY ?? 0.5), r2 = (x: number): number => Math.round(x * 100) / 100;
writeFileSync(OUT, '');
for (const n of E.WAVES ? E.WAVES.split(',').map(Number) : recordedWaves(DIR)) {
  const tape = new Tape(sim, DIR, n), { head } = tape, stand = head.stand!, dz = 0.5;
  for (let i = 0; i < head.frames.length; i += 1) {
    tape.apply(i);
    const t = sim.solver.time - head.placed - stand;
    if (t < -1e-6 || Math.abs(t / EVERY - Math.round(t / EVERY)) > 0.5 / 60 / EVERY) continue;
    const cells: number[][] = [];
    for (let x = sea.startX - 110; x <= sea.startX + 30; x += 1) {
      const y: number[] = [], z0 = sea.startZ - 40;
      for (let k = 0; k < 280; k += 1) y.push(tape.inside(x, z0 + k * dz, 0) ? water.surfaceAt(x, z0 + k * dz) : Number.NaN);
      const k0 = y.findIndex(Number.isFinite); if (k0 < 0) continue;
      let c = k0; for (let k = k0; k < y.length; k += 1) if (y[k] > y[c]) c = k;
      let tr = c; for (let k = c; k < Math.min(y.length, c + 50) && Number.isFinite(y[k]); k += 1) if (y[k] < y[tr]) tr = k;
      const H = y[c] - y[tr]; if (!(H > 0.8)) continue;
      let s = 0, at = c; for (let k = c; k < tr - 1; k += 1) { const g = (y[k] - y[k + 2]) / (2 * dz); if (g > s) { s = g; at = k + 1; } }
      water.sampleAt(x, y[c] - 0.1, z0 + c * dz, sample); const top = sample.breaking; water.sampleAt(x, y[at] - 0.1, z0 + at * dz, sample);
      cells.push([r2(-(x - sea.startX)), r2(z0 + c * dz), r2(H), Math.round(Math.atan(s) * DEG), r2((y[at] - y[tr]) / H), r2(top), r2(sample.breaking), r2(z0 + tr * dz), r2(sample.flowZ)]);
    }
    appendFileSync(OUT, `${JSON.stringify({ wave: n, t: r2(t), columns: ['along', 'zCrest', 'H', 'steepest', 'at', 'breakTop', 'breakFace', 'zTrough', 'flowZ'], cells })}\n`);
  }
  tape.close();
}
