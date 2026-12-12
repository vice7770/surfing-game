// Today's cap replayed over a whole arm's recorded callbacks, its grid started at the arm's first recorded callback
// (as if the page had loaded there), with the cap's 1 ms slack: the pairs today's cap would have made on these timestamps.
import { readFileSync } from 'node:fs';
import { frames, grid, gapStats, simulate, todayCap } from './replay.mjs';
for (const file of process.argv.slice(2)) {
  const lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const all = [];
  for (const raw of lines) { const { t } = frames(raw); all.push(t); }
  const flat = all.flat();
  const drawn = new Set(simulate(flat, todayCap, 0));
  const tot = { 1: 0, 2: 0, 3: 0, '4+': 0 }; let n = 0;
  for (const t of all) { if (t.length < 100) continue; const st = gapStats(t.filter((x) => drawn.has(x)), grid(t).T); for (const k of Object.keys(tot)) tot[k] += st.hist[k]; n += 1; }
  console.log(`${file.split('/').pop()}: today's cap on these callbacks, per 10 s 1/2/3/4+ = ${(tot[1] / n).toFixed(1)} / ${(tot[2] / n).toFixed(1)} / ${(tot[3] / n).toFixed(1)} / ${(tot['4+'] / n).toFixed(1)} over ${n} samples`);
}
