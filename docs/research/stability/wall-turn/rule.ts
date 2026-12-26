/**
 * The rule at home (order 24, LINE.md "The first gate"): one movement for many starts, on the bench only. It holds one ride that lands, or several of them (`Base`): each one's way, its numbers and its answers to what is off (`answers.ts`).
 * Four things are different from a ride with a table:
 * - which row is read is told by what is felt, not by the clock: each tick the rule goes one row on, and a part of a row more or less where the surfer is further on in the movement than the row says, or not as far. "Further on" is measured with
 *   what each thing that is off costs from there on (`P`): the row is chosen from which the way back to the ride is cheapest;
 * - with several rides it takes the one the surfer is nearest to, measured the same way, and may change to another one on the way;
 * - as long as the body isn't over the board the legs give way when the feet get heavy (`soft`), for the game's fall test wakes up at a fifth of the weight;
 * - at the row `end` the body's numbers end and the game's own balance rides on, with the hand's stick.
 * It is made better in two ways. `learn`: from many starts at once; every round draws new ones, tries some twenty changes of the numbers and of how loud the answers are on all of them, and goes the way of the better half (CMA-ES with a spread of its
 * own for every number, Ros and Hansen 2008). `grow`: a start the rule loses gets a ride of its own, looked for from where the rule's ride went wrong, and that ride becomes one more of the rule's rides (after the LQR-trees of Tedrake and others, 2010).
 * `tune`: many starts at once as well, but not by trying: round each start's own ride it is measured what every tick makes of what is off and of a change of the numbers, so it is known to first order what any change of the rule's numbers and answers does to
 * all of these rides, and the best common step is worked out (Gauss and Newton) and then ridden on other starts, larger and smaller; only what is better there is kept.
 * `judge` counts the rule on starts that were never used.
 *   env ADDRESS=<file> RULEJOB=<json> OUT=<path without ending> [SEA= KEEPWAVE= SWELL= SEED=] [CREW= CREWS=] node dist/wall-turn/rule.mjs
 * RULEJOB: `{ make: { file, … }, rule: <file>, put, tables, show, before, learn: [{ … }], tune: [{ … }], grow: [{ … }], judge: { n, seed } }`; what each says stands where it is read. Rows and times are told from the highest nose.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';
import type { Part } from '../../../../src/dev/bodyPlan';
import { judgeOf, type Row } from '../../../../scripts/vertical-turn-free';
import { CARE, LIMITS, LOT, W, WATCH, Z, bench, costOf, keptAt, off, over, rulesOf, sense, solveFor, watchFor, type Care, type Rules, type Term } from './answers';
import { exactSea } from './exactSea';
import { alone, answerOf, ask, callHelpers, help, helped } from './helpers';
import { snapOf, type Snap } from './snap';
import { STEP, clamp, r, rideOf, wallOf, type Any, type Ride, type Wall } from './wholeRide';

const Y = WATCH.length, where = (name: (typeof WATCH)[number]): number => WATCH.indexOf(name), WAY = where('way'), PACE = where('pace'), OFF = where('off'), LIGHT = where('light'), SEEN_AT = where('seen'), AHEAD = where('ahead');

/** Where a start is off from the ride's own: the speed, %, the way, deg, along the wave and from the crest, m, and how many ticks later "now" comes. */
export interface Start { speed: number; heading: number; along: number; ahead: number; late: number }
export const NONE: Start = { speed: 0, heading: 0, along: 0, ahead: 0, late: 0 };
/** What the first gate draws its starts from, each evenly between minus and plus (the last one rounded to whole ticks). */
export const BOX: Start = { speed: 5, heading: 5, along: 0.3, ahead: 0.3, late: 1.49 };

/** What the hand does from the end of the numbers on: s after it, the stick (+ toward the wave), the stance, the trim. */
type Hand = [number, number, string, number?];
/**
 * One ride of the rule. `top`: the row of the highest nose; `end`: where the game's own balance takes over. `S`, `U`: its way and its numbers, row by row; `K`, `P`: its answers and what being off costs, for each stretch of `hold` rows from "now" on;
 * `go`: what "one row further on" is felt as, made so that its product with what is off says how many rows. `from`: the start it was found for.
 */
export interface Base { top: number; end: number; S: Float64Array; U: Float64Array; K: Float64Array; P: Float64Array; go: Float64Array; then: Hand[]; from: Start }
/** `f0`: the tick of the row 0 for a hand in time; `now`: the row at which the button is pressed. */
export interface Rule { f0: number; now: number; hold: number; parts: Part[]; bases: Base[];
  /** How much of what the row is off is made good in a tick, and by how much of a row at the most. */
  pull: number; most: number;
  /** The legs give way: so much further folded for each body weight on the feet over `bear`, while the body is further off the board than `loose` (1: the game's edge), in the first `until` ticks after the highest nose. */
  soft: number; bear: number; loose: number; until: number;
  /** The rule changes to another of its rides where that is cheaper by this factor (0: never), looked at every tenth of a second until `hopTill` ticks after the highest nose. */
  hop: number; hopTill: number }
const M0 = (R: Rule): number => R.parts.length, rowsOf = (B: Base): number => B.S.length / W - 1;

/** The row between two rows, as a moment of its own. */
function between(S: Float64Array, u: number, out: Float64Array): void {
  const n = S.length / W - 1, x = clamp(u, 0, n), a = Math.min(n - 1, Math.floor(x)), f = x - a, o = a * W; let same = 0; for (let i = 0; i < 4; i += 1) same += S[o + i] * S[o + W + i];
  for (let i = 0; i < W; i += 1) { const z = (i < 4 && same < 0 ? -1 : 1) * S[o + W + i]; out[i] = S[o + i] + f * (z - S[o + i]); } const q = Math.hypot(out[0], out[1], out[2], out[3]) || 1; for (let i = 0; i < 4; i += 1) out[i] /= q;
}
const stretch = (R: Rule, B: Base, u: number): number => clamp(Math.floor((u - R.now) / R.hold), 0, B.K.length / (M0(R) * Z) - 1);
/** What it costs to be off by `d` at the row `u`. */
function priceAt(R: Rule, B: Base, u: number, d: Float64Array): number { const p = stretch(R, B, u) * Z * Z; let s = 0; for (let k = 0; k < Z; k += 1) { let y = 0; for (let l = 0; l < Z; l += 1) y += B.P[p + k * Z + l] * d[l]; s += y * d[k]; } return s; }
/** For each row what "one row further on" is felt as, times what being off costs, over its own square. */
function goOf(R: Rule, B: Base): Float64Array {
  const N = rowsOf(B), go = new Float64Array((N + 1) * Z), d = new Float64Array(Z), a = new Float64Array(W);
  for (let i = 0; i <= N; i += 1) {
    const lo = Math.max(0, i - 1), hi = Math.min(N, i + 1); for (let k = 0; k < W; k += 1) a[k] = B.S[hi * W + k]; off(a, B.S, lo * W, d); for (let k = 0; k < Z; k += 1) d[k] /= hi - lo;
    const p = stretch(R, B, i) * Z * Z, g = go.subarray(i * Z, (i + 1) * Z); let s = 0; for (let k = 0; k < Z; k += 1) { let y = 0; for (let l = 0; l < Z; l += 1) y += B.P[p + k * Z + l] * d[l]; g[k] = y; s += y * d[k]; } for (let k = 0; k < Z; k += 1) g[k] /= s || 1;
  }
  return go;
}

