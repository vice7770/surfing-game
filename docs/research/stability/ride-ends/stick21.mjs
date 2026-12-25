// stick21.mjs: on a board that slows after the turn, the stick left alone or thrown all the way back. Moments with the nose 60 or more, 3 to 6 m/s through the water; for each one left alone (0 for the next 0.35 s) the moments on OTHER rides of the same state with it all the way back.
import { open, SCALE } from './value21.mjs';
const d = open('all21'), F = Object.keys(SCALE), NF = F.length, S = d.col.stick, nc = d.nc, A = d.A;
const zero = [], back = [];
for (let i = 0; i < d.N - 8; i += 1) {
  if (!d.ok[i]) continue; const r = d.rides[d.ride[i]]; if (i + 7 >= r.start + r.n) continue; const n = A[i * nc + d.col.nose], u = A[i * nc + d.col.throughWater]; if (n < 60 || n > 110 || u < 3 || u > 6 || d.t[i] < 0.8) continue;
  if (d.left[i] === Infinity && r.watched - d.t[i] < 1.6) continue; if (d.left[i] <= 0) continue;
  let z = true, b = true; for (let k = 0; k <= 7; k += 1) { const s = A[(i + k) * nc + S]; if (s !== 0) z = false; if (s !== -1) b = false; }
  if (z) zero.push(i); else if (b) back.push(i);
}
console.log('moments left alone', zero.length, 'thrown back', back.length);
for (const z of ['M', 'B']) {
  const Z = zero.filter((i) => d.rides[d.ride[i]].z === z), Bk = back.filter((i) => d.rides[d.ride[i]].z === z); const W = new Map(); let used = 0; const res = { a: [0, 0, 0, 0], n: 0 };
  const seen = new Map();
  for (const i of Z) {
    const r = d.rides[d.ride[i]]; const c = seen.get(d.ride[i]) ?? 0; if (c >= 3) continue; let best = [];
    for (const j of Bk) { let s = 0; for (let f = 0; f < NF; f += 1) { const e = d.X[i * NF + f] - d.X[j * NF + f]; s += e * e; if (s > 0.75 * 0.75 * NF) break; } if (s <= 0.75 * 0.75 * NF) best.push(j); }
    if (best.length < 5) continue; seen.set(d.ride[i], c + 1); used += 1;
    const up = (k, h) => d.left[k] >= h ? 1 : 0, m = [1, 1.5].map((h) => best.reduce((a, j) => a + up(j, h), 0) / best.length);
    const w = W.get(r.wv) ?? [0, 0, 0, 0, 0]; w[0] += 1; w[1] += up(i, 1); w[2] += m[0]; w[3] += up(i, 1.5); w[4] += m[1]; W.set(r.wv, w);
  }
  let n = 0, a = [0, 0, 0, 0], pos = 0, neg = 0; for (const w of W.values()) { n += w[0]; for (let k = 0; k < 4; k += 1) a[k] += w[k + 1]; const e = (w[1] + w[3] - w[2] - w[4]) / w[0]; if (e > 0.02) pos += 1; else if (e < -0.02) neg += 1; }
  console.log(z, 'compared', used, 'moments on', W.size, 'waves: up 1 s later, left alone', (a[0] / n).toFixed(2), 'thrown back', (a[1] / n).toFixed(2), '| 1.5 s later', (a[2] / n).toFixed(2), (a[3] / n).toFixed(2), '| waves for leaving alone', pos, 'for throwing back', neg);
}
