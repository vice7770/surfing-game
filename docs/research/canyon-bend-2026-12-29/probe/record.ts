/**
 * Writes down the Canyon's straight waves and the surfers on them, ten times a second, to look at the wave from above (docs/research/canyon-bend-2026-12-29).
 * Read only: nothing here reaches the sea. The steep wall never writes to the solver's water, so one run holds the wave with it and without it: the solver's
 * heights, where it breaks, and the wall's lanes; `look.ts` puts the wall on.
 *
 *   env ADDRESS=<file> SWELL=medium|big SEED=1 PERIODS=8 HANDS=stand,own,line OUT=<path without extension> [PART=noreef,whole,...] node record.mjs
 *
 * PLAYERS=waits,paddles,late: whole sessions beside the paddlers, put down once when the ride begins, as the game does (`playerStep`).
 * MEET=1: as a wave comes over the reef's corner, surfers are put on its open face standing and moving with it, beside each other from the white to the straight
 * crest (`meet`), to count how many are still up a while later where the crest bends and where it doesn't.
 * PART, one part of the wave's making switched off (in this process only, `PARTS`): what the bend hangs on.
 * OUT.json: the grid, the still depths, the surfers. OUT.bin: a step's heights (Int16, 0.1 mm), the breaking strength at the same nodes (Uint8, 1/250) and the wall's lanes (Float32).
 */
import '../../../../scripts/stability-location';
import { closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { CANYON_TERRACE } from '../../../../src/wave/Bathymetry';
import { CanyonRun } from '../../../../src/wave/CanyonHold';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_FLOATS } from '../../../../src/wave/steepMap';
import { forkOf } from '../../../../scripts/rider-copy';
import { configOf } from '../../../../scripts/timing-ride';
import { HANDS, REACTION, type Eyes, type Hand } from '../../../../scripts/timing-hands';
import { noseNext, noseRound, wrap } from '../../../../scripts/timing-moments';

type Any = any;
const E = process.env, OUT = E.OUT!, STEP = 1 / 60, SPRINT = 2, WAY = -1, TRIAL = 20;
const SWELL = (E.SWELL ?? 'medium') as 'small' | 'medium' | 'big', SEED = Number(E.SEED ?? 1), PERIODS = Number(E.PERIODS ?? 8), HOLD = Number(E.HOLD ?? 14), EVERY = Number(E.EVERY ?? 6);
const terrace = CANYON_TERRACE as Any;
const runs = CanyonRun.prototype as Any;
/** Each part of the wave's making that a run can go without. */
const PARTS: Record<string, () => void> = {
  // The reef's rise: the floor is the terrace alone, the same at every x; the line the white runs along stays where it is.
  noreef: () => { terrace.reefDepth = [99, 99]; },
  // The reef's edge climbs half as steeply, so twice as long from the terrace to its top; the top's line, its depth and its width stay.
  longedge: () => { terrace.reefFace = 0.07; },
  // Its two ends fade into the terrace over 30 m along the shore, not 12.
  longends: () => { terrace.reefFade = 30; },
  // The start patch's own low onset: the wave breaks there as soon and as late as anywhere.
  nostart: () => { terrace.startOnset = terrace.onset; },
  // Nothing breaks but the shore break: the wave's line without any white.
  whole: () => {
    runs.update = function (this: Any, time: number) {
      if (this.started) return;
      this.started = true;
      const { solver, rows } = this, { nx, nz } = solver;
      for (let row = rows.first; row < nz; row += 1) for (let column = 0; column < nx; column += 1) this.tell(row * nx + column, true, 1.6);
      void time;
    };
  },
  // No rule at all: every wave breaks wherever the sea lets it.
  free: () => { runs.update = () => {}; },
  // The start patch ends where it ends now, but the white's line begins further in by so many metres (`over`).
  early: () => { terrace.over = [-20, -20]; },
};
const parts = (E.PART ?? '').split(',').filter(Boolean);
for (const part of parts) { if (!PARTS[part]) throw new Error(`no part ${part}`); PARTS[part](); }

