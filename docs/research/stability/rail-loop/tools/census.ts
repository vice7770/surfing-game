/**
 * **3.6v's controls and census** (README §0.7), deciding nothing; it reads no response value (the linearity line enters
 * as a pass count only).
 * - **The controls:** the probe at identity with the switch off (seed 1's base `f` rows of `<stance>:left|right` against
 *   3.6q's pilot rows; the straight scripts' `f` rows against 3.6d's twin runs, line for line per script); the zero twins
 *   (`maxDiff` 0, `lastT` = `lastA`); the sets' `pre` and `held`.
 * - **The census:** the closed rail sets (rail at the kick ≥ 8°, ≥ 4 m/s through the window), per stance and kick time,
 *   stopped by each of 3.6q's checks in order at W = 20; the readable fraction at W = 20, 30, 40, 60, 90; for the mask,
 *   each bit, the base or a twin only, the first lag it is met; the kick-tick speed and rail; the brief's literal mask
 *   (each twin's per-frame mask equal to its base's) beside.
 *
 *   node <s>/census.mjs <runs dir> <out prefix> <36q pilot dir> <36d twins dir> [build=off]
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LIN_ROWS, OUT, PRE, group, type KickRow, type KBaseRow } from '../../response/responseLib';
import { ARGS_PRE, SPEED_FLOOR } from '../../board-fit/fitLib';
import { EDGES } from '../../physical-refit/refitLib';
import { RAIL_MIN, verdict } from '../../rail-picture/tools/pilot';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const [dir, out, pilotDir, d36Dir, build = 'off'] = process.argv.slice(2);
const STANCE: Record<string, string> = { compress: 'Compress', crouch: 'tuck', none: 'tall' };
const WS = [20, 30, 40, 60, 90];
const D = 180 / Math.PI;
const L: string[] = [];
const say = (s = '') => { L.push(s); console.log(s); };
const files = readdirSync(dir).filter((x) => new RegExp(`^${build}_s\\d\\.jsonl$`).test(x)).sort();
const fOf = (lines: string[]) => { const m = new Map<string, string[]>(); for (const l of lines) if (l.startsWith('{"kind":"f"')) { const sc = JSON.parse(l).script; (m.get(sc) ?? m.set(sc, []).get(sc)!).push(l); } return m; };
const fx = (x: number, n = 2) => (Number.isFinite(x) ? x.toFixed(n) : '—');
const pct = (a: number, b: number) => `${a} / ${b}${b ? ` (${Math.round((100 * a) / b)} %)` : ''}`;
const med = (xs: number[]) => { const a = xs.filter(Number.isFinite).sort((p, q) => p - q); return a.length ? (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2) : NaN; };
say(`# 3.6v: the controls and the census (build ${build}; ${files.join(', ')}; opened ${new Date().toISOString()})`);
say('');
const allSets: Any[] = [];
const ctl = { fPilotSame: 0, fPilotDiff: 0, fPilotMissing: 0, fD36Same: 0, fD36Diff: 0, fD36Missing: 0, zero: 0, zeroBad: 0, sets: 0, pre: 0, held: 0, complete: 0 };
for (const file of files) {
  const seed = Number(/_s(\d)\./.exec(file)![1]);
  const lines = readFileSync(join(dir, file), 'utf8').split('\n');
  const kicks: Any[] = [], kbases: KBaseRow[] = [];
  for (const line of lines) {
    if (line.startsWith('{"kind":"kick"')) { const r = JSON.parse(line); delete r.e; kicks.push(r); }
    else if (line.startsWith('{"kind":"kbase"')) kbases.push(JSON.parse(line));
  }
  const mine = fOf(lines);
  // Identity: 3.6q's pilot (seed 1, the turns) and 3.6d's twins (the straight scripts).
  if (build === 'off' && seed === 1) for (const st of ['compress', 'crouch', 'none']) {
    const ref = fOf(readFileSync(join(pilotDir, `big_s1_${st}.jsonl`), 'utf8').split('\n'));
    for (const sc of [`${st}:left`, `${st}:right`]) { const a = ref.get(sc) ?? [], b = mine.get(sc) ?? []; for (let i = 0; i < Math.max(a.length, b.length); i += 1) { if (a[i] === undefined || b[i] === undefined) ctl.fPilotMissing += 1; else if (a[i] === b[i]) ctl.fPilotSame += 1; else ctl.fPilotDiff += 1; } }
  }
  if (build === 'off') {
    const ref = fOf(readFileSync(join(d36Dir, `big_s${seed}.jsonl`), 'utf8').split('\n'));
    for (const sc of ['compress:straight', 'crouch:straight']) { const a = ref.get(sc) ?? [], b = mine.get(sc) ?? []; for (let i = 0; i < Math.max(a.length, b.length); i += 1) { if (a[i] === undefined || b[i] === undefined) ctl.fD36Missing += 1; else if (a[i] === b[i]) ctl.fD36Same += 1; else ctl.fD36Diff += 1; } }
  }
  for (const r of kicks) if (r.channel === 'none' && r.ticksA > 0) { if (r.maxDiff === 0 && r.lastT === r.lastA && r.frameMismatch === 0) ctl.zero += 1; else ctl.zeroBad += 1; }
  const g = group(kicks.filter((r) => r.mode === 'closed') as KickRow[], kbases);
  for (const s of g.sets) {
    ctl.sets += 1; if (s.checks.complete) ctl.complete += 1; if (s.checks.pre) ctl.pre += 1; if (s.checks.held) ctl.held += 1;
    const kb = g.kbase.get(`${s.base}|${s.at}`) as Any;
    if (!kb) continue;
    const v = kb.args.speed[ARGS_PRE] as number, rail = kb.args.rail[ARGS_PRE] as number;
    const stance = STANCE[s.script.split(':')[0]];
    allSets.push({ ...s, kb, v, rail, stance, seed, steer: s.script.split(':')[1] });
  }
}
say('## Controls');
say('');
say(`- **The probe at identity (switch off):** seed 1's base \`f\` rows of \`<stance>:left|right\` against 3.6q's pilot: ${ctl.fPilotSame} identical, ${ctl.fPilotDiff} differing, ${ctl.fPilotMissing} missing on one side; the straight scripts' \`f\` rows against 3.6d's twin runs (seeds ${files.map((f) => f.slice(-7, -6)).join(', ')}): ${ctl.fD36Same} identical, ${ctl.fD36Diff} differing, ${ctl.fD36Missing} missing on one side.`);
say(`- **The zero twins:** ${ctl.zero} bit for bit (\`maxDiff\` 0, the same last frame), ${ctl.zeroBad} not.`);
say(`- **The closed sets:** ${ctl.sets}; complete ${ctl.complete}, \`pre\` ${ctl.pre}, \`held\` ${ctl.held}.`);
say('');
// The verdicts, with the window's speed floor (3.6q amendment 1) and the literal mask beside.
const slowIn = (s: Any, w: number) => { for (let k = 0; k <= w; k += 1) { const x = s.kb.args.speed[ARGS_PRE + k]; if (x === null || x === undefined || x < SPEED_FLOOR) return true; } return false; };
function judge(s: Any, W: number): { why: string; v: Any; literal: boolean } {
  const v = verdict(s, W);
  let why = v.why;
  if (why === 'readable' && slowIn(s, v.w)) why = 'slowInWindow';
  // The brief's literal mask: past checks 1–2, each twin's per-frame mask equal to its base's over kf … kf + W_eff, and linearity.
  let literal = false;
  if (['readable', 'mask', 'linearity', 'slowInWindow'].includes(v.why) && !slowIn(s, v.w)) {
    const rows = [s.rows.p, s.rows.m, s.rows.p2];
    let same = true;
    for (const r of rows) for (let k = PRE; k <= PRE + v.w; k += 1) if (r.mAf?.[k] !== r.mTf?.[k] || r.mAf?.[k] === null) same = false;
    if (same) {
      let ss = 0, dd = 0, tt = 0;
      const at = (r: Any, k: number, o: number) => { const x = r.d?.[OUT[o]]?.[k + PRE]; return x === null || x === undefined ? NaN : x; };
      for (let k = 1; k <= v.w; k += 1) for (const o of LIN_ROWS) { const a = at(rows[0], k, o), b = at(rows[1], k, o), c = at(rows[2], k, o); ss += (a + b) ** 2; dd += (a - b) ** 2; tt += (c - (a - b)) ** 2; }
      literal = Math.sqrt(ss / dd) <= 0.05 && Math.sqrt(tt / dd) <= 0.10;
    }
  }
  return { why, v, literal };
}
const rail = allSets.filter((s) => s.v >= SPEED_FLOOR && s.rail >= RAIL_MIN && s.steer !== 'straight');
const offRail = allSets.filter((s) => s.v >= SPEED_FLOOR && (s.rail < RAIL_MIN || s.steer === 'straight'));
const json: Any = { controls: ctl, cells: [] };
say('## The rail sets (closed twins, δ × ¼; rail at the kick ≥ 8°, ≥ 4 m/s at the kick)');
say('');
say('| stance | kick tS | rail sets | rail at the kick, median ° | speed at the kick, median [min, max] m/s | bins 0 / 1 / 2 | fall < 15 ticks | mask | linearity | slow in the window | **readable W 20** | W 30 | W 40 | W 60 | W 90 | literal mask, W 20 / 60 |');
say('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
const whyOrder = ['short', 'mask', 'linearity', 'slowInWindow'];
for (const st of ['Compress', 'tuck', 'tall']) for (const at of [1.0, 1.4, 1.6, 1.8, 2.2, 'all'] as const) {
  const ss = rail.filter((s) => s.stance === st && (at === 'all' || s.at === at));
  if (!ss.length) continue;
  const j20 = ss.map((s) => judge(s, 20));
  const cnt = (w: string) => j20.filter((j) => j.why === w).length;
  const readW = WS.map((W) => ss.filter((s) => judge(s, W).why === 'readable').length);
  const lit60 = ss.filter((s) => judge(s, 60).literal).length;
  const e = EDGES[st] as [number, number];
  const bins = [0, 1, 2].map((b) => ss.filter((s) => (s.v < e[0] ? 0 : s.v < e[1] ? 1 : 2) === b).length);
  const sp = ss.map((s) => s.v);
  say(`| ${st} | ${at} | ${ss.length} | ${fx(med(ss.map((s) => s.rail * D)), 1)} | ${fx(med(sp))} [${fx(Math.min(...sp))}, ${fx(Math.max(...sp))}] | ${bins.join(' / ')} | ${cnt('short')} | ${cnt('mask')} | ${cnt('linearity')} | ${cnt('slowInWindow')} | **${pct(readW[0], ss.length)}** | ${readW.slice(1).map((x) => pct(x, ss.length)).join(' | ')} | ${j20.filter((j) => j.literal).length} / ${lit60} |`);
  json.cells.push({ stance: st, at, n: ss.length, stops: Object.fromEntries(whyOrder.map((w) => [w, cnt(w)])), readable: Object.fromEntries(WS.map((W, i) => [W, readW[i]])), literal20: j20.filter((j) => j.literal).length, literal60: lit60, bins });
}
say('');
say('## What the mask meets (rail sets stopped by the mask at W = 20)');
say('');
say('| stance | sets | bit: sets meeting it (the base meets it; only a twin; the base at it on the kick frame) | first lag any bit is met, median [min, max] ticks |');
say('| --- | --- | --- | --- |');
const BITS = [[1, 'rest at the room'], [2, 'past the hip\'s share'], [4, 'rotor torque'], [8, 'rotor range'], [16, 'twist range'], [32, 'controller clamp'], [64, 'kicked twist past limit']] as const;
for (const st of ['Compress', 'tuck', 'tall']) {
  const ms = rail.filter((s) => s.stance === st).map((s) => ({ s, j: judge(s, 20) })).filter((x) => x.j.why === 'mask');
  const first = ms.map(({ s }) => { const rows = [s.rows.p, s.rows.m, s.rows.p2]; for (let k = PRE; k <= PRE + 20; k += 1) if (rows.some((r: Any) => (r.mAf?.[k] ?? 0) | (r.mTf?.[k] ?? 0))) return k - PRE; return NaN; });
  const parts = BITS.map(([b, name]) => { const n = ms.filter((x) => x.j.v.bits & b).length; if (!n) return ''; return `${b} ${name}: ${n} (${ms.filter((x) => x.j.v.baseBits & b).length}; ${ms.filter((x) => x.j.v.twinOnly & b).length}; ${ms.filter((x) => x.j.v.baseAtKick & b).length})`; }).filter(Boolean);
  say(`| ${st} | ${ms.length} | ${parts.join('; ')} | ${fx(med(first), 0)} [${fx(Math.min(...first), 0)}, ${fx(Math.max(...first), 0)}] |`);
  json[`mask_${st}`] = { n: ms.length, first };
}
say('');
say('## Beside: the off-rail sets (the straight scripts, and the turns\' kicks before the rail builds), readable at W 20 / 60');
say('');
say('| stance | script | kick tS | sets | readable W 20 | W 60 |');
say('| --- | --- | --- | --- | --- | --- |');
for (const st of ['Compress', 'tuck', 'tall']) for (const kind of ['turn', 'straight']) for (const at of [1.0, 1.4, 1.6, 1.8, 2.2]) {
  const ss = offRail.filter((s) => s.stance === st && s.at === at && (kind === 'straight') === (s.steer === 'straight'));
  if (!ss.length) continue;
  say(`| ${st} | ${kind} | ${at} | ${ss.length} | ${pct(ss.filter((s) => judge(s, 20).why === 'readable').length, ss.length)} | ${pct(ss.filter((s) => judge(s, 60).why === 'readable').length, ss.length)} |`);
}
writeFileSync(`${out}.md`, L.join('\n') + '\n');
writeFileSync(`${out}.json`, JSON.stringify(json));
