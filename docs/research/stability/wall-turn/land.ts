/**
 * The end of a whole ride made to stand by the stricter "up" of LINE.md (26 December, 06:13 UTC): the way up and the turn stay to the last digit; from `keep` s after the highest nose on the numbers are looked for anew, so that body and deck are near upright, the board
 * goes on, and what the plan hands over at its end is something that the game's own balance holds (`Care.beyond` watches it for some time more).
 *   env ADDRESS=<file> (SEA=<kept piece> KEEPWAVE SWELL SEED | WAVEGZ=<file.wave.gz>) LANDJOB=<json> OUT=<jsonl> node dist/wall-turn/land.mjs
 * LANDJOB: `{ file, line, table (first ridden with it: what the body was sent is the ride), keep: [s after the highest nose, …], till, beyond, stay (s after the highest nose), stages: [{ till, beyond, rounds, fine }] (in place of till and beyond), grid: [[{ part, from, till (s after the highest nose), to: [values] }, …], …] (other landings tried before the first stage, one list after the other), search: { from, till, every (s after the highest nose), size: { part: how much 1 is }, sigma, minutes, seed } (a landing looked for by many tries, before the first stage's rounds), hands (`then` of the hands after the plan's end, their times from the highest nose on), terms (put to those of CARE), without, price, rounds, base: ['own' (the plan cut at `keep`, the balance's own from there), 'plan'], minutes, starts, door, many }`.
 * OUT: each round's ride, then the best one, and beside OUT its table (`.table.json`); `starts`: how many of the first `many` of them stand with it.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { ALL, CARE, LOT, answered, asRidden, costOf, keptAt, mended, offBy, quickly, rulesOf, solveFor, stretched, watchFor, type Care } from './answers';
import { exactSea } from './exactSea';
import { tableFrom } from './together';
import { EASIER, STEP, judge, r, rideOf, specOf, wallOf, type Any, type Ride } from './wholeRide';

const job = JSON.parse(readFileSync(process.env.LANDJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`); exactSea();
const line = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[job.line ?? 0], w = wallOf(line), stay = (job.stay ?? 3.4) as number; let first: Ride = rideOf(line.spec); watchFor(stay);
if (job.table) { const T = tableFrom(job.table), g = answered(first, w, T, { stay, soft: true }); first = asRidden(first, T, g.numbers!); }
const seen = (o: Ride): Any => { const g = answered(o, w, undefined, { soft: true, stay }), rows = g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6), out = judge({ rows, fell: g.fell, why: g.why }, EASIER); return { out, g }; };
const top = seen(first).out.t as number, short = (o: Any): string => `${o.whole ? 'WHOLE' : 'not whole'} (${o.wholeOld ? 'whole' : 'not'} by the old line), stands ${o.up} s, falls ${o.alive}${o.why ? ` (${o.why})` : ' (nobody watches any more)'}, nose ${o.nose}`, under = (o: Ride): string => { const { out, g } = seen(o), l = g.rows.filter((q: Any) => q.t >= out.t + 1.05 && q.t <= out.t + 2.5), page = [...l].reverse().find((q: Any) => q.tilt <= 45 && q.deck <= 45); return `${r(100 * l.reduce((m: number, q: Any) => Math.max(m, q.deep), 0), 0)} cm under at most, by the page's tool within 45 degrees until ${page ? r(page.t - out.t) : 0} s`; }; say(`the ride as it is: ${short(seen(first).out)}, highest nose at ${top} s`);
const best: { cost: number; ride: Ride; out: Any; note: string }[] = [];
/** The least of `f` over `n` numbers by many tries (CMA-ES, Hansen 2016, with all its usual constants), from 0 with the spread `sigma`. */
function spread(n: number, f: (x: Float64Array) => number, o: { sigma: number; seed: number; over: () => boolean; say: (t: string) => void }): { x: Float64Array; cost: number; tries: number } {
  let s = o.seed >>> 0; const even = (): number => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, normal = (): number => Math.sqrt(-2 * Math.log(1 - even())) * Math.cos(2 * Math.PI * even());
  const L = 4 + Math.floor(3 * Math.log(n)) + 4, half = Math.floor(L / 2), raw = Array.from({ length: half }, (_, i) => Math.log(half + 0.5) - Math.log(i + 1)), sum = raw.reduce((a, x) => a + x, 0), W = raw.map((x) => x / sum), mu = 1 / W.reduce((a, x) => a + x * x, 0);
  const cc = (4 + mu / n) / (n + 4 + (2 * mu) / n), cs = (mu + 2) / (n + mu + 5), c1 = 2 / ((n + 1.3) ** 2 + mu), cm = Math.min(1 - c1, (2 * (mu - 2 + 1 / mu)) / ((n + 2) ** 2 + mu)), damp = 1 + 2 * Math.max(0, Math.sqrt((mu - 1) / (n + 1)) - 1) + cs, chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
  const m = new Float64Array(n), pc = new Float64Array(n), ps = new Float64Array(n), C = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))), A = C.map((x) => x.slice()); let sigma = o.sigma, tries = 1, best = { x: m.slice(), cost: f(m) };
  for (let g = 0; !o.over(); g += 1) {
    // The square root of C (Cholesky), anew every few rounds.
    if (g % Math.max(1, Math.floor(n / 20)) === 0) for (let i = 0; i < n; i += 1) for (let j = 0; j <= i; j += 1) { let x = C[i][j]; for (let k = 0; k < j; k += 1) x -= A[i][k] * A[j][k]; A[i][j] = i === j ? Math.sqrt(Math.max(1e-12, x)) : x / A[j][j]; }
    const all = Array.from({ length: L }, () => { const z = Float64Array.from({ length: n }, normal), y = new Float64Array(n); for (let i = 0; i < n; i += 1) for (let j = 0; j <= i; j += 1) y[i] += A[i][j] * z[j]; const x = m.map((v, i) => v + sigma * y[i]); tries += 1; return { z, y, x, cost: f(x) }; }).sort((a, b) => a.cost - b.cost);
    if (all[0].cost < best.cost) best = { x: all[0].x, cost: all[0].cost }; const y = new Float64Array(n), z = new Float64Array(n); W.forEach((w, k) => { for (let i = 0; i < n; i += 1) { y[i] += w * all[k].y[i]; z[i] += w * all[k].z[i]; } });
    for (let i = 0; i < n; i += 1) { m[i] += sigma * y[i]; ps[i] = (1 - cs) * ps[i] + Math.sqrt(cs * (2 - cs) * mu) * z[i]; } const long = Math.hypot(...ps), h = long / Math.sqrt(1 - (1 - cs) ** (2 * (g + 1))) < (1.4 + 2 / (n + 1)) * chi ? 1 : 0;
    for (let i = 0; i < n; i += 1) pc[i] = (1 - cc) * pc[i] + h * Math.sqrt(cc * (2 - cc) * mu) * y[i]; for (let i = 0; i < n; i += 1) for (let j = 0; j <= i; j += 1) { let rank = 0; W.forEach((w, k) => { rank += w * all[k].y[i] * all[k].y[j]; }); C[i][j] = C[j][i] = (1 - c1 - cm) * C[i][j] + c1 * (pc[i] * pc[j] + (1 - h) * cc * (2 - cc) * C[i][j]) + cm * rank; }
    sigma *= Math.exp((cs / damp) * (long / chi - 1)); if (g % 15 === 14) o.say(`round ${g + 1}, ${tries} tries: least cost ${best.cost.toFixed(0)}, this round ${all[0].cost.toFixed(0)} to ${all[half].cost.toFixed(0)}, spread ${sigma.toFixed(3)}`);
  }
  return { ...best, tries };
}
/** One after the other: the plan ends at `till` s after the highest nose, the balance's own rides on for `beyond` more, and only so long is watched. What comes much later than a tip-over says nothing about how to stop it, so the end is mended bit by bit. */
interface Stage { till: number; beyond: number; rounds?: number; fine?: number }
const stages = (job.stages ?? [{ till: job.till ?? 2.4, beyond: job.beyond ?? 0.9 }]) as Stage[];
for (const keep of job.keep as number[]) for (const base of (job.base ?? ['own', 'plan']) as string[]) {
  const from = Math.round(first.plan.from / STEP), topTick = Math.round(top / STEP), hands = job.hands ? (job.hands as [number, ...unknown[]][]).map(([t, ...x]) => [r(top + t, 4), ...x]) : undefined; let ride: Ride = { ...first, ...(hands ? { hands: { ...first.hands, then: hands } } : {}) } as Ride, c: ReturnType<typeof costOf> | undefined, o: Any, note = `${base}, from ${keep} s after`;
  if (base === 'own') ride = { ...ride, plan: { ...ride.plan, till: (topTick + Math.round(keep / STEP)) * STEP } };
  for (const [n, s] of stages.entries()) {
    const watched = s.till + s.beyond; watchFor(watched); ride = stretched(ride, w, from, topTick + Math.round(s.till / STEP));
    // What may not change is ridden once: all rides of this mending begin at the last stretch before `keep`.
    if (n === 0) { const free = topTick - from + keep / STEP; keptAt(ride, w, from + 3 * Math.ceil(free / 3) - 3); }
    const care: Care = { ...CARE, price: job.price ?? 10, terms: [...CARE.terms.filter((t) => !(job.without ?? []).includes(t.of)), ...(job.terms ?? [
      { of: 'lean', fine: 18, unit: 8, since: 1.2 }, { of: 'deck', fine: 12, unit: 8, since: 1.25 }, { of: 'nose', fine: 9, unit: 4, since: 1.2 }, { of: 'nose', sign: -1, fine: -8, unit: 4, since: 1.4 }, { of: 'deep', fine: 0.06, unit: 0.025, since: 1.0 }])], after: keep, beyond: s.beyond };
    note = `${base}, from ${keep} s after, plan to ${s.till}`; const at = (x: Ride): Any => { const g = answered(x, w, undefined, { soft: true, stay: watched }), rows = g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6); return { g, out: judge({ rows, fell: g.fell, why: g.why }, EASIER) }; };
    { const x = at(ride); c = costOf(x.g, care); o = x.out; say(`${minutes()} min, ${note}, watched to ${watched}: cost ${r(c.cost, 0)} (${c.parts.join(' ')}), ${short(o)}`); }
    // Other landings first: some of the body's numbers held at other values for a stretch, each way with each; the one that costs least is where the mending begins. A mending alone stays near the ride it is given.
    for (const g of n === 0 ? ((job.grid ?? []) as { part: string; from: number; till: number; to: number[] }[][]) : []) {
      const ways = g.reduce((all, x) => all.flatMap((a) => x.to.map((v) => [...a, v])), [[]] as number[][]); let least: { cost: number; ride: Ride; v: number[]; out: Any } | undefined;
      for (const v of ways) {
        const plan = { ...ride.plan } as Any; g.forEach((x, i) => { plan[x.part] = Array.from(plan[x.part] as number[], (was, j) => { const t = ride.plan.from + (j + 0.5) * ride.plan.every - top; return t >= x.from && t < x.till ? v[i] : was; }); });
        const x = { ...ride, plan } as Ride, y = at(x), cost = costOf(y.g, care).cost; if (!least || cost < least.cost) least = { cost, ride: x, v, out: y.out };
      }
      if (least && least.cost < c.cost) { ride = least.ride; c = costOf(at(ride).g, care); o = least.out; } say(`   ${minutes()} min: of ${ways.length} other landings the best ${JSON.stringify(least?.v)} (${g.map((x) => `${x.part} ${x.from} to ${x.till} s`).join(', ')}): cost ${r(least?.cost ?? 0, 0)}; the ride now: cost ${r(c.cost, 0)} (${c.parts.join(' ')}), ${short(o)}`);
    }
    if (n === 0 && job.search) {
      // Or a landing looked for by many tries round the one that is there: what is added to the body's numbers at knots, straight lines between them, chosen by the spread of the better half of each round (CMA-ES).
      const q = job.search as { from: number; till: number; every: number; size: Record<string, number>; minutes: number; seed?: number; sigma?: number }, parts = Object.keys(q.size), knots = Math.round((q.till - q.from) / q.every) + 1, dim = parts.length * knots, begun = Date.now();
      const plans = (x: ArrayLike<number>): Ride => { const plan = { ...ride.plan } as Any; parts.forEach((part, i) => { plan[part] = Array.from(plan[part] as number[], (was, j) => { const u = (ride.plan.from + j * ride.plan.every - top - q.from) / q.every; if (u <= -1 || u >= knots) return was; const k = Math.floor(u), f = u - k, v = (m: number): number => (m < 0 || m >= knots ? 0 : x[i * knots + m]); return was + q.size[part] * ((1 - f) * v(k) + f * v(k + 1)); }); }); return { ...ride, plan } as Ride; };
      const found = spread(dim, (x) => costOf(at(plans(x)).g, care).cost, { sigma: q.sigma ?? 0.3, seed: q.seed ?? 1, over: () => Date.now() - begun > q.minutes * 60000, say: (t) => say(`   ${minutes()} min, ${t}`) });
      if (found.cost < c.cost) { ride = plans(found.x); c = costOf(at(ride).g, care); o = at(ride).out; } say(`   ${minutes()} min: ${found.tries} tries, the best costs ${r(found.cost, 0)}; the ride now: cost ${r(c.cost, 0)} (${c.parts.join(' ')}), ${short(o)}`); write({ base, keep, searched: true, whole: o.whole, cost: r(c.cost, 1), parts: c.parts, out: o, at: w, spec: specOf(ride, w), minutes: minutes() });
    }
    for (let k = 0, stale = 0; k < (s.rounds ?? job.rounds ?? 12) && stale < 2 && c.cost > (s.fine ?? 0) && minutes() < (job.minutes ?? 60); k += 1) {
      quickly(job.quick !== 0, s.till + s.beyond > (job.thin ?? 2.2)); const m = mended(ride, w, care); if (!m.share) { say('   no change makes it better'); break; }
      stale = m.cost > 0.97 * m.was ? stale + 1 : 0; ride = m.ride; c = { cost: m.cost, danger: m.danger, parts: m.parts }; o = at(ride).out; say(`   ${minutes()} min: ${m.share} of the change: cost ${r(m.was, 0)} -> ${r(c.cost, 0)} (${c.parts.join(' ')}), ${short(o)}`);
      write({ base, keep, till: s.till, round: k, whole: o.whole, cost: r(c.cost, 1), parts: c.parts, out: o, at: w, spec: specOf(ride, w), minutes: minutes() });
    }
  }
  keptAt(); o = seen(ride).out; say(`   ${minutes()} min, ${note}, watched to ${stay}: ${short(o)}, ${under(ride)}`); write({ base, keep, done: true, whole: o.whole, cost: r(c!.cost, 1), out: o, at: w, spec: specOf(ride, w), minutes: minutes() });
  best.push({ cost: c!.cost - 1e4 * Math.min(2.5, o.up ?? 0), ride, out: o, note }); watchFor(stay);
}
best.sort((a, b) => Number(b.out.whole) - Number(a.out.whole) || a.cost - b.cost); for (const b of best) { say(`${b.note}: cost ${r(b.cost, 0)}, ${short(b.out)}`); } const b = best[0]; write({ way: 1, note: b.note, whole: b.out.whole, cost: r(b.cost, 1), out: b.out, at: w, spec: specOf(b.ride, w), minutes: minutes() });
// The whole ride's own table on this water, and from how many starts near by it stands with it.
{
  const T = solveFor(rulesOf(b.ride, w, { thin: true }).rules, 30), file = OUT.replace('.jsonl', '.table.json'); writeFileSync(file, JSON.stringify({ from: T.from, ticks: T.ticks, hold: T.hold, parts: T.parts, n: T.n, high: T.high, price: 30, entry: T.entry, names: ALL.map(([k, x]) => [k, x]), lots: T.parts.map((p) => LOT[p]), S: Array.from(T.S, (x) => Number(x.toPrecision(10))), K: Array.from(T.K, (x) => Number(x.toPrecision(7))) }));
  say(`${minutes()} min: its table is in ${file.split('/').pop()}`);
  if (job.starts) { const starts = ((JSON.parse(readFileSync(job.starts, 'utf8')) as Any).starts as number[][]).slice(0, job.many ?? 12), tick = Math.round(b.ride.plan.from / STEP) + 1; for (const share of (job.door ?? [0.1]) as number[]) { const l = starts.map((z) => { const g = answered(b.ride, w, T, { soft: true, stay, at: offBy(z, share, tick) }); return judge({ rows: g.fell === undefined ? g.rows : g.rows.filter((q) => q.t < g.fell! - 1e-6), fell: g.fell, why: g.why }, EASIER); }); write({ door: share, whole: l.filter((o) => o.whole).length, wholeOld: l.filter((o) => o.wholeOld).length, of: l.length, list: l.map((o) => [o.nose, o.up, o.alive]) }); say(`   ${minutes()} min, ${share} of the spread: ${l.filter((o) => o.whole).length} of ${l.length} whole, ${l.filter((o) => o.wholeOld).length} by the old line`); } }
}
say(`${minutes()} min`);
