/**
 * How many climbs roll over after a fall, and how long until the surfer lies ready? The Canyon's sea on the processor, the owner's address. For each wave a surfer lies at every start; at the
 * pop-up they go on as one copy for every style, and stand and ride as in `canyon-straight-2026-12-23/probe/catch.ts` until they fall by themselves. Every such fall goes on as copies: today's climb and `climbWater=board`,
 * each with the get-up key alone (as in the films) and with the swim key held too. The surfers read the water and never push it, so today and new meet the same water to the last bit.
 * Env: SWELL, SEED, PERIODS, STARTS ("x:z,..."), STYLES, FOLLOW (s after the fall), MAX (falls), OUT, KEYS, ADDRESS, GRABS=1 (each grab of the board: `watchGrab`), ARMS (JSON: each arm's name and the options it adds).
 * Rows: control, fall, grab, climb (one a climb), tail (one a copy), done.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { foamFelt } from '../../../../src/wave/testWave';
import { SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';
import { rideLineupAlong, rideLineupOffset } from '../../../../src/wave/SurfZoneSimulation';
import { backKeys, copyFall, copyInto, copyRide, makeWater, STEP, watchGrab, type Grab } from './common';

type Any = any;
const E = process.env, DEG = 180 / Math.PI, emit = (o: unknown) => appendFileSync(E.OUT!, `${JSON.stringify(o)}\n`);
const r = (v: number | undefined, n = 2) => (v === undefined || !Number.isFinite(v) ? null : Number(v.toFixed(n)));
writeFileSync(E.OUT!, '');
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const SWELL = E.SWELL ?? 'medium', SEED = Number(E.SEED ?? 1), FOLLOW = Number(E.FOLLOW ?? 20), MAX = Number(E.MAX ?? 30), ARMS = Object.entries(JSON.parse(E.ARMS ?? '{"today":{},"board":{"climbWater":"board"}}')) as [string, Any][];
const config: Any = { ...(surfZoneConfigFor(physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any) as Any, SEED, true) as Any), compute: 'cpu' };
const opts: Any = {}; for (const key of readFileSync(E.KEYS!, 'utf8').trim().split(',')) if (config[key] !== undefined) opts[key] = config[key];
delete opts.climbWater;
const runner: Any = new SurfZoneRunner(config, { contact: true }), sim = runner.simulation, water = makeWater(runner.water), CUE = config.cueLater === 'on', way = -1;
runner.setSprayEnabled?.(false);
const focus = sim.breakPoint(), game = { x: focus.x + rideLineupAlong(config), z: focus.z - rideLineupOffset(config) };
const starts = (E.STARTS ?? 'today').split(',').map((s) => { if (s === 'today') return game; const [x, z] = s.split(':').map(Number); return { x, z }; });
const STYLES = (E.STYLES ?? 'along,straight,tall,left').split(',');
emit({ kind: 'control', swell: SWELL, seed: SEED, t: sim.solver.time, line: config.canyonLine, opts, arms: ARMS, starts, styles: STYLES, contact: Boolean(runner.contactQueries) });

const vs = createWaterSample(), nose = new Vector3(), up = new Vector3(), head = new Vector3();
interface Surfer { key: string; placed: number; session: Any; gauge: WaveFrameGauge; style: string; seen: boolean; sprint: boolean; popAt?: number; standAt?: number; trimmed?: boolean; arrival?: number }
interface Climb { t: number; deep: number; chest: number; y: number; lie?: number; off?: number; upMin: number; tail: number }
interface Tail { key: string; arm: string; swim: boolean; fell: number; session: Any; keys: ReturnType<typeof backKeys>; climbs: Climb[]; climb?: Climb; hands?: number; headFrom?: number; headUp?: number; held?: number; breath: number; grabs: Grab[] }
let riders: Surfer[] = [], tails: Tail[] = [], falls = 0; const known = new Set<string>();

/** One step of a rider; true once the surfer has fallen from a ride, 'gone' when nothing more will come. */
function ride(q: Surfer): true | 'gone' | undefined {
  const { session } = q, { board } = session, t = sim.solver.time - q.placed, p = board.centerOfMass;
  const f = q.gauge.update(water, p, board.velocity, STEP, 55), prone = session.phase === 'prone';
  if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) q.seen = true;
  if (q.arrival === undefined && q.seen && f.valid && f.aheadOfCrest <= 0.5 && f.crestSpeed > 2) q.arrival = t;
  const closing = f.crestSpeed - f.speedShoreward, to = q.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(f)), cue = prone && playerCue(today, today && CUE ? speedThroughWater(board, water, vs) : 0, CUE);
  if (prone && q.popAt === undefined && to <= 2) q.sprint = true;
  const pop = prone && q.popAt === undefined && q.seen && cue; if (pop) q.popAt = t;
  const input: Any = { paddle: prone && !pop && q.popAt === undefined, sprint: prone && q.sprint && !pop, popUp: pop, steer: 0 };
  if (session.phase === 'standing') {
    const since = t - q.standAt!; nose.set(0, 0, 1).applyQuaternion(board.orientation); const off = way * Math.atan2(nose.x, nose.z) * DEG;
    if (q.style !== 'tall' && since >= 0.2) input.compress = 1;
    if (!q.trimmed) { if (speedThroughWater(board, water, vs) >= 4.4) q.trimmed = true; else input.trim = 1; }
    if (since >= 1) input.steer = q.style === 'along' || q.style === 'tall' ? (off < 47 ? way : off > 67 ? -way : 0) : q.style === 'left' ? -way : 0;
  }
  session.step(STEP, water, input);
  if (session.phase === 'standing' && q.standAt === undefined) q.standAt = t;
  if (!session.rider.attached) return q.popAt !== undefined ? true : 'gone';
  if (session.board.outsideDomain || (q.standAt !== undefined && t - q.standAt > 12)) return 'gone';
  if (q.standAt === undefined && ((q.arrival !== undefined && t > q.arrival + 4) || t > 24)) return 'gone';
  return undefined;
}
/** One step of a copy after its fall; true once it has all been seen. */
function back(q: Tail): boolean {
  const { session } = q, { board, rider, surfer } = session, since = sim.solver.time - STEP - q.fell, on = rider.attached, wasClimbing = on && rider.climbingOn;
  const lay = on && !wasClimbing, keys = q.keys(since, on, session.recovery.state !== 'free');
  session.step(STEP, water, { paddle: q.swim && since >= 1 && !lay, steer: 0, ...keys });
  const t = since + STEP, now = rider.attached, p = board.centerOfMass, deep = (v: Vector3) => water.surfaceAt(v.x, v.z) - v.y;
  if (q.hands === undefined && session.recovery.state !== 'free') q.hands = t;
  up.set(0, 1, 0).applyQuaternion(board.orientation); nose.set(0, 0, 1).applyQuaternion(board.orientation);
  if (now && !on) { q.climb = { t, deep: deep(p), chest: deep(session.renderPoint(1, head)), y: up.y, upMin: 1, tail: -9 }; q.climbs.push(q.climb); }
  const c = q.climb;
  if (c) {
    if (now && !rider.climbingOn && c.lie === undefined) c.lie = t;
    if (!now && c.off === undefined) c.off = t;
    // Over: the deck's normal past 60 degrees from the vertical between the climb's start and 2 s after the lie or the fall off (`climb-under/tools/climbs.py`).
    if (c.off === undefined || t <= c.off + 1e-6) { c.upMin = Math.min(c.upMin, up.y); if (t < (c.lie ?? Infinity) + 2) c.tail = Math.max(c.tail, deep(nose.multiplyScalar(-0.889).add(p))); }
    if (c.lie !== undefined && t >= c.lie + 2 && c.off === undefined && q.held === undefined) { q.held = c.lie; emitClimb(q, c); q.climb = undefined; }
    else if (c.off !== undefined) { emitClimb(q, c); q.climb = undefined; }
  }
  // From the first climb on: since when the head has been above the water, and for a whole second, on the board.
  if (q.climbs.length && q.headUp === undefined) {
    if (now && deep(session.renderPoint(2, head)) < 0) { q.headFrom ??= t; if (t >= q.headFrom + 1) q.headUp = q.headFrom; } else q.headFrom = undefined;
  }
  q.breath = Math.min(q.breath, session.breath.level);
  const out = board.outsideDomain || (surfer.active && surfer.outsideDomain) || !Number.isFinite(p.x + p.y + p.z);
  const end = out || t >= FOLLOW || (q.held !== undefined && q.headUp !== undefined && !q.climb);
  if (end) {
    q.grabs.forEach((g, i) => emit({ kind: 'grab', fall: q.key, arm: q.arm, swim: q.swim, n: i + 1, ...JSON.parse(JSON.stringify(g, (_, v) => (typeof v === 'number' ? r(v, 3) : v))) }));
    if (q.climb) emitClimb(q, q.climb);
    emit({ kind: 'tail', fall: q.key, arm: q.arm, swim: q.swim, hands: r(q.hands), climbs: q.climbs.length, over: q.climbs.filter((k) => k.upMin < 0.5).length, firstLie: r(q.climbs.find((k) => k.lie !== undefined)?.lie), held: r(q.held), headUp: r(q.headUp), tail: r(q.climbs[0]?.tail), breath: r(q.breath), out, t: r(t) });
  }
  return end;
}
const emitClimb = (q: Tail, c: Climb) => emit({ kind: 'climb', fall: q.key, arm: q.arm, swim: q.swim, n: q.climbs.indexOf(c) + 1, t: r(c.t), deep: r(c.deep), chest: r(c.chest), up0: r(c.y), lie: r(c.lie), off: r(c.off), upMin: r(c.upMin, 3), over: c.upMin < 0.5, tail: r(c.tail) });

