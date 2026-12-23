// The wall's water worked out from the wall's motion alone. A bit of water on a free surface feels only gravity along the surface and goes where the surface goes square to it: a bead on a smooth moving wall. It starts at rest with the sea ahead of the foot,
// the recorded wall runs under it, and we read how fast it goes through the crest, seen from the crest, beside what the wall's own water law says there.
//   node bead.mjs <steepWave.mjs> <file.wave.gz>
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [, , module, file] = process.argv, { SteepWave } = await import(module), bytes = gunzipSync(readFileSync(file)), wave = new SteepWave(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)), G = 9.81;
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; }, f = (a, d = 1) => (a.length ? `${q(a, 0.5).toFixed(d)} (${q(a, 0.1).toFixed(d)} to ${q(a, 0.9).toFixed(d)})` : '-');
const e = 0.01, tau = 0.002;
const surf = (x, z, t) => { wave.seek(t); return wave.surfaceAt(x, z); };
const got = {};
for (const dt of [0.002, 0.001]) for (let t0 = wave.from + 1; t0 < wave.to - 2; t0 += dt === 0.002 ? 0.25 : 1) for (const s0 of [4, 6, 8]) {
  // A bit of water one metre ahead of the foot, that far from the white now; the white comes on while the wall runs under it.
  wave.seek(t0); let x = wave.front + wave.way * s0; const foot = wave.footAt(x); if (!Number.isFinite(foot)) continue;
  let z = foot + 0.6, y = wave.surfaceAt(x, z); const o = {}; wave.sampleAt(x, y - 0.03, z, o); let v = [o.flowX, o.flowY, o.flowZ], t = t0, done = false, halfway;
  for (let n = 0; n < 1.6 / dt && !done; n += 1) {
    v[1] -= G * dt; x += v[0] * dt; z += v[2] * dt; t += dt; if (t > wave.to - 0.3) break;
    const h = surf(x, z, t), hx = (surf(x + e, z, t) - surf(x - e, z, t)) / (2 * e), hz = (surf(x, z + e, t) - surf(x, z - e, t)) / (2 * e), ht = (surf(x, z, t + tau) - surf(x, z, t - tau)) / (2 * tau), size = Math.hypot(1, hx, hz), N = [-hx / size, 1 / size, -hz / size], miss = ht / size - (v[0] * N[0] + v[1] * N[1] + v[2] * N[2]);
    v = v.map((a, i) => a + miss * N[i]); y = h;
    wave.seek(t); const crest = wave.crestAt(x), high = wave.highAt(x), share = wave.shareAt(x), s = wave.way * (x - wave.front); if (!Number.isFinite(crest) || !Number.isFinite(high)) break;
    const top = wave.surfaceAt(x, crest), up = (y - top + high) / high;
    if (up > 0.5 && halfway === undefined) { wave.seek(t - 0.05); const a = wave.crestAt(x); wave.seek(t + 0.05); const b = wave.crestAt(x); halfway = Math.hypot(v[2] - (b - a) / 0.1, v[1]); }
    if (z <= crest + 0.03) {
      wave.seek(t - 0.05); const a = wave.crestAt(x); wave.seek(t + 0.05); const b = wave.crestAt(x), c = (b - a) / 0.1; wave.seek(t); const w = {}; wave.sampleAt(x, wave.surfaceAt(x, crest) - 0.03, crest, w);
      if (share >= 0.9 && s > 0.5) { const k = (got[`${dt * 1000} ms, ${s < 3 ? '0.5 to 3' : '3 to 5'} m`] ??= { bead: [], law: [], c: [], high: [], z: [], up: [], half: [], map: [] }); k.bead.push(Math.hypot(v[2] - c, v[1])); k.law.push(Math.hypot(w.flowZ - c, w.flowY)); k.c.push(c); k.high.push(high); k.z.push(v[2]); k.up.push(v[1]); k.half.push(halfway); k.map.push(wave.pace); }
      done = true;
    }
  }
}
console.log(file.split('/').pop());
for (const [n, k] of Object.entries(got)) console.log(`step ${n} from the white, ${k.bead.length} bits of water: crest runs ${f(k.c)}, height ${f(k.high, 2)} | through the crest by the wall's own motion ${f(k.bead)} (${f(k.z)} toward the beach, ${f(k.up)} up); by the wall's law ${f(k.law)}; half way up by its motion ${f(k.half)}`);