/** How a table is solved: `price` of a change of a number; with `tie` what it costs to leave the ride against the `terms` (`Care`), without it the way back to the ride alone; `ends`: s after the highest nose the game's balance takes over; `then`: what the hand does from there on. */
export interface Table { price?: number; tie?: number; terms?: Term[]; ends?: number; then?: Hand[] }
/** What was measured of a ride, and everything a base needs beside the table. */
export interface Measured { rules: Rules; S: Float64Array; U: Float64Array; first: number; top: number; from: Start }
export function measured(o: Ride, w: Wall, sooner: number, ends: number, from: Start, quick = false): Measured {
  watchFor(1.3); keptAt(); const first = Math.round(o.plan.from / STEP), S0 = new Float64Array(sooner * W); let most = -90, top = 0;
  { const { run } = bench(o, w), { read } = judgeOf(run, {}); for (let k = 0; k < Math.round((o.plan.till ?? 4) / STEP); k += 1) { if (k >= first - sooner && k < first) sense(run, S0, (k - first + sooner) * W); run.step(); const s = read(); if (s.high > 0.2 && s.high <= 1.05 && s.pitch > most) { most = s.pitch; top = k + 1; } } }
  const last = Math.min(Math.round((o.plan.till ?? 4) / STEP), top + Math.round(ends / STEP)), stretches = Math.floor((last - first) / 3), short: Ride = { ...o, plan: { ...o.plan, till: (first + 3 * stretches) * STEP } }, { rules } = rulesOf(short, w, quick ? { quick: true, thin: true } : {});
  const S = new Float64Array(S0.length + rules.S.length), N = S.length / W, M = rules.parts.length, U = new Float64Array(N * M); S.set(S0); S.set(rules.S, S0.length);
  for (let i = 0; i < N; i += 1) rules.parts.forEach((p, m) => { const l = (o.plan as Any)[p] as number[]; U[i * M + m] = l[clamp(i - sooner, 0, l.length - 1)]; }); return { rules, S, U, first, top: top - first + sooner, from };
}
export function baseOf(R: Rule, m: Measured, how: Table): Base {
  const care: Care | undefined = how.tie === undefined ? undefined : { ...CARE, terms: how.terms ?? [], tie: how.tie }, T = solveFor(m.rules, how.price ?? 30, care), P = new Float64Array(T.P.length * Z * Z); T.P.forEach((x, j) => P.set(x, j * Z * Z));
  const B: Base = { top: m.top, end: Math.min(m.S.length / W - 1, m.top + Math.round((how.ends ?? 1.5) / STEP)), S: m.S, U: m.U.slice(), K: T.K.slice(), P, go: new Float64Array(0), then: how.then ?? [[0, 0, 'R2', 0]], from: m.from }; B.go = goOf(R, B); return B;
}

/** What is looked for, in ticks from the highest nose: changes of the numbers at knots every `every` from `from` to `till`, `size` what 1 is for each; how much louder the answers are, at knots every `loud.every`; and the rest of the rule's own numbers. With several rides in the rule all are changed alike. */
export interface Look { from: number; till: number; every: number; size: Partial<Record<Part, number>>; loud?: { every: number; size: number }; more?: Partial<Record<'pull' | 'soft' | 'bear', number>>; hand?: { stick: number; trim: number }; ends?: number;
  /** The answers themselves: how much each part answers to each of the first `of` things that are told, at knots of its own. */
  gain?: { from: number; till: number; every: number; size: number; of: number } }
const knots = (a: number, b: number, e: number): number => Math.round((b - a) / e) + 1;
export function sizeOf(L: Look, R: Rule): number { const M = M0(R); return M * knots(L.from, L.till, L.every) + (L.loud ? M * knots(L.from, L.till, L.loud.every) : 0) + Object.keys(L.more ?? {}).length + (L.hand ? 2 * R.bases[0].then.length : 0) + (L.ends ? 1 : 0) + (L.gain ? M * L.gain.of * knots(L.gain.from, L.gain.till, L.gain.every) : 0); }
/** The shares of the knots beside a place `u` (counted in knots): before the first and after the last one nothing or, for the answers (`held`), what the end one says. */
function beside(u: number, count: number, held = false): [number, number][] { if (held) u = clamp(u, 0, count - 1); if (u <= -1 || u >= count) return []; const k = Math.floor(u), f = u - k; return ([[k, 1 - f], [k + 1, f]] as [number, number][]).filter(([a, b]) => a >= 0 && a < count && b > 0); }
/** The rule with these numbers written into it. */
export function changed(R: Rule, L: Look, x: ArrayLike<number>): Rule {
  const M = M0(R), n = knots(L.from, L.till, L.every), at = (o: number, count: number, u: number): number => { if (u <= -1 || u >= count) return 0; const k = Math.floor(u), f = u - k, v = (m: number): number => (m < 0 || m >= count ? 0 : x[o + m]); return (1 - f) * v(k) + f * v(k + 1); }, c = L.loud ? knots(L.from, L.till, L.loud.every) : 0;
  let o = M * (n + c); const out: Rule = { ...R }; for (const [k, s] of Object.entries(L.more ?? {})) { (out as Any)[k] = k === 'soft' ? Math.max(0, R.soft + s! * x[o]) : (R as Any)[k] * Math.exp(s! * x[o]); o += 1; }
  const hands = o, ends = o + (L.hand ? 2 * R.bases[0].then.length : 0), gains = ends + (L.ends ? 1 : 0), G = L.gain, c1 = G ? knots(G.from, G.till, G.every) : 0;
  out.bases = R.bases.map((B) => {
    const U = B.U.slice(), K = B.K.slice(), J = K.length / (M * Z);
    for (let m = 0; m < M; m += 1) { const p = R.parts[m], s = L.size[p] ?? 0, [lo, hi] = LIMITS[p]; if (s) for (let i = 0; i < U.length / M; i += 1) { const d = at(m * n, n, (i - B.top - L.from) / L.every); if (d) U[i * M + m] = clamp(U[i * M + m] + s * d, lo, hi); } }
    if (L.loud) for (let j = 0; j < J; j += 1) for (let m = 0; m < M; m += 1) { const u = (R.now + j * R.hold - B.top - L.from) / L.loud.every, f = u < 0 ? 1 : Math.min(5, Math.exp(L.loud.size * at(M * n + m * c, c, Math.min(c - 1, u)))); if (f !== 1) for (let q = 0; q < Z; q += 1) K[(j * M + m) * Z + q] *= f; }
    if (G) for (let j = 0; j < J; j += 1) for (const [a, f] of beside((R.now + j * R.hold - B.top - G.from) / G.every, c1, true)) for (let m = 0; m < M; m += 1) for (let l = 0; l < G.of; l += 1) K[(j * M + m) * Z + l] += G.size * f * x[gains + (m * G.of + l) * c1 + a];
    const then = L.hand ? B.then.map(([t, stick, how, trim], i): Hand => [t, clamp(stick + L.hand!.stick * x[hands + 2 * i], -1, 1), how, clamp((trim ?? 0) + L.hand!.trim * x[hands + 2 * i + 1], -1, 1)]) : B.then; return { ...B, U, K, then, end: L.ends ? clamp(B.end + L.ends * x[ends], B.top + 42, rowsOf(B)) : B.end };
  });
  return out;
}

