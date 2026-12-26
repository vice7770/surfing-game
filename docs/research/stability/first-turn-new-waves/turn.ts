/**
 * The first turn on the new waves. The wave builder's test (`docs/research/canyon-straight-2026-12-23/probe/catch.ts`, claude/canyon-straight 071691d95) with its surfer unchanged,
 * and three things more: other surfers on the same waves (`ARMS`), two more places to start 6 m to each side, and what the feet, the board and the water do, twenty times a second.
 * The surfers read the water and never push it, so one sea serves them all and nobody changes anybody else's ride.
 *
 * Env: ADDRESS (a file with the game's own address; it says which map), SWELL, SEED, PERIODS, STARTS ("today" = the game's own start, "@dx:dz" = that far from it, "x:z"), ARMS (the surfers at the first start), SIDE (those at the others; a list for each start, `/` between them, the last one for all that follow), RIDE (s), CAP (s, for the
 * arms that aren't `along` or `straight`), OUT, KEYS.
 * Rows: control, stand, f (ten a second, the wave builder's own, `along` and `straight` only), end; and new here: p (twenty a second for the first 4.5 s, `COLS`), w (the wave's wall, five a second, `WALL`),
 * last (sixty a second, the last 0.8 s before a fall, `COLS`).
 */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../../../../src/wave/SurfZoneSimulation';
import { fork } from './fork';
import { COLS, LIMITS, look } from './look';
import { drive, driveStick, type Drive } from './drives';
import { openBase, wayOut } from './wayout';
import { BOOK_COLS, book, open as openBooks, row as bookRow, type Books } from './books';

/** `at`: when the stick goes over, s after the stand (none: straight). `aim`: how far round, degrees off the beach. `hold`: the stance, `from` when, s after the stand (0.2 if not said). `sole`: half the sole's width, m.
 * `told`: `?standDepth=told`. `pump`: the owner's, on top of L2 from the stand: R2 from then to 1.2 s, then 1 s of every 1.3 from 1.5 on (order 11's `pump3i`); `ease`: each press and release over 0.2 s (`pump3r`). `path`: `?standRise=path` (order 15). `letGo`: stick and stance are let go together as the nose first comes to where
 * the stick goes to the middle, and held again that long after it, s. `until`: the stance is let go for good that long after the stand, s. `then`: another trigger, held from `thenFrom` on, whatever the first does. `over`: in place of `aim`: the stick all the way over toward the wave for that long, s, then in the middle. `turn`: with `over`, to this side whatever the wave does. `options`: the surfer's settings. `own`: this surfer paddles in alone; all others of a wave and a start are copied one step after the pop-up from the first of the list, who paddled in for them (`fork`).
 * The pump's timing (REGISTRATION.md of `pump-timing`, `claude/one-rise`): `gap`: the pump's R2 is let go for the first time then, s after the stand (1.2 if not said), stays off for `off`, is pressed for `on` and so on.
 * Order 22 (REGISTRATION.md of `pump-after`, `claude/one-rise`): `after`: R2 is pumped, 1 s of every 1.3, only from the end of the first turn on: `round` = from the first moment the stick goes back to the middle, `upright` = from the first moment after that with the body within 15 deg of upright.
 * Order 22's search (REGISTRATION.md of `best-hand`, `claude/one-rise`): `plan`: the whole hand as letters, one each 0.4 s from the stand on (`LETTERS`: stick over, centred or back, with L2, with both, with R2); the last one holds on, and `.` leaves its 0.4 s to the hand the arm has besides. `drive`: one of December's two surfers who steer by the wave (`drives.ts`) has the stick. `refork`: the surfer is put aside for a copy of themself every 0.4 s, and has to ride as if they weren't.
 * `search`: at the stand the surfer becomes one copy a letter, and every 0.4 s the best of all copies go on in the same way (`level`, `choose`); today's hands and December's surfers ride beside it and are in the pool too. It needs `BASE` (the stored moments, `base-small.mjs`); `KEEP`: how many go on (12), `LAST`: for how long (10 s), `TURN_BY`: by when the nose must have been 45 deg round (3.2 s), `ALL9=1`: L2 with R2 is ridden after the first 0.4 s too. It writes `level` (who went on), `ended` (every copy that turned and went down, or was up at the end: letters, time, how, when 45 deg round, metres along, last nose, the hand it started from) and `best` (up to twelve of the longest, whole). To ride a found one again: `MORE={"x":{"like":<the hand it started from>,"plan":<its letters>}}`.
 * Order 18: `till`: the stick stays all the way over toward the wave until the wave is back (`BACK`), and only then goes on as `aim` says, which throws it all the way back while the nose is past `aim` + 12. `fore`: the weight all the way forward from the first letting go until the wave is back. */
