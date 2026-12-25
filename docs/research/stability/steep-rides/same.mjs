/** The two checks of `LINE.md`. `node same.mjs runs <with the wall's sea> <switch left out>`: the surfers without the wall, row by row. `node same.mjs stored <run ...> <ends.jsonl[.gz]>`: `r2-along` without the wall from the game's start against the stored `r2-0.5` of `first-turn-new-waves` (new map). */
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const lines = (file) => { const raw = readFileSync(file); return (file.endsWith('.gz') ? gunzipSync(raw) : raw).toString().trim().split('\n').map((l) => JSON.parse(l)); };
const [kind, ...files] = process.argv.slice(2);
if (kind === 'runs') {
  const [A, B] = files.map(lines), key = (o) => `${o.kind}|x ${o.at0}|${o.wave}|${o.style}`, put = (L) => { const c = L[0], m = new Map(); for (const o of L) if (['p', 'stand', 'end'].includes(o.kind) && o.side === 'off') { const at = c.starts[o.start], k = key({ ...o, at0: `${at.x}:${at.z}` }); (m.get(k) ?? m.set(k, []).get(k)).push(o); } return m; };
  const a = put(A), b = put(B), wall = ['share', 'height', 'whiteTo', 'toCrest', 'toFoot', 'pace', 'high'].map((k) => A[0].cols.indexOf(k)); let rides = 0, rows = 0, off = 0;
  // A run with the switch left out has no wall to measure from: those seven numbers are left out of the comparison, for they say nothing of the ride.
  const bare = (o) => (o.p ? o.p.map((v, i) => (wall.includes(i) ? 0 : v)) : { ...o, start: 0, side: 0 });
  // Where one of the two runs stopped watching sooner, the rides are compared as long as both were watched, and their ends are not.
  let shorter = 0;
  for (const [k, v] of a) {
    const w = b.get(k); if (!w) continue; if (k.startsWith('end')) rides += 1;
    if (k.startsWith('end') && v[0].up !== w[0].up && ((v[0].fell === null && v[0].up < w[0].up) || (w[0].fell === null && w[0].up < v[0].up))) { shorter += 1; continue; }
    const n = Math.min(v.length, w.length);
    for (let i = 0; i < n; i += 1) { rows += 1; if (JSON.stringify(bare(v[i])) !== JSON.stringify(bare(w[i]))) { off += 1; if (off < 4) console.log('differs', k, i, JSON.stringify(bare(v[i])).slice(0, 300), JSON.stringify(bare(w[i])).slice(0, 300)); } }
    if (v.length !== w.length && k.startsWith('p')) { const e = (m) => m.get(k.replace(/^p/, 'end'))?.[0], x = e(a), y = e(b), less = v.length < w.length ? x : y; if (!less || less.fell !== null) { off += 1; console.log('another number of rows', k, v.length, w.length); } }
  }
  console.log(`${rides} rides in both, ${rows} rows compared, ${off} differ; ${shorter} watched for less time in one of them`);
} else if (kind === 'copies') {
  // `node same.mjs copies <dry run> <run ...>`: the ways ridden as copies of one surfer (the dry run's first start) against the same ways ridden each by a surfer of its own (its other starts, at the same place), and against other runs that have the same place, wave and way. Row by row, as long as both were watched. A run whose starts are all different places is compared with the other runs from all of them.
  const [dry, ...others] = files, A = lines(dry), at = (L, o) => `${L[0].starts[o.start].x}:${L[0].starts[o.start].z}`, put = (L, want) => { const m = new Map(); for (const o of L) if (['p', 'stand', 'end'].includes(o.kind) && o.side === 'on' && want(o)) { const k = `${at(L, o)}|wave ${o.wave}|${o.style}${o.wait ? `|pressed ${o.wait} s after the cue` : ''}`; (m.get(k) ?? m.set(k, []).get(k)).push(o); } return m; };
  const bare = (o) => { if (o.p) return o.p; const { wait, cue, ...rest } = o; return { ...rest, start: 0 }; }, places = A[0].starts.map((s) => `${s.x}:${s.z}`), twice = new Set(places).size < places.length, copies = put(A, (o) => !twice || o.start === 0);
  let rides = 0, rows = 0, off = 0, shorter = 0;
  const compare = (name, b) => { for (const [k, w] of b) { const v = copies.get(k); if (!v) continue; rides += 1;
    const short = (m) => m.find((o) => o.kind === 'end'), x = short(v), y = short(w), cut = x && y && x.up !== y.up && ((x.fell === null && x.up < y.up) || (y.fell === null && y.up < x.up)), p = [v, w].map((m) => m.filter((o) => o.kind === 'p')), n = Math.min(...p.map((m) => m.length)); let bad = 0;
    for (let i = 0; i < n; i += 1) { rows += 1; if (JSON.stringify(bare(p[0][i])) !== JSON.stringify(bare(p[1][i]))) bad += 1; }
    for (const kindOf of cut ? ['stand'] : ['stand', 'end']) { rows += 1; if (JSON.stringify(bare(v.find((o) => o.kind === kindOf) ?? {})) !== JSON.stringify(bare(w.find((o) => o.kind === kindOf) ?? {}))) bad += 1; }
    if (cut) shorter += 1; else if (p[0].length !== p[1].length) bad += 1;
    off += bad; console.log(`${name}: ${k}: ${n} rows, ${bad} differ${cut ? ' (watched for less time in one of them)' : ''}`); } };
  if (twice) for (const start of A[0].starts.keys()) if (start > 0) compare(`its own surfer (start ${start})`, put(A, (o) => o.start === start));
  others.forEach((file, i) => compare(`run ${i + 1}`, put(lines(file), () => true)));
  console.log(`${rides} rides compared, ${rows} rows, ${off} differ; ${shorter} watched for less time in one of them`);
} else {
  const ends = lines(files.pop()); let n = 0, same = 0;
  for (const file of files) {
    const L = lines(file), c = L[0], run = `${c.swell === 'big' ? 'B' : 'M'}${c.seed}n`, start = c.starts.findIndex((s) => s.x === c.game.x && s.z === c.game.z);
    for (const o of L) if (o.kind === 'end' && o.start === start && o.side === 'off' && o.style === 'r2-along') {
      const was = ends.find((e) => e.kind === 'end' && e.run === run && e.start === 0 && e.wave === o.wave && e.style === 'r2-0.5'); if (o.stand === null && !was) continue; // copies are made only of surfers who asked for the pop-up
      n += 1;
      // Lost the board while getting up: the stored line tells the fall from where the surfer was put in, this one leaves it out.
      if (was && was.stand === null && o.stand === null) { if (was.pop === o.pop && was.cause === o.cause) same += 1; else console.log('differs', run, 'wave', o.wave, JSON.stringify(was).slice(0, 260), JSON.stringify(o)); continue; }
      const fell = was?.fell === null || was?.fell === undefined ? null : Number((was.fell - was.stand).toFixed(2)), cap = 6, mine = o.fell !== null && o.fell <= cap ? o.fell : null, good = was && was.pop === o.pop && was.stand === o.stand && (fell === null ? mine === null : mine !== null && Math.abs(fell - mine) < 0.011) && was.cause === (mine === null ? was.cause : o.cause);
      if (good) same += 1; else console.log('differs', run, 'wave', o.wave, 'stored', JSON.stringify(was)?.slice(0, 260), 'now', JSON.stringify(o));
    }
  }
  console.log(`${same} of ${n} surfers end as stored`);
}
