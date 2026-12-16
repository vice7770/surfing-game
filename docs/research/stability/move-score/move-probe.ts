/**
 * The movement score's probe (README.md): the moves of `moves.ts`, played on a ride caught the usual way, one row a step.
 *
 * READ ONLY. Nothing under `src/` changes and nothing here writes into the game's state.
 * - **The sea, the take-off and the waves** are the stability benches' organic drive (`../carve-falls/carve-probe.ts`
 *   `organicMode` and `stepRider`, `hisway`), copied with their instruments dropped: a rider placed prone at the lineup for
 *   every wave the probe detects, the paddle, the sprint and the pop on the player's cue, at most one ride per move a wave.
 * - **From the stand on, the pad.** Each step the move's timeline (`padAt`) is written as a gamepad's state (the left stick's
 *   axis, R2 and R1's buttons and travel, the right stick for the trim) and read by the game's own `Controls`: its default
 *   bindings, its dead zones and its rules (`poll`, then `rideRequest`). What that returns goes to `RideSession.step`.
 *   Two things of the page are not here: the steer is turned from the screen's side to the board's by the camera
 *   (`PhysicalMode.screenSteer`), so the probe holds its default mapping; and the pocket reflex, which rides on the Practice
 *   swell only.
 * - Riders read the water and never push it, so every move and every variant rides the same sea side by side.
 *
 * Env: SEED, PERIODS (12), OUT_DIR, EXTRA (the address after the owner's base), VARIANTS `name=&switch=..;name=..`, or `name=-switch&other=..` to take one out and add another (only
 * switches the rider reads; a switch that changes the sea needs its own process: `CHECK=1` prints which keys differ and
 * stops), ONLY (`variant:move,move`: that variant rides only those), MOVES (names, default all but the `asked` ones), BENCH=off (leave out `bench`, the no-input ride sent the benches' own way).
 */
import '../../../../scripts/stability-location';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { DEFAULT_BINDINGS, type PadState } from '../../../../src/game/Bindings';
import { Controls } from '../../../../src/game/Controls';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import type { BoardBody } from '../../../../src/physics/BoardBody';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession, type RideInput } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { deckHeight } from '../../../../src/physics/riderPosture';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../../../../src/physics/waveFrame';
import { canyonShape } from '../../../../src/wave/Bathymetry';
import type { BoussinesqSolver } from '../../../../src/wave/BoussinesqSolver';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { MOVES, R2_AT, padAt, type Move } from './moves';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const STEP = 1 / 60;
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep';
const EXTRA = process.env.EXTRA ?? '';
const SEED = Number(process.env.SEED ?? 1);
const PERIODS = Number(process.env.PERIODS ?? 12);
const OUT_DIR = process.env.OUT_DIR ?? '';
/** His way's trim: forward from the stand until the board first reaches this speed through the water, m/s (the benches' `TRIM_SPEED`). */
const TRIM_SPEED = 4.4;
const TRIAL = 20, SPRINT = 2, CREST_PROBE = 36;
const r = (x: number | undefined | null, n = 4): number | null => (typeof x === 'number' && Number.isFinite(x) ? Number(x.toFixed(n)) : null);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** The switches a rider reads, so riders with and without them share a sea (`../carve-falls/carve-probe.ts`). */
const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'flows', 'legTwist', 'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace', 'stanceFwd', 'carveRelease', 'exitEarly', 'upTurn', 'facePicture', 'frontPump', 'climbUnder',
  // Both stances held, the deeper counts (`docs/research/stability/both-held/README.md`).
  'bothHeld',
  // 3.9v: option B's switches (3.6t, 3.6u, 3.6w).
  'deepPicture', 'deepScope', 'slipShare', 'slipEnd',
  // 3.9v phase 2: the fast-turn hold.
  'fastRail',
  // The balances of 2026-12-16, with their rise and knees.
  'waterPicture', 'standRise', 'balanceKnees', 'kneeEnd', 'dipEnd',
] as const;

