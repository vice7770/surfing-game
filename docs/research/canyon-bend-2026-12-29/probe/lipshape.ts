/**
 * The drawn lip at the front end of the white, built by the game's own code (`buildCurlRibbon`) over a crest measured in a recording and held the same all along the wave:
 * how far its upper edge stands over that straight crest, over how many metres along the wave, and how far ahead of it. No picture, no solver.
 *
 *   env IN=<recording without extension> WAVE=5 HAND=stand AFTER=3 PACE=7.3 node lipshape.mjs
 */
import { openSync, readFileSync, readSync } from 'node:fs';
import { buildCurlRibbon, createCurlRibbon } from '../../../../src/scene/SpillingCurlMesh';
import { CURL_FIELD as C, CURL_STRIDE, SPILLING_CURL, curlSize, curlStage, impactTime } from '../../../../src/wave/SpillingCurl';
import { overturn } from '../../../../src/wave/Overturn';

const E = process.env, head: any = JSON.parse(readFileSync(`${E.IN}.json`, 'utf8')), { w, d, x0, z0, bytes, times } = head;
const q = head.surfers.find((s: any) => s.wave === Number(E.WAVE) && s.hand === E.HAND), t = q.pop + Number(E.AFTER), pace = Number(E.PACE);
const n = times.reduce((b: number, v: number, k: number) => (Math.abs(v - t) < Math.abs(times[b] - t) ? k : b), 0);
const buf = Buffer.alloc(bytes); readSync(openSync(`${E.IN}.bin`, 'r'), buf, 0, bytes, n * bytes);
const H = new Int16Array(buf.buffer, buf.byteOffset, w * d), B = new Uint8Array(buf.buffer, buf.byteOffset + w * d * 2, w * d);
const row = q.rows.reduce((b: any, r: any) => (Math.abs(r[0] - t) < Math.abs(b[0] - t) ? r : b)), k0 = Math.round(row[4] - z0);
// The white's front end: the first column from -x with breaking behind the surfer or beside them; the crest 8 m before it.
let end = w; for (let i = 20; i < w && end === w; i += 1) { let c = 0; for (let k = k0 - 45; k < k0 + 5; k += 1) c += B[k * w + i] > 125 ? 1 : 0; if (c > 1) end = i; }
const i = end - 8, col = Array.from({ length: d }, (_, k) => H[k * w + i] * 1e-4);
let kc = k0 - 45; for (let k = k0 - 45; k < k0 + 5; k += 1) if (col[k] > col[kc]) kc = k;
const low = Math.min(...col.slice(kc, kc + 16)), height = col[kc] - low;
const heightAt = (_x: number, z: number) => { const g = z - z0, k = Math.floor(g), f = g - k, [a, b, c, e] = [col[k - 1], col[k], col[k + 1], col[k + 2]]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a))); };
const m = (col[kc + 1] - col[kc - 1]) / 2, g2 = col[kc + 1] - 2 * col[kc] + col[kc - 1], zc = z0 + kc - m / g2, top = heightAt(0, zc);
const size = curlSize(overturn(SPILLING_CURL.psi.max), height), impact = impactTime(height), count = 24, slices = new Float32Array(count * CURL_STRIDE);
for (let s = 0; s < count; s += 1) {
  const o = s * CURL_STRIDE, age = s / pace, stage = curlStage(age, impact);
  slices[o + C.x] = s; slices[o + C.z] = zc; slices[o + C.y] = top; slices[o + C.normalZ] = 1; slices[o + C.length] = s === 0 ? 0 : size.ahead; slices[o + C.width] = size.width * (1 - stage.filled);
  slices[o + C.thickness] = Math.max(size.thickness, SPILLING_CURL.minLip * height); slices[o + C.white] = stage.white; slices[o + C.wave] = 1; slices[o + C.height] = height; slices[o + C.age] = age;
}
const out = buildCurlRibbon(slices, count, heightAt, createCurlRibbon()), per = new Map<number, { up: number; out: number }>();
for (let v = 0; v < out.vertexCount; v += 1) {
  if (out.alpha[v] < 0.3 || out.lod[2 * v] === 0) continue;
  const x = Math.round(out.positions[3 * v] * 10) / 10, a = per.get(x) ?? { up: -9, out: -9 };
  a.up = Math.max(a.up, out.positions[3 * v + 1] - top); a.out = Math.max(a.out, out.positions[3 * v + 2] - zc); per.set(x, a);
}
const rows = [...per].sort((a, b) => a[0] - b[0]), over = rows.filter(([, v]) => v.up > 0.1);
console.log(`${E.IN!.split('/').pop()} wave ${E.WAVE} at ${E.AFTER} s: crest ${top.toFixed(2)} m, wave ${height.toFixed(2)} m high, lip lands ${size.ahead.toFixed(2)} m ahead after ${impact.toFixed(2)} s, ${slices[C.thickness].toFixed(2)} m thick`);
console.log(`  its upper edge stands up to ${Math.max(...rows.map((r) => r[1].up)).toFixed(2)} m over the crest, over 0.1 m along ${over.length ? (over.at(-1)![0] - over[0][0]).toFixed(1) : 0} m of the wave; reaches ${Math.max(...rows.map((r) => r[1].out)).toFixed(2)} m ahead`);
console.log('  metres behind the front end: over the crest / ahead  ' + rows.map(([x, v]) => `${x}: ${v.up.toFixed(2)}/${v.out.toFixed(1)}`).join('  '));
