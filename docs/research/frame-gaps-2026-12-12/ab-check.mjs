// Frame-gap round (2026-12-12): the live A/B's samples. For each sample: the gap histogram as drawn, whether today's cap
// (replay.mjs) or the locked cap reproduces exactly which callbacks drew, and the callbacks Chrome skipped.
// The locked cap's replay starts from the sample's first drawn callback, with the display's frame learnt from the
// sample's first 61 intervals, the way the live cap carries its state across the sample's start.
//   node docs/research/frame-gaps-2026-12-12/ab-check.mjs <arm>.raw.jsonl [more arms ...]
import { readFileSync } from 'node:fs';
import { frames, grid, gapStats, simulate, todayCap, lockedCap, fitClock } from './replay.mjs';

for (const file of process.argv.slice(2)) {
  const lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const tot = { 1: 0, 2: 0, 3: 0, '4+': 0 };
  let samples = 0, todayExact = 0, lockedExact = 0, missed = 0, frames0 = 0;
  for (const raw of lines) {
    const { t, drew } = frames(raw);
    if (t.length < 100) continue;
    samples += 1;
    const g = grid(t);
    missed += g.missed;
    const drawn = t.filter((_, i) => drew[i]);
    frames0 += drawn.length;
    const st = gapStats(drawn, g.T);
    for (const k of Object.keys(tot)) tot[k] += st.hist[k];
    if (fitClock(t, drew)?.exact) todayExact += 1;
    const k = drew.indexOf(true);
    const s = lockedCap.init();
    for (let i = 1; i < Math.min(t.length, 62); i += 1) { const d = t[i] - t[i - 1]; if (d > 0 && d < 50) s.intervals.push(d); }
    s.last = t[k];
    s.clock = t[k];
    let same = true;
    for (let i = k + 1; i < t.length; i += 1) if (lockedCap.step(s, t[i]) !== drew[i]) { same = false; break; }
    if (same) lockedExact += 1;
  }
  const f = (v) => (v / samples).toFixed(1);
  console.log(`${file.split('/').pop()}: ${samples} samples; per 10 s 1/2/3/4+ = ${f(tot[1])} / ${f(tot[2])} / ${f(tot[3])} / ${f(tot['4+'])}; drawn per 10 s ${f(frames0)}; skipped callbacks ${missed}; today's cap exact ${todayExact}/${samples}; locked cap exact ${lockedExact}/${samples}`);
}
