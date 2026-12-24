/**
 * The breaking of the held Big Canyon B sea written down, so the rule for power per metre of crest can be tried again and
 * again without stepping the sea (foam engine part 1, plan Q15). It reads the simulation and changes nothing in it.
 *
 * `SEARCH` the page's address, `SEED` (4), `SWELL` (big), `UNTIL` solver time (s), `EVERY` steps (3), `OUT` the file.
 * Rows of the binary file, float32: one frame header (NaN, time, cells, then zeros), then one row a breaking cell:
 * column, row, the solver's strength, the whitewater's strength (behind the spilling front, ramped), the felt strength
 * (behind it, not ramped), depth, still depth, the work its eddy viscosity takes out of the current (m³/s³), owner's
 * wave id (−1: none), the solver's breaking age (s), and the crest behind it (the top of the rise seaward, within 6 m): z and height over still water.
 * Build: rolldown trace.ts -o <out>.mjs --format esm --platform node.
 */
import '../../../scripts/stability-location';
import { closeSync, openSync, writeFileSync, writeSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';

type Any = any;
const E = process.env, STEP = 1 / 60, WIDTH = 12;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 4), true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const began = Date.now();
const sim = new SurfZoneSimulation(config) as Any, s = sim.solver as Any;
const { nx, nz } = s as { nx: number; nz: number };
writeFileSync(`${E.OUT!}.json`, JSON.stringify({ width: WIDTH, nx, nz, dx: s.dx, x: Array.from(s.xCenters), z: Array.from(s.zCenters), dz: Array.from(s.dz), rest: s.restLevel, t0: s.time, config }));
const file = openSync(E.OUT!, 'w');
const until = Number(E.UNTIL ?? 60), every = Number(E.EVERY ?? 3);
let rows = new Float32Array(WIDTH * 4096), tick = 0;
while (s.time < until) {
  sim.step(STEP);
  tick += 1;
  if (tick % every) continue;
  let n = 1;
  const { strength } = sim.breaking, white = sim.whitewater, felt = sim.felt, waves = sim.spilling.waves as Any[];
  const c = sim.breakerCelerity() as number, { crestMargin, bandWidth } = sim.spilling.options;
  for (let i = 0; i < strength.length; i += 1) {
    if (!(strength[i] > 0) || s.h[i] <= 0.01) continue;
    if ((n + 1) * WIDTH > rows.length) { const more = new Float32Array(rows.length * 2); more.set(rows); rows = more; }
    const ix = i % nx, iz = (i - ix) / nx, z = s.zCenters[iz];
    // The front's own rule for who owns a cell (`SpillingFront.update`).
    let owner = -1, latest = -Infinity;
    for (const w of waves) {
      const joined = w.joinedAt[ix];
      if (!(joined > latest) || z < w.joinedZ[ix] - crestMargin || z > w.joinedZ[ix] + c * (s.time - joined) + bandWidth) continue;
      latest = joined; owner = w.id;
    }
    const work = -(s.qx[i] * s.viscousX[i] + s.qz[i] * s.viscousZ[i]) / s.h[i];
    let top = i;
    while (top >= nx && s.h[top - nx] > 0.01 && s.h[top - nx] + s.bed[top - nx] > s.h[top] + s.bed[top] && z - s.zCenters[(top - ix) / nx - 1] <= 6) top -= nx;
    rows.set([ix, iz, strength[i], white[i], felt[i], s.h[i], s.restLevel - s.bed[i], work, owner, sim.breaking.age[i], s.zCenters[(top - ix) / nx], s.h[top] + s.bed[top] - s.restLevel], n * WIDTH);
    n += 1;
  }
  rows.fill(0, 0, WIDTH);
  rows.set([Number.NaN, s.time, n - 1], 0);
  writeSync(file, new Uint8Array(rows.buffer, 0, n * WIDTH * 4));
  if (tick % 600 === 0) console.log(s.time.toFixed(2), n - 1, `${((Date.now() - began) / 1000).toFixed(0)} s`);
}
closeSync(file);
