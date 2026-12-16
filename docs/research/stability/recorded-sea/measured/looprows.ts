/** Which part of the forecast makes the loop swing: the loop of `loop.ts` with one state's forecast at a time made true, or one column of it.
 * usage: node looprows.mjs <arms.json> <arm> <rows.jsonl ...>  env V=8,13 ROLL=0,8,16,24,45 */
import { readFileSync } from 'node:fs';
import { scheduledDesign } from '../../../../../src/physics/predictiveBalance';
import { lawAt, slope, smoothed, turnAt } from '../curved';
import { foretell } from '../foretell';
import { netSays } from '../net';
import { add, gainsFor, loop, plantOf, runOn, samples, swings, W0, type Fore } from './loop';
const D = 180 / Math.PI, NAMES = ['roll', 'rollrate', 'lean', 'leanrate', 'turn', 'slide', 'twist', 'trunk', 'lagA', 'lagT'];
const med = (x: number[]): number => { const s = x.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const [armsFile, name, ...files] = process.argv.slice(2), arm = JSON.parse(readFileSync(armsFile, 'utf8'))[name], cv = arm.curved;
const V = (process.env.V ?? '8,13').split(',').map(Number) as [number, number], rolls = (process.env.ROLL ?? '8,24,45').split(',').map(Number);
const rows = samples(files, V);
export function foreOf(cvx: any, d: any, q: any): Fore {
  const c = lawAt(cvx, d.v, d.dep), on = runOn(add(q.phi, slope(c, d.x, d.v, 1)), q.gamma);
  if (!cvx.fore && !cvx.net) return on;
  const u0 = d.u, z = (x: number[], a: number[], b2: number[]): number[] => { if (cvx.net) return netSays(cvx.net, x, [a, a, a, b2, b2, b2], d.v, d.dep, (d.load ?? 735.75) / 735.75, d); const s = on.x.map((r, i) => r.reduce((m, w, j) => m + w * x[j], 0) + on.u.reduce((m, w, j) => m + w[i][0] * (j < 3 ? a : b2)[0] + w[i][1] * (j < 3 ? a : b2)[1], 0)); return foretell(cvx.fore, x, a, b2, d.v, d.dep, s, (d.load ?? 735.75) / 735.75, [a, a, a, b2, b2, b2]).x; };
  const M0 = (a: number, b: number): number[][] => Array.from({ length: a }, () => new Array<number>(b).fill(0));
  const fx = M0(10, 10), f1 = M0(10, 2), f2 = M0(10, 2), sz = [0.02, 0.1, 0.02, 0.1, 0.05, 0.01, 0.02, 0.1, 0.01, 2], uz = [0.02, 3];
  for (let j = 0; j < 10; j += 1) { const a = d.x.slice(), b2 = d.x.slice(); a[j] += sz[j]; b2[j] -= sz[j]; const y1 = z(a, u0, u0), y2 = z(b2, u0, u0); for (let i = 0; i < 10; i += 1) fx[i][j] = (y1[i] - y2[i]) / 2 / sz[j]; }
  for (let j = 0; j < 2; j += 1) { const a = u0.slice(), b2 = u0.slice(); a[j] += uz[j]; b2[j] -= uz[j]; const p1 = z(d.x, a, u0), p2 = z(d.x, b2, u0), q1 = z(d.x, u0, a), q2 = z(d.x, u0, b2); for (let i = 0; i < 10; i += 1) { f1[i][j] = (p1[i] - p2[i]) / 2 / uz[j]; f2[i][j] = (q1[i] - q2[i]) / 2 / uz[j]; } }
  for (const i of [8, 9]) fx[i] = on.x[i].slice();
  return { x: fx, u: [0, 1, 2, 3, 4, 5].map((j) => (j < 3 ? f1 : f2).map((r, i) => (i >= 8 ? on.u[j][i].slice() : r.map((w) => w / 3)))) };
}
for (let b = 0; b < rolls.length - 1; b += 1) {
  const set = rows.filter((d) => Math.abs(d.x[0]) * D >= rolls[b] && Math.abs(d.x[0]) * D < rolls[b + 1]), each = Math.ceil(set.length / 40);
  const out: Record<string, { g: number[]; z: number[]; h: number[] }> = {};
  const put = (n: string, m: number[][]): void => { let s; try { s = swings(m); } catch { return; } const o = (out[n] ??= { g: [], z: [], h: [] }); o.g.push(Math.max(...s.map((q) => q.grow))); const f = s.filter((q) => q.hz > 1.3 && q.hz < 5).sort((x, y) => x.damp - y.damp)[0]; o.z.push(f ? f.damp : 1); if (f) o.h.push(f.hz); };
  // how far the forecast is off: each column (a state or a command of 0.1 s ago) in each row, in the sizes below
  const SZ = [0.15, 0.8, 0.12, 0.5, 0.4, 0.05, 0.3, 0.5, 0.06, 15], US = [0.06, 15], OUT = [1, 3, 4], off = OUT.map(() => new Array<number>(14).fill(0).map(() => [] as number[]));
  for (const d of set.filter((_, i) => i % each === 0)) {
    const side = Math.sign(d.x[2]) || 1, q = smoothed((v) => scheduledDesign(Math.max(4, v), Math.min(0.45, d.dep), d.rail ?? 0, W0), d.v), p = plantOf(d, q);
    const c = lawAt(cv, d.v, d.dep), t = turnAt(c, q, side * 35 / D, 0, d.v, 1), k = gainsFor(add(q.phi, slope(c, t.x, d.v, 1)), q.gamma, W0);
    const own = foreOf(cv, d, q), tru = runOn(p.a, p.b);
    put('its own forecast', loop(p, own, k)); put('the true one', loop(p, tru, k));
    for (let i = 0; i < 8; i += 1) put(`true in the ${NAMES[i]}`, loop(p, { x: own.x.map((r, j) => (j === i ? tru.x[j] : r)), u: own.u.map((m, n) => m.map((r, j) => (j === i ? tru.u[n][j] : r))) }, k));
    for (const g of [[0, 1], [2, 3], [4, 5], [0, 1, 2, 3], [1, 3, 4]]) put(`true in ${g.map((i) => NAMES[i]).join('+')}`, loop(p, { x: own.x.map((r, j) => (g.includes(j) ? tru.x[j] : r)), u: own.u.map((m, n) => m.map((r, j) => (g.includes(j) ? tru.u[n][j] : r))) }, k));
    for (let j = 0; j < 10; j += 1) put(`true from the ${NAMES[j]} of then`, loop(p, { x: own.x.map((r, i) => r.map((z, m) => (m === j ? tru.x[i][j] : z))), u: own.u }, k));
    put('true from the commands', loop(p, { x: own.x, u: tru.u }, k));
    OUT.forEach((i, n) => { for (let j = 0; j < 10; j += 1) off[n][j].push((own.x[i][j] - tru.x[i][j]) * SZ[j] * D); for (let h = 0; h < 2; h += 1) for (let w = 0; w < 2; w += 1) off[n][10 + 2 * w + h].push([0, 1, 2].reduce((s, m) => s + own.u[3 * w + m][i][h] - tru.u[3 * w + m][i][h], 0) * US[h] * D); });
  }
  console.log(`== ${name}, rolled ${rolls[b]}-${rolls[b + 1]} deg, ${set.length} samples`);
  for (const [n, o] of Object.entries(out)) console.log(`  ${n.padEnd(34)} damping ${med(o.z).toFixed(2)} (worst tenth ${o.z.slice().sort((x, y) => x - y)[Math.floor(o.z.length / 10)].toFixed(2)}) at ${med(o.h).toFixed(1)} a second, growth ${med(o.g).toFixed(1)}`);
  console.log('  off by, deg/s (middle value), a state or command of usual size:'); console.log('  ' + ''.padEnd(10) + [...NAMES, 'uA1', 'uT1', 'uA2', 'uT2'].map((s) => s.padStart(9)).join(''));
  OUT.forEach((i, n) => console.log('  ' + NAMES[i].padEnd(10) + off[n].map((v) => med(v).toFixed(1).padStart(9)).join('')));
}
