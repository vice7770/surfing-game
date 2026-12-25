/**
 * The button for the pop-up pressed some time after the cue, from the game's own start on the Canyon (`REGISTRATION.md`). The bench is `steep-rides/rides.ts` of `claude/steep-rides` without its steep wall; the surfer is that of `first-turn-new-waves/turn.ts` (`claude/stand-depth`), unchanged.
 * One surfer paddles in. In the step in which the cue lights, copies of them are made, one for each later press: each paddles on and presses at its own time. One step after a press the other hands are copied from the surfer who pressed. They read the water and never push it, so nobody changes anybody else's ride.
 *
 * Env: ADDRESS (a file with the game's own address), KEYS (a file with the switches the game hands to its surfer), SWELL, SEED, PERIODS, STARTS ("today" = the game's own start, "@dx:dz" = that far from it), HANDS (what is done after the stand, `ALL`), WAITS (s from the cue to the press; the first belongs to the one who paddles in), RIDE (s after the stand), ONLY (only these waves of each start), OUT.
 * Rows: control; press (`UPCOLS`, the moment of a press, `lit`: whether the cue still stands then) and u (`UPCOLS`, thirty a second from there to the stand or the fall), only of those who pressed themselves, since the others are copies of them until then; stand; p (`COLS`; twenty a second for the first 6 s at the first start, else two a second); end; done.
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
import { fork } from './fork';
import { COLS, LIMITS, PARTS, UPCOLS, look, lookUp, type Front } from './look';

/**
 * `hold`: R2 from 0.2 s after the stand on; L2 from the stand on; or L2 from the stand with R2 on top from 0.3 to 1.2 s and then 1 s of every 1.3 from 1.5 s on (the owner's pump). `at`: when the stick goes over along the wave, s after the stand, until the nose is about 55 degrees off the beach.
 * `nose`: the stick is full over from `at` on instead, and stick and stance are let go for good once the nose stands so many degrees off the beach.
 * The first four are `r2-1`, `p3i-1`, `l2-0.5` and `none-1` of the surfer track's own bench, step for step.
 */
interface Hands { hold?: 'r2' | 'l2' | 'pump'; at: number; nose?: number }
const ALL: Record<string, Hands> = { 'r2-1': { hold: 'r2', at: 1 }, 'p3i-1': { hold: 'pump', at: 1 }, 'l2-0.5': { hold: 'l2', at: 0.5 }, 'none-1': { at: 1 }, 's1.5-n25-let': { hold: 'r2', at: 1.5, nose: 25 } };
const AIM = 55, ROUND = 45;

const E = process.env, OUT = E.OUT!, STEP = 1 / 60, DEG = 180 / Math.PI, way = -1;
const SWELL = (E.SWELL ?? 'medium') as 'practice' | 'small' | 'medium' | 'big', SEED = Number(E.SEED ?? 1), PERIODS = Number(E.PERIODS ?? 11), RIDE = Number(E.RIDE ?? 10), ONLY = E.ONLY?.split(',').map(Number);
const HANDS = (E.HANDS ?? Object.keys(ALL).join(',')).split(','), WAITS = (E.WAITS ?? '0,0.3,0.6,0.9').split(',').map(Number);
for (const name of HANDS) if (!ALL[name]) throw new Error(`no such hands: ${name}`);
const search = readFileSync(E.ADDRESS!, 'utf8').trim();
(globalThis as any).location = { search };
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, SEED, true), compute: 'cpu' };
const opts: any = {}; for (const key of readFileSync(E.KEYS!, 'utf8').trim().split(',')) if (config[key] !== undefined) opts[key] = config[key];
const sim: any = new SurfZoneSimulation(config), s = sim.solver;
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const water: SurfWater = { sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => physical.setSampleTime(o) };
const SHARED = new Set<unknown>([sim, config, opts, physical, water]);

