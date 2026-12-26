/**
 * The press too early or too late (LINE.md, "The snap has to be faster"; order F3): everything the body does from the press on comes so much sooner or later, the climb before it and all the rest stay. Too late: what the body did at the press is held until then. A table of the ride moves with it: it answers for what was meant at that moment of the turn.
 *   env ADDRESS=<file> [SEA KEEPWAVE SWELL SEED | WAVEGZ] [TABLE=<table.json>] [PRESS=-0.53 (s from the highest nose)] [OFF=-0.2,-0.15,…,0.2 (s; with a table, steps of its stretches)] node press.mjs <file.jsonl>[:line]
 */
import { readFileSync } from 'node:fs';
import { answered, type Answers } from './answers';
import { exactSea } from './exactSea';
import { SNAP, snapOf, type Lines, type Snap } from './snap';
import { STEP, clamp, r, rideOf, wallOf, type Any, type Ride } from './wholeRide';

/** The faster turn's lines (LINE.md, "The snap has to be faster"). */
export const FAST: Lines = { ...SNAP, nose: 60, high: 0.75, to45: 0.3, from30: 0.13, quick: 110, bySeen: true };
/** The ride with everything from the tick `at` on `n` ticks later (sooner: less than 0). */
export function moved(o: Ride, at: number, n: number): Ride {
  const from = Math.round(o.plan.from / STEP), j0 = at - from, plan = { ...o.plan, till: (o.plan.till ?? 4) + n * STEP } as Any; for (const [k, v] of Object.entries(plan)) if (Array.isArray(v)) plan[k] = Array.from({ length: Math.max(j0 + 1, v.length + n) }, (_, j) => (j < j0 ? v[j] : v[clamp(j - n, j0, v.length - 1)]));
  const hands = o.hands as Any; return { ...o, plan, hands: { ...hands, ...(hands.then ? { then: hands.then.map((q: number[]) => [r(q[0] + n * STEP, 4), ...q.slice(1)]) } : {}) } };
}
/** The table with everything from the tick `at` on `n` ticks later; both are whole numbers of its stretches. */
export function movedTable(T: Answers, at: number, n: number): Answers {
  const H = T.hold, a = Math.round((at - T.from) / H), m = Math.round(n / H), J = Math.round(T.ticks / H), M = T.parts.length, W = T.S.length / (T.ticks + 1), from = (j: number): number => (j < a ? j : clamp(j - m, a, J - 1)), stretches = Array.from({ length: J + m }, (_, j) => from(j)), rows = Array.from({ length: (J + m) * H + 1 }, (_, k) => (k < a * H ? k : clamp(k - m * H, a * H, T.ticks)));
  return { ...T, ticks: (J + m) * H, S: Float64Array.from(rows.flatMap((k) => Array.from(T.S.subarray(k * W, (k + 1) * W)))), K: Float64Array.from(stretches.flatMap((j) => Array.from(T.K.subarray(j * M * T.n, (j + 1) * M * T.n)))) };
}
/** What came of it, in one word. */
export const cameOf = (s: Snap | undefined, fell: number | undefined, why: string, over: boolean): string => (over || /crest/.test(why) ? 'off the wave' : !s || s.to45 === null ? (fell === undefined ? 'no turn' : 'a fall before the turn is done') : `${s.ok.slice(0, 5).every(Boolean) ? 'a snap' : 'a slower turn'}${s.up >= 2 ? ', stands' : fell === undefined ? ', not up by the strict measure' : ', then a fall'}`);

if (process.argv[1]?.includes('press')) {
  exactSea(); const E = process.env, [file, which] = process.argv[2].split(':'), all = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = all[Number(which ?? all.length - 1)], ride = rideOf(line.spec), w = wallOf(line), q = E.TABLE ? JSON.parse(readFileSync(E.TABLE, 'utf8')) : undefined, T = q && ({ ...q, S: Float64Array.from(q.S), K: Float64Array.from(q.K), n: q.n ?? 37 } as Answers);
  const own = answered(ride, w, T, { soft: true, stay: 2.3 }), top = snapOf(own.rows.filter((o) => own.fell === undefined || o.t < own.fell - 1e-6), own.fell, FAST)!.t, from = T ? T.from : Math.round(ride.plan.from / STEP), H = T ? T.hold : 1, at = from + H * Math.round((Math.round((top + Number(E.PRESS ?? -0.53)) / STEP) - from) / H);
  console.log(`the highest nose at ${top} s, the press at ${r(at * STEP, 2)} s${T ? ', with the table' : ', without a table'}`);
  for (const d of (E.OFF ?? '-0.2,-0.15,-0.1,-0.05,0,0.05,0.1,0.15,0.2').split(',').map(Number)) {
    const n = H * Math.round(d / STEP / H), g = answered(n ? moved(ride, at, n) : ride, w, T && (n ? movedTable(T, at, n) : T), { soft: true, stay: 2.3 }), rows = g.rows.filter((o) => g.fell === undefined || o.t < g.fell - 1e-6), s = snapOf(rows, g.fell, FAST), over = rows.some((o) => o.d < -0.5 || o.high > 1.15);
    console.log(`${d === 0 ? 'in time ' : `${Math.abs(d).toFixed(2)} s ${d < 0 ? 'early' : 'late '}`} | ${cameOf(s, g.fell, g.why, over)} | ${s ? `nose ${s.nose} at ${s.high}, 45 below ${s.to45 ?? '-'}, 30 to -30 ${s.from30 ?? '-'}, quickest ${s.quickSeen}, over the crest ${s.above} s, up ${s.up} s` : 'no turn'}${g.fell === undefined ? '' : `, falls ${r(g.fell - (s?.t ?? top), 2)} s after its highest nose (${g.why})`} | ${s?.row.slice(0, 11).join(' ') ?? ''}`);
  }
}
