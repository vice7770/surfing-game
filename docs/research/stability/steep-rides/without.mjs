/**
 * Does the wall itself take speed from the surfers in front of it? node without.mjs <run.jsonl[.gz] ...>: runs that carry both waters (`count.mjs`'s sides `on` and `off`), today's hands (`r2-along`).
 * The same surfer with and without the wall in the water (copies made at the pop-up), at the same moments after the stand, as long as both are up. Asked on 25 December, after the count of the nearer stands; it describes and decides nothing.
 */
import { group, mid, readRun } from './count.mjs';

const f = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n) : '-'), T = [1, 1.5, 2, 2.5, 3, 3.5], all = [];
for (const file of process.argv.slice(2)) {
  const { control, surfers, I } = readRun(file), at = (q, s) => q.live.find((o) => Math.abs(o[I.tS] - s) < 0.02);
  for (const v of group(surfers.filter((q) => q.stood && q.style === 'r2-along'), (q) => `${q.start}|${q.wave}`).values()) {
    const a = v.find((q) => q.side === 'off'), b = v.find((q) => q.side === 'on'); if (!a || !b) continue;
    for (const s of T) { const x = at(a, s), y = at(b, s); if (x && y && x[I.ahead] !== null && y[I.ahead] !== null) all.push({ size: control.swell, wave: `${control.seed}|${b.crest}`, s, a: x[I.throughWater], b: y[I.throughWater], farA: x[I.ahead], farB: y[I.ahead] }); }
  }
}
console.log('| Size, s after the stand | Pairs, waves | without the wall, m/s | with it, m/s | the difference: middle (least to most) | ahead of the crest without it, m | with it, m |\n| --- | --- | --- | --- | --- | --- | --- |');
for (const [size, w] of group(all, (o) => o.size)) for (const s of T) { const v = w.filter((o) => o.s === s), d = v.map((o) => o.b - o.a); if (v.length) console.log(`| ${size}, ${f(s)} | ${v.length}, ${new Set(v.map((o) => o.wave)).size} | ${f(mid(v.map((o) => o.a)))} | ${f(mid(v.map((o) => o.b)))} | ${f(mid(d), 2)} (${f(Math.min(...d), 2)} to ${f(Math.max(...d), 2)}) | ${f(mid(v.map((o) => o.farA)))} | ${f(mid(v.map((o) => o.farB)))} |`); }
