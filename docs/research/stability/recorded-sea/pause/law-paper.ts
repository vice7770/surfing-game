// The paper board with the law in it: does today's balance ride it as it rides the game, and what does a balance that knows the law do there? No waves, no chance.
// usage: lawpaper.mjs <policies.json or -> <names or -> [law.json] [seconds]
import { readFileSync } from 'node:fs';
import { PredictiveController, railTableFor, railPull, type DesignWeights, type Mat } from '../../../../../src/physics/predictiveBalance';
import { attachCurved, missing } from '../curved';
const [pol, names, lawFile = 'law.json', T = '4'] = process.argv.slice(2);
const DG = 180 / Math.PI; const P: any = { today: {}, W: { weights: { twistLegs: 'braced' } }, E: { weights: { railRows: 'G12' } }, ...(pol !== '-' ? JSON.parse(readFileSync(pol, 'utf8')) : {}) };
const law = JSON.parse(readFileSync(lawFile, 'utf8')).w;
const W = { stateScale: [0.05, 0.5, 0.05, 0.25, 0.2, 0.02, 0.5, 1], commandScale: [0.09, 30], rho: 10, processNoise: [2, 1, 1, 0.2, 1], senseNoise: [0.017, 0.009, 0.017, 0.017, 0.05, 0.009, 0.02], bias: [0.01, 5], heaveSense: false, stanceDeep: true, riderBody: 'two', plantFloor: 6, railRows: 'G12b' } as unknown as DesignWeights;
const ASK = [1.3, 9.4, 17.4, 25.4, 33.4, 41.4, 48.3, 49.8];
const ask = (t: number): number => (t <= 0 ? 0 : t >= 2 ? Math.max(0, 48.7 - 80.5 * (t - 2)) : t >= 0.7 ? 50 : ASK[Math.floor(t * 10)] + (t * 10 - Math.floor(t * 10)) * (ASK[Math.floor(t * 10) + 1] - ASK[Math.floor(t * 10)]));
const SP = [8.7, 9.1, 9.6, 9.9, 10.2, 10.4, 10.4, 10.6, 10.7, 10.6, 10.5, 10.5, 10.5, 10.5, 10.4, 10.2, 10.1, 9.9, 9.8, 9.5, 9.3, 9.3, 9.2, 8.7, 8.5];
const sp = (t: number): number => SP[Math.min(SP.length - 1, Math.floor(Math.max(0, t) * 10))];
const world = new PredictiveController({ ...W, twistLegs: 'braced' } as unknown as DesignWeights, 'tan') as any; const table = railTableFor(W);
const real = { at: [0], law };
for (const name of names === '-' ? Object.keys(P) : names.split(',')) {
  const p = P[name]; const c = new PredictiveController({ ...W, ...(p.weights ?? {}) } as DesignWeights, 'tan') as any; if (p.curved) attachCurved(c, p.curved);
  let x = new Array<number>(10).fill(0), head = 0; const mark: Record<number, string> = {}; const at: string[] = []; let peak = 0, fell = '';
  for (let i = 0; i < 60 * (Number(T) + 1); i += 1) {
    const t = (i - 60) / 60, a = ask(t) / DG, v = sp(t), depth = 0.3; let rail = a; for (let q = 0; q < 2; q += 1) rail = Math.atan(Math.tan(a) / railPull(v, rail, table)); rail = Math.min(12 / DG, rail);
    const pl = world.blend(v, depth, rail), phi = pl.phi as Mat, gam = pl.gamma as Mat, cm = pl.c as Mat;
    const asked = p.cap === undefined ? a : Math.min(p.cap / DG, a);
    const u = c.tick(cm.map((row: number[]) => row.reduce((s, q, j) => s + q * x[j], 0)), v, depth, asked, 0, { ankle: 0.25, twist: 100 }, rail).slice();
    const L = x[2] * DG; if (t >= 0) { for (const m of [20, 30, 40]) if (L >= m && !mark[m]) mark[m] = t.toFixed(2); peak = Math.max(peak, L); }
    if (Math.abs(L) > 70 && t > 0) { fell = `fell ${t.toFixed(2)}`; break; }
    if ([0.5, 1, 1.5, 2, 3].some((z) => Math.abs(t - z) < 0.005)) at.push(`${t.toFixed(1)}: lean ${L.toFixed(0)} roll ${(x[0] * DG).toFixed(0)} heading ${head.toFixed(1)}`);
    const m = missing(real, x, v, 1); x = phi.map((row, q) => row.reduce((s, w, j) => s + w * x[j], 0) + gam[q][0] * u[0] + gam[q][1] * u[1] + m[q]); head += (x[4] * DG) / 60;
  }
  console.log(`${name.padEnd(6)} 20/30/40: ${[20, 30, 40].map((m) => mark[m] ?? 'never').join(' ')} | deepest ${peak.toFixed(0)} ${fell} | ${at.join(' | ')}`);
}
