/**
 * The owner's ordinary rides on the Canyon with its steep part and without it, on the same waves (`LINE.md`; the bench is `first-turn-new-waves/turn.ts` of `claude/stand-depth` 050c8d731, its surfer unchanged).
 * The wall never writes into the sea, so one running sea serves both: half of the surfers feel its water with the wall (`on`), half without it (`off`, as with the switch left out). They read the water and never push it.
 * Every place on the wall is worked out for itself (`steepCell` 0).
 *
 * Env: ADDRESS (a file with the game's own address), SWELL, SEED, PERIODS, STARTS ("today" = the game's own start, "@dx:dz" = that far from it, "x:z"), ARMS (the surfers of the first start; a list for each start, `/` between them, the last one for all that follow),
 * WAITS (the player's own later press: the button pressed so many s after the cue; a list for each start, `/` between them, the last one for all that follow; the first of a list belongs to the surfer who paddles in, the others are copies of them made at the cue; left out: pressed at the cue, and no row names it),
 * SIDES (`on`, `off`: which water the surfers ride; all of them if left out), STANCES (`regular`, `goofy`; the first if left out), GOOFY (the ways of those with the right foot forward; the same as the others' if left out),
 * RIDE (s after the stand; a list for each start, `/` between them, the last one for all that follow), LATER (s after the wall has come: then a copy of each `on` surfer who goes along the wave turns the stick toward the wave; none: no copies), LATERFOR (s those are watched), PLAIN=on (the switch left out of the address: `off` surfers only, to check them against), OUT, KEYS.
 * Rows: control; W (the walls, five a second); press and u (`UPCOLS`: the moment of the press, and then thirty a second until the stand or the fall, only of the one who paddled in; the others are copies of them until then); stand; p (thirty a second, `COLS`); up (a copy that turns up the wave); end; done.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../../../../src/physics/waveFrame';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../../../../src/wave/steepMap';
import { fork } from './fork';
import { COLS, LIMITS, PARTS, UPCOLS, look, lookUp, wallAt } from './look';

/**
 * `hands`: R2 held from 0.2 s after the stand, or L2 held from the stand with R2 on top, 1 s pressed and 0.3 s let go, from 0.2 s on. `at`: when the stick goes over along the wave, s after the stand. `up`: when it goes over toward the wave.
 * `nose`: the stick is full over from `at` on and is let go for good once the nose stands so many degrees off the beach; `loose`: R2 is let go in the same step. After that nothing is touched.
 */
interface Arm { hands: 'r2' | 'pump'; at?: number; up?: number; nose?: number; loose?: boolean }
const ARMS: Record<string, Arm> = {};
for (const hands of ['r2', 'pump'] as const) { ARMS[`${hands}-along`] = { hands, at: 0.5 }; ARMS[`${hands}-up1.5`] = { hands, at: 0.5, up: 1.5 }; ARMS[`${hands}-straight`] = { hands }; }
for (const at of [0.5, 1, 1.5, 2]) for (const nose of [25, 35, 47]) for (const loose of [false, true]) ARMS[`s${at.toFixed(1)}-n${nose}-${loose ? 'let' : 'held'}`] = { hands: 'r2', at, nose, loose };
/** How far round the nose is held along the wave, degrees off the beach; and where the stick is let go that turns it up the wave (180: straight at it). */
const AIM = 55, UP = 150;
const PRESS = 1, GAP = 0.3, PRESS_FROM = 0.2;

