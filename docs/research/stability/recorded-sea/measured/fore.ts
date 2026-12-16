/** What 0.1 s brings, as one formula the balance can use: the ten now from the ten then, its own commands since, the speed and the depth. Fitted on the copies of `explore.ts`, checked on rides it has not seen.
 * usage: node fore.mjs <out.json | -> <train rows,...> <test rows,...>   env RIDGE=1e-3 DIFF=<weight of what the moves of one start share out> MODS=1,a,aa,w,wa,ww,q,d */
import { readFileSync, writeFileSync } from 'node:fs';
import { foretell, foreBase, type Foretold } from '../foretell';
import { scheduledDesign, DEFAULT_WEIGHTS } from '../../../../../src/physics/predictiveBalance';
import { lawAt, missing, smoothed } from '../curved';
const D = 180 / Math.PI;
const [out, train, test] = process.argv.slice(2);
const RIDGE = Number(process.env.RIDGE ?? 1e-3), DIFF = Number(process.env.DIFF ?? 1), LEVEL = Number(process.env.LEVEL ?? 1), RIDE = Number(process.env.RIDE ?? 0), SKIP = Number(process.env.SKIP ?? 3), MODS = (process.env.MODS ?? '1,a,aa,w,wa,ww,q,d').split(',');
interface Row { g: number; moved: boolean; x: number[]; a: number[]; b: number[]; y: number[]; v: number; dep: number; rail: number; six?: number[][]; load: number; ch?: number[]; t: number; ride: string }
const read = (list: string): Row[] => { const rows: Row[] = []; let g = 0; for (const f of list.split(',')) { const all = readFileSync(f, 'utf8').split('\n'), at = new Map<string, number[]>(); for (const l of all) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (d.at) at.set(`${d.script}|${d.wave}|${d.t.toFixed(2)}`, d.at); } for (const l of all) if (l.startsWith('{"kind":"exp"')) { const d = JSON.parse(l); g += 1; const o = at.get(`${d.script}|${d.wave}|${d.t.toFixed(2)}`), o2 = at.get(`${d.script}|${d.wave}|${(d.t + 0.1).toFixed(2)}`), ch = o && o2 ? [o2[0] - o[0], o2[1] - o[1]] : undefined; if (process.env.NEED && !ch) continue; d.c.forEach((c: any, i: number) => { if ([...c.x, ...c.y, ...c.a, ...c.b].every(Number.isFinite)) rows.push({ g, moved: i > 0, x: c.x, a: c.a, b: c.b, y: c.y, v: d.at[0], dep: d.at[1], rail: d.at[2], load: d.load / (75 * 9.81), ch, t: d.t, ride: `${f}|${d.script}|${d.wave}` }); }); } } return rows; };
/** The rides' own ticks, every `SKIP`th: the state of 0.1 s before, the six commands sent since, the state now. */
const ticks = (list: string): Row[] => { const rows: Row[] = []; for (const f of list.split(',')) { const rides = new Map<string, any[]>(); for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (!d.at || !d.x6) continue; const k = `${f}|${d.script}|${d.wave}`; let q = rides.get(k); if (!q) rides.set(k, (q = [])); q.push(d); }
  for (const [ride, q] of rides) for (let i = 6; i < q.length; i += SKIP) { const d = q[i], o = q[i - 6]; if (Math.abs(d.t - o.t - 0.1) > 0.005) continue; const mean = (a: number, b: number, c: number): number => { let s = 0; for (let j = a; j < b; j += 1) s += q[i - 6 + j].u[c]; return s / (b - a); };
    rows.push({ g: -1, moved: false, x: d.x6, a: [mean(0, 3, 0), mean(0, 3, 1)], b: [mean(3, 6, 0), mean(3, 6, 1)], y: d.x, six: [0, 1, 2, 3, 4, 5].map((j) => q[i - 6 + j].u), v: o.at[0], dep: o.at[1], rail: o.at[2], load: (o.load ?? 735.75) / (75 * 9.81), ch: [d.at[0] - o.at[0], d.at[1] - o.at[1]], t: d.t, ride }); } } return rows; };
