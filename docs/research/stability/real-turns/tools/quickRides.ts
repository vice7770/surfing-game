/**
 * What `?quickHands` changes, ridden (order 32, step 2): one sea of the game, a surfer who paddles in and pops up by the game's own cue; at the pop-up every hand goes on from a copy of that surfer, so all of them ride the same
 * catch. Made after `scripts/timing-ride.ts` of `claude/move-timing`, and it needs that branch's scripts beside it (copy it to `scripts/` there).
 *   env ADDRESS=<file, with quickHands=on> SWELL=medium|big SEED=1 PERIODS=6 [TURNS=2: waves with the turns] [ONLY=<regular expression on the ride's name>] [ROWS=<same>] OUT=<jsonl> node quickRides.mjs
 * Two sorts of ride. `turn`: R2 from 0.2 s after the stand and leaning forward, the stick to the wave from FROM s, R2 let go AFTER s later, the stick kept there or thrown over GAP s after that; every hand goes gently from one place to the
 * other in TIME s (least jerk). `whole`: the pumps and the other ways of riding with no turn asked, HOLD s long.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PhysicalSurfWater } from '../src/physics/PhysicalSurfWater';
import { RideSession } from '../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../src/physics/takeOffCue';
import { WaveFrameGauge } from '../src/physics/waveFrame';
import { RIDER_PHASES } from '../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../src/wave/SurfZoneSimulation';
import { forkOf } from './rider-copy';
import { G, RULES, curve, linesOf, swings, type Row } from './timing-moments';
import { configOf } from './timing-ride';
import { COLUMNS, MORE, rowsOf } from './timing-stored';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, STEP = 1 / 60, DEG = 180 / Math.PI, HOLD = Number(E.HOLD ?? 12), TURNS = Number(E.TURNS ?? 1), ONLY = new RegExp(E.ONLY ?? '.'), ROWS = E.ROWS ? new RegExp(E.ROWS) : null, FROM = (E.FROM ?? '0.85,1.6').split(',').map(Number);
/** An axis under a thumb: from where it is to where it is wanted in `time` s, gently. */
class Thumb {
  private from = 0; private to = 0; private begun = 0; now = 0;
  constructor(private readonly time: number) {}
  go(t: number, to: number): number {
    if (to !== this.to) { this.from = this.now; this.to = to; this.begun = t; }
    const x = Math.max(0, Math.min(1, (t - this.begun + STEP) / this.time)); this.now = this.from + (this.to - this.from) * x ** 3 * (10 - 15 * x + 6 * x * x); return this.now;
  }
}
interface Plan { name: string; mode: 'off' | 'on' | 'late'; time: number; turn?: { from: number; after: number; gap: number | null }; whole?: string; trims: boolean; ends: number }
interface Ride { plan: Plan; session: RideSession; stick: Thumb; l2: Thumb; r2: Thumb; stand?: number; fell?: number; cause?: string; test?: string; trimmed: boolean; along: boolean; rows: number[][]; after: number; done: boolean; most: number; mostAt: number; mostLeg: number }
const MODES: [string, Plan['mode']][] = [['off', 'off'], ['on', 'on'], ['late', 'late'],
  // PARTS=1, for the cause of a fall: the deep lean alone, the free legs alone, and both with the legs held back by the speed (its share is taken again on every tick, so a little over 10 m/s the free rise is soon over: harder than what was built).
  ...((E.PARTS ? [['lean', 'on'], ['legs', 'on'], ['legsv', 'on']] : []) as [string, Plan['mode']][])];
