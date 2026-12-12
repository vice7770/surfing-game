// Frame-gap round (2026-12-12): per-class aggregates of a run: severe (>= 30 three-frame gaps per 10 s, which is p95 >= 24 ms), mild (1-29), clean (0).
//   node docs/research/frame-gaps-2026-12-12/classes.mjs <run>.json <run>.replay.json
import { readFileSync } from 'node:fs';
const [runF, repF] = process.argv.slice(2);
const run = JSON.parse(readFileSync(runF, 'utf8')); const rep = JSON.parse(readFileSync(repF, 'utf8'));
const S = Object.fromEntries(run.samples.map((s) => [s.i, s]));
const cls = (x) => (x.hist[3] >= 30 ? 'severe' : x.hist[3] > 0 ? 'mild' : 'clean');
const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
const rng = (a) => `${Math.min(...a).toFixed(2)}-${Math.max(...a).toFixed(2)} (mean ${mean(a).toFixed(2)})`;
for (const c of ['severe', 'mild', 'clean']) {
  const xs = rep.filter((x) => cls(x) === c); if (!xs.length) continue;
  const s = xs.map((x) => S[x.i]);
  const sum = (k) => xs.reduce((t, x) => t + x.hist[k], 0);
  const f = (v) => (v / xs.length).toFixed(1);
  console.log(`${c}: ${xs.length} samples; per 10 s 1/2/3/4+ = ${f(sum(1))} / ${f(sum(2))} / ${f(sum(3))} / ${f(sum('4+'))}; p95 ${rng(xs.map((x) => x.p95))}; >25ms ${rng(xs.map((x) => x.over25))}`);
  console.log(`   early>0.3 share ${rng(xs.map((x) => (100 * x.earlyOver03) / x.frames))} %; missed vsyncs ${xs.reduce((t, x) => t + x.missedVsyncs, 0)}; locked 1/3 gaps ${xs.reduce((t, x) => t + x.locked.hist[1], 0)}/${xs.reduce((t, x) => t + x.locked.hist[3], 0)}, locked p95 ${rng(xs.map((x) => x.locked.p95))}`);
  const g = s.filter((v) => v.gpuP50 != null);
  console.log(`   GPU p50 ${g.length ? rng(g.map((v) => v.gpuP50)) : '-'}; main p50 ${rng(s.map((v) => v.cpuWorkP50))}; heap ${rng(s.map((v) => v.page.heapUsedMB))}; sea ${rng(s.map((v) => v.seaRate))}; load ${rng(s.map((v) => v.machine.load[0]))}; chrome CPU ${rng(s.map((v) => Object.values(v.machine.chrome).reduce((a, b) => a + b.cpu, 0)))}; scales ${[...new Set(s.map((v) => v.guard?.level?.scale?.toFixed(2)))].join('/')}; thermal warnings ${s.filter((v) => !/No thermal warning/.test(v.machine.therm)).length}; callbacks ${rng(s.map((v) => v.callbacks ?? v.cb ?? NaN))}`);
}
// Drift: the grid phase against time, per page, unwrapped.
for (const page of [...new Set(rep.map((x) => x.page ?? 1))]) {
  const xs = rep.filter((x) => (x.page ?? 1) === page && x.grid?.exact);
  let prev = null, off = 0; const pts = [];
  for (const x of xs) { let p = x.grid.phaseP50 + off; if (prev != null && p - prev > 4) { off -= 8.3333; p -= 8.3333; } if (prev != null && prev - p > 4) { off += 8.3333; p += 8.3333; } pts.push([x.wallStart / 1000, p]); prev = p; }
  const mx = mean(pts.map((q) => q[0])), my = mean(pts.map((q) => q[1]));
  const b = pts.reduce((t, q) => t + (q[0] - mx) * (q[1] - my), 0) / pts.reduce((t, q) => t + (q[0] - mx) ** 2, 0);
  const rms = Math.sqrt(mean(pts.map((q) => (q[1] - (my + b * (q[0] - mx))) ** 2)));
  console.log(`page ${page}: ${pts.length} samples, phase drift ${b.toFixed(6)} ms/s (rms ${rms.toFixed(3)} ms), cycle ${(8.3333 / Math.abs(b) / 60).toFixed(1)} min`);
}
