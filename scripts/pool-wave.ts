/**
 * **What a wave offers a surfer, with nobody on it** (docs/research/pool-wave-2027-01-01): each wave is followed crest by crest, column by column, from the start line in; where its white ends, how fast that end runs,
 * and how high and how steep the open face is so many metres further along the crest. The same for the Wave Pool and the Canyon, on the water the surfer feels (`PhysicalSurfWater`).
 *
 *   env SPOT=pool|canyon SWELL=small|medium|big SEED=1 SECONDS=120 ADDRESS=<file> [EXTRA=&switch=] [CONFIG=<json laid over the sea's settings>] [POOL=key=value,…] [BENCH=<json, pool-bench-sea.ts>] OUT=<file> node …
 *
 * OUT (json): `sea`, and for each wave its moments: t, the white's end (x, z), and at each AHEAD m along the crest past it the face: height, the steepest 1 m of it (slope, down ahead +), the slope of its
 * middle part (from 20 to 80 % of its height), how long it is, and the crest's own speed square to itself.
 */
import './stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { AxisRamp, keyTurn } from '../src/game/InputAxes';
import { physicalSettingsFor, type SwellSize } from '../src/game/SurfConditions';
import { PhysicalSurfWater } from '../src/physics/PhysicalSurfWater';
import { RideSession } from '../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../src/physics/takeOffCue';
import { FaceWater } from '../src/physics/testing/FaceWater';
import { WaveFrameGauge, type WaveFrame } from '../src/physics/waveFrame';
import { POOL } from '../src/wave/pool';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { drive, driveStick } from '../src/dev/surfDrives';
import { benchSea, type BenchPool } from './pool-bench-sea';
import { forkOf } from './rider-copy';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60;
/** A bench pool's water is stepped once in so many of the surfers' steps (`SEA`), who feel it between two of its own as it was on the way there (`setSampleTime`); the game's own seas are stepped as the game does. */
const SEA = process.env.BENCH ? Number(process.env.SEA ?? 2) : 1;

/** The sea of an address at one of the game's two places, as the game builds it, stepped on the processor. */
export function seaOf(address: string, spot: 'pool' | 'canyon', swell: SwellSize, seed: number, over: object = {}): SurfZoneConfig & Record<string, unknown> {
  (globalThis as { location?: { search: string } }).location = { search: address };
  const settings = physicalSettingsFor(spot, { swell, tide: 'mid', wind: 'calm', time: 'midday', ...(process.env.WAVES ? { waves: process.env.WAVES as 'peeling' } : {}) }, { stage: 2, compute: 'auto' });
  return { ...surfZoneConfigFor(settings, seed, true), compute: 'cpu', ...over } as SurfZoneConfig & Record<string, unknown>;
}

/** The sea of this run's settings (`env`), built and spun up. */
function build(): { sim: SurfZoneSimulation; config: SurfZoneConfig & Record<string, unknown>; water: PhysicalSurfWater; spot: 'pool' | 'canyon'; swell: SwellSize; spin: number } {
  const E = process.env, spot = (E.SPOT ?? 'pool') as 'pool' | 'canyon', swell = (E.SWELL ?? 'medium') as SwellSize, began = Date.now();
  for (const pair of (E.POOL ?? '').split(',').filter(Boolean)) { const [key, value] = pair.split('='); (POOL as Record<string, number>)[key] = Number(value); }
  const config = seaOf(readFileSync(E.ADDRESS!, 'utf8').trim() + (E.EXTRA ?? ''), spot, swell, Number(E.SEED ?? 1), E.CONFIG ? JSON.parse(E.CONFIG) : {});
  // A pool of the bench's own in place of the game's: the same solver, the surfer's water straight on it, no fronts, no foam, no steep face.
  if (E.BENCH) {
    const plan = JSON.parse(E.BENCH) as BenchPool, bench = benchSea(plan);
    Object.assign(config, { significantHeight: plan.H, peakPeriod: plan.T, startOut: plan.startOut ?? 9 });
    const water = new PhysicalSurfWater(bench.solver, { peakPeriod: plan.T, breaking: bench.solver.breakingStrength, nodeSpacing: 1 });
    console.log(`bench: ${bench.solver.nx} x ${bench.solver.nz}, the machine's edge at z ${bench.machine.edge}, its wave at ${bench.machine.speed.toFixed(2)} m/s, the water ${bench.machine.rest.toFixed(2)} m lower between, ${bench.machine.back.toFixed(2)} m/s back`);
    return { sim: bench as unknown as SurfZoneSimulation, config, water, spot, swell, spin: (Date.now() - began) / 1000 };
  }
  const sim = new SurfZoneSimulation(config), water = PhysicalSurfWater.forSimulation(sim, undefined, 1);
  return { sim, config, water, spot, swell, spin: (Date.now() - began) / 1000 };
}

/** MODE=face: SECONDS of sea, each wave followed. */
export function face(): void {
  const sea = build(), SECONDS = Number(process.env.SECONDS ?? 120), watch = watcher(sea), first = sea.sim.solver.time;
  while (sea.sim.solver.time - first < SECONDS) { sea.sim.step(SEA * STEP); watch.step(); }
  watch.write(process.env.OUT!);
}