const A = read(train), B = read(test), T = RIDE > 0 ? ticks(train) : [];
const W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, railRows: 'G12b', riderBody: 'two' };
const H1 = JSON.parse(readFileSync(process.env.ARMS ?? 'arms_fix.json', 'utf8')).H1.curved;
const roll6 = (z: Row, law: boolean): number[] => { // the balance's own forecast, with or without the law
  const d: any = law ? smoothed((v) => scheduledDesign(Math.max(4, v), Math.min(0.45, z.dep), z.rail, { ...W, twistLegs: 'braced' } as any), z.v) : scheduledDesign(Math.max(4, z.v), Math.min(0.45, z.dep), Math.min(12 / D, z.rail), W);
  const c = law ? lawAt(H1, z.v, z.dep) : undefined; let x = z.x.slice(0, 10);
  for (let k = 0; k < 6; k += 1) { const u = k < 3 ? z.a : z.b, m = c ? missing(c, x, z.v, 1) : undefined; x = d.phi.map((row: number[], i: number) => { let s = d.gamma[i][0] * u[0] + d.gamma[i][1] * u[1] + (m ? m[i] : 0); for (let j = 0; j < 10; j += 1) s += row[j] * x[j]; return s; }); }
  return x; };
const HALVES = process.env.HALVES === 'on' ? { halves: true } : {}, LAW = process.env.BASE === 'law', STILL = Number(process.env.STILL ?? 1), kept = new Map<Row, number[]>();
const base = (r: Row): number[] => { if (!LAW) return foreBase(r.x, r.a, r.b); let z = kept.get(r); if (!z) { z = roll6(r, true); kept.set(r, z); } return z; };
const feat = (r: Row): number[] => foretell({ mods: MODS, w: [], ...HALVES }, r.x, r.a, r.b, r.v, r.dep, undefined, r.load, r.six, r.ch).f;
function solve(M0: Float64Array[], b: number[][]): number[][] { const n = M0.length, m = b.length, M = M0.map((r, i) => { const z = new Float64Array(n + m); z.set(r); for (let k = 0; k < m; k += 1) z[n + k] = b[k][i]; return z; }); for (let c = 0; c < n; c += 1) { let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r += 1) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let j = c; j < n + m; j += 1) M[r][j] -= f * M[c][j]; } } return b.map((_, k) => M.map((r, i) => r[n + k] / r[i])); }
const pct = (a: number[], p: number): number => { const s = a.map(Math.abs).sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const f = A.map(feat), n = f[0].length, r = A.map((z) => { const q = base(z); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => z.y[i] - q[i]); });
const cut = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => pct(r.map((z) => z[i]), 0.98));
const M = Array.from({ length: n }, () => new Float64Array(n)), R = Array.from({ length: 8 }, () => new Array<number>(n).fill(0));
const add = (z: number[], y: number[], w: number): void => { for (let a = 0; a < n; a += 1) if (z[a]) { const za = w * z[a]; const row = M[a]; for (let c = 0; c < n; c += 1) row[c] += za * z[c]; for (let i = 0; i < 8; i += 1) R[i][a] += za * Math.max(-cut[i], Math.min(cut[i], y[i])); } };
const first = new Map<number, number>(); A.forEach((z, i) => { if (!z.moved) first.set(z.g, i); });
T.forEach((z) => { const q = base(z); add(feat(z), [0, 1, 2, 3, 4, 5, 6, 7].map((i) => z.y[i] - q[i]), RIDE); });
A.forEach((z, i) => { add(f[i], r[i], LEVEL * (z.moved ? 1 : STILL)); const k = first.get(z.g); if (DIFF > 0 && z.moved && k !== undefined) add(f[i].map((q, j) => q - f[k][j]), r[i].map((q, j) => q - r[k][j]), DIFF); });
for (let a = 0; a < n; a += 1) M[a][a] += RIDGE * M[a][a] + 1e-9;
let w = solve(M, R);
// Rows that nothing could foretell (a fin out of the water, a lip on the deck) pull a plain fit toward themselves: each is let count less the further it is off, over again (`ROBUST` rounds).
const ROBUST = Number(process.env.ROBUST ?? 0), KNEE = Number(process.env.KNEE ?? 1);
if (ROBUST > 0) {
  const S: { z: number[]; y: number[]; w: number }[] = [];
  T.forEach((z) => { const q = base(z); S.push({ z: feat(z), y: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => z.y[i] - q[i]), w: RIDE }); });
  A.forEach((z, i) => { S.push({ z: f[i], y: r[i], w: LEVEL * (z.moved ? 1 : STILL) }); const k = first.get(z.g); if (DIFF > 0 && z.moved && k !== undefined) S.push({ z: f[i].map((q, j) => q - f[k][j]), y: r[i].map((q, j) => q - r[k][j]), w: DIFF }); });
  for (let round = 0; round < ROBUST; round += 1) w = w.map((row, i) => {
    const e = S.map((s) => { let v = s.y[i]; for (let j = 0; j < n; j += 1) v -= row[j] * s.z[j]; return Math.abs(v); }), knee = KNEE * pct(e, 0.68);
    const N2 = Array.from({ length: n }, () => new Float64Array(n)), B2 = new Array<number>(n).fill(0);
    S.forEach((s, k) => { const u = s.w / Math.sqrt(1 + (e[k] / knee) ** 2), z = s.z; for (let a = 0; a < n; a += 1) if (z[a]) { const za = u * z[a], to = N2[a]; for (let c = 0; c < n; c += 1) to[c] += za * z[c]; B2[a] += za * s.y[i]; } });
    for (let a = 0; a < n; a += 1) N2[a][a] += RIDGE * N2[a][a] + 1e-9;
    return solve(N2, [B2])[0];
  });
}
const model: Foretold = { mods: MODS, w, ...HALVES, ...(LAW ? { law: true } : {}) };
const said = (z: Row): number[] => foretell(model, z.x, z.a, z.b, z.v, z.dep, LAW ? base(z) : undefined, z.load, z.six, z.ch).x;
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
console.log(`${T.length} ticks of the rides and ${A.length} copies to learn from, ${B.length} to check, ${n} terms`);
report('seen', A); if (B.length) report('unseen', B);
/** Inside the rides, from what the balance had: its own estimate of 0.1 s ago, its own six commands, its own steady push. */
for (const file of (process.env.RIDES ?? '').split(',').filter(Boolean)) {
  const rides = new Map<string, any[]>(); for (const l of readFileSync(file, 'utf8').split('\n')) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (d.e6 && d.at) { const k = `${d.script}|${d.wave}`; let q = rides.get(k); if (!q) rides.set(k, (q = [])); q.push(d); } }
  for (const [lo, hi] of [[1.1, 1.8], [1.8, 3], [3, 17]]) {
    const errs: Record<string, number[][]> = {}; const put = (k: string, e: number[]): void => { (errs[k] ??= []).push(e); };
    for (const q of rides.values()) for (let i = 6; i < q.length; i += 1) { const d = q[i]; if (d.t < lo || d.t >= hi || Math.abs(d.t - q[i - 6].t - 0.1) > 0.005) continue;
      const mean = (a: number, b: number, c: number): number => { let s = 0; for (let j = a; j < b; j += 1) s += q[i - 6 + j].u[c]; return s / (b - a); };
      const a = [mean(0, 3, 0), mean(0, 3, 1)], b = [mean(3, 6, 0), mean(3, 6, 1)], bi = [d.at[5], d.at[6]], o = q[i - 6], six = [0, 1, 2, 3, 4, 5].map((j) => q[i - 6 + j].u), z: any = { x: d.e6, a, b, v: o.at[0], dep: o.at[1], rail: o.at[2] };
      const zb = { ...z, a: [a[0] + bi[0], a[1] + bi[1]], b: [b[0] + bi[0], b[1] + bi[1]] };
      const e = (y: number[]): number[] => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => d.x[k] - y[k]);
      put('its own forecast', e(d.xh)); put('the fitted one', e(foretell(model, z.x, a, b, z.v, z.dep, LAW ? d.xh : undefined, (o.load ?? 735.75) / (75 * 9.81), six, [d.at[0] - o.at[0], d.at[1] - o.at[1]]).x)); put('with its push', e(foretell(model, z.x, zb.a, zb.b, z.v, z.dep, LAW ? d.xh : undefined, (o.load ?? 735.75) / (75 * 9.81), six, [d.at[0] - o.at[0], d.at[1] - o.at[1]]).x));
      put('true state then', e(foretell(model, d.x6, a, b, z.v, z.dep, LAW ? d.xh : undefined, (o.load ?? 735.75) / (75 * 9.81), six, [d.at[0] - o.at[0], d.at[1] - o.at[1]]).x)); }
    console.log(`== in the rides of ${file.split('/').slice(-4).join('/')}, ${lo} to ${hi} s: ${errs['the fitted one']?.length ?? 0} ticks. 68 % under | middle (${NAMES.join(' ')})`);
    for (const k of Object.keys(errs)) { const c = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => errs[k].map((e) => e[j])); console.log(`${k.padEnd(17)} ${c.map((z) => (pct(z, 0.68) * D).toFixed(2).padStart(6)).join(' ')} | ${c.map((z) => (z.slice().sort((x, y) => x - y)[z.length >> 1] * D).toFixed(2).padStart(6)).join(' ')}`); }
  }
}
if (out !== '-') { writeFileSync(out, JSON.stringify(model)); console.log('written', out); }
