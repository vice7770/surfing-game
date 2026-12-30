/**
 * Where the wave of the running sea is steep, and when, with no surfer in it: the same table as `faces.ts` gives for a recorded one, so the two can be laid beside each other.
 * Env: ADDRESS, SWELL, SEED, SEAFILE, PLACED as `live.ts`; MAP (the table of `faces.ts` for the same wave: the crest is looked for within 14 m of the recorded one), WAVE, OUT, FROM and TO (s after the stand, taken as PLACED + 8 s), EVERY (0.5).
 */
import '../../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { rideLineupAlong } from '../../../../../src/wave/SurfZoneSimulation';
import { SurfZoneRunner } from '../../../../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState } from '../../../../../src/wave/surfZoneState';
import type { Any } from './sea';
const E = process.env, STEP = 1 / 60, PLACED = Number(E.PLACED), OUT = E.OUT!, EVERY = Number(E.EVERY ?? 0.5), DEG = 180 / Math.PI, r2 = (x: number): number => Math.round(x * 100) / 100;
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any), config: Any = { ...surfZoneConfigFor(settings as Any, Number(E.SEED), true), compute: 'cpu' };
const runner = new SurfZoneRunner(config, { rider: true, stance: 'regular' } as Any) as Any, IDLE = { paddle: false, popUp: false, steer: 0, retry: false };
runner.simulation.importState(decodeSurfZoneState(new Uint8Array(Buffer.from(JSON.parse(readFileSync(E.SEAFILE!, 'utf8')).sea, 'base64'))));
const map = readFileSync(E.MAP!, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((m) => m.wave === Number(E.WAVE)), startX = runner.focus.x + rideLineupAlong(config), { water } = runner, sample = createWaterSample(), dz = 0.5; writeFileSync(OUT, '');
let last = -1;
for (;;) {
  const t = Math.round(runner.simulation.solver.time / STEP) * STEP - PLACED - 8;
  if (t > Number(E.TO ?? 14)) break;
  if (t >= Number(E.FROM ?? 0) - 1e-6 && Math.floor(t / EVERY + 1e-6) !== last) {
    last = Math.floor(t / EVERY + 1e-6); const near = map.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a)), cells: number[][] = [];
    for (const [along, zc] of near.cells as number[][]) {
      const x = startX - along, z0 = zc - 14, y: number[] = []; for (let k = 0; k < 90; k += 1) y.push(water.surfaceAt(x, z0 + k * dz));
      let c = 0; for (let k = 0; k <= 56; k += 1) if (y[k] > y[c]) c = k; let tr = c; for (let k = c; k < Math.min(y.length, c + 50); k += 1) if (y[k] < y[tr]) tr = k;
      const H = y[c] - y[tr]; let s = 0, at = c; for (let k = c; k < tr - 1; k += 1) { const g = (y[k] - y[k + 2]) / (2 * dz); if (g > s) { s = g; at = k + 1; } }
      water.sampleAt(x, y[c] - 0.1, z0 + c * dz, sample); const top = sample.breaking; water.sampleAt(x, y[at] - 0.1, z0 + at * dz, sample);
      cells.push([along, r2(z0 + c * dz), r2(H), Math.round(Math.atan(s) * DEG), r2((y[at] - y[tr]) / H), r2(top), r2(sample.breaking), r2(z0 + tr * dz), r2(sample.flowZ)]);
    }
    appendFileSync(OUT, `${JSON.stringify({ wave: Number(E.WAVE), t: r2(t), columns: ['along', 'zCrest', 'H', 'steepest', 'at', 'breakTop', 'breakFace', 'zTrough', 'flowZ'], cells })}\n`);
  }
  runner.advance(1, IDLE);
}
console.log('done');
