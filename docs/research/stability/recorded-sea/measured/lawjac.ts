/** Does a law's slope have the ride's own one-tick answer? And the law that does: the same terms, weighted by the measured slopes (and, lightly, values) instead of the rides' one-step misses.
 * usage: node lawjac.mjs <arms.json> <arm to compare> <out law json | -> <rows.jsonl ...>   env: DEP=0.25,0.36  BODY=two|control  FIX=<kr.json>  RIDGE=  HOLDOUT=wave,..  VALUE=weight */
import { readFileSync, writeFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS, PLANT_SPEEDS, RAIL_PLANT } from '../../../../../src/physics/predictiveBalance';
import { MEASURED_RAIL_ROWS } from '../../../../../src/physics/railRowsData';
import { lawAt, slope, smoothed, terms, missing, type Curved } from '../curved';
const STEP = 1 / 60, D = 180 / Math.PI, R = [1, 3, 4, 5];
const [armsFile, arm, outFile, ...files] = process.argv.slice(2);
if (process.env.FIX) { const fix = JSON.parse(readFileSync(process.env.FIX, 'utf8'));
  for (const [v, k] of Object.entries(fix.straight) as any) { const p = PLANT_SPEEDS[v]; [p.roll[2], p.slip[2], p.yaw[2], p.rate[2]] = k; }
  for (const [a, k] of Object.entries(fix.rail) as any) { const p = RAIL_PLANT[a] ?? (MEASURED_RAIL_ROWS as any)[a]; [p.roll[2], p.slip[2], p.yaw[2], p.rate[2]] = k; } }
