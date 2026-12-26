/**
 * The worker's CPU stages, an older tree against this one, in one process (the M1 CPU study, 2026-10-19): each tree
 * gets its own runner on the same sea, saved by scripts/m1-cpu-bench.ts (`--state`), and the two step alternately (the
 * order swapped every step) with the same idle-then-paddling input, filling a snapshot after each step as the worker
 * does. Reports each stage's p50/p95 for both, their ratio and the paired median difference, and compares every step's
 * snapshot and the final state byte for byte.
 *
 *   git archive a999e3e2 src | (mkdir -p .m1-cpu-base && tar -x -C .m1-cpu-base)   # or any commit or branch
 *   rolldown scripts/m1-cpu-ab.ts -o /tmp/m1-cpu-ab.mjs --format esm --platform node
 *   node /tmp/m1-cpu-ab.mjs --spot canyon --steps 300 --state /tmp/m1-cpu-bench-canyon-medium-8761.sea
 *   rm -r .m1-cpu-base
 *
 * `--address`, `--drive stand` and `--drive place` (`m1-cpu-drive.ts`): the sea and surfer of a game address, and a surfer who
 * stands up or is put on a wave.
 *
 * `--early 1`: the new tree sends its next water before the foam and the picture are worked out, as in the worker with the card.
 *
 * `--base-state` gives the base tree a sea of its own, for a layout change whose window differs between the trees (the
 * Canyon's 240 m window, 2026-10-22, docs/research/perf-2026-10-22): save it with the base tree's own m1-cpu-bench,
 *   git archive <base> src scripts/m1-cpu-bench.ts | (mkdir -p .m1-cpu-base && tar -x -C .m1-cpu-base)
 *   rolldown ./.m1-cpu-base/scripts/m1-cpu-bench.ts -o /tmp/m1-cpu-bench-base.mjs --format esm --platform node
 *   node /tmp/m1-cpu-bench-base.mjs --spot canyon --steps 1 --hash 0 --state /tmp/canyon-base.sea
 *   node /tmp/m1-cpu-ab.mjs --spot canyon --steps 300 --state /tmp/canyon-new.sea --base-state /tmp/canyon-base.sea
 * (the leading ./ matters: rolldown reads a bare `.m1-cpu-base/…` entry as a package). The arms then step different
 * seas, so only their timings compare; the snapshot comparison reports them as differing.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { configAt, driver } from './m1-cpu-drive';
import type { SwellSize } from '../src/game/SurfConditions';
import { readBarrelCases } from '../src/wave/barrel/nodeBarrelCases';
import { SurfZoneRunner as NewRunner } from '../src/wave/SurfZoneRunner';
import { sweptBarrelOn } from '../src/wave/SurfZoneSimulation';
import { decodeSurfZoneState as decodeNew } from '../src/wave/surfZoneState';
import { SurfZoneRunner as OldRunner } from '../.m1-cpu-base/src/wave/SurfZoneRunner';
import { decodeSurfZoneState as decodeOld } from '../.m1-cpu-base/src/wave/surfZoneState';

const option = (name: string) => {
  const at = process.argv.indexOf('--' + name);
  return at < 0 ? undefined : process.argv[at + 1];
};
const spot = (option('spot') ?? 'canyon') as 'canyon';
const size = (option('size') ?? 'medium') as SwellSize;
const steps = Number(option('steps') ?? 240);
const warm = Number(option('warm') ?? 20);
const seed = Number(option('seed') ?? 8761);
const statePath = option('state')!;
/** The base arm's own saved sea (default: `--state`, the same sea for both). */
const baseStatePath = option('base-state') ?? statePath;
const only = option('only'); // 'old' or 'new': time one arm alone (profiling)
for (const path of [statePath, baseStatePath]) if (!existsSync(path)) throw new Error('no state ' + path);

type Any = any;
async function make(Runner: Any, decode: Any, path: string): Promise<Any> {
  const config = configAt(option('address'), spot, size, Number(option('stage') ?? 2) === 1 ? 1 : 2, seed, option('waves'), option('sea') !== 'standard');
  const barrelCases = sweptBarrelOn(config) ? readBarrelCases(spot) : undefined;
  const runner = Runner.forWorker(config, { rider: true, ...(barrelCases ? { barrelCases } : {}) }, 'warm');
  runner.simulation.importState(decode(new Uint8Array(readFileSync(path))));
  await runner.spinUp();
  return runner;
}

