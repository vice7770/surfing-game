/**
 * The walls people ride today, counted by LINE.md (26 December, 07:22 UTC): which walls of a sea the game's surfers meet, and for how long without a break the water over the crest stays at or under so much while one of them is there.
 *   node docs/research/stability/wall-turn/met.mjs <kinds.ts's lines> <climbs.ts's lines or its FELT file> [today's starts, by number: 0,1,2]
 */
import { readFileSync } from 'node:fs';
const V = [1, 1.5, 2, 3, 4, 5, 6], [walls, felt, today] = process.argv.slice(2), lines = (f) => readFileSync(f, 'utf8').trim().split('\n'), K = new Map(lines(walls).map((l) => JSON.parse(l)).filter((x) => x.rows).map((x) => [x.wave, x.rows])), there = new Map(), mine = new Set((today ?? '').split(',').filter(Boolean).map(Number));
// A row of a surfer in front of the wall: wave, start, hand, how long he stands, the sea's time, the wall's number.
for (const l of lines(felt)) { if (l[0] !== '[') continue; const a = JSON.parse(l), t = Math.round(a[4] * 5) / 5; if (!there.has(a[5])) there.set(a[5], new Map()); const w = there.get(a[5]); if (!w.has(t)) w.set(t, new Set()); w.get(t).add(`${a[1]}/${a[2]}`); }
/** The longest stretch, s, in which the wall sends no more than `v` over its crest and somebody is there: the rows are 0.2 s apart. */
function longest(rows, times, v) { let best = 0, run = 0, last; for (const q of rows) { const ok = q[2] <= v && times.some((u) => Math.abs(q[0] - u) < 0.11); run = !ok ? 0 : run && q[0] - last < 0.31 ? run + q[0] - last : 0.2; last = ok ? q[0] : undefined; best = Math.max(best, run); } return Math.round(best * 10) / 10; }
const middle = (l) => l.sort((a, b) => a - b)[l.length >> 1];
for (const [name, pick] of [['all starts', () => true], ...(mine.size ? [["today's start", (s) => mine.has(Number(s.split('/')[0]))]] : [])]) {
  const count = V.map(() => 0); let n = 0; console.log(name);
  for (const [id, at] of [...there].sort((a, b) => a[0] - b[0])) {
    const times = [...at].filter(([, s]) => [...s].some(pick)).map(([t]) => t).sort((a, b) => a - b), rows = (K.get(id) ?? []).filter((q) => times.some((t) => Math.abs(q[0] - t) < 0.11)); if (!times.length) continue; if (!rows.length) { console.log(`  wall ${id}: met ${times[0]} to ${times[times.length - 1]} s, no row of it`); continue; }
    n += 1; const L = V.map((v) => longest(K.get(id), times, v)); L.forEach((x, i) => { if (x >= 1) count[i] += 1; });
    console.log(`  wall ${id}: ${times[0]} to ${times[times.length - 1]} s, ${new Set([...at.values()].flatMap((s) => [...s].filter(pick))).size} surfers, ${middle(rows.map((q) => q[1])).toFixed(2)} m, over the crest ${Math.min(...rows.map((q) => q[2])).toFixed(1)} least, ${middle(rows.map((q) => q[2])).toFixed(1)} in the middle; longest at or under ${V.join(', ')} m/s: ${L.join(', ')} s`);
  }
  // For whoever looks at the wave: a row for each wall while a surfer is there, middle values; heights over the still water, m; paces, m/s.
  if (name === 'all starts' && [...K.values()].some((rows) => rows[0]?.length > 9)) {
    console.log('  | wall | s of the sea | x | crest over still water | foot over still water | still depth under foot / crest | pace of the crest | pace of the half height | flow in front of the foot | water over the crest, middle (least to most) | s at or under 2 / 3 / 4 m/s |');
    for (const [id, at] of [...there].sort((a, b) => a[0] - b[0])) {
      const times = [...at.keys()].sort((a, b) => a - b), rows = (K.get(id) ?? []).filter((q) => times.some((t) => Math.abs(q[0] - t) < 0.11)); if (!rows.length) continue; const m = (i, d = 2) => middle(rows.map((q) => q[i])).toFixed(d), over = rows.map((q) => q[2]);
      console.log(`  | ${id} | ${times[0]} to ${times[times.length - 1]} | ${rows[0][9]} to ${rows[rows.length - 1][9]} | ${m(12)} | ${m(13)} | ${m(15)} / ${m(14)} | ${m(4, 1)} | ${m(3, 1)} | ${m(5, 1)} | ${m(2, 1)} (${Math.min(...over).toFixed(1)} to ${Math.max(...over).toFixed(1)}) | ${[2, 3, 4].map((v) => longest(K.get(id), times, v)).join(' / ')} |`);
    }
  }
  console.log(`  ${n} walls met; slow enough for ${V.join(', ')} m/s: ${count.join(', ')}`);
}
