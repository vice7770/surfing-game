/**
 * A kept wave whose wall runs over the ground no faster than a real face of its height does (order 24; the water adviser's change (c), `docs/research/water-physics/notes/2026-12-26-wall-pace.md`): the foot's own flow + root(g x all the water under the crest).
 * `slowWall.ts` holds down only what the wall's water is reckoned from; the drawn wall then runs away from its water by 2 to 3 m/s on the fast walls. Here the whole wave is set back toward the sea by what it runs too fast, the same for all of it at one
 * moment: shape, height, flows, time and the white's way along the shore stay as they were kept. Only a kept wave can be changed like this, not the running sea.
 * Correction (26 December): "runs away from its water" is wrong as far as the surface goes. Square to the wall the water moves as the wall does, whatever pace it is reckoned from (`SteepPatch`: `extra = moves - c * nz`); the difference only changes what runs
 * along the wall. What these copies take away is the faster foot: seen from the wall, the water of the trough comes in at the lower third with 6.3 to 7.1 m/s in the trial, 4.7 before a real wave of that height. LINE.md, "Beside part 3".
 *   env IN=<file.wave.gz> OUT=<file.wave.gz> node dist/wall-turn/slowed.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SteepWave, WAVE } from '../../../../src/dev/steepWave';
import { emptyTouch } from '../../../../src/physics/SteepPatch';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE } from '../../../../src/wave/steepMap';
import { pack, type Bed, type Frame } from '../../canyon-steep-2026-12-23/probe/pack';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const { w: W, d: D, unit } = WAVE, G = 9.81, r = (v: number, n = 2): number => Number(v.toFixed(n)), foot = { x: 0, z: 0 };
const g = gunzipSync(readFileSync(process.env.IN!)), wave = new SteepWave(g.buffer.slice(g.byteOffset, g.byteOffset + g.byteLength) as ArrayBuffer) as Any, { head, still, lanes, places, fields } = wave.tape;
// How much too fast it runs at each kept moment, 1.5 to 5.5 m ahead of the white's end, by the pace that the wall's water is reckoned from (its half height's), and a real face's from the same places as `slowWall.ts` has it.
const over: number[] = [], own: number[] = [], may: number[] = [], touch = emptyTouch();
for (let n = 0; n < head.frames; n += 1) {
  const paces: number[] = [], limits: number[] = []; wave.seek(Math.min(wave.to, Math.max(wave.from + 0.35, head.from + n * head.every)));
  for (const x of [1.5, 2.5, 4, 5.5].map((a) => wave.front + wave.way * a)) {
    const crest = wave.crestAt(x), at = crest + 0.02; if (!Number.isFinite(crest) || wave.shareAt(x) < 0.3 || !wave.patch.touch(x, wave.surfaceAt(x, at) - 0.01, at, wave.offset, touch)) continue;
    wave.patch.map.laneAt(0, x, wave.lane); const { zc, L, top } = wave.lane; wave.flow(x, zc + L, foot); paces.push(touch.runs); limits.push(foot.z + Math.sqrt(G * Math.max(0, wave.stillDepthAt(x, zc) + top)));
  }
  const middle = (a: number[]): number => (a.length ? [...a].sort((p, q) => p - q)[a.length >> 1] : Number.NaN); own.push(middle(paces)); may.push(middle(limits)); over.push(paces.length ? Math.max(0, middle(paces) - middle(limits)) : 0);
}
// Smooth over about half a second, then how far it is set back at each moment.
const soft = over.map((_, n) => { let s = 0, w = 0; for (let k = -6; k <= 6; k += 1) { const v = over[Math.min(over.length - 1, Math.max(0, n + k))], q = Math.exp(-0.5 * (k / 3) ** 2); s += q * v; w += q; } return s / w; }), back: number[] = [0]; for (let n = 1; n < soft.length; n += 1) back.push(back[n - 1] + 0.5 * (soft[n] + soft[n - 1]) * head.every);
const curve = (t: number): number[] => [0.5 * (2 * t * t - t - t ** 3), 0.5 * (2 - 5 * t * t + 3 * t ** 3), 0.5 * (t + 4 * t * t - 3 * t ** 3), 0.5 * (t ** 3 - t * t)];
const frames: Frame[] = lanes.map((L: Float32Array, n: number) => {
  const s = back[n], out = Float32Array.from(L), z0 = places[2 * n + 1] as number, z = Math.round(z0 - s), a = z + s - z0, field = new Int16Array(3 * W * D), old = fields[n] as Int16Array; out[2] -= s; out[3] -= s; for (let l = 0; l < STEEP_LANES; l += 1) { out[STEEP_HEAD + l * STEEP_LANE_STRIDE] -= s; out[STEEP_HEAD + l * STEEP_LANE_STRIDE + 7] -= soft[n]; }
  for (let k = 0; k < D; k += 1) { const at = Math.floor(k + a), w = curve(k + a - at); for (let i = 0; i < 3 * W; i += 1) { let v = 0; for (let j = 0; j < 4; j += 1) v += w[j] * old[Math.min(D - 1, Math.max(0, at - 1 + j)) * 3 * W + i]; field[k * 3 * W + i] = Math.round(v * unit[i % 3]); } }
  return { time: head.from + n * head.every, lanes: out, x: places[2 * n] as number, z, field };
});
writeFileSync(process.env.OUT!, pack({ swell: head.swell, seed: head.seed, every: head.every, pace: head.pace, slowed: true } as Any, frames, head.bed as Bed, Array.from(still as Int16Array)));
console.log(`${process.env.IN!.split('/').pop()}: ${head.frames} moments from ${r(head.from, 1)} s; its own pace, a real face's and what it is held back by, m/s: ${frames.map((f, n) => (n % 10 === 5 ? `${r(f.time, 1)} s ${r(own[n], 1)}/${r(may[n], 1)}/${r(soft[n], 1)}` : '')).filter(Boolean).join(', ')}; set back at the end by ${r(back[back.length - 1], 1)} m`);