/** Along the wave: the stick to it and R2 from 0.6 s after the stand until the board points 35 degrees off the wave's line, and again whenever it falls off to 60. */
const line = (): Hand => {
  let on = true;
  return { words: 'along the wave', trims: true, held: (e: Eyes) => {
    if (e.since < 0.6) return { stick: 0, ...(e.since >= 0.2 ? { compress: 1 as const } : {}) };
    if (on && e.round >= -35) on = false; else if (!on && e.round < -60) on = true;
    return { stick: on ? 1 : 0, compress: 1 as const };
  } };
};
/** As the owner rides: along the wave at once, the stick held until the board points 45 degrees off the wave's line and again whenever it falls off to 65, with L2 or R2 held or L2 held and R2 pulsed. */
const along = (words: string, keys: (since: number) => Partial<{ crouch: 1; compress: 1 }>) => (): Hand => {
  let on = true;
  return { words, trims: true, held: (e: Eyes) => {
    if (on && e.round >= -45) on = false; else if (!on && e.round < -65) on = true;
    return { stick: on ? 1 : 0, ...keys(e.since) };
  } };
};
const hands: Record<string, () => Hand> = { ...HANDS, line,
  l2: along('L2 held, along the wave at once', () => ({ crouch: 1 })),
  r2: along('R2 held, along the wave at once', (t) => (t >= 0.2 ? { compress: 1 } : {})),
  l2r2: along('L2 held, R2 half a second on and half off, along the wave at once', (t) => ({ crouch: 1, ...(t >= 0.6 && (t - 0.6) % 1 < 0.5 ? { compress: 1 as const } : {}) })) };
const names = (E.HANDS ?? 'stand,own,line').split(',').filter(Boolean);

const address = readFileSync(E.ADDRESS!, 'utf8').trim() + (E.EXTRA ?? '');
const config: Any = configOf(address, SWELL, SEED);
const RIDER_KEYS = readFileSync(E.KEYS!, 'utf8').trim().split(',');
const options: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
const began = Date.now();
const sim: Any = new SurfZoneSimulation(config);
const s: Any = sim.solver;
const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
const water: SurfWater = {
  sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
  addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
};
const focus = sim.breakPoint(), startX = focus.x + rideLineupAlong(config), startZ = focus.z - rideLineupOffset(config), direction = (config.directionDegrees * Math.PI) / 180;
const X0 = -70, X1 = 180, Z0 = -275, Z1 = -30, W = X1 - X0 + 1, D = Z1 - Z0 + 1;
const still: number[] = [];
for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) still.push(Math.round(1000 * (s.restLevel - s.sampleCentered(s.bed, X0 + i, Z0 + k))) / 1000);
const fd = openSync(`${OUT}.bin`, 'w'), size = W * D * 2 + W * D + ((W * D) % 2) * 1, pad = (4 - (size % 4)) % 4;
const buf = Buffer.alloc(size + pad + STEEP_FLOATS * 4), H = new Int16Array(buf.buffer, buf.byteOffset, W * D), B = new Uint8Array(buf.buffer, buf.byteOffset + W * D * 2, W * D);
const lanes = new Float32Array(STEEP_FLOATS);
const times: number[] = [], surfers: Any[] = [];
const sample = createWaterSample();
const r = (v: number, n = 2) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);

