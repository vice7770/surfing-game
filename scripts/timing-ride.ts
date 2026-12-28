/**
 * The rides of the time map (`npm run report:timing`; `MODE=timing` of `scripts/stability-ride.ts`): one sea of the game, a surfer let in before every wave as the stability report's organic
 * drive does it (`organicMode` there), who paddles in and pops up by the game's own cue. At the pop-up every hand (`timing-hands.ts`) goes on from a copy of that surfer (`rider-copy.ts`), so
 * all the hands of a wave ride the same catch. With `ADDRESS_B` a second surfer of that list of switches paddles in beside the first, on the same sea; if that list makes another sea, it is
 * ridden after the first one, from its own beginning. Read only: nothing here reaches the sea.
 *
 * `RAIL=1`: beside each ride's own splash also the one of `?snapSplash=on` (`waterRail`), and both step by step.
 *
 *   env MODE=timing ADDRESS=<file> [ADDRESS_B=<file>] SWELL=medium|big SEED=1 PERIODS=12 HANDS=own,top-0.6 HOLD=8 OUT=<file> node dist/scripts/stability-ride.mjs
 *
 * OUT, one line each: `sea` (what was ridden), `built` (every switch as asked and as built), `ride` (a surfer's rows, `timing-stored.ts`), `wave` (who never stood), `sailed` and `done` (how long it took).
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { PhysicalSurfWater } from '../src/physics/PhysicalSurfWater';
import { RideSession } from '../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../src/physics/waveFrame';
import { RIDER_PHASES } from '../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { SPLASH_SHEETS, createBoardSpraySheet, splashSheets } from '../src/physics/boardSpray';
import { forkOf } from './rider-copy';
import { SplashFlight } from './splash-flight';
import { switchesOf } from './stability-address';
import { HANDS, REACTION, type Eyes, type Hand } from './timing-hands';
import { DEG, noseNext, noseRound, wrap, type Row } from './timing-moments';
import { COLUMNS, MORE, rowsOf } from './timing-stored';
import { ordinary, ourWater } from './timing-water-ours';
import { movesIn } from './timing-tries';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const STEP = 1 / 60, TRIAL = 20, SPRINT = 2, CREST_PROBE = 36, TRIM_SPEED = 4.4, WARM = 6;
const round = (x: number): number => (Number.isFinite(x) ? Math.round(x * 1e4) / 1e4 : Number.NaN);
type Config = SurfZoneConfig & Record<string, unknown>;

/** The sea and surfer of an address on the Canyon, as the game builds them. */
export function configOf(address: string, swell: 'medium' | 'big', seed: number): Config {
  (globalThis as { location?: { search: string } }).location = { search: address };
  const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  return { ...surfZoneConfigFor(settings, seed, true), compute: 'cpu' } as Config;
}
/** Do two lists make the same sea? Then only the surfer differs, and both ride it together. */
export function sameSea(a: string, b: string, riderKeys: readonly string[], swell: 'medium' | 'big', seed: number): boolean {
  const sea = (address: string): string => { const c = configOf(address, swell, seed); return JSON.stringify(Object.keys(c).filter((k) => !riderKeys.includes(k)).sort().map((k) => [k, c[k] ?? null])); };
  return sea(a) === sea(b);
}

interface Swimmer { list: 'a' | 'b'; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean; popAt?: number; tail: number[][]; done: boolean }
interface Ride { list: 'a' | 'b'; name: string; hand: Hand; session: RideSession; gauge: WaveFrameGauge; pop: number; stand?: number; fell?: number; cause?: string; trimmed: boolean; seen: number | null; looks: Eyes[]; rows: number[][]; flight: SplashFlight; rail: SplashFlight | null; after: number; done: boolean }
interface Wave { index: number; placed: number; swimmers: Swimmer[]; rides: Ride[] }

