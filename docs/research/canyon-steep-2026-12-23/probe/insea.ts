/**
 * The steep face in the ride's own water, in the running sea (step 3b). Every tenth of a second, over the wall's whole width: is the surface a body feels
 * the drawn one (height, slope); how fast is the water against the wall's own travel; how far does anything step from one place to the next centimetre and
 * from one step to the next. Then surfers put on the wall, for what a step of the ride asks and what it costs. Env: ADDRESS, SWELL, SEED, FROM, TO (s), STAND (s, a list).
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { SteepPatch } from '../../../../src/physics/SteepPatch';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, emptyLane, steepFoot, steepHeight, steepPlace } from '../../../../src/wave/steepMap';

const E = process.env, STEP = 1 / 60, D = 180 / Math.PI, f = (v: number, n = 2) => v.toFixed(n);
(globalThis as any).location = { search: `${readFileSync(E.ADDRESS!, 'utf8').trim()}&canyonFace=steep` };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: 1 };
const sim: any = new SurfZoneSimulation(config, 'warm'), s: any = sim.solver, FROM = Number(E.FROM ?? 54), TO = Number(E.TO ?? 70);
const water = PhysicalSurfWater.forSimulation(sim, undefined, 1), out = createWaterSample(), lane = emptyLane(), p = { z: 0, q: 0, w: 0 };
const most: Record<string, [number, string]> = {}, all: Record<string, number[]> = {};
const note = (name: string, v: number, where: () => string) => { (all[name] ??= []).push(v); if (!(v <= (most[name]?.[0] ?? -1))) most[name] = [v, where()]; };

// What a step of the ride asks of the wall.
let asked = 0, met = 0, ms = 0, on = false;
const P = SteepPatch.prototype as any, touch = P.touch, height = P.heightAt;
P.touch = function (...a: any[]) { if (!on) return touch.apply(this, a); const t = performance.now(), r = touch.apply(this, a); ms += performance.now() - t; asked += 1; if (r) met += 1; return r; };
P.heightAt = function (...a: any[]) { if (!on) return height.apply(this, a); const t = performance.now(), r = height.apply(this, a); ms += performance.now() - t; asked += 1; if (r === r) met += 1; return r; };

const field = (x: number, y: number, z: number, into: number[]) => { water.sampleAt(x, y, z, out); into[0] = out.surfaceY; into[1] = out.flowX; into[2] = out.flowY; into[3] = out.flowZ; into[4] = Math.acos(Math.min(1, out.normalY)) * D; into[5] = out.normalX; into[6] = out.normalZ; into[7] = out.normalY; return into; };
const turn = (a: number[], b: number[]) => Math.acos(Math.min(1, a[5] * b[5] + a[6] * b[6] + a[7] * b[7])) * D;
const A: number[] = [], B: number[] = [], C: number[] = [];
let n = 0;
/** The wall now: every fourth metre along it, every third of a metre over it. */
function look() {
  const lanes = sim.steep.lanes, map = new SteepMap(lanes), t = s.time;
  water.setSampleTime(0);
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    const o = slot * STEEP_SLOT_FLOATS;
    if (!(lanes[o + 1] > 0)) continue;
    const front = lanes[o + 4], way = lanes[o + 5];
    for (let a = -13; a < 23; a += 4) {
      const x = front + a * way + 0.37;
      if (!map.laneAt(slot, x, lane) || !(lane.g > 0)) continue;
      const share = lane.g, pace = Math.max(3, lane.c), where = (k: number) => () => `${f(t, 1)} s, ${a} m ahead, ${f(k)} of the way, share ${f(share)}`;
      // The drawn place of the sea's own water, and what a body finds there.
      for (let k = -0.6; k < 2; k += 0.1) {
        map.laneAt(slot, x, lane);
        const u = k * lane.L; steepPlace(lane, u, p);
        const drawn = steepHeight(lane, p, plain.surfaceAt(x, lane.zc + u));
        note('surface from the drawn, m', Math.abs(water.surfaceAt(x, p.z) - drawn), where(k));
        field(x, drawn, p.z, A);
        note("a sample's surface from the drawn, m", Math.abs(A[0] - drawn), where(k));
        const e = 0.02, slope = [(water.surfaceAt(x + e, p.z) - water.surfaceAt(x - e, p.z)) / (2 * e), (water.surfaceAt(x, p.z + e) - water.surfaceAt(x, p.z - e)) / (2 * e)], size = Math.hypot(slope[0], 1, slope[1]);
        note('slope from the drawn, degrees', Math.acos(Math.min(1, (-A[5] * slope[0] + A[7] - A[6] * slope[1]) / size)) * D, where(k));
        if (share > 0.3) note("water faster than the wave's pace, m/s", Math.hypot(A[1], A[2], A[3]) - pace, where(k));
        field(x, drawn, p.z + 0.01, B);
        note('across shore, 1 cm: slope, degrees', turn(A, B), where(k)); note('across shore, 1 cm: water, m/s', Math.hypot(A[1] - B[1], A[2] - B[2], A[3] - B[3]), where(k));
        field(x + 0.01, drawn, p.z, C);
        note('along shore, 1 cm: slope, degrees', turn(A, C), where(k)); note('along shore, 1 cm: water, m/s', Math.hypot(A[1] - C[1], A[2] - C[2], A[3] - C[3]), where(k));
      }

    }
  }
}
/** The same sea without the face, for the height the map starts from. */
const plain = PhysicalSurfWater.forSimulation(new Proxy(sim, { get: (o, key) => (key === 'steep' ? undefined : typeof o[key] === 'function' ? o[key].bind(o) : o[key]) }) as any, undefined, 1);

