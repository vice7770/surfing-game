// What a switch adds to a picture, read inside one ride: node toggle-price.mjs <run.json> [<run.json> …], runs of long-watch.mjs --stand --page=toggle-ride.js.
// Blocks of 3 s in the order on, off, off, on; the first second of each is left out. A difference is taken only between two neighbouring blocks drawn at one and the same width all through;
// a run's number is the mean of its differences, the error beside it their spread over the root of how many there are.
import { readFileSync } from 'node:fs';
const at = (v, f) => { const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; }, mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const said = (v) => { const m = mean(v), e = Math.sqrt(mean(v.map((x) => (x - m) ** 2)) / Math.max(1, v.length - 1)); return `${m.toFixed(2)} ± ${e.toFixed(2)}`; }, all = [], NAMES = ['whole picture', "the page's work", 'the card'];
for (const file of process.argv.slice(2)) {
  const r = JSON.parse(readFileSync(file, 'utf8')), blocks = r.led.map(([t, on], i) => { const to = r.led[i + 1]?.[0] ?? t + 3000, ps = r.rows.filter((p) => p[0] >= t + 1000 && p[0] < to), size = ps[0]?.[8]; return { on, n: ps.length, size: ps.length >= 20 && ps.every((p) => p[8] === size) ? size : null, long: Math.max(0, ...r.rows.filter((p) => p[0] >= t && p[0] < to).map((p, k, v) => (k ? p[0] - v[k - 1][0] : 0))),
    mid: [(p) => p[1] + p[2], (p) => p[2], (p) => p[1]].map((of) => (ps.length ? at(ps.map(of), 0.5) : NaN)) }; }), d = [];
  for (let i = 1; i < blocks.length; i += 1) { const [a, b] = [blocks[i - 1], blocks[i]]; if (a.on === b.on || a.size === null || a.size !== b.size) continue; d.push(NAMES.map((_, k) => (a.on ? a.mid[k] - b.mid[k] : b.mid[k] - a.mid[k]))); }
  const first = r.rows[0], last = r.rows.at(-1), wall = (last[0] - first[0]) / 1000, width = (on) => mean(blocks.filter((b) => b.on === on && b.size !== null).map((b) => b.size)) * 14.4;
  console.log(`${file.split('/').pop()}: ${r.preset} at ${r.graphics?.frameLimit}, sea ${r.wave}, real FPS ${(((r.rows.length - 1) / wall) * Math.min(1, (last[5] - first[5]) / wall)).toFixed(1)}, blocks ${blocks.length}, longest stop ${Math.max(...blocks.map((b) => b.long))} ms; ${d.length} pairs of neighbours at one width: ${NAMES.map((name, k) => `${name} ${d.length ? said(d.map((v) => v[k])) : '-'} ms`).join(', ')}; width on / off ${width(1).toFixed(0)} / ${width(0).toFixed(0)}`);
  all.push(...d);
}
if (all.length) console.log(`all, ${all.length} pairs: ${NAMES.map((name, k) => `${name} ${said(all.map((v) => v[k]))} ms`).join(', ')}`);
