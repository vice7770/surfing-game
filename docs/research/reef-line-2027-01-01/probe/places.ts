/**
 * Where must the surfer wait so that the steep wall comes 2 to 4 s after the stand (`?canyonStart=reef`)? One sea of the game stepped once; before every swell a surfer is laid on the water at each place (PLACES: m further along the wave, m nearer to
 * the beach than the game's own start), paddles as the stability report's surfers do and pops up at the game's cue; from there every hand rides on from a copy. Nobody moves the water, no lip strikes: the sea is stepped with its waves in sets as the address says.
 * Env: ADDRESS (a file), SWELL, SEED, PERIODS (of the swell), RIDE (s after the stand), PLACES ('0:0,36:45'), HANDS (names of `HANDS`, default all), OUT (a `.jsonl`).
 * OUT, a line each: `sea`; `swell` (when one is 36 m out from the game's start); `lost` (who never stood, and why); `ride`; `heights` (the surface at each place, ten a second); `done`.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { forkOf } from '../../../../scripts/rider-copy';
import { DEG, wrap } from '../../../../scripts/timing-moments';
import { drive, driveStick, type Drive } from '../../../../src/dev/surfDrives';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../src/physics/takeOffCue';
import { STEP, seaOf, type Any } from '../../stability/top-turn/tools/sea';
import { Swimmer, Watch } from '../../stability/top-turn/tools/swim';
import type { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, emptyLane } from '../../../../src/wave/steepMap';
import { Player, type Plan } from '../../stability/top-turn/tools/hand';

const E = process.env, OUT = E.OUT!, SWELL = E.SWELL as 'medium' | 'big', SEED = Number(E.SEED), PERIODS = Number(E.PERIODS ?? 20), RIDE = Number(E.RIDE ?? 14), WAY = -1, began = Date.now();
const places = E.PLACES!.split(',').map((p) => { const [along, nearer] = p.split(':').map(Number); return { name: `${along}:${nearer}`, along, nearer }; });
/** `plan`: a person's fixed hand. `drive`: the older counts' surfers who steer by the wave (`surfDrives.ts`), with a stance held and the weight forward until 4.4 m/s; `snake`: the stick a whole beat over and back on top of it from 4 s on. */
interface HandOf { plan?: Plan['steps']; drive?: string; hold?: 'l2' | 'r2'; from?: number; snake?: boolean }
const plain = (stance: 'l2' | 'r2'): Plan['steps'] => [{ stick: 1, [stance]: 1, until: { t: 1.4 } }, { stick: 0, [stance]: 0 }];
const HANDS: Record<string, HandOf> = {
  nothing: { plan: [{}] }, stick: { plan: [{ stick: 1 }] }, 'plain-crouch': { plan: plain('l2') }, 'plain-low': { plan: plain('r2') },
  'line-l2': { drive: 'line0.8-50-4', hold: 'l2', from: 0 }, 'snake-l2': { drive: 'line0.8-50-4', hold: 'l2', from: 0, snake: true }, 'surf-l2': { drive: 'surf0.2-60-5', hold: 'l2', from: 0 }, 'surf-r2': { drive: 'surf0.2-60-5', hold: 'r2', from: 0.2 },
};
const names = E.HANDS ? E.HANDS.split(',') : Object.keys(HANDS); for (const n of names) if (!HANDS[n]) throw new Error(`no hand ${n}`);
writeFileSync(OUT, ''); const emit = (o: unknown): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
const r1 = (x: number): number | null => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null), r2 = (x: number | undefined): number | null => (x !== undefined && Number.isFinite(x) ? Math.round(x * 100) / 100 : null);
const sea = seaOf(readFileSync(E.ADDRESS!, 'utf8').trim(), SWELL, SEED), { sim, water, config, physical } = sea, watch = new Watch(sea), sample = createWaterSample(), spot = createWaterSample(), hs = config.significantHeight as number, tp = config.peakPeriod as number;
emit({ kind: 'sea', swell: SWELL, seed: SEED, hs, tp, sets: config.seaSets ?? null, start: [sea.startX, sea.startZ], places, hands: names, ride: RIDE, periods: PERIODS, path: ['t', 'x', 'z', 'ahead', 'through', 'nose against the crest line, above', 'body from upright', 'steepest within 2 m', 'steepest to 4.8 m in front of the crest', 'share of the face', 'stick', 'moved by the map', 'its share', 'ahead of the white', 'load', 'nose under the surface', 'tail under the surface', 'nose up, deg', 'pace to the beach', 'pressure across the board, m', 'share of the front foot', 'balance reserve', 'the crest comes at, m/s'] });