/** One ride's pad and the game's `Controls` reading it. */
class Pad {
  private readonly state = { id: 'bench', kind: 'standard' as const, buttons: Array.from({ length: 17 }, () => false), values: Array.from({ length: 17 }, () => 0), axes: [0, 0, 0, 0] };
  private readonly controls = new Controls(() => DEFAULT_BINDINGS, { retry: () => {}, camera: () => {}, pause: () => {} }, { target: new EventTarget(), pads: () => [this.state as PadState] });
  /** `steer` is the board's, +1 its left; the page's mapping is the camera's, here its default (the screen's right is the board's right: -1). */
  read(steer: number, r2: number, r1: number, l2: number, trim: number, standing: boolean): RideInput {
    const { state } = this;
    state.axes[0] = -steer;
    state.axes[3] = -trim;
    state.values[7] = r2; state.buttons[7] = r2 > 0;
    state.values[5] = r1; state.buttons[5] = r1 > 0;
    state.values[6] = l2; state.buttons[6] = l2 > 0;
    this.controls.poll();
    const request = this.controls.rideRequest(STEP, standing);
    return { ...request, steer: request.steer === 0 ? 0 : -request.steer };
  }
}

interface Variant { name: string; search: string; opts: Record<string, unknown>; out: string }
interface Rider {
  v: Variant; move: Move | null; name: string; session: RideSession; gauge: WaveFrameGauge; pad: Pad; sprinting: boolean; seenBehind: boolean; done: boolean;
  popAt?: number; standAt?: number; fellAt?: number; cause?: string; arrival?: number; passedAt?: number; trimmed: boolean;
  dir?: number; last?: Record<string, unknown>;
}

const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
const configOf = (search: string): SurfZoneConfig & Record<string, unknown> => {
  (globalThis as { location?: { search: string } }).location = { search };
  return { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
};
const base = `${OWNER}${EXTRA}`;
const config = configOf(base);
/** The address with `add` behind it. A key that `add` gives is taken out of the address first: the game reads the first of two, so a second one would change nothing. */
const joined = (address: string, add: string): string => {
  let out = address;
  for (const part of add.split('&').filter(Boolean)) out = out.replace(new RegExp(`(?<=[?&])${part.split('=')[0]}=[^&]*&?`, 'g'), '').replace(/&$/, '');
  return `${out}${add}`;
};
const entries = (process.env.VARIANTS ?? 'A=').split(';').filter(Boolean).map((entry) => {
  const cut = entry.indexOf('=');
  const name = cut < 0 ? entry : entry.slice(0, cut);
  // A leading `-key` takes that key out of the address; the rest is added after it (`-deepen&bothHeld=deeper` does both).
  const given = cut < 0 ? '' : entry.slice(cut + 1);
  const drop = /^-(\w+)/.exec(given)?.[1];
  const search = joined(drop ? base.replace(new RegExp(`(?<=[?&])${drop}=[^&]*&?`, 'g'), '').replace(/&$/, '') : base, drop ? given.slice(drop.length + 1) : given);
  const own = configOf(search);
  const differs = [...new Set([...Object.keys(config), ...Object.keys(own)])].filter((key) => JSON.stringify(config[key]) !== JSON.stringify(own[key]));
  return { name, search, own, differs, sea: differs.filter((key) => !(RIDER_KEYS as readonly string[]).includes(key)) };
});
if (process.env.CHECK) {
  for (const e of entries) console.log(JSON.stringify({ name: e.name, differs: e.differs, sea: e.sea }));
  process.exit(0);
}
const variants: Variant[] = entries.map((e) => {
  if (e.sea.length > 0) throw new Error(`variant ${e.name} changes the sea (${e.sea.join(', ')}): give it its own process`);
  if (!OUT_DIR) throw new Error('OUT_DIR is required');
  const opts: Record<string, unknown> = {};
  for (const key of RIDER_KEYS) if (e.own[key] !== undefined) opts[key] = e.own[key];
  mkdirSync(`${OUT_DIR}/${e.name}`, { recursive: true });
  const out = `${OUT_DIR}/${e.name}/s${SEED}.jsonl`;
  writeFileSync(out, '');
  return { name: e.name, search: e.search, opts, out };
});
(globalThis as { location?: { search: string } }).location = { search: base };
const wanted = (process.env.MOVES ?? '').split(',').filter(Boolean);
for (const name of wanted) if (!MOVES.some((m) => m.name === name)) throw new Error(`unknown move ${name}`);
const moves = wanted.length > 0 ? MOVES.filter((m) => wanted.includes(m.name)) : MOVES.filter((m) => !m.asked);
const only = new Map((process.env.ONLY ?? '').split(';').filter(Boolean).map((x) => [x.split(':')[0], x.split(':')[1].split(',')] as const));
const BENCH = process.env.BENCH !== 'off';

const emit = (v: Variant, line: unknown): void => appendFileSync(v.out, `${JSON.stringify(line)}\n`);
const sim = new SurfZoneSimulation(config);
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const water: SurfWater = {
  sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
  addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
};
const focus = sim.breakPoint();
const startX = focus.x + rideLineupAlong(config);
const startZ = focus.z - rideLineupOffset(config);
const CUE_LATER = config.cueLater === 'on';
const cueSample = createWaterSample(), trimSample = createWaterSample(), rowSample = createWaterSample();
const solver = sim.solver as unknown as BoussinesqSolver;

// The open side of the wave, as the benches' S-line chooses it (`openSide`, `frontAlong`, `fallAt`): along the crest, the side
// whose breaking front is farther; on a tie, away from the upcoast peak.
const etaAt = (x: number, z: number) => solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);
const UP_PEAK_X = canyonShape('b').upPeakX;
const breaksAt = (x: number, z: number): boolean => {
  const i = solver.cellIndex(x, z);
  return i >= 0 && sim.breaking.strength[i] > 0 && solver.restLevel - solver.bed[i] > 0.5 && solver.h[i] > 0.05;
};
const openSide = (x: number, z: number): number => {
  const h = 0.5;
  const gx = (etaAt(x + h, z) - etaAt(x - h, z)) / (2 * h);
  const gz = (etaAt(x, z + h) - etaAt(x, z - h)) / (2 * h);
  const g = Math.hypot(gx, gz);
  const fall = g > 1e-3;
  const ux = gx / g, uz = gz / g;
  if (fall) {
    const front = (sign: number): number | null => {
      for (let d = 0; d <= 80; d += 0.5) for (let a = -8; a <= 8; a += 0.5) if (breaksAt(x - sign * d * uz + a * ux, z + sign * d * ux + a * uz)) return d;
      return null;
    };
    const plus = front(1), minus = front(-1);
    if (plus === null && minus !== null) return 1;
    if (minus === null && plus !== null) return -1;
    if (plus !== null && minus !== null && plus !== minus) return plus > minus ? 1 : -1;
  }
  const away = Math.sign(x - UP_PEAK_X) || 1;
  return Math.sign(fall ? -uz : 1) === away ? 1 : -1;
};

