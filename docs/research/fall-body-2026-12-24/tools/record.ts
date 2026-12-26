/**
 * Falls on recorded water. The Canyon's sea is stepped once; the filmed falls are ridden in it by the game's own surfer, as in the film, and more
 * surfers lie at the starts of the count of climbs (`wipeout-2026-12-24/tools/count.ts`) and ride as it does. For each surfer who falls the water is
 * kept, every step from the placement to FOLLOW s after the fall, with the keys pressed (`seaRecord.ts`), so that any fallen body can go through the
 * same fall again in seconds (`falls.ts`). The surfers but the filmed one read the water and never push it.
 * Env: OUT (folder), KEYS, ADDRESS, SWELL, SEED, RIDES (the filmed rides' files, by comma; may be empty), UNTIL (s of the sea), STARTS ("x:z,..."), STYLES, FOLLOW, MAX (surfers kept), AFTER (nobody lies down before this second of the sea).
 */
import '../../../../scripts/stability-location';
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';
import { backKeys, copyInto, copyRide, makeWater, STEP } from './common';
import { LipFile, lipNear, LipPieces } from './lipRecord';
import { SeaRecorder } from './seaRecord';

type Any = any;
const E = process.env, DEG = 180 / Math.PI, OUT = E.OUT!;
mkdirSync(OUT, { recursive: true });
const log = (o: unknown) => appendFileSync(`${OUT}/log.jsonl`, `${JSON.stringify(o)}\n`);
writeFileSync(`${OUT}/log.jsonl`, '');
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const SWELL = E.SWELL ?? 'big', SEED = Number(E.SEED ?? 1), FOLLOW = Number(E.FOLLOW ?? 12), MAX = Number(E.MAX ?? 40), UNTIL = Number(E.UNTIL ?? 125);
const rides = (E.RIDES ? E.RIDES.split(',') : []).map((f) => JSON.parse(readFileSync(f, 'utf8')) as Any).sort((p, q) => p.placed - q.placed);
const config: Any = { ...(surfZoneConfigFor(physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any) as Any, SEED, true) as Any), compute: 'cpu', seed: SEED };
const opts: Any = {}; for (const key of readFileSync(E.KEYS!, 'utf8').trim().split(',').concat('climbWater')) if (config[key] !== undefined) opts[key] = config[key];
const runner: Any = new SurfZoneRunner(config, { rider: true }), sim = runner.simulation, solver = sim.solver, main: Any = runner.session;
runner.setSprayEnabled?.(false);
const water = makeWater(runner.water), CUE = config.cueLater === 'on', way = -1;
const direction = (config.directionDegrees * Math.PI) / 180, gaugeOf = () => new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) });
const strikes = !runner.contactQueries;
writeFileSync(`${OUT}/sea.json`, JSON.stringify({ swell: SWELL, seed: SEED, opts, search: (globalThis as Any).location.search, contact: !strikes, thrown: Boolean(sim.crash?.thrown) }));
log({ kind: 'control', t: solver.time, dx: solver.dx, nx: solver.nx, nz: solver.nz, contact: !strikes });

const vs = createWaterSample(), nose = new Vector3();
/** One way of riding one placement: its keys, step by step, and where the board and the head were (rounded to nothing), to check the replay against. */
interface Rider { style: string; session: Any; gauge: WaveFrameGauge; seen: boolean; sprint: boolean; popAt?: number; standAt?: number; trimmed?: boolean; arrival?: number; keys: ReturnType<typeof backKeys>; inputs: Any[]; track: number[]; fell?: number; cause?: string; done?: boolean }
interface Group { name: string; n: number; placed: number; place: Any; ride?: Any; rec: SeaRecorder; lip: LipFile; riders: Rider[]; frames: number; time?: number }
let groups: Group[] = [], made = 0, kept = 0;
const rider = (style: string, session: Any): Rider => ({ style, session, gauge: gaugeOf(), seen: false, sprint: false, keys: backKeys(), inputs: [], track: [] });
const short = (i: Any) => Object.fromEntries(Object.entries(i).filter(([, v]) => v !== false && v !== 0 && v !== undefined));

