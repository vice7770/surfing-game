/** The law of the face: what the level picture leaves out of how the board's roll, the lean, the turn and the slide change, where the water under the board tilts across it. Fitted on every tick of rides written with
 * `told.log: 'water'`, in terms that turn over with the side; judged on waves the fit has not seen, on means over `WIN` ticks (what goes on for long is what moves him).
 * usage: node facefit.mjs <out.json | -> <arms file> <arm> <rows `true`...>   env WIN=12 RIDGE=1e-2 FROM=1 SETS=<parts of the sets' names, all unless given> KEEP=<the set to write, the last unless given> */
import { readFileSync, writeFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS } from '../../../../../src/physics/predictiveBalance';
import { lawAt, missing, smoothed, faceTerms } from '../curved';
const D = 180 / Math.PI, STEP = 1 / 60, [out, arms, arm, ...files] = process.argv.slice(2), WIN = Number(process.env.WIN ?? 12), RIDGE = Number(process.env.RIDGE ?? 1e-2), FROM = Number(process.env.FROM ?? 1);
const A = JSON.parse(readFileSync(arms, 'utf8'))[arm].curved, W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, railRows: 'G12b', riderBody: 'two', twistLegs: 'braced' }, ROWS = [1, 3, 4, 5];
interface Row { wave: string; ride: string; t: number; x: number[]; tilt: number; v: number; y: number[]; surf: number[]; f: number[] }
const ticks: Row[] = [];
for (const f of files) {
  const rides = new Map<string, any[]>();
  for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (!d.at || !d.w) continue; const k = `${f}|${d.wave}|${d.script}`; let q = rides.get(k); if (!q) rides.set(k, q = []); q.push(d); }
  for (const [ride, q] of rides) for (let i = 0; i + 1 < q.length; i += 1) {
    const d = q[i], z = q[i + 1]; if (d.t < FROM || Math.abs(z.t - d.t - STEP) > 0.004 || (d.w.lens ?? 0) > 0 || d.w.wet < 0.1) continue;
    const tilt = -d.w.cs / D, v = Math.max(3, d.v - d.w.fa), depth = d.at[1], dd = smoothed((s) => scheduledDesign(Math.max(4, s), Math.min(0.45, depth), d.at[2], W), v), c = lawAt(A, v, depth);
    const on = (x: number[]): number[] => { const m = missing(c, x, v, 1); return dd.phi.map((row: number[], a: number) => { let s = dd.gamma[a][0] * d.u[0] + dd.gamma[a][1] * d.u[1] + m[a]; for (let b = 0; b < 10; b += 1) s += row[b] * x[b]; return s; }); };
    const was = on(d.x), w = d.x.slice(); w[0] -= tilt; w[2] -= tilt; const wet = on(w);
    ticks.push({ wave: ride.split('|').slice(0, 2).join('|'), ride, t: d.t, x: d.x, tilt, v, y: ROWS.map((k) => (z.x[k] - was[k]) / STEP), surf: ROWS.map((k) => (z.x[k] - wet[k]) / STEP), f: faceTerms(d.x, tilt, v) });
  }
}
const waves = [...new Set(ticks.map((r) => r.wave))], n = ticks[0].f.length;
console.log(`${ticks.length} ticks, ${new Set(ticks.map((r) => r.ride)).size} rides, ${waves.length} waves, ${n} terms`);
function solve(q: Row[], use: boolean[]): number[][] {
  const at = use.map((u, i) => (u ? i : -1)).filter((i) => i >= 0), m = at.length;
  return ROWS.map((_, k) => {
    // Single big misses (a slap, a fin out of the water) count no more than the 90th percentile's.
    const s = q.map((r) => Math.abs(r.y[k])).sort((a, b) => a - b), cut = s[Math.floor(0.9 * s.length)], M = Array.from({ length: m }, () => new Array<number>(m + 1).fill(0));
    for (const r of q) { const y = Math.max(-cut, Math.min(cut, r.y[k])); for (let a = 0; a < m; a += 1) { const z = r.f[at[a]]; if (z === 0) continue; for (let b = 0; b < m; b += 1) M[a][b] += z * r.f[at[b]]; M[a][m] += z * y; } }
    for (let a = 0; a < m; a += 1) M[a][a] = M[a][a] * (1 + RIDGE) + 1e-9;
    for (let c = 0; c < m; c += 1) { let p = c; for (let r = c + 1; r < m; r += 1) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < m; r += 1) if (r !== c) { const w = M[r][c] / M[c][c]; for (let j = c; j <= m; j += 1) M[r][j] -= w * M[c][j]; } }
    const w = new Array<number>(n).fill(0); at.forEach((i, a) => { w[i] = M[a][m] / M[a][a]; }); return w;
  });
}
const means = (of: (r: Row, k: number) => number): number[][] => { const o: number[][] = ROWS.map(() => []); for (let i = 0; i + WIN <= ticks.length;) { if (ticks[i + WIN - 1].ride !== ticks[i].ride) { i += 1; continue; } for (let k = 0; k < 4; k += 1) { let s = 0; for (let j = 0; j < WIN; j += 1) s += of(ticks[i + j], k); o[k].push(s / WIN); } i += WIN; } return o; };
const p = (a: number[], z: number): string => { const s = a.map(Math.abs).sort((x, y) => x - y); return (s[Math.floor(z * s.length)] * D).toFixed(0).padStart(5); };
const say = (name: string, o: number[][]): void => console.log(`${name.padEnd(44)} ${o.map((a) => `${p(a, 0.5)} ${p(a, 0.68)} ${p(a, 0.9)}`).join(' | ')}`);
console.log(`what is left out, the middle, 68 % and 90 %, means over ${WIN} ticks:            the board rolls |   the body leans |   the nose turns | the board slides`);
say('the level picture', means((r, k) => r.y[k])); say('all counted from the surface', means((r, k) => r.surf[k]));
const SETS: [string, number[]][] = [['the tilt', [0]], ['the tilt, by side', [0, 1]], ['... by speed', [0, 1, 2, 3]], ['... by its size', [0, 1, 4, 5]], ['... by the roll against the water', [0, 1, 6, 7]], ['all of them', [...Array(n).keys()]]];
let best: number[][] = [];
const ONLY = process.env.SETS?.split(',');
for (const [name, set] of SETS.filter(([s]) => !ONLY || ONLY.some((o) => s.includes(o)))) {
  const use = Array.from({ length: n }, (_, i) => set.includes(i)), cs = new Map(waves.map((w) => [w, solve(ticks.filter((r) => r.wave !== w), use)]));
  say(name, means((r, k) => r.y[k] - cs.get(r.wave)![k].reduce((s, c, i) => s + c * r.f[i], 0)));
  best = solve(ticks, use); if (process.env.KEEP && name === process.env.KEEP) writeFileSync(out, JSON.stringify(best)); console.log('      ' + best.map((row, k) => ['roll', 'lean', 'turn', 'slide'][k] + ' ' + row.map((z) => (z === 0 ? '.' : z.toFixed(k === 3 ? 2 : 1))).join(' ')).join(' | '));
}
if (out !== '-' && !process.env.KEEP) writeFileSync(out, JSON.stringify(best));
