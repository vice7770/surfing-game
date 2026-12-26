/**
 * A turn looked for on a wall by many tries (order 24, "The turn has to be a snap"): a ride of another wall is put on this one, and what is added to the body's numbers at knots, how far the whole sequence is drawn together or apart in time, and
 * the start are chosen by the spread of the better half of each round (CMA-ES, Hansen 2016, with a spread of its own for every number and none between them: Ros and Hansen 2008). All rides of a round are ridden at the same time by the helpers (`helpers.ts`).
 *   env ADDRESS=<file> SEEKJOB=<json> OUT=<jsonl> [WAVEGZ=<file.wave.gz>] [SLOWWALL=face] [CREW= CREWS=] node dist/wall-turn/seek.mjs
 * SEEKJOB: `{ file, line, to (the wall: as in walk.ts, none: the ride's own; from another recorded wave, WAVEGZ0's, too), top (when the highest nose was, s, where the wave that it comes from isn't here), terms (what a ride costs, `Term`), snap (the lines asked for, less than SNAP's), set: [{ part, from, till, to }] (numbers of the ride put to another value first, s from its highest nose), from, till, every (the knots, s from the highest nose the ride has where it comes from), size: { part: how much 1 is, or { size, from, till, every } where its knots are others }, warp (how much 1 is for the sequence's time, s; none: 0.04; knots every `slow` s, 0.3), start: [m/s, degrees, m ahead, m along: how much 1 is], keep (s after the highest nose: nothing changes before it, and the rides begin there; `warp` 0, no `start`, the first knot a step later), sigma, seed, tries (rides a round), quiet (16: so many rounds without anything better, and it goes on round the best one with half the spread), halves (3: so often), minutes, stay, watch, stop (a cost at which it is good enough), hops: [{ … }, …] (walls one after the other, each from the best ride of the one before, with whatever of all this is another there; `each`: so many minutes at the most on one) }`.
 * OUT: the best ride each time it got better, with what the six lines say of it.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import type { Part } from '../../../../src/dev/bodyPlan';
import { CARE, LIMITS, answered, costOf, keptAt, many, stretched, watchFor, type Care } from './answers';
import { answerOf, ask, callHelpers, help, helped } from './helpers';
import { waterShare } from './slowWall';
import { exactSea } from './exactSea';
import { SNAP, snapOf, told as snapTold } from './snap';
import { STEP, cameFrom, clamp, highOf, mixed, r, recorded, rideOf, specOf, wallOf, type Any, type Ride, type Wall } from './wholeRide';

export interface Found { x: Float64Array; cost: number }
/** The least of what `all` says of a round of tries, from `x0` with the spread `sigma`; one spread for each number. */
export function spread(n: number, all: (xs: Float64Array[]) => number[], o: { sigma: number; seed: number; tries: number; over: (best: Found) => boolean; better: (best: Found, round: number, tries: number, sigma: number, costs: number[]) => void; x0?: Float64Array }): Found {
  let s = o.seed >>> 0; const even = (): number => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, normal = (): number => Math.sqrt(-2 * Math.log(1 - even())) * Math.cos(2 * Math.PI * even());
  const L = o.tries, half = Math.floor(L / 2), raw = Array.from({ length: half }, (_, i) => Math.log(half + 0.5) - Math.log(i + 1)), sum = raw.reduce((a, x) => a + x, 0), W = raw.map((x) => x / sum), mu = 1 / W.reduce((a, x) => a + x * x, 0);
  const cc = (4 + mu / n) / (n + 4 + (2 * mu) / n), cs = (mu + 2) / (n + mu + 5), easy = (n + 1.5) / 3, c1 = Math.min(1, easy * (2 / ((n + 1.3) ** 2 + mu))), cm = Math.min(1 - c1, easy * ((2 * (mu - 2 + 1 / mu)) / ((n + 2) ** 2 + mu))), damp = 1 + 2 * Math.max(0, Math.sqrt((mu - 1) / (n + 1)) - 1) + cs, chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
  const m = Float64Array.from(o.x0 ?? new Float64Array(n)), pc = new Float64Array(n), ps = new Float64Array(n), C = new Float64Array(n).fill(1); let sigma = o.sigma, tries = 1, best: Found = { x: m.slice(), cost: all([m])[0] }; o.better(best, 0, 1, sigma, [best.cost]);
  for (let g = 0; !o.over(best); g += 1) {
    const tried = Array.from({ length: L }, () => { const z = Float64Array.from({ length: n }, normal), y = z.map((v, i) => v * Math.sqrt(C[i])); return { z, y, x: m.map((v, i) => v + sigma * y[i]), cost: 0 }; }), costs = all(tried.map((t) => t.x)); tried.forEach((t, i) => { t.cost = costs[i]; }); tries += L; tried.sort((a, b) => a.cost - b.cost);
    const y = new Float64Array(n), z = new Float64Array(n); W.forEach((w, k) => { for (let i = 0; i < n; i += 1) { y[i] += w * tried[k].y[i]; z[i] += w * tried[k].z[i]; } });
    for (let i = 0; i < n; i += 1) { m[i] += sigma * y[i]; ps[i] = (1 - cs) * ps[i] + Math.sqrt(cs * (2 - cs) * mu) * z[i]; } const long = Math.hypot(...ps), h = long / Math.sqrt(1 - (1 - cs) ** (2 * (g + 1))) < (1.4 + 2 / (n + 1)) * chi ? 1 : 0;
    for (let i = 0; i < n; i += 1) { pc[i] = (1 - cc) * pc[i] + h * Math.sqrt(cc * (2 - cc) * mu) * y[i]; let rank = 0; W.forEach((w, k) => { rank += w * tried[k].y[i] ** 2; }); C[i] = (1 - c1 - cm) * C[i] + c1 * (pc[i] ** 2 + (1 - h) * cc * (2 - cc) * C[i]) + cm * rank; }
    sigma *= Math.exp((cs / damp) * (long / chi - 1)); if (tried[0].cost < best.cost) best = { x: tried[0].x, cost: tried[0].cost }; o.better(best, g + 1, tries, sigma, tried.map((t) => t.cost));
  }
  return best;
}