const r = (v: number | undefined | null, n = 2) => (v === undefined || v === null || !Number.isFinite(v) ? null : Number(v.toFixed(n)));
const emit = (o: unknown) => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
const focus = sim.breakPoint(), game = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) };
const starts = (E.STARTS ?? 'today').split(',').map((one) => { if (one === 'today') return game; const [x, z] = one.replace('@', '').split(':').map(Number); return one.startsWith('@') ? { x: game.x + x, z: game.z + z } : { x, z }; });
writeFileSync(OUT, `${JSON.stringify({ kind: 'control', line: config.canyonLine, swell: SWELL, seed: SEED, hs: config.significantHeight, tp: config.peakPeriod, periods: PERIODS, dx: s.dx, starts, game, hands: HANDS, waits: WAITS, ride: RIDE, from: r(s.time), search, switches: search.split('&').length, options: Object.keys(opts), cols: COLS, upCols: UPCOLS, parts: PARTS, limits: LIMITS, aim: AIM, round: ROUND })}\n`);

const col = (x: number) => Math.min(s.nx - 1, Math.max(0, Math.round((x - s.xCenters[0]) / s.dx)));
const whiteAt = (c: number, z: number) => { let w = 0; for (let row = s.rowBelow(z - 10); row <= s.rowBelow(z + 8); row += 1) w = Math.max(w, s.breakingStrength[row * s.nx + c]); return w; };
/** How far behind a surfer along the wave the nearest white of this crest lies, m (within 10 m seaward and 8 m toward the beach of them, the crest taken as straight); none within 60 m: nothing. */
const gapOf = (x: number, z: number) => { for (let k = 0; k <= 60; k += 1) { const c = col(x) - way * k; if (c < 0 || c >= s.nx) return null; if (whiteAt(c, z) > 0.15) return k * s.dx; } return null; };
/** The front of the surfer's own wave where they are, off the solver's own surface: the crest is the highest water within 8 m of where the gauge has it. */
function frontOf(x: number, z: number, f: Pick<WaveFrame, 'valid' | 'aheadOfCrest'>): Front | undefined {
  if (!f.valid) return undefined;
  const c = col(x), eta = (row: number) => s.h[row * s.nx + c] + s.bed[row * s.nx + c];
  let crest = s.rowBelow(z - f.aheadOfCrest - 8), top = -Infinity;
  for (let row = crest; row <= s.rowBelow(z - f.aheadOfCrest + 8); row += 1) { const e = eta(row); if (e > top) { top = e; crest = row; } }
  let steep = 0, at = 0, low = Infinity;
  for (let k = 0; k < Math.round(20 / s.dx) && crest + k + 1 < s.nz; k += 1) { const fall = (eta(crest + k) - eta(crest + k + 1)) / s.dx; if (k * s.dx < 15 && fall > steep) { steep = fall; at = (k + 0.5) * s.dx; } low = Math.min(low, eta(crest + k)); }
  return { steep: Math.atan(steep) * DEG, at, height: top - low, high: (water.surfaceAt(x, z) - low) / (top - low) };
}

interface Surfer {
  start: number; wait: number; style: string; hands: Hands; session: RideSession; gauge: WaveFrameGauge;
  /** They pressed the button themselves; the others are copies of one who did. */ presser: boolean;
  /** A copy made in this step, which has been told the wave in it already. */ sensed?: WaveFrame;
  sprinting: boolean; seen: boolean; cueAt?: number; popAt?: number; standAt?: number; fellAt?: number; arrival?: number; passedAt?: number; lostAt?: number; done: boolean;
  trimmed?: boolean; let?: boolean; from?: number; turnedAt?: number; ticks: number; least: number; upTicks: number; upDone?: boolean;
}
/** `later`: the presses still to be copied off the one who paddles in; `rest`: whose hands are still to be copied. */
interface Trial { placed: number; wave: number; surfers: Surfer[]; later: boolean; rest: Set<Surfer> }
const active: Trial[] = [], vs = createWaterSample();
const tag = (q: Surfer, trial: Trial) => ({ wave: trial.wave, start: q.start, wait: q.wait, style: q.style });
const place = (wave: number, i: number): Trial => {
  const session = new RideSession({ ...opts }); session.place({ x: starts[i].x, z: starts[i].z, heading: 0, speed: 0, phase: 'prone' }, water);
  const first: Surfer = { start: i, wait: WAITS[0], style: HANDS[0], hands: ALL[HANDS[0]], session, gauge: new WaveFrameGauge({ directionX: 0, directionZ: 1 }), presser: true, sprinting: false, seen: false, done: false, ticks: 0, upTicks: 0, least: Infinity };
  return { placed: s.time, wave, surfers: [first], later: true, rest: new Set([first]) };
};
const twin = (q: Surfer, change: Partial<Surfer>): Surfer => ({ ...q, session: fork(q.session, SHARED), gauge: fork(q.gauge, SHARED), ...change });

