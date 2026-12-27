// node count.mjs <files of swap/count.ts>: the last count by the lines of DESIGN.md ("The last count"), a row a kind of hands and a size, both first turns together and each alone. LIST=1 names every pair that falls over 0.25 s sooner.
import { readFileSync } from 'node:fs';
// FEWER=1: that many of 100 tries fewer on their feet at 5 s are allowed (the count of 27 December); 0 without it.
const FEWER = Number(process.env.FEWER ?? 0) / 100;
const NAMES = { r2: 'R2 alone', pump: 'L2 held, R2 pulsed', l2: 'L2 held alone', long: 'nothing held, the stick for 2.5 s', short: 'nothing held, the stick for 1 s' }, rows = new Map(), starts = {};
for (const file of process.argv.slice(2)) {
  const list = readFileSync(file, 'utf8').split('\n').slice(0, -1).map((l) => JSON.parse(l)), end = list.at(-1);
  if (end?.kind !== 'end') { console.log(`not finished, left out: ${file.split('/').at(-1)}`); continue; }
  const tries = new Map(list.filter((l) => l.kind === 'try').map((l) => [`${l.wave}|${l.near}|${l.body}`, l]));
  const rides = new Map(list.filter((l) => l.kind === 'ride').map((l) => [`${l.wave}|${l.near}|${l.body}|${l.hands}|${l.turn}|${l.d}`, l]));
  const kinds = [...new Set([...rides.values()].map((r) => `${r.hands}|${r.turn}|${r.d}`))], places = [...new Set([...tries.keys()].map((k) => k.slice(0, -2)))], s = (starts[end.swell] ??= { seas: [], tries: 0, T: 0, N: 0, both: 0 });
  s.seas.push(end.seed);
  for (const place of places) {
    const T = tries.get(`${place}|T`), L = tries.get(`${place}|N`);
    if (!T || !L) throw new Error(`${file}: ${place} lacks a body`);
    s.tries += 1; s.T += T.standAt !== null; s.N += L.standAt !== null; s.both += T.standAt !== null && L.standAt !== null;
    for (const kind of kinds) {
      const [hands, turn] = kind.split('|'), get = (body, t) => { if (t.standAt === null) return { stands: false, rode: 0, nose: [] }; const r = rides.get(`${place}|${body}|${kind}`); if (!r) throw new Error(`${file}: ${place} ${body} ${kind} is missing`); return { stands: true, rode: r.fall ?? Infinity, nose: r.nose }; };
      const key = `${end.swell}|${hands}`;
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push({ wave: `${end.seed}/${place.split('|')[0]}`, name: `sea ${end.seed} wave ${place.replace('|', ' from ')} m, ${kind.endsWith('-1') ? 'right' : 'left'} at ${turn} s`, turn, today: get('T', T), living: get('N', L) });
    }
  }
}
const chance = (k, n) => { let p = 0; for (let i = k; i <= n; i += 1) { let c = 1; for (let j = 0; j < i; j += 1) c = (c * (n - j)) / (j + 1); p += c / 2 ** n; } return n ? Math.min(1, p) : 1; };
const mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };
for (const [swell, s] of Object.entries(starts)) console.log(`${swell}: seas ${s.seas.sort((a, b) => a - b).join(', ')}; ${s.tries} starts, today's surfer stands up from ${s.T}, the living body from ${s.N}, both from ${s.both}`);
for (const [key, all] of [...rows].sort(([a], [b]) => a.localeCompare(b))) {
  const [swell, hands] = key.split('|');
  for (const turn of [null, ...new Set(all.map((x) => x.turn))]) {
    const tries = turn === null ? all : all.filter((x) => x.turn === turn), pairs = tries.filter((x) => x.today.stands && x.living.stands), line = turn === null, say = (ok, text) => console.log(`  ${line ? (ok ? 'HOLDS' : 'FAILS') : '     '} ${text}`);
    console.log(line ? `\n${swell}, ${NAMES[hands]}: ${pairs.length} pairs, ${tries.length} tries` : `   the first turn at ${turn} s: ${pairs.length} pairs, ${tries.length} tries`);
    for (const by of [2, 5]) {
      const down = (w) => (w.rode <= by + 1e-6 ? 1 : 0), a = pairs.reduce((n, p) => n + down(p.today), 0), b = pairs.reduce((n, p) => n + down(p.living), 0), waves = new Map();
      for (const p of pairs) waves.set(p.wave, (waves.get(p.wave) ?? 0) + down(p.living) - down(p.today));
      const more = [...waves.values()].filter((x) => x > 0).length, fewer = [...waves.values()].filter((x) => x < 0).length, share = (100 * (b - a)) / pairs.length;
      say(b - a <= 0.08 * pairs.length, `down by ${by} s: ${a} > ${b}, ${share >= 0 ? '+' : ''}${share.toFixed(1)} of 100 pairs (8 allowed; the earlier line was 4); of ${waves.size} waves more on ${more}, fewer on ${fewer}, chance ${chance(Math.max(more, fewer), more + fewer).toFixed(2)}`);
    }
    const up = (who, by) => tries.filter((x) => x[who].stands && x[who].rode > by + 1e-6).length;
    say(up('living', 5) >= up('today', 5) - FEWER * tries.length, `tries on their feet at 5 s: ${up('today', 5)} > ${up('living', 5)} of ${tries.length}; at 2 s ${up('today', 2)} > ${up('living', 2)}`);
    for (const [at, i] of [[2, 1], [5, 2]]) { const n = pairs.filter((p) => p.today.nose[i] != null && p.living.nose[i] != null).map((p) => p.living.nose[i] - p.today.nose[i]); say(!n.length || mid(n) >= -3, `nose at ${at} s: ${mid(n).toFixed(1)} degrees against today's, the middle of ${n.length} pairs (-3 allowed)`); }
    if (process.env.LIST && line) for (const p of pairs) if (p.living.rode <= 5 + 1e-6 && p.living.rode < p.today.rode - 0.25) console.log(`          sooner: ${p.name}: ${p.today.rode === Infinity ? 'up' : p.today.rode} > ${p.living.rode}`);
  }
}
