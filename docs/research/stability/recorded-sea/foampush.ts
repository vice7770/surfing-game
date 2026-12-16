/**
 * The whitewater's push as the balance's picture sees it (section 42): what each step of the recorded steering rides did beyond the picture and its law, from 0.5 s before the foam's first touch to 1 s after it.
 * ROOTS=<folders of big_s*.jsonl, comma> POL=<policies.json> ARM=B0ta OUT=<json> node foampush.mjs
 * Signs: the model's, turned over so that + is the side the foam's water runs to (the beach's). Per m/s by which the foam's own water runs across the board faster than the water under it did before.
 */
import { createReadStream, readdirSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { DEFAULT_WEIGHTS, PredictiveController } from '../../../../src/physics/predictiveBalance';
import { lawAt, missing, smoothed } from './curved';

const DEG = 180 / Math.PI, E = process.env;
const pol = JSON.parse((await import('node:fs')).readFileSync(E.POL!, 'utf8'))[E.ARM ?? 'B0ta'];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const p = new PredictiveController({ ...DEFAULT_WEIGHTS, ...pol.weights }) as Any;
const N = ['roll', 'roll rate', 'lean', 'lean rate', 'turn rate', 'slide', 'twist', 'twist rate', 'ankle lag', 'trunk lag'];
const median = (a: number[]): number => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : Number.NaN; };
interface Row { n: number; v: number; dep: number; x: number[]; u: number[]; w: number[]; ed: number[] }
const took: Record<number, { share: number; thick: number; scale: number; fatal: boolean; h: number }[]> = {};
const all: Record<number, number[][]> = {}, how: Record<number, number[][]> = {}, hits: { key: string; du: number; fell: number | null; at: number; v: number }[] = [];
for (const root of E.ROOTS!.split(',')) for (const f of readdirSync(root).filter((q) => q.endsWith('.jsonl'))) {
  const rides = new Map<string, { rows: Row[]; fell: number | null }>();
  for await (const l of createInterface({ input: createReadStream(`${root}/${f}`) })) {
    if (!l.includes('"km"') && !l.includes('"summary"')) continue;
    const d = JSON.parse(l) as Any, key = `${root}|${f}|${d.wave}|${d.script}`;
    if (d.kind !== 'km' && d.kind !== 'summary') continue;
    let r = rides.get(key); if (!r) { r = { rows: [], fell: null }; rides.set(key, r); }
    if (d.kind === 'km') r.rows.push({ n: d.n, v: d.v, dep: d.dep, x: d.x, u: d.u, w: d.w, ed: d.ed }); else r.fell = d.fellAfterStand ?? null;
  }
  for (const [key, { rows, fell }] of rides) {
    let dry = 12;
    rows.forEach((r, i) => {
      if (r.ed[0] > 0) { dry += 1; return; }
      if (dry >= 12 && i >= 30 && r.v >= 4.5 && r.n >= 60) {
        const yaw = r.w[20], left = [Math.cos(yaw), -Math.sin(yaw)], was = [0, 1].map((a) => { let s = 0; for (let j = i - 9; j < i - 4; j += 1) s += rows[j].w[12 + a] / 5; return s; });
        // The foam's water across, + to the surfer's left; the model's slide jumps the same way (x5 = (flow − board) across / speed).
        const du = (r.ed[3] - was[0]) * left[0] + (r.ed[4] - was[1]) * left[1], s = Math.sign(du);
        if (Math.abs(du) > 1.5) {
          hits.push({ key, du, fell, at: r.n / 60, v: r.v });
          // The slide over the water under the foam: its run as it was before the touch (`GREEN=on`), not the foam's own.
          const green = (q: Row): Row => {
            if (E.GREEN !== 'on') return q;
            const y = q.w[20], lx = Math.cos(y), lz = -Math.sin(y), fx = Math.sin(y), fz = Math.cos(y), vx = q.w[9] - was[0], vz = q.w[11] - was[1], x = q.x.slice();
            x[5] = Math.atan2(-(vx * lx + vz * lz), vx * fx + vz * fz); return { ...q, x, v: vx * fx + vz * fz };
          };
          for (let t = -30; t <= 60; t += 1) {
            if (!rows[i + t] || !rows[i + t + 1] || rows[i + t + 1].n !== rows[i + t].n + 1) continue;
            const a = green(rows[i + t]), b = green(rows[i + t + 1]);
            const d = smoothed((v) => p.blend(v, a.dep, 0), a.v), c = lawAt(pol.curved, a.v, a.dep), m = missing(c, a.x, a.v, 1);
            const next = (d.phi as number[][]).map((row, q) => { let z = d.gamma[q][0] * a.u[0] + d.gamma[q][1] * a.u[1] + m[q]; for (let j = 0; j < 10; j += 1) z += row[j] * a.x[j]; return z; });
            // The part of the foam's run the hull takes: the slide beside `a`'s own that explains the lean's miss, over the whole run's.
            if (E.GREEN === 'on') (took[t] ??= []).push({ share: ((b.x[3] - next[3]) / d.phi[3][5]) * a.v / du, thick: rows[i + t].ed[0] === 0 ? rows[i + t].ed[2] : 0, scale: rows[i + t].ed[6], fatal: fell !== null && fell - r.n / 60 < 1.6, h: hits.length - 1 });
            (all[t] ??= []).push(next.map((z, q) => (s * (b.x[q] - z) * 60) / Math.abs(du)));
            (how[t] ??= []).push([s * a.x[5] * DEG, s * a.x[0] * DEG, s * a.x[2] * DEG, a.v, (s * ((a.w[12] - was[0]) * left[0] + (a.w[13] - was[1]) * left[1])) / Math.abs(du)]);
          }
        }
      }
      dry = 0;
    });
  }
}
console.log(hits.length, 'first touches at 4.5 m/s or more from 1 s on; the foam\'s water runs across', median(hits.map((h) => Math.abs(h.du))).toFixed(1), 'm/s faster');
console.log('what a second of it would add, per m/s (deg, deg/s): middle of all');
console.log('    t    n | ' + N.slice(0, 8).map((q) => q.padStart(10)).join('') + ' | slide roll lean v share');
const table: Record<string, number[]> = {};
for (let t = -30; t <= 60; t += 1) {
  const q = all[t]; if (!q) continue;
  table[t] = N.map((_, i) => median(q.map((z) => z[i])));
  if (t % 3 === 0 || (t > -6 && t < 12)) console.log(`${(t / 60).toFixed(2).padStart(6)} ${String(q.length).padStart(4)} | ${table[t].slice(0, 8).map((z) => (z * DEG).toFixed(1).padStart(10)).join('')} | ${[0, 1, 2, 3, 4].map((i) => median(how[t].map((z) => z[i])).toFixed(i === 4 ? 2 : 1)).join(' ')}`);
}
if (E.GREEN === 'on') {
  console.log('\nthe share of the foam\'s run the hull takes (by the lean\'s miss): all, a fifth below, a fifth above | those who fall within 1.6 s, the rest | layer cm: falls, the rest | scale');
  for (let t = -12; t <= 60; t += 3) {
    const q = [-1, 0, 1].flatMap((k) => took[t + k] ?? []); if (!q.length) continue;
    const sh = q.map((z) => z.share).sort((x, y) => x - y), m = (f: boolean, k: 'share' | 'thick' | 'scale'): string => median(q.filter((z) => z.fatal === f).map((z) => z[k])).toFixed(3);
    console.log(`${(t / 60).toFixed(2).padStart(6)} | ${median(sh).toFixed(3)} ${sh[Math.floor(sh.length / 5)].toFixed(3)} ${sh[Math.floor((4 * sh.length) / 5)].toFixed(3)} | ${m(true, 'share')} ${m(false, 'share')} | ${m(true, 'thick')} ${m(false, 'thick')} | ${m(true, 'scale')} ${m(false, 'scale')}`);
  }
}
if (E.OUT) writeFileSync(E.OUT, JSON.stringify({ table, hits }));