const E = process.env, WAITS = E.WAITS?.split('/').map((list) => list.split(',').map(Number)), OUT = E.OUT!, STEP = 1 / 60, DEG = 180 / Math.PI, way = -1;
const SWELL = (E.SWELL ?? 'big') as 'practice' | 'small' | 'medium' | 'big', SEED = Number(E.SEED ?? 1), PLAIN = E.PLAIN === 'on';
const RIDE = (E.RIDE ?? '20').split('/').map(Number), PERIODS = Number(E.PERIODS ?? 11), LATER = (E.LATER ?? '').split(',').filter(Boolean).map(Number), LATERFOR = Number(E.LATERFOR ?? 3);
const search = readFileSync(E.ADDRESS!, 'utf8').trim() + (PLAIN ? '' : '&canyonFace=steep&steepPace=half');
(globalThis as any).location = { search };
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, SEED, true), compute: 'cpu' };
if (!PLAIN && (config.canyonFace !== 'steep' || config.steepPace !== 'half')) throw new Error('the steep part is not on');
const opts: any = {}; for (const key of readFileSync(E.KEYS!, 'utf8').trim().split(',')) if (config[key] !== undefined) opts[key] = config[key];
const sim: any = new SurfZoneSimulation(config), s = sim.solver;
const waterOf = (physical: PhysicalSurfWater): SurfWater => ({
  sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z), addReaction: () => {},
  setSampleTime: (o: number) => physical.setSampleTime(o), breaksAt: (x, y, z, least) => physical.breaksAt(x, y, z, least),
});
const PHYSICAL: Record<string, PhysicalSurfWater> = {
  ...(PLAIN ? {} : { on: PhysicalSurfWater.forSimulation(sim, undefined, 1) }),
  off: PhysicalSurfWater.forSimulation(new Proxy(sim, { get: (o, key) => (key === 'steep' ? undefined : typeof o[key] === 'function' ? o[key].bind(o) : o[key]) }) as any, undefined, 1),
};
const SIDES = E.SIDES?.split(',') ?? Object.keys(PHYSICAL), STANCES = (E.STANCES ?? 'regular').split(','), WATER: Record<string, SurfWater> = Object.fromEntries(Object.keys(PHYSICAL).map((side) => [side, waterOf(PHYSICAL[side])]));
for (const side of SIDES) if (!PHYSICAL[side]) throw new Error(`no such water: ${side}`);
for (const stance of STANCES) if (stance !== 'regular' && stance !== 'goofy') throw new Error(`no such stance: ${stance}`);
if (!PLAIN && !(PHYSICAL.on as any).options.steep) throw new Error('no wall in the water');
if ((PHYSICAL.off as any).options.steep) throw new Error('a wall in the water without one');
const SHARED = new Set<unknown>([sim, config, opts, ...Object.values(PHYSICAL), ...Object.values(WATER)]);

const r = (v: number | undefined | null, n = 2) => (v === undefined || v === null || !Number.isFinite(v) ? null : Number(v.toFixed(n)));
const emit = (o: unknown) => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
const focus = sim.breakPoint(), game = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) };
const starts = (E.STARTS ?? 'today').split(',').map((one) => {
  if (one === 'today') return game;
  const [x, z] = one.replace('@', '').split(':').map(Number);
  return one.startsWith('@') ? { x: game.x + x, z: game.z + z } : { x, z };
});
const lists = (E.ARMS ?? 'r2-along,pump-along,r2-up1.5,pump-up1.5').split('/').map((list) => list.split(','));
const GOOFY = E.GOOFY?.split(',');
if (GOOFY && !STANCES.includes('goofy')) throw new Error('ways for the right foot forward, but nobody stands so');
for (const name of [...lists.flat(), ...(GOOFY ?? [])]) if (!ARMS[name]) throw new Error(`no such surfer: ${name}`);
writeFileSync(OUT, `${JSON.stringify({ kind: 'control', line: config.canyonLine, face: config.canyonFace ?? null, pace: config.steepPace ?? null, swell: SWELL, seed: SEED, hs: config.significantHeight, tp: config.peakPeriod, dx: s.dx, starts, arms: lists, later: LATER, game, from: r(s.time), search, options: Object.keys(opts).length, cols: COLS, upCols: UPCOLS, parts: PARTS, limits: LIMITS, aim: AIM, up: UP, ...(E.SIDES ? { sides: SIDES } : {}), ...(E.STANCES ? { stances: STANCES } : {}), ...(GOOFY ? { goofy: GOOFY } : {}), ...(WAITS ? { waits: WAITS } : {}) })}\n`);

