/**
 * The steady table held against real waves, and the rail rule ridden on them. One live sea of the game; a surfer paddles in and pops up by the game's own cue, and at the pop-up every arm
 * goes on from a copy of that surfer (as `real-turns/tools/quickRides.ts`), so all arms ride the same catch. The stick goes out toward the wave at 0.85 s after the stand for 0.7 or 1 s (`FORS`), then
 * back, a hand of 0.15 s; the ride is followed 2.2 s more. The game's own balance holds the turn.
 *   turn <hands> <bite> <cap> <stick>: `bite` for RAIL_BITE (deg), `cap` for the most lean the balance is asked (0 = the game's own). Hands: stand, crouch, compress held all through, or
 *                                      r2>crouch: L2 and R2 held, R2 let go 0.6 s after the stick went out.
 *                                      A cap written 50:25 is reached slowly: free up to 15 deg under it, 25 deg/s from there (`unload.ts`, `last25`).
 *                                      50:-300 is the smooth way in: the pace of the lean asked is the smaller of the game's own and (cap - asked) / 300 ms, 8 deg/s at least (`soft300`).
 *   none <hands>:                      the same surfer without the stick, followed as long (NONE=1).
 *   back <hands> <bite> <cap> <stick>: the same, but the stick goes straight over to the other side for 1 s: the turn back.
 * Where the lean stands still for 0.2 s the turn can be read against the steady table (`wavetab.py`). A lean held from outside, as on level water, does not work here: with the board's roll
 * free it goes over to 90 deg within half a second (the first sea, thrown away).
 * Needs the bundle made changeable by `bundle.sh`.
 *   env ADDRESS=<file> SWELL=medium|big SEED=1 PERIODS=10 [FORS=0.7,1] [HANDS=stand,crouch,r2>crouch] [RULES=48:0,48:45,…] [BACK=48:0,…] [ONLY=<regular expression>] OUT=<jsonl> node waves.mjs
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { DEG, G, STEP, read, riderOptions, type Any } from './lab';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../../../../src/wave/SurfZoneSimulation';
import { forkOf } from '../../../../scripts/rider-copy';

const E = process.env, ADDRESS = E.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', OUT = E.OUT!, ONLY = new RegExp(E.ONLY ?? '.');
const swell = (E.SWELL ?? 'medium') as 'medium' | 'big', seed = Number(E.SEED ?? 1), periods = Number(E.PERIODS ?? 10), FORS = (E.FORS ?? '0.7,1').split(',').map(Number);
export const COLUMNS = ['t', 'asked', 'lean', 'roll', 'tilt', 'press', 'rest', 'load', 'knees', 'pull', 'path', 'ground', 'through', 'slip', 'reserve', 'round', 'height', 'legs', 'wet', 'flow', 'steep', 'down'];
interface Arm { name: string; back: boolean; hands: string; out: number; bite: number; cap: number; last: number }
interface Ride { arm: Arm; session: RideSession; stick: number; l2: number; r2: number; most: number; stand?: number; fell?: number; cause?: string; rows: number[][]; was: Vector3; done: boolean }
const arms: Arm[] = [];
const list = (x: string): number[][] => x.split(',').filter(Boolean).map((y) => y.split(':').map(Number));
for (const hands of (E.HANDS ?? 'stand,crouch,r2>crouch').split(',')) for (const out of FORS) {
  for (const [bite, cap, last = 0] of list(E.RULES ?? '48:0,48:45,48:50')) arms.push({ name: `turn ${hands} ${bite} ${cap}${last ? `:${last}` : ''} ${out}`, back: false, hands, out, bite, cap, last });
  if (out === FORS[0]) for (const [bite, cap, last = 0] of list(E.BACK ?? '48:0,48:45,48:50')) arms.push({ name: `back ${hands} ${bite} ${cap}${last ? `:${last}` : ''} ${out}`, back: true, hands, out, bite, cap, last });
}
if (E.NONE) for (const hands of (E.HANDS ?? 'stand,crouch,r2>crouch').split(',')) arms.push({ name: `none ${hands}`, back: false, hands, out: FORS[FORS.length - 1], bite: 48, cap: 0, last: 0 });
const chosen = arms.filter((a) => ONLY.test(a.name));
const emit = (line: unknown): void => appendFileSync(OUT, `${JSON.stringify(line)}\n`);
const began = Date.now(), options = riderOptions(ADDRESS), way = -1;
writeFileSync(OUT, '');
(globalThis as Any).location = { search: `?${readFileSync(ADDRESS, 'utf8').trim()}` };
const config = { ...surfZoneConfigFor(physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' }), seed, true), compute: 'cpu' } as Any;
const sim = new SurfZoneSimulation(config), physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const water = { sampleAt: (x: number, y: number, z: number, o: Any) => physical.sampleAt(x, y, z, o), surfaceAt: (x: number, z: number) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => physical.setSampleTime(o) } as unknown as SurfWater;
const focus = sim.breakPoint(), startX = focus.x + rideLineupAlong(config), startZ = focus.z - rideLineupOffset(config), direction = (config.directionDegrees * Math.PI) / 180, later = config.cueLater === 'on';
const sample = createWaterSample(), side = new Vector3();
const rules = globalThis as Any;
if (!rules.__turnRules) throw new Error('the bundle is not made changeable: bundle.sh');
emit({ kind: 'sea', swell, seed, columns: COLUMNS, arms: chosen.map((a) => a.name) });
function go(ride: Ride, t: number, pop: boolean): void {
  const { session, arm } = ride, rider = session.rider as Any, FOR = arm.out, since = ride.stand === undefined ? -1 : t - ride.stand;
  // The last 15 deg under the cap at `last` deg/s, begun anew with every push of the stick.
  if (arm.last > 0 && Math.abs(ride.stick) < 0.5) ride.most = arm.cap - 15;
  else if (arm.last > 0 && Math.abs(rider.bank?.angle ?? 0) * DEG > arm.cap - 25) ride.most = Math.min(arm.cap, ride.most + arm.last * STEP);
  if (arm.last < 0) {
    const own = Math.min(ride.most, Math.abs(rider.leanAsked ?? 0) * DEG);
    ride.most = ride.stick === 0 ? 0 : Math.min(arm.cap, own + Math.max(8, ((arm.cap - own) * 1000) / -arm.last) * STEP);
  }
  rules.__turnRules(arm.bite, arm.last && (arm.last > 0 || ride.stick !== 0) ? Math.max(0.5, ride.most) : arm.cap);
  const out = arm.name.startsWith('none') ? 0 : since >= 0.85 && since < 0.85 + FOR ? 1 : arm.back && since >= 0.85 + FOR && since < 1.85 + FOR ? -1 : 0;
  // A hand of 0.15 s.
  ride.stick += Math.max(-STEP / 0.15, Math.min(STEP / 0.15, out - ride.stick));
  ride.was.copy(session.board.velocity);
  // The stance goes in 0.2 s after the stand, with the same hand.
  const held = (on: boolean, now: number): number => now + Math.max(-STEP / 0.15, Math.min(STEP / 0.15, (on ? 1 : 0) - now)), r2 = arm.hands === 'compress' || (arm.hands === 'r2>crouch' && since < 0.85 + 0.6);
  ride.l2 = held(since >= 0.2 && arm.hands.endsWith('crouch'), ride.l2); ride.r2 = held(since >= 0.2 && r2, ride.r2);
  const stance = { ...(ride.l2 > 0 ? { crouch: ride.l2 } : {}), ...(ride.r2 > 0 ? { compress: ride.r2 } : {}) };
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: way * ride.stick, ...stance } as Any);
  if (session.phase === 'standing') ride.stand ??= t;
  if (ride.stand !== undefined && rider.attached) {
    const r = read(session), { board } = session, v = board.velocity, u = water.sampleAt(board.position.x, board.position.y, board.position.z, sample);
    side.set(1, 0, 0).applyQuaternion(rider.heading);
    const tilt = Math.atan2(rider.waterUp.dot(side), rider.waterUp.y) * DEG, was = ride.was, q = board.orientation;
    const bend = (was.z * v.x - was.x * v.z) / Math.max(1e-6, Math.hypot(was.x, was.z)) / STEP / G;
    // How steep the water under the feet is, and how far it falls away along the way the board goes, deg.
    const n = rider.waterUp, steep = Math.acos(Math.min(1, n.y)) * DEG, down = Math.atan2(n.x * v.x + n.z * v.z, n.y * Math.max(0.1, Math.hypot(v.x, v.z))) * DEG;
    const round = Math.atan2(-(1 - 2 * (q.x * q.x + q.y * q.y)), way * 2 * (q.x * q.z + q.w * q.y)) * DEG;
    ride.rows.push([t - ride.stand, (rider.leanAsked ?? 0) * DEG * way, r.lean * way, r.rail * way, tilt * way, r.press * 1000 * way, r.rest * way, r.load, r.knees, r.pull * way, bend * way, r.ground, Math.hypot(v.x - u.flowX, v.y - u.flowY, v.z - u.flowZ), r.slip * way, rider.balanceReserve ?? 1, round, board.position.y, r.legs, r.wet, Math.hypot(u.flowX, u.flowZ), steep, down].map((x) => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : 0)));
  }
  if (!rider.attached && ride.fell === undefined) { ride.fell = t; ride.cause = `${rider.fallTest ?? '?'}/${(session as Any).separation ?? '?'}`; ride.done = true; }
  if ((ride.stand !== undefined && t - ride.stand >= 0.85 + FOR + (arm.back ? 3.2 : 2.2)) || (ride.stand === undefined && t > 25)) ride.done = true;
}
const probe = startZ - 36, span = Math.round((0.5 * config.peakPeriod) / STEP), rise = 0.3 * config.significantHeight, history: number[] = [], active: Any[] = [], end = sim.solver.time + periods * config.peakPeriod;
let trigger = -Infinity, waves = 0;
while (sim.solver.time < end || active.length > 0) {
  sim.step(STEP);
  const now = sim.solver.time;
  if (now < end) {
    history.push(water.surfaceAt(startX, probe));
    if (history.length > span) history.shift();
    const n = history.length;
    if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= rise && now - trigger > 0.4 * config.peakPeriod) {
      trigger = now;
      const session = new RideSession(options as Any);
      session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
      active.push({ index: (waves += 1), placed: now, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, behind: false, rides: null });
    }
  }
  for (let k = active.length - 1; k >= 0; k -= 1) {
    const w = active[k], t = now - w.placed;
    if (w.rides) {
      for (const ride of w.rides as Ride[]) if (!ride.done) go(ride, t, false);
      if ((w.rides as Ride[]).every((x) => x.done)) {
        for (const ride of w.rides as Ride[]) emit({ kind: 'ride', wave: w.index, name: ride.arm.name, stand: ride.stand === undefined ? null : Math.round((w.placed + ride.stand) * 100) / 100, fell: ride.fell === undefined || ride.stand === undefined ? null : Math.round((ride.fell - ride.stand) * 1000) / 1000, cause: ride.cause ?? null, rows: ride.rows });
        active.splice(k, 1);
      }
      continue;
    }
    const { session } = w as { session: RideSession }, { board } = session, f = w.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
    if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) w.behind = true;
    const closing = f.crestSpeed - f.speedShoreward, toCrest = w.behind && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
    if (session.phase !== 'prone' || !session.rider.attached || t > 19) { emit({ kind: 'wave', wave: w.index, words: 'not caught' }); active.splice(k, 1); continue; }
    const today = !!(session.rider as Any).popUpCue || inTakeOffWindow(f), cue = playerCue(today, today && later ? speedThroughWater(board, water, sample) : 0, later);
    if (w.behind && toCrest <= 2) w.sprinting = true;
    if (w.behind && cue) {
      const shared = [water, physical, sim, sim.solver, config, board.shape] as object[];
      w.rides = chosen.map((arm): Ride => { const ride: Ride = { arm, session: forkOf(session, shared), stick: 0, l2: 0, r2: 0, most: 0, rows: [], was: new Vector3(), done: false }; go(ride, t, true); return ride; });
      continue;
    }
    session.step(STEP, water, { paddle: true, sprint: w.sprinting, popUp: false, steer: 0 });
  }
}
emit({ kind: 'done', waves, seconds: Math.round((Date.now() - began) / 1000) });