/** Follows the waves of a sea that somebody else steps: `step` after every step of it, `write` at the end. */
function watcher({ sim, config, water, spot: SPOT, swell: SWELL, spin }: ReturnType<typeof build>): { step(): void; write(out: string): void } {
  const E = process.env, began = Date.now(), s: Any = sim.solver, focus = sim.breakPoint();
  const start = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) };
  // The way the wave breaks along: +x on the pool's ridden arm, −x on the Canyon.
  const way = SPOT === 'pool' && !process.env.WAVES ? 1 : -1, DX = 2, from = SPOT === 'pool' ? 0 : start.x + 30, N = SPOT === 'pool' ? 57 : 90, xs = Array.from({ length: N }, (_, i) => from + way * i * DX);
  const AHEAD = [0, 2, 4, 6, 8, 10, 14, 18], SECTIONS = [2, 6, 10, 18], EVERY = 6 / SEA, begin = start.z - 25, end = SPOT === 'pool' ? -6 : -25;
  interface Wave { n: number; born: number; z: Float64Array; speed: Float64Array; gone: Uint8Array; broke: Float64Array; rows: number[][]; sections: number[][]; lines: number[][] }
  const waves: Wave[] = [], done: Wave[] = [], eta = (x: number, z: number): number => s.sampleCentered(s.h, x, z) + s.sampleCentered(s.bed, x, z) - s.restLevel;
  const first = s.time, before = new Float64Array(N).fill(Number.NaN);
  let count = 0, tick = 0, lastBorn = -1e9;
  // The water's height at fixed places in the start's column and two further along, ten times a second: whether a wave comes alone, or a smaller one runs behind it.
  const posts = [0, 20, 40].flatMap((along) => [-30, -10, 10, 30].map((out) => ({ x: start.x + way * along, z: start.z + out }))), heightsAt: number[][] = [];
  const mid = Math.round((way * (start.x - from)) / DX), depthAt = (x: number, z: number): number => s.restLevel - s.sampleCentered(s.bed, x, z);
  /** The highest water in the column within `reach` m of `z`, to a tenth of a metre. */
  const crestNear = (x: number, z: number, back: number, ahead: number): [number, number] => {
    let best = z, top = -Infinity;
    for (let at = z - back; at <= z + ahead + 1e-9; at += 0.5) { const e = eta(x, at); if (e > top) { top = e; best = at; } }
    const a = eta(x, best - 0.5), b = eta(x, best + 0.5), curve = a - 2 * top + b;
    return [curve < 0 ? best + Math.max(-0.25, Math.min(0.25, (0.25 * (a - b)) / curve)) : best, top];
  };
  const step = (): void => {
    tick += 1;
    if (tick % EVERY) return;
    const t = s.time, dt = EVERY * SEA * STEP;
    heightsAt.push([t, ...posts.map((p) => eta(p.x, p.z))]);
    // A new wave: a crest in the start's column passes `begin`.
    const here = eta(start.x, begin), a = eta(start.x, begin - 1), b = eta(start.x, begin + 1);
    if (here > 0.15 * config.significantHeight && here >= b && a < here + 0.02 && t - lastBorn > 0.45 * config.peakPeriod && Number.isFinite(before[0]) && before[0] < here) {
      const z = new Float64Array(N);
      for (let i = 0; i < N; i += 1) z[i] = crestNear(xs[i], begin, 12, 8)[0];
      waves.push({ n: (count += 1), born: t, z, speed: new Float64Array(N).fill(Math.sqrt(9.81 * Math.max(1, depthAt(start.x, begin)))), gone: new Uint8Array(N), broke: new Float64Array(N).fill(Number.NaN), rows: [], sections: [], lines: [] });
      lastBorn = t;
    }
    before[0] = here;
    for (let w = waves.length - 1; w >= 0; w -= 1) {
      const wave = waves[w];
      for (let i = 0; i < N; i += 1) {
        if (wave.gone[i]) continue;
        const guess = wave.z[i] + wave.speed[i] * dt, [z] = crestNear(xs[i], guess, 0.7, 0.9), v = (z - wave.z[i]) / dt;
        wave.speed[i] += (Math.max(1, Math.min(14, v)) - wave.speed[i]) * 0.25;
        wave.z[i] = z;
        if (z > end || z > focus.z + 170) wave.gone[i] = 1;
        let hard = 0;
        for (let d = -2; d <= 4; d += 1) hard = Math.max(hard, s.sampleCentered(s.breakingStrength, xs[i], z + d));
        if (hard > 0.3 && Number.isNaN(wave.broke[i])) wave.broke[i] = t;
      }
      // Once a second the whole crest from above, z by column: whether the wave is straight up to the white.
      if (Math.round(t / dt) % 10 === 0) wave.lines.push([t, ...Array.from(wave.z, (z, i) => (wave.gone[i] ? Number.NaN : z))]);
      // The white's end: from the start outward, the last column that has broken without a hole of more than two.
      let edge = -1, hole = 0;
      for (let i = Math.max(0, mid - 6); i < N && hole <= 2; i += 1) if (!Number.isNaN(wave.broke[i]) && !wave.gone[i]) { edge = i; hole = 0; } else if (edge >= 0) hole += 1;
      if (edge >= 0) {
        const row = [t, xs[edge], wave.z[edge]];
        let i = edge, walked = 0;
        for (const ahead of AHEAD) {
          while (i + 1 < N && walked < ahead) { walked += Math.hypot(DX, wave.z[i + 1] - wave.z[i]); i += 1; }
          if (walked < ahead - 1 || wave.gone[i]) { row.push(Number.NaN, Number.NaN, Number.NaN, Number.NaN, Number.NaN); continue; }
          // Square to the crest there, toward the beach.
          const l = Math.max(0, i - 2), r = Math.min(N - 1, i + 2), tilt = (wave.z[r] - wave.z[l]) / (xs[r] - xs[l]), norm = Math.hypot(1, tilt), nx = -tilt / norm, nz = 1 / norm;
          const heights: number[] = [];
          for (let d = -2; d <= 24; d += 0.25) heights.push(water.surfaceAt(xs[i] + nx * d, wave.z[i] + nz * d));
          let top = 0; for (let k = 0; k <= 24; k += 1) if (heights[k] > heights[top]) top = k;
          let low = top; for (let k = top; k < heights.length && heights[k] <= heights[low] + 0.03; k += 1) if (heights[k] < heights[low]) low = k;
          const high = heights[top] - heights[low];
          let steep = 0; for (let k = top; k + 4 <= low; k += 1) steep = Math.max(steep, heights[k] - heights[k + 4]);
          const at = (share: number): number => { for (let k = top; k < low; k += 1) if (heights[k + 1] <= heights[low] + share * high) return k + (heights[k] - heights[low] - share * high) / Math.max(1e-6, heights[k] - heights[k + 1]); return low; };
          const middle = (0.6 * high) / Math.max(0.25, 0.25 * (at(0.2) - at(0.8)));
          row.push(high, steep, middle, 0.25 * (low - top), wave.speed[i] / norm);
          // Once a second, and not at every place, the wave's whole section square to its crest, from 15 m behind the crest to 24 m ahead of it.
          if (SECTIONS.includes(ahead) && Math.round(t / dt) % 10 === 0) {
            const section = [t, ahead, xs[i], wave.z[i]];
            for (let d = -15; d <= 24; d += 0.5) section.push(water.surfaceAt(xs[i] + nx * d, wave.z[i] + nz * d) - s.restLevel);
            wave.sections.push(section);
          }
        }
        wave.rows.push(row);
      }
      if (wave.gone[Math.min(N - 1, mid + 3)] && (edge < 0 || t - wave.born > 45) || t - wave.born > 60) { done.push(wave); waves.splice(w, 1); }
    }
  };
  const r = (v: number): number | null => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null);
  const write = (to: string): void => {
  writeFileSync(to, JSON.stringify({
    sea: { spot: SPOT, swell: SWELL, seed: config.seed, hs: config.significantHeight, tp: config.peakPeriod, start, focus: { x: focus.x, z: focus.z }, way, xs, ahead: AHEAD, first, grid: [s.nx, s.nz], spin, seconds: (Date.now() - began) / 1000, pool: SPOT === 'pool' ? POOL : undefined, extra: E.EXTRA ?? null },
    posts: { at: posts, rows: heightsAt.map((row) => row.map(r)) },
    waves: [...done, ...waves].sort((p, q) => p.n - q.n).map((w) => ({ n: w.n, born: r(w.born), broke: [...w.broke].map(r), rows: w.rows.map((row) => row.map(r)), sections: w.sections.map((row) => row.map(r)), lines: w.lines.map((row) => row.map(r)) })),
  }));
  console.log(`${SPOT} ${SWELL} seed ${config.seed}: ${done.length + waves.length} waves, grid ${s.nx} x ${s.nz}, spin-up ${spin.toFixed(1)} s, all ${((Date.now() - began) / 1000).toFixed(1)} s for ${(s.time - first).toFixed(0)} s of sea`);
  };
  return { step, write };
}

const DEG = 180 / Math.PI;
/** Every key of the config that the game hands to its surfer (`RIDER_KEYS`, scripts/stability-ride.ts, read out of that file so that the two can't differ). */
function riderKeys(): string[] {
  const text = readFileSync('scripts/stability-ride.ts', 'utf8'), from = text.indexOf('const RIDER_KEYS = ['), list = text.slice(from, text.indexOf('] as const;', from));
  return [...list.replace(/\/\/.*$/gm, '').matchAll(/'([A-Za-z]+)'/g)].map((m) => m[1]);
}
const surferOf = (config: Record<string, unknown>): object => Object.fromEntries(riderKeys().filter((k) => config[k] !== undefined).map((k) => [k, config[k]]));

/**
 * What a player holds. `way`: +1 the open face toward +x, −1 toward −x. The nose's angle is counted from straight to the beach toward the open face. Every hand sees the ride as it was 0.2 s ago and turns the stick at most
 * three quarters out, as a steering key does.
 * `stand` nothing; `own` the owner's start: weight forward until the board is fast, then R2 (Low) held; `line-40` the nose held 40 degrees along; `trim` the nose so far along that the board stays at the same height
 * of the face: further along when it is low, more to the beach when it is high; `keep-40` as `line-40`, by a player who sees how fast the nose swings and lets go in time; `low-…` the same in the Low stance.
 */
const SOON = 0.35;
interface Eyes { nose: number; face: number | null; ahead: number; white: number; through: number; since: number }
/** What the counted hands see, at the moment itself: angles in rad. */
interface Live { f: WaveFrame; nose: number; course: number; speed: number; through: number; since: number; lip?: number; back?: boolean }
type Held = { steer: number; compress?: number; crouch?: number; trim?: number; hand?: boolean };
/**
 * The seven hands the Canyon's rides are counted with (`docs/research/reef-start-2027-01-01/tools/places.ts` on `claude/reef-start`), by their names there, so that the same share can be read here (`HANDS=counted`): nothing at all; the plain hand, a
 * stance and the whole stick toward the wave at once, all let go after 1.4 s; and surfers who steer by the wave (`src/dev/surfDrives.ts`) with a stance held and the weight forward until 4.4 m/s. `snake`: the stick over and back on top of it from 4 s on.
 */
