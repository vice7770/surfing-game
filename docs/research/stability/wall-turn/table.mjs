/**
 * The table of the walls from what `walls.ts` wrote, by the rule in LINE.md ("The walls: what kind means").
 *   node docs/research/stability/wall-turn/table.mjs <file.jsonl> [...]
 */
import { readFileSync } from 'node:fs';
const G = 9.81, mid = (v, p = 0.5) => { const s = v.filter((x) => x !== null && Number.isFinite(x)).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; }, f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '-');
const [A, SHARE, HIGH, STEEP, HALF, CREST, UP, THROUGH, LENGTH] = [0, 1, 2, 3, 4, 5, 6, 7, 8], all = [];
for (const file of process.argv.slice(2)) {
  const [head, ...rows] = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l)), waves = new Map();
  for (const o of rows) { if (!waves.has(o.id)) waves.set(o.id, []); waves.get(o.id).push(o); }
  let n = 0;
  for (const [id, list] of waves) {
    n += 1; const at = (o, a) => o.at.find((q) => q[A] === a), stands = (o) => { const two = at(o, 2), three = at(o, 3); return !!two && !!three && two[SHARE] >= 0.8 && three[SHARE] >= 0.8 && two[STEEP] >= 60; };
    // The spells: stretches of moments with the wall, gaps of up to 0.3 s inside.
    let best = null, now = null;
    for (const o of list) if (stands(o)) { if (now && o.t - now.to <= 0.31) { now.to = o.t; now.rows.push(o); } else now = { from: o.t, to: o.t, rows: [o] }; if (!best || now.to - now.from > best.to - best.from) best = now; }
    if (!best) { all.push({ sea: `${head.swell} ${head.seed}`, big: /big/i.test(head.swell), id, n, long: 0 }); continue; }
    const two = best.rows.map((o) => at(o, 2)), four = best.rows.map((o) => at(o, 4)).filter(Boolean), first = best.rows[0], last = best.rows[best.rows.length - 1], reach = (deg) => mid(best.rows.map((o) => Math.max(0, ...o.at.filter((q) => q[SHARE] > 0.5 && q[STEEP] >= deg).map((q) => q[A]))));
    const high = mid(two.map((q) => q[HIGH])), half = mid(two.map((q) => q[HALF]));
    all.push({ sea: `${head.swell} ${head.seed}`, big: /big/i.test(head.swell), id, n, from: best.from, to: best.to, long: best.to - best.from, x: first.front, high, highs: [mid(two.map((q) => q[HIGH]), 0.1), mid(two.map((q) => q[HIGH]), 0.9)], half, crest: mid(two.map((q) => q[CREST])), up: mid(two.map((q) => q[UP])), up4: mid(four.map((q) => q[UP])), through: mid(two.map((q) => q[THROUGH])), steep: mid(two.map((q) => q[STEEP])), length: mid(two.map((q) => q[LENGTH])), white: Math.abs(last.front - first.front) / Math.max(0.1, last.t - first.t), r55: reach(55), r65: reach(65), kind: (2 * G * high) / half ** 2 });
  }
}
const row = (w) => `| ${w.sea} | ${w.id} | ${f(w.from)} to ${f(w.to)} | ${f(w.long)} | ${f(w.x, 0)} | ${f(w.high, 2)} (${f(w.highs[0], 2)} to ${f(w.highs[1], 2)}) | ${f(w.steep, 0)} | ${f(w.half)} | ${f(w.crest)} | ${f(w.up)} / ${f(w.up4)} | ${f(w.through)} | ${f(w.length)} | ${f(w.white)} | ${f(w.r55, 0)} / ${f(w.r65, 0)} | **${f(w.kind, 2)}** |`;
const top = '| Sea | wave | stands, s of the sea | s | white begins at x | height, m | steepest | pace, half height | crest | water over the crest by that pace, 2 / 4 m | by the crest\'s own | wall\'s length, m | white along the reef, m/s | 55 / 65 degrees reach, m | kindness |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|';
for (const big of [false, true]) {
  const mine = all.filter((w) => w.big === big), any = mine.filter((w) => w.long >= 1), need = big ? 1.7 : 1.3;
  let pass = any.filter((w) => w.long >= 4 && w.high >= need), how = `spell 4 s, height ${need} m`;
  if (pass.length < 3) { pass = any.filter((w) => w.long >= 3 && w.high >= need); how = `spell 3 s, height ${need} m`; }
  if (pass.length < 3) { pass = any.filter((w) => w.long >= 3 && w.high >= need - 0.1); how = `spell 3 s, height ${(need - 0.1).toFixed(1)} m`; }
  pass.sort((a, b) => b.kind - a.kind); const third = pass[Math.min(2, pass.length - 1)];
  console.log(`\n## ${big ? 'Big' : 'Medium'}: ${mine.length} waves with any steep part, ${any.length} whose wall stands 1 s or longer, ${pass.length} count (${how})\n\n${top}`);
  for (const w of pass) console.log(row(w));
  console.log(`\nThe others that stand 1 s or longer, by height:\n\n${top}`);
  for (const w of any.filter((q) => !pass.includes(q)).sort((a, b) => b.high - a.high)) console.log(row(w));
  if (third) console.log(`\nLike the three (kindness ${f(third.kind, 2)} or more among those that count): ${pass.filter((w) => w.kind >= third.kind).length} of ${any.length}`);
}
