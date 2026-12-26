/**
 * One law for many meetings of surfer and wave (order 24, steps B and C). The law is a ride's numbers and its table: on every tick what is off against the ride's own way (`S`), times the table's rows (`K`), added to the numbers. It is
 * ridden from other starts, with the crest and the white elsewhere and on other recordings of the same wave, and made better for all of them at once.
 *
 * `widened` (answers.ts) moves the numbers by what the ride's own rules say of every meeting. Here every meeting has rules of its own, measured along the way it really goes with the law, and it is known which numbers stand at their limit
 * there and so answer nothing. From these one common change of the numbers is worked out (Gauss-Newton: what it does to everything that is watched in every meeting, through the law), tried in shares, and kept when all meetings together cost less.
 * A meeting that falls counts up to its fall, and for every tick it lost.
 *   env ADDRESS=<file> (WAVEGZ=<file.wave.gz> | SEA=<kept piece> KEEPWAVE SWELL SEED) [WAVEGZ0=<another recording of the wave>] TOGETHERJOB=<json> OUT=<jsonl> [HELPERS=<so many more processes>] node dist/wall-turn/together.mjs
 * TOGETHERJOB: `{ file, line, table (a kept table; none: measured first), hold (the answers' price), stay (watched so long after the highest nose, s), spread: { speed (share), way (deg), white, crest (m) }: what counts as 1, shares: [one after the
 * other], corners: 4 | 8, crest: true (the crest nearer and farther too), waters: [shares of the way to WAVEGZ0's recording], rounds (for each share), care, room: { fine, unit, weight }, start: true (the start may move), starts (a file),
 * count: [shares], anew (a new table is tried every so many rounds, none: 3, and when a round brings little; false: never), minutes }`.
 */
import { fork } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { valueAt, type Part } from '../../../../src/dev/bodyPlan';
import { CARE, LIMITS, LOT, START, W, WATCH, Z, another, answered, asRidden, comesOf, moved, off, over, rulesOf, solveFor, type Answers, type Care, type Rules, type Told } from './answers';
import { exactSea } from './exactSea';
import { EASIER, STEP, clamp, highOf, judge, r, recorded, rideOf, specOf, wallOf, type Any, type Recorded, type Ride, type Wall } from './wholeRide';

const Y = WATCH.length, C0 = 40, LOST = 3, E = process.env;
/** A law: the numbers (`ride.plan`, not cut off at the limits), and what answers what is off. */
export interface Law { ride: Ride; T: Answers }
/** One meeting: what is off when the table begins (shares of the spread), and how far the water is on the way to the other recording. */
export interface Meeting { name: string; z: [number, number, number, number]; water: number; weight?: number }
export interface Spread { speed: number; way: number; white: number; crest: number }
export interface Room { fine: number; unit: number; weight: number }

/** The wall of a meeting. */
export function wallAt(w: Wall, m: Meeting): Wall { if (!m.water) return w; const o = w as Recorded; if (!recorded(w)) throw new Error('other waters are for a recorded wave'); return { first: { moment: o.moment, high: o.high! }, from: o.moment, share: 1 - m.water, high: o.high! }; }
export const atOf = (m: Meeting, s: Spread, tick: number): Told['at'] => (m.z.every((x) => x === 0) ? undefined : { tick, change: (run) => another(run, { speed: s.speed * m.z[0], way: s.way * m.z[1], white: s.white * m.z[2], crest: s.crest * m.z[3] }) });