let oops = false;
function step(q: Surfer, trial: Trial): void {
  // The first step after the pop-up was asked, before anything of it: the other hands are this surfer up to here. They are stepped in this same round of the loop.
  if (q.popAt !== undefined && trial.rest.delete(q)) {
    if (q.standAt !== undefined || q.ticks) throw new Error('copied too late');
    for (const style of HANDS.slice(1)) trial.surfers.push(twin(q, { style, hands: ALL[style], presser: false }));
  }
  const t = s.time - trial.placed, { session, hands } = q, board = session.board, p = board.centerOfMass;
  const f = q.sensed ?? q.gauge.update(water, p, board.velocity, STEP, 55); q.sensed = undefined;
  if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) q.seen = true;
  const closing = f.crestSpeed - f.speedShoreward, toCrest = q.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
  const prone = session.phase === 'prone';
  if (q.arrival === undefined && q.seen && f.valid && f.aheadOfCrest <= 0.5 && f.crestSpeed > 2) q.arrival = t;
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(f));
  const cue = prone && playerCue(today, today && config.cueLater === 'on' ? speedThroughWater(board, water, vs) : 0, config.cueLater === 'on');
  if (prone && q.popAt === undefined && q.seen) {
    if (toCrest <= 2) q.sprinting = true;
    if (cue && q.cueAt === undefined) {
      q.cueAt = t;
      // The later presses: up to here they are this surfer. Each paddles on by itself, presses at its own time and has its own hands after that.
      if (trial.later) for (const wait of WAITS.slice(1)) { const c = twin(q, { wait, sensed: f }); trial.surfers.push(c); trial.rest.add(c); }
      trial.later = false;
    }
  }
  const pop = prone && q.popAt === undefined && q.cueAt !== undefined && t >= q.cueAt + q.wait - 1e-6;
  if (pop) q.popAt = t;
  const standing = session.phase === 'standing', since = q.standAt === undefined ? -1 : t - q.standAt;
  const o = board.orientation, out = way * Math.atan2(2 * (o.x * o.z + o.w * o.y), 1 - 2 * (o.x ** 2 + o.y ** 2)) * DEG; // how far the nose points along the wave, toward the way it breaks
  const input: any = { paddle: prone && !pop && q.popAt === undefined, sprint: prone && q.sprinting && !pop, popUp: pop, steer: 0 };
  if (standing) {
    if (hands.nose !== undefined && since >= hands.at && out >= hands.nose) q.let = true;
    if (hands.hold === 'r2') { if (since >= 0.2 && !q.let) input.compress = 1; }
    else if (hands.hold) { input.crouch = 1; if (hands.hold === 'pump' && ((since >= 0.3 && since < 1.2) || (since >= 1.5 && (since - 1.5) % 1.3 < 1))) input.compress = 1; }
    if (!q.trimmed) { if (speedThroughWater(board, water, vs) >= 4.4) q.trimmed = true; else input.trim = 1; }
    if (since >= hands.at) {
      if (q.from === undefined) q.from = out;
      input.steer = hands.nose !== undefined ? (q.let ? 0 : way) : out < AIM - 8 ? way : out > AIM + 12 ? -way : 0; // along the wave: over until the nose is `AIM` off the beach, back a little when it runs past
    }
  }
  // The way up. Should the log itself ever fail, the ride goes on without it.
  const up = (kind: 'press' | 'u') => { try { emit({ kind, ...tag(q, trial), ...(kind === 'press' ? { at: r(s.time), t: r(t), cue: r(q.cueAt), lit: cue } : {}), p: lookUp(session, water, t - q.popAt! + (kind === 'u' ? STEP : 0), f, input, frontOf(p.x, p.z, f), gapOf(p.x, p.z)) }); } catch (e) { if (!oops) emit({ kind: 'oops', why: String(e) }); oops = true; } };
  if (pop) up('press');
  session.step(STEP, water, input);
  if (q.presser && q.popAt !== undefined && q.standAt === undefined && !q.upDone) { q.upDone = session.phase === 'standing' || !session.rider.attached; if (q.upDone || (q.upTicks += 1) % 2 === 0) up('u'); }
  if (session.phase === 'standing' && q.standAt === undefined) { q.standAt = t; emit({ kind: 'stand', ...tag(q, trial), at: r(s.time), t: r(t), x: r(p.x, 1), z: r(p.z, 1) }); }
  if (q.standAt !== undefined && session.rider.attached) {
    const tS = t - q.standAt;
    if (q.lostAt === undefined && f.valid && f.aheadOfCrest < -2) q.lostAt = tS;
    if (q.turnedAt === undefined && q.from !== undefined && ((out - q.from + 540) % 360) - 180 >= ROUND) q.turnedAt = tS;
    const reserve = (session.rider as any).balanceReserve; if (Number.isFinite(reserve)) q.least = Math.min(q.least, reserve);
    if (q.ticks % (q.start === 0 && q.ticks <= 360 ? 3 : 30) === 0) emit({ kind: 'p', ...tag(q, trial), p: look(session, water, tS, f, input, frontOf(p.x, p.z, f), gapOf(p.x, p.z)) });
    q.ticks += 1;
  }
  if (!session.rider.attached && q.fellAt === undefined) { q.fellAt = t; q.done = true; }
  if (q.passedAt === undefined && q.arrival !== undefined && f.valid && f.aheadOfCrest < -1.5 && session.phase !== 'standing') q.passedAt = t;
  if (q.standAt !== undefined && t - q.standAt >= RIDE) q.done = true;
  if (q.lostAt !== undefined && t - q.standAt! > q.lostAt + 2) q.done = true;
  if (q.passedAt !== undefined && t > q.passedAt + 1) q.done = true;
  if (q.popAt === undefined && t > 24) q.done = true;
  if (q.popAt !== undefined && q.standAt === undefined && session.phase === 'prone' && t > q.popAt + 3) q.done = true;
  if (q.done) emit({ kind: 'end', ...tag(q, trial), placed: r(trial.placed), cue: r(q.cueAt), pop: r(q.popAt), stand: r(q.standAt), up: r(q.standAt === undefined ? undefined : (q.fellAt ?? t) - q.standAt), off: r(q.fellAt), fell: r(q.fellAt === undefined || q.standAt === undefined ? undefined : q.fellAt - q.standAt), cause: session.separation ?? null, test: q.fellAt === undefined ? null : (session.rider as any).fallTest ?? null, lost: r(q.lostAt), from: r(q.from, 1), turned: r(q.turnedAt), least: r(q.least), crest: r(q.arrival), refusal: (session.rider as any).popUpReport?.refusal ?? null });
}

