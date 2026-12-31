// Where a steep wall stands while the crest runs slowly: node slow-crest.mjs <today.jsonl> … (rows of reef-corner.mjs). Counts places (one metre along the wave, one look, ten a second) with 55 degrees and more by the pace of the crest there (a straight line through its place at that x over 0.2 s to either side).
import { readFileSync } from 'node:fs';
const X = 0, CREST = 1, HALF = 2, HEIGHT = 5, DEG = 7, BINS = [0, 4, 5, 6, 7, 8, 9, 99], f = (x, n = 1) => x.toFixed(n);
const total = Array(BINS.length - 1).fill(0), slow = [];
for (const file of process.argv.slice(2)) {
  const rows = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l)), startX = rows[0].startX, byId = new Map();
  for (const l of rows) if (l.kind === 'look') (byId.get(l.id) ?? byId.set(l.id, []).get(l.id)).push(l);
  for (const [id, looks] of byId) {
    const tracks = new Map(); for (const l of looks) for (const c of l.at) (tracks.get(c[X]) ?? tracks.set(c[X], []).get(c[X])).push({ t: l.t, c, full: l.full });
    const at = new Map();
    for (const [x, track] of tracks) for (const p of track) { if (!p.full || p.c[DEG] === null || p.c[DEG] < 55) continue;
      const near = track.filter((q) => Math.abs(q.t - p.t) <= 0.2001); if (near.length < 7) continue;
      const mt = near.reduce((a, q) => a + q.t, 0) / near.length, slope = (k) => { const my = near.reduce((a, q) => a + q.c[k], 0) / near.length; let a = 0, b = 0; for (const q of near) { a += (q.t - mt) * (q.c[k] - my); b += (q.t - mt) ** 2; } return a / b; };
      const v = slope(CREST); total[BINS.findIndex((b, i) => v < BINS[i + 1])]++;
      if (v <= 5) (at.get(p.t) ?? at.set(p.t, []).get(p.t)).push({ x, v, h: p.c[HEIGHT], half: slope(HALF) }); }
    // Looks in which the slow steep piece is 5 m long or longer in a row.
    const good = [...at].map(([t, list]) => { list.sort((a, b) => a.x - b.x); let best = [], run = []; for (const q of list) { run = run.length && q.x - run.at(-1).x <= 1.01 ? [...run, q] : [q]; if (run.length > best.length) best = run; } return { t, run: best }; }).filter((l) => l.run.length >= 5).sort((a, b) => a.t - b.t);
    if (good.length >= 3) { const all = good.flatMap((l) => l.run); slow.push({ sea: rows[0].seed, id, seconds: good.length / 10, from: good[0].t, to: good.at(-1).t, along: [startX - Math.max(...all.map((q) => q.x)), startX - Math.min(...all.map((q) => q.x))], height: all.map((q) => q.h).sort((a, b) => a - b)[all.length >> 1], pace: all.map((q) => q.v).sort((a, b) => a - b)[all.length >> 1] }); } } }
const sum = total.reduce((a, b) => a + b, 0); console.log(`${sum} places with 55 degrees: ` + total.map((n, i) => `${BINS[i]}${i === BINS.length - 2 ? ' and more' : ` to ${BINS[i + 1]}`}: ${f(100 * n / sum)} %`).join(', '));
for (const s of slow) console.log(`Big ${s.sea}: ${f(s.seconds)} s of a wall 5 m long with the crest at 5 m/s or less, sea seconds ${f(s.from)} to ${f(s.to)}, ${f(s.along[0], 0)} to ${f(s.along[1], 0)} m along, crest ${f(s.pace)} m/s, height ${f(s.height, 2)} m`);