/** Every snapshot array the base tree fills, by name (a field only one tree has is reported as a difference). */
function arraysOf(b: Any): string[] {
  return Object.keys(b).filter((name) => ArrayBuffer.isView(b[name])).sort();
}
/** Its counts, and the status but for what is timed. */
function counts(b: Any, status: Any) {
  const { pipelineMs, stepMs, thrownLipMs, ...rest } = status;
  // The word for what steps the water: `--early` gives the new tree a stand-in for the card.
  if (early) delete rest.compute;
  return JSON.stringify([Object.keys(b).filter((name) => typeof b[name] === 'number').sort().map((name) => [name, b[name]]), rest],
    (_key, value) => (typeof value === 'number' && !Number.isFinite(value) ? String(value) : value));
}
function same(a: ArrayBufferView, b: ArrayBufferView): boolean {
  if (a.byteLength !== b.byteLength) return false;
  const x = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  const y = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  for (let i = 0; i < x.length; i += 1) if (x[i] !== y[i]) return false;
  return true;
}

/**
 * `--early 1`: the new tree steps as the worker does with the card, the next water sent before the step is over (`prefetchWater`), here on the
 * processor: the water is noted as it is sent, and the next step takes it only if nothing has changed it since, byte for byte.
 */
const early = option('early') === '1';
function sendEarly(runner: Any): { taken: number; changed: number } {
  const { simulation } = runner;
  const { solver } = simulation;
  const seen = { taken: 0, changed: 0 };
  simulation.device = {
    step: async (dt: number) => { solver.step(dt); },
    prepareStep: async (dt: number) => {
      const noted = [solver.h.slice(), solver.qx.slice(), solver.qz.slice()];
      return {
        commit: () => {
          if (![solver.h, solver.qx, solver.qz].every((field, k) => same(field, noted[k]))) seen.changed += 1;
          seen.taken += 1;
          solver.step(dt);
          return true;
        },
        discard: () => undefined,
      };
    },
    dispose: () => undefined,
  };
  simulation.enableSoloWaterPrefetch();
  if (!simulation.leavesPicture) throw new Error('this sea leaves nothing for after the water is sent');
  return seen;
}