/** What the player presses this step: `count.ts`'s and the film's driver. */
function press(q: Rider, g: Group): Any {
  const { session } = q, { board } = session, t = solver.time - g.placed;
  if (q.fell !== undefined) return { paddle: false, steer: 0, ...q.keys(solver.time - STEP - q.fell, session.rider.attached, session.recovery.state !== 'free') };
  const f = q.gauge.update(runner.water, board.centerOfMass, board.velocity, STEP, 55), prone = session.phase === 'prone';
  if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) q.seen = true;
  if (q.arrival === undefined && q.seen && f.valid && f.aheadOfCrest <= 0.5 && f.crestSpeed > 2) q.arrival = t;
  const closing = f.crestSpeed - f.speedShoreward, to = q.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(f)), cue = prone && playerCue(today, today && CUE ? speedThroughWater(board, water, vs) : 0, CUE);
  if (prone && q.popAt === undefined && q.seen && to <= 2) q.sprint = true;
  const pop = prone && q.popAt === undefined && q.seen && cue; if (pop) q.popAt = t;
  const input: Any = { paddle: prone && !pop && q.popAt === undefined, sprint: prone && q.sprint && !pop, popUp: pop, steer: 0 };
  if (session.phase === 'standing') {
    q.standAt ??= t; const since = t - q.standAt; nose.set(0, 0, 1).applyQuaternion(board.orientation); const off = way * Math.atan2(nose.x, nose.z) * DEG;
    if (since >= 0.2) input.compress = 1;
    if (!q.trimmed) { if (speedThroughWater(board, water, vs) >= 4.4) q.trimmed = true; else input.trim = 1; }
    if (since >= 1) input.steer = q.style === 'along' ? (off < 47 ? way : off > 67 ? -way : 0) : -way;
  }
  return input;
}
let lipRows: number[] = [];
const pieces = new LipPieces(solver.dx);
const note = (q: Rider, input: Any) => {
  const { session } = q, b = session.board.position, on = session.rider.attached, h = on ? session.renderPoint(2, nose) : session.surfer.nodes[2].position;
  q.inputs.push(short(input)); q.track.push(b.x, b.y, b.z, h.x, h.y, h.z);
  if (q.fell === undefined && !on) { q.fell = solver.time; q.cause = session.separation; }
};
function frame(g: Group): void {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  const take = (p: Vector3) => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); };
  const near: Vector3[] = [];
  if (g.time === undefined && !g.ride) near.push(new Vector3(g.place.x, 0, g.place.z));
  else for (const q of g.riders) if (!q.done) { near.push(q.session.board.position); if (!q.session.rider.attached) near.push(q.session.surfer.nodes[0].position); }
  near.forEach(take);
  g.rec.frame(x0 - 11, x1 + 11, z0 - 14, z1 + 14); g.lip.frame(strikes ? (lipRows = lipNear(sim.lip, near, 4)) : []); g.frames += 1;
}
/** Over? Then the file is kept if somebody fell. */
function over(g: Group): boolean {
  const t = solver.time - g.placed;
  for (const q of g.riders) if (!q.done) {
    const s = q.session, lost = s.board.outsideDomain || (s.surfer.active && s.surfer.outsideDomain);
    if (lost || (q.fell !== undefined ? solver.time - q.fell >= FOLLOW : (q.standAt !== undefined && t - q.standAt > 9) || (q.standAt === undefined && ((q.arrival !== undefined && t > q.arrival + 4) || t > 24)))) q.done = true;
  }
  if (g.riders.some((q) => !q.done)) return false;
  const falls = g.riders.filter((q) => q.fell !== undefined && q.popAt !== undefined);
  g.rec.close(falls.length ? falls[0].fell! - g.placed : undefined); g.lip.close(); if (!falls.length) rmSync(`${OUT}/w${g.n}.lip`);
  if (falls.length) { kept += 1; writeFileSync(`${OUT}/w${g.n}.ride.json`, JSON.stringify({ name: g.name, placed: g.placed, place: g.place, time: g.time, riders: falls.map(({ style, popAt, standAt, fell, cause, inputs, track }) => ({ style, popAt, standAt, fell: fell! - g.placed, cause, inputs, track })) })); }
  for (const q of g.riders) log({ kind: 'ride', n: g.n, name: g.name, style: q.style, placed: g.placed, pop: q.popAt, stand: q.standAt, fell: q.fell === undefined ? null : q.fell - g.placed, cause: q.cause, kept: falls.includes(q), frames: g.frames });
  return true;
}

// The game's surfer steps inside the runner's own step: the water is kept there, as that surfer finds it, before it is pushed; the others step on the same water.
let mainIn: Any, mainLater = () => {}; const ship = main.step.bind(main);
main.step = (dt: number, w: Any, input: Any) => {
  const lips = groups.map((g) => { frame(g); return lipRows; });
  const born: [Group, Rider][] = [];
  for (const [k, g] of groups.entries()) for (const q of g.riders) if (!q.done && q.session !== main) {
    if (g.time === undefined) { q.session.place(g.place, water); g.time = q.session.time; }
    const input: Any = press(q, g); q.session.step(STEP, water, input); pieces.rows = lips[k]; if (strikes) q.session.strike(pieces); note(q, input);
    if (q.style === '' && q.popAt !== undefined) {
      const styles = (E.STYLES ?? 'along,left').split(',');
      styles.forEach((style, k) => { if (k === 0) { q.style = style; return; } const session: Any = new RideSession(opts), copy = rider(style, session); copyRide(q.session, session, water); copyInto(q.gauge, copy.gauge, new Map()); Object.assign(copy, { seen: q.seen, sprint: q.sprint, popAt: q.popAt, standAt: q.standAt, trimmed: q.trimmed, arrival: q.arrival, inputs: q.inputs.slice(), track: q.track.slice() }); born.push([g, copy]); });
    }
  }
  for (const [g, q] of born) g.riders.push(q);
  for (const g of groups) if (g.ride) g.time ??= main.time;
  ship(dt, w, input);
  mainLater = () => { for (const g of groups) for (const q of g.riders) if (q.session === main && !q.done) note(q, mainIn); };
};

