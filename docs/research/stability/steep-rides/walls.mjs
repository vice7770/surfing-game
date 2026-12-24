/** How often the wall stands at all, from the `W` rows of `rides.ts` (one look every 0.2 s, up to 6 m ahead of the white): node walls.mjs <run.jsonl[.gz] ...>. A run counts each sea once, whichever starts it has. */
import { readRun, mid } from './count.mjs';

const f = (v, n = 0) => (Number.isFinite(v) ? v.toFixed(n) : '-'), seen = new Set(), all = new Map();
for (const file of process.argv.slice(2)) {
  const { control, walls, done } = readRun(file), sea = `${control.swell} ${control.seed}`; if (seen.has(sea)) continue; seen.add(sea);
  const crests = new Map(); for (const o of walls) for (const w of o.walls) (crests.get(w.id) ?? crests.set(w.id, []).get(w.id)).push({ t: o.t, x: w.front, at: w.at.filter(Boolean) });
  for (const rows of crests.values()) {
    // Whole: next to the white, or up to 6 m ahead of it, its share is over a half.
    const whole = rows.filter((o) => o.at.some((a) => a[0] > 0.5)), one = { sea, from: rows[0].x, seconds: whole.length * 0.2, metres: whole.length ? Math.abs(whole[0].x - whole.at(-1).x) : 0, high: Math.max(0, ...whole.flatMap((o) => o.at.filter((a) => a[0] > 0.5).map((a) => a[1]))), minutes: done ? (done.sea - control.from) / 60 : NaN };
    (all.get(control.swell) ?? all.set(control.swell, []).get(control.swell)).push(one);
  }
}
console.log('| | Seas | Waves with a white front on the reef | the wall stands whole on | for 5 s and more | those: seconds, middle | metres along, middle | highest, m, middle |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const [size, v] of all) { const whole = v.filter((o) => o.seconds > 0), long = v.filter((o) => o.seconds >= 5); console.log(`| ${size} | ${new Set(v.map((o) => o.sea)).size} | ${v.length} | ${whole.length} | ${long.length} | ${f(mid(long.map((o) => o.seconds)))} | ${f(mid(long.map((o) => o.metres)))} | ${f(mid(long.map((o) => o.high)), 1)} |`); }