const W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, twistLegs: 'braced', railRows: 'G12b', riderBody: process.env.BODY ?? 'two' };
const [d0, d1] = (process.env.DEP ?? '0.25,0.36').split(',').map(Number);
const SIZE = [0.15, 0.8, 0.12, 0.5, 0.4, 0.05, 0.3, 0.5, 0.06, 15, 0.06, 15];
const med = (x: number[]): number => { const s = x.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const rows: any[] = [];
for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"lin"')) { const d = JSON.parse(l); if (d.dep >= d0 && d.dep <= d1 && d.v > 4.5 && d.a.every((r: number[]) => r.every((x) => x !== null && Number.isFinite(x))) && Math.max(...d.miss) < 0.02) { d.key = `${d.script}|${d.wave}`; rows.push(d); } }
for (const d of rows) {
  const q = smoothed((v) => scheduledDesign(Math.max(4, v), Math.max(0, Math.min(0.45, d.dep)), d.rail ?? 0, W), d.v);
  d.base = R.map((i) => [...q.phi[i].slice(0, 10).map((x: number, j: number) => (x - (i === j ? 1 : 0)) / STEP), q.gamma[i][0] / STEP, q.gamma[i][1] / STEP]);
  d.size = d.a.map((r: number[]) => Math.sqrt(r.reduce((s: number, x: number, j: number) => s + (x * SIZE[j]) ** 2, 0)));
  // What one tick does beyond the picture, as accelerations: the measured next state less the picture's.
  d.left = R.map((i, k) => (d.y[i] - d.x[i]) / STEP - d.base[k].reduce((s: number, x: number, j: number) => s + x * (j < 10 ? d.x[j] : d.u[j - 10]), 0));
}
const off = (d: any, m: number[][]): number[] => [0, 1, 2, 3].map((r) => Math.sqrt(m[r].slice(0, 10).reduce((s, x, j) => s + ((x - d.a[r][j]) * SIZE[j]) ** 2, 0)) / d.size[r]);
const N = ['roll acc', 'lean acc', 'turn acc', 'slide rate'];
const report = (name: string, of: (d: any) => number[][], set: any[]): void => {
  const line: string[] = [];
  for (const [lo, hi] of [[0, 8], [8, 16], [16, 26], [26, 60]]) { const q = set.filter((d) => Math.abs(d.x[0]) * D >= lo && Math.abs(d.x[0]) * D < hi); if (q.length < 5) { line.push('-'.padEnd(17)); continue; } const o = q.map((d) => off(d, of(d))); line.push([0, 1, 2, 3].map((r) => (100 * med(o.map((x) => x[r]))).toFixed(0).padStart(3)).join(' ').padEnd(17)); }
  console.log(name.padEnd(34) + line.join(' | '));
};
console.log(`${rows.length} samples at depth ${d0} to ${d1}; off by, % of each row (roll lean turn slide), at a roll of   0-8            | 8-16             | 16-26            | 26+`);
report('the picture', (d) => d.base, rows);
const addSlope = (d: any, c: Curved): number[][] => { const s = slope(c, d.x, d.v, 1); return d.base.map((r: number[], k: number) => r.map((x, j) => (j < 10 ? x + s[R[k]][j] / STEP : x))); };
const arms = JSON.parse(readFileSync(armsFile, 'utf8'));
if (arm !== '-') report(`the picture and ${arm}'s law`, (d) => addSlope(d, lawAt(arms[arm].curved, d.v, d.dep)), rows);
// The fit: for each of the four rows, weights w of the terms so that the slope of w.terms is (measured - picture), each sample's twelve... ten slopes weighed by the states' sizes.
const T = terms(new Array(10).fill(0), 8).length, H = [0.01, 0.1, 0.01, 0.1, 0.05, 0.005, 0.01, 0.1, 0.01, 1], VALUE = Number(process.env.VALUE ?? 0), RIDGE = Number(process.env.RIDGE ?? 3e-4);
for (const d of rows) { d.dt = Array.from({ length: 10 }, (_, j) => { const up = d.x.slice(), dn = d.x.slice(); up[j] += H[j]; dn[j] -= H[j]; const a = terms(up, d.v), b = terms(dn, d.v); return a.map((z: number, i: number) => (z - b[i]) / (2 * H[j])); }); d.f = terms(d.x, d.v); }
function solve(A: number[][], b: number[]): number[] { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c += 1) { let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r += 1) if (r !== c) { const f = M[r][c] / M[c][c]; for (let j = c; j <= n; j += 1) M[r][j] -= f * M[c][j]; } } return M.map((r, i) => r[n] / r[i]); }
function fit(set: any[]): number[][] {
  const w: number[][] = Array.from({ length: T }, () => [0, 0, 0, 0]);
  for (let r = 0; r < 4; r += 1) {
    const A = Array.from({ length: T }, () => new Array<number>(T).fill(0)), b = new Array<number>(T).fill(0);
    for (const d of set) {
      const z = 1 / d.size[r];
      for (let j = 0; j < 10; j += 1) { const g = d.dt[j].map((x: number) => x * SIZE[j] * z), y = (d.a[r][j] - d.base[r][j]) * SIZE[j] * z; for (let i = 0; i < T; i += 1) if (g[i]) { b[i] += g[i] * y; for (let k = 0; k < T; k += 1) A[i][k] += g[i] * g[k]; } }
      if (VALUE > 0) { const g = d.f.map((x: number) => x * z * VALUE), y = d.left[r] * z * VALUE; for (let i = 0; i < T; i += 1) { b[i] += g[i] * y; for (let k = 0; k < T; k += 1) A[i][k] += g[i] * g[k]; } }
    }
    for (let i = 0; i < T; i += 1) A[i][i] += RIDGE * A[i][i] + 1e-9;
    solve(A, b).forEach((x, i) => { w[i][r] = x; });
  }
  return w;
}
const all = fit(rows);
report('the picture and the fitted law', (d) => addSlope(d, { at: [0], law: all }), rows);
const keys = [...new Set(rows.map((d) => d.key))];
// Each ride by a law that has not seen it.
const without = new Map(keys.map((k) => [k, fit(rows.filter((d) => d.key !== k))]));
report('   the same, a ride it has not seen', (d) => addSlope(d, { at: [0], law: without.get(d.key)! }), rows);
// The values: what one tick does beyond the picture, beside what each law says it should (a law fitted on slopes alone never saw them).
const corr = (a: number[], b: number[]): number => { const ma = a.reduce((x, y) => x + y, 0) / a.length, mb = b.reduce((x, y) => x + y, 0) / b.length; let s = 0, sa = 0, sb = 0; a.forEach((x, i) => { s += (x - ma) * (b[i] - mb); sa += (x - ma) ** 2; sb += (b[i] - mb) ** 2; }); return s / Math.sqrt(sa * sb); };
const val = (name: string, of: (d: any) => number[]): void => { const z = rows.map(of); console.log(name.padEnd(34) + [0, 1, 2, 3].map((r) => `${N[r]}: r ${corr(z.map((x) => x[r]), rows.map((d) => d.left[r])).toFixed(2)}, left ${Math.sqrt(med(rows.map((d, i) => (d.left[r] - z[i][r]) ** 2))).toFixed(2)} of ${Math.sqrt(med(rows.map((d) => d.left[r] ** 2))).toFixed(2)}`).join(' | ')); };
const say = (c: Curved, d: any): number[] => { const m = missing(c, d.x, d.v, 1); return R.map((i) => m[i] / STEP); };
console.log('values, one tick beyond the picture (rad/s2, rad/s): correlation with the law\'s, and the middle size left over');
if (arm !== '-') val(`${arm}'s law`, (d) => say(lawAt(arms[arm].curved, d.v, d.dep), d));
val('the fitted law, unseen ride', (d) => say({ at: [0], law: without.get(d.key)! }, d));
// What is left of the values by the law of the slopes alone: is it the water's slope across the board?
const ENV: Record<string, (d: any) => number[]> = {
  'nothing': () => [], 'the slope across': (d) => [d.cs / D], '+ by speed': (d) => [d.cs / D, (d.cs / D) * (d.v - 8) / 3], '+ the slope along by roll, by turn': (d) => [d.cs / D, (d.cs / D) * (d.v - 8) / 3, (d.al / D) * d.x[0], (d.al / D) * d.x[4], (d.al / D) * d.x[2]],
  '+ roll and lean again': (d) => [d.cs / D, (d.cs / D) * (d.v - 8) / 3, (d.al / D) * d.x[0], (d.al / D) * d.x[4], (d.al / D) * d.x[2], d.x[0], d.x[2], d.x[4], d.x[5]],
};
console.log('what is left of the values by the law of the slopes (unseen ride), explained by:');
for (const [name, env] of Object.entries(ENV)) {
  const out: string[] = [];
  for (let r = 0; r < 4; r += 1) {
    const y = rows.map((d) => d.left[r] - say({ at: [0], law: without.get(d.key)! }, d)[r]), g = rows.map(env), n = g[0].length;
    const errs = rows.map((d, i) => { if (n === 0) return y[i]; return 0; });
    const coef = new Map<string, number[]>();
    if (n > 0) for (const k of keys) { const A = Array.from({ length: n }, () => new Array<number>(n).fill(0)), b = new Array<number>(n).fill(0); rows.forEach((d, i) => { if (d.key === k) return; for (let a = 0; a < n; a += 1) { b[a] += g[i][a] * y[i]; for (let c = 0; c < n; c += 1) A[a][c] += g[i][a] * g[i][c]; } }); for (let a = 0; a < n; a += 1) A[a][a] *= 1 + 1e-6; coef.set(k, solve(A, b)); }
    if (n > 0) rows.forEach((d, i) => { errs[i] = y[i] - coef.get(d.key)!.reduce((s, c, a) => s + c * g[i][a], 0); });
    const ss = (z: number[]): number => z.reduce((s, x) => s + x * x, 0);
    out.push(`${N[r]}: left ${(100 * Math.sqrt(ss(errs) / ss(rows.map((d) => d.left[r])))).toFixed(0)}%${n === 1 ? ` (x ${med([...coef.values()].map((c) => c[0])).toPrecision(3)})` : ''}`);
  }
  console.log('  ' + name.padEnd(36) + out.join(' | '));
}
if (outFile !== '-') { writeFileSync(outFile, JSON.stringify(all)); console.log('law written', T, 'terms'); }
