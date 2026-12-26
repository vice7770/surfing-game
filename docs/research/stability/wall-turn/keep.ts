/**
 * Runs one of the Canyon's seas as the game does and keeps the waves with a steep wall, twice (order 24, step B):
 *  - every step and every digit, in a window that goes with the wave (`seaKeep.ts`), for the waves named in WAVES;
 *  - ten times a second as a small file for `src/dev/steepWave.ts`, for every wave whose wall stands.
 * The recordings that the table of the walls was read from hold no flow; these do.
 *   env SWELL=big SEED=1 ADDRESS=<file> TO=46.7 OUT=<folder/name> WAVES='[{"name":"a","from":27,"to":46.5,"x":[lo,hi],"z":[[t,z],...]}]' node dist/wall-turn/keep.mjs
 * WAVES: from when to when, s of the sea; how much of the shore, m; and where the wave's crest is, by the time: the window goes from BEHIND m seaward of it to AHEAD m toward the beach.
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../../../../src/wave/steepMap';
import { WAVE } from '../../../../src/dev/steepWave';
import { pack, type Frame } from '../../canyon-steep-2026-12-23/probe/pack';
import { Keeper } from './seaKeep';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, STEP = 1 / 60, SWELL = E.SWELL ?? 'medium', SEED = Number(E.SEED ?? 1), TO = Number(E.TO), OUT = E.OUT!, BEHIND = Number(E.BEHIND ?? 26), AHEAD = Number(E.AHEAD ?? 44);
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any), config = { ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' } as Any;
const sim = new SurfZoneSimulation(config, 'warm'), s = sim.solver as Any, { w: W, d: D, dx: DX, side: SIDE, behind: BACK } = WAVE;
interface Wanted { name: string; from: number; to: number; x: [number, number]; z: [number, number][]; keeper?: Keeper }
const wanted = JSON.parse(E.WAVES ?? '[]') as Wanted[], waves = new Map<number, Frame[]>(), at = (field: ArrayLike<number>, x: number, z: number): number => s.sampleCentered(field, x, z);
const along = (list: [number, number][], t: number): number => { let i = 1; while (i < list.length - 1 && list[i][0] < t) i += 1; const [t0, a] = list[i - 1], [t1, b] = list[i]; return a + ((b - a) * Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))); };
const began = Date.now(); let n = 0, told = 0;
while (s.time < TO - 1e-9) {
  sim.step(STEP); n += 1; const t = s.time as number;
  for (const o of wanted) {
    if (t < o.from || t > o.to) { if (o.keeper && t > o.to) { o.keeper.close(); console.log(`${o.name}: ${o.keeper.head.frames.length} steps, ${(o.keeper.head.bytes / 1e6).toFixed(0)} MB`); o.keeper = undefined; } continue; }
    o.keeper ??= new Keeper(sim, `${OUT}-${o.name}`, o.name, SWELL, SEED); const z = along(o.z, t); o.keeper.frame(o.x[0], o.x[1], z - BEHIND, z + AHEAD);
  }
  if (n % 6 === 1 && sim.steep?.live) {
    const { lanes } = sim.steep;
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const o = slot * STEEP_SLOT_FLOATS; if (!(lanes[o + 1] > 0)) continue;
      const x = lanes[o] - SIDE, middle = lanes[o + STEEP_HEAD + (STEEP_LANES >> 1) * STEEP_LANE_STRIDE], z = Math.round(middle) - BACK, field = new Int16Array(W * D * 3), id = Math.round(lanes[o + 6]);
      for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) {
        const px = x + DX * i, pz = z + k, h = Math.max(0.05, at(s.h, px, pz)), c = 3 * (k * W + i);
        field[c] = Math.round(1000 * (at(s.h, px, pz) + at(s.bed, px, pz) - s.restLevel)); field[c + 1] = Math.round((1000 * at(s.qx, px, pz)) / h); field[c + 2] = Math.round((1000 * at(s.qz, px, pz)) / h);
      }
      if (!waves.has(id)) waves.set(id, []); waves.get(id)!.push({ time: t, lanes: Float32Array.from(lanes.subarray(o, o + STEEP_SLOT_FLOATS)), x, z, field });
    }
  }
  if (t > told + 10) { told = t; console.log(`${t.toFixed(0)} s, ${((Date.now() - began) / n).toFixed(0)} ms a step`); }
}
for (const o of wanted) o.keeper?.close();
const bed = { x: -80, z: -200, w: 46, d: 46, step: 4 }, still: number[] = []; for (let k = 0; k < bed.d; k += 1) for (let i = 0; i < bed.w; i += 1) still.push(Math.round(1000 * (s.restLevel - at(s.bed, bed.x + bed.step * i, bed.z + bed.step * k))));
for (const [id, list] of waves) {
  // The longest run without a gap, and only a wave whose wall stood for a second or longer.
  let best: Frame[] = [], now: Frame[] = []; for (const f of list) { if (now.length && f.time - now[now.length - 1].time > 0.11) now = []; now.push(f); if (now.length > best.length) best = now; }
  const stands = best.filter((f) => { for (let l = 0; l < STEEP_LANES; l += 1) if (f.lanes[STEEP_HEAD + l * STEEP_LANE_STRIDE + 6] >= 0.8) return true; return false; }).length; if (stands < 10) continue;
  const file = `${OUT}-w${id}.wave.gz`, bytes = pack({ swell: SWELL, seed: SEED, every: 6 * STEP, pace: 'half' } as Any, best, bed, still); writeFileSync(file, bytes); console.log(`${file.split('/').pop()}: ${best[0].time.toFixed(1)} to ${best[best.length - 1].time.toFixed(1)} s, ${(bytes.length / 1024).toFixed(0)} kB`);
}
console.log(`${n} steps to ${s.time.toFixed(2)} s in ${((Date.now() - began) / 60000).toFixed(1)} min`);
