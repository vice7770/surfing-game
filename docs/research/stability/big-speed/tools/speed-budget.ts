/**
 * Where the speed of a ride comes from (`docs/research/stability/big-speed/README.md`): one sea of the game, a surfer who paddles in and pops up by the game's own cue; at the pop-up every hand goes on from a copy of
 * that surfer (`scripts/rider-copy.ts`), so all of them ride the same catch. Beside today's water the same sea is ridden with one thing taken away from what the board feels, from the pop-up on: `nowall` (no steep
 * face), `kin` (the water rises as its own surface does, `flowW: 'kinematic'`), `rise0.2-0.8` (the same, but only on their feet: today's water up to 0.2 s after the stand, all of it from 0.8 s on). Read only: nothing here reaches the sea, and nothing in `src/` is changed.
 *   env ADDRESS=<file> SWELL=medium|big SEED=1 PERIODS=6 RIDES="own,own@nowall,..." HOLD=4 LONG=12 OUT=<jsonl> [AFTER=3, steps ridden on after a fall] [STEP0=<s, take-offs before are not ridden>] [STARTX= STARTZ=, another place to paddle in from] node speed-budget.mjs
 * Each row holds every outside force on the pair (N, the step's mean) and the wave around the board, so the sum can be made in any frame (`budget.py`).
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { PhysicalSurfWater } from '../../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../../src/physics/waveFrame';
import { RIDER_PHASES } from '../../../../../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../../../../../src/wave/SurfZoneSimulation';
import { forkOf } from '../../../../../scripts/rider-copy';
import { HANDS, REACTION, type Eyes, type Hand } from '../../../../../scripts/timing-hands';
import { configOf } from '../../../../../scripts/timing-ride';
import { noseNext, noseRound, wrap, type Row } from '../../../../../scripts/timing-moments';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, STEP = 1 / 60, DEG = 180 / Math.PI, HOLD = Number(E.HOLD ?? 4), LONG = Number(E.LONG ?? 12), AFTER = Number(E.AFTER ?? 3), G = 9.81;
/** An axis under a thumb: least jerk over `time` s (`turnBack.ts`). */
class Thumb {
  private from = 0; private to = 0; private begun = 0; now = 0;
  constructor(private readonly time: number) {}
  go(t: number, to: number): number {
    if (to !== this.to) { this.from = this.now; this.to = to; this.begun = t; }
    const x = Math.max(0, Math.min(1, (t - this.begun + STEP) / this.time)); this.now = this.from + (this.to - this.from) * x ** 3 * (10 - 15 * x + 6 * x * x); return this.now;
  }
}
interface Held { stick: number; crouch: number; compress: number }
/** What a line along the wave is steered by: the board's course from the beach (rad), its ground speed, how far ahead of the crest it is, the crest's pace (m, m/s; NaN while no crest is read). */
interface Way { nose: number; course: number; speed: number; ahead: number; crest: number }
/** The hands: `turn` is the stored rides' (`turn off 0.1 0.85 0.5 0 free`); `corner` two low turns to the reef's corner, where the wall of 55 degrees and more stands. */
function handOf(name: string): { trims: boolean; keeps?: number; direct?: boolean; eye?: boolean; long: boolean; held: (t: number, round: number, eyes: Eyes, on: Way) => Held } {
  const none = { stick: 0, crouch: 0, compress: 0 };
  if (name === 'stand') return { trims: false, long: false, held: () => none };
  if (name === 'own') return { trims: true, long: false, held: (t) => ({ ...none, compress: t >= 0.2 ? 1 : 0 }) };
  if (name === 'turn') return { trims: true, long: false, held: (t) => ({ stick: t < 0.85 - 1e-9 ? 0 : t >= 1.35 - 1e-9 ? -1 : 1, crouch: 0, compress: t >= 0.2 && t < 1.35 - 1e-9 ? 1 : 0 }) };
  // The owner's other habits: `trim3` leans forward for 3 s; `turn0.4` the same turn begun at 0.4 s, `turn0.4L` in Crouch (L2) instead of Compress.
  if (/^trim[\d.]+$/.test(name)) return { trims: true, keeps: Number(name.slice(4)), long: false, held: (t) => ({ ...none, compress: t >= 0.2 ? 1 : 0 }) };
  if (/^turn[\d.]+L?$/.test(name)) { const low = name.endsWith('L'), at = Number(name.slice(4).replace('L', '')); return { trims: true, long: false, held: (t) => { const on = t < at + 0.5 - 1e-9, in_ = t >= 0.2 && on ? 1 : 0; return { stick: t < at - 1e-9 ? 0 : on ? 1 : -1, crouch: low ? in_ : 0, compress: low ? 0 : in_ }; } }; }
  // Holding a line along the wave until it stands up again at the reef's corner: `line60` steers for the course that keeps 4 m ahead of the crest, 60 degrees from the beach at most (the line drive
  // of the nearer-start rides); `once50` leans in once until the nose will be 50 degrees round 0.4 s later and then leaves the stick alone. The stick moves without the thumb's delay, as in those rides. R2 from 0.2 s, with `L` Crouch instead.
  if (/^(line|once)\d+L?$/.test(name)) {
    const low = name.endsWith('L'), deg = Number(name.slice(4).replace('L', '')), RAD = Math.PI / 180, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)); let slow = 0, crest = 7, over = false, was = Number.NaN, rate = 0;
    return { trims: true, direct: true, long: true, held: (t, round, _, on) => {
      const squat = t >= 0.2 ? 1 : 0; let stick = 0; if (Number.isFinite(was)) rate += ((round - was) / STEP - rate) * (1 - Math.exp(-STEP / 0.08)); was = round;
      if (name.startsWith('once')) { if (round + 90 + 0.4 * rate >= deg) over = true; stick = over ? 0 : 1; }
      else { if (on.crest > 2) crest = on.crest; const pace = Math.acos(clamp(crest / Math.max(0.1, on.speed), -1, 1)), far = Number.isFinite(on.ahead) ? 4 * RAD * (on.ahead - 4) : 0, aim = clamp(pace + clamp(far, -40 * RAD, 40 * RAD), 0, deg * RAD); slow = clamp(slow + 0.4 * (aim - on.course) * STEP, -0.5, 0.5); stick = clamp(0.8 * (aim - on.course) + slow, -1, 1); }
      return { stick, crouch: low ? squat : 0, compress: low ? 0 : squat };
    } };
  }
  // A hand of the nearer-start work, step for step (`x-once0-50-r2`, `x-line0.8-60-4-l2`): R2 from 0.2 s or L2 from the first step, no thumb; `once` looks at the nose of 0.2 s ago every 0.2 s.
  if (name.startsWith('x-')) {
    const [, drive, hold] = /^x-(.+)-(r2|l2)$/.exec(name)!, RAD = Math.PI / 180, clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x)), once = /^once([\d.]+)-(\d+)$/.exec(drive), line = /^line([\d.]+)-(\d+)-([\d.]+)$/.exec(drive), seen: number[] = [];
    let mode = 0, stick = 0, first = 0, c = 7, slow = 0;
    return { trims: true, direct: true, eye: true, long: true, held: (t, _, __, on) => {
      if (once) {
        const n = Math.round(t / STEP); seen.push(on.nose); if (seen.length > 19) seen.shift();
        if (mode === 0) { if (t >= Number(once[1]) - 1e-9) { mode = 1; stick = 1; first = n; } }
        else if (n >= first && (n - first) % 12 === 0 && seen.length === 19) { const then = seen[6], turning = (then - seen[0]) / (6 * STEP), at = (then + (0.3 + (12 * STEP) / 2) * turning) / RAD; if (mode === 1 && at >= Number(once[2])) mode = 3; stick = mode === 1 ? 1 : 0; }
      } else if (line) {
        const [gain, deg, far] = [Number(line[1]), Number(line[2]) * RAD, Number(line[3])]; if (Number.isFinite(on.crest) && on.crest > 2) c = on.crest;
        const pace = Math.acos(clamp(c / Math.max(0.1, on.speed), -1, 1)), off = Number.isFinite(on.ahead) ? far * RAD * (on.ahead - 4) : 0, aim = clamp(pace + clamp(off, -40 * RAD, 40 * RAD), 0, deg);
        slow = clamp(slow + 0.4 * (aim - on.course) * STEP, -0.5, 0.5); stick = clamp(gain * (aim - on.course) + slow, -1, 1);
      }
      return { stick, crouch: hold === 'l2' ? 1 : 0, compress: hold === 'r2' && t >= 0.2 ? 1 : 0 };
    } };
  }
  if (name.startsWith('corner')) {
    const second = Number(name.slice(6) || 6.6); let part = 0;
    return { trims: true, long: true, held: (t, round) => {
      if (part === 0 && round >= -55) part = 1;
      if (part === 1 && t >= second) part = 2;
      if (part === 2 && round >= -10 && t > second + 0.2) part = 3;
      return part === 0 ? { stick: 1, crouch: 0, compress: 1 } : part === 1 ? { stick: 0, crouch: 0, compress: 1 } : part === 2 ? { stick: 1, crouch: 1, compress: 0 } : { stick: 0, crouch: 1, compress: 0 };
    } };
  }
  const hand: Hand = HANDS[name]();
  return { trims: hand.trims, long: true, held: (_, __, eyes) => { const h = hand.held(eyes); return { stick: h.stick, crouch: h.crouch ?? 0, compress: h.compress ?? 0 }; } };
}
interface Ride { name: string; kind: string; water: string; feel: SurfWater; from: number; to: number; share: number; less: number; hand: ReturnType<typeof handOf>; session: RideSession; gauge: WaveFrameGauge; eye?: WaveFrameGauge; stick: Thumb; l2: Thumb; r2: Thumb; stand?: number; fell?: number; cause?: string; trimmed: boolean; seen: number | null; looks: Eyes[]; rows: number[][]; after: number; done: boolean; at?: { x: number; z: number; y: number }; was?: { x: number; z: number; y: number } }
const r = (x: number, d = 4): number | null => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);
/** The columns of a row. Forces N, on the board and rider together; places m; speeds m/s, over the ground. */
const PARTS = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'froth', 'suction', 'bed'] as const;
export const COLUMNS = ['t', 'phase', 'x', 'y', 'z', 'qx', 'qy', 'qz', 'qw', 'vx', 'vy', 'vz', 'cx', 'cy', 'cz', 'ux', 'uy', 'uz', 'stick', 'l2', 'r2', 'reserve',
  ...PARTS.flatMap((p) => [`${p}X`, `${p}Y`, `${p}Z`]), 'bodyX', 'bodyY', 'bodyZ', 'otherX', 'otherY', 'otherZ',
  'flowX', 'flowY', 'flowZ', 'nx', 'ny', 'nz', 'surfaceY', 'rate', 'breaking', 'void', 'lens', 'wall', 'waterDepth', 'bedY', 'wetArea',
  'ahead', 'crestSpeed', 'faceHeight', 'faceFraction', 'dirX', 'dirZ', 'crestZ', 'crestY', 'footZ', 'footY', 'halfZ', 'crestZm', 'crestZp', 'crestBed', 'slopeMost', 'heldX', 'heldY', 'heldZ'] as const;

