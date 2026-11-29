/**
 * 3.6q Part 1, the pilot (README §0.3): which kick size and read window make the open twins readable on the rail.
 * Reads only counts. Per setting (δ scale s ∈ {1, ½, ¼} × window W ∈ {60, 30, 20} ticks), per stance, script and kick
 * time: the open sets at ≥ 4 m/s whose base stood at the kick tick, the rail sets among them (the schedule's rail at the
 * kick tick ≥ 8°), and how many are readable by 3.6d's checks with the mask and the linearity read on the window only.
 * Also the clamp bits each unreadable set meets, and whether the base sits at that clamp on the kick frame.
 * With `--identity <3.6m nudge dir>` it first checks the probe at scale 1 against 3.6m's rows (README §0.2).
 *
 *   node <s>/pilot.mjs <pilot runs dir> <out prefix> [--identity <36m nudge dir>]
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LIN_ROWS, OUT, PRE, group, type KickRow, type KBaseRow } from '../../response/responseLib';
import { ARGS_PRE, SPEED_FLOOR } from '../../board-fit/fitLib';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
export const SCALES = [1, 0.5, 0.25];
export const WINDOWS = [60, 30, 20];
/** The pre-registered cost order (README §0.3): smaller kicks before shorter windows. */
export const ORDER: [number, number][] = [[1, 60], [0.5, 60], [0.25, 60], [1, 30], [0.5, 30], [0.25, 30], [1, 20], [0.5, 20], [0.25, 20]];
export const RAIL_MIN = (8 * Math.PI) / 180;
export const W_MIN = 15;
const STANCE: Record<string, string> = { compress: 'Compress', crouch: 'tuck', none: 'tall' };

export function load(files: string[]): { kicks: Any[]; kbases: KBaseRow[]; f: Map<string, string[]> } {
  const kicks: Any[] = [], kbases: KBaseRow[] = [];
  const f = new Map<string, string[]>();
  for (const file of files) for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.startsWith('{"kind":"kick"')) { const r = JSON.parse(line); delete r.e; kicks.push(r); }
    else if (line.startsWith('{"kind":"kbase"')) kbases.push(JSON.parse(line));
    else if (line.startsWith('{"kind":"f"')) { const sc = JSON.parse(line).script; const a = f.get(sc) ?? []; a.push(line); f.set(sc, a); }
  }
  return { kicks, kbases, f };
}

export interface Verdict { readable: boolean; why: string; w: number; bits: number; baseBits: number; baseAtKick: number; twinOnly: number; lin?: { sym: number; two: number } }
/** 3.6d's checks with the mask and the linearity on frames kf … kf + W_eff only (W_eff = W cut where a ride falls). */
export function verdict(s: Any, W: number): Verdict {
  const c = s.checks;
  const rows = [s.rows.p, s.rows.m, s.rows.p2].filter(Boolean) as Any[];
  const v: Verdict = { readable: false, why: '', w: 0, bits: 0, baseBits: 0, baseAtKick: 0, twinOnly: 0 };
  if (!c.complete) { v.why = 'incomplete'; return v; }
  if (!c.pre) { v.why = 'pre'; return v; }
  if (!c.held) { v.why = 'held'; return v; }
  let w = W;
  for (const r of rows) w = Math.min(w, Math.min(r.lastA, r.lastT) - r.frame);
  v.w = w;
  if (w < W_MIN) { v.why = 'short'; return v; }
  let missing = false;
  for (const r of rows) for (let k = PRE; k <= PRE + w; k += 1) {
    const a = r.mAf?.[k], t = r.mTf?.[k];
    if (a === null || a === undefined || t === null || t === undefined) { missing = true; continue; }
    v.bits |= a | t; v.baseBits |= a; v.twinOnly |= t & ~a;
  }
  v.twinOnly &= ~v.baseBits;
  v.baseAtKick = (rows[0].mAf?.[PRE] ?? 0) as number;
  if (missing) { v.why = 'missing'; return v; }
  if (v.bits) { v.why = 'mask'; return v; }
  const at = (r: Any, k: number, o: number) => { const x = r.d?.[OUT[o]]?.[k + PRE]; return x === null || x === undefined ? Number.NaN : x; };
  let ss = 0, dd = 0, tt = 0, bad = false;
  const [p, m, p2] = [s.rows.p, s.rows.m, s.rows.p2];
  for (let k = 1; k <= w && !bad; k += 1) for (const o of LIN_ROWS) {
    const a = at(p, k, o), b = at(m, k, o), cc = at(p2, k, o);
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(cc)) { bad = true; break; }
    ss += (a + b) ** 2; dd += (a - b) ** 2; tt += (cc - (a - b)) ** 2;
  }
  v.lin = bad || !(dd > 0) ? { sym: Infinity, two: Infinity } : { sym: Math.sqrt(ss / dd), two: Math.sqrt(tt / dd) };
  if (!(v.lin.sym <= 0.05 && v.lin.two <= 0.10)) { v.why = 'linearity'; return v; }
  v.readable = true; v.why = 'readable';
  return v;
}
/** The open sets of one δ scale with their kick-tick arguments. */
export function setsAt(kicks: Any[], kbases: KBaseRow[], scale: number): Any[] {
  const rows = kicks.filter((r) => r.mode === 'open' && (r.channel === 'none' || r.scale === scale)) as KickRow[];
  const g = group(rows, kbases);
  const out: Any[] = [];
  for (const s of g.sets) {
    const kb = g.kbase.get(`${s.base}|${s.at}`);
    if (!kb) continue;
    const v = kb.args.speed[ARGS_PRE] as number, rail = kb.args.rail[ARGS_PRE] as number, depth = kb.args.depth[ARGS_PRE] as number;
    out.push({ ...s, kb, v, rail, depth, stance: STANCE[s.script.split(':')[0]], dir: s.script.split(':')[1] });
  }
  return out;
}

