/**
 * The steep face in the ride's own water, in the running sea (step 3b). Every tenth of a second, over the wall's whole width: is the surface a body feels
 * the drawn one (height, slope); how fast is the water against the wall's own travel; how far does anything step from one place to the next centimetre and
 * from one step to the next. Then surfers put on the wall, for what a step of the ride asks and what it costs. Env: ADDRESS, SWELL, SEED, FROM, TO (s), STAND (s, a list),
 * CELL (one size of `steepCell`, m, for all), CELLS (sizes to compare with every place worked out, a list; the cost is then no measure).
 */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater, STEEP_CELL } from '../../../../src/physics/PhysicalSurfWater';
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
const A: number[] = [], B: number[] = [], C: number[] = [], misses: string[] = [];
/** The angle between the slope felt (`felt`, from `field`) and the drawn surface's own over 2 `e` m. */
const tilt = (x: number, z: number, e: number, felt: number[]) => {
  const sx = (water.surfaceAt(x + e, z) - water.surfaceAt(x - e, z)) / (2 * e), sz = (water.surfaceAt(x, z + e) - water.surfaceAt(x, z - e)) / (2 * e);
  return Math.acos(Math.min(1, (-felt[5] * sx + felt[7] - felt[6] * sz) / Math.hypot(sx, 1, sz))) * D;
};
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
        note('slope from the drawn, degrees, over 4 cm', tilt(x, p.z, 0.02, A), where(k)); note('slope from the drawn, degrees, over 1 cm', tilt(x, p.z, 0.005, A), where(k));
        const high = (drawn - lane.low) / (lane.top - lane.low), part = high > 0.9 ? 'the top tenth' : high > 2 / 3 ? 'between' : 'the lower two thirds', own = (water as any).steepTouch.pace;
        if (share > 0.3 && k > -0.1 && k < 1.05) note(`water faster than the wall's own travel, ${part}, m/s`, Math.hypot(A[1], A[2], A[3]) - own, where(k));
        const miss = tilt(x, p.z, 0.005, A);
        if (miss > 2) misses.push(`${f(t)} s, ${a} m ahead, ${f(high)} of the height, share ${f(share)}: ${f(miss, 1)} degrees`);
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

/** The same water with every place worked out, and with other cells (`CELLS`): asked beside the ride's own, at the same places. */
const cells = (E.CELLS ?? '').split(',').filter(Boolean).map(Number), beside = cells.length ? [0, ...cells].map((cell) => { const w = PhysicalSurfWater.forSimulation(sim, undefined, 1); w.steepCell = cell; return w; }) : [];
interface Worst { deep: number; turn: number; push: number; rush: number; at: string }
const worst: Worst[][] = cells.map(() => []);
const full = createWaterSample(), carried = createWaterSample();
const part = { sums: cells.map(() => [0, 0, 0, 0, 0, 0, 0, 0]), step: cells.map(() => ({ deep: 0, turn: 0, push: 0, rush: 0, at: '' }) as Worst) };
const vector = (v: number[], o: number) => Math.hypot(v[o], v[o + 1], v[o + 2]);
/** The step just asked for, its 32 part-steps together: the float (depth under the surface, up to 6 cm, along the slope) and the press of the water (its speed at the board square to it, squared). */
const close = () => { part.sums.forEach((v, c) => { const w = part.step[c]; if (v[6] > 0) w.push = Math.max(w.push, (100 * vector(v, 0)) / v[6]); if (v[7] > 0) w.rush = Math.max(w.rush, (100 * vector(v, 3)) / v[7]); v.fill(0); }); };
const plainSample = water.sampleAt.bind(water) as any, setTime = water.setSampleTime.bind(water);
let comparing: RideSession | undefined;
if (beside.length) {
  (water as any).setSampleTime = (t: number) => { setTime(t); for (const w of beside) w.setSampleTime(t); };
  (water as any).sampleAt = (x: any, y: any, z: any, into: any) => {
    if (comparing && typeof x === 'number') {
      beside[0].sampleAt(x, y, z, full);
      const board = comparing.board.velocity, weigh = (q: any, n: number) => Math.min(0.06, Math.max(0, q.surfaceY - y)) * n, press = (q: any, n: number) => { const v = (q.flowX - board.x) * q.normalX + (q.flowY - board.y) * q.normalY + (q.flowZ - board.z) * q.normalZ; return q.surfaceY > y ? v * v * n : 0; };
      cells.forEach((_, c) => {
        beside[c + 1].sampleAt(x, y, z, carried);
        const v = part.sums[c], w = part.step[c];
        // Height and slope at the water alone: a place over it feels neither.
        if (Math.max(carried.surfaceY, full.surfaceY) < y - 0.02) return;
        w.deep = Math.max(w.deep, Math.abs(carried.surfaceY - full.surfaceY) * full.normalY);
        w.turn = Math.max(w.turn, Math.acos(Math.min(1, carried.normalX * full.normalX + carried.normalY * full.normalY + carried.normalZ * full.normalZ)) * D);
        ['normalX', 'normalY', 'normalZ'].forEach((n, i) => { v[i] += weigh(carried, (carried as any)[n]) - weigh(full, (full as any)[n]); v[3 + i] += press(carried, (carried as any)[n]) - press(full, (full as any)[n]); });
        v[6] += weigh(full, 1); v[7] += press(full, 1);
      });
    }
    return plainSample(x, y, z, into);
  };
}

