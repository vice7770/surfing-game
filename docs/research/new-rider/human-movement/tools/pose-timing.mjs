// When each part of a traced movement starts, is half way and ends, read off `poses/*.json`: 10, 50 and 90 % of the way between the lowest
// and highest (or the first and last) place in a stretch.   node pose-timing.mjs <pose.json> <from> <to> [<from> <to> ...]
import { readFileSync } from 'node:fs';
const [file, ...times] = process.argv.slice(2);
const d = JSON.parse(readFileSync(file, 'utf8'));
const shown = ['hips height', 'front knee', 'rear knee', 'front hip', 'rear hip', 'trunk to nose', 'trunk to toes', 'trunk from upright', 'pelvis from nose', 'chest from nose', 'head from nose', 'front elbow', 'rear elbow', 'front arm from trunk', 'rear arm from trunk', 'front hand height', 'front hand to nose', 'rear hand height', 'rear hand to nose', 'rear hand to toes', 'board roll to toes', 'board nose up', 'board heading'];
for (let i = 0; i < times.length; i += 2) {
  const [from, to] = [Number(times[i]), Number(times[i + 1])];
  const ps = d.pictures.filter((p) => p.t >= from - 1e-3 && p.t <= to + 1e-3);
  console.log(`\n${d.movement}, clip ${d.clip}, ${from} to ${to} s: from -> to (usual error), then seconds after ${from} at 10, 50, 90 %`);
  for (const m of shown) {
    const k = d.measures.indexOf(m), place = /hand|height|hips to|head to/.test(m), u = place ? 100 : 1;
    const v = ps.map((p) => p.measures[k] * u), off = ps.map((p) => p.off[k] * u).sort((a, b) => a - b)[ps.length >> 1];
    // The largest one-way move inside the stretch.
    let a = 0, b = 0, best = 0;
    for (let x = 0; x < v.length; x += 1) for (let y = x + 1; y < v.length; y += 1) if (Math.abs(v[y] - v[x]) > best) { best = Math.abs(v[y] - v[x]); a = x; b = y; }
    if (best < Math.max(1.5 * off, place ? 3 : 8)) { console.log(`${m.padEnd(22)} stays about ${v[0].toFixed(0)}`); continue; }
    const at = (s) => { const goal = v[a] + s * (v[b] - v[a]); for (let x = a + 1; x <= b; x += 1) if ((v[x] - goal) * Math.sign(v[b] - v[a]) >= 0) { const f = (goal - v[x - 1]) / (v[x] - v[x - 1]); return ps[x - 1].t + f * (ps[x].t - ps[x - 1].t) - from; } return NaN; };
    console.log(`${m.padEnd(22)} ${v[a].toFixed(0).padStart(5)} -> ${v[b].toFixed(0).padStart(4)} (${off.toFixed(0)})   ${[0.1, 0.5, 0.9].map((s) => at(s).toFixed(2).padStart(5)).join(' ')}`);
  }
}