const fwd = new Vector3(), up = new Vector3(), side = new Vector3();
/** One step of a standing ride (README.md "The rows"). `frame` is the wave as it was before the step. */
function rideRow(rider: Rider, frame: WaveFrame, t: number, pad: { stick: number; r2: number; r1: number; l2: number }, input: RideInput): Record<string, unknown> {
  const { session } = rider;
  const { board } = session;
  const rd = session.rider as Any;
  const dir = rider.dir as number;
  const under = water.sampleAt(board.position.x, board.position.y, board.position.z, rowSample);
  const wx = under.outsideDomain ? 0 : under.flowX, wz = under.outsideDomain ? 0 : under.flowZ;
  fwd.set(0, 0, 1).applyQuaternion(board.orientation);
  up.set(0, 1, 0).applyQuaternion(board.orientation);
  side.set(1, 0, 0).applyQuaternion(board.orientation);
  const travel = Math.atan2(frame.directionX, frame.directionZ);
  const row: Record<string, unknown> = {
    k: 'm', m: rider.name, w: 0, t: r(t), ph: session.phase, at: rd.attached ? 1 : 0,
    px: r(pad.stick, 3), p2: pad.r2, p1: pad.r1, p3: pad.l2, cr: r(input.crouch ?? 0, 3), st: r(input.steer * dir, 4), co: r(input.compress ?? 0, 3), sn: r(input.snap ?? 0, 3), tr: r(input.trim ?? 0, 3),
    hd: r(Math.atan2(fwd.x, fwd.z) * DEG, 3), th: r(dir * wrap(Math.atan2(fwd.x, fwd.z) - travel) * DEG, 3), cg: r(dir * wrap(Math.atan2(board.velocity.x, board.velocity.z) - travel) * DEG, 3),
    yr: r(dir * board.angularVelocity.y * DEG, 2), pit: r(Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG, 2), rl: r(-dir * Math.asin(Math.max(-1, Math.min(1, side.y))) * DEG, 2),
    vW: r(Math.hypot(board.velocity.x - wx, board.velocity.z - wz), 3), vG: r(Math.hypot(board.velocity.x, board.velocity.z), 3),
    fv: frame.valid ? 1 : 0, ff: r(frame.faceFraction, 4), fh: r(frame.faceHeight, 3), aoc: r(frame.aheadOfCrest, 2), cs: r(frame.crestSpeed, 2), cd: r(Number.isFinite(frame.curlDistance) ? frame.curlDistance : null, 1), cb: r(frame.crestBreaking, 2), cv: frame.curlSide * dir,
    sl: r(Math.atan(Math.hypot(under.slopeX, under.slopeZ)) * DEG, 2), bk: r(under.outsideDomain ? 0 : under.breaking, 2),
  };
  if (rd.attached && session.phase === 'standing') {
    const x = rd.position as Vector3, b = rd.baseWorld as Vector3;
    const fh = Math.hypot(fwd.x, fwd.z) || 1;
    // The body's lean from upright across the board, + toward the wave's side (`dir`): the body's middle against its feet.
    const across = ((x.x - b.x) * fwd.z - (x.z - b.z) * fwd.x) / fh, along = ((x.x - b.x) * fwd.x + (x.z - b.z) * fwd.z) / fh;
    row.hb = r(board.heightOf(x) - deckHeight(board.shape, (board as Any).alongOf(x)), 4);
    row.ln = r(dir * Math.atan2(across, x.y - b.y) * DEG, 2);
    row.la = r(Math.atan2(along, x.y - b.y) * DEG, 2);
    // How far the legs are folded, m: 0 standing, 0.195 in Crouch (L2 without `deepen`), 0.30 in Compress.
    row.dp = r(-rd.leg.rest, 4);
    // The quicker turn back in Compress (`reverseDip`): seconds since it started, -1 while it isn't running.
    row.rk = r(rd.rdClock, 4);
    row.res = r(rd.balanceReserve, 5);
    row.lim = rd.balanceLimits.limit;
  }
  return row;
}

