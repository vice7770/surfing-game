/**
 * 3.6r's controls (README §0.4), run before any candidate is read; every one on today's values or on frozen tables.
 *
 *   npx rolldown docs/research/stability/robust-balance/tools/controls.ts -o <s>/controls.mjs --format esm --platform node
 *   node <s>/controls.mjs <3.6l cand.json> <3.6n gate-R1.json> <out prefix>     (from the worktree's root)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS } from '../../../../../src/physics/predictiveBalance';
import { SPEEDS, STANCES, run, shipped } from '../../lean-speed/tools/lib';
import { CAP, HIS, fadeF, filterFactory, measureM, r1F, runOn, scheduledDesign, today, todayF, weightsOf, zetaOn, type Any } from './r';
import { POINTS, evalPoint, meritOf } from './gateLib';

const [candFile, gateR1File, out] = process.argv.slice(2);
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const json: Any = {};
const FIELDS = ['phi', 'gamma', 'k', 'l', 'phiE', 'gammaE', 'cE', 'phiN'] as const;
const diff = (a: Any, b: Any): number => {
  let m = 0;
  for (const k of FIELDS) for (let i = 0; i < a[k].length; i += 1) for (let j = 0; j < a[k][i].length; j += 1) m = Math.max(m, Math.abs(a[k][i][j] - b[k][i][j]));
  for (let q = 0; q < a.pred.length; q += 1) for (let i = 0; i < a.pred[q].length; i += 1) for (let j = 0; j < a.pred[q][i].length; j += 1) m = Math.max(m, Math.abs(a.pred[q][i][j] - b.pred[q][i][j]));
  return m;
};
const RAILS3 = [0, SCHEDULE_RAILS[1], SCHEDULE_RAILS[2]];
say('# 3.6r controls');
say('');
// 1. The filter's fast path against `scheduledDesign` (today's values; and two fixed off-today test vectors, which are not candidates).
{
  const ones = new Array<number>(14).fill(1);
  const tests: [string, number[], number[] | null][] = [
    ['every multiplier 1', ones, null],
    ['test vector A (noise only)', [2, 0.5, 4, 0.25, 8, 0.125, 1, 3, 0.7, 1.3, 5, 0.2, 6, 0.3], null],
    ['test vector B (noise and the LQR weights)', [0.5, 2, 1, 1, 0.3, 3, 1, 1, 2, 0.5, 1, 1, 0.2, 4], [2, 0.5, 1.5, 1, 0.7, 3, 1, 0.5, 2]],
  ];
  json.filterIdentity = [];
  for (const [name, noise, lqr] of tests) {
    const fast = filterFactory(noise, lqr);
    const w = weightsOf(noise, lqr);
    let m = 0, n = 0;
    for (const p of POINTS) for (const r of RAILS3) { m = Math.max(m, diff(fast(p.v, p.depth, r), scheduledDesign(p.v, p.depth, r, w))); n += 1; }
    json.filterIdentity.push({ name, knots: n, maxAbs: m });
    say(`- **Filter fast path, ${name}:** against \`scheduledDesign(·, w)\` at ${n} knots (the 12 points × rails 0, 10°, 15°), max |Δ| over Φ, Γ, K, L, Φe, Γe, Ce, Φᴺ, the predictor = ${m}`);
  }
}
// 2. The picture arm's factory: today's at every knot whose rail is ≥ 12° (the 15° knots and above); R1's at rail 0.
{
  let mt = 0, nt = 0, mr = 0, nr = 0;
  for (const s of SCHEDULE_SPEEDS) for (const d of SCHEDULE_DEPTHS_DEEP) for (const r of SCHEDULE_RAILS) {
    if (r >= CAP) { mt = Math.max(mt, diff(fadeF(s, d, r), scheduledDesign(s, d, r, HIS))); nt += 1; }
    if (r === 0) { mr = Math.max(mr, diff(fadeF(s, d, r), r1F(s, d, r))); nr += 1; }
  }
  json.fadeIdentity = { todayKnots: nt, todayMaxAbs: mt, r1Knots: nr, r1MaxAbs: mr };
  say(`- **The picture arm's factory:** at the ${nt} knots with a rail ≥ 12° (15°–40°) against \`scheduledDesign(·, his weights)\`: max |Δ| = ${mt}; at the ${nr} rail-0 knots against 3.6n's R1 factory: max |Δ| = ${mr}`);
}
// 3. 3.6l's harness: today's balance on today's picture against 3.6l's stored rows; the separate-board runner against `run`.
{
  const cand = JSON.parse(readFileSync(candFile, 'utf8'));
  let c2 = 0, c2z = 0, c3 = 0, n = 0;
  for (const st of STANCES) for (const v of SPEEDS) for (const rail of ['zero', 'schedule'] as const) {
    const a = run({ depth: st.depth, speed: v, ask: 'bench', rail }, shipped());
    const b = runOn({ depth: st.depth, speed: v, ask: 'bench', rail }, today(), todayF);
    for (let k = 0; k < a.x.length; k += 1) for (let i = 0; i < 10; i += 1) c3 = Math.max(c3, Math.abs(a.x[k][i] - b.x[k][i]));
    const m = measureM(b) as Any;
    const s = cand.shipped.find((x: Any) => x.stance === st.name && x.speed === v && x.rail === rail);
    for (const k of Object.keys(s.m)) {
      const x = s.m[k], y = m[k];
      if (typeof x === 'number') c2 = Math.max(c2, Math.abs(x - y));
      else for (const t of Object.keys(x)) c2 = Math.max(c2, Math.abs(x[t] - y[t]));
    }
    if (s.zeta) {
      const z0 = zetaOn(todayF, todayF, v, st.depth, 0), zc = zetaOn(todayF, todayF, v, st.depth, CAP);
      c2z = Math.max(c2z, Math.abs(z0.damping - s.zeta.rail0), Math.abs(zc.damping - s.zeta.cap));
    }
    n += 1;
  }
  json.harness = { cases: n, measuresMaxAbs: c2, zetaMaxAbs: c2z, runOnMaxAbsX: c3 };
  say(`- **3.6l's harness:** today's balance on today's picture, ${n} cases, every measure against 3.6l's stored \`cand.json\` rows: max |Δ| = ${c2}; the loop's ζ at rail 0 and the cap: max |Δ| = ${c2z}; the separate-board runner with today's board against 3.6l's \`run\`: max |Δx| = ${c3}`);
}
// 4. Today's design on R1 at rail 0 and at the cap, against 3.6n's stored gate rows (`todayOnMeas`).
{
  const g = JSON.parse(readFileSync(gateR1File, 'utf8'));
  let m = 0;
  const rows: Any[] = [];
  for (const p of POINTS) {
    const z0 = zetaOn(todayF, r1F, p.v, p.depth, 0), zc = zetaOn(todayF, r1F, p.v, p.depth, CAP);
    const s = g.zeta.find((x: Any) => x.stance === p.stance && x.v === p.v);
    m = Math.max(m, Math.abs(z0.damping - s.rail0.todayOnMeas.damping), Math.abs(zc.damping - s.cap.todayOnMeas.damping));
    rows.push({ stance: p.stance, v: p.v, rail0: z0.damping, cap: zc.damping });
  }
  json.todayOnR1 = { rows, maxAbs: m };
  say(`- **Today's design on R1** (rail 0 and the cap) against 3.6n's stored \`gate-R1.json\` rows: max |Δζ| = ${m}. Rail 0: ${rows.map((r) => `${r.stance} ${r.v} ${r.rail0.toFixed(3)}`).join('; ')}`);
}
// 5. Today's balance through the gate (the search's control row) and the evaluation's time.
{
  const ones = new Array<number>(14).fill(1);
  const t0 = Date.now();
  const rows = POINTS.map((p) => evalPoint(filterFactory(ones), p));
  const t1 = Date.now();
  const rows2 = POINTS.map((p) => evalPoint(filterFactory(ones), p));
  const t2 = Date.now();
  const mr = meritOf(rows);
  json.todayGate = { rows: rows.map((r) => ({ stance: r.stance, v: r.v, z1a: r.z1a, z1b: r.z1b, z2: r.z2, checks: r.checks, margins: r.margins })), merit: mr, ms: [t1 - t0, t2 - t1] };
  say(`- **Today's values through the gate (the control):** merit ${mr.merit.toFixed(3)} (${mr.worst}), passes ${mr.pass}; first evaluation ${t1 - t0} ms (today's runs cached in it), second ${t2 - t1} ms.`);
  say(`  - ζ on R1 at rail 0: ${rows.map((r) => `${r.stance} ${r.v} ${r.z1a.damping.toFixed(3)}`).join('; ')}`);
  say(`  - checks failing: ${rows.filter((r) => !r.pass).map((r) => `${r.stance} ${r.v} [${Object.entries(r.checks).filter(([, v]) => !v).map(([k]) => k).join(',')}]`).join('; ')}`);
  void rows2;
}
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(json));