// A wave: a crest of 0.3 Hs or more, 36 m seaward of a start.
const span = Math.round((0.5 * config.peakPeriod) / STEP), history = starts.map(() => [] as number[]), last = starts.map(() => -1e9), count = starts.map(() => 0);
const end = s.time + PERIODS * config.peakPeriod, wallClock = Date.now(); let steps = 0, ridden = 0;
while (s.time < end || active.length) {
  sim.step(STEP); const t = s.time; steps += 1;
  if (t < end) starts.forEach((at, i) => {
    const h = history[i]; h.push(water.surfaceAt(at.x, at.z - 36)); if (h.length > span) h.shift(); const n = h.length;
    if (n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - last[i] > 0.4 * config.peakPeriod) { last[i] = t; count[i] += 1; if (!ONLY || ONLY.includes(count[i])) active.push(place(count[i], i)); }
  });
  // The game steps its surfer inside this cache too (`SurfZoneRunner`): each node's height is found once. One scope serves all surfers, since nobody pushes the water.
  physical.withSurfaceNodeCache(() => { for (const trial of active) for (let k = 0; k < trial.surfers.length; k += 1) { const q = trial.surfers[k]; if (!q.done) { step(q, trial); ridden += 1; } } });
  for (let k = active.length - 1; k >= 0; k -= 1) if (active[k].surfers.every((q) => q.done)) active.splice(k, 1);
}
emit({ kind: 'done', seconds: Math.round((Date.now() - wallClock) / 1000), steps, sea: r(s.time), ridden, waves: count });
