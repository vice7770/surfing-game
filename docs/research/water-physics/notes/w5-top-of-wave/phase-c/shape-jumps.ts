/**
 * W5 phase C diagnostic: how often a crest's shape switches on or off within one step (its weight w jumping), and how
 * big the shape is where it does. Builds the bench's Canyon sea with the arm's switch (SEARCH, SEED), steps STEPS steps,
 * and per step matches each column's crests to the last step's (same column, |dz| < 1 m). A jump is |dw| > 0.3 in a
 * step. For each crest it also reads the shape at 2 m ahead (shaped minus plain height, m) and whether the roller's
 * lenses reach its top (the switch's own test). Prints one summary line. Fields as CrestShape lays them out.
 */
import '../../../../../../scripts/stability-location';
import { surfZoneConfigFor } from '../../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../../src/game/SurfConditions';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../../../src/wave/SurfZoneSimulation';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const SEARCH = process.env.SEARCH ?? '';
const SEED = Number(process.env.SEED ?? 1);
const STEPS = Number(process.env.STEPS ?? 400);
(globalThis as { location?: { search: string } }).location = { search: SEARCH };
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const sim = new SurfZoneSimulation(config);
const shape = sim.crestShape!;
const { solver } = sim;
const MAX = 6, STRIDE = 13, Z = 0, HF = 2, W = 6;
const take = sim.breakPoint();
let prev: Float64Array | undefined;
let prevCounts: Int32Array | undefined;
const jumps = { up: 0, down: 0, downCovered: 0, steps: 0, crestSteps: 0, near: 0, nearJumps: 0 };
const sizes: number[] = [];
const jumpSizes: number[] = [];
const reach = { low: 0, high: 0 };
for (let step = 1; step <= STEPS; step += 1) {
  const dt = solver.maxStableStep();
  sim.step(dt);
  jumps.steps += 1;
  const cur = shape.crests.slice();
  const counts = shape.counts.slice();
  for (let ix = 0; ix < solver.nx; ix += 1) {
    const x = solver.xCenters[ix];
    const near = Math.abs(x - take.x) < 20;
    for (let k = 0; k < counts[ix]; k += 1) {
      const o = (ix * MAX + k) * STRIDE;
      const zc = cur[o + Z];
      jumps.crestSteps += 1;
      if (near) jumps.near += 1;
      const z = zc + 2;
      const depth = solver.sampleCentered(solver.h, x, z);
      const plain = depth + sim.bedAt(x, z);
      const size = depth > 0.01 ? shape.shape(x, z, plain, depth) - plain : 0;
      if (cur[o + W] > 0.9) sizes.push(Math.abs(size));
      if (!prev || !prevCounts) continue;
      for (let j = 0; j < prevCounts[ix]; j += 1) {
        const p = (ix * MAX + j) * STRIDE;
        if (Math.abs(prev[p + Z] - zc) >= 1) continue;
        const dw = cur[o + W] - prev[p + W];
        if (dw > 0.3) jumps.up += 1;
        if (dw < -0.3) {
          jumps.down += 1;
          sim.roller?.reachAt(x, reach);
          if (sim.roller && reach.low <= zc + 4 && reach.high >= zc - 2) jumps.downCovered += 1;
          // The shape that went away: last step's at 2 m, from its weight and face (approximate).
          jumpSizes.push(prev[p + W] * prev[p + HF]);
        }
        if (near && Math.abs(dw) > 0.3) jumps.nearJumps += 1;
        break;
      }
    }
  }
  prev = cur;
  prevCounts = counts;
}
const q = (v: number[], p: number) => (v.length ? v.slice().sort((a, b) => a - b)[Math.floor(p * (v.length - 1))] : NaN);
console.log(JSON.stringify({ seed: SEED, crestShape: config.crestShape, seconds: solver.time, ...jumps, shapeAt2m: { p50: q(sizes, 0.5), p90: q(sizes, 0.9), n: sizes.length },
  jumpWeightTimesFace: { p50: q(jumpSizes, 0.5), p90: q(jumpSizes, 0.9) } }));
