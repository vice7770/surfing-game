/**
 * **3.7b: the restore to an earlier placement** (3.6x's `diag.ts`, its walker unchanged): at wave WAVE's placement the
 * sea is recorded (the complete record, the export, the turbulence and a walk of every leaf); the sea runs on to wave LATER;
 * then it is restored to WAVE's placement as the fold probe does, and the walk is compared with the recorded moment.
 * Below, 3.6x's own description.
 *
 * **3.6x: the restore's diagnosis** (README §0.16). Canyon Big, SEED and WAVE as the search probe reaches them; at the
 * placement, every typed array and every number and boolean reachable from the simulation (and the water it feeds the
 * riders) is recorded by its path; the sea is exported, stepped on CHECK steps, and the reachable state hashed at each
 * checkpoint; then the export is imported (with the turbulence, as the search probe does) and the same is done again.
 * Printed: the paths that differ right after the import (what the import does not restore), and per checkpoint the paths
 * whose hashes differ between the continuous and the restored run. With FULL=on the restore also writes every recorded
 * value back after the import (the candidate fix), and the same comparison is printed.
 *
 *   env SEED=1 WAVE=5 CHECK=1,10,60,300,720 [FULL=on] node --max-old-space-size=6000 diag.mjs
 */
import '../../../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { record, restore } from './restore';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
const SEED = Number(process.env.SEED ?? 1);
const WAVE = Number(process.env.WAVE ?? 3);
const LATER = Number(process.env.LATER ?? 6);
const CHECK = (process.env.CHECK ?? '1,10,60,300,720').split(',').map(Number);
const FULL = process.env.FULL === 'on';
(globalThis as { location?: { search: string } }).location = { search: '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6' };
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const sim = new SurfZoneSimulation(config);
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const focus = sim.breakPoint();
const startX = focus.x + rideLineupAlong(config);
const startZ = focus.z - rideLineupOffset(config);
const probeZ = startZ - 36;
const span = Math.round((0.5 * config.peakPeriod) / STEP);
const minRise = 0.3 * config.significantHeight;
const history: number[] = [];
let lastTrigger = Number.NEGATIVE_INFINITY, waves = 0;
const end = sim.solver.time + 12 * config.peakPeriod;
while (sim.solver.time < end) {
  sim.step(STEP);
  const t = sim.solver.time;
  history.push(physical.surfaceAt(startX, probeZ));
  if (history.length > span) history.shift();
  const n = history.length;
  if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise && t - lastTrigger > 0.4 * config.peakPeriod) {
    lastTrigger = t; waves += 1;
    if (waves === WAVE) break;
  }
}
console.log(`placed at solver time ${sim.solver.time}`);


/** Every typed array, number and boolean reachable from the roots, by its first path (functions skipped). */
interface Leaf { path: string; owner: Any; key: string | number; value: unknown }
function walk(roots: Record<string, unknown>): Leaf[] {
  const seen = new WeakSet<object>();
  const out: Leaf[] = [];
  const visit = (o: Any, path: string, depth: number): void => {
    if (o === null || typeof o !== 'object' || seen.has(o) || depth > 40) return;
    seen.add(o);
    if (ArrayBuffer.isView(o)) return;
    if (o instanceof Map) { let i = 0; for (const [, v] of o) { leaf(o, `${path}<map${i}>`, i, v, depth); i += 1; } return; }
    if (o instanceof Set) { let i = 0; for (const v of o) { visit(v, `${path}<set${i}>`, depth + 1); i += 1; } return; }
    for (const key of Object.getOwnPropertyNames(o)) {
      let v: unknown;
      try { v = o[key]; } catch { continue; }
      leaf(o, `${path}.${key}`, key, v, depth);
    }
  };
  const leaf = (owner: Any, path: string, key: string | number, v: unknown, depth: number): void => {
    if (typeof v === 'number' || typeof v === 'boolean') out.push({ path, owner, key, value: v });
    else if (ArrayBuffer.isView(v)) { if (!seen.has(v as object)) { seen.add(v as object); out.push({ path, owner, key, value: v }); } }
    else if (typeof v === 'object' && v !== null) visit(v, path, depth + 1);
  };
  for (const [name, root] of Object.entries(roots)) visit(root, name, 0);
  return out;
}
const sig = (v: unknown): string => (ArrayBuffer.isView(v) ? createHash('sha1').update(new Uint8Array((v as Uint8Array).buffer, (v as Uint8Array).byteOffset, (v as Uint8Array).byteLength)).digest('hex') : String(v));
const roots = { sim, physical };
const snap = (): Map<string, string> => new Map(walk(roots).map((l) => [l.path, sig(l.value)]));
const copy = (v: unknown): unknown => (ArrayBuffer.isView(v) ? (v as Float64Array).slice() : v);

