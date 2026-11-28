/**
 * 3.6m Part 1 items 1–2 (README §0.1, §0.2): the identity control (every multiplier 1: the 408 designs of his schedule
 * against `scheduledDesign` with his weights, bit for bit; the measured plant against 3.6e's `buildPlant` at the 12
 * points), then the measured design at every knot with its conditioning, and the gains beside today's at the gate points.
 *
 *   npx rolldown docs/research/stability/measured-picture/tools/designs.ts -o <s>/designs.mjs --format esm --platform node
 *   node <s>/designs.mjs <out prefix>
 */
import { writeFileSync } from 'node:fs';
import {
  SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, add, continuousPlant, dare, design, discretise, inverse, measuredPlantAt, mul,
  scheduledDesign, transpose, zeros, type Design, type Mat,
} from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';
import { MEASURED_LOG, MEASURED_ONES, measuredMultipliers } from '../../../../../src/physics/measuredPicture';
import { buildPlant } from '../../board-fit/fitLib';
import { D, MEAS, TODAY, blendOfAt, f, type Any } from './m';

const out = process.argv[2];
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const json: Any = {};
const OPTS = { body: true as const, plantFloor: 6, stanceDeep: true };
const maxAbsDiff = (a: Mat, b: Mat) => { let m = 0; for (let i = 0; i < a.length; i += 1) for (let j = 0; j < a[i].length; j += 1) { const d = Math.abs(a[i][j] - b[i][j]); if (!(d <= m)) m = Number.isNaN(d) ? Infinity : d; } return m; };
const parts = (d: Design): Mat[] => [d.phi, d.gamma, d.k, d.l, d.phiN, ...d.pred, d.phiE, d.gammaE, d.cE, d.c];

// ---- 1. The identity control.
say('# 3.6m Part 1 items 1–2: the identity control, the measured designs and their gains');
say('');
say('## 1. The identity control (every multiplier 1)');
say('');
let idMax = 0, idN = 0;
for (const v of SCHEDULE_SPEEDS) for (const dp of SCHEDULE_DEPTHS_DEEP) for (const r of SCHEDULE_RAILS) {
  const p = measuredPlantAt(v, dp, { rail: r, ...OPTS }, MEASURED_ONES);
  const a = design(p.y, p.t, TODAY);
  const b = scheduledDesign(v, dp, r, TODAY);
  const pa = parts(a), pb = parts(b);
  for (let i = 0; i < pa.length; i += 1) idMax = Math.max(idMax, maxAbsDiff(pa[i], pb[i]));
  idN += 1;
}
say(`- ${idN} knots (17 speeds × 4 depths × 6 rails): the design on the measured plant with every multiplier 1 against \`scheduledDesign\` with his weights, over Φ, Γ, K, L, Φᴺ, the predictor's terms, Φe, Γe, Ce, C: **max |Δ| = ${idMax}**`);
let bpMax = 0;
for (const dp of [0, 0.3, 0.45]) for (const v of [6, 7, 8, 9.5]) for (const r of [0, 12 / D]) {
  const m = measuredMultipliers(v, dp);
  const p = measuredPlantAt(v, dp, { rail: r, ...OPTS });
  const q = buildPlant(v, dp, r, m);
  const a = continuousPlant(p.y, p.t), b = continuousPlant(q.y, q.t);
  bpMax = Math.max(bpMax, maxAbsDiff(a.a, b.a), maxAbsDiff(a.b, b.b));
}
say(`- the measured plant (the table's multipliers) against 3.6e's \`buildPlant\` with the same multipliers at the 12 points × rail 0 and 12°: **max |Δ| over A, B = ${bpMax}**`);
json.identity = { knots: idN, max: idMax, buildPlantMax: bpMax };

