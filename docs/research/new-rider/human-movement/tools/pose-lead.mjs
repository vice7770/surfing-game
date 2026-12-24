// A turn off `poses/*.json`: how far the head, chest and hips run ahead of the board, and how far the hips sit out over the rail.
//   node pose-lead.mjs <pose.json> [<from> <to>]
import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const [from, to] = [Number(process.argv[3] ?? -1), Number(process.argv[4] ?? 1e9)];
const ps = d.pictures.filter((p) => p.t >= from - 2e-3 && p.t <= to + 2e-3);
const g = (p, m) => p.measures[d.measures.indexOf(m)];
const HALF = 0.232 / 1.654; // half the board's width (`railHalfWidth`), in body heights
const near = (a, b) => b + ((((a - b) % 360) + 540) % 360) - 180;
const lines = { board: [], pelvis: [], chest: [], head: [] };
for (const p of ps) { const h = g(p, 'board heading'); for (const k of Object.keys(lines)) { const v = k === 'board' ? h : h - g(p, `${k} from nose`), l = lines[k].at(-1); lines[k].push(l === undefined ? v : near(v, l)); } }
console.log(`${d.movement}, clip ${d.clip}. Way each part faces seen from above (0 to the lens, -90 to the picture's left), and the hips.`);
console.log('time    board pelvis  chest   head | hips high %  to the toes %  past the heels' + "' rail %  | trunk upright-off  to nose  to toes | board roll");
ps.forEach((p, i) => {
  const roll = g(p, 'board roll to toes') * Math.PI / 180, toes = g(p, 'hips to toes');
  console.log(`${p.t.toFixed(2)} ${Object.values(lines).map((l) => l[i].toFixed(0).padStart(6)).join(' ')} | ${[g(p, 'hips height') * 100, toes * 100, (-toes - HALF * Math.cos(roll)) * 100].map((v) => v.toFixed(0).padStart(8)).join('')} | ${['trunk from upright', 'trunk to nose', 'trunk to toes', 'board roll to toes'].map((m) => g(p, m).toFixed(0).padStart(8)).join('')}`);
});
// The lead: the shift in time at which a part's turning (its speed) follows the board's best.
const T = ps.map((p) => p.t), rate = (l) => { const at = (t) => { let k = T.findIndex((x) => x >= t); if (k <= 0) k = 1; const f = (t - T[k - 1]) / (T[k] - T[k - 1]); return l[k - 1] + f * (l[k] - l[k - 1]); }; return (t) => (at(t + 0.03) - at(t - 0.03)) / 0.06; };
const board = rate(lines.board);
for (const k of ['pelvis', 'chest', 'head']) {
  const part = rate(lines[k]); let best = [-2, 0];
  for (let s = -0.3; s <= 0.3; s += 0.01) {
    let ab = 0, aa = 0, bb = 0;
    for (let t = T[0] + 0.03 + Math.max(0, s); t <= T.at(-1) - 0.03 + Math.min(0, s); t += 0.01) { const a = part(t - s), b = board(t); ab += a * b; aa += a * a; bb += b * b; }
    const c = ab / Math.sqrt(aa * bb); if (c > best[0]) best = [c, s];
  }
  console.log(`${k} turns ${(best[1]).toFixed(2)} s before the board (match ${best[0].toFixed(2)}); turned ${(Math.max(...lines[k]) - Math.min(...lines[k])).toFixed(0)} degrees, the board ${(Math.max(...lines.board) - Math.min(...lines.board)).toFixed(0)}`);
}
