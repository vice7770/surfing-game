/**
 * One sea of the Canyon stepped once, for everything this order asks of it. Nothing here reaches the sea: it is the same with the surfers and without them.
 *
 * 1. The water ten times a second (`OUT/sea.json`, `OUT/sea.bin`, the format of `canyon-bend`'s `record.ts`, read by `look.ts`): heights, breaking strength, the steep wall's lanes.
 * 2. Surfers put down standing on the open face at the reef's corner as each wave comes over it (`canyon-bend`, section 3), with four hands: left alone or along the wave, L2 or R2 held from 0.2 s.
 * 3. The waves of KEEP on wide tapes (x -14 to 84, every step), for surfers who wait at the reef (`wall-glide`, section 19): `ride.ts` rides them. `places.json`: when each place's surfer begins to paddle.
 *
 *   env ADDRESS=<file> SWELL=medium|big SEED=1 PERIODS=5 KEEP=1,2,3 OUT=<folder> [REEF_FACE=0.07 SEAWARD=24] node record.mjs
 */
import './floor';
import { closeSync, mkdirSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { CANYON_TERRACE } from '../../../../src/wave/Bathymetry';
import { STEEP_FLOATS } from '../../../../src/wave/steepMap';
import { REACTION, type Eyes, type Hand } from '../../../../scripts/timing-hands';
import { noseNext, noseRound, wrap } from '../../../../scripts/timing-moments';
import { STEP, Tape, seaOf, type Any } from '../../stability/turn-force/tools/sea';
import { Swimmer, Watch } from '../../stability/turn-force/tools/swim';

const E = process.env, OUT = E.OUT!, SWELL = (E.SWELL ?? 'medium') as 'medium' | 'big', SEED = Number(E.SEED ?? 1), PERIODS = Number(E.PERIODS ?? 5), KEEP = (E.KEEP ?? '').split(',').filter(Boolean).map(Number), WAY = -1, EVERY = 6, TAIL = Number(E.TAIL ?? 18);
mkdirSync(OUT, { recursive: true });
const address = readFileSync(E.ADDRESS!, 'utf8').trim(), began = Date.now(), sea = seaOf(address, SWELL, SEED), { config, water, options, startX, startZ } = sea, sim = sea.sim as Any, s = sim.solver as Any, sample = createWaterSample();
const r = (v: number, n = 2): number | null => (Number.isFinite(v) ? Number(v.toFixed(n)) : null);
// ---- 1. the water, ten times a second
const X0 = -70, X1 = 180, Z0 = -275, Z1 = -30, W = X1 - X0 + 1, D = Z1 - Z0 + 1, still: number[] = [];
for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) still.push(Math.round(1000 * (s.restLevel - s.sampleCentered(s.bed, X0 + i, Z0 + k))) / 1000);
const fd = openSync(`${OUT}/sea.bin`, 'w'), size = W * D * 3 + ((W * D) % 2), pad = (4 - (size % 4)) % 4, buf = Buffer.alloc(size + pad + STEEP_FLOATS * 4);
const H = new Int16Array(buf.buffer, buf.byteOffset, W * D), B = new Uint8Array(buf.buffer, buf.byteOffset + W * D * 2, W * D), lanes = new Float32Array(STEEP_FLOATS), times: number[] = [];
function picture(): void {
  for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) {
    const x = X0 + i, z = Z0 + k;
    H[k * W + i] = Math.max(-32767, Math.min(32767, Math.round(10000 * (s.sampleCentered(s.h, x, z) + s.sampleCentered(s.bed, x, z) - s.restLevel))));
    B[k * W + i] = Math.round(250 * Math.min(1, Math.max(0, s.sampleCentered(s.breakingStrength, x, z))));
  }
  if (sim.steep) sim.writeSteep(lanes); else lanes.fill(0);
  Buffer.from(lanes.buffer).copy(buf, size + pad);
  writeSync(fd, buf); times.push(Math.round(s.time * 1000) / 1000);
}
// ---- 2. surfers put down standing (`meet` of canyon-bend's record.ts, its numbers)
/** Along the wave: the stick to it from 0.6 s after the stand until the board points 35 degrees off the wave's line, and again whenever it falls off to 60. Alone: no stick. */
const handOf = (along: boolean, keys: Partial<{ crouch: 1; compress: 1 }>): (() => Hand) => () => {
  let on = true;
  return { words: '', trims: true, held: (e: Eyes) => {
    if (along && e.since >= 0.6) { if (on && e.round >= -35) on = false; else if (!on && e.round < -60) on = true; }
    return { stick: along && e.since >= 0.6 && on ? 1 : 0, ...(e.since >= 0.2 ? keys : {}) };
  } };
};
const HANDS: Record<string, () => Hand> = { 'own R2': handOf(false, { compress: 1 }), 'line R2': handOf(true, { compress: 1 }), 'own L2': handOf(false, { crouch: 1 }), 'line L2': handOf(true, { crouch: 1 }) };
const MEET = { at: [-158, -152, -146, -140], places: [68, 62, 56, 50, 44, 38, 10, 0], pace: SWELL === 'big' ? 6.7 : 6, hold: 4.5, gauge: 20 };
interface Met { wave: number; hand: string; its: Hand; session: Any; gauge: WaveFrameGauge; placed: number; looks: Eyes[]; seen: number | null; trimmed: boolean; rows: Any[]; from: Any; fell?: number; cause?: string }
const met: Met[] = [], surfers: Any[] = [], seenAt: number[][] = MEET.at.map(() => []), lastAt = MEET.at.map(() => -Infinity); let wavesMet = 0, tick = 0;
function meet(): void {
  const t = s.time;
  MEET.at.forEach((z, k) => {
    const h = seenAt[k], n = h.push(water.surfaceAt(MEET.gauge, z)); if (n > 240) h.shift();
    const m = h.length; if (m < 60 || !(h[m - 2] > h[m - 3] && h[m - 2] >= h[m - 1]) || h[m - 2] - Math.min(...h) < 0.5 * config.significantHeight || t - lastAt[k] < 3) return;
    lastAt[k] = t; if (k === 0) wavesMet += 1;
    for (const x of MEET.places) {
      let top = -9, at = z; for (let q = z - 6; q <= z + 7; q += 0.25) { const y = water.surfaceAt(x, q); if (y > top) { top = y; at = q; } }
      let low = 9; for (let q = at; q <= at + 16; q += 0.25) low = Math.min(low, water.surfaceAt(x, q));
      let place = at; while (place < at + 16 && water.surfaceAt(x, place) > low + 0.55 * (top - low)) place += 0.1;
      const white = s.sampleCentered(s.breakingStrength, x, at);
      for (const hand of Object.keys(HANDS)) {
        const session: Any = new RideSession(options);
        session.place({ x, z: place, heading: WAY * 50 * Math.PI / 180, speed: 1.25 * MEET.pace, phase: 'standing', followSurface: true }, water);
        met.push({ wave: wavesMet, hand, its: HANDS[hand](), session, gauge: new WaveFrameGauge({ directionX: Math.sin(sea.direction), directionZ: Math.cos(sea.direction) }), placed: t, looks: [], seen: null, trimmed: false, rows: [], from: { gate: z, x, z: r(place), top: r(top), low: r(low), white: r(white) } });
      }
    }
  });
}
function rideMet(q: Met): boolean {
  const { session } = q, { board, rider } = session, t = s.time, since = t - q.placed, o = board.orientation, f = q.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  const lie = [{ lie: [o.x, o.y, o.z, o.w] }] as Any, last = q.looks[q.looks.length - 1], above = noseRound(lie, WAY)[0];
  q.seen = noseNext(q.seen, lie[0].lie, WAY); q.looks.push({ since, seen: q.seen ?? last?.seen ?? 0, round: last ? last.round + wrap(above - last.round) : above, face: f.valid ? f.faceFraction : null } as Eyes);
  const held = q.its.held({ ...q.looks[Math.max(0, q.looks.length - 1 - Math.round(REACTION / STEP))], since }) as Any; let trim = 0;
  if (!q.trimmed) { if (speedThroughWater(board, water, sample) >= 4.4) q.trimmed = true; else trim = 1; }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: WAY * held.stick, ...(held.crouch ? { crouch: 1 } : {}), ...(held.compress ? { compress: 1 } : {}), ...(trim ? { trim } : {}) });
  const down = !session.rider.attached;
  if (tick % EVERY === 0 || down) {
    const c = board.centerOfMass, v = board.velocity, u = water.sampleAt(c.x, c.y, c.z, sample);
    q.rows.push([r(since, 2), r(c.x), r(c.y), r(c.z), r(v.x), r(v.y), r(v.z), r(above, 1), rider.attached ? r(rider.balanceReserve ?? 1, 3) : 0, r(u.slopeX, 3), r(u.slopeZ, 3), r(u.flowX), r(u.flowY), r(u.flowZ)]);
  }
  if (down) { q.fell = t; q.cause = session.separation ?? '?'; }
  if (!down && since < MEET.hold) return false;
  surfers.push({ wave: q.wave, hand: q.hand, placed: r(q.placed, 3), fell: q.fell === undefined ? null : r(q.fell, 3), cause: q.cause ?? null, from: q.from, rows: q.rows });
  return true;
}
// ---- 3. wide tapes with the places at the reef (`reef.ts`; its clock was the usual surfer's stand, here it is the moment the crest passes z -150 40 m along, which a wave has whoever catches it)
const ALONGS = [35, 40, 45, 50, 55], ZS = [-183, -179, -175, -170, -165], MID = 1;
interface Wave { n: number; placed: number; crests: number[]; pace: number; begun?: number; mid?: number; tape?: Tape; shut?: boolean; swimmer?: Swimmer; pop?: number; stand?: number; gone?: boolean }
const waves: Wave[] = [], watch = new Watch(sea), table: Record<string, Record<string, [number, number, number]>> = {}, told: Any[] = [];
/** The crest followed along one column: the highest water within a metre of where it must be now. */
const follow = (x: number, z: number): number => { let best = -Infinity, at = z; for (let k = -10; k <= 10; k += 1) { const y = water.surfaceAt(x, z + 0.1 * k); if (y > best) { best = y; at = z + 0.1 * k; } } return at; };
function tapes(w: Wave, now: number): void {
  if (!w.shut) {
    const before = w.crests[0]; w.crests = w.crests.map((z, k) => follow(startX + WAY * ALONGS[k], z + 0.7 * w.pace * STEP)); w.pace += 0.02 * ((w.crests[0] - before) / STEP - w.pace);
    if (w.mid === undefined && w.crests[MID] >= -150) w.mid = now;
    if (KEEP.includes(w.n)) {
      ALONGS.forEach((along, k) => { for (const z of ZS) {
        const name = `a${along}z${-z}`; if (table[w.n]?.[name] || w.crests[k] < z - 36) continue;
        if (!w.tape) { w.tape = new Tape(sim, OUT, { seed: SEED, wave: w.n, placed: now, startX, startZ }); w.begun = now; }
        (table[w.n] ??= {})[name] = [along, z - startZ, now - w.begun!];
      } });
    }
    if (w.tape) {
      w.tape.frame(-14, 84, w.mid === undefined ? -252 : Math.min(...w.crests) - 75, -72);
      if (w.mid !== undefined && now - w.mid >= 7) { w.tape.close(w.mid - w.begun!); w.shut = true; }
    } else if (w.mid !== undefined && now - w.mid >= 7) w.shut = true;
  }
  // The usual surfer, who only tells when the wave is caught at the game's own start.
  if (!w.gone) {
    const p = w.swimmer!, t = now - w.placed;
    if (w.pop === undefined) { const c = p.step(t); if (c === 'lost') w.gone = true; if (c !== 'pop') return; w.pop = now; }
    p.session.step(STEP, water, { paddle: false, sprint: false, popUp: w.pop === now, steer: 0 });
    if (p.session.phase === 'standing') { w.stand = now; w.gone = true; } else if (now - w.pop > 3) w.gone = true;
  }
}
const end = s.time + PERIODS * config.peakPeriod, first = s.time; let quiet = 0;
while (s.time < end || met.length || quiet < TAIL || waves.some((w) => KEEP.includes(w.n) && !w.shut)) {
  sim.step(STEP); tick += 1; const now = s.time;
  if (now >= end) quiet += STEP;
  sea.physical.withSurfaceNodeCache(() => {
    if (now < end && watch.crest(now)) waves.push({ n: waves.length + 1, placed: now, crests: ALONGS.map(() => startZ - 36), pace: 8, swimmer: new Swimmer(sea) });
    if (now < end) meet();
    for (const w of waves) tapes(w, now);
    for (let k = met.length - 1; k >= 0; k -= 1) if (rideMet(met[k])) met.splice(k, 1);
    return undefined;
  });
  if (tick % EVERY === 0) picture();
  if (now > 400) throw new Error('too long');
}
closeSync(fd);
for (const w of waves) told.push({ wave: w.n, placed: r(w.placed, 3), mid: w.mid === undefined ? null : r(w.mid, 3), pop: w.pop === undefined ? null : r(w.pop, 3), stand: w.stand === undefined ? null : r(w.stand, 3), taped: !!w.tape });
writeFileSync(`${OUT}/places.json`, JSON.stringify(table));
// `way.ts` reads the address, the swell and the seed of a folder of tapes from this name.
writeFileSync(`${OUT}/sea.json`, JSON.stringify({ address, swell: SWELL, seed: SEED, hs: config.significantHeight, tp: config.peakPeriod, reefFace: CANYON_TERRACE.reefFace, seaward: Number(E.SEAWARD ?? 14), dx: s.dx, first, start: [startX, startZ], x0: X0, z0: Z0, w: W, d: D, bytes: buf.length, lanesAt: size + pad, still, times, waves: told, surfers }));
console.log(`${OUT}: reefFace ${CANYON_TERRACE.reefFace}, ${waves.length} waves, ${surfers.length} put down, ${times.length} pictures ${times[0]} to ${times.at(-1)} s, ${((Date.now() - began) / 60000).toFixed(1)} min | ` + told.map((w) => `${w.wave}: ${w.placed} mid ${w.mid} stand ${w.stand}${w.taped ? ' T' : ''}`).join('; '));
