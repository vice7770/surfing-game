/**
 * R2 (the work order's §3): what the water is at the test wave's two starts, on one address. Read only.
 * At the placement: the face's angle under the board, and the distance to the white water, by the two measures of
 * `scripts/test-wave-probe.ts` (felt breaking >= 0.3; the drawn plume, void fraction >= 0.05): `behind` is its own gap (the
 * board's x past the white's +x edge on the arm), `nearest` the distance to the nearest such cell, any way. Then the ride
 * with nothing pressed ('ride') or paddled and popped on the cue, then nothing ('catch'), every 0.1 s.
 *
 * `SEA=1`: no ride, the arm's white water over the 10 s after the start (x from 10 m before the peak's tip to 60 m past it).
 *
 *   env TW=ride|catch ADDRESS=<file> node --max-old-space-size=3200 <scratch>/sd1/bin/r2-start.mjs
 */
import '../../../../../scripts/stability-location';
import { ADDRESS_FILE, readAddress, withExtra } from '../../../../../scripts/stability-address';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { TEST_WAVE_STARTS, testWaveOverrides } from '../../../../../src/game/testWave';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { CANYON_B } from '../../../../../src/wave/Bathymetry';
import { SURF_ZONE_STEP, SurfZoneRunner } from '../../../../../src/wave/SurfZoneRunner';
import { TEST_WAVE, type TestWaveMode } from '../../../../../src/wave/testWave';

const TW = (process.env.TW ?? 'ride') as TestWaveMode;
const file = process.env.ADDRESS ?? ADDRESS_FILE;
(globalThis as { location?: { search: string } }).location = { search: withExtra(readAddress(file, ''), `&testWave=${TW}`) };
const settings = { ...physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), tide: 0, windSpeed: 0 };
const config = surfZoneConfigFor(settings, TEST_WAVE.seed, false, testWaveOverrides(TW, undefined));
const runner = new SurfZoneRunner(config, { rider: true });
const { simulation } = runner;
const session = runner.session!;
const { board } = session;
const start = simulation.exportState();
const sample = createWaterSample();
const tip = CANYON_B.takeOffX;

function white(): string {
  const { solver } = simulation;
  const { x: bx, z: bz } = board.position;
  const read = (hit: (cell: number) => boolean): string => {
    let edge = -Infinity;
    let near = Infinity;
    let nx = 0, nz = 0;
    for (let iz = 0; iz < solver.nz; iz += 1) for (let ix = 0; ix < solver.nx; ix += 1) {
      const cell = iz * solver.nx + ix;
      if (!hit(cell)) continue;
      const x = solver.xCenters[ix], z = solver.zCenters[iz];
      if (z >= bz - 20 && z <= bz + 10 && x >= tip - 5 && x <= bx + 25) edge = Math.max(edge, x);
      const d = Math.hypot(x - bx, z - bz);
      if (d < near) { near = d; nx = x - bx; nz = z - bz; }
    }
    return `behind ${(bx - edge).toFixed(1)} m, nearest ${near.toFixed(1)} m (${nx.toFixed(1)}, ${nz.toFixed(1)})`;
  };
  return `breaking: ${read((c) => simulation.feltBreaking[c] >= 0.3)} | plume: ${read((c) => simulation.aeration.voidFraction(c) >= 0.05)}`;
}
function face(): string {
  const { x, z } = board.centerOfMass;
  runner.water.sampleAt(x, runner.water.surfaceAt(x, z), z, sample);
  return `face ${((Math.atan(Math.hypot(sample.slopeX, sample.slopeZ)) * 180) / Math.PI).toFixed(1)} deg, breaking here ${sample.breaking.toFixed(2)}, air ${(sample.voidFraction ?? 0).toFixed(3)}`;
}
console.log(`${TW}, ${file}: barBreak ${String(config.barBreak)}, canyonMiddle ${String(config.canyonMiddle)}, sea time ${simulation.seaTime.toFixed(2)} s`);
if (process.env.SEA) {
  // The sea alone (nobody on it): where the arm's white water is for the 10 s after the start, seaward of the wave before.
  const { solver } = simulation;
  for (let step = 0; step <= 600; step += 1) {
    if (step > 0) runner.advance(1);
    if (step % 30 !== 0) continue;
    const span = (hit: (cell: number) => boolean): string => {
      let n = 0, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let iz = 0; iz < solver.nz; iz += 1) for (let ix = 0; ix < solver.nx; ix += 1) {
        const x = solver.xCenters[ix], z = solver.zCenters[iz];
        if (x < tip - 10 || x > tip + 60 || z < -140 || z > -50 || !hit(iz * solver.nx + ix)) continue;
        n += 1; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      }
      return n ? `${n} cells, x ${x0.toFixed(0)} to ${x1.toFixed(0)}, z ${z0.toFixed(0)} to ${z1.toFixed(0)}` : 'none';
    };
    console.log(`  +${(step / 60).toFixed(1)} s: breaking ${span((c) => simulation.feltBreaking[c] >= 0.3)} | plume ${span((c) => simulation.aeration.voidFraction(c) >= 0.05)}`);
  }
  process.exit(0);
}
simulation.importState(start);
runner.invalidateTubeApproach();
session.place(TEST_WAVE_STARTS[TW].placement, runner.water);
console.log(`  placed: ${face()} | ${white()}`);
simulation.importState(start);
runner.invalidateTubeApproach();
let popped = false;
let stand = Number.NaN;
for (let step = 0; step < Math.round(10 / SURF_ZONE_STEP); step += 1) {
  const t = (step + 1) * SURF_ZONE_STEP;
  const ride = runner.status().ride;
  const popUp = TW === 'catch' && step > 0 && !popped && ride?.phase === 'prone' && ride.cue;
  if (popUp) popped = true;
  runner.advance(1, { paddle: TW === 'catch' && !popped, popUp, steer: 0, retry: false, ...(step === 0 ? { place: TEST_WAVE_STARTS[TW].placement } : {}) });
  const now = runner.status().ride!;
  const f = board.forces as unknown as { froth: { x: number; z: number } };
  if (now.phase === 'standing' && Number.isNaN(stand)) stand = t;
  if ((step + 1) % (TW === 'ride' ? 6 : 30) === 0 || stand === t) {
    console.log(`  ${t.toFixed(2)} s ${now.phase}${stand === t ? ' (STANDS)' : ''}: ${face()}, froth ${Math.hypot(f.froth.x, f.froth.z).toFixed(1)} N, wave face ${now.wave.faceHeight.toFixed(2)} m, up ${now.wave.faceFraction.toFixed(2)}, ahead ${now.wave.aheadOfCrest.toFixed(1)} m | ${white()}`);
  }
  if (now.phase === 'fallen') { console.log(`  fell at ${t.toFixed(2)} s (${String(now.separation)})`); break; }
  if (TW === 'ride' ? t >= 1.5 : t - stand >= 1) break;
}
