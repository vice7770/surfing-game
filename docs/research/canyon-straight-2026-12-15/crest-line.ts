/**
 * The wave's line from above: for every column, where the crest is across shore (z, the shore is toward +z), on the felt surface (the one
 * the picture draws), as the sea runs. `SEARCH` is the page's address, `SWELL` practice/small/medium/big, optional `SPREAD` exponent, `SEED`, `FROM`, `TO`, `EVERY` (s),
 * `OUT` the rows: { t, cols: per column of `xs`, every crest there as [z, height above the trough ahead, height above still water] }.
 * Build: rolldown crest-line.ts -o <out>.mjs --format esm --platform node. Read: `look.py <rows> <t,t,...>`, `bend.py <rows>...`.
 */
import '../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../src/physics/PhysicalSurfWater';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';
type Any = any;
const E = process.env, STEP = 1 / 60, OUT = E.OUT!;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'practice', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 1), true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
if (E.SPREAD) {
  const spreading = Number(E.SPREAD);
  if (!(Number.isFinite(spreading) && spreading > 0)) throw new Error('Expected a positive SPREAD exponent');
  config.spreading = spreading;
}
const sim = new SurfZoneSimulation(config), solver = sim.solver as Any, spilling = (sim as Any).spilling;
const water = PhysicalSurfWater.forSimulation(sim, undefined, 1) as Any;
const r = (v: number, n = 2) => Math.round(v * 10 ** n) / 10 ** n;
const X0 = Number(E.X0 ?? -195), X1 = Number(E.X1 ?? 195), DX = Number(E.DX ?? 5), Z0 = Number(E.Z0 ?? -240), DZ = 0.5;
const FROM = Number(E.FROM ?? 26), TO = Number(E.TO ?? 50), EVERY = Number(E.EVERY ?? 0.5);
const xs: number[] = []; for (let x = X0; x <= X1 + 1e-6; x += DX) xs.push(x);
const depthAt = (x: number, z: number): number => (sim as Any).spot.depthAt(x, z);
// The still-water line in every column.
const shore = xs.map((x) => { for (let z = Z0; z < 60; z += 0.5) if (depthAt(x, z) <= 0.02) return r(z); return null; });
const contour = (d: number) => xs.map((x) => { for (let z = Z0; z < 60; z += 0.5) if (depthAt(x, z) <= d) return r(z); return null; });
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', t0: solver.time, swell: E.SWELL ?? 'practice', seed: (config as Any).seed, hold: config.canyonHold, hs: (config as Any).significantHeight, tp: (config as Any).peakPeriod, dir: (config as Any).directionDegrees, spreading: (config as Any).spreading, components: (config as Any).componentCount, pocket: (config as Any).canyonPocket ?? null, bedKind: (config as Any).canyonBed ?? null, middle: (config as Any).canyonMiddle ?? null, xs, shore, c05: contour(0.5), c1: contour(1), c15: contour(1.5), c2: contour(2), c3: contour(3), c4: contour(4), c45: contour(4.5) })}\n`);
let next = FROM;
while (solver.time < TO) {
  sim.step(STEP);
  if (solver.time + 1e-6 < next) continue;
  next += EVERY;
  const cols = xs.map((x) => {
    const h: number[] = []; for (let z = Z0; z < 10; z += DZ) h.push(water.surfaceAt(x, z));
    const out: number[][] = [];
    for (let i = 4; i < h.length - 4; i += 1) {
      const v = h[i]!; let top = true; for (let k = -4; k <= 4; k += 1) if (h[i + k]! > v) { top = false; break; }
      if (!top || !Number.isFinite(v)) continue;
      let low = v; for (let k = i + 1; k < Math.min(h.length, i + 70); k += 1) { if (!Number.isFinite(h[k]!)) break; if (h[k]! > v) break; low = Math.min(low, h[k]!); }
      let back = v; for (let k = i - 1; k > Math.max(0, i - 70); k -= 1) { if (h[k]! > v) break; back = Math.min(back, h[k]!); }
      if (v - low < 0.25 || v - back < 0.15) continue;
      out.push([r(Z0 + i * DZ), r(v - low), r(v)]);
    }
    return out;
  });
  const fronts = (spilling.waves as Any[]).filter((w) => Number.isFinite(w.frontX)).map((w) => [w.group, r(w.frontX), r(w.z ?? NaN)]);
  appendFileSync(OUT, `${JSON.stringify({ kind: 'line', t: r(solver.time, 3), cols, fronts })}\n`);
}
appendFileSync(OUT, `${JSON.stringify({ kind: 'done' })}\n`);