interface Surfer { paddler: boolean; wait?: number; cueAt?: number; sensed?: WaveFrame; start: number; side: string; style: string; arm: Arm; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seen: boolean; popAt?: number; standAt?: number; fellAt?: number; arrival?: number; passedAt?: number; lostAt?: number; done: boolean; trimmed?: boolean; let?: boolean; wallAt?: number; copies: number[]; ticks: number; least: number; upFrom?: number; upTicks?: number; upDone?: boolean }
interface Trial { placed: number; wave: number; surfers: Surfer[]; rest: Map<Surfer, string[]>; later: Map<Surfer, number[]> }
/** How far behind a surfer along the wave the nearest white of this crest lies, m (within 10 m seaward and 8 m toward the beach of them, the crest taken as straight); none within 60 m: nothing. */
const col = (x: number) => Math.min(s.nx - 1, Math.max(0, Math.round((x - s.xCenters[0]) / s.dx)));
const whiteAt = (c: number, z: number) => { let w = 0; for (let row = s.rowBelow(z - 10); row <= s.rowBelow(z + 8); row += 1) w = Math.max(w, s.breakingStrength[row * s.nx + c]); return w; };
const gapOf = (x: number, z: number) => { for (let k = 0; k <= 60; k += 1) { const c = col(x) - way * k; if (c < 0 || c >= s.nx) return null; if (whiteAt(c, z) > 0.15) return k * s.dx; } return null; };
const active: Trial[] = [], vs = createWaterSample();
const tag = (q: Surfer, trial: Trial) => ({ wave: trial.wave, start: q.start, side: q.side, style: q.style, ...(q.wait === undefined ? {} : { wait: q.wait }) });
const place = (wave: number, i: number): Trial => {
  const list = lists[Math.min(i, lists.length - 1)], trial: Trial = { placed: s.time, wave, surfers: [], rest: new Map(), later: new Map() }, waits = WAITS?.[Math.min(i, WAITS.length - 1)];
  // Each stance paddles in by itself; the right foot forward (`goofy`) stands behind the name of the way as `@goofy`.
  for (const side of SIDES) for (const stance of STANCES) {
    const session = new RideSession({ ...opts, ...(stance === 'goofy' ? { stance } : {}) }), foot = stance === 'goofy' ? '@goofy' : '', names = foot && GOOFY ? GOOFY : list; session.place({ x: starts[i].x, z: starts[i].z, heading: 0, speed: 0, phase: 'prone' }, WATER[side]);
    const first: Surfer = { paddler: true, ...(waits ? { wait: waits[0] } : {}), start: i, side, style: names[0] + foot, arm: ARMS[names[0]], session, gauge: new WaveFrameGauge({ directionX: 0, directionZ: 1 }), sprinting: false, seen: false, done: false, copies: [], ticks: 0, least: Infinity };
    trial.surfers.push(first); trial.rest.set(first, names.slice(1)); if (waits && waits.length > 1) trial.later.set(first, waits.slice(1));
  }
  return trial;
};
const twin = (q: Surfer, change: Partial<Surfer>): Surfer => ({ ...q, paddler: false, session: fork(q.session, SHARED), gauge: fork(q.gauge, SHARED), copies: [], ...change });

