/**
 * The stands nearer to the reef beside the one of the 24 ways (`LINE.md`, 24 December, 23:10 UTC): node near.mjs <run.jsonl[.gz] ...> [--rides] [--json <file>]
 * (0) how many of the sea's waves gave somebody a stand; (a) down before the wall, split at 1.2 s after the stand; (b) from the stand to the foot, and the speed there; (c) how steep the front is under the board at the stand. The verdict itself is `hands.mjs --short`.
 */
import { writeFileSync } from 'node:fs';
import { group, mid, passes, readRun } from './count.mjs';
import { WANT, readHands } from './hands.mjs';

const WAYS = ['s0.5-n25-held', 's0.5-n25-let', 's0.5-n35-let', 's0.5-n35-held', 'r2-along'], DROP = 1.2, FAST = WANT.speed[0], f = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n) : '-'), spread = (v, n = 1) => (v.length ? `${f(mid(v), n)} (${f(Math.min(...v), n)} to ${f(Math.max(...v), n)})` : '-');
const args = process.argv.slice(2), rides = args.includes('--rides') && args.splice(args.indexOf('--rides'), 1).length > 0, json = args.includes('--json') ? args.splice(args.indexOf('--json'), 2)[1] : undefined;
const all = [], put = [];
for (const file of args) {
  const { control, surfers, I } = readRun(file), H = readHands(file), size = control.swell, sea = control.seed;
  for (const q of surfers) if (q.side === 'on') put.push({ size, sea, out: q.startOut, wave: q.put, stood: !!q.stood });
  for (const q of surfers) if (q.stood && q.side === 'on' && WAYS.includes(q.style)) {
    const h = H.find((o) => o.way === q.style && o.put === q.wave && o.x === q.startX && o.out === q.startOut);
    all.push({ size, sea, out: q.startOut, x: q.startX, put: q.wave, way: q.style, at: passes(q, I), slope: q.live[0][I.slopeBeach], startSpeed: q.live[0][I.throughWater], standZ: q.z0, end: q.end, how: q.how, before: h.before, foot: h.foot?.t, speed: h.foot?.speed, nose: h.foot?.nose, white: h.foot?.white, arrives: h.arrives, came: q.cameAt });
  }
}
// The same number for the same wave of a sea, whichever stand and run it was ridden from (`passes`, within 3 s).
for (const [, v] of group(all, (o) => `${o.size} ${o.sea}`)) { let first = -Infinity, n = 0; for (const o of [...v].sort((a, b) => a.at - b.at)) { if (o.at - first > 3) { n += 1; first = o.at; } o.wave = n; } }
const outs = [...new Set(all.map((o) => o.out))].sort((a, b) => b - a), waves = (v) => new Set(v.map((o) => `${o.size} ${o.sea}, ${o.wave}`)), one = (v) => [...group(v, (o) => `${o.sea}|${o.put}|${o.x}|${o.out}`).values()].map((w) => w[0]);
if (json) writeFileSync(json, all.map((o) => JSON.stringify(o)).join('\n') + '\n');
console.log(`Seas: ${[...new Set(all.map((o) => `${o.size} ${o.sea}`))].join(', ')}. ${all.length} rides of ${WAYS.length} ways.\n`);
console.log('| Stand | Times the surfers were put in | Waves with a stand | of these also ridden from the first stand | Surfers who stood up | (c) front under the board at the stand, deg toward the beach: middle (least to most) | middle of the waves | through the water at the stand, m/s |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const out of outs) { const v = all.filter((o) => o.out === out), p = put.filter((o) => o.out === out), s = one(v), w = waves(v), base = waves(all.filter((o) => o.out === outs[0])); console.log(`| ${out} m | ${new Set(p.map((o) => `${o.sea}|${o.wave}`)).size} | ${w.size} | ${[...w].filter((k) => base.has(k)).length} | ${s.length} | ${spread(s.map((o) => o.slope))} | ${f(mid([...group(s, (o) => `${o.sea}|${o.wave}`).values()].map((g) => mid(g.map((o) => o.slope)))))} | ${spread(s.map((o) => o.startSpeed))} |`); }
console.log(`\n| (a) Stand | Way | Rides | Down before the wall, first ${DROP} s after the stand | later | Up when it comes | on waves |\n| --- | --- | --- | --- | --- | --- | --- |`);
for (const out of outs) for (const way of [...WAYS, 'all five']) { const v = all.filter((o) => o.out === out && (way === 'all five' || o.way === way)), b = v.filter((o) => o.before); console.log(`| ${out} m | ${way} | ${v.length} | ${b.filter((o) => o.end <= DROP).length} | ${b.filter((o) => o.end > DROP).length} | ${v.filter((o) => o.came !== null).length} | ${waves(v.filter((o) => o.came !== null)).size} of ${waves(v).size} |`); }
console.log(`\n| (b) Stand | Way | At the foot, rides | on waves | s from the stand to the foot: middle (soonest to latest) | m/s there | ${FAST} m/s or more | nose there |\n| --- | --- | --- | --- | --- | --- | --- | --- |`);
for (const out of outs) for (const way of [...WAYS, 'all five']) { const v = all.filter((o) => o.out === out && o.foot !== undefined && (way === 'all five' || o.way === way)); console.log(`| ${out} m | ${way} | ${v.length} | ${waves(v).size} | ${spread(v.map((o) => o.foot), 2)} | ${spread(v.map((o) => o.speed))} | ${v.filter((o) => o.speed >= FAST).length} | ${spread(v.map((o) => o.nose), 0)} |`); }
console.log(`\n| (b) The foot comes, s after the stand | Rides, all stands | on waves | from ${outs.join(' / ')} m | m/s there: middle (least to most) | middle of the waves | ${FAST} m/s or more |\n| --- | --- | --- | --- | --- | --- | --- |`);
for (const [a, b] of [[0, 1.5], [1.5, 2], [2, 2.5], [2.5, 3], [3, 3.5], [3.5, 4], [4, 99]]) { const v = all.filter((o) => o.foot >= a && o.foot < b); console.log(`| ${b === 99 ? `${a} and later` : `${a} to ${b}`} | ${v.length} | ${waves(v).size} | ${outs.map((out) => v.filter((o) => o.out === out).length).join(' / ')} | ${spread(v.map((o) => o.speed))} | ${v.length ? f(mid([...group(v, (o) => `${o.sea}|${o.wave}`).values()].map((g) => mid(g.map((o) => o.speed))))) : '-'} | ${v.filter((o) => o.speed >= FAST).length} |`); }
if (rides) for (const o of all.sort((a, b) => a.sea - b.sea || a.wave - b.wave || b.out - a.out || b.x - a.x || WAYS.indexOf(a.way) - WAYS.indexOf(b.way))) console.log(`${o.size} ${o.sea}, wave ${o.wave}, ${o.out} m, x ${o.x}, ${o.way}: front ${f(o.slope)} deg; ${o.foot !== undefined ? `foot at ${f(o.foot, 2)} s, ${f(o.speed)} m/s, nose ${f(o.nose, 0)}, ${f(o.white)} m ahead of the white${o.arrives ? ' ARRIVES' : ''}` : o.before ? 'down before the wall' : 'not at the foot'}; ends ${f(o.end, 2)} (${o.how})`);
