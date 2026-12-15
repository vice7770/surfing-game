// usage: bundle and run with node (no arguments). What if the balance knew: today's balance, with and without the table of misses (../curved.ts), on the paper board of paper.ts with the misses of table.py:
// the braced legs' torque (exact), the water's extra turning by the board's roll, and the roll's and the lean's own misses by roll (means over the rides).
import { attachCurved, type Curved } from '../curved';
import { PredictiveController, railPull, railTableFor, type DesignWeights, type Mat } from '../../../../../src/physics/predictiveBalance';
const DG = 180 / Math.PI;
const W = { stateScale: [0.05, 0.5, 0.05, 0.25, 0.2, 0.02, 0.5, 1], commandScale: [0.09, 30], rho: 10, processNoise: [2, 1, 1, 0.2, 1], senseNoise: [0.017, 0.009, 0.017, 0.017, 0.05, 0.009, 0.02], bias: [0.01, 5], heaveSense: false, stanceDeep: true, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as unknown as DesignWeights;
const ASK = [1.3, 9.4, 17.4, 25.4, 33.4, 41.4, 48.3, 49.8];
const ask = (t: number, k: number): number => { const tt = k === 1 ? t : t <= 0.25 ? t : 0.25 + (t - 0.25) * k; return t <= 0 ? 0 : t >= 2 ? Math.max(0, 48.7 - 80.5 * (t - 2)) : tt >= 0.7 ? 50 : ASK[Math.floor(tt * 10)] + (tt * 10 - Math.floor(tt * 10)) * (ASK[Math.floor(tt * 10) + 1] - ASK[Math.floor(tt * 10)]); };
const SP = [8.7, 9.1, 9.6, 9.9, 10.2, 10.4, 10.4, 10.6, 10.7, 10.6, 10.5, 10.5, 10.5, 10.5, 10.4, 10.2, 10.1, 9.9, 9.8, 9.5, 9.3, 9.3, 9.2, 8.7, 8.5];
const sp = (t: number): number => SP[Math.min(SP.length - 1, Math.floor(Math.max(0, t) * 10))];
// Means over the rides by the board's roll (deg): the turning's, the roll rate's and the lean rate's misses with the legs known, deg/s^2.
const AT = [0, 2.4, 7.4, 12.4, 17.5, 22.3, 27.3, 32.5, 37.5, 42.2, 47.6, 54.6];
const YAW = [0, 73.1, 102.6, 116.5, 175.9, 226.8, 354.2, 494.4, 776.2, 1020.8, 1066.3, 907.9];
const ROLL = [0, -290.9, -697.1, -812.7, -362.0, -5.6, 471.7, 570.9, 281.6, 475.3, 539.7, 1221.7];
const LEAN = [0, 75.7, -49.1, -174.6, -68.3, 11.7, 86.3, 193.1, 171.0, 283.4, 399.3, 556.2];
const SLIP = [0, -2.5, 4.3, 10.3, 2.4, -1.2, -4.9, -10.8, -6.6, -13.2, -27.5, -59.2];
const look = (xs: number[], ys: number[], x: number): number => { const a = Math.min(xs[xs.length - 1], Math.abs(x)); let i = 0; while (i < xs.length - 2 && a > xs[i + 1]) i += 1; return Math.sign(x) * (ys[i] + (a - xs[i]) / (xs[i + 1] - xs[i]) * (ys[i + 1] - ys[i])); };
interface Plant { legs: boolean; water: boolean; rest: boolean; slip?: boolean }
export function ride(design: Partial<DesignWeights>, p: Plant, pace = 1, curved?: Curved, scale = 1): string {
  const c = new PredictiveController({ ...W, ...design }, 'tan') as any; c.keepDesign = true; if (curved) attachCurved(c, curved);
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
    if (p.water) x[4] += scale * look(AT, YAW, r) / DG / 60;
    if (p.rest) { x[1] += scale * look(AT, ROLL, r) / DG / 60; x[3] += scale * look(AT, LEAN, r) / DG / 60; }
    if (p.slip) x[5] += scale * look(AT, SLIP, r) / DG / 60;
    if (x.some((z) => !Number.isFinite(z) || Math.abs(z) > 1e3)) break;
  }
  return `20/30/40/45 deg at ${[20, 30, 40, 45].map((m) => mark[m] === undefined ? '  - ' : mark[m].toFixed(2)).join(' ')} s | peak ${peak.toFixed(0).padStart(3)} | heading +1.5 ${h15.toFixed(1).padStart(5)} +3.0 ${h30.toFixed(1).padStart(6)} | twist at 1.2 ${tw.toFixed(0).padStart(3)} | lean/roll/turn each 0.2 s: ${row.join('  ')}`;
}
const T = { twistLegs: 'braced' } as const;
const three: Curved = { at: AT, roll: ROLL, lean: LEAN, turn: YAW }, four: Curved = { ...three, slip: SLIP };
const worlds: [string, Plant][] = [['a world with the legs and three misses', { legs: true, water: true, rest: true }], ['a world with the slide too', { legs: true, water: true, rest: true, slip: true }]];
const V: [string, Partial<DesignWeights>, Curved | undefined, number][] = [
  ['today', {}, undefined, 1], ['W', T, undefined, 1], ['We', { ...T, twistLegsPart: 'estimate' }, undefined, 1], ['E', { railRows: 'G12' }, undefined, 1], ['late pace', {}, undefined, 3], ['W, late pace', T, undefined, 3],
  ['W + three', T, three, 1], ['W + four', T, four, 1], ['W + four, no aim', T, { ...four, use: ['filter', 'forecast'] }, 1], ['W + four, late pace', T, four, 3], ['W + slip only', T, { at: AT, slip: SLIP }, 1], ['W + turn, slip', T, { at: AT, slip: SLIP, turn: YAW }, 1],
];
for (const [w, p] of worlds) { console.log(w); for (const [n, d, c, pace] of V) console.log(`${n.padEnd(22)} | ${ride(d, p, pace, c)}`); }