const COUNTED: Record<string, { plain?: 'crouch' | 'compress'; drive?: string; hold?: 'crouch' | 'compress'; from?: number; snake?: boolean }> = {
  nothing: {}, 'plain-crouch': { plain: 'crouch' }, 'plain-low': { plain: 'compress' }, 'line-l2': { drive: 'line0.8-50-4', hold: 'crouch', from: 0 }, 'snake-l2': { drive: 'line0.8-50-4', hold: 'crouch', from: 0, snake: true },
  'surf-l2': { drive: 'surf0.2-60-5', hold: 'crouch', from: 0 }, 'surf-r2': { drive: 'surf0.2-60-5', hold: 'compress', from: 0.2 },
};
const handsOf = (list: string): string[] => list.split(',').flatMap((n) => (n === 'counted' ? Object.keys(COUNTED) : [n]));
function countedHand(name: string): (e: Eyes, live: Live) => Held {
  // `<drive>:<stance>`: a surfer who steers by the wave with other numbers, `line0.8-35-4:crouch`.
  const [own, stance] = name.split(':'), its = COUNTED[name] ?? { drive: own, hold: stance as 'crouch' | 'compress', from: 0 }, helm = drive(), ease = (x: number): number => { const u = Math.max(0, Math.min(1, x)); return u ** 3 * (10 - 15 * u + 6 * u * u); };
  let fast = false;
  return (_, live) => {
    const since = Math.max(0, live.since);
    if (its.plain) { const much = since < 1.4 ? ease((since + STEP) / 0.1) : 1 - ease((since - 1.4 + STEP) / 0.1); return { steer: much, ...(much > 0 ? { [its.plain]: much } : {}) }; }
    if (!its.drive) return { steer: 0 };
    let steer = driveStick(its.drive, helm, since, live.nose, live.course, live.speed, live.f, STEP);
    if (its.snake && since >= 4 - 1e-9) steer = Math.max(-1, Math.min(1, steer + (Math.floor((since - 4) / 0.7 + 1e-9) % 2 ? -1 : 1)));
    fast ||= live.through >= 4.4;
    return { steer, ...(since >= its.from! ? { [its.hold!]: 1 } : {}), ...(fast ? {} : { trim: 1 }) };
  };
}
/**
 * `tube<ahead>_<most>_<per>_<inside>:<stance>`: a surfer who wants the tube. They steer as `line` does (the path that keeps pace with the crest, `per` degrees more for each metre over `ahead` m in front of it and less under, 0 to `most`), and want the
 * place where the lip lets go `inside` m in front of them along the crest (below 0: behind them): weight back and less along the wave while they outrun it, forward and more when it gets away.
 */
function tubeHand(name: string): (e: Eyes, live: Live) => Held {
  const [own, stance] = name.split(':'), [ahead, most, per, inside] = own.slice(4).split('_').map(Number), lim = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  let slow = 0, c = 7;
  return (_, live) => {
    const { f } = live; if (f.valid && f.crestSpeed > 2) c = f.crestSpeed;
    const pace = Math.acos(lim(c / Math.max(0.1, live.speed), -1, 1)), far = f.valid ? lim((per * (f.aheadOfCrest - ahead)) / DEG, -0.7, 0.7) : 0, wait = lim(((live.lip ?? 0) + inside) / 3, -1, 1);
    const aim = lim(pace + far - (12 / DEG) * wait, 0, most / DEG);
    slow = lim(slow + 0.4 * (aim - live.course) * STEP, -0.5, 0.5);
    return { steer: lim(0.8 * (aim - live.course) + slow, -1, 1), ...(stance ? { [stance]: 1 } : {}), trim: live.since < 0.6 ? 1 : -wait };
  };
}
/**
 * `seek<in>_<low>_<per>:<stance>`: a surfer who waits for the tube without the weight: low on the face, where it is flatter and they are slower, while the lip lets go far behind them; higher, where it is steep and they run along, when it is near. They want
 * to sit `in` m behind the place where it lets go (inside the tube), and stand `low` m ahead of the crest at the most, `per` m more for each metre it is behind them.
 */
function seekHand(name: string): (e: Eyes, live: Live) => Held {
  const [own, stance] = name.split(':'), [inside, low, per] = own.slice(4).split('_').map(Number), lim = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  let slow = 0, c = 7;
  return (_, live) => {
    const { f } = live; if (f.valid && f.crestSpeed > 2) c = f.crestSpeed;
    const place = lim(3 + per * ((live.lip ?? 0) + inside), 2.2, low), pace = Math.acos(lim(c / Math.max(0.1, live.speed), -1, 1)), far = f.valid ? lim((5 * (f.aheadOfCrest - place)) / DEG, -0.7, 0.7) : 0;
    const aim = lim(pace + far, 0, 55 / DEG);
    slow = lim(slow + 0.4 * (aim - live.course) * STEP, -0.5, 0.5);
    return { steer: lim(0.8 * (aim - live.course) + slow, -1, 1), ...(stance ? { [stance]: 1 } : {}), trim: live.since < 0.6 ? 1 : 0 };
  };
}
/**
 * `wait<high>_<low>_<from>_<per>:<stance>`: a surfer who waits for the tube by steering alone and is high enough when it comes. They keep `high` m in front of the crest while the lip lets go less than `from` m behind them or has passed them, and lie `per` m lower for each metre more, `low` m at the most: low is flatter and slower, high is
 * steep and quick, and the sheet lands outside them.
 */
function waitHand(name: string): (e: Eyes, live: Live) => Held {
  const [own, stance] = name.split(':'), [high, low, near, per] = own.slice(4).split('_').map(Number), lim = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  let slow = 0, c = 7;
  return (_, live) => {
    const { f } = live; if (f.valid && f.crestSpeed > 2) c += (f.crestSpeed - c) * Math.min(1, STEP / 0.5);
    const place = lim(high + per * ((live.lip ?? 0) - near), high, low), pace = Math.acos(lim(c / Math.max(0.1, live.speed), -1, 1)), far = f.valid ? lim((6 * (f.aheadOfCrest - place)) / DEG, -0.7, 0.7) : 0;
    const aim = lim(pace + far, 0, 60 / DEG);
    slow = lim(slow + 0.4 * (aim - live.course) * STEP, -0.5, 0.5);
    return { steer: lim(0.8 * (aim - live.course) + slow, -1, 1), ...(stance ? { [stance]: 1 } : {}), trim: live.since < 0.6 ? 1 : 0 };
  };
}
/**
 * `hold<far>_<near>_<per>_<calm>[_<turn>]:<stance>`: a steady surfer who holds a line on the face without weaving: as `line` they steer for the course that keeps pace with the crest, `per` degrees more along the wave for each metre too far in front of it, and `calm` degrees more for each m/s they still run away from it (the brake on the weaving that
 * the other hands lack). Their line is `far` m in front of the crest while the lip lets go more than 3 m behind them, `near` m once it is over them. `turn`: how hard they answer a wrong course (1.2). With `_<floor>` they never steer less than so many degrees along the wave once the drop is over (1.5 s) and the lip less than 6 m behind them.
 */
