/**
 * 3.6o Part 1: the search for one stance (README §0.2), checks 1, 3, 4 and 5 (check 2, S0, is `combine.ts`).
 *
 *   npx rolldown docs/research/stability/measured-gains/tools/search.ts -o <s>/search.mjs --format esm --platform node
 *   node <s>/search.mjs <tall|Compress|tuck> <out.json>      (from the worktree root)
 *
 * Candidates, in order: today's weights; 3.6l's C4 grid (stateScale[0..5] × {0.5, 1, 2}, 728); the single-axis sweeps
 * (each of the nine × 1/8, 1/4, 1/2, 2, 4, 8: 54); 3000 seeded uniform draws in [−ln 8, ln 8]^9 (mulberry32, seed 360 +
 * the stance's index); then a coordinate search from the five best by the merit.
 */
import { writeFileSync } from 'node:fs';
import { LIMIT, ZERO, candFactory, mulberry32, stanceRow, todayFactory, verdict, type Logs, type Sets, type StanceName, type StanceRow, type Verdict } from './glib';

const st = process.argv[2] as StanceName;
const outPath = process.argv[3];
const IDX: Record<StanceName, number> = { tall: 0, Compress: 1, tuck: 2 };
const today = stanceRow(st, todayFactory);
const setsFor = (l: Logs): Sets => ({ tall: ZERO, Compress: ZERO, tuck: ZERO, [st]: l });
export interface Entry { name: string; family: string; logs: Logs; v: Verdict; merit: number; row: StanceRow }
const merit = (v: Verdict) => (v.pass ? 1 + v.zFleast : Math.min(v.margin, -1e-9));
const seen = new Map<string, Entry>();
const all: Entry[] = [];
function evalOne(name: string, family: string, logs: Logs): Entry {
  const key = logs.map((x) => x.toFixed(9)).join(',');
  const old = seen.get(key);
  if (old) return old;
  const row = stanceRow(st, candFactory(setsFor(logs)));
  const v = verdict(row, today);
  const e: Entry = { name, family, logs: logs.slice(), v, merit: merit(v), row };
  seen.set(key, e);
  all.push(e);
  return e;
}
const t0 = Date.now();
const log = (s: string) => console.error(`[${st} ${((Date.now() - t0) / 1000).toFixed(0)} s] ${s}`);
evalOne('today', 'control', ZERO);
// 3.6l's C4 grid.
const FS = [0.5, 1, 2];
for (let n = 0; n < 729; n += 1) {
  const fs = [0, 1, 2, 3, 4, 5].map((i) => FS[Math.floor(n / 3 ** i) % 3]);
  if (fs.every((x) => x === 1)) continue;
  evalOne(`C4 × [${fs.join(', ')}]`, 'C4', [...fs.map(Math.log), 0, 0, 0]);
}
log(`C4 done (${all.length})`);
for (let i = 0; i < 9; i += 1) for (const m of [1 / 8, 1 / 4, 1 / 2, 2, 4, 8]) { const l = ZERO.slice(); l[i] = Math.log(m); evalOne(`axis ${i} × ${m}`, 'axis', l); }
const rnd = mulberry32(360 + IDX[st]);
for (let n = 0; n < 3000; n += 1) {
  const l = ZERO.map(() => (2 * rnd() - 1) * LIMIT);
  evalOne(`draw ${n}`, 'draw', l);
  if (n % 500 === 0) log(`draw ${n}`);
}
log(`draws done (${all.length}); passing ${all.filter((e) => e.v.pass).length}`);
// The coordinate search from the five best by the merit.
const starts = [...all].sort((a, b) => b.merit - a.merit).slice(0, 5);
const STEPS = [Math.log(2), Math.log(2) / 2, Math.log(2) / 4];
starts.forEach((s0, si) => {
  let cur = s0, budget = 300;
  for (const h of STEPS) {
    let improved = true;
    while (improved && budget > 0) {
      improved = false;
      for (let i = 0; i < 9 && budget > 0; i += 1) for (const sg of [1, -1]) {
        if (budget <= 0) break;
        const l = cur.logs.slice();
        l[i] = Math.max(-LIMIT, Math.min(LIMIT, l[i] + sg * h));
        if (l[i] === cur.logs[i]) continue;
        budget -= 1;
        const e = evalOne(`coord ${si}`, 'coord', l);
        if (e.merit > cur.merit + 1e-9) { cur = e; improved = true; }
      }
    }
  }
  log(`start ${si}: merit ${s0.merit.toFixed(3)} → ${cur.merit.toFixed(3)} (${cur.v.pass ? 'passes' : `fails ${cur.v.fails.join(',')}`})`);
});
log(`done: ${all.length} evaluated, ${all.filter((e) => e.v.pass).length} pass checks 1, 3, 4, 5`);
writeFileSync(outPath, JSON.stringify({ stance: st, today, entries: all }));
