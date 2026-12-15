/**
 * The Canyon's face beside its breaking point, today (read-only; his address, the CPU sea, 1/30 s steps).
 * Every 0.2 s, for each live wave of the spilling front (each arm's group): where its front is along shore, its crest
 * there, and, at 0..12 m along the crest ahead of the front (the way it peels), the crest found by following the crest
 * line from the front's own column, the face's height, the felt surface's slope half-way up and at its steepest, its
 * slopes at 25, 33, 75 and 80 % of the height (`q25`, `q33`, `top`, `q80`), and how tightly the face bends into the flat
 * water (`bend`: the least radius of the section, m, over 1 m chords, from 35 % of the height down to the trough).
 * One JSON line per front and sample.
 */
import '../../../scripts/stability-location';
import { writeFileSync, appendFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../src/physics/PhysicalSurfWater';
import { createWaterSample } from '../../../src/physics/SurfWater';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';

type Any = any;
const SEED = Number(process.env.SEED ?? 1);
const SWELL = process.env.SWELL ?? 'practice';
const SECONDS = Number(process.env.SECONDS ?? 120);
const OUT = process.env.OUT!;
(globalThis as { location?: { search: string } }).location = { search: process.env.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const STEP = 1 / 30;
const EVERY = 6;
const sim = new SurfZoneSimulation(config);
const solver = sim.solver as Any;
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const spilling = (sim as Any).spilling;
const roller = (sim as Any).roller;
const sample = createWaterSample();
const r = (v: number, n = 2) => (Number.isFinite(v) ? Math.round(v * 10 ** n) / 10 ** n : null);
const felt = (x: number, z: number) => physical.surfaceAt(x, z);
const DEG = 180 / Math.PI;
const shown = Object.fromEntries(Object.entries(config).filter(([, v]) => typeof v !== 'object' && typeof v !== 'function'));
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', seed: SEED, swell: SWELL, shown, t0: solver.time })}\n`);

/** The highest felt point within `span` of z in this column, refined to 0.1 m. */
function crestNear(x: number, z: number, span: number): { z: number; y: number } {
  let bz = z; let by = -Infinity;
  for (let q = z - span; q <= z + span + 1e-9; q += 0.25) { const y = felt(x, q); if (y > by) { by = y; bz = q; } }
  for (let q = bz - 0.25; q <= bz + 0.25 + 1e-9; q += 0.05) { const y = felt(x, q); if (y > by) { by = y; bz = q; } }
  return { z: bz, y: by };
}
/** The face ahead (shoreward) of a crest: trough within 25 m, height, slope half-way up, steepest slope, its place. */
function face(x: number, crest: { z: number; y: number }) {
  let ty = crest.y; let tz = crest.z;
  for (let q = crest.z; q <= crest.z + 25; q += 0.25) { const y = felt(x, q); if (y < ty) { ty = y; tz = q; } if (y > ty + 0.25 && q > tz + 1) break; }
  const H = crest.y - ty;
  if (!(H > 0.3)) return null;
  let half = Number.NaN; let steep = 0; let steepAt = Number.NaN; let steepF = Number.NaN;
  let top = Number.NaN; let q80 = Number.NaN; let q33 = Number.NaN; let q25 = Number.NaN;
  for (let q = crest.z; q <= tz; q += 0.1) {
    const y = felt(x, q);
    physical.sampleAt(x, y, q, sample);
    const s = Math.hypot(sample.slopeX, sample.slopeZ);
    const f = (y - ty) / H;
    if (s > steep) { steep = s; steepAt = q - crest.z; steepF = f; }
    if (Number.isNaN(top) && f <= 0.75) top = s;
    if (Number.isNaN(half) && f <= 0.5) half = s;
    if (Number.isNaN(q80) && f <= 0.8) q80 = s;
    if (Number.isNaN(q33) && f <= 1 / 3) q33 = s;
    if (Number.isNaN(q25) && f <= 0.25) q25 = s;
  }
  // The bottom's bend: the circle through three felt points 0.5 m apart across shore.
  let bend = Infinity;
  for (let q = crest.z; q <= tz; q += 0.1) {
    if ((felt(x, q) - ty) / H > 0.35) continue;
    const [a, b, c] = [felt(x, q - 0.5), felt(x, q), felt(x, q + 0.5)];
    const curve = (a - 2 * b + c) / 0.25; const tilt = (c - a) / 1;
    if (curve > 1e-6) bend = Math.min(bend, (1 + tilt * tilt) ** 1.5 / curve);
  }
  return { H: r(H), half: r(Math.atan(half) * DEG, 1), top: r(Math.atan(top) * DEG, 1), max: r(Math.atan(steep) * DEG, 1), at: r(steepAt, 1), f: r(steepF), len: r(tz - crest.z, 1), q80: r(Math.atan(q80) * DEG, 1), q33: r(Math.atan(q33) * DEG, 1), q25: r(Math.atan(q25) * DEG, 1), bend: r(bend, 1) };
}

const end = solver.time + SECONDS;
let n = 0;
const wall = Date.now();
while (solver.time < end) {
  sim.step(STEP);
  n += 1;
  if (n % EVERY) continue;
  for (const wave of spilling.waves as Any[]) {
    if (!(wave.frontX === wave.frontX)) continue;
    const way = wave.direction as number;
    // The front's column and its crest there (the wave's own recorded crest, else the nearest behind it along its run).
    let column = -1; let cz = Number.NaN;
    const base = solver.cellIndex(wave.frontX, solver.zCenters[0]) % solver.nx;
    for (let k = 0; k < 12; k += 1) {
      const c = base - way * k;
      if (c < 0 || c >= solver.nx) break;
      const z = spilling.crestAt(spilling.waves.indexOf(wave), c);
      if (z === z) { column = c; cz = z; break; }
    }
    if (column < 0) continue;
    const x0 = solver.xCenters[column];
    let crest = crestNear(x0, cz, 3);
    const row: Record<string, unknown> = { kind: 'f', t: r(solver.time), id: wave.id, g: wave.group, way, front: r(wave.frontX), tip: r(wave.tipX), start: r(wave.startX), x0: r(x0), cz: r(crest.z), on: r(wave.onset) };
    const faces: unknown[] = [];
    let x = x0; let lost = false;
    for (let d = 0; d <= 12 + 1e-9; d += 1) {
      if (d > 0) {
        const nx = x0 + way * d;
        const next = crestNear(nx, crest.z, 1.5);
        if (Math.abs(next.z - crest.z) > 1.45) { lost = true; break; }
        crest = next; x = nx;
      }
      const f = face(x, crest);
      if (!f) { lost = true; break; }
      const i = solver.cellIndex(x, crest.z);
      faces.push({ d, cz: r(crest.z), y: r(crest.y), h: r(solver.still[i]), b: r(solver.breakingStrength[i]), rl: roller ? r(roller.riseAt(x, crest.z + 1), 2) : 0, ...f });
    }
    row.faces = faces; row.lost = lost;
    appendFileSync(OUT, `${JSON.stringify(row)}\n`);
  }
}
appendFileSync(OUT, `${JSON.stringify({ kind: 'done', seconds: r((Date.now() - wall) / 1000), time: r(solver.time) })}\n`);