// ---- 2. The designs at every knot.
const norm2 = (a: Mat) => { const s = mul(transpose(a), a); const ev = eigenvalues(s, { balance: true, maxIterations: 600 }); return Math.sqrt(Math.max(...ev.map((z) => Math.hypot(z.re, z.im)))); };
const radius = (a: Mat) => Math.max(...eigenvalues(a, { balance: true, maxIterations: 600 }).map((z) => Math.hypot(z.re, z.im)));
const finite = (d: Design) => parts(d).every((m) => m.every((row) => row.every(Number.isFinite)));
const fro = (a: Mat) => Math.sqrt(a.reduce((s, row) => s + row.reduce((t, v) => t + v * v, 0), 0));
/** The relative residual of X against the DARE X = AᵀXA − AᵀXB (R + BᵀXB)⁻¹ BᵀXA + Q. */
function dareResid(a: Mat, b: Mat, q: Mat, r: Mat, x: Mat): number {
  const at = transpose(a), bt = transpose(b);
  const atxa = mul(mul(at, x), a), atxb = mul(mul(at, x), b);
  const mid = inverse(add(r, mul(mul(bt, x), b)));
  const rhs = add(add(atxa, mul(mul(atxb, mid), transpose(atxb)), -1), q);
  return fro(add(rhs, x, -1)) / Math.max(fro(x), 1e-300);
}
function riccati(p: { y: Any; t: Any }, w: Any, d: Design): { ctrl: number; filt: number; lqr: number; filter: number; lam: number } {
  const { a, b } = continuousPlant(p.y, p.t);
  const { phi, gamma } = discretise(a, b, 1 / 60);
  const n = 10;
  const q = zeros(n, n);
  for (let i = 0; i < 8; i += 1) q[i][i] = (1 / (w.stateScale[i] * w.stateScale[i])) * (1 / 60);
  const rr = [[(w.rho / 60) / w.commandScale[0] ** 2, 0], [0, (w.rho / 60) / w.commandScale[1] ** 2]];
  const x = dare(phi, gamma, q, rr);
  const ctrl = dareResid(phi, gamma, q, rr, x);
  const ne = d.phiE.length;
  const g = zeros(ne, ne);
  [1, 3, 4, 5, 7].forEach((ix, i) => { g[ix][ix] = w.processNoise[i] ** 2 / 60; });
  g[n][n] = w.bias[0] ** 2 / 60; g[n + 1][n + 1] = w.bias[1] ** 2 / 60;
  for (let i = 0; i < ne; i += 1) g[i][i] += 1e-10;
  const vv = zeros(7, 7);
  for (let i = 0; i < 7; i += 1) vv[i][i] = w.senseNoise[i] ** 2;
  const pp = dare(transpose(d.phiE), transpose(d.cE), g, vv);
  const filt = dareResid(transpose(d.phiE), transpose(d.cE), g, vv, pp);
  const lqr = radius(add(d.phi, mul(d.gamma, d.k), -1));
  const ilc = add(Array.from({ length: ne }, (_, i) => Array.from({ length: ne }, (_, j) => (i === j ? 1 : 0))), mul(d.l, d.cE), -1);
  const filter = radius(mul(ilc, d.phiE));
  const lam = Math.max(...eigenvalues(a, { balance: true, maxIterations: 600 }).map((z) => Math.hypot(z.re, z.im)));
  return { ctrl, filt, lqr, filter, lam };
}
const knots: Any[] = [];
for (const v of SCHEDULE_SPEEDS) for (const dp of SCHEDULE_DEPTHS_DEEP) for (const r of SCHEDULE_RAILS) {
  const row: Any = { v, depth: dp, railDeg: Math.round(r * D) };
  let dm: Design | undefined;
  try {
    dm = scheduledDesign(v, dp, r, MEAS);
  } catch (e) { row.error = String(e); }
  const dt = scheduledDesign(v, dp, r, TODAY);
  const pm = measuredPlantAt(v, dp, { rail: r, ...OPTS });
  const pt = measuredPlantAt(v, dp, { rail: r, ...OPTS }, MEASURED_ONES);
  const mult = measuredMultipliers(v, dp);
  row.bound = MEASURED_LOG.filter((k) => mult[k] < 1e-6);
  if (dm) {
    row.finite = finite(dm);
    if (row.finite) {
      const rm = riccati(pm, MEAS, dm), rt = riccati(pt, TODAY, dt);
      Object.assign(row, { ctrlRes: rm.ctrl, filtRes: rm.filt, lqrRadius: rm.lqr, filterRadius: rm.filter, lam: rm.lam, lamToday: rt.lam, ctrlResToday: rt.ctrl, filtResToday: rt.filt });
      row.kNorm = norm2(dm.k); row.kNormToday = norm2(dt.k);
    }
    row.fails = !row.finite || row.lqrRadius >= 1 || row.filterRadius >= 1;
    row.ill = !row.fails && (row.ctrlRes > 1e-6 || row.filtRes > 1e-6 || row.lam > 10 * row.lamToday || row.bound.length > 0);
  } else row.fails = true;
  knots.push(row);
}
json.knots = knots;
say('');
say('## 2. The measured design at every knot of his schedule (408)');
say('');
const fails = knots.filter((k) => k.fails), ill = knots.filter((k) => k.ill);
say(`- **failed:** ${fails.length} of ${knots.length}${fails.length ? ` (${fails.slice(0, 20).map((k) => `${k.v}/${k.depth}/${k.railDeg}°${k.error ? ` ${k.error}` : ''}`).join(', ')}${fails.length > 20 ? ', …' : ''})` : ''}`);
say(`- **ill-conditioned** (Riccati residual > 1e-6, |λ|max > 10 × today's, or a multiplier at its bound): ${ill.length} of ${knots.length}`);
const ok = knots.filter((k) => !k.fails);
const rng = (xs: number[], n = 2) => `${f(Math.min(...xs), n)}–${f(Math.max(...xs), n)}`;
if (ok.length) {
  say(`- the largest Riccati residuals: control ${Math.max(...ok.map((k) => k.ctrlRes)).toExponential(1)} (today's ${Math.max(...ok.map((k) => k.ctrlResToday)).toExponential(1)}), filter ${Math.max(...ok.map((k) => k.filtRes)).toExponential(1)} (today's ${Math.max(...ok.map((k) => k.filtResToday)).toExponential(1)})`);
  say(`- the LQR loop's largest |z| ${rng(ok.map((k) => k.lqrRadius), 4)}; the filter's ${rng(ok.map((k) => k.filterRadius), 4)}`);
}
say('');
say('| depth | speeds | bins at their bound (multiplier < 1e-6) | |λ|max of A, rad/s: measured (today\'s) | ‖K‖₂ measured / today\'s | failed, ill |');
say('| --- | --- | --- | --- | --- | --- |');
for (const dp of SCHEDULE_DEPTHS_DEEP) {
  const groups: [number, number][] = [[4, 6], [6.5, 8.5], [9, 10], [10.5, 12]];
  for (const [lo, hi] of groups) {
    const ks = knots.filter((k) => k.depth === dp && k.v >= lo && k.v <= hi);
    const g = ks.filter((k) => !k.fails);
    const bnd = [...new Set(ks.flatMap((k) => k.bound))].join(', ') || '—';
    say(`| ${dp} | ${lo}–${hi} | ${bnd} | ${g.length ? `${rng(g.map((k) => k.lam), 0)} (${rng(g.map((k) => k.lamToday), 0)})` : '—'} | ${g.length ? rng(g.map((k) => k.kNorm / k.kNormToday)) : '—'} | ${ks.filter((k) => k.fails).length}, ${ks.filter((k) => k.ill).length} of ${ks.length} |`);
  }
}

