/**
 * Writes one wave of the Canyon with the steep face as a small file for `src/dev/steepWave.ts`: the lanes, the sea's own height and its
 * mean flow round the white, 10 times a second. Env: SWELL, SEED, FROM, TO (s), AT (s: the wave with the most of the shape then is the one
 * written; a list: a file for each, with its time before `.wave.gz`), OUT, ADDRESS (a file with the whole address), EXTRA (more of it). At the end
 * it says how high every wave is over the reef and how long its shape stands (`tally.ts`).
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../../../../src/wave/steepMap';
import { WAVE } from '../../../../src/dev/steepWave';
import { pack } from './pack';
import { Tally } from './tally';

const E = process.env, STEP = 1 / 60;
(globalThis as any).location = { search: `${E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : '?canyonLine=reef&foamLayer=steady&foamBody=band&bandReach=lens'}&canyonFace=steep${E.EXTRA ?? ''}` };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'medium', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: 1 };
const sim: any = new SurfZoneSimulation(config, 'warm'), s: any = sim.solver;
const FROM = Number(E.FROM ?? 26), TO = Number(E.TO ?? 46), AT = (E.AT ?? '34').split(',').map(Number), { w: W, d: D, dx: DX, side: SIDE, behind: BEHIND } = WAVE;
const at = (field: ArrayLike<number>, x: number, z: number): number => s.sampleCentered(field, x, z);
const frames: { time: number; waves: { id: number; lanes: Float32Array; x: number; z: number; field: Int16Array }[] }[] = [];
const chosen = new Map<number, number>(), tally = new Tally();
let n = 0;
while (s.time < TO - 1e-9) {
  sim.step(s.time < 2 * config.peakPeriod && s.time < FROM - 3 ? Math.min(s.maxStableStep(), STEP * 2) : STEP);
  if (s.time < FROM) continue;
  n += 1;
  tally.see(sim.steep, s.time);
  const lanes: Float64Array = sim.steep.lanes;
  for (const time of AT) if (!chosen.has(time) && s.time >= time) {
    let most = 0;
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) { const o = slot * STEEP_SLOT_FLOATS; if (lanes[o + 1] > 0) for (let l = 0; l < STEEP_LANES; l += 1) { const g = lanes[o + STEEP_HEAD + l * STEEP_LANE_STRIDE + 6]; if (g > most) { most = g; chosen.set(time, lanes[o + 6]); } } }
  }
  if (n % 6 !== 1) continue;
  const waves = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    const o = slot * STEEP_SLOT_FLOATS;
    if (!(lanes[o + 1] > 0)) continue;
    const x = lanes[o] - SIDE, middle = lanes[o + STEEP_HEAD + (STEEP_LANES >> 1) * STEEP_LANE_STRIDE], z = Math.round(middle) - BEHIND, field = new Int16Array(W * D * 3);
    for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) {
      const px = x + DX * i, pz = z + k, h = Math.max(0.05, at(s.h, px, pz)), c = 3 * (k * W + i);
      field[c] = Math.round(1000 * (at(s.h, px, pz) + at(s.bed, px, pz) - s.restLevel));
      field[c + 1] = Math.round((1000 * at(s.qx, px, pz)) / h);
      field[c + 2] = Math.round((1000 * at(s.qz, px, pz)) / h);
    }
    waves.push({ id: lanes[o + 6], lanes: Float32Array.from(lanes.subarray(o, o + STEEP_SLOT_FLOATS)), x, z, field });
  }
  frames.push({ time: s.time, waves });
}
const bed = { x: -80, z: -200, w: 46, d: 46, step: 4 }, still: number[] = [];
for (let k = 0; k < bed.d; k += 1) for (let i = 0; i < bed.w; i += 1) still.push(Math.round(1000 * (s.restLevel - at(s.bed, bed.x + bed.step * i, bed.z + bed.step * k))));
for (const [time, id] of chosen) {
  const kept = frames.map((f) => ({ time: f.time, wave: f.waves.find((w) => w.id === id) })).filter((f) => f.wave);
  // Only a run without a gap.
  let first = kept.findIndex((f) => f.time >= time), last = first;
  while (first > 0 && kept[first].time - kept[first - 1].time < 0.11) first -= 1;
  while (last + 1 < kept.length && kept[last + 1].time - kept[last].time < 0.11) last += 1;
  const packed = pack({ swell: E.SWELL ?? 'medium', seed: config.seed, every: 6 * STEP, ...(config.reefClimb ? { reef: config.reefClimb } : {}) }, kept.slice(first, last + 1).map((f) => ({ time: f.time, ...f.wave! })), bed, still);
  const out = AT.length > 1 ? E.OUT!.replace('.wave.gz', `-${time}.wave.gz`) : E.OUT!;
  writeFileSync(out, packed);
  console.log(`${out}: wave ${id}, ${(packed.length / 1024).toFixed(0)} kB`);
}
console.log(`${E.SWELL ?? 'medium'} ${config.seed}${E.EXTRA ? `, ${E.EXTRA}` : ''}, ${FROM}-${TO} s: ${tally.report(1.6)}`);