function holdHand(name: string): (e: Eyes, live: Live) => Held {
  const [own, stance] = name.split(':'), [wide, near, per, calm, turn = 1.2, floor = -99] = own.slice(4).split('_').map(Number), lim = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  let slow = 0, c = 7, was: number | undefined, rate = 0;
  return (_, live) => {
    const { f } = live; if (f.valid && f.crestSpeed > 2) c += (f.crestSpeed - c) * Math.min(1, STEP / 0.3);
    const share = lim((live.lip ?? 99) / 3, 0, 1), place = near + (wide - near) * share, pace = Math.acos(lim(c / Math.max(0.1, live.speed), -1, 1));
    rate += (((live.course - (was ?? live.course)) / STEP) - rate) * 0.1; was = live.course;
    const aim = f.valid ? lim(pace + (per * (f.aheadOfCrest - place) + calm * (f.speedShoreward - c)) / DEG, live.since > 1.5 && (live.lip ?? 99) < 6 ? Math.max(-0.3, floor / DEG) : -0.3, 65 / DEG) : 0.6;
    slow = lim(slow + 0.3 * (aim - live.course) * STEP, -0.4, 0.4);
    return { steer: lim(turn * (aim - live.course) - 0.15 * rate + slow, -1, 1), ...(stance ? { [stance]: 1 } : {}), trim: live.since < 0.6 ? 1 : 0 };
  };
}
/**
 * `<hold hand>~<from>_<aim>_<place>_<per>[_<damp>]:<stance>`: a surfer who holds a line as `hold` does, until the lip lets go less than `from` m behind them; from then on, and as long as it has not fallen more than `from` + 1 m behind again, they keep one course, `aim` degrees off the straight way to the beach,
 * and `per` degrees more along the wave for each metre further in front of the crest than `place` (at most 15 to either side): they stay high and let the steep face drive them, instead of turning to the beach to keep up with the crest. `damp` holds the board's turning (0.35).
 * With `_<far>_<near>` after the damping the place is `far` while the lip lets go more than `near` + 2 m behind them (low on the face, where it drives less: they let the lip come) and `place` from `near` m on.
 */
function insideHand(name: string): (e: Eyes, live: Live) => Held {
  const [own, stance] = name.split(':'), [line, inside] = own.split('~'), out = holdHand(`${line}:${stance ?? ''}`), [from, aim0, high, per, damp = 0.35, far = high, near = 0] = inside.split('_').map(Number), lim = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  let was: number | undefined, rate = 0, within = false;
  return (e, live) => {
    const usual = out(e, live), lip = live.lip ?? 99, { f } = live; within = within ? lip < from + 1 : lip < from;
    rate += (((live.course - (was ?? live.course)) / STEP) - rate) * 0.1; was = live.course;
    if (!within || !f.valid) return usual;
    const place = high + (far - high) * lim((lip - near) / 2, 0, 1), aim = (aim0 + lim(per * (f.aheadOfCrest - place), -15, 15)) / DEG;
    return { ...usual, steer: lim(1.4 * (aim - live.course) - damp * rate, -1, 1) };
  };
}
/**
 * `pit<wait>_<place>_<in>:<stance>`: a surfer who wants the tube, with what the player has for it: they turn along the wave, crouch, and while the lip lets go more than `in` m short of in front of them they brake with a hand in the face (the player's E) and
 * the weight back, after `wait` s; `place` m ahead of the crest, high enough to have the lip fall outside them. With its mouth `in` m ahead of them they let go and run.
 */
function pitHand(name: string): (e: Eyes, live: Live) => Held {
  const [own, stance] = name.split(':'), [wait, place, inside] = own.slice(3).split('_').map(Number), lim = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  let slow = 0, c = 7, brake = false;
  return (_, live) => {
    const { f } = live; if (f.valid && f.crestSpeed > 2) c += (f.crestSpeed - c) * Math.min(1, STEP / 0.5);
    // Farther out while the lip is far behind, where the face is gentler; up to their place as it comes.
    const lip = live.lip ?? 99, at = lim(place + 0.25 * Math.max(0, lip - 3), place, place + 1.5);
    const pace = Math.acos(lim(c / Math.max(0.1, live.speed), -1, 1)), far = f.valid ? lim((6 * (f.aheadOfCrest - at)) / DEG, -0.7, 0.7) : 0, aim = lim(pace + far, 0, 60 / DEG);
    slow = lim(slow + 0.4 * (aim - live.course) * STEP, -0.5, 0.5);
    // They stop braking with the mouth far enough in front, or when the board gets too slow for the wave.
    if (lip > -inside + 0.5 && live.speed > c + 0.1) brake = true;
    if (lip < -inside || live.speed < c - 0.3) brake = false;
    const on = brake && live.since > wait;
    return { steer: lim(0.8 * (aim - live.course) + slow, -1, 1), ...(stance ? { [stance]: 1 } : {}), trim: live.since < 0.6 ? 1 : on ? -0.6 : lip < -inside ? 0.6 : 0, hand: on };
  };
}
/**
 * `<hand>@<place>[_<within>]`: that hand a shelf higher or lower on the face: it holds `place` m ahead of the crest where it would hold 4 (`line`, `surf`), always or from the moment on when the lip lets go less than `within` m behind them. Going over takes a second.
 */
function highHand(name: string): (e: Eyes, live: Live) => Held {
  const [base, more] = name.split('@'), held = handOf(base), [place, within = Infinity] = more.split('_').map(Number);
  let moved = 0;
  return (e, live) => {
    const near = live.since > 1 && (live.lip ?? 99) < within;
    moved = Math.max(0, Math.min(1, moved + (near ? STEP : -STEP)));
    return held(e, { ...live, f: { ...live.f, aheadOfCrest: live.f.aheadOfCrest + moved * (4 - place) } as WaveFrame });
  };
}
/**
 * `<hand>+<what><from>`: that hand with a brake on top of it, `from` s after they stand: `hand` in the face (the player's E), `back` the whole weight back, `both`. `<hand>+seek<from>_<in>`: both, until the place where the lip lets go is `in` m in front of
 * them, and again when it comes nearer than half of that; weight forward when it is twice as far.
 */
function brakedHand(name: string): (e: Eyes, live: Live) => Held {
  const [base, more] = name.split('+'), held = handOf(base), what = more.replace(/[\d._]+$/, ''), [from, inside] = more.slice(what.length).split('_').map(Number);
  let brake = true;
  return (e, live) => {
    const own = held(e, live), lip = live.lip ?? 99;
    if (live.since < from) return own;
    if (what === 'seek') { if (lip < -inside) brake = false; if (lip > -inside / 2) brake = true; return brake ? { ...own, hand: true, trim: -1 } : { ...own, trim: lip < -2 * inside ? 1 : 0 }; }
    return { ...own, ...(what !== 'back' ? { hand: true } : {}), ...(what !== 'hand' ? { trim: -1 } : {}) };
  };
}
/**
 * `<hand>#<way>`: that hand at a keyboard, through the game's own keys (`src/game/InputAxes.ts`, `Controls.rideRequest`): a steering key grows over a fifth of a second to three quarters of the stick and, held on, to all of it; in a turn back to all of it at
 * once; the stances and the weight grow like it. `tap`: every tenth of a second the key, or none, that brings the stick nearest to what the hand wants. `hold`: eight times a second the key of the side the hand wants, if that is more than a third of the stick. `press`: just what the hand does.
 */
function keyedHand(name: string): (e: Eyes, live: Live) => Held {
  const [base, way] = name.split('#'), held = handOf(base), axis = new AxisRamp(), ramps = { crouch: new AxisRamp(), compress: new AxisRamp(), trim: new AxisRamp() };
  const grown = (from: number, to: number, time: number): number => { const most = time / 0.2, gap = to - from; return Math.abs(gap) <= most ? to : from + Math.sign(gap) * most; };
  let side = 0, was = 0, heldFor = 0, clock = Infinity;
  return (e, live) => {
    const want = held(e, live), asks = (key: number): number => key * (live.back ? 1 : keyTurn(key === was ? heldFor : 0));
    clock += STEP;
    if (way === 'press') side = Math.sign(want.steer);
    else if (clock >= (way === 'tap' ? 0.1 : 0.125) - 1e-9) {
      clock = 0;
      side = way === 'tap' ? [0, -1, 1].sort((a, b) => Math.abs(grown(axis.value, asks(a), 0.1) - want.steer) - Math.abs(grown(axis.value, asks(b), 0.1) - want.steer))[0] : Math.abs(want.steer) > 0.35 ? Math.sign(want.steer) : 0;
    }
    heldFor = side !== 0 && side === was ? heldFor + STEP : 0;
    was = side;
    return { ...want, steer: axis.update(asks(side), STEP), ...(want.crouch !== undefined ? { crouch: ramps.crouch.update(want.crouch, STEP) } : {}), ...(want.compress !== undefined ? { compress: ramps.compress.update(want.compress, STEP) } : {}), trim: ramps.trim.update(want.trim ?? 0, STEP) };
  };
}
/**
 * `press<for>[-<after>[-<back>]][_<low>_<high>_<each>]:<stance>`: a person with two keys and no more: the key along the wave held for so many seconds from the moment they stand (or from `after` s later on; `back`: until then the other key, toward the white water, for the first so many seconds), then let go. With the other three they look at the nose from
 * then on, 0.2 s late and four times a second: under `low` degrees along the wave they tap that key for `each` s, over `high` the other one, and in between they leave it alone. To be ridden through the keys (`…#press`).
 */
