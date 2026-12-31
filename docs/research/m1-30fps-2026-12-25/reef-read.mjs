// The steep wall at the reef, wave by wave, side by side: node reef-read.mjs [--json <out.json>] [--rides <the report's rows of that sea>] [--least 5] [--at 55] [--table] <today.jsonl> [<other.jsonl> …]
// The clock is the moment the wave's surfers stand up (`stand` in the file, or the report's rows). A wave is told by its crest coming onto the reef: the first place along it where the crest passes the reef's edge.
// "stands": a run of `least` metres and more along the wave where the steepest metre across shore has `at` degrees or more; ten looks a second. "along": metres from the surfers' start, the way they ride.
// Paces, m/s: a straight line through the crest's (the half height's) place at one x over 0.2 s to either side; the middle of all such places and looks.
//   corner: the crest within 5 m before the reef's edge, on the first 15 m of the reef   edge: the same along the whole reef, 2 to 6 m from the white   wall: 2 to 6 m from the white where the wall has half its shape or more   floor: the crest 25 to 10 m before the edge
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
const args = process.argv.slice(2), take = (name, or) => { const at = args.indexOf(`--${name}`); return at < 0 ? or : args.splice(at, 2)[1]; }, flag = (name) => { const at = args.indexOf(`--${name}`); if (at >= 0) args.splice(at, 1); return at >= 0; };
const table = flag('table'), jsonOut = take('json'), LEAST = Number(take('least', 5)), AT = Number(take('at', 55)), rides = take('rides'), files = args, f = (x, n = 1) => (Number.isFinite(x) ? x.toFixed(n) : '-');
const mid = (v, p = 0.5) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; }, sum = (v) => v.reduce((a, b) => a + b, 0), rowsOf = (file) => readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const X = 0, CREST = 1, HALF = 2, SHARE = 4, HEIGHT = 5, EDGE = 6, DEG = 7;
/** The longest unbroken run of metres with `at` degrees or more, and its two ends. */
const run = (columns, at) => { let best = [0, NaN, NaN], from = -1; columns.forEach((c, i) => { if (c[DEG] !== null && c[DEG] >= at) { if (from < 0) from = i; if (i - from + 1 > best[0]) best = [i - from + 1, columns[from][X], c[X]]; } else from = -1; }); return best; };
function side(file) {
  const rows = rowsOf(file), control = rows[0], byId = new Map();
  for (const l of rows) if (l.kind === 'look') (byId.get(l.id) ?? byId.set(l.id, []).get(l.id)).push(l);
  const stands = [...new Set(rows.filter((r) => r.kind === 'stand').map((r) => r.stand).concat(rides ? rowsOf(rides).filter((r) => r.kind === 'summary' && r.standSea !== null).map((r) => r.standSea) : []))].sort((a, b) => a - b);
  const waves = [];
  for (const looks of byId.values()) {
    const tracks = new Map(), crossed = new Map();
    for (const l of looks) for (const c of l.at) { const track = tracks.get(c[X]) ?? tracks.set(c[X], []).get(c[X]), p = track.at(-1); if (p && p.edge < 0 && c[EDGE] >= 0 && l.t - p.t < 0.2 && !crossed.has(c[X])) crossed.set(c[X], l.t); track.push({ t: l.t, zc: c[CREST], half: c[HALF], share: c[SHARE], height: c[HEIGHT], edge: c[EDGE], ahead: l.way * (c[X] - l.white) }); }
    // On the reef itself (x 55 to -45; its ends fade out over 12 m).
    const on = [...crossed].filter(([x]) => x <= 55 && x >= -45).sort((a, b) => a[1] - b[1]); if (on.length < 10) continue;
    const paces = [];
    for (const [x, track] of tracks) for (const p of track) {
      const near = track.filter((q) => Math.abs(q.t - p.t) <= 0.2001); if (near.length < 7) continue;
      const mt = sum(near.map((q) => q.t)) / near.length, slope = (key) => { const my = sum(near.map((q) => q[key])) / near.length; let a = 0, b = 0; for (const q of near) { a += (q.t - mt) * (q[key] - my); b += (q.t - mt) ** 2; } return a / b; };
      paces.push({ x, ...p, crest: slope('zc'), mid: slope('half') });
    }
    waves.push({ enters: { x: on[0][0], t: on[0][1] }, looks: looks.filter((l) => l.full), white: looks.map((l) => [l.t, l.white]), paces, from: looks[0].t, to: looks.at(-1).t });
  }
  waves.sort((a, b) => a.enters.t - b.enters.t);
  // Each stand belongs to one wave: the crest comes onto the reef 7 to 12 s after it, 9.3 in the middle.
  for (const stand of stands) { const best = waves.filter((w) => !w.stand && w.enters.x >= 30 && w.enters.t - stand >= 7 && w.enters.t - stand <= 12).sort((a, b) => Math.abs(a.enters.t - stand - 9.3) - Math.abs(b.enters.t - stand - 9.3))[0]; if (best) best.stand = stand; }
  // Two crests that come onto the reef within a second and a half of each other: the surfers may stand on either.
  for (const w of waves) if (!w.stand && w.enters.x >= 30) { const twin = waves.find((v) => v.stand && !v.twin && Math.abs(v.enters.t - w.enters.t) < 1.5); if (twin) { w.stand = twin.stand; w.twin = twin.twin = Math.abs(twin.enters.t - w.enters.t); } }
  return { name: basename(file, '.jsonl'), control, placed: rows.filter((r) => r.kind === 'placed').map((r) => r.placed), stands, waves };
}
const sides = files.map(side), [first] = sides, startX = first.control.startX;
const steep = (w, at) => { const s = w.looks.map((l) => ({ t: l.t, n: run(l.at, at) })).filter((l) => l.n[0] >= LEAST); return { seconds: s.length / 10, first: s[0], last: s.at(-1), most: s.length ? Math.max(...s.map((l) => l.n[0])) : 0, area: sum(w.looks.map((l) => l.at.filter((c) => c[DEG] !== null && c[DEG] >= at).length)) / 10 }; };
const CORNER = (p) => p.edge >= -5 && p.edge <= 0 && p.x <= 55 && p.x > 40, EDGES = (p) => p.edge >= -5 && p.edge <= 0 && p.x <= 55 && p.x >= -45 && p.ahead >= 2 && p.ahead <= 6, WALL = (p) => p.ahead >= 2 && p.ahead <= 6 && p.share >= 0.5 && p.x <= 55, FLOOR = (p) => p.edge >= -25 && p.edge <= -10 && p.x >= -45 && p.x <= 80;
const pace = (list, inside) => { const v = list.filter(inside); return v.length < 5 ? [NaN, NaN, NaN, 0] : [mid(v.map((p) => p.crest)), mid(v.map((p) => p.mid)), mid(v.map((p) => p.height)), v.length]; };
const both = ([a, b]) => `${f(a)} / ${f(b)}`;
const topOf = (w) => Math.max(0, ...w.looks.flatMap((l) => l.at.map((c) => c[DEG] ?? 0)));
const partner = (s, w) => { let best; for (const v of s.waves) { const at = new Map(v.white.map(([t, x]) => [t.toFixed(2), x])), d = w.white.filter(([t]) => at.has(t.toFixed(2))).map(([t, x]) => Math.abs(at.get(t.toFixed(2)) - x)); if (d.length >= 20 && Math.abs(v.enters.t - w.enters.t) < 3 && (!best || mid(d) < best[0])) best = [mid(d), v]; } return best && best[0] < 25 ? best[1] : undefined; };
const line = (w, stand) => { if (!w) return 'no such wave'; const s = steep(w, AT), t0 = stand ?? w.enters.t, after = (l) => f(l.t - t0), along = (x) => f(startX - x, 0);
  return `${s.seconds ? `${f(s.seconds)} s, ${after(s.first)} to ${after(s.last)}, ${along(s.first.n[1])} to ${along(s.last.n[2])} m along, ${s.most} m at most` : `never (${f(topOf(w), 0)} at most)`}`.padEnd(52) + ` | ${f(steep(w, 50).seconds)}, ${f(steep(w, 45).seconds)}`.padEnd(14) + ` | ${both(pace(w.paces, CORNER))}`.padEnd(14) + ` | ${both(pace(w.paces, EDGES))}`.padEnd(14) + ` | ${both(pace(w.paces, WALL))}`.padEnd(14) + ` | ${both(pace(w.paces, FLOOR))}`.padEnd(14) + ` | ${f(pace(w.paces, CORNER)[2], 2)}, ${f(pace(w.paces, EDGES)[2], 2)}`; };