const rec = record(roots);
const s0 = snap();
const state = sim.exportState();
const turbulence = sim.aeration.turbulence.slice();
const CHECKS = (process.env.CHECK ?? '1,10,60,300,720').split(',').map(Number);
const samples: string[][] = [];
const probeSample = createWaterSample();
const run = (): Map<number, Map<string, string>> => {
  const out = new Map<number, Map<string, string>>();
  const mine: string[] = [];
  samples.push(mine);
  for (let k = 1; k <= Math.max(...CHECKS); k += 1) {
    sim.step(STEP);
    void physical.surfaceAt(startX, probeZ);
    // What a rider reads: the water sampled at a grid over the lineup (surface, slope, flow, regime), every step.
    const vals: number[] = [];
    for (let dx = -12; dx <= 12; dx += 4) for (let dz = -48; dz <= 24; dz += 4) {
      const x = startX + dx, z = startZ + dz;
      const y = physical.surfaceAt(x, z);
      const o = physical.sampleAt(x, y - 0.1, z, probeSample);
      vals.push(y, o.surfaceY, o.slopeX, o.slopeZ, o.flowX, o.flowZ, o.breaking ?? 0, (o as Any).foam ?? 0);
    }
    mine.push(createHash('sha1').update(JSON.stringify(vals)).digest('hex'));
    if (CHECKS.includes(k)) out.set(k, snap());
  }
  return out;
};
const a = run();
console.log(`continuous run from the placement: ${CHECKS.length} checkpoints`);
while (sim.solver.time < end) {
  sim.step(STEP);
  const t = sim.solver.time;
  history.push(physical.surfaceAt(startX, probeZ));
  if (history.length > span) history.shift();
  const n = history.length;
  if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise && t - lastTrigger > 0.4 * config.peakPeriod) {
    lastTrigger = t; waves += 1;
    if (waves === LATER) break;
  }
}
console.log(`ran on to wave ${waves} at ${sim.solver.time}`);
sim.importState(state);
sim.aeration.turbulence.set(turbulence);
const res = restore(roots, rec);
physical.invalidateSurfaceNodeCache();
console.log(`complete restore: wrote ${res.wrote}, already equal ${res.same}, missing ${res.missing.length}: ${res.missing.slice(0, 20).join(' ')}`);
const s1 = snap();
const diff = (x: Map<string, string>, y: Map<string, string>): string[] => [...new Set([...x.keys(), ...y.keys()])].filter((k) => x.get(k) !== y.get(k));
const d0 = diff(s0, s1);
console.log(`right after the restore: ${d0.length} paths differ from the recorded moment`);
for (const p of d0.slice(0, 120)) console.log(`  ${p}: ${s0.get(p)?.slice(0, 16)} -> ${s1.get(p)?.slice(0, 16)}`);
const b = run();
for (const k of CHECKS) {
  const d = diff(a.get(k)!, b.get(k)!);
  console.log(`step ${k}: ${d.length} paths differ between the continuous and the restored run`);
  for (const p of d.slice(0, 30)) console.log(`  ${p}`);
}
const firstSample = samples[0].findIndex((h, i) => h !== samples[1][i]);
console.log(`the water a rider samples: ${firstSample < 0 ? 'identical at every step' : 'first differs at step ' + (firstSample + 1)} (${samples[0].length} steps)`);
