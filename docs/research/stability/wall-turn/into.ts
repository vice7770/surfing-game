/**
 * Another speed or another direction at the wall's foot (LINE.md, "What more speed into the wall does", "The same speed in other directions"): a stored ride goes to a tick near the foot with its own numbers; there body and board get this speed and this way (`Enter.as`), and what the body
 * does from there on is looked for anew. First a grid over the tick, the place in front of the crest and along from the white, and how far ahead the ride's own numbers are read; then many tries (`tries.ts`) from the best of the grid, stage after stage, each with wishes of its own. Bench only.
 *   env ADDRESS=<file> SEA=… KEEPWAVE=… SWELL=… SEED=… INTOJOB=<json> OUT=<jsonl> [CREW= CREWS=] node into.mjs; helpers: the same with HELPER=1..n
 * INTOJOB: `{ file, line, name, legs ('clips': pushed long before the highest nose and folded through the turn; none: the ride's own), unfold: 1 (the wish to stay folded after the highest nose is left out), free: 1 (the rule for Compress let go is off from the tick on), top (when the ride's own highest nose is, s), speed (m/s through the water), way (deg from above, 0 along the wave, + toward it), own: 1 (in place of both: the ride's own at that tick), ticks, crests, whites (m), ahead (s: how far ahead the numbers are read), climb (the highest nose is to come so many s after the tick or later), few (so many of the grid's best each get `short` rides first), short,
 * every (knots, s), size: { part: how much 1 is }, place: [crest, white: how much 1 is, m], tries, seed, begin (`<file>:<line>`: from this ride's own numbers, no grid; with this job's speed, way and `free`), stages: [{ name, terms, watch, since (only numbers later than so many s after the highest nose change), till (knots until so many s after the tick), rides, sigma, ends (the body's numbers end so many s after the highest nose, the game's own balance rides from there) }] }`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import type { Part } from '../../../../src/dev/bodyPlan';
import { CARE, LIMITS, WATCH, answered, costOf, keptAt, watchFor, type Care, type Term } from './answers';
import { exactSea } from './exactSea';
import { lineOf } from './faster';
import { answerOf, ask, callHelpers, help, helped } from './helpers';
import { physics } from './physics';
import { SNAP, snapOf } from './snap';
import { spread } from './tries';
import { STEP, clamp, r, rideOf, specOf, wallOf, type Any, type Ride, type Wall } from './wholeRide';

interface Point { tick: number; crest: number; white: number; ahead: number }
interface Ask { p: Point; stage: number; base?: Ride; xs: Float64Array[];
  /** Only the numbers later than this tick may change; `id`: which ride is kept up to there. */
  t0?: number; id?: string }
let job: Any, home: Ride, wall: Wall, keptFor = ''; const Y = WATCH.length;
const care = (stage: Any): Care => ({ ...CARE, terms: [...stage.terms, ...(job.legs === 'clips' ? (job.unfold ? CLIPS.slice(0, 1) : CLIPS) : [])], first: true });
/** The clips' legs, held on to: long 0.2 s before the highest nose, folded from 0.3 to 0.5 s after it, both square to the deck. */
const CLIPS: Term[] = [{ of: 'stand', sign: -1, fine: 0.78, unit: 0.04, when: -0.2 }, { of: 'stand', fine: 0.62, unit: 0.05, since: 0.3, to: 0.5 }];
/** The ride that comes in at this point of the grid, with its own numbers read `ahead` s ahead from there on. */
function put(p: Point): Ride { const from = home.plan.from, plan = { ...home.plan } as Any; for (const k of Object.keys(LIMITS) as Part[]) { const l = home.plan[k]; if (l) plan[k] = l.map((v, j) => { const t = Math.round(from / STEP) + j; return t <= p.tick ? v : l[Math.min(l.length - 1, j + Math.round((p.ahead * Math.min(1, (t - p.tick) / 6)) / STEP))]; }); else if (job.size[k]) plan[k] = home.plan.legs!.map(() => 0); }
  // The clips' legs: folded, pushed long from 0.5 to 0.2 s before the highest nose that these numbers belong to, folded from then on.
  if (job.legs === 'clips') { const top = job.top - p.ahead; plan.legs = home.plan.legs!.map((_, j) => { const t = from + j * STEP; return t <= p.tick * STEP + 1e-6 || t > top + 0.55 ? plan.legs[j] : t < top - 0.5 || t >= top - 0.2 ? 1 : 0; }); }
  return { ...home, plan, enter: { tick: p.tick, ...(job.free ? { free: 1 as const } : {}), as: { speed: job.speed, way: job.way, white: p.white, crest: p.crest } } }; }
