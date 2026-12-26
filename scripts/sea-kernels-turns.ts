/**
 * The sea's kernels, an older module against the one in this tree, in one process and in turns, on a sea saved by
 * `m1-cpu-bench.ts` (`--state`): the sea is stepped to a few moments; at each, the air, the foam and the snapshot are worked out
 * again and again from the same fields, by either module, in the game's own order (the air first, finding its own departures).
 * Every answer is compared byte for byte. The times are ms a step: the least and the middle of the turns.
 *
 *   git show <older commit>:src/wave/kernels/seaKernelsWasm.ts > /tmp/older.ts
 *   rolldown scripts/sea-kernels-turns.ts -o /tmp/turns.mjs --format esm --platform node
 *   node /tmp/turns.mjs --older /tmp/older.ts --state /tmp/s178.sea --size medium --seed 7232 --address address.txt
 */
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { configAt, driver } from './m1-cpu-drive';
import type { SwellSize } from '../src/game/SurfConditions';
import { SurfZoneRunner, type SurfZoneStatus } from '../src/wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { decodeSurfZoneState } from '../src/wave/surfZoneState';

const option = (name: string) => { const at = process.argv.indexOf(`--${name}`); return at < 0 ? undefined : process.argv[at + 1]; };
const [turns, moments, between] = [Number(option('turns') ?? 60), Number(option('moments') ?? 3), Number(option('between') ?? 10)];

// The older module runs on the sea's own memory, which only its maker holds.
const memories: WebAssembly.Memory[] = [];
const Memory = WebAssembly.Memory;
WebAssembly.Memory = class extends Memory { constructor(d: WebAssembly.MemoryDescriptor) { super(d); memories.push(this); } };
const text = readFileSync(option('older')!, 'utf8');
const older = new WebAssembly.Module(Buffer.from([...text.slice(text.indexOf('SEA_KERNELS =')).matchAll(/'([^']*)'/g)].map((m) => m[1]).join(''), 'base64'));

const config = configAt(option('address'), (option('spot') ?? 'canyon') as SurfZoneConfig['spot'], (option('size') ?? 'medium') as SwellSize, 2, Number(option('seed') ?? 8761));
const runner = SurfZoneRunner.forWorker(config, { rider: true }, 'warm');
// The stages as the simulation calls them; they are its own.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sim = runner.simulation as any;
sim.importState(decodeSurfZoneState(new Uint8Array(readFileSync(option('state')!))));
await runner.spinUp();
const { solver, foam, aeration } = sim;
const memory = memories.find((m) => m.buffer === solver.h.buffer)!;
const arms = [
  { name: 'older', kernels: new WebAssembly.Instance(older, { env: { __linear_memory: memory }, js: { exp: Math.exp } }).exports },
  { name: 'newer', kernels: solver.fields.kernels },
];
const buffers = runner.createBuffers();
const drive = driver('place', moments * between);
const strength = sim.whitewaterStrength;
const stages: Record<string, () => void> = {
  bores: () => foam.measureBores(strength),
  air: () => aeration.update(1 / 60, undefined),
  foam: () => foam.update(1 / 60, strength, sim.advectionStencil, sim.drawnWhitewater),
  snapshot: () => sim.writeUniformSnapshot(buffers.surface, buffers.flow, buffers.aeration, runner.grid),
  breakers: () => sim.breakingFraction(),
};
const fields: Float64Array[] = [aeration.air, aeration.depth, aeration.turbulence, foam.dense, foam.residual];
const results = () => [...fields, foam.source, aeration.stirred, foam.sourceCells.subarray(0, foam.sourceCount), sim.velocityX, sim.velocityZ, sim.voidFractions, buffers.surface, buffers.flow, buffers.aeration]
  .map((a: ArrayBufferView) => Buffer.from(a.buffer, a.byteOffset, a.byteLength));
const times: Record<string, Record<string, number[]>> = { older: {}, newer: {} };
let different = 0;
let compared = 0;
let last: SurfZoneStatus | undefined;
for (let moment = 0; moment < moments; moment += 1) {
  for (let k = 0; k < between; k += 1) {
    runner.advance(1, drive(moment * between + k, last, { grid: runner.grid, bed: runner.bed, surface: buffers.surface }));
    runner.fill(buffers);
    last = runner.status();
  }
  const kept = [...fields, aeration.stirred].map((f) => f.slice());
  let first: Buffer[] | undefined;
  for (let turn = 0; turn < turns; turn += 1) {
    for (const arm of turn % 2 ? arms : [...arms].reverse()) {
      [...fields, aeration.stirred].forEach((f, k) => f.set(kept[k]));
      solver.fields.kernels = arm.kernels;
      for (const [name, run] of Object.entries(stages)) {
        const start = performance.now();
        run();
        (times[arm.name][name] ??= []).push(performance.now() - start);
      }
      if (turn > 1) continue;
      const now = results();
      if (!first) { first = now.map((b) => Buffer.from(b)); continue; }
      compared += 1;
      const at = now.findIndex((b, k) => !b.equals(first![k]));
      if (at >= 0) { different += 1; console.log(`moment ${moment}: result ${at} differs`); }
    }
  }
  [...fields, aeration.stirred].forEach((f, k) => f.set(kept[k]));
}
const share = (values: number[], q: number) => [...values].sort((a, b) => a - b)[Math.floor(q * (values.length - 1))];
for (const name of Object.keys(stages)) {
  const [a, b] = [times.older[name], times.newer[name]];
  console.log(`${name.padEnd(9)} older ${share(a, 0).toFixed(2)} ${share(a, 0.5).toFixed(2)}   newer ${share(b, 0).toFixed(2)} ${share(b, 0.5).toFixed(2)}   saved ${(share(a, 0) - share(b, 0)).toFixed(2)} ${(share(a, 0.5) - share(b, 0.5)).toFixed(2)}`);
}
console.log(`${times.older.air.length} turns of each at ${moments} moments; ${different} of ${compared} comparisons differ`);