function plans(turns: boolean): Plan[] {
  const list: Plan[] = [];
  if (turns) for (const time of [0.3, 0.15, 0.1]) for (const [word, mode] of MODES) { if (time === 0.3 && word !== 'off' && word !== 'on') continue;
    // A slow hand with the switch on is there once, to be the same ride as without it.
    for (const from of FROM) for (const after of time === 0.3 && word === 'on' ? [0.5] : [0.4, 0.5, 0.6, 0.8]) for (const gap of time === 0.3 && word === 'on' ? [null] : [null, 0.3, 0.7]) list.push({ name: `turn ${word} ${time} ${from} ${after} ${gap ?? 'kept'}`, mode, time, turn: { from, after, gap }, trims: true, ends: from + after + (gap === null ? 2 : gap + 1.8) }); }
  for (const whole of ['pump', 'pump3', 'pumpRight', 'r2', 'r2Right', 'held', 'back']) for (const time of [0.1]) for (const [word, mode] of MODES) { list.push({ name: `whole ${word} ${time} ${whole}`, mode, time, whole, trims: true, ends: HOLD }); }
  return list.filter((p) => ONLY.test(p.name));
}
/** What the hands want now, `t` s after the stand; the nose `round` from along the wave, deg. */
function wants(ride: Ride, t: number, round: number): { stick: number; l2: number; r2: number } {
  const { plan } = ride, off = 1e-9;
  if (plan.turn) { const { from, after, gap } = plan.turn; return { stick: t < from - off ? 0 : gap !== null && t >= from + after + gap - off ? -1 : 1, l2: 0, r2: t >= 0.2 && t < from + after - off ? 1 : 0 }; }
  const { whole } = plan, half = whole === 'pump3' ? 0.3 : 0.5, pulse = t >= 0.6 && (t - 0.6) % (2 * half) < half ? 1 : 0; ride.along ||= round >= -45;
  if (whole === 'held') return { stick: t >= 0.6 && !ride.along ? 1 : 0, l2: 0, r2: t >= 0.2 ? 1 : 0 };
  if (whole === 'back') { const k = (t - 0.85) % 2.4; return { stick: t < 0.85 ? 0 : k < 0.8 ? 1 : k < 1.2 ? 0 : k < 2 ? -1 : 0, l2: 0, r2: t < 0.85 || k < 0.8 || (k >= 1.2 && k < 2) ? 1 : 0 }; }
  return { stick: whole!.endsWith('Right') || t < 0.6 || ride.along ? 0 : 1, l2: whole!.startsWith('pump') && t >= 0.2 ? 1 : 0, r2: pulse };
}
const r = (x: number | null | undefined, d = 3): number | null => (typeof x === 'number' && Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);
/** The sea's time at the stand: the first row's. */
const rows0 = (ride: Ride): number => ride.rows[0][0];
function told(ride: Ride, way: number): Any {
  const rows = rowsOf({ way, rows: ride.rows, columns: [...COLUMNS, ...MORE] }) as Row[], t0 = rows0(ride), up = rows.filter((x) => x.phase === 'standing'), L = linesOf(rows, way), t = rows.map((x) => x.t);
  const side = rows.map((_, i) => { const x = curve(t, rows.map((o) => o.board[0]), t[i], RULES.half), z = curve(t, rows.map((o) => o.board[2]), t[i], RULES.half); return x && z ? Math.abs(x.v * z.a - z.v * x.a) / (Math.hypot(x.v, z.v) || 1) / G : NaN; });
  const { plan } = ride, begin = rows.findIndex((x) => x.t - t0 >= (plan.turn?.from ?? 0)), stop = plan.turn && plan.turn.gap !== null ? rows.findIndex((x) => x.t - t0 >= plan.turn!.from + plan.turn!.after + plan.turn!.gap!) : -1, last = stop > 0 ? stop : up.length ? rows.indexOf(up[up.length - 1]) : rows.length - 1;
  /** The best 0.8 s: how far round, how fast through the water, the pull to the side, how far the board lay over. */
  const best = (a: number, b: number, sign: number): Any => { let k = -1, most = 0; for (let i = a; i + 48 <= b; i += 1) { const d = sign * (L.round[i + 48] - L.round[i]); if (d > most) { most = d; k = i; } } if (k < 0) return null; const part = rows.slice(k, k + 49), g = side.slice(k, k + 49).filter(Number.isFinite), mean = (x: number[]): number => x.reduce((p, q) => p + q, 0) / (x.length || 1); return [r(most, 1), r(mean(part.map((x) => x.through ?? 0)), 2), r(mean(g), 2), r(Math.max(...L.tilt.slice(k, k + 49).map((x) => sign * x)), 0), r(rows[k].t - t0, 2)]; };
  const turn = swings(rows, way)[0]?.measures ?? {}, end = rows.length - 1;
  return { fell: ride.fell === undefined ? null : r(ride.fell - ride.stand!, 3), cause: ride.cause ?? null, test: ride.test ?? null, speed: r(rows[begin]?.through, 2), from: r(L.round[begin], 1), ...(plan.turn ? { low: best(begin, last, 1), top: stop > 0 ? best(stop, end, -1) : null, lowMost: r(Math.max(...L.round.slice(begin, last + 1)) - L.round[begin], 1), swung: [r(turn.lowDeg, 0), r(turn.lowSec, 2), r(turn.topDeg, 0), r(turn.topSec, 2), r(turn.topLean, 0)] } : {}),
    load: [r(ride.most, 2), r(ride.mostAt, 2), r(ride.mostLeg, 2)], sum: ride.rows.reduce((h, row) => row.reduce((q, x) => (Math.imul(q, 31) + Math.round((Number.isFinite(x) ? x : 7) * 1e4)) | 0, h), 7) };
}
function run(): void {
  const OUT = E.OUT!, address = readFileSync(E.ADDRESS!, 'utf8').trim(), swell = (E.SWELL ?? 'medium') as 'medium' | 'big', seed = Number(E.SEED ?? 1), periods = Number(E.PERIODS ?? 6), config = configOf(address, swell, seed) as Any, began = Date.now(), emit = (line: unknown): void => appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  writeFileSync(OUT, ''); const options: Any = {}, list = readFileSync(E.KEYS ?? 'scripts/stability-ride.ts', 'utf8').split('const RIDER_KEYS = [')[1].split('] as const')[0].replace(/\/\/.*$/gm, '');
  // The surfer's switches, as the stability report hands them on.
  for (const [, k] of list.matchAll(/'(\w+)'/g)) if (config[k] !== undefined) options[k] = config[k];
  if (options.quickHands !== 'on') throw new Error('the address has no quickHands=on');
  const way = -1, sim = new SurfZoneSimulation(config), physical = PhysicalSurfWater.forSimulation(sim, undefined, 1), water = { sampleAt: (x: number, y: number, z: number, o: Any) => physical.sampleAt(x, y, z, o), surfaceAt: (x: number, z: number) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => physical.setSampleTime(o) } as SurfWater;
  const focus = sim.breakPoint(), startX = focus.x + rideLineupAlong(config), startZ = focus.z - rideLineupOffset(config), direction = (config.directionDegrees * Math.PI) / 180, sample = createWaterSample(), p0 = new Vector3(), p2 = new Vector3(), later = config.cueLater === 'on';
  emit({ kind: 'sea', swell, seed, options: Object.keys(options).join(' ') });
  const rowOf = (s: RideSession, ride: Ride): number[] => { const { board, rider } = s as Any, c = board.centerOfMass, q = board.orientation, v = board.velocity, a = s.renderPoint(0, p0), b = s.renderPoint(2, p2), f = rider.contact.force, u = water.sampleAt(board.position.x, board.position.y, board.position.z, sample), wet = u.outsideDomain ? 0 : 1; return [sim.solver.time, RIDER_PHASES.indexOf(s.phase as Any), c.x, c.y, c.z, q.x, q.y, q.z, q.w, v.x, v.y, v.z, a.x, a.y, a.z, b.x, b.y, b.z, ride.stick.now, ride.l2.now, ride.r2.now, NaN, NaN, rider.attached ? rider.balanceReserve ?? 1 : 0, rider.attached ? rider.drawnTwist * DEG : NaN, rider.attached ? Math.hypot(f.x, f.y, f.z) / (rider.mass * 9.81) : NaN, Math.hypot(v.x - wet * u.flowX, v.y - wet * u.flowY, v.z - wet * u.flowZ), NaN, NaN]; };
  const go = (ride: Ride, t: number, pop: boolean): void => {
    const { session, plan } = ride, standing = session.phase === 'standing', since = ride.stand === undefined ? -1 : t - ride.stand; let trim = 0;
    if (standing) { const q = session.board.orientation, round = Math.atan2(-(1 - 2 * (q.x * q.x + q.y * q.y)), way * 2 * (q.x * q.z + q.w * q.y)) * DEG, want = wants(ride, since, round); ride.stick.go(since, want.stick); ride.l2.go(since, want.l2); ride.r2.go(since, want.r2); if (plan.trims && !ride.trimmed) { if (speedThroughWater(session.board, water, sample) >= 4.4) ride.trimmed = true; else trim = 1; } }
    session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: way * ride.stick.now, ...(ride.l2.now > 0 ? { crouch: ride.l2.now } : {}), ...(ride.r2.now > 0 ? { compress: ride.r2.now } : {}), ...(trim ? { trim } : {}) } as Any);
    if (session.phase === 'standing') ride.stand ??= t;
    const row = rowOf(session, ride); if (ride.stand !== undefined) ride.rows.push(row); if (ride.stand !== undefined && t - ride.stand > 0.8 && row[25] > ride.most) { ride.most = row[25]; ride.mostAt = t - ride.stand; ride.mostLeg = -(session.rider as Any).leg.extension; }
    if (!session.rider.attached && ride.fell === undefined) { ride.fell = t; ride.cause = (session as Any).separation ?? '?'; ride.test = (session.rider as Any).fallTest ?? '?'; }
    if ((ride.fell !== undefined && (ride.after += 1) > 3) || (ride.stand !== undefined && t - ride.stand >= plan.ends) || (ride.stand === undefined && t > 25)) ride.done = true;
  };
  const probe = startZ - 36, span = Math.round((0.5 * config.peakPeriod) / STEP), rise = 0.3 * config.significantHeight, history: number[] = [], active: Any[] = [], end = sim.solver.time + periods * config.peakPeriod; let trigger = -Infinity, waves = 0, turned = 0, ticks = 0;
  while (sim.solver.time < end || active.length > 0) {
    sim.step(STEP); const now = sim.solver.time;
    if (now < end) { history.push(water.surfaceAt(startX, probe)); if (history.length > span) history.shift(); const n = history.length; if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= rise && now - trigger > 0.4 * config.peakPeriod) { trigger = now; const session = new RideSession(options); session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water); active.push({ index: (waves += 1), placed: now, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, behind: false, rides: null }); } }
    for (let k = active.length - 1; k >= 0; k -= 1) {
      const w = active[k], t = now - w.placed;
      if (w.rides) { for (const ride of w.rides as Ride[]) if (!ride.done) { ticks += 1; go(ride, t, false); } if ((w.rides as Ride[]).every((x) => x.done)) { for (const ride of w.rides as Ride[]) emit(ride.stand === undefined ? { kind: 'ride', wave: w.index, name: ride.plan.name, stand: null } : { kind: 'ride', wave: w.index, name: ride.plan.name, stand: r(w.placed + ride.stand, 2), ...told(ride, way), ...(ROWS?.test(ride.plan.name) ? { rows: ride.rows.map((x) => x.map((y) => r(y, 4))) } : {}) }); active.splice(k, 1); } continue; }
      const { session } = w as { session: RideSession }, { board } = session, f = w.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55); if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) w.behind = true;
      const closing = f.crestSpeed - f.speedShoreward, toCrest = w.behind && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity; if (session.phase !== 'prone' || !session.rider.attached || t > 19) { emit({ kind: 'wave', wave: w.index, words: 'not caught' }); active.splice(k, 1); continue; }
      const today = !!(session.rider as Any).popUpCue || inTakeOffWindow(f), cue = playerCue(today, today && later ? speedThroughWater(board, water, sample) : 0, later); if (w.behind && toCrest <= 2) w.sprinting = true;
      if (w.behind && cue) { const shared = [water, physical, sim, sim.solver, config, board.shape] as object[], list = plans(turned < TURNS); if (list.some((p) => p.turn)) turned += 1; w.rides = list.map((plan): Ride => { const one = forkOf(session, shared), q = (one.rider as Any).quickHands; one.rider.setQuickHands(plan.mode); const part = plan.name.split(' ')[1];
        if (part === 'lean' || part === 'legs' || part === 'legsv') { const step = q.step.bind(q); q.step = (dt: number, now: unknown): void => { step(dt, now); if (part === 'lean') q.legs = 0; if (part === 'legs') q.lean = 0; if (part === 'legsv') q.legs *= Math.min(1, Math.max(0, (11.5 - speedThroughWater(one.board, water, sample)) / 1.5)); }; } const ride: Ride = { plan, session: one, stick: new Thumb(plan.time), l2: new Thumb(plan.time), r2: new Thumb(plan.time), trimmed: false, along: false, rows: [], after: 0, done: false, most: 0, mostAt: 0, mostLeg: 0 }; go(ride, t, true); return ride; }); continue; }
      session.step(STEP, water, { paddle: true, sprint: w.sprinting, popUp: false, steer: 0 });
    }
  }
  emit({ kind: 'done', waves, ticks, seconds: (Date.now() - began) / 1000 });
}
run();
