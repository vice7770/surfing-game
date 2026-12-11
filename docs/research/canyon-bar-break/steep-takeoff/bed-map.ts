/**
 * W3 phase 1 (read only, no game process): the bed, the onset and the end where Canyon B Big's prone rider takes off,
 * from the game's own functions. Prints the take-off, the start, and a transect along +z through the start's x.
 * usage: rolldown <this> -o <out>.mjs --format esm --platform node && node <out>.mjs
 */
import '../../../../scripts/stability-location';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { BAR_BREAK, CANYON_B, canyonEnd, canyonOnset, canyonSeaDepth, canyonBarAt } from '../../../../src/wave/Bathymetry';
import { KENNEDY_END } from '../../../../src/wave/BoussinesqSolver';
import { rideLineupAlong, rideLineupOffset, takeOffPoint, canyonTakeOffDepth, edgeHeight } from '../../../../src/wave/SurfZoneSimulation';

(globalThis as { location?: { search: string } }).location = { search: '?canyonWaves=true&barBreak=vb&flowW=kinematic' };
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
const config = surfZoneConfigFor(settings, 1, true);
const t = takeOffPoint(config);
const sx = t.x + rideLineupAlong(config);
const sz = t.z - rideLineupOffset(config);
console.log(JSON.stringify({ canyonBed: config.canyonBed, barBreak: config.barBreak, hs: config.significantHeight, tp: config.peakPeriod, tide: config.tide, wind: config.windSpeed, spreading: config.spreading, components: config.componentCount, edgeHs: edgeHeight(config, CANYON_B.edgeDepth) }));
console.log(`take-off (${t.x}, ${t.z}); target depth ${canyonTakeOffDepth(config.significantHeight, 'b').toFixed(3)} + tide ${config.tide}; start (${sx}, ${sz})`);
const shape = { ...CANYON_B, barOnset: BAR_BREAK.vb.onset };
for (const x of [sx, t.x]) {
  console.log(`x ${x}: z, depth, slope along +z (1:n), onset, end, bar`);
  for (let z = -260; z <= -120; z += 5) {
    const d = canyonSeaDepth(x, z, CANYON_B);
    const s = (canyonSeaDepth(x, z - 1, CANYON_B) - canyonSeaDepth(x, z + 1, CANYON_B)) / 2;
    console.log(`  ${z} ${d.toFixed(3)} 1:${(1 / s).toFixed(1)} ${canyonOnset(x, z, 0.65, shape).toFixed(3)} ${canyonEnd(x, z, KENNEDY_END, BAR_BREAK.vb.end!, shape).toFixed(3)} ${canyonBarAt(x, z, CANYON_B)}`);
  }
}
console.log('along shore at the start z: x, depth');
for (let x = -170; x <= -60; x += 10) console.log(`  ${x} ${canyonSeaDepth(x, sz, CANYON_B).toFixed(3)}`);
