// recount.mjs <folder>: the tip's three lines counted a second time, from the raw rows, in other code than after.py (which it doesn't read).
import { readFileSync, readdirSync } from 'node:fs';
const dir = process.argv[2], waves = new Map();
for (const f of readdirSync(dir).filter((x) => /^A\d+\.jsonl$/.test(x))) {
  const sea = Number(f.match(/\d+/)[0]); let nose, v, t0;
  for (const line of readFileSync(`${dir}/${f}`, 'utf8').split('\n')) {
    if (!line) continue; const d = JSON.parse(line);
    if (d.kind === 'control') { nose = d.cols.indexOf('nose'); v = d.cols.indexOf('v'); t0 = d.cols.indexOf('tS'); continue; }
    if (d.wave === undefined || !d.style) continue; const id = `${sea}/${d.wave}`; if (!waves.has(id)) waves.set(id, {}); const H = (waves.get(id)[d.style] ??= { rows: [], out: 99, stood: false });
    if (d.kind === 'p') H.rows.push([d.p[t0], d.p[nose], d.p[v]]);
    if (d.kind === 'turned') H.level = d.upright ?? undefined;
    if (d.kind === 'end') { H.stood = d.stand !== null; if (d.fell !== null) H.out = Math.min(H.out, Math.round((d.fell - d.stand) * 1000) / 1000); if (d.lost !== null) H.out = Math.min(H.out, d.lost); }
  }
}
const W = [...waves].filter(([, H]) => H['l2-1']?.stood).map(([id, H]) => [id, H]), at = ['0.2', '1', '1.3'], avg = (x) => x.reduce((a, b) => a + b, 0) / x.length;
const name = { L: (s) => `l2-${s}`, P: (s) => `p3i-${s}`, A: (s) => `l2-${s}-after`, O: (s) => `l2-${s}-round`, R: (s) => `r2-${s}` };
const sign = (d) => { const p = d.filter((x) => x > 1e-9).length, m = d.filter((x) => x < -1e-9).length, n = p + m, k = Math.min(p, m); let s = 0, c = 1; for (let i = 0; i <= k; i += 1) { s += c; c = (c * (n - i)) / (i + 1); } return `${m} lower ${p} higher, chance ${Math.min(1, (2 * s) / 2 ** n).toFixed(5)}`; };
const diff = (a, b, f) => W.map(([, H]) => avg(at.map((s) => f(H[name[a](s)]))) - avg(at.map((s) => f(H[name[b](s)])))), five = (r) => (r.out < 5 ? 100 : 0), time = (r) => Math.min(8, r.out);
console.log(W.length, 'waves;', 'down by 5 s of', W.length * 3, ':', Object.entries(name).map(([k, n]) => `${k} ${W.reduce((x, [, H]) => x + at.filter((s) => H[n(s)].out < 5).length, 0)} (${at.map((s) => W.filter(([, H]) => H[n(s)].out < 5).length).join('/')})`).join(', '));
const done = (r) => { const q = r.rows.find((x) => x[0] <= r.out + 1e-9 && x[1] >= 45); return q && r.out >= q[0] + 0.5 ? 1 : 0; }, row = (r, t) => (t <= r.out + 1e-9 ? r.rows.find((x) => Math.abs(x[0] - t) < 0.026) : undefined);
for (const [a, b] of [['L', 'P'], ['A', 'L'], ['A', 'P'], ['O', 'L'], ['R', 'L']]) { const d = diff(a, b, five), t = diff(a, b, time); console.log(`${a}-${b}: down by 5 s ${avg(d).toFixed(1)} in 100 (${sign(d)}); time up ${avg(t).toFixed(2)} s (${sign(t)})`); }
console.log('first turns finished:', Object.entries(name).map(([k, n]) => `${k} ${W.reduce((x, [, H]) => x + at.reduce((y, s) => y + done(H[n(s)]), 0), 0)}`).join(', '));
const pairs = (a, b, f) => W.map(([, H]) => { const d = at.map((s) => { const x = f(H[name[a](s)], +s), y = f(H[name[b](s)], +s); return x === undefined || y === undefined ? undefined : x - y; }).filter((x) => x !== undefined); return d.length ? avg(d) : undefined; }).filter((x) => x !== undefined);
const n = pairs('L', 'P', (r, s) => row(r, s + 1)?.[1]); console.log(`nose a second after the stick, L-P: ${avg(n).toFixed(1)} deg on ${n.length} waves`);
const two = (r) => { if (r.level === undefined || r.out < r.level + 2 || r.level + 2 > 8) return undefined; const q = r.rows.filter((x) => x[0] >= r.level && x[0] <= r.level + 2); return q.length ? avg(q.map((x) => x[2])) : undefined; };
const g = pairs('A', 'L', two); if (g.length) console.log(`over the ground in the two seconds after the turn, A-L: ${avg(g).toFixed(2)} m/s on ${g.length} waves (${sign(g)})`);
