/**
 * Wave by wave: when the wall comes to the surfers who go along the wave, whether they are still up then, and what that arrival looks like beside the start of the whole ride of step 3.
 * node waves.mjs <found.jsonl> <run.jsonl[.gz] ...> [--check] [--json <file>] [--short]
 * For a surfer who is up it is the moment the wall comes to them (`count.mjs`: its share over a half at their place, its crest less than 12 m behind them). For one who is down already it is the moment the same wall
 * stands at the place along the shore where they fell: from the `W` rows (every 0.2 s, at 0, 4, 8 and 12 m ahead of the white, straight lines between). A wave's wall is followed by its own number from the moment its
 * crest is the surfers' crest. At its foot: `foot.mjs`'s reading (`footOf.mjs`), the one the whole ride's own numbers were taken at. `--check`: the second way tried on the surfers of the first. `--short`: one line a wave.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { group, mid, readRun, startOf } from './count.mjs';
import { faceAngle } from './faceAngle.mjs';
import { footOf } from './footOf.mjs';

const DEG = 180 / Math.PI, f = (v, n = 1) => (v === null || v === undefined || !Number.isFinite(v) ? '-' : v.toFixed(n));
const args = process.argv.slice(2), at = args.indexOf('--json'), json = at >= 0 ? args.splice(at, 2)[1] : undefined, check = args.includes('--check'), short = args.includes('--short'), [foundFile, ...files] = args.filter((a) => !a.startsWith('--'));
/** The wall at a place along the shore in one `W` row: its share, height, crest and foot there; undefined where it isn't told. */
function wallAtPlace(wall, x) {
  const d = Math.max(0, wall.front - x); if (d > 12 || wall.front - x < -12) return undefined;
  const k = Math.min(2, Math.floor(d / 4)), a = wall.at[k], b = wall.at[k + 1], s = (d - 4 * k) / 4; if (!a) return undefined;
  return b ? a.map((v, i) => v + (b[i] - v) * s) : s < 0.5 ? a : undefined;
}
/** The number of the wall of this surfer's wave: its crest is theirs, while they ride (or where theirs has run on to in the 6 s after). */
function wallOf(q, I, walls) {
  const votes = new Map(), last = q.live.at(-1);
  for (const row of walls) {
    const tS = row.t - q.standAt; if (tS < 0 || tS > last[I.tS] + 6) continue;
    const o = q.live.reduce((best, r) => (r[I.ahead] !== null && Math.abs(r[I.tS] - tS) < Math.abs((best?.[I.tS] ?? 99) - tS) ? r : best), undefined); if (!o) continue;
    const late = Math.max(0, tS - o[I.tS]), crest = o[I.z] - o[I.ahead] + (o[I.crestSpeed] ?? 0) * late; if (late > 0 && votes.size) break;
    for (const w of row.walls) { const c = w.at.find(Boolean)?.[2]; if (c !== undefined && Math.abs(c - crest) < 5 + late) votes.set(w.id, (votes.get(w.id) ?? 0) + 1); }
  }
  return [...votes].sort((a, b) => b[1] - a[1])[0]?.[0];
}
const F = readFileSync(foundFile, 'utf8').trim().split('\n').map((l) => JSON.parse(l)), FI = Object.fromEntries(F[0].cols.map((c, i) => [c, i])), found = footOf(F.filter((o) => o.kind === 'p').map((o) => o.p), FI);
const read = (o, I) => ({ speed: o[I.throughWater], way: Math.atan2(o[I.along], o[I.pace] - o[I.beach]) * DEG, nose: 180 - (o[I.nose] < -90 ? o[I.nose] + 360 : o[I.nose]), pitch: o[I.pitch], height: o[I.height], angle: faceAngle(o[I.share], o[I.height], o[I.toCrest] - o[I.toFoot]), share: o[I.share], up: o[I.high], white: o[I.whiteTo], water: o[I.slope], reserve: o[I.reserve] });
const all = [], gaps = [], stands = new Map();
for (const file of files) {
  const { surfers, walls, I } = readRun(file), mine = surfers.filter((o) => o.stood && o.side === 'on' && o.style.endsWith('-along'));
  for (const [crest, v] of group(mine, (q) => q.crest)) {
    const votes = new Map(); for (const q of v) { const id = wallOf(q, I, walls); if (id !== undefined) votes.set(id, (votes.get(id) ?? 0) + 1); }
    const id = [...votes].sort((a, b) => b[1] - a[1])[0]?.[0], rows = walls.map((row) => ({ t: row.t, wall: row.walls.find((w) => w.id === id) })).filter((r) => r.wall), whole = rows.filter((r) => r.wall.at[0]?.[0] > 0.5);
    const from = whole[0], stood = Math.min(...v.map((q) => q.standAt));
    stands.set(`${v[0].size} ${v[0].sea}, ${crest}`, { from: from?.wall.front, at: from && from.t - stood, to: whole.at(-1)?.wall.front, for: whole.length ? whole.at(-1).t - from.t : 0, votes: votes.size });
    const comesTo = (q, x, since) => rows.find((r) => r.t >= q.standAt + since && wallAtPlace(r.wall, x)?.[0] > 0.5)?.t;
    for (const q of v) {
      const here = q.came ? q.live.find((o) => o[I.tS] >= q.cameAt - 1e-6) : undefined, up = here ? q.live.filter((o) => o[I.tS] >= q.cameAt - 1e-6 && o[I.share] > 0.5 && o[I.toCrest] > -0.3 && o[I.toCrest] < 12) : [];
      const foot = here ? footOf(q.live, I) : undefined, t = q.came ? q.cameAt : comesTo(q, q.live.at(-1)[I.x], 0) - q.standAt;
      const steepest = up.length ? up.reduce((a, o) => Math.max(a, faceAngle(o[I.share], o[I.height], o[I.toCrest] - o[I.toFoot]) || 0), 0) : undefined;
      all.push({ size: q.size, sea: q.sea, wave: crest, put: q.wave, x: q.startX, out: q.startOut, start: startOf(q), hands: q.style.split('-')[0], end: q.end, how: q.how, fellX: q.live.at(-1)[I.x], came: q.came, comes: Number.isFinite(t) ? t : undefined, onFor: q.onFor, steepest, left: here ? Math.min(q.end, q.watched) - q.cameAt : undefined, ...(here ? { arrival: read(here, I) } : {}), ...(foot && foot.how !== 'only goes down' ? { foot: { t: foot.row[I.tS], ...read(foot.row, I) } } : {}) });
      if (q.came) { const again = comesTo(q, here[I.x], 0); gaps.push(again === undefined ? NaN : again - q.standAt - q.cameAt); }
    }
  }
}
if (check) { const v = gaps.filter(Number.isFinite).sort((a, b) => a - b); console.log(`the second way on the ${gaps.length} surfers of the first: found for ${v.length}, ${f(mid(v), 2)} s apart in the middle, ${f(v[0], 2)} to ${f(v.at(-1), 2)}; within 0.3 s: ${v.filter((d) => Math.abs(d) <= 0.3).length}`); }
if (json) writeFileSync(json, all.map((o) => JSON.stringify(o)).join('\n') + '\n');
const span = (v, n = 1) => { const w = v.filter((x) => x !== undefined && x !== null && Number.isFinite(x)); if (!w.length) return '-'; const a = Math.min(...w).toFixed(n), b = Math.max(...w).toFixed(n); return a === b ? a : `${a} to ${b}`; };
const need = read(found.row, FI), order = (a, b) => (a.size < b.size ? -1 : a.size > b.size ? 1 : a.sea - b.sea || a.wave - b.wave), waves = [...group([...all].sort(order), (o) => `${o.size} ${o.sea}, ${o.wave}`)];
const past = (v) => v.every((o) => !o.came && o.comes === undefined) && stands.get(`${v[0].size} ${v[0].sea}, ${v[0].wave}`).at < 0;
const cells = (v) => { const a = v.map((o) => o.arrival).filter(Boolean), g = v.map((o) => o.foot).filter(Boolean); return `${span(a.map((o) => o.speed))} | ${span(g.map((o) => o.speed))} | ${span(a.map((o) => o.way), 0)} | ${span(g.map((o) => o.way), 0)} | ${span(a.map((o) => o.height))} | ${span(a.map((o) => o.angle), 0)} | ${span(v.map((o) => o.steepest), 0)} | ${span(a.map((o) => o.white))} |`; };
const heads = 'Through the water when it comes, m/s | at its foot | Way when it comes, deg from straight up the wave | at its foot | Wall, m high | Face when it comes, deg | the steepest while they are up | Ahead of the white, m |', rule = ' --- | --- | --- | --- | --- | --- | --- | --- |';
const needs = `- | ${f(need.speed)} | - | ${f(need.way, 0)} | ${f(need.height)} | - | about 69 | 5.1 |`;
if (short) {
  console.log('| Size, sea, wave | The wall first stands at x, s after the stand | Starts whose surfers it finds up | It comes at, s after the stand | Up then, rides | ' + heads + '\n| --- | --- | --- | --- | --- |' + rule);
  for (const [name, v] of waves) { const s = stands.get(name), met = v.filter((o) => o.came); console.log(`| ${name} | ${s.from === undefined ? 'never' : `${f(s.from, 0)}, ${f(s.at)}`} | ${[...new Set(met.map((o) => o.x))].sort((a, b) => b - a).join(', ') || 'none'} | ${past(v) ? 'before the stand' : span((met.length ? met : v).map((o) => o.comes))} | ${met.length} of ${v.length} | ${cells(met)}`); }
  console.log(`| The whole ride of step 3, at the foot of the test wall | | | | | ${needs}`);
} else {
  console.log('| Size, sea, wave | Start, x | Down at, s after the stand (R2 / pump) | The wall comes at, s | Up then (R2 / pump) | ' + heads + '\n| --- | --- | --- | --- | --- |' + rule);
  for (const [name, v] of waves) for (const [x, w] of [...group(v, (o) => o.x)].sort((a, b) => b[0] - a[0])) { w.sort((a, b) => (a.hands < b.hands ? 1 : -1)); console.log(`| ${name} | ${x} | ${w.map((o) => (o.end === null ? 'up' : f(o.end))).join(' / ')} | ${w.some((o) => o.comes !== undefined) ? span(w.map((o) => o.comes)) : past(w) ? 'before the stand' : 'never there'} | ${w.map((o) => (o.came ? 'yes' : 'no')).join(' / ')} | ${cells(w)}`); }
  console.log(`| The whole ride of step 3, at the foot of the test wall | | | | | ${needs}`);
}
for (const size of ['big', 'medium']) {
  const v = all.filter((o) => o.size === size), met = v.filter((o) => o.came), of = [...group(v, (o) => `${o.sea}, ${o.wave}`).values()], g = v.map((o) => o.foot).filter(Boolean); if (!v.length) continue;
  console.log(`\n${size}: ${met.length} of ${v.length} rides up when the wall comes, on ${of.filter((w) => w.some((o) => o.came)).length} of ${of.length} waves; by start ${[...group(v, (o) => o.x)].sort((a, b) => b[0] - a[0]).map(([x, w]) => `x ${x}: ${w.filter((o) => o.came).length} of ${w.length}`).join(', ')}; the middle ride ${f(mid(met.map((o) => o.comes)))} s after the stand; ${met.filter((o) => o.arrival.white > 0).length} ahead of the white.`);
  console.log(`  down before it comes: ${v.filter((o) => !o.came && o.comes !== undefined).length} (down ${f(mid(v.filter((o) => !o.came && o.comes !== undefined).map((o) => o.comes - o.end)))} s too early in the middle); the wall never stands where they fell, or the white had passed before the stand: ${v.filter((o) => !o.came && o.comes === undefined).length}.`);
  const row = (what, w) => w.length && console.log(`  ${what}, ${w.length} rides, middle (least to most): ${f(mid(w.map((o) => o.speed)))} m/s (${span(w.map((o) => o.speed))}), way ${f(mid(w.map((o) => o.way)), 0)} deg (${span(w.map((o) => o.way), 0)}), wall ${f(mid(w.map((o) => o.height)))} m (${span(w.map((o) => o.height))}), face ${f(mid(w.map((o) => o.angle)), 0)} deg (${span(w.map((o) => o.angle), 0)}), ahead of the white ${f(mid(w.map((o) => o.white)))} m (${span(w.map((o) => o.white))}).`);
  row('when it comes', met.map((o) => o.arrival)); row('when it comes, ahead of the white', met.map((o) => o.arrival).filter((o) => o.white > 0)); row('at its foot', g);
  if (met.length) console.log(`  the steepest while they are up: ${f(mid(met.map((o) => o.steepest)), 0)} deg in the middle (${span(met.map((o) => o.steepest), 0)}); still up for ${f(mid(met.map((o) => o.left)))} s after it came (${span(met.map((o) => o.left))}).`);
}
const near = all.filter((o) => o.came && o.arrival.white > 0).map((o) => ({ o, off: Math.hypot((o.arrival.speed / need.speed - 1) / 0.05, (o.arrival.way - need.way) / 5, (o.arrival.white - 5.1) / 0.3) })).sort((a, b) => a.off - b.off).slice(0, 4);
console.log(`\nThe nearest to the whole ride when the wall comes: ${near.map(({ o }) => `${o.size} ${o.sea}, ${o.wave} x ${o.x} ${o.hands}: ${f(o.arrival.speed)} m/s, ${f(o.arrival.way, 0)} deg, ${f(o.arrival.white)} m ahead of the white, wall ${f(o.arrival.height)} m, face ${f(o.arrival.angle, 0)} then ${f(o.steepest, 0)} deg`).join('; ')}.`);
