/**
 * The steep pocket step by step on live waves (read-only, the processor's sea, 1/60 s steps): the order's 15 to 17 (pass line S5).
 * For every lane that squeezes (k over 0.05) of every run, each step:
 *   kick      how much the lane's squeeze changed, as a share of the full squeeze (FULL)
 *   seen      how far the felt surface moved at points that keep their place from the lane's half-height point (`seenOver4cm`: how
 *             many such readings moved over 4 cm; `events`: the first thirty at the half-height point itself, with the lane's squeeze
 *             and how far its half-height point moved across shore in that step beyond the crest's own travel)
 *   speed     the upward speed the board is told at the step's end against the height's change at a fixed place over the step
 * and every `EVERY` steps:
 *   volume    the moved section's water over its bed against the sea's own, over the map's reach
 *   crest, trough   the highest and the lowest of the moved section against the sea's own, read every 0.05 m
 *   drawn     the picture's height at its vertices (the page's map over the snapshot's own numbers) against the board's water there
 * `plain` rows are the same readings on the sea's own surface at the same lanes, with no pocket: what today's game does.
 * One JSON line of percentiles at the end.
 */
import '../../../../scripts/stability-location';
import { writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { sampleCubicHeight } from '../../../../src/scene/water/cubicSurface';
import { POCKET_HEAD, POCKET_LANES, POCKET_LANE_SPACING, POCKET_LANE_STRIDE, POCKET_SLOTS, POCKET_SLOT_FLOATS, PocketMap, SMOOTH_HALF } from '../../../../src/wave/pocketMap';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';

type Any = any;
const E = process.env, SEED = Number(E.SEED ?? 1), SECONDS = Number(E.SECONDS ?? 60), EVERY = Number(E.EVERY ?? 6), OUT = E.OUT!, FULL = 0.62, DT = 1 / 60;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'practice', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' } as SurfZoneConfig;
const sim = new SurfZoneSimulation(config), solver = sim.solver as Any, pocket = sim.pocket!;
if (!pocket) throw new Error('This probe needs ?canyonPocket=on');
const felt = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const plain = PhysicalSurfWater.forSimulation(Object.create(sim, { pocket: { value: undefined } }) as SurfZoneSimulation, undefined, 1);
const grid = sim.renderGrid(1), cells = grid.nx * grid.nz;
const surface = new Float32Array(2 * cells), flow = new Float32Array(2 * cells), air = new Float32Array(2 * cells);
const sample = createWaterSample();
const lists: Record<string, number[]> = { kick: [], seen: [], seenPlain: [], speed: [], speedPlain: [], volume: [], crest: [], trough: [], drawn: [] };
const OFFSETS = [-1, -0.5, 0, 0.5, 1];
interface Mark { k: number; pivot: number; h: number[]; hp: number[]; fixed: number[]; fixedPlain: number[]; hFixed: number[]; hFixedPlain: number[] }
let before = new Map<string, Mark>();
const rise = (water: PhysicalSurfWater, x: number, z: number): number => { const y = water.surfaceAt(x, z); water.sampleAt(x, y, z, sample); return sample.flowY; };
const end = solver.time + SECONDS; let n = 0, lanes = 0, over = 0; const wall = Date.now();
const events: unknown[] = [];
while (solver.time < end) {
  sim.step(DT); n += 1;
  const now = new Map<string, Mark>();
  const data = pocket.lanes;
  let page: PocketMap | undefined;
  for (let slot = 0; slot < POCKET_SLOTS; slot += 1) {
    const head = slot * POCKET_SLOT_FLOATS, count = data[head + 1];
    for (let i = 0; i < Math.min(count, POCKET_LANES); i += 1) {
      const o = head + POCKET_HEAD + i * POCKET_LANE_STRIDE, k = data[o + 1];
      if (!(k > 0.05)) continue;
      const x = data[head] + i * POCKET_LANE_SPACING, pivot = data[o], up = data[o + 2], down = data[o + 3], key = `${slot}:${x}`;
      lanes += 1;
      const stretch = 1 / (1 - k);
      const mark: Mark = { k, pivot, h: OFFSETS.map((d) => felt.surfaceAt(x, pivot + d)), hp: OFFSETS.map((d) => plain.surfaceAt(x, pivot + d * stretch)),
        fixed: OFFSETS.map((d) => pivot + d), fixedPlain: OFFSETS.map((d) => pivot + d * stretch), hFixed: [], hFixedPlain: [] };
      mark.hFixed = mark.h.slice();
      mark.hFixedPlain = mark.hp.slice();
      now.set(key, mark);
      const was = before.get(key);
      if (was) {
        lists.kick.push(Math.abs(k - was.k) / FULL);
        OFFSETS.forEach((_, j) => {
          // A move of over 4 cm in one step: counted, and the first thirty kept with the lane's own numbers.
          if (Math.abs(mark.h[j] - was.h[j]) > 0.04) {
            over += 1;
            if (events.length < 30 && j === 2) events.push({ t: Math.round(solver.time * 1000) / 1000, x, move: Math.round(1000 * (mark.h[j] - was.h[j])) / 1000, k: Math.round(k * 100) / 100, pivot: Math.round((pivot - was.pivot) * 1000) / 1000, plain: Math.round(1000 * (mark.hp[j] - was.hp[j])) / 1000 });
          }
          lists.seen.push(Math.abs(mark.h[j] - was.h[j]));
          lists.seenPlain.push(Math.abs(mark.hp[j] - was.hp[j]));
          // The height's change at the place fixed one step ago, against the speed the board is told there now.
          const told = rise(felt, x, was.fixed[j]), moved = (felt.surfaceAt(x, was.fixed[j]) - was.hFixed[j]) / DT;
          const toldPlain = rise(plain, x, was.fixedPlain[j]), movedPlain = (plain.surfaceAt(x, was.fixedPlain[j]) - was.hFixedPlain[j]) / DT;
          lists.speed.push(Math.abs(told - moved));
          lists.speedPlain.push(Math.abs(toldPlain - movedPlain));
        });
      }
      if (n % EVERY) continue;
      let moved = 0, own = 0, top = -Infinity, topOwn = -Infinity, low = Infinity, lowOwn = Infinity;
      for (let z = pivot - up - 12; z <= pivot + down + 10; z += 0.05) {
        const bed = solver.sampleCentered(solver.bed, x, z), a = felt.surfaceAt(x, z), b = plain.surfaceAt(x, z);
        moved += (a - bed) * 0.05; own += (b - bed) * 0.05;
        top = Math.max(top, a); topOwn = Math.max(topOwn, b); low = Math.min(low, a); lowOwn = Math.min(lowOwn, b);
      }
      lists.volume.push((100 * (moved - own)) / own);
      lists.crest.push(Math.abs(top - topOwn));
      lists.trough.push(Math.abs(low - lowOwn));
      // The picture: the snapshot's heights and lanes as the page holds them (32-bit), each vertex moved by the page's map.
      if (!page) { sim.writeUniformSnapshot(surface, flow, air, grid); page = new PocketMap(Float32Array.from(data)); }
      for (let dx = -1; dx <= 1; dx += 0.5) for (let dz = -3; dz <= 3; dz += 0.5) {
        const vx = x + dx, vz = Math.round(2 * (pivot + dz)) / 2, shift = page.shiftAt(vx, vz), s = shift.s, w = shift.w;
        let drawn = sampleCubicHeight(surface, grid, vx, vz);
        if (w > 0) drawn += w * (0.5 * (sampleCubicHeight(surface, grid, vx, vz - SMOOTH_HALF) + sampleCubicHeight(surface, grid, vx, vz + SMOOTH_HALF)) - drawn);
        lists.drawn.push(Math.abs(drawn - felt.surfaceAt(vx, vz + s)));
      }
    }
  }
  before = now;
}
const q = (v: number[], p: number) => (v.length ? [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(p * v.length))] : null);
const r = (v: number | null) => (v === null ? null : Math.round(v * 1e5) / 1e5);
const out: Record<string, unknown> = { seed: SEED, seconds: SECONDS, steps: n, laneSteps: lanes, wall: Math.round((Date.now() - wall) / 1000), seenOver4cm: over, events };
for (const [name, v] of Object.entries(lists)) {
  out[name] = { n: v.length, p50: r(q(v, 0.5)), p95: r(q(v, 0.95)), p99: r(q(v, 0.99)), max: r(q(v, 1)) };
  if (name === 'volume') (out[name] as Any).min = r(q(v, 0));
}
writeFileSync(OUT, `${JSON.stringify(out, null, 1)}\n`);
