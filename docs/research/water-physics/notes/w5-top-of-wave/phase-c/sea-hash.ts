/**
 * W5 phase C (REGISTRATION.md §3.3): the sea hashed at fixed steps, for the off arm's byte check and the switch's look.
 * Builds the bench's Canyon sea (his address from SEARCH, Big, the seed), steps it STEPS steps at the solver's own stable
 * step, and every EVERY steps prints one JSON line: sha256 of h, qx, qz (Float64), of the drawn snapshot's surface at
 * render spacing 1 (Float32) and of the felt surface at a fixed lattice (every 2.5 m), plus the shape's stats when on.
 * Env: SEARCH (the address), SEED (1), STEPS (600), EVERY (100). Built with rolldown from this worktree (run.sh).
 */
import '../../../../../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { surfZoneConfigFor } from '../../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../../../src/physics/PhysicalSurfWater';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../../../src/wave/SurfZoneSimulation';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const SEARCH = process.env.SEARCH ?? '';
const SEED = Number(process.env.SEED ?? 1);
const STEPS = Number(process.env.STEPS ?? 600);
const EVERY = Number(process.env.EVERY ?? 100);
(globalThis as { location?: { search: string } }).location = { search: SEARCH };
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const sim = new SurfZoneSimulation(config);
const felt = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const grid = sim.renderGrid(1);
const surface = new Float32Array(grid.nx * grid.nz * 2);
const flow = new Float32Array(grid.nx * grid.nz * 2);
const air = new Float32Array(grid.nx * grid.nz * 2);
const hash = (data: ArrayBufferView) => createHash('sha256').update(Buffer.from(data.buffer, data.byteOffset, data.byteLength)).digest('hex').slice(0, 16);
const lattice = new Float64Array(Math.ceil(grid.nx / 2.5) * Math.ceil(grid.nz / 2.5));
console.log(JSON.stringify({ kind: 'start', crestShape: config.crestShape ?? null, seed: SEED, nx: grid.nx, nz: grid.nz }));
for (let step = 1; step <= STEPS; step += 1) {
  sim.step(sim.solver.maxStableStep());
  if (step % EVERY !== 0) continue;
  sim.writeUniformSnapshot(surface, flow, air, grid);
  let k = 0;
  for (let r = 0; r < grid.nz; r += 2.5) for (let c = 0; c < grid.nx; c += 2.5) lattice[k++] = felt.surfaceAt(grid.xMin + c, grid.zMin + r);
  const { solver } = sim;
  console.log(JSON.stringify({ kind: 'h', step, time: solver.time, h: hash(solver.h), qx: hash(solver.qx), qz: hash(solver.qz), drawn: hash(surface), felt: hash(lattice), ...(sim.crestShape ? { stats: sim.crestShape.stats } : {}) }));
}
