/**
 * Sharp top turns with today's Snap, looked for by drawing hands at random: stick, L2, R2 and R1 alone, nothing told from outside.
 * MODE=keep: the game's own sea stepped once from its beginning; for each swell of WAVES the moment it is 36 m out from the game's start is kept (`<OUT>/sea<swell><seed>w<n>.sea.json`, the file the film tool and the page start from).
 * MODE=ride: from such a moment (SEAFILE) PADDLERS surfers paddle in from places drawn near the reef (ALONG, NEARER: ranges, m from the game's start), each pops up at the game's cue, TRUNKS low turns each go on from a copy, and from each low turn
 * every Snap goes on from a copy at the step its button goes down. Nobody moves the water. NEAR (json: a list of plans): instead of drawing, hands close round these (`around` of each), for the second search.
 * MODE=breed: as `ride`, but the water of the wave is written down while the surfers paddle in (TAPE: a folder, removed after it) and GENS generations of hands ride on it again, TOPS low turns with EACH Snaps a generation, the next one's drawn round the cheapest by `judge.ts`'s cost.
 * SEEDS (json: a list of {wave, along, nearer, plans}) says where the surfers wait and the hands it begins with. Every ride is still the hand's alone.
 * The count is `judge.ts`'s, and `sharp` the owner's order: the nose 35 up or more at 0.6 of the height or higher, 45 below in both views within 0.6 s, on loaded feet until level.
 */
import '../../../../../scripts/stability-location';
import { appendFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { forkOf } from '../../../../../scripts/rider-copy';
import { DEG, wrap } from '../../../../../scripts/timing-moments';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { createWaterSample, type SurfWater } from '../../../../../src/physics/SurfWater';
import { SurfZoneRunner } from '../../../../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState, encodeSurfZoneState } from '../../../../../src/wave/surfZoneState';
import { rideLineupAlong, rideLineupOffset } from '../../../../../src/wave/SurfZoneSimulation';
import { Player as Replay, STEP, Tape, optionsOf, type Any } from '../tools/sea';
import { Swimmer, Watch } from '../tools/swim';
import { judge, LINES, type Tick } from './judge';

// The search aims a little past the line of a sharp one, not at the steepest turns of the clips (the judge's own aims): the count stays as it is.
Object.assign(LINES, { nose: 40, high: 0.64, below: 46, soon: 0.5, load: 0.36 });
const E = process.env, swell = E.SWELL as 'medium' | 'big', seed = Number(E.SEED), address = readFileSync(E.ADDRESS!, 'utf8').trim(), WAY = -1, began = Date.now();
(globalThis as Any).location = { search: `?${address.replace(/^\?/, '')}` };
const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any), config: Any = { ...surfZoneConfigFor(settings as Any, seed, true), compute: 'cpu' };
const runner = new SurfZoneRunner(config, { rider: true, stance: 'regular' } as Any) as Any, sim = runner.simulation, physical = runner.water, IDLE = { paddle: false, popUp: false, steer: 0, retry: false };
// PUSH=1 (MODE=breed, one place, one low turn): one surfer leads the way and pushes the water as the game's own does; the copies throw their Snaps on the water that one left.
let pushes = false; const PUSH = E.PUSH === '1', lead = (f: () => void): void => { pushes = PUSH; try { f(); } finally { pushes = false; } };
const water = { sampleAt: (x: number, y: number, z: number, o: Any) => physical.sampleAt(x, y, z, o), surfaceAt: (x: number, z: number) => physical.surfaceAt(x, z), addReaction: (x: number, z: number, a: number, b: number, c: number) => { if (pushes) physical.addReaction(x, z, a, b, c); }, setSampleTime: (o: number) => physical.setSampleTime(o) } as SurfWater;
const sea: Any = { config, sim, physical, water, options: optionsOf(address, swell, seed), startX: runner.focus.x + rideLineupAlong(config), startZ: runner.focus.z - rideLineupOffset(config), direction: (config.directionDegrees * Math.PI) / 180, later: config.cueLater === 'on' };
const say = (s: string): void => console.log(`${((Date.now() - began) / 1000).toFixed(0)} s: ${s}`), r3 = (x: number | undefined): number | null => (x === undefined || !Number.isFinite(x) ? null : Math.round(x * 1000) / 1000);

