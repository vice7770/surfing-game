/**
 * 3.6q Part 2, the held-out reader (README §0.8). It writes the time it first opens the held-out files before it reads
 * a byte, then, per readable set of fresh Big seeds 8–9 at the chosen scale and window: e (3.6e's `predErr` over the
 * eight states and the set's own window, σ the set's fitting group's frozen σ) for the rail picture Q, R1 (its rail-0
 * multipliers at every rail) and today's picture (every multiplier 1), each following the speed and the rail of the
 * base's ticks. On the rail (rail at the kick ≥ 8°) and off it; per stance, kick time and script; the median ratio with
 * its 5–95 % over 2000 resamples of the sets by (base ride, kick time), the 25–75 % of the ratios and the sets better.
 * The bar (Compress decides): on the rail, median e_Q / e_today ≤ 0.7 and Q better on ≥ 75 % of the sets.
 *
 *   node <s>/heldout.mjs <scale> <W> <rail fit dir> <3.6n R1 fit dir> <held-out dir> <out dir>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Mult } from '../../board-fit/fitLib';
import { errOf, median, multAtRail, quantile, respR } from './railLib';
import { filesOf, readSets, type RSetB } from './sets';

const [scaleS, WS, fitDir, r1Dir, heldDir, outDir] = process.argv.slice(2);
const scale = Number(scaleS), W = Number(WS);
const opened = new Date().toISOString();
writeFileSync(join(outDir, 'heldout-opened.txt'), `${opened} the held-out files first opened by heldout.mjs (scale ${scale}, W ${W})\n`);
const files = filesOf(heldDir, /^big_s[89]_.*\.jsonl$/);
const { sets, counts } = readSets(files, scale, W);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const FIT: Record<string, Any> = {};
for (const l of ['Compress', 'tuck', 'tall']) FIT[l] = JSON.parse(readFileSync(join(fitDir, `fit-${l}.json`), 'utf8'));
const R1J: Record<string, Any> = {};
for (const l of ['Compress', 'tuck', 'tall']) R1J[l] = JSON.parse(readFileSync(join(r1Dir, `fit-${l}.json`), 'utf8'));
/** The set's group: its m0, its m12 and its frozen σ (a stance not fitted: m12 = m0 and 3.6n's frozen σ of the bin). */
function groupOf(s: RSetB): { m0: Mult; m12: Mult; sig: number[][]; fitted: boolean } {
  const j = FIT[s.stance];
  const m0 = j.m0[s.bin] as Mult;
  const g = (j.groups as Any[]).find((x) => x.bins.includes(s.bin));
  if (!g) return { m0, m12: m0, sig: R1J[s.stance].bins[s.bin].sigma, fitted: false };
  return { m0, m12: { ...m0, ...g.fit.m12 }, sig: g.sigma, fitted: true };
}
const rows: Any[] = sets.map((s) => {
  const g = groupOf(s);
  const eQ = errOf(s, respR(s, (r) => multAtRail(g.m0, g.m12, r), s.w), g.sig);
  const eR = errOf(s, respR(s, () => g.m0, s.w), g.sig);
  const eT = errOf(s, respR(s, () => ({}), s.w), g.sig);
  return { id: s.id, base: s.base, stance: s.stance, seed: s.seed, script: s.script, dir: s.dir, channel: s.channel, at: s.at, v: s.v, railDeg: s.railDeg, rail: !s.rail0, bin: s.bin, w: s.w, fitted: g.fitted, eQ, eR, eT };
});
const f3 = (x: number) => (Number.isFinite(x) ? x.toFixed(3) : '—');
function boot(sel: Any[], key: (r: Any) => number, n = 2000, seed = 36): [number, number] {
  const byC = new Map<string, number[]>();
  for (const r of sel) { const k = `${r.base}|${r.at}`; const a = byC.get(k) ?? []; a.push(key(r)); byC.set(k, a); }
  const cl = [...byC.values()];
  if (!cl.length) return [Number.NaN, Number.NaN];
  let st = seed >>> 0;
  const rnd = () => { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; };
  const meds: number[] = [];
  for (let b = 0; b < n; b += 1) { const xs: number[] = []; for (let k = 0; k < cl.length; k += 1) xs.push(...cl[Math.floor(rnd() * cl.length)]); meds.push(median(xs)); }
  return [quantile(meds, 0.05), quantile(meds, 0.95)];
}
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const line = (sel: Any[], label: string) => {
  if (!sel.length) return `| ${label} | 0 | | | | | | |`;
  const q = sel.map((r) => r.eQ / r.eT), r1 = sel.map((r) => r.eR / r.eT), qr = sel.map((r) => r.eQ / r.eR);
  const [lo, hi] = boot(sel, (r) => r.eQ / r.eT);
  return `| ${label} | ${sel.length} | ${f3(median(sel.map((r) => r.eT)))} | **${f3(median(q))}** [${f3(lo)}, ${f3(hi)}] (IQR ${f3(quantile(q, 0.25))}–${f3(quantile(q, 0.75))}) | ${sel.filter((r) => r.eQ < r.eT).length} of ${sel.length} | ${f3(median(r1))} (${sel.filter((r) => r.eR < r.eT).length} better) | ${f3(median(qr))} (${sel.filter((r) => r.eQ < r.eR).length} better) | ${f3(median(sel.map((r) => r.railDeg)))}° |`;
};
say(`# 3.6q held-out read: fresh Big seeds 8–9 (${files.map((x) => x.split('/').pop()).join(', ')}; first opened ${opened})`);
say('');
say(`*δ scale ${scale}, W ${W}; readable sets by 3.6d's checks on the window; e over the eight mechanical states and each set's own window (m = 1 … W_s), σ the fitting group's frozen σ; every picture following the base's speed and rail tick by tick; "today's" every multiplier 1. The sets' reasons: ${JSON.stringify(counts)}.*`);
say('');
const HEAD = '| sets | n | median e, today\'s | median e_Q / e_today [5–95 %] | Q better | R1 / today\'s (R1 better) | Q / R1 (Q better) | median rail at the kick |\n| --- | --- | --- | --- | --- | --- | --- | --- |';
const verdict: Record<string, Any> = {};
for (const st of ['Compress', 'tuck', 'tall']) {
  const mine = rows.filter((r) => r.stance === st);
  const on = mine.filter((r) => r.rail), off = mine.filter((r) => !r.rail);
  say(`## ${st}`);
  say('');
  say(HEAD);
  say(line(on, '**on the rail, all**'));
  for (const t of [1.0, 1.5, 2.0, 2.5]) say(line(on.filter((r) => r.at === t), `on the rail, kick ${t.toFixed(1)} s`));
  say(line(on.filter((r) => r.dir !== 'long'), 'on the rail, the turn (left, right)'));
  say(line(on.filter((r) => r.dir === 'long'), 'on the rail, the held turn'));
  say(line(on.filter((r) => r.channel === 0), 'on the rail, ankle'));
  say(line(on.filter((r) => r.channel === 1), 'on the rail, twist'));
  for (const b of [0, 1, 2]) say(line(on.filter((r) => r.bin === b), `on the rail, bin ${b}`));
  say(line(off, '**off the rail, all**'));
  for (const t of [1.0, 1.5, 2.0, 2.5]) say(line(off.filter((r) => r.at === t), `off the rail, kick ${t.toFixed(1)} s`));
  say('');
  const q = on.map((r) => r.eQ / r.eT);
  const med = median(q), better = on.filter((r) => r.eQ < r.eT).length;
  const pass = on.length > 0 && med <= 0.7 && better >= 0.75 * on.length;
  verdict[st] = { n: on.length, median: med, better, pass, ci: boot(on, (r) => r.eQ / r.eT), r1: median(on.map((r) => r.eR / r.eT)), off: { n: off.length, median: median(off.map((r) => r.eQ / r.eT)) } };
  say(`**The bar, ${st}:** on the rail median e_Q / e_today ${f3(med)} (≤ 0.7) and better on ${better} of ${on.length} (≥ 75 %): **${pass ? 'passes' : 'fails'}**${st === 'Compress' ? ' — Compress decides' : ' (reported)'}.`);
  say('');
}
writeFileSync(join(outDir, 'heldout.md'), L.join('\n') + '\n');
writeFileSync(join(outDir, 'heldout.json'), JSON.stringify({ opened, scale, W, counts, verdict, rows }));
