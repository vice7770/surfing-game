/**
 * A real ride from the usual start (order 28): one surfer of the time map's rides (`scripts/timing-ride.ts` of `claude/move-timing`) paddles into one wave, pops up by the game's cue and is steered by a hand that knows nothing; as they come back to the wall after a second low turn, the sea is kept tick by tick
 * (`seaKeep.ts`) and the surfer is written down whole (`carry.ts`), so that a snap can be looked for from exactly there. As in those rides the surfer doesn't push the sea (`PUSH=1`: they do, and the wall is worked out in the game's cells, as `SurfZoneRunner` has it).
 *   env ADDRESS=<file> SWELL=big SEED=1 MYWAVE=1 HAND='f-0-45-d>6.5-r-20' [AFTER=8.4 FOR=5.9: the piece, s after the stand and how long] KEEP=<folder/name> [STORED=<jsonl with that ride>] node chainKeep.mjs
 * HAND, as those rides are called: the first low turn from so many s after the stand, let go with the nose so many deg before along the wave, and what the legs do (a: R2 until the stick is let go, b: R2 held on, c: L2 held, d: L2 held and R2 half a second on and half off from 0.6 s, e: nothing); then `>`: from so many s
 * after the stand the stick full again with R2 (r) or L2 (l) held, until the nose is so many deg from along the wave (+ toward it).
 * TAKE=<file.jsonl>:<line>: a ride that `into.ts` found from there (`who`): the hand rides from the usual start, and at the ride's own tick its numbers take the body over in the sea itself, as on the bench (without PUSH it has to be the bench's ride to the last digit). FILM=<json>: all that a film needs of it.
 * Writes <KEEP>.sea, <KEEP>.json (the sea), <KEEP>.who.json (the surfer, what the hand held from there on, and every tick of the ride as it went on without a snap). It needs today's game and the files of `claude/move-timing` (HANDOVER.md).
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { DEG, noseNext, noseRound, wrap, type Row } from '../../../../scripts/timing-moments';
import { PhysicalSurfWater, STEEP_CELL } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../../../../src/physics/waveFrame';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, emptyLane } from '../../../../src/wave/steepMap';
import { RIDER_KEYS } from '../../../../src/dev/faceRide';
import { pack, type Packed } from './carry';
import { Keeper } from './seaKeep';
import { driveBody } from '../../../../src/dev/bodyPlan';
import { ALSO, standsUntil } from './wholeRide';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
/** What `<KEEP>.who.json` holds. `rows`: the sea's time, the board's middle, how it lies, its speed; the body's middle; from the tick the surfer was written down at. `held`: what the hand gave on each tick after it. */
export interface Who { name: string; swell: string; seed: number; wave: number; id: number; stand: number; from: number; fell: number | null; cause: string | null; push: boolean; surfer: Packed; held: { steer: number; crouch?: 1; compress?: 1 }[]; rows: number[][] }

