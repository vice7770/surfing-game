// score21.mjs <folder> <out>: the way-out count (value21.mjs) for every twentieth of a second of every ride with a turn in that folder. HOLD = 2 or 3.
import { writeFileSync } from 'node:fs';
import { open, index, ask, HOLD } from './value21.mjs';
const [fo, out] = process.argv.slice(2), d = open('all21'), ix = index(d), t0 = Date.now(), L = []; let few = 0, n = 0;
for (const r of d.rides) {
  if (r.fo !== fo || !(process.env.HANDS ? process.env.HANDS.split(',').includes(r.hand) : /-\d/.test(r.hand))) continue;
  const v = [];
  for (let i = r.start; i < r.start + r.n; i += 1) {
    if (d.t[i] < 0.2 - 1e-6 || !d.ok[i]) { v.push([+d.t[i].toFixed(3), 0, 0, 0]); continue; }
    let a; for (const R of [0.6, 0.75, 0.9, 1.1]) { a = ask(d, ix, i, R); if (a[0] >= 8) break; }
    n += 1; if (a[0] < 8) few += 1; v.push([+d.t[i].toFixed(3), a[0], a[1], +(a[2] || 0).toFixed(3)]);
  }
  L.push(JSON.stringify({ fo, z: r.z, sea: r.sea, wave: r.wave, hand: r.hand, T: r.T, lost: r.lost, watched: r.watched, v }));
}
writeFileSync(out, L.join('\n') + '\n'); console.log(fo, 'HOLD', HOLD, L.length, 'rides', n, 'moments, without eight waves', few, ((Date.now() - t0) / 1000).toFixed(0), 's');
