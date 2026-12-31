// Every second of a stored ride (dev only): how many pictures were really drawn in it, how fast the sea ran, how wide the picture was.
//   node seconds.mjs <goal, pictures a second> <ride.json> [more …] [--list]
// Real FPS of a second = the pictures drawn in it times the sea's speed (at most 1). It is slow under 85 % of the goal; a dip is a row of slow seconds.
// A picture the page left out has no line in the ride, so it counts as missing.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
const argv = process.argv.slice(2), list = argv.includes('--list'), [goal, ...files] = argv.filter((a) => !a.startsWith('--')), G = Number(goal);
const mid = (v, f = 0.5) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(f * s.length))] : NaN; };
let all = [], early = [], dips = [], rides = 0;
for (const file of files) {
  const ride = JSON.parse(readFileSync(file, 'utf8')), rows = ride.rows ?? ride.pictures; if (!rows?.length) { console.log(basename(file), 'no pictures'); continue; }
  const t0 = rows[0][0], n = Math.floor((rows.at(-1)[0] - t0) / 1000), sec = Array.from({ length: n }, () => ({ drawn: 0, sea0: NaN, sea1: NaN, w: [], gap: 0 }));
  let last = rows[0][0];
  for (const p of rows) { const k = Math.floor((p[0] - t0) / 1000); const gap = p[0] - last; last = p[0]; if (k >= n) break; const s = sec[k]; s.drawn += 1; if (Number.isNaN(s.sea0)) s.sea0 = p[5]; s.sea1 = p[5]; s.w.push(p[8]); s.gap = Math.max(s.gap, gap); }
  // The sea's clock moves by whole steps: its speed over the second and its two neighbours.
  const clock = sec.map((s) => s.sea0), speed = (k) => { const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 2); return Math.max(0, Math.min(1, (clock[b] - clock[a]) / (b - a))); };
  sec.forEach((s, k) => { s.speed = speed(k); s.pictures = s.drawn; s.drawn = Math.round(s.drawn * (s.speed > 0.97 ? 1 : s.speed)); });
  const slow = sec.map((s) => s.drawn < 0.85 * G);
  const found = []; for (let k = 0; k < n; k += 1) if (slow[k]) { let e = k; while (e + 1 < n && slow[e + 1]) e += 1; found.push([k, e - k + 1, Math.min(...sec.slice(k, e + 1).map((s) => s.drawn))]); k = e; }
  rides += 1; all.push(...sec.map((s) => s.drawn)); early.push(...sec.slice(0, 40).map((s) => s.drawn)); dips.push(...found.map((d) => [...d, basename(file)]));
  console.log(`${basename(file).padEnd(34)} ${String(n).padStart(4)} s: real FPS ${(sec.reduce((a, s) => a + s.drawn, 0) / n).toFixed(1)} (pictures ${(sec.reduce((a, s) => a + s.pictures, 0) / n).toFixed(1)}), lowest second ${Math.min(...sec.map((s) => s.drawn))}, slow seconds ${slow.filter(Boolean).length} (${found.map((d) => `${d[0]} s: ${d[1]} s down to ${d[2]}`).slice(0, 6).join('; ')}${found.length > 6 ? ' …' : ''}); width ${Math.min(...sec.flatMap((s) => s.w))} to ${Math.max(...sec.flatMap((s) => s.w))} %; longest gap ${Math.max(...sec.map((s) => s.gap))} ms`);
  if (list) sec.forEach((s, k) => console.log(`  ${String(k).padStart(3)} s  real ${String(s.drawn).padStart(3)}  drawn ${String(s.pictures).padStart(3)}  sea ${s.speed.toFixed(2)}  width ${mid(s.w)} %  gap ${s.gap} ms`));
}
if (rides > 1) console.log(`${rides} rides, ${all.length} s: ${(100 * all.filter((d) => d < 0.85 * G).length / all.length).toFixed(1)} % slow (the first 40 s of each: ${(100 * early.filter((d) => d < 0.85 * G).length / early.length).toFixed(1)} %), one second in a hundred at ${mid(all, 0.01)} or less, lowest ${Math.min(...all)}; ${dips.length} dips, the longest ${Math.max(0, ...dips.map((d) => d[1]))} s`);