if (E.MODE === 'keep') {
  const watch = new Watch(sea), want = E.WAVES!.split(',').map(Number); let n = 0, left = want.length; say(`sea ready at ${sim.solver.time.toFixed(2)}, sets ${config.seaSets ?? 'none'}, start ${sea.startX} ${sea.startZ}`);
  while (left > 0) {
    runner.advance(1, IDLE); if (!watch.crest(sim.solver.time)) continue;
    n += 1; say(`swell ${n} at ${sim.solver.time.toFixed(2)}`); if (!want.includes(n)) continue;
    writeFileSync(`${E.OUT}/sea${swell}${seed}w${n}.sea.json`, JSON.stringify({ tick: Math.round(sim.solver.time / STEP), sea: Buffer.from(encodeSurfZoneState(sim.exportState())).toString('base64') })); left -= 1;
  }
  say('done'); process.exit(0);
}

// ---- the hand: each finger a list of [from s after the stand, to, in how many s], eased as `hand.ts`'s
type Go = [at: number, to: number, over: number];
interface Hand { stick: Go[]; l2: Go[]; r2: Go[]; snap: Go[] }
const FINGERS = ['stick', 'l2', 'r2', 'snap'] as const, ease = (x: number): number => x ** 3 * (10 - 15 * x + 6 * x * x);
function at(list: Go[], t: number): number { let now = 0; for (let k = 0; k < list.length && list[k][0] <= t + 1e-9; k += 1) { const [a, to, over] = list[k], until = list[k + 1] && list[k + 1][0] <= t + 1e-9 ? list[k + 1][0] : t; now += (to - now) * ease(Math.max(0, Math.min(1, (until - a + STEP) / over))); } return now; }
/** A hand told in numbers: the low turn (stance, begins, full for, kept after, the stance goes with the stick or with the button), the button, the throw after it, held for, the stance under the Snap and after it. */
interface Plan { stance: 'l2' | 'r2'; begins: number; full: number; keeps: number; waits: boolean; /** Drawn from the wider ranges. */ wide?: boolean; press?: number; after?: number; held?: number; under?: 'none' | 'l2' | 'r2'; then?: 'none' | 'l2' | 'r2';
  /** For the bred hands: how far the stick in the low turn and in the throw (1), when the stance under the Snap is taken, s after the button (0), when the one after it, and when the button is let go, both s after the stick (0). */
  level?: number; thrown?: number; underAt?: number; thenAt?: number; lets?: number }
function handOf(p: Plan): Hand {
  const h: Hand = { stick: [[p.begins, p.level ?? 1, 0.1], [p.begins + p.full, p.keeps, 0.1]], l2: [], r2: [], snap: [] }, off = p.begins + p.full;
  h[p.stance].push([0, 1, 0.1]); if (!p.waits) h[p.stance].push([off, 0, 0.1]);
  if (p.press === undefined) return h;
  const stop = p.press + p.after! + p.held!; h.stick = h.stick.filter((g) => g[0] < p.press!); if (p.keeps > 0 || off > p.press) h.stick.push([Math.max(p.press, 0), 0, 0.1]);
  h.stick.push([p.press + p.after!, -(p.thrown ?? 1), 0.1], [stop, 0, 0.1]); h.snap.push([p.press, 1, 0.1], [stop + (p.lets ?? 0), 0, 0.1]);
  for (const s of ['l2', 'r2'] as const) { const was = at(h[s], p.press - STEP) > 0.5, mid = p.under === s, end = p.then === s; h[s] = h[s].filter((g) => g[0] < p.press!); if (was !== mid) h[s].push([p.press + (p.underAt ?? 0), mid ? 1 : 0, 0.1]); if (mid !== end) h[s].push([Math.max(stop + (p.thenAt ?? 0), p.press + (p.underAt ?? 0) + STEP), end ? 1 : 0, 0.1]); }
  return h;
}
let state = (Number(E.DRAW ?? 1) * 7919 + seed * 104729 + Number(E.WAVE) * 1299709 + (swell === 'big' ? 15485863 : 0)) >>> 0;
const rnd = (): number => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, span = (a: number, b: number): number => Math.round((a + (b - a) * rnd()) * 1000) / 1000, one = <T>(l: readonly T[]): T => l[Math.floor(rnd() * l.length)];

