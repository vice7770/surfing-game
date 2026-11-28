/**
 * **3.6n's fit on the fitting set** (README §0.3): the open twins of Big seeds 1–5 (3.6d's 1–3, 3.6e's 4–5), one stance
 * per process; per 3.6e bin: σ, the bin's mean response (the FIR, a reference), R1 (bounded), R2 (bounded, the
 * flagged scales' signs searched), R3 (its identity with R1 checked; fitted only if it is not identical), each with its
 * conditioning and set-block bootstrap; the in-sample errors. Writes the frozen fit (`fit-<stance>.json`) and its table.
 *
 *   npx rolldown docs/research/stability/physical-refit/refit.ts -o <s>/refit.mjs --format esm --platform node
 *   (prepend `globalThis.location = { search: '' };`) node <s>/refit.mjs <stance script> <out dir> <fit36e dir> <ltv36e dir> <data dir>...
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SPEED_FLOOR, W_OPEN, binOf, firOf, fitSets, loadRuns, predErr, type FitSet, type Mult } from '../board-fit/fitLib';
import {
  EDGES, HELD, LABEL, PLANT, R2_FLAGS, R3_IDENTITY_TOL, binName, coupling14, denomOf, fitBounded, fmt, median, r1Params, r2Branches, respH, respL, respL14, scalesOf,
  uncertaintyOf, type BoundedFit,
} from './refitLib';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const [script, outDir, fitDir, ltvDir, ...dirs] = process.argv.slice(2);
const label = LABEL[script];
const log = (s: string) => console.error(`[refit ${label} ${new Date().toISOString().slice(11, 19)}] ${s}`);
const files = dirs.flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.jsonl')).sort().map((f) => join(d, f)));
const runs = loadRuns(files, false);
runs.kicks = runs.kicks.filter((k) => k.script === script);
runs.kbases = runs.kbases.filter((k) => k.script === script);
const { all } = fitSets(runs);
const openAll = all.filter((s) => s.mode === 'open' && s.set.pass60);
const open = openAll.filter((s) => s.v >= SPEED_FLOOR);
const edges = EDGES[label];
const bins = [0, 1, 2].map((b) => open.filter((s) => binOf(s.v, edges) === b));
const reg = JSON.parse(readFileSync(join(fitDir, `fit-${label}.json`), 'utf8'));
const ltv = JSON.parse(readFileSync(join(ltvDir, `fit-${label}.json`), 'utf8'));
log(`${files.length} files, ${open.length} open sets at ≥ ${SPEED_FLOOR} m/s (${openAll.length - open.length} below), bins ${bins.map((g) => g.length).join(' / ')}`);
const startsOf = (b: number): Mult[] => [{}, reg.bins[b].nested.c.mult, ltv.bins[b].nested.c.mult];
const L: string[] = [];
L.push(`# 3.6n fit, ${label} (fitting set: ${files.map((x) => x.split('/').slice(-2).join('/')).join(', ')})`, '');
L.push(`- open sets passing over 1.0 s at ≥ ${SPEED_FLOOR} m/s: ${open.length} (${open.filter((s) => s.channel === 0).length} ankle, ${open.filter((s) => s.channel === 1).length} twist); below ${SPEED_FLOOR} m/s, excluded: ${openAll.length - open.length}`);
L.push(`- per seed: ${[...new Set(open.map((s) => s.base.split(':')[0]))].sort().map((sd) => `${sd} ${open.filter((s) => s.base.startsWith(`${sd}:`)).length}`).join(', ')}`);
L.push(`- 3.6e's bins: ${[0, 1, 2].map((b) => `${binName(edges, b)} ${bins[b].length} sets (${bins[b].filter((s) => s.channel === 0).length} ankle), median ${fmt(median(bins[b].map((s) => s.v)), 2)} m/s`).join('; ')}`);
L.push(`- rails at the kick ticks: largest |rail| ${fmt(Math.max(...open.map((s) => Math.abs(s.rail))), 4)} rad; held at 1: ${HELD.join(', ')}`, '');

const out: Any = { script, label, edges, files: files.map((x) => x.split('/').slice(-2).join('/')), held: HELD, bins: [] };
for (let b = 0; b < 3; b += 1) {
  const gs = bins[b];
  const sig = scalesOf(gs);
  const den = denomOf(gs, sig);
  const entry: Any = { bin: b, name: binName(edges, b), sets: gs.map((s) => s.id), sigma: sig, flags: R2_FLAGS[label][b] };
  // R1.
  let t0 = Date.now();
  const r1 = fitBounded(gs, r1Params(), sig, startsOf(b));
  const u1 = uncertaintyOf(gs, r1, sig, 30);
  entry.R1 = { ...r1, params: r1.params, un: u1, seconds: (Date.now() - t0) / 1000 };
  log(`bin ${b} R1: ${gs.length} sets, rel ${fmt(Math.sqrt(r1.cost0 / den))} -> ${fmt(r1.relResidual)}, start ${r1.start}, ${r1.iters} iters, κ ${fmt(u1.cond, 1)}, bound ${u1.atBound.map((x) => `${x.name}:${x.side}`).join(',') || '—'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  // R2: every sign branch of the bin's flagged scales, from the branch's 1, R1's fit with the branch's signs, and 3.6e's two fits.
  t0 = Date.now();
  if (entry.flags.length) {
    let best: BoundedFit | undefined;
    const branches: Any[] = [];
    for (const ps of r2Branches(entry.flags)) {
      const signed: Mult = Object.fromEntries(ps.map((p) => [p.name, p.sign]));
      const fromR1: Mult = Object.fromEntries(ps.map((p) => [p.name, p.sign * Math.abs(r1.mult[p.name])]));
      const allPlus = ps.every((p) => p.sign > 0);
      const f: BoundedFit = allPlus ? { ...r1 } : fitBounded(gs, ps, sig, [signed, fromR1]);
      f.branch = ps.filter((p) => p.sign < 0).map((p) => p.name).join(',') || '+';
      branches.push({ branch: f.branch, cost: f.cost, relResidual: f.relResidual });
      if (!best || f.cost < best.cost) best = f;
    }
    const u2 = uncertaintyOf(gs, best!, sig, 30);
    entry.R2 = { ...best!, un: u2, branches, identicalToR1: false, seconds: (Date.now() - t0) / 1000 };
    log(`bin ${b} R2: branch ${best!.branch}, rel ${fmt(best!.relResidual)}, κ ${fmt(u2.cond, 1)}, bound ${u2.atBound.map((x) => `${x.name}:${x.side}`).join(',') || '—'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  } else {
    entry.R2 = { ...entry.R1, branch: '+', branches: [], identicalToR1: true };
  }
  // R3: its identity with R1 on this bin's sets (the 14-state plant's eight mechanical states, at 1 and at R1's fit).
  let worst = 0, coup = 0;
  for (const s of gs) for (const m of [{}, r1.mult]) {
    const a = respL(s, m), c = respL14(s, m);
    let mx = 0, dd = 0;
    for (let k = 1; k <= W_OPEN; k += 1) for (let o = 0; o < 8; o += 1) { mx = Math.max(mx, Math.abs(a[k][o])); dd = Math.max(dd, Math.abs(a[k][o] - c[k][o])); }
    worst = Math.max(worst, dd / Math.max(mx, 1e-300));
    coup = Math.max(coup, coupling14(s.v, s.depth, s.rail, m));
  }
  if (coup === 0 && worst <= R3_IDENTITY_TOL) entry.R3 = { ...entry.R1, identicalToR1: true, identityMaxRel: worst, coupling: coup };
  else {
    t0 = Date.now();
    PLANT.states = 14;
    const r3 = fitBounded(gs, r1Params(), sig, startsOf(b));
    const u3 = uncertaintyOf(gs, r3, sig, 30);
    PLANT.states = 10;
    entry.R3 = { ...r3, un: u3, identicalToR1: false, identityMaxRel: worst, coupling: coup, seconds: (Date.now() - t0) / 1000 };
  }
  log(`bin ${b} R3: coupling ${coup}, identity with R1 ${worst.toExponential(2)} (${entry.R3.identicalToR1 ? 'identical: R3 is R1' : 'fitted'})`);
  // The references.
  entry.fir = firOf(gs).map((ch) => ch.map((v) => Array.from(v)));
  const resp3 = (s: FitSet, m: Mult) => (entry.R3.identicalToR1 ? respL(s, m) : respL14(s, m));
  entry.inSample = gs.map((s) => ({
    id: s.id, v: s.v, channel: s.channel,
    shipL: predErr(s, respL(s, {}), sig), shipH: predErr(s, respH(s, {}), sig),
    R1: predErr(s, respL(s, r1.mult), sig), R2: predErr(s, respL(s, entry.R2.mult), sig), R3: predErr(s, resp3(s, entry.R3.mult), sig),
    fir: predErr(s, (m) => entry.fir[s.channel][m], sig),
  }));
  out.bins.push(entry);
}

// ---- The tables.
L.push('## The fits (in-sample, seeds 1–5)', '');
L.push('| bin | sets | relative residual: shipped → R1 / R2 / R3 | in-sample e, median: shipped (speed-following) / R1 / R2 / FIR | median ratio to shipped: R1 / R2 / FIR | better than shipped: R1 / R2 | κ R1 / R2 |');
L.push('| --- | --- | --- | --- | --- | --- | --- |');
for (const e of out.bins) {
  const ins = e.inSample as Any[];
  const r = (k: string) => median(ins.map((x) => x[k] / x.shipL));
  L.push(`| ${e.name} | ${ins.length} | ${fmt(Math.sqrt(e.R1.cost0 / denomOf(bins[e.bin], e.sigma)))} → ${fmt(e.R1.relResidual)} / ${fmt(e.R2.relResidual)} / ${e.R3.identicalToR1 ? '= R1' : fmt(e.R3.relResidual)} | ${fmt(median(ins.map((x) => x.shipL)))} / ${fmt(median(ins.map((x) => x.R1)))} / ${fmt(median(ins.map((x) => x.R2)))} / ${fmt(median(ins.map((x) => x.fir)))} | ${fmt(r('R1'))} / ${fmt(r('R2'))} / ${fmt(r('fir'))} | ${ins.filter((x) => x.R1 < x.shipL).length} / ${ins.filter((x) => x.R2 < x.shipL).length} of ${ins.length} | ${fmt(e.R1.un.cond, 1)} / ${fmt(e.R2.un.cond, 1)} |`);
}
L.push('');
for (const which of ['R1', 'R2'] as const) {
  L.push(`### ${which}: the multipliers [5–95 % set-block bootstrap]; ↓ / ↑ = held at the box's low / high bound`, '');
  L.push(`| parameter | ${out.bins.map((e: Any) => `${e.name}${which === 'R2' ? ` (branch ${e.R2.branch})` : ''}`).join(' | ')} |`);
  L.push(`| --- | ${out.bins.map(() => '---').join(' | ')} |`);
  const names = r1Params().map((p) => p.name);
  for (const k of names) {
    L.push(`| ${k} | ${out.bins.map((e: Any) => {
      const f = e[which];
      const i = f.params.findIndex((p: Any) => p.name === k);
      const bd = f.un.atBound.find((x: Any) => x.name === k);
      return `${fmt(f.mult[k], 3)}${bd ? (bd.side === 'low' ? ' ↓' : ' ↑') : ''} [${fmt(f.un.boot.lo[i], 2)}, ${fmt(f.un.boot.hi[i], 2)}]`;
    }).join(' | ')} |`);
  }
  L.push(`| bounds binding | ${out.bins.map((e: Any) => e[which].un.atBound.length).join(' | ')} |`);
  L.push(`| relative residual | ${out.bins.map((e: Any) => fmt(e[which].relResidual)).join(' | ')} |`);
  L.push(`| scaled κ (parameters not at a bound) | ${out.bins.map((e: Any) => fmt(e[which].un.cond, 1)).join(' | ')} |`);
  L.push(`| the start kept (0 = 1, 1 = 3.6e registered (c), 2 = 3.6e speed-following (c)${which === 'R2' ? '; R2 on a branch with a sign flipped: 0 = the branch\'s 1, 1 = R1\'s fit with the branch\'s signs' : ''}); costs per start | ${out.bins.map((e: Any) => `${e[which].start}; ${e[which].startCosts.map((c: number) => c.toExponential(4)).join(', ')}`).join(' | ')} |`);
  L.push(`| weakest directions | ${out.bins.map((e: Any) => e[which].un.weakest.map((w: Any) => `σ ${fmt(w.value, 4)}: ${w.loads.map((x: [string, number]) => `${x[0]} ${fmt(x[1], 2)}`).join(', ')}`).join('; ')).join(' | ')} |`);
  if (which === 'R2') L.push(`| the branches' relative residuals | ${out.bins.map((e: Any) => (e.R2.identicalToR1 ? 'no flag: R2 = R1' : e.R2.branches.map((x: Any) => `${x.branch} ${fmt(x.relResidual, 4)}`).join(', '))).join(' | ')} |`);
  L.push('');
}
L.push(`- **R3** (the 14-state plant): ${out.bins.map((e: Any) => `${e.name}: coupling into the ten states ${e.R3.coupling}, largest relative difference of its eight mechanical states from R1's ${e.R3.identityMaxRel.toExponential(2)}${e.R3.identicalToR1 ? ' (identical; R3 is R1)' : ` (fitted, residual ${fmt(e.R3.relResidual)})`}`).join('; ')}`, '');
writeFileSync(join(outDir, `fit-${label}.json`), JSON.stringify(out));
writeFileSync(join(outDir, `fit-${label}.md`), L.join('\n') + '\n');
log('done');