function pressHand(name: string): (e: Eyes, live: Live) => Held {
  const [own, stance] = name.split(':'), [pressed, ...rest] = own.slice(5).split('_'), [held = 1, after = 0, back = 0] = pressed.split('-').map(Number), [low = -999, high = 999, each = 0.2] = rest.map(Number), first = after + held;
  let side = 0, until = 0, look = 0;
  return (e, live) => {
    const since = Math.max(0, live.since), crouched = stance ? { [stance]: 1 } : {};
    if (since < first) return { steer: since < back ? -1 : since < after ? 0 : 1, ...crouched };
    if (since >= until && since >= look) { look = since + 0.25; side = e.nose < low ? 1 : e.nose > high ? -1 : 0; until = side ? since + each : 0; }
    return { steer: since < until ? side : 0, ...crouched };
  };
}
function handOf(name: string): (e: Eyes, live: Live) => Held {
  if (name.includes('#')) return keyedHand(name);
  if (name.startsWith('press')) return pressHand(name);
  if (name.includes('+')) return brakedHand(name);
  if (name.includes('@')) return highHand(name);
  if (name.startsWith('pit')) return pitHand(name);
  if (name.startsWith('seek')) return seekHand(name);
  if (name.startsWith('wait')) return waitHand(name);
  if (name.startsWith('hold')) return name.includes('~') ? insideHand(name) : holdHand(name);
  if (name.startsWith('tube')) return tubeHand(name);
  if (COUNTED[name] || name.includes(':')) return countedHand(name);
  const [kind, more] = name.split('-'), low = name.startsWith('low'), word = low ? more : kind, number = Number(low ? name.split('-')[2] : more);
  const stance = low ? { compress: 1 as const } : {};
  const toward = (e: Eyes, angle: number): Held => ({ steer: Math.max(-0.75, Math.min(0.75, (angle - e.nose) / 20)), ...(e.since >= 0.2 ? stance : {}) });
  let fast = false;
  if (kind === 'stand') return () => ({ steer: 0 });
  if (kind === 'own') return (e) => { fast ||= e.through >= 4.4; return { steer: 0, ...(e.since >= 0.2 ? { compress: 1 as const } : {}), ...(fast ? {} : { trim: 1 }) }; };
  if (word === 'line') return (e) => toward(e, number);
  if (word === 'trim') return (e) => toward(e, e.face === null ? 20 : Math.max(10, Math.min(80, 50 + 90 * (0.45 - e.face))));
  if (word === 'keep') {
    // As `line`, by a player who sees the nose swing and lets go in time: aims for where the nose will be `SOON` s on.
    let was: number | undefined, rate = 0;
    return (e) => { if (was !== undefined) rate += ((e.nose - was) / STEP - rate) * 0.2; was = e.nose; return { steer: Math.max(-0.75, Math.min(0.75, (number - e.nose - SOON * rate) / 20)), ...(e.since >= 0.2 ? stance : {}) }; };
  }
  throw new Error(`no hand ${name}`);
}

/** MODE=hold: today's surfer on an endless wave of one height, one steepness and one speed (`FaceWater`): how fast along it they can go and stay on it. */
function hold(): void {
  const E = process.env, began = Date.now(), list = (v: string | undefined, d: string): number[] => (v ?? d).split(',').map(Number);
  const config = seaOf(readFileSync(E.ADDRESS!, 'utf8').trim() + (E.EXTRA ?? ''), 'pool', 'medium', 1), surfer = surferOf(config), sample = createWaterSample(), out: object[] = [];
  for (const height of list(E.H, '1,1.25,1.5,2')) for (const slope of list(E.SLOPE, '15,20,25,30,35,40')) for (const depth of list(E.DEPTH, '1.7')) for (const name of (E.HANDS ?? 'line-0,line-30,line-45,line-55,line-65,trim').split(',')) for (const place of list(E.FACE, '0.5')) {
    const water = new FaceWater({ height, slope, depth, crestZ: 0, vertical: 'particle' }), session = new RideSession(surfer as ConstructorParameters<typeof RideSession>[0]), gauge = new WaveFrameGauge(), hand = handOf(name);
    const angle = name.includes('line') ? Number(name.split('-').pop()) : 45, along = Math.tan((Math.min(angle, 60) * Math.PI) / 180) * water.speed;
    let z = 0; while (water.faceFraction(z) > place) z += 0.05;
    session.place({ x: 0, z, heading: (angle * Math.PI) / 180, speed: Math.min(E.SPEED ? Number(E.SPEED) : 9, Math.hypot(water.speed, along)), phase: 'standing', followSurface: true }, water);
    const seen: Eyes[] = []; let t = 0, fell: number | null = null, off: number | null = null; const rows: number[][] = [];
    while (t < Number(E.SECONDS ?? 10) && fell === null) {
      const { board } = session, q = board.orientation, f = gauge.update(water, board.centerOfMass, board.velocity, STEP, 55), nose = Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) * DEG;
      const where = water.faceFraction(board.position.z), through = speedThroughWater(board, water, sample);
      seen.push({ nose, face: where, ahead: f.aheadOfCrest, white: 99, through, since: t });
      const held = hand({ ...seen[Math.max(0, seen.length - 13)], since: t }, { f, nose: nose / DEG, course: Math.atan2(board.velocity.x, board.velocity.z), speed: Math.hypot(board.velocity.x, board.velocity.z), through, since: t });
      session.step(STEP, water, { paddle: false, sprint: false, popUp: false, ...held } as Any);
      water.advance(STEP); t += STEP;
      if (!session.rider.attached) fell = t;
      if (off === null && (board.position.z - water.crestZ() > water.front * 1.02 || board.position.z < water.crestZ())) off = t;
      if (Math.round(t / STEP) % 6 === 0) rows.push([t, board.velocity.x, board.velocity.z, where, nose, through, (session.rider as Any).balanceReserve ?? 1]);
    }
    const last = rows.filter((r) => r[0] > t - 3), mean = (k: number): number => last.reduce((a, r) => a + r[k], 0) / last.length, r = (v: number): number => Math.round(v * 100) / 100;
    out.push({ height, slope, depth, crest: r(water.speed), hand: name, from: place, fell: fell === null ? null : r(fell), off: off === null ? null : r(off), side: last[0]?.[3] > 0.5 ? 'behind' : 'ahead', along: r(mean(1)), shore: r(mean(2)), face: r(mean(3)), nose: r(mean(4)), through: r(mean(5)), reserve: r(Math.min(...rows.map((x) => x[6]))) });
  }
  writeFileSync(E.OUT!, JSON.stringify(out));
  console.log(`${out.length} rides in ${((Date.now() - began) / 1000).toFixed(1)} s`);
}

/**
 * MODE=ride: surfers let in before each wave at the place's own start, who paddle as the stability report's do (they sprint two seconds before the crest) and pop up at the game's cue or LATE s after it; from there every
 * hand goes on from a copy of that surfer. ALONG: so many metres to the side of the start. SHORE: so many metres nearer the beach than the start, a list. PLACES (a bench pool): along:before,… in its place, each so many metres before the white's line there, on the waves' way. HEADING: the board lies so many degrees along the wave before it comes (0: straight to the beach). HOLD_NOSE=1: the paddler steers to keep it there. EARLY=1: the hands steer from the jump up on, not only from the stand. WHEN: the seconds after the spin-up in which waves get surfers, as 0-45,100-125. PLAY=a<s>,w<m>,…: nobody is let in before a wave; surfers are set down at the start of the ride, where the game sets the player down, and stay for SECONDS (45) until they have stood up: `a2` paddles without a stop from 2 s on, `w20` whenever a crest is less than 20 m behind them. `wave` in the answer is the wave they stood up on, `from` the number of the entry. FACE: a file for what MODE=face tells, of the same sea. Rows ten times a second from the cue on.
 */
