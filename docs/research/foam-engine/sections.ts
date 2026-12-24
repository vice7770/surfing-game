/**
 * The foam engine's sections on the held Big Canyon B sea, stepped without a page (part 1): every event of every track,
 * and each frame's live tracks. It reads the simulation and changes nothing in it.
 *
 * `SEARCH` the page's address (`&foamEngine=on` in it), `SEED` (4), `SWELL` (big), `UNTIL` solver time (s), `EVERY` steps
 * between frames (6), `OUT` the file. `<OUT>.json`: the grid, the events and the budget. `<OUT>.bin`, float32: a frame
 * header (NaN, solver time, tracks, step, then zeros to `FOAM_SECTION_STRIDE`), then each track as `FoamSections.write` puts it.
 * Build: rolldown sections.ts -o <out>.mjs --format esm --platform node.
 */
import '../../../scripts/stability-location';
import { closeSync, openSync, writeFileSync, writeSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';
import { FOAM_SECTION_STRIDE, type FoamEvent } from '../../../src/wave/foamEngine/foamSections';

type Any = any;
const E = process.env;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 4), true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const sim = new SurfZoneSimulation(config), s = sim.solver as Any, { sections, power } = sim.foamEngine!;
const until = Number(E.UNTIL ?? 60), every = Number(E.EVERY ?? 6);
const file = openSync(`${E.OUT!}.bin`, 'w');
const rows = new Float32Array((sim.foamSectionCapacity + 1) * FOAM_SECTION_STRIDE);
const events: FoamEvent[] = [];
let seen = sections.eventCount, steps = 0, cost = 0, eddy = 0, cells = 0, jumps = 0;
sections.logs = true;
const start = { time: s.time, taken: sections.taken, missed: sections.missed };
const began = Date.now();
while (s.time < until) {
  sim.step(1 / 60);
  steps += 1;
  cost += sim.foamEngine!.ms;
  jumps += power.total() / 60;
  // The solver's own eddy work, and the cell-by-cell sum the aeration takes, J, beside the tracks' input.
  const felt = sim.feltBreaking;
  for (let n = 0; n < sim.foam.breakingCount; n += 1) {
    const i = sim.foam.breakingCells[n], iz = (i - (i % s.nx)) / s.nx;
    if (felt[i] > 0) eddy -= (1025 * s.dx * s.dz[iz] * (s.qx[i] * s.viscousX[i] + s.qz[i] * s.viscousZ[i])) / s.h[i] / 60;
    cells += (1025 * s.dx * sim.foam.dissipation[i]) / 60;
  }
  if (sections.eventCount > seen) events.push(...sections.events.slice(-(sections.eventCount - seen)).map((e) => ({ ...e })));
  seen = sections.eventCount;
  if (steps % every === 0) {
    const n = sections.write(rows.subarray(FOAM_SECTION_STRIDE), s.time);
    rows.fill(0, 0, FOAM_SECTION_STRIDE);
    rows.set([Number.NaN, s.time, n, steps]);
    writeSync(file, new Uint8Array(rows.buffer, 0, (n + 1) * FOAM_SECTION_STRIDE * 4));
  }
}
closeSync(file);
const taken = sections.taken - start.taken, missed = sections.missed - start.missed;
const budget = { seconds: s.time - start.time, taken, missed, jumps, eddy, cells, balance: sections.taken - sections.stored() - sections.settled, msAStep: cost / steps };
writeFileSync(`${E.OUT!}.json`, JSON.stringify({ nx: s.nx, nz: s.nz, dx: s.dx, x0: s.xCenters[0], from: start.time, seaOffset: sim.seaTime - s.time, budget, events }));
console.log(JSON.stringify(budget), `${events.length} events`, `${((Date.now() - began) / 1000).toFixed(0)} s`);