function run(): void {
  const OUT = E.OUT!, address = readFileSync(E.ADDRESS!, 'utf8').trim(), swell = (E.SWELL ?? 'big') as 'medium' | 'big', seed = Number(E.SEED ?? 1), periods = Number(E.PERIODS ?? 6), from = Number(E.STEP0 ?? 0);
  const config = configOf(address, swell, seed) as Any, began = Date.now(), emit = (line: unknown): void => appendFileSync(OUT, `${JSON.stringify(line)}\n`), asked = (E.RIDES ?? 'own').split(',');
  writeFileSync(OUT, ''); const options: Any = {}, list = readFileSync(E.KEYS ?? 'scripts/stability-ride.ts', 'utf8').split('const RIDER_KEYS = [')[1].split('] as const')[0].replace(/\/\/.*$/gm, '');
  for (const [, k] of list.matchAll(/'(\w+)'/g)) if (config[k] !== undefined) options[k] = config[k];
  const way = -1, sim = new SurfZoneSimulation(config), today = PhysicalSurfWater.forSimulation(sim, undefined, 1), own = (today as Any).options;
  const seas: Record<string, PhysicalSurfWater> = { today, nowall: new PhysicalSurfWater(sim.solver, { ...own, steep: undefined }), kin: new PhysicalSurfWater(sim.solver, { ...own, flowW: 'kinematic' }), kinnowall: new PhysicalSurfWater(sim.solver, { ...own, steep: undefined, flowW: 'kinematic' }) };
  const waters = Object.fromEntries(Object.entries(seas).map(([k, p]) => [k, { sampleAt: (x: number, y: number, z: number, o: Any) => p.sampleAt(x, y, z, o), surfaceAt: (x: number, z: number) => p.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => p.setSampleTime(o) } as SurfWater]));
  /** Today's water whose upward flow goes over to the surface's own rise as `ride.share` grows. */
  const rising = (ride: Ride): SurfWater => { const other = createWaterSample(); return { sampleAt: (x: number, y: number, z: number, o: Any) => { const out = today.sampleAt(x, y, z, o); if (ride.share > 0) { const k = seas.kin.sampleAt(x, y, z, other); if (!out.outsideDomain && !k.outsideDomain) out.flowY += ride.share * (k.flowY - out.flowY); } return out; }, surfaceAt: (x: number, z: number) => today.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => { today.setSampleTime(o); seas.kin.setSampleTime(o); } } as SurfWater; };
  const water = waters.today, focus = sim.breakPoint(), startX = E.STARTX ? Number(E.STARTX) : focus.x + rideLineupAlong(config), startZ = E.STARTZ ? Number(E.STARTZ) : focus.z - rideLineupOffset(config), direction = (config.directionDegrees * Math.PI) / 180, sample = createWaterSample(), later = config.cueLater === 'on', p0 = new Vector3();
  const floor = createWaterSample();
  emit({ kind: 'sea', swell, seed, periods, hs: config.significantHeight, tp: config.peakPeriod, line: config.canyonLine ?? null, face: config.canyonFace ?? null, start: [r(startX), r(startZ)], level: sim.solver.restLevel, rides: asked, columns: COLUMNS });

  /** The wave across shore through x: its crest behind or over z, the foot ahead of it, the place at half height, the steepest slope between. */
  const across = (w: SurfWater, x: number, z: number, near?: number): { z: number; y: number; footZ: number; footY: number; halfZ: number; most: number } => {
    const H = 0.25, at = (k: number): number => w.surfaceAt(x, k);
    let best = Number.NaN, top = -Infinity; const a = near === undefined ? z - 30 : near - 2, b = near === undefined ? z + 6 : near + 2;
    for (let k = a; k <= b; k += near === undefined ? 0.5 : H) { const y = at(k); if (y > top) { top = y; best = k; } }
    for (const step of [H, 0.05]) { const mid = best; for (let k = mid - 2 * step; k <= mid + 2 * step + 1e-9; k += step) { const y = at(k); if (y > top) { top = y; best = k; } } }
    const p = at(best - 0.3), q = at(best + 0.3), bend = p - 2 * top + q; if (bend < 0) best += 0.3 * Math.max(-0.5, Math.min(0.5, (0.5 * (p - q)) / bend));
    let footZ = best, footY = top, most = 0, before = top; for (let k = best + H; k <= best + 30; k += H) { const y = at(k); if (y < footY) { footY = y; footZ = k; } if (k < best + 14) most = Math.max(most, (before - y) / H); before = y; if (y > footY + 0.35 && k > best + 6) break; }
    const half = (top + footY) / 2; let halfZ = Number.NaN; for (let k = best; k <= footZ; k += H) { const y0 = at(k), y1 = at(k + H); if (y0 >= half && y1 < half) { halfZ = k + (H * (y0 - half)) / (y0 - y1); break; } }
    return { z: best, y: top, footZ, footY, halfZ, most };
  };
  const rowOf = (ride: Ride): number[] => {
    const s = ride.session as Any, { board, rider } = s, w = ride.feel, sea = seas[ride.water] as Any, c = board.centerOfMass, q = board.orientation, v = board.velocity, b = rider.position, u = rider.velocity, M = board.mass + rider.mass;
    // The surface's own rise at the place where the board was a step ago, m/s.
    const rate = ride.at ? (w.surfaceAt(ride.at.x, ride.at.z) - ride.at.y) / STEP : Number.NaN; const held = ride.was; ride.was = { x: board.position.x, y: board.position.y, z: board.position.z }; ride.at = { x: c.x, z: c.z, y: w.surfaceAt(c.x, c.z) };
    const o = w.sampleAt(board.position.x, board.position.y, board.position.z, sample), wall = o.flowAccelX !== undefined ? sea.steepTouch.share : 0;
    const f = ride.gauge.update(w, c, v, STEP, 55), body = [0, 0, 0], other = [0, 0, 0];
    for (let k = 0; k < rider.reaction.length; k += 1) body[k % 3] += rider.reaction[k] / STEP;
    for (const p of [rider.assistForce, rider.carryForce, rider.leanOutForce]) { other[0] += p.x; other[1] += p.y; other[2] += p.z; }
    const line = [sim.solver.time, RIDER_PHASES.indexOf(s.phase), c.x, c.y, c.z, q.x, q.y, q.z, q.w, v.x, v.y, v.z, (board.mass * c.x + rider.mass * b.x) / M, (board.mass * c.y + rider.mass * b.y) / M, (board.mass * c.z + rider.mass * b.z) / M,
      (board.mass * v.x + rider.mass * u.x) / M, (board.mass * v.y + rider.mass * u.y) / M, (board.mass * v.z + rider.mass * u.z) / M, ride.stick.now, ride.l2.now, ride.r2.now, rider.attached ? rider.balanceReserve ?? 1 : 0];
    for (const p of PARTS) { const x = board.forces[p]; line.push(x.x, x.y, x.z); }
    line.push(...body, ...other, o.outsideDomain ? Number.NaN : o.flowX, o.flowY, o.flowZ, o.normalX, o.normalY, o.normalZ, o.surfaceY, rate, o.breaking, o.voidFraction ?? 0, o.lensShare ?? 0, wall, o.waterDepth, o.bedY, board.wettedArea);
    const m = across(w, c.x, c.z), m1 = across(w, c.x - 3, c.z, m.z), m2 = across(w, c.x + 3, c.z, m.z), bed = w.sampleAt(c.x, m.y - 0.05, m.z, floor).bedY;
    line.push(f.valid ? f.aheadOfCrest : Number.NaN, f.valid ? f.crestSpeed : Number.NaN, f.valid ? f.faceHeight : Number.NaN, f.valid ? f.faceFraction : Number.NaN, f.directionX, f.directionZ, m.z, m.y, m.footZ, m.footY, m.halfZ, m1.z, m2.z, bed, m.most);
    // Which way the surface points now at the place where the board was a step ago: what the wave itself turned there, apart from the board's own way over a curved face.
    const h = held ? w.sampleAt(held.x, held.y, held.z, floor) : null; line.push(h && !h.outsideDomain ? h.normalX : Number.NaN, h && !h.outsideDomain ? h.normalY : Number.NaN, h && !h.outsideDomain ? h.normalZ : Number.NaN);
    return line;
  };
  const profile = (w: SurfWater, x: number, z: number): number[] => { const out: number[] = []; for (let k = -25; k <= 30; k += 0.5) out.push(r(w.surfaceAt(x, z + k), 3)!); return out; };
  const go = (ride: Ride, t: number, pop: boolean): void => {
    const { session, hand } = ride, w = ride.feel, standing = session.phase === 'standing', since = ride.stand === undefined ? -1 : t - ride.stand; let trim = 0; ride.share = ride.to > 0 ? Math.max(0, Math.min(1, (since - ride.from) / Math.max(STEP, ride.to - ride.from))) : 0;
    // The nearer-start hands read the crest before the step, from the water of this moment.
    const seen = ride.eye && !pop ? ride.eye.update(w, session.board.centerOfMass, session.board.velocity, STEP, 55) : null;
    if (standing) {
      const q = session.board.orientation, round = Math.atan2(-(1 - 2 * (q.x * q.x + q.y * q.y)), way * 2 * (q.x * q.z + q.w * q.y)) * DEG, lie = [{ lie: [q.x, q.y, q.z, q.w] }] as unknown as Row[], last = ride.looks[ride.looks.length - 1], above = noseRound(lie, way)[0], f = (ride.gauge as Any).frame;
      ride.seen = noseNext(ride.seen, (lie[0] as Any).lie, way); ride.looks.push({ since, seen: ride.seen ?? last?.seen ?? 0, round: last ? last.round + wrap(above - last.round) : above, face: f.valid ? f.faceFraction : null });
      const old = ride.looks[Math.max(0, ride.looks.length - 1 - Math.round(REACTION / STEP))], v = session.board.velocity, g = seen ?? f, want = hand.held(since, round, { ...old, since }, { nose: way * Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x ** 2 + q.y ** 2)), course: way * Math.atan2(v.x, v.z), speed: Math.hypot(v.x, v.z), ahead: g.valid ? g.aheadOfCrest : Number.NaN, crest: g.valid ? g.crestSpeed : Number.NaN }); if (hand.direct) ride.stick.now = want.stick; else ride.stick.go(since, want.stick); if (hand.eye) { ride.l2.now = want.crouch; ride.r2.now = want.compress; } else { ride.l2.go(since, want.crouch); ride.r2.go(since, want.compress); }
      if (hand.keeps !== undefined) trim = since < hand.keeps ? 1 : 0; else if (hand.trims && !ride.trimmed) { if (speedThroughWater(session.board, w, sample) >= 4.4) ride.trimmed = true; else trim = 1; }
    }
    session.step(STEP, w, { paddle: false, sprint: false, popUp: pop, steer: way * ride.stick.now, ...(ride.l2.now > 0 ? { crouch: ride.l2.now } : {}), ...(ride.r2.now > 0 ? { compress: ride.r2.now } : {}), ...(trim ? { trim } : {}) } as Any);
    if (session.phase === 'standing' && ride.stand === undefined) {
      ride.stand = t;
      // The stand's own speed: the surfer and board together slower over the ground by `less` m/s toward the beach, from the first moment on their feet.
      if (ride.less) { const { board, rider } = session as Any, v = board.velocity, n = Math.hypot(v.x, v.z), dx = (-v.x / n) * ride.less, dz = (-v.z / n) * ride.less; board.velocity.x += dx; board.velocity.z += dz; rider.velocity.x += dx; rider.velocity.z += dz; }
    }
    ride.rows.push(rowOf(ride));
    if (!session.rider.attached && ride.fell === undefined) { ride.fell = t; ride.cause = (session as Any).separation ?? '?'; }
    if ((ride.fell !== undefined && (ride.after += 1) > AFTER) || (ride.stand !== undefined && t - ride.stand >= (hand.long ? LONG : HOLD)) || (ride.stand === undefined && t > 25)) ride.done = true;
  };
  const probe = startZ - 36, span = Math.round((0.5 * config.peakPeriod) / STEP), rise = 0.3 * config.significantHeight, history: number[] = [], active: Any[] = [], end = sim.solver.time + periods * config.peakPeriod; let trigger = -Infinity, waves = 0, ticks = 0;
  while (sim.solver.time < end || active.length > 0) {
    sim.step(STEP); const now = sim.solver.time;
    if (now < end) { history.push(water.surfaceAt(startX, probe)); if (history.length > span) history.shift(); const n = history.length; if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= rise && now - trigger > 0.4 * config.peakPeriod) { trigger = now; waves += 1; if (now >= from) { const session = new RideSession(options); session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water); active.push({ index: waves, placed: now, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, behind: false, rides: null }); } } }
    for (let k = active.length - 1; k >= 0; k -= 1) {
      const w = active[k], t = now - w.placed;
      if (w.rides) {
        for (const ride of w.rides as Ride[]) if (!ride.done) { ticks += 1; go(ride, t, false); const since = ride.stand === undefined ? -1 : t - ride.stand; if (ride.name === 'own' && since >= 0 && since < 3 && Math.round(since / STEP) % 15 === 0) { const c = ride.session.board.centerOfMass; emit({ kind: 'profile', wave: w.index, since: r(since, 3), x: r(c.x), z: r(c.z), y: r(c.y), from: -25, step: 0.5, heights: profile(water, c.x, c.z), bare: profile(waters.nowall, c.x, c.z) }); } }
        if ((w.rides as Ride[]).every((x) => x.done)) { for (const ride of w.rides as Ride[]) emit({ kind: 'ride', wave: w.index, name: ride.name, stand: ride.stand === undefined ? null : r(w.placed + ride.stand), fell: ride.fell === undefined || ride.stand === undefined ? null : r(ride.fell - ride.stand, 3), cause: ride.cause ?? null, mass: [(ride.session as Any).board.mass, (ride.session as Any).rider.mass], rows: ride.rows.map((x) => x.map((y) => r(y))) }); active.splice(k, 1); } continue;
      }
      const { session } = w as { session: RideSession }, { board } = session, f = w.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55); if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) w.behind = true;
      const closing = f.crestSpeed - f.speedShoreward, toCrest = w.behind && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity; if (session.phase !== 'prone' || !session.rider.attached || t > 19) { emit({ kind: 'wave', wave: w.index, words: 'not caught' }); active.splice(k, 1); continue; }
      const cued = !!(session.rider as Any).popUpCue || inTakeOffWindow(f), cue = playerCue(cued, cued && later ? speedThroughWater(board, water, sample) : 0, later); if (w.behind && toCrest <= 2) w.sprinting = true;
      if (w.behind && cue) {
        const shared = [today, sim, sim.solver, config, board.shape, water] as object[];
        w.rides = asked.map((name): Ride => { const [kind, ...rest] = name.split('@'), sea = rest.find((x) => seas[x]) ?? 'today', ramp = rest.find((x) => x.startsWith('rise'))?.slice(4).split('-').map(Number), less = Number(rest.find((x) => x.startsWith('less'))?.slice(4) ?? 0); const ride: Ride = { name, kind, water: sea, feel: waters[sea], from: ramp?.[0] ?? 0, to: ramp?.[1] ?? 0, share: 0, less, hand: handOf(kind), session: forkOf(session, shared), gauge: forkOf(w.gauge, shared), stick: new Thumb(0.1), l2: new Thumb(0.1), r2: new Thumb(0.1), trimmed: false, seen: null, looks: [], rows: [], after: 0, done: false }; if (ride.hand.eye) ride.eye = forkOf(w.gauge, shared) as WaveFrameGauge; if (ramp) ride.feel = rising(ride); go(ride, t, true); return ride; });
        continue;
      }
      session.step(STEP, water, { paddle: true, sprint: w.sprinting, popUp: false, steer: 0 });
    }
  }
  void p0; void G;
  emit({ kind: 'done', waves, ticks, seconds: (Date.now() - began) / 1000 });
}
run();