interface Arm { at?: number; aim?: number; over?: number; hold?: 'compress' | 'crouch'; from?: number; until?: number; then?: 'compress' | 'crouch'; thenFrom?: number; turn?: 1 | -1; sole?: number; told?: boolean; path?: boolean; pump?: number; ease?: boolean; gap?: number; off?: number; on?: number; letGo?: number; trim?: number; till?: boolean; fore?: boolean; low?: number; near?: number; after?: 'round' | 'upright'; plan?: string; drive?: string; refork?: boolean; options?: Record<string, unknown>; own?: boolean; dry?: boolean }
const ARMS: Record<string, Arm> = {
  along: { at: 1, aim: 55, hold: 'compress' },
  straight: { hold: 'compress' },
  late: { at: 1.4, aim: 55, hold: 'compress' },
  less: { at: 1, aim: 30, hold: 'compress' },
  sole: { at: 1, aim: 55, hold: 'compress', sole: 0.15 },
  crouch: { at: 1, aim: 55, hold: 'crouch' },
  crouchstraight: { hold: 'crouch' },
  tall: { at: 1, aim: 55 },
  tallstraight: {},
  pace: { at: 1, aim: 55, hold: 'crouch', options: { legPace: 'crouch' } },
  // 24 December, seas 7 to 9 (`LINE.md`): stick and R2 let go together, as the owner does (`comeUp=quick` acts then), R2 held again 0.6 s later or not at all; and the owner's pump.
  quick: { at: 1, aim: 55, hold: 'compress', letGo: 0.6 },
  quickfree: { at: 1, aim: 55, hold: 'compress', letGo: 99 },
  pump: { at: 1, aim: 55, hold: 'crouch', from: 0, pump: 0.3 },
  pumpstraight: { hold: 'crouch', from: 0, pump: 0.3 },
  // `straight` once more, paddled in alone: it has to ride exactly as the copy does.
  check: { hold: 'compress', own: true },
};
// The height the balance is told (`LINE.md`, the part of 24 December, 01:24 UTC): nothing held, R2 from 0.2 s and L2 held already at the stand; the stick at 0.2, 0.5 and 1 s and never; today and told.
// `r2-1`, `r2-straight`, `none-1` and `none-straight` are `along`, `straight`, `tall` and `tallstraight` under another name.
for (const [name, hold, from] of [['none', undefined, 0], ['r2', 'compress', 0.2], ['l2', 'crouch', 0]] as const) for (const at of [0.2, 0.5, 1, undefined]) {
  const arm: Arm = { ...(at === undefined ? {} : { at, aim: 55 }), ...(hold ? { hold, from } : {}) }, key = `${name}-${at ?? 'straight'}`;
  ARMS[key] = arm; ARMS[`${key}+told`] = { ...arm, told: true }; ARMS[`${key}+path`] = { ...arm, path: true };
}
// Order 15's pump, order 11's twelve rows: L2 at the stand, R2 on top from 0.2, 0.3 or 0.6 s, at once (`i`) or over 0.2 s (`r`), the stick at 0.2 or 1 s; today and with the rise as one path.
for (const pump of [0.2, 0.3, 0.6]) for (const how of ['i', 'r'] as const) for (const at of [0.2, 1]) {
  const arm: Arm = { at, aim: 55, hold: 'crouch', from: 0, pump, ease: how === 'r' }, key = `p${pump * 10}${how}-${at}`;
  ARMS[key] = arm; ARMS[`${key}+path`] = { ...arm, path: true };
}
// Order 15's turn held on toward the wave (REGISTRATION.md of `one-rise`, 17:07 UTC): the stick all the way over for 2 s.
for (const [name, more, ats] of [['r2', { hold: 'compress', from: 0.2 }, [0.2, 0.5, 1]], ['l2', { hold: 'crouch', from: 0 }, [0.2, 0.5, 1]], ['p3i', { hold: 'crouch', from: 0, pump: 0.3 }, [0.2, 1]], ['p3r', { hold: 'crouch', from: 0, pump: 0.3, ease: true }, [0.2, 1]]] as const) for (const at of ats) {
  const arm: Arm = { at, over: 2, ...more }, key = `${name}-${at}t`;
  ARMS[key] = arm; ARMS[`${key}+path`] = { ...arm, path: true };
}
// The edges of order 15's second form (REGISTRATION.md of `one-rise`, 24 December): L2 only tapped at the stand (`tap2`: let go after 0.2 s, `tap4`: after 0.4 s), with nothing else held or with R2 from 0.3 s on (`c`); and L2 pressed in the middle, on top of R2 held from 0.2 s (`mid3`: from 0.3 s, `mid6`: from 0.6 s).
for (const [name, more] of [
  ['tap2', { hold: 'crouch', from: 0, until: 0.2 }], ['tap4', { hold: 'crouch', from: 0, until: 0.4 }],
  ['tap2c', { hold: 'crouch', from: 0, until: 0.2, then: 'compress', thenFrom: 0.3 }], ['tap4c', { hold: 'crouch', from: 0, until: 0.4, then: 'compress', thenFrom: 0.3 }],
  ['mid3', { hold: 'compress', from: 0.2, then: 'crouch', thenFrom: 0.3 }], ['mid6', { hold: 'compress', from: 0.2, then: 'crouch', thenFrom: 0.6 }],
] as const) for (const at of [0.2, 1]) {
  const arm: Arm = { at, aim: 55, ...more }, key = `${name}-${at}`;
  ARMS[key] = arm; ARMS[`${key}+path`] = { ...arm, path: true };
}
// L2 pressed in the rise and not at the stand: from 0.2 s (`l2b`) or 0.4 s on (`l2c`); and the stability report's Crouch rides: L2 from 0.2 s on, the stick to one side from 1 to 2 s (`rep-left`, `rep-right`).
for (const [name, from] of [['l2b', 0.2], ['l2c', 0.4]] as const) for (const at of [0.5, 1]) {
  const arm: Arm = { at, aim: 55, hold: 'crouch', from }, key = `${name}-${at}`;
  ARMS[key] = arm; ARMS[`${key}+path`] = { ...arm, path: true };
}
for (const [key, turn] of [['rep-left', 1], ['rep-right', -1]] as const) { const arm: Arm = { at: 1, over: 1, turn, hold: 'crouch', from: 0.2 }; ARMS[key] = arm; ARMS[`${key}+path`] = { ...arm, path: true }; }
// Order 18 (REGISTRATION.md of `first-turn-close`, `claude/one-rise`): the held turn thrown back once the wave is back (`throw`), and the weight all the way forward from letting go until then (`fore`), beside the same hand of today. R2 alone, L2 from the stand and the owner's pump; the last two with the rise as one path.
for (const key of ['r2-0.2', 'l2-0.2', 'p3i-0.2']) for (const [name, more] of [['throw', { till: true }], ['fore', { fore: true }]] as const) {
  ARMS[`${key}-${name}`] = { ...ARMS[key], ...more }; ARMS[`${key}-${name}+path`] = { ...ARMS[key], ...more, path: true };
}
// The pump's timing (REGISTRATION.md of `pump-timing`, `claude/one-rise`): the same stick, only R2's pulses moved. L2 from the stand, R2 on top from 0.3 s, then a beat of 1 s on and 0.3 s off (`a`), 0.5 s on and 0.5 s off (`b`), or as `a` with each press and release over 0.2 s (`c`).
// The stick goes over so many s after R2 was let go (`g`), after it was pressed again (`d`) or before it is let go (`u`). `on`: R2 held from 0.3 s all the way. `off`: R2 let go 0.1 s before the stick and never pressed again.
for (const [beat, on, off, ease, phases] of [['a', 1, 0.3, false, ['g0.1', 'g0.2', 'd0.1', 'd0.3', 'u0.5', 'u0.3', 'u0.1', 'on', 'off']], ['b', 0.5, 0.5, false, ['g0.1', 'g0.25', 'g0.4', 'd0.1', 'd0.2', 'd0.3']], ['c', 1, 0.3, true, ['g0.1', 'g0.2', 'd0.1', 'u0.3', 'u0.1']]] as const) for (const at of [1.3, 1.5, 1.7]) for (const phase of phases) {
  const x = Number(phase.slice(1)), gap = phase === 'on' ? 99 : phase === 'off' ? at - 0.1 : phase[0] === 'u' ? at + x : phase[0] === 'g' ? at - x : at - x - off;
  const arm: Arm = { at, aim: 55, hold: 'crouch', from: 0, pump: 0.3, ease, gap: Number(gap.toFixed(3)), off: phase === 'off' ? 99 : off, on }, key = `${beat}${at}-${phase}`;
  ARMS[key] = arm; ARMS[`${key}+path`] = { ...arm, path: true };
}
// The pump after the first turn (REGISTRATION.md of `pump-after`): L2 from the stand on and R2 only once the first turn is done, beside L2 alone, the pump all the way and R2 alone at the same three sticks.
for (const at of [0.2, 1, 1.3]) {
  ARMS[`l2-${at}`] ??= { at, aim: 55, hold: 'crouch', from: 0 }; ARMS[`r2-${at}`] ??= { at, aim: 55, hold: 'compress', from: 0.2 }; ARMS[`p3i-${at}`] ??= { at, aim: 55, hold: 'crouch', from: 0, pump: 0.3 };
  ARMS[`l2-${at}-after`] = { ...ARMS[`l2-${at}`], after: 'upright' }; ARMS[`l2-${at}-round`] = { ...ARMS[`l2-${at}`], after: 'round' };
}
// The search's own: `search` is split into its copies at the stand (`level`); beside it December's drives with R2 as they had it and with L2 from the stand on, and a surfer who is put aside for a copy of themself all the time.
const LETTERS: Record<string, { stick: number; l2: boolean; r2: boolean }> = {};
[1, 0, -1].forEach((stick, i) => [[true, false], [true, true], [false, true]].forEach(([l2, r2], j) => { LETTERS['abcdefghi'[3 * i + j]] = { stick, l2, r2 }; }));
ARMS.search = {}; ARMS['l2-1~'] = { ...ARMS['l2-1'], refork: true }; ARMS['r2-1~'] = { ...ARMS['r2-1'], refork: true };
for (const name of ['line0.8-40-4', 'line0.8-50-4', 'line0.8-70-4', 'surf0.2-60-3', 'surf0.5-60-3', 'surf0.5-45-3']) { ARMS[`${name}-r2`] = { drive: name, hold: 'compress', from: 0.2 }; ARMS[`${name}-l2`] = { drive: name, hold: 'crouch', from: 0 }; }
// `MORE={"name":{...}}`: hands for one trial, each ridden today and with the rise as one path. `like`: everything not said is that hand's.
if (process.env.MORE) for (const [key, own] of Object.entries(JSON.parse(process.env.MORE) as Record<string, Arm & { like?: string }>)) { const arm: Arm = own.like ? { ...ARMS[own.like], ...own } : own; ARMS[key] = arm; ARMS[`${key}+path`] = { ...arm, path: true }; }
const E = process.env, PATH = E.PATH_FIELD ?? 'risesByPath', OUT = E.OUT!, STEP = 1 / 60, DEG = 180 / Math.PI;
const SWELL = (E.SWELL ?? 'medium') as 'practice' | 'small' | 'medium' | 'big', SEED = Number(E.SEED ?? 1);
const STYLES = (E.ARMS ?? 'along,straight').split(','), SIDES = (E.SIDE ?? E.ARMS ?? 'along,straight').split('/').map((list) => list.split(','));
for (const name of [...STYLES, ...SIDES.flat()]) if (!ARMS[name]) throw new Error(`no such surfer: ${name}`);
// `ONLY=4,12`: only these waves are ridden, the sea is the same. `LEGS=1`: what makes the body's height is written too (`q`). `TURNED=1`: when a surfer's first turn ended (`turned`). `BOOKS=1`: the work of every force since the stand (`e`, `books.ts`).
const ONLY = E.ONLY?.split(',').map(Number), LEGS = E.LEGS === '1', TURNED = E.TURNED === '1', BOOKS = E.BOOKS === '1';
// The search: every SLOT steps the best KEEP copies go on, each as one copy a letter, for LAST s; from TURN_BY s on only those whose nose has been 45 deg round (`level`).
const BASE = E.BASE ? openBase(E.BASE) : undefined, SLOT = 24, KEEP = Number(E.KEEP ?? 12), LAST = Number(E.LAST ?? 10), TURN_BY = Number(E.TURN_BY ?? 3.2), SEARCHES = STYLES.includes('search');
if (SEARCHES && !BASE) throw new Error('the search needs BASE, the stored moments it ranks by');
// The wave is back: the surfer's own crest is this close behind, m, after the farthest point and later than 1.2 s after the stand (order 16's moment).
const BACK = ({ medium: 4.5, big: 6 } as Record<string, number>)[SWELL];
if (BACK === undefined && [...STYLES, ...SIDES.flat()].some((name) => ARMS[name].till || ARMS[name].fore)) throw new Error('no distance for a wave that is back on this swell');
const RIDE = Number(E.RIDE ?? 20), CAP = Number(E.CAP ?? 6), PERIODS = Number(E.PERIODS ?? 11);
// `ROWS=10`: the rows of a ride (`p`, `q`) go on to this time after the stand, s.
const ROWS = Number(E.ROWS ?? 4.5);
const search = readFileSync(E.ADDRESS!, 'utf8').trim();
(globalThis as any).location = { search };
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, SEED, true), compute: 'cpu' };
const LINE = config.canyonLine as string;
const KEYS = readFileSync(E.KEYS!, 'utf8').split(',');
const opts: any = {}; for (const key of KEYS) if (config[key] !== undefined) opts[key] = config[key];
const sim = new SurfZoneSimulation(config);
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const water: SurfWater = { sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => physical.setSampleTime(o) };
const r = (v: number | undefined, n = 2) => (v === undefined || !Number.isFinite(v) ? null : Number(v.toFixed(n)));
const emit = (o: unknown) => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
const focus = sim.breakPoint(), game = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) };
const starts = (E.STARTS ?? 'today').split(',').map((s) => {
  if (s === 'today') return game;
  const [x, z] = s.replace('@', '').split(':').map(Number);
  return s.startsWith('@') ? { x: game.x + x, z: game.z + z } : { x, z };
});
/** What `w` holds, for each of these places, m further along the wave (- : behind): the steepest metre of the crest's front, deg; how far in front of the crest it is, m; the crest's height, m; its white; the slope as far in front of the crest as the surfer is, deg; the crest's place, m toward the beach from the surfer's own crest. */
const ALONG = [-10, 0, 5, 10, 15, 20];
writeFileSync(OUT, `${JSON.stringify({ kind: 'control', build: '447e33803', line: LINE, swell: SWELL, seed: SEED, hs: config.significantHeight, tp: config.peakPeriod, spreading: config.spreading, starts, styles: STYLES, side: SIDES, game, search, options: Object.keys(opts).length, cols: COLS, limits: LIMITS, along: ALONG, ...(BOOKS ? { books: BOOK_COLS } : {}) })}\n`);