/** A surfer put down with a start of his own and ridden to the tick before "now", or on to a row by a rule: many rides go on from there. `i`, `u`: the ride and the row the rule is at. */
interface Put { b: ReturnType<typeof bench>; read: () => Row; k: number; i: number; u: number; rows: Row[]; seen: Float64Array; most: number; at: number; place: ReturnType<ReturnType<typeof bench>['now']>; fell?: number; why: string; sent: number[][]; lost: number }
export const startOf = (o: Ride, s: Start): Ride['start'] => ({ ...o.start, speed: o.start.speed * (1 + s.speed / 100), heading: o.start.heading + s.heading, along: o.start.along + s.along, ahead: o.start.ahead + s.ahead });
export function putDown(o: Ride, w: Wall, R: Rule, s: Start): Put {
  const now = R.f0 + R.now + s.late, plan = { from: now * STEP, every: STEP, till: 99, ...(o.plan.catch ? { catch: o.plan.catch } : {}), ...Object.fromEntries(R.parts.map((p) => [p, [0]])) } as Ride['plan'];
  const b = bench({ ...o, start: startOf(o, s), plan }, w), { read } = judgeOf(b.run, {}), list: Row[] = [], seen = new Float64Array(Y * 640); let most = -90, at = 0, lost = 0;
  for (let k = 0; k < now - 1; k += 1) { b.step(seen, k * Y); const x = read(); list.push(x); if (x.high <= 1.05 && x.high > 0.2 && x.pitch > most) { most = x.pitch; at = x.t; } lost = seen[k * Y] > 1 ? lost + 1 : 0; }
  return { b, read, k: now - 1, i: 0, u: Number.NaN, rows: list, seen, most, at, place: b.now(), why: '', sent: [], lost };
}
export interface Rode { rows: Row[]; seen: Float64Array; fell?: number; why: string; /** Where the body was about to come down when the game let go: m across the board and along it, from the feet's middle. */ side?: [number, number]; sent: number[][]; downs: number; i: number; u: number; hops: number; far: number }
/** What the rule did in one tick: its ride and row, what was off, and the numbers before they were held inside their limits. */
interface Mark { i: number; u: number; dx: Float64Array; raw: number[] }
const here = new Float64Array(W), ref = new Float64Array(W), dx = new Float64Array(Z), SEEN = new Float64Array(Y * 640);
/** The cheapest row of one ride of the rule near `about`. */
function near(R: Rule, B: Base, about: number, span: number, step: number): [number, number] { let best = Infinity, u = about; for (let v = Math.max(0, about - span); v <= Math.min(rowsOf(B), about + span) + 1e-9; v += step) { between(B.S, v, ref); off(here, ref, 0, dx); const c = priceAt(R, B, v, dx); if (c < best) { best = c; u = v; } } return [best, u]; }
/** Rides on from `p` by the rule until `stay` s after the highest nose; `hard`: a fall by the game's own test ends the ride, else it is written down. `upTo`: only to so many ticks from the highest nose of the rule's ride, and what comes back can be ridden on from. */
export function ruled(p: Put, R: Rule, stay: number, hard = false, upTo?: number, marks?: Mark[]): Rode & { on?: Put } {
  const { b, read } = p, { run, body, held } = b, spec = run.spec as Any, M = M0(R), put: Partial<Record<Part, number>> = {}, list = p.rows.slice(), sent = p.sent.slice(), seen = upTo === undefined ? SEEN : new Float64Array(Y * 640), downs0 = b.downs();
  seen.set(p.seen.subarray(0, list.length * Y)); b.back(p.place); body.till = 99; spec.then = undefined; held.put = (k: Part): number | undefined => put[k]; held.more = undefined; held.clock = undefined; let { i, u, most, at, fell, why, lost } = p, ended = false, hops = 0, far = 0, side: [number, number] | undefined;
  for (let k = p.k; k < 600; k += 1) {
    if (!ended) {
      sense(run, here, 0, 1); let B = R.bases[i];
      if (Number.isNaN(u)) { let best = Infinity; R.bases.forEach((x, n) => { const [c, v] = near(R, x, k - R.f0, 10, R.bases.length > 1 ? 1 : 0.5); if (c < best) { best = c; u = v; i = n; } }); B = R.bases[i]; far = Math.sqrt(best); }
      else {
        u += 1; between(B.S, u, ref); off(here, ref, 0, dx); const o = clamp(Math.round(u), 0, rowsOf(B)) * Z; let d = 0; for (let l = 0; l < Z; l += 1) d += B.go[o + l] * dx[l]; u += clamp(R.pull * d, -R.most, R.most);
        if (R.hop && R.bases.length > 1 && k % 6 === 0 && u - B.top < R.hopTill) { let [best] = near(R, B, u, 0, 1), to = -1, v = u; best *= R.hop; const past = u - B.top; R.bases.forEach((x, n) => { if (n === i) return; const [c, y] = near(R, x, x.top + past, 4, 2); if (c < best) { best = c; to = n; v = y; } }); if (to >= 0) { i = to; u = v; B = R.bases[i]; hops += 1; } }
      }
      if (upTo !== undefined && u - B.top >= upTo - 1 && list.length > p.rows.length) return { rows: list, seen, fell, why, sent, downs: b.downs() - downs0, i, u, hops, far, on: { b, read, k, i, u: u - 1, rows: list, seen, most, at, place: b.now(), fell, why, sent, lost } };
      if (u >= B.end) { ended = true; const t0 = k * STEP; body.till = t0 + 1e-6; spec.then = B.then.map(([t, ...h]) => [r(t0 + t, 6), ...h]); for (const q of R.parts) delete put[q]; }
      else {
        between(B.S, u, ref); off(here, ref, 0, dx); const j = stretch(R, B, u), n = B.U.length / M - 1, v = clamp(u + 1, 0, n), a = Math.min(n - 1, Math.floor(v)), f = v - a, was = (list.length - 1) * Y, loose = seen[was + OFF], load = 1 - seen[was + LIGHT], past = u - B.top, line: number[] = [], raw: number[] = [];
        for (let m = 0; m < M; m += 1) {
          const q = R.parts[m], [lo, hi] = LIMITS[q]; let y = 0; for (let l = 0; l < Z; l += 1) y += B.K[(j * M + m) * Z + l] * dx[l]; let x = B.U[a * M + m] + f * (B.U[(a + 1) * M + m] - B.U[a * M + m]) + y * LOT[q];
          if (q === 'legs' && R.soft && past > 0 && past < R.until && loose > R.loose && load > R.bear) x += R.soft * (load - R.bear) * Math.min(1, (loose - R.loose) / 0.2); raw.push(x); x = r(clamp(x, lo, hi), 5); put[q] = x; line.push(x);
        }
        sent.push(line); marks?.push({ i, u, dx: dx.slice(), raw });
      }
    }
    b.step(seen, list.length * Y); if (b.fell() && fell === undefined && b.downs() > downs0) { fell = run.time; why = b.fell(); const z = (run.session.rider as Any).human.state; side = [r(z.across), r(z.along)]; } const s = read(); list.push(s); if (hard && fell !== undefined) break; if (s.d < -1.5) { fell ??= s.t; why ||= 'over the crest'; break; } if ((run.face as Any).over) { why ||= 'the recording ends'; break; }
    const o = (list.length - 1) * Y; lost = seen[o] > 1 ? lost + 1 : 0; if (lost >= 12 || seen[o + 1] >= 1) break; if (s.high <= 1.05 && s.high > 0.2 && s.pitch > most) { most = s.pitch; at = s.t; } if (most > 20 && s.t > at + stay + 0.1) break; if (most <= 20 && s.t > 4) break;
  }
  return { rows: list, seen, fell, why, side, sent, downs: b.downs() - downs0, i, u, hops, far };
}

