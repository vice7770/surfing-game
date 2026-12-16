// usage: bundle and run with node (no arguments). Today's balance (or another design) on a paper board: the picture's own board plus what the rides showed it misses, piece by piece:
// the braced legs' torque (exact), the water's extra turning by the board's roll, and the roll's and the lean's own misses by roll (means over the rides).
import { PredictiveController, railPull, railTableFor, type DesignWeights, type Mat } from '../../../../../src/physics/predictiveBalance';
const DG = 180 / Math.PI;
const W = { stateScale: [0.05, 0.5, 0.05, 0.25, 0.2, 0.02, 0.5, 1], commandScale: [0.09, 30], rho: 10, processNoise: [2, 1, 1, 0.2, 1], senseNoise: [0.017, 0.009, 0.017, 0.017, 0.05, 0.009, 0.02], bias: [0.01, 5], heaveSense: false, stanceDeep: true, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as unknown as DesignWeights;
const ASK = [1.3, 9.4, 17.4, 25.4, 33.4, 41.4, 48.3, 49.8];
const ask = (t: number, k: number): number => { const tt = k === 1 ? t : t <= 0.25 ? t : 0.25 + (t - 0.25) * k; return t <= 0 ? 0 : t >= 2 ? Math.max(0, 48.7 - 80.5 * (t - 2)) : tt >= 0.7 ? 50 : ASK[Math.floor(tt * 10)] + (tt * 10 - Math.floor(tt * 10)) * (ASK[Math.floor(tt * 10) + 1] - ASK[Math.floor(tt * 10)]); };
const SP = [8.7, 9.1, 9.6, 9.9, 10.2, 10.4, 10.4, 10.6, 10.7, 10.6, 10.5, 10.5, 10.5, 10.5, 10.4, 10.2, 10.1, 9.9, 9.8, 9.5, 9.3, 9.3, 9.2, 8.7, 8.5];
const sp = (t: number): number => SP[Math.min(SP.length - 1, Math.floor(Math.max(0, t) * 10))];
// Means over the rides by the board's roll (deg): the turning's, the roll rate's and the lean rate's misses with the legs known, deg/s^2.
const AT = [0, 2.2, 7.5, 12.5, 17.6, 22.3, 27.2, 32.4, 37.5, 42.4, 47.5];
const YAW = [0, 62, 46, 109, 145, 209, 302, 425, 663, 970, 1019];
const ROLL = [0, -308, -407, -532, -367, -96, 478, 575, 145, 393, 415];
const LEAN = [0, -13, -63, -164, -78, 11, 85, 183, 147, 236, 360];
const look = (xs: number[], ys: number[], x: number): number => { const a = Math.min(xs[xs.length - 1], Math.abs(x)); let i = 0; while (i < xs.length - 2 && a > xs[i + 1]) i += 1; return Math.sign(x) * (ys[i] + (a - xs[i]) / (xs[i + 1] - xs[i]) * (ys[i + 1] - ys[i])); };
interface Plant { legs: boolean; water: boolean; rest: boolean }
export function ride(design: Partial<DesignWeights>, p: Plant, pace = 1, print = false): string {
  const c = new PredictiveController({ ...W, ...design }, 'tan') as any; c.keepDesign = true;
  const own = new PredictiveController({ ...W, ...(p.legs ? { twistLegs: 'braced' as const } : {}) }, 'tan') as any;
  const table = railTableFor(W); const depth = 0.3;
  let x = new Array<number>(10).fill(0), head = 0; const row: string[] = []; const mark: Record<number, number> = {}; let peak = 0; let h15 = 0, h30 = 0, fell = 0; let bias = 0, tw = 0;
  for (let i = 0; i < 60 * 5; i += 1) {
    const t = (i - 60) / 60, a = ask(t, pace) / DG, v = sp(t);
    let rail = a; for (let k = 0; k < 2; k += 1) rail = Math.atan(Math.tan(a) / railPull(v, rail, table)); rail = Math.min(12 / DG, rail);
    const pl = own.blend(v, depth, rail); const phi = pl.phi as Mat, gamma = pl.gamma as Mat, cm = pl.c as Mat;
    const u = c.tick(cm.map((r: number[]) => r.reduce((s, q, j) => s + q * x[j], 0)), v, depth, a, 0, { ankle: 0.25, twist: 100 }, rail).slice();
    const L = x[2] * DG;
    if (t >= 0) { for (const m of [20, 30, 40, 45]) if (L >= m && mark[m] === undefined) mark[m] = t; peak = Math.max(peak, L); if (L > 75 && !fell) fell = t; }
    if (i >= 60 && (i - 60) % 12 === 0 && t < 3.01) row.push(`${L.toFixed(0)}/${(x[0] * DG).toFixed(0)}/${(x[4] * DG).toFixed(0)}`);
    if (Math.abs(t - 1.2) < 0.005) { bias = c.bias?.[1] ?? c.bhat?.[1] ?? 0; tw = x[6] * DG; }
    head += x[4] * DG / 60; if (Math.abs(t - 1.5) < 0.005) h15 = head; if (Math.abs(t - 3) < 0.005) h30 = head;
    const r = x[0] * DG;
    x = phi.map((q, k) => q.reduce((s, z, j) => s + z * x[j], 0) + gamma[k][0] * u[0] + gamma[k][1] * u[1]);
    if (p.water) x[4] += look(AT, YAW, r) / DG / 60;
    if (p.rest) { x[1] += look(AT, ROLL, r) / DG / 60; x[3] += look(AT, LEAN, r) / DG / 60; }
    if (x.some((z) => !Number.isFinite(z) || Math.abs(z) > 1e3)) break;
  }
  return `20/30/40/45 deg at ${[20, 30, 40, 45].map((m) => mark[m] === undefined ? '  - ' : mark[m].toFixed(2)).join(' ')} s | peak ${peak.toFixed(0).padStart(3)} | heading +1.5 ${h15.toFixed(1).padStart(5)} +3.0 ${h30.toFixed(1).padStart(6)} | twist at 1.2 ${tw.toFixed(0).padStart(3)} | lean/roll/turn each 0.2 s: ${row.join('  ')}`;
}
const T = { twistLegs: 'braced' } as const;
const PL: [string, Plant][] = [['the picture itself', { legs: false, water: false, rest: false }], ['+ the legs', { legs: true, water: false, rest: false }], ['+ the water', { legs: false, water: true, rest: false }], ['+ legs, water', { legs: true, water: true, rest: false }], ['+ legs, water, rest', { legs: true, water: true, rest: true }]];
for (const [n, p] of PL) console.log(`${n.padEnd(22)} today | ${ride({}, p)}`);
console.log('the rides, medians: 20 at 0.7, 25 at 1.0, 31 at 1.5, 40 at 1.81; heading +1.5 s 20.8');
for (const [n, p] of PL.slice(3)) for (const [dn, d, pace] of [['today', {}, 1], ['W', T, 1], ['We', { ...T, twistLegsPart: 'estimate' }, 1], ['Wg', { ...T, twistLegsPart: 'gains' }, 1], ['P', {}, 3], ['PW', T, 3], ['E', { railRows: 'G12' }, 1], ['EW', { ...T, railRows: 'G12' }, 1]] as [string, Partial<DesignWeights>, number][]) console.log(`${n.padEnd(22)} ${dn.padEnd(5)} | ${ride(d, p, pace)}`);
