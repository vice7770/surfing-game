/**
 * canyon-middle (round W4, 2026-12-12), from canyon-c's pin-check: is a build's sea byte for byte another's? For each spot
 * and each Canyon layout, a small sea (Medium, seed 1, stage 2 on the CPU, one period's spin-up, 24 components) stepped
 * STEPS times at 1/30 s, then an FNV-1a hash over its solver's bed, water depth and fluxes and its breaking, with its
 * take-off, start offset and tank. Run the same file bundled against two trees (the ride build 2074edf4 and the branch)
 * and compare the lines: with the switch off every line must match exactly. `--middle` (the branch only) adds version B
 * with `canyonMiddle` 'joined', 'rips', 'shifted' and 'whole' (they must differ from B), and the layouts that must ignore it (version C, its
 * halved ramp, version A, the Beach: each must hash as it does without).
 *   npx rolldown docs/research/canyon-middle-2026-12-12/pin-check.ts -o <scratch>/pin-check.mjs --format esm --platform node
 *   node <scratch>/pin-check.mjs [steps] [--middle]
 */
import { SWELLS } from '../../../src/game/SurfConditions';
import { SurfZoneSimulation, rideLineupOffset, takeOffPoint, tankLayout, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';

const STEPS = Number(process.argv.find((a, i) => i >= 2 && /^\d+$/.test(a)) ?? 60);
const swell = SWELLS.medium;
function hash(arrays: ArrayLike<number>[]): string {
  let h = 0x811c9dc5;
  const view = new DataView(new ArrayBuffer(8));
  for (const array of arrays) {
    for (let i = 0; i < array.length; i += 1) {
      view.setFloat64(0, array[i]);
      for (let b = 0; b < 8; b += 1) h = Math.imul(h ^ view.getUint8(b), 0x01000193) >>> 0;
    }
  }
  return h.toString(16).padStart(8, '0');
}
const cases: [string, Record<string, unknown>][] = [
  ['beach', { spot: 'beach' }], ['point', { spot: 'point' }], ['reef', { spot: 'reef' }], ['padang', { spot: 'padang' }], ['pool', { spot: 'pool' }],
  ['canyon', { spot: 'canyon' }], ['canyon b', { spot: 'canyon', canyonBed: 'b' }], ['canyon old', { spot: 'canyon', canyonBed: 'old' }],
  ['canyon half', { spot: 'canyon', canyonBed: 'half' }], ['canyon zone', { spot: 'canyon', canyonJoin: 'zone' }],
  ['canyon b vb', { spot: 'canyon', canyonBed: 'b', barBreak: 'vb' }], ['canyon b kennedy', { spot: 'canyon', canyonBed: 'b', barBreak: 'kennedy' }],
  ...(process.argv.includes('--middle') ? [
    ['canyon b joined', { spot: 'canyon', canyonBed: 'b', canyonMiddle: 'joined' }], ['canyon b rips', { spot: 'canyon', canyonBed: 'b', canyonMiddle: 'rips' }],
    ['canyon b vb joined', { spot: 'canyon', canyonBed: 'b', barBreak: 'vb', canyonMiddle: 'joined' }],
    ['canyon + joined (ignored)', { spot: 'canyon', canyonMiddle: 'joined' }], ['canyon half + rips (ignored)', { spot: 'canyon', canyonBed: 'half', canyonMiddle: 'rips' }],
    ['canyon old + joined (ignored)', { spot: 'canyon', canyonBed: 'old', canyonMiddle: 'joined' }], ['beach + joined (ignored)', { spot: 'beach', canyonMiddle: 'joined' }],
    ['canyon b shifted', { spot: 'canyon', canyonBed: 'b', canyonMiddle: 'shifted' }], ['canyon b vb shifted', { spot: 'canyon', canyonBed: 'b', barBreak: 'vb', canyonMiddle: 'shifted' }],
    ['canyon + shifted (ignored)', { spot: 'canyon', canyonMiddle: 'shifted' }], ['canyon old + shifted (ignored)', { spot: 'canyon', canyonBed: 'old', canyonMiddle: 'shifted' }],
    ['canyon b whole', { spot: 'canyon', canyonBed: 'b', canyonMiddle: 'whole' }], ['canyon b vb whole', { spot: 'canyon', canyonBed: 'b', barBreak: 'vb', canyonMiddle: 'whole' }],
    ['canyon + whole (ignored)', { spot: 'canyon', canyonMiddle: 'whole' }], ['canyon half + whole (ignored)', { spot: 'canyon', canyonBed: 'half', canyonMiddle: 'whole' }],
  ] as [string, Record<string, unknown>][] : []),
];
for (const [name, extra] of cases) {
  const config = {
    seed: 1, significantHeight: swell.significantHeight, peakPeriod: swell.peakPeriod, directionDegrees: 0, spreading: 150, tide: 0, windSpeed: 0,
    stage: 2, compute: 'cpu', spinUpPeriods: 1, componentCount: 24, ...extra,
  } as unknown as SurfZoneConfig;
  const sim = new SurfZoneSimulation(config);
  for (let n = 0; n < STEPS; n += 1) sim.step(1 / 30);
  const { solver } = sim;
  const s = solver as unknown as { bed: Float64Array; h: Float64Array; qx: Float64Array; qz: Float64Array };
  const t = takeOffPoint(config);
  const tank = tankLayout(config);
  console.log(`${name}: sea ${hash([s.bed, s.h, s.qx, s.qz, sim.breaking.strength])} bed ${hash([s.bed])} grid ${solver.nx}×${solver.nz} take-off ${t.x.toFixed(3)},${t.z.toFixed(3)} start ${rideLineupOffset(config)} tank ${JSON.stringify(tank)}`);
}
