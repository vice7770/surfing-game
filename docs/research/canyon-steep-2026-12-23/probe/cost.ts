/**
 * What a standing surfer's step costs with the steep wall and without it, for a quiet machine. The sea runs up to FROM first and then waits for the file GO,
 * so that the quiet window holds only the measuring. Every half second two surfers stand at the same place at the wall's foot, one in the water with the
 * wall, one in the same sea without it (the wall never writes into the sea, so that is the switch off). Both steps, and the wave's gauge for each, are timed
 * one right after the other, taking turns who goes first. Env: ADDRESS, KEYS (the ride's own switches), SWELL, SEED, FROM, TO (s), GO (a file; none: no wait).
 */
import '../../../../scripts/stability-location';
import { existsSync, readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater, STEEP_CELL } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, emptyLane, steepFoot } from '../../../../src/wave/steepMap';

const E = process.env, STEP = 1 / 60, f = (v: number, n = 2) => v.toFixed(n), say = (line: string) => console.log(`${new Date().toISOString().slice(11, 19)} ${line}`);
(globalThis as any).location = { search: `${readFileSync(E.ADDRESS!, 'utf8').trim()}&canyonFace=steep&steepPace=half` };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'big', tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, Number(E.SEED ?? 1), true), compute: 'cpu', dx: 1 };
const sim: any = new SurfZoneSimulation(config, 'warm'), s: any = sim.solver, FROM = Number(E.FROM ?? 58), TO = Number(E.TO ?? 66), WARM = 1.5, lane = emptyLane();
const opts: any = {}; for (const key of E.KEYS ? readFileSync(E.KEYS, 'utf8').split(',') : []) if (config[key] !== undefined) opts[key] = config[key];
const on = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const off = PhysicalSurfWater.forSimulation(new Proxy(sim, { get: (o, key) => (key === 'steep' ? undefined : typeof o[key] === 'function' ? o[key].bind(o) : o[key]) }) as any, undefined, 1);
interface Ride { session: RideSession; gauge: WaveFrameGauge; ms: number; gaugeMs: number; done: boolean }
interface Pair { at: number; on: Ride; off: Ride }
const pairs: Pair[] = [], rows: number[][] = [], follow: number[] = [];
const ride = (water: PhysicalSurfWater, place: any): Ride => { const session = new RideSession(opts); session.place(place, water); return { session, gauge: new WaveFrameGauge({ directionX: 0, directionZ: 1 }), ms: 0, gaugeMs: 0, done: false }; };
const step = (r: Ride, water: PhysicalSurfWater) => {
  water.steepCell = STEEP_CELL.riding;
  water.steepGoesWith(r.session.board.velocity);
  const a = performance.now();
  water.withSurfaceNodeCache(() => r.session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: 0, compress: 1 } as any));
  const b = performance.now();
  water.withSurfaceNodeCache(() => r.gauge.update(water, r.session.board.centerOfMass, r.session.board.velocity, STEP, 55));
  r.ms = b - a; r.gaugeMs = performance.now() - b;
  if (r.session.phase !== 'standing') r.done = true;
};
const update = sim.steep.update;
sim.steep.update = function (...a: any[]) { const t = performance.now(), r = update.apply(this, a); follow.push(performance.now() - t); return r; };
let waited = false, next = FROM - WARM, began = 0, turn = 0, stood = 0;
say('the sea runs up');
while (s.time < TO) {
  if (!waited && s.time >= FROM) {
    say(`ready at ${f(s.time, 1)} s of the sea, warmed up on ${rows.length} steps`);
    while (E.GO && !existsSync(E.GO)) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
    waited = true; began = performance.now(); rows.length = follow.length = pairs.length = stood = 0; next = s.time;
    say('go');
  }
  sim.step(s.time < 2 * config.peakPeriod && s.time < FROM - 5 ? Math.min(s.maxStableStep(), STEP * 2) : STEP);
  if (s.time < FROM - WARM) continue;
  if (s.time >= next) {
    next += 0.5;
    const { lanes } = sim.steep, map = new SteepMap(lanes);
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const o = slot * STEEP_SLOT_FLOATS, way = lanes[o + 5], x = lanes[o + 4] + 4 * way;
      if (!(lanes[o + 1] > 0) || !map.laneAt(slot, x, lane) || lane.g < 0.5) continue;
      const place = { x, z: lane.zc + lane.d + steepFoot(lane), heading: way * 1.05, speed: 9, phase: 'standing' };
      pairs.push({ at: s.time, on: ride(on, place), off: ride(off, place) }); stood += 1;
    }
  }
  for (const pair of pairs) {
    if (pair.on.done || pair.off.done) continue;
    turn += 1;
    if (turn % 2) { step(pair.on, on); step(pair.off, off); } else { step(pair.off, off); step(pair.on, on); }
    if (!pair.on.done && !pair.off.done) rows.push([pair.on.ms, pair.off.ms, pair.on.gaugeMs, pair.off.gaugeMs]);
  }
}
if (!rows.length) throw new Error('Nobody stood');
const at = (v: number[], q: number) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(q * v.length))], three = (v: number[]) => `${f(at(v, 0.5))} (one in ten under ${f(at(v, 0.1))}, nine in ten under ${f(at(v, 0.9))})`;
say(`${config.seed} ${E.SWELL ?? 'big'}, ${FROM} to ${TO} s: ${stood} pairs of surfers, ${rows.length} steps in which both stand; measured in ${f((performance.now() - began) / 1000, 0)} s`);
for (const [name, a, b] of [['the ride\'s step, ms', 0, 1], ['the wave\'s gauge, ms', 2, 3]] as const) console.log(`${name}: with the wall ${three(rows.map((r) => r[a]))}; without ${three(rows.map((r) => r[b]))}; more with it, step by step ${three(rows.map((r) => r[a] - r[b]))}`);
console.log(`the wall's follower, once a step, ms: ${three(follow)}`);
