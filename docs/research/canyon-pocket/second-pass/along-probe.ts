/**
 * The face's angle ALONG the wave, beside the foam (read-only, the processor's sea, 1/60 s steps). Every `EVERY` steps, for each live
 * piece of one arm's front (GROUP, 1 = the start peak's right), it follows the crest line every metre from 8 m behind the foam's front
 * to 26 m ahead of it, on the surface the board feels and the eye sees, and reads in each section: the crest's place, the face's height,
 * the slope half-way up and the steepest slope (cross-shore and as the HUD's two-axis gradient), the slopes at 25 and 80 % of the height,
 * the bottom's least radius of curvature, the roller's rise, the solver's own
 * breaking (at the crest and on the face), and the pocket's squeeze there. One JSON line a piece and sample.
 */
import '../../../../scripts/stability-location';
import { writeFileSync, appendFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';

type Any = any;
const E = process.env, SEED = Number(E.SEED ?? 1), SWELL = E.SWELL ?? 'practice', SECONDS = Number(E.SECONDS ?? 120), GROUP = Number(E.GROUP ?? 1), EVERY = Number(E.EVERY ?? 6), OUT = E.OUT!;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const sim = new SurfZoneSimulation(config), solver = sim.solver as Any, spilling = (sim as Any).spilling, roller = (sim as Any).roller, pocket = (sim as Any).pocket;
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1), sample = createWaterSample(), DEG = 180 / Math.PI;
const r = (v: number, n = 2) => (Number.isFinite(v) ? Math.round(v * 10 ** n) / 10 ** n : null);
const felt = (x: number, z: number) => physical.surfaceAt(x, z);
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', seed: SEED, swell: SWELL, pocket: Boolean(pocket), t0: solver.time, components: (config as Any).components ?? null })}\n`);
function crestNear(x: number, z: number, span: number): { z: number; y: number } {
  let bz = z, by = -Infinity;
  for (let q = z - span; q <= z + span + 1e-9; q += 0.25) { const y = felt(x, q); if (y > by) { by = y; bz = q; } }
  for (let q = bz - 0.25; q <= bz + 0.25 + 1e-9; q += 0.05) { const y = felt(x, q); if (y > by) { by = y; bz = q; } }
  return { z: bz, y: by };
}
function section(x: number, crest: { z: number; y: number }) {
  let ty = crest.y, tz = crest.z;
  for (let q = crest.z; q <= crest.z + 25; q += 0.25) { const y = felt(x, q); if (y < ty) { ty = y; tz = q; } if (y > ty + 0.25 && q > tz + 1) break; }
  const H = crest.y - ty; if (!(H > 0.3)) return null;
  let half = NaN, halfHud = NaN, steep = 0, hud = 0, at = NaN, f25 = NaN, f80 = NaN, zHalf = NaN;
  const levels: number[] = [], slopes: number[] = [];
  for (let q = crest.z; q <= tz; q += 0.1) {
    const y = felt(x, q), f = (y - ty) / H; physical.sampleAt(x, y, q, sample);
    const s = Math.abs(sample.slopeZ), g = Math.hypot(sample.slopeX, sample.slopeZ);
    levels.push(f); slopes.push(sample.slopeZ);
    if (g > hud) { hud = g; at = f; } if (s > steep) steep = s;
    if (Number.isNaN(f80) && f <= 0.8) f80 = g;
    if (Number.isNaN(half) && f <= 0.5) { half = s; halfHud = g; zHalf = q; }
    if (Number.isNaN(f25) && f <= 0.25) f25 = g;
  }
  // The bottom's radius: the least radius of curvature of the section between 5 and 35 % of the height (slopes 0.2 m apart).
  let bend = 0;
  for (let i = 1; i < slopes.length - 1; i += 1) if (levels[i] >= 0.05 && levels[i] <= 0.35) bend = Math.max(bend, Math.abs(slopes[i + 1] - slopes[i - 1]) / 0.2 / (1 + slopes[i] * slopes[i]) ** 1.5);
  return { rad: bend > 0 ? r(1 / bend) : null, H: r(H), half: r(Math.atan(half) * DEG, 1), hh: r(Math.atan(halfHud) * DEG, 1), max: r(Math.atan(steep) * DEG, 1), mh: r(Math.atan(hud) * DEG, 1), f: r(at), q25: r(Math.atan(f25) * DEG, 1), q80: r(Math.atan(f80) * DEG, 1), zh: r(zHalf) };
}
const moved = new Map<number, { x: number; t: number }>();
const end = solver.time + SECONDS; let n = 0; const wall = Date.now();
while (solver.time < end) {
  sim.step(1 / 60); n += 1; if (n % EVERY) continue;
  if (E.FROM && solver.time < Number(E.FROM)) continue;
  for (const wave of spilling.waves as Any[]) {
    if (wave.group !== GROUP || !Number.isFinite(wave.frontX)) continue;
    // Foam that has stood still for over 0.3 s is left out: the readers count moving foam only, and this build's crests carry many stopped pieces.
    const was = moved.get(wave.id);
    if (!was || was.x !== wave.frontX) moved.set(wave.id, { x: wave.frontX, t: solver.time });
    else if (solver.time - was.t > 0.3) continue;
    const way = wave.direction as number, base = solver.cellIndex(wave.frontX, solver.zCenters[0]) % solver.nx;
    let cz = NaN; for (let k = 0; k < 12; k += 1) { const c = base - way * k; if (c < 0 || c >= solver.nx) break; const z = spilling.crestAt(spilling.waves.indexOf(wave), c); if (z === z) { cz = z; break; } }
    if (!(cz === cz)) continue;
    const here = crestNear(wave.frontX, cz, 3), rows: unknown[] = [];
    for (const dir of [-1, 1]) {
      let crest = here;
      for (let d = dir < 0 ? -1 : 0; dir < 0 ? d >= -8 : d <= 26; d += dir) {
        const x = wave.frontX + way * d;
        if (d !== 0) { const next = crestNear(x, crest.z, 1.5); if (Math.abs(next.z - crest.z) > 1.45) break; crest = next; }
        const s = section(x, crest); if (!s) break;
        const i = solver.cellIndex(x, crest.z);
        // `bf`: the sea's own breaking on this section's face, its strongest from 3 m behind the crest to 9 m ahead of it (at the crest itself, `br`, it reads nothing).
        let bf = 0; for (let q = crest.z - 3; q <= crest.z + 9; q += 1) { const b = solver.breakingStrength[solver.cellIndex(x, q)]; if (b > bf) bf = b; }
        rows.push({ d, x: r(x), cz: r(crest.z), y: r(crest.y, 3), ...s, rl: roller ? r(roller.riseAt(x, crest.z + 1)) : 0, br: r(solver.breakingStrength[i]), bf: r(bf), p: pocket ? r(pocket.read(x, crest.z)?.squeeze ?? 0) : 0 });
      }
    }
    rows.sort((a: Any, b: Any) => a.d - b.d);
    appendFileSync(OUT, `${JSON.stringify({ t: r(solver.time, 3), id: wave.id, g: wave.group, way, front: r(wave.frontX), tip: r(wave.tipX), start: r(wave.startX), on: r(wave.onset), rows })}\n`);
  }
}
appendFileSync(OUT, `${JSON.stringify({ kind: 'done', wall: r((Date.now() - wall) / 1000), time: r(solver.time) })}\n`);