console.log(`${first.control.swell} seed ${first.control.seed}, surfers start at x ${startX}; the waves come ${sides.every((s) => s.placed.join() === first.placed.join()) ? 'at the same moments on all sides' : `at other moments: ${sides.map((s) => `${s.name} ${s.placed.length} waves`).join(', ')}`}`);
console.log(`${AT} degrees along ${LEAST} m or more (seconds after the stand; * after the crest came onto the reef) | the same at 50 and at 45 degrees, s | crest / half height, m/s: at the corner | at the edge, 2 to 6 m from the white | on the wall, 2 to 6 m from the white | on the even floor | height at the corner, at the edge, m`);
for (const w of first.waves) { const others = sides.map((s) => (s === first ? w : partner(s, w))); if (others.every((v) => !v || topOf(v) < 40)) continue;
  console.log(`${w.stand ? `surfers stand at ${f(w.stand, 2)}${w.twin ? ` on this crest or its neighbour, ${f(w.twin)} s apart` : ''}` : `nobody stands *`}; crest on the reef at ${f(w.enters.t)}, x ${w.enters.x}`); sides.forEach((s, i) => console.log(`  ${s.name.padEnd(14)} ${line(others[i], w.stand)}`)); }
console.log('in all, waves the surfers stood on first:');
for (const s of sides) for (const [what, list] of [['ridden', s.waves.filter((w) => w.stand)], ['all', s.waves]]) { const p = list.flatMap((w) => w.paces), q = (inside) => { const v = list.map((w) => pace(w.paces, inside)).filter((v) => v[3]); return `${f(mid(v.map((x) => x[0])), 1)} / ${f(mid(v.map((x) => x[1])), 1)}`; };
  console.log(`  ${s.name.padEnd(14)} ${what.padEnd(6)} ${String(list.length).padStart(2)} waves: ${f(sum(list.map((w) => steep(w, AT).seconds)))} s of ${AT} degrees on ${list.filter((w) => steep(w, AT).seconds > 0).length}; ${f(sum(list.map((w) => steep(w, 45).seconds)))} s of 45; the middle wave's crest / half height ${q(CORNER)} at the corner, ${q(EDGES)} at the edge, ${q(WALL)} on the wall, ${q(FLOOR)} on the even floor${table ? `; fastest tenth of the crest at the edge ${f(mid(p.filter(EDGES).map((x) => x.crest), 0.9))}` : ''}`); }