// ---- 3. The gains beside today's at the gate points.
say('');
say('## 3. The gains beside today\'s at the gate points (u = −K x; ankle row rad per unit state, twist row N·m per unit state)');
say('');
const NAMES = ['φ', 'φ̇', 'θ', 'θ̇', 'r', 'β', 'θ_t', 'ω_u', 'δ', 'τ_a'];
say(`| stance, speed, rail | ankle row: measured (today's) on ${NAMES.slice(0, 6).join(', ')} | twist row: measured (today's) on r, β, θ_t, ω_u | ‖K‖₂ ratio |`);
say('| --- | --- | --- | --- |');
const gains: Any[] = [];
for (const [name, dp] of [['tall', 0], ['Compress', 0.3], ['tuck', 0.45]] as const) for (const v of [6, 7, 8, 9.5]) for (const r of [0, 12 / D]) {
  const dm = blendOfAt(MEAS, v, dp, r), dt = blendOfAt(TODAY, v, dp, r);
  gains.push({ stance: name, v, rail: Math.round(r * D), k: dm.k, kToday: dt.k });
  const a = [0, 1, 2, 3, 4, 5].map((j) => `${f(dm.k[0][j], 3)} (${f(dt.k[0][j], 3)})`).join(', ');
  const t = [4, 5, 6, 7].map((j) => `${f(dm.k[1][j], 0)} (${f(dt.k[1][j], 0)})`).join(', ');
  say(`| ${name} ${v}, ${Math.round(r * D)}° | ${a} | ${t} | ${f(norm2(dm.k) / norm2(dt.k), 2)} |`);
}
json.gains = gains;
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(json));
