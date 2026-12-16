/**
 * Where the crests and the foam are on a recorded sea (line-drive/README.md): one row each EVERY seconds for every recorded wave, with every crest the
 * rider's water has on lines 4 m apart along the beach: its place across shore, its height over the trough ahead, whether the solver's
 * water breaks there, and the steepest 2 m of its face. `foam.py` puts the rides beside it.
 * Env: SEA (the recording's folder), SEARCH (the address it was recorded with), SWELL, SEED, OUT, EVERY (0.5), WAVES (all).
 */
import '../../../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../../src/physics/PhysicalSurfWater';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../../src/wave/SurfZoneSimulation';
import { SeaReplay, recordedWaves } from '../seaRecord';

const E = process.env;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as never, { stage: 2, compute: 'cpu' } as never);
const config = { ...surfZoneConfigFor(settings as never, Number(E.SEED ?? 1), true), compute: 'cpu' } as SurfZoneConfig;
const sim = new SurfZoneSimulation(config, 'warm');
const water = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const { solver } = sim;
const { nx, nz, xCenters, zCenters } = solver;
const strength = sim.breaking.strength;
const r = (v: number, n = 2): number => Math.round(v * 10 ** n) / 10 ** n;
const EVERY = Number(E.EVERY ?? 0.5), DZ = 0.5, AHEAD = 30;
writeFileSync(E.OUT!, '');
const rowOf = (z: number): number => { let a = 0, b = nz - 1; while (a < b) { const m = (a + b) >> 1; if (zCenters[m] < z) a = m + 1; else b = m; } return a; };
for (const w of E.WAVES ? E.WAVES.split(',').map(Number) : recordedWaves(E.SEA!)) {
  const replay = new SeaReplay(sim, E.SEA!, w);
  const frames = replay.head.frames;
  const every = Math.round(EVERY * 60);
  for (let k = 0; k < frames.length; k += every) {
    replay.apply(k);
    const f = frames[k];
    const x0 = xCenters[f.c0 + 5], x1 = xCenters[f.c0 + f.w - 6], z0 = zCenters[f.r0 + 14], z1 = Math.min(-12, zCenters[f.r0 + f.n - 15]);
    const crests: number[][] = [];
    for (let x = Math.ceil(x0 / 4) * 4; x <= x1; x += 4) {
      const n = Math.floor((z1 - z0) / DZ);
      const y = new Float64Array(n);
      for (let i = 0; i < n; i += 1) y[i] = replay.inside(x, z0 + i * DZ) ? water.surfaceAt(x, z0 + i * DZ) : Number.NaN;
      const col = Math.round((x - xCenters[0]) / (xCenters[1] - xCenters[0]));
      for (let i = 8; i < n - 8; i += 1) {
        if (!(y[i] >= y[i - 1] && y[i] > y[i + 1])) continue;
        let top = true;
        for (let j = -8; j <= 8 && top; j += 1) if (y[i + j] > y[i]) top = false;
        if (!top) continue;
        let low = y[i], steep = 0;
        for (let j = i + 1; j < Math.min(n, i + AHEAD / DZ); j += 1) { if (y[j] > y[i]) break; low = Math.min(low, y[j]); }
        for (let j = i; j < Math.min(n - 4, i + 12 / DZ); j += 1) steep = Math.max(steep, (y[j] - y[j + 4]) / (4 * DZ));
        if (y[i] - low < 0.5) continue;
        const z = z0 + i * DZ;
        let white = 0;
        for (let row = rowOf(z - 5); row <= rowOf(z + 7) && row < nz; row += 1) white = Math.max(white, strength[row * nx + col]);
        crests.push([x, r(z, 1), r(y[i] - low), r(white), r((Math.atan(steep) * 180) / Math.PI, 1)]);
      }
    }
    appendFileSync(E.OUT!, `${JSON.stringify({ wave: w, tS: r(f.t - frames[0].t - replay.head.stand, 3), crests })}\n`);
  }
}
console.log('done', Math.round(process.uptime()));