let oops = false;
function step(q: Surfer, trial: Trial): void {
  // The first step after the pop-up was asked, before anything of it: the others of this wave, start and water are this surfer up to here.
  const rest = q.popAt === undefined ? undefined : trial.rest.get(q);
  if (rest) {
    trial.rest.delete(q);
    if (q.standAt !== undefined || q.ticks) throw new Error('copied too late');
    const foot = q.style.includes('@') ? q.style.slice(q.style.indexOf('@')) : '';
    for (const style of rest) trial.surfers.push(twin(q, { style: style + foot, arm: ARMS[style] }));
  }
  const water = WATER[q.side], t = s.time - trial.placed, { session, arm } = q, board = session.board, p = board.centerOfMass;
  const f = q.sensed ?? q.gauge.update(water, p, board.velocity, STEP, 55); q.sensed = undefined; // a copy made in this step has been told the wave in it already
  if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) q.seen = true;
  const closing = f.crestSpeed - f.speedShoreward, toCrest = q.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
  const prone = session.phase === 'prone';
  if (q.arrival === undefined && q.seen && f.valid && f.aheadOfCrest <= 0.5 && f.crestSpeed > 2) q.arrival = t;
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(f));
  const cue = prone && playerCue(today, today && config.cueLater === 'on' ? speedThroughWater(board, water, vs) : 0, config.cueLater === 'on');
  let pop = false;
  if (prone && q.popAt === undefined && q.seen) {
    if (toCrest <= 2) q.sprinting = true;
    if (cue && q.cueAt === undefined) {
      q.cueAt = t;
      // The later presses: up to here they are this surfer. Each paddles on by itself, presses at its own time and has its own ways after that.
      const later = trial.later.get(q); trial.later.delete(q);
      for (const wait of later ?? []) { const c = twin(q, { wait, paddler: true, sensed: f }); trial.surfers.push(c); trial.rest.set(c, trial.rest.get(q)!); }
    }
  }
  if (prone && q.popAt === undefined && q.cueAt !== undefined && t >= q.cueAt + (q.wait ?? 0) - 1e-6) pop = true;
  if (pop) q.popAt = t;
  const standing = session.phase === 'standing', since = q.standAt === undefined ? -1 : t - q.standAt;
  const o = board.orientation, nose = Math.atan2(2 * (o.x * o.z + o.w * o.y), 1 - 2 * (o.x ** 2 + o.y ** 2)) * DEG, out = way * nose;
  const input: any = { paddle: prone && !pop && q.popAt === undefined, sprint: prone && q.sprinting && !pop, popUp: pop, steer: 0 };
  if (standing) {
    if (arm.nose !== undefined && since >= arm.at! && out >= arm.nose) q.let = true;
    if (arm.hands === 'r2') { if (since >= PRESS_FROM && !(arm.loose && q.let)) input.compress = 1; }
    else { input.crouch = 1; if (since >= PRESS_FROM && (since - PRESS_FROM) % (PRESS + GAP) < PRESS) input.compress = 1; }
    if (!q.trimmed) { if (speedThroughWater(board, water, vs) >= 4.4) q.trimmed = true; else input.trim = 1; }
    if (arm.nose !== undefined) { if (since >= arm.at!) input.steer = q.let ? 0 : way; }
    else if (arm.up !== undefined && since >= arm.up) {
      // Toward the wave: the stick held over until the nose points up it, then let go. (`out` jumps from 180 to -180 when the nose passes straight at the wave.)
      if (q.upFrom === undefined) q.upFrom = since;
      if (out > UP || out < -90) q.let = true;
      input.steer = q.let ? 0 : way;
    } else if (arm.at !== undefined && since >= arm.at) input.steer = out < AIM - 8 ? way : out > AIM + 12 ? -way : 0; // along it: over until the nose is `AIM` off the beach, back a little when it runs past
  }
  // The way up. Should the log itself ever fail, the ride goes on without it.
  const up = (kind: 'press' | 'u') => { try { emit({ kind, ...tag(q, trial), ...(kind === 'press' ? { at: r(s.time), t: r(t) } : {}), p: lookUp(session, water, t - q.popAt! + (kind === 'u' ? STEP : 0), f, input, wallAt(sim.steep, p.x, p.z), gapOf(p.x, p.z)) }); } catch (e) { if (!oops) emit({ kind: 'oops', why: String(e) }); oops = true; } };
  if (pop && q.paddler) up('press');
  session.step(STEP, water, input);
  if (q.paddler && q.popAt !== undefined && q.standAt === undefined && !q.upDone) { q.upDone = session.phase === 'standing' || !session.rider.attached; if (q.upDone || (q.upTicks = (q.upTicks ?? 0) + 1) % 2 === 0) up('u'); }
  if (session.phase === 'standing' && q.standAt === undefined) { q.standAt = t; emit({ kind: 'stand', ...tag(q, trial), at: r(s.time), t: r(t), x: r(p.x, 1), z: r(p.z, 1) }); }
  if (q.standAt !== undefined && session.rider.attached) {
    const tS = t - q.standAt;
    if (q.lostAt === undefined && f.valid && f.aheadOfCrest < -2) q.lostAt = tS;
    const reserve = (session.rider as any).balanceReserve; if (Number.isFinite(reserve)) q.least = Math.min(q.least, reserve);
    if (q.ticks % 2 === 0) emit({ kind: 'p', ...tag(q, trial), p: look(session, water, tS, f, input, wallAt(sim.steep, p.x, p.z), gapOf(p.x, p.z)) });
    q.ticks += 1;
    // The wall has come to where a surfer goes along the wave: from here on copies of them turn up it, one now and one at each of `LATER`.
    if (LATER.length && q.side === 'on' && arm.at !== undefined && arm.nose === undefined && arm.up === undefined && q.upFrom === undefined) {
      const wall = wallAt(sim.steep, p.x, p.z);
      if (q.wallAt === undefined && wall && wall.share > 0.5 && wall.toCrest > 0 && wall.toCrest < 12) q.wallAt = tS;
      for (const wait of LATER) if (q.wallAt !== undefined && !q.copies.includes(wait) && tS >= q.wallAt + wait && q.lostAt === undefined) {
        q.copies.push(wait);
        const style = `${arm.hands}-wall+${wait}`;
        trial.surfers.push(twin(q, { style, arm: { hands: arm.hands, at: arm.at, up: tS }, upFrom: undefined, let: undefined }));
        emit({ kind: 'up', ...tag(q, trial), as: style, tS: r(tS, 3), at: r(s.time) });
      }
    }
  }
  if (!session.rider.attached && q.fellAt === undefined) { q.fellAt = t; q.done = true; }
  if (q.passedAt === undefined && q.arrival !== undefined && f.valid && f.aheadOfCrest < -1.5 && session.phase !== 'standing') q.passedAt = t;
  if (q.standAt !== undefined && t - q.standAt >= RIDE[Math.min(q.start, RIDE.length - 1)]) q.done = true;
  if (q.upFrom !== undefined && t - q.standAt! >= Math.max(q.upFrom + LATERFOR, q.style.includes('wall') ? 0 : 10.1)) q.done = true;
  if (q.lostAt !== undefined && t - q.standAt! > q.lostAt + 2) q.done = true;
  if (q.passedAt !== undefined && t > q.passedAt + 1) q.done = true;
  if (q.popAt === undefined && t > 24) q.done = true;
  if (q.popAt !== undefined && q.standAt === undefined && session.phase === 'prone' && t > q.popAt + 3) q.done = true;
  if (q.done) emit({ kind: 'end', ...tag(q, trial), placed: r(trial.placed), ...(q.wait === undefined ? {} : { cue: r(q.cueAt) }), pop: r(q.popAt), stand: r(q.standAt), up: r(q.standAt === undefined ? undefined : (q.fellAt ?? t) - q.standAt), fell: r(q.fellAt === undefined || q.standAt === undefined ? undefined : q.fellAt - q.standAt), cause: session.separation ?? null, test: q.fellAt === undefined ? null : (session.rider as any).fallTest ?? null, lost: r(q.lostAt), least: r(q.least), crest: r(q.arrival), refusal: (session.rider as any).popUpReport?.refusal ?? null });
}

