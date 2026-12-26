/**
 * The worker's CPU stages on this machine, in Node (the M1 CPU study, 2026-10-19): the game's sea at a spot and size,
 * ridden by an idle-then-paddling rider as `gpu-check.html?mode=replay` rides it, stepped on the CPU solver one 1/60 s
 * request at a time and filled into a snapshot after each, as the worker does. Reports each stage's p50/p95 ms (the
 * water's own CPU step is left out: on the device it is the GPU's) and a SHA-256 over every step's snapshot and the
 * final state arrays, so two builds that print the same hashes stepped and published the same bytes.
 *
 * The first run spins the sea up on the CPU and keeps it in `--state` (default under /tmp); later runs start from it.
 *
 *   rolldown scripts/m1-cpu-bench.ts -o dist/scripts/m1-cpu-bench.mjs --format esm --platform node
 *   node dist/scripts/m1-cpu-bench.mjs --spot canyon --steps 240
 *   node --cpu-prof --cpu-prof-dir=/tmp/prof dist/scripts/m1-cpu-bench.mjs --spot padang --steps 120 --hash 0
 *   node dist/scripts/m1-cpu-bench.mjs --spot canyon --size big --swept 0     the Canyon without its tubes (`?canyonTube=off`)
 *   node dist/scripts/m1-cpu-bench.mjs --size big --address owner.txt --drive stand --age 40     a game address, a surfer standing
 *                                                                     (`m1-cpu-drive.ts`), on a sea run 40 s on before it is saved
 *                                                                     (`--from <sea>`: that sea run on, in place of a new one)
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { configAt, driver } from './m1-cpu-drive';
import type { SwellSize } from '../src/game/SurfConditions';
import { readBarrelCases } from '../src/wave/barrel/nodeBarrelCases';
import { BoussinesqSolver } from '../src/wave/BoussinesqSolver';
import { SurfZoneRunner, type SurfZoneStatus } from '../src/wave/SurfZoneRunner';
import { sweptBarrelOn, type SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { decodeSurfZoneState, encodeSurfZoneState } from '../src/wave/surfZoneState';

const option = (name: string) => {
  const at = process.argv.indexOf(`--${name}`);
  return at < 0 ? undefined : process.argv[at + 1];
};
const spot = (option('spot') ?? 'canyon') as SurfZoneConfig['spot'];
const size = (option('size') ?? 'medium') as SwellSize;
const steps = Number(option('steps') ?? 240);
const seed = Number(option('seed') ?? 8761);
const hashing = option('hash') !== '0';
/** `--swept 0`: the spot without its swept barrel (the Canyon's `?canyonTube=off`). */
const swept = option('swept') !== '0';
const statePath = option('state') ?? `/tmp/m1-cpu-bench-${spot}-${size}-${seed}${swept ? '' : '-unswept'}.sea`;
/** Steps after the import before timing starts (the rider settles; caches fill). */
const warm = Number(option('warm') ?? 20);

type Pipeline = NonNullable<SurfZoneStatus['pipelineMs']>;

