// The last step for a baked head that rolls: its toe is evened and its shade is kept to long hollows (order 3a).
//
//   node settle.mjs <in.bin> <head.json> <out.bin> [toe=0|1] [shade=0|1]
//
// Toe: how far ahead a column reaches jumps by a third of the reach from one column to the next, and drawn on a foot of 5 m that
// is a straight cut of a metre and more. Here it may change by `ALONG` a metre of crest and `RUN` a metre of run, no more (neighbours on the crest stand up to 4 m of run apart in the turn);
// the front goes along, the back stays. A shape that plays once (a landing, a splash) lives by its reach: toe=0 for those.
// Shade: in white water it lies in long hollows under the leading edge, and a pit drawn dark is a round hole. So a pit keeps `PIT`
// of its shade, and under the lip lies a soft band about `HIGH` m high, as dark (at most `MOST`) and as high as the front is hollow over `LONG` m
// of crest: where it isn't hollow there is none.
import { readFileSync, writeFileSync } from 'node:fs';

const ALONG = 0.022, RUN = 0.018, LONG = 0.5, HIGH = 0.3, PIT = 0.36, MOST = 0.55;
const [,, from, head, to, ...rest] = process.argv;
const set = Object.fromEntries(rest.map((v) => v.split('=')));
const { columns: C, around: R, frames: F, wide, runPerFrame, rise } = JSON.parse(readFileSync(head, 'utf8'));
const data = new Uint8Array(readFileSync(from)), n = C * R * F;
const half = new Uint16Array(data.buffer, 0, n * 4), light = data.subarray(n * 8);
const real = (h) => { const e = (h >> 10) & 31, m = h & 1023; return (h & 0x8000 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : (2 ** -14 * m) / 1024); };
const packed = (v) => {
  const a = Math.abs(v), s = v < 0 ? 0x8000 : 0;
  if (a < 2 ** -14) return s | Math.round(a * 2 ** 24);
  const e = Math.floor(Math.log2(a));
  return s + ((e + 15) << 10) + Math.round((a / 2 ** e - 1) * 1024);
};
const at = (c, r, f) => (((f % F) + F) % F) * R * C + r * C + (((c % C) + C) % C);
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const dx = wide / C;

if (set.toe !== '0') {
  const toe = new Float64Array(C * F).fill(-1);
  for (let f = 0; f < F; f += 1) for (let r = 0; r < R; r += 1) for (let c = 0; c < C; c += 1) toe[f * C + c] = Math.max(toe[f * C + c], real(half[4 * at(c, r, f) + 1]));
  // Half way between the lowest even line over it and the highest under it: as much of its own way as the slope allows.
  const line = (sign) => {
    const v = toe.map((t) => sign * t);
    for (let again = 0; again < 3; again += 1) for (const step of [1, -1]) for (let k = 0; k < C * F; k += 1) {
      const m = step > 0 ? k : C * F - 1 - k, f = Math.floor(m / C), c = m % C;
      v[m] = Math.min(v[m], v[f * C + ((c - step + C) % C)] + ALONG * dx, v[((f - step + F) % F) * C + c] + RUN * runPerFrame);
    }
    return v;
  };
  const low = line(1), high = line(-1);
  let most = 0;
  for (let f = 0; f < F; f += 1) for (let c = 0; c < C; c += 1) {
    const m = f * C + c, off = (low[m] - high[m]) / 2 - toe[m];
    most = Math.max(most, Math.abs(off));
    for (let r = 0; r < R; r += 1) { const k = 4 * at(c, r, f) + 1, y = real(half[k]); half[k] = packed(y + off * smooth(0.3, Math.min(0.9, toe[m]), y)); }
  }
  const range = (v) => `${Math.min(...v).toFixed(2)} to ${Math.max(...v).toFixed(2)}`;
  console.log('toe', range(toe), 'becomes', range(toe.map((_, m) => (low[m] - high[m]) / 2)), 'moved at most', most.toFixed(2));
}

if (set.shade !== '0') {
  const way = new Float64Array(R), deep = new Float64Array(C), even = new Float64Array(C), lip = new Float64Array(C), line = new Float64Array(C);
  const along = Array.from({ length: 2 * Math.round((2.5 * LONG) / dx) + 1 }, (_, k, w = (k - Math.round((2.5 * LONG) / dx)) * dx) => Math.exp(-0.5 * (w / LONG) ** 2));
  const total = along.reduce((a, b) => a + b, 0), mid = along.length >> 1;
  const spread = (a, b) => { for (let c = 0; c < C; c += 1) b[c] = along.reduce((sum, w, k) => sum + w * a[(((c + k - mid) % C) + C) % C], 0) / total; };
  // It breaks off here and there: smooth chance over 1.5 m of crest and 15 frames, that joins on both sides.
  const mix = (a, b, t) => a + (b - a) * t;
  const chance = (i, k) => { const v = Math.sin((((i % 4) + 4) % 4) * 127.1 + (((k % 6) + 6) % 6) * 311.7 + 5.3) * 43758.5453; return v - Math.floor(v); };
  const broken = (x, f) => { const u = (x * 4) / wide, v = (f * 6) / F, i = Math.floor(u), k = Math.floor(v), a = smooth(0, 1, u - i), b = smooth(0, 1, v - k); return mix(mix(chance(i, k), chance(i + 1, k), a), mix(chance(i, k + 1), chance(i + 1, k + 1), a), b); };
  let was = 0, is = 0;
  // How far round the section a point lies, as it is drawn (a foot of 5 m, a head of 1.1 m).
  const round = (c, f) => { for (let r = 1; r < R; r += 1) { const a = 4 * at(c, r, f), b = 4 * at(c, r - 1, f); way[r] = way[r - 1] + Math.hypot(5 * (real(half[a + 1]) - real(half[b + 1])), 1.1 * (real(half[a + 2]) - real(half[b + 2]))); } };
  for (let f = 0; f < F; f += 1) {
    for (let c = 0; c < C; c += 1) {
      round(c, f);
      let ahead = -1, sum = 0;
      for (let r = 1; r < R; r += 1) {
        const k = 4 * at(c, r, f), y = real(half[k + 1]);
        if (y > ahead && real(half[k + 2]) > 0.12) { ahead = y; lip[c] = way[r]; }
        if (real(half[k + 2]) > 0 && y > 0.4) sum += (1 - light[k + 3] / 255) * (way[r] - way[r - 1]);
      }
      deep[c] = sum;
    }
    spread(deep, even);
    spread(lip, line);
    for (let c = 0; c < C; c += 1) {
      round(c, f);
      const strong = MOST * smooth(0.12, 0.42, even[c]) * mix(0.3, 1, smooth(0.25, 0.6, broken(c * dx, f))), high = HIGH * (0.45 + 1.1 * (strong / MOST));
      for (let r = 0; r < R; r += 1) {
        const k = 4 * at(c, r, f) + 3, dark = 1 - light[k] / 255, under = way[r] - 0.5 * (lip[c] + line[c]);
        const band = smooth(-0.04, 0.12, under) * (1 - smooth(0.5 * high, 1.3 * high, under));
        const d = Math.min(Math.max(PIT * dark, strong * band), 0.6);
        was += dark > 0.4; is += d > 0.4;
        light[k] = Math.round(255 * (1 - d));
      }
    }
  }
  console.log('dark points', ((100 * was) / n).toFixed(1), '% becomes', ((100 * is) / n).toFixed(1), '%');
}
writeFileSync(to, data);