const direction = (config.directionDegrees * Math.PI) / 180;
interface Trial { placed: number; index: number; riders: Rider[] }
const trials: Trial[] = [], active: Trial[] = [];
for (const v of variants) emit(v, { k: 'run', variant: v.name, search: v.search, opts: v.opts, seed: SEED, periods: PERIODS, hs: config.significantHeight, tp: config.peakPeriod, moves });
const place = (index: number): Trial => {
  const trial: Trial = { placed: sim.solver.time, index, riders: [] };
  for (const v of variants) for (const move of BENCH ? [null, ...moves] : moves) {
    if (only.has(v.name) && !only.get(v.name)?.includes(move?.name ?? 'bench')) continue;
    const session = new RideSession(v.opts as ConstructorParameters<typeof RideSession>[0]);
    session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
    trial.riders.push({ v, move, name: move?.name ?? 'bench', session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), pad: new Pad(), sprinting: false, seenBehind: false, done: false, trimmed: false });
  }
  return trial;
};
/**
 * The second start (REGISTRATION.md amendment 1), as the carve probe's `hisway:angle50` (`placeOnLine`): after its first
 * standing step the board is put back where it is, at its own speed through the water, its nose `along` degrees from the
 * wave's travel toward the open side, the rider plumb. Not a take-off.
 */