// How far each side is from the first, wave by wave: the waves with a wall of 45 degrees or more on either.
for (const s of sides.slice(1)) { const pairs = first.waves.map((w) => [w, partner(s, w)]).filter(([w, v]) => v && (steep(w, 45).seconds > 0 || steep(v, 45).seconds > 0)), off = (of) => { const v = pairs.map(([w, u]) => Math.abs(of(w) - of(u))).filter(Number.isFinite); return v.length ? `${f(mid(v), 2)} (${f(Math.max(...v), 2)})` : '-'; }, alone = pairs.filter(([w, v]) => (steep(w, AT).seconds > 0) !== (steep(v, AT).seconds > 0));
  console.log(`${s.name} against ${first.name}, ${pairs.length} waves, the middle one (and the furthest): seconds of ${AT} degrees ${off((w) => steep(w, AT).seconds)}, of 50 ${off((w) => steep(w, 50).seconds)}, of 45 ${off((w) => steep(w, 45).seconds)}; the first moment of ${AT} ${off((w) => steep(w, AT).first?.t ?? NaN)} s; crest at the corner ${off((w) => pace(w.paces, CORNER)[0])} m/s, at the edge ${off((w) => pace(w.paces, EDGES)[0])}, on the wall ${off((w) => pace(w.paces, WALL)[0])}; half height at the corner ${off((w) => pace(w.paces, CORNER)[1])}; height at the corner ${off((w) => pace(w.paces, CORNER)[2])} m; ${AT} degrees on one side only: ${alone.length}${alone.length ? ` (${alone.map(([w, v]) => `crest on the reef at ${f(w.enters.t)}: ${f(steep(w, AT).seconds)} and ${f(steep(v, AT).seconds)} s`).join('; ')})` : ''}`); }
// The same numbers as rows, one a wave and side, for a table made elsewhere (corner-table.mjs).
if (jsonOut) { const numbers = (w) => { if (!w) return null; const s = steep(w, AT), at = (inside) => pace(w.paces, inside).slice(0, 3).map((v) => (Number.isFinite(v) ? +v.toFixed(2) : null)); return { seconds: s.seconds, first: s.first?.t ?? null, last: s.last?.t ?? null, from: s.first ? startX - s.first.n[1] : null, to: s.last ? startX - s.last.n[2] : null, most: s.most, top: +topOf(w).toFixed(1), at50: steep(w, 50).seconds, at45: steep(w, 45).seconds, enters: w.enters, corner: at(CORNER), edge: at(EDGES), wall: at(WALL), floor: at(FLOOR) }; };
  writeFileSync(jsonOut, JSON.stringify({ seed: first.control.seed, swell: first.control.swell, startX, sides: sides.map((s) => s.name), waves: first.waves.map((w) => ({ stand: w.stand ?? null, twin: w.twin ?? null, enters: w.enters, sides: sides.map((s) => numbers(s === first ? w : partner(s, w))) })) }) + '\n'); }
