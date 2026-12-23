// The grain of whitewater, baked: 64 x 64 x 64 points that join on every side, two bytes each.
// Red: light and dark at every doubling from 2 to 16 points alike (0.5 the mean, 3.2 standard deviations to each end).
// Green: 0.5 plain, down to 0 in a dark speck (about a quarter of it, 2 to 5 points wide), up to 1 in a glint (one in fifty).
// Each is a share of light, so the smaller copies the graphics card makes for far views hold the right mean.
// node grain.mjs <out.bin>
import { writeFileSync } from 'node:fs';
const N = 64, ALL = N ** 3;
let seed = 20261223;
const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const white = () => Float32Array.from({ length: ALL }, () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()));
const blur = (a, s) => {
  if (s < 0.3) return a;
  const r = Math.ceil(3 * s), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-0.5 * ((i - r) / s) ** 2)), sum = k.reduce((x, y) => x + y);
  for (const step of [1, N, N * N]) {
    const b = new Float32Array(ALL);
    for (let n = 0; n < ALL; n += 1) { const c = Math.floor(n / step) % N; let v = 0; for (let i = -r; i <= r; i += 1) v += k[i + r] * a[n + ((((c + i) % N) + N) % N - c) * step]; b[n] = v / sum; }
    a = b;
  }
  return a;
};
const even = (a) => { let m = 0, q = 0; for (const v of a) { m += v; q += v * v; } m /= ALL; const d = Math.sqrt(q / ALL - m * m); return a.map((v) => (v - m) / d); };
const band = (s) => { const a = white(), b = blur(a, s), c = blur(a, 2 * s); return even(b.map((v, n) => v - c[n])); };
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const bands = [0.5, 1, 2, 4].map(band), grain = even(bands[0].map((_, n) => bands.reduce((v, b) => v + b[n], 0)));
// Specks of three sizes, thicker in some places than in others; glints anywhere else.
const small = band(0.8), middle = band(1.3), large = band(2), where = even(blur(white(), 6)), shine = band(0.5);
const speck = even(small.map((v, n) => 0.6 * v + 0.7 * middle[n] + 0.6 * large[n]));
const out = new Uint8Array(2 * ALL); let dark = 0, light = 0;
for (let n = 0; n < ALL; n += 1) {
  const s = smooth(0.52, 0.84, speck[n] + 0.35 * where[n]), g = smooth(1.5, 2.2, shine[n]) * (1 - s);
  dark += s; light += g;
  out[2 * n] = Math.round(255 * Math.min(1, Math.max(0, 0.5 + grain[n] / 6.4)));
  out[2 * n + 1] = Math.round(127.5 * (1 - s + g));
}
writeFileSync(process.argv[2], out);
console.log(`specks ${(100 * dark / ALL).toFixed(1)} %, glints ${(100 * light / ALL).toFixed(1)} %, ${out.length} bytes`);
