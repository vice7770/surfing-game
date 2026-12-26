/**
 * Step A of order 24: hands that bring the game's own surfer to the wall, on the running sea. The program of the first turn's counts (`first-turn-new-waves/turn.ts` on `claude/stand-depth`) with other hands and other things written down: one surfer
 * of each wave and start paddles in as the game's does, at the pop-up they become one copy a hand (`hands/fork.ts`); all read the water and nobody pushes it, so one sea serves them all.
 *   env ADDRESS=<file> KEYS=<file> SWELL=big SEED=1 PERIODS=11 STARTS=@-20:0,@-50:0 HANDS=<json file> RIDE=20 [MINUTES=<no new wave after so many>] [WAVES=2,5] OUT=<jsonl> [FELT=<jsonl>] [KEEP=<folder/name>] node dist/wall-turn/climbs.mjs
 * FELT (a file, or `out`: into OUT itself, as rows that are lists): ten times a second everything that `sense` tells of a surfer who is in front of the standing wall, with the wall there (`arrivals.ts` reads which of these moments a known ride can be ridden from). KEEP: the sea's walls as `keep.ts` writes them, from the same run,
 * so an arrival can be ridden on on the very wave it came on.
 * HANDS: a list of `{ name, hold: 'l2' | 'r2' | 'none', from, drive }`; `drive`: a name of `hands/drives.ts`, or `{ low, green, up, aim, far, near, base }`: the surfer goes down with the nose `low` degrees off the beach until the white's end is `green` m
 * or less away and the crest `up` m behind; then the stick goes all the way over toward the wave until the nose is about to be `aim` degrees round, and that way is held. Whoever is `far` m in front of the crest before the white has come rides along with
 * the hand `base`, and goes down again (`near` m or less in front of the crest) when the white is there and the wall stands. Lengths are told for a wall of 1.95 m.
 * STARTS: `@<x>:<z>[:<angle>]`: so far from the game's own start, m; `angle`: the board points so many degrees off the beach, toward the side the wave opens to, while the surfer paddles (he keeps that line by himself): a take-off at an angle.
 * LIST=<json: [{ wave, x, z, at, angle }]> [REST=15] in place of STARTS: surfers who wait for one wave each at a place of their own (`Waits` below); `wave` is whatever number they are to be told by, `start` their place in the list by time.
 * PLACES=<json: [{ x, z, angle }]> [REST=15] [TO=205]: the same for every wave that comes to these places until TO: the sea is first run once with nobody in it, to know when each crest comes; `wave` is then the crest's number at that place, and `sea` in the row `goes` the water's height 36 m behind it at that moment in both runs (the same, or the two seas are not one).
 * FLICKS=<json: a list of `Flick`> FOUND=<json: rows of the found ride's first second: s, m/s through the water, nose, m in front of the crest, m along from the white's end, lean; for a wall of 1.87 m>: the surfer is copied a second time when he rides beside the
 * standing wall (5 to 16 m along from the white's end, where the wall isn't steep yet: it has 0.8 of its steep shape up to 4.5 m from the white and nothing past 10; nose 40 degrees or more off the beach, crest 3 to 7.5 m behind him), into one copy a flick of the hand: each lets the white come its own way and
 * is ridden 7 s on at most; his first hand rides on too. `Flick` says what a hand does, `flick`, `cross`, `best` and `flicked` tell what comes of it.
 * Rows: control; goes (LIST, PLACES: where a waiting surfer lies when he begins to paddle, and how far the water took him, m); stand; foot (each time the board comes up through 0.12 of the wall's height, where the wall has 0.8 of its shape); near (how close the ride came to the place from which the found ride climbs, and the whole surfer there, as `sense` tells
 * them); p (five a second); end; done.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../../../../src/wave/SurfZoneSimulation';
import { W, sense } from './answers';
import { WaveKeeper } from './keepOne';
import { SeaRide, SeaWall } from './onSea';
import { drive, driveStick, type Drive } from './hands/drives';
import { fork } from './hands/fork';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
/** `drop`: so near the white's end has come when he lets himself down the wave to turn up (none: 1 m more than `green`, where he turns). */
interface Wait { drop?: number; low: number; green: number; up: number; aim: number; far: number; near: number; base: string }
interface Hand { name: string; hold?: 'l2' | 'r2' | 'none'; from?: number; drive: string | Wait }
/** What the hand does from the moment he rides beside the wall: until the white's end is `green` m away the nose goes to `low` degrees off the beach (under 0: back toward the white), the weight to `trim` (-1 back, 1 forward), the button is `hold`; from then on the nose is held at `aim` degrees with R2, the weight even. Lengths are for a wall of 1.87 m. */
interface Flick { name: string; low: number; trim: number; hold: 'l2' | 'r2' | 'none'; green: number; aim: number }
/** Where a copy is told: each time the white's end comes so near, m (for a wall of 1.87 m). */
const MARKS = [6, 5, 4.5, 4, 3.5, 3, 2.5];
const E = process.env, OUT = E.OUT!, FELT = E.FELT === 'out' ? OUT : E.FELT, STEP = 1 / 60, DEG = 180 / Math.PI, way = -1, SWELL = (E.SWELL ?? 'big') as Any, SEED = Number(E.SEED ?? 1), RIDE = Number(E.RIDE ?? 20), PERIODS = Number(E.PERIODS ?? 11), q0 = Number(E.HIGH ?? (SWELL === 'big' ? 1.95 : 1.42)) / 1.95, ONLY = E.WAVES?.split(',').map(Number);
/** A place where a surfer lies and waits for one wave: he is put there at rest `REST` s before `at`, the moment his wave's crest is 36 m behind that place, and only then begins to paddle; until then he goes where the water takes him. */
interface Waits { wave: number; x: number; z: number; at: number; angle?: number; level?: number }
const REST = Number(E.REST ?? 15);
const HANDS = JSON.parse(readFileSync(E.HANDS!, 'utf8')) as Hand[], FLICKS = E.FLICKS ? (JSON.parse(readFileSync(E.FLICKS, 'utf8')) as Flick[]) : undefined, FOUND = E.FOUND ? (JSON.parse(readFileSync(E.FOUND, 'utf8')) as number[][]) : []; (globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any), config: Any = { ...surfZoneConfigFor(settings as Any, SEED, true), compute: 'cpu' }, opts: Any = {}; for (const key of readFileSync(E.KEYS!, 'utf8').split(',')) if (config[key] !== undefined) opts[key] = config[key];
/** Every crest that passes 36 m behind one of these places until `to` s, by the same rule as for the starts: the sea is run once with nobody in it. */
function crestsAt(places: { x: number; z: number; angle?: number }[], to: number): Waits[] {
  const alone = new SurfZoneSimulation(config), solver = alone.solver as Any, level = PhysicalSurfWater.forSimulation(alone, undefined, 1), out: Waits[] = [], seen = places.map(() => [] as number[]), was = places.map(() => -1e9), n = places.map(() => 0), half = Math.round((0.5 * config.peakPeriod) / STEP);
  while (solver.time < to) {
    alone.step(STEP); const t = solver.time as number;
    places.forEach((p, i) => { const h = seen[i]; h.push(level.surfaceAt(p.x, p.z - 36)); if (h.length > half) h.shift(); const m = h.length; if (m >= 3 && h[m - 2] > h[m - 3] && h[m - 2] >= h[m - 1] && h[m - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - was[i] > 0.4 * config.peakPeriod) { was[i] = t; n[i] += 1; out.push({ wave: n[i], x: p.x, z: p.z, at: t, angle: p.angle ?? 0, level: h[m - 1] }); } });
  }
  return out;
}
const first = Date.now(), LIST = (E.LIST ? (JSON.parse(readFileSync(E.LIST, 'utf8')) as Waits[]) : E.PLACES ? crestsAt(JSON.parse(readFileSync(E.PLACES, 'utf8')) as Waits[], Number(E.TO ?? 205)) : undefined)?.sort((a, b) => a.at - b.at); if (E.PLACES) console.log(`${LIST!.length} crests at ${new Set(LIST!.map((w) => `${w.x},${w.z},${w.angle}`)).size} places, ${((Date.now() - first) / 60000).toFixed(1)} min`);
const sim = new SurfZoneSimulation(config), s = sim.solver as Any, physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const water: SurfWater = { sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => physical.setSampleTime(o) };
const r = (v: number | undefined, n = 2): number | null => (v === undefined || !Number.isFinite(v) ? null : Number(v.toFixed(n))), clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)), emit = (o: unknown): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
const felt: string[] = [], pour = (): void => { if (felt.length) appendFileSync(FELT!, `${felt.join('\n')}\n`); felt.length = 0; }, keeper = E.KEEP ? new WaveKeeper(sim, SWELL, SEED) : undefined; if (FELT) writeFileSync(FELT, '');
const focus = sim.breakPoint(), game = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) }, starts = LIST ? LIST.map(({ x, z, angle = 0 }) => ({ x, z, angle })) : (E.STARTS ?? '@0:0').split(',').map((at) => { const [x, z, angle = 0] = at.replace('@', '').split(':').map(Number); return at.startsWith('@') ? { x: game.x + x, z: game.z + z, angle } : { x, z, angle }; });
writeFileSync(OUT, `${JSON.stringify({ kind: 'control', swell: SWELL, seed: SEED, tp: config.peakPeriod, hs: config.significantHeight, starts, hands: HANDS, options: Object.keys(opts).length, scale: q0 })}\n`);
const col = (x: number): number => clamp(Math.round((x - s.xCenters[0]) / s.dx), 0, s.nx - 1);
/** How far behind the surfer, against the way the wave runs, the nearest white of this crest lies, m; none within 60 m: Infinity. */
const toWhite = (x: number, z: number): number => { for (let k = 0; k <= 60; k += 1) { const c = col(x) - way * k; if (c < 0 || c >= s.nx) return Infinity; for (let row = s.rowBelow(z - 10); row <= s.rowBelow(z + 8); row += 1) if (s.breakingStrength[row * s.nx + c] > 0.15) return k * s.dx; } return Infinity; };