interface Rider { wave: number; name: string; hand?: Hand; session: Any; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean; placed: number; looks: Eyes[]; seen: number | null; trimmed: boolean; rows: Any[]; done: boolean; pop?: number; stand?: number; fell?: number; lift?: number; cause?: string }
const active: Rider[] = [];
const newGauge = () => new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) });
const rowOf = (q: Rider, held: Any) => {
  const { board, rider } = q.session, c = board.centerOfMass, v = board.velocity, o = board.orientation;
  const heading = Math.atan2(2 * (o.x * o.z + o.w * o.y), 1 - 2 * (o.x * o.x + o.y * o.y)) * 180 / Math.PI;
  const u = water.sampleAt(c.x, c.y, c.z, sample);
  return [r(s.time, 3), ['prone', 'popping', 'standing', 'fallen'].indexOf(q.session.phase), r(c.x), r(c.y), r(c.z), r(v.x), r(v.y), r(v.z), r(heading, 1), held.stick, held.compress ?? 0,
    rider.attached ? r(rider.balanceReserve ?? 1, 3) : 0, r(u.slopeX, 3), r(u.slopeZ, 3), r(u.flowX), r(u.flowY), r(u.flowZ)];
};
let tick = 0;
function finish(q: Rider): void {
  q.done = true;
  surfers.push({ wave: q.wave, hand: q.name, placed: r(q.placed, 3), lift: q.lift === undefined ? null : r(q.lift, 3), pop: q.pop === undefined ? null : r(q.pop, 3), stand: q.stand === undefined ? null : r(q.stand, 3), fell: q.fell === undefined ? null : r(q.fell, 3), cause: q.cause ?? null, ...((q as Any).from ? { from: (q as Any).from } : {}), rows: q.rows });
}
function stepRider(q: Rider): void {
  const { session } = q, t = s.time, { board } = session;
  const f = q.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  if (q.name === 'swim') {
    if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) q.seenBehind = true;
    const closing = f.crestSpeed - f.speedShoreward, toCrest = q.seenBehind && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
    if (session.phase !== 'prone' || !session.rider.attached || t - q.placed > TRIAL) { finish(q); return; }
    const today = !!session.rider.popUpCue || inTakeOffWindow(f), later = config.cueLater === 'on', cue = playerCue(today, today && later ? speedThroughWater(board, water, sample) : 0, later);
    if (q.seenBehind && toCrest <= SPRINT) q.sprinting = true;
    if (q.seenBehind && cue) {
      q.pop = t;
      const shared = [water, physical, sim, s, config, board.shape] as Any;
      for (const name of names) {
        const copy: Rider = { ...q, name, hand: hands[name](), session: forkOf(session, shared), gauge: forkOf(q.gauge, shared), looks: [], rows: q.rows.slice(), done: false };
        active.push(copy);
        rideStep(copy, f, true);
      }
      finish(q);
      return;
    }
    session.step(STEP, water, { paddle: true, sprint: q.sprinting, popUp: false, steer: 0 });
    if (tick % EVERY === 0) q.rows.push(rowOf(q, { stick: 0 }));
    return;
  }
  rideStep(q, f, false);
}
function rideStep(q: Rider, f: Any, pop: boolean): void {
  const { session } = q, t = s.time, standing = session.phase === 'standing', o = session.board.orientation;
  let held: Any = { stick: 0 }, trim = 0;
  if (standing) {
    const since = t - q.stand!, lie = [{ lie: [o.x, o.y, o.z, o.w] }] as Any, last = q.looks[q.looks.length - 1], above = noseRound(lie, WAY)[0];
    q.seen = noseNext(q.seen, lie[0].lie, WAY);
    q.looks.push({ since, seen: q.seen ?? last?.seen ?? 0, round: last ? last.round + wrap(above - last.round) : above, face: f.valid ? f.faceFraction : null });
    const old = q.looks[Math.max(0, q.looks.length - 1 - Math.round(REACTION / STEP))];
    held = q.hand!.held({ ...old, since });
    if (q.hand!.trims && !q.trimmed) { if (speedThroughWater(session.board, water, sample) >= 4.4) q.trimmed = true; else trim = 1; }
  }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.crouch ? { crouch: 1 } : {}), ...(held.compress ? { compress: 1 } : {}), ...(trim ? { trim } : {}) });
  if (session.phase === 'standing' && q.stand === undefined) q.stand = t;
  if (tick % EVERY === 0) q.rows.push(rowOf(q, held));
  if (!session.rider.attached && q.fell === undefined) { q.fell = t; q.cause = session.separation ?? '?'; q.rows.push(rowOf(q, held)); finish(q); return; }
  if (q.stand !== undefined && t - q.stand >= ((q as Any).until ?? HOLD)) finish(q);
  else if (q.stand === undefined && t > q.pop! + 5) finish(q);
}
/**
 * A player's whole session: put down where the game puts them as the ride begins, and again (R) 2 s after a fall or 12 s after standing up.
 * waits: lies still until a wave of half the day's height is within 5 s behind, then paddles, and stands up at the cue.
 * paddles: holds the paddle key from the first moment on, as the prompt says. late: as paddles, but stands up 1.5 s after the cue.
 */