export function timingRides(riderKeys: readonly string[]): void {
  const env = process.env, OUT = env.OUT!, SWELL = (env.SWELL ?? 'medium') as 'medium' | 'big', SEED = Number(env.SEED ?? 1), PERIODS = Number(env.PERIODS ?? 12), HOLD = Number(env.HOLD ?? 8);
  const names = (env.HANDS ?? Object.keys(HANDS).join(',')).split(',').filter(Boolean), address = readFileSync(env.ADDRESS!, 'utf8').trim(), other = env.ADDRESS_B ? readFileSync(env.ADDRESS_B, 'utf8').trim() : null;
  for (const name of names) if (!HANDS[name]) throw new Error(`no hand ${name}`);
  writeFileSync(OUT, '');
  const emit = (line: unknown): void => appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  const wall = Date.now(), both = other ? [['a', address], ['b', other]] : [['a', address]];
  for (const lists of other && !sameSea(address, other, riderKeys, SWELL, SEED) ? [[both[0]], [both[1]]] : [both]) sail(lists);
  emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });

  function sail(ridden: string[][]): void {
    const address = ridden[0][1], wall = Date.now(), config = configOf(address, SWELL, SEED);
    // The surfer on the Canyon's straight waves rides toward -x. No other map of the game has waves to turn on.
    if (config.canyonLine !== 'reef') throw new Error('these rides are for the Canyon\'s straight waves (canyonLine=reef)');
    const way = -1, sim = new SurfZoneSimulation(config), physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
    const water: SurfWater = {
      sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
      addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
    };
    const lists = ridden.map(([list, search]) => {
      const c = configOf(search, SWELL, SEED), options: Record<string, unknown> = {};
      for (const key of riderKeys) if (c[key] !== undefined) options[key] = c[key];
      emit({ kind: 'built', list, address: search, switches: Object.fromEntries([...switchesOf(search)].map(([k, v]) => [k, { asked: v, built: k === 'canyonWaves' ? (c.canyonBed === 'b' ? 'true' : String(c.canyonBed)) : c[k] === undefined || c[k] === null ? null : String(c[k]) }])) });
      return { list: list as 'a' | 'b', options, later: c.cueLater === 'on' };
    });
    const focus = sim.breakPoint(), startX = focus.x + rideLineupAlong(config), startZ = focus.z - rideLineupOffset(config), direction = (config.directionDegrees * Math.PI) / 180;
    const spin = (Date.now() - wall) / 1000;
    emit({ kind: 'sea', lists: lists.map((l) => l.list), swell: SWELL, seed: SEED, periods: PERIODS, hold: HOLD, hands: names, hs: config.significantHeight, tp: config.peakPeriod, way, start: [round(startX), round(startZ)], columns: [...COLUMNS, ...MORE] });
    const sheets = Array.from({ length: SPLASH_SHEETS }, createBoardSpraySheet), sample = createWaterSample(), p0 = new Vector3(), p2 = new Vector3();

    const rowOf = (session: RideSession, f: WaveFrame, held: { stick: number; crouch: number; compress: number }): number[] => {
      const { board, rider } = session, c = board.centerOfMass, q = board.orientation, v = board.velocity, hips = session.renderPoint(0, p0), head = session.renderPoint(2, p2), feet = (rider as Any).contact.force;
      const u = water.sampleAt(board.position.x, board.position.y, board.position.z, sample), wet = u.outsideDomain ? 0 : 1;
      return [sim.solver.time, RIDER_PHASES.indexOf(session.phase as Any), c.x, c.y, c.z, q.x, q.y, q.z, q.w, v.x, v.y, v.z, hips.x, hips.y, hips.z, head.x, head.y, head.z,
        held.stick, held.crouch, held.compress, f.valid ? f.aheadOfCrest : Number.NaN, f.valid ? f.faceFraction : Number.NaN, rider.attached ? (rider as Any).balanceReserve ?? 1 : 0,
        rider.attached ? (rider as Any).drawnTwist * DEG : Number.NaN, rider.attached ? Math.hypot(feet.x, feet.y, feet.z) / ((rider as Any).mass * 9.81) : Number.NaN,
        Math.hypot(v.x - wet * u.flowX, v.y - wet * u.flowY, v.z - wet * u.flowZ), f.valid ? f.faceHeight : Number.NaN, f.valid ? f.crestSpeed : Number.NaN].map(round);
    };
    const place = (index: number): Wave => ({
      index, placed: sim.solver.time, rides: [],
      swimmers: lists.map(({ list, options }) => {
        const session = new RideSession(options as ConstructorParameters<typeof RideSession>[0]);
        session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
        return { list, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seenBehind: false, tail: [], done: false };
      }),
    });

    /** Paddling in, as `organicMode`: sprints 2 s before the crest and pops up at the game's cue; there every hand goes on from a copy. */
    const swim = (s: Swimmer, t: number, wave: Wave): void => {
      const { session } = s, { board } = session, f = s.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55), { later } = lists.find((l) => l.list === s.list)!;
      if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) s.seenBehind = true;
      const closing = f.crestSpeed - f.speedShoreward, toCrest = s.seenBehind && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Number.POSITIVE_INFINITY;
      if (session.phase !== 'prone' || !session.rider.attached || t > TRIAL - 1) { s.done = true; return; }
      const today = !!(session.rider as Any).popUpCue || inTakeOffWindow(f), cue = playerCue(today, today && later ? speedThroughWater(board, water, sample) : 0, later);
      if (s.seenBehind && toCrest <= SPRINT) s.sprinting = true;
      if (s.seenBehind && cue) {
        s.popAt = t; s.done = true;
        const shared = [water, physical, sim, sim.solver, config, board.shape];
        for (const name of names) {
          const copy = forkOf(session, shared), ride: Ride = { list: s.list, name, hand: HANDS[name](), session: copy, gauge: forkOf(s.gauge, shared), pop: t, trimmed: false, seen: null, looks: [], rows: s.tail.map((x) => x.slice()), flight: new SplashFlight((x, z) => water.surfaceAt(x, z)), rail: env.RAIL ? new SplashFlight((x, z) => water.surfaceAt(x, z)) : null, after: 0, done: false };
          wave.rides.push(ride);
          go(ride, t, f, true);
        }
        return;
      }
      session.step(STEP, water, { paddle: true, sprint: s.sprinting, popUp: false, steer: 0 });
      s.tail.push(rowOf(session, f, { stick: 0, crouch: 0, compress: 0 }));
      if (s.tail.length > WARM) s.tail.shift();
    };
    /** One step of a surfer on their way up or riding. */
    const go = (ride: Ride, t: number, f: WaveFrame, pop: boolean): void => {
      const { session } = ride, standing = session.phase === 'standing', since = ride.stand === undefined ? -1 : t - ride.stand, q = session.board.orientation;
      let stick = 0, crouch = 0, compress = 0, trim = 0;
      if (standing) {
        // What the player sees now is answered `REACTION` s later; the clock they know.
        const lie = [{ lie: [q.x, q.y, q.z, q.w] }] as unknown as Row[], last = ride.looks[ride.looks.length - 1], above = noseRound(lie, way)[0];
        ride.seen = noseNext(ride.seen, lie[0].lie, way);
        ride.looks.push({ since, seen: ride.seen ?? last?.seen ?? 0, round: last ? last.round + wrap(above - last.round) : above, face: f.valid ? f.faceFraction : null });
        const old = ride.looks[Math.max(0, ride.looks.length - 1 - Math.round(REACTION / STEP))], held = ride.hand.held({ ...old, since });
        stick = held.stick; crouch = held.crouch ?? 0; compress = held.compress ?? 0;
        if (ride.hand.trims && !ride.trimmed) { if (speedThroughWater(session.board, water, sample) >= TRIM_SPEED) ride.trimmed = true; else trim = 1; }
      }
      session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: way * stick, ...(crouch ? { crouch } : {}), ...(compress ? { compress } : {}), ...(trim ? { trim } : {}) } as Any);
      if (session.phase === 'standing') ride.stand ??= t;
      ride.rows.push(rowOf(session, f, { stick, crouch, compress }));
      // What the hull throws this step, as the game reads it (`SurfZoneRunner.throwSplash`): it changes neither the ride nor the sea.
      const thrown = session.board.spraySheets(sheets, config.windSpeed ?? 0, (config as Any).snapFan);
      const state = (session.board as Any).sprayState, push = session.board.forces.pressure, up = session.rider.attached, own = config.snapSplash === 'on' ? splashSheets(state, push, sheets) : thrown;
      ride.flight.step(sim.solver.time, STEP, state, sheets, own, up, push);
      if (ride.rail) ride.rail.step(sim.solver.time, STEP, state, sheets, splashSheets(state, push, sheets), up, push);
      if (!session.rider.attached && ride.fell === undefined) { ride.fell = t; ride.cause = (session as Any).separation ?? '?'; }
      if (ride.fell !== undefined && (ride.after += 1) > 3) ride.done = true;
      if (ride.stand !== undefined && t - ride.stand >= HOLD) ride.done = true;
      if (ride.stand === undefined && t > ride.pop + 5) ride.done = true;
    };

    /** The water, speed and push of the moves this ride's hand tries for. */
    const waterIn = (r: Ride): object => { const rows = rowsOf({ way, columns: [...COLUMNS, ...MORE], rows: r.rows }); return { water: ourWater(rows, way, movesIn(rows, way, r.name), r.flight), ...(r.name === 'stand' ? { ordinary: ordinary(rows, r.flight) } : {}), ...(r.rail ? { waterRail: ourWater(rows, way, movesIn(rows, way, r.name), r.rail), ...(r.name === 'stand' ? { ordinaryRail: ordinary(rows, r.rail) } : {}), steps: r.flight.steps.map((s, i) => [s.t, s.kg, s.rise, r.rail!.steps[i].kg, r.rail!.steps[i].rise].map(round)) } : {}) }; };
    const probeZ = startZ - CREST_PROBE, span = Math.round((0.5 * config.peakPeriod) / STEP), minRise = 0.3 * config.significantHeight, history: number[] = [], active: Wave[] = [], end = sim.solver.time + PERIODS * config.peakPeriod;
    let lastTrigger = Number.NEGATIVE_INFINITY, waves = 0, rides = 0, sea = 0;
    while (sim.solver.time < end || active.length > 0) {
      const before = performance.now();
      sim.step(STEP);
      sea += performance.now() - before;
      const now = sim.solver.time;
      if (now < end) {
        history.push(water.surfaceAt(startX, probeZ));
        if (history.length > span) history.shift();
        const n = history.length;
        if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise && now - lastTrigger > 0.4 * config.peakPeriod) { lastTrigger = now; active.push(place(waves += 1)); }
      }
      for (let k = active.length - 1; k >= 0; k -= 1) {
        const wave = active[k], t = now - wave.placed;
        for (const ride of wave.rides) if (!ride.done) go(ride, t, ride.gauge.update(water, ride.session.board.centerOfMass, ride.session.board.velocity, STEP, 55), false);
        for (const s of wave.swimmers) if (!s.done) swim(s, t, wave);
        if (!wave.swimmers.every((s) => s.done) || !wave.rides.every((r) => r.done)) continue;
        for (const s of wave.swimmers) if (s.popAt === undefined) emit({ kind: 'wave', wave: wave.index, list: s.list, words: 'not caught' });
        for (const r of wave.rides) {
          rides += 1;
          emit({ kind: 'ride', list: r.list, hand: r.name, wave: wave.index, placed: round(wave.placed), pop: round(r.pop), stand: r.stand === undefined ? null : round(r.stand), fell: r.fell === undefined ? null : round(r.fell), cause: r.cause ?? null, way, rows: r.rows, ...waterIn(r) });
        }
        active.splice(k, 1);
      }
    }
    emit({ kind: 'sailed', waves, rides, spin, sea: sea / 1000, seconds: (Date.now() - wall) / 1000 });
  }
}
