// node again.mjs <files of swap/count.ts with AGAIN=1>: the second stands, a row a size and a hand. Pairs: both bodies stood up from that start, and were still up as the button to lie down was pressed.
import { readFileSync } from 'node:fs';
const NAMES = { l2: 'L2 held', pump: 'L2 held, R2 pulsed', short: 'nothing held' }, rows = new Map();
for (const file of process.argv.slice(2)) {
  const list = readFileSync(file, 'utf8').split('\n').slice(0, -1).map((l) => JSON.parse(l)), end = list.at(-1);
  if (end?.kind !== 'end') { console.log(`not finished, left out: ${file.split('/').at(-1)}`); continue; }
  for (const l of list) if (l.kind === 'again') { const key = `${end.swell}|${l.hands}`, id = `${end.seed}|${l.wave}|${l.near}|${l.d}`; if (!rows.has(key)) rows.set(key, new Map()); const row = rows.get(key); if (!row.has(id)) row.set(id, {}); row.get(id)[l.body] = l; }
}
const mid = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; }, all = { big: [], medium: [] };
const say = (name, list) => {
  const pairs = list.filter((p) => p.T && p.N && p.T.down !== null && p.N.down !== null), n = pairs.length, count = (who, f) => pairs.filter((p) => f(p[who])).length, fell = (x) => x.fall !== null, stood = (x) => x.up !== null, both = (f) => `${count('T', f)} > ${count('N', f)}`, more = count('N', fell) - count('T', fell);
  const worst = (who, f) => Math.max(...pairs.filter((p) => stood(p[who])).map((p) => f(p[who]))), middle = (who, f) => mid(pairs.filter((p) => stood(p[who])).map((p) => f(p[who])));
  console.log(`${name}: ${n} pairs. ${more <= (2 * n) / 24 ? 'HOLDS' : 'FAILS'} falls after the button ${both(fell)} (${((24 * more) / n).toFixed(1)} more of 24, 2 allowed), lying down or lying ${both((x) => fell(x) && x.push === null)}, getting up ${both((x) => fell(x) && x.push !== null && !stood(x))}, within 2 s of the second stand ${both((x) => fell(x) && stood(x))}; stood a second time ${both(stood)}, up 2 s after it ${both((x) => stood(x) && !fell(x))}`);
  console.log(`   put off its way at the second stand, cm: middle ${middle('T', (x) => x.off)} > ${middle('N', (x) => x.off)}, most ${worst('T', (x) => x.off)} > ${worst('N', (x) => x.off)}; load in the first step, body weights: middle ${middle('T', (x) => x.loads[0])} > ${middle('N', (x) => x.loads[0])}, most ${worst('T', (x) => x.loads[0])} > ${worst('N', (x) => x.loads[0])}`);
};
for (const [key, row] of [...rows].sort(([a], [b]) => a.localeCompare(b))) { const [swell, hands] = key.split('|'), list = [...row.values()]; all[swell].push(...list); say(`${swell}, ${NAMES[hands]}`, list); }
for (const [swell, list] of Object.entries(all)) if (list.length) say(`${swell}, all`, list);