/** What came of one ride: its cost (`costOf`, and more for a fall by the game's own test), and what the gate counts: the turn (lines 2, 3 and 5), the highest nose, how long the surfer stands by the strict measure; `ways`: the way, deg, and the speed, m/s, 1.5, 2 and 2.5 s after the highest nose. */
export interface Came { cost: number; score: number; turn: boolean; lines: string; nose: number; quick: number; up: number; fell: number | null; why: string; ways: number[]; parts?: number[]; side?: [number, number]; i: number; hops: number; far: number }
export function cameOf(g: Rode, care: Care, stay: number): Came {
  const c = costOf(g, care), top = g.rows[Math.min(g.rows.length - 1, c.top ?? 0)]?.t ?? 0, till = top + stay, fall = g.fell !== undefined && g.fell < till ? 60 + (till - g.fell) / STEP : 0, cost = c.cost + fall, s: Snap | undefined = snapOf(g.rows, g.fell);
  const at = (d: number): number[] => { const k = Math.round((top + d) / STEP) - 1; return k < g.rows.length ? [r(g.seen[k * Y + WAY], 0), r(g.seen[k * Y + PACE], 1)] : []; };
  return { cost: r(cost, 1), score: Math.log(1 + cost / 25), turn: !!s && s.ok[1] && s.ok[2] && s.ok[4], lines: s ? s.ok.map((x) => (x ? '1' : '0')).join('') : '------', nose: s?.nose ?? 0, quick: s?.quickSeen ?? 0, up: s?.up ?? 0, fell: g.fell === undefined ? null : r(g.fell - top, 2), why: g.why, ways: [1.5, 2, 2.5].flatMap(at), parts: c.parts, side: g.side, i: g.i, hops: g.hops, far: r(g.far, 1) };
}

/** Even numbers from a seed. */
export const dice = (seed: number): (() => number) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Starts drawn from `share` of the box. */
export function draw(n: number, seed: number, share = 1, box = BOX): Start[] { const even = dice(seed), one = (x: number): number => (2 * even() - 1) * x * share; return Array.from({ length: n }, () => ({ speed: r(one(box.speed), 4), heading: r(one(box.heading), 4), along: r(one(box.along), 4), ahead: r(one(box.ahead), 4), late: Math.round(one(box.late)) + 0 })); }

interface Known { rule: Rule; o: Ride; w: Wall; care: Care; sooner: number }
let known: Known | undefined;
/** One share of a round: each start ridden with every rule out of `xs` (`look`), from "now" or, with `keep`, from so many ticks from the highest nose on, up to where the rule as it stands has ridden. */
function part(starts: Start[], xs: Float64Array[], look: Look | undefined, stay: number, keep?: number, hard = false): Came[][] {
  const { rule, o, w, care } = known!; watchFor(stay); const rules = look ? xs.map((x) => changed(rule, look, x)) : [rule];
  return starts.map((s) => { let p = putDown(o, w, rule, s); if (keep !== undefined) { const { on } = ruled(p, rule, stay, false, keep); if (on) p = on; } return rules.map((q) => cameOf(ruled(p, q, stay, hard), care, stay)); });
}
/** All of it, with the helpers: `[start][rule]`. */
function all(starts: Start[], xs: Float64Array[], look: Look | undefined, stay: number, keep?: number, hard = false): Came[][] {
  const crew = helped(), of = crew + 1, out: Came[][] = []; for (let i = 1; i <= crew; i += 1) ask(i, { kind: 'go', starts: starts.filter((_, k) => k % of === i), xs, look, stay, keep, hard });
  part(starts.filter((_, k) => k % of === 0), xs, look, stay, keep, hard).forEach((x, k) => { out[k * of] = x; }); for (let i = 1; i <= crew; i += 1) (answerOf(i) as Came[][]).forEach((x, k) => { out[i + k * of] = x; }); return out;
}
function tellAll(k: Known): void { known = k; for (let i = 1; i <= helped(); i += 1) { ask(i, { kind: 'know', known: k }); answerOf(i); } }

const write = (k: Known, file: string): void => writeFileSync(file, serialize({ o: k.o, w: k.w, rule: k.rule, sooner: k.sooner }));
export const readRule = (file: string): { rule: Rule; o: Ride; w: Wall; sooner: number } => deserialize(readFileSync(file)) as Any;
const say = (t: string): void => console.log(t), middle = (l: number[]): number => l.slice().sort((a, b) => a - b)[Math.floor(l.length / 2)];
const both = (l: Came[], stay = 2): number => l.filter((x) => x.turn && x.up >= stay).length;
const counts = (l: Came[], stay = 2): string => `turn ${l.filter((x) => x.turn).length}, nose 55 or more ${l.filter((x) => x.nose >= 55).length}, stands ${stay} s ${l.filter((x) => x.up >= stay).length}, both ${both(l, stay)} of ${l.length}`;

/** The way of the better half: CMA-ES with a spread of its own for every number, the second half of each round's tries mirrored. `cost` gives each try's; `after` is told the middle and the spread after each round and says whether to stop. */
function climb(n: number, how: { tries: number; sigma: number; seed: number }, cost: (xs: Float64Array[], m: Float64Array, g: number) => number[], after: (g: number, m: Float64Array, sigma: number) => boolean): Float64Array {
  const half = Math.ceil(how.tries / 2), raw = Array.from({ length: half }, (_, i) => Math.log(half + 0.5) - Math.log(i + 1)), sum = raw.reduce((a, x) => a + x, 0), G = raw.map((x) => x / sum), mu = 1 / G.reduce((a, x) => a + x * x, 0);
  const cc = (4 + mu / n) / (n + 4 + (2 * mu) / n), cs = (mu + 2) / (n + mu + 5), easy = (n + 1.5) / 3, c1 = Math.min(1, easy * (2 / ((n + 1.3) ** 2 + mu))), cm = Math.min(1 - c1, easy * ((2 * (mu - 2 + 1 / mu)) / ((n + 2) ** 2 + mu))), damp = 1 + 2 * Math.max(0, Math.sqrt((mu - 1) / (n + 1)) - 1) + cs, chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
  const m = new Float64Array(n), pc = new Float64Array(n), ps = new Float64Array(n), C = new Float64Array(n).fill(1), even = dice(how.seed * 7919), normal = (): number => Math.sqrt(-2 * Math.log(1 - even())) * Math.cos(2 * Math.PI * even()); let { sigma } = how;
  for (let g = 0; ; g += 1) {
    const tried = Array.from({ length: half }, () => Float64Array.from({ length: n }, normal)).flatMap((z) => [z, z.map((v) => -v)]).map((z) => { const y = z.map((v, i) => v * Math.sqrt(C[i])); return { z, y, x: m.map((v, i) => v + sigma * y[i]), cost: 0 }; });
    cost(tried.map((t) => t.x), m, g).forEach((c, i) => { tried[i].cost = c; }); tried.sort((a, b) => a.cost - b.cost); const y = new Float64Array(n), z = new Float64Array(n); G.forEach((q, k) => { for (let i = 0; i < n; i += 1) { y[i] += q * tried[k].y[i]; z[i] += q * tried[k].z[i]; } });
    for (let i = 0; i < n; i += 1) { m[i] += sigma * y[i]; ps[i] = (1 - cs) * ps[i] + Math.sqrt(cs * (2 - cs) * mu) * z[i]; } const long = Math.hypot(...ps), h = long / Math.sqrt(1 - (1 - cs) ** (2 * (g + 1))) < (1.4 + 2 / (n + 1)) * chi ? 1 : 0;
    for (let i = 0; i < n; i += 1) { pc[i] = (1 - cc) * pc[i] + h * Math.sqrt(cc * (2 - cc) * mu) * y[i]; let rank = 0; G.forEach((q, k) => { rank += q * tried[k].y[i] ** 2; }); C[i] = (1 - c1 - cm) * C[i] + c1 * (pc[i] ** 2 + (1 - h) * cc * (2 - cc) * C[i]) + cm * rank; }
    sigma = Math.min(how.sigma * 1.5, Math.max(0.03, sigma * Math.exp((cs / damp) * (long / chi - 1)))); if (after(g, m, sigma)) return m;
  }
}
const mean = (l: number[]): number => l.reduce((a, x) => a + x, 0) / l.length;

