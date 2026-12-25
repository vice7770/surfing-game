/** The count of `LINE.md`: node count.mjs <run.jsonl[.gz] ...>. Reads the runs of `rides.ts`; prints tables. `--json <file>`: every surfer's line as well. */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const HZ = 30;
/** Every surfer of one run: what became of them. */
export function readRun(file) {
  const raw = readFileSync(file), L = (file.endsWith('.gz') ? gunzipSync(raw) : raw).toString().trim().split('\n').map((l) => JSON.parse(l));
  const control = L[0], I = Object.fromEntries(control.cols.map((c, i) => [c, i])), surfers = new Map(), run = file.split('/').pop().replace(/\.jsonl(\.gz)?$/, '');
  const of = (o) => { const key = `${o.start}|${o.wave}|${o.side}|${o.style}|${o.wait ?? ''}`; let q = surfers.get(key); if (!q) surfers.set(key, (q = { run, size: control.swell, sea: control.seed, start: o.start, startX: control.starts[o.start].x, startOut: -control.starts[o.start].z, wave: o.wave, side: o.side, style: o.style, wait: o.wait, rows: [] })); return q; };
  const ups = [];
  for (const o of L) {
    if (o.kind === 'stand') Object.assign(of(o), { stood: true, standAt: o.at, x0: o.x, z0: o.z });
    else if (o.kind === 'p') of(o).rows.push(o.p);
    else if (o.kind === 'end') Object.assign(of(o), { ended: true, fell: o.fell, lost: o.lost, cause: o.cause, test: o.test, least: o.least, stood: o.stand !== null, watched: o.up, placed: o.placed, asked: o.pop !== null });
    else if (o.kind === 'up') { ups.push(o); Object.assign(of({ ...o, style: o.as }), { from: o.tS }); }
  }
  for (const q of surfers.values()) if (q.stood) judge(q, I);
  crests([...surfers.values()], I);
  return { control, I, surfers: [...surfers.values()], walls: L.filter((o) => o.kind === 'W'), done: L.find((o) => o.kind === 'done'), ups };
}
/** Which start it is: 1 the game's own; 2 the reef's corner, from the first distance (199 m out on Big, 191 on Medium); 3 the same places from the second one (186, 178). */
export const startOf = (q) => (q.startX === 105 ? 1 : q.startOut === (q.size === 'big' ? 186 : 178) ? 3 : 2);
/**
 * When the wave a surfer stood up on passes one and the same place, s of the sea's time: its crest at 160 m out, run on at 5.6 m/s from where it was at the stand. Whoever stands up in white water may have no crest told there; it is taken 3.7 m behind them,
 * the middle of all stands. (Until 25 December, 02:20 UTC, the first crest told later was taken, and that was the next wave's: one surfer, Medium sea 2, x 48 from 166 m.)
 */
export const passes = (q, I) => { const o = q.live[0]; return o ? q.standAt + o[I.tS] + (-160 - (o[I.z] - (o[I.ahead] ?? 3.7))) / 5.6 : undefined; };
/**
 * Which wave of the sea it is (`crest`), each kind of start counted by itself. The surfers are numbered by when they were put in, those within 3 s together (`put`). Whoever stands up may have waited for the next wave, so two who stood up ride the same one
 * when it passes the same place within 3 s, and it has the number of those who were put in for it first. If surfers of one put-in ride two waves, the later wave has the next free number, or a half more. (Until 24 December, 23:13 UTC, the put-in alone was taken. On Medium sea 2 two of them rode one wave.)
 */