async function main(): Promise<void> {
  const arms: { name: string; runner: Any; buffers: Any; samples: Any[]; status?: Any }[] = [];
  if (only !== 'new') arms.push({ name: 'old', runner: await make(OldRunner, decodeOld, baseStatePath), buffers: undefined, samples: [] });
  if (only !== 'old') arms.push({ name: 'new', runner: await make(NewRunner, decodeNew, statePath), buffers: undefined, samples: [] });
  for (const arm of arms) arm.buffers = arm.runner.createBuffers();
  for (const arm of arms) {
    const { solver } = arm.runner.simulation;
    console.log(arm.name + ' ' + spot + ' ' + size + ': ' + solver.nx + ' x ' + solver.nz + ' cells, render ' + arm.runner.grid.nx + ' x ' + arm.runner.grid.nz + ', t ' + solver.time.toFixed(3));
  }
  let mismatches = 0;
  let stood = 0;
  let broke = 0;
  let foamed = 0;
  const drive = driver(option('drive'), warm + steps);
  const firstMismatch: string[] = [];
  const sent = early && arms.length === 2 ? sendEarly(arms[1].runner) : undefined;
  for (let frame = 0; frame < warm + steps; frame += 1) {
    const input = drive(frame, arms[0].status, { grid: arms[0].runner.grid, bed: arms[0].runner.bed, surface: arms[0].buffers.surface });
    if (arms[0].status?.ride?.phase === 'standing') stood += 1;
    const order = frame % 2 === 0 ? arms : [...arms].reverse();
    for (const arm of order) {
      if (arm.name === 'new' && early) await arm.runner.advanceAsync(1, input);
      else arm.runner.advance(1, input);
      arm.runner.fill(arm.buffers);
      const status = arm.runner.status();
      arm.status = status;
      if (frame >= warm) arm.samples.push({ ...status.pipelineMs, breakingFraction: status.breakingFraction, sprayCount: status.spray });
    }
    // How much of the sea the loops had to carry: the steps with breaking water, and the most nodes with foam.
    if (arms[0].status.breakingFraction > 0) broke += 1;
    if (frame % 20 === 0) foamed = Math.max(foamed, arms[0].buffers.surface.reduce((count: number, value: number, k: number) => (k % 2 === 1 && value > 0 ? count + 1 : count), 0));
    if (arms.length === 2) {
      const [a, b] = arms;
      const names = arraysOf(a.buffers);
      const [mine, theirs] = [counts(a.buffers, a.status), counts(b.buffers, b.status)];
      let ok = mine === theirs && names.join() === arraysOf(b.buffers).join();
      if (!ok && firstMismatch.length < 5) {
        const [p, q] = [JSON.parse(mine), JSON.parse(theirs)];
        const differ = Object.keys({ ...p[1], ...q[1] }).filter((key) => JSON.stringify(p[1][key]) !== JSON.stringify(q[1][key]));
        firstMismatch.push('frame ' + frame + ' ' + (differ.length > 0 ? 'status ' + differ.map((key) => key + ' ' + p[1][key] + '/' + q[1][key]).join(', ') : 'counts'));
      }
      for (const name of names) {
        if (!b.buffers[name] || !same(a.buffers[name], b.buffers[name])) {
          ok = false;
          if (firstMismatch.length < 5) firstMismatch.push('frame ' + frame + ' ' + name);
        }
      }
      if (!ok) mismatches += 1;
    }
  }
  const quantile = (values: number[], q: number) => {
    const sorted = values.filter(Number.isFinite).sort((x, y) => x - y);
    return sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] : Number.NaN;
  };
  const keys = ['water', 'step', 'breaking', 'roller', 'front', 'lip', 'foam', 'airSources', 'aeration', 'contact', 'board', 'bubbles', 'spray', 'sounds', 'snapshotFields', 'snapshot', 'summary', 'cpu'];
  for (const arm of arms) for (const s of arm.samples) s.cpu = s.step - s.water + s.snapshot + s.summary;
  const rows: string[] = [];
  for (const key of keys) {
    const cells = arms.map((arm) => {
      const v = arm.samples.map((s) => s[key]);
      return quantile(v, 0.5).toFixed(2) + '/' + quantile(v, 0.95).toFixed(2);
    });
    let ratio = '';
    if (arms.length === 2) {
      const a = arms[0].samples.map((s) => s[key]);
      const b = arms[1].samples.map((s) => s[key]);
      const pa = quantile(a, 0.5);
      const pb = quantile(b, 0.5);
      const paired = quantile(a.map((x: number, k: number) => b[k] - x), 0.5);
      ratio = '  new/old p50 ' + (pa > 0 ? (pb / pa).toFixed(2) : '-') + ', paired median diff ' + paired.toFixed(2);
    }
    rows.push(key.padEnd(15) + arms.map((arm, k) => arm.name + ' ' + cells[k]).join('  ') + ratio);
  }
  console.log('the surfer stood on ' + stood + ' of ' + (warm + steps) + ' steps; water broke on ' + broke + '; most nodes with foam ' + foamed);
  if (sent) console.log('the next water was sent early on ' + sent.taken + ' steps; changed after it was sent on ' + sent.changed);
  console.log('ms p50/p95 over ' + steps + ' steps (order alternated):');
  console.log(rows.join('\n'));
  if (arms.length === 2) {
    const hashes = arms.map((arm) => {
      const state = arm.runner.simulation.exportState();
      const s = arm.runner.simulation.solver;
      const hash = createHash('sha256');
      const arrays: Any = { ...state.arrays, riseRate: s.surfaceRiseRate, viscosity: s.viscosity };
      for (const name of Object.keys(arrays).sort()) {
        const array = arrays[name];
        if (!array) continue;
        hash.update(name);
        hash.update(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
      }
      const board = arm.runner.board?.position;
      hash.update(JSON.stringify({ time: s.time, board: board && [board.x, board.y, board.z], lip: state.lip, front: state.front ?? null, counters: state.counters }));
      return hash.digest('hex').slice(0, 16);
    });
    for (const arm of arms) { const { fields } = arm.runner.simulation.solver; console.log(arm.name + ': the loops ran ' + (fields ? 'on the kernels, ' + JSON.stringify(fields.ran) : 'in JavaScript')); }
    console.log('snapshots differing on ' + mismatches + ' of ' + (warm + steps) + ' steps ' + firstMismatch.join('; ') + '; state old ' + hashes[0] + ' new ' + hashes[1] + (hashes[0] === hashes[1] ? ' SAME' : ' DIFFER'));
  }
}
main().catch((error) => { console.error(error); process.exit(1); });