const stands = (E.STAND ?? '57,59,61,63').split(',').map(Number), rides: { session: RideSession; at: number; asked: number[]; met: number[]; ms: number[]; whole: number[]; line: string[] }[] = [];
const SET = 8, still: number[][] = [];
while (s.time < TO) {
  sim.step(s.time < 2 * config.peakPeriod && s.time < FROM - 3 ? Math.min(s.maxStableStep(), STEP * 2) : STEP);
  if (s.time < FROM) continue;
  n += 1;
  if (n % SET === 0) look();
  // One place that stands still while the wave goes through it: how far all jumps from one step to the next.
  const lanes = sim.steep.lanes;
  for (let i = 0; i < 40; i += 1) {
    const x = 45 - 2.3 * i, z = -96 + 1.1 * (i % 13), now = field(x, water.surfaceAt(x, z) - 0.05, z, []), was = still[i];
    if (was && lanes[1] + lanes[1 + STEEP_SLOT_FLOATS] > 0) { note('in one step, one place: height, m', Math.abs(now[0] - was[0]), () => `${f(s.time)} s, x ${f(x, 1)}, z ${f(z, 1)}`); note('in one step, one place: slope, degrees', turn(now, was), () => `${f(s.time)} s, x ${f(x, 1)}, z ${f(z, 1)}`); note('in one step, one place: water, m/s', Math.hypot(now[1] - was[1], now[2] - was[2], now[3] - was[3]), () => `${f(s.time)} s, x ${f(x, 1)}, z ${f(z, 1)}`); }
    still[i] = now;
  }
  while (stands.length && s.time >= stands[0]) {
    stands.shift();
    const map = new SteepMap(lanes);
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const o = slot * STEEP_SLOT_FLOATS; if (!(lanes[o + 1] > 0)) continue;
      const x = lanes[o + 4] + 4 * lanes[o + 5]; if (!map.laneAt(slot, x, lane) || lane.g < 0.5) continue;
      const session = new RideSession(config.rideOptions ?? {});
      session.place({ x, z: lane.zc + lane.d + 0.4 * steepFoot(lane), heading: lanes[o + 5] * 1.2, speed: 5, phase: 'standing' }, water);
      rides.push({ session, at: s.time, asked: [], met: [], ms: [], whole: [], line: [] });
    }
  }
  for (const ride of rides) {
    if (s.time - ride.at > 2.5) continue;
    asked = met = 0; ms = 0; on = true;
    const t0 = performance.now(); water.withSurfaceNodeCache(() => ride.session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: 0 } as any)); const whole = performance.now() - t0;
    on = false;
    ride.asked.push(asked); ride.met.push(met); ride.ms.push(ms); ride.whole.push(whole);
    if (ride.asked.length % 15 === 0) ride.line.push(`${f(s.time - ride.at)} s ${ride.session.phase} y ${f(ride.session.board.position.y)} v ${f(ride.session.board.velocity.length(), 1)}`);
  }
}
const at = (v: number[], q: number) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(q * v.length))];
console.log(`${config.seed} ${E.SWELL ?? 'big'}, ${FROM} to ${TO} s`);
for (const name of Object.keys(all)) console.log(`${name}: half ${at(all[name], 0.5).toPrecision(2)}, 99 of 100 ${at(all[name], 0.99).toPrecision(3)}, most ${most[name][0].toPrecision(3)} (${most[name][1]}); ${all[name].length} places`);
for (const r of rides) console.log(`stood ${f(r.at, 1)} s: asks ${at(r.asked, 0.5)} / ${at(r.asked, 0.9)} a step, on the wall ${at(r.met, 0.5)} / ${at(r.met, 0.9)}; ${f(at(r.ms, 0.5))} / ${f(at(r.ms, 0.9))} ms of the ride's ${f(at(r.whole, 0.5))} / ${f(at(r.whole, 0.9))}\n   ${r.line.join('; ')}`);
