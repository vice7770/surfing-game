/**
 * Step C: does the surfer catch the wave, stand up and ride along it? The Canyon's sea on the processor (`LINE=reef`, this round's map; anything else, the
 * owner's of 2026-12-23), and for each wave that comes a surfer prone at each start of `STARTS` ("x:z,x:z", m; "today" = the game's own start), all driven alike:
 * paddle in, sprint 2 s before the crest, up at the game's cue, Compress from 0.2 s with the weight forward until 4.4 m/s through the water (the owner's way,
 * `scripts/stability-ride.ts` `hisway`), then, by STYLES, `along`: from 1 s on the stick toward -x (his right) while the board points less than AIM degrees off the
 * beach; `straight`: no stick at all. The
 * surfers read the water and never push it, so one sea serves them all. Env: LINE, SWELL, SEED, PERIODS, STARTS, STYLES, AIM, RIDE (s), DX, OUT, ADDRESS (a file),
 * HOLD=off (the straight map without its rule for where waves break: every wave breaks where the water makes it), FACE (an x: ten times a second, each crest there between 280 and 150 m
 * out: where it is, its height, the steepest metre of its front, its white).
 * Rows: control, stand, f (ten a second), end (one a surfer and wave), face.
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
import { CanyonRun } from '../../../../src/wave/CanyonHold';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../../../../src/wave/SurfZoneSimulation';

const E = process.env, OUT = E.OUT!, STEP = 1 / 60, DEG = 180 / Math.PI;
const LINE = E.LINE ?? 'reef', SWELL = (E.SWELL ?? 'medium') as 'practice' | 'small' | 'medium' | 'big', SEED = Number(E.SEED ?? 1);
const STYLES = (E.STYLES ?? 'along,straight').split(',');
const RIDE = Number(E.RIDE ?? 20), AIM = Number(E.AIM ?? 55), PERIODS = Number(E.PERIODS ?? 11);
const address = readFileSync(E.ADDRESS!, 'utf8').trim();
const search = LINE === 'reef' ? address.replace('canyonLine=straight', 'canyonLine=reef') : address;
(globalThis as any).location = { search };
const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, SEED, true), compute: 'cpu', ...(E.DX ? { dx: Number(E.DX) } : {}) };
const KEYS = readFileSync(E.KEYS!, 'utf8').split(',');
const opts: any = {}; for (const key of KEYS) if (config[key] !== undefined) opts[key] = config[key];
if (E.HOLD === 'off') { CanyonRun.prototype.reset = () => {}; CanyonRun.prototype.update = () => {}; }
const sim = new SurfZoneSimulation(config);
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const water: SurfWater = { sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => physical.setSampleTime(o) };
const r = (v: number | undefined, n = 2) => (v === undefined || !Number.isFinite(v) ? null : Number(v.toFixed(n)));
const emit = (o: unknown) => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
const focus = sim.breakPoint(), game = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) };
const starts = (E.STARTS ?? 'today').split(',').map((s) => { if (s === 'today') return game; const [x, z] = s.split(':').map(Number); return { x, z }; });
writeFileSync(OUT, `${JSON.stringify({ kind: 'control', line: LINE, swell: SWELL, seed: SEED, hs: config.significantHeight, tp: config.peakPeriod, spreading: config.spreading, starts, styles: STYLES, game, search, options: Object.keys(opts).length })}\n`);

const s = sim.solver, way = -1;
const col = (x: number) => Math.min(s.nx - 1, Math.max(0, Math.round((x - s.xCenters[0]) / s.dx)));
const white = (c: number, z: number, from = 6, to = 6) => { let w = 0; for (let row = s.rowBelow(z - from); row <= s.rowBelow(z + to); row += 1) w = Math.max(w, s.breakingStrength[row * s.nx + c]); return w; };
/** How far along the wave, on its +x side, the nearest white of this crest lies (within 6 m across shore of the surfer, the crest taken as straight), m; none within 60 m: null. And the same on its -x side (white ahead of the surfer). */
const toWhite = (x: number, z: number, side: 1 | -1) => { for (let k = 0; k <= 60; k += 1) { const c = col(x) + side * k; if (c < 0 || c >= s.nx) return null; if (white(c, z, 10, 8) > 0.15) return k * s.dx; } return null; };

/** The crests of one column: [m out, height over the lowest water in the 40 m before it, m, steepest metre of its front, degrees, its white]. */
function faces(c: number): number[][] {
  const eta = (row: number) => s.h[row * s.nx + c] + s.bed[row * s.nx + c], out: number[][] = [], near = Math.round(8 / s.dx), ahead = Math.round(40 / s.dx), front = Math.round(15 / s.dx);
  for (let row = s.rowBelow(-280); row <= s.rowBelow(-150); row += 1) {
    let top = true; for (let k = 1; k <= near && top; k += 1) top = eta(row) > eta(row - k) && eta(row) >= eta(row + k);
    if (!top) continue;
    let low = Infinity, steep = 0, w = 0;
    for (let k = 0; k < ahead; k += 1) low = Math.min(low, eta(row + k));
    for (let k = 0; k < front; k += 1) { steep = Math.max(steep, (eta(row + k) - eta(row + k + 1)) / s.dx); w = Math.max(w, s.breakingStrength[(row + k) * s.nx + c]); }
    if (eta(row) - low > 0.5) out.push([r(-s.zCenters[row], 1)!, r(eta(row) - low)!, r(Math.atan(steep) * DEG, 1)!, r(w)!]);
  }
  return out;
}

