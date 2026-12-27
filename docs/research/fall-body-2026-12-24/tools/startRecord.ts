/**
 * As `record.ts`, for the start of a fall on today's game: one file a surfer (`startSea.ts`, with the steep wall), the switches of the game's own address, more ways to ride. The surfers read the
 * water and never push it. From the pop-up on each way is a copy of the one who paddled in; ways that ride the same and fall in the same step are kept once.
 * Env: OUT, KEYS (the switches `RideSession` takes, by comma), ADDRESS (a file), SWELL, SEED, UNTIL (s of the sea), STARTS ("x:z,..."), STYLES (of WAYS), FOLLOW (s after the fall), MB (the most it writes),
 * FILM (a ride of the surf film, `<name>.ride.json`, with SEA, its kept sea: then only that one surfer, the game's own, who pushes the water; HAND, the module with its hand).
 */
import '../../../../scripts/stability-location';
import { appendFileSync, constants, copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater, STEEP_CELL } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState } from '../../../../src/wave/surfZoneState';
import { backKeys, copyInto, copyRide, STEP } from './common';
import { LipFile, lipNear, LipPieces } from './lipRecord';
import { roundSea, SeaWriter } from './startSea';

type Any = any;
const E = process.env, DEG = 180 / Math.PI, OUT = E.OUT!, CLONE = constants.COPYFILE_FICLONE;
mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/log.jsonl`, '');
const log = (o: unknown) => appendFileSync(`${OUT}/log.jsonl`, `${JSON.stringify(o)}\n`);
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const SWELL = E.SWELL ?? 'big', SEED = Number(E.SEED ?? 1), FOLLOW = Number(E.FOLLOW ?? 10), UNTIL = Number(E.UNTIL ?? 125), MOST = Number(E.MB ?? 600) * 1e6;
const config: Any = { ...(surfZoneConfigFor(physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any) as Any, SEED, true) as Any), compute: 'cpu', seed: SEED };
const opts: Any = {}; for (const key of readFileSync(E.KEYS!, 'utf8').trim().split(',')) if (config[key] !== undefined) opts[key] = config[key];
const runner: Any = new SurfZoneRunner(config, { rider: true }), sim = runner.simulation, solver = sim.solver, main: Any = runner.session, CUE = config.cueLater === 'on', way = -1;
runner.setSprayEnabled?.(false);
if (runner.contactQueries) throw new Error('the lip strikes through the contact here');
/** A surfer's own reading of the sea: its places are kept to itself (`steepCell`), and it pushes nothing. */
const ownWater = (): Any => { const water: Any = new PhysicalSurfWater(solver, (runner.water as Any).options); water.addReaction = () => {}; return water; };
/** What the hands see: water of their own, so that looking changes nothing in the surfer's (a step's first question decides the wall's cells). */
const eye = ownWater();
const direction = (config.directionDegrees * Math.PI) / 180;
writeFileSync(`${OUT}/sea.json`, JSON.stringify({ swell: SWELL, seed: SEED, opts, search: (globalThis as Any).location.search, contact: false }));
log({ kind: 'control', t: solver.time, dx: solver.dx, nx: solver.nx, nz: solver.nz });

/** The ways to ride, from the stand on: the stance held, the stick, both by seconds since the stand and how far the nose is off the beach. */
const WAYS: Record<string, (since: number, off: number, input: Any) => void> = {
  along: (s, off, i) => { if (s >= 0.2) i.compress = 1; if (s >= 1) i.steer = off < 47 ? way : off > 67 ? -way : 0; },
  left: (s, off, i) => { if (s >= 0.2) i.compress = 1; if (s >= 1) i.steer = -way; },
  tall: (s, off, i) => { if (s >= 0.5) i.steer = off < 47 ? way : off > 67 ? -way : 0; },
  low: (s, off, i) => { if (s >= 0.2) i.crouch = 1; if (s >= 0.6) i.steer = off < 60 ? way : -way; },
};
interface Surfer { style: string; n: number; session: Any; water: Any; gauge: WaveFrameGauge; name: string; place: Any; placed: number; time?: number; seen: boolean; sprint: boolean; popAt?: number; standAt?: number; trimmed?: boolean; arrival?: number; keys: ReturnType<typeof backKeys>; inputs: Any[]; track: number[]; sea: SeaWriter; lip: LipFile; fell?: number; cause?: string }
let surfers: Surfer[] = [], made = 0, kept = 0, wrote = 0;
const nose = new Vector3(), vs = createWaterSample(), pieces = new LipPieces(solver.dx), short = (i: Any) => Object.fromEntries(Object.entries(i).filter(([, v]) => v !== false && v !== 0 && v !== undefined));
const gaugeOf = () => new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) });

function press(q: Surfer): Any {
  const { session } = q, water = eye, { board } = session, t = solver.time - q.placed;
  if (q.fell !== undefined) return { paddle: false, steer: 0, ...q.keys(solver.time - STEP - q.fell, session.rider.attached, session.recovery.state !== 'free') };
  const f = q.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55), prone = session.phase === 'prone';
  if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) q.seen = true;
  if (q.arrival === undefined && q.seen && f.valid && f.aheadOfCrest <= 0.5 && f.crestSpeed > 2) q.arrival = t;
  const closing = f.crestSpeed - f.speedShoreward, to = q.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
  const today = prone && (session.rider.popUpCue || inTakeOffWindow(f)), cue = prone && playerCue(today, today && CUE ? speedThroughWater(board, water, vs) : 0, CUE);
  if (prone && q.popAt === undefined && q.seen && to <= 2) q.sprint = true;
  const pop = prone && q.popAt === undefined && q.seen && cue; if (pop) q.popAt = t;
  const input: Any = { paddle: prone && !pop && q.popAt === undefined, sprint: prone && q.sprint && !pop, popUp: pop, steer: 0 };
  if (session.phase === 'standing') {
    q.standAt ??= t; nose.set(0, 0, 1).applyQuaternion(board.orientation);
    if (!q.trimmed) { if (speedThroughWater(board, water, vs) >= 4.4) q.trimmed = true; else input.trim = 1; }
    WAYS[q.style]?.(t - q.standAt, way * Math.atan2(nose.x, nose.z) * DEG, input);
  }
  return input;
}
/** One step of the game's own order (`SurfZoneRunner`): the wall's cells go with the body, the heights are found once. */
function ride(q: Surfer, input: Any): void {
  const { session, water } = q;
  water.steepCell = session.phase === 'fallen' ? STEEP_CELL.fallen : STEEP_CELL.riding; water.steepGoesWith(session.board.velocity);
  water.withSurfaceNodeCache(() => session.step(STEP, water, input));
}
function note(q: Surfer, input: Any): void {
  const { session } = q, b = session.board.position, on = session.rider.attached, h = on ? session.renderPoint(2, nose) : session.surfer.nodes[2].position;
  q.inputs.push(short(input)); q.track.push(b.x, b.y, b.z, h.x, h.y, h.z);
  if (q.fell === undefined && !on) { q.fell = solver.time; q.cause = session.separation; }
}
function frame(q: Surfer): number[] {
  const near: Vector3[] = q.time === undefined ? [new Vector3(q.place.x, 0, q.place.z)] : [q.session.board.position]; if (q.time !== undefined && !q.session.rider.attached) near.push(q.session.surfer.nodes[0].position);
  const x = near.map((p) => p.x), z = near.map((p) => p.z), before = q.sea.head.bytes;
  q.sea.frame(Math.min(...x) - 7, Math.max(...x) + 7, Math.min(...z) - 13, Math.max(...z) + 13); wrote += q.sea.head.bytes - before;
  const rows = lipNear(sim.lip, near, 4); q.lip.frame(rows); return rows;
}
function over(q: Surfer, others: Surfer[]): boolean {
  const t = solver.time - q.placed, s = q.session, lost = s.board.outsideDomain || (s.surfer.active && s.surfer.outsideDomain);
  // A way that falls as another did is the same ride: once is enough.
  const twin = q.fell !== undefined && others.some((o) => o !== q && o.name === q.name && o.fell === q.fell && o.style < q.style && o.track.length === q.track.length && o.track.every((v, i) => v === q.track[i]));
  if (!(twin || lost || (q.fell !== undefined ? solver.time - q.fell >= FOLLOW : (q.standAt !== undefined && t - q.standAt > (E.FILM ? 25 : 12)) || (q.standAt === undefined && ((q.arrival !== undefined && t > q.arrival + 4) || t > 24))))) return false;
  const keep = !twin && !lost && q.fell !== undefined && q.popAt !== undefined;
  q.sea.close(keep); q.lip.close();
  if (keep) { kept += 1; writeFileSync(`${OUT}/w${q.n}.ride.json`, JSON.stringify({ name: q.name, placed: q.placed, place: q.place, time: q.time, riders: [{ style: q.style, popAt: q.popAt, standAt: q.standAt, fell: q.fell! - q.placed, cause: q.cause, inputs: q.inputs, track: q.track }] })); }
  else { rmSync(`${OUT}/w${q.n}.bin`); rmSync(`${OUT}/w${q.n}.lip`); }
  log({ kind: 'ride', n: q.n, name: q.name, style: q.style, placed: q.placed, stand: q.standAt, fell: q.fell === undefined ? null : q.fell - q.placed, cause: q.cause, kept: keep, twin, lost, MB: Math.round(q.sea.head.bytes / 1e6) });
  return true;
}
const wall = Date.now(); let said = 0;
const lie = (name: string, place: Any, session: Any, water: Any, placed: number): Surfer => { made += 1; return { style: '', n: made, session, water, gauge: gaugeOf(), name, place, placed, seen: false, sprint: false, keys: backKeys(), inputs: [], track: [], sea: new SeaWriter(sim, `${OUT}/w${made}`), lip: new LipFile(`${OUT}/w${made}.lip`) }; };

if (E.FILM) {
  const film = JSON.parse(readFileSync(E.FILM, 'utf8')) as Any, { SurfHand } = await import(E.HAND!) as Any;
  sim.importState(decodeSurfZoneState(new Uint8Array(Buffer.from((JSON.parse(readFileSync(E.SEA!, 'utf8')) as Any).sea, 'base64'))));
  while (Math.round(solver.time / STEP) < Math.round(film.placed / STEP) - 1) runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false });
  const hand = new SurfHand(runner, { placed: film.placed, start: film.start, hand: film.hand }), q = lie('film', hand.placement, main, runner.water, solver.time + STEP), own = main.step;
  q.style = 'film'; q.popAt = 0;
  // The hand decides within the surfer's own step: the water is rounded and kept before, and what it pressed is read after.
  const keys = backKeys();
  main.step = (dt: number, w: Any, input: Any) => { roundSea(sim); frame(q); q.time ??= main.time; own.call(main, dt, w, input); };
  const decide = hand.decide.bind(hand);
  hand.decide = (s: Any) => { const i = decide(s, eye); q.last = q.fell === undefined ? i : { ...i, ...keys(solver.time - STEP - q.fell, s.rider.attached, s.recovery.state !== 'free') }; return q.last; };
  for (let k = 0; ; k += 1) {
    runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false, seesWhite: true, ...(k === 0 ? { place: hand.placement } : {}) });
    note(q, (q as Any).last); q.standAt ??= hand.standAt;
    if (over(q, []) ) break;
    if (k % 300 === 0) log({ kind: 'at', t: solver.time, wall: (Date.now() - wall) / 1000 });
  }
  log({ kind: 'done', kept, wall: (Date.now() - wall) / 1000, apart: Math.max(...film.rows.slice(0, 1400).map((r: number[], i: number) => (q.track[6 * i] === undefined ? 0 : Math.abs(r[2] - q.track[6 * i])))) });
  process.exit(0);
}

// The others ride inside the game's own step: the water is kept there as the game's surfer finds it.
const ship = main.step.bind(main);
main.step = (dt: number, w: Any, input: Any) => {
  roundSea(sim);
  const born: Surfer[] = [];
  for (const q of surfers) {
    const lips = frame(q);
    if (q.time === undefined) { q.session.place(q.place, q.water); q.time = q.session.time; }
    const keys = press(q); ride(q, keys); pieces.rows = lips; q.session.strike(pieces); note(q, keys);
    if (q.style === '' && q.popAt !== undefined) (E.STYLES ?? Object.keys(WAYS).join()).split(',').forEach((style, k) => {
      if (k === 0) { q.style = style; return; }
      made += 1; const to = `${OUT}/w${made}`, from = `${OUT}/w${q.n}`; copyFileSync(`${from}.bin`, `${to}.bin`, CLONE); copyFileSync(`${from}.lip`, `${to}.lip`, CLONE);
      const water = ownWater(), session: Any = new RideSession(opts); copyRide(q.session, session, water); const gauge = gaugeOf(); copyInto(q.gauge, gauge, new Map());
      born.push({ ...q, style, n: made, session, water, gauge, keys: backKeys(), inputs: q.inputs.slice(), track: q.track.slice(), sea: new SeaWriter(sim, to, q.sea.head), lip: new LipFile(`${to}.lip`, true) });
    });
  }
  surfers.push(...born);
  ship(dt, w, input);
};
const starts = (E.STARTS ?? '').split(',').filter(Boolean).map((s) => { const [x, z] = s.split(':').map(Number); return { x, z }; });
const span = Math.round((0.5 * config.peakPeriod) / STEP), history = starts.map(() => [] as number[]), last = starts.map(() => -1e9);
while (solver.time < UNTIL || surfers.length) {
  runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false, seesWhite: true });
  const t = solver.time;
  if (t < UNTIL - FOLLOW - 8 && wrote < MOST) starts.forEach((at, i) => {
    const h = history[i]; h.push(runner.water.surfaceAt(at.x, at.z - 36)); if (h.length > span) h.shift(); const n = h.length;
    if (!(n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * config.significantHeight && t - last[i] > 0.4 * config.peakPeriod)) return;
    last[i] = t; surfers.push(lie(`s${i} t${t.toFixed(1)}`, { x: at.x, z: at.z, heading: 0, speed: 0, phase: 'prone' }, new RideSession(opts), ownWater(), t));
  });
  const all = surfers.slice(); surfers = surfers.filter((q) => !over(q, all));
  if (t - said >= 5) { said = t; log({ kind: 'at', t, wall: (Date.now() - wall) / 1000, surfers: surfers.length, kept, MB: Math.round(wrote / 1e6) }); }
  if (surfers.length === 0 && wrote >= MOST) break;
}
log({ kind: 'done', kept, wall: (Date.now() - wall) / 1000, MB: Math.round(wrote / 1e6) });