/** What a meeting costs: everything watched that is over what is fine until the surfer falls or `stay` s after his highest nose, and `LOST` for every tick he doesn't last. */
export function costOf(g: { rows: Any[]; seen: Float64Array; fell?: number }, care: Care, stay: number): { cost: number; danger: number; top: number; end: number } {
  const { rows, seen } = g, down = g.fell === undefined ? rows.length : Math.min(rows.length, rows.findIndex((q) => q.t >= g.fell! - 1e-6) + 1 || rows.length); let top = 0, most = -90; for (let k = 0; k < down; k += 1) { const q = rows[k]; if (q.high <= 1.05 && q.high > 0.2 && q.pitch > most) { most = q.pitch; top = k; } }
  const want = top + Math.round(stay / STEP), end = Math.min(down, want); let cost = LOST * Math.max(0, want - end), danger = 0; if (most === -90) cost += LOST * 200;
  for (let k = 0; k < end; k += 1) { if (k > top - 45) danger = Math.max(danger, seen[k * Y]); for (const t of care.terms) { const x = over(t, seen[k * Y + WATCH.indexOf(t.of)], k, top); if (x > 0) cost += Math.min(18, (x * x) / 2); } }
  return { cost, danger, top, end };
}
const plus = (l: number[], ms: Meeting[]): number => l.reduce((a, c, i) => a + (ms[i].weight ?? 1) * C0 * Math.log(1 + c / C0), 0);

interface Setting { care: Care; stay: number; spread: Spread; room?: Room; w: Wall }
/** Rides one meeting with the law. */
export function meet(law: Law, m: Meeting, q: Setting, whole = false): { cost: number; danger: number; out: Any; numbers?: Partial<Record<Part, number[]>> } {
  const g = answered(law.ride, wallAt(q.w, m), law.T, { at: atOf(m, q.spread, law.T.from), soft: true, stay: whole ? 9 : q.stay }), c = costOf(g, q.care, q.stay), down = g.fell === undefined ? g.rows : g.rows.filter((o) => o.t < g.fell! - 1e-6);
  let cost = c.cost; if (q.room) cost += roomCost(law, g, q.room, Math.max(1, c.end - law.T.from));
  return { cost, danger: c.danger, out: judge({ rows: down as Any, fell: g.fell, why: g.why }, EASIER), ...(whole ? { numbers: g.numbers } : {}) };
}
/** How near to its limits what the body was sent lies (1: at one, 0: in the middle), what the law asks beyond them not counted; the legs may be straight or fully bent. */
const share = (p: Part, x: number): number => { const [lo, hi] = LIMITS[p]; return (2 * (x - lo)) / (hi - lo) - 1; };
function roomCost(law: Law, g: { numbers?: Partial<Record<Part, number[]>> }, room: Room, ticks: number): number {
  let c = 0; for (const p of law.T.parts) { if (p === 'legs') continue; const l = g.numbers![p]!; for (let k = 1; k < Math.min(l.length, ticks); k += 1) { const x = (Math.abs(share(p, l[k])) - room.fine) / room.unit; if (x > 0) c += (room.weight * x * x) / 2; } } return c;
}

/** The share of the last half second before the highest nose in which each number stands at one of its limits, and all together. */
export function atLimits(law: Law, g: { numbers?: Partial<Record<Part, number[]>>; rows: Any[]; seen: Float64Array; fell?: number }, care: Care, stay: number): Record<string, number> {
  const { top } = costOf(g, care, stay), last = top + 1 - law.T.from, out: Record<string, number> = {}; let all = 0; for (const p of law.T.parts) { const [lo, hi] = LIMITS[p], l = g.numbers![p]!; let n = 0, m = 0; for (let k = Math.max(1, last - 30); k < Math.min(l.length, last); k += 1) { m += 1; if (l[k] <= lo + 1e-6 || l[k] >= hi - 1e-6) n += 1; } out[p] = r(m ? n / m : 0); all += out[p] / law.T.parts.length; } out.all = r(all); return out;
}