interface Surfer { start: number; style: string; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seen: boolean; cueAt?: number; popAt?: number; standAt?: number; fellAt?: number; arrival?: number; passedAt?: number; done: boolean; at?: any; trimmed?: boolean; whiteFor: number; whiteAt?: number; lostAt?: number; x0?: number; far: number; face: number; feltFace: number; top: number; cueSlope?: number; cueZ?: number }
interface Trial { placed: number; wave: number; surfers: Surfer[] }
const active: Trial[] = [], vs = createWaterSample(), under = createWaterSample();
const place = (wave: number, i: number): Trial => ({ placed: sim.solver.time, wave, surfers: STYLES.map((style) => {
  const session = new RideSession(opts); session.place({ x: starts[i].x, z: starts[i].z, heading: 0, speed: 0, phase: 'prone' }, water);
  return { start: i, style, session, gauge: new WaveFrameGauge({ directionX: 0, directionZ: 1 }), sprinting: false, seen: false, done: false, whiteFor: 0, far: 0, face: 0, feltFace: 0, top: 0 };
}) });
function step(q: Surfer, trial: Trial): void {
  const t = sim.solver.time - trial.placed, { session } = q, board = session.board, p = board.centerOfMass;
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
  if (standing) {
    if (since >= 0.2) input.compress = 1;
    if (!q.trimmed) { if (speedThroughWater(board, water, vs) >= 4.4) q.trimmed = true; else input.trim = 1; }
    // Along the wave: the stick toward -x until the nose is AIM off the beach, back a little when it runs past.
    if (since >= 1 && q.style === 'along') input.steer = out < AIM - 8 ? way : out > AIM + 12 ? -way : 0;
  }
  session.step(STEP, water, input);
  if (session.phase === 'standing' && q.standAt === undefined) { q.standAt = t; q.x0 = p.x; emit({ kind: 'stand', wave: trial.wave, start: q.start, style: q.style, t: r(t), x: r(p.x, 1), z: r(p.z, 1), slope: r(slope, 1), white: toWhite(p.x, p.z, 1), ahead: toWhite(p.x, p.z, -1) }); }
  if (q.standAt !== undefined && session.rider.attached) {
    const beside = white(col(p.x), p.z, 3, 3) > 0.15; q.whiteFor = beside ? q.whiteFor + STEP : 0; if (q.whiteFor > 0.5 && q.whiteAt === undefined) q.whiteAt = t - q.standAt;
    q.far = Math.max(q.far, way * (p.x - q.x0!)); q.top = Math.max(q.top, Math.hypot(board.velocity.x, board.velocity.z));
    if (q.lostAt === undefined && f.valid && f.aheadOfCrest < -2) q.lostAt = t - q.standAt;
    if (Math.round(t * 60) % 6 === 0) emit({ kind: 'f', wave: trial.wave, start: q.start, style: q.style, tS: r(t - q.standAt), x: r(p.x, 1), z: r(p.z, 1), v: r(Math.hypot(board.velocity.x, board.velocity.z)), vx: r(way * board.velocity.x), out: r(out, 0), ahead: r(f.valid ? f.aheadOfCrest : NaN, 1), slope: r(slope, 0), white: toWhite(p.x, p.z, 1), front: toWhite(p.x, p.z, -1), res: r((session.rider as any).balanceReserve) });
  }
  if (!session.rider.attached && q.fellAt === undefined) { q.fellAt = t; q.done = true; }
  if (q.passedAt === undefined && q.arrival !== undefined && f.valid && f.aheadOfCrest < -1.5 && session.phase !== 'standing') q.passedAt = t;
  if (q.standAt !== undefined && t - q.standAt >= RIDE) q.done = true;
  if (q.lostAt !== undefined && t - q.standAt! > q.lostAt + 2) q.done = true;
  if (q.passedAt !== undefined && t > q.passedAt + 1) q.done = true;
  if (q.popAt === undefined && t > 24) q.done = true;
  if (q.popAt !== undefined && q.standAt === undefined && session.phase === 'prone' && t > q.popAt + 3) q.done = true;
  if (q.done) emit({ kind: 'end', wave: trial.wave, start: q.start, style: q.style, placed: r(trial.placed), cue: r(q.cueAt), cueSlope: r(q.cueSlope, 1), cueZ: r(q.cueZ, 1), pop: r(q.popAt), stand: r(q.standAt), fell: r(q.fellAt), cause: session.separation ?? null, crest: r(q.arrival), felt: r(q.feltFace, 1), far: r(q.far, 0), top: r(q.top, 1), white: r(q.whiteAt), lost: r(q.lostAt), refusal: (session.rider as any).popUpReport?.refusal ?? null });
}
// A wave: a crest of 0.3 Hs or more, 36 m seaward of a start.
const span = Math.round((0.5 * config.peakPeriod) / STEP), history = starts.map(() => [] as number[]), last = starts.map(() => -1e9), count = starts.map(() => 0);
const end = sim.solver.time + PERIODS * config.peakPeriod, wall = Date.now();
while (sim.solver.time < end || active.length) {
  sim.step(STEP); const t = sim.solver.time;
  if (E.FACE && Math.round(t * 60) % 6 === 0) { const rows = faces(col(Number(E.FACE))); if (rows.length) emit({ kind: 'face', t: r(t), rows }); }
  if (t < end) starts.forEach((at, i) => {
    const h = history[i]; h.push(water.surfaceAt(at.x, at.z - 36)); if (h.length > span) h.shift(); const n = h.length;
    if (n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - last[i] > 0.4 * config.peakPeriod) { last[i] = t; active.push(place(count[i] += 1, i)); }
  });
  for (let k = active.length - 1; k >= 0; k -= 1) { for (const q of active[k].surfers) if (!q.done) step(q, active[k]); if (active[k].surfers.every((q) => q.done)) active.splice(k, 1); }
}
emit({ kind: 'done', seconds: (Date.now() - wall) / 1000, waves: count });