interface Ride { plan: Plan; id: string; hand: Hand; session: Any; gauge: Any; from: number; pop: number; place: Place; stand?: number; ticks: Tick[]; lies: number[][]; keys: number[][]; fell?: number; cause?: string; pressed?: number; about?: Any; after: number; done: boolean; told?: number; kids: number; waits?: Plan[]; wall: number; reach: number; walls: number }
interface Place { along: number; nearer: number; x: number; z: number; crest: number; placed: number; swimmer?: Swimmer; done: boolean; near?: Plan[] }
const sample = createWaterSample(), spot = createWaterSample(), p0 = new Vector3(), q0 = new Vector3(), deep = (v: { x: number; y: number; z: number }): number => water.surfaceAt(v.x, v.z) - v.y;
function steepest(f: Any, c: { x: number; z: number }, from: number, to: number): number { let most = -90; const n = Math.max(1, Math.round((to - from) / 0.4)); for (let k = 0; k <= n; k += 1) { const m = from + ((to - from) * k) / n, x = c.x + f.directionX * m, z = c.z + f.directionZ * m, w = water.sampleAt(x, water.surfaceAt(x, z), z, spot); most = Math.max(most, Math.atan2(w.normalX * f.directionX + w.normalZ * f.directionZ, w.normalY) * DEG); } return most; }
/** The crest in front of the body (m) and how fast it comes (m/s), a line through the last sixteen ticks. */
function crest(T: readonly Tick[], behind: (k: Tick) => number): [number, number] { let n = 0, x = 0, y = 0, xx = 0, xy = 0; const i = T.length - 1; for (let k = Math.max(0, i - 15); k <= i; k += 1) { const v = behind(T[k]), t = k - i; if (!Number.isFinite(v)) continue; n += 1; x += t; y += v; xx += t * t; xy += t * v; } const d = n * xx - x * x, c = d > 0 ? (n * xy - x * y) / d : 0; return n ? [(y - c * x) / n, -c / STEP] : [99, 0]; }
const emit = (o: unknown): void => appendFileSync(E.OUT!, `${JSON.stringify(o)}\n`), LAST = Number(E.LAST ?? 3), KIDS = Number(E.KIDS ?? 10), CHANCE = Number(E.CHANCE ?? 0.3);
let count = 0;
function go(r: Ride, t: number, pop: boolean): void {
  const { session } = r, { board, rider } = session, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55), on = session.phase === 'standing', since = r.stand === undefined ? 0 : t - r.stand;
  const held = on ? (Object.fromEntries(FINGERS.map((k) => [k, at(r.hand[k], since)])) as Record<(typeof FINGERS)[number], number>) : { stick: 0, l2: 0, r2: 0, snap: 0 };
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}) } as Any);
  if (session.phase === 'standing') r.stand ??= t;
  if (r.stand === undefined) { if (t > r.pop + 3 || !rider.attached) r.done = true; return; }
  const key = [held.stick, held.l2, held.r2, held.snap].map((v) => Math.round(v * 1e4) / 1e4), last = r.keys[r.keys.length - 1]; if (on && (!last || key.some((v, i) => v !== last[i + 1]))) r.keys.push([Math.round(Math.max(0, since - 0.002) * 1e4) / 1e4, ...key]);
  const c = board.centerOfMass, q = board.orientation, v = board.velocity, hips = session.renderPoint(0, p0), nx = 2 * (q.x * q.z + q.w * q.y), ny = 2 * (q.y * q.z - q.w * q.x), nz = 1 - 2 * (q.x * q.x + q.y * q.y), above = Math.atan2(-nz, -nx) * DEG, was = r.ticks[r.ticks.length - 1], u = water.sampleAt(board.position.x, board.position.y, board.position.z, sample), wet = u.outsideDomain ? 0 : 1, F = rider.contact.force;
  const dHips = deep(hips), dChest = deep(session.renderPoint(1, q0)); q0.set(0, 0, -0.889).applyQuaternion(q).add(board.position);
  r.ticks.push({ t: t - r.stand, nose: Math.atan2(ny, -nx) * DEG, above: was ? was.above + wrap(above - was.above) : above, seen: Math.hypot(nx, ny), load: rider.attached ? Math.hypot(F.x, F.y, F.z) / (rider.mass * 9.81) : NaN, face: f.valid ? f.faceFraction : NaN, ahead: f.valid ? f.aheadOfCrest : NaN, pace: Math.hypot(v.x - wet * u.flowX, v.y - wet * u.flowY, v.z - wet * u.flowZ), body: Math.atan2(hips.z - c.z, hips.y - c.y) * DEG, hips: dHips, chest: dChest, tail: deep(q0) });
  r.lies.push([nx, ny, nz, f.valid ? f.faceHeight : NaN, rider.balanceReserve ?? 1, c.x, c.z]);
  if (!rider.attached && r.fell === undefined) { r.fell = r.ticks.length - 1; r.cause = `${session.separation ?? '?'} ${rider.fallTest ?? ''}`.trim(); }
  if (r.fell !== undefined && (r.after += 1) > 3) r.done = true;
  const now = r.ticks[r.ticks.length - 1], lost = f.valid && f.aheadOfCrest < -2.5;
  if (r.plan.press === undefined) {
    // A low turn: where the crest comes in 0.25 to 0.95 s and steep water stands in front of it, a press now and then, each on a copy.
    if (r.fell !== undefined || lost || since > 7) { r.done = true; return; }
    const ahead = f.valid ? f.aheadOfCrest : NaN, [d, comes] = crest(r.ticks, (k) => k.ahead), s = comes > 0.5 ? d / comes : 99;
    if (r.waits) { for (const p of r.waits.filter((p) => Math.abs(p.press! - since - STEP) < STEP / 2)) kid(r, p, t, s, d, comes, ahead, f); if (since > Math.max(...r.waits.map((p) => p.press!))) r.done = true; return; }
    if (since < 0.9 || s < (r.plan.wide ? 0.1 : 0.3) || s > (r.plan.wide ? 1.1 : 0.9) || now.above < -70) return;
    if (r.ticks.length % 3 === 0) { r.wall = Number.isFinite(ahead) ? steepest(f, c, -ahead, 4.8 - ahead) : -90; if (r.wall >= 45) r.walls += 1; } if (r.wall < 35) return;
    r.reach = Math.max(r.reach, now.face || 0);
    if (r.kids < KIDS && rnd() < CHANCE) kid(r, { ...r.plan, press: since + STEP, after: r.plan.wide ? span(0, 0.5) : span(0.2, 0.4), held: span(0.3, 1), under: one(['none', 'none', 'l2', 'r2'] as const), then: one(['none', 'l2', 'r2'] as const) }, t, s, d, comes, ahead, f);
  } else if (lost || since > r.plan.press + LAST) r.done = true;
}
function kid(r: Ride, plan: Plan, t: number, s: number, d: number, comes: number, ahead: number, f: Any): void {
  r.kids += 1; const c = r.session.board.centerOfMass, now = r.ticks[r.ticks.length - 1]; plan.press = Math.round(plan.press! * 1e4) / 1e4;
  rides.push({ ...r, plan, hand: handOf(plan), session: forkOf(r.session, [...shared, r.session.board.shape]), gauge: forkOf(r.gauge, shared), ticks: r.ticks.slice(), lies: r.lies.slice(), keys: r.keys.slice(), pressed: r.ticks.length, waits: undefined, about: { s: r3(s), crest: r3(d), comes: r3(comes), wall: r3(Number.isFinite(ahead) ? steepest(f, c, -ahead, 4.8 - ahead) : NaN), above: r3(now.above), nose: r3(now.nose), face: r3(now.face), pace: r3(now.pace), body: r3(now.body) }, id: `${r.id}.${r.kids}` });
}
function tell(r: Ride): void {
  if (r.plan.press === undefined || r.pressed === undefined) { if (r.plan.press === undefined) emit({ kind: 'low', wave: Number(E.WAVE), id: r.id, plan: r.plan, kids: r.kids, walls: r.walls, fell: r.fell === undefined ? null : r3(r.ticks[r.fell].t), stand: r3(r.stand) }); return; }
  const T = r.ticks, fell = r.fell ?? T.length, v = judge(T, r.pressed, fell), top = T.findIndex((k) => k.t === v.at); count += 1;
  let quick = 0, k20 = -1, down = top; for (let i = Math.max(0, top - 6); i + 6 < fell && T[i].t < v.at + 0.8; i += 1) { const a = r.lies[i], b = r.lies[i + 6]; quick = Math.max(quick, Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * DEG / 0.1); }
  for (let i = top; i >= 0 && i < fell; i += 1) if (T[i].nose <= -20 && T[i].above <= -10) { k20 = T[i].t - v.at; break; }
  for (let i = top; i >= 0 && i < Math.min(fell, top + 48); i += 1) if (T[i].nose < T[down].nose) down = i;
  const sharp = v.level && v.nose >= 35 && v.high >= 0.6 && (v.both45 ?? 9) <= 0.6, real = v.whole && v.nose >= 20 && v.high >= 0.5;
  const row: Any = { kind: 'ride', wave: Number(E.WAVE), id: r.id, along: r3(r.place.along), nearer: r3(r.place.nearer), placed: r.from, start: [r.place.x, r.place.z], stand: r3(r.stand), plan: r.plan, about: r.about, nose: r3(v.nose), high: r3(v.high), at: r3(v.at), above: r3(v.above), level: v.level, toLevel: r3(v.toLevel), to45: r3(v.to45), both45: r3(v.both45), to20: k20 < 0 ? null : r3(k20), lowest: r3(top < 0 ? NaN : T[down].nose), whole: v.whole, real, sharp, dry: v.dry, cost: r3(v.cost), quick: r3(quick), pace: r3(top < 0 ? NaN : T[top].pace), faceHeight: r3(top < 0 ? NaN : r.lies[top][3]), least: r3(v.least), most: r3(Math.max(...T.slice(r.pressed, fell).map((k) => k.load || 0))), deepest: r3(Math.max(...T.slice(Math.max(0, top), Math.min(fell, top + 36)).map((k) => Math.max(k.hips, k.chest)))), fell: r.fell === undefined ? null : r3(T[r.fell].t), cause: r.cause ?? null, up: r3(T[fell - 1].t - v.at) };
  if (BREED) costs.push({ cost: v.cost - 2 * Math.min(1, v.up), r });
  if (v.level && v.nose >= 18 && v.high >= 0.4) row.keys = r.keys; emit(row);
}
// ---- the sea and its surfers
const BREED = E.MODE === 'breed', seeds = E.SEEDS ? (JSON.parse(readFileSync(E.SEEDS, 'utf8')) as Any[]).filter((p) => p.wave === Number(E.WAVE)) : undefined, ready: { place: Place; session: Any; gauge: Any; t: number; frame: number }[] = []; let tape: Tape | undefined, frames = 0, replay: Replay | undefined; const costs: { cost: number; r: Ride }[] = [];
const shared = [water, physical, sim, sim.solver, config] as object[], kept = JSON.parse(readFileSync(E.SEAFILE!, 'utf8')); sim.importState(decodeSurfZoneState(new Uint8Array(Buffer.from(kept.sea, 'base64'))));
const range = (s: string): [number, number] => s.split(':').map(Number) as [number, number], [a0, a1] = range(E.ALONG ?? '34:50'), [n0, n1] = range(E.NEARER ?? '33:50'), near = E.NEAR ? (JSON.parse(readFileSync(E.NEAR, 'utf8')) as Any[]).filter((p) => p.wave === Number(E.WAVE)) : undefined;
const places: Place[] = (seeds ?? near ?? Array.from({ length: Number(E.PADDLERS ?? 10) }, () => ({ along: span(a0, a1), nearer: span(n0, n1) }))).map((p: Any) => ({ along: p.along, nearer: p.nearer, near: p.plans, x: sea.startX + WAY * p.along, z: sea.startZ + p.nearer, crest: sea.startZ - 36, placed: NaN, done: false }));
writeFileSync(E.OUT!, ''); emit({ kind: 'sea', swell, seed, wave: Number(E.WAVE), tick: kept.tick, draw: E.DRAW ?? 1, seafile: E.SEAFILE!.split('/').pop(), start: [sea.startX, sea.startZ] });
const box: [number, number, number, number] = [sea.startX - Math.max(...places.map((p) => p.along)) - (PUSH ? 92 : 62), sea.startX - Math.min(...places.map((p) => p.along)) + 16, Math.min(...places.map((p) => p.z)) - 50, Math.max(...places.map((p) => p.z)) + 95];
let rides: Ride[] = [], pace = 8; const T0 = sim.solver.time;
const follow = (x: number, z: number): number => { let best = -Infinity, where = z; for (let k = -10; k <= 10; k += 1) { const y = water.surfaceAt(x, z + 0.1 * k); if (y > best) { best = y; where = z + 0.1 * k; } } return where; };
while ((places.some((p) => !p.done) || rides.length || (BREED && ready.length)) && sim.solver.time < T0 + 40) {
  runner.advance(1, IDLE); const now = sim.solver.time;
  if (BREED && ready.length && places.every((p) => p.done) && now > Math.max(...ready.map((k) => k.place.placed + k.t)) + Number(E.HOLD ?? (PUSH ? 10 : 8.5))) break;
  if (tape) { tape.frame(...box); frames += 1; }
  physical.withSurfaceNodeCache(() => {
    const before = places[0].crest; for (const o of places) if (!o.swimmer) o.crest = follow(o.x, o.crest + 0.7 * pace * STEP); if (!places[0].swimmer) pace += 0.02 * ((places[0].crest - before) / STEP - pace);
    for (const [k, o] of places.entries()) {
      if (o.done) continue; if (!o.swimmer) { if (o.crest < o.z - 36) { if (now > T0 + 25) o.done = true; continue; } begin(); o.placed = now; o.swimmer = new Swimmer({ ...sea, startX: o.x, startZ: o.z }); }
      const t = now - o.placed; let came: 'pop' | 'lost' | undefined; lead(() => { came = o.swimmer!.step(t); }); if (!came) continue; o.done = true; if (came === 'lost') { emit({ kind: 'lost', wave: Number(E.WAVE), along: o.along, nearer: o.nearer }); continue; }
      if (BREED) {
        const { session, gauge } = o.swimmer; ready.push({ place: o, session: forkOf(session, [...shared, session.board.shape]), gauge: forkOf(gauge, shared), t, frame: frames - 1 });
        if (PUSH) { const plan = o.near![0], r: Ride = { plan, id: 'lead', hand: handOf(plan), session, gauge, from: o.placed, pop: t, place: o, ticks: [], lies: [], keys: [], after: 0, done: false, kids: 0, wall: -90, reach: 0, walls: 0 }; r.pressed = Math.round(plan.press! / STEP); rides.push(r); lead(() => go(r, t, true)); }
        continue;
      }
      const { session, gauge } = o.swimmer, lows = new Map<string, Plan[]>();
      if (o.near) for (const p of o.near) { const id = JSON.stringify([p.stance, p.begins, p.full, p.keeps, p.waits, p.wide ?? false, p.level ?? 1]); lows.set(id, [...(lows.get(id) ?? []), p]); }
      else for (let n = 0; n < Number(E.TRUNKS ?? 5); n += 1) { const wide = n % 2 === 1; lows.set(JSON.stringify([one(['l2', 'r2'] as const), rnd() < 0.5 ? 0.05 : span(0, wide ? 1.2 : 0.5), wide ? span(0.8, 2.8) : span(1, 1.6), rnd() < 0.7 ? 0 : span(0.2, wide ? 0.7 : 0.45), rnd() < 0.5, wide, 1]), []); }
      for (const [id, kids] of lows) { const [stance, begins, full, keeps, waits, wide, level] = JSON.parse(id) as [any, number, number, number, boolean, boolean, number], plan: Plan = { stance, begins, full, keeps, waits, wide, ...(level === 1 ? {} : { level }) }, r: Ride = { plan, id: `${k}.${n36(id)}`, hand: handOf(plan), session: forkOf(session, [...shared, session.board.shape]), gauge: forkOf(gauge, shared), from: o.placed, pop: t, place: o, ticks: [], lies: [], keys: [], after: 0, done: false, kids: 0, wall: -90, reach: 0, walls: 0, ...(o.near ? { waits: kids } : {}) }; rides.push(r); go(r, t, true); }
    }
    for (const r of [...rides]) if (!r.done && now - r.from > r.pop + 1e-9) lead(() => go(r, now - r.from, false));
    for (const r of rides) if (r.done) tell(r); rides = rides.filter((r) => !r.done);
  });
}
// The water is written down from the first surfer's crest on.
function begin(): void { if (BREED && !tape) { tape = new Tape(sim, E.TAPE!, { seed, wave: Number(E.WAVE), placed: sim.solver.time, startX: sea.startX, startZ: sea.startZ }); } }
if (BREED) breed();
function breed(): void {
  tape!.close(1); say(`${ready.length} of ${places.length} stand ready, ${frames} steps of water`);
  const GENS = Number(E.GENS ?? 10), TOPS = Number(E.TOPS ?? 10), EACH = Number(E.EACH ?? 28), gauss = (): number => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()), cut = (x: number, a: number, b: number): number => Math.round(Math.max(a, Math.min(b, x)) * 1000) / 1000, STANCES = ['none', 'l2', 'r2'] as const;
  const key = (p: Plan): string => JSON.stringify([p.stance, p.begins, p.full, p.keeps, p.waits, p.level ?? 1]);
  /** A low turn near another: one that ends on the same wave a little otherwise. */
  const low = (p: Plan, w: number): Plan => ({ ...p, stance: rnd() < 0.08 * w ? one(['l2', 'r2'] as const) : p.stance, begins: cut(p.begins + 0.12 * w * gauss(), 0, 1.6), full: cut(p.full + 0.15 * w * gauss(), 0.6, 3.5), keeps: rnd() < 0.3 ? cut(p.keeps + 0.2 * w * gauss(), 0, 0.9) : p.keeps, waits: rnd() < 0.15 * w ? !p.waits : p.waits, level: cut((p.level ?? 1) + 0.12 * w * gauss(), 0.5, 1) });
  const top = (p: Plan, w: number): Plan => ({ ...p, press: cut(p.press! + 0.08 * w * gauss(), 0.8, 7), after: cut(p.after! + 0.08 * w * gauss(), 0, 0.7), held: cut(p.held! + 0.15 * w * gauss(), 0.1, 1.3), thrown: cut((p.thrown ?? 1) + 0.12 * w * gauss(), 0.5, 1), under: rnd() < 0.12 * w ? one(STANCES) : p.under, then: rnd() < 0.12 * w ? one(STANCES) : p.then, underAt: cut((p.underAt ?? 0) + 0.08 * w * gauss(), 0, 0.6), thenAt: cut((p.thenAt ?? 0) + 0.1 * w * gauss(), -0.6, 0.5), lets: cut((p.lets ?? 0) + 0.08 * w * gauss(), -0.4, 0.2) });
  let best: { cost: number; plan: Plan; k: number }[] = ready.flatMap((a, k) => ((a.place.near ?? []) as Any[]).map((p) => ({ cost: 30, plan: p as Plan, k })));
  for (let g = 0; g < GENS; g += 1) {
    const w = g === 0 ? 0.6 : Math.max(0.25, 1.1 - g / GENS), jobs: { k: number; plan: Plan; kids: Plan[] }[] = [], pick = best.slice(0, 24);
    for (let n = 0; n < TOPS; n += 1) { const e = pick[g === 0 ? n % pick.length : Math.min(pick.length - 1, Math.floor(pick.length * rnd() ** 1.6))], trunk = PUSH || n % 3 === 0 ? e.plan : low(e.plan, w); jobs.push({ k: e.k, plan: trunk, kids: Array.from({ length: EACH }, (_, i) => top(i === 0 ? { ...trunk } : { ...trunk, ...(rnd() < 0.2 ? tail(one(pick).plan, e.plan) : {}) }, i === 0 ? 0 : rnd() < 0.5 ? w : 0.35 * w)) }); }
    costs.length = 0; rides = []; replay?.close(); replay = new Replay(sim, E.TAPE!, Number(E.WAVE)); const t0 = replay.head.frames[0].t; let quickest = 0;
    for (let i = 0; i < replay.head.frames.length; i += 1) {
      replay.apply(i); const now = replay.head.frames[i].t;
      physical.withSurfaceNodeCache(() => {
        for (const [j, job] of jobs.entries()) { const a = ready[job.k]; if (a.frame !== i) continue; const plan: Plan = { ...job.plan, press: undefined, after: undefined, held: undefined, under: undefined, then: undefined }, r: Ride = { plan, id: `g${g}.${j}`, hand: handOf(plan), session: forkOf(a.session, [...shared, a.session.board.shape]), gauge: forkOf(a.gauge, shared), from: a.place.placed, pop: a.t, place: a.place, ticks: [], lies: [], keys: [], after: 0, done: false, kids: 0, wall: -90, reach: 0, walls: 0, waits: job.kids.map((p) => ({ ...p, press: Math.round(p.press! * 60) / 60 })) }; rides.push(r); go(r, a.t, true); }
        for (const r of [...rides]) if (!r.done && now - r.from > r.pop + 1e-9) { const c = r.session.board.centerOfMass; if (!replay!.inside(c.x, c.z)) { r.done = true; continue; } go(r, now - r.from, false); }
        for (const r of rides) if (r.done) tell(r); rides = rides.filter((r) => !r.done);
      });
      if (i > Math.max(...ready.map((a) => a.frame)) && !rides.length) break;
    }
    void t0; void quickest;
    const all = [...best, ...costs.map(({ cost, r }) => ({ cost, plan: r.plan, k: ready.findIndex((a) => a.place === r.place) }))].sort((a, b) => a.cost - b.cost), per = new Map<string, number>(); best = [];
    for (const e of all) { const id = `${e.k}${key(e.plan)}`, n = per.get(id) ?? 0; if (n >= (PUSH ? 40 : 4) || best.length >= 40) continue; per.set(id, n + 1); best.push(e); }
    say(`generation ${g}: ${costs.length} Snaps, cheapest ${best.slice(0, 5).map((e) => e.cost.toFixed(2)).join(' ')}`);
  }
  replay?.close(); rmSync(`${E.TAPE}/w${E.WAVE}.bin`, { force: true }); rmSync(`${E.TAPE}/w${E.WAVE}.steep`, { force: true }); rmSync(`${E.TAPE}/w${E.WAVE}.json`, { force: true });
}
/** The Snap of one hand, told against the button, behind the low turn of another. */
function tail(p: Plan, q: Plan): Partial<Plan> { return { press: q.press, after: p.after, held: p.held, under: p.under, then: p.then, thrown: p.thrown, underAt: p.underAt, thenAt: p.thenAt, lets: p.lets }; }
function n36(s: string): string { let h = 7; for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h.toString(36); }
emit({ kind: 'done', rides: count, seconds: Math.round((Date.now() - began) / 1000) }); say(`${count} Snaps`); process.exit(0);
