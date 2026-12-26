/**
 * The landing after the fast turn (order 24, second builder; LINE.md, "The landing"): what the body can still change in the air, how wide one landing is, and what tells at the moment the feet get light who lands. Bench only.
 *   env ADDRESS= SEA= KEEPWAVE= SWELL= SEED= AIRJOB=<json> OUT=<path without ending> [PART=i/n] node air.mjs
 * With PART=i/n a program does every n-th start only, so several run beside each other; each writes `<OUT>.<i>.jsonl`.
 */
import { appendFileSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';
import { ALL, CARE, LIMITS, LOT, W, WATCH, Z, inverse, keptAt, off, rulesOf, sense, solveFor, watchFor, type Care, type Rules } from './answers';
import { exactSea } from './exactSea';
import { BOX, NONE, baseOf, between, cameOf, changed, chosen, climb, draw, goOf, guess, mean, measured, priceAt, putDown, readRule, ruled, sizeOf, startOf, steered, stepOf, tellAll, weigh, type Base, type Came, type Choice, type Known, type Measured, type Rode, type Rule, type Start } from './rule';
import { STEP, clamp, r, type Any, type Ride } from './wholeRide';

const Y = WATCH.length, where = (name: (typeof WATCH)[number]): number => WATCH.indexOf(name), LIGHT = where('light');
/** The time this program has worked, ms: a pause or a busy machine eats nothing of a search's minutes. */
const clock = (): number => { const c = process.cpuUsage(); return (c.user + c.system) / 1000; };
const [ME, OF] = (process.env.PART ?? '0/1').split('/').map(Number);

/** When the feet get light for good before the landing and when they carry a fifth of the weight again, in ticks (rows): the longest stretch under a fifth between the highest nose and 0.8 s after it. */
export function lightOf(g: Rode, top: number): { off: number; on: number } | undefined {
  let best: { off: number; on: number } | undefined, from = -1; for (let k = Math.max(1, top - 12); k < Math.min(g.rows.length, top + 60); k += 1) { const l = g.seen[k * Y + LIGHT] > 0.8; if (l && from < 0) from = k; if (from >= 0 && (!l || k === Math.min(g.rows.length, top + 60) - 1)) { if (!best || k - from > best.on - best.off) best = { off: from, on: k }; from = -1; } } return best;
}
const topOf = (g: Rode): number => { let top = 0, most = -90; g.rows.forEach((q, k) => { if (q.high <= 1.05 && q.high > 0.2 && q.pitch > most) { most = q.pitch; top = k; } }); return top; };
const TOLD = ['light', 'mid', 'drift', 'midSide', 'driftSide', 'tall', 'lean', 'deck', 'seen', 'nose', 'way', 'pace', 'posture', 'off', 'danger', 'high', 'ahead', 'deep', 'dry'] as const;
const line = (g: Rode, k: number): number[] => [...TOLD.map((n) => r(g.seen[k * Y + where(n)], 3)), r(g.rows[k].left, 2)];

/** Each start ridden by the rule, the ride going on after a fall, and told tick by tick round the landing. */
function trace(k: Known, job: Any, out: (x: Any) => void): void {
  const starts: Start[] = job.one ? [NONE] : draw(job.n, job.seed, job.share ?? 1); watchFor(job.stay ?? 2.1);
  starts.forEach((s, a) => {
    if (a % OF !== ME) return; const p = putDown(k.o, k.w, k.rule, s), hard = cameOf(ruled(p, k.rule, job.stay ?? 2.1, true), k.care, job.stay ?? 2.1), g = ruled(p, k.rule, job.stay ?? 2.1), top = topOf(g), l = lightOf(g, top);
    out({ a, s, turn: hard.turn, up: hard.up, fell: hard.fell, why: hard.why, nose: hard.nose, quick: hard.quick, lines: hard.lines, i: g.i, light: l && [r((l.off - top) * STEP), r((l.on - top) * STEP)], at: TOLD, rows: Array.from({ length: Math.min(g.rows.length - 1, top + (job.till ?? 78)) - top + 7 }, (_, i) => i + top - 6).filter((q) => q >= 0 && (q - top) % (job.every ?? 2) === 0).map((q) => [r((q - top) * STEP, 3), ...line(g, q)]) });
  });
}
/** The rule with one of its numbers held at a value from a row of its ride on, whatever is felt. */
function forced(R: Rule, i: number, m: number, value: number, row: number): Rule {
  const M = R.parts.length, B = R.bases[i], U = B.U.slice(), K = B.K.slice(); for (let a = Math.max(0, Math.floor(row)); a < U.length / M; a += 1) U[a * M + m] = value; for (let j = Math.max(0, Math.floor((row - R.now) / R.hold)); j < K.length / (M * Z); j += 1) for (let l = 0; l < Z; l += 1) K[(j * M + m) * Z + l] = 0;
  return { ...R, bases: R.bases.map((b, n) => (n === i ? { ...B, U, K } : b)) };
}
/** What the body's numbers can change in the air: from `at` ticks after the highest nose on each of them alone at both of its limits, and where that brings the body at touch-down. `among`: the starts of `draw(n, seed)` by number. */
function reach(k: Known, job: Any, out: (x: Any) => void): void {
  const starts = draw(job.n, job.seed), stay = job.stay ?? 1, R = k.rule; watchFor(stay);
  (job.among as number[]).forEach((a, q) => {
    if (q % OF !== ME) return; const s = starts[a], { on } = ruled(putDown(k.o, k.w, R, s), R, stay, false, job.at?.[q] ?? 15); if (!on) return;
    const tell = (Q: Rule, name: string): void => { const g = ruled(on, Q, stay), top = topOf(g), l = lightOf(g, top), at = l && l.on < g.rows.length ? l.on : undefined, h = ruled(on, Q, stay, true); out({ a, name, from: r((on.rows.length - 1 - top) * STEP), light: l && [r((l.off - top) * STEP), r((l.on - top) * STEP)], fell: h.fell === undefined ? null : r(h.fell - g.rows[top].t), why: h.why, down: at === undefined ? null : line(g, at), at0: line(g, on.rows.length - 1) }); };
    tell(R, 'as it is'); R.parts.forEach((p, m) => { for (const v of [LIMITS[p][0], LIMITS[p][1]]) tell(forced(R, on.i, m, v, on.u + 1), `${p} ${v}`); })
  });
}
/** The game's own balance from different moments on, with different hands: how long each start stands then. `ends`: ticks after the highest nose at which the body's numbers end; `hands`: what the hand does from there on. */
function handOver(k: Known, job: Any, out: (x: Any) => void): void {
  const starts = draw(job.n, job.seed), stay = job.stay ?? 2.1; watchFor(stay);
  starts.forEach((s, a) => {
    if (a % OF !== ME) return; const { on } = ruled(putDown(k.o, k.w, k.rule, s), k.rule, stay, false, job.at ?? 9); if (!on) return; const got: Any[] = [];
    for (const e of job.ends as number[]) for (const h of job.hands as Any[]) { const R = { ...k.rule, bases: k.rule.bases.map((B, i) => (i === on.i ? { ...B, end: B.top + e, then: h } : B)) }, c = cameOf(ruled(on, R, stay, true), k.care, stay); got.push([e, JSON.stringify(h), c.turn, r(c.up, 2), c.fell]); }
    out({ a, i: on.i, s, got });
  });
}
type On = NonNullable<ReturnType<typeof ruled>['on']>;
/** A ride at the moment from which on it is to be landed, with what the rule does from there on: the numbers tick by tick as they are sent, row 0 being the tick itself. */
interface Light { s: Start; a: number; i: number; on: On; top: number; U: number[][]; came: Came; /** Up to which row of its ride, from the highest nose, the rule rode. */ till: number }
/** The rule's rides at a moment: `at` ticks after the highest nose or, if that is sooner, the tick before the feet get light for good (`early`: at the least so many). */
function lightAt(k: Known, starts: Start[], at: number, stay: number, early = 3, by?: number): (Light | undefined)[] {
  if (by !== undefined) k = { ...k, rule: { ...k.rule, choice: undefined, hop: 0, bases: [k.rule.bases[by]] } };
  return starts.map((s, a) => {
    const p = putDown(k.o, k.w, k.rule, s), g0 = ruled(p, k.rule, stay, true), came = cameOf(g0, k.care, stay), top = topOf(g0), l = lightOf(ruled(p, k.rule, 1), top), till = clamp(Math.min(at, l ? l.off - top - 1 : at), early, at), g = ruled(p, k.rule, stay, false, till); if (!g.on || g.fell !== undefined) return undefined;
    const on = g.on, whole = ruled(on, k.rule, stay), n0 = on.sent.length; return { s, a, i: by ?? g.i, on, top: top + 1 - on.k, U: whole.sent.slice(Math.max(0, n0 - 1)), came, till };
  });
}
/** A landing by numbers alone: from row 0 (`Light.on`) on to `end`, then the game's own balance with the hand `then`. It is a ride of the rule (`Base`) without answers, whose highest nose lies `top` rows from its beginning. */
function bare(R: Rule, U: Float64Array, top: number, end: number, then: Base['then']): Rule {
  const M = R.parts.length, N = U.length / M, S = new Float64Array(N * W); for (let i = 0; i < N; i += 1) S[i * W] = 1;
  return { ...R, now: 0, pull: 0, soft: 0, hop: 0, choice: undefined, reflex: undefined, bases: [{ top, end, S, U, K: new Float64Array(Math.max(1, Math.floor((N - 1) / R.hold)) * M * Z), P: new Float64Array(Math.max(1, Math.floor((N - 1) / R.hold)) * Z * Z), go: new Float64Array(N * Z), then, from: NONE }] };
}
const land = (x: Light, R: Rule, stay: number, hard = false): Rode => ruled({ ...x.on, i: 0, u: -1 }, R, stay, hard);
/** What a landing costs: as the rule's rides (`cameOf`), and much for a turn that isn't one any more. */
const worth = (c: Came): number => Math.log(1 + (c.cost + 150 * c.miss) / 25);
/** A landing for one ride in the air, or for several at once (`xs`; the first one's numbers are where it begins), looked for by many tries: what is added to the numbers at knots, when they end, and the hand after them. */
/** The landing that the numbers `x` of a search make of a ride's own. `whole`: they end where a stretch of the answers ends, so that the landing is measured as it was found. */
function madeOf(k: Known, x0: Light, job: Any, x: ArrayLike<number>): Rule {
  const R = k.rule, M = R.parts.length, rows = job.rows as number, every = job.every as number, n = Math.floor((rows - 1) / every) + 1, size = R.parts.map((p) => (job.size[p] ?? 0.2) * (LIMITS[p][1] - LIMITS[p][0])), U = new Float64Array((rows + 1) * M), e = M * n;
  for (let i = 0; i <= rows; i += 1) { const u = Math.max(0, i - 1) / every, a = Math.min(n - 1, Math.floor(u)), b = Math.min(n - 1, a + 1), f = Math.min(1, u - a); for (let m = 0; m < M; m += 1) { const v = x0.U[Math.min(x0.U.length - 1, i)][m]; U[i * M + m] = i ? clamp(v + size[m] * ((1 - f) * x[m * n + a] + f * x[m * n + b]), LIMITS[R.parts[m]][0], LIMITS[R.parts[m]][1]) : v; } }
  let end = Math.ceil(clamp((job.end ?? rows) + 8 * x[e], 24, rows)); if (job.whole) end -= (x0.on.sent.length + end - 1) % 3; return bare(R, U, x0.top, end, [[0, clamp(0.7 * x[e + 1], -1, 1), 'R2', clamp(0.7 * x[e + 2], -1, 1)]]);
}
const sizeOfFind = (k: Known, job: Any): number => k.rule.parts.length * (Math.floor((job.rows - 1) / job.every) + 1) + 3;
function landed(k: Known, xs: Light[], job: Any, known?: { L: Rule; from: number }): { R: Rule; came: Came[]; tries: number; minutes: number; x: Float64Array } {
  const x0 = xs[0], D = sizeOfFind(k, job), made = (x: ArrayLike<number>): Rule => (known ? nudged(known.L, job, x, known.from) : madeOf(k, x0, job, x)), row = known?.from ?? 0;
  const began = clock(), minutes = (): number => (clock() - began) / 60000; let tries = 0, mid = new Float64Array(D), best = { score: Infinity, x: mid, came: [] as Came[], stay: 0 };
  const ride = (x: ArrayLike<number>, stay: number): Came[] => { const Q = made(x); tries += xs.length; return xs.map((q) => cameOf(drop(q, Q, row, stay), k.care, stay)); };
  for (const [stage, stay] of (job.stays as number[]).entries()) {
    watchFor(stay); const base = mid.slice(); best = { score: Infinity, x: base, came: [], stay }; const add = (x: ArrayLike<number>): Float64Array => base.map((v, i) => v + x[i]), good = (l: Came[]): boolean => l.every((c) => c.miss === 0 && c.up >= stay - 0.02 && c.fell === null);
    const look = (x: Float64Array, l: Came[]): void => { const score = mean(l.map(worth)); if (score < best.score) best = { score, x: x.slice(), came: l, stay }; }; { const l = ride(base, stay); look(base, l); if (good(l) && (stage < job.stays.length - 1 || job.more === 0)) { mid = base; continue; } }
    climb(D, { tries: job.tries ?? 16, sigma: (job.sigma ?? 0.35) * (stage ? 0.6 : 1), seed: (job.seed ?? 1) + stage + 10 * x0.a }, (l) => l.map((x) => { const y = add(x), c = ride(y, stay); look(y, c); return mean(c.map(worth)); }), (g) => minutes() > (job.minutes ?? 2) * (stage + 1) / job.stays.length || (good(best.came) && (stage < job.stays.length - 1 || g + 1 > (job.more ?? 8)))); mid = best.x as Float64Array<ArrayBuffer>; if (!good(best.came) && stage < job.stays.length - 1 && job.strict) break;
  }
  return { R: made(mid), came: ride(mid, (job.stays as number[])[job.stays.length - 1]), tries, minutes: r(minutes(), 2), x: mid };
}
/** The whole ride that ends in this landing, from its start, with its numbers as they were sent. */
function wholeOf(k: Known, x: Light, R: Rule, g: Rode): Ride {
  const { rule: Q, o } = k, now = Q.f0 + Q.now + x.s.late, t0 = (now - 1 + g.sent.length) * STEP;
  return { ...o, start: startOf(o, x.s), hands: { ...o.hands, then: R.bases[0].then.map(([t, ...h]) => [r(t0 + t, 6), ...h]) }, plan: { from: now * STEP, every: STEP, till: (now + g.sent.length - 1) * STEP, ...(o.plan.catch ? { catch: o.plan.catch } : {}), ...Object.fromEntries(Q.parts.map((p, m) => [p, g.sent.map((y) => y[m])])) } as Ride['plan'] };
}
/** A landing measured: what is off and what a change of the numbers does, stretch by stretch from its row 0 on and past the end of the numbers, where the game's own balance rides (`beyond` s); from that its answers. */
function measuredLanding(k: Known, x: Light, R: Rule, job: Any): { R: Rule; rules: Rules; from: number } {
  const g = drop(x, R, job.back ?? 0, 2.1), o = wholeOf(k, x, R, g), first = Math.round(o.plan.from / STEP), row0 = 3 * Math.floor((x.on.k - first) / 3), shift = x.on.k - first - row0, M = R.parts.length; watchFor(2.1); keptAt(o, k.w, first + row0);
  const topTick = x.on.k + x.top, after = (first + row0 - topTick) * STEP + 1e-6, { rules } = rulesOf(o, k.w, { after, beyond: job.beyond ?? 0.6, thin: job.thin, quick: job.quick, felt: true }); keptAt();
  const J0 = row0 / 3, N = rules.ticks - row0 + 1, S = rules.S.slice(row0 * W, (row0 + N) * W), U = new Float64Array(N * M); for (let i = 0; i < N; i += 1) for (let m = 0; m < M; m += 1) U[i * M + m] = g.sent[Math.min(g.sent.length - 1, row0 + i)][m];
  const cut: Rules = { ...rules, ticks: rules.ticks - row0, S, A: rules.A.slice(J0), B: rules.B.slice(J0), C: rules.C.slice(J0), E: rules.E.slice(J0), seen: rules.seen.slice(row0 * Y), numbers: rules.numbers.slice(J0 * M), top: rules.top - row0 }; return { R: { ...R, bases: [{ ...R.bases[0], top: x.top + shift, end: N - 1, S, U }] }, rules: cut, from: shift };
}
/** Its answers at a price of a change of the numbers. */
function answering(R: Rule, rules: Rules, price: number, pull: number, care?: Care): Rule {
  const T = solveFor(rules, price, care), M = R.parts.length, J = Math.floor((R.bases[0].S.length / W - 1) / 3), P = new Float64Array(J * Z * Z); for (let j = 0; j < J; j += 1) P.set(T.P[j], j * Z * Z);
  const B = { ...R.bases[0], K: T.K.slice(0, J * M * Z), P }; B.go = goOf(R, B); return { ...R, pull, most: 0.5, bases: [B] };
}
/** How wide one landing is: `n` starts within `share` of the box round its own, brought by the same ride of the rule to the same moment, landed with its answers. */
function width(k: Known, job: Any, out: (x: Any) => void): void {
  const found = readFileSync(job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((d) => d.came[0].turn && d.came[0].up >= 2 && d.came[0].fell === null), starts = draw(job.n, job.seed);
  found.forEach((d, q) => {
    if (q % OF !== ME) return; const s = starts[d.a], [x] = lightAt(k, [s], job.at ?? 15, 2.1); if (!x) return; const R0 = madeOf(k, x, job.find, d.x), alone = cameOf(land(x, R0, 2.1), k.care, 2.1), began = clock(), { R, rules, from } = measuredLanding(k, x, R0, job), minutes = r((clock() - began) / 60000, 2), Q: Rule = { ...k.rule, choice: undefined, hop: 0, bases: [k.rule.bases[d.i]] };
    for (const share of job.shares as number[]) {
      const near0 = draw(8, 311, share).map((e): Start => ({ speed: s.speed + e.speed, heading: s.heading + e.heading, along: s.along + e.along, ahead: s.ahead + e.ahead, late: s.late + e.late })), ons = near0.map((e) => { const p = ruled(putDown(k.o, k.w, k.rule, e), Q, 2.1, false, x.till); return p.on && p.fell === undefined ? { ...x, s: e, on: p.on } : undefined; });
      for (const price of job.prices as (number | null)[]) { const L = price === null ? R0 : answering(R, rules, price, job.pull ?? 0.1), at = price === null ? -1 : from - 1, l = [x, ...ons].map((y) => (y ? cameOf(ruled({ ...y.on, i: 0, u: at }, L, 2.1, true), k.care, 2.1) : undefined)); out({ a: d.a, i: d.i, share, price, minutes, alone: alone.up, own: l[0]?.up, turns: l.slice(1).filter((c) => c?.turn).length, stands: l.slice(1).filter((c) => c?.turn && c.up >= 2).length, ups: l.slice(1).map((c) => c && r(c.up, 2)) }); }
    }
  });
}
/** How far apart near starts have come at several rows of the way: what is off against the first of them, in the small differences of `ALL`. */
function spreads(k: Known, job: Any, out: (x: Any) => void): void {
  const starts = draw(job.n, job.seed);
  (job.among as number[]).forEach((a, q) => {
    if (q % OF !== ME) return; const s = starts[a], i = ruled(putDown(k.o, k.w, k.rule, s), k.rule, 1, true).i, Q: Rule = { ...k.rule, choice: undefined, hop: 0, bases: [k.rule.bases[i]] };
    for (const share of job.shares as number[]) {
      const list = [s, ...draw(8, 311, share).map((e): Start => ({ speed: s.speed + e.speed, heading: s.heading + e.heading, along: s.along + e.along, ahead: s.ahead + e.ahead, late: s.late + e.late }))], at = list.map((e) => { const p = putDown(k.o, k.w, k.rule, e), got: Float64Array[] = [], here = new Float64Array(W); p.b.back(p.place); sense(p.b.run, here, 0, 1); got.push(here.slice()); let on: On | undefined; for (const row of job.rows as number[]) { on = ruled(on ?? p, Q, 2.1, false, row).on; if (!on) break; sense(on.b.run, here, 0, 1); got.push(here.slice()); } return got; });
      const d = new Float64Array(Z); ['now', ...(job.rows as number[])].forEach((row, n) => { const rms = new Float64Array(Z); let m = 0; for (let j = 1; j < at.length; j += 1) if (at[j][n] && at[0][n]) { off(at[j][n], at[0][n], 0, d); m += 1; for (let l = 0; l < Z; l += 1) rms[l] += d[l] ** 2; } out({ a, i, share, row, m, rms: Object.fromEntries(ALL.map(([name], l) => [name, r(Math.sqrt(rms[l] / m), 1)])) }); });
    }
  });
}
/** A landing of its own for each start, by many tries: which can be found from which release. */
function singles(k: Known, job: Any, out: (x: Any) => void): void {
  const starts = job.own ? ((job.rides ?? k.rule.bases.map((_, i) => i)) as number[]).map((i) => k.rule.bases[i].from) : job.among ? (job.among as number[]).map((a) => draw(job.n, job.seed)[a]) : draw(job.n, job.seed); lightOnly(k, starts, job, (x, a) => { const y = landed(k, [x], job.find), l = line({ rows: x.on.rows, seen: x.on.seen } as Rode, x.on.rows.length - 1); out({ a: job.among?.[a] ?? job.rides?.[a] ?? a, i: x.i, s: x.s, from: -x.top, at: l, turn: x.came.turn, before: x.came.up, tries: y.tries, minutes: y.minutes, came: y.came.map((c) => ({ turn: c.turn, miss: c.miss, up: c.up, fell: c.fell, why: c.why, score: r(worth(c), 2), parts: c.parts, down: c.down, nose: c.nose })), x: Array.from(y.x, (v) => r(v, 4)) }); });
}
function lightOnly(k: Known, starts: Start[], job: Any, f: (x: Light, a: number) => void): void { starts.forEach((s, a) => { if (a % OF !== ME) return; const [x] = lightAt(k, [s], job.at ?? 15, 2.1, job.early ?? Math.min(3, job.at ?? 15), job.own ? (job.rides?.[a] ?? a) : undefined); if (x) { x.a = a; f(x, a); } }); }
/** Starts of the box (`draw`) that the rule gives to its ride `i`, as practice has it. */
function startsFor(R: Rule, i: number, n: number, seed: number): Start[] { const out: Start[] = [], C = R.choice!; for (let q = 0; out.length < n && q < 400; q += 1) for (const s of draw(50, 1300021 * seed + q)) if (out.length < n && chosen(C, [s.speed / BOX.speed, s.heading / BOX.heading, s.along / BOX.along, s.ahead / BOX.ahead, s.late / BOX.late]) === i) out.push(s); return out; }
/** The rule's rides from these starts at the row `at` after the highest nose of their ride; what falls before that or doesn't take the ride `i` is left out. */
function cloudOf(k: Known, i: number, starts: Start[], at: number): Light[] {
  return starts.flatMap((s, a) => { const p = putDown(k.o, k.w, k.rule, s), g = ruled(p, k.rule, 2.1, false, at); if (!g.on || g.fell !== undefined || g.i !== i) return []; const c = ruled(p, k.rule, 0.6, true), came = cameOf(c, k.care, 0.6), whole = ruled(g.on, k.rule, 1), top = topOf(whole), n0 = g.on.sent.length; return [{ s, a, i, on: g.on, top: top + 1 - g.on.k, U: whole.sent.slice(Math.max(0, n0 - 1)), came, till: at }]; });
}
/** A landing with its numbers changed by `x` at knots (as `madeOf`), its answers and the way they hold to as they are. */
function nudged(R: Rule, job: Any, x: ArrayLike<number>, from: number): Rule {
  const M = R.parts.length, B = R.bases[0], U = B.U.slice(), N = U.length / M, rows = job.rows as number, every = job.every as number, n = Math.floor((rows - 1) / every) + 1, e = M * n;
  for (let i = from + 1; i < N; i += 1) { const u = (i - from - 1) / every, a = Math.min(n - 1, Math.floor(u)), b = Math.min(n - 1, a + 1), f = Math.min(1, u - a); for (let m = 0; m < M; m += 1) { const [lo, hi] = LIMITS[R.parts[m]]; U[i * M + m] = clamp(U[i * M + m] + (job.size[R.parts[m]] ?? 0.2) * (hi - lo) * ((1 - f) * x[m * n + a] + f * x[m * n + b]), lo, hi); } }
  const [[t, stick, how, trim]] = B.then; return { ...R, bases: [{ ...B, U, then: [[t, clamp((stick as number) + 0.7 * x[e + 1], -1, 1), how, clamp((trim ?? 0) + 0.7 * x[e + 2], -1, 1)]] }] };
}
const drop = (x: Light, L: Rule, from: number, stay: number, hard = false): Rode => ruled({ ...x.on, i: 0, u: from - 1 }, L, stay, hard), stands = (c: Came): boolean => c.turn && c.up >= 2;
/** Landings for one ride of the rule, made for the states it really brings (`cloudOf`): one found for one of them (`landed`), measured, then made better for several at once with its answers on, measured again; each counted on all the others. */
function sturdy(k: Known, job: Any, out: (x: Any) => void, keepIt: (x: Any) => void): void {
  (job.rides as number[]).forEach((i, q) => {
    if (q % OF !== ME) return; const began = clock(), minutes = (): number => r((clock() - began) / 60000, 1), cloud = cloudOf(k, i, startsFor(k.rule, i, job.n, job.seed ?? 1), job.at), tell = (name: string, x: Any): void => out({ i, name, minutes: minutes(), cloud: cloud.length, turns: cloud.filter((c) => c.came.turn).length, ...x }); if (cloud.length < 3) { tell('no cloud', {}); return; }
    // Where to begin: the state in the middle of them, by what is felt; then others.
    const felt = cloud.map((c) => { c.on.b.back(c.on.place); const h = new Float64Array(W); sense(c.on.b.run, h, 0, 1); return h; }), d = new Float64Array(Z), far = felt.map((a) => felt.reduce((t, b) => { off(a, b, 0, d); let s = 0; for (let l = 0; l < Z; l += 1) s += Math.min(9, d[l] * d[l]); return t + Math.sqrt(s); }, 0) / felt.length), order = far.map((_, a) => a).sort((a, b) => far[a] - far[b]);
    // With landings known already (`known`): the one that holds the most of these states, or costs the least there, is where the search begins, first from a state that it holds.
    const lib = job.known ? library(job.known, new Map()).map((y) => { watchFor(2.1); const l = cloud.map((c) => cameOf(drop(c, asRule(k.rule, y), y.from, 2.1, true), k.care, 2.1)); return { y, l, n: l.filter(stands).length, c: mean(l.map(worth)) }; }).sort((p, q) => q.n - p.n || p.c - q.c) : [], top0 = lib[0], known = top0 && { L: asRule(k.rule, top0.y), from: top0.y.from }; if (top0) { tell('known', { by: top0.y.name, stands: top0.n, all: lib.map((q) => q.n).join(' ') }); order.sort((p, q) => Number(stands(top0.l[q])) - Number(stands(top0.l[p])) || (stands(top0.l[p]) ? 0 : worth(top0.l[p]) - worth(top0.l[q]))); }
    for (const a of order.slice(0, job.firsts ?? 2)) {
      const x = cloud[a], one = landed(k, [x], { ...job.find, ...job.first }, known); tell('one', { of: a, came: one.came.map((c) => [c.turn, r(c.up, 2), c.fell]), tries: one.tries, minutes1: one.minutes }); if (!one.came.every(stands)) continue;
      let L = one.R, from = known?.from ?? 0, best = { n: -1, L, from, ups: [] as number[] }; const count = (Q: Rule, f: number, name: string): number => { watchFor(2.1); const l = cloud.map((y) => cameOf(drop(y, Q, f, 2.1, true), k.care, 2.1)), n = l.filter(stands).length; tell(name, { of: a, stands: n, ups: l.map((c) => (c.turn ? r(c.up, 1) : -r(c.up, 1))) }); if (n > best.n) best = { n, L: Q, from: f, ups: l.map((c) => (c.turn ? c.up : 0)) }; return n; };
      for (let round = 0; round <= (job.rounds ?? 1); round += 1) {
        const m = measuredLanding(k, x, L, { ...job, back: from }), made = (job.prices as number[]).map((p) => ({ p, Q: answering(m.R, m.rules, p, job.pull ?? 0.1) })); let to = -1, most = -1; made.forEach(({ p, Q }, j) => { const n = count(Q, m.from, `answers ${p}, round ${round}`); if (n > most) { most = n; to = j; } }); L = made[to].Q; from = m.from; if (round === (job.rounds ?? 1)) break;
        const list = [x, ...order.filter((b) => b !== a).slice(0, (job.views ?? 5) - 1).map((b) => cloud[b])], D = sizeOfFind(k, job.find), zero = new Float64Array(D), t0 = clock(), price = (v: ArrayLike<number>): { score: number; n: number } => { const Q = nudged(L, job.find, v, from), l = list.map((y) => cameOf(drop(y, Q, from, 2.1), k.care, 2.1)); return { score: mean(l.map(worth)), n: l.filter((c) => stands(c) && c.fell === null).length }; }; let top = { ...price(zero), v: zero }; const was = { ...top };
        climb(D, { tries: job.tries ?? 16, sigma: job.sigma ?? 0.15, seed: 7 + round }, (l) => l.map((v) => { const c = price(v); if (c.score < top.score) top = { ...c, v: v.slice() }; return c.score; }), () => (clock() - t0) / 60000 > (job.minutes ?? 2) || top.n === list.length); L = nudged(L, job.find, top.v, from); tell('several', { of: a, was: [r(was.score, 2), was.n], now: [r(top.score, 2), top.n], views: list.length }); count(L, from, `nudged, round ${round}`);
      }
      keepIt({ i, n: best.n, of: cloud.length, from: best.from, L: best.L.bases[0], ups: best.ups, s: x.s, name: '' });
    }
  });
}
/** One landing of the rule's: its numbers with their answers, the row it begins at, the state it was made for and how many it held. */
interface Drop { L: Base; from: number; i: number; s: Start; n: number; of: number; name: string }
const asRule = (R: Rule, y: Drop): Rule => ({ ...R, now: 0, soft: 0, hop: 0, choice: undefined, reflex: undefined, pull: 0.1, most: 0.5, bases: [y.L] });
/** All landings that the programs of this job have made so far (`<OUT>.<i>.lands`) and those of `files`. */
function library(files: string[], seen: Map<string, Drop>): Drop[] { const more: Drop[] = []; for (const f of files) { if (!existsSync(f)) continue; let l: Any[]; try { l = deserialize(readFileSync(f)) as Any[]; } catch { continue; } l.forEach((y, j) => { const name = `${f.split('/').pop()}:${j}`; if (!seen.has(name)) { const d = { ...y, name } as Drop; seen.set(name, d); more.push(d); } }); } return more; }
/**
 * More landings where none is known that holds: the rule rides starts of its own from all over the box to the row `at`; each of these states is landed with every landing there is; for one that all of them lose the landing that comes nearest is taken on by many tries (`landed`), measured, and kept if it holds
 * `hold` of this program's states. Each program has states of its own and takes in what the others have found.
 */
function fill(k: Known, job: Any, out: (x: Any) => void, began: number): void {
  const minutes = (): number => r((clock() - began) / 60000, 1), starts = draw(job.n, 1700003 * job.seed).filter((_, a) => a % OF === ME), R = k.rule, files = [...((job.files ?? []) as string[]), ...Array.from({ length: OF }, (_, i) => `${process.env.OUT!}.${i}.lands`)], seen = new Map<string, Drop>(), mine: Drop[] = [], tried = new Set<number>(); let lost = 0;
  const pool = starts.flatMap((s, a) => { const p = putDown(k.o, k.w, R, s), g = ruled(p, R, 2.1, false, job.at); if (!g.on || g.fell !== undefined) { lost += 1; return []; } const c = cameOf(ruled(p, R, 0.6, true), k.care, 0.6); if (!c.turn && !job.every) { lost += 1; return []; } const whole = ruled(g.on, R, 1), top = topOf(whole); return [{ s, a, i: g.i, on: g.on, top: top + 1 - g.on.k, U: whole.sent.slice(Math.max(0, g.on.sent.length - 1)), came: c, till: job.at as number } as Light]; });
  const T: { name: string; got: Came[] }[] = [], take = (): void => { for (const y of library(files, seen)) { watchFor(2.1); T.push({ name: y.name, got: pool.map((x) => cameOf(drop(x, asRule(R, y), y.from, 2.1, true), k.care, 2.1)) }); } }, held = (a: number): boolean => T.some((t) => stands(t.got[a]));
  out({ pool: pool.length, lost, of: starts.length, minutes: minutes() }); const each = { ...job.find };
  for (let round = 0; ; round += 1) {
    take(); const some = pool.map((_, a) => a).filter((a) => held(a)).length; out({ round, minutes: minutes(), landings: T.length, held: some, of: pool.length, holds: T.map((t) => t.got.filter(stands).length).join(' ') }); if (minutes() > job.minutes) break;
    const open = pool.map((_, a) => a).filter((a) => !held(a) && !tried.has(a)); if (!open.length) break; const a = open[0], x = pool[a]; tried.add(a);
    // Where to begin: the landing that costs least from here.
    watchFor(2.1); const price = [...seen.values()].map((y) => ({ y, c: worth(cameOf(drop(x, asRule(R, y), y.from, 2.1), k.care, 2.1)) })).sort((p, q) => p.c - q.c), near0 = price[0]; const got = landed(k, [x], { ...each, seed: 1 + round + 100 * ME }, near0 && { L: asRule(R, near0.y), from: near0.y.from }), ok = got.came.every(stands); let kept = -1, ups: number[] = [];
    if (ok) { const m = measuredLanding(k, x, got.R, { ...job, back: near0?.y.from ?? 0 }); let best: { n: number; Q: Rule } | undefined; for (const p of job.prices as number[]) { const Q = answering(m.R, m.rules, p, 0.1); watchFor(2.1); const l = pool.map((z) => cameOf(drop(z, Q, m.from, 2.1, true), k.care, 2.1)), n = l.filter(stands).length; if (!best || n > best.n) { best = { n, Q }; ups = l.map((c) => (c.turn ? r(c.up, 1) : -r(c.up, 1))); } } kept = best!.n; if (kept >= (job.hold ?? 2)) { mine.push({ L: best!.Q.bases[0], from: m.from, i: x.i, s: x.s, n: kept, of: pool.length, name: '' }); writeFileSync(`${process.env.OUT!}.${ME}.new`, serialize(mine)); renameSync(`${process.env.OUT!}.${ME}.new`, `${process.env.OUT!}.${ME}.lands`); } }
    out({ start: a, i: x.i, by: near0 && [near0.y.name, r(near0.c, 2)], found: ok, up: r(got.came[0].up, 2), turn: got.came[0].turn, tries: got.tries, minutes1: got.minutes, minutes: minutes(), holds: kept, ups });
  }
}
/** A start ridden by the rule to the row at which the landing is chosen: the state there, or none if it has fallen before. */
function stateAt(k: Known, s: Start, at: number, by?: number): { on: On; felt: Float64Array; i: number } | undefined {
  const R = by === undefined ? k.rule : { ...k.rule, choice: undefined, hop: 0, bases: [k.rule.bases[by]] }, g = ruled(putDown(k.o, k.w, R, s), R, 2.1, true, at); if (!g.on || g.fell !== undefined) return undefined;
  g.on.b.back(g.on.place); const felt = new Float64Array(W); sense(g.on.b.run, felt, 0, 1); return { on: g.on, felt, i: by ?? g.i };
}
/** One practised start: what was felt at the row of the choice, and how long each landing stood from there, s (below 0: the turn was none). */
interface Practised { s: Start; i: number; felt?: Float64Array; ups: Record<string, number> }
/** Practice for the choice of a landing: starts from a seed of their own, each landed with every landing there is from the row `at` on. `whole`: a rule that chooses already before that row; the states are the ones it brings. */
function practise(k: Known, job: Any, out: (x: Any) => void): void {
  const lib = library(job.files, new Map()), H = job.whole ? (deserialize(readFileSync(job.whole)) as Whole) : undefined, at0 = H?.stages[0].at ?? job.at, list: Practised[] = []; watchFor(2.1);
  draw(job.n, 1900003 * job.seed).forEach((s, a) => { if (a % OF !== ME) return; const x = H ? stateOn(k, H, s, job.at) : stateAt(k, s, job.at); if (!x) { list.push({ s, i: -1, ups: {} }); return; } const ups: Record<string, number> = {}; for (const y of lib) { const c = cameOf(ruled({ ...x.on, i: 0, u: y.from + job.at - at0 - 1 }, asRule(k.rule, y), 2.1, true), k.care, 2.1); ups[y.name] = c.turn ? c.up : -c.up; } list.push({ s, i: x.i, felt: x.felt, ups }); });
  writeFileSync(`${process.env.OUT!}.${ME}.prac`, serialize(list)); out({ practised: list.length, there: list.filter((x) => x.felt).length, landings: lib.length, any: list.filter((x) => Object.values(x.ups).some((u) => u >= 2)).length, turnAny: list.filter((x) => Object.values(x.ups).some((u) => u > 0)).length });
}
/** Which landing is taken from which state: `to`: a state to tell others against, `Q`: what counts in a difference (rows of `Z`), `X`: the practised states in that, `T`: how well each landing did there (1: it stood), `h`: how near counts. */
interface Pick { to: Float64Array; Q: Float64Array; X: Float64Array; T: Float32Array; h: number; names: string[] }
/** The whole rule beside the turn's: its landings, and at which rows after the highest nose it chooses among them, each time anew by what is felt then. */
export interface Whole { drops: Drop[]; stages: { at: number; pick: Pick }[] }
/** The eigenvalues and vectors (rows) of a symmetric matrix, by turning its largest pairs away (Jacobi). */
function eigen(m: Float64Array, n: number): { l: Float64Array; V: Float64Array } {
  const a = m.slice(), V = new Float64Array(n * n); for (let i = 0; i < n; i += 1) V[i * n + i] = 1;
  for (let turn = 0; turn < 60; turn += 1) {
    let rest = 0; for (let p = 0; p < n; p += 1) for (let q = p + 1; q < n; q += 1) rest += a[p * n + q] ** 2; if (rest < 1e-18) break;
    for (let p = 0; p < n; p += 1) for (let q = p + 1; q < n; q += 1) {
      const x = a[p * n + q]; if (Math.abs(x) < 1e-15) continue; const t0 = (a[q * n + q] - a[p * n + p]) / (2 * x), t = Math.sign(t0 || 1) / (Math.abs(t0) + Math.sqrt(t0 * t0 + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let i = 0; i < n; i += 1) { const u = a[i * n + p], v = a[i * n + q]; a[i * n + p] = c * u - s * v; a[i * n + q] = s * u + c * v; } for (let i = 0; i < n; i += 1) { const u = a[p * n + i], v = a[q * n + i]; a[p * n + i] = c * u - s * v; a[q * n + i] = s * u + c * v; } for (let i = 0; i < n; i += 1) { const u = V[p * n + i], v = V[q * n + i]; V[p * n + i] = c * u - s * v; V[q * n + i] = s * u + c * v; }
    }
  }
  return { l: Float64Array.from({ length: n }, (_, i) => a[i * n + i]), V };
}
const seenAs = (P: Pick, felt: Float64Array): Float64Array => { const d = new Float64Array(Z), q = P.Q.length / Z, y = new Float64Array(q); off(felt, P.to, 0, d); for (let i = 0; i < q; i += 1) for (let l = 0; l < Z; l += 1) y[i] += P.Q[i * Z + l] * d[l]; return y; };
/** The landing that stood most often from practised states like this one; `skip`: one of them left out. */
function picked(P: Pick, y: Float64Array, skip = -1, among?: number[]): number {
  const q = P.Q.length / Z, n = P.X.length / q, M = P.names.length, s = new Float64Array(M); for (let a = 0; a < n; a += 1) { if (a === skip) continue; let d = 0; for (let i = 0; i < q; i += 1) d += (y[i] - P.X[a * q + i]) ** 2; const g = Math.exp(-d / (2 * P.h * P.h)) + 1e-6; for (let m = 0; m < M; m += 1) s[m] += g * P.T[a * M + m]; }
  let to = among?.[0] ?? 0; for (const m of among ?? s.keys()) if (s[m] > s[to]) to = m; return to;
}
/** The choice made out of what was practised (`practise`): what counts is what being off costs by the landings' own answers, all of them taken together; how sharply, how near and by how many of its ways is settled by leaving out one state after the other. */
function teach(job: Any, out: (x: Any) => void): Whole {
  const lib = library(job.files, new Map()), all = (job.practised as string[]).flatMap((f) => (existsSync(f) ? (deserialize(readFileSync(f)) as Practised[]) : [])), l = all.filter((x) => x.felt), names = lib.map((y) => y.name).filter((name) => l.every((x) => x.ups[name] !== undefined)), M = names.length, n = l.length, T = new Float32Array(n * M), C = new Float64Array(Z * Z);
  l.forEach((x, a) => names.forEach((name, m) => { const u = x.ups[name]; T[a * M + m] = u >= 2 ? 1 : u > 0 ? 0.1 * Math.min(1, u / 2) : 0; })); for (const y of lib) { let size = 0; for (let i = 0; i < Z; i += 1) size += y.L.P[i * Z + i]; for (let i = 0; i < Z; i += 1) for (let j = 0; j < Z; j += 1) C[i * Z + j] += (y.L.P[i * Z + j] + y.L.P[j * Z + i]) / (2 * size * lib.length); }
  const { l: L, V } = eigen(C, Z), order = [...L.keys()].sort((a, b) => L[b] - L[a]), mid = l[0].felt!; let best = { ok: -1, P: undefined as unknown as Pick, how: '' };
  for (const sharp of [1, 0.5, 0.25]) for (const many of [3, 5, 8, 12, 20]) {
    const Q = new Float64Array(many * Z); order.slice(0, many).forEach((e, i) => { const f = Math.max(1e-9, L[e] / L[order[0]]) ** (sharp / 2); for (let j = 0; j < Z; j += 1) Q[i * Z + j] = f * V[e * Z + j]; }); const P: Pick = { to: mid, Q, X: new Float64Array(0), T, h: 1, names }, X = new Float64Array(n * many); l.forEach((x, a) => X.set(seenAs(P, x.felt!), a * many)); P.X = X;
    const wide: number[] = []; for (let a = 0; a < n; a += 1) { const d: number[] = []; for (let b = 0; b < n; b += 1) if (a !== b) { let v = 0; for (let i = 0; i < many; i += 1) v += (X[a * many + i] - X[b * many + i]) ** 2; d.push(v); } d.sort((p, q) => p - q); wide.push(Math.sqrt(d[Math.min(d.length - 1, 5)])); } wide.sort((a, b) => a - b); const near0 = wide[Math.floor(wide.length / 2)];
    for (const f of [0.35, 0.6, 1, 1.7]) { const R = { ...P, h: f * near0 }; let ok = 0; for (let a = 0; a < n; a += 1) if (T[a * M + picked(R, X.subarray(a * many, (a + 1) * many), a)] === 1) ok += 1; if (ok > best.ok) best = { ok, P: R, how: `sharp ${sharp}, ${many} ways, near ${f}` }; }
  }
  const any = l.filter((_, a) => names.some((_1, m) => T[a * M + m] === 1)).length, one = Math.max(...names.map((_, m) => l.filter((_1, a) => T[a * M + m] === 1).length)); out({ taught: n, of: all.length, landings: M, any, best: one, chosen: best.ok, how: best.how }); const H: Whole = job.whole ? (deserialize(readFileSync(job.whole)) as Whole) : { drops: [], stages: [] }; for (const y of lib) if (!H.drops.some((z) => z.name === y.name)) H.drops.push(y); H.stages = [...H.stages.filter((z) => z.at < job.at), { at: job.at, pick: best.P }]; return H;
}
/** The landing that the rule takes at one of its rows, and the row of the landing that belongs to it (the first choice is made where the landings begin). */
function taken(H: Whole, n: number, felt: Float64Array): { y: Drop; row: number } { const { at, pick } = H.stages[n], name = pick.names[picked(pick, seenAs(pick, felt))], y = H.drops.find((z) => z.name === name)!; return { y, row: y.from + at - H.stages[0].at }; }
/** The whole rule from a start: the turn by its ride, then the landings, each chosen at its row by what is felt there. `by`: the turn's ride, told instead of chosen. `until`: only to that row after the highest nose. */
function flown(k: Known, H: Whole, s: Start, stay: number, hard: boolean, by?: number, until?: number): { g: Rode; names: string[]; i: number; at?: { on: On; felt: Float64Array } } {
  const at0 = H.stages[0].at; let x = stateAt(k, s, at0, by); if (!x) { const R = by === undefined ? k.rule : { ...k.rule, choice: undefined, hop: 0, bases: [k.rule.bases[by]] }, g = ruled(putDown(k.o, k.w, R, s), R, stay, hard); return { g, names: [], i: by ?? g.i }; }
  const names: string[] = [], { i } = x; for (let n = 0; ; n += 1) {
    const { y, row } = taken(H, n, x.felt), R = asRule(k.rule, y), next = H.stages[n + 1]?.at, to = Math.min(next ?? Infinity, until ?? Infinity); names.push(y.name); if (to === Infinity) return { g: ruled({ ...x.on, i: 0, u: row - 1 }, R, stay, hard), names, i };
    const g: ReturnType<typeof ruled> = ruled({ ...x.on, i: 0, u: row - 1 }, R, stay, true, y.from + to - at0 - y.L.top + 1); if (!g.on || g.fell !== undefined) return { g: hard ? g : ruled({ ...x.on, i: 0, u: row - 1 }, R, stay, false), names, i };
    g.on.b.back(g.on.place); const felt = new Float64Array(W); sense(g.on.b.run, felt, 0, 1); x = { on: g.on, felt, i }; if (to === until) return { g, names, i, at: x };
  }
}
/** The state that the whole rule brings a start to at a row after its choices before that. */
function stateOn(k: Known, H: Whole, s: Start, at: number): { on: On; felt: Float64Array; i: number } | undefined { const f = flown(k, { ...H, stages: H.stages.filter((z) => z.at < at) }, s, 2.1, true, undefined, at); return f.at && { ...f.at, i: f.i }; }
/** Counts the whole rule on starts drawn from `seed`, each ride ended by a fall of the game's own test. */
function countWhole(k: Known, H: Whole, job: Any, out: (x: Any) => void): void {
  watchFor(job.stay ?? 2.6); draw(job.n, job.seed).forEach((s, a) => { if (a % OF !== ME) return; const { g, names, i } = flown(k, H, s, job.stay ?? 2.6, true), c = cameOf(g, k.care, job.stay ?? 2.6); out({ judged: job.seed, a, ...s, ...c, parts: undefined, i, landings: names }); });
}
/** A turn and its landing made one ride of the rule, from the start the landing was found for: measured from "now" to the end of the landing's numbers and `beyond` s past it, so that what being off costs counts the landing from the first row on. */
function told(k: Known, L: Rule, s: Start, g: Rode, job: Any): Base { return baseOf(k.rule, measured(wholeOf(k, { s } as Light, L, g), k.w, k.sooner, 9, s, !!job.quick, job.beyond ?? 0.6), { price: job.price ?? 30, ends: 9, then: L.bases[0].then }); }
function joined(k: Known, y: Drop, job: Any): Base | undefined {
  const x = stateAt(k, y.s, job.at, y.i); if (!x) return undefined; const L = asRule(k.rule, y); watchFor(2.1); const g = ruled({ ...x.on, i: 0, u: y.from - 1 }, L, 2.1); return stands(cameOf(g, k.care, 2.1)) ? told(k, L, y.s, g, job) : undefined;
}
/** Joins the landings of `files` with their turns and counts each on `n` fresh starts of its own ride (`startsFor`, a seed that no landing was made or picked with), beside the turn's ride and the landing one after the other; the joined rides are written as a rule. */
function join(k: Known, job: Any, out: (x: Any) => void): void {
  const lib = library(job.files, new Map()).filter((y) => y.n >= (job.hold ?? 1)), bases: Base[] = []; lib.forEach((y, q) => {
    if (q % OF !== ME) return; const began = clock(), B = joined(k, y, job); if (!B) { out({ join: y.name, i: y.i, none: true }); return; } bases.push(B); const minutes = r((clock() - began) / 60000, 1), J: Rule = { ...k.rule, choice: undefined, hop: 0, bases: [B] }, starts = startsFor(k.rule, y.i, job.n ?? 16, job.seed);
    watchFor(2.1); const one = starts.map((s) => cameOf(ruled(putDown(k.o, k.w, J, s), J, 2.1, true), k.care, 2.1)), two = starts.map((s) => { const x = stateAt(k, s, job.at, y.i); return x ? cameOf(ruled({ ...x.on, i: 0, u: y.from - 1 }, asRule(k.rule, y), 2.1, true), k.care, 2.1) : undefined; }), own = cameOf(ruled(putDown(k.o, k.w, J, y.s), J, 2.1, true), k.care, 2.1);
    const tell = (l: (Came | undefined)[]): Any => ({ turns: l.filter((c) => c?.turn).length, stands: l.filter((c) => c && stands(c)).length, ups: l.map((c) => c && (c.turn ? r(c.up, 1) : -r(c.up, 1))) }); out({ join: y.name, i: y.i, made: [y.n, y.of], minutes, own: [own.turn, own.up, own.nose, own.quick], of: starts.length, joined: tell(one), apart: tell(two) });
  }); writeFileSync(`${process.env.OUT!}.${ME}.bases`, serialize(bases));
}
const only = (k: Known, B: Base): Rule => ({ ...k.rule, choice: undefined, hop: 0, reflex: undefined, bases: [B] });
/**
 * A turn and a landing in one ride of the rule, each with the answers it was given by itself: the turn's up to the row at which the landing begins (`at` after the highest nose), the landing's from there on. Measured together (`joined`) the same two lose most starts, because the landing's price then
 * drives the answers of the turn. What being off costs is the landing's from the cut on, so a turn can be steered to a release that this landing holds.
 */
function spliced(k: Known, T: Base, y: Drop, at: number): Base {
  const R = k.rule, M = R.parts.length, L = y.L, cut = T.top + at - 1, back = y.from - cut, NL = L.S.length / W, N = NL - back, S = new Float64Array(N * W), U = new Float64Array(N * M), J = Math.max(1, Math.floor((N - 1 - R.now) / R.hold)), K = new Float64Array(J * M * Z), P = new Float64Array(J * Z * Z), JT = T.K.length / (M * Z), JL = L.K.length / (M * Z);
  S.set(T.S.subarray(0, cut * W)); S.set(L.S.subarray(y.from * W), cut * W); U.set(T.U.subarray(0, (cut + 1) * M)); U.set(L.U.subarray((y.from + 1) * M), (cut + 1) * M);
  for (let j = 0; j < J; j += 1) { const mid = R.now + j * R.hold + 1, own = mid < cut, q = own ? Math.min(JT - 1, j) : clamp(Math.floor((mid + back) / R.hold), 0, JL - 1), X = own ? T : L; K.set(X.K.subarray(q * M * Z, (q + 1) * M * Z), j * M * Z); P.set(X.P.subarray(q * Z * Z, (q + 1) * Z * Z), j * Z * Z); }
  const B: Base = { top: T.top, end: L.end - back, S, U, K, P, go: new Float64Array(0), then: L.then, from: T.from }; B.go = goOf(R, B); return B;
}
/** A turn's ride of the rule with its landing: the two and what they make together. */
interface Pair { B: Base; T: Base; y: Drop; from: Start }
/** A turn's ride and then, from the row `at` after its highest nose on, a landing: from a start put down (`p`), ended by a fall. */
function apart(k: Known, p: Parameters<typeof ruled>[0], T: Base, y: Drop, at: number, stay = 2.1): Came {
  const R = only(k, T), g = ruled(p, R, stay, true, at); if (!g.on || g.fell !== undefined) return cameOf(g.on ? ruled(p, R, stay, true) : g, k.care, stay); return cameOf(ruled({ ...g.on, i: 0, u: y.from - 1 }, asRule(k.rule, y), stay, true), k.care, stay);
}
const toldOf = (l: Came[]): Any => ({ turns: l.filter((c) => c.turn).length, stands: l.filter(stands).length, ups: l.map((c) => (c.turn ? r(c.up, 1) : -r(c.up, 1))), nose: l.filter(stands).map((c) => c.nose).join(' '), quick: l.filter(stands).map((c) => c.quick).join(' ') });
/** Pairs of the landings in `files` (`pick`: of these only) with the ride of the rule each was made for or, with `rides`, with each of these; counted on `n` fresh starts that the rule gives to that ride. */
function pairs(k: Known, job: Any, out: (x: Any) => void): void {
  const all: Pair[] = [], lib = library(job.files, new Map()).filter((y) => (job.pick ? (job.pick as string[]).includes(y.name) : y.n >= (job.hold ?? 1))), todo = lib.flatMap((y) => ((job.rides as number[] | undefined) ?? [y.i]).map((i) => ({ y, i })));
  todo.forEach(({ y, i }, q) => {
    if (q % OF !== ME) return; const T = k.rule.bases[i], B = spliced(k, T, y, job.at), starts = job.n ? startsFor(k.rule, i, job.n, job.seed) : []; all.push({ B, T, y, from: T.from }); watchFor(2.1);
    out({ pair: y.name, i, made: [y.i, y.n, y.of], of: starts.length, ...toldOf(starts.map((s) => apart(k, putDown(k.o, k.w, k.rule, s), T, y, job.at))) });
  }); writeFileSync(`${process.env.OUT!}.${ME}.pairs`, serialize(all));
}
const farOf = (a: Start, b: Start): number => Math.hypot((a.speed - b.speed) / BOX.speed, (a.heading - b.heading) / BOX.heading);
/**
 * New rides where none of the pairs both turns and stands: for such a start the turn of the pair that comes nearest is steered on by measured steps (`steered`) to a release that its landing holds (`spliced`: what being off costs there is the landing's own price); the new turn is measured anew and kept if
 * it, and then the landing, turn and stand from `hold` of this program's starts, those further than `within` of the box from it left out. Each program has starts of its own and takes in what the others have made (`<OUT>.<i>.pairs`) beside those of `files`.
 */
function bring(k: Known, job: Any, out: (x: Any) => void, began: number): void {
  const minutes = (): number => r((clock() - began) / 60000, 1), within = job.within ?? 1, pool = draw(job.n, 2100001 * job.seed).filter((_, a) => a % OF === ME), files = [...((job.files ?? []) as string[]), ...Array.from({ length: OF }, (_, i) => `${process.env.OUT!}.${i}.pairs`)], count = new Map<string, number>(), all: { p: Pair; name: string; got: (Came | undefined)[] }[] = [], mine: Pair[] = [], tried = new Set<number>(), puts = pool.map((s) => putDown(k.o, k.w, k.rule, s)), L = { terms: job.terms, stay: 2.1, up: 2, ...job.steer }, good = (c?: Came): boolean => !!c && stands(c);
  const ride = (T: Base, y: Drop, from: Start): (Came | undefined)[] => { watchFor(2.1); return puts.map((p, a) => (farOf(pool[a], from) <= within ? apart(k, p, T, y, job.at) : undefined)); }, take = (): void => { for (const f of files) { if (!existsSync(f)) continue; let l: Pair[]; try { l = deserialize(readFileSync(f)) as Pair[]; } catch { continue; } for (let j = count.get(f) ?? 0; j < l.length; j += 1) all.push({ p: l[j], name: `${f.split('/').pop()}:${j}`, got: ride(l[j].T, l[j].y, l[j].from) }); count.set(f, Math.max(count.get(f) ?? 0, l.length)); } };
  for (let round = 0; ; round += 1) {
    take(); const held = pool.map((_, a) => all.filter((x) => good(x.got[a])).length); out({ round, minutes: minutes(), rides: all.length, turned: pool.filter((_, a) => all.some((x) => x.got[a]?.turn)).length, held: held.filter((n) => n).length, of: pool.length, by: all.map((x) => `${x.got.filter((c) => c?.turn).length}/${x.got.filter(good).length}`).join(' ') }); if (minutes() > job.minutes) break;
    const a = pool.findIndex((_, q) => !held[q] && !tried.has(q)); if (a < 0 || !all.length) break; tried.add(a); const cost = (c?: Came): number => (c ? c.miss + 0.3 * c.score : 1e9), near0 = all.slice().sort((p, q) => cost(p.got[a]) - cost(q.got[a]) || farOf(p.p.from, pool[a]) - farOf(q.p.from, pool[a])).slice(0, job.by ?? 1);
    for (const from of near0) {
      const at = clock(); tellAll({ ...k, rule: only(k, from.p.B) }); const x = steered(pool[a], L, 0); let kept: Any, own: Any;
      if (x.base && x.came.turn) {
        watchFor(2.1); const J = only(k, x.base), g = ruled(puts[a], J, 2.1), o = wholeOf(k, { s: pool[a] } as Light, J, g), T = baseOf(k.rule, measured(o, k.w, k.sooner, 0.75, pool[a], !!job.quick), { price: 30, ends: 0.75 }), got = ride(T, from.p.y, pool[a]), c = got[a]!; own = [c.turn, c.up, c.nose, c.quick]; const n = got.filter(good).length; kept = [got.filter((q) => q?.turn).length, n, got.filter((q) => q).length];
        if (n >= (job.hold ?? 2)) { mine.push({ B: spliced(k, T, from.p.y, job.at), T, y: from.p.y, from: pool[a] }); writeFileSync(`${process.env.OUT!}.${ME}.new`, serialize(mine)); renameSync(`${process.env.OUT!}.${ME}.new`, `${process.env.OUT!}.${ME}.pairs`); }
      }
      out({ start: a, s: pool[a], by: from.name, before: [x.before.lines, x.before.up], now: [x.came.lines, x.came.up], steps: x.round, told: x.told, own, kept, took: r((clock() - at) / 60000, 1), minutes: minutes() }); if (kept && kept[1] >= (job.hold ?? 2)) break;
    }
  }
}
const pairsOf = (files: string[]): Pair[] => files.flatMap((f) => (existsSync(f) ? (deserialize(readFileSync(f)) as Pair[]) : [])), feltAt = (p: Parameters<typeof ruled>[0]): Float64Array => { const felt = new Float64Array(W); p.b.back(p.place); sense(p.b.run, felt, 0, 1); return felt; };
/** Practice with the pairs: `n` starts of a seed of their own, what each feels like a tick before "now", and what each pair within reach makes of it: s stood, below 0 without the turn, NaN not ridden. */
function practisePairs(k: Known, job: Any, out: (x: Any) => void): void {
  const l = pairsOf(job.files), within = job.within ?? 1, list = draw(job.n, 1100001 * job.seed).flatMap((s, a) => { if (a % OF !== ME) return []; const p = putDown(k.o, k.w, k.rule, s), felt = feltAt(p); watchFor(2.1); return [{ s, felt, ups: l.map((x) => { if (farOf(x.from, s) > within) return NaN; const { c } = flight(k, p, x.T, x.y, job.at); return c.turn ? c.up : -c.up - 1e-3; }) }]; });
  writeFileSync(`${process.env.OUT!}.${ME}.tried`, serialize(list)); out({ practised: list.length, pairs: l.length, turnAny: list.filter((x) => x.ups.some((u) => u > 0)).length, standAny: list.filter((x) => x.ups.some((u) => u >= 2)).length });
}
/** The pairs with the choice among them, as practice has it: half for the turn, half for standing 2 s; how near a practised start counts and what weighs in that is settled by leaving out one start after the other. */
function teachPairs(k: Known, job: Any, out: (x: Any) => void): { pairs: Pair[]; choice: Choice; at: number } {
  const l = pairsOf(job.files), tried = (job.tried as string[]).flatMap((f) => (existsSync(f) ? (deserialize(readFileSync(f)) as { s: Start; felt: Float64Array; ups: number[] }[]) : [])), n = tried.length, M = l.length, C0 = k.rule.choice!, C: Choice = { ...C0, X: new Float64Array(5 * n), T: new Float32Array(n * M) }; if (tried.some((x) => x.ups.length !== M)) throw new Error('practised with other pairs');
  tried.forEach((x, a) => { C.X.set(guess(C0, x.felt), 5 * a); x.ups.forEach((u, m) => { C.T[a * M + m] = u >= 2 ? 1 : u > 0 ? 0.5 : 0; }); }); let best = { v: -1, turn: 0, stand: 0, h: 0.2, w: C0.w };
  for (const h of [0.07, 0.1, 0.14, 0.2, 0.28, 0.4]) for (const o of [0, 0.3, 0.6, 1]) { const D: Choice = { ...C, h, w: [1, 1, o, o, o] }; let turn = 0, stand = 0; for (let a = 0; a < n; a += 1) { const u = tried[a].ups[chosen(D, C.X.subarray(5 * a, 5 * a + 5), a)]; if (u > 0) turn += 1; if (u >= 2) stand += 1; } if (turn + stand > best.v) best = { v: turn + stand, turn, stand, h, w: D.w }; }
  out({ taught: n, pairs: M, turnAny: tried.filter((x) => x.ups.some((u) => u > 0)).length, standAny: tried.filter((x) => x.ups.some((u) => u >= 2)).length, chosen: { turn: best.turn, stand: best.stand }, h: best.h, w: best.w }); return { pairs: l, choice: { ...C, h: best.h, w: best.w }, at: job.at };
}
/** The finished rule on `n` starts drawn from `seed`: each ridden once, with the pair that practice picks. */
function countPairs(k: Known, H: { pairs: Pair[]; choice: Choice; at: number }, job: Any, out: (x: Any) => void): void {
  const stay = job.stay ?? 2.6; watchFor(stay); draw(job.n, job.seed).forEach((s, a) => { if (a % OF !== ME) return; const p = putDown(k.o, k.w, k.rule, s), i = chosen(H.choice, guess(H.choice, feltAt(p))), { c } = flight(k, p, H.pairs[i].T, H.pairs[i].y, H.at, stay); out({ judged: job.seed, a, ...s, ...c, parts: undefined, i }); });
}
/** The row of a landing that a state fits best, by what being off costs there, within `span` rows of the one at which it begins. */
function rowFor(L: Rule, from: number, felt: Float64Array, span = 4): number {
  const B = L.bases[0], ref = new Float64Array(W), d = new Float64Array(Z); let best = Infinity, u = from; for (let v = Math.max(0, from - span); v <= from + span; v += 0.25) { between(B.S, v, ref); off(felt, ref, 0, d); const c = priceAt(L, B, v, d); if (c < best) { best = c; u = v; } } return u;
}
/** Every landing of `files` from fresh states of several rides, begun at its own row and at the one that fits: which holds which. */
function fits(k: Known, job: Any, out: (x: Any) => void): void {
  const lib = library(job.files, new Map()); (job.rides as number[]).forEach((i, q) => {
    if (q % OF !== ME) return; const cloud = cloudOf(k, i, startsFor(k.rule, i, job.n, job.seed), job.at); watchFor(2.1); const got = lib.map((y) => { const L = asRule(k.rule, y); return cloud.map((c) => { const felt = feltAt(c.on), u = rowFor(L, y.from, felt); return [cameOf(drop(c, L, y.from, 2.1, true), k.care, 2.1), cameOf(ruled({ ...c.on, i: 0, u: u - 1 }, L, 2.1, true), k.care, 2.1), u - y.from] as [Came, Came, number]; }); });
    out({ i, of: cloud.length, own: cloud.filter((c) => c.came.turn).length, any: [0, 1].map((m) => cloud.filter((_, a) => got.some((l) => stands(l[a][m] as Came))).length), landings: lib.map((y, n) => ({ name: y.name, i: y.i, fixed: got[n].filter((x) => stands(x[0])).length, fitted: got[n].filter((x) => stands(x[1])).length, turns: [0, 1].map((m) => got[n].filter((x) => (x[m] as Came).turn).length), rows: got[n].map((x) => x[2]).join(' ') })) });
  });
}
/** What each state costs by a landing's own price, at the row that fits, which things make that price, and how long the landing stands from there: whether the price tells who lands. */
function priced(k: Known, job: Any, out: (x: Any) => void): void {
  const y = library(job.files, new Map()).find((q) => q.name === job.pick)!, L = asRule(k.rule, y), B = L.bases[0], ref = new Float64Array(W), d = new Float64Array(Z); (job.rides as number[]).forEach((i, q) => {
    if (q % OF !== ME) return; watchFor(2.1); const cloud = cloudOf(k, i, startsFor(k.rule, i, job.n, job.seed), job.at); watchFor(2.1); for (const c of cloud) {
      const felt = feltAt(c.on), u = rowFor(L, y.from, felt), P = B.P.subarray(clamp(Math.floor(u / L.hold), 0, B.P.length / (Z * Z) - 1) * Z * Z), come = cameOf(ruled({ ...c.on, i: 0, u: u - 1 }, L, 2.1, true), k.care, 2.1); between(B.S, u, ref); off(felt, ref, 0, d); const by = ALL.map(([name], l) => { let v = 0; for (let m = 0; m < Z; m += 1) v += ((P[l * Z + m] + P[m * Z + l]) / 2) * d[m]; return [name, r(v * d[l], 0), r(d[l], 2)] as [string, number, number]; });
      out({ i, s: c.s, v: r(priceAt(L, B, u, d), 1), row: u - y.from, turn: come.turn, up: come.up, nose: c.came.nose, by: by.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 6), d: Array.from(d, (x) => r(x, 2)) });
    }
  });
}
/** A turn and then a landing, begun at the row that fits (`rowFor`), from a start put down; `v`: what being off cost there by the landing's own price. A fall ends the ride. */
interface Flight { c: Came; v: number }
function flight(k: Known, p: Parameters<typeof ruled>[0], T: Base, y: Drop, at: number, stay = 2.1): Flight {
  const R = only(k, T), g = ruled(p, R, stay, true, at); if (!g.on || g.fell !== undefined) return { c: cameOf(g.on ? ruled(p, R, stay, true) : g, k.care, stay), v: Infinity };
  const L = asRule(k.rule, y), felt = feltAt(g.on), u = rowFor(L, y.from, felt), ref = new Float64Array(W), d = new Float64Array(Z); between(y.L.S, u, ref); off(felt, ref, 0, d); return { c: cameOf(ruled({ ...g.on, i: 0, u: u - 1 }, L, stay, true), k.care, stay), v: priceAt(L, y.L, u, d) };
}
/** A start's turn steered by measured steps to a release that costs the landing least while the turn stays one: the smooth goal in place of "stands". `R`: the turn and the landing in one ride (`spliced`). */
function aimed(k: Known, s: Start, T: Base, y: Drop, job: Any): { R: Rule; v: number; miss: number; told: string } {
  const look = { ...job.look, land: job.at + 2 } as Any, D = sizeOf(look, only(k, T)), told: string[] = [], ride = (R: Rule): { v: number; miss: number } => { const p = putDown(k.o, k.w, R, s); watchFor(0.7); const g = ruled(p, R, 0.7, false, look.land), c = cameOf(ruled(p, R, 0.7), k.care, 0.7); return { v: g.land?.v ?? 1e6, miss: c.miss }; }, cost = (x: { v: number; miss: number }): number => Math.log(1 + x.v / 25) + (job.weight ?? 3) * x.miss;
  let R = only(k, spliced(k, T, y, job.at)), now = ride(R); told.push(`${r(now.v, 0)}${now.miss ? ` miss ${now.miss}` : ''}`);
  for (let q = 0; q < (job.steps ?? 5) && !(now.v < (job.fine ?? 40) && now.miss === 0); q += 1) {
    tellAll({ ...k, rule: R }); const H = new Float64Array(D * D), b = new Float64Array(D); weigh(s, look, 0.7, { H, b }); let mid = 0; for (let i = 0; i < D; i += 1) mid += H[i * D + i] / D; if (!(mid > 0)) break; let best: { Q: Rule; x: { v: number; miss: number } } | undefined;
    for (const h of (job.holds ?? [1, 0.3, 0.1, 0.03, 0.01, 0.003, 0.001, 0.0003, 0.0001, 0.00003]) as number[]) { const x = stepOf(H, b, h * mid + 1e-12); if (!x) continue; const Q = changed(R, look, x), c = ride(Q); if (!best || cost(c) < cost(best.x)) best = { Q, x: c }; }
    if (!best || cost(best.x) > cost(now) - 0.02) break; R = best.Q; now = best.x; told.push(`${r(now.v, 0)}${now.miss ? ` miss ${now.miss}` : ''}`);
  }
  return { R, ...now, told: told.join(' > ') };
}
/** New turns for the starts that no pair holds, each steered to the release of a landing (`aimed`) from the ride whose release costs least there; measured anew, and kept if it and the landing hold `hold` of this program's starts. As `bring`, with the landing's price for a goal. */
function aim(k: Known, job: Any, out: (x: Any) => void, began: number): void {
  const minutes = (): number => r((clock() - began) / 60000, 1), within = job.within ?? 1, pool = draw(job.n, 2300001 * job.seed).filter((_, a) => a % OF === ME), files = [...((job.files ?? []) as string[]), ...Array.from({ length: OF }, (_, i) => `${process.env.OUT!}.${i}.pairs`)], count = new Map<string, number>(), all: { p: Pair; name: string; got: (Flight | undefined)[] }[] = [], mine: Pair[] = [], tried = new Set<number>(), puts = pool.map((s) => putDown(k.o, k.w, k.rule, s)), good = (f?: Flight): boolean => !!f && stands(f.c);
  const ride = (T: Base, y: Drop, from: Start): (Flight | undefined)[] => { watchFor(2.1); return puts.map((p, a) => (farOf(pool[a], from) <= within ? flight(k, p, T, y, job.at) : undefined)); }, take = (): void => { for (const f of files) { const l = existsSync(f) ? pairsOf([f]) : []; for (let j = count.get(f) ?? 0; j < l.length; j += 1) all.push({ p: l[j], name: `${f.split('/').pop()}:${j}`, got: ride(l[j].T, l[j].y, l[j].from) }); count.set(f, Math.max(count.get(f) ?? 0, l.length)); } };
  for (let round = 0; ; round += 1) {
    take(); const held = pool.map((_, a) => all.filter((x) => good(x.got[a])).length); out({ round, minutes: minutes(), rides: all.length, turned: pool.filter((_, a) => all.some((x) => x.got[a]?.c.turn)).length, held: held.filter((n) => n).length, of: pool.length, by: all.map((x) => `${x.got.filter((f) => f?.c.turn).length}/${x.got.filter(good).length}`).join(' ') }); if (minutes() > job.minutes) break;
    const a = pool.findIndex((_, q) => !held[q] && !tried.has(q)); if (a < 0) break; tried.add(a); const cost = (f?: Flight): number => (f ? Math.log(1 + Math.min(1e6, f.v) / 25) + 3 * f.c.miss : 1e9), near0 = all.slice().sort((p, q) => cost(p.got[a]) - cost(q.got[a])).slice(0, job.by ?? 2).filter((x) => x.got[a]);
    for (const from of near0) {
      const at = clock(), x = aimed(k, pool[a], from.p.T, from.p.y, job); let kept: Any, own: Any;
      if (x.miss === 0 && x.v < (job.most ?? 400)) {
        watchFor(2.1); const g = ruled(puts[a], x.R, 2.1), T = baseOf(k.rule, measured(wholeOf(k, { s: pool[a] } as Light, x.R, g), k.w, k.sooner, 0.75, pool[a], true), { price: 30, ends: 0.75 }), got = ride(T, from.p.y, pool[a]), f = got[a]!, some = got.filter((q) => q) as Flight[]; own = [f.c.turn, f.c.up, r(f.v, 0), f.c.nose, f.c.quick]; kept = [some.filter((q) => q.c.turn).length, some.filter(good).length, some.length, some.map((q) => r(Math.min(1e6, q.v), 0)).sort((p, q) => p - q).slice(0, 8).join(' ')];
        if (kept[1] >= (job.hold ?? 2)) { mine.push({ B: spliced(k, T, from.p.y, job.at), T, y: from.p.y, from: pool[a] }); writeFileSync(`${process.env.OUT!}.${ME}.new`, serialize(mine)); renameSync(`${process.env.OUT!}.${ME}.new`, `${process.env.OUT!}.${ME}.pairs`); }
      }
      out({ start: a, s: pool[a], by: from.name, was: from.got[a] && [from.got[a]!.c.turn, from.got[a]!.c.up, r(Math.min(1e6, from.got[a]!.v), 0)], steps: x.told, own, kept, took: r((clock() - at) / 60000, 1), minutes: minutes() }); if (kept && kept[1] >= (job.hold ?? 2)) break;
    }
  }
}
/** The states that the rides of these pairs bring fresh starts to, at the row of the choice; `far`: only up to this price by the landing `y`. */
function broad(k: Known, l: Pair[], y: Drop, n: number, seed: number, at: number, far: number): { on: On; v: number }[] {
  const out: { on: On; v: number }[] = [], L = asRule(k.rule, y), ref = new Float64Array(W), d = new Float64Array(Z); draw(n, 2700001 * seed).forEach((s, a) => { if (a % OF !== ME) return; const near0 = l.filter((x) => farOf(x.from, s) <= 0.6); let best: { on: On; v: number } | undefined; for (const x of near0) { const R = only(k, x.T), p = putDown(k.o, k.w, R, s), g = ruled(p, R, 2.1, true, at); if (!g.on || g.fell !== undefined) continue; const felt = feltAt(g.on), u = rowFor(L, y.from, felt); between(y.L.S, u, ref); off(felt, ref, 0, d); const v = priceAt(L, y.L, u, d); if (!best || v < best.v) best = { on: g.on, v }; } if (best && best.v <= far) out.push(best); }); return out;
}
const lands = (k: Known, xs: { on: On }[], L: Rule, from: number): Came[] => xs.map((x) => { const u = rowFor(L, from, feltAt(x.on)); return cameOf(ruled({ ...x.on, i: 0, u: u - 1 }, L, 2.1, true), k.care, 2.1); });
/** One landing made wider: its answers solved at other prices, louder or softer, held to its way more or less tightly, with the balance's own margin and the other things that are watched in their price (`ties`: what it still costs to leave the way then); then its numbers changed by many tries over many states at once, every round of them others. Told on states that no variant was picked with. */
function wider(k: Known, job: Any, out: (x: Any) => void): void {
  const y = library(job.files, new Map()).find((q) => q.name === job.pick)!, l = pairsOf(job.pairs), a = broad(k, l, y, job.n, job.seed, job.at, job.far), b = broad(k, l, y, job.n, job.seed + 1, job.at, job.far), x0 = stateAt(k, y.s, job.at, y.i)!, L0 = asRule(k.rule, y), g = ruled({ ...x0.on, i: 0, u: y.from - 1 }, L0, 2.1), light = { s: y.s, a: 0, i: y.i, on: x0.on, top: topOf(g) + 1 - x0.on.k } as Light; watchFor(2.1);
  const tell = (name: string, L: Rule, from: number): number => { watchFor(2.1); const p = lands(k, a, L, from), q = lands(k, b, L, from), n = p.filter(stands).length; out({ name, picked: [n, a.length], fresh: [q.filter(stands).length, b.length], turns: [p.filter((c) => c.turn).length, q.filter((c) => c.turn).length] }); return n; };
  tell('as it is', L0, y.from); const m = measuredLanding(k, light, L0, { ...job, back: y.from });
  for (const tie of (job.ties ?? [0]) as number[]) for (const price of job.prices as number[]) for (const pull of (job.pulls ?? [0.1]) as number[]) for (const loud of (job.louds ?? [1]) as number[]) { const Q = answering(m.R, m.rules, price, pull, tie ? { ...k.care, tie } : undefined), B = Q.bases[0]; tell(`${tie ? `care, tie ${tie}, ` : ''}price ${price}, pull ${pull}, loud ${loud}`, { ...Q, bases: [{ ...B, K: B.K.map((v) => v * loud) }] }, m.from); }
}
/**
 * A turn's answers made with the landing in mind: worked back from the release, where being off costs what it costs the turn and `w` times what it costs the landing `y`. `toward`: off is meant against the landing's own way there, so every start is drawn to the release that it holds; without it only against the
 * turn's own release, so the starts are kept together in what the landing minds. Past the release the turn's answers stay as they were, and so does how the row is told (`go`).
 */
function leaned(k: Known, m: Measured, y: Drop, at: number, w: number, toward: boolean, price = 30): Base {
  const R = k.rule, M = R.parts.length, B = baseOf(R, m, { price, ends: 0.75 }); if (!w) return B; const cut = m.top + at - 1, J = Math.min(m.rules.A.length, Math.ceil((cut - R.now) / R.hold)), row = R.now + J * R.hold, L = asRule(R, y), felt = m.S.slice(row * W, (row + 1) * W), u = rowFor(L, y.from + row - cut, felt), ref = new Float64Array(W), a = new Float64Array(Z), q = clamp(Math.floor(u / L.hold), 0, y.L.P.length / (Z * Z) - 1) * Z * Z; between(y.L.S, u, ref); off(felt, ref, 0, a);
  let p = new Float64Array(Z * Z), s = new Float64Array(Z); const own = Math.min(J, B.P.length / (Z * Z) - 1) * Z * Z; for (let i = 0; i < Z; i += 1) for (let j = 0; j < Z; j += 1) { const v = (w * (y.L.P[q + i * Z + j] + y.L.P[q + j * Z + i])) / 2; p[i * Z + j] = B.P[own + i * Z + j] + v; if (toward) s[i] += v * a[j]; }
  for (let j = J - 1; j >= 0; j -= 1) {
    const A = m.rules.A[j], C = m.rules.B[j], pA = new Float64Array(Z * Z), pC = new Float64Array(Z * M), X = new Float64Array(Z * Z), Q = new Float64Array(M * M), G = new Float64Array(M * Z), qx = new Float64Array(Z), qu = new Float64Array(M);
    for (let i = 0; i < Z; i += 1) for (let l = 0; l < Z; l += 1) { const v = p[i * Z + l]; if (!v) continue; for (let c = 0; c < Z; c += 1) pA[i * Z + c] += v * A[l * Z + c]; for (let c = 0; c < M; c += 1) pC[i * M + c] += v * C[l * M + c]; }
    for (let l = 0; l < Z; l += 1) { for (let i = 0; i < Z; i += 1) { const v = A[l * Z + i]; if (v) { for (let c = 0; c < Z; c += 1) X[i * Z + c] += v * pA[l * Z + c]; qx[i] += v * s[l]; } } for (let i = 0; i < M; i += 1) { const v = C[l * M + i]; if (v) { for (let c = 0; c < M; c += 1) Q[i * M + c] += v * pC[l * M + c]; for (let c = 0; c < Z; c += 1) G[i * Z + c] += v * pA[l * Z + c]; qu[i] += v * s[l]; } } }
    for (let i = 0; i < Z; i += 1) X[i * Z + i] += ALL[i][2]; for (let i = 0; i < M; i += 1) Q[i * M + i] += price;
    const back = inverse(Q, M)!, K = new Float64Array(M * Z), k0 = new Float64Array(M); for (let i = 0; i < M; i += 1) for (let l = 0; l < M; l += 1) { const v = back[i * M + l]; for (let c = 0; c < Z; c += 1) K[i * Z + c] -= v * G[l * Z + c]; k0[i] -= v * qu[l]; }
    // With the best answers: what it costs from here on is X + G'K and qx + G'k0.
    const p1 = new Float64Array(Z * Z), s1 = qx.slice(); for (let i = 0; i < Z; i += 1) for (let l = 0; l < M; l += 1) { const v = G[l * Z + i]; if (v) { for (let c = 0; c < Z; c += 1) p1[i * Z + c] += v * K[l * Z + c]; s1[i] += v * k0[l]; } } p = new Float64Array(Z * Z); for (let i = 0; i < Z; i += 1) for (let c = 0; c < Z; c += 1) p[i * Z + c] = (X[i * Z + c] + X[c * Z + i] + p1[i * Z + c] + p1[c * Z + i]) / 2; s = s1;
    B.K.set(K, j * M * Z); for (let i = 1; i <= R.hold; i += 1) for (let c = 0; c < M; c += 1) { const n = (R.now + j * R.hold + i) * M + c, [lo, hi] = LIMITS[R.parts[c]]; B.U[n] = clamp(B.U[n] + k0[c] * LOT[R.parts[c]], lo, hi); }
  }
  return B;
}
/** A ride of the rule measured again from its own start. */
function again(k: Known, T: Base): Measured { const J = only(k, T); watchFor(2.1); const g = ruled(putDown(k.o, k.w, J, T.from), J, 2.1); return measured(wholeOf(k, { s: T.from } as Light, J, g), k.w, k.sooner, 0.75, T.from); }
/** How the landing's price in the turn's answers does: for rides of the rule, at several weights, on `n` fresh starts of each. */
function weights(k: Known, job: Any, out: (x: Any) => void): void {
  const y = library(job.files, new Map()).find((q) => q.name === job.pick)!; (job.rides as number[]).forEach((i, q) => {
    if (q % OF !== ME) return; const m = again(k, k.rule.bases[i]), starts = startsFor(k.rule, i, job.n, job.seed), puts = starts.map((s) => putDown(k.o, k.w, k.rule, s)); const tell = (name: string, T: Base): void => { watchFor(2.1); const l = puts.map((p) => flight(k, p, T, y, job.at)), v = l.map((f) => Math.min(1e6, f.v)).sort((a, b) => a - b); out({ i, name, of: l.length, turns: l.filter((f) => f.c.turn).length, stands: l.filter((f) => stands(f.c)).length, v: [v[Math.floor(v.length / 4)], v[Math.floor(v.length / 2)]].map((x) => r(x, 0)), nose: r(mean(l.filter((f) => f.c.turn).map((f) => f.c.nose)), 0) }); };
    tell('as it is', k.rule.bases[i]); for (const toward of [false, true]) for (const w of job.weights as number[]) if (w || !toward) tell(`${toward ? 'toward' : 'together'} ${w}`, leaned(k, m, y, job.at, w, toward, job.price ?? 30));
  });
}
/** When and where the feet come down with a landing, against its own ride: whether being early or late tells who falls. */
function downs(k: Known, job: Any, out: (x: Any) => void): void {
  const y = library(job.files, new Map()).find((q) => q.name === job.pick)!, L = asRule(k.rule, y), x0 = stateAt(k, y.s, job.at, y.i)!; watchFor(2.1); const g0 = ruled({ ...x0.on, i: 0, u: y.from - 1 }, L, 2.1), light = (g: Rode, from: number): string => Array.from({ length: Math.min(60, g.rows.length - from) }, (_, i) => Math.round(9 * clamp(1 - g.seen[(from + i) * Y + LIGHT], 0, 1))).join(''); if (ME === 0) out({ own: cameOf(g0, k.care, 2.1).down, light: light(g0, x0.on.k) });
  (job.rides as number[]).forEach((i, q) => { if (q % OF !== ME) return; startsFor(k.rule, i, job.n, job.seed).forEach((s) => { const x = stateAt(k, s, job.at, i); if (!x) return; watchFor(2.1); const u = rowFor(L, y.from, x.felt), g = ruled({ ...x.on, i: 0, u: u - 1 }, L, 2.1), c = cameOf(ruled({ ...x.on, i: 0, u: u - 1 }, L, 2.1, true), k.care, 2.1); out({ i, turn: c.turn, up: c.up, fell: c.fell, why: c.why, down: cameOf(g, k.care, 2.1).down, light: light(g, x.on.k), row: r(u - y.from, 2) }); }); });
}
/** A landing with its numbers changed at knots as in `nudged`, and how loud each number answers at `loud.knots` knots (`x` after those of the numbers, then the hand's stick and trim). */
function shaped(L: Rule, from: number, x: ArrayLike<number>, job: Any): Rule {
  const M = L.parts.length, B = L.bases[0], U = B.U.slice(), K = B.K.slice(), N = U.length / M, J = K.length / (M * Z), n = Math.floor((job.rows - 1) / job.every) + 1, q = job.loud.knots as number, o = M * n, e = o + M * q, share = (u: number, c: number): [number, number, number] => { const a = Math.min(c - 1, Math.max(0, Math.floor(u))); return [a, Math.min(c - 1, a + 1), clamp(u - a, 0, 1)]; };
  for (let i = from + 1; i < N; i += 1) { const [a, b, f] = share((i - from - 1) / job.every, n); for (let m = 0; m < M; m += 1) { const [lo, hi] = LIMITS[L.parts[m]]; U[i * M + m] = clamp(U[i * M + m] + job.size[L.parts[m]] * (hi - lo) * ((1 - f) * x[m * n + a] + f * x[m * n + b]), lo, hi); } }
  for (let j = 0; j < J; j += 1) { const [a, b, f] = share((j * L.hold - from) / job.loud.every, q); for (let m = 0; m < M; m += 1) { const g = Math.exp(clamp(job.loud.size * ((1 - f) * x[o + m * q + a] + f * x[o + m * q + b]), -1.6, 1.6)); for (let l = 0; l < Z; l += 1) K[(j * M + m) * Z + l] *= g; } }
  const [[t, stick, how, trim]] = B.then; return { ...L, bases: [{ ...B, U, K, then: [[t, clamp((stick as number) + 0.4 * x[e], -1, 1), how, clamp((trim ?? 0) + 0.4 * x[e + 1], -1, 1)]] }] };
}
/**
 * One landing for a whole ride of the rule, by many tries over states that change every round: the program's own ride (`rides[ME]`), a pool of the states that practice gives it, and others beside them that nothing is tuned on (`check`), counted every `look` rounds. The landing of `files` that costs least on the pool is
 * where it begins. `<OUT>.<i>.lands`: the middle of the search at each count, so that what is taken can be counted on states of a third seed.
 */
function raise(k: Known, job: Any, out: (x: Any) => void, began: number): void {
  const i = job.rides[ME] as number, minutes = (): number => r((clock() - began) / 60000, 1), states = (n: number, seed: number): Light[] => cloudOf(k, i, startsFor(k.rule, i, n, seed), job.at), pool = states(job.n, job.seed), check = states(job.check, job.seed + 1), M = k.rule.parts.length, D = M * (Math.floor((job.rows - 1) / job.every) + 1) + M * job.loud.knots + 2;
  const lib = library(job.files, new Map()).filter((y) => !job.pick || job.pick.includes(y.name)), felt = (l: Light[]): Float64Array[] => l.map((c) => feltAt(c.on)), fp = felt(pool), fc = felt(check), go = (c: Light, L: Rule, u: number): Came => cameOf(ruled({ ...c.on, i: 0, u: u - 1 }, L, 2.1, true), k.care, 2.1); watchFor(2.1);
  const start = lib.map((y) => { const L = asRule(k.rule, y), l = pool.slice(0, 24).map((c, a) => go(c, L, rowFor(L, y.from, fp[a]))); return { y, L, c: mean(l.map(worth)), n: l.filter(stands).length }; }).sort((p, q) => p.c - q.c)[0], { L, y } = start, up = fp.map((f) => rowFor(L, y.from, f)), uc = fc.map((f) => rowFor(L, y.from, f)), kept: Drop[] = [];
  const count = (Q: Rule, l: Light[], u: number[]): { n: number; turn: number; cost: number } => { const c = l.map((x, a) => go(x, Q, u[a])); return { n: c.filter(stands).length, turn: c.filter((x) => x.turn).length, cost: r(mean(c.map(worth)), 3) }; }; { const c = count(L, check, uc); out({ i, minutes: minutes(), by: y.name, pool: pool.length, check: check.length, start: c }); }
  climb(D, { tries: job.tries ?? 14, sigma: job.sigma ?? 0.15, seed: job.seed + i }, (xs, _, g) => { const a0 = Array.from({ length: job.views }, (_q, j) => (g * job.views + j) % pool.length); return xs.map((x) => { const Q = shaped(L, y.from, x, job); return mean(a0.map((a) => worth(go(pool[a], Q, up[a])))); }); }, (g, m, sigma) => {
    const end = minutes() > job.minutes; if ((g + 1) % job.look === 0 || end) { const Q = shaped(L, y.from, m, job), c = count(Q, check, uc); kept.push({ L: Q.bases[0], from: y.from, i, s: y.s, n: c.n, of: check.length, name: '' }); writeFileSync(`${process.env.OUT!}.${ME}.new`, serialize(kept)); renameSync(`${process.env.OUT!}.${ME}.new`, `${process.env.OUT!}.${ME}.lands`); out({ i, round: g + 1, minutes: minutes(), sigma: r(sigma, 3), check: c }); } return end;
  });
}
/** A turn's ride with one number moved by `by` between two rows, counted from its highest nose, swelling and fading over `soft` rows; its answers stay. */
function moved(k: Known, T: Base, part: string, by: number, from: number, till: number, soft = 4): Base {
  const M = k.rule.parts.length, m = k.rule.parts.indexOf(part as (typeof k.rule.parts)[number]), U = T.U.slice(), [lo, hi] = LIMITS[k.rule.parts[m]]; for (let i = 0; i < U.length / M; i += 1) { const u = i - T.top, f = clamp(Math.min((u - from) / soft, (till - u) / soft), 0, 1); if (f) U[i * M + m] = clamp(U[i * M + m] + f * by, lo, hi); } return { ...T, U };
}
/** What moving one number shortly before the release does: turns, standing with the landing `pick`, its price and the things of `felt` at the release, on the same fresh starts of each ride. */
function tried(k: Known, job: Any, out: (x: Any) => void): void {
  const y = library(job.files, new Map()).find((q) => q.name === job.pick)!, L = asRule(k.rule, y), ref = new Float64Array(W), d = new Float64Array(Z); (job.rides as number[]).forEach((i, q) => {
    if (q % OF !== ME) return; const puts = startsFor(k.rule, i, job.n, job.seed).map((s) => putDown(k.o, k.w, k.rule, s));
    for (const [part, by, from, till] of job.ways as [string, number, number, number][]) {
      const T = by ? moved(k, k.rule.bases[i], part, by, from, till) : k.rule.bases[i], R = only(k, T), l = puts.map((p) => { watchFor(2.1); const f = flight(k, p, T, y, job.at), g = ruled(p, R, 2.1, true, job.at); let what: number[] | undefined; if (g.on && g.fell === undefined) { const felt = feltAt(g.on), u = rowFor(L, y.from, felt); between(y.L.S, u, ref); off(felt, ref, 0, d); what = (job.felt as string[]).map((n) => d[ALL.findIndex(([m]) => m === n)]); } return { f, what }; }), there = l.filter((x) => x.what), v = l.map((x) => Math.min(1e6, x.f.v)).sort((a, b) => a - b);
      out({ i, way: by ? `${part} ${by} from ${from} to ${till}` : 'as it is', of: l.length, turns: l.filter((x) => x.f.c.turn).length, stands: l.filter((x) => stands(x.f.c)).length, v: r(v[Math.floor(v.length / 2)], 0), what: (job.felt as string[]).map((n, j) => `${n} ${r(mean(there.map((x) => x.what![j])), 1)}`).join(', ') });
    }
  });
}
/** The landing out of a whole ride found for a start (`J`, one ride of the rule): from `at` ticks after its highest nose on, measured from there, with answers of its own at each of `prices`. */
function landingsOf(k: Known, s: Start, i: number, J: Rule, job: Any): Drop[] {
  watchFor(2.1); const p = putDown(k.o, k.w, k.rule, s), g = ruled(p, J, 2.1, false, job.at); if (!g.on || g.fell !== undefined) return []; const whole = ruled(g.on, J, 2.1), c = cameOf(whole, k.care, 2.1); if (!stands(c)) return [];
  const x: Light = { s, a: 0, i, on: g.on, top: topOf(whole) + 1 - g.on.k, U: whole.sent.slice(Math.max(0, g.on.sent.length - 1)), came: c, till: job.at }, m = measuredLanding(k, x, { ...J, now: 0, soft: 0, pull: 0.1, most: 0.5 }, { quick: job.quick, thin: job.thin, back: (g.on.u ?? 0) + 1 });
  return (job.prices as number[]).map((price) => ({ L: answering(m.R, m.rules, price, 0.1).bases[0], from: m.from, i, s, n: 0, of: 0, name: `own ${price}` }));
}
/**
 * New rides with a landing of their own (`bring` keeps the old landing): where no pair stands, the pair that comes nearest is steered on until the whole ride stands, then its turn and its landing are measured one by one. Each is counted on `near` starts round the found one (`share` of the box), with its own
 * landings and with the one it came from; the best is kept if `hold` of them stand.
 */
function make(k: Known, job: Any, out: (x: Any) => void, began: number): void {
  const minutes = (): number => r((clock() - began) / 60000, 1), pool = draw(job.n, 2100001 * job.seed).filter((_, a) => a % OF === ME), files = [...((job.files ?? []) as string[]), ...Array.from({ length: OF }, (_, i) => `${process.env.OUT!}.${i}.pairs`)], count = new Map<string, number>(), all: { p: Pair; name: string; got: (Came | undefined)[] }[] = [], mine: Pair[] = [], L = { terms: job.terms, stay: 2.1, up: 2, ...job.steer }, puts = pool.map((s) => putDown(k.o, k.w, k.rule, s)), tried = new Set<number>();
  const fly = (T: Base, y: Drop, l: Start[], ps = l.map((s) => putDown(k.o, k.w, k.rule, s))): Came[] => { watchFor(2.1); return ps.map((p) => flight(k, p, T, y, job.at).c); }, cost = (c?: Came): number => (c ? c.miss + 0.3 * c.score : 1e9);
  const take = (): void => { for (const f of files) { if (!existsSync(f)) continue; let l: Pair[]; try { l = deserialize(readFileSync(f)) as Pair[]; } catch { continue; } for (let j = count.get(f) ?? 0; j < l.length; j += 1) { watchFor(2.1); all.push({ p: l[j], name: `${f.split('/').pop()}:${j}`, got: puts.map((p, a) => (farOf(pool[a], l[j].from) <= (job.within ?? 1) ? flight(k, p, l[j].T, l[j].y, job.at).c : undefined)) }); } count.set(f, Math.max(count.get(f) ?? 0, l.length)); } };
  for (let round = 0; ; round += 1) {
    take(); const held = pool.map((_, a) => all.filter((x) => x.got[a] && stands(x.got[a]!)).length); out({ round, minutes: minutes(), rides: all.length, turned: pool.filter((_, a) => all.some((x) => x.got[a]?.turn)).length, held: held.filter((n) => n).length, of: pool.length, by: all.map((x) => `${x.got.filter((c) => c?.turn).length}/${x.got.filter((c) => c && stands(c)).length}`).join(' ') }); if (minutes() > job.minutes) break;
    const a = pool.findIndex((_, q) => !held[q] && !tried.has(q)); if (a < 0 || !all.length) break; tried.add(a); const s = pool[a], round0 = draw(job.near ?? 10, 77 * job.seed + a, job.share ?? 0.3).map((d): Start => ({ speed: clamp(s.speed + d.speed, -5, 5), heading: clamp(s.heading + d.heading, -5, 5), along: clamp(s.along + d.along, -0.3, 0.3), ahead: clamp(s.ahead + d.ahead, -0.3, 0.3), late: clamp(s.late + d.late, -1, 1) }));
    for (const from of all.slice().sort((p, q) => cost(p.got[a]) - cost(q.got[a]) || farOf(p.p.from, s) - farOf(q.p.from, s)).slice(0, job.by ?? 2)) {
      const at = clock(); tellAll({ ...k, rule: only(k, from.p.B) }); const x = steered(s, L, 0), t1 = clock(), tell: Any = { start: a, s, by: from.name, before: [x.before.lines, x.before.up], now: [x.came.lines, x.came.up, x.came.nose, x.came.quick], steps: x.round, told: x.told }; let kept = false;
      if (x.base && x.came.turn && x.came.up >= 2) {
        watchFor(2.1); const J = only(k, x.base), g = ruled(puts[a], J, 2.1), T = baseOf(k.rule, measured(wholeOf(k, { s } as Light, J, g), k.w, k.sooner, 0.75, s, !!job.quick), { price: 30, ends: 0.75 }), ys = [from.p.y, ...landingsOf(k, s, from.p.y.i, J, job)], l = ys.map((y) => { const c = fly(T, y, round0); return { y, turns: c.filter((q) => q.turn).length, n: c.filter(stands).length, own: fly(T, y, [s])[0] }; }), best = l.reduce((p, q) => (q.n > p.n ? q : p));
        tell.near = l.map((q) => `${q.y.name}: ${q.turns} turn ${q.n} stand, own ${q.own.turn ? '' : '-'}${r(q.own.up, 1)}`); if (best.n >= (job.hold ?? 3)) { const y = { ...best.y, n: best.n, of: round0.length }; mine.push({ B: spliced(k, T, y, job.at), T, y, from: s }); writeFileSync(`${process.env.OUT!}.${ME}.new`, serialize(mine)); renameSync(`${process.env.OUT!}.${ME}.new`, `${process.env.OUT!}.${ME}.pairs`); kept = true; }
      }
      out({ ...tell, kept, steering: r((t1 - at) / 60000, 1), took: r((clock() - at) / 60000, 1), minutes: minutes() }); if (kept) break;
    }
  }
}
/** What being off costs a state by a landing's own price, at the row that fits. */
function priceOf(k: Known, y: Drop, felt: Float64Array): { v: number; u: number } { const L = asRule(k.rule, y), u = rowFor(L, y.from, felt), ref = new Float64Array(W), d = new Float64Array(Z); between(y.L.S, u, ref); off(felt, ref, 0, d); return { v: priceAt(L, y.L, u, d), u }; }
/**
 * Many landings close together for one of the turn's rides: `n` states that this ride really brings, from all over the box; again and again the open state that costs a known landing the least is landed by many tries from there on, measured, and kept if it holds `hold` of the states. A landing is only
 * tried where its price is up to `far`. The landing for a state is the one with the lowest price: `picked` counts that, `held` any. Programs share what they find.
 */
function dense(k: Known, job: Any, out: (x: Any) => void, began: number): void {
  const minutes = (): number => r((clock() - began) / 60000, 1), i = (job.rides as number[])[ME % job.rides.length], R1 = only(k, k.rule.bases[i]), files = [...((job.files ?? []) as string[]), ...Array.from({ length: OF }, (_, q) => `${process.env.OUT!}.${q}.lands`)], seen = new Map<string, Drop>(), mine: Drop[] = [], tried = new Set<number>(), pool: (Light & { felt: Float64Array })[] = []; let drawn = 0;
  for (let q = 0; pool.length < job.n && q < 40; q += 1) for (const s of draw(20, 1500007 * job.seed + 1000 * ME + q)) { if (pool.length >= job.n) break; drawn += 1; watchFor(0.7); const p = putDown(k.o, k.w, R1, s), g = ruled(p, R1, 0.7, true, job.at); if (!g.on || g.fell !== undefined) continue; const c = cameOf(ruled(p, R1, 0.6, true), k.care, 0.6); if (!c.turn) continue; const whole = ruled(g.on, R1, 0.7); pool.push({ s, a: pool.length, i, on: g.on, top: topOf(whole) + 1 - g.on.k, U: whole.sent.slice(Math.max(0, g.on.sent.length - 1)), came: c, till: job.at, felt: feltAt(g.on) }); }
  out({ ride: i, pool: pool.length, drawn, minutes: minutes() }); const table: { y: Drop; v: number[]; ok: (boolean | undefined)[] }[] = [];
  const row = (y: Drop): (typeof table)[number] => { watchFor(2.1); const v = pool.map((x) => priceOf(k, y, x.felt)); return { y, v: v.map((q) => q.v), ok: v.map(({ v: q, u }, a) => (q <= job.far ? stands(cameOf(ruled({ ...pool[a].on, i: 0, u: u - 1 }, asRule(k.rule, y), 2.1, true), k.care, 2.1)) : undefined)) }; };
  for (let round = 0; ; round += 1) {
    for (const y of library(files, seen)) if (!mine.some((z) => z.name === y.name)) table.push(row(y)); const best = pool.map((_, a) => table.reduce((p, t) => (t.v[a] < p.v[a] ? t : p), table[0])), held = pool.filter((_, a) => table.some((t) => t.ok[a])).length, picked0 = best.filter((t, a) => t.ok[a]).length; out({ round, ride: i, minutes: minutes(), landings: table.length, held, picked: picked0, of: pool.length, v: r(best.map((t, a) => t.v[a]).sort((p, q) => p - q)[Math.floor(pool.length / 2)], 0) }); if (minutes() > job.minutes) break;
    const open = pool.map((_, a) => a).filter((a) => !best[a].ok[a] && !tried.has(a)).sort((p, q) => best[p].v[p] - best[q].v[q]); if (!open.length) break; const a = open[0], x = pool[a], from = best[a]; tried.add(a); const u0 = Math.round(priceOf(k, from.y, x.felt).u), t0 = clock();
    const got = landed(k, [x], { ...job.find, seed: 1 + round + 100 * ME }, { L: asRule(k.rule, from.y), from: u0 }), ok = got.came.every(stands); let tell: Any = {}; const t1 = clock();
    if (ok) { const m = measuredLanding(k, x, got.R, { ...job, back: u0 }), l = (job.prices as number[]).map((price) => row({ L: answering(m.R, m.rules, price, 0.1).bases[0], from: m.from, i, s: x.s, n: 0, of: pool.length, name: `${process.env.OUT!}.${ME}.lands:${mine.length}` })), t = l.reduce((p, q) => (q.ok.filter(Boolean).length > p.ok.filter(Boolean).length ? q : p)), n = t.ok.filter(Boolean).length; tell = { holds: l.map((q) => q.ok.filter(Boolean).length), within: l.map((q) => q.ok.filter((z) => z !== undefined).length) }; if (n >= (job.hold ?? 3)) { t.y.n = n; mine.push(t.y); table.push(t); writeFileSync(`${process.env.OUT!}.${ME}.new`, serialize(mine)); renameSync(`${process.env.OUT!}.${ME}.new`, `${process.env.OUT!}.${ME}.lands`); } }
    out({ start: a, ride: i, by: from.y.name, v: r(from.v[a], 0), found: ok, up: r(got.came[0].up, 2), turn: got.came[0].turn, tries: got.tries, ...tell, find: r((t1 - t0) / 60000, 2), took: r((clock() - t0) / 60000, 2) });
  }
}
/** All programs of a job in step: each hands in its share of round `g` and gets everybody's. Two files a program, used in turn; none can be two rounds ahead of another. */
function together(g: number, mine: ArrayLike<number>): number[][] {
  const file = (q: number): string => `${process.env.OUT!}.share${g % 2}.${q}`; writeFileSync(`${file(ME)}.new`, serialize([g, Array.from(mine)])); renameSync(`${file(ME)}.new`, file(ME)); const nap = new Int32Array(new SharedArrayBuffer(4));
  return Array.from({ length: OF }, (_, q) => { for (;;) { if (existsSync(file(q))) { const [h, x] = deserialize(readFileSync(file(q))) as [number, number[]]; if (h === g) return x; } Atomics.wait(nap, 0, 0, 15); } });
}
/**
 * One turn and its landing made better for many starts at once, by all programs together: the ride `ride` with the landing `pick`, over `views` of `n` starts from all over the box that this ride turns, others every round; what is changed are the numbers at knots from row `from` (counted from the highest nose,
 * so the end of the turn as well) to `till`, how loud each number's answers are in the landing, and the hand after it. Counted every `look` rounds on `check` starts that nothing is tuned on.
 */
function tuned(k: Known, job: Any, out: (x: Any) => void, began: number): void {
  const minutes = (): number => r((clock() - began) / 60000, 1), i = job.ride as number, T = k.rule.bases[i], R1 = only(k, T), y = library(job.files, new Map()).find((q) => q.name === job.pick)!, M = k.rule.parts.length, n = Math.floor((job.till - job.from) / job.every) + 1, D = M * n + M + 2;
  const brought = (many: number, seed: number): Parameters<typeof ruled>[0][] => { const l: Parameters<typeof ruled>[0][] = [], w = Math.ceil(many / OF); for (let q = 0; l.length < w && q < 60; q += 1) for (const s of draw(10, 1700021 * seed + 100 * ME + q)) { if (l.length >= w) break; watchFor(2.1); const p = putDown(k.o, k.w, k.rule, s); if (!flight(k, p, T, y, job.at).c.turn) continue; const { on, fell } = ruled(p, R1, 2.1, true, job.from); if (on && fell === undefined) l.push({ ...on, i: 0 }); } return l; };
  const made = (x: ArrayLike<number>): { T: Base; y: Drop } => {
    const add = (B: Base, zero: number, a: number, b: number): Float64Array => { const U = B.U.slice(); for (let u = Math.max(1, zero + a + 1); u <= Math.min(U.length / M - 1, zero + b); u += 1) { const z = clamp((u - zero - job.from - 1) / job.every, 0, n - 1), c = Math.min(n - 1, Math.floor(z)), d = Math.min(n - 1, c + 1), f = z - c; for (let m = 0; m < M; m += 1) { const [lo, hi] = LIMITS[k.rule.parts[m]]; U[u * M + m] = clamp(U[u * M + m] + job.size[k.rule.parts[m]] * (hi - lo) * ((1 - f) * x[m * n + c] + f * x[m * n + d]), lo, hi); } } return U; };
    const K = y.L.K.slice(), e = M * n; for (let q = 0; q < K.length; q += 1) K[q] *= Math.exp(clamp(0.5 * x[e + (Math.floor(q / Z) % M)], -1.5, 1.5)); const [[t, stick, how, trim]] = y.L.then;
    return { T: { ...T, U: add(T, T.top, job.from, job.at) }, y: { ...y, L: { ...y.L, U: add(y.L, y.from - job.at, job.at, job.till), K, then: [[t, clamp((stick as number) + 0.4 * x[e + M], -1, 1), how, clamp((trim ?? 0) + 0.4 * x[e + M + 1], -1, 1)]] } } };
  };
  const pool = brought(job.n, job.seed), check = brought(job.check, job.seed + 1), v = Math.max(1, Math.round(job.views / OF)), kept: Pair[] = []; let step = 0; const sum = (l: number[]): number[] => together(step++, l).reduce((a, b) => a.map((q, j) => q + b[j]));
  const count = (q: { T: Base; y: Drop }): Any => { watchFor(2.1); const c = check.map((p) => flight(k, p, q.T, q.y, job.at).c), [of, turns, up, cost, nose, quick] = sum([c.length, c.filter((z) => z.turn).length, c.filter(stands).length, c.reduce((a, z) => a + worth(z), 0), c.filter(stands).reduce((a, z) => a + z.nose, 0), c.filter(stands).reduce((a, z) => a + z.quick, 0)]); return { of, turns, stands: up, cost: r(cost / of, 3), nose: r(nose / up, 0), quick: r(quick / up, 0) }; };
  { const c = count({ T, y }), [all] = sum([pool.length]); if (!ME) out({ ride: i, by: y.name, pool: all, numbers: D, minutes: minutes(), start: c }); }
  climb(D, { tries: job.tries, sigma: job.sigma, seed: job.seed }, (xs, _, g) => { const mine = Array.from({ length: v }, (_q, j) => pool[(g * v + j) % pool.length]), l = sum([...xs.map((x) => { const q = made(x); return mine.reduce((a, p) => a + worth(flight(k, p, q.T, q.y, job.at).c), 0); })]); return l; }, (g, m, sigma) => {
    const [late] = sum([minutes() > job.minutes ? 1 : 0]), end = late > 0; if ((g + 1) % job.look === 0 || end) { const q = made(m), c = count(q); if (!ME) { kept.push({ B: spliced(k, q.T, q.y, job.at), T: q.T, y: { ...q.y, n: c.stands, of: c.of }, from: T.from }); writeFileSync(`${process.env.OUT!}.new`, serialize(kept)); renameSync(`${process.env.OUT!}.new`, `${process.env.OUT!}.pairs`); out({ round: g + 1, minutes: minutes(), sigma: r(sigma, 3), check: c }); } } return end;
  });
}
/** What each landing of `files` is worth from the very state it was made for, term by term, beside how many states it held: whether a good ride of its own tells a wide one. */
function margins(k: Known, job: Any, out: (x: Any) => void): void {
  const lib = library(job.files, new Map()); watchFor(2.1); for (const y of lib) { const T = k.rule.bases[y.i], { c, v } = flight(k, putDown(k.o, k.w, k.rule, y.s), T, y, job.at), l = (job.states as [number, number, number][]).map(([i, n, seed]) => { const T1 = k.rule.bases[i], f = draw(n, seed).map((s) => flight(k, putDown(k.o, k.w, k.rule, s), T1, y, job.at).c).filter((q) => q.turn); return `ride ${i}: ${f.filter(stands).length}/${f.length}`; }); out({ name: y.name, i: y.i, held: `${y.n}/${y.of}`, up: c.turn ? c.up : -c.up, cost: c.cost, v: r(v, 0), nose: c.nose, quick: c.quick, parts: (c.parts ?? []).map((x) => r(x, 1)).join(' '), wide: l }); }
}
export function main(): void {
  const job = JSON.parse(readFileSync(process.env.AIRJOB!, 'utf8')) as Any, file = `${process.env.OUT!}${OF > 1 ? `.${ME}` : ''}.jsonl`, began = clock(), care: Care = { ...CARE, terms: job.terms ?? [], first: true }; exactSea(); keptAt(); const x = readRule(job.rule), k: Known = { ...x, care }; writeFileSync(file, '');
  const out = (o: Any): void => appendFileSync(file, `${JSON.stringify(o)}\n`);
  if (job.trace) trace(k, job.trace, out); if (job.reach) reach(k, job.reach, out); if (job.hands) handOver(k, job.hands, out); if (job.singles) singles(k, job.singles, out); if (job.width) width(k, job.width, out); if (job.spreads) spreads(k, job.spreads, out); if (job.fill) fill(k, job.fill, out, began); if (job.join) join(k, job.join, out); if (job.fits) fits(k, job.fits, out); if (job.priced) priced(k, job.priced, out); if (job.pairs) pairs(k, job.pairs, out); if (job.practisePairs) practisePairs(k, job.practisePairs, out); if (job.teachPairs) writeFileSync(`${process.env.OUT!}.paired`, serialize(teachPairs(k, job.teachPairs, out))); if (job.paired) countPairs(k, deserialize(readFileSync(job.paired)) as Any, job.count, out); if (job.wider) wider(k, job.wider, out); if (job.weights) weights(k, job.weights, out); if (job.downs) downs(k, job.downs, out); if (job.raise) raise(k, job.raise, out, began); if (job.tried) tried(k, job.tried, out); if (job.aim) aim(k, job.aim, out, began); if (job.tuned) tuned(k, job.tuned, out, began); if (job.margins) margins(k, job.margins, out); if (job.dense) dense(k, job.dense, out, began); if (job.make) make(k, { terms: job.terms, ...job.make }, out, began); if (job.bring) bring(k, { terms: job.terms, ...job.bring }, out, began); if (job.practise) practise(k, job.practise, out); if (job.teach) writeFileSync(`${process.env.OUT!}.whole`, serialize(teach(job.teach, out))); if (job.whole) countWhole(k, deserialize(readFileSync(job.whole)) as Whole, job.count, out); if (job.sturdy) { const all: Any[] = []; sturdy(k, job.sturdy, out, (y) => { all.push(y); writeFileSync(`${process.env.OUT!}.${ME}.lands`, serialize(all)); }); }
  console.log(`${r((clock() - began) / 60000, 2)} min`);
}
if (/air\w*\.mjs$/.test(process.argv[1] ?? '')) main();