async function main(): Promise<void> {
  const config: SurfZoneConfig = { ...configAt(option('address'), spot, size, Number(option('stage') ?? 2) === 1 ? 1 : 2, seed, option('waves'), option('sea') !== 'standard'), ...(swept ? {} : { sweptBarrel: false }) };
  const barrelCases = sweptBarrelOn(config) ? readBarrelCases(spot) : undefined;
  const runner = SurfZoneRunner.forWorker(config, { rider: true, ...(barrelCases ? { barrelCases } : {}) }, 'warm');
  const built = performance.now();
  if (existsSync(statePath)) {
    runner.simulation.importState(decodeSurfZoneState(new Uint8Array(readFileSync(statePath))));
    await runner.spinUp();
  } else {
    // `--from`: run a saved sea on, instead of a new one spun up.
    if (option('from')) runner.simulation.importState(decodeSurfZoneState(new Uint8Array(readFileSync(option('from')!))));
    await runner.spinUp();
    for (let step = Math.round(Number(option('age') ?? 0) * 60); step > 0; step -= 1) runner.advance(1);
    writeFileSync(statePath, encodeSurfZoneState(runner.simulation.exportState()));
    // Start from the saved (32-bit) sea, as later runs do.
    runner.simulation.importState(decodeSurfZoneState(new Uint8Array(readFileSync(statePath))));
    console.log(`spun up on the CPU in ${((performance.now() - built) / 1000).toFixed(1)} s; kept in ${statePath}`);
  }
  const { solver } = runner.simulation;
  console.log(`${spot} ${size}, ${config.componentCount ?? 24} components, ${solver.nx} × ${solver.nz} = ${solver.nx * solver.nz} cells, render ${runner.grid.nx} × ${runner.grid.nz}, solver t ${solver.time.toFixed(3)}`);
  const buffers = runner.createBuffers();
  const snapshotHash = createHash('sha256');
  const samples: Pipeline[] = [];
  const input = driver(option('drive'), warm + steps);
  let last: SurfZoneStatus | undefined;
  let stood = 0;
  for (let frame = 0; frame < warm + steps; frame += 1) {
    runner.advance(1, input(frame, last, { grid: runner.grid, bed: runner.bed, surface: buffers.surface }));
    runner.fill(buffers);
    const status = runner.status();
    last = status;
    if (status.ride?.phase === 'standing') stood += 1;
    if (frame >= warm) samples.push({ ...status.pipelineMs! });
    if (hashing) {
      for (const array of [buffers.surface, buffers.flow, buffers.aeration, buffers.lip, buffers.tubes, buffers.bubbles, buffers.spray,
        buffers.board, buffers.rider, buffers.lipHits, buffers.strokeHits, buffers.roar, buffers.reaction, buffers.front, buffers.roller, buffers.curl]) {
        snapshotHash.update(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
      }
      snapshotHash.update(JSON.stringify([buffers.lipCount, buffers.tubeCount, buffers.bubbleCount, buffers.sprayCount, buffers.lipHitCount,
        buffers.strokeHitCount, buffers.frontCount, buffers.rollerCount, buffers.curlCount, status.breakingFraction, status.lipLaunches, status.spray]));
    }
  }
  const quantile = (values: number[], q: number) => {
    const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
    return sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] : Number.NaN;
  };
  const keys: (keyof Pipeline)[] = ['breaking', 'roller', 'front', 'lip', 'foam', 'airSources', 'aeration', 'contact', 'board', 'bubbles', 'spray',
    'sounds', 'snapshotFields', 'snapshot', 'summary'] as (keyof Pipeline)[];
  const line = keys.map((key) => {
    const values = samples.map((sample) => sample[key] as number);
    return `${key} ${quantile(values, 0.5).toFixed(2)}/${quantile(values, 0.95).toFixed(2)}`;
  });
  const cpuOnly = samples.map((sample) => sample.step - sample.water + sample.snapshot + sample.summary);
  console.log(`the surfer stood on ${stood} of ${warm + steps} steps`);
  console.log(`ms p50/p95 over ${samples.length} steps: ${line.join(', ')}`);
  console.log(`  CPU stages per step (step − water + snapshot + summary): ${quantile(cpuOnly, 0.5).toFixed(2)}/${quantile(cpuOnly, 0.95).toFixed(2)}; water (CPU solver, not timed on the device) ${quantile(samples.map((s) => s.water), 0.5).toFixed(1)}`);
  if (!hashing) return;
  const state = runner.simulation.exportState();
  const stateHash = createHash('sha256');
  const arrays: Record<string, ArrayBufferView> = { ...state.arrays, riseRate: solver.surfaceRiseRate };
  if (solver instanceof BoussinesqSolver) arrays.viscosity = solver.viscosity;
  for (const name of Object.keys(arrays).sort()) {
    const array = arrays[name];
    stateHash.update(name);
    stateHash.update(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
  }
  const board = runner.board?.position;
  stateHash.update(JSON.stringify({ time: solver.time, board: board && [board.x, board.y, board.z], lip: state.lip, front: state.front ?? null, counters: state.counters }));
  console.log(`  hashes: snapshots ${snapshotHash.digest('hex').slice(0, 16)}, state ${stateHash.digest('hex').slice(0, 16)}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
