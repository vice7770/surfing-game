// base-small.mjs <all21 without ending> <out without ending>: order 21's stored moments (`ride-ends/base21.py`, all21.f32/.json) in a small form for the search (`wayout.ts`): every fifth of a second, one file a size of waves.
// A moment is kept if the ride was watched for two seconds after it or ended sooner. File: the number of moments (u32), then their states (i16, in 1/200 of the scale below), the wave (u16) and whether the surfer was still up two seconds later (u8).
import { readFileSync, writeFileSync } from 'node:fs';
const [from, to] = process.argv.slice(2), HOLD = 2;
const SCALE = { throughWater: 0.7, own: 1.5, ownCrest: 0.6, slopeBeach: 4, nose: 20, lean: 6, rate: 30, load: 0.25, pitch: 7, white: 0.5, high: 0.08 }, F = Object.keys(SCALE);
const meta = JSON.parse(readFileSync(`${from}.json`, 'utf8')), buf = readFileSync(`${from}.f32`), A = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4), nc = meta.cols.length, col = Object.fromEntries(meta.cols.map((c, i) => [c, i]));
for (const size of ['B', 'M']) {
  const X = [], W = [], U = [], waves = new Set();
  for (const [, z, sea, wave, , start, n, T, watched] of meta.rides) {
    if (z !== size) continue;
    for (let i = start; i < start + n; i += 4) {
      const a = (name) => A[i * nc + col[name]], b = Math.max(start, i - 2), t = a('tS'), dt = t - A[b * nc + col.tS], left = T === null ? Infinity : T - t;
      if (left <= 0 || (left === Infinity && watched - t < HOLD)) continue;
      const v = F.map((f) => (f === 'rate' ? Math.max(-150, Math.min(150, dt > 0 ? (a('lean') - A[b * nc + col.lean]) / dt : 0)) : f === 'white' ? Math.min(1, a('white')) : a(f)));
      if (v.some((x) => x <= -990)) continue;
      X.push(...v.map((x, j) => Math.max(-32767, Math.min(32767, Math.round((200 * x) / SCALE[F[j]]))))); W.push(sea * 100 + wave); U.push(left >= HOLD ? 1 : 0); waves.add(sea * 100 + wave);
    }
  }
  const N = W.length, out = Buffer.alloc(4 + N * (2 * F.length + 3)); out.writeUInt32LE(N, 0);
  X.forEach((x, i) => out.writeInt16LE(x, 4 + 2 * i)); W.forEach((x, i) => out.writeUInt16LE(x, 4 + 2 * F.length * N + 2 * i)); U.forEach((x, i) => out.writeUInt8(x, 4 + (2 * F.length + 2) * N + i));
  writeFileSync(`${to}-${size}.bin`, out); console.log(size, N, 'moments on', waves.size, 'waves,', (out.length / 1e6).toFixed(1), 'MB; still up two seconds later:', (U.reduce((a, b) => a + b, 0) / N).toFixed(2));
}
