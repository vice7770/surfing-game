// 3.6o: the single-axis sweeps of the registered search, read (deciding nothing): per stance, each weight × 1/2 and × 2,
// the worst change over the 16 runs (4 speeds × 2 pictures × 2 rails) of the lean at +0.5 s, the most negative yaw rate
// and the least heading in 0-0.5 s, against today's; the least ζ on the fitted picture and its real-unstable cases.
//   node docs/research/stability/measured-gains/tools/axis.mjs <scratch>/36o > docs/research/stability/measured-gains/results/axis.md
import { readFileSync } from 'node:fs';
const S = process.argv[2];
const NAMES = ['φ', 'φ̇', 'θ', 'θ̇', 'r', 'β', 'θ_t', 'ω_u', 'ρ'];
const f = (x, n = 2) => (Number.isFinite(x) ? x.toFixed(n) : '—');
console.log('# 3.6o: the single-axis sweeps (from the registered search)\n');
console.log('*Bench\'s ask, 600 ticks; worst change against today\'s over the 16 runs a stance (6, 7, 8, 9.5 m/s × today\'s and the fitted picture × rail 0 and the schedule\'s rail); toward the steer. ζ: `closedLoop` least damping on the fitted picture over the 8 cases.*\n');
console.log('| stance | weight × | Δθ(+0.5 s) worst, deg | Δ most negative yaw rate worst, deg/s | Δ least heading worst, deg | least ζ, fitted | real-unstable cases of 8 | least ζ, today\'s picture | fails |');
console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const st of ['tall', 'Compress', 'tuck']) {
  const d = JSON.parse(readFileSync(`${S}/search-${st}.json`, 'utf8'));
  const T = d.today;
  // The sweeps of axes 0-5 by × 1/2 and × 2 are C4 grid entries (the search keeps the first name of a repeated design).
  const one = (e) => { const ms = e.logs.map((x) => Math.exp(x)); const k = ms.map((x, i) => (Math.abs(x - 1) > 1e-9 ? i : -1)).filter((i) => i >= 0); return k.length === 1 && [0.5, 2].some((v) => Math.abs(ms[k[0]] - v) < 1e-9) ? [k[0], Math.abs(ms[k[0]] - 0.5) < 1e-9 ? '0.5' : '2'] : null; };
  const rows = d.entries.filter((e) => e.family === 'control' || one(e)).sort((a, b) => (one(a)?.[0] ?? -1) - (one(b)?.[0] ?? -1));
  for (const e of rows) {
    const o = one(e);
    const m = o ? [null, String(o[0]), o[1]] : null;
    let dl = Infinity, dy = Infinity, dh = Infinity;
    e.row.points.forEach((p, i) => { for (const k of Object.keys(p.runs)) { const a = p.runs[k], b = T.points[i].runs[k]; dl = Math.min(dl, a.bank05 - b.bank05); dy = Math.min(dy, a.minYaw05 - b.minYaw05); dh = Math.min(dh, a.minHead05 - b.minHead05); } });
    const zf = Math.min(...e.row.points.flatMap((p) => p.zF)), zp = Math.min(...e.row.points.flatMap((p) => p.zP));
    const ru = e.row.points.reduce((s, p) => s + p.zF.filter((z) => z <= -0.999).length, 0);
    console.log(`| ${st} | ${m ? `${NAMES[+m[1]]} × ${m[2]}` : 'today'} | ${f(dl)} | ${f(dy)} | ${f(dh, 3)} | ${f(zf, 3)} | ${ru} | ${f(zp, 3)} | ${e.v.fails.join(', ') || '—'} |`);
  }
}
