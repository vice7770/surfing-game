// How late a hand follows its forearm in a swing, straight from the marks as read (no fit, no smoothing): the direction elbow-wrist and
// wrist-finger tips in the picture. A swing: the forearm turns one way by 40 degrees or more over pictures in a row with the three marks seen.
// `later`: the hand's half-way time minus the forearm's, s; the error from shaking the marks by the reader's own error (1.3% of the height).
//   node docs/research/new-rider/human-movement/tools/pose-hand-lag.mjs <fit.json> ...
import { readFileSync } from 'node:fs';
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const unwrap = (a) => { for (let i = 1; i < a.length; i += 1) a[i] += 360 * Math.round((a[i - 1] - a[i]) / 360); return a; };
const way = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const half = (a, t) => { const m = (a[0] + a.at(-1)) / 2; for (let i = 1; i < a.length; i += 1) if ((a[i - 1] - m) * (a[i] - m) <= 0 && a[i] !== a[i - 1]) return t[i - 1] + ((m - a[i - 1]) / (a[i] - a[i - 1])) * (t[i] - t[i - 1]); return NaN; };
for (const file of process.argv.slice(2)) {
  const f = JSON.parse(readFileSync(file, 'utf8'));
  for (const s of ['F', 'R']) {
    const runs = [[]];
    f.pics.forEach((p) => { const m = ['elbow', 'wrist', 'fingers'].map((k) => p.p[k + s]); if (m.every(Boolean) && Math.hypot(m[1][0] - m[0][0], m[1][1] - m[0][1]) > 0.045 * f.size) runs.at(-1).push({ t: p.t, m }); else if (runs.at(-1).length) runs.push([]); });
    for (const run of runs.filter((r) => r.length >= 4)) {
      const fore = unwrap(run.map((r) => way(r.m[0], r.m[1])));
      // The largest one-way swing of the run.
      let best = [0, 0, 0];
      for (let a = 0; a < run.length; a += 1) for (let b = a + 2; b < run.length; b += 1) { const d = fore[b] - fore[a]; let ok = true; for (let i = a + 1; i <= b; i += 1) if ((fore[i] - fore[i - 1]) * Math.sign(d) < -4) ok = false; if (ok && Math.abs(d) > Math.abs(best[0])) best = [d, a, b]; }
      const [d, a, b] = best; if (Math.abs(d) < 40) continue;
      const part = run.slice(Math.max(0, a - 1), b + 2), t = part.map((r) => r.t), all = [];
      const one = (e) => { const m = part.map((r) => r.m.map((q) => [q[0] + e * gauss(), q[1] + e * gauss()])); const A = unwrap(m.map((q) => way(q[0], q[1]))), B = unwrap(m.map((q) => way(q[1], q[2]))); return { later: half(B, t) - half(A, t), hand: B.at(-1) - B[0] }; };
      const plain = one(0);
      for (let i = 0; i < 400; i += 1) { const q = one(0.013 * f.size).later; if (Number.isFinite(q)) all.push(q); }
      all.sort((x, y) => x - y);
      const gap = (t.at(-1) - t[0]) / (t.length - 1);
      console.log(`${f.clip} ${s === 'F' ? 'front' : 'rear '} ${run[a].t.toFixed(2)}-${run[b].t.toFixed(2)}: forearm ${d.toFixed(0)}, hand ${plain.hand.toFixed(0)}; later ${plain.later.toFixed(3)} (middle two thirds ${all[Math.floor(all.length * 0.16)].toFixed(3)} to ${all[Math.floor(all.length * 0.84)].toFixed(3)}), pictures ${gap.toFixed(3)} apart, ${part.length}`);
    }
  }
}