interface Player { name: string; session: Any; gauge: WaveFrameGauge; seen: boolean; sprint: boolean; cue?: number; pop?: number; stand?: number; fell?: number; placed: number; trimmed: boolean; rows: Any[]; catches: Any[]; now?: Any; looks: Eyes[]; seenRound: number | null; hand: Hand }
const players: Player[] = (E.PLAYERS ?? '').split(',').filter(Boolean).map((name) => ({ name, session: null, gauge: newGauge(), seen: false, sprint: false, placed: 0, trimmed: false, rows: [], catches: [], looks: [], seenRound: null, hand: hands.l2() }));
function putDown(p: Player): void {
  p.session = new RideSession(options as Any);
  p.session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
  Object.assign(p, { gauge: newGauge(), seen: false, sprint: false, cue: undefined, pop: undefined, stand: undefined, fell: undefined, placed: s.time, trimmed: false, now: undefined, looks: [], seenRound: null, hand: hands.l2() });
}
function playerStep(p: Player): void {
  const t = s.time;
  if (!p.session || (p.fell !== undefined && t - p.fell >= 2) || (p.stand !== undefined && t - p.stand >= 12)) putDown(p);
  const { session } = p, { board } = session, f = p.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  let held: Any = { stick: 0 }, trim = 0, paddle = false, popUp = false;
  if (session.phase === 'prone') {
    const behind = f.valid && f.aheadOfCrest > 0, closing = f.crestSpeed - f.speedShoreward, toCrest = behind && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
    if (f.valid && f.aheadOfCrest < -2) { p.seen = p.sprint = false; p.cue = undefined; }
    if (behind && f.aheadOfCrest > 3 && f.crestSpeed > 2 && f.faceHeight > 0.5 * config.significantHeight) p.seen = true;
    if (p.seen && toCrest <= SPRINT) p.sprint = true;
    const today = !!session.rider.popUpCue || inTakeOffWindow(f), later = config.cueLater === 'on';
    if (p.seen && p.cue === undefined && playerCue(today, today && later ? speedThroughWater(board, water, sample) : 0, later)) p.cue = t;
    popUp = p.cue !== undefined && p.pop === undefined && t >= p.cue + (p.name === 'late' ? 1.5 : 0);
    if (popUp) { p.pop = t; p.now = { placed: r(p.placed, 3), pop: r(t, 3), x: r(board.position.x), z: r(board.position.z), height: r(f.faceHeight), crest: r(f.crestSpeed) }; p.catches.push(p.now); }
    paddle = !popUp && p.pop === undefined && (p.name !== 'waits' || p.seen);
  } else if (session.phase === 'standing') {
    if (p.stand === undefined) { p.stand = t; p.now.stand = r(t, 3); }
    const o = board.orientation, since = t - p.stand, lie = [{ lie: [o.x, o.y, o.z, o.w] }] as Any, last = p.looks[p.looks.length - 1], above = noseRound(lie, WAY)[0];
    p.seenRound = noseNext(p.seenRound, lie[0].lie, WAY);
    p.looks.push({ since, seen: p.seenRound ?? last?.seen ?? 0, round: last ? last.round + wrap(above - last.round) : above, face: null });
    held = p.hand.held({ ...p.looks[Math.max(0, p.looks.length - 1 - Math.round(REACTION / STEP))], since });
    if (!p.trimmed) { if (speedThroughWater(board, water, sample) >= 4.4) p.trimmed = true; else trim = 1; }
  }
  session.step(STEP, water, { paddle, sprint: p.sprint && paddle, popUp, steer: WAY * held.stick, ...(held.crouch ? { crouch: 1 } : {}), ...(held.compress ? { compress: 1 } : {}), ...(trim ? { trim } : {}) });
  if (tick % EVERY === 0) p.rows.push(rowOf(p as Any, held));
  if (p.pop !== undefined && !session.rider.attached && p.fell === undefined) { p.fell = t; p.now.fell = r(t, 3); }
  // Pressed too late, or the pop-up was not taken: still lying there.
  if (p.pop !== undefined && p.stand === undefined && session.phase === 'prone' && t - p.pop > 3) { p.pop = p.cue = undefined; p.seen = p.sprint = false; }
}
/**
 * Surfers put on the open face, 0.55 of its height up, standing, 50 degrees off the way to the beach (40 off the wave's line), with 1.25 times the wave's pace through the water:
 * that keeps them level with the crest and about level with the white. Put down each time the crest at x 20, where the floor is even, passes one of `MEET.at`.
 */
