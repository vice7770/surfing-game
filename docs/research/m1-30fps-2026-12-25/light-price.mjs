// What a piece costs in the ride, pair by pair: node light-price.mjs <folder with run-<arm>-<1…4>.json of long-watch.mjs --stand --page=near-ride.js>; the arms are with30, without30, with60 and without60 (limit 30 on Medium, 60 on Low).
// Two parts of each run, their first 3 s left out: the surfer lying 3 m from the camera, then rides seen by the game's own camera. Real FPS = pictures a second x the sea's pace (at most 1); width of the picture (1440 is full);
// the whole picture = the page's work + the card, ms, the middle one of each run; what the piece adds: pair by pair and in the mean.
import { readFileSync } from 'node:fs';
const D = process.argv[2], PARTS = ['3 m away, lying', "rides, the game's camera"], PAIRS = [1, 2, 3, 4];
const at = (v, f) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(f * s.length))] : NaN; }, mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
// The guard draws narrower when the pace fails, so the time of a picture alone hides a price: here only the seconds of sea in which both runs of a pair drew every picture at one and the same width.
const seconds = (r, k) => { const own = r.led.filter((l) => l[1] === k), from = own[0][0] + 3000, to = own.at(-1)[0], by = new Map(); for (const p of r.rows) if (p[0] >= from && p[0] <= to) { const s = Math.floor(p[5]); (by.get(s) ?? by.set(s, []).get(s)).push(p); } return by; };
const same = (kind, k) => { const sizes = {}, pairs = PAIRS.map((n) => { const [w, o] = ['with', 'without'].map((side) => seconds(JSON.parse(readFileSync(`${D}/run-${side}${kind}-${n}.json`, 'utf8')), k)), d = [];
  for (const [s, ps] of w) { const qs = o.get(s); if (!qs || ps.length < 10 || qs.length < 10) continue; const size = ps[0][8]; if (![...ps, ...qs].every((p) => p[8] === size)) continue; sizes[size] = (sizes[size] ?? 0) + 1; const mid = (v, of) => at(v.map(of), 0.5); d.push([mid(ps, (p) => p[1] + p[2]) - mid(qs, (p) => p[1] + p[2]), mid(ps, (p) => p[2]) - mid(qs, (p) => p[2]), size]); }
  return d; }), all = pairs.flat();
  const show = (i) => `${mean(all.map((d) => d[i])).toFixed(2)} (pairs ${pairs.map((d) => (d.length ? mean(d.map((v) => v[i])).toFixed(1) : '-')).join(' ')})`;
  return all.length ? `at equal width, ${all.length} seconds (${Object.entries(sizes).map(([v, c]) => `${v} %: ${c}`).join(', ')}): the whole picture ${show(0)} ms more, the page's work ${show(1)} more` : 'no second in which both drew at one width'; };
const read = (arm, n) => { const r = JSON.parse(readFileSync(`${D}/run-${arm}-${n}.json`, 'utf8')); if (r.broken?.length) console.log('BROKEN', arm, n, JSON.stringify(r.broken).slice(0, 200));
  return PARTS.map((_, k) => { const own = r.led.filter((l) => l[1] === k), from = own[0][0] + 3000, to = own.at(-1)[0], ps = r.rows.filter((p) => p[0] >= from && p[0] <= to), wall = (ps.at(-1)[0] - ps[0][0]) / 1000;
    return { n: ps.length, seconds: wall, real: ((ps.length - 1) / wall) * Math.min(1, (ps.at(-1)[5] - ps[0][5]) / wall), width: mean(ps.map((p) => p[8])) * 14.4, whole: at(ps.map((p) => p[1] + p[2]), 0.5), high: at(ps.map((p) => p[1] + p[2]), 0.95), work: at(ps.map((p) => p[2]), 0.5), card: at(ps.map((p) => p[1]), 0.5), standing: ps.filter((p) => p[9]).length / ps.length, far: at(own.map((l) => l[3]).filter((v) => v !== null), 0.5) }; }); };
for (const [kind, name] of [['30', 'Medium at 30'], ['60', 'Low at 60']]) { const w = PAIRS.map((n) => read(`with${kind}`, n)), o = PAIRS.map((n) => read(`without${kind}`, n)); console.log(`== ${name}`);
  PARTS.forEach((part, k) => { const col = (side, key, p = 1) => side.map((r) => r[k][key].toFixed(p)).join(' '), both = (key, p = 1) => `${mean(w.map((r) => r[k][key])).toFixed(p)} / ${mean(o.map((r) => r[k][key])).toFixed(p)}`, off = (key) => w.map((r, i) => r[k][key] - o[i][k][key]), adds = (key) => `${mean(off(key)).toFixed(2)} (${off(key).map((v) => v.toFixed(1)).join(' ')})`;
    console.log(`${part}: camera ${both('far')} m away, standing in ${both('standing', 2)} of the pictures, ${mean(w.map((r) => r[k].seconds)).toFixed(0)} s a run`);
    console.log(`  real FPS with / without ${both('real', 2)}  (${col(w, 'real', 2)} | ${col(o, 'real', 2)})`);
    console.log(`  width ${both('width', 0)}  (${col(w, 'width', 0)} | ${col(o, 'width', 0)})`);
    console.log(`  whole picture ${both('whole', 2)} ms, adds ${adds('whole')}; the page's work ${both('work', 2)}, adds ${adds('work')}; the card ${both('card', 2)}, adds ${adds('card')}; slowest twentieth ${both('high', 1)}, adds ${adds('high')}`);
    console.log(`  ${same(kind, k)}`); }); }
