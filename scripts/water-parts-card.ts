/**
 * How often the sea's water is stepped in two parts in a sixtieth of a second, on the card, over many waves: the page `scripts/browser/water-parts-card.mjs` opens (dev only).
 * Nobody in the water. Each step the card's water and, on the Canyon, the held break (`CanyonRun`): nothing else writes the water of a sea without thrown lips, so the rest of the game's
 * step is left out (`full` runs it too: the same water to the bit, by the `hash` of the last row).
 *
 * For each second of the sea: the steps taken in two parts (`two`) and those the rule of old would have (`old`), the largest friction numbers (viscosity x step / cell^2; `Friction`), the highest
 * and the fastest water, how many cells are white, and the cells gone bad. With `inside` the last row has more (`water-inside.ts`): by today's rule, by the first rule of `?waterSteps=one`
 * (`partsBefore`) and by the sea's own, how many steps have more than one part, how many of those with one went past 0.85 and past 1 inside, and the largest sum in them.
 */
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor, type SwellSize, type TideLevel, type WindKind } from '../src/game/SurfConditions';
import type { SpotName } from '../src/wave/Bathymetry';
import type { BoussinesqSolver } from '../src/wave/BoussinesqSolver';
import { GpuBoussinesq } from '../src/wave/gpu/GpuBoussinesq';
import { SurfZoneSimulation } from '../src/wave/SurfZoneSimulation';
import { cflSubsteps } from '../src/wave/ShallowWaterSolver';
import { encodeSurfZoneState } from '../src/wave/surfZoneState';
import { apart } from './water-apart-card';
import { begin, insideOf, partsBefore, type Begun } from './water-inside';

const STEP = 1 / 60;
export interface Sea {
  spot: SpotName; size: SwellSize; seed: number; seconds: number; tide?: TideLevel; wind?: WindKind;
  /** High's sea (64 waves in it), not Medium's and Low's (24). */
  tier?: boolean;
  /** The whole game's step, not the water's alone. */
  full?: boolean;
  /** Hands over the sea as it stood up to 5 s before a stretch of two parts, at most so many. */
  save?: number;
  /** What the friction comes to inside each step, too: half as slow again. */
  inside?: boolean;
  /** Side by side: the first so many stretches are left out. */
  skip?: number;
  /** Side by side: how long each stretch is, s (24). */
  length?: number;
}
/* eslint-disable @typescript-eslint/no-explicit-any */
type Inner = any;

/** What of a step each cell keeps after the zones have pulled it to the sea they prescribe (`relax`): the product of 1 - weight. */
export function keptShare(s: Inner): Float64Array {
  const kept = new Float64Array(s.h.length).fill(1);
  for (const { weights } of s.relaxationZones) for (let i = 0; i < kept.length; i += 1) if (weights[i] > 0) kept[i] *= 1 - weights[i];
  return kept;
}

export interface Friction {
  /** The largest friction number of the cells with the dispersive terms, all eight around them too, `[in the rows the seaward zone holds by more than half, in the rest]`. */
  amid: [number, number];
  /** The same of every other cell: what bears least; and where its largest is: x, z and the depth there, m. */
  near: [number, number]; nearAt: number[];
  /** The largest Courant x + Courant z + 2 x friction of all of them, which `?waterSteps=one` holds under 0.85. */
  sum: number;
  /** Where the largest friction in the rest is: x, z and the depth there, m. */
  at: number[];
}
const none = (): Friction => ({ amid: [0, 0], near: [0, 0], nearAt: [], sum: 0, at: [] });
/** The water of the coming step where it breaks. */
export function frictionOf(s: Inner, dt: number, kept: Float64Array): Friction {
  s.updateMask(); s.erodeX(s.mask, s.f1, 1); s.erodeZ(s.f1, s.f2, 1);
  const { nx, nz, dx, dz, h, qx, qz, viscosity: nu, f2: terms, gravity: g, dryDepth } = s, inverse = dt / (s.finest * s.finest);
  const f = none(); let most = 0;
  for (let iz = 0; iz < nz; iz += 1) for (let ix = 0; ix < nx; ix += 1) {
    const i = iz * nx + ix, number = nu[i] * inverse;
    if (!(number > 0) || !(h[i] > dryDepth)) continue;
    const free = kept[i] < 0.5 ? 0 : 1, kind = terms[i] > 0 ? f.amid : f.near;
    if (kind === f.near && number > Math.max(...f.near)) f.nearAt = [s.xCenters[ix], s.zCenters[iz], h[i]];
    kind[free] = Math.max(kind[free], number);
    const c = Math.sqrt(g * h[i]); f.sum = Math.max(f.sum, (Math.abs(qx[i] / h[i]) + c) * dt / dx + (Math.abs(qz[i] / h[i]) + c) * dt / dz[iz] + 2 * number);
    if (free && number > most) { most = number; f.at = [s.xCenters[ix], s.zCenters[iz], h[i]]; }
  }
  return f;
}

const rows: string[] = [];
(globalThis as Inner).waterRows = rows;
const out = (row: object) => rows.push(JSON.stringify(row, (_key, value) => (typeof value === 'number' ? Number(value.toFixed(4)) : value)));
const hash = (values: Float64Array[]): string => { let a = 0x811c9dc5; for (const v of values) { const words = new Uint32Array(v.buffer, v.byteOffset, v.length * 2); for (let i = 0; i < words.length; i += 1) a = Math.imul(a ^ words[i], 0x01000193); } return (a >>> 0).toString(16); };