const MEET = { at: [-158, -152, -146, -140], places: [80, 74, 68, 62, 56, 50, 44, 38, 10, 0], hands: ['own', 'line'], pace: ({ small: 4.8, medium: 6, big: 6.7 } as Any)[SWELL as string], hold: 4.5, gauge: 20 };
// MEET=run (2027-01-01): all along the reef, 3 to 26 m ahead of where the white ends by then (the middle of ten recorded waves, docs/research/reef-line-2027-01-01), the wave seen 45 m ahead of that.
const RUN = E.MEET === 'run', endAt = (z: number): number => 50 - 1.08 * (z + 144), AHEAD = [3, 7, 11, 15, 20, 26];
if (RUN) MEET.at = [-156, -144, -132, -120, -108, -96, -84];
const seenAt: number[][] = MEET.at.map(() => []), lastAt = MEET.at.map(() => -Infinity), met: Any[] = [];
let wavesMet = 0;
function meet(): void {
  const t = s.time;
  MEET.at.forEach((z, k) => {
    const h = seenAt[k], n = h.push(water.surfaceAt(RUN ? Math.max(-96, endAt(z) - 45) : MEET.gauge, z)); if (n > 240) h.shift();
    const m = h.length; if (m < 60 || !(h[m - 2] > h[m - 3] && h[m - 2] >= h[m - 1]) || h[m - 2] - Math.min(...h) < 0.5 * config.significantHeight || t - lastAt[k] < 3) return;
    lastAt[k] = t; if (k === 0) wavesMet += 1;
    for (const x of RUN ? AHEAD.map((a) => Math.round(endAt(z) - a)) : MEET.places) {
      let top = -9, at = z; for (let q = z - 6; q <= z + 7; q += 0.25) { const y = water.surfaceAt(x, q); if (y > top) { top = y; at = q; } }
      let low = 9; for (let q = at; q <= at + 16; q += 0.25) low = Math.min(low, water.surfaceAt(x, q));
      let place = at; while (place < at + 16 && water.surfaceAt(x, place) > low + 0.55 * (top - low)) place += 0.1;
      const white = s.sampleCentered(s.breakingStrength, x, at);
      for (const name of MEET.hands) {
        const session: Any = new RideSession(options as Any);
        session.place({ x, z: place, heading: WAY * 50 * Math.PI / 180, speed: 1.25 * MEET.pace, phase: 'standing', followSurface: true }, water);
        const q: Any = { wave: wavesMet, name, hand: hands[name](), session, gauge: newGauge(), sprinting: false, seenBehind: true, placed: t, pop: t, stand: t, looks: [], seen: null, trimmed: false, rows: [], done: false, from: { gate: z, x, z: r(place), top: r(top), low: r(low), white: r(white) }, until: MEET.hold };
        met.push(q); active.push(q);
      }
    }
  });
}
const probeZ = startZ - 36, span = Math.round((0.5 * config.peakPeriod) / STEP), rise = 0.3 * config.significantHeight, history: number[] = [], end = s.time + PERIODS * config.peakPeriod, first = s.time;
let last = -Infinity, waves = 0;
const TAIL = Number(E.TAIL ?? 6);
let quiet = 0;
while (s.time < end || active.length > 0 || quiet < TAIL) {
  sim.step(STEP);
  tick += 1;
  const now = s.time;
  if (now >= end && active.length === 0) quiet += STEP;
  if (now < end) {
    history.push(water.surfaceAt(startX, probeZ));
    if (history.length > span) history.shift();
    const n = history.length;
    if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= rise && now - last > 0.4 * config.peakPeriod) {
      last = now;
      waves += 1;
      const session: Any = new RideSession(options as Any);
      session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
      active.push({ wave: waves, name: 'swim', session, gauge: newGauge(), sprinting: false, seenBehind: false, placed: now, looks: [], seen: null, trimmed: false, rows: [], done: false });
    }
  }
  if (now < end) for (const p of players) playerStep(p);
  if (E.MEET && now < end) meet();
  for (const q of active.slice()) if (!q.done) stepRider(q);
  for (let k = active.length - 1; k >= 0; k -= 1) if (active[k].done) active.splice(k, 1);
  if (tick % EVERY !== 0) continue;
  for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) {
    const x = X0 + i, z = Z0 + k;
    H[k * W + i] = Math.max(-32767, Math.min(32767, Math.round(10000 * (s.sampleCentered(s.h, x, z) + s.sampleCentered(s.bed, x, z) - s.restLevel))));
    B[k * W + i] = Math.round(250 * Math.min(1, Math.max(0, s.sampleCentered(s.breakingStrength, x, z))));
  }
  if (sim.steep) sim.writeSteep(lanes); else lanes.fill(0);
  Buffer.from(lanes.buffer).copy(buf, size + pad);
  writeSync(fd, buf);
  times.push(Math.round(now * 1000) / 1000);
}
closeSync(fd);
writeFileSync(`${OUT}.json`, JSON.stringify({ swell: SWELL, seed: SEED, parts, hs: config.significantHeight, tp: config.peakPeriod, dx: s.dx, first, start: [startX, startZ], x0: X0, z0: Z0, w: W, d: D, bytes: buf.length, lanesAt: size + pad, still, times, players: players.map((p) => ({ name: p.name, catches: p.catches, rows: p.rows })), surfers }));
for (const p of players) console.log(`${OUT} ${p.name}: ` + p.catches.map((c) => `${c.pop} at ${c.x} ${c.z} (${c.height} m)${c.stand ? ` up ${c.stand}` : ''}${c.fell ? ` down ${c.fell}` : ''}`).join('; '));
console.log(`${OUT}: ${waves} waves, ${times.length} frames from ${times[0]} to ${times.at(-1)} s, start ${startX} ${startZ}, ${((Date.now() - began) / 60000).toFixed(1)} min; ` + surfers.filter((q) => q.hand !== 'swim' && !q.from).map((q) => `${q.wave}${q.hand}:${q.stand === null ? 'no stand' : `${(q.stand - q.pop).toFixed(1)}+${q.fell === null ? 'up' : (q.fell - q.stand).toFixed(1)}`}`).join(' '));
