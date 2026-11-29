/**
 * **3.6t's model controls** (README §0.4), run before any game run.
 *
 * 1. The switch on (`picture: 'deep'`, through `src`'s `scheduledDesign` itself) against 3.6r's arm `picture` factory
 *    (`robust-balance/tools/r.ts` `fadeF`) at every knot of 0.30 m and deeper (17 speeds × 2 depths × 6 rails = 204):
 *    max |Δ| over Φ, Γ, C, K, L, Φe, Γe, Ce, Φᴺ and the predictor.
 * 2. The switch on against today's (`scheduledDesign(·, his weights)`) at the 0 and 0.195 m knots (204): max |Δ|.
 * 3. 3.6r's gate (`gateLib.evalPoint`, its aim check on) on the switch's designs at the 8 deep points, against 3.6r's
 *    stored rows (`results/gate-picture.json.gz`): max |Δ| over every number of every row, and the verdicts.
 *
 *   npx rolldown docs/research/stability/deep-picture/tools/controls.ts -o <s>/controls.mjs --format esm --platform node
 *   (prepend `globalThis.location = { search: '' };`; run from the worktree's root)
 *   node <s>/controls.mjs <out prefix>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, type DesignWeights } from '../../../../../src/physics/predictiveBalance';
import { HIS, fadeF, factory, scheduledDesign, type Any } from '../../robust-balance/tools/r';
import { POINTS, evalPoint } from '../../robust-balance/tools/gateLib';

const [out] = process.argv.slice(2);
const DEEP: DesignWeights = { ...HIS, picture: 'deep' };
const deepF = factory(DEEP);
const FIELDS = ['phi', 'gamma', 'c', 'k', 'l', 'phiE', 'gammaE', 'cE', 'phiN'] as const;
const diff = (a: Any, b: Any): number => {
  let m = 0;
  for (const k of FIELDS) for (let i = 0; i < a[k].length; i += 1) for (let j = 0; j < a[k][i].length; j += 1) m = Math.max(m, Math.abs(a[k][i][j] - b[k][i][j]));
  if (a.pred.length !== b.pred.length || a.steps !== b.steps || a.bias !== b.bias) return Infinity;
  for (let q = 0; q < a.pred.length; q += 1) for (let i = 0; i < a.pred[q].length; i += 1) for (let j = 0; j < a.pred[q][i].length; j += 1) m = Math.max(m, Math.abs(a.pred[q][i][j] - b.pred[q][i][j]));
  return m;
};
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const json: Any = {};
say('# 3.6t model controls');
say('');
{
  let md = 0, nd = 0, ms = 0, ns = 0;
  for (const s of SCHEDULE_SPEEDS) for (const d of SCHEDULE_DEPTHS_DEEP) for (const r of SCHEDULE_RAILS) {
    if (d >= 0.3) { md = Math.max(md, diff(deepF(s, d, r), fadeF(s, d, r))); nd += 1; } else { ms = Math.max(ms, diff(deepF(s, d, r), scheduledDesign(s, d, r, HIS))); ns += 1; }
  }
  json.knots = { deepKnots: nd, deepMaxAbs: md, shallowKnots: ns, shallowMaxAbs: ms };
  say(`- **The deep knots (0.30 and 0.45 m, every speed and rail):** the switch's designs against 3.6r's \`picture\` factory at ${nd} knots: max |Δ| = ${md}`);
  say(`- **The shallow knots (0 and 0.195 m):** the switch's designs against today's at ${ns} knots: max |Δ| = ${ms}`);
}
{
  const stored = JSON.parse(gunzipSync(readFileSync('docs/research/stability/robust-balance/results/gate-picture.json.gz')).toString('utf8'));
  const leaves = (a: Any, b: Any, path: string, acc: { max: number; where: string; n: number; mismatch: string[] }) => {
    if (typeof a === 'number' || typeof b === 'number') {
      acc.n += 1;
      const d = a === b ? 0 : (Number.isFinite(a) && Number.isFinite(b) ? Math.abs(a - b) : Infinity);
      if (d > acc.max) { acc.max = d; acc.where = path; }
      return;
    }
    if (typeof a === 'boolean' || typeof b === 'boolean' || typeof a === 'string' || typeof b === 'string') { if (a !== b) acc.mismatch.push(path); return; }
    if (a === null || b === null || a === undefined || b === undefined) { if (a !== b) acc.mismatch.push(path); return; }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) leaves(a[k], b[k], `${path}.${k}`, acc);
  };
  const acc = { max: 0, where: '', n: 0, mismatch: [] as string[] };
  const verdicts: string[] = [];
  for (const p of POINTS) {
    if (p.depth < 0.3) continue;
    const mine = JSON.parse(JSON.stringify(evalPoint(deepF, p, { aim: true })));
    const theirs = stored.rows.find((r: Any) => r.stance === p.stance && r.v === p.v);
    leaves(mine, theirs, `${p.stance}${p.v}`, acc);
    const fails = Object.entries(mine.checks).filter(([, v]) => !v).map(([k]) => k);
    verdicts.push(`${p.stance} ${p.v}: ${mine.pass ? 'passes' : `fails ${fails.join(', ')}`} (ζ 1a ${mine.z1a.damping.toFixed(3)}, 1b ${mine.z1b.damping.toFixed(3)}, 2 ${mine.z2.damping.toFixed(3)}; aim's feet ${mine.aim ? Math.abs(mine.aim.T / mine.aim.B).toFixed(3) : '—'})`);
  }
  json.gate = { numbers: acc.n, maxAbs: acc.max, where: acc.where, mismatches: acc.mismatch, verdicts };
  say(`- **3.6r's gate at the 8 deep points on the switch's designs** against \`gate-picture.json.gz\`: ${acc.n} numbers, max |Δ| = ${acc.max}${acc.max ? ` (at ${acc.where})` : ''}; non-numeric mismatches: ${acc.mismatch.length ? acc.mismatch.join(', ') : 'none'}`);
  for (const v of verdicts) say(`  - ${v}`);
}
writeFileSync(`${out}.md`, `${L.join('\n')}\n`);
writeFileSync(`${out}.json`, JSON.stringify(json, null, 1));
