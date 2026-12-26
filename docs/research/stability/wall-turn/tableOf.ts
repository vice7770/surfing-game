/**
 * The table of one ride (`rides/*.table.json`, README.md "The table beside it"), measured on its own wall: from the plan's beginning to `UP` seconds after the highest nose, or to the plan's end.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz> | SEA KEEPWAVE SWELL SEED (`exactSea.ts`)] RIDE=<jsonl>[:line] OUT=<table.json> [UP=0.9] [PRICE=30] [THIN=1] node dist/wall-turn/tableOf.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { ALL, LOT, answered, pathOf, rulesOf, solveFor } from './answers';
import { exactSea } from './exactSea';
import { snapOf, told } from './snap';
import { STEP, rideOf, wallOf, type Any } from './wholeRide';

exactSea(); const E = process.env, [file, which] = E.RIDE!.split(':'), lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[Number(which ?? lines.length - 1)], w = wallOf(line), began = Date.now(); let o = rideOf(line.spec);
const s = snapOf(answered(o, w, undefined, { soft: true, stay: 2.4 }).rows)!, from = Math.round(o.plan.from / STEP), last = E.UP ? 3 * Math.ceil((s.t + Number(E.UP) - o.plan.from) / STEP / 3) : 3 * Math.floor(((o.plan.till ?? 4) - o.plan.from) / STEP / 3); o = { ...o, plan: { ...o.plan, till: (from + last) * STEP } };
const { rules, same, moved } = rulesOf(o, w, { thin: !!E.THIN }), T = solveFor(rules, Number(E.PRICE ?? 30)), S = pathOf(o, w, rules);
writeFileSync(E.OUT!, JSON.stringify({ from: T.from, ticks: T.ticks, hold: T.hold, parts: T.parts, price: T.price, high: T.high, entry: T.entry, S: Array.from(S, (x) => Number(x.toPrecision(10))), K: Array.from(T.K, (x) => Number(x.toPrecision(7))), names: ALL.map(([k, a]) => [k, a]), lots: T.parts.map((p) => LOT[p]) }));
console.log(`${T.ticks} ticks from ${T.from}, parts ${T.parts.join(' ')}, a stretch ridden again ends right to ${same.toExponential(1)}, a move is felt right to ${moved.toExponential(1)}, ${((Date.now() - began) / 60000).toFixed(1)} min`);
for (const [name, t] of [['alone', undefined], ['with its table', T]] as const) { const g = answered(o, w, t, { stay: 2.4 }); console.log(`${name}: ${told(snapOf(g.rows, g.fell))}, falls ${g.fell === undefined ? 'not' : `${(g.fell - s.t).toFixed(2)} s after (${g.why})`}`); }
