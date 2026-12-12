/**
 * canyon-middle (2026-12-12): canyon-c's step bench down the game's own config path, so version B's step can be timed
 * with and without the middle peak on the same machine: `?canyonWaves=true`, plus `&canyonMiddle=<value>` (`--middle`)
 * and `&barBreak=<rule>` (`--bar-break`). As canyon-c's: the game's own sea at a size (`surfZoneConfigFor`, the GPU
 * tier's 64 components, stage 2 on the CPU), spun up, 30 steps to settle, then `--steps` steps of 1/30 s timed one by
 * one (the whole `SurfZoneSimulation.step`: the solver, breaking, foam, the front, roller and curl). Prints the cells,
 * the step's p50, mean and p95 in ms, and how many steps took more than one solver substep.
 *
 *   npx rolldown docs/research/canyon-middle-2026-12-12/step-bench.ts -o <scratch>/step-bench.mjs --format esm --platform node
 *   node <scratch>/step-bench.mjs --size medium --steps 300 [--middle joined|rips|shifted|whole] [--bar-break vb] [--sweep x=51,reach=11,…]
 *
 * Time B and an arm in turn, several times: other work on the machine moves a single run by more than the 5 % line.
 */
import { performance } from 'node:perf_hooks';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor, type SwellSize } from '../../../src/game/SurfConditions';
import { CANYON_MIDDLE } from '../../../src/wave/Bathymetry';
import { cflSubsteps } from '../../../src/wave/ShallowWaterSolver';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';

const option = (name: string) => {
  const at = process.argv.indexOf(`--${name}`);
  return at < 0 ? undefined : process.argv[at + 1];
};
const size = (option('size') ?? 'medium') as SwellSize;
const steps = Number(option('steps') ?? 300);
const middle = option('middle');
const barBreak = option('bar-break');
// `--sweep x=51,reach=11,joinedReach=13`: the middle bar's values for a probe (the frame probe's `--sweep`).
for (const pair of option('sweep')?.split(',') ?? []) {
  const [key, value] = pair.split('=');
  if (!(key in CANYON_MIDDLE)) throw new Error(`--sweep: no such parameter ${key}`);
  (CANYON_MIDDLE as Record<string, number>)[key] = Number(value);
}
const SEARCH = `?canyonWaves=true${middle ? `&canyonMiddle=${middle}` : ''}${barBreak ? `&barBreak=${barBreak}` : ''}`;
(globalThis as unknown as { location: { search: string } }).location = { search: SEARCH };
const settings = physicalSettingsFor('canyon', { swell: size, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
const config: SurfZoneConfig = { ...surfZoneConfigFor(settings, 1, true), compute: 'cpu' };
if (config.canyonBed !== 'b' || config.canyonMiddle !== middle || config.barBreak !== barBreak) throw new Error(`config: canyonBed ${config.canyonBed}, canyonMiddle ${config.canyonMiddle}, barBreak ${config.barBreak}`);
const built = performance.now();
const simulation = new SurfZoneSimulation(config);
const { solver } = simulation;
console.log(`canyon ${size} ${SEARCH}${option('sweep') ? ` sweep ${option('sweep')}` : ''}: ${solver.nx} × ${solver.nz} = ${solver.nx * solver.nz} cells, ${config.componentCount} components; built in ${((performance.now() - built) / 1000).toFixed(1)} s`);
for (let i = 0; i < 30; i += 1) simulation.step(1 / 30);
const times: number[] = [];
let doubled = 0;
for (let i = 0; i < steps; i += 1) {
  if (cflSubsteps(1 / 30, solver.maxStableStep()) > 1) doubled += 1;
  const t0 = performance.now();
  simulation.step(1 / 30);
  times.push(performance.now() - t0);
}
times.sort((a, b) => a - b);
const q = (p: number) => times[Math.min(times.length - 1, Math.floor(p * times.length))];
console.log(`step (1/30 s), ${steps} steps: p50 ${q(0.5).toFixed(2)} ms, mean ${(times.reduce((a, b) => a + b, 0) / times.length).toFixed(2)} ms, p95 ${q(0.95).toFixed(2)} ms; `
  + `${((q(0.5) * 1000) / (solver.nx * solver.nz)).toFixed(3)} µs a cell (p50); ${doubled} of ${steps} steps took more than one solver substep`);
