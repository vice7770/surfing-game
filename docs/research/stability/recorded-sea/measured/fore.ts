/** What 0.1 s brings, as one formula the balance can use: the ten now from the ten then, its own commands since, the speed and the depth. Fitted on the copies of `explore.ts`, checked on rides it has not seen.
 * usage: node fore.mjs <out.json | -> <train rows,...> <test rows,...>   env RIDGE=1e-3 DIFF=<weight of what the moves of one start share out> MODS=1,a,aa,w,wa,ww,q,d */
import { readFileSync, writeFileSync } from 'node:fs';
import { foretell, foreBase, type Foretold } from '../foretell';
import { scheduledDesign, DEFAULT_WEIGHTS } from '../../../../../src/physics/predictiveBalance';
import { lawAt, missing, smoothed } from '../curved';
const D = 180 / Math.PI;
const [out, train, test] = process.argv.slice(2);
const RIDGE = Number(process.env.RIDGE ?? 1e-3), DIFF = Number(process.env.DIFF ?? 1), MODS = (process.env.MODS ?? '1,a,aa,w,wa,ww,q,d').split(',');
interface Row { g: number; moved: boolean; x: number[]; a: number[]; b: number[]; y: number[]; v: number; dep: number; rail: number; t: number; ride: string }
const read = (list: string): Row[] => { const rows: Row[] = []; let g = 0; for (const f of list.split(',')) for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"exp"')) { const d = JSON.parse(l); g += 1; d.c.forEach((c: any, i: number) => { if ([...c.x, ...c.y, ...c.a, ...c.b].every(Number.isFinite)) rows.push({ g, moved: i > 0, x: c.x, a: c.a, b: c.b, y: c.y, v: d.at[0], dep: d.at[1], rail: d.at[2], t: d.t, ride: `${f}|${d.script}|${d.wave}` }); }); } return rows; };
const A = read(train), B = read(test);
const base = (r: Row): number[] => foreBase(r.x, r.a, r.b);
const feat = (r: Row): number[] => foretell({ mods: MODS, w: [] }, r.x, r.a, r.b, r.v, r.dep).f;
function solve(M0: Float64Array[], b: number[][]): number[][] { const n = M0.length, m = b.length, M = M0.map((r, i) => { const z = new Float64Array(n + m); z.set(r); for (let k = 0; k < m; k += 1) z[n + k] = b[k][i]; return z; }); for (let c = 0; c < n; c += 1) { let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r += 1) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let j = c; j < n + m; j += 1) M[r][j] -= f * M[c][j]; } } return b.map((_, k) => M.map((r, i) => r[n + k] / r[i])); }
const pct = (a: number[], p: number): number => { const s = a.map(Math.abs).sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const f = A.map(feat), n = f[0].length, r = A.map((z) => { const q = base(z); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => z.y[i] - q[i]); });
const cut = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => pct(r.map((z) => z[i]), 0.98));
const M = Array.from({ length: n }, () => new Float64Array(n)), R = Array.from({ length: 8 }, () => new Array<number>(n).fill(0));
const add = (z: number[], y: number[], w: number): void => { for (let a = 0; a < n; a += 1) if (z[a]) { const za = w * z[a]; const row = M[a]; for (let c = 0; c < n; c += 1) row[c] += za * z[c]; for (let i = 0; i < 8; i += 1) R[i][a] += za * Math.max(-cut[i], Math.min(cut[i], y[i])); } };
const first = new Map<number, number>(); A.forEach((z, i) => { if (!z.moved) first.set(z.g, i); });
A.forEach((z, i) => { add(f[i], r[i], 1); const k = first.get(z.g); if (DIFF > 0 && z.moved && k !== undefined) add(f[i].map((q, j) => q - f[k][j]), r[i].map((q, j) => q - r[k][j]), DIFF); });
for (let a = 0; a < n; a += 1) M[a][a] += RIDGE * M[a][a] + 1e-9;
const w = solve(M, R), model: Foretold = { mods: MODS, w };
const said = (z: Row): number[] => foretell(model, z.x, z.a, z.b, z.v, z.dep).x;
const W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, railRows: 'G12b', riderBody: 'two' };
const H1 = JSON.parse(readFileSync(process.env.ARMS ?? 'arms_fix.json', 'utf8')).H1.curved;
const roll6 = (z: Row, law: boolean): number[] => { // the balance's own forecast, with or without the law
  const d: any = law ? smoothed((v) => scheduledDesign(Math.max(4, v), Math.min(0.45, z.dep), z.rail, { ...W, twistLegs: 'braced' } as any), z.v) : scheduledDesign(Math.max(4, z.v), Math.min(0.45, z.dep), Math.min(12 / D, z.rail), W);
  const c = law ? lawAt(H1, z.v, z.dep) : undefined; let x = z.x.slice(0, 10);
  for (let k = 0; k < 6; k += 1) { const u = k < 3 ? z.a : z.b, m = c ? missing(c, x, z.v, 1) : undefined; x = d.phi.map((row: number[], i: number) => { let s = d.gamma[i][0] * u[0] + d.gamma[i][1] * u[1] + (m ? m[i] : 0); for (let j = 0; j < 10; j += 1) s += row[j] * x[j]; return s; }); }
  return x; };
const NAMES = ['roll', 'r.rate', 'lean', 'l.rate', 'turn', 'slide', 'twist', 'trunk'];
const report = (title: string, rows: Row[]): void => {
  const at = new Map<number, number>(); rows.forEach((z, i) => { if (!z.moved) at.set(z.g, i); });
  for (const [lo, hi] of [[1, 1.8], [1.8, 3], [3, 17]]) {
    const q = rows.map((_, i) => i).filter((i) => rows[i].t >= lo && rows[i].t < hi), still = q.filter((i) => !rows[i].moved), mv = q.filter((i) => rows[i].moved && at.has(rows[i].g));
    console.log(`== ${title}, ${lo} to ${hi} s: ${still.length} starts, ${mv.length} moved copies. 68 % of the mistakes under: as it was | what the moves changed (${NAMES.join(' ')})`);
    for (const [name, fn] of [['nothing changes', (z: Row) => z.x], ["today's forecast", (z: Row) => roll6(z, false)], ["H1's forecast", (z: Row) => roll6(z, true)], ['the fitted one', said]] as [string, (z: Row) => number[]][]) {
      const e = new Map<number, number[]>(); for (const i of [...still, ...mv]) { const p = fn(rows[i]); e.set(i, [0, 1, 2, 3, 4, 5, 6, 7].map((k) => rows[i].y[k] - p[k])); }
      const s1 = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (pct(still.map((i) => e.get(i)![k]), 0.68) * D).toFixed(2).padStart(6)).join(' ');
      const s2 = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (pct(mv.filter((i) => e.has(at.get(rows[i].g)!)).map((i) => e.get(i)![k] - e.get(at.get(rows[i].g)!)![k]), 0.68) * D).toFixed(2).padStart(6)).join(' ');
      console.log(`${name.padEnd(17)} ${s1} | ${s2}`);
    }
  }
};
console.log(`${A.length} copies to learn from, ${B.length} to check, ${n} terms`);
report('seen', A); if (B.length) report('unseen', B);
if (out !== '-') { writeFileSync(out, JSON.stringify(model)); console.log('written', out); }