async function run(sea: Sea): Promise<void> {
  const settings = physicalSettingsFor(sea.spot, { swell: sea.size, tide: sea.tide ?? 'mid', wind: sea.wind ?? 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = surfZoneConfigFor(settings, sea.seed, sea.tier ?? false), sim = new SurfZoneSimulation(config, 'warm') as Inner, s = sim.solver as Inner;
  const device = await GpuBoussinesq.create(s as BoussinesqSolver);
  if (!device) throw new Error('No WebGPU for this sea');
  sim.device = device;
  await sim.spinUp();
  out({ sea: { spot: sea.spot, size: sea.size, seed: sea.seed, tide: sea.tide, wind: sea.wind, tier: sea.tier, rule: s.frictionByCell ? 'one' : 'old' }, nx: s.nx, nz: s.nz, dx: s.dx, finest: s.finest, from: sim.seaTime, heldRows: [0, 1, 2, 3, 4, 5, 6, 8, 10].map((iz) => 1 - keptShare(s)[iz * s.nx + (s.nx >> 1)]), rowsFrom: s.zCenters[0], dz: s.dz[0] });
  let state: Uint8Array | undefined, stateAt = 0, saved = 0, last = -1e9, all = 0, twos = 0, olds = 0;
  const began = performance.now(), kept = keptShare(s), inside = { today: { more: 0, over: [0, 0], most: 0 }, before: { more: 0, over: [0, 0], most: 0 }, own: { more: 0, over: [0, 0], most: 0 } };
  let begun: Begun | undefined;
  for (let second = 0; second < sea.seconds; second += 1) {
    if (sea.save && second % 5 === 0) { state = encodeSurfZoneState(sim.exportState()); stateAt = sim.seaTime; }
    const from = sim.seaTime; let two = 0, old = 0, peak = 0;
    const most = none(); let highest = 0;
    for (let k = 0; k < 60; k += 1) {
      const number = s.viscosityPeak * STEP / (s.finest * s.finest); peak = Math.max(peak, number);
      if (cflSubsteps(STEP, s.maxStableStep()) > 1) old += 1;
      if (number > 0.18) {
        const f = frictionOf(s, STEP, kept), free = Math.max(f.amid[1], f.near[1]);
        if (free > highest) { highest = free; most.at = f.at; }
        if (Math.max(...f.near) > Math.max(...most.near)) most.nearAt = f.nearAt;
        for (const j of [0, 1]) { most.amid[j] = Math.max(most.amid[j], f.amid[j]); most.near[j] = Math.max(most.near[j], f.near[j]); }
        most.sum = Math.max(most.sum, f.sum);
      }
      const counts = sea.inside ? { today: cflSubsteps(STEP, s.maxStableStep()), before: partsBefore(s, STEP), own: 0 } : undefined;
      if (counts) begun = begin(s, begun);
      if (sea.full) await sim.stepAsync(STEP); else { await device.step(STEP); sim.hold?.update(s.time); }
      if (device.lastSubsteps > 1) two += 1;
      if (counts) {
        counts.own = device.lastSubsteps;
        // Only a step taken in one part can be looked into: where the sea's own rule took two, what one would have come to isn't known.
        const found = counts.own === 1 ? insideOf(s, begun!, STEP) : undefined;
        for (const rule of ['today', 'before', 'own'] as const) {
          const sum = inside[rule];
          if (counts[rule] > 1) { sum.more += 1; continue; }
          if (!found) continue;
          for (const level of [0, 1]) if (found.over[level]) sum.over[level] += 1;
          sum.most = Math.max(sum.most, found.most);
        }
      }
    }
    all += 60; twos += two; olds += old;
    if (old > 0 && sea.save && saved < sea.save && state && from - last > 12) {
      saved += 1; await fetch(`/state?name=${sea.spot}-${sea.size}-${sea.seed}-${Math.floor(stateAt)}.sea`, { method: 'POST', body: state as BodyInit });
    }
    if (old > 0) last = from;
    let high = -9, fast = 0, bad = 0, white = 0;
    for (let i = 0; i < s.h.length; i += 1) {
      const h = s.h[i];
      if (!(h >= 0) || !Number.isFinite(s.qx[i]) || !Number.isFinite(s.qz[i])) { bad += 1; continue; }
      if (s.breakingStrength[i] > 0) white += 1;
      if (h > 0.05) { high = Math.max(high, h + s.bed[i] - s.restLevel); fast = Math.max(fast, Math.hypot(s.qx[i], s.qz[i]) / h); }
    }
    out({ t: from, two, old, peak, ...most, high, fast, white, caps: s.froudeCaps, capsDeep: s.froudeCapsInWater, bad });
    if (bad) break;
  }
  out({ end: sea.seed, steps: all, two: twos, old: olds, hash: hash([s.h, s.qx, s.qz]), msAStep: (performance.now() - began) / all, ...(sea.inside ? { inside } : {}) });
  device.dispose();
}

(globalThis as Inner).waterRun = async (seas: Sea[], side: boolean): Promise<string> => { for (const sea of seas) await (side ? apart(sea, out) : run(sea)); return 'done'; };