/** How the numbers are laid out: knots for every part, then the place. */
function shapeOf1(stage: Any, late = false): { n: number; C: number; parts: [Part, number][] } { const parts = Object.entries(job.size as Record<string, number>) as [Part, number][], C = Math.round(stage.till / job.every) + 1; return { n: parts.length * C + (late ? 0 : 2), C, parts }; }
export function made(base: Ride, stage: Any, x: ArrayLike<number>, late?: number): Ride {
  const { C, parts } = shapeOf1(stage), plan = { ...base.plan } as Any, e = base.enter!, a = e.as!, t0 = (late ?? e.tick) - Math.round(base.plan.from / STEP);
  parts.forEach(([part, size], i) => { const [lo, hi] = LIMITS[part], o = i * C; plan[part] = base.plan[part]!.map((v, j) => { const u = ((j - t0) * STEP) / job.every - 0.2; if (u <= -1 || u >= C || j <= t0) return v; const k = Math.floor(u), f = u - k, y = (k >= 0 ? (1 - f) * x[o + k] : 0) + (k + 1 < C ? f * x[o + k + 1] : 0); return y ? r(clamp(v + size * y, lo, hi), 5) : v; }); });
  if (late !== undefined) return { ...base, plan }; const q = parts.length * C; return { ...base, plan, enter: { ...e, as: { ...a, crest: r(a.crest + job.place[0] * x[q], 4), white: r(a.white + job.place[1] * x[q + 1], 4) } } };
}
/** Everything up to the tick is the same for all of them, so it is ridden once. */
function hold(tick: number, o: Ride, id = ''): void { if (keptFor === `${tick} ${id}`) return; const from = Math.round(home.plan.from / STEP); keptAt(o, wall, from + 3 * Math.floor((tick - 1 - from) / 3), 3); keptFor = `${tick} ${id}`; }
/** What a ride costs, with the wish that the highest nose comes `climb` s or more after the tick at which body and board got their speed. */
function costs1(o: Ride, stage: Any): number { const c = costOf(answered(o, wall, undefined, { soft: true }), care(stage)), short = Math.max(0, (job.climb ?? 0) - (c.top! + 1 - o.enter!.tick) * STEP) / 0.05; return c.cost + 8 * short * short; }
function costs(q: Ask): number[] { const stage = job.stages[q.stage]; watchFor(stage.watch); const base = q.base ?? put(q.p); hold(q.t0 ?? base.enter!.tick, base, q.id); return q.xs.map((x) => costs1(made(base, stage, x, q.t0), stage)); }
function grid(list: Point[]): number[] { const stage = job.stages[0]; watchFor(stage.watch); return list.map((p) => { const o = put(p); hold(p.tick, o); return costs1(o, stage); }); }
/** A list shared out among all processes, answers in its order. */
function shared<T>(list: T[], mine: (some: T[]) => number[], put1: (some: T[]) => unknown): number[] { const of = helped() + 1, out: number[] = []; for (let i = 1; i < of; i += 1) ask(i, put1(list.filter((_, k) => k % of === i))); mine(list.filter((_, k) => k % of === 0)).forEach((c, q) => { out[q * of] = c; }); for (let i = 1; i < of; i += 1) (answerOf(i) as number[]).forEach((c, q) => { out[q * of + i] = c; }); return out; }
function begin(): void {
  exactSea(); job = JSON.parse(readFileSync(process.env.INTOJOB!, 'utf8')); const l = readFileSync(job.file, 'utf8').trim().split('\n').map((q) => JSON.parse(q) as Any).filter((q) => q.spec), one = l[job.line ?? l.length - 1]; home = rideOf(one.spec); wall = wallOf(one);
}
function run(): void {
  const OUT = process.env.OUT!, began = Date.now(), minutes = (): string => ((Date.now() - began) / 60000).toFixed(1), say = (t: string): void => console.log(t); if (process.env.CREW) callHelpers(process.env.CREW, Number(process.env.CREWS)); begin(); writeFileSync(OUT, `${JSON.stringify({ job })}\n`); let rode = 0;
  const all = (q: Omit<Ask, 'xs'>, xs: Float64Array[]): number[] => { rode += xs.length; return shared(xs, (some) => costs({ ...q, xs: some }), (some) => ({ kind: 'costs', q: { ...q, xs: some } })); };
  const tell = (o: Ride, stage: Any, cost: number, stay = 2.2): void => { const name = stage.name as string; keptAt(); keptFor = ''; watchFor(stage.watch); const whole = costs1(o, stage); if (cost >= 0 && Math.abs(whole - cost) > 1e-6) say(`KEPT RIDES DIFFER: ${cost} from the tick on, ${whole} from the start`); let line = 'no turn'; let q: ReturnType<typeof physics> | undefined; try { q = physics(o, wall, 0, stay); const e = o.enter!, t = q.ticks.find((x) => Math.abs(x.t + q!.top - (e.tick + 1) * STEP) < STEP / 2)!, before = q.ticks.filter((x) => x.t >= t.t && x.t <= 0), low = before.reduce((a, x) => (x.over < a.over ? x : a)), steep = before.reduce((a, x) => (x.path > a.path ? x : a)); line = `to the top ${(-t.t).toFixed(2)} s, from its lowest point ${(-low.t).toFixed(2)} s, from (${t.water.toFixed(1)} m/s through the water; over the ground along ${t.along.toFixed(1)}, to the beach ${t.beach.toFixed(1)}; up ${t.up.toFixed(1)}; crest ${e.as!.crest.toFixed(2)} m, white ${e.as!.white.toFixed(2)} m further); steepest way ${steep.path.toFixed(0)}; ${lineOf(q)}`; } catch (x) { line = `no turn (${(x as Error).message})`; }
    appendFileSync(OUT, `${JSON.stringify({ name: job.name, stage: name, cost: r(cost, 1), rides: rode, minutes: Number(minutes()), snap: q?.snap, line, at: wall, spec: specOf(o, wall) })}\n`); say(`${minutes()} min, ${rode} rides, ${name}: cost ${cost.toFixed(1)}; ${line}`); };
  if (job.own) { const g = answered(home, wall, undefined, { soft: true, stay: 0.5 }), k = (job.ticks as number[])[0] - 1, x = (n: string): number => g.seen[k * Y + (WATCH as readonly string[]).indexOf(n)]; const p = physics(home, wall, 0, 0.5), t = p.ticks[k]; job.speed = r(t.water, 3); job.way = r(x('way') - 90, 2); for (let i = 1; i <= helped(); i += 1) { ask(i, { kind: 'own', speed: job.speed, way: job.way }); answerOf(i); } keptAt(); keptFor = ''; say(`the ride's own: ${job.speed} m/s, ${job.way} deg`); }
  let best: { ride: Ride; cost: number } | undefined; if (job.begin) { const [file, line] = (job.begin as string).split(':'), l = readFileSync(file, 'utf8').trim().split('\n').map((q) => JSON.parse(q) as Any).filter((q) => q.spec); const o = rideOf(l[Number(line)].spec), as = o.enter!.as!; best = { ride: { ...o, enter: { ...o.enter!, ...(job.free ? { free: 1 as const } : {}), as: { ...as, speed: job.speed ?? as.speed, way: job.way ?? as.way } } }, cost: Infinity }; tell(best.ride, job.stages[0], -1); }
  // The grid, tick by tick, since what comes before a tick is ridden once for all of its points.
  const points: Point[] = []; if (!best) for (const tick of job.ticks) for (const crest of job.crests) for (const white of job.whites) for (const ahead of job.ahead) points.push({ tick, crest, white, ahead }); const c = shared(points, grid, (some) => ({ kind: 'grid', some })); rode += points.length;
  const order = points.map((p, i) => ({ p, c: c[i] })).filter((x) => Number.isFinite(x.c)).sort((a, b) => a.c - b.c); if (!best) say(`${job.name}: ${job.speed} m/s, ${job.way} deg from above; ${points.length} places tried, the best ${order.slice(0, 5).map((x) => `${x.c.toFixed(0)} (tick ${x.p.tick}, crest ${x.p.crest}, white ${x.p.white}, ${x.p.ahead} s ahead)`).join(', ')}, the middle one ${order[order.length >> 1].c.toFixed(0)}`);
  const look = (q: Omit<Ask, 'xs'>, stage: Any, rides: number, sigma: number, seed: number): { x: Float64Array; cost: number } => { let n = 0; return spread(shapeOf1(stage, q.t0 !== undefined).n, (xs) => { n += xs.length; return all(q, xs); }, { sigma, seed, tries: job.tries ?? 24, over: () => n >= rides, better: () => {} }); };
  // A few of the best places, no two of them alike, each get a short look; the best goes on.
  const first = job.stages[0], some: { p: Point; c: number }[] = []; for (const x of order) { if (some.length >= (job.few ?? 4)) break; if (!some.some((y) => y.p.tick === x.p.tick && y.p.ahead === x.p.ahead && Math.abs(y.p.crest - x.p.crest) < 1)) some.push(x); }
  some.forEach((x, i) => { const b = look({ p: x.p, stage: 0 }, first, job.short ?? 400, first.sigma, job.seed + i); if (!best || b.cost < best.cost) best = { ride: made(put(x.p), first, b.x), cost: b.cost }; say(`${minutes()} min: from ${x.c.toFixed(0)} (tick ${x.p.tick}, crest ${x.p.crest}, white ${x.p.white}, ${x.p.ahead} s ahead) to ${b.cost.toFixed(1)}`); });
  (job.stages as Any[]).forEach((stage, s) => {
    let base = best!.ride, t0: number | undefined; if (stage.ends !== undefined || stage.since !== undefined) { keptAt(); keptFor = ''; const g = answered(base, wall, undefined, { soft: true, stay: 0.6 }), t = snapOf(g.rows, undefined, { ...SNAP, bySeen: true })!.t; if (stage.ends !== undefined) base = { ...base, plan: { ...base.plan, till: r(t + stage.ends, 4) } }; if (stage.since !== undefined) t0 = Math.round((t + stage.since) / STEP); }
    let cost = Infinity; const goes = stage.goes ?? 2; for (let go = 0; go < goes; go += 1) { const b = look({ p: { tick: 0, crest: 0, white: 0, ahead: 0 }, stage: s, base, t0, id: t0 === undefined ? '' : `${s} ${go}` }, stage, stage.rides / goes, stage.sigma * 0.6 ** go, job.seed + 100 * (s + 1) + go); if (b.cost < cost) { cost = b.cost; base = made(base, stage, b.x, t0); } }
    best = { ride: base, cost }; tell(base, stage, cost);
  });
  say(`${minutes()} min, ${rode} rides, ${helped() + 1} processes`);
}
if (/into\w*\.mjs$/.test(process.argv[1] ?? '')) { if (process.env.HELPER) { begin(); help(process.env.CREW!, Number(process.env.HELPER), (x: Any) => { if (x.kind === 'own') { job.speed = x.speed; job.way = x.way; keptAt(); keptFor = ''; return true; } return x.kind === 'grid' ? grid(x.some) : costs(x.q); }); } else run(); }
