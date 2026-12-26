/**
 * A turn at the top made quicker by measured steps (LINE.md, "The snap has to be faster"): every number of the body round the top is moved a little, one ride each, and what that does to the turn's own measures says how to change them all at once
 * (Gauss-Newton, held back by `holds`; each step is ridden and the best one taken). Many tries (`seek.ts`) need some hundred rides for what one such round does with as many as there are numbers.
 *   env ADDRESS=<file> SEA=… KEEPWAVE=… SWELL=… SEED=… QUICKJOB=<json> OUT=<jsonl> [CREW= CREWS=] node quicker.mjs; helpers: the same with HELPER=1..n
 * QUICKJOB: `{ file, line, from, till, every (the knots, s from the highest nose of the ride it begins with), keep (what comes before stays to the last digit), size: { part: how much 1 is }, small (how far each number is moved to measure it), want: { nose, to45, from30, quick, high }, units (how much past each of these counts as one), look (s after the highest nose watched for the balance),
 * price (a change of 1 costs so much), rounds, minutes, shift: { part: s } (that part's own sequence first moved so much later), start }`. The highest nose and the times between are read between the ticks, so that a small change is a small change.
 * table: the ride's own answers (`tableOf.ts`): with them a small change stays a small one all the way (without them it grows a hundredfold until the top); after every step the ride is taken as it was really sent, and the answers hold that one from then on.
 * tries: in place of measured steps, so many drawn tries a round (`tries.ts`) with `sigma`, `seed`; after `quiet` rounds with nothing better the best is the ride from then on and the tries begin anew round it, `again` times as wide. terms: `[{ of, at or since and to (s after the highest nose), fine, unit, sign }]`, more that a ride is to keep to.
 * mix: `[{ file, line, at: [s after the highest nose, …], parts }]`, numbers that go toward another ride, one for each of its parts and each stretch round one of these times (with `size` {} these alone).
 * OUT: the ride after each round, with its lines (the highest nose as the beach sees it).
 */
import { appendFileSync, readFileSync } from 'node:fs';
import { valueAt, type Part } from '../../../../src/dev/bodyPlan';
import { LIMITS, WATCH, answered, asRidden, keptAt, pathOf, watchFor, type Answers, type Rules } from './answers';
import { exactSea } from './exactSea';
import { answerOf, ask, callHelpers, help, helped } from './helpers';
import { SNAP, seen, snapOf, told } from './snap';
import { spread } from './tries';
import { STEP, clamp, r, rideOf, specOf, wallOf, type Any, type Ride, type Wall } from './wholeRide';

interface Knots { part: Part; o: number; size: number }
/** A number that goes toward another ride: what that one's part has more than this one's, tick by tick, inside one stretch of time (1 is all of it). */
interface Mix { part: Part; o: number; by: Float64Array }
/** What a try is measured by: the turn's measures first, then the balance tick by tick; each as "so many units past what is asked for", less than 0 where there is room. */
interface Measured { v: Float64Array; fell?: number }
let job: Any, ride: Ride, wall: Wall, T: Answers | undefined, top = 0, knots: Knots[] = [], mixes: Mix[] = [], N = 0, C = 0, first = 0;
const Y = WATCH.length, at = (name: (typeof WATCH)[number]): number => WATCH.indexOf(name);