function ride(): void {
  const E = process.env, began = Date.now(), sea = build(), { sim, config, water: physical, spot: SPOT, swell: SWELL } = sea, HOLD = Number(E.HOLD ?? 25), WHEN = (E.WHEN ?? '0-60').split(',').map((w) => w.split('-').map(Number)), SECONDS = Math.max(...WHEN.map((w) => w[1]));
  const surfer = surferOf(config), later = config.cueLater === 'on', watch = E.FACE ? watcher(sea) : undefined, way = SPOT === 'pool' && !process.env.WAVES ? 1 : -1, names = handsOf(E.HANDS ?? 'stand,own,line-40,line-50,line-60,trim,low-trim');
  const water: SurfWater = { sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset + behind), ...((physical as Any).troughReach ? { troughReach: (physical as Any).troughReach } : {}) } as SurfWater;
  /** The surfers' step within the water's (`SEA`), and how far behind the water's time it ends, s (≤ 0). */
  let part = 0, behind = 0;
  const focus = sim.breakPoint(), startX = focus.x + rideLineupAlong(config), startZ = focus.z - rideLineupOffset(config), direction = (config.directionDegrees * Math.PI) / 180, sample = createWaterSample();
  const PLACES: [number, number | undefined][] = E.PLACES ? E.PLACES.split(',').map((p) => p.split(':').map(Number) as [number, number]) : (E.ALONG ?? '0').split(',').map((a) => [Number(a), undefined]), FROM: (number | undefined)[] = E.FROM ? E.FROM.split(',').map(Number) : [undefined], SHORE = (E.SHORE ?? '0').split(',').map(Number), LATE = (E.LATE ?? '0').split(',').map(Number), probeZ = startZ - 36, first = sim.solver.time, HEADING = Number(E.HEADING ?? 0), OUT = Number(E.ALONG_OUT ?? 0);
  // The written tube (WAVES=peeling): its falling sheet strikes the surfer as in the game (`SurfZoneRunner.stepBodies`); here every surfer meets it untouched by the others, and the pool does not feel them.
  const tube = sim.poolWave, curtain = tube?.curtain as Any, strike = (session: RideSession): void => { if (!curtain) return; curtain.reaction = undefined; curtain.velocityDelta.fill(0); session.strike(curtain); };
  interface Swimmer { session: RideSession; gauge: WaveFrameGauge; along: number; before?: number; from?: number; sprinting: boolean; seen: boolean; cue?: number; left: number[]; out: boolean; why?: string; shore?: number; play?: { after: number; within: number; passed: number; was: number } }
  interface Ride { wave: number; along: number; before?: number; from?: number; shore?: number; late: number; hand: string; held: (e: Eyes, live: Live) => Held; session: RideSession; gauge: WaveFrameGauge; eyes: Eyes[]; pop: number; stand?: number; fell?: number; cause?: string; rows: number[][]; out: boolean }
  interface Wave { n: number; placed: number; swimmers: Swimmer[] }
  const waves: Wave[] = [], rides: Ride[] = [], all: Ride[] = [], missed: object[] = [], history: number[] = [], span = Math.round((0.5 * config.peakPeriod) / STEP);
  const r = (v: number): number | null => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null);
  /** How many metres of x the lip's release is behind a surfer at x, along the wave: below 0 the lip has already let go over them. */
  const lipOf = (x: number, z: number, now: number): number => { const at = (tube as Any).at.bind(tube), age = at(x, z, now).age as number, next = at(x - 0.5, z, now).age as number; return age === next ? 0 : (-age * 0.5) / (age - next); };
  let count = 0, last = -1e9;
  /** The board's own lean about its length, degrees: + the rail toward the open face down. */
  const rollOf = (s: RideSession): number => { const q = s.board.orientation; return -way * Math.asin(Math.max(-1, Math.min(1, 2 * (q.x * q.y + q.w * q.z)))) * DEG; };
  const noseOf = (s: RideSession): number => { const q = s.board.orientation; return way * Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) * DEG; };
  // PUT=<lip>_<ahead>_<along>[_<lane>],…: surfers set down standing on the written tube as it runs, to ask whether one who is in it can stay in it and come out, however they got there. The lip lets go <lip> m behind them along the crest (below 0: that far past them), they stand <ahead> m in front of the crest and keep that distance,
  // and go <along> m/s along it; at <lane> m of the pool (-15). Every hand goes on from there. In the answer `wave` is the number of the entry.
  const puts = (E.PUT ? E.PUT.split(',') : []).map((text, k) => {
    const [lip, ahead, alongCrest, lane = -15] = text.split('_').map(Number), p = tube as Any, x = focus.x + lane;
    return { k, x, ahead, alongCrest, z: focus.z + p.skew * lane + p.speed * (p.release(lane) - lip / (p.speed * 0.76)), lip, was: Infinity, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }) };
  });
  const setDown = (now: number): void => {
    for (let k = puts.length - 1; k >= 0; k -= 1) {
      const put = puts[k], p = tube as Any, crest = p.at(put.x, put.z, now).crest as number, z = crest + put.ahead, lip = lipOf(put.x, z, now), vx = -put.alongCrest, vz = p.speed + p.skew * vx, due = put.was > put.lip && lip <= put.lip && Math.abs(crest - put.z) < 12;
      put.was = Math.abs(crest - put.z) < 12 ? lip : Infinity;
      if (Math.abs(crest - put.z) < 6) put.gauge.update(water, { x: put.x, y: water.surfaceAt(put.x, z), z } as Any, { x: vx, y: 0, z: vz } as Any, STEP, 55);
      if (!due) continue;
      puts.splice(k, 1);
      const at = water.sampleAt(put.x, water.surfaceAt(put.x, z) - 0.05, z, sample), rx = vx - at.flowX, rz = vz - at.flowZ;
      for (const hand of names) {
        const session = new RideSession({ ...surfer, washOff: true } as ConstructorParameters<typeof RideSession>[0]);
        session.rider.resumeSprintLine = true;
        session.place({ x: put.x, z, heading: Math.atan2(rx, rz), speed: Math.hypot(rx, rz), phase: 'standing', followSurface: true, posture: 'plumb' } as Any, water);
        const made: Ride = { wave: put.k, along: put.alongCrest, from: put.lip, late: put.ahead, hand, held: handOf(hand), session, gauge: forkOf(put.gauge, [water, physical, sim, sim.solver, config]), eyes: [], pop: now, stand: now, rows: [], out: false };
        rides.push(made); all.push(made);
      }
    }
  };
  // PLAY: see above. One wave's worth of surfers, from the first step on.
  const plays = (E.PLAY ?? '').split(',').filter(Boolean), STAY = Number(E.SECONDS ?? 45);
  if (plays.length) waves.push({ n: 0, placed: first, swimmers: PLACES.flatMap(([along]) => plays.map((text, k) => {
    const session = new RideSession({ ...surfer, ...(tube ? { washOff: true } : {}) } as ConstructorParameters<typeof RideSession>[0]), number = Number(text.slice(1));
    if (tube) session.rider.resumeSprintLine = true;
    session.place({ x: startX + way * along, z: startZ + SHORE[0], heading: 0, speed: 0, phase: 'prone' }, water);
    return { session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), along, ...(E.SHORE ? { shore: SHORE[0] } : {}), from: k, sprinting: false, seen: false, left: LATE.slice(), out: false, play: { after: text[0] === 'a' ? number : 0, within: text[0] === 'a' ? Infinity : number, passed: 0, was: Number.NaN } };
  })) });
  while (sim.solver.time - first < SECONDS || waves.length || rides.length || (puts.length && sim.solver.time - first < 60)) {
    if (part === 0) { sim.step(SEA * STEP); watch?.step(); }
    part = (part + 1) % SEA; behind = part === 0 ? 0 : (part - SEA) * STEP; water.setSampleTime!(0);
    const now = sim.solver.time + behind;
    setDown(now);
    history.push(water.surfaceAt(startX, probeZ)); if (history.length > span) history.shift();
    const n = history.length;
    if (!E.PUT && !plays.length && now - first < SECONDS && n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= 0.3 * config.significantHeight && now - last > 0.4 * config.peakPeriod) {
      last = now; count += 1;
      if (WHEN.some(([from, to]) => now - first >= from && now - first <= to)) waves.push({ n: count, placed: now, swimmers: PLACES.flatMap((place) => SHORE.flatMap((shore) => FROM.map((from) => [...place, from, shore] as const))).map(([along, before, from, shore]) => {
        const session = new RideSession({ ...surfer, ...(tube ? { washOff: true } : {}) } as ConstructorParameters<typeof RideSession>[0]);
        if (tube) session.rider.resumeSprintLine = true;
        session.place({ x: startX + way * along, z: before === undefined ? startZ + shore - way * along * OUT : (sim as Any).lineZ(startX + way * along) - before, heading: (way * HEADING * Math.PI) / 180, speed: 0, phase: 'prone' }, water);
        return { session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), along, ...(before === undefined ? {} : { before }), ...(from === undefined ? {} : { from }), ...(E.SHORE ? { shore } : {}), sprinting: false, seen: false, left: LATE.slice(), out: false };
      }) });
    }
    for (let k = waves.length - 1; k >= 0; k -= 1) {
      const wave = waves[k], t = now - wave.placed;
      for (const s of wave.swimmers) {
        if (s.out) continue;
        const { session } = s, { board } = session, f = s.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
        if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) s.seen = true;
        const closing = f.crestSpeed - f.speedShoreward, toCrest = s.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
        // A crest that has gone by: the next one is waited for.
        if (s.play) { if (f.valid) { if (s.play.was > 0 && f.aheadOfCrest <= 0) { s.play.passed += 1; s.seen = s.sprinting = false; } s.play.was = f.aheadOfCrest; } }
        if (session.phase !== 'prone' || !session.rider.attached || t > (s.play ? STAY : 20)) { s.out = true; s.why = session.phase === 'prone' && session.rider.attached ? `no cue in ${s.play ? STAY : 20} s` : 'off the board'; if (s.cue === undefined) missed.push({ wave: wave.n, along: s.along, before: s.before, from: s.from, shore: s.shore, why: s.why, ...(s.play ? { passed: s.play.passed, x: r(board.position.x - startX), z: r(board.position.z - startZ), t: r(t) } : {}) }); continue; }
        if (s.seen && toCrest <= 2) s.sprinting = true;
        if (s.cue === undefined && s.seen) {
          // The tube has a sign of its own (`SurfZoneRunner.popUpCue`): the board at the machine's take-off speed, in the window.
          const today = tube && E.SIGN !== 'usual' ? f.speedShoreward >= tube.takeOffSpeed && inTakeOffWindow(f) : !!(session.rider as Any).popUpCue || inTakeOffWindow(f);
          if (playerCue(today, today && later ? speedThroughWater(board, water, sample) : 0, later)) s.cue = t;
        }
        if (s.cue !== undefined) {
          const shared = [water, physical, sim, sim.solver, config, board.shape];
          while (s.left.length && t - s.cue >= s.left[0] - 1e-9) {
            const late = s.left.shift()!;
            for (const hand of names) { const made: Ride = { wave: s.play ? s.play.passed + 1 : wave.n, along: s.along, before: s.before, from: s.from, shore: s.shore, late, hand, held: handOf(hand), session: forkOf(session, shared), gauge: forkOf(s.gauge, shared), eyes: [], pop: now, rows: [], out: false }; rides.push(made); all.push(made); step(made, now, true); }
          }
          if (!s.left.length) { s.out = true; continue; }
        }
        // SWIM=1: how the paddler meets the crest, four times a second, on the standard output.
        if (E.SWIM && s.cue === undefined && f.valid && f.aheadOfCrest < 16 && f.aheadOfCrest > -6 && Math.round(t / STEP) % 15 === 0) console.log(`wave ${wave.n} from ${s.from ?? '-'}: ${t.toFixed(2)} s, ${f.aheadOfCrest.toFixed(1)} m ahead, at ${f.faceFraction.toFixed(2)} of ${f.faceHeight.toFixed(2)} m, crest ${f.crestSpeed.toFixed(1)}, board ${f.speedShoreward.toFixed(1)} m/s ashore, ${speedThroughWater(board, water, sample).toFixed(1)} through the water, slope ${(Math.atan(Math.hypot(sample.slopeX, sample.slopeZ)) * DEG).toFixed(0)}°, ${s.sprinting ? 'sprints' : 'paddles'}, planes ${(session.rider as Any).popUpCue ? 'yes' : 'no'}, x ${(board.position.x - focus.x).toFixed(1)} z ${(board.position.z - focus.z).toFixed(1)}`);
        session.step(STEP, water, { paddle: s.play ? s.sprinting || (t >= s.play.after && (s.play.within === Infinity || (f.valid && f.aheadOfCrest > 0 && f.aheadOfCrest < s.play.within))) : s.from === undefined || s.sprinting || (f.valid && f.aheadOfCrest > 0 && f.aheadOfCrest < s.from), sprint: s.sprinting, popUp: false, steer: E.HOLD_NOSE ? way * Math.max(-1, Math.min(1, (HEADING - noseOf(session)) / 20)) : 0 });
        strike(session);
      }
      if (wave.swimmers.every((s) => s.out)) waves.splice(k, 1);
    }
    for (let k = rides.length - 1; k >= 0; k -= 1) { const it = rides[k]; if (it.pop !== now) step(it, now, false); if (it.out) rides.splice(k, 1); }
  }
  /** One step of a surfer on their way up or riding. */
  function step(it: Ride, now: number, pop: boolean): void {
    const { session } = it, { board } = session, f: WaveFrame = it.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55), since = it.stand === undefined ? -1 : now - it.stand;
    const through = speedThroughWater(board, water, sample), slopeX = sample.slopeX, slopeZ = sample.slopeZ, white = sample.breaking, nose = noseOf(session);
    it.eyes.push({ nose, face: f.valid ? f.faceFraction : null, ahead: f.valid ? f.aheadOfCrest : Number.NaN, white: f.curlDistance, through, since });
    // CREST=1: the course off the crest's own way, as the page's test hand has it; the tube's crest stands 10 degrees off the beach.
    const course = way * (E.CREST && f.valid ? Math.atan2(f.speedAlongCrest, f.speedShoreward) : Math.atan2(board.velocity.x, board.velocity.z));
    const live: Live = { f, nose: nose / DEG, course, speed: Math.hypot(board.velocity.x, board.velocity.z), through, since, back: (session.rider as Any).turnForce?.back === true, ...(tube ? { lip: lipOf(board.position.x, board.position.z, now) } : {}) };
    const held: Held = session.phase === 'standing' || E.EARLY ? it.held({ ...it.eyes[Math.max(0, it.eyes.length - 13)], since }, live) : { steer: 0 };
    if (Math.round((now - it.pop) / STEP) % 6 === 0) {
      const go = Math.hypot(board.velocity.x, board.velocity.z) || 1;
      it.rows.push([now - it.pop, board.position.x, board.position.z, board.velocity.x, board.velocity.z, through, f.valid ? f.aheadOfCrest : Number.NaN, f.valid ? f.faceFraction : Number.NaN, f.valid ? f.faceHeight : Number.NaN, f.crestSpeed, f.curlDistance, f.curlSide * way,
        Math.atan(Math.hypot(slopeX, slopeZ)) * DEG, Math.atan(-(slopeX * board.velocity.x + slopeZ * board.velocity.z) / go) * DEG, white, nose, (session.rider as Any).balanceReserve ?? 1, held.steer, way * ((session.rider as Any).bank?.angle ?? 0) * DEG, rollOf(session), way * ((session.rider as Any).leanAsked ?? 0) * DEG, ((session.rider as Any).turnForce?.most ?? 0) * DEG, (session.rider as Any).leg?.rest ?? 0, (session.board as Any).wettedArea ?? 0, session.rider.covered ? 1 : 0, live.lip ?? 0]);
    }
    session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, ...held, steer: way * held.steer } as Any);
    strike(session);
    if (session.phase === 'standing') it.stand ??= now;
    if (!session.rider.attached) { it.fell = now; it.cause = (session as Any).separation ?? '?'; it.out = true; }
    if (it.stand !== undefined && now - it.stand >= HOLD) it.out = true;
    if (it.stand === undefined && now - it.pop > 5) it.out = true;
  }
  writeFileSync(E.OUT!, JSON.stringify({
    sea: { spot: SPOT, swell: SWELL, seed: config.seed, hs: config.significantHeight, tp: config.peakPeriod, way, start: [startX, startZ], seconds: (Date.now() - began) / 1000, extra: E.EXTRA ?? null, pool: SPOT === 'pool' ? POOL : undefined }, missed,
    columns: ['t', 'x', 'z', 'vx', 'vz', 'through', 'ahead', 'face', 'height', 'crest', 'white', 'side', 'slope', 'down', 'breaking', 'nose', 'reserve', 'steer', 'bank', 'roll', 'asked', 'most', 'legs', 'wet', 'covered', 'lip'],
    rides: all.map((i) => ({ wave: i.wave, along: i.along, before: i.before, from: i.from, shore: i.shore, late: i.late, hand: i.hand, pop: r(i.pop - first), stand: i.stand === undefined ? null : r(i.stand - i.pop), fell: i.fell === undefined ? null : r(i.fell - i.pop), cause: i.cause ?? null, rows: i.rows.map((row) => row.map(r)) })),
  }));
  watch?.write(E.FACE!);
  console.log(`${SPOT} ${SWELL} seed ${config.seed}: ${count} waves, ${all.length} rides, ${missed.length} missed, ${((Date.now() - began) / 1000).toFixed(0)} s`);
}

