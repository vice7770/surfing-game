/**
 * The landing after the fast turn (order 24, second builder; LINE.md, "The landing"): what the body can still change in the air, how wide one landing is, and what tells at the moment the feet get light who lands. Bench only.
 *   env ADDRESS= SEA= KEEPWAVE= SWELL= SEED= AIRJOB=<json> OUT=<path without ending> [PART=i/n] node air.mjs
 * With PART=i/n a program does every n-th start only, so several run beside each other; each writes `<OUT>.<i>.jsonl`.
 */
import { appendFileSync, existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';
import { ALL, CARE, LIMITS, W, WATCH, Z, keptAt, off, rulesOf, sense, solveFor, watchFor, type Care, type Rules } from './answers';
import { exactSea } from './exactSea';
import { BOX, NONE, cameOf, chosen, climb, draw, goOf, mean, putDown, readRule, ruled, startOf, type Base, type Came, type Known, type Rode, type Rule, type Start } from './rule';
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
/** The landing that the numbers `x` of a search make of a ride's own. */
function madeOf(k: Known, x0: Light, job: Any, x: ArrayLike<number>): Rule {
  const R = k.rule, M = R.parts.length, rows = job.rows as number, every = job.every as number, n = Math.floor((rows - 1) / every) + 1, size = R.parts.map((p) => (job.size[p] ?? 0.2) * (LIMITS[p][1] - LIMITS[p][0])), U = new Float64Array((rows + 1) * M), e = M * n;
  for (let i = 0; i <= rows; i += 1) { const u = Math.max(0, i - 1) / every, a = Math.min(n - 1, Math.floor(u)), b = Math.min(n - 1, a + 1), f = Math.min(1, u - a); for (let m = 0; m < M; m += 1) { const v = x0.U[Math.min(x0.U.length - 1, i)][m]; U[i * M + m] = i ? clamp(v + size[m] * ((1 - f) * x[m * n + a] + f * x[m * n + b]), LIMITS[R.parts[m]][0], LIMITS[R.parts[m]][1]) : v; } }
  return bare(R, U, x0.top, Math.ceil(clamp((job.end ?? rows) + 8 * x[e], 24, rows)), [[0, clamp(0.7 * x[e + 1], -1, 1), 'R2', clamp(0.7 * x[e + 2], -1, 1)]]);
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
    for (const a of order.slice(0, job.firsts ?? 2)) {
      const x = cloud[a], one = landed(k, [x], { ...job.find, ...job.first }); tell('one', { of: a, came: one.came.map((c) => [c.turn, r(c.up, 2), c.fell]), tries: one.tries, minutes1: one.minutes }); if (!one.came.every(stands)) continue;
      let L = one.R, from = 0, best = { n: -1, L, from, ups: [] as number[] }; const count = (Q: Rule, f: number, name: string): number => { watchFor(2.1); const l = cloud.map((y) => cameOf(drop(y, Q, f, 2.1, true), k.care, 2.1)), n = l.filter(stands).length; tell(name, { of: a, stands: n, ups: l.map((c) => (c.turn ? r(c.up, 1) : -r(c.up, 1))) }); if (n > best.n) best = { n, L: Q, from: f, ups: l.map((c) => (c.turn ? c.up : 0)) }; return n; };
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
export function main(): void {
  const job = JSON.parse(readFileSync(process.env.AIRJOB!, 'utf8')) as Any, file = `${process.env.OUT!}${OF > 1 ? `.${ME}` : ''}.jsonl`, began = clock(), care: Care = { ...CARE, terms: job.terms ?? [], first: true }; exactSea(); keptAt(); const x = readRule(job.rule), k: Known = { ...x, care }; writeFileSync(file, '');
  const out = (o: Any): void => appendFileSync(file, `${JSON.stringify(o)}\n`);
  if (job.trace) trace(k, job.trace, out); if (job.reach) reach(k, job.reach, out); if (job.hands) handOver(k, job.hands, out); if (job.singles) singles(k, job.singles, out); if (job.width) width(k, job.width, out); if (job.spreads) spreads(k, job.spreads, out); if (job.fill) fill(k, job.fill, out, began); if (job.practise) practise(k, job.practise, out); if (job.teach) writeFileSync(`${process.env.OUT!}.whole`, serialize(teach(job.teach, out))); if (job.whole) countWhole(k, deserialize(readFileSync(job.whole)) as Whole, job.count, out); if (job.sturdy) { const all: Any[] = []; sturdy(k, job.sturdy, out, (y) => { all.push(y); writeFileSync(`${process.env.OUT!}.${ME}.lands`, serialize(all)); }); }
  console.log(`${r((clock() - began) / 60000, 2)} min`);
}
if (/air\w*\.mjs$/.test(process.argv[1] ?? '')) main();
