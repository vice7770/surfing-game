/**
 * Can the hands be found again? Made-up hands (twist, bend and side wandering by 45, 25 and 8 degrees about the usual) are put on the fitted
 * arms, marked where and as well as the readers marked them, the palm told in the same pictures 30 degrees off, and looked for (`fitHands`).
 *   node dist/scripts/pose-hands-test.mjs <fit.json> ...
 */
import '../../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { unit, type V } from './pose-body';
import { fitHands, madeHand } from './pose-hands';
import { PALMS } from './pose-palms';
let seed = 7;
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
const off: Record<string, number[]> = {};
const note = (k: string, v: number) => (off[k] ??= []).push(Math.abs(v));
for (const file of process.argv.slice(2)) {
  const f = JSON.parse(readFileSync(file, 'utf8')), xs = f.xs.map((x: number[]) => new Float64Array(x)) as Float64Array[], ts = f.pics.map((p: any) => p.t) as number[];
  for (const [i, s] of [[0, 'F'], [1, 'R']] as const) {
    const wander = (size: number) => { const a = [gauss(), gauss(), gauss()].map((v) => v * size / 1.7), w = [0, 5 + 5 * rand(), 10 + 8 * rand()], p = [0, 6 * rand(), 6 * rand()]; return ts.map((t) => a.reduce((c, v, k) => c + v * (k ? 1.41 * Math.sin(w[k] * t + p[k]) : 1), 0)); };
    const twist = wander(45).map((v) => 20 + v), bend = wander(25), side = wander(8), made = xs.map((x, t) => madeHand(x, i, twist[t], bend[t], side[t]));
    const tips = f.pics.map((p: any, t: number) => { const m = p.p[`fingers${s}`]; if (!m) return null; const e = (m[2] >= 2 ? 0.012 : 0.025) * f.size; return [made[t].tip[0] + e * gauss(), made[t].tip[1] + e * gauss(), m[2]] as [number, number, number]; });
    const palms = PALMS[f.clip][s].flatMap(([at]) => ts.flatMap((t, k) => (Math.abs(t - at) < 0.026 ? [[t, unit(made[k].palm.map((v) => v + 0.3 * gauss()) as V), 30] as [number, V, number]] : [])));
    fitHands(xs, ts, tips, palms, f.size, i).forEach((h, t) => {
      const near = palms.some((p) => Math.abs(p[0] - ts[t]) < 0.11), seen = tips[t] ? 'marked' : 'not marked';
      note(`bend, tips ${seen}`, h.bend - bend[t]); note(`twist, palm ${near ? 'read within 0.11 s' : 'not read'}`, h.twist - twist[t]); note(`side, tips ${seen}`, h.side - side[t]);
      if (tips[t]) note('bend / its own error (should be 0.67, 1.6)', (h.bend - bend[t]) / h.off[1]);
    });
  }
}
for (const [k, v] of Object.entries(off).sort()) { v.sort((a, b) => a - b); console.log(`${k}: ${v.length}; half within ${v[v.length >> 1].toFixed(1)}, 9 in 10 within ${v[Math.floor(v.length * 0.9)].toFixed(1)}`); }
