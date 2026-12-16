/** The gains three pictures give at the rides' own states, and what each does on the ride's own one-tick answer (no senses, no delay).
 * usage: node gains.mjs <arms.json> <rows.jsonl ...>  env DEP=0.25,0.36 W='{"twistLegs":"braced"}' */
import { readFileSync } from 'node:fs';
import { scheduledDesign, DEFAULT_WEIGHTS, dlqr } from '../../../../../src/physics/predictiveBalance';
import { lawAt, slope, smoothed, turnAt } from '../curved';
const STEP = 1 / 60, D = 180 / Math.PI, R = [1, 3, 4, 5];
const [armsFile, ...files] = process.argv.slice(2);
const W: any = { ...DEFAULT_WEIGHTS, plantFloor: 6, twistLegs: 'braced', railRows: 'G12b', riderBody: 'two' };
const [d0, d1] = (process.env.DEP ?? '0.25,0.36').split(',').map(Number);
const arms = JSON.parse(readFileSync(armsFile, 'utf8'));
const rows: any[] = [];
for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) if (l.startsWith('{"kind":"lin"')) { const d = JSON.parse(l); if (d.dep >= d0 && d.dep <= d1 && d.v > 5.2 && d.a.every((r: number[]) => r.every((x) => Number.isFinite(x) && x !== null))) rows.push(d); }
const gains = (phi: number[][], gamma: number[][], w: any): number[][] => dlqr(phi, gamma, Array.from({ length: 10 }, (_, a) => Array.from({ length: 10 }, (_x, b) => (a === b && a < 8 ? STEP / w.stateScale[a] ** 2 : 0))), [[(w.rho * STEP) / w.commandScale[0] ** 2, 0], [0, (w.rho * STEP) / w.commandScale[1] ** 2]]);
/** The growth of a closed loop, per second: the size after 60 ticks' power, by repeated squaring on a random start. */
function grow(phi: number[][], gamma: number[][], k: number[][]): number {
  const n = 10, a = phi.map((r, i) => r.map((x, j) => x - gamma[i][0] * k[0][j] - gamma[i][1] * k[1][j]));
  let m = a; let logs = 0, t = 1;
  for (let q = 0; q < 10; q += 1) { const z = m.map((r) => Array.from({ length: n }, (_, j) => { let s = 0; for (let l = 0; l < n; l += 1) s += r[l] * m[l][j]; return s; })); const big = Math.max(...z.flat().map(Math.abs)); m = z.map((r) => r.map((x) => x / big)); logs = 2 * logs + Math.log(big); t *= 2; }
  return (logs / t) * 60;
}
const med = (x: number[]): number => { const s = x.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const names = ['roll', 'rollrate', 'lean', 'leanrate', 'turn', 'slide', 'twist', 'trunk', 'anklelag', 'trunklag'];
const bins: [number, number, number, number][] = [[5.5, 7.5, 0, 10], [5.5, 7.5, 10, 45], [7.5, 10, 0, 8], [7.5, 10, 8, 16], [7.5, 10, 16, 26], [7.5, 10, 26, 60], [10, 12.5, 0, 10], [10, 12.5, 10, 45]];
for (const [v0, v1, r0, r1] of bins) {
  const set = rows.filter((d) => d.v >= v0 && d.v < v1 && Math.abs(d.x[0]) * D >= r0 && Math.abs(d.x[0]) * D < r1); if (set.length < 6) continue;
  const out: Record<string, { k: number[][][]; g: number[] }> = {};
  const put = (n: string, k: number[][], phi: number[][], gamma: number[][]): void => { (out[n] ??= { k: [], g: [] }).k.push(k); out[n].g.push(grow(phi, gamma, k)); };
  for (const d of set.filter((_, i) => i % Math.ceil(set.length / 40) === 0)) {
    const side = Math.sign(d.x[2]) || 1, q = smoothed((v) => scheduledDesign(Math.max(4, v), Math.min(0.45, d.dep), d.rail ?? 0, W), d.v);
    const phi = q.phi.map((r: number[]) => r.slice()), gamma = q.gamma.map((r: number[]) => r.slice());
    R.forEach((i, k) => { for (let j = 0; j < 10; j += 1) phi[i][j] = (i === j ? 1 : 0) + STEP * d.a[k][j]; gamma[i][0] = STEP * d.a[k][10]; gamma[i][1] = STEP * d.a[k][11]; });
    const own = scheduledDesign(Math.max(4, d.v), Math.min(0.45, d.dep), Math.min(12 / D, d.rail ?? 0), { ...W, twistLegs: undefined } as any);
    put('none', [new Array(10).fill(0), new Array(10).fill(0)], phi, gamma);
    put('today', own.k, phi, gamma);
    const c = lawAt(arms.H1.curved, d.v, d.dep), t = turnAt(c, q, side * 40 / D, 0, d.v, 1);
    const s = slope(c, t.x, d.v, 1); put('H1', gains(q.phi.map((r: number[], i: number) => r.map((x, j) => x + s[i][j])), q.gamma, W), phi, gamma);
    put('measured', gains(phi, gamma, W), phi, gamma);
  }
  console.log(`== ${v0}-${v1} m/s, rolled ${r0}-${r1} deg, ${set.length} samples`);
  for (const [n, o] of Object.entries(out)) console.log(`${n.padEnd(9)} growth ${med(o.g).toFixed(2).padStart(6)} /s | ankle ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((j) => med(o.k.map((k) => k[0][j])).toFixed(j === 9 ? 4 : 2).padStart(6)).join('')} | trunk ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((j) => med(o.k.map((k) => k[1][j])).toFixed(j === 9 ? 2 : 0).padStart(6)).join('')}`);
}
console.log('columns', names.join(' '));
