/**
 * 3.6o Part 1: the search's results read (README §0.3): per stance the passers of checks 1, 3, 4 and 5, combined and read
 * on S0 (check 2); the reference A2; the one-set C4 designs; the swing band (reported, deciding nothing).
 *
 *   node <s>/combine.mjs <twins dir> <tall.json> <Compress.json> <tuck.json> <out.json> > results/search.md
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { closedLoop } from '../../../../../src/physics/predictiveBalance';
import { eigenvalues } from '../../../../../src/physics/rollModel';
import { blendOf } from '../../lean-speed/tools/lib';
import {
  CAP, DEPTH, NAMES, SPEEDS, STEPS, ZERO, a2Factory, candFactory, f, fittedAt, loadS0, mults, s0Of, stanceRow, todayFactory, verdict,
  type Any, type Logs, type Sets, type StanceName, type StanceRow,
} from './glib';

const [dir, pt, pc, pk, outPath] = process.argv.slice(2);
const ST: StanceName[] = ['tall', 'Compress', 'tuck'];
const data: Record<StanceName, Any> = { tall: JSON.parse(readFileSync(pt, 'utf8')), Compress: JSON.parse(readFileSync(pc, 'utf8')), tuck: JSON.parse(readFileSync(pk, 'utf8')) };
const bases = loadS0(dir);
const say = (s = '') => console.log(s);
const out: Any = {};
/** The least damping among the fitted loop's oscillatory modes at 1.5–4 Hz (reported only). */
function band(st: StanceName, make: Any): number {
  let least = Infinity;
  for (const v of SPEEDS) for (const r of [0, CAP]) {
    const d = blendOf(make, v, DEPTH[st], r), p = fittedAt(st, v, r);
    for (const z of eigenvalues(closedLoop(p.phi, p.gamma, STEPS, d), { balance: true, maxIterations: 600 })) {
      if (z.im <= 0) continue;
      const rad = Math.hypot(z.re, z.im), re = Math.log(rad) * 60, im = Math.atan2(z.im, z.re) * 60, hz = im / (2 * Math.PI);
      if (hz < 1.5 || hz > 4) continue;
      least = Math.min(least, -re / Math.hypot(re, im));
    }
  }
  return least;
}
say('# 3.6o Part 1: the search and the gate');
say('');
say('*Per stance (its four points at its knot depth × rail 0 and 12°), checks 1, 3, 4 and 5 against today\'s gains; check 2 (S0) on the combined sets. README §0.2–§0.3.*');
say('');
say('## The search, per stance');
say('');
say('| stance | evaluated | pass 1 | pass 3 | pass 4 | pass 5 | pass 1, 3, 4, 5 | the best by the merit | its fails | its least ζ fitted | its least margin |');
say('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
const passers: Record<StanceName, Any[]> = { tall: [], Compress: [], tuck: [] };
for (const st of ST) {
  const es: Any[] = data[st].entries;
  const n = (k: string) => es.filter((e) => e.v[k]).length;
  const best = [...es].sort((a, b) => b.merit - a.merit)[0];
  passers[st] = es.filter((e) => e.v.pass).sort((a, b) => b.v.zFleast - a.v.zFleast);
  say(`| ${st} | ${es.length} | ${n('c1')} | ${n('c3')} | ${n('c4')} | ${n('c5')} | **${passers[st].length}** | ${best.name} | ${best.v.fails.join(', ') || '—'} | ${f(best.v.zFleast)} | ${f(best.v.margin, 2)} |`);
}
say('');
say('## Each family\'s best, per stance (by the merit)');
say('');
say('| stance | family | n | passing 1, 3, 4, 5 | the best: name | fails | least ζ fitted | least ζ today\'s picture | margin |');
say('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
const zPleast = (e: Any) => Math.min(...e.row.points.flatMap((p: Any) => p.zP));
for (const st of ST) for (const fam of ['control', 'C4', 'axis', 'draw', 'coord']) {
  const es: Any[] = data[st].entries.filter((e: Any) => e.family === fam);
  if (!es.length) continue;
  const b = [...es].sort((x, y) => y.merit - x.merit)[0];
  say(`| ${st} | ${fam} | ${es.length} | ${es.filter((e) => e.v.pass).length} | ${b.name} | ${b.v.fails.join(', ') || '—'} | ${f(b.v.zFleast)} | ${f(zPleast(b))} | ${f(b.v.margin, 2)} |`);
}
// How often each check binds the best candidates: the top 20 by the merit.
say('');
say('## What binds: the fails of the 20 best by the merit, per stance');
say('');
for (const st of ST) {
  const top = [...data[st].entries].sort((a: Any, b: Any) => b.merit - a.merit).slice(0, 20);
  const c: Record<string, number> = {};
  for (const e of top) for (const k of e.v.fails) c[k] = (c[k] ?? 0) + 1;
  say(`- ${st}: ${Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ') || 'none fail'}; the largest least ζ on the fitted picture among all evaluated: ${f(Math.max(...data[st].entries.map((e: Any) => e.v.zFleast)))}; among those passing 3, 4, 5: ${f(Math.max(...data[st].entries.filter((e: Any) => e.v.c3 && e.v.c4 && e.v.c5).map((e: Any) => e.v.zFleast)))}`);
}
// The combination and S0.
say('');
say('## Check 2 and the choice');
say('');
let chosen: Sets | undefined;
let chosenS0: Any;
if (ST.every((st) => passers[st].length)) {
  const idx: Record<StanceName, number> = { tall: 0, Compress: 0, tuck: 0 };
  for (let it = 0; it < 60; it += 1) {
    const sets: Sets = { tall: passers.tall[idx.tall].logs, Compress: passers.Compress[idx.Compress].logs, tuck: passers.tuck[idx.tuck].logs };
    const s0 = s0Of(bases, candFactory(sets));
    say(`- combination ${ST.map((s) => `${s} #${idx[s]}`).join(', ')}: S0 ζ ${ST.map((s) => `${s} ${f(s0[s]!.zeta)}`).join(', ')}`);
    const bad = ST.filter((s) => !(s0[s]!.zeta > 0));
    if (!bad.length) { chosen = sets; chosenS0 = s0; break; }
    let moved = false;
    for (const s of bad) if (idx[s] + 1 < Math.min(20, passers[s].length)) { idx[s] += 1; moved = true; }
    if (!moved) break;
  }
  say(`- **${chosen ? 'chosen' : 'no combination passes check 2'}**`);
} else {
  say(`- **Nothing passes the gate:** ${ST.filter((s) => !passers[s].length).join(', ')} ${ST.filter((s) => !passers[s].length).length > 1 ? 'have' : 'has'} no candidate passing checks 1, 3, 4 and 5, so no combination exists and check 2 is not reached for a candidate.`);
}
out.chosen = chosen ?? null;
out.chosenS0 = chosenS0 ?? null;
// The reference A2 and today's.
say('');
say('## The references: today\'s gains and A2\'s (not a weights candidate)');
say('');
say('| gains | stance | checks 1, 3, 4, 5 | fails | least ζ fitted | least ζ today\'s picture | swing band (1.5–4 Hz) least ζ, fitted | S0 ζ |');
say('| --- | --- | --- | --- | --- | --- | --- | --- |');
const s0T = s0Of(bases, todayFactory), a2f = a2Factory(), s0A = s0Of(bases, a2f);
out.ref = {};
for (const st of ST) {
  const today: StanceRow = data[st].today;
  const a2 = stanceRow(st, a2f);
  const va = verdict(a2, today), vt = verdict(today, today);
  out.ref[st] = { a2, va, vt };
  const zp = (r: StanceRow) => Math.min(...r.points.flatMap((p) => p.zP));
  say(`| today's | ${st} | ${vt.pass ? 'pass' : 'fail'} | ${vt.fails.join(', ')} | ${f(vt.zFleast)} | ${f(zp(today))} | ${f(band(st, todayFactory))} | ${f(s0T[st]!.zeta)} |`);
  say(`| A2's | ${st} | ${va.pass ? 'pass' : 'fail'} | ${va.fails.join(', ') || '—'} | ${f(va.zFleast)} | ${f(zp(a2))} | ${f(band(st, a2f))} | ${f(s0A[st]!.zeta)} |`);
}
// The best per stance by the merit: the band, its weights.
say('');
say('## The best candidate per stance by the merit: its weights and the swing band');
say('');
say(`| stance | name | × ${NAMES.join(' | × ')} | least ζ fitted | swing band least ζ, fitted | fails |`);
say(`| --- | --- | ${NAMES.map(() => '---').join(' | ')} | --- | --- | --- |`);
out.best = {};
for (const st of ST) {
  const b = [...data[st].entries].sort((x: Any, y: Any) => y.merit - x.merit)[0];
  const sets: Sets = { tall: ZERO, Compress: ZERO, tuck: ZERO, [st]: b.logs as Logs };
  out.best[st] = b;
  say(`| ${st} | ${b.name} | ${mults(b.logs).map((x) => f(x, 2)).join(' | ')} | ${f(b.v.zFleast)} | ${f(band(st, candFactory(sets)))} | ${b.v.fails.join(', ') || '—'} |`);
}
// One-set C4 designs.
const key = (e: Any) => e.name;
const c4pass = data.tall.entries.filter((e: Any) => e.family === 'C4' && e.v.pass).map(key)
  .filter((k: string) => data.Compress.entries.some((e: Any) => e.name === k && e.v.pass) && data.tuck.entries.some((e: Any) => e.name === k && e.v.pass));
say('');
say(`- one-set C4 grid designs passing checks 1, 3, 4, 5 in all three stances: ${c4pass.length ? c4pass.join('; ') : 'none'}`);
writeFileSync(outPath, JSON.stringify(out));
