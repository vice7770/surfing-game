/** How well can the balance know the present from what it has: the ten of 0.1 s ago, its own commands since, and its last forecast's mistake? Each ride is foretold by a fit that has not seen it.
 * usage: node fcfit.mjs <rows `true`...>   env HOLD=wave|file (what is left out together), RIDGE=1e-3 */
import { readFileSync } from 'node:fs';
import { terms } from '../curved';
const D = 180 / Math.PI, files = process.argv.slice(2), RIDGE = Number(process.env.RIDGE ?? 1e-3);
const rides = new Map<string, any[]>();
for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); const k = `${f}|${d.script}|${d.wave}`; (rides.get(k) ?? rides.set(k, []).get(k)!).push(d); }
const NAMES = ['roll', 'roll rate', 'lean', 'lean rate', 'turn', 'slide', 'twist', 'trunk'];
interface Row { key: string; t: number; y: number[]; was: number[]; last: number[]; x6: number[]; du: number[]; v: number; dep: number; pre: number[] }
const rows: Row[] = [];
for (const [k, r] of rides) {
  const [f, , w] = k.split('|');
  for (let n = 12; n < r.length; n += 1) {
    const d = r[n]; if (!d.x6 || !d.at) continue;
    const x6 = d.e6.slice(), u = [1, 2, 3, 4, 5, 6].map((q) => r[n - q].u as number[]);
    rows.push({ key: process.env.HOLD === 'file' ? f : `${f}|${w}`, t: d.t, y: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => d.x[i] - d.xh[i]), was: d.xh, last: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => d.e6[i] - r[n - 6].xh[i]), x6, v: d.at[0], dep: d.at[1], pre: r[n - 6].xh,
      du: [0, 1].flatMap((q) => [(u[0][q] + u[1][q] + u[2][q]) / 3, (u[3][q] + u[4][q] + u[5][q]) / 3]) });
  }
}
const SETS: Record<string, (r: Row) => number[]> = {
  'the last mistake': (r) => r.last,
  'the last mistake, by speed and roll': (r) => [...r.last, ...r.last.map((z) => z * Math.abs(r.x6[0])), ...r.last.map((z) => z * (r.v - 9) / 3)],
  'the ten and the commands': (r) => [...r.x6, r.du[0], r.du[1], r.du[2] / 100, r.du[3] / 100],
  "the law's terms and the commands": (r) => [...terms(r.x6, r.v).slice(0, 26), r.du[0], r.du[1], r.du[2] / 100, r.du[3] / 100],
  'all of it': (r) => { const a = Math.abs(r.x6[0]), w = (r.v - 9) / 3; return [...terms(r.x6, r.v), r.du[0], r.du[1], r.du[2] / 100, r.du[3] / 100, r.du[0] * a, r.du[1] * a, (r.du[2] * a) / 100, (r.du[3] * a) / 100, r.du[0] * w, r.du[1] * w, (r.du[2] * w) / 100, (r.du[3] * w) / 100, ...r.last]; },
};
function solve(A: Float64Array[], b: number[]): number[] { const n = b.length, M = A.map((r, i) => { const z = new Float64Array(n + 1); z.set(r); z[n] = b[i]; return z; }); for (let c = 0; c < n; c += 1) { let p = c; for (let r = c + 1; r < n; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r += 1) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let j = c; j <= n; j += 1) M[r][j] -= f * M[c][j]; } } return M.map((r, i) => r[n] / r[i]); }
const keys = [...new Set(rows.map((r) => r.key))];
const left = new Map<string, number[][]>([['the forecast as it is', rows.map((r) => r.y)]]);
for (const [name, of] of Object.entries(SETS)) {
  const f = rows.map(of), n = f[0].length, out: number[][] = rows.map(() => []);
  // Big single mistakes (a slap, a nose dig) count no more than the 95th percentile's.
  const cut = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const s = rows.map((r) => Math.abs(r.y[i])).sort((a, b) => a - b); return s[Math.floor(0.95 * s.length)]; });
  for (const k of keys) {
    const A = Array.from({ length: n }, () => new Float64Array(n)), B = Array.from({ length: 8 }, () => new Array<number>(n).fill(0));
    rows.forEach((r, q) => { if (r.key === k) return; const z = f[q]; for (let a = 0; a < n; a += 1) if (z[a]) { for (let c = 0; c < n; c += 1) A[a][c] += z[a] * z[c]; for (let i = 0; i < 8; i += 1) B[i][a] += z[a] * Math.max(-cut[i], Math.min(cut[i], r.y[i])); } });
    for (let a = 0; a < n; a += 1) A[a][a] += RIDGE * A[a][a] + 1e-9;
    const w = B.map((b) => solve(A, b));
    rows.forEach((r, q) => { if (r.key === k) out[q] = r.y.map((y, i) => y - w[i].reduce((s, c, a) => s + c * f[q][a], 0)); });
  }
  left.set(name, out);
}
left.set('less the last mistake, whole', rows.map((r) => r.y.map((y, i) => y - r.last[i])));
left.set('less half of it', rows.map((r) => r.y.map((y, i) => y - 0.5 * r.last[i])));
for (const [lo, hi] of [[1.7, 3], [3, 17]]) {
  const at = rows.map((r, i) => i).filter((i) => rows[i].t >= lo && rows[i].t < hi);
  console.log(`== ${lo} to ${hi} s (the stick at 1.8), ${at.length} ticks: 68 % of the mistakes are under (deg, deg/s): ${NAMES.join(' | ')}`);
  for (const [name, l] of left) console.log(name.padEnd(38) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const s = at.map((q) => Math.abs(l[q][i]) * D).sort((a, b) => a - b); return s[Math.floor(0.68 * s.length)].toFixed(2).padStart(7); }).join(''));
}
