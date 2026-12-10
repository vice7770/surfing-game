/**
 * canyon-bar-break W1: the CPU/GPU parity run on Canyon B's own grid, today and under `?barBreak=vb|kennedy`. Node has no
 * WebGPU, so the GPU path runs as the repository's tests run it (`src/wave/gpu/wgslTestSupport.ts`): the game's WGSL text
 * translated to JavaScript, (1) one substep in doubles against the CPU step (the same algorithm: they agree to rounding, the
 * suite's tolerance 1e-12 of each field's largest value), and (2) `GpuBoussinesq` itself on an emulated device with 32-bit
 * fields against the CPU over `--frames` frames (the suite's tolerance: under 1e-4 m of surface after a second). Not a real
 * GPU: the shader's text and the host's uploads, not a driver.
 *
 *   npx rolldown docs/research/canyon-bar-break/parity-probe.ts -o <scratch>/parity-probe.mjs --format esm --platform node
 *   node <scratch>/parity-probe.mjs --rule today|vb|kennedy --size medium --frames 60
 */
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import type { BoussinesqSolver } from '../../../src/wave/BoussinesqSolver';
import { FIELD } from '../../../src/wave/gpu/boussinesqWgsl';
import { GpuBoussinesq } from '../../../src/wave/gpu/GpuBoussinesq';
import { emulatedGpu, readbackFields, stepKernels } from '../../../src/wave/gpu/wgslTestSupport';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';

const arg = (name: string, fallback: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : fallback; };
const RULE = arg('rule', 'vb');
const SIZE = arg('size', 'medium');
const FRAMES = Number(arg('frames', '60'));
const SEARCH = `?canyonWaves=true${RULE === 'today' ? '' : `&barBreak=${RULE}`}`;
(globalThis as unknown as { location: { search: string } }).location = { search: SEARCH };
const settings = physicalSettingsFor('canyon', { swell: SIZE, tide: 'mid', wind: 'calm', time: 'midday' } as never, { stage: 2, compute: 'cpu' } as never);
const config = surfZoneConfigFor(settings as never, 1, false, { stage: 2, compute: 'cpu' }) as SurfZoneConfig;
const names = Object.fromEntries(Object.entries(FIELD).map(([name, index]) => [index, name]));
const build = () => new SurfZoneSimulation(config, 'spun-up').solver as BoussinesqSolver;

const cpu = build();
const layout = cpu.deviceLayout().breaking;
let breaking = 0;
for (let i = 0; i < cpu.h.length; i += 1) if (cpu.breakingStrength[i] > 0) breaking += 1;
console.log(`${RULE} ${SIZE}: ${cpu.nx} × ${cpu.nz} cells, ${breaking} breaking at ${cpu.time.toFixed(2)} s; onset field ${layout?.onsetFactor ? 'yes' : 'no'}, end field ${layout?.endField ? 'yes' : 'no'}`);
// (1) One substep in doubles, three times.
let worst = 0;
const worstBy: Record<string, number> = {};
for (let trial = 0; trial < 3; trial += 1) {
  const dt = 0.5 * cpu.maxStableStep();
  const device = stepKernels(cpu, dt);
  cpu.step(dt);
  const reference = readbackFields(cpu);
  for (const [index, values] of device) {
    const ref = reference.get(index)!;
    let gap = 0, scale = 1;
    for (let i = 0; i < values.length; i += 1) { gap = Math.max(gap, Math.abs(values[i] - ref[i])); scale = Math.max(scale, Math.abs(ref[i])); }
    worstBy[names[index]] = Math.max(worstBy[names[index]] ?? 0, gap / scale);
    worst = Math.max(worst, gap / scale);
  }
}
console.log(`(1) doubles, 3 substeps: worst field gap ${worst.toExponential(2)} of its largest value (tolerance 1e-12) ${worst < 1e-12 ? 'PASS' : 'FAIL'}; ${Object.entries(worstBy).map(([k, v]) => `${k} ${v.toExponential(1)}`).join(', ')}`);
// (2) GpuBoussinesq on the emulated device, 32-bit fields, against the CPU.
const reference = build();
const mirrored = build();
const device = await GpuBoussinesq.create(mirrored, emulatedGpu());
if (!device) throw new Error('the device refused the solver');
for (let frame = 0; frame < FRAMES; frame += 1) {
  reference.step(1 / 60);
  await device.step(1 / 60);
}
let drift = 0;
for (let i = 0; i < reference.h.length; i += 1) drift = Math.max(drift, Math.abs(mirrored.h[i] - reference.h[i]));
console.log(`(2) GpuBoussinesq, emulated 32-bit device, ${FRAMES} frames: largest |h − CPU| ${drift.toExponential(2)} m (tolerance 1e-4 m after a second) ${drift < 1e-4 ? 'PASS' : 'FAIL'}`);
