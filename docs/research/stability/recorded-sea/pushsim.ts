/**
 * The picture and its law ridden on paper through a foam hit (section 42), with and without seeing it coming. The slide jumps as the recorded rides say it does (`TAKES`), the ankle and the trunk keep their limits, nothing is late.
 * POL=<policies.json> ARM=B0ta V=7.4 D=0.3 LEAN=10 RATE=-20 PUSH=4.8 SOON=0.5 node pushsim.mjs
 */
import { readFileSync } from 'node:fs';
import { DEFAULT_WEIGHTS, PredictiveController } from '../../../../src/physics/predictiveBalance';
import { forSeen, gainsOn, lawAt, missing, slope, smoothed } from './curved';

const DEG = 180 / Math.PI, STEP = 1 / 60, E = process.env, num = (k: string, d: number): number => Number(E[k] ?? d);
const pol = JSON.parse(readFileSync(E.POL!, 'utf8'))[E.ARM ?? 'B0ta'];
const w = { ...DEFAULT_WEIGHTS, ...pol.weights }, v = num('V', 7.4), depth = num('D', 0.3), push = num('PUSH', 4.8), soon = num('SOON', 0.5);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const p = new PredictiveController(w) as any;
const d = smoothed((s) => p.blend(s, depth, 0), v), c = lawAt(pol.curved, v, depth);
const TAKES = [[-0.04, 0], [0, 0.2], [0.05, 0.31], [0.2, 0.4], [0.5, 0.42]];
const takes = (x: number): number => { if (x <= TAKES[0][0]) return 0; for (let i = 1; i < TAKES.length; i += 1) if (x <= TAKES[i][0]) return TAKES[i - 1][1] + ((x - TAKES[i - 1][0]) / (TAKES[i][0] - TAKES[i - 1][0])) * (TAKES[i][1] - TAKES[i - 1][1]); return 0.42; };
console.log('roll rate by', Array.from({ length: 10 }, (_, j) => ((d.phi[1][j] + slope(c, new Array(10).fill(0), v, 1)[1][j]) / STEP).toFixed(1)).join(' '), '| lean rate by', Array.from({ length: 10 }, (_, j) => ((d.phi[3][j] + slope(c, new Array(10).fill(0), v, 1)[3][j]) / STEP).toFixed(1)).join(' '));
console.log('slide by', Array.from({ length: 10 }, (_, j) => (d.phi[5][j] + slope(c, new Array(10).fill(0), v, 1)[5][j]).toFixed(3)).join(' '));
for (const [name, sees] of [['as it is', 0], ['seen coming', 1], ['seen, twice', 2]] as const) {
  // + = toward the wave; the model's sign is the other way round.
  let x = new Array<number>(10).fill(0); x[2] = -num('LEAN', 10) / DEG; x[3] = -num('RATE', -20) / DEG; x[0] = -num('ROLL', num('LEAN', 10) * 0.6) / DEG; x[1] = 0; x[4] = -num('TURN', 12) / DEG;
  const out: string[] = []; let worstA = 0, worstL = 0;
  const jumps = (t: number): number => (-push / v) * (takes(t + STEP - soon) - takes(t - soon));
  const g = gainsOn(d, slope(c, new Array(10).fill(0), v, 1), w);
  for (let k = 0; k < 96; k += 1) {
    const t = k * STEP, to = Array.from({ length: 60 }, (_, j) => jumps(t + j * STEP));
    const add = sees ? forSeen(d, slope(c, new Array(10).fill(0), v, 1), w, to) : [0, 0];
    const u = [0, 1].map((q) => { let s = sees * add[q]; for (let j = 0; j < 10; j += 1) s -= g[q][j] * x[j]; return Math.max(q ? -100 : -0.25, Math.min(q ? 100 : 0.25, s)); });
    if (k % 6 === 0) out.push(`${(t - soon).toFixed(1)}: lean ${(-x[2] * DEG).toFixed(0)} roll ${(-x[0] * DEG).toFixed(0)} slide ${(-x[5] * DEG).toFixed(0)} ankle ${(-u[0] * DEG).toFixed(0)}`);
    const m = missing(c, x, v, 1);
    x = (d.phi as number[][]).map((row, i) => { let s = d.gamma[i][0] * u[0] + d.gamma[i][1] * u[1] + m[i] + (i === 5 ? jumps(t) : 0); for (let j = 0; j < 10; j += 1) s += row[j] * x[j]; return s; });
    if (t > soon) { worstA = Math.max(worstA, Math.abs(x[0]) * DEG); worstL = Math.max(worstL, Math.abs(x[2]) * DEG); }
  }
  console.log(`\n${name}: after the touch the roll reaches ${worstA.toFixed(0)}°, the lean ${worstL.toFixed(0)}°\n   ${out.join('\n   ')}`);
}
