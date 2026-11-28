/**
 * **3.6n's held-out reader** (README §0.5): the frozen fits scored once on the fresh twins (Big seeds 6 and 7). Per
 * open set passing over 1.0 s at ≥ 4 m/s, in its 3.6e bin: the prediction error e (3.6e's `predErr`, the eight
 * mechanical states over m = 1 … 60, scaled by the bin's frozen σ) of R1, R2 and R3 (speed-following) against the shipped
 * picture following the speed the same way (the decision) and held at the kick tick (beside); the fitting bins' mean
 * response; and 3.6e's two frozen fits of set (c), each by its own registered rule with its own frozen σ (and with this
 * round's σ beside). The bar (Compress decides): median e / e_shipped ≤ 0.5 and e < e_shipped on ≥ 75 % of the sets.
 *
 *   npx rolldown docs/research/stability/physical-refit/heldout.ts -o <s>/heldout.mjs --format esm --platform node
 *   (prepend `globalThis.location = { search: '' };`) node <s>/heldout.mjs <fit dir> <fit36e dir> <ltv36e dir> <held-out dir> <out dir>
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SPEED_FLOOR, binOf, fitSets, loadRuns, predErr, type FitSet, type Mult } from '../board-fit/fitLib';
import { EDGES, STANCE_SCRIPTS, binName, fmt, ltvResp, median, quantile, respH, respL, respL14 } from './refitLib';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const [fitDir, regDir, ltvDir, heldDir, outDir] = process.argv.slice(2);
const files = readdirSync(heldDir).filter((x) => x.endsWith('.jsonl')).sort().map((x) => join(heldDir, x));
// The time the held-out files are first opened, written before any byte of them is read.
const opened = new Date().toISOString();
writeFileSync(join(outDir, 'heldout-opened.txt'), `held-out files ${files.map((x) => x.split('/').pop()).join(', ')} first opened by heldout.ts at ${opened}\n`);
const runs = loadRuns(files, false);
const { all } = fitSets(runs);
const L: string[] = [`# 3.6n: the held-out prediction (${files.map((x) => x.split('/').pop()).join(', ')}; first opened ${opened})`, ''];
const summary: Any = { opened, files: files.map((x) => x.split('/').pop()), stances: {} };
/** A 5–95 % interval of the median ratio: the held-out sets resampled by (base ride, kick time), 2000 resamples. */
function bootMedian(rows: Any[], key: string, ref: string): [number, number] {
  const groups = new Map<string, Any[]>();
  for (const r of rows) { const k = `${r.base}|${r.at}`; const g = groups.get(k) ?? []; g.push(r); groups.set(k, g); }
  const gs = [...groups.values()];
  let st = 7 >>> 0;
  const rnd = () => { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; };
  const meds: number[] = [];
  for (let b = 0; b < 2000; b += 1) {
    const xs: number[] = [];
    for (let i = 0; i < gs.length; i += 1) for (const r of gs[Math.floor(rnd() * gs.length)]) xs.push(r[key] / r[ref]);
    meds.push(median(xs));
  }
  return [quantile(meds, 0.05), quantile(meds, 0.95)];
}
const MODELS: [string, string, string][] = [
  // [key, the reference it is judged against, name]
  ['R1', 'shipL', 'R1 bounded (speed-following)'],
  ['R2', 'shipL', 'R2 bounded, measured signs (speed-following)'],
  ['R3', 'shipL', 'R3 the 14-state plant (speed-following)'],
  ['firL', 'shipL', 'the fitting bins\' mean response (FIR), seeds 1–5'],
  ['eReg', 'shipHE', '3.6e registered fit (c), its σ, against the shipped picture held at the kick tick'],
  ['eLtv', 'shipLE', '3.6e speed-following fit (c), its σ, against the shipped picture following the speed'],
];
const BESIDE: [string, string, string][] = [
  ['R1', 'shipH', 'R1 against the shipped picture held at the kick tick'],
  ['R2', 'shipH', 'R2 against the shipped picture held at the kick tick'],
  ['eRegN', 'shipH', '3.6e registered (c) with this round\'s σ, against held'],
  ['eLtvN', 'shipL', '3.6e speed-following (c) with this round\'s σ, against speed-following'],
  ['firL', 'shipH', 'the FIR against held'],
];
for (const [script, label] of STANCE_SCRIPTS) {
  const fit = JSON.parse(readFileSync(join(fitDir, `fit-${label}.json`), 'utf8'));
  const reg = JSON.parse(readFileSync(join(regDir, `fit-${label}.json`), 'utf8'));
  const ltv = JSON.parse(readFileSync(join(ltvDir, `fit-${label}.json`), 'utf8'));
  const edges = EDGES[label];
  if (JSON.stringify(fit.edges) !== JSON.stringify(edges) || JSON.stringify(reg.edges) !== JSON.stringify(edges)) throw new Error('the bins disagree');
  const openAll = all.filter((s: FitSet) => s.script === script && s.mode === 'open' && s.set.pass60);
  const sets = openAll.filter((s) => s.v >= SPEED_FLOOR);
  const rows = sets.map((s) => {
    const b = binOf(s.v, edges);
    const bin = fit.bins[b];
    const sig = bin.sigma as number[][];
    const sigE = reg.bins[b].sigma as number[][];
    const mR3: Mult = bin.R3.mult;
    const r: Any = { id: s.id, base: s.base, at: s.at, v: s.v, bin: b, channel: s.channel };
    const GsL = respL(s, {}), GsH = respH(s, {});
    r.shipL = predErr(s, GsL, sig); r.shipH = predErr(s, GsH, sig);
    r.R1 = predErr(s, respL(s, bin.R1.mult), sig);
    r.R2 = predErr(s, respL(s, bin.R2.mult), sig);
    r.R3 = predErr(s, bin.R3.identicalToR1 ? respL(s, mR3) : respL14(s, mR3), sig);
    r.firL = predErr(s, (m) => bin.fir[s.channel][m], sig);
    const Greg = respH(s, reg.bins[b].nested.c.mult), Gltv = ltvResp(s, ltv.bins[b].nested.c.mult);
    r.shipHE = predErr(s, GsH, sigE); r.shipLE = predErr(s, GsL, sigE);
    r.eReg = predErr(s, Greg, sigE); r.eLtv = predErr(s, Gltv, sigE);
    r.eRegN = predErr(s, Greg, sig); r.eLtvN = predErr(s, Gltv, sig);
    return r;
  });
  const st: Any = { sets: rows.length, slow: openAll.length - sets.length, ankle: rows.filter((r) => r.channel === 0).length, rule: {}, beside: {} };
  L.push(`## ${label}: ${rows.length} held-out open sets (${st.ankle} ankle; ${st.slow} below ${SPEED_FLOOR} m/s excluded); bins ${JSON.stringify(edges)}, ${[0, 1, 2].map((b) => rows.filter((r) => r.bin === b).length).join(' / ')} sets`, '');
  L.push(`Median e: shipped following the speed ${fmt(median(rows.map((r) => r.shipL)))}, held at the kick tick ${fmt(median(rows.map((r) => r.shipH)))} (this round's σ); with 3.6e's σ ${fmt(median(rows.map((r) => r.shipLE)))} / ${fmt(median(rows.map((r) => r.shipHE)))}.`, '');
  L.push('| model | against | median e | median ratio | its 5–95 % (sets resampled by ride and kick) | 25–75 % of the ratios | sets better | passes the bar (≥ 75 % and ≤ 0.5) |');
  L.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
  const line = (key: string, ref: string, name: string, into: Any) => {
    const ratio = rows.map((r) => r[key] / r[ref]);
    const better = rows.filter((r) => r[key] < r[ref]).length;
    const med = median(ratio);
    const ci = bootMedian(rows, key, ref);
    const passes = better >= 0.75 * rows.length && med <= 0.5;
    into[`${key}|${ref}`] = { key, ref, medianE: median(rows.map((r) => r[key])), medianRatio: med, ci, iqr: [quantile(ratio, 0.25), quantile(ratio, 0.75)], better, of: rows.length, passes, perBin: [0, 1, 2].map((b) => { const rb = rows.filter((r) => r.bin === b); return { n: rb.length, medianRatio: median(rb.map((r) => r[key] / r[ref])), better: rb.filter((r) => r[key] < r[ref]).length }; }) };
    L.push(`| ${name} | ${ref} | ${fmt(median(rows.map((r) => r[key])))} | **${fmt(med)}** | [${fmt(ci[0])}, ${fmt(ci[1])}] | [${fmt(quantile(ratio, 0.25))}, ${fmt(quantile(ratio, 0.75))}] | ${better} of ${rows.length} | ${passes ? '**yes**' : 'no'} |`);
  };
  for (const [k, ref, name] of MODELS) line(k, ref, name, st.rule);
  L.push('', 'Beside (decide nothing):', '');
  L.push('| model | against | median e | median ratio | 5–95 % | 25–75 % | sets better | ≥ 75 % and ≤ 0.5 |');
  L.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const [k, ref, name] of BESIDE) line(k, ref, name, st.beside);
  L.push('', '| bin | sets | median ratio R1 / R2 / R3 / FIR (against speed-following) | 3.6e registered (c) / speed-following (c), each by its rule | sets better R1 / R2 |', '| --- | --- | --- | --- | --- |');
  for (let b = 0; b < 3; b += 1) {
    const rb = rows.filter((r) => r.bin === b);
    const m = (k: string, ref: string) => fmt(median(rb.map((r) => r[k] / r[ref])));
    L.push(`| ${binName(edges, b)} | ${rb.length} | ${m('R1', 'shipL')} / ${m('R2', 'shipL')} / ${m('R3', 'shipL')} / ${m('firL', 'shipL')} | ${m('eReg', 'shipHE')} / ${m('eLtv', 'shipLE')} | ${rb.filter((r) => r.R1 < r.shipL).length} / ${rb.filter((r) => r.R2 < r.shipL).length} |`);
  }
  L.push('');
  st.rows = rows;
  summary.stances[label] = st;
}
const comp = summary.stances.Compress.rule;
const pics = ['R1', 'R2', 'R3'];
summary.passing = pics.filter((k) => comp[`${k}|shipL`].passes);
summary.best = pics.reduce((x, y) => (comp[`${y}|shipL`].medianRatio < comp[`${x}|shipL`].medianRatio ? y : x));
L.push(`**The bar (Compress decides):** ${summary.passing.length ? `${summary.passing.join(', ')} pass${summary.passing.length === 1 ? 'es' : ''}` : `no picture passes; the best is ${summary.best} (Compress median ratio ${fmt(comp[`${summary.best}|shipL`].medianRatio)}), carried to the design check labelled as not passing`}.`, '');
writeFileSync(join(outDir, 'heldout.md'), L.join('\n') + '\n');
writeFileSync(join(outDir, 'heldout.json'), JSON.stringify(summary));
console.log(L.join('\n'));
