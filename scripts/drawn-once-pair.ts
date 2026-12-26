/**
 * A picture's two steps of the sea, part by part (docs/research/drawn-once-2026-12-26): the sea saved by `m1-cpu-bench.ts` (`--state`), a
 * surfer put on the wave, the next water sent early as in the worker with the card (here worked out on the processor, and not counted).
 * Every part is timed inside the step it belongs to: ms for each step or snapshot, the middle and the slowest tenth. The first `--settle` pairs
 * are not counted: node compiles the surfer's sums only after some thousand steps, and until then they look several times too dear.
 *
 *   rolldown scripts/drawn-once-pair.ts -o /tmp/pair.mjs --format esm --platform node
 *   node /tmp/pair.mjs --state /tmp/s178.sea --size medium --seed 7232 --address address.txt --drive place --pairs 150
 */
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { configAt, driver } from './m1-cpu-drive';
import type { SwellSize } from '../src/game/SurfConditions';
import { SurfZoneRunner, type SurfZoneStatus } from '../src/wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { decodeSurfZoneState } from '../src/wave/surfZoneState';

const option = (name: string) => { const at = process.argv.indexOf(`--${name}`); return at < 0 ? undefined : process.argv[at + 1]; };
type Any = any;

/** Parts of a step or a snapshot: object, method, name. A part inside another is taken off the outer one. */
const taken = new Map<string, number[]>();
const running: { inner: number }[] = [];
function timed(object: Any, method: string, name: string): void {
  if (!object || typeof object[method] !== 'function') { console.log(`(no ${name})`); return; }
  const work = object[method].bind(object);
  const list: number[] = [];
  taken.set(name, list);
  object[method] = (...args: unknown[]) => {
    const mine = { inner: 0 };
    running.push(mine);
    const start = performance.now();
    try { return work(...args); } finally {
      const all = performance.now() - start;
      running.pop();
      if (running.length > 0) running[running.length - 1].inner += all;
      list.push(all - mine.inner);
    }
  };
}

async function main(): Promise<void> {
  const config: SurfZoneConfig = configAt(option('address'), 'canyon', (option('size') ?? 'medium') as SwellSize, 2, Number(option('seed') ?? 7232));
  const runner = SurfZoneRunner.forWorker(config, { rider: true }, 'warm') as Any;
  runner.simulation.importState(decodeSurfZoneState(new Uint8Array(readFileSync(option('state')!))));
  await runner.spinUp();
  const { simulation } = runner;
  const { solver } = simulation;
  simulation.device = {
    step: async (dt: number) => { solver.step(dt); },
    prepareStep: async (dt: number) => ({ commit: () => { solver.step(dt); return true; }, discard: () => undefined }),
    dispose: () => undefined,
  };
  simulation.enableSoloWaterPrefetch();
  if (!simulation.leavesPicture) throw new Error('this sea leaves nothing for after the water is sent');
  const buffers = runner.createBuffers();
  const pairs = Number(option('pairs') ?? 150), warm = Number(option('settle') ?? 1000);
  const drive = driver(option('drive') ?? 'place', 2 * (pairs + warm));
  let last: SurfZoneStatus | undefined;
  let stood = 0;
  const step = async (frame: number, fill: boolean) => {
    await runner.advanceAsync(1, drive(frame, last, { grid: runner.grid, bed: runner.bed, surface: buffers.surface }));
    if (fill) runner.fill(buffers);
    last = runner.status();
    if (last!.ride?.phase === 'standing') stood += 1;
  };
  let frame = 0;
  const board: number[] = [];
  for (; frame < 2 * warm; frame += 1) { await step(frame, true); board.push(last!.pipelineMs!.board); }
  const middle = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
  console.log(`board and surfer while settling, middle of each fifth, ms: ${[0, 1, 2, 3, 4].map((k) => middle(board.slice(k * board.length / 5, (k + 1) * board.length / 5)).toFixed(2)).join(' ')}; sea at ${solver.time.toFixed(1)} s`);
  const parts: [Any, string, string][] = [
    [simulation.breaking, 'update', 'step  breaking'], [simulation, 'markBreakingOnsets', 'step  starts of breaks'], [simulation.spilling, 'update', 'step  front, with the drawn white'],
    [simulation.roller, 'update', 'step  roller'], [simulation.pocket, 'update', 'step  pocket'], [simulation.steep, 'update', 'step  steep face'], [simulation.lip, 'step', 'step  lip'],
    [simulation.foam, 'measureBores', 'step  bores'], [simulation, 'aerateBores', 'step  air sources'], [simulation.aeration, 'update', 'step  air'],
    [runner, 'stepBodies', 'step  board and surfer'], [runner, 'updateContact', 'step  contact'], [runner, 'measureRide', 'step  ride measures'], [runner, 'collectSounds', 'step  sounds'],
    [simulation.curl, 'update', 'drawn lip columns'], [simulation.curl, 'clearShoulder', 'drawn shoulder cleared'], [simulation, 'wanderWhitewater', 'drawn wander'], [simulation, 'updateFoam', 'drawn drift and rest'],
    [simulation.foam, 'update', 'drawn foam'], [simulation, 'followSections', 'drawn foam sections'], [runner.bubbles, 'update', 'drawn bubbles'], [runner, 'collectSheets', 'drawn board sheets'],
    [runner.spray, 'update', 'drawn spray'], [runner, 'cutGroove', 'drawn groove'],
    [simulation, 'writeUniformSnapshot', 'snap  fields'], [runner, 'fill', 'snap  the rest'], [simulation, 'writeRoller', 'snap  roller band'], [simulation, 'writeCurls', 'snap  curls'],
    [simulation, 'writeFoamSections', 'snap  foam sections'], [runner, 'measureRoar', 'snap  roar'], [runner, 'status', 'snap  status'],
  ];
  for (const [object, method, name] of parts) if (object) timed(object, method, name);
  for (; frame < 2 * (warm + pairs); frame += 1) await step(frame, true);
  const steps = 2 * pairs;
  const at = (list: number[], q: number) => [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(q * list.length))];
  console.log(`the surfer stood on ${stood} of ${frame} steps; ${steps} steps timed`);
  console.log('part'.padEnd(36) + 'calls a step  least tenth  middle  slowest tenth');
  const sums: Record<string, [number, number]> = {};
  for (const [name, list] of taken) {
    if (list.length === 0) continue;
    const calls = list.length / steps;
    console.log(name.padEnd(36) + calls.toFixed(1).padStart(12) + [0.1, 0.5, 0.9].map((q) => at(list, q).toFixed(2).padStart(12)).join(''));
    const sum = (sums[name.slice(0, 5)] ??= [0, 0]);
    sum[0] += at(list, 0.1) * calls;
    sum[1] += at(list, 0.5) * calls;
  }
  for (const [name, [low, middle]] of Object.entries(sums)) console.log(`${name}: ${low.toFixed(2)} least tenth, ${middle.toFixed(2)} middle, ms each time`);
}
main().catch((error) => { console.error(error); process.exit(1); });