const putAlong = (rider: Rider, frame: WaveFrame, along: number): void => {
  const { session } = rider;
  const { x, z } = session.board.position;
  rider.dir = openSide(x, z);
  const heading = Math.atan2(frame.directionX, frame.directionZ) + (rider.dir * along * Math.PI) / 180;
  session.place({ x, z, heading, speed: speedThroughWater(session.board, water, trimSample), phase: 'standing', followSurface: true, posture: 'plumb' }, water);
};
const stepRider = (rider: Rider, t: number, trial: Trial): void => {
  const { session } = rider;
  const board: BoardBody = session.board;
  const frame = rider.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) rider.seenBehind = true;
  const closing = frame.crestSpeed - frame.speedShoreward;
  const toCrest = rider.seenBehind && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Number.POSITIVE_INFINITY;
  const prone = session.phase === 'prone';
  if (rider.arrival === undefined && rider.seenBehind && frame.valid && frame.aheadOfCrest <= 0.5 && frame.crestSpeed > 2) rider.arrival = t;
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(frame));
  const cue = prone && playerCue(today, today && CUE_LATER ? speedThroughWater(board, water, cueSample) : 0, CUE_LATER);
  let pop = false;
  if (prone && rider.popAt === undefined && rider.seenBehind) {
    if (!rider.sprinting && toCrest <= SPRINT) rider.sprinting = true;
    if (cue) pop = true;
  }
  if (pop) rider.popAt = t;
  const since = rider.standAt === undefined ? -1 : t - rider.standAt;
  const standing = session.phase === 'standing';
  let input: RideInput;
  let pad = { stick: 0, r2: 0, r1: 0, l2: 0 };
  if (standing && since >= 0) {
    if (rider.dir === undefined) rider.dir = openSide(board.position.x, board.position.z);
    if (!rider.trimmed && speedThroughWater(board, water, trimSample) >= TRIM_SPEED) rider.trimmed = true;
    const trim = rider.trimmed ? 0 : 1;
    if (rider.move) {
      pad = padAt(rider.move, since);
      input = rider.pad.read(pad.stick * rider.dir, pad.r2, pad.r1, pad.l2, trim, true);
    } else {
      // `bench`: the no-input ride exactly as the benches send `hisway`, round the pad (the check of the pad's path).
      pad.r2 = since >= R2_AT ? 1 : 0;
      input = { paddle: false, sprint: false, popUp: false, steer: 0, ...(pad.r2 ? { compress: 1 } : {}), ...(trim ? { trim } : {}) };
    }
  } else input = { paddle: prone && !pop && rider.popAt === undefined, sprint: prone && rider.sprinting && !pop, popUp: pop, steer: 0 };
  session.step(STEP, water, input);
  if (session.phase === 'standing' && rider.standAt === undefined) {
    rider.standAt = t;
    if (rider.move?.along !== undefined) putAlong(rider, frame, rider.move.along);
  }
  const { attached } = session.rider;
  if (rider.standAt !== undefined && since >= 0 && attached) {
    const row = rideRow(rider, frame, t - rider.standAt, pad, input);
    row.w = trial.index;
    emit(rider.v, row);
    rider.last = row;
  }
  if (!attached && rider.fellAt === undefined) { rider.fellAt = t; rider.cause = session.separation ?? '?'; rider.done = true; }
  if (rider.passedAt === undefined && rider.arrival !== undefined && frame.valid && frame.aheadOfCrest < -1.5 && session.phase !== 'standing') rider.passedAt = t;
  if (rider.standAt !== undefined && t - rider.standAt >= (rider.move?.hold ?? 8)) rider.done = true;
  if (rider.passedAt !== undefined && t > rider.passedAt + 1) rider.done = true;
  if (rider.popAt === undefined && rider.standAt === undefined && t > TRIAL - 1) rider.done = true;
  if (rider.popAt !== undefined && rider.standAt === undefined && session.phase === 'prone' && t > rider.popAt + 3) rider.done = true;
};
const probeZ = startZ - CREST_PROBE;
const span = Math.round((0.5 * config.peakPeriod) / STEP);
const minRise = 0.3 * config.significantHeight;
const history: number[] = [];
let lastTrigger = Number.NEGATIVE_INFINITY;
const end = sim.solver.time + PERIODS * config.peakPeriod;
let waves = 0;
while (sim.solver.time < end || active.length > 0) {
  sim.step(STEP);
  const t = sim.solver.time;
  if (t < end) {
    history.push(water.surfaceAt(startX, probeZ));
    if (history.length > span) history.shift();
    const n = history.length;
    if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise && t - lastTrigger > 0.4 * config.peakPeriod) {
      lastTrigger = t;
      waves += 1;
      const trial = place(waves);
      trials.push(trial);
      active.push(trial);
    }
  }
  for (let k = active.length - 1; k >= 0; k -= 1) {
    const trial = active[k];
    for (const rider of trial.riders) if (!rider.done) stepRider(rider, t - trial.placed, trial);
    if (t - trial.placed >= TRIAL) for (const rider of trial.riders) if (rider.standAt === undefined) rider.done = true;
    if (trial.riders.every((rider) => rider.done)) active.splice(k, 1);
  }
}
for (const trial of trials) for (const rider of trial.riders) {
  emit(rider.v, { k: 'ride', m: rider.name, w: trial.index, stand: r(rider.standAt), dir: rider.dir ?? null, fell: rider.fellAt !== undefined && rider.standAt !== undefined ? r(rider.fellAt - rider.standAt) : null, cause: rider.cause ?? null, test: (rider.session.rider as Any).fallTest ?? null });
}
for (const v of variants) emit(v, { k: 'done', waves });
