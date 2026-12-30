// The led walks on the beach (long-watch.mjs --led with beach-path.js), stretch by stretch: node beach-read.mjs <run.json> [<run.json> …]
// real FPS = pictures a second x the sea's speed (at most 1); whole = the processor's work and the card's time for one picture, ms, in the middle and at 95 %.
import { readFileSync } from 'node:fs';
const at = (v, f) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(f * s.length))] : NaN; }, mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const NAMES = ['damp', 'dry', 'run', 'sit'], all = {};
for (const file of process.argv.slice(2)) {
  const r = JSON.parse(readFileSync(file, 'utf8')), led = r.led ?? [], rows = r.pictures ?? r.rows;
  const line = [`${file.split('/').pop().replace('.json', '')}`.padEnd(14)];
  for (let k = 0; k < NAMES.length; k += 1) {
    // The first 3 s of a stretch are left out: the surfer comes up to pace.
    const own = led.filter((l) => l[1] === k), from = own[0]?.[0] + 3000, to = own.at(-1)?.[0], ps = rows.filter((p) => p[0] >= from && p[0] <= to), walk = own.filter((l) => l[0] >= from);
    if (ps.length < 30) { line.push(`${NAMES[k]}: too short`); continue; }
    const wall = (ps.at(-1)[0] - ps[0][0]) / 1000, pps = (ps.length - 1) / wall, sea = (ps.at(-1)[5] - ps[0][5]) / wall, real = pps * Math.min(1, sea), whole = ps.map((p) => p[1] + p[2]);
    const one = { real, whole: at(whole, 0.5), high: at(whole, 0.95), work: at(ps.map((p) => p[2]), 0.5), card: at(ps.map((p) => p[1]), 0.5), width: 14.4 * mean(ps.map((p) => p[8])), firm: mean(walk.map((l) => l[4])), speed: at(walk.map((l) => l[5]), 0.5), head: at(walk.map((l) => l[6]).filter((v) => v != null), 0.5), way: Math.hypot(walk.at(-1)[2] - walk[0][2], 0) };
    ((all[r.arm] ??= {})[NAMES[k]] ??= []).push(one);
    line.push(`${NAMES[k]}: ${real.toFixed(1)} real, whole ${one.whole.toFixed(1)}/${one.high.toFixed(1)} (${one.work.toFixed(1)} + ${one.card.toFixed(1)}), width ${one.width.toFixed(0)}, firm ${one.firm.toFixed(2)}, ${one.speed.toFixed(2)} m/s, head ${one.head?.toFixed(2)}`);
  }
  console.log(line.join(' | '));
}
console.log('');
for (const [arm, by] of Object.entries(all)) console.log(arm.padEnd(8), NAMES.map((n) => { const v = by[n] ?? []; return v.length ? `${n} (${v.length}): ${mean(v.map((o) => o.real)).toFixed(1)} real, whole ${mean(v.map((o) => o.whole)).toFixed(1)}/${mean(v.map((o) => o.high)).toFixed(1)}, width ${mean(v.map((o) => o.width)).toFixed(0)}` : `${n}: none`; }).join(' | '));