export function made(x: ArrayLike<number>): Ride {
  const plan = { ...ride.plan } as Any;
  for (const { part, o, size } of knots) { const [lo, hi] = LIMITS[part]; plan[part] = ride.plan[part]!.map((v, j) => { const u = (ride.plan.from + j * STEP - top - job.from) / job.every; if (u <= -1 || u >= C) return v; const k = Math.floor(u), f = u - k, y = (k >= 0 ? (1 - f) * x[o + k] : 0) + (k + 1 < C ? f * x[o + k + 1] : 0); return y ? r(clamp(v + size * y, lo, hi), 6) : v; }); }
  if (mixes.length) for (const part of new Set(mixes.map((m) => m.part))) { const list = mixes.filter((m) => m.part === part), [lo, hi] = LIMITS[part]; plan[part] = plan[part]!.map((v: number, j: number) => { let y = 0; for (const m of list) y += x[m.o] * m.by[j]; return y ? r(clamp(v + y, lo, hi), 6) : v; }); }
  return { ...ride, plan };
}
/** The highest nose and when, between the ticks; and when the nose first comes down to an angle after it (never: later than the end, the more the further it stays away). */
function lines(rows: { t: number; nose: number; high: number }[]): { t: number; nose: number; high: number; to45: number; from30: number; quick: number; since: number } {
  let k = 0; rows.forEach((q, i) => { if (q.high > 0.2 && q.t < top + 0.4 && q.t > top - 0.6 && q.nose > (rows[k].t > top - 0.6 ? rows[k].nose : -99)) k = i; }); const a = rows[k - 1]?.nose ?? rows[k].nose, b = rows[k].nose, c = rows[k + 1]?.nose ?? b, bend = a - 2 * b + c, f = bend < -1e-9 ? clamp((a - c) / (2 * bend), -0.5, 0.5) : 0, nose = b - ((a - c) * f) / 4, t = rows[k].t + f * STEP;
  const down = (to: number): number => { let least = 99; for (let i = k + 1; i < rows.length; i += 1) { least = Math.min(least, rows[i].nose); if (rows[i].nose <= to) return rows[i - 1].t + (STEP * (rows[i - 1].nose - to)) / Math.max(1e-6, rows[i - 1].nose - rows[i].nose); } return rows[rows.length - 1].t + (least - to) / 100; };
  let quick = 0, since = 0; for (let i = Math.max(0, k - 6); i <= k + 18 && i + 15 < rows.length; i += 1) { const x = rows[i].nose - rows[i + 15].nose; if (x > quick) { quick = x; since = rows[i].t - t; } } return { t, nose, high: rows[k].high, to45: down(-45) - t, from30: down(-30) - down(30), quick, since };
}
function measure(o: Ride): Measured & { rows: ReturnType<typeof answered>['rows'] } {
  const g = answered(o, wall, T, { soft: true, stay: (job.look ?? 0.45) + 0.05 }), l = lines(g.rows.map((q) => ({ t: q.t, nose: seen(q), high: q.high }))), w = job.want, u = (job.units ?? [2, 0.01, 0.006, 2, 0.03]) as number[], v: number[] = [(w.nose - l.nose) / u[0], (l.to45 - w.to45) / u[1], (l.from30 - w.from30) / u[2], (w.quick - l.quick) / u[3], (w.high - l.high) / u[4]]; if (job.path) for (const [d, to, unit] of job.path as [number, number, number][]) { const q = g.rows[Math.min(g.rows.length - 1, Math.round((l.t + d - g.rows[0].t) / STEP))]; v.push((seen(q) - to) / unit); }
  for (const e of (job.terms ?? []) as { of: (typeof WATCH)[number]; at?: number; since?: number; to?: number; fine: number; unit: number; sign?: -1 }[]) { const i = (d: number): number => clamp(Math.round((l.t + d - g.rows[0].t) / STEP), 0, g.rows.length - 1), a = i(e.at ?? e.since!), b = i(e.at ?? e.to!); let s = -9; for (let k = a; k <= b; k += 1) s = Math.max(s, ((e.sign ?? 1) * (g.seen[k * Y + at(e.of)] - e.fine)) / e.unit); v.push(s); }
  // The game's own fall inside what is watched, dearer the sooner it comes.
  const end = l.t + (job.look ?? 0.45); v.push(g.fell !== undefined && g.fell < end ? 3 + (end - g.fell) / 0.06 : -9);
  // The balance from where the numbers begin to `look` after the highest nose, tick by tick; a ride that is over sooner stays as bad as it was at its end.
  const ticks = Math.round(((job.look ?? 0.45) + 0.45) / STEP), k0 = Math.round((top - 0.45) / STEP); for (let i = 0; i < ticks; i += 1) { const k = Math.min(g.rows.length - 1, k0 + i) * Y, x = (n: (typeof WATCH)[number]): number => g.seen[k + at(n)]; v.push((x('danger') - (w.danger ?? 0.8)) / (w.dangerUnit ?? 0.1), (x('posture') - (w.posture ?? 0.75)) / 0.1, (x('high') - 0.98) / 0.03, i < ticks - 12 ? (x('tail') - 0.03) / 0.03 : -9); }
  return { v: Float64Array.from(v), rows: g.rows, ...(g.fell === undefined ? {} : { fell: g.fell }) };
}
/** What was sent, up to the end of the answers: where the ride was not watched so far, the plan's own numbers. */
const padded = (sent: NonNullable<ReturnType<typeof answered>['numbers']>, o: Ride, A: Answers): NonNullable<ReturnType<typeof answered>['numbers']> => Object.fromEntries(A.parts.map((p) => { const l = sent[p]!.slice(), whole = Math.min(A.ticks, Math.round((o.plan.till! - A.from * STEP) / STEP)) + 1; while (l.length < whole) l.push(r(valueAt(o.plan[p], o.plan, (A.from + l.length) * STEP) ?? 0, 5)); return [p, l.slice(0, whole)]; }));
/** The knots' own numbers are held inside what the limits leave: how far a knot can go either way before its number stands at the limit. */
const all = (xs: Float64Array[]): Float64Array[] => { const of = helped() + 1, out: Float64Array[] = []; for (let i = 1; i < of; i += 1) ask(i, { xs: xs.filter((_, k) => k % of === i) }); xs.forEach((x, k) => { if (k % of === 0) out[k] = measure(made(x)).v; }); for (let i = 1; i < of; i += 1) (answerOf(i) as Float64Array[]).forEach((v, q) => { out[q * of + i] = v; }); return out; };
const worth = (v: ArrayLike<number>, x: Float64Array): number => { let s = 0; for (let i = 0; i < v.length; i += 1) if (v[i] > 0) s += (v[i] * v[i]) / 2; for (const q of x) s += (job.price * q * q) / 2; return s; };

