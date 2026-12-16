/** How the loop of `loop.ts` swings with other costs of the balance, its forecast its own. One cost at a time doubled and halved, or a search (`SEARCH=<tries>`).
 * usage: node loopcost.mjs <arms.json> <arm> <rows.jsonl ...>  env V=8,13 EACH=25 */
import { readFileSync, writeFileSync } from 'node:fs';
import { scheduledDesign } from '../../../../../src/physics/predictiveBalance';
import { lawAt, slope, smoothed, turnAt } from '../curved';
import { add, gainsFor, loop, plantOf, runOn, samples, swings, W0 } from './loop';
const D = 180 / Math.PI, NAMES = ['roll', 'rollrate', 'lean', 'leanrate', 'turn', 'slide', 'twist', 'trunk', 'ankle', 'trunk push'];
const med = (x: number[]): number => { const s = x.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const [armsFile, name, ...files] = process.argv.slice(2), cv = JSON.parse(readFileSync(armsFile, 'utf8'))[name].curved;
const V = (process.env.V ?? '8,13').split(',').map(Number) as [number, number], EACH = Number(process.env.EACH ?? 25);
const rows = samples(files, V), bins: [number, number][] = [[0, 8], [8, 24], [24, 45]];
interface P { p: any; on: any; phi: number[][]; gamma: number[][]; aim: number[][]; filter: any; l: any }
const sets = bins.map(([a, b]) => { const set = rows.filter((d) => Math.abs(d.x[0]) * D >= a && Math.abs(d.x[0]) * D < b), each = Math.max(1, Math.floor(set.length / EACH)); return set.filter((_, i) => i % each === 0).slice(0, EACH).map((d): P => {
  const side = Math.sign(d.x[2]) || 1, q = smoothed((v) => scheduledDesign(Math.max(4, v), Math.min(0.45, d.dep), d.rail ?? 0, W0), d.v), p = plantOf(d, q), c = lawAt(cv, d.v, d.dep);
  const t = turnAt(c, q, side * 35 / D, 0, d.v, 1), phi = add(q.phi, slope(c, d.x, d.v, 1));
  return { p, on: runOn(phi, q.gamma), phi, gamma: q.gamma, aim: add(q.phi, slope(c, t.x, d.v, 1)), filter: { phi, gamma: q.gamma, l: q.l, c: q.c }, l: undefined };
}); });
/** The loop's worst swing (0.8 to 5 a second) and its growth over the samples of a bin. */
export function judge(f: number[]): { z: number[]; g: number[]; w: number[] }[] {
  const w = { ...W0, stateScale: W0.stateScale.map((s: number, i: number) => s * f[i]), commandScale: W0.commandScale.map((s: number, i: number) => s * f[8 + i]) };
  return sets.map((set) => { const z: number[] = [], g: number[] = [], k0: number[] = []; for (const s of set) { const k = gainsFor(s.aim, s.gamma, w); k0.push(Math.abs(k[0][2])); try { const m = swings(loop(s.p, s.on, k, cv.sure ? undefined : s.filter)); g.push(Math.max(...m.map((q) => q.grow))); const q = m.filter((e) => e.hz > 0.8 && e.hz < 5).sort((x, y) => x.damp - y.damp)[0]; z.push(q ? q.damp : 1); } catch { z.push(0); g.push(9); } } return { z, g, w: k0 }; });
}
const tell = (n: string, r: { z: number[]; g: number[]; w: number[] }[]): void => console.log(n.padEnd(22) + r.map((b) => { const s = b.z.slice().sort((x, y) => x - y); return `| damping ${med(b.z).toFixed(2)} worst ${s[Math.floor(s.length / 10)].toFixed(2)} growth ${med(b.g).toFixed(1).padStart(5)} gain ${med(b.w).toFixed(2)} `; }).join(''));
const one = new Array<number>(10).fill(1);
console.log(`${name}: rolled ${bins.map((b) => b.join('-')).join(', ')} deg`); tell('as it is', judge(one));
if (!process.env.SEARCH) for (let i = 0; i < 10; i += 1) for (const m of [2, 0.5]) { const f = one.slice(); f[i] = m; tell(`${NAMES[i]} x${m}`, judge(f)); }
else {
  // A plain (mu, lambda) search over the ten costs' logarithms: the score is the middle damping, up to 0.6, of the three bins with the worst tenth counted too, and the growth over -1 a second taken off.
  const score = (f: number[]): number => judge(f).reduce((s, b) => { const z = b.z.slice().sort((x, y) => x - y), g = b.g.slice().sort((x, y) => x - y); return s + Math.min(0.6, med(b.z)) + Math.min(0.5, z[Math.floor(z.length / 10)]) - 0.15 * Math.max(0, med(b.g) + 1.2) - 0.05 * Math.max(0, g[Math.floor(0.9 * g.length)] - 0.5); }, 0);
  let seed = 7; const rnd = (): number => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }, gauss = (): number => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  let mean = new Array<number>(10).fill(0), sd = new Array<number>(10).fill(0.5), best = { s: -9, f: one };
  const tries = Number(process.env.SEARCH), pop = 16;
  for (let n = 0; n < tries; n += 1) {
    const all = Array.from({ length: pop }, () => mean.map((m, i) => Math.max(-1.6, Math.min(1.6, m + sd[i] * gauss())))).map((x) => { const f = x.map(Math.exp); return { x, f, s: score(f) }; }).sort((a, b) => b.s - a.s);
    if (all[0].s > best.s) best = { s: all[0].s, f: all[0].f };
    const top = all.slice(0, 5); const next = mean.map((_, i) => top.reduce((s, a) => s + a.x[i], 0) / 5);
    sd = sd.map((z, i) => Math.max(0.05, 0.6 * z + 0.4 * Math.sqrt(top.reduce((s, a) => s + (a.x[i] - mean[i]) ** 2, 0) / 5))); mean = next;
    if (n % 5 === 4) console.log(`  round ${n + 1}: best ${best.s.toFixed(3)}`);
  }
  tell('found', judge(best.f)); const mid = mean.map(Math.exp); tell('the middle', judge(mid));
  console.log('found  ' + best.f.map((z, i) => `${NAMES[i]} x${z.toFixed(2)}`).join(', ')); console.log('middle ' + mid.map((z, i) => `${NAMES[i]} x${z.toFixed(2)}`).join(', '));
  if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify({ found: best.f, middle: mid }));
}
