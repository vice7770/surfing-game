// A made-up rolling head in the asset's own format (README, "The asset"): it proves the path from a file to the wave and
// is no picture of water. Bulges stand on a rounded wedge and are carried round it: over the head, down its front, under it.
// node made-up.mjs <out, no extension>
import { writeFileSync } from 'node:fs';
const out = process.argv[2], columns = 72, around = 56, frames = 90, rate = 30, wide = 6, reach = 3.4, rise = 1.3, pace = 6.3;
const half = (v) => { // to a 16-bit float
  const f = new Float32Array([v]), b = new Uint32Array(f.buffer)[0], s = (b >>> 16) & 0x8000, e = ((b >>> 23) & 255) - 112, m = b & 0x7fffff;
  return e <= 0 ? (e < -10 ? s : s | ((m | 0x800000) >> (14 - e))) : e > 30 ? s | 0x7c00 : s | (e << 10) | (m >> 13);
};
const TAU = 2 * Math.PI, smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// The wedge, in ahead (m from the toe) and up (m over the level ahead): from the crest over the top, round the front, under.
const path = (k) => {
  const t = k / (around - 1);
  if (t < 0.4) { const q = t / 0.4; return [-reach * 1.2 + q * (reach * 1.2 - 0.7), 1.3 * (1 - Math.max(0, q * 1.2 - 0.2) ** 2 * 0.12), 0, 1]; }
  const th = Math.PI / 2 - ((t - 0.4) / 0.6) * 3.3, r = 0.62; return [-0.7 + r * 1.25 * Math.cos(th), 0.55 + r * Math.sin(th), Math.cos(th), Math.sin(th)];
};
// Bulges: a few waves across and round, turning with the loop a whole number of times.
const WAVES = [[1, 5, 4, 0.4, 0.8], [-2, 7, 6, 0.33, 2.1], [3, 9, 7, 0.22, 4.4], [-5, 13, 10, 0.13, 0.3], [7, 11, 9, 0.12, 5.2]];
const bulge = (u, t, f) => { let s = 0; for (const [a, b, turns, w, p] of WAVES) s += w * Math.sin(TAU * (a * u + b * t * 0.7 - turns * f) + p + 0.9 * Math.sin(TAU * (u * (a > 0 ? 2 : 1) + f) + p)); return 1 - Math.abs(s) ** 0.8 * 1.1; };
const P = new Float32Array(columns * around * frames * 3);
for (let f = 0; f < frames; f += 1) for (let k = 0; k < around; k += 1) for (let u = 0; u < columns; u += 1) {
  const [z, y, nz, ny] = path(k), t = k / (around - 1), high = 0.34 * smooth(0.05, 0.45, t) * bulge(u / columns, t, f / frames), o = 3 * ((f * around + k) * columns + u);
  P[o] = z + nz * high; P[o + 1] = y - 0.1 + ny * high; P[o + 2] = high;
}
const place = new Uint16Array(columns * around * frames * 4), light = new Uint8Array(columns * around * frames * 4);
const at = (f, k, u) => 3 * ((f * around + Math.min(around - 1, Math.max(0, k))) * columns + ((u + columns) % columns));
for (let f = 0; f < frames; f += 1) for (let k = 0; k < around; k += 1) for (let u = 0; u < columns; u += 1) {
  const o = at(f, k, u), q = (o / 3) * 4, xi = 1 + P[o] / reach, base = xi < 0 ? 1 : xi > 1 ? 0 : 1 - xi * xi, into = smooth(-0.2, 0.22, xi);
  place.set([half(0.2), half(xi), half((P[o + 1] / rise - base) * into - 0.06 * (1 - into)), half(1)], q);
  const l = at(f, k, u - 1), r = at(f, k, u + 1), d = at(f, k - 1, u), e = at(f, k + 1, u), ax = (2 * wide) / columns, ay = P[r + 1] - P[l + 1], az = P[r] - P[l], by = P[e + 1] - P[d + 1], bz = P[e] - P[d];
  let n = [-(ay * bz - az * by), ax * bz, -ax * by]; n[2] += n[1] * (xi > 0 && xi < 1 ? (-2 * xi * rise) / reach : 0); const len = Math.hypot(...n) || 1; n = n.map((v) => v / len);
  light.set([...n.map((v) => Math.round(127.5 + 127.5 * v)), Math.round(255 * Math.min(1, Math.max(0, 0.35 + 2.2 * P[o + 2])))], q);
}
writeFileSync(`${out}.bin`, Buffer.concat([Buffer.from(place.buffer), Buffer.from(light.buffer)]));
writeFileSync(`${out}.json`, `${JSON.stringify({ name: out.split('/').pop(), source: 'docs/research/foam-engine/slice/made-up.mjs', columns, around, frames, rate, wide, reach, rise, pace, runPerFrame: pace / rate }, null, 1)}\n`);