interface Surfer { start: number; hand: Hand; session: RideSession; gauge: WaveFrameGauge; wall: SeaWall; helm: Drive; phase: number; rate: number; was: number; sprinting: boolean; seen: boolean; popAt?: number; standAt?: number; fellAt?: number; lostAt?: number; passedAt?: number; arrival?: number; high: number; walled: number; feet: number; trimmed?: boolean; done: boolean; best: number; near?: Any; ticks: number; x0: number; upAt?: number; off?: boolean; /** The nose's own rate, deg/s, and where it was (`FLICKS`). */ turn: number; nose: number; came?: number; flick?: Flick; set?: number; mark: number; least: number; near1?: { d: number; row: unknown }; /** `FLICKS`: where the white's end and the surfer were along the wave at every step of the last second, m, and at the copy's birth. */ trail: number[]; born?: [number, number] }
interface Trial { placed: number; wave: number; surfers: Surfer[]; rest: Map<Surfer, Hand[]>; goes?: number }

const active: Trial[] = [], under = createWaterSample(), vs = createWaterSample(), SHARED = new Set<unknown>([water, physical, sim, config, opts]), here = new Float64Array(W);
const place = (wave: number, i: number): Trial => {
  const session = new RideSession({ ...opts }); session.place({ x: starts[i].x, z: starts[i].z, heading: (way * starts[i].angle) / DEG, speed: 0, phase: 'prone' }, water);
  const first: Surfer = { start: i, hand: HANDS[0], session, gauge: new WaveFrameGauge({ directionX: 0, directionZ: 1 }), wall: new SeaWall(sim), helm: drive(), phase: 0, rate: 0, was: NaN, sprinting: false, seen: false, high: NaN, walled: 0, feet: 9, done: false, best: Infinity, ticks: 0, x0: 0, turn: 0, nose: NaN, mark: 0, least: 1, trail: [] };
  return { placed: s.time, wave, surfers: [first], rest: new Map([[first, HANDS.slice(1)]]), ...(LIST ? { goes: LIST[i].at } : {}) };
};
/** One step of a copy made beside the wall: the hand, and what is told of him; ends him after 7 s, with the crest under him, in the white, or 15 m and more from it. */
function flicked(q: Surfer, trial: Trial, t: number, input: Any, at: { out: number; near: number; q1: number; green: number; thru: number }): void {
  const f = q.flick!, since = t - q.came!, rider = q.session.rider as Any, { board } = q.session, w = board.angularVelocity, o = board.orientation, lean = way * rider.bank.angle * DEG, deck = Math.acos(clamp(1 - 2 * (o.x ** 2 + o.z ** 2), -1, 1)) * DEG, along = at.green / at.q1;
  // How fast the white's end runs along the wave, and how fast he does, m/s: over the last second and since the copy was made.
  const n = q.trail.length, back = Math.min(n - 2, 120), pace = (i: number): number => (back < 30 ? NaN : (q.trail[n - 2 + i] - q.trail[n - 2 - back + i]) / ((back / 2) * STEP)), mean = (i: number): number => (since < 0.25 ? NaN : (q.trail[n - 2 + i] - q.born![i]) / since);
  const now = (): (number | null)[] => [r(since, 3), r(at.thru), r(at.out, 1), r(q.turn, 0), r(at.near), r(at.green, 2), r(1.87 * at.q1), r(q.wall.shareAt(board.centerOfMass.x)), r(q.wall.highOf(board.centerOfMass.x, board.centerOfMass.y)), r(lean, 1), r(way * (rider.bank.rate ?? NaN) * DEG, 0), r(rider.balanceReserve), r(deck, 0), r(Math.hypot(board.velocity.x, board.velocity.z)), r(w.length() * DEG, 0), r(pace(0)), r(pace(1)), r(mean(0)), r(mean(1))];
  if (q.mark === 0 && since < 1.5 * STEP) emit({ kind: 'flick', wave: trial.wave, start: q.start, hand: q.hand.name, flick: f.name, stood: r(q.came! - q.standAt!), at: r(s.time, 4), now: now() });
  q.least = Math.min(q.least, rider.balanceReserve); while (q.mark < MARKS.length && along <= MARKS[q.mark]) { emit({ kind: 'cross', wave: trial.wave, start: q.start, hand: q.hand.name, flick: f.name, m: MARKS[q.mark], now: now(), least: r(q.least) }); q.mark += 1; }
  // How near he comes to the found ride's first second, in parts of the first gate's box (5 % of the speed, 5 degrees, 0.3 m each way): the largest of the four, at the nearest moment.
  for (const [s0, v, nose, ahead, away] of FOUND) { const off = [(at.thru / Math.sqrt(at.q1) / v - 1) / 0.05, (at.out - nose) / 5, (at.near - ahead) / 0.3, (along - away) / 0.3], d = Math.max(...off.map(Math.abs)); if (d < (q.near1?.d ?? 12) - 0.02) { sense(new SeaRide(q.session, water, q.wall) as Any, here, 0); q.near1 = { d, row: { d: r(d), s: s0, off: off.map((x) => r(x, 1)), at: r(s.time, 4), now: now(), least: r(q.least), id: q.wall.id, all: Array.from(here, (x) => r(x, 4)) } }; } }
  input.crouch = 0; input.compress = 0; if (q.set === undefined && along <= f.green) q.set = since; const held = q.set === undefined ? f.hold : 'r2'; if (held === 'l2') input.crouch = 1; if (held === 'r2') input.compress = 1; if (q.set === undefined && f.trim) input.trim = f.trim;
  input.steer = way * clamp(((q.set === undefined ? f.low : f.aim) - at.out - 0.3 * q.turn) / 15, -1, 1);
  if (since >= 7 || at.near < 0 || !Number.isFinite(at.near) || along < 0.3 || along > 17) { q.done = true; tellBest(q, trial); emit({ kind: 'flicked', wave: trial.wave, start: q.start, hand: q.hand.name, flick: f.name, up: r(since), fell: false, least: r(q.least), now: now() }); }
}
const tellBest = (q: Surfer, trial: Trial): void => { if (q.near1) emit({ kind: 'best', wave: trial.wave, start: q.start, hand: q.hand.name, flick: q.flick!.name, ...(q.near1.row as Any) }); };
/** The stick of a hand that waits for the wall, + toward the wave. */
function waits(q: Surfer, h: Wait, since: number, nose: number, course: number, speed: number, f: Any, green: number, stands: boolean): number {
  if (Number.isFinite(q.was)) q.rate += ((nose - q.was) / STEP - q.rate) * (1 - Math.exp(-STEP / 0.08)); q.was = nose; const soon = nose + 0.3 * q.rate, ahead = (f.valid ? f.aheadOfCrest : NaN) / q0, go = (want: number): number => clamp((want - soon) / 15, -1, 1);
  if ((q.phase === 0 || q.phase === 3) && ahead >= h.up && green <= h.green) { q.phase = 2; q.upAt = since; }
  else if (q.phase === 0 && ahead > h.far) q.phase = 1;
  else if (q.phase === 3 && ahead > h.far) q.phase = 1;
  else if (q.phase === 1 && stands && green <= (h.drop ?? h.green + 1) && ahead <= h.near) q.phase = 3;
  else if (q.phase === 2 && since - q.upAt! > 2.5) q.phase = 1;
  if (q.phase === 2) return soon < h.aim ? (soon < h.aim - 12 ? 1 : go(h.aim)) : go(h.aim); if (q.phase === 1) return driveStick(h.base, q.helm, since, nose / DEG, course, speed, f, STEP); return go(h.low);
}
function step(q: Surfer, trial: Trial): void {
  const rest = q.popAt === undefined ? undefined : trial.rest.get(q);
  if (rest) { trial.rest.delete(q); for (const hand of rest) trial.surfers.push({ ...q, hand, session: fork(q.session, SHARED), gauge: fork(q.gauge, SHARED), wall: new SeaWall(sim), helm: drive() }); }
  if (FLICKS && q.came !== undefined && !q.flick && q.mark === 0) { q.mark = -1; for (const flick of FLICKS) { const wall = new SeaWall(sim); wall.id = q.wall.id; trial.surfers.push({ ...q, flick, mark: 0, least: 1, session: fork(q.session, SHARED), gauge: fork(q.gauge, SHARED), wall, helm: fork(q.helm), trail: q.trail.slice(-122), born: [q.trail[q.trail.length - 2], q.trail[q.trail.length - 1]] }); } }
  const t = s.time - trial.placed, { session, hand } = q, board = session.board, p = board.centerOfMass, f = q.gauge.update(water, p, board.velocity, STEP, 55), rests = trial.goes !== undefined && s.time < trial.goes - 1e-6; if (!rests && f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) q.seen = true;
  const closing = f.crestSpeed - f.speedShoreward, toCrest = q.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity, prone = session.phase === 'prone', w = water.sampleAt(p.x, p.y, p.z, under);
  if (q.arrival === undefined && q.seen && f.valid && f.aheadOfCrest <= 0.5 && f.crestSpeed > 2) q.arrival = t;
  const today = prone && ((session.rider as Any).popUpCue || inTakeOffWindow(f)), cue = prone && playerCue(today, today && config.cueLater === 'on' ? speedThroughWater(board, water, vs) : 0, config.cueLater === 'on'); let pop = false;
  if (trial.goes !== undefined && !rests && !q.off) { q.off = true; emit({ kind: 'goes', wave: trial.wave, start: q.start, at: r(s.time), x: r(p.x, 1), z: r(p.z, 1), ...(E.PLACES ? { sea: [r(LIST![q.start].level, 4), r(water.surfaceAt(starts[q.start].x, starts[q.start].z - 36), 4)] } : {}), phase: session.phase, way: r(Math.hypot(p.x - starts[q.start].x, p.z - starts[q.start].z), 1) }); }
  if (prone && q.popAt === undefined && q.seen) { if (toCrest <= 2) q.sprinting = true; if (cue) pop = true; } if (pop) q.popAt = t;
  const standing = session.phase === 'standing', since = q.standAt === undefined ? -1 : t - q.standAt, o = board.orientation, out = way * Math.atan2(2 * (o.x * o.z + o.w * o.y), 1 - 2 * (o.x ** 2 + o.y ** 2)) * DEG, speed = Math.hypot(board.velocity.x, board.velocity.z), course = way * Math.atan2(board.velocity.x, board.velocity.z);
  const input: Any = { paddle: prone && !pop && !rests && q.popAt === undefined, sprint: prone && q.sprinting && !pop, popUp: pop, steer: 0 };
  // The wall of this wave, once there is one.
  if (standing) { if (!q.wall.follow() && f.valid && q.ticks % 6 === 0) q.wall.find(p.x, p.z - f.aheadOfCrest); } const { wall } = q, seen = standing && wall.id > 0, green = seen ? way * (p.x - wall.front) : standing && q.ticks % 6 === 0 ? (q.high = toWhite(p.x, p.z)) : q.high, stands = seen && wall.shareAt(wall.front + 2 * way) >= 0.8 && wall.shareAt(wall.front + 3 * way) >= 0.8;
  if (standing) {
    if (hand.hold === 'l2' && since >= (hand.from ?? 0)) input.crouch = 1; if (hand.hold === 'r2' && since >= (hand.from ?? 0.2)) input.compress = 1;
    if (!q.trimmed) { if (speedThroughWater(board, water, vs) >= 4.4) q.trimmed = true; else input.trim = 1; }
    input.steer = way * (typeof hand.drive === 'string' ? driveStick(hand.drive, q.helm, since, out / DEG, course, speed, f, STEP) : waits(q, hand.drive, since, out, course, speed, f, green, stands));
  }
  const q1 = seen ? wall.highAt(p.x) / 1.87 : NaN, near = seen ? (p.z - wall.crestAt(0, p.x)) / q1 : NaN, thru = FLICKS && standing ? speedThroughWater(board, water, vs) : 0;
  if (FLICKS && standing) {
    if (Number.isFinite(q.nose)) q.turn += ((out - q.nose) / STEP - q.turn) * (1 - Math.exp(-STEP / 0.08)); q.nose = out; if (seen) { q.trail.push(way * wall.front, way * p.x); if (q.trail.length > 1200) q.trail.splice(0, 1000); } else q.trail.length = 0;
    if (q.came === undefined && !q.flick && stands && out >= 40 && green >= 5 * q1 && green <= 16 * q1 && near <= 7.5 && near > 3) { q.came = t; q.mark = 0; }
    if (q.flick) flicked(q, trial, t, input, { out, near, q1, green, thru });
  }
  session.step(STEP, water, input);
  if (session.phase === 'standing' && q.standAt === undefined) { q.standAt = t; q.x0 = p.x; emit({ kind: 'stand', wave: trial.wave, start: q.start, hand: hand.name, at: r(s.time), x: r(p.x, 1), z: r(p.z, 1), white: r(toWhite(p.x, p.z), 0) }); }
  if (q.standAt !== undefined && (session.rider as Any).attached && !q.flick) {
    const tS = t - q.standAt, ahead = f.valid ? f.aheadOfCrest : NaN, through = Math.hypot(board.velocity.x - w.flowX, board.velocity.y - w.flowY, board.velocity.z - w.flowZ); if (stands) q.walled += STEP; if (q.lostAt === undefined && f.valid && ahead < -2) q.lostAt = tS;
    if (seen) {
      const up = wall.shareAt(p.x) >= 0.8 ? wall.highOf(p.x, p.y) : NaN, was = q.feet; q.feet = Number.isFinite(up) ? up : 9;
      if (was <= 0.12 && q.feet > 0.12 && q.feet < 1 && out >= 20) emit({ kind: 'foot', wave: trial.wave, start: q.start, hand: hand.name, tS: r(tS), at: r(s.time), through: r(through), nose: r(out, 0), green: r(green, 1), wall: r(wall.highAt(p.x)), pitch: r(Math.asin(clamp(2 * (o.y * o.z - o.w * o.x), -1, 1)) * DEG, 0), lean: r(way * (session.rider as Any).bank.angle * DEG, 0), v: r(speed) });
      const h = wall.highAt(wall.front + 2.5 * way) / 1.95, d = ((ahead - 5.5 * h) / (0.8 * h)) ** 2 + ((out - 55) / 6) ** 2 + (Math.min(0, through - 8.5 * Math.sqrt(h)) / (0.4 * Math.sqrt(h))) ** 2 + ((green - 3.8) / 1) ** 2 + (stands ? 0 : 4);
      if (d < q.best) { q.best = d; if (d < 25) sense(new SeaRide(session, water, wall) as Any, here, 0); q.near = { d: r(d, 1), tS: r(tS), at: r(s.time), ahead: r(ahead, 1), nose: r(out, 0), through: r(through), green: r(green, 1), wall: r(1.95 * h), stands, lean: r(way * (session.rider as Any).bank.angle * DEG, 0), ...(d < 25 ? { id: wall.id, all: Array.from(here, (x) => r(x, 4)) } : {}) }; }
    }
    if (FELT && seen && q.ticks % 6 === 0 && ahead > 0.5 && ahead < 9 && green > -0.5 && green < 9 && out > 5 && out < 110 && wall.shareAt(wall.front + 2 * way) >= 0.3) {
      // The wave's number, the start, the hand, how long he stands, the sea's time, the wall's number and front; crest, height and share of the wall 2 and 3 m from the white and where he is; and he himself.
      const lane = (x: number): (number | null)[] => [r(wall.crestAt(0, x), 3), r(wall.highAt(x), 3), r(wall.shareAt(x), 2)]; sense(new SeaRide(session, water, wall) as Any, here, 0);
      felt.push(JSON.stringify([trial.wave, q.start, HANDS.indexOf(hand), r(tS, 3), r(s.time, 4), wall.id, r(wall.front, 3), ...lane(wall.front + 2 * way), ...lane(wall.front + 3 * way), ...lane(p.x), ...Array.from(here, (x) => r(x, 4))]));
    }
    if (q.ticks % 12 === 0) emit({ kind: 'p', wave: trial.wave, start: q.start, hand: hand.name, p: [r(tS, 1), r(p.x, 1), r(ahead, 1), r(speed, 1), r(through, 1), r(out, 0), r(green, 1), stands ? 1 : 0, q.phase, r(input.steer * way, 1)] }); q.ticks += 1;
  }
  if (!(session.rider as Any).attached && q.fellAt === undefined) { q.fellAt = t; if (q.flick && !q.done) { tellBest(q, trial); emit({ kind: 'flicked', wave: trial.wave, start: q.start, hand: hand.name, flick: q.flick.name, up: r(t - q.came!), fell: true, cause: session.separation ?? null, test: (session.rider as Any).fallTest ?? null, least: r(q.least) }); } q.done = true; }
  if (q.passedAt === undefined && q.arrival !== undefined && f.valid && f.aheadOfCrest < -1.5 && session.phase !== 'standing') q.passedAt = t;
  if ((q.standAt !== undefined && t - q.standAt >= RIDE) || (q.lostAt !== undefined && t - q.standAt! > q.lostAt + 1) || (q.passedAt !== undefined && t > q.passedAt + 1) || (q.popAt === undefined && t > 24 + (trial.goes === undefined ? 0 : REST)) || (q.popAt !== undefined && q.standAt === undefined && session.phase === 'prone' && t > q.popAt + 3)) q.done = true;
  if (q.done && !q.flick) emit({ kind: 'end', wave: trial.wave, start: q.start, hand: hand.name, pop: r(q.popAt), stand: r(q.standAt), up: r(q.standAt === undefined ? undefined : t - q.standAt), fell: q.fellAt !== undefined, cause: session.separation ?? null, test: (session.rider as Any).fallTest ?? null, lost: r(q.lostAt), walled: r(q.walled, 1), far: r(way * (p.x - q.x0), 0), near: q.near ?? null });
}
// A wave: a crest of 0.3 Hs or more, 36 m seaward of a start.
const span = Math.round((0.5 * config.peakPeriod) / STEP), history = starts.map(() => [] as number[]), last = starts.map(() => -1e9), count = starts.map(() => 0), began = Date.now(), MINUTES = Number(E.MINUTES ?? 1e9); let end = LIST ? LIST[LIST.length - 1].at + 1 : s.time + PERIODS * config.peakPeriod, told = 0, n6 = 0, cut = false;
while (s.time < end || active.length) {
  sim.step(STEP); n6 += 1; if (n6 % 6 === 1) keeper?.look(); const t = s.time as number;
  // The time is over: no new wave; those on the way are ridden to their end, for a fifth of the time more at most.
  if (!cut && t < end && Date.now() - began > MINUTES * 60000) { end = t; cut = true; console.log(`the time is over at ${t.toFixed(0)} s: no new wave`); } if (cut && Date.now() - began > 1.2 * MINUTES * 60000) break;
  if (LIST) LIST.forEach((one, i) => { if (last[i] < 0 && t >= one.at - REST) { last[i] = t; active.push(place(one.wave, i)); } });
  else if (t < end) starts.forEach((at, i) => {
    const h = history[i]; h.push(water.surfaceAt(at.x, at.z - 36)); if (h.length > span) h.shift(); const n = h.length;
    if (n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - last[i] > 0.4 * config.peakPeriod) { last[i] = t; count[i] += 1; if (!ONLY || ONLY.includes(count[i])) active.push(place(count[i], i)); }
  });
  physical.withSurfaceNodeCache(() => { for (let k = active.length - 1; k >= 0; k -= 1) { const all = active[k].surfers; /* the copies made in this step are taken along in it: a step later the water would have gone on without them */ for (let i = 0; i < all.length; i += 1) if (!all[i].done) step(all[i], active[k]); if (active[k].surfers.every((q) => q.done)) active.splice(k, 1); } });
  if (t > told + 10) { told = t; pour(); console.log(`${t.toFixed(0)} s of ${end.toFixed(0)}, ${((Date.now() - began) / 60000).toFixed(1)} min, ${active.length} waves on the way`); }
}
pour(); for (const { id, bytes, from, to } of keeper?.files() ?? []) { writeFileSync(`${E.KEEP}-w${id}.wave.gz`, bytes); console.log(`w${id}: ${from.toFixed(1)} to ${to.toFixed(1)} s, ${(bytes.length / 1024).toFixed(0)} kB`); }
emit({ kind: 'done', seconds: (Date.now() - began) / 1000, waves: count, ...(cut ? { cut: end, open: active.length } : {}) }); console.log(`${((Date.now() - began) / 60000).toFixed(1)} min`);
