/** How much of a forecast's last known mistake is still there 0.1 s later: the mistake now from the mistake of 0.1 s ago (known now) and how it was changing. Each ride's wave by a fit that has not seen it.
 * usage: node carry.mjs <out | -> <formula.json | own> <rows,...>   `own`: the mistakes of the balance's own forecast (`xh`) */
import { readFileSync, writeFileSync } from 'node:fs';
import { foretell, type Foretold } from '../foretell';
const D = 180 / Math.PI, [out, formula, files] = process.argv.slice(2), N = [0, 1, 2, 3, 4, 5, 6, 7];
const F: Foretold | undefined = formula === 'own' ? undefined : JSON.parse(readFileSync(formula, 'utf8'));
interface P { ride: string; wave: string; t: number; m: number[]; now: number[] }
const rows: P[] = [];
for (const f of files.split(',')) { const rides = new Map<string, any[]>(); for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (!d.at || !d.x6) continue; const k = `${f}|${d.script}|${d.wave}`; let q = rides.get(k); if (!q) rides.set(k, (q = [])); q.push(d); }
  for (const [ride, q] of rides) { const miss: (number[] | undefined)[] = q.map((d, i) => { const o = q[i - 6]; if (!o || Math.abs(d.t - o.t - 0.1) > 0.005) return undefined; if (!F) return N.map((k) => d.x[k] - d.xh[k]);
      const mean = (a: number, b: number, c: number): number => { let s = 0; for (let j = a; j < b; j += 1) s += q[i - 6 + j].u[c]; return s / (b - a); };
      const y = foretell(F, d.e6, [mean(0, 3, 0), mean(0, 3, 1)], [mean(3, 6, 0), mean(3, 6, 1)], o.at[0], o.at[1], d.xh).x; return N.map((k) => d.x[k] - y[k]); });
    for (let i = 12; i < q.length; i += 1) { const a = miss[i], b = miss[i - 6], c = miss[i - 9]; if (!a || !b || !c) continue; rows.push({ ride, wave: ride.split('|')[0] + ride.split('|')[2], t: q[i].t, now: a, m: [...b, ...b.map((v, k) => v - c[k])] }); } } }
function solve(M: number[][], b: number[]): number[] { const n = M.length; M = M.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c += 1) { let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r += 1) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let j = c; j <= n; j += 1) M[r][j] -= f * M[c][j]; } } return M.map((r, i) => r[n] / r[i]); }
const RIDGE = Number(process.env.RIDGE ?? 0.03), pct = (a: number[], p: number): number => { const s = a.map(Math.abs).sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
/** `full`: all eight mistakes and their changes; `one`: each state by its own last mistake alone, one number. */
const fit = (r: P[], full: boolean): number[][] => N.map((i) => { const use = full ? N.concat(N.map((k) => k + 8)) : [i]; const M = use.map(() => use.map(() => 0)), b = use.map(() => 0); for (const z of r) { const x = use.map((k) => z.m[k]); for (let a = 0; a < x.length; a += 1) { b[a] += x[a] * z.now[i]; for (let c = 0; c < x.length; c += 1) M[a][c] += x[a] * x[c]; } } for (let a = 0; a < use.length; a += 1) M[a][a] *= 1 + RIDGE; const w = solve(M, b), o = new Array(16).fill(0); use.forEach((k, j) => { o[k] = w[j]; }); return o; });
const waves = [...new Set(rows.map((r) => r.wave))], left: Record<string, Map<P, number[]>> = { none: new Map(), one: new Map(), full: new Map() };
for (const w of waves) { const tr = rows.filter((r) => r.wave !== w), te = rows.filter((r) => r.wave === w); for (const full of [false, true]) { const m = fit(tr, full); for (const z of te) left[full ? 'full' : 'one'].set(z, N.map((i) => z.now[i] - m[i].reduce((s, v, k) => s + v * z.m[k], 0))); } for (const z of te) left.none.set(z, z.now); }
console.log(`${rows.length} ticks, ${waves.length} waves; 68 % of the mistakes under: roll r.rate lean l.rate turn slide twist trunk | the middle one`);
for (const [lo, hi] of [[1.2, 1.8], [1.8, 3], [3, 17]]) { const q = rows.filter((r) => r.t >= lo && r.t < hi); console.log(`== ${lo} to ${hi} s, ${q.length} ticks`); for (const k of Object.keys(left)) { const e = q.map((r) => left[k].get(r)!); console.log(`${k.padEnd(6)} ${N.map((i) => (pct(e.map((z) => z[i]), 0.68) * D).toFixed(2).padStart(6)).join(' ')} | ${N.map((i) => (e.map((z) => z[i]).sort((x, y) => x - y)[e.length >> 1] * D).toFixed(2).padStart(6)).join(' ')}`); } }
console.log('each by its own:', fit(rows, false).map((r, i) => r[i].toFixed(2)).join(' '));
if (out !== '-') writeFileSync(out, JSON.stringify({ one: fit(rows, false).map((r, i) => r[i]), full: fit(rows, true) }));
