// node same-read.mjs <rides of one version> <rides of the other>: are the rides the same to the last bit until the fall?
import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [r.ride, r])));
const rides = [...a.keys()].filter((k) => b.has(k)), n = (test) => rides.filter((k) => test(a.get(k), b.get(k))).length, near = (p, q) => Math.abs(p - q) < 1e-9;
console.log(`rides ${a.size} and ${b.size}, in both ${rides.length}; the same start ${n((p, q) => near(p.at, q.at) && p.kind === q.kind)}; the same bits until the fall ${n((p, q) => p.until === q.until)}; the fall in the same step ${n((p, q) => (p.fell === undefined && q.fell === undefined) || near(p.fell, q.fell))}; fallen ${n((p) => p.fell !== undefined)}; steps on the feet ${rides.reduce((s, k) => s + Math.round((a.get(k).fell ?? a.get(k).steps / 60) * 60), 0)}`);
console.log(`falls of their own ${n((p) => p.last)} and ${n((p, q) => q.last)}; in both ${n((p, q) => p.last && q.last)}, the step of the fall the same to the last bit in ${n((p, q) => p.last && p.last === q.last)}`);
const mid = (v) => { const s = [...v].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; }, f = (v, d = 1) => Number.isFinite(v) ? v.toFixed(d) : String(v);
const spin = (m) => { const v = rides.map((k) => m.get(k).spin).filter(Boolean), s = v.map((x) => x[1]).sort((x, y) => x - y); return `at the fall ${f(mid(v.map((x) => x[0])))}, at most ${[0.5, 0.9, 0.99, 1].map((q) => f(s[Math.min(s.length - 1, Math.floor(q * s.length))])).join(' / ')} rad/s`; };
console.log(`the loose board's turning (half, 9 of 10, 99 of 100, the most):\n  ${spin(a)}\n  ${spin(b)}`);
for (const [i, when] of [[1, '0.5 s'], [2, '1 s'], [3, '1.5 s']]) {
  const d = rides.flatMap((k) => { const p = a.get(k).after?.[i], q = b.get(k).after?.[i]; if (!p || !q) return []; const x = p.split(' ').map(Number), y = q.split(' ').map(Number); return [[Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]), Math.hypot(x[4] - y[4], x[5] - y[5], x[6] - y[6]), x[3], y[3]]]; });
  if (d.length) console.log(`${when} after the fall (${d.length}): the board lies ${f(mid(d.map((v) => v[0])), 2)} m elsewhere (9 of 10: ${f([...d.map((v) => v[0])].sort((x, y) => x - y)[Math.floor(0.9 * d.length)], 2)}), the surfer ${f(mid(d.map((v) => v[1])), 2)} m; the board turns at ${f(mid(d.map((v) => v[2])))} and ${f(mid(d.map((v) => v[3])))} rad/s`);
}
