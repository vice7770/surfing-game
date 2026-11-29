/**
 * **3.6r's search for the arm `filter`** (README §0.2). Deterministic: every stage's candidate list is generated here
 * from the stage's name and its seed, so a worker's slice is reproducible.
 *
 *   node <s>/search.mjs list  <stage>                         → prints the stage's candidate count
 *   node <s>/search.mjs eval  <stage> <worker> <workers> <out.jsonl>
 *   node <s>/search.mjs coord <stage> <start.json> <out.jsonl>  (a start: {"noise":[14 logs],"lqr":[9 logs]|null})
 *
 * Stages: `A1` (one set of the 14 noise multipliers for every stance), `A2:<stance>` (that stance's own 14),
 * `B:<stance>` (that stance's 14 + the LQR's 9, labelled). Multipliers are searched as ln(multiplier) in [−ln 8, ln 8].
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { filterFactory } from './r';
import { POINTS, evalPoint, meritOf, zEff, type Row } from './gateLib';

const LN8 = Math.log(8), LN2 = Math.log(2);
const LEVELS = [1 / 8, 1 / 4, 1 / 2, 2, 4, 8].map(Math.log);
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export interface Cand { family: string; noise: number[]; lqr: number[] | null }
const zero = (n: number) => new Array<number>(n).fill(0);
const STANCE_SEED: Record<string, number> = { tall: 1, Compress: 2, tuck: 3 };
/** The stage's candidates (logs). */
export function candidates(stage: string, base?: Cand): Cand[] {
  const out: Cand[] = [];
  const [kind, stance] = stage.split(':');
  const lqrOn = kind === 'B';
  const noise0 = base?.noise ?? zero(14);
  const lqr0 = lqrOn ? (base?.lqr ?? zero(9)) : null;
  out.push({ family: 'control (today\'s values)', noise: zero(14), lqr: lqrOn ? zero(9) : null });
  if (lqrOn && base) out.push({ family: 'start (A2\'s best of the stance)', noise: noise0.slice(), lqr: lqr0!.slice() });
  if (!lqrOn) {
    for (let i = 0; i < 14; i += 1) for (const l of LEVELS) { const n = zero(14); n[i] = l; out.push({ family: `axis ${i}`, noise: n, lqr: null }); }
    const groups: [string, (n: number[], l: number) => void][] = [
      ['process ×c', (n, l) => { for (let i = 0; i < 5; i += 1) n[i] = l; }],
      ['senses ×c', (n, l) => { for (let i = 5; i < 12; i += 1) n[i] = l; }],
      ['bias ×c', (n, l) => { n[12] = l; n[13] = l; }],
      ['process ×c, senses ×1/c', (n, l) => { for (let i = 0; i < 5; i += 1) n[i] = l; for (let i = 5; i < 12; i += 1) n[i] = -l; }],
    ];
    for (const [g, set] of groups) for (const l of LEVELS) { const n = zero(14); set(n, l); out.push({ family: g, noise: n, lqr: null }); }
  } else {
    for (let i = 0; i < 9; i += 1) for (const l of LEVELS) { const q = lqr0!.slice(); q[i] = Math.max(-LN8, Math.min(LN8, q[i] + l)); out.push({ family: `lqr axis ${i}`, noise: noise0.slice(), lqr: q }); }
  }
  const draws = kind === 'A1' ? 2000 : 1000;
  const rnd = mulberry32(3618 + (stance ? STANCE_SEED[stance] : 0) + (lqrOn ? 100 : 0));
  for (let k = 0; k < draws; k += 1) {
    const n = Array.from({ length: 14 }, () => (2 * rnd() - 1) * LN8);
    const q = lqrOn ? Array.from({ length: 9 }, () => (2 * rnd() - 1) * LN8) : null;
    out.push({ family: 'draw', noise: n, lqr: q });
  }
  return out;
}
const pointsOf = (stage: string) => { const st = stage.split(':')[1]; return st ? POINTS.filter((p) => p.stance === st) : POINTS; };
export function evaluate(stage: string, c: Cand): { rows: Row[]; m: ReturnType<typeof meritOf> } {
  const make = filterFactory(c.noise.map(Math.exp), c.lqr ? c.lqr.map(Math.exp) : null);
  const rows = pointsOf(stage).map((p) => evalPoint(make, p));
  return { rows, m: meritOf(rows) };
}
const r4 = (x: number) => Math.round(x * 1e4) / 1e4;
export function line(stage: string, idx: number | string, c: Cand, r: { rows: Row[]; m: ReturnType<typeof meritOf> }): string {
  return JSON.stringify({
    stage, idx, family: c.family, noise: c.noise.map(r4), lqr: c.lqr ? c.lqr.map(r4) : null,
    merit: r4(r.m.merit), pass: r.m.pass, least1a: r4(r.m.least1a), worst: r.m.worst,
    rows: r.rows.map((x) => ({
      s: x.stance, v: x.v,
      z1a: [r4(x.z1a.damping), r4(x.z1a.maxRadius)], z1b: [r4(x.z1b.damping), r4(x.z1b.maxRadius)], z2: [r4(x.z2.damping), r4(x.z2.maxRadius)],
      lean05: r4(x.run3.bank['0.5']), head10: r4(x.run3.head['1.0']), head15: r4(x.run3.head['1.5']), minHead05: r4(x.run3.minHead05), minYaw05: r4(x.run3.minYaw05),
      c3: [x.run3.clampTicks, x.run3.twistClampTicks, x.run3.overBound], c4: [x.run4.clampTicks, x.run4.twistClampTicks, x.run4.overBound],
      fail: Object.entries(x.checks).filter(([, v]) => !v).map(([k]) => k),
    })),
  });
}