const stands = (E.STAND ?? '57,59,61,63').split(',').map(Number), rides: { session: RideSession; at: number; asked: number[]; met: number[]; ms: number[]; whole: number[]; line: string[] }[] = [];
const cost: Record<string, number[][]> = {};
/**
 * The same step's questions asked again, twenty times, the fastest kept: what they cost whatever else the machine does. Each time as in a new step: nothing of
 * it is known. With the wall as the ride has it, with every place worked out, and the sea alone.
 */
const again: number[][] = [], questions: number[] = [];
let listening = false;
const listen = water.sampleAt.bind(water) as any;
(water as any).sampleAt = (x: any, y: any, z: any, into: any) => { if (listening && typeof x === 'number') questions.push(x, y, z, (water as any).sampleTime); return listen(x, y, z, into); };
const repeat = () => {
  const w = water as any, cell = w.steepCell, into = createWaterSample(), fastest = (ask: (x: number, y: number, z: number) => void) => {
    let best = Infinity;
    for (let n = 0; n < 20; n += 1) {
      w.steepStep = -1;
      for (const c of w.steepCells) if (c) c.step = -1;
      const t = performance.now();
      water.withSurfaceNodeCache(() => { for (let i = 0; i < questions.length; i += 4) { w.sampleTime = questions[i + 3]; ask(questions[i], questions[i + 1], questions[i + 2]); } });
      best = Math.min(best, performance.now() - t);
    }
    return best;
  };
  const time = w.sampleTime, sea = fastest((x, y, z) => w.seaSample(x, y, z, into)), wall = fastest((x, y, z) => w.steepSample(x, y, z, into));
  w.steepCell = 0;
  again.push([questions.length / 4, wall - sea, fastest((x, y, z) => w.steepSample(x, y, z, into)) - sea, sea]);
  w.steepCell = cell; w.sampleTime = time;
};
const SET = 8, still: { at: [number, number, number]; ahead: number; share: number; was: number[]; sea: number }[] = [];
while (s.time < TO) {
  sim.step(s.time < 2 * config.peakPeriod && s.time < FROM - 3 ? Math.min(s.maxStableStep(), STEP * 2) : STEP);
  if (s.time < FROM) continue;
  n += 1;
  if (n % SET === 0) look();
  // Places over the wall: what they found at the end of the last step against what this step finds for that same moment (a ride goes from the one to the other).
  const lanes = sim.steep.lanes;
  water.setSampleTime(-STEP); plain.setSampleTime(-STEP);
  for (const place of still) {
    const [x, y, z] = place.at, now = field(x, y, z, []), { was } = place, where = () => `${f(s.time)} s, x ${f(x, 1)}, ${f(place.ahead, 1)} m ahead of the crest, share ${f(place.share)}`;
    note('from step to step: height, m', Math.abs(now[0] - was[0]), where); note('from step to step: height beyond the sea\'s own step, m', Math.abs(now[0] - was[0]) - Math.abs(plain.surfaceAt(x, z) - place.sea), where); note('from step to step: slope, degrees', turn(now, was), where); note('from step to step: water, m/s', Math.hypot(now[1] - was[1], now[2] - was[2], now[3] - was[3]), where);
  }
  water.setSampleTime(0); plain.setSampleTime(0);
  still.length = 0;
  for (let slot = 0, map = new SteepMap(lanes); slot < STEEP_SLOTS; slot += 1) {
    const o = slot * STEEP_SLOT_FLOATS;
    if (!(lanes[o + 1] > 0)) continue;
    for (let i = 0; i < 24; i += 1) {
      const x = lanes[o + 4] + lanes[o + 5] * (((n * 7.3 + i * 1.7) % 36) - 14);
      if (!map.laneAt(slot, x, lane) || !(lane.g > 0)) continue;
      const ahead = -4 + ((n * 0.37 + i * 0.61) % 14), z = lane.zc + ahead, y = water.surfaceAt(x, z) - 0.05;
      still.push({ at: [x, y, z], ahead, share: lane.g, was: field(x, y, z, []), sea: plain.surfaceAt(x, z) });
    }
  }
  while (stands.length && s.time >= stands[0]) {
    stands.shift();
    const map = new SteepMap(lanes);
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const o = slot * STEEP_SLOT_FLOATS; if (!(lanes[o + 1] > 0)) continue;
      const x = lanes[o + 4] + 4 * lanes[o + 5]; if (!map.laneAt(slot, x, lane) || lane.g < 0.5) continue;
      const session = new RideSession(config.rideOptions ?? {});
      console.log(`put on wave ${lanes[o + 6]} at ${f(s.time, 1)} s, x ${f(x, 1)}, white at ${f(lanes[o + 4], 1)}`);
      session.place({ x, z: lane.zc + lane.d + 0.4 * steepFoot(lane), heading: lanes[o + 5] * 1.2, speed: 5, phase: 'standing' }, water);
      rides.push({ session, at: s.time, asked: [], met: [], ms: [], whole: [], line: [] });
    }
  }
  for (const ride of rides) {
    if (s.time - ride.at > 2.5) continue;
    asked = met = 0; ms = 0; on = true;
    comparing = beside.length && ride.session.phase !== 'fallen' ? ride.session : undefined; const state = ride.session.phase === 'fallen' ? 'fallen' : 'standing';
    listening = !E.CELLS && state === 'standing' && ride.asked.length % 5 === 2; questions.length = 0;
    const t0 = performance.now(); water.steepCell = Number(E.CELL ?? (ride.session.phase === 'fallen' ? STEEP_CELL.fallen : STEEP_CELL.riding)); water.steepGoesWith(ride.session.board.velocity); water.withSurfaceNodeCache(() => ride.session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: 0 } as any)); const whole = performance.now() - t0;
    on = false;
    if (listening) { listening = false; repeat(); }
    if (comparing) { close(); part.step.forEach((w, c) => worst[c].push({ ...w, at: `${f(s.time)} s, ${f(s.time - ride.at)} s after standing` })); part.step = cells.map(() => ({ deep: 0, turn: 0, push: 0, rush: 0, at: '' })); comparing = undefined; }
    (cost[state] ??= []).push([asked, ms, whole]);
    ride.asked.push(asked); ride.met.push(met); ride.ms.push(ms); ride.whole.push(whole);
    if (ride.asked.length % 15 === 0) ride.line.push(`${f(s.time - ride.at)} s ${ride.session.phase} y ${f(ride.session.board.position.y)} v ${f(ride.session.board.velocity.length(), 1)}`);
  }
}
const at = (v: number[], q: number) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(q * v.length))];
console.log(`${config.seed} ${E.SWELL ?? 'big'}, ${FROM} to ${TO} s`);
for (const name of Object.keys(all)) console.log(`${name}: half ${at(all[name], 0.5).toPrecision(2)}, 99 of 100 ${at(all[name], 0.99).toPrecision(3)}, most ${most[name][0].toPrecision(3)} (${most[name][1]}); ${all[name].length} places`);
for (const r of rides) console.log(`stood ${f(r.at, 1)} s: asks ${at(r.asked, 0.5)} / ${at(r.asked, 0.9)} a step, on the wall ${at(r.met, 0.5)} / ${at(r.met, 0.9)}; ${f(at(r.ms, 0.5))} / ${f(at(r.ms, 0.9))} ms of the ride's ${f(at(r.whole, 0.5))} / ${f(at(r.whole, 0.9))}\n   ${r.line.join('; ')}`);
for (const [state, rows] of Object.entries(cost)) console.log(`${state}, ${rows.length} steps: full answers ${at(rows.map((v) => v[0]), 0.5)} (nine in ten ${at(rows.map((v) => v[0]), 0.9)}) a step, ${f(at(rows.map((v) => v[1]), 0.5))} (${f(at(rows.map((v) => v[1]), 0.9))}) ms of the ride's ${f(at(rows.map((v) => v[2]), 0.5))} (${f(at(rows.map((v) => v[2]), 0.9))})`);
if (again.length) { const q = (i: number, v: number) => f(at(again.map((a) => a[i]), v)); console.log(`${again.length} standing steps asked again, the fastest of twenty: ${q(0, 0.5)} questions; the wall costs ${q(1, 0.5)} ms (nine in ten ${q(1, 0.9)}, most ${q(1, 1)}), with every place worked out ${q(2, 0.5)} (${q(2, 0.9)}); the sea alone ${q(3, 0.5)}`); }
cells.forEach((cell, c) => {
  console.log(`cells of ${cell} m against every place worked out, ${worst[c].length} standing steps: the worst place at the water in a step, and the push of a whole step; half / nine in ten / most`);
  for (const [name, key] of [['height, mm', 'deep'], ['slope, degrees', 'turn'], ['float, %', 'push'], ['press, %', 'rush']] as const) { const v = worst[c].map((w) => w[key] * (key === 'deep' ? 1000 : 1)), top = worst[c].reduce((a, b) => (b[key] > a[key] ? b : a)); console.log(`  ${name}: ${f(at(v, 0.5))} / ${f(at(v, 0.9))} / ${f(at(v, 1))} (${top.at})`); }
});
console.log(`slope over 2 degrees off, over 1 cm: ${misses.length} places`); for (const m of misses.slice(0, 40)) console.log(`  ${m}`);