/** The walls that stand now: which wave, where its white's end is, how fast that runs, the shape's share and height 0, 4 and 8 m ahead of it, and where its foot and crest are there. */
function walls(): unknown[] {
  const lanes = sim.steep.lanes, out: unknown[] = [], all = sim.steep.read();
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    const head = slot * STEEP_SLOT_FLOATS; if (!(lanes[head + 1] > 0)) continue;
    const front = lanes[head + 4], to = lanes[head + 5], one = all.find((w: any) => w.slot === slot);
    out.push({ id: lanes[head + 6], front: r(front, 1), pace: r(one?.speed), at: [0, 4, 8, 12].map((d) => { const w = wallAt(sim.steep, front + d * to, null, slot); return w ? [r(w.share), r(w.height), r(w.crestZ, 1), r(w.footZ, 1)] : null; }) });
  }
  return out;
}

// A wave: a crest of 0.3 Hs or more, 36 m seaward of a start.
const span = Math.round((0.5 * config.peakPeriod) / STEP), history = starts.map(() => [] as number[]), last = starts.map(() => -1e9), count = starts.map(() => 0);
const end = s.time + PERIODS * config.peakPeriod, wallClock = Date.now(); let ticks = 0, ridden = 0;
while (s.time < end || active.length) {
  sim.step(STEP); const t = s.time; ticks += 1;
  if (t < end) starts.forEach((at, i) => {
    const h = history[i]; h.push(WATER.off.surfaceAt(at.x, at.z - 36)); if (h.length > span) h.shift(); const n = h.length;
    if (n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - last[i] > 0.4 * config.peakPeriod) { last[i] = t; active.push(place(count[i] += 1, i)); }
  });
  if (!PLAIN && ticks % 12 === 0 && sim.steep.live) emit({ kind: 'W', t: r(t), walls: walls() });
  // The game steps its surfer inside this cache too (`SurfZoneRunner`): each node's height is found once. One scope a water serves all its surfers, since nobody pushes the water.
  for (const side of SIDES) PHYSICAL[side].withSurfaceNodeCache(() => { for (const trial of active) for (let k = 0; k < trial.surfers.length; k += 1) { const q = trial.surfers[k]; if (!q.done && q.side === side) { step(q, trial); ridden += 1; } } });
  for (let k = active.length - 1; k >= 0; k -= 1) if (active[k].surfers.every((q) => q.done)) active.splice(k, 1);
}
emit({ kind: 'done', seconds: Math.round((Date.now() - wallClock) / 1000), sea: r(s.time), ridden, waves: count });