const [mode, stage, a3, a4, a5] = process.argv.slice(2);
if (mode === 'list') console.log(candidates(stage).length);
else if (mode === 'eval') {
  const worker = Number(a3), workers = Number(a4), out = a5;
  const base = process.env.BASE ? (JSON.parse(readFileSync(process.env.BASE, 'utf8')) as Cand) : undefined;
  const cs = candidates(stage, base);
  writeFileSync(out, '');
  for (let i = worker; i < cs.length; i += workers) appendFileSync(out, line(stage, i, cs[i], evaluate(stage, cs[i])) + '\n');
} else if (mode === 'coord') {
  const start = JSON.parse(readFileSync(a3, 'utf8')) as Cand;
  const out = a4;
  writeFileSync(out, '');
  let x: Cand = { family: 'coord', noise: start.noise.slice(), lqr: start.lqr ? start.lqr.slice() : null };
  let best = evaluate(stage, x);
  let evals = 1;
  appendFileSync(out, line(stage, `coord 0`, x, best) + '\n');
  const dims = 14 + (x.lqr ? 9 : 0);
  const get = (c: Cand, i: number) => (i < 14 ? c.noise[i] : c.lqr![i - 14]);
  const put = (c: Cand, i: number, v: number) => { if (i < 14) c.noise[i] = v; else c.lqr![i - 14] = v; };
  for (const step of [LN2, LN2 / 2, LN2 / 4]) {
    let improved = true;
    while (improved && evals < 400) {
      improved = false;
      for (let i = 0; i < dims && evals < 400; i += 1) {
        for (const sgn of [1, -1]) {
          const v = Math.max(-LN8, Math.min(LN8, get(x, i) + sgn * step));
          if (v === get(x, i)) continue;
          const y: Cand = { family: 'coord', noise: x.noise.slice(), lqr: x.lqr ? x.lqr.slice() : null };
          put(y, i, v);
          const r = evaluate(stage, y);
          evals += 1;
          appendFileSync(out, line(stage, `coord ${evals}`, y, r) + '\n');
          if (r.m.merit > best.m.merit) { x = y; best = r; improved = true; break; }
        }
      }
    }
  }
  console.log(JSON.stringify({ evals, merit: best.m.merit, pass: best.m.pass, noise: x.noise, lqr: x.lqr }));
}
export { zEff };
