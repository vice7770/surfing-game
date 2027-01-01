/**
 * The search for the turn at the top (README): one low turn, ridden by the hand alone to 0.35 s before the crest is 4.5 m behind the body, then many turns from copies of that one surfer over the same recorded water, which is put back in place for every round of them.
 * JOB (json): `sea` (folder), `wave`, `place` ([m further along, m further in, s after the tape's begin]), `low` (the hand's steps of the low turn, the last one lets go), `name`, `do`; OUT without its ending.
 * `lows` (a list of { name, place, low, trims, watch }) instead of `place`, `low` and `name`: several low turns on the wave.
 * `do`: 'arrive' tells how the hand alone comes to the wall; 'search' looks for the turn; 'ride' rides `turns` ([{ name, free, x }]) from the pop-up on and writes them down as `flat.ts` does, for `both-views.py`.
 */
import { appendFileSync, closeSync, existsSync, openSync, readFileSync, readdirSync, renameSync, writeFileSync, writeSync } from 'node:fs';
import { Vector3 } from 'three';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { DEG, noseNext, noseRound, wrap, type Row } from '../../../../../scripts/timing-moments';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { Player, type Eyes, type Held } from '../../top-turn/tools/hand';
import { STEP, Player as Tape, optionsOf, seaOf, type Any } from '../../top-turn/tools/sea';
import { COLUMNS, rowOf } from '../../top-turn/tools/rows';
import { settle } from '../../top-turn/tools/settings';
import { Swimmer } from '../../top-turn/tools/swim';
import { Cma, clamp, rng } from './cma';
import { FORMS, handOf, KNOTS, NUMBERS, WAITS, PARTS, at, bodyAt, bodyFrom, bodyOf, formOf, waitOf, wants, type Form } from './forms';
import { COUNT, Holds, foundOf, type Found, type Miss, type Rule } from './hold';
import { LINES, judge, type Tick, type Verdict } from './judge';
import { COUNT as NUMBERS7, Choice, Skill, away, crest, keyAt, standing, type Hand, type Movement, type Plan as Body7 } from './skill';
import { Practice, type Net } from './practice';
import { M, RAW, Steer, corrected, feel, type Given } from './steer';
import { LATE, verdicts, type Verdicts } from './late';
import { Easer, Knower, Planner, Seer, stepsOf as stickSteps, type Ahead, type Eased, type Errors, type Learnt, type Rule as Sight } from './eyes';

const E = process.env, J = JSON.parse(readFileSync(E.JOB!, 'utf8')) as Any, OUT = E.OUT!, WAY = -1, info = JSON.parse(readFileSync(`${J.sea}/sea.json`, 'utf8')) as Any, address = readFileSync(E.ADDRESS!, 'utf8').trim(), began = Date.now();
const sea = seaOf(address, info.swell, info.seed), options = optionsOf(withExtra(address, J.extra ?? 'turnForce=on&turnHold=free&snapMove=wall&wallGlide=on'), info.swell, info.seed, E.KEYS), { sim } = sea, sample = createWaterSample(), spot = createWaterSample();
/** The water of the ride being stepped: the sea's, or for a ride with a miss the sea a little to the side (`shifted`). */
let { water } = sea;
let tape = new Tape(sim, J.sea, J.wave), { head } = tape; const SHARED = [sea.water, sea.physical, sim, sim.solver, sea.config], say = (o: Any): void => appendFileSync(`${OUT}.jsonl`, `${JSON.stringify(o)}\n`), r3 = (x: Any): Any => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : Array.isArray(x) ? x.map(r3) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, r3(v)])) : x);
const STARTS: [number, number][] = J.starts ?? [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]];

interface Ride { /** Its own water. */ water?: typeof sea.water; /** Before the hand's step. */ look?: (since: number) => void; /** The board's middle in front of the crest at this tick, m. */ ahead?: number; late?: Verdicts;  session: Any; gauge: Any; hand: Player; seen: number | null; round: number; trims: boolean; held: Held; stand?: number; ticks: Tick[]; more: number[][]; rows?: number[][]; would?: number; fell?: number; fellAt?: number; cause?: string; after: number; done: boolean; out: boolean; ask?: (since: number) => void; ends: number; steep?: boolean; /** What each fall test reads, every step. */ tests?: number[][]; /** Who took and gave the speed over the water, a tick a row (`ledger`). */ spent?: number[][]; was?: { v: number[]; u: number[] } }
const p = new Vector3(), q0 = new Vector3(), p1 = new Vector3();
/** How deep a point is under the water, m, square to the surface there. */
const deep = (v: Vector3): number => { const y = water.surfaceAt(v.x, v.z), n = water.sampleAt(v.x, y, v.z, spot); return (y - v.y) * (n.normalY > 0 ? n.normalY : 1); };
/** Half the square of the speed over the water, J a kg of surfer and board, by who gave or took it in this tick: [water rubbing along the hull, water pressing on it, fins and rails (the slip sideways), the body in the water, height climbed, height the water itself rises under the board, the water ahead moving otherwise, what is left over (the body moving on the board, turning), all; how far the board slips sideways, degrees]. With `w` the common middle's velocity over the water at the board: d(w^2/2) = w . F / M - g V_y dt + g u_y dt - w . du. */
function ledger(r: Ride, u: Any, wet: number): void {
  const { board, rider } = r.session, M = board.mass + rider.mass, xyz = (a: Any): number[] => [a.x, a.y, a.z], b = xyz(board.velocity), o = xyz(rider.velocity), v = b.map((x, k) => (x * board.mass + o[k] * rider.mass) / M), f = [wet * u.flowX, wet * u.flowY, wet * u.flowZ], was = r.was; r.was = { v, u: f };
  if (!was || !rider.attached) return void r.spent!.push([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const w0 = was.v.map((x, k) => x - was.u[k]), w1 = v.map((x, k) => x - f[k]), mid = w0.map((x, k) => (x + w1[k]) / 2), dot = (a: number[], c: number[]): number => a[0] * c[0] + a[1] * c[1] + a[2] * c[2], by = (...names: string[]): number => names.reduce((n, k) => n + dot(xyz(board.forces[k]), mid), 0) * STEP / M;
  const g = 9.81 * STEP, body = dot(xyz(rider.external).map((x, k) => x - xyz(rider.gravity)[k]), mid) * STEP / M, out = [by('friction'), by('pressure', 'buoyancy', 'addedMass', 'radiation', 'suction', 'froth', 'bed'), by('fins', 'rails'), body, -g * (was.v[1] + v[1]) / 2, g * (was.u[1] + f[1]) / 2, -dot(mid, f.map((x, k) => x - was.u[k]))], all = (dot(w1, w1) - dot(w0, w0)) / 2;
  const over = p1.set(b[0] - f[0], b[1] - f[1], b[2] - f[2]).applyQuaternion(board.orientation.clone().invert());
  r.spent!.push([...out, all - out.reduce((a, x) => a + x, 0), all, Math.atan2(over.x, over.z) * DEG]);
}
/** One step, as `flat.ts`'s `go`. */
function step(r: Ride, t: number, pop: boolean): void { water = r.water ?? sea.water; try { go(r, t, pop); } finally { water = sea.water; } }
function go(r: Ride, t: number, pop: boolean): void {
  const { session } = r, on = session.phase === 'standing', since = r.stand === undefined ? -1 : t - r.stand, { board, rider } = session, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  let held = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 } as Held; r.ahead = f.valid ? f.aheadOfCrest : r.ahead;
  if (on) {
    const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0];
    r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
    r.look?.(since); held = r.hand.hold(Math.max(0, since), { seen: r.seen ?? 0, round: r.round, face: f.valid ? f.faceFraction : null, ahead: f.valid ? Math.abs(f.aheadOfCrest) : null, load: rider.contact.force.length() / (rider.mass * 9.81) } as Eyes);
    if (!r.trims) { if (speedThroughWater(board, water, sample) >= 4.4) r.trims = true; else held = { ...held, trim: 1 }; }
    r.ask?.(since);
  }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) } as Any);
  if (session.phase === 'standing') r.stand ??= t;
  const c = board.centerOfMass;
  if (!tape.inside(c.x, c.z)) { r.out = true; r.done = true; return; }
  r.held = held;
  if (r.stand !== undefined) {
    const q = board.orientation, v = board.velocity, hips = session.renderPoint(0, p), nx = 2 * (q.x * q.z + q.w * q.y), ny = 2 * (q.y * q.z - q.w * q.x), nz = 1 - 2 * (q.x * q.x + q.y * q.y), above = Math.atan2(-nz, -nx) * DEG, last = r.ticks[r.ticks.length - 1], u = water.sampleAt(board.position.x, board.position.y, board.position.z, sample), wet = u.outsideDomain ? 0 : 1, F = rider.contact.force;
    const body = Math.atan2(hips.z - c.z, hips.y - c.y) * DEG, dHips = deep(hips), hz = hips.z, dChest = deep(session.renderPoint(1, q0)); q0.set(0, 0, -0.889).applyQuaternion(q).add(board.position);
    r.ticks.push({ t: sim.solver.time - head.placed - r.stand, nose: Math.atan2(ny, -nx) * DEG, above: last ? last.above + wrap(above - last.above) : above, seen: Math.hypot(nx, ny), load: rider.attached ? Math.hypot(F.x, F.y, F.z) / (rider.mass * 9.81) : NaN, face: f.valid ? f.faceFraction : NaN, ahead: f.valid ? f.aheadOfCrest : NaN, pace: Math.hypot(v.x - wet * u.flowX, v.y - wet * u.flowY, v.z - wet * u.flowZ), body, hips: dHips, chest: dChest, tail: deep(q0) });
    // The wall under the board: which way it faces, how fast the crest comes on square to it, the deck's roll against it (+ the deck laid over to the wave), the board's own speed over the water square to it.
    const flat = Math.hypot(u.normalX, u.normalZ) || 1, wx = u.normalX / flat, wz = u.normalZ / flat, comes = f.valid ? f.crestSpeed * (f.directionX * wx + f.directionZ * wz) - v.x * wx - v.z * wz : NaN, roll = (() => { const s = p1.set(1, 0, 0).applyQuaternion(q), a = s.x * u.normalX + s.y * u.normalY + s.z * u.normalZ, o = p1.set(0, 1, 0).applyQuaternion(q), b = o.x * u.normalX + o.y * u.normalY + o.z * u.normalZ; return Math.atan2(a, b) * DEG; })();
    // The crest behind the body; the deck's roll; the steepest the water is; the hand; the turn's act.
    const stands = r.steep ? standing(water, f, c, spot) : NaN;
    r.more.push([f.valid ? f.aheadOfCrest + hz - c.z : NaN, Math.atan2(2 * (q.x * q.y + q.w * q.z), 1 - 2 * (q.x * q.x + q.z * q.z)) * DEG, Math.atan(Math.hypot(wet * u.slopeX, wet * u.slopeZ)) * DEG, held.stick, held.snap, rider.wallTurn?.phase ?? 0, stands, comes, roll, f.valid ? f.faceHeight : NaN, Math.atan2(wx, wz) * DEG, c.x, c.y, c.z, v.x, v.y, v.z]);
    if (r.tests) { const h = (rider as Any).human?.state ?? {}, d = (rider as Any); r.tests.push([h.across, h.along, h.pointAcross, h.past, h.reach, h.height, d.postureError, d.overPose ?? NaN, Math.hypot(d.sway.x, d.sway.z), d.flightTime, d.leg.extension, d.leg.rest, d.human?.frozen ? 1 : 0, r.late?.over ? 1 : 0, d.wallTurn?.phase ?? 0]); }
    if (r.spent) ledger(r, u, wet);
    if (r.rows) r.rows.push(rowOf(session, water, sim.solver.time, f, held));
  }
  if (!rider.attached && r.fell === undefined) { r.fell = r.ticks.length - 1; r.fellAt = t; r.cause = `${session.separation ?? '?'} ${rider.fallTest ?? ''}`; }
  if (r.fell !== undefined && (r.after += 1) > 3) r.done = true;
  if (r.stand !== undefined && t - r.stand >= r.ends - 1e-9) r.done = true;
}
const fresh = (session: Any, gauge: Any, hand: Player, l: Low): Ride => ({ session, gauge, hand, seen: null, round: NaN, trims: l.trims === false, held: { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 } as Held, ticks: [], more: [], after: 0, done: false, out: false, ends: l.ends ?? 6, ...(J.path ? { spent: [] } : {}) });
/** A copy of a surfer in the middle of a ride. */
function copy(r: Ride): Ride { const shared = [...SHARED, r.session.board.shape] as object[]; return { ...r, session: forkOf(r.session, shared), gauge: forkOf(r.gauge, shared), hand: forkOf(r.hand), ticks: r.ticks.slice(), more: r.more.slice(), rows: r.rows?.slice(), spent: r.spent?.slice() }; }

