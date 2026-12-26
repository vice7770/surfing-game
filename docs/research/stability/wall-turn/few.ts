/**
 * How few numbers carry a turn: the lists of a found ride with the quick to and fro taken out, or told by a few numbers with straight lines between them, all at once and one at a time, and what is left of the turn then.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz> | SEA KEEPWAVE SWELL SEED (`exactSea.ts`)] RIDE=<jsonl>[:line] [FROM=-0.6 TILL=0.5 (s from the highest nose: only what the body does between them changes)] [TABLE=<its table: what the few numbers miss is answered by it>] [STAY=1.2] [OUT=<jsonl>] node dist/wall-turn/few.mjs
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { LIMITS, Z, answered, type Answers } from './answers';
import { exactSea } from './exactSea';
import { snapOf, told } from './snap';
import { STEP, clamp, r, rideOf, specOf, wallOf, type Any, type Ride } from './wholeRide';
import type { Part } from '../../../../src/dev/bodyPlan';

exactSea(); const E = process.env, [file, which] = E.RIDE!.split(':'), lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[Number(which ?? lines.length - 1)], o = rideOf(line.spec), w = wallOf(line);
const raw = E.TABLE ? (JSON.parse(readFileSync(E.TABLE, 'utf8')) as Any) : undefined, T = raw && ({ ...raw, S: Float64Array.from(raw.S), K: Float64Array.from(raw.K), n: raw.n ?? Z } as Answers), ride = (x: Ride): ReturnType<typeof answered> => answered(x, w, T, { soft: true, stay: Number(E.STAY ?? 1.2) }), s0 = snapOf(ride(o).rows)!, top = s0.t, from = Number(E.FROM ?? -0.6), till = Number(E.TILL ?? 0.5), parts = (Object.keys(LIMITS) as Part[]).filter((p) => o.plan[p]); console.log(`as found: ${told(s0)} | ${s0.row.slice(0, 11).join(' ')}`); if (E.OUT) writeFileSync(E.OUT, '');
const at = (j: number): number => o.plan.from + j * STEP - top, mean = (l: number[], a: number, b: number): number => { let s = 0, n = 0; for (let j = Math.max(0, Math.round(a)); j <= Math.min(l.length - 1, Math.round(b)); j += 1) { s += l[j]; n += 1; } return s / n; };
/** Every number is the mean of what was sent for so long round it. */
const calm = (wide: number) => (l: number[]): number[] => l.map((x, j) => (at(j) < from || at(j) > till ? x : mean(l, j - wide / 2 / STEP, j + wide / 2 / STEP)));
/** One number every so often (the mean round it), and straight lines between them. */
const few = (every: number) => (l: number[]): number[] => { const first = (from + top - o.plan.from) / STEP, k = every / STEP, n = Math.round((till - from) / every), v = Array.from({ length: n + 1 }, (_, i) => mean(l, first + i * k - k / 2, first + i * k + k / 2)); return l.map((x, j) => { const u = (j - first) / k; if (u < 0 || u > n) return x; const i = Math.min(n - 1, Math.floor(u)); return v[i] + (u - i) * (v[i + 1] - v[i]); }); };
const put = (names: Part[], f: (l: number[]) => number[]): Ride => ({ ...o, plan: { ...o.plan, ...Object.fromEntries(names.map((p) => [p, f(o.plan[p]!).map((x) => r(clamp(x, LIMITS[p][0], LIMITS[p][1]), 5))])) } });
const show = (name: string, x: Ride): void => { const g = ride(x), s = snapOf(g.rows.filter((_, k) => g.fell === undefined || g.rows[k].t < g.fell - 1e-6), g.fell); console.log(`${name.padEnd(46)} ${s ? `${s.ok.map((q) => (q ? 'y' : '-')).join('')} nose ${s.nose}, 45 below ${s.to45 ?? 'never'}, 30 to -30 ${s.from30 ?? 'never'}, quickest ${s.quickSeen}, over the crest ${s.above} s, stands ${s.up} s | ${s.row.slice(0, 11).join(' ')}` : 'no turn'}${g.fell === undefined ? '' : ` | falls ${r(g.fell - (s?.t ?? top))}`}`); if (E.OUT) appendFileSync(E.OUT, `${JSON.stringify({ name, snap: s, fell: g.fell, at: w, spec: specOf(x, w) })}\n`); };
for (const wide of [0.05, 0.1, 0.15, 0.2]) show(`all lists, the mean of ${wide} s`, put(parts, calm(wide)));
for (const every of [0.1, 0.15, 0.2, 0.275]) show(`all lists, a number every ${every} s`, put(parts, few(every)));
for (const p of parts) for (const every of [0.1, 0.2, 0.275, 0.55]) show(`${p} alone, a number every ${every} s`, put([p], few(every)));
for (const p of parts) show(`${p} alone, nothing but its mean`, put([p], (l) => { const a = (from + top - o.plan.from) / STEP, b = (till + top - o.plan.from) / STEP, m = mean(l, a, b); return l.map((x, j) => (at(j) < from || at(j) > till ? x : m)); }));
