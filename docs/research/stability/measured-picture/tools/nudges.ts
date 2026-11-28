/**
 * 3.6m Part 1 item 5 (README §0.7): the turn nudges' reader. Each picture's open-loop prediction error on the open
 * twin sets, by 3.6e's `predErr` over the window m = 1 … W (W = 60 cut where a ride falls), at the kick tick's own speed,
 * depth and rail; per stance and kick time. With `--control` it reads 3.6e's straight held-out runs with W = 60 on the
 * sets passing `pass60`, which must give 3.6e's `heldout-q2.md` medians.
 *
 *   node <s>/nudges.mjs <runs dir> <fits dir (board-fit/results)> <out prefix> [--control]
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LIN_ROWS, OUT, PRE, median } from '../../response/responseLib';
import { SPEED_FLOOR, binOf, disc, fitSets, loadRuns, ltvResp, openResp, predErr, type FitSet } from '../../board-fit/fitLib';
import type { Any } from './m';

const args = process.argv.slice(2);
const [dir, fits, out] = args;
const CONTROL = args.includes('--control');
const FIT_OF: Record<string, [string, string]> = { compress: ['Compress', 'fit/fit-Compress.json'], crouch: ['tuck', 'fit-ltv/fit-tuck.json'], none: ['tall', 'fit/fit-tall.json'] };
const fitJson: Record<string, Any> = {};
for (const [k, [, file]] of Object.entries(FIT_OF)) fitJson[k] = JSON.parse(readFileSync(join(fits, file), 'utf8'));
const files = readdirSync(dir).filter((x) => x.endsWith('.jsonl')).sort().map((x) => join(dir, x));
const opened = new Date().toISOString();
const runs = loadRuns(files, false);
const { all } = fitSets(runs);
const f = (x: number, n = 3) => (Number.isFinite(x) ? x.toFixed(n) : '—');

/** The window W (README §0.7): 60 cut where any of the set's three rows' base or twin falls. */
function windowOf(s: FitSet): number {
  const rows = [s.set.rows.p, s.set.rows.m, s.set.rows.p2].filter(Boolean) as Any[];
  let w = 60;
  for (const r of rows) w = Math.min(w, Math.min(r.lastA, r.lastT) - r.frame);
  return w;
}
/** 3.6d's linearity (e_sym, e₂) over m = 1 … w, on the rows' differences. */
function linearity(s: FitSet, w: number): { sym: number; two: number } {
  const { p, m, p2 } = s.set.rows as Any;
  const at = (r: Any, k: number, o: number) => { const v = r.d?.[OUT[o]]?.[k + PRE]; return v === null || v === undefined ? Number.NaN : v; };
  let ss = 0, dd = 0, tt = 0;
  for (let k = 1; k <= w; k += 1) for (const o of LIN_ROWS) {
    const a = at(p, k, o), b = at(m, k, o), c = at(p2, k, o);
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) return { sym: Infinity, two: Infinity };
    ss += (a + b) ** 2; dd += (a - b) ** 2; tt += (c - (a - b)) ** 2;
  }
  return dd > 0 ? { sym: Math.sqrt(ss / dd), two: Math.sqrt(tt / dd) } : { sym: Infinity, two: Infinity };
}
/** 3.6e's `predErr` over m = 1 … w. */
function predErrW(s: FitSet, G: Float64Array[], sig: number[][], w: number): number {
  let num = 0, den = 0;
  const sg = sig[s.channel];
  for (let k = 1; k <= w; k += 1) for (let o = 0; o < 8; o += 1) { num += ((G[k][o] - s.x[k][o]) / sg[o]) ** 2; den += (s.x[k][o] / sg[o]) ** 2; }
  return Math.sqrt(num / den);
}
const rows: Any[] = [];
let skipped = { slow: 0, checks: 0, short: 0, lin: 0 };
// Added after the first read (a breakdown, the registered read unchanged): which of 3.6d's checks each open set misses.
const why: Record<string, Record<string, number>> = {};
for (const s of all) {
  if (s.mode !== 'open') continue;
  const [stance, dirn] = s.script.split(':');
  const fj = fitJson[stance];
  if (!fj) continue;
  { const c = s.set.checks; const k = `${FIT_OF[stance][0]} ${s.at.toFixed(1)}`; const b = (why[k] ??= { sets: 0, slow: 0, incomplete: 0, pre: 0, held: 0, mask: 0, maskOnly: 0 }); b.sets += 1;
    if (s.v < SPEED_FLOOR) b.slow += 1; else if (!c.complete) b.incomplete += 1; else { if (!c.pre) b.pre += 1; if (!c.held) b.held += 1; if (!c.mask) b.mask += 1; if (c.pre && c.held && !c.mask) b.maskOnly += 1;
      if (!c.mask) { let m = 0; for (const r of [s.set.rows.p, s.set.rows.m, s.set.rows.p2] as Any[]) m |= (r?.maskA ?? 0) | (r?.maskT ?? 0); for (let bit = 0; bit < 7; bit += 1) if (m & (1 << bit)) b[`bit${1 << bit}`] = (b[`bit${1 << bit}`] ?? 0) + 1; } } }
  if (s.v < SPEED_FLOOR) { skipped.slow += 1; continue; }
  let w = 60;
  if (CONTROL) { if (!s.set.pass60) { skipped.checks += 1; continue; } }
  else {
    const c = s.set.checks;
    if (!c.complete || !c.pre || !c.held || !c.mask) { skipped.checks += 1; continue; }
    w = windowOf(s);
    if (w < 15) { skipped.short += 1; continue; }
    const lin = linearity(s, w);
    if (!(lin.sym <= 0.05 && lin.two <= 0.10)) { skipped.lin += 1; continue; }
  }
  const b = binOf(s.v, fj.edges);
  const bin = fj.bins[b];
  const sig = bin.sigma as number[][];
  const mult = bin.nested.c.mult;
  const Gt = openResp(disc(s.v, s.depth, s.rail, {}), s.channel), Gf = openResp(disc(s.v, s.depth, s.rail, mult), s.channel);
  const r: Any = { id: s.id, stance: FIT_OF[stance][0], dir: dirn, at: s.at, channel: s.channel === 0 ? 'ankle' : 'twist', v: s.v, depth: s.depth, railDeg: (s.rail * 180) / Math.PI, bin: b, w };
  r.today = CONTROL ? predErr(s, Gt, sig) : predErrW(s, Gt, sig, w);
  r.fit = CONTROL ? predErr(s, Gf, sig) : predErrW(s, Gf, sig, w);
  if (stance === 'crouch') {
    const Lt = ltvResp(s, {}), Lf = ltvResp(s, mult);
    r.todayL = CONTROL ? predErr(s, Lt, sig) : predErrW(s, Lt, sig, w);
    r.fitL = CONTROL ? predErr(s, Lf, sig) : predErrW(s, Lf, sig, w);
  }
  rows.push(r);
}
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
say(`# 3.6m: the ${CONTROL ? 'straight held-out control' : 'turn nudges'} (${files.map((x) => x.split('/').pop()).join(', ')}; opened ${opened})`);
say('');
say(`*Open twin sets at ≥ ${SPEED_FLOOR} m/s; ${CONTROL ? 'W = 60 on sets passing `pass60`' : 'the window W = 60 ticks cut where a ride falls (W ≥ 15), 3.6d\'s checks and linearity over W'}; e = 3.6e's \`predErr\` (the eight mechanical states, each scaled by the chosen fit's frozen σ of the bin) over m = 1 … W; each picture at the kick tick's own speed, depth and rail, held there; "today's" every multiplier 1, "fitted" the chosen fit's set (c) of the kick speed's bin. Skipped: ${JSON.stringify(skipped)}.*`);
say('');
const block = (sel: Any[], label: string) => {
  const ratio = sel.map((r) => r.fit / r.today);
  const better = sel.filter((r) => r.fit < r.today).length;
  const lt = sel.filter((r) => r.todayL !== undefined);
  const ltv = lt.length ? `${f(median(lt.map((r) => r.fitL / r.todayL)))} (${lt.filter((r) => r.fitL < r.todayL).length} of ${lt.length})` : '';
  return `| ${label} | ${sel.length} | ${f(median(sel.map((r) => r.today)))} | ${f(median(sel.map((r) => r.fit)))} | ${f(median(ratio))} | ${better} of ${sel.length} | ${sel.length ? f(median(sel.map((r) => r.w)), 0) : ''} | ${sel.length ? `${f(median(sel.map((r) => r.railDeg)), 1)}°` : ''} | ${ltv} |`;
};
const HEAD = '| stance, kick | sets | median e, today\'s | median e, fitted | median e_fit / e_today | fitted better | median W, ticks | median rail at the kick | the tuck, both following the speed: median ratio (better) |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |';
const TIMES: [number, string][] = [[1.0, 'entry 1.0 s'], [1.5, 'middle 1.5 s'], [2.0, 'release 2.0 s'], [2.5, 'after 2.5 s']];
const summary: Any = { opened, skipped, stances: {} };
for (const st of ['Compress', 'tuck', 'tall']) {
  const mine = rows.filter((r) => r.stance === st);
  say(`## ${st}`);
  say('');
  say(HEAD);
  say(block(mine, 'all kicks'));
  for (const [t, name] of TIMES) say(block(mine.filter((r) => r.at === t), name));
  for (const ch of ['ankle', 'twist']) say(block(mine.filter((r) => r.channel === ch), `all, ${ch}`));
  if (!CONTROL) for (const d of ['left', 'right']) say(block(mine.filter((r) => r.dir === d), `all, ${d}`));
  say('');
  summary.stances[st] = {
    n: mine.length, ratio: median(mine.map((r) => r.fit / r.today)),
    byTime: Object.fromEntries(TIMES.map(([t]) => { const s = mine.filter((r) => r.at === t); return [t, { n: s.length, ratio: median(s.map((r) => r.fit / r.today)), better: s.filter((r) => r.fit < r.today).length }]; })),
    ltv: mine.some((r) => r.todayL !== undefined) ? median(mine.map((r) => r.fitL / r.todayL)) : null,
  };
}
summary.rows = rows;
summary.why = why;
say('## Which of 3.6d\'s checks the open sets miss (a breakdown added after the first read; the registered read above is unchanged)');
say('');
say('| stance, kick time | open sets | below 4 m/s | incomplete | pre (before the kick) | held δ | mask (a clamp met on a substep) | mask alone | the clamps met (sets): 1 rest at the room, 2 past the hip\'s share, 4 the rotor at its torque, 8 the rotor at its range, 16 the twist past its range, 32 the controller\'s clamp, 64 the kicked twist past the limit |');
say('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const [k, b] of Object.entries(why).sort()) say(`| ${k} s | ${b.sets} | ${b.slow} | ${b.incomplete} | ${b.pre} | ${b.held} | ${b.mask} | ${b.maskOnly} | ${[1, 2, 4, 8, 16, 32, 64].filter((x) => b[`bit${x}`]).map((x) => `${x}: ${b[`bit${x}`]}`).join(', ')} |`);
say('');
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(summary));
