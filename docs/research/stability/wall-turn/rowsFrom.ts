/**
 * A ride gets its table from tables that are there already (order 24): its own way tick by tick is ridden once on its water, the rows are those of `early` up to the tick `cut` and those of `late` from there on. For a ride whose way up and turn are another one's to the last
 * digit and whose end was mended: measuring all rows anew on the exact sea takes minutes, this one ride.
 *   env ADDRESS=<file> (SEA KEEPWAVE SWELL SEED | WAVEGZ) RIDE=<jsonl, its last line with a ride> EARLY=<table> LATE=<table> CUT=<tick> OUT=<table> [LINE=<n>] node dist/wall-turn/rowsFrom.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { answered, pathOf, type Rules } from './answers';
import { exactSea } from './exactSea';
import { tableFrom } from './together';
import { EASIER, STEP, highOf, judge, rideOf, wallOf, type Any } from './wholeRide';

const E = process.env, lines = readFileSync(E.RIDE!, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = E.LINE ? lines[Number(E.LINE)] : lines[lines.length - 1]; exactSea();
const w = wallOf(line), o = rideOf(line.spec), a = tableFrom(E.EARLY!), b = tableFrom(E.LATE!), M = a.parts.length, from = Math.round(o.plan.from / STEP), till = Math.round((o.plan.till ?? 4) / STEP), ticks = 3 * Math.floor((till - from) / 3), cut = Number(E.CUT);
if (a.from !== from || b.from !== from || a.n !== b.n || a.hold !== 3 || b.hold !== 3) throw new Error('tables that do not fit');
const S = pathOf(o, w, { from, ticks } as Rules), K = new Float64Array((ticks / 3) * M * a.n), row = M * a.n; let kept = 0;
for (let j = 0; j < ticks / 3; j += 1) { const T = from + 3 * j < cut ? a : b, last = T.K.length / row - 1, i = Math.min(j, last); if (i === j) kept += 1; K.set(T.K.subarray(i * row, (i + 1) * row), j * row); }
const out = { ...JSON.parse(readFileSync(E.EARLY!, 'utf8')), from, ticks, high: highOf(w), S: Array.from(S, (x) => Number(x.toPrecision(10))), K: Array.from(K, (x) => Number(x.toPrecision(7))) }; writeFileSync(E.OUT!, JSON.stringify(out)); const T = tableFrom(E.OUT!);
for (const [name, t] of [['alone', undefined], ['with the table', T]] as const) { const x = judge(answered(o, w, t, { stay: 3.4 }), EASIER); console.log(`${name}: nose ${x.nose}, stands ${x.up} s, falls ${x.alive} ${x.why}`); } console.log(`${kept} of ${ticks / 3} rows are of their own tick`);
