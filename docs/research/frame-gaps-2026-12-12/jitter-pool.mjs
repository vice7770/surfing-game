// Frame-gap round (2026-12-12): the rAF timestamps' offsets from each sample's fitted display grid, pooled over a run.
//   node docs/research/frame-gaps-2026-12-12/jitter-pool.mjs <run>.raw.jsonl
import { readFileSync } from 'node:fs';
import { frames, grid } from './replay.mjs';
const lines = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const h = new Map(); let n = 0;
const iv = new Map();
for (const raw of lines) {
  const { t } = frames(raw);
  if (t.length < 100) continue;
  const g = grid(t);
  const s = [...g.res].sort((a, b) => a - b); const c = s[s.length >> 1];
  for (const r of g.res) { const b = Math.round((r - c) * 10) / 10; h.set(b, (h.get(b) ?? 0) + 1); n += 1; }
  for (let i = 1; i < t.length; i++) { const d = Math.round((t[i] - t[i - 1]) * 10) / 10; if (d < 12) iv.set(d, (iv.get(d) ?? 0) + 1); }
}
const keys = [...h.keys()].sort((a, b) => a - b);
let cum = 0;
for (const k of keys) { cum += h.get(k); console.log(`${k.toFixed(1)}\t${h.get(k)}\t${(100 * h.get(k) / n).toFixed(2)}%\tcum ${(100 * cum / n).toFixed(1)}%`); }
console.log('timestamps', n);