/** What one meeting says of a common change of the numbers (and of the start): the square of its slopes and the slopes themselves, `N` numbers. */
export interface Says { H: Float64Array; b: Float64Array; cost: number }
/** The rules of a meeting along the way it goes with the law, and from them what it says. `D0`: what the start's own numbers do where the table begins (Z x 4), if the start may move; `given`: its rules along that way, if they are known. */
export function says(law: Law, m: Meeting, q: Setting, D0?: Float64Array, given?: Rules): Says {
  const { ride, T } = law, w = wallAt(q.w, m), at = atOf(m, q.spread, T.from), g = answered(ride, w, T, { at, soft: true, stay: 9 }), c = costOf(g, q.care, q.stay), own = asRidden(ride, T, g.numbers!), R = given ?? rulesOf(own, w, { quick: true, thin: true, enter: at ? { tick: T.from, change: at.change } : undefined }).rules;
  const { hold, parts } = T, M = parts.length, J = Math.min(T.ticks / hold, R.A.length), more = D0 ? START.length : 0, N = more + J * M, H = new Float64Array(N * N), b = new Float64Array(N), weight = (m.weight ?? 1) / (1 + c.cost / C0), end = c.end - T.from, top = c.top - T.from + 1;
  let D = new Float64Array(Z * N); if (D0) for (let i = 0; i < Z; i += 1) for (let l = 0; l < more; l += 1) D[i * N + l] = D0[i * more + l];
  const dx = new Float64Array(Z), row = new Float64Array(N), add = (n: number, x: number, f: number): void => { for (let i = 0; i < n; i += 1) { const v = row[i]; if (!v) continue; b[i] -= f * x * v; const o = i * N; for (let l = 0; l <= i; l += 1) H[o + l] += f * v * row[l]; } };
  for (let j = 0; j < J && j * hold < end; j += 1) {
    const n = more + (j + 1) * M, K = T.K.subarray(j * M * T.n, (j + 1) * M * T.n), U = new Float64Array(M * N), free = new Float64Array(M), asked = new Float64Array(M);
    // What the law asks here, tick by tick, and how much of the stretch each number is free to answer.
    for (let k = j * hold; k < (j + 1) * hold; k += 1) { off(R.S.subarray(k * W, (k + 1) * W), T.S, k * W, dx); parts.forEach((p, i) => { let y = 0; for (let l = 0; l < Z; l += 1) y += K[i * T.n + l] * dx[l]; const to = (valueAt(ride.plan[p], ride.plan, (T.from + k + 1) * STEP) ?? 0) + y * LOT[p], [lo, hi] = LIMITS[p]; asked[i] += to / hold; if (to > lo && to < hi) free[i] += 1 / hold; }); }
    for (let i = 0; i < M; i += 1) { for (let a = 0; a < Z; a += 1) { const k = K[i * T.n + a]; if (k) for (let l = 0; l < n - M; l += 1) U[i * N + l] += k * D[a * N + l]; } U[i * N + more + j * M + i] += 1; }
    if (q.room) parts.forEach((p, i) => { if (p === 'legs') return; const s = share(p, asked[i]), x = Math.min(2, (Math.abs(s) - q.room!.fine) / q.room!.unit); if (x <= 0) return; const f = (Math.sign(s) * 2 * LOT[p]) / (LIMITS[p][1] - LIMITS[p][0]) / q.room!.unit; for (let l = 0; l < n; l += 1) row[l] = f * U[i * N + l]; add(n, x, weight * q.room!.weight * hold); });
    for (let i = 0; i < M; i += 1) if (free[i] < 1) for (let l = 0; l < n; l += 1) U[i * N + l] *= free[i];
    for (let k = 0; k < hold; k += 1) for (const t of q.care.terms) {
      const tick = j * hold + k + 1; if (tick > end) continue; const i = WATCH.indexOf(t.of), x = over(t, R.seen[tick * Y + i], tick, top); if (x <= 0) continue; const s = (t.sign ?? 1) / t.unit, l0 = k * Y + i; row.fill(0, 0, n);
      for (let a = 0; a < Z; a += 1) { const v = s * R.C[j][l0 * Z + a]; if (v) for (let l = 0; l < n - M; l += 1) row[l] += v * D[a * N + l]; } for (let a = 0; a < M; a += 1) { const v = s * R.E[j][l0 * M + a]; if (v) for (let l = 0; l < n; l += 1) row[l] += v * U[a * N + l]; } add(n, Math.min(6, x), weight);
    }
    const next = new Float64Array(Z * N), A = R.A[j], B = R.B[j]; for (let i = 0; i < Z; i += 1) { for (let a = 0; a < Z; a += 1) { const v = A[i * Z + a]; if (v) for (let l = 0; l < n - M; l += 1) next[i * N + l] += v * D[a * N + l]; } for (let a = 0; a < M; a += 1) { const v = B[i * M + a]; if (v) for (let l = 0; l < n; l += 1) next[i * N + l] += v * U[a * N + l]; } } D = next;
  }
  return { H, b, cost: c.cost };
}
/** The least of the added cost: `price` for a change of 1 of a number, and as much for a jump from one stretch to the next. */
export function common(list: Says[], N: number, M: number, more: number, price: number, start: number): Float64Array {
  const H = new Float64Array(N * N), b = new Float64Array(N); for (const s of list) { for (let i = 0; i < H.length; i += 1) H[i] += s.H[i]; for (let i = 0; i < N; i += 1) b[i] += s.b[i]; }
  for (let i = 0; i < N; i += 1) { H[i * N + i] += i < more ? start : price; if (i >= more + M) { H[i * N + i] += price; H[(i - M) * N + i - M] += price; H[i * N + i - M] -= price; } }
  // Cholesky, the lower half.
  for (let i = 0; i < N; i += 1) for (let j = 0; j <= i; j += 1) { let v = H[i * N + j]; const a = i * N, c = j * N; for (let k = 0; k < j; k += 1) v -= H[a + k] * H[c + k]; if (i === j) H[a + i] = Math.sqrt(Math.max(1e-9, v)); else H[a + j] = v / H[c + j]; }
  for (let i = 0; i < N; i += 1) { let v = b[i]; for (let k = 0; k < i; k += 1) v -= H[i * N + k] * b[k]; b[i] = v / H[i * N + i]; } for (let i = N - 1; i >= 0; i -= 1) { let v = b[i]; for (let k = i + 1; k < N; k += 1) v -= H[k * N + i] * b[k]; b[i] = v / H[i * N + i]; } return b;
}
/** The law with a share of the change. The numbers may lie beyond the limits: what the body is sent is cut off after the table's part has been added. */
export function changed(law: Law, d: Float64Array, f: number, more: number): Law {
  const { ride, T } = law, M = T.parts.length, plan = { ...ride.plan }, first = Math.round(ride.plan.from / STEP); T.parts.forEach((p, i) => { const l = [...ride.plan[p]!], lot = LOT[p], [lo, hi] = LIMITS[p], room = 0.6 * (hi - lo); for (let k = 1; k < l.length; k += 1) { const j = Math.floor((first + k - T.from - 1) / T.hold), n = more + j * M + i; if (j >= 0 && n < d.length) l[k] = clamp(l[k] + f * d[n] * lot, lo - room, hi + room); } plan[p] = l; });
  return { ride: { ...(more ? moved(ride, Array.from(d.subarray(0, more), (x) => clamp(x, -3, 3)), f) : ride), plan }, T };
}

