/**
 * How good must the hands be? The movements `best.ts` found, ridden again with their timing spoiled: the push of the legs earlier or later or left out, the stick out shorter or longer.
 *   env FOUND=<best.jsonl> OUT=<f> node …/spoil.mjs      (the bundle made changeable by bundle.sh)
 *   ROWS=1: only as found, with the ride's rows, in the form found.py, moves.py and pushtime.py read (results/found.jsonl keeps the movements without rows).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { riderOptions, type Any } from './lab';
import { play, type Vary } from './play';

const E = process.env, options = riderOptions(E.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt'), rules = globalThis as Any, lines: string[] = [];
const as: Vary = { out: 0.8, legsLate: 0, legs: true, keep: 0 };
const ways: [string, Partial<Vary>][] = [['as found', {}], ['legs 0.3 early', { legsLate: -0.3 }], ['legs 0.15 early', { legsLate: -0.15 }], ['legs 0.15 late', { legsLate: 0.15 }], ['legs 0.3 late', { legsLate: 0.3 }],
  ['no legs', { legs: false }], ['stick 0.6', { out: 0.6 }], ['stick 0.7', { out: 0.7 }], ['stick 0.9', { out: 0.9 }], ['stick 1.1', { out: 1.1 }]];
for (const file of E.FOUND!.split(',')) for (const line of readFileSync(file, 'utf8').split('\n').filter(Boolean)) {
  const r = JSON.parse(line) as Any;
  if (!r.plan) continue;
  const [bite, cap] = String(r.rule).split(':').map(Number);
  rules.__turnRules(bite, cap);
  if (E.ROWS) { const o = play(options, r.kind, r.stance, r.ask, r.plan, true, { ...as, keep: 0 }); lines.push(JSON.stringify({ ...r, ...o, speed: r.speed })); continue; }
  for (const [name, change] of ways) {
    const o = play(options, r.kind, r.stance, r.ask, r.plan, false, { ...as, ...change });
    lines.push(JSON.stringify({ kind: r.kind, ask: r.ask, stance: r.stance, way: name, b5: o.b5, path: o.path, most1: o.most1, fell: o.fell, up: o.up, least: o.least, press: o.press, slip: o.slip, over: o.over, kept: o.kept }));
  }
}
writeFileSync(E.OUT!, `${lines.join('\n')}\n`);