const s = sim.solver, way = -1;
const col = (x: number) => Math.min(s.nx - 1, Math.max(0, Math.round((x - s.xCenters[0]) / s.dx)));
const white = (c: number, z: number, from = 6, to = 6) => { let w = 0; for (let row = s.rowBelow(z - from); row <= s.rowBelow(z + to); row += 1) w = Math.max(w, s.breakingStrength[row * s.nx + c]); return w; };
/** How far along the wave, on its +x side, the nearest white of this crest lies (within 6 m across shore of the surfer, the crest taken as straight), m; none within 60 m: null. And the same on its -x side (white ahead of the surfer). */
const toWhite = (x: number, z: number, side: 1 | -1) => { for (let k = 0; k <= 60; k += 1) { const c = col(x) + side * k; if (c < 0 || c >= s.nx) return null; if (white(c, z, 10, 8) > 0.15) return k * s.dx; } return null; };
/** The wall of the surfer's own wave (`ALONG`), off the solver's own surface. */
function wall(x: number, z: number, ahead: number): (number | null)[][] {
  const eta = (c: number, row: number) => s.h[row * s.nx + c] + s.bed[row * s.nx + c], out: (number | null)[][] = [];
  let own = 0;
  const crestOf = (c: number) => { let best = s.rowBelow(z - ahead - 8), top = -Infinity; for (let row = best; row <= s.rowBelow(z - ahead + 8); row += 1) { const e = eta(c, row); if (e > top) { top = e; best = row; } } return best; };
  own = s.zCenters[crestOf(col(x))];
  for (const d of ALONG) {
    const c = col(x + way * d), crest = crestOf(c), n = Math.round(20 / s.dx);
    let steep = 0, at = 0, low = Infinity, w = 0;
    for (let k = 0; k < n && crest + k + 1 < s.nz; k += 1) {
      const fall = (eta(c, crest + k) - eta(c, crest + k + 1)) / s.dx;
      if (k * s.dx < 15 && fall > steep) { steep = fall; at = (k + 0.5) * s.dx; }
      low = Math.min(low, eta(c, crest + k)); if (k * s.dx < 10) w = Math.max(w, s.breakingStrength[(crest + k) * s.nx + c]);
    }
    const here = Math.min(s.nz - 2, Math.max(1, crest + Math.round(ahead / s.dx)));
    out.push([r(Math.atan(steep) * DEG, 1), r(at, 1), r(eta(c, crest) - low), r(w), r(Math.atan((eta(c, here - 1) - eta(c, here + 1)) / (2 * s.dx)) * DEG, 1), r(s.zCenters[crest] - own, 1)]);
  }
  return out;
}