interface Low { /** The press when the crest is so many m behind the body (the table): the surfer is copied 0.4 s before that. */ press?: number; /** The crest's distance that counts as its coming, m, where 4.5 is too far for this ride; the press is there then. */ near?: number; /** `set` of a stored plan. */ set?: Any; name: string; place: [number, number, number]; low: Any[]; trims?: boolean; watch?: number; ends?: number }
const LOWS: Low[] = J.lows ?? [{ name: J.name, place: J.place ?? [0, 0, 0], low: J.low, trims: J.trims, watch: J.watch, ends: J.ends }];
interface Seed { /** The seed whose ride by the hand alone it shares. */ like?: Seed; /** When the surfer is copied, s after the stand, and for a table's press when the crest is there. */ cut: number; tp?: number; of: Low; start: [number, number]; pop: number; at: Ride; t45: number; branch: number; ready: Ride; alone: Ride; begins: number[]; arrival: Any }
/** How a low turn arrives: the moment at which the crest is 4.5 m behind the body and what the surfer is then; `none` when it never comes so near. */
function arrivalOf(r: Ride, near = 4.5): Any {
  const m = r.more, T = r.ticks, e = r.fell ?? T.length, k = 6; let i45 = -1; const cl = (i: number): number => -(m[i + k][0] - m[i - k][0]) / (T[i + k].t - T[i - k].t);
  for (let i = k; i < e - k; i += 1) if (m[i - 1][0] > near && m[i][0] <= near && cl(i) > 0.3) i45 = i;
  if (i45 < 0) return { none: true, fell: r.fell === undefined ? null : T[r.fell].t, cause: r.cause };
  const steep = Math.max(...m.slice(i45, Math.min(e, i45 + 60)).map((x) => x[2])), wall = m.slice(i45, Math.min(m.length, i45 + 40)).map((x) => x[6]).filter(Number.isFinite);
  let slope = 0, turn = 0; for (let i = 0; i <= i45; i += 1) if (m[i][2] >= 6) { slope += STEP; if (m[i][3] > 0.3) turn += STEP; }
  return { /** Seconds on water of 6 deg or more before that, and with the stick held there. */ slope, turn, wall: Math.max(0, ...wall), wall3: m[Math.min(m.length - 1, i45 + 18)][6], t: T[i45].t, closing: cl(i45), deck: m[i45][1], body: T[i45].body, steep, load: T[i45].load, nose: T[i45].nose, above: T[i45].above, through: T[i45].pace, fell: r.fell === undefined ? null : T[r.fell].t, highest: Math.max(...T.slice(i45, e).map((x) => x.nose)) };
}
/** Upright, at 5.3 m/s or more over the water and 14 to 42 degrees below the crest's line. */
const arrivesUp = (a: Any): boolean => a.t !== undefined && Math.abs(a.deck) <= 30 && Math.abs(a.body) <= 40 && (a.fell === null || a.fell > a.t + 0.15), arrivesWell = (a: Any): boolean => arrivesUp(a) && a.above >= -42 && a.above < -14 && a.through >= 5.3;
/** When the crest is `d` m behind the body of a surfer who rides on by the hand alone, s after the stand: the last time before it is 4.5 m behind for more, the first one after for less; none if the surfer is lost before. */
function pressOf(r: Ride, t45: number, d: number): number | undefined {
  const T = r.ticks, e = r.fell ?? T.length; let i = T.findIndex((x) => x.t >= t45 - 1e-6); if (d >= 4.5) { while (i > 0 && !(crest(r.more, i)[0] > d)) i -= 1; return i > 0 ? T[i + 1].t : undefined; }
  while (i < e && crest(r.more, i)[0] > d) i += 1; return i < e - 3 ? T[i].t : undefined;
}
/** The surfers who swim in from the starts, each ridden to the end by the hand alone, then again to 0.35 s before the crest is there. */
function seedsOf(LOWS_: Low[] = LOWS): Seed[] {
  const places = [...new Map(LOWS_.map((l) => [JSON.stringify(l.place), l.place])).values()], swim = places.flatMap((place) => STARTS.map((s) => ({ s, place, w: new Swimmer({ ...sea, startX: sea.startX + WAY * (place[0] + s[0]), startZ: sea.startZ + place[1] + s[1] }, options, false), zero: NaN, gone: false }))), seeds: Seed[] = [], alone: { r: Ride; seed: Seed }[] = [];
  for (let i = 0; i < head.frames.length; i += 1) {
    tape.apply(i);
    const t = sim.solver.time - head.placed;
    const over = sea.physical.withSurfaceNodeCache(() => {
      for (const s of swim) if (!s.gone && Number.isNaN(s.zero) && t >= s.place[2] - 1e-6) { s.w.place(); s.zero = t; }
      for (const a of alone) if (!a.r.done) step(a.r, t, false);
      for (const s of swim) if (!s.gone && !Number.isNaN(s.zero)) {
        const came = s.w.step(t - s.zero); if (came === 'lost') { s.gone = true; say({ kind: 'lost', start: s.s }); continue; } if (came !== 'pop') continue;
        s.gone = true; const shared = [...SHARED, (s.w.session as Any).board.shape] as object[];
        for (const l of LOWS_) if (JSON.stringify(l.place) === JSON.stringify(s.place)) { const same = l.press === undefined ? undefined : alone.find((a) => a.seed.of.press !== undefined && a.seed.start === s.s && a.seed.pop === i && a.seed.of.place === l.place && JSON.stringify(a.seed.of.low) === JSON.stringify(l.low)); if (same) { seeds.push({ of: l, start: s.s, pop: i, at: same.seed.at, like: same.seed } as Seed); continue; } const r = fresh(forkOf(s.w.session, shared), forkOf(s.w.gauge, shared), new Player({ name: l.name, steps: l.low, trims: l.trims !== false, ends: l.ends ?? 6 } as Any), l), seed = { of: l, start: s.s, pop: i, at: copy(r) } as Seed; seeds.push(seed); r.ends = l.watch ?? 6; r.steep = J.do !== 'plans' && J.do !== 'hold'; if (J.do === 'plans') { settle(r.session, l.set); r.late = verdicts((r.session as Any).rider, J.arm ?? 3, () => r.ticks.length); r.tests = []; } alone.push({ r, seed }); step(r, t, true); }
      }
      return swim.every((s) => s.gone) && alone.every((a) => a.r.done);
    });
    if (over) break;
  }
  if (J.do === 'plans') { for (const a of alone) a.seed.alone = a.r; return seeds; }
  for (const { r, seed } of alone) { seed.alone = r; seed.begins = r.hand.begins; seed.arrival = arrivalOf(r, seed.of.near); seed.t45 = seed.arrival.t ?? NaN; }
  for (const s of seeds) { if (s.like) { const { alone: a, begins, arrival, t45 } = s.like; Object.assign(s, { alone: a, begins, arrival: { ...arrival }, t45 }); } if (!Number.isNaN(s.t45)) { s.cut = s.t45 - BEFORE; if (s.of.press !== undefined) { s.tp = s.of.near === undefined ? pressOf(s.alone, s.t45, s.of.press) : s.t45; if (s.tp === undefined) s.t45 = NaN; else s.cut = s.tp - 0.4; } } }
  // As the wall comes: the first tick, from 1.2 s before the crest is 4.5 m behind the body on, at which the water under the board stands 35 deg after it stood under 30.
  for (const s of seeds) if (!Number.isNaN(s.t45)) {
    const T = s.alone.ticks, m = s.alone.more, e = s.alone.fell ?? T.length, i0 = T.findIndex((x) => x.t >= s.t45 - 1.2); let low = false, i = i0; for (; i < e; i += 1) { if (m[i][2] < 30) low = true; if (low && m[i][2] >= (J.foot ?? 35)) break; }
    s.arrival.foot = i < e ? { t: T[i].t, above: T[i].above, nose: T[i].nose, through: T[i].pace, comes: m[i][7], roll: m[i][8], face: T[i].face, ahead: T[i].ahead, height: m[i][9], faces: m[i][10], load: T[i].load, body: T[i].body, deck: m[i][1] } : { steepest: Math.max(...m.slice(Math.max(0, i0), e).map((x) => x[2])) };
  }
  const good = seeds.filter((s) => !Number.isNaN(s.t45)); for (const s of seeds) if (Number.isNaN(s.t45)) say({ kind: 'never', name: s.of.name, start: s.start, ...r3(s.arrival), ...pathOf(s) }); if (!good.length) return good;
  // Again to the branch, 0.35 s before that (`cut`); the presses of one low turn from one ride.
  const again = [...new Set(good.map((s) => s.like ?? s))].map((of) => ({ of, mine: good.filter((s) => (s.like ?? s) === of).sort((x, y) => x.cut - y.cut), r: copy(of.at) })), t0 = (i: number): number => { tape.apply(i); return sim.solver.time - head.placed; };
  for (let i = Math.min(...good.map((s) => s.pop)); again.some((a) => a.mine.length); i += 1) { const t = t0(i); sea.physical.withSurfaceNodeCache(() => { for (const a of again) if (i >= a.of.pop && a.mine.length) { while (a.mine.length && a.r.stand !== undefined && t - a.r.stand >= a.mine[0].cut - 1e-6) { const s = a.mine.shift()!; s.branch = i; s.ready = a.mine.length ? copy(a.r) : a.r; } if (a.mine.length) step(a.r, t, i === a.of.pop); } }); }
  return good;
}
/** J.path: the low turn alone from the stand on, every 0.1 s: [s after the stand, speed over the water, speed over the ground, nose against the crest's line from above, nose for the beach, height on the wave, m in front of the crest, the body's lean, load, how steep the water under the board stands, then `ledger`'s sums since the stand, the slip, how high the wave's face is there, m, how steep the water in front stands]. */
const pathOf = (s: Seed): Any => { if (!J.path) return {}; const sum = new Array(9).fill(0); return { path: s.alone.ticks.map((x, i) => { const m = s.alone.more[i], e = s.alone.spent![i]; for (let k = 0; k < 9; k += 1) sum[k] += e[k]; return i % 6 ? undefined : r3([x.t, x.pace, Math.hypot(m[14], m[16]), x.above, x.nose, x.face, x.ahead, x.body, x.load, m[2], ...sum, e[9], m[9], m[6]]); }).filter(Boolean) }; };
/** The whole plan of a turn: the low turn's steps as they are until the button, then the button, the throw and the hand off, each at its moment (s after the stand); the stick is over its -0.3 exactly at the throw. */
function planOf(seed: Seed, form: Form, moved: [number, number] = [0, 0], clock = seed.t45): { plan: Any; button: number; thrown: number } {
  const button = Math.max(seed.t45 - BEFORE + 2 * STEP, clock + form.button + moved[0]), thrown = Math.max(button + 0.05, clock + form.button + form.gap + moved[1]), r = (x: number): number => Math.round(x * 1e4) / 1e4;
  const steps = handOf(seed.of.low, seed.begins, seed.t45 - BEFORE, button, thrown);
  return { plan: { name: seed.of.name, steps, trims: seed.of.trims !== false, ends: r(thrown + 1.8) }, button, thrown };
}
export interface Job { seed: Seed; form: Form; moved?: [number, number]; /** The keys of another start's arrival: the same moments after the stand. */ clock?: Seed; /** The game's own fall test from the copy on. */ hard?: boolean; tests?: boolean; /** Steered back onto the found turn. */ given?: Given; /** Which of LATE ends the ride (J.late, or the game's). */ late?: number; /** From the pop-up on, with the game's own fall test, every row kept. */ whole?: boolean; ends?: number }
const ARM = (J.late ?? 0) as number;
/** How long before the crest is 4.5 m behind a surfer is copied, s. */
const BEFORE = (J.before ?? 0.35) as number;
type On = Pick<Job, 'seed' | 'moved' | 'clock'>;
export interface Done { steer?: Steer;  /** The test that ended it. */ by: string; ride: Ride; verdict: Verdict; button: number; thrown: number; plan: Any }
/** Rides them all together over the same frames. */
function run(jobs: Job[]): Done[] {
  const mine = jobs.map((j) => { const { plan, button, thrown } = planOf(j.seed, j.form, j.moved, j.clock?.t45); return { j, plan, button, thrown, r: undefined as Ride | undefined, steer: undefined as Steer | undefined, from: j.whole ? j.seed.pop : j.seed.branch, high: -1e9, highAt: 0 }; });
  for (let i = Math.min(...mine.map((m) => m.from)); i < head.frames.length; i += 1) {
    tape.apply(i); const t = sim.solver.time - head.placed;
    const over = sea.physical.withSurfaceNodeCache(() => {
      for (const m of mine) if (i >= m.from && !m.r?.done) {
        if (!m.r) {
          m.r = copy(m.j.whole ? m.j.seed.at : m.j.seed.ready); const { r } = m, { rider } = r.session; r.steep = false; (r.hand as Any).plan = m.plan; r.ends = m.j.ends ?? m.plan.ends; if (m.j.whole) r.rows = []; if (m.j.tests) { r.tests = []; }
          m.plan.set = { turn: { its: m.j.form.its } }; settle(r.session, m.plan.set);
          const { body } = m.j.form; if (body) r.ask = (since) => { const s = since - m.button; if (s < -1e-6) return; let w = wants(body, s, since >= m.thrown - 1e-6);
            if (m.j.given) { m.steer ??= new Steer(m.j.given); const c = r.session.board.position, u = water.sampleAt(c.x, water.surfaceAt(c.x, c.z), c.z, sample); w = corrected(w, m.steer.next(m.steer.felt.length, feel(r.session, r.ahead ?? 0, s, Math.atan(Math.hypot(u.slopeX, u.slopeZ)) * DEG)), body); }
            const { hip, ...its } = w; rider.wallTurn.its = { ...rider.wallTurn.its, ...its }; rider.standingBody.hipAsk = hip ?? 0; };
          r.late = verdicts(rider, m.j.whole || m.j.hard ? m.j.late ?? ARM : undefined, () => r.ticks.length);
        }
        const { r } = m; step(r, t, m.j.whole ? i === m.from : false);
        if (!m.j.whole && !r.done) { const x = r.ticks[r.ticks.length - 1]; if (x.t > m.button && x.seen >= 0.35 && x.above > -30 && x.nose > m.high) { m.high = x.nose; m.highAt = x.t; } if (x.t > m.thrown + 0.1 && x.t > m.highAt + 0.72) r.done = true; }
      }
      return mine.every((m) => m.r?.done);
    });
    if (over) break;
  }
  return mine.map((m) => { const r = m.r!, b = r.more.findIndex((x) => x[4] > 0.5); r.would = r.late!.at[m.j.late ?? ARM]; const e = Math.min(r.fell ?? Infinity, r.would ?? Infinity); return { steer: m.steer, by: r.would !== undefined && r.would <= (r.fell ?? Infinity) ? 'balance capture' : r.cause ?? (r.out ? 'out' : ''), ride: r, verdict: judge(r.ticks, b < 0 ? r.ticks.length : b, e), button: m.button, thrown: m.thrown, plan: m.plan }; });
}
/** The sea `dx` m further along and `dz` m nearer to the beach, by and by over RAMP s from `t0` on: a crest that comes sooner (dz over 0), a board that lies elsewhere on the wave. */
const RAMP = 0.35;
function shifted(dx: number, dz: number, t0: number): typeof sea.water {
  const w = sea.water, f = (): number => { const x = Math.max(0, Math.min(1, (sim.solver.time - head.placed - t0) / RAMP)); return x * x * (3 - 2 * x); };
  return { ...w, sampleAt: (x: number, y: number, z: number, o: Any) => { const k = f(); return w.sampleAt(x - k * dx, y, z - k * dz, o); }, surfaceAt: (x: number, z: number) => { const k = f(); return w.surfaceAt(x - k * dx, z - k * dz); } } as typeof sea.water;
}
/** A ride of `hold.ts`: the start it swims in from, the found turn, the numbers, and what is off. */
interface Hold { seed: Seed; found: Found; y: number[]; miss: Miss & { dx?: number; dz?: number; vx?: number; vz?: number } }
function holds(jobs: Hold[]): (Done & { hold: Holds })[] {
  const mine = jobs.map((j) => ({ j, r: undefined as Ride | undefined, h: new Holds(j.found, j.y, j.miss, j.seed.of.low, j.seed.begins, j.seed.t45 - BEFORE), high: -1e9, highAt: 0 }));
  for (let i = Math.min(...mine.map((m) => m.j.seed.branch)); i < head.frames.length; i += 1) {
    tape.apply(i); const t = sim.solver.time - head.placed;
    const over = sea.physical.withSurfaceNodeCache(() => {
      for (const m of mine) if (i >= m.j.seed.branch && !m.r?.done) {
        const { h, j } = m;
        if (!m.r) {
          m.r = copy(j.seed.ready); const { r } = m, { rider } = r.session, plan = { name: j.seed.of.name, steps: h.steps, trims: j.seed.of.trims !== false, ends: 9 }; r.steep = false; (r.hand as Any).plan = plan; r.ends = j.seed.t45 + 1.4;
          settle(r.session, { turn: { its: j.found.form.its } }); if (j.miss.dx || j.miss.dz) r.water = shifted(j.miss.dx ?? 0, j.miss.dz ?? 0, t);
          // Surfer and board a little faster or slower, both by the same.
          for (const v of [r.session.board.velocity, rider.velocity]) { v.x += j.miss.vx ?? 0; v.z += j.miss.vz ?? 0; }
          const behind = r.more.map((x) => x[0]); r.look = (since) => { while (behind.length < r.more.length) behind.push(r.more[behind.length][0]); const steps = h.look(since, r.ticks, behind); if (steps) { plan.steps = steps; if (h.decided === 2) r.ends = h.thrown + 1.8; } };
          r.ask = (since) => { const w = h.body(since, r.ticks, behind); if (!w) return; const { hip, ...its } = w; rider.wallTurn.its = { ...rider.wallTurn.its, ...its }; rider.standingBody.hipAsk = hip ?? 0; };
          r.late = verdicts(rider, 0, () => r.ticks.length);
        }
        const { r } = m; step(r, t, false);
        if (!r.done) { const x = r.ticks[r.ticks.length - 1]; if (x.t > h.button && x.seen >= 0.35 && x.above > -30 && x.nose > m.high) { m.high = x.nose; m.highAt = x.t; } if (h.decided === 2 && x.t > h.thrown + 0.1 && x.t > m.highAt + 0.72) r.done = true; }
      }
      return mine.every((m) => m.r?.done);
    });
    if (over) break;
  }
  return mine.map((m) => { const r = m.r!, b = r.more.findIndex((x) => x[4] > 0.5); r.would = r.late!.at[0]; const e = Math.min(r.fell ?? Infinity, r.would ?? Infinity); return { hold: m.h, by: r.would !== undefined && r.would <= (r.fell ?? Infinity) ? 'balance capture' : r.cause ?? (r.out ? 'out' : ''), ride: r, verdict: judge(r.ticks, b < 0 ? r.ticks.length : b, e), button: m.h.button, thrown: m.h.thrown, plan: undefined }; });
}
/** A ride of `skill.ts`: a low turn, the one body, its numbers, the hand's draw and what is off. */
interface One { /** A net that corrects the body as it goes (`practice.ts`), and the seed of its tries. */ net?: Net; dice?: number; /** Further tries of the net from the same start: the surfer is copied as the button goes down, and each copy rides on with a seed of its own. */ dices?: number[]; /** Further movements from the same start: each copy rides on with numbers of its own (the button's moment, the first of them, has to be the ride's). */ others?: number[][]; /** Ends at the press: only what was felt there is asked. */ only?: boolean; /** The game's own turn: no movement is told. */ plain?: boolean; /** A set of movements in place of the one: the feeling picks. */ set?: Movement[]; seed: Seed; plan: Body7; y: number[]; hand: Hand; miss: { dx?: number; dz?: number; vx?: number; vz?: number } }
type Skilled = Done & { /** The rides of `dices`. */ twins?: Skilled[]; practice?: Practice; began: number; skill: Skill; picked?: { chosen: number; fars: number[] }; /** The plan's time, a number a tick from tick `from` on. */ when: number[]; from: number; /** What its steps from the throw on took to compute, ms (the sea's replay not in it), and how many. */ ms: number; steps: number };
function skills(jobs: One[]): Skilled[] {
  const mine = jobs.map((j) => ({ j, r: undefined as Ride | undefined, k: new Skill(j.plan, j.y, j.hand, j.seed.of.low, j.seed.begins, j.seed.cut, j.seed.tp === undefined ? j.seed.t45 + 0.8 : Math.max(j.seed.tp, j.seed.t45) + 0.8), c: j.set ? new Choice(j.set, j.hand, j.seed.of.low, j.seed.begins, j.seed.cut, j.seed.t45 + 0.8) : undefined, p: j.net ? new Practice(j.net, j.dice ?? 1) : undefined, when: [] as number[], high: -1e9, highAt: 0, ms: 0, steps: 0, of: undefined as number | undefined, split: false })), { length } = jobs;
  type Mine = (typeof mine)[number];
  /** What the ride asks of the movement every tick; `plan` is its hand's. */
  const wire = (m: Mine, plan: Any): void => {
    const { j, c } = m, r = m.r!, { rider } = r.session;
    r.look = (since) => { const steps = c ? c.look(since, r.ticks, r.more) : m.k.look(since, r.ticks, r.more); if (c && c.chosen >= 0 && m.k !== c.now) { m.k = c.now; settle(r.session, { turn: { its: m.k.plan.form.its } }); } if (steps) { plan.steps = steps; if (m.k.decided === 2) r.ends = m.k.thrown + 1.8; } };
    if (!j.plain) r.ask = (since) => { m.p?.look(since, m.k, r.ticks, r.more, rider); const w = m.k.body(since, r.ticks, r.more); m.when.push(w ? w.s : NaN); if (!w) return; const { hip, ...its } = w.told; rider.wallTurn.its = { ...rider.wallTurn.its, ...its }; rider.standingBody.hipAsk = hip ?? 0; };
    r.late = verdicts(rider, 0, () => r.ticks.length);
  };
  /** The button has just been decided and nothing of the net's has been done yet: a copy for each further try. */
  const twins = (m: Mine, of: number): void => {
    m.split = true; const r = m.r!, { rider } = r.session, hook = rider.fallCounts, k = m.k as Any; delete rider.fallCounts;
    const { dices = [], others = [] } = m.j;
    for (let d = 0; d < Math.max(dices.length, others.length); d += 1) { const r2 = copy(r), k2 = forkOf(k, [k.plan, k.y, k.hand, k.low, k.begins]) as Any, one: Mine = { ...m, j: { ...m.j, dices: undefined, others: undefined }, r: r2, k: k2 as Skill, p: m.p?.twin(dices[d] ?? 1), when: m.when.slice(), of }; if (others[d]) k2.y = others[d]; wire(one, (r2.hand as Any).plan); mine.push(one); }
    rider.fallCounts = hook;
  };
  for (let i = Math.min(...mine.map((m) => m.j.seed.branch)); i < head.frames.length; i += 1) {
    tape.apply(i); const t = sim.solver.time - head.placed;
    const over = sea.physical.withSurfaceNodeCache(() => {
      for (const m of mine) if (i >= m.j.seed.branch && !m.r?.done) {
        const { j } = m; let { k } = m;
        if (!m.r) {
          m.r = copy(j.seed.ready); const { r } = m, { rider } = r.session, plan = { name: j.seed.of.name, steps: k.steps, trims: j.seed.of.trims !== false, ends: 9 }; r.steep = true; (r.hand as Any).plan = plan; r.ends = j.seed.t45 + 1.6;
          if (!j.plain) settle(r.session, { turn: { its: j.plan.form.its } }); if (j.miss.dx || j.miss.dz) r.water = shifted(j.miss.dx ?? 0, j.miss.dz ?? 0, t);
          for (const v of [r.session.board.velocity, rider.velocity]) { v.x += j.miss.vx ?? 0; v.z += j.miss.vz ?? 0; }
          wire(m, plan);
        }
        if ((j.dices || j.others) && !m.split && m.k.decided === 1) twins(m, mine.indexOf(m));
        const { r } = m, late = m.k.decided === 2, t0 = late ? performance.now() : 0; step(r, t, false); if (late) { m.ms += performance.now() - t0; m.steps += 1; } k = m.k; if (j.only && k.key) r.done = true; if (m.p && r.late!.at[0] !== undefined) r.done = true;
        if (!r.done) { const x = r.ticks[r.ticks.length - 1]; if (x.t > k.button && x.seen >= 0.35 && x.above > -30 && x.nose > m.high) { m.high = x.nose; m.highAt = x.t; } if (k.decided === 2 && x.t > k.thrown + 0.1 && x.t > m.highAt + 0.72) r.done = true; }
      }
      return mine.every((m) => m.r?.done);
    });
    if (over) break;
  }
  const all = mine.map((m): Skilled => { const r = m.r!, b = r.more.findIndex((x) => x[4] > 0.5); r.would = r.late!.at[0]; const e = Math.min(r.fell ?? Infinity, r.would ?? Infinity); return { practice: m.p, began: b < 0 ? r.ticks.length : b, skill: m.k, picked: m.c ? { chosen: m.c.chosen, fars: m.c.fars } : undefined, when: m.when, ms: m.ms, steps: m.steps, from: m.j.seed.ready.ticks.length, by: r.would !== undefined && r.would <= (r.fell ?? Infinity) ? 'balance capture' : r.cause ?? (r.out ? 'out' : ''), ride: r, verdict: judge(r.ticks, b < 0 ? r.ticks.length : b, e), button: m.k.button, thrown: m.k.thrown, plan: undefined }; });
  return all.slice(0, length).map((d, i) => (mine[i].j.dices || mine[i].j.others ? { ...d, twins: all.filter((_, k) => mine[k].of === i) } : d));
}
const short = (v: Verdict): Any => r3({ cost: v.cost, nose: v.nose, high: v.high, at: v.at, above: v.above, level: v.toLevel, to45: v.to45, both45: v.both45, least: v.least, up: v.up, ...(v.whole ? { whole: 1 } : {}), ...(v.good ? { good: 1 } : {}), ...(v.loose ? { loose: 1 } : {}), ...(v.pass ? { pass: 1 } : {}), ...(v.dry ? { dry: 1 } : {}) });

writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell: info.swell, seed: info.seed, address, arms: { x: J.extra ?? 'today' }, columns: COLUMNS, way: WAY, job: { ...J, low: undefined, turns: undefined } })}\n`);
if (J.do === 'skill') {
  // A worker of `skills.py`: J.waves ([{ wave, lows }]), all of one sea. Takes `ask-<n>.json` ({ wave, plan: { x, free, rule, gap, cb, ct, s0, mean }, ys, rides: [{ y: which of ys, low: the low turn's name, hand, miss }], track }) by renaming it, and lays `tell-<n>.json` beside it, until it finds `stop` or `stop-<id>`.
  if (J.lines) Object.assign(LINES, J.lines);
  const idle = new Int32Array(new SharedArrayBuffer(4)), id = E.ID ?? 0; let open: number = J.wave;
  /** Another wave's water into the same sea: the replay sets all it does not hold to still water when it is made. */
  const turnTo = (wave: number): void => { if (wave === open) return; tape.close(); tape = new Tape(sim, J.sea, wave); ({ head } = tape); open = wave; }, all = new Map<string, Seed>();
  for (const w of J.waves as { wave: number; lows: Low[] }[]) { turnTo(w.wave); for (const s of seedsOf(w.lows)) all.set(s.of.name, s); }
  writeFileSync(`${J.desk}/here-${id}.json`, JSON.stringify([...all.values()].map((s) => { const m = s.alone.more, i0 = s.alone.ticks.findIndex((x) => x.t >= s.t45 - 1e-6); return { name: s.of.name, ...r3(s.arrival), /** From 0.35 s before the crest is 4.5 m behind on, a tick a row: how many seconds the crest is away, and as the surfer feels it 0.1 s late. */ crest: r3(Array.from({ length: Math.min(90, m.length - i0 + 21) }, (_, k) => i0 - 21 + k).map((i) => [away(m, i), away(m, i - 6, 6)])), /** The same ticks, all nine feels, 0.1 s old. */ feels: r3(Array.from({ length: Math.min(90, m.length - i0 + 21) }, (_, k) => i0 - 21 + k - 6).map((i) => Skill.felt(s.alone.ticks, m, i))) }; }))); say({ kind: 'time', what: 'ready', seconds: r3((Date.now() - began) / 1000), lows: all.size, memory: Math.round(process.memoryUsage().rss / 1e6) });
  let quiet = Date.now(), served = 0;
  for (;;) {
    if (existsSync(`${J.desk}/stop`) || existsSync(`${J.desk}/stop-${id}`)) break;
    const next = readdirSync(J.desk).filter((f) => /^ask-\d+\.json$/.test(f)).map((f) => Number(f.slice(4, -5))).sort((a, b) => a - b)[0];
    if (next === undefined) { if (J.once || Date.now() - quiet > 1.44e7) break; Atomics.wait(idle, 0, 0, 60); continue; }
    const mineNow = `${J.desk}/work-${next}-${id}.json`; try { renameSync(`${J.desk}/ask-${next}.json`, mineNow); } catch { continue; }
    const ask = JSON.parse(readFileSync(mineNow, 'utf8')) as Any, plans = ((ask.plans ?? [ask.plan]) as Any[]).map((x) => ({ ...x, form: bodyOf(x.x, x.free) }) as Body7), plan = plans[0], zero = new Array<number>(NUMBERS7).fill(0), out: Any[] = [], began1 = Date.now(), set = (ask.set as Any[] | undefined)?.map((x) => ({ ...x, plan: { ...x.plan, form: bodyOf(x.plan.x, x.plan.free) } })) as Movement[] | undefined; turnTo(ask.wave);
    // A low turn that never came to its press has no ride: its verdict says so, and the rest is ridden.
    const there = (ask.rides as Any[]).filter((o) => all.has(o.low)), none = { cost: 16, nose: -90, high: 0, by: 'no arrival', b: null, th: null };
    const told = (d: Skilled): Any => {
      const { ride: g, skill: k } = d, T = g.ticks, first = T.findIndex((x) => x.t >= k.button - 1e-6), from = Math.max(0, first - 24), n = Math.min(g.fell ?? Infinity, g.would ?? Infinity, T.length), b0 = d.from;
      return { ...short(d.verdict), by: d.by, b: r3(k.button), th: r3(k.thrown), tb: r3(k.tb ?? null), tt: r3(k.tt ?? null), held: r3(k.waited), far: r3(k.far), does: r3(k.does), ...(k.key ? { pr: r3(k.pressed), key: r3(k.key), ...(k.key0 ? { key0: r3(k.key0) } : {}) } : {}), ...(d.picked ? { chosen: d.picked.chosen, fars: r3(d.picked.fars) } : {}), ...(d.practice && ask.steps ? { steps: d.practice.pay(T, d.began, n, d.verdict) } : {}), ...(ask.exact ? { cost6: d.verdict.cost } : {}), ...(ask.clock ? { ms: r3(d.ms), steps: d.steps } : {}), end: n < T.length ? r3(T[n].t) : null, ...(ask.track ? { from, first, n, track: T.map((x, i) => i < from ? undefined : r3([x.t, d.when[i - b0] ?? null, ...Skill.felt(T, g.more, i, plan.rule.raw), x.above, x.face])).filter(Boolean) } : {}) };
    };
    for (let i = 0; i < there.length; i += 40) for (const d of skills(there.slice(i, i + 40).map((o: Any) => ({ seed: all.get(o.low)!, set: o.choose ? set : undefined, net: o.net === undefined ? undefined : (ask.nets as Net[])[o.net], dice: o.dice, dices: o.dices, others: o.others, plan: plans[o.p ?? 0], only: ask.only, plain: ask.plain, y: o.y === undefined ? zero : ask.ys[o.y], hand: o.hand ?? {}, miss: o.miss ?? {} })))) out.push({ ...told(d), ...(d.twins ? { twins: d.twins.map(told) } : {}) });
    served += out.length; let at = 0; const v = (ask.rides as Any[]).map((o) => (all.has(o.low) ? out[at++] : none)); writeFileSync(`${J.desk}/tmp-${id}`, JSON.stringify({ v, seconds: (Date.now() - began1) / 1000 })); renameSync(`${J.desk}/tmp-${id}`, `${J.desk}/tell-${next}.json`); quiet = Date.now();
  }
  say({ kind: 'served', rides: served, seconds: (Date.now() - began) / 1000 }); tape.close(); process.exit(0);
}
if (J.do === 'sees') {
  // A worker for hands that see the wave (`eyes.ts`, `seer.py`): J.tapes ([{ dir, wave, starts: [{ name, place }] }]), all of one sea; every start swims in once. Takes `ask-<n>.json` ({ tape, hands: [rule], rides: [{ start, hand, errors }], trace }) as the worker of `skills.py` does. A ride ends 0.4 s after the crest has come from over 0.85 s away (looked for from 1 s after the stand on) to CB s away, or with the surfer.
  const idle = new Int32Array(new SharedArrayBuffer(4)), id = E.ID ?? 0, CB = J.cb ?? 0.662, LONG = J.long ?? 11; let open = -1;
  const tapes = J.tapes as { dir: string; wave: number; starts: { name: string; place: [number, number, number] }[] }[], turnTo = (k: number): void => { if (k === open) return; tape.close(); tape = new Tape(sim, tapes[k].dir, tapes[k].wave); ({ head } = tape); open = k; };
  interface Came { name: string; pop: number; at?: Ride }
  const low = { name: 'sees', place: [0, 0, 0], low: [], trims: false, ends: LONG } as Low, all = tapes.map((t, k) => {
    turnTo(k); const swim = t.starts.map((s) => ({ s, w: new Swimmer({ ...sea, startX: sea.startX + WAY * s.place[0], startZ: sea.startZ + s.place[1] }, options, false), zero: NaN, pop: -1, at: undefined as Ride | undefined }));
    for (let i = 0; i < head.frames.length && swim.some((s) => s.pop === -1); i += 1) { tape.apply(i); const t0 = sim.solver.time - head.placed; sea.physical.withSurfaceNodeCache(() => { for (const s of swim) if (s.pop === -1) {
      if (Number.isNaN(s.zero) && t0 >= s.s.place[2] - 1e-6) { s.w.place(); s.zero = t0; } if (Number.isNaN(s.zero)) continue; const k1 = s.w.step(t0 - s.zero); if (k1 === 'lost') { s.pop = -2; continue; } if (k1 !== 'pop') continue;
      const shared = [...SHARED, (s.w.session as Any).board.shape] as object[]; s.pop = i; s.at = fresh(forkOf(s.w.session, shared), forkOf(s.w.gauge, shared), new Player({ name: 'x', steps: [{}], trims: false, ends: LONG } as Any), low); } }); }
    return new Map(swim.map((s) => [s.s.name, { name: s.s.name, pop: s.pop, at: s.at } as Came]));
  });
  writeFileSync(`${J.desk}/here-${id}.json`, JSON.stringify(all.map((m, k) => ({ tape: k, lost: [...m.values()].filter((s) => s.pop < 0).map((s) => s.name), came: [...m.values()].filter((s) => s.pop >= 0).length })))); say({ kind: 'time', what: 'ready', seconds: r3((Date.now() - began) / 1000), memory: Math.round(process.memoryUsage().rss / 1e6) });
  const see = (rides: { came: Came; rule: Sight & { steps?: Any[] }; errors: Errors }[], trace: boolean, ask: Any): Any[] => {
    const mine = rides.map((o) => { const r = copy(o.came.at!), seer = (o.rule as Any).hold !== undefined ? new Easer(o.rule as unknown as Eased, o.errors, r) : (o.rule as Any).bins ? new Knower(o.rule as unknown as Learnt, o.errors, r) : (o.rule as Any).model ? new Planner(o.rule as unknown as Ahead, o.errors, r) : new Seer(o.rule, o.errors, r); r.hand = (o.rule.steps ? new Player({ name: 'x', steps: o.rule.steps, trims: false, ends: LONG } as Any) : { hold: (t: number) => seer.hold(t), begins: [] }) as Any; r.ends = LONG; r.steep = true; return { o, r, seer, sticks: [] as number[], legs: [] as number[][], far: false, near: -1, key: undefined as number[] | undefined, keyAt: 0, wall: 0, until: Infinity, flat: [] as number[][], most: 0 }; });
    for (let i = Math.min(...mine.map((m) => m.o.came.pop)); i < head.frames.length && mine.some((m) => !m.r.done); i += 1) { tape.apply(i); const t = sim.solver.time - head.placed; sea.physical.withSurfaceNodeCache(() => { for (const m of mine) if (i >= m.o.came.pop && !m.r.done) {
      const { r } = m; step(r, t, i === m.o.came.pop); if (r.stand === undefined) { if (i > m.o.came.pop + 180) r.done = true; continue; } const n = r.ticks.length - 1; m.sticks.push(r.held.stick); m.legs.push([r.held.l2, r.held.r2]); if (n < 12 || r.fell !== undefined) continue;
      const [d, c] = crest(r.more, n); const s = away(r.more, n - 6, 6); if (r.ticks[n].t > 1 && s > 0.85) m.far = true; if (m.far && m.near < 0 && s <= 0.85 && c > 0.3) m.near = n; m.most = Math.max(m.most, r.ticks[n].t > 1 && !m.key ? d : 0);
      if (m.near >= 0) { if (Number.isFinite(r.more[n][6])) m.wall = Math.max(m.wall, r.more[n][6]); if (!m.key && s <= CB) { const key = keyAt(r.ticks, r.more, n); /* `again`: a crest without a wall is not the one; the ride goes on to the next. */ if (ask.again && key[6] < 45) { m.flat.push([r.ticks[n].t, ...key]); m.far = false; m.near = -1; continue; } m.key = key; m.keyAt = r.ticks[n].t; m.until = r.ticks[n].t + 0.4; } if (r.ticks[n].t >= m.until) r.done = true; }
    } }); }
    return mine.map((m) => { const { r } = m, T = r.ticks, e = r.fell; return r3({ stood: r.stand !== undefined, ...(m.key ? { key: m.key, t: m.keyAt } : {}), wall: m.wall, came: m.near >= 0 ? T[m.near].t : null, fell: e === undefined ? null : T[Math.min(e, T.length - 1)].t, cause: r.cause ?? null, out: r.out, last: T.length ? T[T.length - 1].t : null, begun: m.seer.begun ?? null, most: m.most, ...(m.flat.length ? { flat: m.flat } : {}), ...(trace ? { low: stickSteps(m.sticks, m.legs), path: T.map((x, k) => (k % 6 ? undefined : [x.t, x.above, r.more[k][0], x.pace, x.body, x.face, r.more[k][6], m.sticks[k], ...(ask.more ? [r.more[k][1], r.more[k][2], r.more[k][7], r.more[k][8], x.nose, x.load, x.ahead, r.more[k][9], ...crest(r.more, k)] : [])])).filter(Boolean) } : {}) }); });
  };
  let quiet = Date.now(), served = 0;
  for (;;) {
    if (existsSync(`${J.desk}/stop`) || existsSync(`${J.desk}/stop-${id}`)) break;
    const next = readdirSync(J.desk).filter((f) => /^ask-\d+\.json$/.test(f)).map((f) => Number(f.slice(4, -5))).sort((a, b) => a - b)[0];
    if (next === undefined) { if (Date.now() - quiet > 1.44e7) break; Atomics.wait(idle, 0, 0, 60); continue; }
    const mineNow = `${J.desk}/work-${next}-${id}.json`; try { renameSync(`${J.desk}/ask-${next}.json`, mineNow); } catch { continue; }
    const ask = JSON.parse(readFileSync(mineNow, 'utf8')) as Any, began1 = Date.now(); turnTo(ask.tape);
    const list = ask.rides as Any[], can = list.map((o) => all[ask.tape].get(o.start)).map((s) => (s && s.pop >= 0 ? s : undefined)), go1 = list.map((o, k) => ({ o, s: can[k] })).filter((x) => x.s), out: Any[] = []; for (let i = 0; i < go1.length; i += 60) out.push(...see(go1.slice(i, i + 60).map(({ o, s }) => ({ came: s!, rule: ask.hands[o.hand], errors: o.errors })), !!ask.trace, ask));
    served += out.length; let at = 0; const v = can.map((s) => (s ? out[at++] : { lost: true })); writeFileSync(`${J.desk}/tmp-${id}`, JSON.stringify({ v, seconds: (Date.now() - began1) / 1000 })); renameSync(`${J.desk}/tmp-${id}`, `${J.desk}/tell-${next}.json`); quiet = Date.now();
  }
  say({ kind: 'served', rides: served, seconds: (Date.now() - began) / 1000 }); tape.close(); process.exit(0);
}
if (J.do === 'freelow' || J.do === 'stand') {
  // The fastest a surfer can come to the wall by any hand (`freelow`), from each of J.lows' places (the hands there do not count): first J.plain, one push of the stick let go once with the legs held as long, then a search over the stick at ten moments, the legs at five and the weight forward at four, for the speed over the water with the crest 4.5 m behind, upright, 20 to 42 deg below the crest's line, before a wall.
  // `stand`: J.plain alone, by surfers who press for the stand J.delays s after the cue (the prompt the player sees; the game takes the press before it as well).
  const AT = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2.05, 2.4], LEGS = [0, 0.45, 0.9, 1.4, 2], FORE = [0, 0.5, 1, 1.6], dice = rng(J.seed ?? 5);
  const handOfX = (x: number[]): Any[] => { const v = x.map((k) => Math.max(0, Math.min(1, k))), when = [...new Set([...AT, ...LEGS, ...FORE])].sort((a, b) => a - b), last = (list: number[], t: number, o: number): number => v[o + list.reduce((n, a, i) => (a <= t + 1e-9 ? i : n), 0)]; return when.map((t, i) => { const legs = 2 * last(LEGS, t, AT.length) - 1; return { stick: [2 * last(AT, t, 0) - 1, 0, 0.15], l2: [Math.max(0, -legs), 0, 0.15], r2: [Math.max(0, legs), 0, 0.15], trim: Math.max(0, 2 * last(FORE, t, AT.length + LEGS.length) - 1), ...(i + 1 < when.length ? { until: { since: when[i + 1] } } : {}) }; }); };
  const plainOf = (b: number, d: number, st: string): Any[] => { const legs = { l2: st === 'Crouch' ? 1 : 0, r2: st === 'Low' ? 1 : 0 }; return [...(b ? [{ ...legs, stick: 0, until: { t: b } }] : []), { ...legs, stick: [1, 0, 0.1], until: { t: d } }, { stick: [0, 0, 0.1], l2: 0, r2: 0 }]; };
  const off = (a: Any): number => Math.max(0, a.above + 20, -42 - a.above), well = (a: Any): boolean => arrivesUp(a) && off(a) === 0;
  const costOf = (a: Any): number => (a.t === undefined ? 30 : (arrivesUp(a) ? 0 : 6 + Math.max(0, Math.abs(a.deck) - 30) / 10 + Math.max(0, Math.abs(a.body) - 40) / 10) + 10 - a.through + (off(a) > 0 ? 1 + off(a) / 3 : 0) + Math.max(0, 55 - a.wall) / 10);
  interface Start { l: Low; delay: number; w: Swimmer; zero: number; pop: number; at?: Ride }
  const delays: number[] = J.delays ?? [0], cue = new Map<Low, number>(), swimOf = (l: Low, delay: number): Start => ({ l, delay, w: new Swimmer({ ...sea, startX: sea.startX + WAY * l.place[0], startZ: sea.startZ + l.place[1] }, options, false), zero: NaN, pop: -1 });
  const swimIn = (list: Start[]): Start[] => {
    for (let i = 0; i < head.frames.length && list.some((s) => s.pop === -1); i += 1) { tape.apply(i); const t = sim.solver.time - head.placed; sea.physical.withSurfaceNodeCache(() => { for (const s of list) if (s.pop === -1) {
      if (Number.isNaN(s.zero) && t >= s.l.place[2] - 1e-6) { s.w.place(); s.zero = t; } if (Number.isNaN(s.zero)) continue;
      const due = cue.get(s.l), goal = due === undefined ? Infinity : due + Math.round(s.delay / STEP); let came = false;
      if (i >= goal) came = true; else if (due !== undefined && i >= due) s.w.session.step(STEP, water, { paddle: true, sprint: true, popUp: false, steer: 0 } as Any); else { const k = s.w.step(t - s.zero); if (k === 'lost') { s.pop = -2; say({ kind: 'lost', of: s.l.name, delay: s.delay }); continue; } came = k === 'pop'; }
      if (!came) continue; const shared = [...SHARED, (s.w.session as Any).board.shape] as object[]; s.pop = i; s.at = fresh(forkOf(s.w.session, shared), forkOf(s.w.gauge, shared), new Player({ name: 'x', steps: [{}], trims: false, ends: 6 } as Any), { name: 'x', place: s.l.place, low: [], trims: false });
    } }); }
    return list.filter((s) => s.pop >= 0);
  };
  const first = swimIn(LOWS.map((l) => swimOf(l, 0))); for (const s of first) cue.set(s.l, s.pop); const later = delays.some((d) => d !== 0) ? swimIn(first.flatMap((s) => delays.filter((d) => d !== 0).map((d) => swimOf(s.l, d)))) : [], starts = [...(delays.includes(0) ? first : []), ...later];
  /** Rides from the stand on, all at once, each to 0.75 s after the crest is 4.5 m behind the body. */
  const race = (list: { s: Start; steps: Any[] }[]): Ride[] => {
    const rides = list.map((q) => { const r = copy(q.s.at!); r.hand = new Player({ name: 'free', steps: q.steps, trims: false, ends: 6 } as Any); r.ends = J.watch ?? 4.6; r.steep = true; return { r, pop: q.s.pop }; });
    for (let i = Math.min(...rides.map((q) => q.pop)); i < head.frames.length && rides.some((q) => !q.r.done); i += 1) { tape.apply(i); const t = sim.solver.time - head.placed; sea.physical.withSurfaceNodeCache(() => { for (const q of rides) if (i >= q.pop && !q.r.done) { step(q.r, t, i === q.pop); const m = q.r.more, n = m.length; if ((n > 60 && m[n - 46]?.[0] <= 4.5 && m[n - 1][0] < 4.5) || (q.r.stand === undefined && i > q.pop + 180)) q.r.done = true; } }); }
    return rides.map((q) => q.r);
  };
  const plain = ((J.plain ?? []) as [number, number, string][]).flatMap(([b, d, st]) => starts.map((s) => ({ s, b, d, st, steps: plainOf(b, d, st) })));
  for (let i = 0; i < plain.length; i += 140) { const part = plain.slice(i, i + 140); race(part).forEach((r, k) => { const { s, b, d, st } = part[k], a = arrivalOf(r), T = r.ticks; say({ kind: 'plain', of: s.l.name, delay: s.delay, b, d, st, ...r3(a), stood: r.stand === undefined ? null : r3(r.stand - s.zero), pace: r3(T[2]?.pace ?? null), cost: r3(costOf(a)), ...(well(a) ? { well: 1 } : {}) }); }); }
  if (J.do === 'freelow') {
    const begin = (J.begin as number[]) ?? [...AT.map((t) => (t < 1.4 ? 0.95 : 0.5)), ...LEGS.map((t) => (t < 1.4 ? 0.95 : 0.5)), ...FORE.map(() => 0.4)], find = starts.map(() => new Cma(begin.slice(), 0.25, J.lambda ?? 40, dice)), best = starts.map(() => ({ cost: Infinity, a: {} as Any, x: [] as number[] }));
    for (let g = 0; g < (J.gens ?? 24); g += 1) {
      const xs = find.map((c) => (g === 0 ? [begin, ...c.ask().slice(1)] : c.ask())), list = xs.flatMap((v, k) => v.map((x) => ({ k, x, s: starts[k], steps: handOfX(x) }))), all = race(list).map(arrivalOf);
      find.forEach((c, k) => {
        const at = list.flatMap((q, i) => (q.k === k ? [i] : [])), costs = at.map((i) => costOf(all[i]) + 4 * list[i].x.reduce((n, v) => n + Math.max(0, -v, v - 1) ** 2, 0)); c.tell(at.map((i) => list[i].x), costs);
        for (const i of at) if (costOf(all[i]) < best[k].cost) best[k] = { cost: costOf(all[i]), a: all[i], x: list[i].x };
        say({ kind: 'gen', of: starts[k].l.name, g, sigma: r3(c.sigma), well: at.filter((i) => well(all[i])).length, rides: at.length, middle: r3(costs.slice().sort((a, b) => a - b)[costs.length >> 1]), best: r3({ cost: best[k].cost, ...best[k].a }), x: r3(best[k].x), seconds: Math.round((Date.now() - began) / 1000) });
      });
    }
    best.forEach((b, k) => say({ kind: 'best', of: starts[k].l.name, place: starts[k].l.place, ...r3(b.a), cost: r3(b.cost), x: r3(b.x), low: r3(handOfX(b.x)) }));
  }
  say({ kind: 'done', seconds: (Date.now() - began) / 1000, memory: Math.round(process.memoryUsage().rss / 1e6) }); tape.close(); process.exit(0);
}
if (J.do === 'night') {
  // A wave nobody has ridden (`night.ts`), place by place: how every hand arrives, and where it comes upright, at 5.3 m/s or more over the water and 14 to 42 degrees below the crest's line, each movement of J.set J.tries times with the hand's misses alone.
  const dice = rng(71), mid = (x: number[]): number => x.sort((a, b) => a - b)[x.length >> 1] ?? NaN, set = (J.set as Any[]).map((x) => ({ ...x, plan: { ...x.plan, form: bodyOf(x.plan.x, x.plan.free) } })) as Movement[]; let arrive = 0, well = 0;
  for (const place of new Set(LOWS.map((l) => JSON.stringify(l.place)))) {
    const seeds = seedsOf(LOWS.filter((l) => JSON.stringify(l.place) === place)), fit = seeds.filter((s) => arrivesWell(s.arrival)); arrive += seeds.length; well += fit.length;
    for (const s of seeds) { const { t, above, through, slope, turn, nose, deck, body, wall, closing, fell } = s.arrival; say({ kind: 'low', name: s.of.name, ...r3({ t, above, through, slope, turn, nose, deck, body, wall, closing, fell }), ...(arrivesWell(s.arrival) ? { good: 1 } : {}) }); }
    for (const m of set) for (const s of fit) {
      const v = skills(Array.from({ length: J.tries }, () => ({ seed: s, plan: m.plan, y: [...m.y], hand: { off: r3(-0.15 + 0.2 * dice()), gap: r3(0.25 + 0.25 * dice()) }, miss: {} }))), real = v.filter((d) => d.verdict.whole && d.verdict.nose >= 20 && d.verdict.high >= 0.5);
      say({ kind: 'turn', name: s.of.name, by: m.name, of: v.length, whole: v.filter((d) => d.verdict.whole).length, real: real.length, good: v.filter((d) => d.verdict.good).length, nose: r3(mid(real.map((d) => d.verdict.nose))), at: r3(mid(real.map((d) => d.verdict.high))), up: r3(mid(v.map((d) => d.verdict.up))) });
    }
  }
  say({ kind: 'done', lows: LOWS.length, arrive, good: well, seconds: (Date.now() - began) / 1000, memory: Math.round(process.memoryUsage().rss / 1e6) }); tape.close(); process.exit(0);
}
const seeds = seedsOf(); say({ kind: 'time', what: 'the starts', seconds: r3((Date.now() - began) / 1000) });
/** What the four verdicts make of one ride that went on past them: the turn as each would count it, when and by what each ended it, and how long and how deep in the water the surfer stood on after the game's own verdict. */
function four(r: Ride, begin: number): Any[] {
  const T = r.ticks, end = r.fell ?? T.length;
  return LATE.map((_, k) => {
    const e = Math.min(end, r.late!.at[k] ?? Infinity), v = judge(T, begin < 0 ? T.length : begin, e), first = Math.min(end, r.late!.at[0] ?? Infinity), on = T.slice(first, Math.min(e + 1, T.length));
    return { ...short(v), end: e < T.length || r.fell !== undefined ? r3(T[Math.min(e, T.length - 1)].t - v.at) : null, by: e >= T.length && r.fell === undefined ? '' : (r.late!.at[k] ?? Infinity) <= end ? 'capture' : r.cause, on: r3((e - first) * STEP), hips: r3(Math.max(-9, ...on.map((x) => x.hips))), chest: r3(Math.max(-9, ...on.map((x) => x.chest))), body: r3(Math.max(0, ...on.map((x) => Math.abs(x.body)))) };
  });
}
const stepsOf = (r: Ride, at: number): number[][] => { const n = r.ticks.length - r.tests!.length; return r.tests!.map((x, k) => { const y = r.ticks[n + k]; return r3([y.t - at, y.nose, y.above, y.load, y.body, r.more[n + k][1], y.hips, y.chest, ...x]); }).filter((x) => x[0] > -0.45); };
if (J.do === 'plans') { for (const s of seeds) { const a = s.alone, b = a.more.findIndex((x) => x[4] > 0.5), v = four(a, b); say({ kind: 'plan', name: s.of.name, stand: r3(a.stand), fell: a.fell === undefined ? null : a.ticks[a.fell].t, cause: a.cause, said: a.late!.at.map((k) => (k === undefined ? null : r3(a.ticks[Math.min(k, a.ticks.length - 1)].t))), v, ...((J.steps ?? []).includes(s.of.name) ? { steps: stepsOf(a, v[0].at) } : {}) }); } say({ kind: 'done', seconds: (Date.now() - began) / 1000 }); process.exit(0); }
for (const s of seeds) say({ kind: 'arrival', name: s.of.name, start: s.start, ...r3(s.arrival), stand: r3(s.alone.stand), frames: [s.pop, s.branch], ...pathOf(s) });
let written = 0; const file = J.do === 'arrive' ? undefined : openSync(`${OUT}.f32`, 'w');
/** Writes whole rides down as `flat.ts` does. */
function keep(name: string, list: Done[], more: Any[] = []): void {
  list.forEach((d, i) => {
    const { ride: r } = d, W = COLUMNS.length, flat = new Float32Array(r.rows!.length * W); r.rows!.forEach((row, k) => { flat.set(row, k * W); flat[k * W] = row[0] - head.placed - (r.stand ?? 0); }); const bytes = new Uint8Array(flat.buffer); let left = bytes.length, a = 0; while (left > 0) { const k = writeSync(file!, bytes, a, left); a += k; left -= k; }
    say({ kind: 'ride', wave: J.wave, arm: J.arm ?? 'x', name: list.length > 1 ? `${name}|${i}` : name, plan: { ...d.plan, name: undefined }, placed: head.placed, stand: r.stand ?? null, fell: r.fellAt === undefined || r.stand === undefined ? null : r3(r.fellAt - r.stand), cause: r.cause ?? null, at: written, count: r.rows!.length, button: r3(d.button), thrown: r3(d.thrown), verdict: short(d.verdict), ...(more[i] ?? {}) }); written += r.rows!.length;
  });
}
type Told = { x?: number[]; o?: Record<string, number>; free: boolean };
const xOf = (t: Told): number[] => t.x ?? at(t.o!), kind = (t: Told): Form => { const x = xOf(t); return (x.length === NUMBERS.length ? formOf : x.length === NUMBERS.length + WAITS.length ? waitOf : bodyOf)(x, t.free); };
const home = (s: Seed): boolean => s.start[0] === 0 && s.start[1] === 0, main = seeds.find(home) ?? seeds[0];
if (J.do === 'check') {
  // The same turn twice, once among others and once alone; without the button the copy goes on as the ride it was taken from.
  const f = formOf(at(FORMS.fast1.o), false), g = formOf(at(FORMS.T.o), true), [a, , b] = run([{ seed: main, form: f }, { seed: main, form: g }, { seed: main, form: f }]), [c] = run([{ seed: main, form: f }]), [w] = run([{ seed: main, form: f, whole: true, ends: 4.2 }]), same = (x: Done, y: Done): boolean => { const n = Math.min(x.ride.ticks.length, y.ride.ticks.length, x.ride.fell ?? 1e9, y.ride.fell ?? 1e9, x.ride.would ?? 1e9, y.ride.would ?? 1e9); return n > 100 && JSON.stringify(x.ride.ticks.slice(0, n)) === JSON.stringify(y.ride.ticks.slice(0, n)); };
  say({ kind: 'check', twice: same(a, b), alone: same(a, c), whole: same(a, w), ticks: [a.ride.ticks.length, w.ride.ticks.length], would: a.ride.would ?? null, fell: w.ride.fell ?? null, verdicts: [a, w].map((d) => short(d.verdict)) }); keep(`${J.name}|check`, [w]);
}
if (J.do === 'ride' && J.lows) for (const t of J.turns as Any[]) for (let i = 0; i < seeds.length; i += 24) { const on = seeds.slice(i, i + 24), all = run(on.map((seed) => ({ seed, form: t.x || t.o ? kind(t) : t.form, moved: t.moved, whole: true, ends: t.ends }))); all.forEach((d, k) => keep(`${on[k].of.name}|${t.name}`, [d], [{ turn: t.name, start: on[k].start, low: on[k].of.name }])); }
else if (J.do === 'ride') for (const t of J.turns as Any[]) { const form = t.x || t.o ? kind(t) : (t.form as Form), s = t.start ? seeds.find((k) => k.start[0] === t.start[0] && k.start[1] === t.start[1]) : main; if (s) keep(t.name, run([{ seed: s, form, moved: t.moved, whole: true, ends: t.ends }]), [{ turn: t.name }]); }
if (J.do === 'serve') {
  // A worker of `many.ts`: rides what lies in `desk` (ask-<n>.json: { on: indices of starts, all: [{ x, free, moved }] }) on every seed and lays the verdicts beside it, until it finds `stop`.
  const idle = new Int32Array(new SharedArrayBuffer(4)); writeFileSync(`${J.desk}/here-${J.id}.json`, JSON.stringify(seeds.map((s) => [s.of.name, s.start]))); let quiet = Date.now();
  for (let g = 0; ;) {
    const f = `${J.desk}/ask-${g}.json`;
    if (!existsSync(f)) { if (existsSync(`${J.desk}/stop`) || Date.now() - quiet > 7.2e6) break; Atomics.wait(idle, 0, 0, 100); continue; }
    const ask = JSON.parse(readFileSync(f, 'utf8')) as Any, on = seeds.filter((s) => ask.starts === undefined || ask.starts.some((k: number[]) => k[0] === s.start[0] && k[1] === s.start[1])), shift = (i: number): [number, number] => { const k = ask.moves ? ask.moves[i % ask.moves.length] : 0; return [k * STEP, k * STEP]; }, jobs = (ask.all as Any[]).flatMap((x) => on.map((seed, i) => ({ seed, form: kind(x), moved: x.moved ?? shift(i) }))), out: Verdict[] = [];
    for (let i = 0; i < jobs.length; i += 36) out.push(...run(jobs.slice(i, i + 36)).map((d) => d.verdict));
    writeFileSync(`${J.desk}/tmp-${J.id}`, JSON.stringify({ seeds: on.map((s) => [s.of.name, s.start]), v: ask.all.map((_: Any, k: number) => out.slice(k * on.length, (k + 1) * on.length).map(short)) })); renameSync(`${J.desk}/tmp-${J.id}`, `${J.desk}/tell-${g}-${J.id}.json`); g += 1; quiet = Date.now();
  }
}
if (J.do === 'hold') {
  // A worker of `holds.py`: takes `ask-<n>.json` ({ found: a name in J.founds, rule, rides: [{ s: start, y, miss }], track }) by renaming it, and lays `tell-<n>.json` beside it, until it finds `stop` or `stop-<id>`.
  if (J.lines) Object.assign(LINES, J.lines);
  const idle = new Int32Array(new SharedArrayBuffer(4)), kept = new Map<string, Found>(), zero = new Array<number>(COUNT).fill(0), B = main.t45 - BEFORE;
  const foundFor = (name: string, rule: Rule): Found => {
    const key = `${name} ${JSON.stringify(rule)}`, had = kept.get(key); if (had) return had;
    const told = (J.founds as Any[]).find((f) => f.name === name)!, form = bodyOf(told.x, told.free), button = Math.max(B + 2 * STEP, main.t45 + form.button), thrown = Math.max(button + 0.05, main.t45 + form.button + form.gap), plain = { form, rule, button, thrown, from: B, crest: 0, crestThrow: 0, pitch: 0, rises: 1, lagB: 4 * STEP, lagT: 0, s0: 0, felt: [] } as Found;
    // Or a found ride of another day, as it was kept (`dump.py`): the same measure on another code.
    if (told.kept) { const f = { ...told.kept, form, rule } as Found; kept.set(key, f); return f; }
    // The found turn by the clock, on the found start; with the legs as the rule has them.
    const [d] = holds([{ seed: main, found: { ...plain, rule: { button: 'clock', throw: 'gap', legs: rule.legs } }, y: zero, miss: {} }]), end = Math.min(d.ride.fell ?? Infinity, d.ride.would ?? Infinity, d.ride.ticks.length), f = foundOf(form, rule, d.ride.ticks, d.ride.more.map((x) => x[0]), d.hold.button, d.hold.thrown, B, end);
    kept.set(key, f); return f;
  };
  // Where each start stands as the found button comes, against the found start: m along, up, in; m/s; and its own crest.
  const at = Math.round((J.founds?.[0] ? main.t45 + bodyOf(J.founds[0].x, J.founds[0].free).button : main.t45) / STEP), here = seeds.map((s) => { const a = s.alone.more[at], b = main.alone.more[at]; return { s: s.start, stand: r3(s.alone.stand), t45: r3(s.t45), off: a && b ? r3([11, 12, 13, 14, 15, 16].map((k) => a[k] - b[k])) : null, crest: a && b ? r3(a[0] - b[0]) : null, begins: s.begins }; });
  writeFileSync(`${J.desk}/here-${E.ID ?? J.id ?? 0}.json`, JSON.stringify(here)); let quiet = Date.now(), served = 0;
  for (;;) {
    const next = readdirSync(J.desk).filter((f) => /^ask-\d+\.json$/.test(f)).map((f) => Number(f.slice(4, -5))).sort((a, b) => a - b)[0];
    if (existsSync(`${J.desk}/stop`) || existsSync(`${J.desk}/stop-${E.ID ?? 0}`)) break;
    if (next === undefined) { if (J.once || Date.now() - quiet > 1.44e7) break; Atomics.wait(idle, 0, 0, 60); continue; }
    const mineNow = `${J.desk}/work-${next}-${E.ID ?? 0}.json`; try { renameSync(`${J.desk}/ask-${next}.json`, mineNow); } catch { continue; }
    const ask = JSON.parse(readFileSync(mineNow, 'utf8')) as Any, f = foundFor(ask.found, ask.rule), out: Any[] = [], began1 = Date.now();
    for (let i = 0; i < ask.rides.length; i += 40) for (const d of holds(ask.rides.slice(i, i + 40).map((o: Any) => ({ seed: o.s ? seeds.find((k) => k.start[0] === o.s[0] && k.start[1] === o.s[1])! : main, found: f, y: o.y ?? zero, miss: o.miss ?? {} })))) out.push({ ...short(d.verdict), by: d.by, b: r3(d.hold.button), th: r3(d.hold.thrown), ...(ask.exact ? { exact: [d.hold.button, d.hold.thrown], cost6: d.verdict.cost } : {}), ...(ask.track ? { track: d.ride.ticks.map((x, k) => r3([x.t, x.nose, x.above, x.load, x.body, d.ride.more[k][0], x.face, d.ride.more[k][13]])).slice(Math.max(0, d.ride.ticks.findIndex((x) => x.t >= d.hold.button) - 12)) } : {}) });
    served += out.length; writeFileSync(`${J.desk}/tmp-${E.ID ?? 0}`, JSON.stringify({ v: out, seconds: (Date.now() - began1) / 1000, ...(ask.dump ? { whole: f } : {}), found: { button: f.button, thrown: f.thrown, crest: f.crest, pitch: f.pitch, lagB: f.lagB, lagT: f.lagT } })); renameSync(`${J.desk}/tmp-${E.ID ?? 0}`, `${J.desk}/tell-${next}.json`); quiet = Date.now();
  }
  say({ kind: 'served', rides: served });
}
if (J.do === 'steer') {
  // A server for `steer.py`: ask-<n>.json holds { log, table, rides: [{ s: index of the start, ticks, miss, noise }] }, all of the one turn `J.x`; the answer the verdicts and, with `log`, what was felt and given, ride after ride (`tell-<n>.f32`).
  const idle = new Int32Array(new SharedArrayBuffer(4)), form = kind(J as Any); writeFileSync(`${J.desk}/here.json`, JSON.stringify(seeds.map((s) => s.start))); let quiet = Date.now();
  for (let g = 0; ;) {
    const f = `${J.desk}/ask-${g}.json`; if (!existsSync(f)) { if (existsSync(`${J.desk}/stop`) || Date.now() - quiet > 3.6e6) break; Atomics.wait(idle, 0, 0, 60); continue; }
    const ask = JSON.parse(readFileSync(f, 'utf8')) as Any, rides = ask.rides as Any[], out: Any[] = [], bytes: number[] = [];
    for (let i = 0; i < rides.length; i += 30) for (const d of run(rides.slice(i, i + 30).map((o: Any) => ({ seed: seeds.find((k) => k.start[0] === o.s[0] && k.start[1] === o.s[1])!, form, clock: main, moved: [(o.ticks ?? 0) * STEP, (o.ticks ?? 0) * STEP] as [number, number], hard: ask.hard, given: { miss: o.miss, noise: o.noise, table: ask.table } })))) {
      const st = d.steer!, n = st.felt.length; out.push({ ...short(d.verdict), by: d.by, n, end: Math.min(d.ride.fell ?? 1e9, d.ride.would ?? 1e9, d.ride.ticks.length) - d.ride.ticks.length + n, at: d.verdict.at - d.button });
      if (ask.log) { for (let k = 0; k < n; k += 1) bytes.push(...st.felt[k]); for (let k = 0; k < n; k += 1) bytes.push(...(st.gave[Math.floor(k / 3)] ?? new Array(M).fill(0))); }
    }
    if (ask.log) writeFileSync(`${J.desk}/tell-${g}.f32`, new Uint8Array(new Float32Array(bytes).buffer)); writeFileSync(`${J.desk}/tmp`, JSON.stringify({ raw: RAW, v: out })); renameSync(`${J.desk}/tmp`, `${J.desk}/tell-${g}.json`); g += 1; quiet = Date.now();
  }
}
/** An arrival and twelve small changes of it: the start 3 and 25 cm off along and in with the same keys, button and throw together 0.03 and 0.06 s sooner and later. */
const OFF: [number, number][] = [[0.03, 0], [-0.03, 0], [0, 0.03], [0, -0.03], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]], TICKS = [-4, -2, 2, 4];
const around = (form: Form): Job[] => [{ seed: main, form, hard: true }, ...OFF.flatMap((o) => { const s = seeds.find((k) => k.start[0] === o[0] && k.start[1] === o[1]); return s ? [{ seed: s, form, clock: main, hard: true }] : []; }), ...TICKS.map((k) => ({ seed: main, form, moved: [k * STEP, k * STEP] as [number, number], hard: true }))];
if (J.do === 'firm') for (const t of J.turns as (Told & { name: string })[]) {
  const js = around(kind(t)), all = run(js);
  say({ kind: 'firm', name: t.name, free: t.free ? 1 : 0, ...(t.x ? { x: r3(t.x) } : { o: r3(t.o) }), of: all.length, whole: all.filter((d) => d.verdict.whole).length, good: all.filter((d) => d.verdict.good).length, pass: all.filter((d) => d.verdict.pass).length, level: all.filter((d) => d.verdict.level).length, rides: all.map((d, i) => ({ off: js[i].seed === main ? (js[i].moved ? `${Math.round(js[i].moved![0] * 60)} ticks` : 'own') : js[i].seed.start.join(' '), by: d.by, ...short(d.verdict) })) });
}
if (J.do === 'late') for (const t of J.turns as (Told & { name: string })[]) {
  const js = around(kind(t)).map((j) => ({ ...j, late: 3, tests: true })), all = run(js);
  all.forEach((d, i) => say({ kind: 'late', name: t.name, off: js[i].seed === main ? (js[i].moved ? `${Math.round(js[i].moved![0] * 60)} ticks` : 'own') : js[i].seed.start.join(' '), v: four(d.ride, d.ride.more.findIndex((x) => x[4] > 0.5)), ...(t.name === J.steps && i < 5 ? { steps: stepsOf(d.ride, d.verdict.at) } : {}) }));
  // The same turn ridden with each verdict in earnest: tick for tick the ride above up to its end.
  if (t === J.turns[0]) { const real = run([0, 1, 2].map((late) => ({ ...js[0], late }))); say({ kind: 'real', name: t.name, same: real.map((d, k) => { const n = d.ride.fell ?? d.ride.ticks.length; return n === Math.min(all[0].ride.fell ?? all[0].ride.ticks.length, all[0].ride.late!.at[k] ?? Infinity) && JSON.stringify(d.ride.ticks.slice(0, n)) === JSON.stringify(all[0].ride.ticks.slice(0, n)); }) }); }
}
if (J.do === 'fall') for (const t of J.turns as (Told & { name: string })[]) {
  const js = around(kind(t)).map((j) => ({ ...j, tests: true })), all = run(js);
  all.forEach((d, i) => { const n = d.ride.ticks.length - d.ride.tests!.length; say({ kind: 'fall', name: t.name, off: js[i].seed === main ? (js[i].moved ? `${Math.round(js[i].moved![0] * 60)} ticks` : 'own') : js[i].seed.start.join(' '), by: d.by, v: short(d.verdict), steps: d.ride.tests!.map((x, k) => { const y = d.ride.ticks[n + k]; return r3([y.t - d.verdict.at, y.nose, y.above, y.load, y.body, d.ride.more[n + k][1], y.hips, ...x]); }).filter((x) => x[0] > -0.45) }); });
}
if (J.do === 'search') {
  if (NUMBERS.length >= 2 + PARTS.length * KNOTS) throw new Error('the two kinds of numbers are told apart by their count');
  let rides = 0; const tried: { x: number[]; free: boolean; form: string; cost: number; v: Verdict }[] = [], random = rng(J.random ?? 1), just: On[] = [{ seed: main }];
  // The last climb's three rides: other starts (their mean), or with `sure` the arrival itself a little off, `[along, in, ticks]` with the same keys (the worst of them).
  const three: On[] = J.sure ? (J.sure as number[][]).flatMap(([a, b, k]) => { const s = seeds.find((o) => o.start[0] === a && o.start[1] === b); return s ? [{ seed: s, clock: main, moved: [k * STEP, k * STEP] as [number, number] }] : []; }) : [main, ...seeds.filter((s) => s !== main && (s.start[0] === 0.5 || s.start[0] === -0.5)), ...seeds.filter((s) => s !== main && s.start[0] === 0)].slice(0, 3).map((seed) => ({ seed }));
  const batch = (xs: { x: number[]; free: boolean; form: string }[], on: On[], stage: string): number[] => {
    const all = run(xs.flatMap((x) => on.map((o) => ({ ...o, form: kind(x) })))); rides += all.length;
    return xs.map((x, i) => { const own = all.slice(i * on.length, (i + 1) * on.length), cost = J.sure ? Math.max(...own.map((d) => d.verdict.cost)) : own.reduce((s, d) => s + d.verdict.cost, 0) / on.length; tried.push({ ...x, cost: own[0].verdict.cost, v: own[0].verdict }); say({ kind: 'try', stage, form: x.form, free: x.free ? 1 : 0, cost: r3(cost), x: r3(x.x), v: own.map((d) => short(d.verdict)) }); return cost; });
  };
  // 1. The forms at a grid of moments; or the bodies found before (`bodies`: name to { free, button, gap, parts }), each at so many moments round its own.
  const bodies = J.bodies as Record<string, Any> | undefined, acts = ((J.acts ?? []) as (Told & { form: string })[]).map((a) => ({ ...a, x: xOf(a) })), grid = J.begin ? (J.begin as (Told & { form: string })[]).map((b) => ({ form: b.form, free: b.free, x: xOf(b) })) : bodies ? [...run(acts.map((a) => ({ seed: main, form: formOf(a.x, a.free) }))).map((d, i) => { const b = d.ride.more.findIndex((m) => m[5] > 0); return { form: acts[i].form, free: acts[i].free, x: bodyFrom(acts[i].x, (s) => d.ride.more[Math.min(d.ride.more.length - 1, b + Math.round(s / STEP))][5]) }; }), ...Object.entries(bodies).flatMap(([form, b]) => (b.at as number[]).map((button) => ({ form, free: !!b.free, x: bodyAt({ first: 0, over: 0, share: 1, lead: 0, after: 2, gap: b.gap, button }, b.parts) })))]
    : Object.entries(FORMS).flatMap(([form, { free, o }]) => [-0.2, -0.05, 0.1, 0.25].flatMap((button) => [0.2, 0.35, 0.5].map((gap) => ({ form, free, x: at({ ...o, button, gap }) }))));
  const first: { x: number[]; free: boolean; form: string; cost: number }[] = []; for (let i = 0; i < grid.length; i += 24) { const part = grid.slice(i, i + 24), c = batch(part, just, 'grid'); part.forEach((g, k) => first.push({ ...g, cost: c[k] })); }
  first.sort((a, b) => a.cost - b.cost); const from: typeof first = []; for (const f of first) if (!from.some((g) => g.form === f.form)) from.push(f);
  // 2. From the three best forms on, each by itself. 3. The best of all on, the mean over three starts.
  const climb = (b: { x: number[]; free: boolean; form: string }, sigma: number, lambda: number, rounds: number, on: On[], stage: string): { x: number[]; cost: number } => {
    const c = new Cma(b.x.slice(), sigma, lambda, random, undefined, true); let best = { x: b.x, cost: Infinity };
    for (let g = 0; g < rounds; g += 1) { const xs = c.ask(); if (g === 0) xs[0] = b.x.slice(); const put = xs.map(clamp), cost = batch(put.map((p) => ({ x: p.x, free: b.free, form: b.form })), on, stage); cost.forEach((v, k) => { if (v < best.cost) best = { x: put[k].x, cost: v }; }); c.tell(xs, cost.map((v, k) => v + put[k].pays)); }
    return best;
  };
  const K = J.size ?? 1, [L1, G1, L2, G2] = (J.plan ?? [16, 20, 12, 13]) as number[], found = from.slice(0, J.best ?? 3).map((b) => ({ b, ...climb(b, J.sigma ?? 0.14, L1, Math.round(G1 * K), just, `climb ${b.form}`) })); found.sort((a, b) => a.cost - b.cost);
  const last = climb({ x: found[0].x, free: found[0].b.free, form: found[0].b.form }, J.sigma3 ?? 0.07, L2, Math.round(G2 * K), three, 'three');
  // 4. The best of the one start and the best of the three, ridden whole with the game's own fall test, and twenty neighbours of each.
  const say3 = (name: string, x: number[], free: boolean): void => {
    const form = kind({ x, free }), [w] = run([{ seed: main, form, whole: true }]), d = 2 * STEP, near: Job[] = [-1, 0, 1].flatMap((a) => [-1, 0, 1].filter((b) => a || b).map((b) => ({ seed: main, form, moved: [a * d, b * d] as [number, number] }))); for (const s of seeds) if (s !== main) for (const k of [0, -1, 1]) near.push({ seed: s, form, moved: [k * d, k * d] });
    const v = run(near).map((o) => o.verdict); rides += near.length + 1; keep(`${J.name}|${name}`, [w], [{ x: r3(x), free, near: { of: near.length, pass: v.filter((o) => o.pass).length, loose: v.filter((o) => o.loose).length, good: v.filter((o) => o.good).length, whole: v.filter((o) => o.whole).length, nose: r3(v.map((o) => o.nose)) } }]);
  };
  tried.sort((a, b) => a.cost - b.cost); say3('one', tried[0].x, tried[0].free); say3('three', last.x, found[0].b.free); const p = tried.find((o) => o.v.pass) ?? tried.find((o) => o.v.loose); if (p && p !== tried[0]) say3('first that passes', p.x, p.free);
  say({ kind: 'sum', name: J.name, rides, best: short(tried[0].v), three: r3(last.cost), pass: tried.filter((o) => o.v.pass).length, loose: tried.filter((o) => o.v.loose).length, good: tried.filter((o) => o.v.good).length, whole: tried.filter((o) => o.v.whole).length });
}
if (file !== undefined) closeSync(file);
tape.close();
say({ kind: 'done', seconds: (Date.now() - began) / 1000 });