function begin(): void {
  exactSea(); job = JSON.parse(readFileSync(process.env.QUICKJOB!, 'utf8')); const l = readFileSync(job.file, 'utf8').trim().split('\n').map((q) => JSON.parse(q) as Any).filter((q) => q.spec), one = l[job.line ?? l.length - 1]; ride = rideOf(one.spec); wall = wallOf(one); watchFor(3); job.price ??= 0.02; job.small ??= 0.04;
  if (ride.plan.every > 0.017) throw new Error('a ride with one number a tick is asked for');
  // Another ride to begin with: numbers put to something else for a while (s from the highest nose, by a line of `ease` s on either side), `add` on top of the ride's own; the plan's own feedback under the feet (`catch`) and the shoulders' brake (`damp`).
  if (job.catch !== undefined || job.damp !== undefined) ride = { ...ride, plan: { ...ride.plan, ...(job.catch === undefined ? {} : { catch: job.catch }), ...(job.damp === undefined ? {} : { damp: job.damp }) } };
  if (job.start) { const s = { ...ride.start } as Any; for (const [k, d] of Object.entries(job.start as Record<string, number>)) s[k] = r(s[k] + d, 6); ride = { ...ride, start: s }; }
  top = job.top ?? snapOf(answered(ride, wall, undefined, { soft: true, stay: 1 }).rows, undefined, { ...SNAP, bySeen: true })!.t; C = Math.round((job.till - job.from) / job.every) + 1; knots = Object.entries(job.size as Record<string, number>).map(([part, size], i) => ({ part: part as Part, size, o: i * C })); N = knots.length * C;
  const plan = { ...ride.plan } as Any; for (const [p, s] of Object.entries((job.shift ?? {}) as Record<string, number>)) { const l = plan[p] as number[], n = Math.round(s / STEP), k0 = Math.round((top + job.from - ride.plan.from) / STEP) + 1; plan[p] = l.map((v, j) => (j < k0 ? v : l[clamp(j - n, k0, l.length - 1)])); } ride = { ...ride, plan };
  for (const e of (job.set ?? []) as { part: Part; from: number; till: number; to?: number; add?: number; ease?: number }[]) { const ease = e.ease ?? 0.03, l = ride.plan[e.part] ?? ride.plan.legs!.map(() => 0), [lo, hi] = LIMITS[e.part]; ride = { ...ride, plan: { ...ride.plan, [e.part]: l.map((v, j) => { const t = ride.plan.from + j * STEP - top, f = clamp(Math.min((t - e.from) / ease, (e.till - t) / ease) + 0.5, 0, 1); return r(clamp(e.add === undefined ? v + f * ((e.to ?? v) - v) : v + f * e.add, lo, hi), 6); }) } }; }
  for (const { part } of knots) if (!ride.plan[part]) ride = { ...ride, plan: { ...ride.plan, [part]: ride.plan.legs!.map(() => 0) } };
  mixes = []; for (const m of (job.mix ?? []) as { file: string; line?: number; at: number[]; parts?: Part[] }[]) {
    const q = readFileSync(m.file, 'utf8').trim().split('\n').map((z) => JSON.parse(z) as Any).filter((z) => z.spec), other = rideOf(q[m.line ?? q.length - 1].spec).plan as Any, own = ride.plan as Any, { at } = m;
    for (const part of m.parts ?? (Object.keys(other).filter((k) => Array.isArray(other[k])) as Part[])) { own[part] ??= own.legs.map(() => 0); for (let k = 0; k < at.length; k += 1) mixes.push({ part, o: N + mixes.length, by: Float64Array.from(own[part] as number[], (v, j) => { const t = ride.plan.from + j * STEP - top, before = k ? clamp((t - at[k - 1]) / (at[k] - at[k - 1]), 0, 1) : t < job.from ? 0 : 1, after = k + 1 < at.length ? clamp((at[k + 1] - t) / (at[k + 1] - at[k]), 0, 1) : 1; return (((other[part] as number[])[j] ?? v) - v) * Math.min(before, after); }) }); }
  } N += mixes.length;
  const from = Math.round(ride.plan.from / STEP); first = from + 3 * Math.floor((Math.round((top + job.from - job.every) / STEP) - from) / 3);
  if (job.table) { const q = JSON.parse(readFileSync(job.table, 'utf8')); T = { ...q, S: Float64Array.from(q.S), K: Float64Array.from(q.K), n: q.n ?? 37 } as Answers; T.S = pathOf(ride, wall, T as unknown as Rules); } keptAt(ride, wall, first, 3, T);
}
/** What was found is the ride from now on, as it was really sent; every process has to hear of it. */
function settle(o: Ride, S?: Float64Array): void { ride = o; if (T) T = { ...T, S: S ?? pathOf(ride, wall, T as unknown as Rules) }; keptAt(ride, wall, first, 3, T); }
/** The least of the squares with the numbers that are measured to be past what is asked for, or that the step would bring there: solved again until it is the same ones. */
function step(J: Float64Array[], v: Float64Array, x: Float64Array, hold: number, dir: Float64Array): Float64Array {
  let y = new Float64Array(N), on: boolean[] = Array.from(v, (q) => q > 0), free = new Uint8Array(N).fill(1);
  for (let pass = 0; pass < 6; pass += 1) {
    const H = new Float64Array(N * N), b = new Float64Array(N); on.forEach((q, m) => { if (!q) return; for (let i = 0; i < N; i += 1) { const a = J[i][m]; if (!a || !free[i]) continue; b[i] -= a * v[m]; for (let j = 0; j <= i; j += 1) if (free[j]) H[i * N + j] += a * J[j][m]; } });
    let mid = 0; for (let i = 0; i < N; i += 1) mid += H[i * N + i] / N; for (let i = 0; i < N; i += 1) { H[i * N + i] += job.price + hold * mid + 1e-9; b[i] -= free[i] ? job.price * x[i] : 0; }
    for (let i = 0; i < N; i += 1) for (let j = 0; j <= i; j += 1) { let s = H[i * N + j]; for (let k = 0; k < j; k += 1) s -= H[i * N + k] * H[j * N + k]; H[i * N + j] = i === j ? Math.sqrt(Math.max(1e-12, s)) : s / H[j * N + j]; }
    for (let i = 0; i < N; i += 1) { let s = b[i]; for (let k = 0; k < i; k += 1) s -= H[i * N + k] * y[k]; y[i] = s / H[i * N + i]; } for (let i = N - 1; i >= 0; i -= 1) { let s = y[i]; for (let k = i + 1; k < N; k += 1) s -= H[k * N + i] * y[k]; y[i] = s / H[i * N + i]; }
    // A number that stands at its limit moves only away from it.
    const stuck = new Uint8Array(N).fill(1); for (let i = 0; i < N; i += 1) if (!free[i] || (dir[i] && Math.sign(y[i]) === -dir[i])) { stuck[i] = 0; y[i] = 0; }
    const next = Array.from(v, (q, m) => { let s = q; for (let i = 0; i < N; i += 1) s += J[i][m] * y[i]; return s > 0 || (q > 0 && s > -1); }), same = next.every((q, m) => q === on[m]) && stuck.every((q, i) => q === free[i]); on = next; free = stuck; if (same) break;
  }
  return y;
}
function run(): void {
  const OUT = process.env.OUT!, began = process.cpuUsage().user, minutes = (): number => (process.cpuUsage().user - began) / 6e7, say = (x: string): void => console.log(x); if (process.env.CREW) callHelpers(process.env.CREW, Number(process.env.CREWS)); begin();
  say(`${N} numbers from ${job.from} to ${job.till} s round the highest nose at ${top} s, ${helped() + 1} processes, kept to ${r(first * STEP, 2)} s`);
  const x = new Float64Array(N); let v = all([x])[0], now = worth(v, x), small = job.small as number, idle = 0, moved = 0; const tell = (round: number, how: string, o = ride): void => {
    const g = measure(o), l = lines(g.rows.map((q) => ({ t: q.t, nose: seen(q), high: q.high }))), full = answered(o, wall, undefined, { soft: true, stay: 2.2 }), s = snapOf(full.rows.filter((q) => full.fell === undefined || q.t < full.fell - 1e-6), full.fell, { ...SNAP, bySeen: true });
    appendFileSync(OUT, `${JSON.stringify({ round, cost: r(now, 2), lines: { nose: r(l.nose, 1), high: r(l.high), to45: r(l.to45, 3), from30: r(l.from30, 3), quick: r(l.quick, 1) }, snap: s, minutes: r(minutes(), 1), spec: specOf(o, wall) })}\n`);
    say(`${r(minutes(), 1)} min, round ${round}${how}: cost ${r(now, 1)}; nose ${r(l.nose, 1)} at ${r(l.high)}, 45 below after ${r(l.to45, 3)}, 30 to -30 in ${r(l.from30, 3)}, quarter second ${r(l.quick, 1)} from ${r(l.since, 2)} s on; ${full.fell === undefined ? '' : `falls ${r(full.fell - l.t)} (${full.why}), `}${told(s)} | ${(s?.row ?? []).slice(0, 11).join(' ')} | by ${Array.from(v.slice(0, 5), (q) => r(Math.max(0, q), 1)).join(' ')}, balance ${r(worth(v.slice(5), new Float64Array(0)), 1)}, moved ${r(moved)}`);
  }; tell(0, '');
  /** The ride with these numbers as it was really sent. */
  const sentOf = (z: Float64Array): Ride => { const o = made(z); return T ? { ...asRidden(o, T, padded(answered(o, wall, T, { soft: true, stay: 1.2 }).numbers!, o, T)), hands: o.hands } : o; }, take = (z: Float64Array): void => { moved = Math.hypot(moved, Math.hypot(...z) / Math.sqrt(N)); settle(sentOf(z)); for (let i = 1; i <= helped(); i += 1) ask(i, { ride, S: T?.S }); for (let i = 1; i <= helped(); i += 1) answerOf(i); v = all([x])[0]; now = worth(v, x); };
  if (job.tries) {
    let rode = 0, shown = 0; for (let go = 0; minutes() < (job.minutes ?? 10) && now > 0.05 && go < (job.goes ?? 99); go += 1) {
      let quiet = 0, least = now, kept: Float64Array[] = [], was = now; const b = spread(N, (xs) => { kept = all(xs); return kept.map((q, i) => worth(q, xs[i])); }, { sigma: (job.sigma ?? 0.3) * (job.again ?? 0.7) ** go, seed: (job.seed ?? 1) + 100 * go, tries: job.tries, over: () => minutes() >= (job.minutes ?? 10) || quiet > (job.quiet ?? 25),
        better: (f, round, _n, sigma, costs) => { rode += round ? job.tries : 1; quiet = f.cost < 0.99 * least ? 0 : quiet + 1; if (f.cost < least) { least = f.cost; if (f.cost < 0.97 * was && minutes() - shown > 0.3) { was = f.cost; shown = minutes(); const v0 = v, n0 = now; v = measure(made(f.x)).v; now = f.cost; tell(round, `, go ${go}, ${rode} rides, spread ${sigma.toFixed(3)}, this round ${costs[0].toFixed(0)} to ${costs[costs.length >> 1].toFixed(0)}`, sentOf(f.x)); v = v0; now = n0; } } } });
      if (b.cost < now) { take(b.x); tell(-1, `, go ${go} over, ${rode} rides`); } else say(`${r(minutes(), 1)} min, go ${go} brought nothing, ${rode} rides`);
    }
    say(`${r(minutes(), 1)} min`); return;
  }
  for (let round = 1; round <= (job.rounds ?? 40) && minutes() < (job.minutes ?? 10); round += 1) {
    // Which way there is room at each knot: measured that way, and a number at its limit steps only that way.
    const o = made(x), dir = new Float64Array(N), signs = new Float64Array(N); for (const { part, o: o0, size } of knots) { const [lo, hi] = LIMITS[part], l = o.plan[part]!; for (let k = 0; k < C; k += 1) { const j = clamp(Math.round((top + job.from + k * job.every - ride.plan.from) / STEP), 0, l.length - 1), q = l[j], e = 0.5 * small * size; dir[o0 + k] = q >= hi - e ? -1 : q <= lo + e ? 1 : 0; signs[o0 + k] = dir[o0 + k] || (round % 2 ? 1 : -1); } }
    const got = all(Array.from({ length: N }, (_, i) => { const y = x.slice(); y[i] += signs[i] * small; return y; })), J = got.map((q, i) => { const d = new Float64Array(v.length); for (let m = 0; m < d.length; m += 1) { const e = (q[m] - v[m]) / (signs[i] * small); d[m] = Number.isFinite(e) ? clamp(e, -400, 400) : 0; } return d; });
    const holds = (job.holds ?? [30, 10, 3, 1, 0.3, 0.1, 0.03, 0.01]) as number[], steps = holds.flatMap((h) => { const y = step(J, v, x, h, dir); return [1, 0.5].map((f) => { const z = x.slice(); for (let i = 0; i < N; i += 1) z[i] += f * y[i]; return z; }); }), rode = all(steps), costs = rode.map((q, i) => worth(q, steps[i])); let to = -1; costs.forEach((c, i) => { if (c < (to < 0 ? now : costs[to]) - 1e-6) to = i; });
    // One of the measuring rides may be better by itself.
    if (to < 0) { idle += 1; small *= 0.5; say(`${r(minutes(), 1)} min, round ${round}: no step is better (${r(Math.min(...costs), 1)} against ${r(now, 1)}), measured half as wide from now on`); if (idle > (job.idle ?? 3)) break; continue; }
    const gain = now - costs[to]; take(steps[to]); tell(round, `, held back by ${holds[to >> 1]}${to % 2 ? ', half' : ''}`); if (gain < 0.01 * now) idle += 1; else idle = 0; if (idle > (job.idle ?? 3) || now < 0.05) break;
  }
  say(`${r(minutes(), 1)} min`);
}
if (/quicker\w*\.mjs$/.test(process.argv[1] ?? '')) { if (process.env.HELPER) { begin(); help(process.env.CREW!, Number(process.env.HELPER), (q: Any) => { if (q.ride) { settle(q.ride, q.S); return true; } return (q.xs as Float64Array[]).map((x) => measure(made(x)).v); }); } else run(); }