const span = Math.round((0.5 * config.peakPeriod) / STEP), history = starts.map(() => [] as number[]), last = starts.map(() => -1e9), wave = starts.map(() => 0);
const end = sim.solver.time + Number(E.PERIODS ?? 6) * config.peakPeriod, wall = Date.now(), strikes = foamFelt(config) && !runner.contactQueries;
while (sim.solver.time < end || riders.length || tails.length) {
  runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false }); const t = sim.solver.time;
  runner.water.withSurfaceNodeCache(() => {
    if (t < end && falls < MAX) starts.forEach((at, i) => {
      const h = history[i]; h.push(water.surfaceAt(at.x, at.z - 36)); if (h.length > span) h.shift(); const n = h.length;
      if (!(n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - last[i] > 0.4 * config.peakPeriod)) return;
      last[i] = t; wave[i] += 1;
      {
        const session: Any = new RideSession(opts); session.place({ x: at.x, z: at.z, heading: 0, speed: 0, phase: 'prone' }, water);
        riders.push({ key: `${SWELL}${SEED} w${wave[i]} s${i}`, placed: t, session, gauge: new WaveFrameGauge({ directionX: 0, directionZ: 1 }), style: '', seen: false, sprint: false });
      }
    });
    tails = tails.filter((q) => { const on = !back(q); if (on && strikes) q.session.strike(sim.lip); return on; });
    const born: Surfer[] = [];
    riders = riders.filter((q) => {
      const state = ride(q);
      if (q.style === '') {
        if (q.popAt === undefined) return state === undefined;
        // The press for the pop-up was this step's: from here the styles differ. The first style goes twice, the second time only to show that a copy rides on as the original does.
        STYLES.concat('twin').forEach((style, k) => {
          let { session, gauge } = q;
          if (k > 0) { session = new RideSession(opts); copyRide(q.session, session, water); gauge = new WaveFrameGauge({ directionX: 0, directionZ: 1 }); copyInto(q.gauge, gauge, new Map()); }
          born.push({ ...q, key: `${q.key} ${style}`, style: style === 'twin' ? STYLES[0] : style, session, gauge });
        });
        return false;
      }
      if (state === undefined) return true; if (state === 'gone') return false;
      const { session } = q, c = session.board.centerOfMass, same = `${r(c.x, 4)} ${r(c.z, 4)} ${r(t, 3)}`;
      if (q.key.endsWith('twin')) { emit({ kind: 'twin', fall: q.key, same: known.has(same) }); return false; }
      // Styles that fall before they differ fall alike: counted once.
      if (known.has(same)) return false; known.add(same); if (falls >= MAX) return false; falls += 1;
      emit({ kind: 'fall', fall: q.key, start: q.key.match(/ s(\d+) /)![1], placed: r(q.placed), t: r(t), stood: q.standAt === undefined ? null : r(t - q.placed - q.standAt), x: r(c.x), z: r(c.z), cause: session.separation });
      for (const swim of [false, true]) for (const [arm, extra] of ARMS) {
        const s: Any = new RideSession({ ...opts, ...extra }); copyFall(session, s, water); const grabs = E.GRABS ? watchGrab(s, () => sim.solver.time - t) : []; tails.push({ grabs, key: q.key, arm, swim, fell: t, session: s, keys: backKeys(), climbs: [], breath: 1 });
      }
      return false;
    }).concat(born);
  });
}
emit({ kind: 'done', falls, wall: (Date.now() - wall) / 1000 });
