/**
 * `top-turn/tools/poolride.ts` with one thing more on each ride's line: `cover`, for how long the falling lip's sheet stood above the surfer's chest while they stood (s), and `coverAt`, when that began (s after the stand); `force` and `free`: the turn's switches reached the surfer.
 * Env as there: ADDRESS (a file with the game's address), PLANS (`poolhands.json`), OUT, ARM (a name), SWELL (`small`, `big`), POPS (s after the cue, `0,0.2,0.4`).
 */
import '../../../../../scripts/stability-location';
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../../src/physics/waveFrame';
import { rideLineupAlong, rideLineupOffset } from '../../../../../src/wave/SurfZoneSimulation';
import { STEEP_CELL } from '../../../../../src/physics/PhysicalSurfWater';
import { SurfZoneRunner } from '../../../../../src/wave/SurfZoneRunner';
import { forkOf } from '../../../../../scripts/rider-copy';
import { bottomTops, noseNext, noseRound, wrap, trackOf, wayMeasures, type Row } from '../../../../../scripts/timing-moments';
import { rowsOf } from '../../../../../scripts/timing-stored';
import { Vector3 } from 'three';
import { Player, type Eyes, type Plan } from '../../top-turn/tools/hand';
import { COLUMNS, rowOf } from '../../top-turn/tools/rows';
import { settle } from '../../top-turn/tools/settings';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, OUT = E.OUT!, WAY = -1, STEP = 1 / 60, W = COLUMNS.length, SWELL = (E.SWELL ?? 'small') as Any, ARM = E.ARM ?? 'glide', PLACED = Number(E.PLACED ?? 5), ALONG = Number(E.ALONG ?? 0), POPS = (E.POPS ?? '0').split(',').map(Number), began = Date.now();
const address = readFileSync(E.ADDRESS!, 'utf8').trim(); (globalThis as Any).location = { search: address };
const plans = JSON.parse(readFileSync(E.PLANS!, 'utf8')) as Plan[], sample = createWaterSample();
const settings = physicalSettingsFor('pool', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday', waves: 'peeling' } as Any, { stage: 2, compute: 'auto' } as Any), config: Any = { ...surfZoneConfigFor(settings as Any, 1, true), compute: 'cpu' };
const runner = new SurfZoneRunner(config, { rider: true, stance: 'regular' } as Any) as Any, sim = runner.simulation, water = runner.water, pool = sim.poolWave;
if (!pool) throw new Error('no peeling pool wave in this config');
// A hundred surfers ride the same water side by side: none of them pushes it, as on the recorded seas (in the game the one surfer does, a little).
water.push = () => {}; pool.receive = () => {};
const start = { x: runner.focus.x + rideLineupAlong(config) + ALONG, z: runner.focus.z - rideLineupOffset(config) }, IDLE = { paddle: false, popUp: false, steer: 0, retry: false };
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', spot: 'pool', swell: SWELL, seed: 1, address, arms: { [ARM]: '' }, columns: COLUMNS, way: WAY, start, pops: POPS, placed: PLACED })}\n`);
const file = openSync(`${OUT}.f32`, 'w');
interface Ride { plan: Plan; pop: number; session: Any; gauge: Any; hand: Player; seen: number | null; round: number; rows: number[][]; stand?: number; fell?: number; cause?: string; test?: string; after: number; done: boolean; held?: Any; before?: Any; trimmed: boolean; cover?: number; coverAt?: number }
const chest = new Vector3(), points = new Float32Array(4 * 200000), tris = new Uint32Array(3 * 400000); let sheet = 0, sheetAt = -1;
/** The falling lip's sheet lies above the surfer's chest: a line straight up meets one of its triangles, 0.1 m up or more. */
function roofed(p: Any): boolean {
  if (sheetAt !== sim.solver.time) { sheet = pool.curtain.writeSheet(points, tris).triangles; sheetAt = sim.solver.time; }
  for (let k = 0; k < sheet; k += 1) {
    const a = 4 * tris[3 * k], b = 4 * tris[3 * k + 1], c = 4 * tris[3 * k + 2], ax = points[a] - p.x, az = points[a + 2] - p.z, bx = points[b] - p.x, bz = points[b + 2] - p.z, cx = points[c] - p.x, cz = points[c + 2] - p.z;
    const u = bx * cz - bz * cx, v = cx * az - cz * ax, w = ax * bz - az * bx, s = u + v + w;
    if (Math.abs(s) < 1e-9 || Math.min(u / s, v / s, w / s) < 0) continue;
    if ((u * points[a + 1] + v * points[b + 1] + w * points[c + 1]) / s > p.y + 0.1) return true;
  }
  return false;
}
const gauge = () => new WaveFrameGauge({ directionX: 0, directionZ: 1 });
/** One step of a surfer on the water as it stands, struck by the falling lip as the runner strikes its own. */
function push(session: Any, input: Any): void { water.steepCell = session.phase === 'fallen' ? STEEP_CELL.fallen : STEEP_CELL.riding; water.steepGoesWith(session.board.velocity); water.withSurfaceNodeCache(() => session.step(STEP, water, input)); session.strike(pool.curtain); session.holdInside(runner.bounds, STEP); }
function go(r: Ride, t: number, pop: boolean): void {
  const { session } = r, { board } = session, on = session.phase === 'standing', since = r.stand === undefined ? -1 : t - r.stand, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55); let held: Any = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 };
  if (on) {
    const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0]; r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
    const c = session.rider.contact.force, eyes: Eyes = { seen: r.seen ?? 0, round: r.round, face: f.valid ? f.faceFraction : null, ahead: f.valid ? Math.abs(f.aheadOfCrest) : null, load: Math.hypot(c.x, c.y, c.z) / (session.rider.mass * 9.81) };
    held = r.hand.hold(Math.max(0, since), eyes);
    if (r.plan.trims && !r.trimmed) { if (speedThroughWater(board, water, sample) >= 4.4) r.trimmed = true; else held = { ...held, trim: 1 }; }
    r.before?.(session, since, held);
  }
  push(session, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) });
  if (session.phase === 'standing') r.stand ??= t;
  if (session.phase === 'standing' && session.rider.attached && roofed(session.rider.partPosition(1, chest))) { r.cover = (r.cover ?? 0) + STEP; r.coverAt ??= t - r.stand!; }
  r.held = held; if (r.stand !== undefined) r.rows.push(rowOf(session, water, sim.solver.time, f, held));
  if (!session.rider.attached && r.fell === undefined) { r.fell = t; r.cause = session.separation ?? '?'; r.test = session.rider.fallTest ?? '?'; }
  if (r.fell !== undefined && (r.after += 1) > 3) r.done = true;
  if ((r.stand !== undefined && t - r.stand >= r.plan.ends - 1e-9) || (r.stand === undefined && t > 40)) r.done = true;
}
const shared = [water, sim, sim.solver, config, pool, pool.curtain, runner.session.board.shape].filter(Boolean) as object[], rides: Ride[] = [], trunks = plans.filter((p) => !p.from && !p.place);
while (sim.solver.time < PLACED - STEP) runner.advance(1, IDLE as Any);
const own = gauge(), waits = POPS.map((_, i) => i); let first = true, seen = false, sprint = false, cued: number | undefined, facts = '';
for (;;) {
  const { session } = runner, t = sim.solver.time - PLACED;
  // The page's test hand: sprints 2 s before the crest and stands at the game's cue; the later take-offs paddle on for so long after it.
  runner.advance(1, { ...IDLE, ...(first ? { place: { x: start.x, z: start.z, heading: 0, speed: 0, phase: 'prone' } } : {}), paddle: true, sprint } as Any); first = false;
  const now = sim.solver.time - PLACED, f = own.update(water, session.board.centerOfMass, session.board.velocity, STEP, 55), prone = session.phase === 'prone' && session.rider.attached;
  for (const r of [...rides]) if (!r.done) {
    const kids = !r.session.rider.attached ? [] : plans.filter((p) => p.from?.of === r.plan.name);
    if (kids.length && r.hand.step >= kids[0].from!.step) {
      for (const plan of kids) { const s = forkOf(r.session, shared) as Any; rides.push({ ...r, plan, session: s, gauge: forkOf(r.gauge, shared), hand: new Player(plan, r.held, r.plan.steps[r.hand.step], t - r.stand!), rows: r.rows.slice(), before: settle(s, plan.set) }); }
      r.done = true;
    }
  }
  for (const r of rides) if (!r.done) go(r, now, false);
  if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) seen = true;
  const closing = f.crestSpeed - f.speedShoreward, toCrest = seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity; if (toCrest <= 2) sprint = true;
  if (prone && cued === undefined && seen && runner.playerCue) { cued = now; facts = `cue at ${now.toFixed(2)} s, x ${session.board.position.x.toFixed(1)}, face ${f.faceHeight.toFixed(2)} m, ${f.speedShoreward.toFixed(1)} m/s to the beach`; }
  if (cued !== undefined) for (const i of [...waits]) if (now >= cued + POPS[i] - 1e-6) {
    waits.splice(waits.indexOf(i), 1); if (!prone) { console.log(`take-off ${i + 1}: no longer lying on the board`); continue; }
    for (const plan of trunks) { const s = forkOf(session, shared) as Any; rides.push({ plan, pop: i, session: s, gauge: forkOf(own, shared), hand: new Player(plan), seen: null, round: Number.NaN, rows: [], after: 0, done: false, before: settle(s, plan.set), trimmed: false }); go(rides[rides.length - 1], now, true); }
  }
  if ((cued === undefined && now > 30) || (cued !== undefined && waits.length === 0 && rides.every((r) => r.done))) break;
}
const r3 = (x: unknown): unknown => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, r3(v)])) : x); let written = 0;
for (const r of rides) {
  const flat = new Float32Array(r.rows.length * W), zero = PLACED + (r.stand ?? 0); r.rows.forEach((row, k) => { flat.set(row, k * W); flat[k * W] = row[0] - zero; });
  const bytes = new Uint8Array(flat.buffer); let left = bytes.length, at = 0; while (left > 0) { const k = writeSync(file, bytes, at, left); at += k; left -= k; }
  const rows = rowsOf({ way: WAY, columns: COLUMNS, rows: r.rows.map((x) => [x[0] - zero, ...x.slice(1)]) }), tops = rows.length > 5 ? bottomTops(rows, WAY).map((m) => r3({ moments: m.moments, why: m.why, measures: { ...wayMeasures(trackOf(rows), m.moments), ...m.measures } })) : [];
  appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: r.pop + 1, arm: ARM, name: r.plan.name, plan: { ...r.plan, name: undefined }, placed: PLACED, stand: r.stand ?? null, cover: Math.round((r.cover ?? 0) * 100) / 100, coverAt: r.coverAt === undefined ? null : Math.round(r.coverAt * 100) / 100, free: Boolean(r.session.rider.turnForce?.free), force: Boolean(r.session.rider.turnForce), begins: r.hand.begins, ...(r.hand.gaveUp ? { gaveUp: true } : {}), fell: r.fell === undefined || r.stand === undefined ? null : Math.round((r.fell - r.stand) * 1000) / 1000, cause: r.cause, test: r.test, tops, at: written, count: r.rows.length })}\n`);
  written += r.rows.length;
}
closeSync(file); appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000 })}\n`);
console.log(facts, `| ${rides.length} rides, ${((Date.now() - began) / 1000).toFixed(0)} s`);
