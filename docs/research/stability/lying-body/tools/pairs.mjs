// When the pairs of the count fall, and how far they lean: node pairs.mjs <lying.path.*.jsonl ...>
// A pair is one wave, start and side where both bodies stand up. `home` files are ridden from 0 m alone, `held` and `l2` with the stick held over.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const pairs = new Map();
for (const file of process.argv.slice(2)) {
  const name = basename(file);
  const sea = /medium|big/.exec(name)[0];
  const kind = /\.(home|held|l2)_/.exec(name)?.[1] ?? 'row';
  for (const line of readFileSync(file, 'utf8').trim().split('\n')) {
    const r = JSON.parse(line);
    const m = r.kind === 'ride' && /^(none|compress|crouch)(\d*)(n?)([LR])(b?)$/.exec(r.name);
    if (!m || r.standAt === null) continue;
    const row = `${sea} ${kind} ${kind === 'held' || kind === 'l2' ? m[1] : m[3] ? '(b)' : '(a)'}`;
    const key = [name, r.wave, m[2], m[3], m[4], m[1]].join('|');
    const at = pairs.get(row) ?? pairs.set(row, new Map()).get(row);
    const pair = at.get(key) ?? at.set(key, {}).get(key);
    pair[m[5] ? 'living' : 'today'] = { rode: r.fellAt === null ? Infinity : r.fellAt - r.standAt, trace: r.trace };
  }
}
const CUTS = [[-1, 0.9], [0.9, 1.5], [1.5, 2], [2, 5], [5, Infinity]];
const middle = (list) => list.sort((a, b) => a - b)[Math.floor(list.length / 2)];
const BANK = 14;
console.log('row: pairs | down 0-0.9, 0.9-1.5, 1.5-2, 2-5 s, up after 5 s: today > living | lean 0.5 s after the stand, degrees');
for (const [row, at] of [...pairs].sort()) {
  const both = [...at.values()].filter((p) => p.today && p.living);
  if (!both.length) continue;
  const falls = (who) => CUTS.map(([a, b]) => both.filter((p) => p[who].rode > a && p[who].rode <= b).length).join(', ');
  const lean = (who) => ((middle(both.filter((p) => p[who].trace.length > 30).map((p) => Math.abs(p[who].trace[30][BANK]))) * 180) / Math.PI).toFixed(1);
  console.log(`${row}: ${both.length} | ${falls('today')} > ${falls('living')} | ${lean('today')} > ${lean('living')}`);
}