/**
 * MODE=slope: an endless wave whose face never changes (`FaceWater`), so that only the surfer is stepped: which height and which slope does this surfer need, and how fast along the wave does it let them go? The crest
 * runs as fast as its depth and height say. H, SLOPE: lists; RATIO: still depth by height (0.88, as on the trial floors' line); HANDS, HEADING, HOLD as above. No white water: how far along the surfer gets says which white they could stay ahead of.
 */
function slopes(): void {
  const E = process.env, list = (given: string | undefined, usual: string): number[] => (given ?? usual).split(',').map(Number), began = Date.now(), config = seaOf(readFileSync(E.ADDRESS!, 'utf8').trim(), 'pool', 'medium', 1, {}) as Any, surfer = surferOf(config), later = config.cueLater === 'on', HOLD = Number(E.HOLD ?? 20), names = handsOf(E.HANDS ?? 'stand,line-40');
  const r = (v: number): number | null => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null), rides: object[] = [], sample = createWaterSample(), HEADING = Number(E.HEADING ?? 25), RATIO = Number(E.RATIO ?? 0.88);
  const noseOf = (s: RideSession): number => { const q = s.board.orientation; return Math.atan2(2 * (q.x * q.z + q.w * q.y), 1 - 2 * (q.x * q.x + q.y * q.y)) * DEG; };
  for (const H of list(E.H, '1,1.25,1.5,1.8')) for (const S of list(E.SLOPE, '10,13,16,20,25')) {
    const face = new FaceWater({ depth: RATIO * H, height: H, slope: S, crestZ: 0, back: 3 }); let shifted = 0;
    const water: SurfWater = { sampleAt: (x, y, z, o) => face.sampleAt(x, y, z, o), surfaceAt: (x, z) => face.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (offset: number) => { face.advance(offset - shifted); shifted = offset; } };
    const swimmer = new RideSession(surfer as ConstructorParameters<typeof RideSession>[0]), gauge = new WaveFrameGauge({ directionX: 0, directionZ: 1 });
    swimmer.place({ x: 0, z: face.front + 2 * face.speed, heading: (HEADING * Math.PI) / 180, speed: 0, phase: 'prone' }, water);
    let t = 0, cue: number | undefined;
    for (; t < 12 && cue === undefined; t += STEP) {
      water.setSampleTime!(0); face.advance(STEP);
      const f = gauge.update(water, swimmer.board.centerOfMass, swimmer.board.velocity, STEP, 55);
      if (swimmer.phase !== 'prone' || !swimmer.rider.attached) break;
      const today = !!(swimmer.rider as Any).popUpCue || inTakeOffWindow(f);
      if (playerCue(today, today && later ? speedThroughWater(swimmer.board, water, sample) : 0, later)) { cue = t; break; }
      swimmer.step(STEP, water, { paddle: true, sprint: t > 0.5, popUp: false, steer: 0 });
    }
    if (cue === undefined) { rides.push({ H, S, hand: null, why: 'no sign' }); continue; }
    const shared = [water, face, config, swimmer.board.shape], crew = names.map((hand) => ({ hand, held: handOf(hand), session: forkOf(swimmer, shared), gauge: forkOf(gauge, shared), eyes: [] as Eyes[], rows: [] as (number | null)[][], stand: undefined as number | undefined, fell: undefined as number | undefined, cause: '', out: false }));
    for (let k = 0; k < (HOLD + 2) / STEP && crew.some((c) => !c.out); k += 1) {
      if (k > 0) { water.setSampleTime!(0); face.advance(STEP); }
      const now = k * STEP;
      for (const c of crew) {
        if (c.out) continue;
        const { session } = c, { board } = session, f = c.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55), since = c.stand === undefined ? -1 : now - c.stand, through = speedThroughWater(board, water, sample), nose = noseOf(session);
        const ahead = board.position.z - face.crestZ(), high = face.faceFraction(board.position.z);
        c.eyes.push({ nose, face: f.valid ? f.faceFraction : null, ahead, white: Number.NaN, through, since });
        const held: Held = session.phase === 'standing' ? c.held({ ...c.eyes[Math.max(0, c.eyes.length - 13)], since }, { f, nose: nose / DEG, course: Math.atan2(board.velocity.x, board.velocity.z), speed: Math.hypot(board.velocity.x, board.velocity.z), through, since }) : { steer: 0 };
        if (k % 6 === 0) c.rows.push([now, board.position.x, board.position.z, board.velocity.x, board.velocity.z, through, ahead, high, Math.atan(Math.hypot(sample.slopeX, sample.slopeZ)) * DEG, nose, (session.rider as Any).balanceReserve ?? 1, held.steer, ((session.rider as Any).bank?.angle ?? 0) * DEG, ((session.rider as Any).leanAsked ?? 0) * DEG].map(r));
        session.step(STEP, water, { paddle: false, sprint: false, popUp: k === 0, ...held } as Any);
        if (session.phase === 'standing') c.stand ??= now;
        if (!session.rider.attached) { c.fell = now; c.cause = (session as Any).separation ?? '?'; c.out = true; }
        if ((c.stand !== undefined && now - c.stand >= HOLD) || (c.stand === undefined && now > 5) || ahead < -4 || ahead > 30) c.out = true;
      }
    }
    for (const c of crew) rides.push({ H, S, speed: r(face.speed), front: r(face.front), cue: r(cue), hand: c.hand, stand: c.stand === undefined ? null : r(c.stand), fell: c.fell === undefined ? null : r(c.fell), cause: c.cause || null, rows: c.rows });
  }
  writeFileSync(E.OUT!, JSON.stringify({ columns: ['t', 'x', 'z', 'vx', 'vz', 'through', 'ahead', 'face', 'slope', 'nose', 'reserve', 'steer', 'bank', 'asked'], ratio: RATIO, heading: HEADING, rides }));
  console.log(`${rides.length} rides, ${((Date.now() - began) / 1000).toFixed(0)} s`);
}

const MODE = process.env.MODE ?? 'face';
if (MODE === 'face') face(); else if (MODE === 'hold') hold(); else if (MODE === 'ride') ride(); else if (MODE === 'slope') slopes(); else throw new Error(`no mode ${MODE}`);
