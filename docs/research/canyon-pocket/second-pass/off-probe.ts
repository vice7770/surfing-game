/**
 * Off means off (pass line S6): with no `canyonPocket` in the address, the sea after `STEPS` 1/60 s steps as hashes of its
 * encoded state, of what the page is sent (the surface, flow and air per node, the roller's table and its look, the curls) and of what a
 * board is told (the felt water's height, slopes, flow and rise on a grid of points, half a step back in time), at the
 * Canyon on the owner's address, at today's Canyon, at the pool and at the reef. Run it on two revisions and compare the
 * lines: it uses nothing the pocket added.
 */
import '../../../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { CURL_CAPACITY, CURL_STRIDE } from '../../../../src/wave/SpillingCurl';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../../../src/wave/SpillingRoller';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { encodeSurfZoneState } from '../../../../src/wave/surfZoneState';

type Any = any;
const STEPS = Number(process.env.STEPS ?? 600);
const hash = (bytes: ArrayBufferView) => createHash('sha256').update(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength)).digest('hex').slice(0, 16);
const cases: [string, string, string, string][] = [
  ['canyon, the owner\'s address', 'canyon', 'practice', process.env.SEARCH!],
  ['canyon, today\'s', 'canyon', 'medium', ''],
  ['pool', 'pool', 'medium', ''],
  ['reef', 'reef', 'medium', ''],
];
// `ONLY=<n>`: the first n places alone (with switches in `SEARCH`, the Canyon on that address: a combination of switches on two revisions).
for (const [name, spot, swell, search] of cases.slice(0, Number(process.env.ONLY ?? cases.length))) {
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = physicalSettingsFor(spot as Any, { swell, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'cpu' } as Any);
  const sim = new SurfZoneSimulation({ ...surfZoneConfigFor(settings as Any, 1, true), compute: 'cpu' } as SurfZoneConfig);
  for (let n = 0; n < STEPS; n += 1) sim.step(1 / 60);
  const grid = sim.renderGrid(1), cells = grid.nx * grid.nz;
  const surface = new Float32Array(2 * cells), flow = new Float32Array(2 * cells), air = new Float32Array(2 * cells);
  sim.writeUniformSnapshot(surface, flow, air, grid);
  const columns = (sim as Any).rollerColumns ?? 0;
  const roller = new Float32Array(Math.max(1, columns) * ROLLER_SLOTS * ROLLER_STRIDE), look = new Float32Array(Math.max(1, columns) * ROLLER_SLOTS * 2);
  if (columns > 0) sim.writeRoller(roller, look);
  const curls = new Float32Array(CURL_CAPACITY * CURL_STRIDE);
  const count = sim.writeCurls(curls);
  const water = PhysicalSurfWater.forSimulation(sim, undefined, 1), sample = createWaterSample(), told: number[] = [];
  water.setSampleTime(-1 / 120);
  for (let x = grid.xMin + 7; x < grid.xMin + grid.nx - 7; x += 3.7) for (let z = -130; z <= -20; z += 2.3) {
    const y = water.surfaceAt(x, z);
    water.sampleAt(x, y, z, sample);
    told.push(y, sample.surfaceY, sample.slopeX, sample.slopeZ, sample.flowX, sample.flowY, sample.flowZ, sample.waterDepth);
  }
  console.log(`${name}: t ${sim.solver.time.toFixed(3)} state ${hash(encodeSurfZoneState(sim.exportState()))} surface ${hash(surface)} flow ${hash(flow)} air ${hash(air)} roller ${hash(roller)} look ${hash(look)} curls ${count} ${hash(curls)} felt ${told.length} ${hash(Float64Array.from(told))}`);
}
