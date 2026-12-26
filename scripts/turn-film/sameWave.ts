/**
 * Dev only: is the game's own sea the one a kept wave was taken from (`docs/research/stability/wall-turn/keepOne.ts`)? Runs the sea as the page does (`SurfZoneRunner`, its spin-up included) and holds every
 * kept frame of the wave against it: the wall's lanes, and the sea's own height and flow round it.
 * Env: ADDRESS (a file), SWELL, SEED, WAVE (the `.wave.gz`; more than one, with commas between them, for the same sea kept with different code), FROM, TO (s of the sea), OUT (a JSON file).
 */
import '../stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SteepWave, WAVE } from '../../src/dev/steepWave';
import { surfZoneConfigFor } from '../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../src/game/SurfConditions';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS, emptyLane, readLane, steepFoot } from '../../src/wave/steepMap';
import { SurfZoneRunner } from '../../src/wave/SurfZoneRunner';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, STEP = 1 / 60, IDLE = { paddle: false, popUp: false, steer: 0, retry: false } as Any;
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const waves = E.WAVE!.split(',').map((file) => { const b = gunzipSync(readFileSync(file)), tape = (new SteepWave(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer) as Any).tape; return { file: file.split('/').pop()!, tape, head: tape.head, out: [] as Any[], n0: 0 }; });
const settings = physicalSettingsFor('canyon', { swell: E.SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any), config: Any = { ...surfZoneConfigFor(settings as Any, Number(E.SEED), true), compute: 'cpu' };
const runner = new SurfZoneRunner(config, { rider: true, stance: 'regular' } as Any), sim = runner.simulation, s = sim.solver as Any;
for (const { file, head } of waves) console.log(`page sea ready at ${s.time.toFixed(4)}, ${config.componentCount} wave parts; ${file}: ${head.swell} ${head.seed}, ${head.frames} frames from ${head.from.toFixed(4)} s, every ${head.every.toFixed(4)}`);
/** What a lane says at x: crest as it stands, foot, height, share, white's end. */
const told = (lanes: ArrayLike<number>, o: number, x: number): number[] => {
  const lane = emptyLane(), n = Math.max(0, Math.min(STEEP_LANES - 1, Math.round((x - lanes[o]) / 2))); readLane(lanes, o + STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
  return [lane.zc + lane.d, lane.zc + lane.d + steepFoot(lane), lane.top - lane.low, lane.g, (Math.atan2(lane.top - lane.low, steepFoot(lane)) * 180) / Math.PI];
};
while (s.time < Number(E.TO) - 1e-9) {
  runner.advance(1, IDLE);
  for (const w of waves) {
  const { tape, head, out } = w, n = Math.round((s.time - head.from) / head.every); if (s.time < Number(E.FROM) || n === w.n0 || n < 0 || n >= head.frames || Math.abs(head.from + n * head.every - s.time) > STEP / 2) continue; w.n0 = n;
  const kept = tape.lanes[n] as Float32Array, now = sim.steep!.lanes, frame: Any = { t: Math.round(s.time * 1e4) / 1e4, kept: head.from + n * head.every };
  // The slot of the page's sea whose white end lies nearest to the kept wave's.
  let slot = -1, best = Infinity; for (let k = 0; k < STEEP_SLOTS; k += 1) { const o = k * STEEP_SLOT_FLOATS; if (!(now[o + 1] > 0)) continue; const d = Math.abs(now[o + 4] - kept[4]) + Math.abs(told(now, o, kept[4])[0] - told(kept, 0, kept[4])[0]); if (d < best) { best = d; slot = o; } }
  if (slot >= 0) { let most = 0; const same = now[slot] === kept[0] && now[slot + 1] === kept[1]; if (same) for (let i = STEEP_HEAD; i < STEEP_SLOT_FLOATS; i += 1) most = Math.max(most, Math.abs(now[slot + i] - kept[i])); Object.assign(frame, { id: [now[slot + 6], kept[6]], front: [now[slot + 4], kept[4]], lanes: same ? most : null, at: [2, 5, 10].map((x) => [told(now, slot, kept[4] + kept[5] * x), told(kept, 0, kept[4] + kept[5] * x)]) }); }
  const x0 = tape.places[2 * n], z0 = tape.places[2 * n + 1], field = tape.fields[n] as Int16Array; let dh = 0, du = 0, sum = 0, high = 0;
  for (let k = 0; k < WAVE.d; k += 1) for (let i = 0; i < WAVE.w; i += 1) {
    const x = x0 + WAVE.dx * i, z = z0 + k, c = 3 * (k * WAVE.w + i), h = s.sampleCentered(s.h, x, z), y = h + s.sampleCentered(s.bed, x, z) - s.restLevel, q = Math.max(0.05, h), e = Math.abs(y - field[c] / 1000);
    dh = Math.max(dh, e); sum += e * e; high = Math.max(high, y); du = Math.max(du, Math.abs(s.sampleCentered(s.qx, x, z) / q - field[c + 1] / (1000 / WAVE.unit[1])), Math.abs(s.sampleCentered(s.qz, x, z) / q - field[c + 2] / (1000 / WAVE.unit[2])));
  }
  Object.assign(frame, { height: { most: dh, rms: Math.sqrt(sum / (WAVE.w * WAVE.d)), crest: high }, flow: du }); out.push(frame);
}
}
if (E.OUT) writeFileSync(E.OUT, JSON.stringify(waves.map(({ file, out }) => ({ file, out }))));
const f = (v: number, d = 3): string => (v === undefined || v === null ? '-' : v.toFixed(d));
for (const { file, out } of waves as Any[]) { console.log(file); for (const o of out.filter((_: Any, i: number) => i % 5 === 0)) console.log(`${f(o.t, 2)} s: wave ${o.id?.join('/')}, white's end ${o.front?.map((v: number) => f(v)).join('/')}, lanes apart ${f(o.lanes, 5)}, 5 m ahead crest ${f(o.at?.[1][0][0])}/${f(o.at?.[1][1][0])} height ${f(o.at?.[1][0][2])}/${f(o.at?.[1][1][2])} share ${f(o.at?.[1][0][3], 2)}/${f(o.at?.[1][1][3], 2)} crest to foot ${f(o.at?.[1][0][4], 1)}/${f(o.at?.[1][1][4], 1)} deg; sea's height apart most ${f(o.height.most, 4)} rms ${f(o.height.rms, 4)} m, flow ${f(o.flow, 3)} m/s`); }
