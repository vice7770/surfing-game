// W5: the front face near the crest in our own Basilisk 2D cases (public/barrels/*.bin, read-only): per frame before the
// face goes vertical, the steepest front slope and the slope by metres ahead of the crest (h0 from H_I's metres).
import { readFileSync } from 'node:fs';
const [file, metresH] = [process.argv[2], Number(process.argv[3])];
const bytes = readFileSync(file);
const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const len = view.getUint32(4, true);
const meta = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + len)));
const start = 8 + Math.ceil(len / 4) * 4;
const fl = new Float32Array(bytes.slice(start).buffer);
const P = 128, F = 2 * P;
const count = Math.floor(fl.length / (F + 2));
const h0 = metresH / meta.breakerHeight;
console.log(`${meta.id} slope 1:${(1 / meta.slope).toFixed(1)} H_I ${meta.breakerHeight} h0 (from ${metresH} m) ${h0.toFixed(2)} m, frames ${count}, tauStep ${meta.tauStep}, tauStart ${meta.tauStart}, touchdown ${meta.touchdown}`);
const T = Math.sqrt(h0 / 9.81);
const bins = [[0, 0.5], [0.5, 1], [1, 2], [2, 4], [4, 6], [6, 9]];
for (let f = 0; f < count; f += 1) {
  const o = f * F;
  const xs = [], ys = [];
  for (let i = 0; i < P; i += 1) { xs.push(fl[o + 2 * i] * h0); ys.push(fl[o + 2 * i + 1] * h0); }
  // Single-valued front only: stop where x stops increasing (an overturn).
  let crest = 0; for (let i = 0; i < P; i += 1) if (ys[i] > ys[crest]) crest = i;
  let monotone = true; for (let i = crest + 1; i < P; i += 1) if (xs[i] <= xs[i - 1]) { monotone = false; break; }
  const seg = [];
  for (let i = crest; i < P - 1; i += 1) { const dx = xs[i + 1] - xs[i]; if (!(dx > 1e-6)) break; seg.push({ s: (xs[i] + xs[i + 1]) / 2 - xs[crest], a: Math.atan2(ys[i] - ys[i + 1], dx) * 180 / Math.PI, y: ys[i] }); }
  if (!seg.length) continue;
  const max = seg.reduce((m, p) => (p.a > m.a ? p : m), seg[0]);
  const trough = Math.min(...ys.slice(crest));
  const H = ys[crest] - trough;
  const tau = meta.tauStart + f * meta.tauStep;
  const tb = (meta.touchdown - tau) * T;
  if (f % 4 !== 0 && !(max.a > 60)) continue;
  const row = bins.map(([lo, hi]) => { const g = seg.filter((p) => p.s >= lo && p.s < hi); return g.length ? (g.reduce((t, p) => t + p.a, 0) / g.length).toFixed(1) : '  - '; });
  console.log(`f${String(f).padStart(3)} ${tb.toFixed(2)} s before touchdown, H ${H.toFixed(2)} m, front single-valued ${monotone ? 'y' : 'n'}, steepest ${max.a.toFixed(1)}° at ${max.s.toFixed(2)} m (${((max.y - trough) / H).toFixed(2)} of H); mean slope by m ahead [0-.5,.5-1,1-2,2-4,4-6,6-9]: ${row.join(' / ')}`);
  if (max.a > 85) break;
}
