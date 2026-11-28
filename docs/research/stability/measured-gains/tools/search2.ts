/**
 * 3.6o Amendment 1 (README §0.4): the coordinate search re-run with the merit's bug fixed. The gate is unchanged.
 *
 *   node <s>/search2.mjs <tall|Compress|tuck> <search.json> <out.json>     (from the worktree root)
 *
 * The bug: `leastDamping` reads a real mode outside the unit circle as ζ = −1 whatever its size, so check 1's margin is
 * flat at (−1 − 0.15) / 0.05 = −23 for every such candidate and the coordinate search could not move. The fix (merit
 * only): such a case's check-1 margin is −23 − 1000 (|z|max − 1). Starts: today's weights, and the five best by the new
 * merit among today's and the 50 entries of the first search with the fewest real-unstable cases (ties by the old
 * merit). Steps ln 2, ln 2 / 2, ln 2 / 4, ln 2 / 8 on each of the nine axes; at most 400 evaluations per start.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { LIMIT, SCALE, ZERO, candFactory, stanceRow, verdict, type Any, type Logs, type Sets, type StanceName, type StanceRow, type Verdict } from './glib';

const [st0, inPath, outPath] = process.argv.slice(2);
const st = st0 as StanceName;
const first = JSON.parse(readFileSync(inPath, 'utf8'));
const today: StanceRow = first.today;
const setsFor = (l: Logs): Sets => ({ tall: ZERO, Compress: ZERO, tuck: ZERO, [st]: l });
/** The new merit: the old one, with check 1's margin sloped by the size of a real unstable mode. */
function merit2(row: StanceRow, v: Verdict): number {
  if (v.pass) return 1 + v.zFleast;
  let m = v.margin;
  let c1 = Infinity;
  row.points.forEach((p, i) => {
    for (let j = 0; j < 2; j += 1) {
      const need = Math.max(0.15, 2 * today.points[i].zF[j]);
      const base = (p.zF[j] - need) / SCALE.zeta;
      const slope = p.zF[j] <= -0.999 && p.rF ? -1000 * Math.max(0, p.rF[j] - 1) : 0;
      c1 = Math.min(c1, base + slope);
    }
  });
  m = Math.min(m, c1);
  return m;
}
interface E { name: string; logs: Logs; v: Verdict; merit: number; row: StanceRow }
const seen = new Map<string, E>();
const all: E[] = [];
function evalOne(name: string, logs: Logs): E {
  const key = logs.map((x) => x.toFixed(9)).join(',');
  const old = seen.get(key);
  if (old) return old;
  const row = stanceRow(st, candFactory(setsFor(logs)));
  const v = verdict(row, today);
  const e: E = { name, logs: logs.slice(), v, merit: merit2(row, v), row };
  seen.set(key, e); all.push(e);
  return e;
}
const t0 = Date.now();
const log = (s: string) => console.error(`[${st} ${((Date.now() - t0) / 1000).toFixed(0)} s] ${s}`);
const unstable = (e: Any) => e.row.points.reduce((s: number, p: Any) => s + p.zF.filter((z: number) => z <= -0.999).length, 0);
const pool = [...first.entries].sort((a: Any, b: Any) => unstable(a) - unstable(b) || b.merit - a.merit).slice(0, 50);
const t = evalOne('today', ZERO);
for (const e of pool) evalOne(`re ${e.name}`, e.logs);
const starts = [t, ...[...all].filter((e) => e !== t).sort((a, b) => b.merit - a.merit).slice(0, 5)];
log(`re-evaluated ${all.length}; starts ${starts.map((s) => `${s.name} ${s.merit.toFixed(2)}`).join('; ')}`);
const STEPS = [Math.log(2), Math.log(2) / 2, Math.log(2) / 4, Math.log(2) / 8];
const ends: E[] = [];
starts.forEach((s0, si) => {
  let cur = s0, budget = 400;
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
        const e = evalOne(`coord2 ${si}`, l);
        if (e.merit > cur.merit + 1e-9) { cur = e; improved = true; }
      }
    }
  }
  ends.push(cur);
  log(`start ${si} (${s0.name}): merit ${s0.merit.toFixed(3)} → ${cur.merit.toFixed(3)} (${cur.v.pass ? 'passes' : `fails ${cur.v.fails.join(',')}`}; least ζ fitted ${cur.v.zFleast.toFixed(3)})`);
});
log(`done: ${all.length} evaluated, ${all.filter((e) => e.v.pass).length} pass checks 1, 3, 4, 5`);
writeFileSync(outPath, JSON.stringify({ stance: st, today, ends, entries: all }));
