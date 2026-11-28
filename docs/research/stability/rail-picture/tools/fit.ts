/**
 * 3.6q Part 2, the rail fit (README §0.6): per stance and fitting group, the twelve water scales at 12° (R1's rail-0
 * values frozen, kt and ct at R1's, the inertias at 1), box LM from two starts, the binding bounds, the conditioning
 * and the set-block bootstrap; in-sample errors of the rail picture Q, R1 and today's picture on the fitting rail sets.
 *
 *   node <s>/fit.mjs <stance label> <scale> <W> <R1 fit dir> <out dir> <run file>…
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { WATER, type Mult } from '../../board-fit/fitLib';
import { errOf, fitRail, median, multAtRail, railParams, respR, sigmaOf, uncertaintyR } from './railLib';
import { prepare } from './prep';
import { readSets } from './sets';

const [label, scaleS, WS, r1Dir, outDir, ...files] = process.argv.slice(2);
const scale = Number(scaleS), W = Number(WS);
const t0 = Date.now();
const { sets, counts } = readSets(files, scale, W);
const P = prepare(label, sets, r1Dir);
const ONE: Mult = {};
const out: Record<string, unknown> = { label, scale, W, files: files.map((f) => f.split('/').pop()), counts, perBin: P.perBin, fitted: P.fitted, m0: P.m0, groups: [] as unknown[] };
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const f3 = (x: number) => (Number.isFinite(x) ? x.toFixed(3) : '—');
say(`# 3.6q rail fit: ${label} (δ scale ${scale}, W ${W}; readable rail sets per bin ${P.perBin.join(' / ')}; groups ${P.groups.map((g) => g.bins.join('+')).join(', ') || 'none: not fitted'})`);
say('');
for (const g of P.groups) {
  const sig = sigmaOf(g.sets);
  // The group's m0 for the start and the signs: its most populated bin's.
  const main = g.bins.slice().sort((a, b) => g.sets.filter((s) => s.bin === b).length - g.sets.filter((s) => s.bin === a).length)[0];
  const m0 = P.m0[main];
  const ps = railParams(m0);
  const fit = fitRail(g, ps, sig, [m0, ONE]);
  const un = uncertaintyR(g, fit, sig);
  const ins = g.sets.map((s) => {
    const mq = (rail: number) => multAtRail(P.m0[s.bin], fit.m12, rail);
    const eQ = errOf(s, respR(s, mq, s.w), sig), eR = errOf(s, respR(s, () => P.m0[s.bin], s.w), sig), eT = errOf(s, respR(s, () => ONE, s.w), sig);
    return { id: s.id, bin: s.bin, at: s.at, dir: s.dir, eQ, eR, eT };
  });
  (out.groups as unknown[]).push({ bins: g.bins, n: g.sets.length, sigma: sig, mainBin: main, fit, un, inSample: ins });
  say(`## ${g.label} (${g.sets.length} sets; ${fit.seconds.toFixed(1)} s; relative residual ${f3(fit.relResidual0)} → ${f3(fit.relResidual)}; start costs ${fit.startCosts.map((c) => c.toPrecision(6)).join(', ')}; κ ${f3(un.cond)})`);
  say('');
  say('| scale | R1 at 0 (bin ' + main + ') | fitted at 12° [5–95 %] | bound |');
  say('| --- | --- | --- | --- |');
  ps.forEach((p, i) => { const b = un.atBound.find((x) => x.name === p.name); say(`| ${p.name} | ${f3(m0[p.name] ?? 1)} | ${f3(fit.m12[p.name])} [${f3(un.boot.lo[i])}, ${f3(un.boot.hi[i])}] | ${b ? (b.side === 'low' ? '↓ 0.25' : '↑ 4') : ''} |`); });
  say('');
  say(`In-sample median e: Q ${f3(median(ins.map((r) => r.eQ)))}, R1 ${f3(median(ins.map((r) => r.eR)))}, today's ${f3(median(ins.map((r) => r.eT)))}; Q / today's ${f3(median(ins.map((r) => r.eQ / r.eT)))} (better ${ins.filter((r) => r.eQ < r.eT).length} of ${ins.length}); R1 / today's ${f3(median(ins.map((r) => r.eR / r.eT)))}. Weakest directions: ${un.weakest.map((w) => `${w.value.toFixed(3)} (${w.loads.map(([n, x]) => `${n} ${x.toFixed(2)}`).join(', ')})`).join('; ')}.`);
  say('');
}
out.seconds = (Date.now() - t0) / 1000;
out.water = WATER;
writeFileSync(join(outDir, `fit-${label}.json`), JSON.stringify(out));
writeFileSync(join(outDir, `fit-${label}.md`), L.join('\n') + '\n');
