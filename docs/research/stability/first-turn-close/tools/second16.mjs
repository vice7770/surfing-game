// second16.mjs: a second reading of order 16's main counts, from the raw rows and written apart from near16.py.
// node second16.mjs <files of new15 (today, final form)>; no pickle, no shared code.
import { readFileSync } from 'node:fs';
const byRide = new Map();
for (const file of process.argv.slice(2)) {
  const sea = file.split('/').pop().replace(/\.jsonl$/, '');
  let cols;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line) continue; let d; try { d = JSON.parse(line); } catch { continue; }
    if (d.kind === 'control') cols = d.cols;
    if (d.kind === 'end' && d.stand != null) { const key = `${sea}|${d.wave}|${d.style}`; if (!byRide.has(key)) byRide.set(key, { rows: [] }); Object.assign(byRide.get(key), { end: d }); }
    if (d.kind === 'p') { const key = `${sea}|${d.wave}|${d.style}`; if (!byRide.has(key)) byRide.set(key, { rows: [] }); byRide.get(key).rows.push(Object.fromEntries(cols.map((c, i) => [c, d.p[i]]))); }
  }
}
const median = (v) => { const s = [...v].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN; };
const down = (e) => Math.min(e.fell != null ? e.fell - e.stand : Infinity, e.lost ?? Infinity);
const table = {};
for (const [key, r] of byRide) {
  if (!r.end || !r.rows.length) continue; const [sea, wave, style] = key.split('|'); const size = sea[0];
  r.rows.sort((a, b) => a.tS - b.tS);
  // the own crest: where the gauge jumps by more than 6 m in one row, the crest goes on at the pace it had
  let last = null, place = 0; for (const q of r.rows) { if (q.ahead == null) { q.D = null; continue; } if (last && Math.abs(q.ahead - last.ahead) > 6) q.jump = true; last = q; q.D = q.ahead; }
  const jumped = r.rows.some((q) => q.jump);
  const t = table[`${size}|${style}`] ??= { n: 0, jumped: 0, at: { 1: [], 2: [], 3: [], 4: [] }, pocket: { 3: 0, 4: 0 }, up5: 0 };
  t.n++; if (jumped) t.jumped++; const d = down(r.end); if (d >= 5) t.up5++;
  for (const T of [1, 2, 3, 4]) { if (d <= T) continue; const q = r.rows.find((x) => Math.abs(x.tS - T) < 0.026); if (!q) continue; t.at[T].push(q); if (T > 2 && !jumped && q.D >= 2 && q.D <= 6 && q.throughWater >= 0.8 * q.crestSpeed) t.pocket[T]++; }
}
const want = ['r2-0.2', 'r2-0.5', 'r2-1', 'l2-0.2', 'l2-0.2+path', 'l2-0.5+path', 'l2-1+path', 'l2-0.5t+path', 'p6i-0.2', 'p6i-0.2+path', 'p3i-0.2+path', 'straight'];
for (const size of ['M', 'B']) for (const h of want) {
  const t = table[`${size}|${h}`]; if (!t) continue;
  console.log(`${size} ${h.padEnd(13)} ${String(t.n).padStart(2)} rides (${t.jumped} with a jump) | ${[1, 2, 3, 4].map((T) => `${T} s: ${t.at[T].length} up, ${median(t.at[T].filter((q) => q.D != null).map((q) => q.D)).toFixed(1)} m, ${median(t.at[T].map((q) => q.throughWater)).toFixed(1)} m/s, ${median(t.at[T].map((q) => q.nose)).toFixed(0)}°`).join(' | ')} | near and fast ${t.pocket[3]}, ${t.pocket[4]} | up at 5 s ${t.up5}`);
}