/** The nose as the beach sees it, deg up from along the wave the way the surfer rides (`bySeen`), past straight up over 90. */
const seenOf = (a: number[], way: number): number => { const [x, y, z, w] = [a[4], a[5], a[6], a[7]]; return (Math.atan2(2 * (y * z - w * x), way * 2 * (x * z + w * y)) * 180) / Math.PI; };
function run(): void {
  const E = process.env, STEP = 1 / 60, began = Date.now(), minutes = (): string => ((Date.now() - began) / 60000).toFixed(1), swell = E.SWELL ?? 'big', seed = Number(E.SEED ?? 1), which = Number(E.MYWAVE ?? 1), HAND = /^f-([\d.]+)-(\d+)-([abcde])>([\d.]+)-([rl])(-?\d+)$/.exec(E.HAND!)!, SOON = Number(HAND[1]), LOW = -Number(HAND[2]), LEGS = HAND[3], AGAIN = Number(HAND[4]), DEEP = HAND[5] === 'l', TO = Number(HAND[6]), AFTER = Number(E.AFTER ?? 8.4), FOR = Number(E.FOR ?? 5.9), push = E.PUSH === '1', way = -1;
  (globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
  const config = { ...surfZoneConfigFor(physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any), seed, true), compute: 'cpu' } as Any, later = config.cueLater === 'on', options: Any = {}; for (const k of [...RIDER_KEYS, ...ALSO]) if (config[k] !== undefined) options[k] = config[k];
  const sim = new SurfZoneSimulation(config), physical = PhysicalSurfWater.forSimulation(sim, undefined, 1), water: SurfWater = push ? physical : { sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o) => physical.setSampleTime(o) } as SurfWater;
  const focus = sim.breakPoint(), startX = focus.x + rideLineupAlong(config), startZ = focus.z - rideLineupOffset(config), direction = (config.directionDegrees * Math.PI) / 180, sample = createWaterSample(), G = 9.81;
  let session: RideSession | undefined, gauge: WaveFrameGauge, placed = 0, sprinting = false, seenBehind = false, popped: number | undefined, stand: number | undefined, seen: number | null = null, trimmed = false, waves = 0, last = -Infinity, done = false, again = false, fell: number | null = null, cause: string | null = null;
  const looks: { since: number; round: number }[] = [], history: number[] = [], span = Math.round((0.5 * config.peakPeriod) / STEP); let let1 = false, let2 = false;
  /** The hand: as the time map's rides have it, with eyes 0.2 s late. */
  const hand = (since: number): { stick: number; crouch?: 1; compress?: 1 } => {
    const { round } = looks[Math.max(0, looks.length - 1 - Math.round(0.2 / STEP))]; if (again) { if (round >= TO && since > AGAIN + 0.2) let2 = true; return { stick: let2 ? 0 : 1, ...(DEEP ? { crouch: 1 } : { compress: 1 }) } as Any; }
    if (since >= SOON && round >= LOW) let1 = true; const on = since >= 0.2, early = since >= Math.min(SOON, 0.2);
    return { stick: since >= SOON && !let1 ? 1 : 0, ...((LEGS === 'c' || LEGS === 'd') && on ? { crouch: 1 } : {}), ...((LEGS === 'a' && early && !let1) || (LEGS === 'b' && early) || (LEGS === 'd' && since >= 0.6 && (since - 0.6) % 1 < 0.5) ? { compress: 1 } : {}) } as Any;
  };
  const rowOf = (): number[] => { const { board, rider } = session! as Any, c = board.centerOfMass, q = board.orientation, v = board.velocity, b = rider.position; return [sim.solver.time, c.x, c.y, c.z, q.x, q.y, q.z, q.w, v.x, v.y, v.z, b.x, b.y, b.z]; };
  const step = (input: Any): void => { const s = session!; if (push) { sim.steep!.steps += 0; physical.steepCell = s.phase === 'fallen' ? STEEP_CELL.fallen : STEEP_CELL.riding; physical.steepGoesWith(s.board.velocity); physical.withSurfaceNodeCache(() => s.step(STEP, water, input)); } else s.step(STEP, water, input); };
  const taken = E.TAKE ? ((): Any => { const [file, line] = E.TAKE!.split(':'), all = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec); return all[Number(line ?? all.length - 1)]; })() : undefined, enter = taken?.spec.enter, plan = taken?.spec.trials.body; let m = 0, asked: Any, drive: Any;
  /** Lean, deck and what the balance has left on each tick after the take-over, and how the nose stands: for the strict measure of standing. */
  const stood: Any[] = [], off = (x: number, y: number, z: number): number => (Math.acos(Math.max(-1, Math.min(1, y / (Math.hypot(x, y, z) || 1)))) * 180) / Math.PI;
  let keeper: Keeper | undefined, who: Who | undefined, slot = -1; const lane = emptyLane(), crestOf = (k: number, x: number): number => (sim.steep!.lanes[k * STEEP_SLOT_FLOATS + 1] > 0 && sim.steep!.map.laneAt(k, x, lane) ? lane.zc + lane.d : NaN); let zMid = 0;
  /** The step of the sea as it is now: 26 m behind the crest beside the surfer to 44 m in front of it, from 35 m in front of the start of the piece to 45 m behind it along the wave. */
  const keepNow = (): void => { const at = slot >= 0 ? crestOf(slot, Math.min(who!.rows[0][1], (session as Any).board.centerOfMass.x)) : NaN; if (Number.isFinite(at)) zMid = at; else zMid += 6 * STEP; const x = who!.rows[0][1]; keeper!.frame(x - 75, x + 45, zMid - 26, zMid + 44); };
  while (!done) {
    sim.step(STEP); const now = sim.solver.time as number;
    if (!session) {
      history.push(water.surfaceAt(startX, startZ - 36)); if (history.length > span) history.shift(); const n = history.length;
      if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= 0.3 * config.significantHeight && now - last > 0.4 * config.peakPeriod) {
        last = now; waves += 1; if (waves === which) { placed = now; session = new RideSession(options); session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water); gauge = new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }); console.log(`${minutes()} min: wave ${waves} at ${now.toFixed(4)} s`); }
      }
      if (!session) { if (now > 400) throw new Error('no such wave'); continue; }
    }
    const t = now - placed, { board } = session, f: WaveFrame = gauge!.update(water, board.centerOfMass, board.velocity, STEP, 55);
    if (popped === undefined) {
      if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) seenBehind = true; const closing = f.crestSpeed - f.speedShoreward, toCrest = seenBehind && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
      if (session.phase !== 'prone' || !(session.rider as Any).attached || t > 19) throw new Error('the wave is not caught');
      const today = !!(session.rider as Any).popUpCue || inTakeOffWindow(f), cue = playerCue(today, today && later ? speedThroughWater(board, water, sample) : 0, later); if (seenBehind && toCrest <= 2) sprinting = true;
      if (!(seenBehind && cue)) { step({ paddle: true, sprint: sprinting, popUp: false, steer: 0 }); continue; }
      popped = t;
    }
    const pop = popped === t, standing = session.phase === 'standing', since = stand === undefined ? -1 : t - stand, q = board.orientation; let held: Any = { stick: 0 }, trim = 0;
    if (standing) {
      const lie = [{ lie: [q.x, q.y, q.z, q.w] }] as unknown as Row[], above = noseRound(lie, way)[0], before = looks[looks.length - 1]; seen = noseNext(seen, lie[0].lie, way); looks.push({ since, round: before ? before.round + wrap(above - before.round) : above }); held = hand(since);
      if (!again && !trimmed) { if (speedThroughWater(board, water, sample) >= 4.4) trimmed = true; else trim = 1; }
    }
    const input = { paddle: false, sprint: false, popUp: pop, steer: way * held.stick, ...(held.crouch ? { crouch: held.crouch } : {}), ...(held.compress ? { compress: held.compress } : {}), ...(trim ? { trim } : {}) }; if (keeper) keepNow(); let gave: Any = input;
    if (taken && who) {
      m += 1; asked = m > enter.tick ? { paddle: false, sprint: false, popUp: false, steer: 0, compress: 1 } : { ...input };
      if (!drive) { drive = { session, side: way, drive: { next: () => asked }, get time() { return m * STEP; } }; driveBody(drive, { plan }); } gave = drive.drive.next(m * STEP);
    }
    step(gave);
    if (taken && who && m === enter.tick) { const o = session.rider as Any; if (enter.reads) { o.banksBody = o.readsRoll = o.readsAnkle = o.swingsOnBoard = o.readsBody = true; o.frame(session.board); } if (enter.free) o.catches = false; }
    if (session.phase === 'standing') stand ??= t; if (who) { who.held.push({ steer: input.steer, ...(held.crouch ? { crouch: 1 } : {}), ...(held.compress ? { compress: 1 } : {}) }); who.rows.push(rowOf()); if (taken) { const o = session.rider as Any, b = o.position, f0 = o.baseWorld; stood[who.rows.length - 1] = { lean: off(b.x - f0.x, b.y - f0.y, b.z - f0.z), left: o.balanceReserve }; } }
    if (!(session.rider as Any).attached && fell === null) { fell = t; cause = (session as Any).separation ?? '?'; console.log(`${minutes()} min: falls ${(t - stand!).toFixed(2)} s after the stand (${cause})`); }
    if (stand !== undefined && t - stand >= AGAIN && !again) again = true;
    if (!who && stand !== undefined && t - stand >= AFTER - 1e-6) {
      const c = board.centerOfMass; let near = 9; for (let k = 0; k < STEEP_SLOTS; k += 1) { const z = crestOf(k, c.x); if (Math.abs(c.z - z) < near) { near = Math.abs(c.z - z); slot = k; } } const id = slot >= 0 ? Math.round(sim.steep!.lanes[slot * STEEP_SLOT_FLOATS + 6]) : -1;
      who = { name: E.KEEP!.split('/').pop()!, swell, seed, wave: which, id, stand: placed + stand, from: now, fell: null, cause: null, push, surfer: pack(session, { water, physical, sim, solver: sim.solver, config, shape: board.shape as object }), held: [], rows: [rowOf()] };
      zMid = c.z; keeper = new Keeper(sim, E.KEEP!, who.name, swell, seed, push); keepNow(); console.log(`${minutes()} min: ${(t - stand).toFixed(4)} s after the stand (sea ${now.toFixed(4)} s) the surfer is written down, ${who.surfer.nodes.length} objects; the wall's number ${id}, its crest ${near.toFixed(1)} m off`);
    }
    if (who && t - stand! >= AFTER + FOR) done = true;
  }
  keeper!.close(); writeFileSync(`${E.KEEP}.who.json`, JSON.stringify({ ...who!, fell: fell === null ? null : placed + fell, cause })); void G; console.log(`${minutes()} min: ${keeper!.head.frames.length} steps kept, ${(keeper!.head.bytes / 1e6).toFixed(0)} MB`);
  if (taken) {
    for (let k = 0; k < who!.rows.length; k += 1) { const a = who!.rows[k]; stood[k] = { ...(stood[k] ?? {}), t: k * STEP, deck: off(2 * (a[4] * a[5] - a[7] * a[6]), 1 - 2 * (a[4] * a[4] + a[6] * a[6]), 2 * (a[5] * a[6] + a[7] * a[4])), seen: seenOf(a, way) }; } const end = fell === null ? stood.length : Math.round((placed + fell - who!.from) / STEP), up = stood.slice(0, end); let top = enter.tick; for (let k = enter.tick; k < Math.min(end, enter.tick + 78); k += 1) if (up[k].seen > up[top].seen) top = k;
    const below = up.findIndex((x, k) => k > top && x.seen <= -45), stops = standsUntil(up as Any, top * STEP), stands = (stops ?? end * STEP) - top * STEP; console.log(`taken over ${(who!.from + enter.tick * STEP - who!.stand).toFixed(2)} s after the stand, ${push ? 'the surfer pushes the water' : 'the water as it was kept'}: highest nose ${up[top].seen.toFixed(1)} at ${(top * STEP).toFixed(2)} s of the piece, 45 below ${below < 0 ? 'never' : `${((below - top) * STEP).toFixed(2)} s`} after it, stands ${stands.toFixed(2)} s by the strict measure${stops === undefined ? ' (to the end)' : ''}`);
    if (E.FILM) writeFileSync(E.FILM, JSON.stringify({ note: 'a ride from the usual start: the hand to the take-over, then the body by numbers; every tick from the beginning of the piece', address: readFileSync(E.ADDRESS!, 'utf8').trim(), swell, seed, wave: which, hand: E.HAND, placed, stand: who!.stand, from: who!.from, takeOver: enter, plan, push, held: who!.held, rows: who!.rows, stood, stands, fell: fell === null ? null : placed + fell, cause }));
  }
  if (E.STORED) {
    const l = readFileSync(E.STORED, 'utf8').trim().split('\n').map((x) => JSON.parse(x) as Any), ride = l.find((x) => x.kind === 'ride' && x.hand === E.HAND && x.wave === which), rows = who!.rows; let most = 0, n = 0; for (const a of ride.rows as number[][]) { const b = rows.find((x) => Math.abs(x[0] - a[0]) < STEP / 2); if (!b || a[1] !== 3) continue; n += 1; most = Math.max(most, Math.hypot(a[2] - b[1], a[3] - b[2], a[4] - b[3])); }
    console.log(`against the stored ride: stands at ${(ride.placed + ride.stand).toFixed(3)} s (here ${(placed + stand!).toFixed(3)}), falls ${(ride.fell - ride.stand).toFixed(2)} s after it (here ${fell === null ? 'not' : (fell - stand!).toFixed(2)}); at most ${(100 * most).toFixed(3)} cm away in ${n} ticks before the fall`);
  }
  void DEG;
}
if (/chainKeep\w*\.mjs$/.test(process.argv[1] ?? '')) run();