function crests(all, I) {
  for (const list of [1, 2, 3].map((k) => all.filter((q) => startOf(q) === k))) {
    let number = 0, first = -Infinity;
    for (const q of list.filter((o) => o.placed !== undefined).sort((x, y) => x.placed - y.placed)) { if (q.placed - first > 3) { number += 1; first = q.placed; } q.put = number; q.crest = number; }
    const rode = list.filter((o) => o.stood && passes(o, I) !== undefined).sort((x, y) => passes(x, I) - passes(y, I)), taken = new Set(); let one = [];
    const close = () => { if (!one.length) return; const puts = one.map((q) => q.put); let n = Math.min(...puts.filter((k) => !taken.has(k))); if (!Number.isFinite(n)) for (n = Math.max(...puts); taken.has(n);) n += 0.5; taken.add(n); for (const q of one) q.crest = n; one = []; };
    for (const q of rode) { if (one.length && passes(q, I) - passes(one[0], I) > 3) close(); one.push(q); }
    close();
  }
}
/** On the wall, by one row: a share over a half, between its crest and its foot. */
export const onWall = (row, I) => row[I.share] > 0.5 && row[I.toCrest] >= 0 && row[I.toFoot] <= 0;
function judge(q, I) {
  const lost = q.lost ?? Infinity, fell = q.fell ?? Infinity, end = Math.min(lost, fell), rows = q.rows.filter((o) => o[I.tS] <= end + 1e-6);
  q.end = end; q.live = rows;
  const on = rows.filter((o) => onWall(o, I));
  q.onFor = on.length / HZ; q.reached = q.onFor >= 0.2 - 1e-9; q.onFrom = on.length ? on[0][I.tS] : null;
  const first = rows.find((o) => o[I.share] > 0.5 && o[I.toCrest] >= 0 && o[I.toCrest] < 12);
  q.came = first !== undefined; q.cameAt = first?.[I.tS] ?? null; q.cameTo = first?.[I.whiteTo] ?? null; // when, s after the stand, and how far ahead of the white they were then, m (under 0: it had passed them)
  q.touched = rows.some((o) => o[I.share] > 0);
  q.steepest = on.length ? Math.max(...on.map((o) => o[I.slope] ?? 0)) : null;
  q.leastOn = on.length ? Math.min(...on.map((o) => o[I.reserve] ?? 9)) : null;
  q.along = Math.max(0, ...rows.map((o) => q.x0 - o[I.x]));
  q.how = lost < fell ? 'lost the wave' : Number.isFinite(fell) ? (on.some((o) => o[I.tS] >= fell - 0.3 - 1e-6) ? 'fell on the wall' : 'fell elsewhere') : 'still riding';
  q.up = (T) => end > T;
  q.speed = Array.from({ length: 20 }, (_, k) => { const T = k + 1; if (end <= T) return null; const row = rows.find((o) => Math.abs(o[I.tS] - T) < 0.02); return row ? row[I.v] : null; });
}
export const mid = (v) => { const s = v.filter((x) => x !== null && Number.isFinite(x)).sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
export const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
/** The chance that the mean of these numbers is as far from nothing if each one's sign were a coin's: all ways for 20 that differ or fewer, else 200,000 draws. */
export function signs(values) {
  const v = values.filter((x) => Math.abs(x) > 1e-9), n = v.length; if (!n) return 1;
  const goal = Math.abs(v.reduce((a, b) => a + b, 0)) - 1e-9; let hit = 0, all = 0;
  if (n <= 20) { for (let m = 0; m < 2 ** n; m += 1) { let s = 0; for (let i = 0; i < n; i += 1) s += (m >> i) & 1 ? v[i] : -v[i]; if (Math.abs(s) >= goal) hit += 1; all += 1; } return hit / all; }
  let seed = 12345; const next = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
  for (all = 0; all < 200000; all += 1) { let s = 0; for (const x of v) s += next() < 0.5 ? x : -x; if (Math.abs(s) >= goal) hit += 1; }
  return (hit + 1) / (all + 1);
}
const f = (v, n = 1) => (v === null || v === undefined || !Number.isFinite(v) ? '-' : v.toFixed(n)), pc = (a, b) => (b ? `${a} of ${b}` : '-');
export const group = (list, key) => { const m = new Map(); for (const o of list) { const k = key(o); (m.get(k) ?? m.set(k, []).get(k)).push(o); } return m; };

/** Tables (a) to (e) for one kind of start, and "gain or trap". */
export function tell(title, surfers, styles) {
  const S = surfers.filter((q) => q.stood && styles.includes(q.style)); if (!S.length) return;
  console.log(`\n### ${title}: ${styles.join(', ')}\n`);
  const waveOf = (q) => `${q.size} ${q.sea} wave ${q.crest}`;
  console.log('| | Rides | Waves | (a) reached the wall, rides / waves | it came to them | (b) up at 5 s | up at 10 s | (c) metres along, middle | most | (e) fell on the wall | fell elsewhere | lost the wave | still riding | on the wall for, s (middle of those) | steepest under the board |\n| --- |'.padEnd(20) + ' --- |'.repeat(14));
  for (const size of ['big', 'medium']) for (const side of ['off', 'on']) {
    const v = S.filter((q) => q.size === size && q.side === side); if (!v.length) continue;
    const got = v.filter((q) => q.reached), how = (h) => v.filter((q) => q.how === h).length;
    console.log(`| ${size}, ${side === 'on' ? '**with the wall**' : 'without'} | ${v.length} | ${group(v, waveOf).size} | ${got.length} / ${group(got, waveOf).size} | ${v.filter((q) => q.came).length} | ${v.filter((q) => q.up(5)).length} | ${v.filter((q) => q.up(10)).length} | ${f(mid(v.map((q) => q.along)))} | ${f(Math.max(...v.map((q) => q.along)))} | ${how('fell on the wall')} | ${how('fell elsewhere')} | ${how('lost the wave')} | ${how('still riding')} | ${f(mid(got.map((q) => q.onFor)))} | ${f(mid(got.map((q) => q.steepest)), 0)} |`);
  }
  // Pairs.
  const pairs = []; const by = group(S, (q) => `${q.run}|${q.start}|${q.wave}|${q.style}`);
  for (const [, v] of by) { const on = v.find((q) => q.side === 'on'), off = v.find((q) => q.side === 'off'); if (on && off) pairs.push({ on, off, wave: waveOf(on), start: `${waveOf(on)} start ${on.startX} ${on.startOut}`, size: on.size, touched: on.touched || off.touched }); }
  if (!pairs.length) return;
  const same = (p) => p.on.rows.length === p.off.rows.length && p.on.rows.every((o, i) => o.every((x, k) => x === p.off.rows[i][k]));
  const alone = [...group(pairs, (p) => p.wave)].filter(([, v]) => !v.some((p) => p.touched));
  console.log(`\nPairs: ${pairs.length}. Waves on which the wall never stood where they rode: ${alone.length} (${alone.flatMap(([, v]) => v).length} pairs, ${alone.flatMap(([, v]) => v).filter(same).length} of them the same to the last digit).\n`);
  console.log('| With less without | Pairs | Waves (that differ) | up at 5 s: lost / saved | by the wave, chance | up at 10 s: lost / saved | by the wave, chance | metres along, mean | by the wave, chance |\n| --- |' + ' --- |'.repeat(8));
  for (const size of ['big', 'medium', 'both']) {
    const P = pairs.filter((p) => size === 'both' || p.size === size); if (!P.length) continue;
    const line = (what) => { const w = [...group(P, (p) => p.wave).values()].map((v) => mean(v.map(what))), s = [...group(P, (p) => p.start).values()].map((v) => mean(v.map(what))); return { mean: mean(w), chance: signs(w), differ: w.filter((x) => Math.abs(x) > 1e-9).length, starts: signs(s), n: w.length }; };
    const u = (T) => (p) => (p.on.up(T) ? 1 : 0) - (p.off.up(T) ? 1 : 0), m = (p) => p.on.along - p.off.along, five = line(u(5)), ten = line(u(10)), far = line(m), lost = (T) => P.filter((p) => u(T)(p) < 0).length, saved = (T) => P.filter((p) => u(T)(p) > 0).length;
    console.log(`| ${size} | ${P.length} | ${far.n} (${far.differ}) | ${lost(5)} / ${saved(5)} | ${f(five.mean, 2)}, ${f(five.chance, 3)} | ${lost(10)} / ${saved(10)} | ${f(ten.mean, 2)}, ${f(ten.chance, 3)} | ${f(mean(P.map(m)))} | ${f(far.mean)}, ${f(far.chance, 3)} (by starts ${f(far.starts, 3)}) |`);
  }
  console.log('\n| Speed at the end of each second, m/s (rides still up) | ' + Array.from({ length: 12 }, (_, k) => k + 1).join(' | ') + ' |\n| --- |' + ' --- |'.repeat(12));
  for (const size of ['big', 'medium']) for (const side of ['off', 'on']) { const v = S.filter((q) => q.size === size && q.side === side); if (v.length) console.log(`| ${size}, ${side === 'on' ? '**with the wall**' : 'without'} | ${Array.from({ length: 12 }, (_, k) => { const w = v.map((q) => q.speed[k]).filter((x) => x !== null); return w.length ? `${f(mid(w))} (${w.length})` : '-'; }).join(' | ')} |`); }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), at = args.indexOf('--json'), json = at >= 0 ? args.splice(at, 2)[1] : undefined, runs = args.map(readRun), all = runs.flatMap((r) => r.surfers);
  for (const r of runs) console.log(`${r.control.swell} ${r.control.seed}: starts ${r.control.starts.map((s) => `x ${s.x}, ${-s.z} m out`).join('; ')}; waves ${r.done ? r.done.waves.join('/') : 'NOT DONE'}; ${r.done?.seconds} s`);
  const kinds = [['Start 1, the game\'s own', 1], ['Start 2, the reef\'s corner, first distance (199 / 191 m)', 2], ['Start 2, the reef\'s corner, second distance (186 / 178 m)', 3]];
  console.log('\n| How often the wall met surfers who go along the wave (with the wall in the water) | Rides | Waves | it came to, rides | on waves | of these ahead of the white | s after the stand, middle | on it for 0.2 s or more, rides | on waves |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const [name, k] of kinds) for (const size of ['big', 'medium']) { const v = all.filter((q) => q.stood && q.side === 'on' && startOf(q) === k && q.size === size && q.style.endsWith('-along')), met = v.filter((q) => q.came), got = v.filter((q) => q.reached), waves = (w) => new Set(w.map((q) => `${q.size} ${q.sea} ${q.crest}`)).size; if (v.length) console.log(`| ${name}, ${size} | ${v.length} | ${waves(v)} | ${met.length} | ${waves(met)} | ${met.filter((q) => q.cameTo > 0).length} | ${f(mid(met.map((q) => q.cameAt)))} | ${got.length} | ${waves(got)} |`); }
  for (const [name, k] of kinds) for (const styles of [['r2-along', 'pump-along'], ['r2-along'], ['pump-along'], ['r2-up1.5', 'pump-up1.5']]) tell(name, all.filter((q) => startOf(q) === k), styles);
  if (json) writeFileSync(json, all.map(({ rows, live, up, ...q }) => JSON.stringify({ ...q, up5: up?.(5), up10: up?.(10) })).join('\n') + '\n');
}
