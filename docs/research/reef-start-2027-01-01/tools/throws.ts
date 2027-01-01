/**
 * Which Snap belongs to the start at the reef? From one place (PLACE, m further along and nearer to the beach than the game's start, each start up to 3 m and 0.3 s off) the plain hand rides its low turn: Crouch and full stick toward the wave at once,
 * all let go after 1.4 s. When the crest is 0.80, 0.65 and 0.50 s away (told as `top-bound/tools/top.ts` tells it, from what the surfer feels) a copy of the ride presses the Snap, and 0.3 s later throws the stick over toward the beach and holds both.
 * Two surfers a start, side by side on the same water: today's Snap and `snapMove=wall` (ARMS). The sea is stepped once, nobody moves the water.
 * Env: ADDRESS, SWELL, SEED, PERIODS, PLACE ('42:45'), STARTS (a wave, 9), ARMS (json: name to switches), OUT (`.jsonl` and `.f32`, for `throws.py`).
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { Vector3 } from 'three';
import { forkOf } from '../../../../scripts/rider-copy';
import { withExtra } from '../../../../scripts/stability-address';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { Player, type Held, type Step } from '../../stability/top-turn/tools/hand';
import { STEP, optionsOf, seaOf, type Any } from '../../stability/top-turn/tools/sea';
import { Swimmer, Watch } from '../../stability/top-turn/tools/swim';
import { AWAY, crest, steepest, type Felt } from './feel';

const E = process.env, OUT = E.OUT!, SWELL = E.SWELL as 'medium' | 'big', SEED = Number(E.SEED), PERIODS = Number(E.PERIODS ?? 20), N = Number(E.STARTS ?? 9), WAY = -1, began = Date.now(), address = readFileSync(E.ADDRESS!, 'utf8').trim();
const arms = JSON.parse(E.ARMS ?? '{"today":"","wall":"&snapMove=wall&snapLine=off"}') as Record<string, string>, [along, nearer] = E.PLACE!.split(':').map(Number), PRESS = [0.8, 0.65, 0.5], THROW = 0.3, LOW: Step[] = [{ stick: 1, l2: 1, until: { t: 1.4 } }, { stick: 0, l2: 0 }];
const COLUMNS = ['t', 'x', 'y', 'z', 'qx', 'qy', 'qz', 'qw', 'vx', 'vy', 'vz', 'hy', 'hz', 'flowx', 'flowy', 'flowz', 'stick', 'l2', 'snap', 'ahead', 'face', 'load', 'wall', 'reserve'] as const, W = COLUMNS.length;
writeFileSync(`${OUT}.jsonl`, ''); const emit = (o: unknown): void => appendFileSync(`${OUT}.jsonl`, `${JSON.stringify(o)}\n`), file = openSync(`${OUT}.f32`, 'w'); let written = 0;
const sea = seaOf(address, SWELL, SEED), { sim, water, config, physical } = sea, options = Object.fromEntries(Object.entries(arms).map(([k, x]) => [k, optionsOf(withExtra(address, x), SWELL, SEED)])), watch = new Watch(sea), sample = createWaterSample(), spot = createWaterSample(), p0 = new Vector3(), tp = config.peakPeriod as number;
emit({ kind: 'sea', swell: SWELL, seed: SEED, address, arms, place: [along, nearer], built: Object.fromEntries(Object.entries(options).map(([k, o]) => [k, [(o as Any).snapMove ?? null, (o as Any).snapLine ?? null]])), columns: COLUMNS, way: WAY });
/** A throw of its own for every start, the same whatever arm rides it. */
const rng = (seed: number): (() => number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
interface Ride { name: string; arm: string; wave: number; start: number; session: Any; gauge: Any; player: Player; from: number; pop: number; stand?: number; felt: Felt[]; rows: number[][]; pressed?: number; press?: number; told: Any; far: boolean; near: boolean; next: number; fell?: number; cause?: string; lost?: number; after: number; done: boolean }
/** The Snap pressed now: held from here on, the stick over 0.3 s later and held too. */
class Thrower extends Player {
  constructor(private readonly low: Player, private readonly pressed: number) { super({ name: 'throw', steps: [], ends: 99 }); }
  override hold(t: number, eyes: Any): Held {
    const held = this.low.hold(t, eyes), ramp = (s: number): number => { const k = Math.max(0, Math.min(1, (s + STEP) / 0.1)); return k ** 3 * (10 - 15 * k + 6 * k * k); }, since = t - this.pressed, over = since < THROW - 1e-6 ? 0 : ramp(since - THROW); return { ...held, snap: ramp(since), stick: held.stick * (1 - over) - over };
  }
}
function go(r: Ride, t: number, pop: boolean, kids: Ride[]): void {
  const { session } = r, { board, rider } = session, on = session.phase === 'standing', since = r.stand === undefined ? -1 : t - r.stand, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55); let held: Any = { stick: 0, l2: 0, r2: 0, snap: 0 };
  if (on) held = r.player.hold(Math.max(0, since), { seen: 0, round: 0, face: null, ahead: null });
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}) });
  if (session.phase === 'standing') r.stand ??= t;
  if (r.stand !== undefined) {
    const now = t - r.stand, c = board.centerOfMass, o = board.orientation, v = board.velocity, b = board.position, u = water.sampleAt(b.x, b.y, b.z, sample), wet = u.outsideDomain ? 0 : 1, hips = session.renderPoint(0, p0), F = rider.contact.force, ahead = f.valid ? f.aheadOfCrest : NaN, n = r.felt.length, wall = n % 2 === 0 ? (f.valid ? steepest(water, f, c, -ahead, 4.8 - ahead, spot) : NaN) : r.felt[n - 1].wall;
    r.felt.push({ behind: ahead + hips.z - c.z, wall });
    r.rows.push([now, c.x, c.y, c.z, o.x, o.y, o.z, o.w, v.x, v.y, v.z, hips.y, hips.z, wet * u.flowX, wet * u.flowY, wet * u.flowZ, held.stick, held.l2, held.snap, ahead, f.valid ? f.faceFraction : NaN, rider.attached ? Math.hypot(F.x, F.y, F.z) / (rider.mass * 9.81) : NaN, wall, rider.attached ? rider.balanceReserve ?? 1 : 0]); if (r.pressed === undefined && r.rows.length > 36) r.rows.shift();
    if (r.lost === undefined && f.valid && ahead < -2) r.lost = now;
    if (r.pressed === undefined && rider.attached) {
      const [d, comes] = crest(r.felt, Math.max(0, n - 6)), s = d / Math.max(1.5, comes) - 6 * STEP; if (now > 1 && s > AWAY.far) r.far = true; if (r.far && !r.near && s <= AWAY.far && comes > 0.3) r.near = true;
      // The first crest that comes: each press in its turn, whether a wall stands or not (the row says how steep the water is).
      if (r.near) while (r.next < PRESS.length && s <= PRESS[r.next] + AWAY.half) { const shared = [water, physical, sim, sim.solver, config, board.shape] as object[], low = forkOf(r.player); kids.push({ ...r, name: [r.arm, PRESS[r.next], `${SWELL[0]}${SEED}`, r.wave, r.start].join('|'), session: forkOf(session, shared), gauge: forkOf(r.gauge, shared), player: new Thrower(low, now + STEP), felt: r.felt.slice(), rows: r.rows.map((x) => x.slice()), pressed: now, press: PRESS[r.next], told: { s: Math.round(s * 1e3) / 1e3, comes: Math.round(comes * 100) / 100, wall: Math.round(wall * 10) / 10 } }); r.next += 1; }
      if (r.next >= PRESS.length) r.done = true;
    }
  }
  if (!rider.attached && r.fell === undefined) { r.fell = t; r.cause = `${session.separation ?? '?'} ${rider.fallTest ?? ''}`.trim(); }
  if (r.fell !== undefined && (r.after += 1) > 3) r.done = true;
  if ((r.pressed !== undefined && t - r.stand! > r.pressed + 2.5) || (r.pressed === undefined && ((r.stand !== undefined && t - r.stand > 8) || (r.lost !== undefined && t - r.stand! > r.lost + 1))) || (r.stand === undefined && t > r.pop + 3)) r.done = true;
  if (!r.done) return;
  const head = { wave: r.wave, arm: r.arm, start: r.start, stand: r.stand ?? null, fell: r.fell === undefined || r.stand === undefined ? null : Math.round((r.fell - r.stand) * 1e3) / 1e3, cause: r.cause ?? null, lost: r.lost ?? null };
  if (r.pressed === undefined) { emit({ kind: 'low', ...head, came: r.near, pressed: r.next }); return; }
  writeSync(file, new Uint8Array(new Float32Array(r.rows.flat()).buffer)); emit({ kind: 'ride', name: r.name, press: r.press, pressed: r.pressed, told: r.told, ...head, at: written, count: r.rows.length }); written += r.rows.length;
}
const follow = (x: number, z: number): number => { let best = -Infinity, at = z; for (let k = -10; k <= 10; k += 1) { const y = water.surfaceAt(x, z + 0.1 * k); if (y > best) { best = y; at = z + 0.1 * k; } } return at; };
interface One { start: number; x: number; z: number; off: number; swimmers: { arm: string; w: Swimmer; done: boolean }[]; placed: number; done: boolean }
interface Wave { n: number; placed: number; pace: number; crest: number; ones: One[]; rides: Ride[] }
const waves: Wave[] = [], x0 = sea.startX + WAY * along, z0 = sea.startZ + nearer, END = sim.solver.time + PERIODS * tp, shared = [water, physical, sim, sim.solver, config] as object[]; let count = 0, told = 0;
while (sim.solver.time < END || waves.length) {
  sim.step(STEP); const now = sim.solver.time;
  physical.withSurfaceNodeCache(() => {
    if (watch.crest(now) && now < END) { count += 1; const q = rng(1000 * SEED + count + (SWELL === 'big' ? 5e5 : 0)), r = (m: number): number => (2 * q() - 1) * m; waves.push({ n: count, placed: now, pace: 8, crest: sea.startZ - 36, rides: [], ones: Array.from({ length: N }, (_, start) => ({ start, x: x0 + r(3), z: z0 + r(3), off: r(0.3), swimmers: [], placed: NaN, done: false })) }); }
    for (const w of waves) {
      const before = w.crest; w.crest = follow(x0, w.crest + 0.7 * w.pace * STEP); w.pace += 0.02 * ((w.crest - before) / STEP - w.pace);
      for (const o of w.ones) {
        if (o.done) continue;
        if (Number.isNaN(o.placed)) { if (w.crest < o.z - 36 + o.off * 8) { if (now > w.placed + 25) o.done = true; continue; } o.placed = now; o.swimmers = Object.keys(arms).map((arm) => ({ arm, w: new Swimmer({ ...sea, startX: o.x, startZ: o.z } as Any, options[arm]), done: false })); }
        const t = now - o.placed;
        for (const s of o.swimmers) { if (s.done) continue; const came = s.w.step(t); if (!came) continue; s.done = true; if (came === 'lost') { emit({ kind: 'missed', wave: w.n, arm: s.arm, start: o.start }); continue; }
          const session = forkOf(s.w.session, [...shared, s.w.session.board.shape as object]), r: Ride = { name: '', arm: s.arm, wave: w.n, start: o.start, session, gauge: forkOf(s.w.gauge, shared), player: new Player({ name: 'low', steps: LOW, ends: 99 }), from: o.placed, pop: t, felt: [], rows: [], told: null, far: false, near: false, next: 0, after: 0, done: false }; w.rides.push(r); go(r, t, true, w.rides); }
        if (o.swimmers.every((s) => s.done)) o.done = true;
      }
      const kids: Ride[] = []; for (const r of w.rides) if (!r.done && now - r.from > r.pop + 1e-9) go(r, now - r.from, false, kids); w.rides = [...w.rides.filter((r) => !r.done), ...kids];
    }
  });
  for (let k = waves.length - 1; k >= 0; k -= 1) if (!waves[k].rides.length && waves[k].ones.every((o) => o.done)) waves.splice(k, 1);
  if (now > told + 10) { told = now; console.log(`${new Date().toISOString().slice(11, 19)} ${now.toFixed(0)} s of ${END.toFixed(0)}, ${((Date.now() - began) / 6e4).toFixed(1)} min, swell ${count}, ${waves.reduce((n, w) => n + w.rides.length, 0)} riding`); }
}
closeSync(file); emit({ kind: 'done', swells: count, seconds: Math.round((Date.now() - began) / 1000) });