interface Surfer { books?: Books; start: number; style: string; arm: Arm; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seen: boolean; cueAt?: number; popAt?: number; standAt?: number; letGoAt?: number; lowAt?: number; roundAt?: number; uprightAt?: number; plan?: string; from?: string; track?: Track; turnedAt?: number; helm?: Drive; press?: number; push?: number[]; fellAt?: number; arrival?: number; passedAt?: number; done: boolean; trimmed?: boolean; own?: number; pace?: number; ownFar?: number; backAt?: number; whiteFor: number; whiteAt?: number; lostAt?: number; x0?: number; far: number; feltFace: number; top: number; cueSlope?: number; cueZ?: number; ring: (number | null)[][]; ticks: number }
interface Track { row: (number | null)[]; prev?: Track }
interface Search { k: number; stand: number; over: boolean; ended: { plan: string; from?: string; T: number | null; how: string; turned?: number; far: number; track?: Track }[]; forks: number; doubles: number }
interface Trial { placed: number; wave: number; surfers: Surfer[]; rest: Map<Surfer, string[]>; search?: Search }
const active: Trial[] = [], vs = createWaterSample(), under = createWaterSample();
/** What an arm changes in the surfer themself, once they are made or copied. */
function dress(session: RideSession, arm: Arm): void {
  const rider = session.rider as any;
  if (arm.told) { if (rider.depthTold !== false) throw new Error('the surfer is told already, or cannot be'); rider.depthTold = true; }
  // Order 23, `dry`: the hand that reaches for the water by itself with R2 (from 10 deg of bank on) stays out of it.
  if (arm.dry) { if (typeof rider.standingHand !== 'function') throw new Error('no such hand'); rider.standingHand = () => {}; }
  // The rise as one path (order 15): one plain field, read on each step, with no effect before the stand.
  if (arm.path) { if (rider[PATH] !== false) throw new Error('the surfer has no such rise, or has it already'); rider[PATH] = true; }
  if (arm.sole) {
    // The longer sole (`claude/snap-try`'s `soleHalf`, the test of the cause of 23 December): wherever the surfer's code sets the standing feet's reach, 13 cm becomes this.
    const half = arm.sole, wide = (region: any) => (region.xMax === 0.13 ? { ...region, xMin: -half, xMax: half } : region);
    let held = wide(rider.support);
    Object.defineProperty(rider, 'support', { configurable: true, enumerable: true, get: () => held, set: (region: any) => { held = wide(region); } });
  }
}
const place = (wave: number, i: number): Trial => {
  const names = i === 0 ? STYLES : SIDES[Math.min(i, SIDES.length) - 1], alone = names.filter((name, n) => n === 0 || ARMS[name].own || ARMS[name].options), trial: Trial = { placed: sim.solver.time, wave, surfers: [], rest: new Map(), ...(names.includes('search') ? { search: { k: -1, stand: 0, over: false, ended: [], forks: 0, doubles: 0 } } : {}) };
  if (ARMS[names[0]].told || ARMS[names[0]].sole || ARMS[names[0]].options) throw new Error('the first surfer paddles in for the others and has to be today\'s');
  for (const style of alone) {
    const arm = ARMS[style], session = new RideSession({ ...opts, ...(arm.options ?? {}) }); session.place({ x: starts[i].x, z: starts[i].z, heading: 0, speed: 0, phase: 'prone' }, water);
    dress(session, arm);
    trial.surfers.push({ start: i, style, arm, session, gauge: new WaveFrameGauge({ directionX: 0, directionZ: 1 }), sprinting: false, seen: false, done: false, whiteFor: 0, far: 0, feltFace: 0, top: 0, ring: [], ticks: 0 });
  }
  trial.rest.set(trial.surfers[0], names.filter((name) => !alone.includes(name)));
  return trial;
};
/** What a surfer shares with the ones copied from them. */
const SHARED = new Set<unknown>([water, physical, sim, config, opts]);
function step(q: Surfer, trial: Trial): void {
  // The first step after the pop-up was asked, before anything of it: the others of this wave and start are this surfer up to here. They are stepped in this same round of the loop.
  const rest = q.popAt === undefined ? undefined : trial.rest.get(q);
  if (rest) {
    trial.rest.delete(q);
    if (q.standAt !== undefined || q.ring.length || q.ticks) throw new Error('copied too late');
    for (const style of rest) { const arm = ARMS[style], session = fork(q.session, SHARED); dress(session, arm); trial.surfers.push({ ...q, style, arm, session, gauge: fork(q.gauge, SHARED), ring: [], push: undefined, press: undefined, own: undefined, pace: undefined, ownFar: undefined, backAt: undefined }); }
  }
  const t = sim.solver.time - trial.placed, { session, arm } = q, board = session.board, p = board.centerOfMass;
  const f = q.gauge.update(water, p, board.velocity, STEP, 55);
  if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) q.seen = true;
  const closing = f.crestSpeed - f.speedShoreward, toCrest = q.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
  const prone = session.phase === 'prone';
  const w = water.sampleAt(p.x, p.y, p.z, under), slope = Math.atan(Math.max(0, -w.slopeZ)) * DEG;
  if (prone && q.seen) q.feltFace = Math.max(q.feltFace, slope);
  if (q.arrival === undefined && q.seen && f.valid && f.aheadOfCrest <= 0.5 && f.crestSpeed > 2) q.arrival = t;
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(f));
  const cue = prone && playerCue(today, today && config.cueLater === 'on' ? speedThroughWater(board, water, vs) : 0, config.cueLater === 'on');
  if (cue && q.cueAt === undefined) { q.cueAt = t; q.cueSlope = slope; q.cueZ = p.z; }
  let pop = false;
  if (prone && q.popAt === undefined && q.seen) { if (toCrest <= 2) q.sprinting = true; if (cue) pop = true; }
  if (pop) q.popAt = t;
  const standing = session.phase === 'standing', since = q.standAt === undefined ? -1 : t - q.standAt;
  const nose = Math.atan2(2 * (board.orientation.x * board.orientation.z + board.orientation.w * board.orientation.y), 1 - 2 * (board.orientation.x ** 2 + board.orientation.y ** 2)) * DEG; // + toward +x
  const out = way * nose; // how far the nose points along the wave, toward the way it breaks
  const input: any = { paddle: prone && !pop && q.popAt === undefined, sprint: prone && q.sprinting && !pop, popUp: pop, steer: 0 };
  // How far the surfer is in front of their own crest, as order 16 reads it (`near16.py`): where the gauge goes over to another crest, by more than 1.6 m at once, the own one runs on at the last pace.
  if (standing && q.standAt !== undefined) {
    const on = q.own === undefined ? undefined : q.own + (f.speedShoreward - q.pace!) * STEP;
    if (f.valid && (on === undefined || Math.abs(f.aheadOfCrest - on) < 1.6)) { q.own = f.aheadOfCrest; q.pace = f.crestSpeed; } else if (on !== undefined) q.own = on;
    if (q.own !== undefined) q.ownFar = Math.max(q.ownFar ?? -Infinity, q.own);
    if (q.backAt === undefined && since > 1.2 && q.own !== undefined && q.own < q.ownFar! && q.own <= (BACK ?? -Infinity)) { q.backAt = since; if (q.plan === undefined) emit({ kind: 'back', wave: trial.wave, start: q.start, style: q.style, tS: r(since), own: r(q.own), far: r(q.ownFar), pace: r(q.pace), out: r(out, 1), through: r(speedThroughWater(board, water, vs)) }); }
  }
  if (standing) {
    if (since >= (arm.from ?? 0.2) && arm.hold && (arm.until === undefined || since < arm.until)) input[arm.hold] = 1;
    if (arm.then && since >= arm.thenFrom!) input[arm.then] = 1;
    if (arm.pump !== undefined) {
      const again = arm.gap === undefined ? 1.5 : arm.gap + arm.off!, beat = arm.gap === undefined ? 1.3 : arm.on! + arm.off!;
      const down = (since >= arm.pump && since < (arm.gap ?? 1.2)) || (since >= again && (since - again) % beat < (arm.on ?? 1));
      q.press = arm.ease ? Math.max(0, Math.min(1, (q.press ?? 0) + (down ? 1 : -1) / 12)) : down ? 1 : 0;
      if (q.press > 0) input.compress = q.press;
    }
    // The end of the first turn: the stick's first way back to the middle (the nose at `aim` - 8), and then the body upright again. Read for every surfer with an `aim`, used only by `after`.
    if (arm.at !== undefined && arm.aim !== undefined && since >= arm.at) {
      const lean = Math.abs((session.rider as any).bank.angle) * DEG;
      if (q.roundAt === undefined && out >= arm.aim - 8) q.roundAt = since;
      if (q.roundAt !== undefined && q.uprightAt === undefined && lean <= 15) { q.uprightAt = since; if (TURNED) emit({ kind: 'turned', wave: trial.wave, start: q.start, style: q.style, round: r(q.roundAt, 3), upright: r(since, 3), nose: r(out, 1), lean: r(lean, 1) }); }
      const from = arm.after === 'round' ? q.roundAt : arm.after === 'upright' ? q.uprightAt : undefined;
      if (from !== undefined && (since - from + 1e-9) % 1.3 < 1) input.compress = 1;
    }
    if (!q.trimmed) { if (speedThroughWater(board, water, vs) >= 4.4) q.trimmed = true; else input.trim = 1; }
    // The weight held a little forward from there on, as with the right stick a little up.
    if (q.trimmed && arm.trim) input.trim = arm.trim;
    if (arm.drive) input.steer = way * driveStick(arm.drive, (q.helm ??= drive()), since, out / DEG, way * Math.atan2(board.velocity.x, board.velocity.z), Math.hypot(board.velocity.x, board.velocity.z), f, STEP);
    // Along the wave: the stick toward -x until the nose is `aim` off the beach, back a little when it runs past.
    // `low`: once the wave is back after the first turn (the own crest within `near` m), the nose is held lower, at `low` in place of `aim`.
    if (arm.low !== undefined && q.lowAt === undefined && since > 1.2 && q.own !== undefined && q.own < q.ownFar! && q.own <= arm.near!) q.lowAt = since;
    const aim = q.lowAt === undefined ? arm.aim! : arm.low!;
    if (arm.at !== undefined && since >= arm.at) input.steer = arm.over !== undefined ? (since < arm.at + arm.over ? arm.turn ?? way : 0) : out < aim - 8 ? way : out > aim + 12 ? -way : 0;
    if (arm.till && since >= arm.at! && q.backAt === undefined) input.steer = way;
    if (arm.fore && arm.at !== undefined && since >= arm.at) { if (q.letGoAt === undefined && out >= arm.aim! - 8) q.letGoAt = since; if (q.letGoAt !== undefined && q.backAt === undefined) input.trim = 1; }
    if (arm.letGo) {
      if (q.letGoAt === undefined && since > arm.at! && out >= arm.aim! - 8) q.letGoAt = since;
      if (q.letGoAt !== undefined && since < q.letGoAt + arm.letGo) { delete input[arm.hold!]; input.steer = 0; }
    }
  }
  // A plan's own 0.4 s: only what its letter says, whatever the arm would do.
  const plan = q.plan ?? arm.plan, letter = standing && plan ? plan[Math.min(plan.length - 1, Math.floor((Math.round(since * 60) - 1) / SLOT))] : undefined;
  if (letter && letter !== '.') { const c = LETTERS[letter]; input.steer = way * c.stick; delete input.crouch; delete input.compress; if (c.l2) input.crouch = 1; if (c.r2) input.compress = 1; }
  session.step(STEP, water, input);
  if (session.phase === 'standing' && q.standAt === undefined) { q.standAt = t; q.x0 = p.x; if (q.plan === undefined) emit({ kind: 'stand', wave: trial.wave, start: q.start, style: q.style, t: r(t), x: r(p.x, 1), z: r(p.z, 1), slope: r(slope, 1), white: toWhite(p.x, p.z, 1), ahead: toWhite(p.x, p.z, -1) }); }
  if (q.standAt !== undefined && session.rider.attached) {
    const tS = t - q.standAt;
    const beside = white(col(p.x), p.z, 3, 3) > 0.15; q.whiteFor = beside ? q.whiteFor + STEP : 0; if (q.whiteFor > 0.5 && q.whiteAt === undefined) q.whiteAt = tS;
    if (BOOKS && q.plan === undefined) { if (q.books) book(q.books, session, water, STEP); else q.books = openBooks(session, water); if (tS <= ROWS && q.ticks % 3 === 0) emit({ kind: 'e', wave: trial.wave, start: q.start, style: q.style, e: bookRow(q.books, session, tS, f.valid ? f.crestSpeed : NaN, f.valid ? f.aheadOfCrest : NaN) }); }
    q.far = Math.max(q.far, way * (p.x - q.x0!)); q.top = Math.max(q.top, Math.hypot(board.velocity.x, board.velocity.z));
    if (q.lostAt === undefined && f.valid && f.aheadOfCrest < -2) q.lostAt = tS;
    if (Math.round(t * 60) % 6 === 0 && (q.style === 'along' || q.style === 'straight')) emit({ kind: 'f', wave: trial.wave, start: q.start, style: q.style, tS: r(tS), x: r(p.x, 1), z: r(p.z, 1), v: r(Math.hypot(board.velocity.x, board.velocity.z)), vx: r(way * board.velocity.x), out: r(out, 0), ahead: r(f.valid ? f.aheadOfCrest : NaN, 1), slope: r(slope, 0), white: toWhite(p.x, p.z, 1), front: toWhite(p.x, p.z, -1), res: r((session.rider as any).balanceReserve) });
    if (q.turnedAt === undefined && out >= 45) q.turnedAt = tS;
    if (q.plan !== undefined) { if (q.ticks % 3 === 0) q.track = { row: look(session, water, tS, f, input.steer), prev: q.track }; q.ticks += 1; }
    else {
    const row = look(session, water, tS, f, input.steer); q.ring.push(row); if (q.ring.length > 48) q.ring.shift(); if (trial.search && q.ticks % 3 === 0) q.track = { row, prev: q.track };
    // The least and the most weight on the feet from 0.2 to 1.2 s after the stand, at every step, and when.
    if (tS >= 0.2 - 1e-9 && tS <= 1.2 + 1e-9 && row[10] !== null) { const at = r(tS)!, load = row[10]!; q.push ??= [9, 0, -9, 0]; if (load < q.push[0]) { q.push[0] = load; q.push[1] = at; } if (load > q.push[2]) { q.push[2] = load; q.push[3] = at; } }
    if (tS <= ROWS && q.ticks % 3 === 0) emit({ kind: 'p', wave: trial.wave, start: q.start, style: q.style, p: row, ...(arm.fore ? { trim: input.trim ?? 0 } : {}), ...(arm.gap !== undefined || arm.after ? { r2: r(input.compress ?? 0) } : {}) });
    if (tS <= 4.5 && q.ticks % 12 === 0 && f.valid && (q.style === 'along' || q.style === 'straight')) emit({ kind: 'w', wave: trial.wave, start: q.start, style: q.style, tS: r(tS), w: wall(p.x, p.z, f.aheadOfCrest) });
    if (LEGS && tS <= ROWS && q.ticks % 3 === 0) { const a = session.rider as any; emit({ kind: 'q', wave: trial.wave, start: q.start, style: q.style, q: [r(tS), a.risePath?.live ? 1 : 0, r(a.leg.height, 3), r(-a.leg.rest, 3), r(a.leg.extension, 3), r(a.postureRate.y), r(-a.restRate), r(a.legLoad / a.mass / 9.81), r((a.risePath?.a ?? 0) / 9.81), r(a.captureLoad ?? NaN)] }); }
    q.ticks += 1;
    }
  }
  if (!session.rider.attached && q.fellAt === undefined) { q.fellAt = t; q.done = true; if (q.standAt !== undefined && q.plan === undefined) emit({ kind: 'last', wave: trial.wave, start: q.start, style: q.style, fell: r(t - q.standAt), test: (session.rider as any).fallTest ?? null, cause: session.separation ?? null, rows: q.ring }); }
  if (q.passedAt === undefined && q.arrival !== undefined && f.valid && f.aheadOfCrest < -1.5 && session.phase !== 'standing') q.passedAt = t;
  if (q.plan !== undefined) return; // the search ends its copies itself
  if (q.standAt !== undefined && t - q.standAt >= (q.style === 'along' || q.style === 'straight' ? RIDE : CAP)) q.done = true;
  if (q.lostAt !== undefined && t - q.standAt! > q.lostAt + 2) q.done = true;
  if (q.passedAt !== undefined && t > q.passedAt + 1) q.done = true;
  if (q.popAt === undefined && t > 24) q.done = true;
  if (q.popAt !== undefined && q.standAt === undefined && session.phase === 'prone' && t > q.popAt + 3) q.done = true;
  if (q.done) emit({ kind: 'end', wave: trial.wave, start: q.start, style: q.style, placed: r(trial.placed), cue: r(q.cueAt), cueSlope: r(q.cueSlope, 1), cueZ: r(q.cueZ, 1), pop: r(q.popAt), stand: r(q.standAt), fell: r(q.fellAt), cause: session.separation ?? null, turned: r(q.turnedAt), along: r(q.far, 1), crest: r(q.arrival), felt: r(q.feltFace, 1), far: r(q.far, 0), top: r(q.top, 1), white: r(q.whiteAt), lost: r(q.lostAt), push: q.push ?? null, refusal: (session.rider as any).popUpReport?.refusal ?? null });
}
/** The proof that a copy made in the middle of a ride rides on as the surfer would have: `refork` arms are put aside for a copy every 0.4 s. */
function refork(trial: Trial): void { for (const q of trial.surfers) if (q.arm.refork && !q.done && q.standAt !== undefined && Math.round((sim.solver.time - trial.placed - q.standAt) * 60) % SLOT === 0) { q.session = fork(q.session, SHARED); q.gauge = fork(q.gauge, SHARED); } }
/** One copy goes on as one a letter; the last letter keeps the surfer themself. */
function split(q: Surfer, S: Search): Surfer[] {
  // Once the first 0.4 s are over, L2 under R2 changes nothing (the trial on Medium sea 4: the same surfer in every number, on every level), so from the second letter on only R2 alone is ridden. `ALL9=1` rides them all.
  const names = Object.keys(LETTERS).filter((letter) => q.style === 'search' || E.ALL9 === '1' || !(LETTERS[letter].l2 && LETTERS[letter].r2));
  const guest = q.style !== 'plan' && q.style !== 'search', before = guest ? '.'.repeat(S.k) : q.plan ?? '';
  return names.map((letter, i) => { const own = !guest && i === names.length - 1; if (!own) S.forks += 1; return { ...q, style: 'plan', arm: ARMS.search, from: guest ? q.style : q.from, plan: `${before}${letter}`, ring: [], session: own ? q.session : fork(q.session, SHARED), gauge: own ? q.gauge : fork(q.gauge, SHARED) }; });
}
/** Who of the others the search may start from. */
const GUEST = /^((r2|l2|p[236][ir])-[\d.]+|(line|surf).*)$/;
const I = Object.fromEntries(COLS.map((c, i) => [c, i])) as Record<string, number>;
interface Place { q: Surfer; score: number; way: number; waves: number; wide: number; nose: number; through: number; own: number; lean: number; depth: number; along: boolean }
/** Where a copy is, and how surfers in that state fared on other waves. */
function read(q: Surfer, wave: number): Place {
  const now = q.track!.row, then = q.track!.prev?.prev?.row ?? now, a = (n: string) => now[I[n]] ?? 0, dt = a('tS') - (then[0] ?? 0);
  const state = { throughWater: a('throughWater'), own: q.own ?? 0, ownCrest: q.pace ?? 0, slopeBeach: a('slopeBeach'), nose: a('nose'), lean: a('lean'), rate: Math.max(-150, Math.min(150, dt > 0 ? (a('lean') - (then[I.lean] ?? 0)) / dt : 0)), load: a('load'), pitch: a('pitch'), white: Math.min(1, a('white')), high: a('high') };
  const w = wayOut(BASE!, state, SEED * 100 + wave);
  // `way`: how far along the wave they are, and will be a second on if the board goes where it points.
  return { q, score: w.mean, way: Math.max(0, q.far + a('v') * Math.sin(state.nose / DEG)), waves: w.waves, wide: w.wide, nose: state.nose, through: state.throughWater, own: state.own, lean: state.lean, depth: a('depth'), along: state.nose >= 30 };
}
/** How far apart two copies are: 1 and more counts as another state. */
const apart = (a: Place, b: Place) => Math.hypot((a.nose - b.nose) / 15, (a.through - b.through) / 0.8, (a.own - b.own) / 1.2, (a.lean - b.lean) / 12, (a.depth - b.depth) / 0.1);
/** Who goes on: KEEP places, each with its own taste, in even steps from only the state (how surfers in it fared) to only the way made along the wave. Nobody in the state of one already taken; when all are, the one farthest from everybody taken. */
function choose(list: Place[]): Place[] {
  const taken: Place[] = [], best = Math.max(1e-6, ...list.map((p) => p.score)), far = Math.max(1e-6, ...list.map((p) => p.way)), many = Math.min(KEEP, list.length);
  for (let i = 0; i < many; i += 1) {
    const taste = many > 1 ? i / (many - 1) : 0, worth = (p: Place) => ((1 - taste) * p.score) / best + (taste * p.way) / far, near = (p: Place) => Math.min(Infinity, ...taken.map((x) => apart(p, x)));
    const left = list.filter((p) => !taken.includes(p)), free = left.filter((p) => near(p) >= 1);
    taken.push(free.length ? free.reduce((x, y) => (worth(y) > worth(x) ? y : x)) : left.reduce((x, y) => (near(y) > near(x) ? y : x)));
  }
  return taken;
}
/** Every 0.4 s after the stand: who is down is written, the best go on. */
function level(trial: Trial): void {
  const S = trial.search!; if (S.over) return;
  if (S.k < 0) {
    const i = trial.surfers.findIndex((q) => q.style === 'search'); if (i < 0) { if (trial.surfers.every((q) => q.done)) S.over = true; return; } // the others come in when the first one gets up; on a wave where nobody does there is no search
    const q = trial.surfers[i]; if (q.standAt === undefined) { if (q.done) S.over = true; return; }
    trial.surfers.splice(i, 1, ...split(q, S)); S.k = 0; S.stand = q.standAt; return;
  }
  const n = Math.round((sim.solver.time - trial.placed - S.stand) * 60); if (n % SLOT) return;
  S.k += 1;
  const mine = trial.surfers.filter((q) => q.plan !== undefined), tS = n / 60, up: Surfer[] = [];
  for (const q of mine) {
    const T = q.fellAt === undefined && q.lostAt === undefined ? undefined : Math.min(q.fellAt === undefined ? 99 : q.fellAt - S.stand, q.lostAt ?? 99), late = T === undefined && tS >= TURN_BY - 1e-9 && q.turnedAt === undefined;
    if (T === undefined && !late && tS < LAST - 1e-9) { up.push(q); continue; }
    S.ended.push({ plan: q.plan!, from: q.from, T: late ? r(tS)! : T === undefined ? null : r(T)!, how: late ? 'never turned' : T === undefined ? 'up' : q.lostAt === T ? 'lost' : 'fell', turned: r(q.turnedAt) ?? undefined, far: r(q.far, 1)!, track: q.track });
  }
  // Two copies of one surfer with the same stick whose stances came to the same thing are one surfer.
  const seen = new Set<string>(), own: Surfer[] = [];
  for (const q of up) { const b = q.session.board, c = LETTERS[q.plan![q.plan!.length - 1]], id = [q.plan!.slice(0, -1), c.stick, b.centerOfMass.x, b.centerOfMass.z, b.velocity.x, b.velocity.z, (q.session.rider as any).bank.angle, (q.session.rider as any).bank.rate].join(); if (seen.has(id)) S.doubles += 1; else { seen.add(id); own.push(q); } }
  // The search looks for rides that turn and go along the wave. Going straight lasts longest and would fill every place, so a copy has to be at least as far round as a first turn with the stick at 1.3 s is by then,
  // and once that turn's time is over it has to have gone along the wave: 2.5 m for every second after the second one, until it is 13 m along (the farthest of today's hands on the waves they all lose). Then it may do what it likes.
  // Today's hands and December's surfers are in the pool too, as they are at this moment.
  const guests = tS >= LAST - 1e-9 ? [] : trial.surfers.filter((q) => q.plan === undefined && GUEST.test(q.style) && !q.done && q.lostAt === undefined && q.standAt !== undefined);
  const all = [...own, ...guests].map((q) => read(q, trial.wave)), floor = tS < 2 - 1e-9 ? -20 : tS < 2.4 - 1e-9 ? 8 : tS < 2.8 - 1e-9 ? 20 : 33, way13 = tS < TURN_BY - 1e-9 ? 0 : Math.min(13, 2.5 * (tS - 2));
  const places = all.filter((p) => (p.q.turnedAt !== undefined || (p.nose >= floor && tS < TURN_BY - 1e-9)) && p.q.far >= way13), kept = choose(places);
  emit({ kind: 'level', wave: trial.wave, tS: r(tS), up: up.length, doubles: up.length - own.length, fair: places.length, guests: guests.length, few: places.filter((p) => p.waves < 8).length, kept: kept.map((p) => [p.q.plan ?? p.q.style, r(p.score, 3), p.waves, p.wide, r(p.nose, 0), r(p.through, 1), r(p.own, 1), r(p.lean, 0), r(p.depth), r(p.q.far, 1), r(p.q.turnedAt) ?? null, r(p.way, 1), p.q.from ?? null]) });
  const next = kept.flatMap((p) => split(p.q, S));
  trial.surfers = trial.surfers.filter((q) => q.plan === undefined);
  if (next.length) { trial.surfers.push(...next); return; }
  S.over = true;
  const rank = [...S.ended].filter((e) => e.turned !== undefined && e.how !== 'never turned').sort((a, b) => (b.T ?? 99) - (a.T ?? 99) || b.far - a.far);
  emit({ kind: 'ended', wave: trial.wave, forks: S.forks, doubles: S.doubles, all: rank.map((e) => [e.plan, e.T, e.how, e.turned, e.far, e.track?.row[I.nose] ?? null, e.from ?? null]) });
  // Written whole: the longest, and up to eleven more that lasted at least four fifths as long, each time the one whose nose went the most different way from all those taken.
  const long = (e: (typeof rank)[number]) => Math.min(e.T ?? LAST, LAST), noses = (e: (typeof rank)[number]) => { const n: number[] = []; for (let x = e.track; x; x = x.prev) n.push(x.row[I.nose] ?? 0); return n.reverse().filter((_, i) => i % 8 === 0); };
  const pool = rank.filter((e) => long(e) >= 0.8 * long(rank[0])).map((e) => ({ e, n: noses(e), near: Infinity })), shown = pool.slice(0, 1), gap = new Map(shown.map((c) => [c, 0]));
  while (shown.length < Math.min(12, pool.length)) {
    const b = shown[shown.length - 1]; for (const c of pool) { const m = Math.min(c.n.length, b.n.length); let s = 0; for (let i = 0; i < m; i += 1) s += (c.n[i] - b.n[i]) ** 2; c.near = Math.min(c.near, Math.sqrt(s / Math.max(1, m))); }
    const next = pool.filter((c) => !shown.includes(c)).reduce((x, y) => (y.near > x.near ? y : x)); gap.set(next, next.near); shown.push(next);
  }
  for (const c of shown) { const { e } = c; const rows: (number | null)[][] = []; for (let x = e.track; x; x = x.prev) rows.push(x.row); emit({ kind: 'best', wave: trial.wave, plan: e.plan, from: e.from, T: e.T, how: e.how, turned: e.turned, far: e.far, apart: r(gap.get(c), 1), rows: rows.reverse() }); }
}
// A wave: a crest of 0.3 Hs or more, 36 m seaward of a start.
const span = Math.round((0.5 * config.peakPeriod) / STEP), history = starts.map(() => [] as number[]), last = starts.map(() => -1e9), count = starts.map(() => 0);
const end = sim.solver.time + PERIODS * config.peakPeriod, wallClock = Date.now();
while (sim.solver.time < end || active.length) {
  sim.step(STEP); const t = sim.solver.time;
  if (t < end) starts.forEach((at, i) => {
    const h = history[i]; h.push(water.surfaceAt(at.x, at.z - 36)); if (h.length > span) h.shift(); const n = h.length;
    if (n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - last[i] > 0.4 * config.peakPeriod) { last[i] = t; count[i] += 1; if (!ONLY || ONLY.includes(count[i])) active.push(place(count[i], i)); }
  });
  // The game steps its surfer inside this cache too (`SurfZoneRunner`): each node's height is found once. Here one scope serves them all, since nobody pushes the water: the same bits.
  physical.withSurfaceNodeCache(() => {
    for (let k = active.length - 1; k >= 0; k -= 1) { for (const q of active[k].surfers) if (!q.done) step(q, active[k]); refork(active[k]); if (active[k].search) level(active[k]); if (active[k].surfers.every((q) => q.done) && (!active[k].search || active[k].search!.over)) active.splice(k, 1); }
  });
}
emit({ kind: 'done', seconds: (Date.now() - wallClock) / 1000, waves: count });