/** The steepest the water stands across the wave, deg, from `from` to `to` m along its way from the board's middle. */
function steepest(f: Any, c: { x: number; z: number }, from: number, to: number): number {
  let most = -90; const n = Math.max(1, Math.round((to - from) / 0.4)); for (let k = 0; k <= n; k += 1) { const m = from + ((to - from) * k) / n, x = c.x + f.directionX * m, z = c.z + f.directionZ * m, w = water.sampleAt(x, water.surfaceAt(x, z), z, spot); most = Math.max(most, Math.atan2(w.normalX * f.directionX + w.normalZ * f.directionZ, w.normalY) * DEG); }
  return most;
}
const SENSES = 6, WINDOW = 16, p0 = new Vector3(), p1 = new Vector3(), other = createWaterSample();
interface Tick { t: number; above: number; body: number; behind: number; pace: number; face: number; wall: number; load: number }
/** The crest behind the body, m, and how fast it comes, m/s, by a line through the last sixteenth ticks (`top-bound/tools/skill.ts`, `crest`). */
function crest(T: readonly Tick[], i: number): [number, number] {
  let n = 0, x = 0, y = 0, xx = 0, xy = 0; for (let k = Math.max(0, i - WINDOW + 1); k <= i; k += 1) { const v = T[k].behind, t = k - i; if (!Number.isFinite(v)) continue; n += 1; x += t; y += v; xx += t * t; xy += t * v; }
  const d = n * xx - x * x, c = d > 0 ? (n * xy - x * y) / d : 0; return n ? [(y - c * x) / n, -c / STEP] : [0, 0];
}
/** What the surfer is as the button would go down, all 0.1 s old (`skill.ts`, `keyAt`): the crest's distance and speed, the nose against its line and its turning, the speed over the water, the height, the wall, the body from upright, the load. */
function keyAt(T: readonly Tick[], i: number): number[] {
  const k = Math.max(0, i - SENSES), b = Math.max(0, k - SENSES), [d, c] = crest(T, k); let load = 0, n = 0; for (let j = b; j <= k; j += 1) if (Number.isFinite(T[j].load)) { load += T[j].load; n += 1; }
  return [d - c * SENSES * STEP, c, T[k].above, k > b ? (T[k].above - T[b].above) / ((k - b) * STEP) : 0, T[k].pace, T[k].face, T[k].wall, T[k].body, n ? load / n : 0].map((v) => Math.round((Number.isFinite(v) ? v : 0) * 100) / 100);
}
/** Of the steep wall's map at a place: how far it moves the crest there, m, its share, and how far ahead of that white's end the place is. */
const STEEP = (sim as Any).steep as SteepFaceTracker | undefined, lane = emptyLane();
function taken(x: number, z: number): (number | null)[] {
  let near = 25, out: (number | null)[] = [null, null, null];
  for (let slot = 0; STEEP && slot < STEEP_SLOTS; slot += 1) if (STEEP.map.count(slot) > 0 && STEEP.map.laneAt(slot, x, lane) && Math.abs(lane.zc - z) < near) { near = Math.abs(lane.zc - z); out = [r2(lane.d), r2(lane.g), r1((x - (STEEP.map as Any).data[slot * STEEP_SLOT_FLOATS + 4]) * WAY)]; }
  return out;
}
/** How deep the board's middle line lies under the surface at `z` m toward the nose, square to it, m. */
function under(board: Any, z: number): number {
  const q = p1.set(0, 0, z).applyQuaternion(board.orientation).add(board.position), y = water.surfaceAt(q.x, q.z), a = water.sampleAt(q.x, y, q.z, other);
  return (y - q.y) / Math.sqrt(1 + a.slopeX ** 2 + a.slopeZ ** 2);
}
interface Ride { wave: number; place: string; hand: string; its: HandOf; session: Any; gauge: Any; player?: Player; helm: Drive; trimmed: boolean; ticks: Tick[]; path: (number | null)[][]; pop: number; stand?: number; stood?: number[]; fell?: number; cause?: string; lost?: number; first2?: number; for2: number; firstWall?: number; most2: number; near2: number; wall: number; key?: number[]; keyAt?: number; flat: number; ends: number[][]; far: boolean; near: boolean; done: boolean; tick: number }
function go(r: Ride, t: number, pop: boolean): void {
  const { session, its } = r, { board, rider } = session, on = session.phase === 'standing', since = r.stand === undefined ? -1 : t - r.stand, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55), o = board.orientation;
  let held: Any = { stick: 0, l2: 0, r2: 0, trim: 0 };
  if (on) {
    if (r.player) held = r.player.hold(Math.max(0, since), { seen: 0, round: 0, face: null, ahead: null });
    else {
      const nose = WAY * Math.atan2(2 * (o.x * o.z + o.w * o.y), 1 - 2 * (o.x ** 2 + o.y ** 2)), speed = Math.hypot(board.velocity.x, board.velocity.z), course = WAY * Math.atan2(board.velocity.x, board.velocity.z);
      held[its.hold!] = since >= its.from! ? 1 : 0; held.stick = driveStick(its.drive!, r.helm, Math.max(0, since), nose, course, speed, f, STEP);
      if (its.snake && since >= 4 - 1e-9) held.stick = Math.max(-1, Math.min(1, held.stick + (Math.floor((since - 4) / 0.7 + 1e-9) % 2 ? -1 : 1)));
      if (!r.trimmed) { if (speedThroughWater(board, water, sample) >= 4.4) r.trimmed = true; else held.trim = 1; }
    }
  }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}) });
  const c = board.centerOfMass, u = water.sampleAt(c.x, water.surfaceAt(c.x, c.z), c.z, sample);
  // The last 0.6 s before a fall: where the crest and the wall are, and how deep each rail lies under the surface, square to it (`ends`).
  if (r.stand !== undefined && rider.attached && r.tick++ % 3 === 0) {
    const rail = (side: number): number => {
      let deep = -Infinity;
      for (const z of [-0.5, 0, 0.5]) { const q = p1.set(side * 0.24, 0, z).applyQuaternion(o).add(board.position), y = water.surfaceAt(q.x, q.z), a = water.sampleAt(q.x, y, q.z, other); deep = Math.max(deep, (y - q.y) / Math.sqrt(1 + a.slopeX ** 2 + a.slopeZ ** 2)); }
      return deep;
    };
    const seaward = p1.set(1, 0, 0).applyQuaternion(o).z < 0 ? 1 : -1, ahead = f.valid ? f.aheadOfCrest : NaN;
    r.ends.push([t - r.stand, ahead, f.valid ? steepest(f, c, -2, 0) : NaN, f.valid ? f.faceFraction : NaN, rail(seaward), rail(-seaward), board.velocity.z, u.breaking ?? 0]);
    if (r.ends.length > 13) r.ends.shift();
  }
  if (session.phase === 'standing' && r.stand === undefined) { r.stand = t; r.stood = [c.x, c.z, Math.atan(Math.hypot(u.slopeX, u.slopeZ)) * DEG, u.breaking ?? 0, f.valid ? f.faceHeight : NaN]; }
  if (r.stand !== undefined && rider.attached) {
    const now = t - r.stand, n = r.ticks.length, last = r.ticks[n - 1], hips = session.renderPoint(0, p0), nx = 2 * (o.x * o.z + o.w * o.y), nz = 1 - 2 * (o.x ** 2 + o.y ** 2), above = Math.atan2(-nz, -nx) * DEG, F = rider.contact.force, v = board.velocity, ahead = f.valid ? f.aheadOfCrest : NaN, look = n % 3 === 0;
    const k: Tick = { t: now, above: last ? last.above + wrap(above - last.above) : above, body: Math.atan2(hips.z - c.z, hips.y - c.y) * DEG, behind: ahead + hips.z - c.z, pace: Math.hypot(v.x - u.flowX, v.y - u.flowY, v.z - u.flowZ), face: f.valid ? f.faceFraction : NaN, load: Math.hypot(F.x, F.y, F.z) / (rider.mass * 9.81), wall: look ? (f.valid ? steepest(f, c, -ahead, 4.8 - ahead) : NaN) : last.wall };
    r.ticks.push(k); const near2 = look && f.valid ? steepest(f, c, -2, 0) : r.near2; r.near2 = near2;
    // A wall counts only in front of the crest: behind it the surfer has left the wave.
    if (ahead > -0.5 && near2 >= 45) { r.first2 ??= now; r.for2 += STEP; } if (ahead > -0.5) r.most2 = Math.max(r.most2, near2); if (k.wall >= 45) r.firstWall ??= now;
    // The crest comes from over 0.85 s away, looked for from 1 s after the stand on; the state is the one 0.65 s before it; a crest without a wall is not the one (`top.ts`, `sees`, `again`).
    const [d, comes] = crest(r.ticks, Math.max(0, n - 6)), s = d / Math.max(1.5, comes) - 6 * STEP; if (now > 1 && s > 0.85) r.far = true; if (r.far && !r.near && s <= 0.85 && comes > 0.3) r.near = true;
    if (r.near) { if (Number.isFinite(k.wall)) r.wall = Math.max(r.wall, k.wall); if (!r.key && s <= 0.662) { const key = keyAt(r.ticks, n); if (key[6] < 45) { r.flat += 1; r.far = false; r.near = false; } else { r.key = key; r.keyAt = now; } } }
    if (r.lost === undefined && f.valid && ahead < -2) r.lost = now;
    if (n % 6 === 0) r.path.push([r2(now), r1(c.x), r1(c.z), r1(ahead), r1(k.pace), r1(k.above), r1(k.body), r1(near2), r1(k.wall), r2(k.face), r1(held.stick), ...taken(c.x, c.z), r2(k.load), r2(under(board, 0.95)), r2(under(board, -0.8)), r1(Math.asin(Math.max(-1, Math.min(1, 2 * (o.y * o.z - o.w * o.x)))) * DEG), r1(v.z), r2(rider.contact.centreOfPressure.x), r2(rider.contact.frontShare), r2(rider.rawMargin), r1(comes)]);
  }
  if (!rider.attached && r.fell === undefined) { r.fell = t; r.cause = `${session.separation ?? '?'} ${rider.fallTest ?? ''}`.trim(); r.done = true; }
  if ((r.stand !== undefined && t - r.stand >= RIDE) || (r.lost !== undefined && t - r.stand! > r.lost + 1) || (r.stand === undefined && t > r.pop + 3)) r.done = true;
  if (r.done) emit({ kind: 'ride', wave: r.wave, place: r.place, hand: r.hand, from: (r as Any).from, pop: r2(r.pop), stand: r2(r.stand), stood: r.stood?.map(r2) ?? null, fell: r.stand === undefined ? null : r2(r.fell === undefined ? undefined : r.fell - r.stand), cause: r.cause ?? null, lost: r2(r.lost), ends: r2(r.stand === undefined ? undefined : t - r.stand), last: r.fell === undefined ? null : r.ends.map((row) => row.map(r2)), first2: r2(r.first2), for2: r2(r.for2), most2: r1(r.most2), firstWall: r2(r.firstWall), wall: r1(r.wall), key: r.key ?? null, keyAt: r2(r.keyAt), flat: r.flat, path: r.path });
}
/** The crest of a swell followed along one column: the highest water within a metre of where it must be now. */
const follow = (x: number, z: number): number => { let best = -Infinity, at = z; for (let k = -10; k <= 10; k += 1) { const y = water.surfaceAt(x, z + 0.1 * k); if (y > best) { best = y; at = z + 0.1 * k; } } return at; };
interface One { place: (typeof places)[number]; x: number; z: number; crest: number; swimmer?: Swimmer; placed: number; done: boolean }
interface Wave { n: number; placed: number; pace: number; ones: One[]; rides: Ride[] }
const shared = [water, physical, sim, sim.solver, config] as object[], waves: Wave[] = [], spots = places.map((p) => ({ x: sea.startX + WAY * p.along, z: sea.startZ + p.nearer })), heights: number[][] = spots.map(() => []), T0 = sim.solver.time, END = T0 + PERIODS * tp; let count = 0, tick = 0, told = T0;
while (sim.solver.time < END || waves.length) {
  sim.step(STEP); const now = sim.solver.time; if (tick % 6 === 0) spots.forEach((s, k) => heights[k].push(Math.round(water.surfaceAt(s.x, s.z) * 100) / 100)); tick += 1;
  physical.withSurfaceNodeCache(() => {
    if (watch.crest(now) && now < END) { count += 1; waves.push({ n: count, placed: now, pace: 8, rides: [], ones: places.map((place, k) => ({ place, ...spots[k], crest: sea.startZ - 36, placed: NaN, done: false })) }); emit({ kind: 'swell', wave: count, at: r2(now) }); }
    for (const w of waves) {
      const before = w.ones[0].crest; for (const o of w.ones) if (!o.swimmer) o.crest = follow(o.x, o.crest + 0.7 * w.pace * STEP); const first = w.ones.find((o) => !o.swimmer); if (first && first === w.ones[0]) w.pace += 0.02 * ((first.crest - before) / STEP - w.pace);
      for (const o of w.ones) {
        if (o.done) continue;
        if (!o.swimmer) { if (o.crest < o.z - 36) { if (now > w.placed + 25) { o.done = true; emit({ kind: 'lost', wave: w.n, place: o.place.name, why: 'the crest never came' }); } continue; } o.placed = now; o.swimmer = new Swimmer({ ...sea, startX: o.x, startZ: o.z } as Any); }
        const t = now - o.placed, { session, gauge } = o.swimmer, came = o.swimmer.step(t); if (!came) continue; o.done = true;
        if (came === 'lost') { const b = session.board.position; emit({ kind: 'lost', wave: w.n, place: o.place.name, why: session.phase !== 'prone' ? session.phase : session.rider.attached ? 'the wave went by' : `off the board: ${(session as Any).separation ?? '?'}`, t: r2(t), at: [r1(b.x), r1(b.z)], broken: r2(water.sampleAt(b.x, water.surfaceAt(b.x, b.z), b.z, sample).breaking) }); continue; }
        for (const hand of names) { const r: Ride = { wave: w.n, place: o.place.name, hand, its: HANDS[hand], session: forkOf(session, [...shared, session.board.shape as object]), gauge: forkOf(gauge, shared), ...(HANDS[hand].plan ? { player: new Player({ name: hand, steps: HANDS[hand].plan!, ends: RIDE }) } : {}), helm: drive(), trimmed: false, ticks: [], path: [], pop: t, for2: 0, most2: -90, near2: -90, wall: 0, flat: 0, ends: [], far: false, near: false, done: false, tick: 0 }; (r as Any).from = o.placed; w.rides.push(r); go(r, t, true); }
      }
      for (const r of w.rides) if (!r.done && now - (r as Any).from > r.pop + 1e-9) go(r, now - (r as Any).from, false);
      w.rides = w.rides.filter((r) => !r.done);
    }
  });
  for (let k = waves.length - 1; k >= 0; k -= 1) if (!waves[k].rides.length && waves[k].ones.every((o) => o.done)) waves.splice(k, 1);
  if (now > told + 10) { told = now; console.log(`${new Date().toISOString().slice(11, 19)} ${now.toFixed(0)} s of ${END.toFixed(0)}, ${((Date.now() - began) / 6e4).toFixed(1)} min, swell ${count}, ${waves.reduce((n, w) => n + w.rides.length, 0)} riding`); }
}
emit({ kind: 'heights', t0: T0, step: 6 * STEP, of: places.map((p) => p.name), rows: heights });
emit({ kind: 'done', swells: count, seconds: Math.round((Date.now() - began) / 1000) });
