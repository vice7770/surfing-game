/**
 * Reads what `record.ts` wrote and follows each caught wave from 2 s before its catch to 13 s after it: the crest's line, the steepest place of the front in every
 * column, where it is white, for the solver's own water and for the water as it is drawn and felt (the steep wall put on by the game's own map).
 *
 *   env IN=<path> OUT=<path> [SHOTS=<wave:seconds after the catch,...>] node look.mjs
 *
 * OUT.json: the waves, a frame a tenth of a second. OUT.shots.bin / OUT.shots.json: the drawn water at the named moments, x every metre, z every half metre (Float32), with and without the wall.
 */
import { closeSync, openSync, readFileSync, readSync, writeFileSync } from 'node:fs';
import { STEEP_FLOATS, SteepMap, SteepStack, type SteepSpot } from '../../../../src/wave/steepMap';

type Any = any;
const E = process.env, IN = E.IN!, OUT = E.OUT!;
const head: Any = JSON.parse(readFileSync(`${IN}.json`, 'utf8'));
const { x0, z0, w, d, bytes, lanesAt, times, still } = head;
const fd = openSync(`${IN}.bin`, 'r'), buf = Buffer.alloc(bytes);
const H = new Int16Array(buf.buffer, buf.byteOffset, w * d), B = new Uint8Array(buf.buffer, buf.byteOffset + w * d * 2, w * d);
const lanes = new Float32Array(STEEP_FLOATS), map = new SteepMap(lanes), stack = new SteepStack(), spot: SteepSpot = { z: 0, y: 0 };
const load = (n: number) => { readSync(fd, buf, 0, bytes, n * bytes); Buffer.from(lanes.buffer).set(buf.subarray(lanesAt, lanesAt + STEEP_FLOATS * 4)); };
const at = (i: number, k: number) => H[Math.min(d - 1, Math.max(0, k)) * w + i] * 1e-4;
/** The sea's height in column i at z, the drawn water's own curve through its nodes. */
const eta = (i: number, z: number) => {
  const g = z - z0, k = Math.floor(g), t = g - k, a = at(i, k - 1), b = at(i, k), c = at(i, k + 1), e = at(i, k + 2);
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a)));
};
const r = (v: number, n = 2) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);
const FROM = 2, TO = 13, FINE = 0.25;
/** One column's front, from `back` m behind the crest to `reach` m ahead: the crest as drawn, the steepest place and its height, the foot. */
function front(i: number, zc: number, wall: boolean): { z: number; y: number; angle: number; low: number; half: number; foot: number } {
  const x = x0 + i, n = Math.round(24 / FINE), n0 = Math.round(-4 / FINE);
  const waves = wall ? stack.at(map, x) : 0;
  let z = 0, y = -9, angle = 0, pz = NaN, py = NaN, low = 9;
  const pz_: number[] = [], py_: number[] = [];
  for (let k = n0; k <= n; k += 1) {
    const own = zc + k * FINE, sea = eta(i, own);
    let qz = own, qy = sea;
    if (waves) { stack.put(own, sea, spot); qz = spot.z; qy = spot.y; }
    if (qy > y && k * FINE < 5) { y = qy; z = qz; low = 9; angle = 0; pz_.length = py_.length = 0; }
    pz_.push(qz); py_.push(qy);
    if (pz === pz && qz > z) {
      const slope = Math.atan2(py - qy, Math.max(1e-4, qz - pz)) * 180 / Math.PI;
      if (slope > angle && qz - z < 14) angle = slope;
    }
    if (qy < low && qz > z && qz - z < 16) low = qy;
    pz = qz; py = qy;
  }
  /** Where the front first falls to a share of its height, z: the wave's half height, and its foot (a tenth). */
  const falls = (share: number) => {
    const level = low + share * (y - low);
    for (let k = 1; k < py_.length; k += 1) if (py_[k] <= level) return pz_[k - 1] + (pz_[k] - pz_[k - 1]) * (py_[k - 1] - level) / Math.max(1e-6, py_[k - 1] - py_[k]);
    return NaN;
  };
  return { z, y, angle, low, half: falls(0.5), foot: falls(0.1) };
}
const waves = head.surfers.filter((q: Any) => q.hand === 'swim' && q.pop !== null);
const out: Any = { swell: head.swell, seed: head.seed, parts: head.parts, start: head.start, x0, w, waves: [] };
const wanted = (E.SHOTS ?? '').split(',').filter(Boolean).map((v) => v.split(':').map(Number));
const shots: Any[] = [], shotData: Float32Array[] = [];
for (const q of waves) {
  const t0 = q.pop, frames: Any[] = [];
  const base = times.findIndex((t: number) => t >= t0 - 1e-6);
  const follow = (n: number, before: Float64Array | null, dt: number): Float64Array => {
    load(n);
    const crest = new Float64Array(w).fill(NaN);
    const pick = (i: number, z: number, half: number): number => {
      let best = -9, bz = z;
      for (let k = Math.max(1, Math.ceil(z - half - z0)); k <= Math.min(d - 2, Math.floor(z + half - z0)); k += 1) {
        const v = at(i, k);
        if (v > best) { best = v; bz = z0 + k; }
      }
      const k = bz - z0, a = at(i, k - 1), b = at(i, k), c = at(i, k + 1), den = a - 2 * b + c;
      return bz + (den < -1e-6 ? Math.max(-0.5, Math.min(0.5, 0.5 * (a - c) / den)) : 0);
    };
    if (!before) {
      const row = q.rows.reduce((a: Any, b: Any) => (Math.abs(b[0] - times[n]) < Math.abs(a[0] - times[n]) ? b : a)), i0 = Math.round(row[2] - x0);
      crest[i0] = pick(i0, row[4] - 8, 10);
      for (let i = i0 + 1; i < w; i += 1) crest[i] = pick(i, crest[i - 1], 2);
      for (let i = i0 - 1; i >= 0; i -= 1) crest[i] = pick(i, crest[i + 1], 2);
      return crest;
    }
    for (let i = 0; i < w; i += 1) crest[i] = pick(i, before[i] + 6.5 * dt, 1.4);
    // One column that has gone to another crest comes back to its neighbours' line.
    for (let pass = 0; pass < 2; pass += 1) for (let i = 2; i < w - 2; i += 1) {
      const m = [crest[i - 2], crest[i - 1], crest[i], crest[i + 1], crest[i + 2]].sort((a, b) => a - b)[2];
      if (Math.abs(crest[i] - m) > 1.5) crest[i] = pick(i, m, 1);
    }
    return crest;
  };
  const lines = new Map<number, Float64Array>();
  let line = follow(base, null, 0);
  lines.set(base, line);
  const nTo = Math.min(times.length - 1, base + TO * 10), nFrom = Math.max(0, base - FROM * 10);
  for (let n = base + 1, l = line; n <= nTo; n += 1) { l = follow(n, l, times[n] - times[n - 1]); lines.set(n, l); }
  for (let n = base - 1, l = line; n >= nFrom; n -= 1) { l = follow(n, l, times[n] - times[n + 1]); lines.set(n, l); }
  for (let n = nFrom; n <= nTo; n += 1) {
    load(n);
    const l = lines.get(n)!, f: Any = { t: r(times[n] - t0, 2), z: [], y: [], low: [], a: [], ad: [], zd: [], m: [], md: [], f: [], fd: [], g: [], white: [] };
    for (let i = 0; i < w; i += 1) {
      const own = front(i, l[i], false);
      f.z.push(r(l[i])); f.y.push(r(own.y)); f.low.push(r(own.low)); f.a.push(r(own.angle, 1)); f.m.push(r(own.half)); f.f.push(r(own.foot));
      const waves = stack.at(map, x0 + i);
      let share = 0;
      for (let k = 0; k < waves; k += 1) if (Math.abs(stack.lanes[k].zc - l[i]) < 6) share = Math.max(share, stack.lanes[k].g);
      f.g.push(r(share));
      const wall = share > 0 ? front(i, l[i], true) : own;
      f.ad.push(r(wall.angle, 1)); f.zd.push(r(wall.z)); f.md.push(r(wall.half)); f.fd.push(r(wall.foot));
      let most = 0;
      for (let k = -3; k <= 8; k += 1) most = Math.max(most, B[Math.min(d - 1, Math.max(0, Math.round(l[i] - z0) + k)) * w + i]);
      f.white.push(most > 37 ? 1 : 0);
    }
    frames.push(f);
    for (const [wave, after] of wanted) if (wave === q.wave && Math.abs(times[n] - t0 - after) < 0.05 && !shots.some((s) => s.wave === wave && s.after === after)) {
      const rows = (d - 1) * 2 + 1, plain = new Float32Array(rows * w), drawn = new Float32Array(rows * w), white = new Float32Array(rows * w);
      for (let i = 0; i < w; i += 1) {
        for (let k = 0; k < rows; k += 1) { plain[k * w + i] = eta(i, z0 + k / 2); white[k * w + i] = B[Math.min(d - 1, Math.round(k / 2)) * w + i] / 250; }
        const waves = stack.at(map, x0 + i);
        if (!waves) { for (let k = 0; k < rows; k += 1) drawn[k * w + i] = plain[k * w + i]; continue; }
        let pz = -Infinity, py = 0, k = 0;
        for (let own = z0; own <= z0 + d - 1 && k < rows; own += 0.1) {
          stack.put(own, eta(i, own), spot);
          while (k < rows && z0 + k / 2 <= spot.z) { const f = pz === -Infinity ? 1 : (z0 + k / 2 - pz) / Math.max(1e-6, spot.z - pz); drawn[k * w + i] = py + (spot.y - py) * f; k += 1; }
          pz = spot.z; py = spot.y;
        }
      }
      shots.push({ wave, after, time: times[n], rows });
      shotData.push(plain, drawn, white);
    }
  }
  const surfers = head.surfers.filter((p: Any) => p.wave === q.wave).map((p: Any) => ({ ...p, rows: p.rows.map((row: Any) => [r(row[0] - t0, 2), ...row.slice(1)]) }));
  out.waves.push({ wave: q.wave, catch: t0, frames, surfers });
}
closeSync(fd);
writeFileSync(`${OUT}.json`, JSON.stringify(out));
if (shots.length) {
  writeFileSync(`${OUT}.shots.json`, JSON.stringify({ x0, z0, w, still: undefined, shots }));
  writeFileSync(`${OUT}.shots.bin`, Buffer.concat(shotData.map((a) => Buffer.from(a.buffer))));
}
void still;
console.log(`${IN}: ${out.waves.length} waves caught of ${head.surfers.filter((q: Any) => q.hand === 'swim').length}`);