/**
 * Learning from many starts at once. Each entry: `look`, `minutes`, `starts` (new ones every round), `tries`, `sigma`, `share` (of the box, at first), `stay` (s after the highest nose), `keep` (ticks from the highest nose up to which all tries of a round are the rule as it
 * stands), `terms`, `wider`: { at, by } (once so large a part of the `proof` starts, always the same, stand and turn, the box grows by that much), `least` (rounds between two looks at those), `sameStarts` (rounds that use the same starts).
 */
function learn(job: Any, L: Any, OUT: string, began: number): void {
  const minutes = (): number => (Date.now() - began) / 60000, base = known!, { rule } = base, care: Care = { ...CARE, terms: (L.terms ?? job.terms) as Term[], first: true }, look = L.look as Look, stay = L.stay as number, n = sizeOf(look, rule), until = minutes() + (L.minutes ?? 10); tellAll({ ...base, care });
  let share = (L.share ?? 0.2) as number, best = { score: Infinity, stands: -1, share: 0, x: new Float64Array(n) }; say(`learning ${n} numbers from ${L.starts} starts a round, ${helped() + 1} processes, ${L.tries ?? 20} tries, watched to ${stay} s`);
  const check = (g: number, m: Float64Array, sigma: number): void => {
    const l = all(draw(L.proof ?? 24, 991, share), [m], look, stay).map((x) => x[0]), score = mean(l.map((x) => x.score)), good = both(l, Math.min(2, stay)); if (share > best.share + 1e-9 || good > best.stands || (good === best.stands && score < best.score)) { best = { score, stands: good, share, x: m.slice() }; write({ ...base, rule: changed(rule, look, m) }, `${OUT}.rule`); }
    appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ round: g, share: r(share, 3), minutes: r(minutes(), 1), score: r(score, 3), both: good, stands: l.filter((x) => x.up >= Math.min(2, stay)).length, turns: l.filter((x) => x.turn).length, of: l.length, sigma: r(sigma, 3), ups: l.map((x) => r(x.up, 1)), falls: l.map((x) => x.fell) })}\n`);
    say(`${r(minutes(), 1)} min, round ${g}: ${r(100 * share, 0)} % of the box: ${counts(l, Math.min(2, stay))}; score ${r(score, 2)}, middle ${r(middle(l.map((x) => x.up)), 2)} s, spread ${r(sigma, 3)}; falls at ${l.map((x) => x.fell ?? '-').join(' ')}`); if (L.wider && good >= L.wider.at * l.length && share < 1) { share = Math.min(1, share * L.wider.by); say(`   the box grows to ${r(100 * share, 0)} %`); }
  };
  check(0, new Float64Array(n), L.sigma ?? 0.25);
  climb(n, { tries: L.tries ?? 20, sigma: L.sigma ?? 0.25, seed: L.seed ?? 1 }, (xs, m, g) => {
    const starts = draw(L.starts, 100003 * (L.seed ?? 1) + Math.floor(g / (L.sameStarts ?? 1)), share); if (L.keep !== undefined) tellAll({ ...base, care, rule: changed(rule, look, m) }); const got = all(starts, L.keep === undefined ? xs : xs.map((x) => x.map((v, i) => v - m[i])), look, stay, L.keep); if (L.keep !== undefined) tellAll({ ...base, care }); return xs.map((_, i) => mean(got.map((s) => s[i].score)));
  }, (g, m, sigma) => { if ((g + 1) % (L.least ?? 5) === 0) check(g + 1, m, sigma); return minutes() >= until; });
  tellAll({ ...base, care, rule: changed(rule, look, best.x) }); write(known!, `${OUT}.rule`); say(`the best of it: ${best.stands} stand and turn at ${r(100 * best.share, 0)} % of the box, score ${r(best.score, 2)}`);
}

/** The rule's ride from a start as a ride of its own: its numbers as they were sent, and the hands after them. */
function asRide(k: Known, s: Start, g: Rode): Ride { const { rule: R, o } = k, now = R.f0 + R.now + s.late, t0 = (now - 1 + g.sent.length) * STEP; return { ...o, start: startOf(o, s), hands: { ...o.hands, then: R.bases[g.i].then.map(([t, ...h]) => [r(t0 + t, 6), ...h]) }, plan: { from: now * STEP, every: STEP, till: (now + g.sent.length - 1) * STEP, ...(o.plan.catch ? { catch: o.plan.catch } : {}), ...Object.fromEntries(R.parts.map((p, m) => [p, g.sent.map((x) => x[m])])) } as Ride['plan'] }; }
/** A ride of its own for one start, by one process: from where the rule goes wrong (`keep` ticks from the highest nose) its numbers are looked for, for this start and `views` others within `about` of the box round it; then it is measured. */
function own(s: Start, L: Any): { base?: Base; before: Came; came: Came; minutes: number; round: number } {
  const began = Date.now(), k = known!, look = L.look as Look, stay = L.stay as number, care: Care = { ...CARE, terms: L.terms as Term[], first: true }; watchFor(stay); const first = ruled(putDown(k.o, k.w, k.rule, s), k.rule, stay), before = cameOf(first, care, stay);
  const rule: Rule = { ...k.rule, bases: [k.rule.bases[first.i]], hop: 0 }, near0 = draw(L.views ?? 2, 77 + Math.round(1000 * Math.abs(s.speed + 10 * s.heading)), L.about ?? 0.05), starts = [s, ...near0.map((d): Start => ({ speed: s.speed + d.speed, heading: s.heading + d.heading, along: s.along + d.along, ahead: s.ahead + d.ahead, late: s.late }))], n = sizeOf(look, rule), keep = before.turn ? (L.keep as number) : undefined, limit = (L.minutes ?? 6) * 60000; let best = { score: Infinity, x: new Float64Array(n), g: 0, good: false };
  known = { ...k, rule, care }; const ways = starts.map((q) => { const p = putDown(k.o, k.w, rule, q); return (keep !== undefined && ruled(p, rule, stay, false, keep).on) || p; }), count = (xs: Float64Array[]): Came[][] => { watchFor(stay); const rules = xs.map((x) => changed(rule, look, x)); return ways.map((p) => rules.map((q) => cameOf(ruled(p, q, stay), care, stay))); };
  const x = climb(n, { tries: L.tries ?? 16, sigma: L.sigma ?? 0.3, seed: 1 + Math.round(100 * Math.abs(s.ahead)) }, (xs) => { const got = count(xs); return xs.map((_, i) => mean(got.map((q) => q[i].score))); }, (g, m) => { const l = count([m]).map((q) => q[0]), score = mean(l.map((q) => q.score)), good = l.every((q) => q.turn && q.up >= Math.min(2, stay) - 0.02 && q.fell === null); if (score < best.score) best = { score, x: m.slice(), g, good }; return Date.now() - began > limit || (best.good && best.score < (L.fine ?? 0.35)); }); void x;
  const mine = changed(rule, look, best.x), p0 = putDown(k.o, k.w, rule, s), at = keep === undefined ? undefined : ruled(p0, rule, stay, false, keep).on, g = ruled(at ?? p0, mine, stay), came = cameOf(g, care, stay); known = k;
  if (!(came.turn && came.fell === null && came.up >= Math.min(2, stay) - 0.02)) return { before, came, minutes: r((Date.now() - began) / 60000, 1), round: best.g };
  const base = baseOf({ ...k.rule, bases: [] }, measured(asRide(k, s, g), k.w, k.sooner, L.table?.ends ?? 1.5, s), L.table ?? {}); base.then = mine.bases[0].then; return { base, before, came, minutes: r((Date.now() - began) / 60000, 1), round: best.g };
}
/**
 * One start's share in a common step (`tune`): `H` and `b` of the least squares for the numbers of `L`, added to `sum`. The ride by the rule is measured as a ride of its own (`rulesOf`, quickly); then it is followed what each number changes, tick by tick, with the rule's
 * answers at work, the row it reads included. Numbers held at a limit move nothing.
 */
function weigh(s: Start, L: Look, stay: number, sum: { H: Float64Array; b: Float64Array }): Came {
  const k = known!, { rule: R, w, care } = k, M = M0(R), marks: Mark[] = [], D = sizeOf(L, R), n = knots(L.from, L.till, L.every), G = L.gain!, c1 = G ? knots(G.from, G.till, G.every) : 0, gains = D - (G ? M * G.of * c1 : 0); watchFor(stay);
  const g = ruled(putDown(k.o, w, R, s), R, stay, false, undefined, marks), came = cameOf(g, care, stay), c = costOf(g, care), first = R.f0 + R.now + s.late, last = (c.last ?? g.rows.length) - first, top = (c.top ?? 0) + 1 - first, numbers = g.sent.length - 1; if (last < 6) return came;
  const { rules } = rulesOf(asRide(k, s, g), w, { quick: true, thin: true, felt: true, until: last, beyond: Math.max(0, last - numbers + 3) * STEP }), { A, B: BB, C, E, seen, hold } = rules, weight = 1 / (1 + c.parts.reduce((a, x) => a + x, 0) / 50), q = 1 - (1 - R.pull) ** hold;
  let z = new Float64Array((Z + 1) * D); const lo = new Float64Array(W), hi = new Float64Array(W), go = new Float64Array(Z), du = new Float64Array(M * D), y = new Float64Array(D), slope = new Float64Array(Z);
  for (let j = 0; j < A.length && j * hold < last; j += 1) {
    du.fill(0); go.fill(0); const ms = [1, 2, 3].flatMap((t) => (marks[j * hold + t] ? [marks[j * hold + t]] : []));
    if (ms.length) {
      const e = ms[0], B = R.bases[e.i], jj = stretch(R, B, e.u), N = B.U.length / M - 1, at = clamp(Math.floor(e.u + 1), 0, N - 1); between(B.S, e.u + 1, hi); between(B.S, e.u, lo); off(hi, lo, 0, slope); go.set(B.go.subarray(clamp(Math.round(e.u), 0, rowsOf(B)) * Z, (clamp(Math.round(e.u), 0, rowsOf(B)) + 1) * Z));
      for (let m = 0; m < M; m += 1) {
        const p = R.parts[m], [a0, a1] = LIMITS[p], row = du.subarray(m * D, (m + 1) * D), free = ms.map((x) => (x.raw[m] > a0 && x.raw[m] < a1 ? 1 / ms.length : 0)), open = free.reduce((a, x) => a + x, 0); if (!open) continue; let f = (B.U[(at + 1) * M + m] - B.U[at * M + m]) / LOT[p];
        for (let l = 0; l < Z; l += 1) { const v = B.K[(jj * M + m) * Z + l]; if (!v) continue; f -= v * slope[l]; const o = l * D; for (let d = 0; d < D; d += 1) row[d] += open * v * z[o + d]; } { const o = Z * D; for (let d = 0; d < D; d += 1) row[d] += open * f * z[o + d]; }
        ms.forEach((x, i) => { if (!free[i]) return; const X = R.bases[x.i], size = (L.size[p] ?? 0) / LOT[p]; if (size) for (const [a, b] of beside((x.u + 1 - X.top - L.from) / L.every, n)) row[m * n + a] += free[i] * b * size; if (G) for (const [a, b] of beside((R.now + stretch(R, X, x.u) * R.hold - X.top - G.from) / G.every, c1, true)) for (let l = 0; l < G.of; l += 1) row[gains + (m * G.of + l) * c1 + a] += free[i] * b * G.size * x.dx[l]; });
      }
    }
    for (let t = 0; t < hold; t += 1) {
      const tick = j * hold + t + 1; if (tick > last) break;
      for (const term of care.terms) {
        const i = where(term.of), x = over(term, seen[tick * Y + i], tick, top); if (x <= -0.5) continue; const sign = (term.sign ?? 1) / term.unit, l0 = t * Y + i; y.fill(0);
        for (let l = 0; l < Z; l += 1) { const v = sign * C[j][l0 * Z + l]; if (v) { const o = l * D; for (let d = 0; d < D; d += 1) y[d] += v * z[o + d]; } } for (let m = 0; m < M; m += 1) { const v = sign * E[j][l0 * M + m]; if (v) { const o = m * D; for (let d = 0; d < D; d += 1) y[d] += v * du[o + d]; } }
        const h = weight * (x > 0 ? 1 : 0.3), f = weight * Math.max(0, x); for (let a = 0; a < D; a += 1) { const v = y[a]; if (!v) continue; sum.b[a] += f * v; const u = h * v, o = a * D; for (let b = 0; b <= a; b += 1) sum.H[o + b] += u * y[b]; }
      }
    }
    const next = new Float64Array((Z + 1) * D); for (let l = 0; l < Z; l += 1) { const o = l * D; for (let i = 0; i < Z; i += 1) { const v = A[j][l * Z + i]; if (v) { const p = i * D; for (let d = 0; d < D; d += 1) next[o + d] += v * z[p + d]; } } for (let m = 0; m < M; m += 1) { const v = BB[j][l * M + m]; if (v) { const p = m * D; for (let d = 0; d < D; d += 1) next[o + d] += v * du[p + d]; } } }
    { const o = Z * D; for (let d = 0; d < D; d += 1) next[o + d] = (1 - q) * z[o + d]; for (let l = 0; l < Z; l += 1) if (go[l]) { const v = q * go[l], p = l * D; for (let d = 0; d < D; d += 1) next[o + d] += v * z[p + d]; } } z = next;
  }
  return came;
}
/** The step for `H` (its lower half) and `b`, held back by `hold` on every number. */
function stepOf(H: Float64Array, b: Float64Array, hold: number): Float64Array | undefined {
  const D = b.length, F = new Float64Array(D * D), x = new Float64Array(D);
  for (let i = 0; i < D; i += 1) { const oi = i * D; for (let j = 0; j <= i; j += 1) { const oj = j * D; let s = H[oi + j] + (i === j ? hold : 0); for (let k = 0; k < j; k += 1) s -= F[oi + k] * F[oj + k]; if (i === j) { if (!(s > 0)) return undefined; F[oi + i] = Math.sqrt(s); } else F[oi + j] = s / F[oj + j]; } }
  for (let i = 0; i < D; i += 1) { let s = -b[i]; for (let k = 0; k < i; k += 1) s -= F[i * D + k] * x[k]; x[i] = s / F[i * D + i]; } for (let i = D - 1; i >= 0; i -= 1) { let s = x[i]; for (let k = i + 1; k < D; k += 1) s -= F[k * D + i] * x[k]; x[i] = s / F[i * D + i]; } return x;
}
/**
 * Common steps for many starts. Each entry: `look` (its `size` and `gain` only), `minutes`, `starts` (measured in a round, new ones every time), `test` (others, ridden with each step), `share`, `wider`, `stay`, `terms`, `holds` (how much a step is held back, against the mean of `H`'s own numbers),
 * `proof` and `least` as under `learn`.
 */
function tune(job: Any, L: Any, OUT: string, began: number): void {
  const minutes = (): number => (Date.now() - began) / 60000, care: Care = { ...CARE, terms: (L.terms ?? job.terms) as Term[], first: true }, look = L.look as Look, stay = L.stay as number, until = minutes() + (L.minutes ?? 20), D = sizeOf(look, known!.rule), holds = (L.holds ?? [10, 3, 1, 0.3, 0.1, 0.03]) as number[], of = helped() + 1; tellAll({ ...known!, care });
  let share = (L.share ?? 0.2) as number, best = { good: -1, score: Infinity, share: 0 }, kept = known!.rule, idle = 0; say(`common steps of ${D} numbers from ${L.starts} starts a round, ${of} processes, watched to ${stay} s`);
  const check = (g: number): void => {
    const l = all(draw(L.proof ?? 30, 991, share), [new Float64Array(0)], undefined, stay).map((x) => x[0]), good = both(l, Math.min(2, stay) - 0.02), score = mean(l.map((x) => x.score)); if (share > best.share + 1e-9 || good > best.good || (good === best.good && score < best.score)) { best = { good, score, share }; kept = known!.rule; write(known!, `${OUT}.rule`); }
    appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ step: g, share: r(share, 3), minutes: r(minutes(), 1), score: r(score, 3), both: good, stands: l.filter((x) => x.up >= Math.min(2, stay) - 0.02).length, turns: l.filter((x) => x.turn).length, of: l.length, ups: l.map((x) => r(x.up, 1)), falls: l.map((x) => x.fell) })}\n`);
    say(`${r(minutes(), 1)} min, step ${g}: ${r(100 * share, 0)} % of the box: ${counts(l, Math.min(2, stay) - 0.02)}; score ${r(score, 2)}, middle ${r(middle(l.map((x) => x.up)), 2)} s; falls at ${l.map((x) => x.fell ?? '-').join(' ')}`); if (L.wider && good >= L.wider.at * l.length && share < 1) { share = Math.min(1, share * L.wider.by); say(`   the box grows to ${r(100 * share, 0)} %`); }
  };
  check(0);
  for (let g = 1; minutes() < until; g += 1) {
    const starts = draw(L.starts, 300007 * (L.seed ?? 1) + g, share), H = new Float64Array(D * D), b = new Float64Array(D), came: Came[] = [], t0 = minutes(); for (let i = 1; i < of; i += 1) ask(i, { kind: 'weigh', starts: starts.filter((_, k) => k % of === i), look, stay });
    alone(() => { for (const s of starts.filter((_, k) => k % of === 0)) came.push(weigh(s, look, stay, { H, b })); }); for (let i = 1; i < of; i += 1) { const x = answerOf(i) as { H: Float64Array; b: Float64Array; came: Came[] }; for (let k = 0; k < H.length; k += 1) H[k] += x.H[k]; for (let k = 0; k < D; k += 1) b[k] += x.b[k]; came.push(...x.came); }
    let mid = 0; for (let i = 0; i < D; i += 1) mid += H[i * D + i] / D; const t1 = minutes(), xs = [new Float64Array(D), ...holds.flatMap((h) => { const x = stepOf(H, b, h * mid + 1e-9); return x ? [x] : []; })], t2 = minutes(), got = all(draw(L.test ?? 24, 500009 * (L.seed ?? 1) + g, share), xs, look, stay), score = xs.map((_, i) => mean(got.map((s) => s[i].score))), good = xs.map((_, i) => both(got.map((s) => s[i]), Math.min(2, stay) - 0.02)); let to = 0; score.forEach((x, i) => { if (x < score[to] - 1e-6) to = i; });
    say(`   step ${g}: ${r(t1 - t0, 1)} + ${r(t2 - t1, 1)} + ${r(minutes() - t2, 1)} min; measured ${both(came, Math.min(2, stay) - 0.02)} of ${came.length} there; scores ${score.map((x) => r(x, 2)).join(' ')}; both ${good.join(' ')}; ${to ? `held back ${holds[to - 1]}, largest change ${r(Math.max(...Array.from(xs[to], Math.abs)), 2)}` : 'none is better'}`);
    if (to) { tellAll({ ...known!, rule: changed(known!.rule, look, xs[to]) }); idle = 0; } else idle += 1; if (g % (L.least ?? 3) === 0) check(g); if (idle >= (L.idle ?? 6)) { say('   six rounds without a better one'); break; }
  }
  tellAll({ ...known!, rule: kept }); write(known!, `${OUT}.rule`); say(`the best of it: ${best.good} stand and turn at ${r(100 * best.share, 0)} % of the box, score ${r(best.score, 2)}`);
}
/** The rule grows: of `look at` many new starts at `share` of the box those it loses, the least bad first, each get a ride of their own, one for each process at a time. */
function grow(G: Any, OUT: string, began: number): void {
  const minutes = (): number => (Date.now() - began) / 60000, until = minutes() + (G.minutes ?? 30), of = helped() + 1, care: Care = { ...CARE, terms: G.terms as Term[], first: true }; let share = (G.share ?? 0.2) as number;
  for (let g = 0; ; g += 1) {
    tellAll({ ...known!, care }); const pool = draw(G.pool ?? 48, 700001 * (G.seed ?? 1) + g, share), l = all(pool, [new Float64Array(0)], undefined, G.stay).map((x) => x[0]), good = both(l, Math.min(2, G.stay) - 0.02);
    say(`${r(minutes(), 1)} min: ${known!.rule.bases.length} rides, ${r(100 * share, 0)} % of the box, new starts: ${counts(l, Math.min(2, G.stay) - 0.02)}`); appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ grow: g, minutes: r(minutes(), 1), rides: known!.rule.bases.length, share, both: good, of: l.length })}\n`); if (minutes() >= until) return;
    if (good >= (G.wider?.at ?? 0.8) * l.length && share < 1) { share = Math.min(1, share * (G.wider?.by ?? 1.3)); continue; } const lost = pool.map((s, i) => ({ s, c: l[i] })).filter((x) => !(x.c.turn && x.c.up >= Math.min(2, G.stay) - 0.02)).sort((a, b) => a.c.score - b.c.score).slice(0, of); if (!lost.length) continue;
    for (let i = 1; i <= helped(); i += 1) ask(i, { kind: 'own', s: lost[i]?.s, L: G }); const got = [alone(() => own(lost[0].s, G))]; for (let i = 1; i <= helped(); i += 1) { const x = answerOf(i); if (x) got.push(x); }
    got.forEach((x, i) => { const { s } = lost[i]; say(`   ${[s.speed, s.heading, s.along, s.ahead, s.late].map((v) => String(r(v, 2)).padStart(6)).join(' ')} | before: ${x.before.lines}, up ${x.before.up}, falls ${x.before.fell ?? '-'} | now: ${x.came.lines}, up ${x.came.up}, falls ${x.came.fell ?? '-'}, score ${r(x.came.score, 2)} (round ${x.round}, ${x.minutes} min)${x.base ? '' : ' NOT FOUND'}`); });
    const more = got.flatMap((x) => (x.base ? [x.base] : [])); known = { ...known!, rule: { ...known!.rule, bases: [...known!.rule.bases, ...more] } }; write(known, `${OUT}.rule`);
  }
}
/** Counts the rule on starts drawn from `seed`, each ride ended by a fall of the game's own test. */
function count(job: Any, OUT: string, name = ''): Came[] {
  const { n = 30, seed, share = 1, stay = 2.6, one, short } = job as { n?: number; seed: number; share?: number; stay?: number; one?: boolean; short?: boolean }, starts = one ? [NONE] : draw(n, seed, share), l = all(starts, [new Float64Array(0)], undefined, stay, undefined, true).map((x) => x[0]);
  if (!short) l.forEach((x, i) => { const s = starts[i]; say(`${[s.speed, s.heading, s.along, s.ahead, s.late].map((v) => String(r(v, 2)).padStart(6)).join(' ')} | nose ${x.nose}, lines ${x.lines}, stands ${x.up} s, ${x.fell === null ? 'on' : `falls ${x.fell} (${x.why} ${x.side?.join(' ') ?? ''})`} | ${x.ways.join(' ')} | ride ${x.i}, far ${x.far}, changes ${x.hops}`); });
  say(`${name}${one ? 'the ride itself' : `${r(100 * share, 0)} % of the box, seed ${seed}`}: ${counts(l)}; middle ${r(middle(l.map((x) => x.up)), 2)} s; falls at ${l.map((x) => x.fell ?? '-').join(' ')}`); appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ judged: seed, name, share, both: both(l), stands: l.filter((x) => x.up >= 2).length, turns: l.filter((x) => x.turn).length, of: l.length, rides: l.map((x, i) => ({ ...starts[i], ...x, parts: undefined })) })}\n`); return l;
}
/** One ride told tick by tick: how heavy the feet are, how far the body is off the board (1: the edge), lean, deck, what the balance has left, the way and the speed. */
function show(job: Any): void {
  const { rule, o, w } = known!, start: Start = { ...NONE, ...(job.start ?? {}) }, g = ruled(putDown(o, w, rule, start), rule, job.stay ?? 2.6, !job.soft), top = g.rows.reduce((a, x) => (x.high <= 1.05 && x.high > 0.2 && x.pitch > a.pitch ? x : a), g.rows[0]).t; say(`s after the top | load, off, danger | lean, deck, left | nose from the beach, way / m/s | ahead, high | numbers ${rule.parts.join(' ')}`);
  g.rows.forEach((x, k) => { const d = x.t - top; if (d < (job.from ?? 0) - 1e-6 || d > (job.till ?? 1.4) || Math.round(d / STEP) % (job.every ?? 2)) return; const at = (i: number): number => g.seen[k * Y + i], n = g.sent[k - (rule.f0 + rule.now + start.late - 1)]; say(`${r(d, 2).toFixed(2).padStart(6)} | ${[x.load, at(OFF), at(0)].map((v) => v.toFixed(2)).join(' ')} | ${[x.lean, x.deck].map((v) => v.toFixed(0).padStart(3)).join(' ')} ${x.left.toFixed(2)} | ${at(SEEN_AT).toFixed(0).padStart(4)} ${at(WAY).toFixed(0).padStart(4)} / ${at(PACE).toFixed(1)} | ${at(AHEAD).toFixed(1)} ${x.high.toFixed(2)} | ${(n ?? []).map((v) => v.toFixed(2)).join(' ')}`); });
  say(`falls ${g.fell === undefined ? '-' : r(g.fell - top, 2)} ${g.why} ${g.side?.join(' ') ?? ''}`);
}
export function main(): void {
  const job = JSON.parse(readFileSync(process.env.RULEJOB!, 'utf8')) as Any, OUT = process.env.OUT!, began = Date.now(), minutes = (): string => String(r((Date.now() - began) / 60000, 1)), care: Care = { ...CARE, terms: job.terms, first: true }; exactSea(); if (process.env.CREW) callHelpers(process.env.CREW, Number(process.env.CREWS ?? 3));
  if (job.make) {
    // `file`: its last line is the ride, with its numbers as they were really sent; `sooner`: so many rows before "now" its way is known too; `most`: so many seconds after the highest nose it is measured; and how the table is solved (`Table`).
    const lines = readFileSync(job.make.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[lines.length - 1], o = rideOf(line.spec), w = wallOf(line), sooner = (job.make.sooner ?? 15) as number, m = measured(o, w, sooner, job.make.most ?? 2.2, NONE);
    const bare: Rule = { f0: m.first - sooner, now: sooner, hold: 3, parts: m.rules.parts, bases: [], pull: 0.25, most: 0.5, soft: 0, bear: 0.08, loose: 0.8, until: 57, hop: 0.5, hopTill: 45, ...(job.put ?? {}) }, table = (t: Any): Rule => ({ ...bare, ...(t.put ?? {}), bases: [baseOf(bare, m, { terms: job.terms, ...job.make, ...t })] });
    say(`${minutes()} min: measured, ${m.S.length / W} rows, now ${sooner}, highest nose ${m.top}`); tellAll({ rule: table({}), o, w, sooner, care }); write(known!, `${OUT}.rule`); let best = -1;
    // `tables`: other ways to solve it, each counted on the same starts; the best goes on.
    for (const t of job.tables ?? []) { tellAll({ rule: table(t), o, w, sooner, care }); let sum = 0; for (const c of [job.compare].flat()) sum += both(count({ ...c, short: true }, OUT, `${t.name}: `)); if (sum > best) { best = sum; write(known!, `${OUT}.rule`); say('   the best so far'); } } if (job.tables) tellAll({ ...readRule(`${OUT}.rule`), care });
  } else { const x = readRule(job.rule); Object.assign(x.rule, job.put ?? {}); tellAll({ ...x, care }); }
  for (const c of [job.show ?? []].flat()) show(c); for (const c of [job.before ?? []].flat()) count(c, OUT); for (const L of job.learn ?? []) learn(job, L, OUT, began); for (const L of job.tune ?? []) tune(job, L, OUT, began);
  // `remake`: the rule's ride from its own start, as it is ridden now, is measured again and becomes the ride itself.
  if (job.remake) { const k = known!, g = ruled(putDown(k.o, k.w, k.rule, NONE), k.rule, 2.6); const B = baseOf(k.rule, measured(asRide(k, NONE, g), k.w, k.sooner, job.remake.most ?? 1.6, NONE), { terms: job.terms, ...job.remake }); tellAll({ ...k, rule: { ...k.rule, bases: [B] } }); write(known!, `${OUT}.rule`); say(`${minutes()} min: measured again`); }
  for (const G of job.grow ?? []) grow({ terms: job.terms, ...G }, OUT, began); for (const c of [job.judge ?? []].flat()) count(c, OUT); say(`${minutes()} min`);
}
if (/rule\w*\.mjs$/.test(process.argv[1] ?? '')) {
  if (process.env.HELPER) { exactSea(); help(process.env.CREW!, Number(process.env.HELPER), (x: Any) => { if (x.kind === 'know') { known = x.known; return true; } if (x.kind === 'own') return x.s && own(x.s, x.L); if (x.kind === 'weigh') { const D = sizeOf(x.look, known!.rule), sum = { H: new Float64Array(D * D), b: new Float64Array(D) }; return { came: (x.starts as Start[]).map((s) => weigh(s, x.look, x.stay, sum)), ...sum }; } if (x.kind === 'rules') { watchFor(x.state.stay, x.state.late); keptAt(); return rulesOf(x.o, x.w, x.job).part; } return part(x.starts, x.xs, x.look, x.stay, x.keep, x.hard); }); }
  else main();
}