const focus = sim.breakPoint(), starts = (E.STARTS ?? '').split(',').filter(Boolean).map((s) => { const [x, z] = s.split(':').map(Number); return { x, z }; });
const span = Math.round((0.5 * config.peakPeriod) / STEP), history = starts.map(() => [] as number[]), last = starts.map(() => -1e9);
const wall = Date.now(); let said = 0; void focus;
const newGroup = (name: string, place: Any, session: Any, style: string, ride?: Any) => { made += 1; groups.push({ name, n: made, placed: solver.time, place, ride, lip: new LipFile(`${OUT}/w${made}.lip`), rec: new SeaRecorder(sim, OUT, { seed: SEED, wave: made, placed: solver.time, startX: place.x, startZ: place.z }), riders: [rider(style, session)], frames: 0 }); };
while (solver.time < UNTIL || groups.length) {
  const tick = Math.round(solver.time / STEP), filmed = groups.find((g) => g.ride), next = rides[0];
  let input: Any = { paddle: false, popUp: false, steer: 0, retry: false };
  if (next && tick >= Math.round(next.placed / STEP) - 1 && !filmed) {
    // As the film's: placed on this step, already paddling.
    rides.shift(); input = { paddle: true, sprint: false, popUp: false, steer: 0, retry: false, place: next.placement };
    made += 1;
    const g: Group = { name: next.name, n: made, placed: solver.time + STEP, place: next.placement, ride: next, lip: new LipFile(`${OUT}/w${made}.lip`), rec: new SeaRecorder(sim, OUT, { seed: SEED, wave: made, placed: solver.time + STEP, startX: next.placement.x, startZ: next.placement.z }), riders: [rider('film', main)], frames: 0 };
    groups.push(g); mainIn = { paddle: true };
  } else if (filmed && !filmed.riders[0].done) { input = { ...filmPress(filmed.riders[0], filmed.ride), retry: false }; mainIn = input; }
  runner.advance(1, { ...input, seesWhite: true }); mainLater(); mainLater = () => {};
  const t = solver.time;
  if (t < UNTIL - FOLLOW - 8 && kept < MAX) starts.forEach((at, i) => {
    const h = history[i]; h.push(water.surfaceAt(at.x, at.z - 36)); if (h.length > span) h.shift(); const n = h.length;
    if (!(n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - last[i] > 0.4 * config.peakPeriod)) return;
    last[i] = t; if (t < Number(E.AFTER ?? 0)) return; const place = { x: at.x, z: at.z, heading: 0, speed: 0, phase: 'prone' }, session: Any = new RideSession(opts); newGroup(`s${i} t${t.toFixed(1)}`, place, session, '');
  });
  groups = groups.filter((g) => !over(g));
  if (t - said >= 5) { said = t; log({ kind: 'at', t, wall: (Date.now() - wall) / 1000, groups: groups.length, kept }); }
}
log({ kind: 'done', kept, wall: (Date.now() - wall) / 1000 });

/** The film's driver (`surferFilm.ts`, `sea.ts`), a step ahead of the water as it is there. */
function filmPress(q: Rider, ride: Any): Any {
  const t = solver.time + STEP, { board } = main, frame = q.gauge.update(runner.water, board.centerOfMass, board.velocity, STEP, 55);
  if (q.fell !== undefined) return { paddle: false, sprint: false, popUp: false, steer: 0, ...q.keys(solver.time - q.fell, main.rider.attached, main.recovery.state !== 'free') };
  if (main.phase === 'standing') {
    q.standAt ??= solver.time;
    const s = Math.max(0, t - q.standAt); nose.set(0, 0, 1).applyQuaternion(board.orientation); const off = way * Math.atan2(nose.x, nose.z) * DEG, input: Any = { paddle: false, sprint: false, popUp: false, steer: way * (s < 1 ? 0 : off < ride.along - 8 ? 1 : off > ride.along + 12 ? -1 : 0) };
    for (const [from, value] of ride.compress ?? []) if (s >= from && value > 0) input.compress = value;
    if (ride.trim) { if (!q.trimmed && speedThroughWater(board, runner.water, vs) >= 4.4) q.trimmed = true; if (!q.trimmed) input.trim = 1; }
    return input;
  }
  if (main.phase !== 'prone') return { paddle: false, sprint: false, popUp: false, steer: 0 };
  if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) q.seen = true;
  const closing = frame.crestSpeed - frame.speedShoreward, to = q.seen && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Infinity;
  const today = main.rider.popUpCue || inTakeOffWindow(frame), cue = playerCue(today, today && CUE ? speedThroughWater(board, runner.water, vs) : 0, CUE);
  if (q.popAt === undefined && q.seen && !q.sprint && to <= 2) q.sprint = true;
  const pop = q.popAt === undefined && q.seen && cue; if (pop) q.popAt = t;
  return { paddle: !pop && q.popAt === undefined, sprint: q.sprint && !pop, popUp: pop, steer: 0 };
}