/** A table as `tables.ts` keeps it. */
export const tableFrom = (file: string): Answers => { const T = JSON.parse(readFileSync(file, 'utf8')) as Any; return { ...T, S: Float64Array.from(T.S), K: Float64Array.from(T.K), n: T.n ?? 37, A: [], B: [], C: [], E: [], P: [], seen: new Float64Array(0), numbers: new Float64Array(0) } as Answers; };

type Ask = { id: number; kind: 'says'; law: Law; m: Meeting; q: Setting; D0?: Float64Array } | { id: number; kind: 'meet'; law: Law; m: Meeting; q: Setting };
const slim = (law: Law): Law => ({ ride: law.ride, T: { from: law.T.from, ticks: law.T.ticks, hold: law.T.hold, parts: law.T.parts, n: law.T.n, high: law.T.high, S: law.T.S, K: law.T.K } as Any });
const does = (a: Ask): unknown => (a.kind === 'says' ? says(a.law, a.m, a.q, a.D0) : meet(a.law, a.m, a.q));
if (E.HELPER) { exactSea(); process.on('message', (a: Ask) => { process.send!({ id: a.id, out: does(a) }); }); process.on('disconnect', () => process.exit(0)); }
else if (E.TOGETHERJOB && !E.TO) void main();

/** What TOGETHERJOB asks for (`keepTogether.ts` keeps the wave first: TO, BASE, TABLE). */
export async function main(): Promise<void> {
  const job = JSON.parse(readFileSync(E.TOGETHERJOB!, 'utf8')) as Any, OUT = E.OUT!, began = Date.now(), minutes = (): number => r((Date.now() - began) / 60000, 1), write = (x: Any): void => appendFileSync(OUT, `${JSON.stringify(x)}\n`), say = (t: string): void => console.log(t); writeFileSync(OUT, `${JSON.stringify({ job })}\n`);
  const lines = readFileSync(E.BASE ?? job.file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = job.line === 'last' ? lines[lines.length - 1] : lines[job.line ?? 0], w = wallOf(line), care: Care = { ...CARE, ...job.care }, hold = (job.hold ?? 30) as number; exactSea();
  const helpers = Array.from({ length: Number(E.HELPERS ?? 0) }, () => fork(process.argv[1], [], { env: { ...E, HELPER: '1' }, serialization: 'advanced', stdio: ['ignore', 'ignore', 'inherit', 'ipc'] })), waiting = new Map<number, (x: Any) => void>(); let ids = 0; for (const h of helpers) h.on('message', (x: Any) => { waiting.get(x.id)!(x.out); waiting.delete(x.id); });
  /** Does all of `asks`, some here and some in the helpers. */
  const all = async (asks: Omit<Ask, 'id'>[]): Promise<Any[]> => {
    const out: Any[] = [], list = asks.map((a, i) => ({ a, i })); const work = async (h?: (typeof helpers)[number]): Promise<void> => { for (let x = list.shift(); x; x = list.shift()) { const { a, i } = x; if (h) { const id = (ids += 1); out[i] = await new Promise((done) => { waiting.set(id, done); h.send({ ...a, law: slim(a.law), id } as Any); }); } else { out[i] = does(a as Ask); await new Promise((done) => setImmediate(done)); } } };
    await Promise.all([...helpers.map((h) => work(h)), work()]); return out;
  };
  const spread: Spread = { speed: 0.05, way: 5, white: 0.3, crest: 0.3, ...job.spread }, q: Setting = { care, stay: job.stay ?? 2.3, spread, room: job.room, w }, startsFile = E.STARTSFILE ?? job.starts, starts = startsFile ? ((JSON.parse(readFileSync(startsFile, 'utf8')) as Any).starts as number[][]) : [];
  let law: Law; { const ride = rideOf(line.spec); if (E.TABLE ?? job.table) law = { ride, T: tableFrom(E.TABLE ?? job.table) }; else { const { rules } = rulesOf(ride, w, { thin: true }); law = { ride, T: solveFor(rules, hold) }; } say(`${minutes()} min: the law stands`); }
  const own: Meeting = { name: 'itself', z: [0, 0, 0, 0], water: 0, weight: job.itself ?? 2 }, corners = job.corners === 4 ? [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]] : [1, -1].flatMap((a) => [1, -1].flatMap((b) => [1, -1].map((c) => [a, b, c])));
  const meetings = (f: number): Meeting[] => [own, ...(f ? corners.map(([a, b, c]): Meeting => ({ name: [a, b, c].map((x) => (x > 0 ? '+' : '-')).join(''), z: [f * a, f * b, f * c, 0], water: 0 })) : []), ...(job.crest && f ? [1, -1].map((c): Meeting => ({ name: `crest${c > 0 ? '+' : '-'}`, z: [0, 0, 0, f * c], water: 0 })) : []), ...((job.waters ?? []) as number[]).map((x): Meeting => ({ name: `water ${x}`, z: [0, 0, 0, 0], water: x }))];
  /** LINE.md, "Several versions of one meeting": the ride's own wave, the other recording, the crest 0.15 m and the white 0.2 m nearer and farther; and the 30 starts. */
  const six: Meeting[] = [own, ...(E.WAVEGZ0 ? [{ name: 'the other recording', z: [0, 0, 0, 0], water: 1 } as Meeting] : []), ...[1, -1].map((c): Meeting => ({ name: `crest ${0.15 * c}`, z: [0, 0, 0, (0.15 * c) / spread.crest], water: 0 })), ...[1, -1].map((c): Meeting => ({ name: `white ${0.2 * c}`, z: [0, 0, (0.2 * c) / spread.white, 0], water: 0 }))];
  const count = async (note: string): Promise<void> => {
    const v = (await all(six.map((m) => ({ kind: 'meet' as const, law, m, q })))).map((x) => x.out), door: Any[] = []; for (const f of (job.count ?? [0.1, 0.33]) as number[]) { if (!starts.length) break; const l = (await all(starts.map((z) => ({ kind: 'meet' as const, law, m: { name: '', z: [f * z[0], f * z[1], f * z[2], 0] as Meeting['z'], water: 0 }, q })))).map((x) => x.out); door.push({ share: f, whole: l.filter((a) => a.whole).length, up: l.filter((a) => a.alive >= 2).length, came: l.filter((a) => a.nose >= 45).length, noses: l.map((a) => a.nose), alive: l.map((a) => a.alive) }); }
    const g0 = answered(law.ride, w, law.T, { soft: true, stay: 9 }), limits = atLimits(law, g0, care, q.stay); write({ note, limits, start: law.ride.start, versions: six.map((m, i) => ({ name: m.name, whole: v[i].whole, nose: v[i].nose, alive: v[i].alive })), door, out: v[0], at: w, high: highOf(w), spec: specOf(law.ride, w), minutes: minutes() }); writeFileSync(OUT.replace('.jsonl', '.table.json'), JSON.stringify({ from: law.T.from, ticks: law.T.ticks, hold: law.T.hold, parts: law.T.parts, n: law.T.n, high: law.T.high, price: hold, S: Array.from(law.T.S, (x) => Number(x.toPrecision(10))), K: Array.from(law.T.K, (x) => Number(x.toPrecision(7))) }));
    say(`${minutes()} min, ${note}: start ${JSON.stringify(law.ride.start)}, at a limit ${JSON.stringify(limits)}; ${v.filter((a) => a.whole).length} of ${six.length} versions whole (${six.map((m, i) => `${m.name}: ${v[i].whole ? 'whole' : `up ${v[i].alive}`}, nose ${v[i].nose}`).join('; ')})${door.map((d) => `; ${d.share} of the spread: ${d.whole} of ${starts.length} whole, ${d.up} up 2 s, ${d.came} over 45`).join('')}`);
  };
  if (job.count?.length !== 0) await count('as it was');
  /** The rules along the law's own way, where they have just been measured for a new table. */
  let known: Rules | undefined;
  for (const f of job.shares as number[]) {
    let stale = 0; for (let k = 0; k < (job.rounds ?? 6) && stale < 2 && minutes() < (job.minutes ?? 120); k += 1) {
      const ms = meetings(f), M = law.T.parts.length, more = job.start ? START.length : 0, D0 = more ? comesOf(law.ride, w, { ...law.T } as Rules) : undefined, before = await all(ms.map((m) => ({ kind: 'meet' as const, law, m, q }))), was = plus(before.map((x) => x.cost), ms), there = known, list = (await all((there ? ms.slice(1) : ms).map((m) => ({ kind: 'says' as const, law, m, q, D0 })))) as Says[]; if (there) list.unshift(says(law, ms[0], q, D0, there)); const N = list[0].b.length;
      let best = { law, cost: was, share: 0, price: 0, list: before };
      for (const price of (job.prices ?? [2, 20, 200]) as number[]) { const d = common(list, N, M, more, price, job.start === true ? 1 : Number(job.start ?? 1)); for (const s of [1, 0.6, 0.35, 0.2, 0.1, 0.05]) { const to = changed(law, d, s, more), got = await all(ms.map((m) => ({ kind: 'meet' as const, law: to, m, q }))), c = plus(got.map((x) => x.cost), ms); if (c < best.cost) best = { law: to, cost: c, share: s, price, list: got }; } if (best.share >= 0.6 && best.cost < 0.8 * was) break; }
      // The answers made anew along the way the ride itself goes now; the numbers are what the law asked there. They are kept if the meetings cost less with them.
      const told = (l: Any[]): string => ms.map((m, i) => `${m.name} ${r(l[i].cost, 0)}${l[i].out.whole ? '*' : ''}`).join(', ');
      say(`   ${minutes()} min, ${f} of the spread: ${best.share} of the change at price ${best.price}: ${r(was, 0)} -> ${r(best.cost, 0)} (${told(before)} -> ${told(best.list)}); itself nose ${best.list[0].out.nose} at ${best.list[0].out.high}, up ${best.list[0].out.alive}, danger ${r(best.list[0].danger)}; start ${START.map(([k]) => r(best.law.ride.start[k])).join(' ')}`);
      if (best.law !== law) known = undefined; law = best.law; stale = best.cost > 0.985 * was ? stale + 1 : 0; if (!best.share) stale = 2;
      if (job.anew !== false && (stale > 0 || k % (job.anew ?? 3) === (job.anew ?? 3) - 1)) {
        const g = answered(law.ride, w, law.T, { soft: true, stay: 9 }), ridden = asRidden(law.ride, law.T, g.numbers!), { rules } = rulesOf(ridden, w, { thin: true }), asked = askedOf(law, rules), list2: { T: Answers; name: string }[] = [{ T: solveFor(rules, hold), name: `${hold}` }, { T: solveFor(rules, hold / 3), name: `${r(hold / 3, 0)}` }, { T: solveFor(rules, hold, care), name: `${hold} with care` }];
        for (const { T, name } of list2) { const to: Law = { ride: { ...law.ride, plan: { ...ridden.plan, ...asked } }, T }, got = await all(ms.map((m) => ({ kind: 'meet' as const, law: to, m, q }))), c = plus(got.map((x) => x.cost), ms); if (c < best.cost) { best = { ...best, law: to, cost: c, list: got }; known = rules; say(`      a new table (${name}): ${r(c, 0)} (${told(got)})`); } }
        if (best.law !== law) { law = best.law; stale = Math.min(stale, 1); } else known = undefined;
      }
      write({ share: f, round: k, was: r(was, 1), cost: r(best.cost, 1), costs: best.list.map((x) => r(x.cost, 1)), whole: best.list.map((x) => !!x.out.whole), out: best.list[0].out, at: w, spec: specOf(law.ride, w), minutes: minutes() });
    }
    await count(`after ${f} of the spread`);
  }
  write({ done: true }); say(`${minutes()} min`); for (const h of helpers) h.disconnect();
}
/** What the law asks along `rules` (the ride's own way), tick by tick, not cut off at the limits: the numbers of the same law told against that way. */
function askedOf(law: Law, R: Rules): Partial<Record<Part, number[]>> {
  const { ride, T } = law, dx = new Float64Array(Z), M = T.parts.length, first = Math.min(T.from, Math.round(ride.plan.from / STEP)), out = Object.fromEntries(T.parts.map((p) => [p, Array.from({ length: T.from - first + 1 }, (_, k) => valueAt(ride.plan[p], ride.plan, (first + k) * STEP) ?? 0)])) as Partial<Record<Part, number[]>>;
  for (let k = 0; k < T.ticks; k += 1) { const j = Math.floor(k / T.hold); off(R.S.subarray(k * W, (k + 1) * W), T.S, k * W, dx); T.parts.forEach((p, i) => { let y = 0; for (let l = 0; l < Z; l += 1) y += T.K[(j * M + i) * T.n + l] * dx[l]; out[p]!.push(r((valueAt(ride.plan[p], ride.plan, (T.from + k + 1) * STEP) ?? 0) + y * LOT[p], 5)); }); } return out;
}
