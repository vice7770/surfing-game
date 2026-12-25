// value21.mjs: "is there still a way out?" For a moment of a ride: on how many of the OTHER waves of that size was there a stored surfer in about the same state, and on how many of those was at least one of them still up HOLD seconds later, whatever the hands did.
// About the same state: every one of the numbers below within twice its scale, and the root of their mean square difference in scales at most R.
import { readFileSync, writeFileSync } from 'node:fs';
export const HOLD = Number(process.env.HOLD ?? 2);
export const SCALE = { throughWater: 0.7, own: 1.5, ownCrest: 0.6, slopeBeach: 4, nose: 20, lean: 6, rate: 30, load: 0.25, pitch: 7, white: 0.5, high: 0.08 };
const F = Object.keys(SCALE), NF = F.length;
export function open(base) {
  const meta = JSON.parse(readFileSync(base + '.json', 'utf8')), buf = readFileSync(base + '.f32'), A = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4);
  const nc = meta.cols.length, col = Object.fromEntries(meta.cols.map((c, i) => [c, i])), N = A.length / nc;
  const X = new Float32Array(N * NF), ride = new Int32Array(N), ok = new Uint8Array(N), t = new Float32Array(N), left = new Float32Array(N);
  const rides = meta.rides.map(([fo, z, sea, wave, hand, start, n, T, watched, lost]) => ({ fo, z, sea, wave, hand, start, n, T, watched, lost, wv: z === 'B' ? sea * 100 + wave : 10000 + sea * 100 + wave }));
  rides.forEach((r, k) => {
    for (let i = r.start; i < r.start + r.n; i += 1) {
      const a = (name) => A[i * nc + col[name]], b = Math.max(r.start, i - 2), dt = a('tS') - A[b * nc + col.tS];
      ride[i] = k; t[i] = a('tS'); left[i] = r.T === null ? Infinity : r.T - t[i];
      let good = 1;
      F.forEach((f, j) => {
        let v = f === 'rate' ? (dt > 0 ? (a('lean') - A[b * nc + col.lean]) / dt : 0) : a(f);
        if (v <= -990) good = 0; if (f === 'white') v = Math.min(v, 1); if (f === 'rate') v = Math.max(-150, Math.min(150, v));
        X[i * NF + j] = v / SCALE[f];
      });
      ok[i] = good;
    }
  });
  return { meta, A, nc, col, N, X, ride, ok, t, left, rides };
}
/** Files the moments (every second row) into boxes by speed, place and lean. */
export function index(d, use = () => true) {
  const box = new Map(), key = (z, a, b, c) => `${z}|${a}|${b}|${c}`;
  for (let i = 0; i < d.N; i += 1) {
    if (!d.ok[i]) continue; const r = d.rides[d.ride[i]]; if (!use(r)) continue;
    if ((i - r.start) % 2) continue;
    if (d.left[i] === Infinity && r.watched - d.t[i] < HOLD) continue;                 // not watched long enough to say
    if (d.left[i] <= 0) continue;
    const k = key(r.z, Math.round(d.X[i * NF]), Math.round(d.X[i * NF + 1]), Math.round(d.X[i * NF + 5]));
    let b = box.get(k); if (!b) box.set(k, (b = [])); b.push(i);
  }
  for (const [k, b] of box) box.set(k, Int32Array.from(b));
  return { box, key };
}
export function ask(d, ix, i, R) {
  const r = d.rides[d.ride[i]], X = d.X, q = i * NF, a = Math.round(X[q]), b = Math.round(X[q + 1]), c = Math.round(X[q + 5]), lim = R * R * NF, W = new Map();
  for (let da = -2; da <= 2; da += 1) for (let db = -2; db <= 2; db += 1) for (let dc = -2; dc <= 2; dc += 1) {
    const L = ix.box.get(ix.key(r.z, a + da, b + db, c + dc)); if (!L) continue;
    for (let k = 0; k < L.length; k += 1) {
      const j = L[k]; let s = 0; const o = j * NF; let far = false;
      for (let f = 0; f < NF; f += 1) { const e = X[q + f] - X[o + f]; if (e > 2 || e < -2) { far = true; break; } s += e * e; if (s > lim) { far = true; break; } }
      if (far) continue;
      const wv = d.rides[d.ride[j]].wv; if (wv === r.wv) continue;
      let w = W.get(wv); if (!w) W.set(wv, (w = [0, 0])); w[0] += 1; if (d.left[j] >= HOLD) w[1] += 1;
    }
  }
  let nW = 0, any = 0, mean = 0; for (const [n, up] of W.values()) { nW += 1; if (up) any += 1; mean += up / n; }
  return [nW, any, nW ? mean / nW : NaN];
}