export function seek(): void {
  const job = JSON.parse(readFileSync(process.env.SEEKJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): number => (Date.now() - began) / 60000, write = (o: Any): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  const lines = readFileSync(process.env.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), first = lines[job.line ?? lines.length - 1]; exactSea(); if (process.env.CREW) callHelpers(process.env.CREW, Number(process.env.CREWS ?? 3));
  let come: Ride = rideOf(first.spec), stood: Wall = wallOf(first); if (job.water !== undefined) waterShare(job.water as number);
  for (const [hop, h] of ((job.hops ?? [{}]) as Any[]).entries()) { const b = one({ ...job, ...h }, come, stood); come = b.ride; stood = b.at; if (minutes() > (job.minutes ?? 15)) { say(`no time for what comes after wall ${hop}`); break; } }
  say(`${r(minutes(), 1)} min`);
  /** One wall: from the ride `ride`, whole on `home`. */
  function one(job: Any, ride: Ride, home: Wall): { ride: Ride; at: Wall } {
  const w: Wall = job.to ? (job.to.from !== undefined && job.to.share !== undefined ? { ...(mixed(home) ? { strip: home.strip, first: home.first } : recorded(home) ? { first: { moment: home.moment, high: home.high! } } : { strip: home }), ...job.to } : job.to) : home, begun = minutes(); watchFor(3); const from = Math.round(ride.plan.from / STEP), end = Math.round((job.plan ?? ride.plan.till ?? 4) / STEP); if (ride.plan.every > 0.017 || end > Math.round((ride.plan.till ?? 4) / STEP)) ride = stretched(ride, home, from, end);
  // The highest nose where the ride comes from is what its knots are counted from.
  // A recorded wave that it leaves is the one of WAVEGZ0: that one with nothing of the new one in it. Where that wave isn't here, the job says when the highest nose was (`top`).
  const there: Wall = job.to && recorded(home) && cameFrom() ? { first: { moment: home.moment, high: home.high! }, from: (w as Any).from ?? (w as Any).moment, share: 0, high: highOf(w) } : home, own = job.top === undefined ? snapOf(answered(ride, there, undefined, { soft: true, stay: 1.2 }).rows) : undefined, top = (job.top ?? own!.t) as number; say(`where it comes from: highest nose at ${top} s${own ? `; ${snapTold(own)}` : ''}`);
  // On the recorded wave itself the ride begins at the wall's own moment.
  if (recorded(w)) ride = { ...ride, start: { ...ride.start, moment: w.moment } };
  for (const e of (job.set ?? []) as { part: Part; from: number; till: number; to: number }[]) { const l = ride.plan[e.part]; if (l) ride = { ...ride, plan: { ...ride.plan, [e.part]: l.map((x, j) => { const t = ride.plan.from + j * STEP - top; return t >= e.from && t < e.till ? e.to : x; }) } }; }
  const q = { from: job.from as number, till: job.till as number, every: (job.every ?? 0.1) as number }, warp = (job.warp ?? 0.04) as number, slow = (job.slow ?? 0.3) as number, Q = warp ? Math.round((q.till - q.from) / slow) + 1 : 0, start = (job.start ?? [0, 0, 0, 0]) as number[], moving = [0, 1, 2, 3].filter((i) => start[i] > 0);
  // Each part's knots: how much 1 is, and from when until when and how often, where that is another than the job's own.
  let n = 0; const parts = Object.entries(job.size as Record<string, number | { size: number; from?: number; till?: number; every?: number }>).map(([part, v]) => { const k = { ...q, ...(typeof v === 'number' ? { size: v } : v) }, count = Math.round((k.till - k.from) / k.every) + 1, o = n; n += count; return { ...k, part: part as Part, count, o }; }), W0 = n; n += Q + moving.length;
  for (const p of parts) if (!ride.plan[p.part]) ride = { ...ride, plan: { ...ride.plan, [p.part]: ride.plan[(Object.keys(LIMITS) as Part[]).find((k) => ride.plan[k])!]!.map(() => 0) } };
  const line = (x: ArrayLike<number>, o: number, count: number, u: number): number => { if (u <= -1 || u >= count) return 0; const k = Math.floor(u), f = u - k, v = (m: number): number => (m < 0 || m >= count ? 0 : x[o + m]); return (1 - f) * v(k) + f * v(k + 1); };
  /** The ride with these numbers: each part read a little earlier or later (`warp`, the same for all; after its last knot the sequence stays as far shifted as there), and the knots' own on top. */
  const made = (x: ArrayLike<number>): Ride => {
    const plan = { ...ride.plan } as Any, last = Q ? x[W0 + Q - 1] : 0, late = (t: number): number => { if (!Q) return 0; const u = (t - q.from) / slow; return warp * (u >= Q - 1 ? last : line(x, W0, Q, u)); };
    for (const p of Object.keys(LIMITS) as Part[]) { const l = ride.plan[p]; if (!l) continue; const c = parts.find((k) => k.part === p), [lo, hi] = LIMITS[p];
      plan[p] = l.map((_, j) => { const t = ride.plan.from + j * STEP - top, u = Math.max(0, Math.min(l.length - 1, j + late(t) / STEP)), a = Math.floor(u), b = Math.min(l.length - 1, a + 1), was = l[a] + (l[b] - l[a]) * (u - a); return r(clamp(c ? was + c.size * line(x, c.o, c.count, (t - c.from) / c.every) : was, lo, hi), 5); }); }
    const s = { ...ride.start } as Any; moving.forEach((i, k) => { const name = ['speed', 'heading', 'ahead', 'along'][i]; s[name] = r(s[name] + start[i] * x[W0 + Q + k], 4); }); return { ...ride, plan, start: s } as Ride;
  };
  // What comes before `keep` stays to the last digit, so it is ridden only once, by every process.
  if (job.keep !== undefined) { const tick = from + 3 * Math.floor((Math.round((top + job.keep) / STEP) - from) / 3); if (warp || moving.length || parts.some((p) => top + p.from - p.every < tick * STEP - 1e-6)) throw new Error('something would change before the moment the rides are kept at'); for (let i = 1; i <= helped(); i += 1) ask(i, { kind: 'keep', o: ride, w, tick, state: { share: waterShare(), stay: 0 } }); keptAt(ride, w, tick); for (let i = 1; i <= helped(); i += 1) answerOf(i); }
  else keptAt();
  const care: Care = { ...CARE, terms: job.terms, first: true }, want = { ...SNAP, ...job.snap }, told = { soft: true }; watchFor(job.watch ?? 0.7); say(`${n} numbers, ${helped() + 1} processes, on ${JSON.stringify(w).slice(0, 160)}`);
  let shown = 0, least = Infinity; const tell = (b: Found, round: number, tries: number, sigma: number, costs: number[], now = false): void => {
    if (!(b.cost < least - 1e-9) && !now) return; const big = b.cost < 0.97 * least; least = b.cost; if (!big && !now && minutes() - shown < 0.5) return; shown = minutes();
    const o = made(b.x), g = answered(o, w, undefined, told), c = costOf(g, care), s = snapOf(g.rows.filter((_, k) => g.fell === undefined || g.rows[k].t < g.fell - 1e-6), g.fell, want); write({ round, tries, cost: r(c.cost, 1), parts: c.parts, danger: r(c.danger), snap: s, whole: !!s?.snap, at: w, minutes: r(minutes(), 1), spec: specOf(o, w) });
    say(`${r(minutes(), 1)} min, round ${round}, ${tries} rides, spread ${sigma.toFixed(3)}, this round ${costs[0].toFixed(0)} to ${costs[Math.floor(costs.length / 2)].toFixed(0)}: cost ${r(c.cost, 1)} (${c.parts.join(' ')}), danger ${r(c.danger)}, ${snapTold(s)}${g.fell === undefined ? '' : `, falls ${r(g.fell - (s?.t ?? 0))} (${g.why})`} | ${(s?.row ?? []).slice(0, 11).join(' ')}`);
  };
  // Round the best one again and again, each time half as wide, once so many rounds have brought nothing: where a ride lands well is a narrow place, and the middle of a round lies beside it.
  const over = (): boolean => minutes() > Math.min(job.minutes ?? 15, begun + (job.each ?? Infinity)); let best: Found | undefined, ridden = 0;
  for (let k = 0; k <= (job.halves ?? 3) && !over() && !(best && best.cost <= (job.stop ?? 0)); k += 1) {
    let quiet = 0, before = best?.cost ?? Infinity; const was = best, done = ridden; const b: Found = spread(n, (xs) => many(xs.map((x) => ({ o: made(x), told })), w, undefined, care).map((c) => c.cost), { sigma: (job.sigma ?? 0.3) / 2 ** k, seed: (job.seed ?? 1) + 100 * k, tries: job.tries ?? 24, x0: best?.x,
      better: (b, round, tries, sigma, costs) => { ridden = done + tries; tell(b, round, ridden, sigma, costs); if (round % 25 === 0) say(`   round ${round}, ${ridden} rides, ${r(minutes(), 1)} min: least ${b.cost.toFixed(1)}, this round ${costs[0].toFixed(0)} to ${costs[Math.floor(costs.length / 2)].toFixed(0)}, spread ${sigma.toFixed(3)}`); quiet = b.cost < 0.99 * before ? 0 : quiet + 1; before = Math.min(before, b.cost); },
      over: (b) => over() || b.cost <= (job.stop ?? 0) || quiet > (job.quiet ?? 16) });
    best = was && was.cost <= b.cost ? was : b;
  }
  least = Infinity; tell(best!, -1, -1, 0, [best!.cost], true); return { ride: made(best!.x), at: w };
  }
}
if (process.env.HELPER) {
  exactSea(); let kept: { w: Wall; key: string } | undefined;
  help(process.env.CREW!, Number(process.env.HELPER), (x: Any) => {
    waterShare(x.state.share); if (x.kind === 'keep') { keptAt(x.o, x.w, x.tick); kept = { w: x.w, key: JSON.stringify(x.w) }; return true; }
    // The kept ride is found by its wall, the same one and not only one like it.
    watchFor(x.state.stay, x.state.late); return many(x.list, kept && JSON.stringify(x.w) === kept.key ? kept.w : x.w, x.T, x.care);
  });
}
else if (/seek\w*\.mjs$/.test(process.argv[1] ?? '')) seek();
