/**
 * The player's own later press: does it bring the surfer to the wall's foot as `LINE.md` asks (25 December 2026, 08:45 UTC)? node press.mjs <run.jsonl[.gz] ...> [--json <file>]. Runs with `WAITS`; left and right foot forward are told apart.
 * First the pop-ups for each press, then the rides, then the verdict: a press passes if one way arrives on at least a third of the waves that count, those on which somebody stood up with today's press or with this one.
 * Last, asked after the count, so it describes and decides nothing: who stands on a flatter and on a steeper front, and how many still ride at one and the same moment after the cue.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { group, mean, mid, signs } from './count.mjs';
import { WANT, readHands } from './hands.mjs';
import { readPops, waves } from './popups.mjs';

const f = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n) : '-'), spread = (v, n = 1) => { const w = v.filter((x) => Number.isFinite(x)); return w.length ? `${f(mid(w), n)} (${f(Math.min(...w), n)} to ${f(Math.max(...w), n)})` : '-'; };
const args = process.argv.slice(2), json = args.includes('--json') ? args.splice(args.indexOf('--json'), 2)[1] : undefined;
const rides = args.flatMap(readHands).map((h) => ({ kind: 'ride', size: h.size, sea: h.sea, foot: h.stance === 'regular' ? 'left' : 'right', wait: h.wait, way: h.way, x: h.x, put: h.put, wave: h.wave, end: Number.isFinite(h.end) ? h.end : null, up5: h.up5, came: h.cameAt, at: h.foot?.t ?? null, speed: h.foot?.speed ?? null, nose: h.foot?.nose ?? null, white: h.foot?.white ?? null, arrives: h.arrives }));
const pops = args.flatMap(readPops).map((p) => ({ ...p, kind: 'pop' }));
// Every cue once, for each press: who was still there to press.
const cues = args.flatMap((file) => { const raw = readFileSync(file), L = (file.endsWith('.gz') ? gunzipSync(raw) : raw).toString().trim().split('\n').map((l) => JSON.parse(l)), one = new Map(); if (!L[0].waits) throw new Error(`${file}: a run without a later press`); for (const o of L) if (o.kind === 'end' && o.side === 'on' && o.cue !== null) { const foot = o.style.includes('@') ? 'right' : 'left', key = `${o.start}|${o.wave}|${foot}|${o.wait}`; one.set(key, { kind: 'cue', size: L[0].swell, sea: L[0].seed, foot, wait: o.wait, x: L[0].starts[o.start].x, put: o.wave, pressed: o.pop !== null, cause: o.pop === null ? o.cause : null, stand: o.stand === null ? null : o.stand - o.cue }); } return [...one.values()]; });

const after = [], HOWS = ['lay down again', 'nose under', 'board lost', 'thrown'], wave = (o) => `${o.sea}|${o.wave}`, on = (v) => new Set(v.map(wave)).size, name = (wait) => (wait ? `${wait} s` : "0 s, today's");
for (const [who, all] of group(cues, (o) => `${o.size}, ${o.foot} foot forward`)) {
  const mine = (v, wait) => v.filter((o) => `${o.size}, ${o.foot} foot forward` === who && o.wait === wait), waits = [...new Set(all.map((o) => o.wait))].sort((a, b) => a - b), today = new Set(mine(rides, 0).map(wave));
  console.log(`\n### ${who}, seas ${[...new Set(all.map((o) => o.sea))].join(' and ')}\n\n| Pressed after the cue | Cues | Lost before the press | Pressed | Stood | ${HOWS.join(' | ')} | Front under the board at the press, degrees | Crest behind them then, m | Through the water then, m/s |\n| --- | --- | --- | --- | --- | ${HOWS.map(() => '---').join(' | ')} | --- | --- | --- |`);
  for (const wait of waits) { const c = mine(cues, wait), p = mine(pops, wait); console.log(`| ${name(wait)} | ${c.length} | ${c.filter((o) => !o.pressed).length} | ${p.length} | ${p.filter((o) => o.how === 'stood').length} | ${HOWS.map((h) => p.filter((o) => o.how === h).length).join(' | ')} | ${spread(p.map((o) => o.slope))} | ${spread(p.map((o) => o.ahead ?? NaN))} | ${spread(p.map((o) => o.speed))} |`); }
  console.log(`\n| Pressed after the cue | Way | Rides | Waves that count | Up 5 s after the stand | Up when the wall comes, rides (waves) | At its foot, rides (waves) | s after the stand | m/s there | with 6.5 or more, rides (waves) | Arrive, rides (waves) |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |`);
  const verdicts = [];
  for (const wait of waits) {
    const v = mine(rides, wait), count = new Set([...today, ...v.map(wave)]).size, third = count / 3, ways = [...group(v, (o) => o.way)];
    for (const [way, w] of ways) { const met = w.filter((o) => o.came !== null), at = w.filter((o) => o.at !== null), fast = at.filter((o) => o.speed >= WANT.speed[0]), ok = w.filter((o) => o.arrives); console.log(`| ${name(wait)} | ${way} | ${w.length} | ${count} | ${w.filter((o) => o.up5).length} | ${met.length} (${on(met)}) | ${at.length} (${on(at)}) | ${spread(at.map((o) => o.at))} | ${spread(at.map((o) => o.speed))} | ${fast.length} (${on(fast)}) | ${ok.length} (${on(ok)}) |`); }
    const best = Math.max(0, ...ways.map(([, w]) => on(w.filter((o) => o.arrives)))), there = on(v.filter((o) => o.at !== null)), fast = on(v.filter((o) => o.speed >= WANT.speed[0]));
    verdicts.push(`${name(wait)}: stood up on ${on(v)} of ${count} waves that count; at the foot on ${there}, with 6.5 m/s on ${fast}; the best way arrives on ${best}, a third is ${f(third)}. ${best >= third && best > 0 ? '**Passes.**' : `Doesn't pass: ${there < third ? 'too few come to the foot' : fast < third ? 'they come to the foot, but too slow' : 'they come to the foot fast enough, but with the nose or the place wrong'}.`}`);
  }
  console.log(`\n- ${verdicts.join('\n- ')}`);
  // The wave of a cue is told by today's press. How long somebody rides after the cue: the way up, then the ride; nobody who never stood.
  const which = new Map(waves(mine(pops, 0).map((o) => ({ ...o }))).map((o) => [`${o.sea}|${o.put}|${o.x}`, wave(o)]));
  const lasts = (c, way) => { const r = rides.find((o) => o.sea === c.sea && o.foot === c.foot && o.wait === c.wait && o.x === c.x && o.put === c.put && o.way === way); return c.stand === null || !r ? 0 : c.stand + (r.end ?? Infinity); };
  console.log(`\n| Pressed after the cue | Stand, front under 22 degrees | from 22 up | Way | Riding 3 s after the cue | by the wave, chance | 5 s | by the wave, chance |\n| --- | --- | --- | --- | --- | --- | --- | --- |`);
  const stands = [];
  for (const wait of waits) for (const way of [...new Set(rides.map((o) => o.way))]) {
    const p = mine(pops, wait), part = (v) => `${v.filter((o) => o.how === 'stood').length} of ${v.length}`, share = (w, s) => [...group(mine(cues, w), (c) => which.get(`${c.sea}|${c.put}|${c.x}`)).entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, v]) => mean(v.map((c) => Number(lasts(c, way) > s))));
    const at = (s) => { const d = share(wait, s).map((x, i) => x - share(0, s)[i]); return { ride: mine(cues, wait).filter((c) => lasts(c, way) > s).length, more: mean(d), chance: signs(d) }; }, none = at(0), three = at(3), five = at(5), cell = (o) => `${o.ride} of ${mine(cues, wait).length} | ${wait ? `${f(o.more, 2)}, ${f(o.chance, 3)}` : '-'}`;
    console.log(`| ${name(wait)} | ${part(p.filter((o) => o.slope < 22))} | ${part(p.filter((o) => o.slope >= 22))} | ${way} | ${cell(three)} | ${cell(five)} |`);
    after.push({ kind: 'after', foot: p[0].foot, wait, way, flat: part(p.filter((o) => o.slope < 22)), steep: part(p.filter((o) => o.slope >= 22)), none, three, five });
    if (wait && way === rides[0].way) stands.push(`${name(wait)} ${f(none.more, 2)}, chance ${f(none.chance, 3)}`);
  }
  console.log(`\nMore of them stand up than with today's press, by the wave: ${stands.join('; ')}`);
}
if (json) writeFileSync(json, [...rides, ...pops, ...cues, ...after].map((o) => JSON.stringify(o)).join('\n') + '\n');
