/** Teaches `net.ts` on the copies of `explore.ts` and the rides' own ticks, and checks it on a sea it has not seen, beside the formula.
 * usage: node nettrain.mjs <out.json | -> <train rows,...> <check rows,...>   env H=48,48 ROUNDS=60 MORE=vy,al,nose,wet CROSS=on DIFF=1 RIDE=0.3 FORM=<formula.json> LR=0.003 DECAY=1e-5 SEED=1 FROM=<net.json: go on from it, with its own layers; ROUNDS=0 only checks it> */
import { readFileSync, writeFileSync } from 'node:fs';
import { foretell, foreBase } from '../foretell';
import { netSays, pass, reads, OUT, type Net } from '../net';
const D = 180 / Math.PI, NAMES = ['roll', 'r.rate', 'lean', 'l.rate', 'turn', 'slide', 'twist', 'trunk'];
const [out, train, check] = process.argv.slice(2), E = process.env;
const H = (E.H ?? '48,48').split(',').map(Number) as [number, number], ROUNDS = Number(E.ROUNDS ?? 60), MORE = (E.MORE ?? '').split(',').filter(Boolean), CROSS = E.CROSS === 'on', DIFF = Number(E.DIFF ?? 1), RIDE = Number(E.RIDE ?? 0.3), LR = Number(E.LR ?? 0.003), DECAY = Number(E.DECAY ?? 1e-5);
let seed = Number(E.SEED ?? 1) * 7919; const rnd = (): number => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, gauss = (): number => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
interface One { x: number[]; six: number[][]; y: number[]; v: number; dep: number; load: number; look: Record<string, number>; t: number; ch?: number[] }
type Group = { one: One[]; w: number };
const six = (a: number[], b: number[]): number[][] => [a, a, a, b, b, b];
const fine = (z: number[]): boolean => z.every(Number.isFinite);
function read(list: string, ride: number): { groups: Group[]; ticks: Group[] } {
  const groups: Group[] = [], ticks: Group[] = [];
  for (const f of list.split(',')) {
    const rides = new Map<string, any[]>(), lines = readFileSync(f, 'utf8').split('\n'), at = new Map<string, number[]>();
    for (const l of lines) if (l.startsWith('{"kind":"true"')) { const d = JSON.parse(l); if (!d.at) continue; const k = `${d.script}|${d.wave}`; let q = rides.get(k); if (!q) rides.set(k, (q = [])); q.push(d); at.set(`${k}|${d.t.toFixed(2)}`, d.at); }
    for (const l of lines) if (l.startsWith('{"kind":"exp"')) {
      const d = JSON.parse(l), look = { vy: d.vy, al: d.al, nose: d.nose, wet: d.wet, sl: d.sl, cs: d.cs }, k = `${d.script}|${d.wave}`, o = at.get(`${k}|${d.t.toFixed(2)}`), o2 = at.get(`${k}|${(d.t + 0.1).toFixed(2)}`); if (o) { (look as Record<string, number>).pr = o[8] * D; (look as Record<string, number>).lf = o[7]; } else if (MORE.includes('pr') || MORE.includes('lf')) continue;
      const one: One[] = d.c.filter((c: any) => fine([...c.x, ...c.y, ...c.a, ...c.b])).map((c: any) => ({ x: c.x, six: six(c.a, c.b), y: c.y, v: d.at[0], dep: d.at[1], load: d.load / 735.75, look, t: d.t, ch: o && o2 ? [o2[0] - o[0], o2[1] - o[1]] : undefined }));
      if (one.length > 1) groups.push({ one, w: 1 });
    }
    if (ride > 0 && MORE.length === 0 && !CROSS) for (const q of rides.values()) for (let i = 6; i < q.length; i += 4) { const d = q[i], o = q[i - 6]; if (!d.x6 && !o.x) continue; if (Math.abs(d.t - o.t - 0.1) > 0.005) continue; ticks.push({ one: [{ x: d.x6 ?? o.x, six: [0, 1, 2, 3, 4, 5].map((j) => q[i - 6 + j].u), y: d.x, v: o.at[0], dep: o.at[1], load: (o.load ?? 735.75) / 735.75, look: {}, t: o.t }], w: ride }); }
  }
  return { groups, ticks };
}
const pct = (a: number[], p: number): number => { const s = a.map(Math.abs).sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const A = read(train, RIDE), B = check ? read(check, 0) : { groups: [], ticks: [] };
const off = (o: One): number[] => { const m = (k: number, f: number, t: number): number => (o.six[f][k] + o.six[f + 1][k] + o.six[t - 1][k]) / 3, y = foreBase(o.x, [m(0, 0, 3), m(1, 0, 3)], [m(0, 3, 6), m(1, 3, 6)]); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => o.y[i] - y[i]); };
const all = A.groups.flatMap((g) => g.one.map(off)), s = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Math.max(1e-4, 0.4 * pct(all.map((r) => r[i]), 0.68)));
const odd = 12 + (CROSS ? 1 : 0), even = 3 + MORE.length, I = odd + even + 1, [H1, H2] = H;
const fresh = (a: number, b: number, g: number): number[] => Array.from({ length: a * b }, () => g * gauss() / Math.sqrt(b));
const from: Net | undefined = E.FROM ? JSON.parse(readFileSync(E.FROM, 'utf8')) : undefined;
const net: Net = from ?? { odd, even, h: H, w1: fresh(H1, I, 0.8), w2: fresh(H2, H1 + 1, 1), w3: fresh(OUT, H2 + 1, 0.05), lin: new Array(OUT * odd).fill(0), s, more: MORE, cross: CROSS };
const P: number[][] = [net.w1, net.w2, net.w3, net.lin], G = P.map((p) => new Float64Array(p.length)), M1 = P.map((p) => new Float64Array(p.length)), M2 = P.map((p) => new Float64Array(p.length));
interface Ready { a: Float64Array[]; b: Float64Array[]; y: number[][]; w: number }
const ready = (g: Group): Ready => { const a: Float64Array[] = [], b: Float64Array[] = [], y: number[][] = []; for (const o of g.one) { const { z, c } = reads(o.x, o.six, o.v, o.dep, o.load, net, o.look), p = new Float64Array(I), q = new Float64Array(I); for (let j = 0; j < odd; j += 1) { p[j] = z[j]; q[j] = -z[j]; } for (let j = 0; j < even; j += 1) { p[odd + j] = c[j]; q[odd + j] = c[j]; } p[I - 1] = 1; q[I - 1] = 1; a.push(p); b.push(q); y.push(off(o).map((v, i) => v / s[i])); } return { a, b, y, w: g.w }; };
const R = [...A.groups, ...A.ticks].map(ready);
const K = 3; // the knee of the count: further off than this many sizes counts less and less
const pull = (e: number): number => e / Math.sqrt(1 + (e / K) ** 2);
const h1a = new Float64Array(H1 + 1), h2a = new Float64Array(H2 + 1), h1b = new Float64Array(H1 + 1), h2b = new Float64Array(H2 + 1), pa = new Float64Array(OUT), pb = new Float64Array(OUT), g2 = new Float64Array(H2 + 1), g1 = new Float64Array(H1 + 1);
const says = (a: Float64Array, b: Float64Array): Float64Array => { pass(net, a, h1a, h2a, pa); pass(net, b, h1b, h2b, pb); const o = new Float64Array(OUT); for (let i = 0; i < OUT; i += 1) { let v = 0.5 * (pa[i] - pb[i]); for (let j = 0; j < odd; j += 1) v += net.lin[i * odd + j] * a[j]; o[i] = v; } return o; };
/** Adds the pull `d` (one number an output) of one sample to the gradients; the layers' values are made again for it. */
const back = (a: Float64Array, b: Float64Array, d: Float64Array): void => {
  for (const [x, u, v, sign] of [[a, h1a, h2a, 0.5], [b, h1b, h2b, -0.5]] as [Float64Array, Float64Array, Float64Array, number][]) {
    pass(net, x, u, v, pa); g2.fill(0); g1.fill(0);
    for (let i = 0; i < OUT; i += 1) { const e = sign * d[i], k = i * (H2 + 1); for (let j = 0; j <= H2; j += 1) { G[2][k + j] += e * v[j]; g2[j] += e * net.w3[k + j]; } }
    for (let i = 0; i < H2; i += 1) { const e = g2[i] * (1 - v[i] * v[i]), k = i * (H1 + 1); if (e === 0) continue; for (let j = 0; j <= H1; j += 1) { G[1][k + j] += e * u[j]; g1[j] += e * net.w2[k + j]; } }
    for (let i = 0; i < H1; i += 1) { const e = g1[i] * (1 - u[i] * u[i]), k = i * I; if (e === 0) continue; for (let j = 0; j < I; j += 1) G[0][k + j] += e * x[j]; }
  }
  for (let i = 0; i < OUT; i += 1) for (let j = 0; j < odd; j += 1) G[3][i * odd + j] += d[i] * a[j];
};
const form = E.FORM ? JSON.parse(readFileSync(E.FORM, 'utf8')) : undefined;
const report = (title: string, groups: Group[]): number => {
  let score = 0;
  for (const [lo, hi] of [[1, 1.8], [1.8, 3], [3, 17], [1, 17]]) {
    const q = groups.filter((g) => g.one[0].t >= lo && g.one[0].t < hi); if (q.length === 0) continue;
    console.log(`== ${title}, ${lo} to ${hi} s: ${q.length} starts. 68 % of the mistakes under: as it was | what the moves changed (${NAMES.join(' ')})`);
    const ways: [string, (o: One) => number[]][] = [['the angles run on', (o) => foreBase(o.x, o.six[0], o.six[5])], ...(form ? [['the formula', (o: One) => foretell(form, o.x, o.six[0], o.six[5], o.v, o.dep, undefined, o.load, o.six, o.ch).x] as [string, (o: One) => number[]]] : []), ['the net', (o) => netSays(net, o.x, o.six, o.v, o.dep, o.load, o.look)]];
    for (const [name, fn] of ways) {
      const e0: number[][] = [], e1: number[][] = [];
      for (const g of q) { const e = g.one.map((o) => { const p = fn(o); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => o.y[i] - p[i]); }); e0.push(e[0]); for (let k = 1; k < e.length; k += 1) e1.push(e[k].map((v, i) => v - e[0][i])); }
      const c = (e: number[][]): string => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (pct(e.map((r) => r[i]), 0.68) * D).toFixed(2).padStart(6)).join(' ');
      console.log(`${name.padEnd(18)} ${c(e0)} | ${c(e1)}`);
      if (name === 'the net' && lo === 1 && hi === 17) score = [1, 3, 4].reduce((t, i) => t + pct(e1.map((r) => r[i]), 0.68) * D, 0);
    }
  }
  return score;
};
const short = (groups: Group[]): string => { const e1: number[][] = [], e0: number[][] = []; for (const g of groups) { const e = g.one.map((o) => { const p = netSays(net, o.x, o.six, o.v, o.dep, o.load, o.look); return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => o.y[i] - p[i]); }); e0.push(e[0]); for (let k = 1; k < e.length; k += 1) e1.push(e[k].map((v, i) => v - e[0][i])); } return [1, 3, 4].map((i) => (pct(e1.map((r) => r[i]), 0.68) * D).toFixed(2)).join(' ') + ' | ' + [1, 3, 4].map((i) => (pct(e0.map((r) => r[i]), 0.68) * D).toFixed(2)).join(' '); };
console.log(`${A.groups.length} starts and ${A.ticks.length} ticks to learn from, ${B.groups.length} starts to check, ${P.reduce((t, p) => t + p.length, 0)} numbers`);
let step = 0; const BATCH = 24, order = R.map((_, i) => i), per = Math.ceil(R.length / BATCH), total = ROUNDS * per;
for (let round = 0; round < ROUNDS; round += 1) {
  for (let i = order.length - 1; i > 0; i -= 1) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for (let b = 0; b < order.length; b += BATCH) {
    for (const g of G) g.fill(0); let n = 0;
    for (const k of order.slice(b, b + BATCH)) {
      const g = R[k], m = g.a.length, o = g.a.map((a, i) => says(a, g.b[i])), d = g.a.map(() => new Float64Array(OUT)); n += g.w;
      for (let i = 0; i < OUT; i += 1) for (let c = 0; c < m; c += 1) { d[c][i] += pull(o[c][i] - g.y[c][i]) / m; if (c > 0 && DIFF > 0) { const e = DIFF * pull(o[c][i] - o[0][i] - g.y[c][i] + g.y[0][i]) / (m - 1); d[c][i] += e; d[0][i] -= e; } }
      for (let c = 0; c < m; c += 1) { for (let i = 0; i < OUT; i += 1) d[c][i] *= g.w; back(g.a[c], g.b[c], d[c]); }
    }
    step += 1; const lr = LR * Math.min(1, step / 200) * 0.5 * (1 + Math.cos(Math.PI * step / total)), c1 = 1 - 0.9 ** step, c2 = 1 - 0.999 ** step;
    P.forEach((p, q) => { const g = G[q], a = M1[q], v = M2[q]; for (let i = 0; i < p.length; i += 1) { const e = g[i] / Math.max(1, n); a[i] = 0.9 * a[i] + 0.1 * e; v[i] = 0.999 * v[i] + 0.001 * e * e; p[i] -= lr * (a[i] / c1 / (Math.sqrt(v[i] / c2) + 1e-8) + DECAY * 100 * p[i]); } });
  }
  if (round % 10 === 9) console.log(`round ${round + 1}: rates' mistakes (roll, lean, turn; what the moves changed | as it was) seen ${short(A.groups.filter((_, i) => i % 5 === 0))}${B.groups.length ? ' unseen ' + short(B.groups) : ''}`);
}
report('seen', A.groups.filter((_, i) => i % 3 === 0)); if (B.groups.length) report('unseen', B.groups);
if (out !== '-') { const r5 = (v: number): number => Number(v.toPrecision(5)); writeFileSync(out, JSON.stringify({ ...net, w1: Array.from(net.w1, r5), w2: Array.from(net.w2, r5), w3: Array.from(net.w3, r5), lin: net.lin.map(r5), s: net.s.map(r5) })); console.log('written', out); }