const main = () => {
  const args = process.argv.slice(2);
  const [dir, out] = args;
  const idDir = args.includes('--identity') ? args[args.indexOf('--identity') + 1] : undefined;
  const files = readdirSync(dir).filter((x: Any) => /^big_s1_.*\.jsonl$/.test(x)).sort().map((x: Any) => join(dir, x));
  const L: string[] = [];
  const say = (s = '') => { L.push(s); console.log(s); };
  const opened = new Date().toISOString();
  const data = load(files);
  const summaryId: Any = {};
  say(`# 3.6q pilot (${files.map((x: Any) => x.split('/').pop()).join(', ')}; opened ${opened})`);
  say('');
  if (idDir) {
    // The identity (README §0.2): the base's f rows and the scale-1 open kick rows against 3.6m's seed-1 rows.
    say('## The probe at scale 1 against 3.6m\'s rows (Big seed 1, `<stance>:left|right`)');
    say('');
    const ref = load(readdirSync(idDir).filter((x: Any) => /^big_s1_.*\.jsonl$/.test(x)).sort().map((x: Any) => join(idDir, x)));
    let fSame = 0, fDiff = 0, kSame = 0, kDiff = 0, kMissing = 0;
    for (const [sc, lines] of ref.f) { const mine = data.f.get(sc) ?? []; for (let i = 0; i < lines.length; i += 1) { if (mine[i] === lines[i]) fSame += 1; else fDiff += 1; } }
    const key = (r: Any) => `${r.wave}|${r.script}|${r.channel}|${r.at}|${r.size}`;
    const mine = new Map(data.kicks.filter((r) => r.mode === 'open' && (r.scale === 1 || r.channel === 'none')).map((r) => [key(r), r]));
    const FIELDS = ['delta', 'kicked', 'kickTick', 'lost', 'ticksA', 'ticksT', 'frameMismatch', 'maxDiff', 'preMax', 'preTicks', 'lastA', 'lastT', 'heldDiff', 'maskA', 'maskT', 'argMax', 'd'];
    for (const r of ref.kicks.filter((x: Any) => x.mode === 'open')) {
      const m = mine.get(key(r));
      if (!m) { kMissing += 1; continue; }
      if (FIELDS.every((k) => JSON.stringify(m[k]) === JSON.stringify(r[k]))) kSame += 1; else kDiff += 1;
    }
    summaryId.identity = { fSame, fDiff, kSame, kDiff, kMissing, pass: fSame > 0 && fDiff === 0 && kSame > 0 && kDiff === 0 && kMissing === 0 };
    say(`- base f rows identical: ${fSame}, differing: ${fDiff}`);
    say(`- open kick rows (fields ${FIELDS.join(', ')}) identical: ${kSame}, differing: ${kDiff}, missing here: ${kMissing}`);
    say('');
  }
  const summary: Any = { opened, settings: {}, ...summaryId };
  const table: Any[] = [];
  for (const sc of SCALES) {
    const sets = setsAt(data.kicks, data.kbases, sc).filter((s) => s.v >= SPEED_FLOOR);
    for (const W of WINDOWS) {
      const vs = sets.map((s) => ({ s, v: verdict(s, W) }));
      table.push({ sc, W, vs });
    }
  }
  const frac = (xs: Any[]) => `${xs.filter((x: Any) => x.v.readable).length} / ${xs.length} (${xs.length ? ((100 * xs.filter((x: Any) => x.v.readable).length) / xs.length).toFixed(0) : '—'} %)`;
  const isRail = (x: Any) => x.s.rail >= RAIL_MIN;
  const turn = (x: Any) => x.s.dir === 'left' || x.s.dir === 'right';
  say('## The readable fraction of the rail sets (rail at the kick ≥ 8°, ≥ 4 m/s), per setting');
  say('');
  say('| δ scale, W | all rail sets | Compress | tuck | tall | the turn (left, right) | the held turn (long) | off the rail (beside) |');
  say('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const { sc, W, vs } of table) {
    const r = vs.filter(isRail);
    say(`| ${sc}, ${W} | ${frac(r)} | ${frac(r.filter((x: Any) => x.s.stance === 'Compress'))} | ${frac(r.filter((x: Any) => x.s.stance === 'tuck'))} | ${frac(r.filter((x: Any) => x.s.stance === 'tall'))} | ${frac(r.filter(turn))} | ${frac(r.filter((x: Any) => !turn(x)))} | ${frac(vs.filter((x: Any) => !isRail(x)))} |`);
    summary.settings[`${sc}|${W}`] = { n: r.length, readable: r.filter((x: Any) => x.v.readable).length };
  }
  say('');
  say('## Per stance, script and kick time (rail sets readable / rail sets; all sets at ≥ 4 m/s in brackets)');
  say('');
  for (const st of ['Compress', 'tuck', 'tall']) {
    say(`### ${st}`);
    say('');
    say('| δ scale, W | turn 1.0 | turn 1.5 | turn 2.0 | turn 2.5 | held 1.0 | held 1.5 | held 2.0 | held 2.5 |');
    say('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const { sc, W, vs } of table) {
      const cells: string[] = [];
      for (const tn of [true, false]) for (const at of [1.0, 1.5, 2.0, 2.5]) {
        const sel = vs.filter((x: Any) => x.s.stance === st && turn(x) === tn && x.s.at === at);
        const r = sel.filter(isRail);
        cells.push(`${r.filter((x: Any) => x.v.readable).length}/${r.length} [${sel.filter((x: Any) => x.v.readable).length}/${sel.length}]`);
      }
      say(`| ${sc}, ${W} | ${cells.join(' | ')} |`);
    }
    say('');
  }
  say('## Why the rail sets are not read, and the clamps met (each setting)');
  say('');
  say('| δ scale, W | sets | incomplete | pre | held | short (W_eff < 15) | missing frame | mask | linearity | readable |');
  say('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const { sc, W, vs } of table) {
    const r = vs.filter(isRail);
    const n = (w: string) => r.filter((x: Any) => x.v.why === w).length;
    say(`| ${sc}, ${W} | ${r.length} | ${n('incomplete')} | ${n('pre')} | ${n('held')} | ${n('short')} | ${n('missing')} | ${n('mask')} | ${n('linearity')} | ${n('readable')} |`);
  }
  say('');
  say('Clamp bits: 1 the rest at the room, 2 past the hip\'s share, 4 the rotor at its torque, 8 the rotor at its range, 16 the twist past its range, 32 the controller\'s clamp, 64 the kicked twist past the limit. Per bit, over the rail sets that fail on the mask: sets meeting it / of those, the base meets it in the window / the base at it on the kick frame / only a twin meets it.');
  say('');
  say('| δ scale, W | stance | 1 | 2 | 4 | 8 | 16 | 32 | 64 |');
  say('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const { sc, W, vs } of table) for (const st of ['Compress', 'tuck', 'tall']) {
    const r = vs.filter((x: Any) => isRail(x) && x.s.stance === st && x.v.why === 'mask');
    const cells = [1, 2, 4, 8, 16, 32, 64].map((b) => { const m = r.filter((x: Any) => x.v.bits & b); return `${m.length} / ${m.filter((x: Any) => x.v.baseBits & b).length} / ${m.filter((x: Any) => x.v.baseAtKick & b).length} / ${m.filter((x: Any) => x.v.twinOnly & b).length}`; });
    say(`| ${sc}, ${W} | ${st} | ${cells.join(' | ')} |`);
  }
  say('');
  // The rule (README §0.3).
  const fr = (k: string) => { const x = summary.settings[k]; return x.n ? x.readable / x.n : 0; };
  let chosen: [number, number] | undefined = ORDER.find(([sc, W]) => fr(`${sc}|${W}`) >= 0.4);
  let label = 'at least 40 %';
  if (!chosen) {
    const best = Math.max(...ORDER.map(([sc, W]) => fr(`${sc}|${W}`)));
    if (best >= 0.2) { chosen = ORDER.find(([sc, W]) => fr(`${sc}|${W}`) === best); label = 'below the 40 % line (the highest fraction, at least 20 %)'; }
    else label = 'none reaches 20 %: stop';
  }
  summary.chosen = chosen ?? null; summary.label = label;
  say(`## The rule: ${chosen ? `δ scale ${chosen[0]}, W = ${chosen[1]} — ${label} (${(100 * fr(`${chosen[0]}|${chosen[1]}`)).toFixed(1)} %)` : label}`);
  say('');
  writeFileSync(`${out}.md`, L.join('\n') + '\n');
  writeFileSync(`${out}.json`, JSON.stringify({ ...summary, rows: table.map(({ sc, W, vs }) => ({ sc, W, sets: vs.map((x: Any) => ({ base: x.s.base, script: x.s.script, channel: x.s.channel, at: x.s.at, v: x.s.v, railDeg: (x.s.rail * 180) / Math.PI, ...x.v })) })) }));
};
if (process.argv[1]?.endsWith('pilot.mjs')) main();
