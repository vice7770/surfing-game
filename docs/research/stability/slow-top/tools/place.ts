/**
 * Surfers put on a recorded wave beside, before or in its white, slow, standing: SEA=<folder> WAVE=<n> ADDRESS=<file> PLANS=<json> OUT=<base> [ARMS={"name":"switches"}].
 * A plan: `t` s after the wave's stand; `side` m along the wave from the white's edge (+ into the white, - on the green shoulder); `share` of the wave's height at which the board is put on the front (or `ahead`, m before the crest);
 * over the ground `shore` of the crest's own pace toward the beach and `along` m/s along the wave; the nose `nose` degrees down the wave from along it; `stance` l2 | r2 | tall; `hand` none | forward | down | up (a quarter of the stick) with `stick`, or a list of what is held from when.
 * `hold`: the surfer who cannot fall (`held.ts`). Each ride: rows at 60 a second (`COLUMNS`) in <OUT>.f32 and a line in <OUT>.jsonl.
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { withExtra } from '../../../../../scripts/stability-address';
import { RideSession } from '../../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { WaveFrameGauge } from '../../../../../src/physics/waveFrame';
import { LAW_STATES, lawTerms } from '../../../../../src/physics/waterLaw';
import { deckHeight } from '../../../../../src/physics/riderPosture';
import { STEP, Player as Tape, optionsOf, seaOf, type Any } from '../../top-turn/tools/sea';
import { HeldMass } from './held';
import { edgeOf, lineAt } from './wave';

const E = process.env, DIR = E.SEA!, OUT = E.OUT!, DEG = 180 / Math.PI, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, address = readFileSync(E.ADDRESS!, 'utf8').trim(), sea = seaOf(address, info.swell, info.seed), { sim, water, physical } = sea;
const arms = JSON.parse(E.ARMS ?? '{"today":""}') as Record<string, string>, options = Object.fromEntries(Object.entries(arms).map(([k, extra]) => [k, optionsOf(withExtra(address, extra), info.swell, info.seed)]));
const plans = JSON.parse(readFileSync(E.PLANS!, 'utf8')) as Any[], n = Number(E.WAVE), tape = new Tape(sim, DIR, n), { head } = tape, s = createWaterSample(), LAST = Number(E.LAST ?? 4);
export const COLUMNS = ['t', 'x', 'y', 'z', 'vx', 'vy', 'vz', 'flowx', 'flowy', 'flowz', 'breaking', 'void', 'through', 'ground', 'heading', 'roll', 'trim', 'wroll', 'wtrim', 'share', 'ahead', 'crest', 'curl', 'high', 'deck', 'wetted', 'load', 'bank', 'pitch', 'reserve', 'cx', 'cz', 'px', 'pz', 'tiltx', 'copx', 'copz', 'free', 'ankle', 'ask', 'want', 'swing', 'ext', 'wx', 'wy', 'wz', 'fx', 'fy', 'fz', 'grip', 'surf', 'part', 'felt', 'r0', 'r6', 'r15', 'l0', 'l6', 'l15', 'aimroll', 'aimlean', 'asked', 'slip', 'yawrate'] as const;
const frameAt = (t: number): number => head.frames.findIndex((f: Any) => f.t - head.placed >= head.stand! + t - 1e-6);
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', wave: n, swell: info.swell, seed: info.seed, arms, columns: COLUMNS, options: options[Object.keys(arms)[0]] })}\n`);
const file = openSync(`${OUT}.f32`, 'w'); let written = 0;
/** Where the plans start: the white's edge, the crest there and its pace over the last quarter of a second. */
const starts = new Map<string, Any>();
for (const p of plans) {
  const key = `${p.t}|${p.side}`; if (starts.has(key)) continue;
  const i = frameAt(p.t); tape.apply(i - 15);
  const a = physical.withSurfaceNodeCache(() => { const e = edgeOf(sim, water, head.frames[i - 15] as Any); return { e, l: lineAt(water, e.x + p.side, e.z) }; }); tape.apply(i);
  const b = physical.withSurfaceNodeCache(() => { const e = edgeOf(sim, water, head.frames[i] as Any), l = lineAt(water, a.e.x + p.side, a.l.crestZ + 1.4); return { e, l, m: lineAt(water, e.x + p.side, l.crestZ) }; });
  const fine = (x: number, z0: number): number => { let z = z0, best = -Infinity; for (let k = -40; k <= 40; k += 1) { const y = water.surfaceAt(x, z0 + 0.01 * k); if (y > best) { best = y; z = z0 + 0.01 * k; } } return z; };
  const z1 = fine(a.e.x + p.side, b.l.crestZ); tape.apply(i - 15); const z0 = fine(a.e.x + p.side, a.l.crestZ);
  starts.set(key, { i, x: b.e.x + p.side, edge: b.e.x, peel: (a.e.x - b.e.x) / 0.25, line: b.m, pace: (z1 - z0) / 0.25 });
}
interface Ride { plan: Any; arm: string; session: Any; held?: HeldMass; gauge: Any; rows: number[][]; t0: number; fell?: number; cause?: string; test?: string; out?: boolean; done: boolean; info: Any; after: number; settling?: number }
/** The surfer onto the board as it is and moves now: upright in the world (`posture: 'square'`: square to the deck), the legs as deep as the stance. */
function stand(session: Any, p: Any, legs: number): void {
  const { board, rider } = session; rider.phase = 'standing'; if (p.posture !== 'square') rider.mountPosture = 'plumb'; board.attach(rider);
  if (legs) { rider.position.addScaledVector(rider.up, -legs); rider.leg.extension = -legs; rider.leg.rest = -legs; }
  // The surfer has ridden before: what `slowBoard` waits for from the stand on (a stick that was out or 6 m/s, then a small lean) has been. `fresh` leaves it as a new stand has it.
  const wb = rider.waterBalance; if (wb && !p.fresh) { if (!('squareBegun' in wb) || !('squareReady' in wb)) throw new Error('slowBoard has other names now'); wb.squareBegun = true; wb.squareReady = true; }
  if (E.WATCH && !p.hold && !watches.has(session)) watch(session);
}
function put(p: Any, arm: string, o: Any): Ride {
  const { line } = o; let z = line.crestZ + (p.ahead ?? 0);
  if (p.ahead === undefined) for (let k = 0; k <= 160; k += 1) { z = line.crestZ + 0.05 * k; if ((water.surfaceAt(o.x, z) - line.troughY) / (line.crestY - line.troughY) <= p.share) break; }
  const opts = { ...options[arm], ...(p.set ?? {}) }, session = new RideSession(opts) as Any, a = p.nose / DEG, vx = -p.along, vz = p.shore * o.pace;
  session.place({ x: o.x, z, heading: Math.atan2(-Math.cos(a), Math.sin(a)), speed: 0, phase: 'standing', followSurface: true } as Any, water);
  const { board, rider } = session, u = { ...water.sampleAt(o.x, water.surfaceAt(o.x, z) - 0.02, z, s) };
  const v = new Vector3(vx, u.flowY + vx * u.slopeX + vz * u.slopeZ, vz), legs = p.stance === 'r2' ? 0.3 : p.stance === 'l2' ? 0.2 : 0;
  board.place(board.position.clone(), board.orientation.clone(), v); stand(session, p, legs); tryOn(session, tries[arm]);
  let held: HeldMass | undefined;
  // `settle`, s: first the body that cannot fall rides the board there, its feet keeping it level to the water, so that the board has its own way through the water when the surfer comes onto it (`go`).
  if (p.hold || p.settle) { held = new HeldMass(rider.mass, rider.support, (q: number) => deckHeight(board.shape, q), p.hold ?? { how: 'soles' }); board.attach(held as Any); held.velocity.copy(v); }
  return { plan: p, arm, session, held, gauge: new WaveFrameGauge({ directionX: Math.sin(sea.direction), directionZ: Math.cos(sea.direction) }), rows: [], t0: 0, done: false, after: 0, ...(p.settle ? { settling: p.settle } : {}),
    info: { support: rider.support, bank0: rider.bank.angle * DEG, x: o.x - sea.startX, high: line.crestY - line.troughY, pace: o.pace, peel: o.peel, white: line.white, ahead: z - line.crestZ, breaking: u.breaking, flow: [u.flowX, u.flowY, u.flowZ], through: Math.hypot(vx - u.flowX, vz - u.flowZ), slope: Math.atan(-u.slopeZ) * DEG } };
}
/**
 * What the balance believes: after each tick its own estimate of the board's roll and the surfer's lean (deg, the rider's signs), and what it expected of them for now 6 and 15 ticks ago (0.1 and 0.25 s),
 * carried on by its own picture (`PlannedWaterBalance.onward`) with the commands that were then sent; its share of the command, the speed it feels, the roll and lean it aims at, the lean it was asked with `slowBoard`'s part.
 */
interface Watch { now: number[]; old: { x: Float64Array; age: number }[]; told?: { x: Float64Array; v: number; next: Float64Array } }
/** With FIT: each tick's 26 terms of the law, what the picture missed over the next tick (the law's four states) and the speed, for `fit.py`. */
const fitted: number[][] | undefined = E.FIT ? [] : undefined, terms = new Float64Array(26);
const watches = new WeakMap<object, Watch>();
function watch(session: Any): void {
  const wb = session.rider.waterBalance; if (!wb?.water?.onward) return;
  const w: Watch = { now: new Array(11).fill(Number.NaN), old: [] }, tick = wb.tick.bind(wb), out = new Float64Array(10); watches.set(session, w);
  wb.tick = (sense: Any, speed: number, depth: number, asked: number, ...rest: Any[]) => {
    const sent = tick(sense, speed, depth, asked, ...rest), { water: b } = wb, at = [Number.NaN, Number.NaN, Number.NaN, Number.NaN];
    for (const o of w.old) { b.onward(o.x, sent[0], sent[1], b.speed, out); o.x.set(out); o.age += 1; if (o.age === 6) { at[0] = o.x[0]; at[2] = o.x[2]; } if (o.age === 15) { at[1] = o.x[0]; at[3] = o.x[2]; } }
    w.old = w.old.filter((o) => o.age < 15);
    const x = b.lost ? undefined : Float64Array.from(b.estimate as Float64Array);
    if (fitted && w.told && x) { const now = [0, sense[1] - sense[6], 0, sense[1], sense[2] - sense[4], x[5]]; lawTerms(w.told.x, w.told.v, terms); fitted.push([...terms, ...LAW_STATES.map((k) => now[k] - w.told!.next[k]), w.told.v, depth, w.told.x[0], w.told.x[2]]); }
    w.told = undefined;
    if (x) { x[0] = sense[0] - sense[5]; x[1] = sense[1] - sense[6]; x[2] = sense[0]; x[3] = sense[1]; x[4] = sense[2] - sense[4]; x[6] = sense[3]; x[7] = sense[2]; w.old.push({ x, age: 0 }); if (fitted) { const next = new Float64Array(10); b.onward(x, sent[0], sent[1], b.speed, next); w.told = { x: x.slice(), v: b.speed, next }; } }
    // The commands act from the next tick on, so an expectation begun now is read when its age is reached at a later tick.
    w.now = [wb.share, b.speed, -b.predicted[0] * DEG, -at[0] * DEG, -at[1] * DEG, -b.predicted[2] * DEG, -at[2] * DEG, -at[3] * DEG, -b.aim.x[0] * DEG, -b.aim.x[2] * DEG, -(asked + (wb.square ?? 0)) * DEG];
    return sent;
  };
}
/** What-ifs on the bench, one a name of `TRIES` (the arm's name): changes to the surfer that the game doesn't have. */
const tries: Record<string, Any> = E.TRIES ? JSON.parse(E.TRIES) : {};
/** How far off the middle the feet can press on this water, m a degree of the board's roll, by the speed through the water (`feet.py`: green 0.08 at 1.5 m/s to 0.5 at 8; on the white 0.06 up to 4 m/s). */
const PRESS: [number, number][] = [[1.5, 0.0007], [2.5, 0.0011], [3.5, 0.0017], [4.5, 0.0026], [5.5, 0.0034], [6.5, 0.0042], [8, 0.005]];
const pressAt = (v: number): number => { if (v <= PRESS[0][0]) return PRESS[0][1]; for (let k = 1; k < PRESS.length; k += 1) if (v <= PRESS[k][0]) { const [a, p] = PRESS[k - 1], [b, q0] = PRESS[k]; return p + ((q0 - p) * (v - a)) / (b - a); } return PRESS[PRESS.length - 1][1]; };
const reaches = new WeakMap<object, { more: number; speeds: number[] }>(), HAND = 0.063;
function tryOn(session: Any, what: Any): void {
  const { rider } = session; if (!what || rider.tried) return; rider.tried = true;
  if (what.firm) {
    // Not a cure, a proof: under 6 m/s the water turns the board flat as firmly as it does at 6 (N m a degree of roll against the water, from what is missing in `pressAt` for 73 kg), through a turning push on the board alone.
    const { board } = session, step = board.step.bind(board);
    board.step = (h: number, w: Any, ...rest: Any[]): Any => { const q = board.orientation as Quaternion, u = w.sampleAt(board.position.x, board.position.y, board.position.z, s), r = new Vector3(u.normalX, u.normalY, u.normalZ).applyQuaternion(q.clone().invert()), v = rider.waterBalance?.water?.speed ?? 9;
      const roll = Math.atan2(-r.x, r.y) * DEG, lack = v < 6 ? Math.max(0, pressAt(6) - pressAt(v) * 0.6) * 716 : 0, ahead = new Vector3(0, 0, 1).applyQuaternion(q); (board.angularVelocity as Vector3).addScaledVector(ahead, (what.firm * lack * roll * h) / board.bodyInertia[8]); return step(h, w, ...rest); };
  }
  // `forward`: the forward hand's own reach, so many times today's (3: 18.9 cm, 80 of 100 on the front foot), all of it under 6 m/s through the water as it was 0.1 s ago, none from 7.5. It moves the pressure's target (`copShift`), so the
  // ankle's delay and lag and the body's pace are the game's. Set before each picture in `go`.
  if (what.forward) reaches.set(session, { more: what.forward - 1, speeds: [] });
  if (what.gain) {
    // The ankles ask as much more as the board gives less: the raw command times the press a degree of roll gives at 6 m/s, the lowest speed the balance knows, over what it gives at this speed; `gain` at most.
    const wb = rider.predictor, tick = wb.tick.bind(wb), top = pressAt(6);
    wb.tick = (...a: Any[]): Any => { const u = tick(...a), v = wb.water?.speed ?? 9; if (v < 6 && !(rider.snapping > 0)) wb.raw[0] *= what.gain < 1 ? 1 + Math.min(1, 6 - v) * (what.gain - 1) : Math.min(what.gain, (top / pressAt(v)) ** (what.power ?? 1)); return u; };
  }
  if (what.hips) {
    // The hips by the capture point past what the feet can reach on this board (the ankles' whole range of roll times the press a degree), full at 5 m/s and under, none from 6.
    // `late`: felt so many s late, as every sense in the game is (0.1); `tell`: then told forward over that time as a weight on legs runs from where the feet pressed, p + (a - p) e^(w late), w = sqrt(g / height).
    const old = rider.hipDrive.bind(rider), felt: [number, number, number][] = [];
    const acrossOf = (human: Any): number => {
      const now = human.clock as number, x = human.state.across as number; if (!what.late) return x;
      felt.push([now, x, rider.contact.centreOfPressure.x]); while (felt.length > 1 && felt[1][0] <= now - what.late + 1e-9) felt.shift();
      if (felt[0][0] > now - what.late + 0.02) return 0;
      const [, a, press] = felt[0]; return what.tell ? press + (a - press) * Math.exp(what.late * Math.sqrt(9.81 / Math.max(0.4, human.state.height))) : a; };
    rider.hipDrive = (human: Any): number => { const x = acrossOf(human), v = rider.waterBalance?.water?.speed ?? 9, slow = Math.max(0, Math.min(1, 6 - v)); if (!(slow > 0)) return old(human); const half = (rider.support.xMax - rider.support.xMin) / 2, reach = Math.min(half, pressAt(v) * 14.3) * (what.reach ?? 0.8), a = x; return old(human) + slow * what.hips * Math.sign(a) * Math.max(0, Math.abs(a) - reach); };
  }
}
const HANDS: Record<string, Any> = { none: [], forward: [{ from: 0, trim: 1 }], back: [{ from: 0, trim: -1 }] };
const q1 = new Quaternion(), up = new Vector3(), nose = new Vector3(), side = new Vector3();
function go(r: Ride, t: number): void {
  const { session, plan: p } = r, { board, rider } = session, list = Array.isArray(p.hand) ? p.hand : HANDS[p.hand] ?? [{ from: 0, stick: p.hand === 'down' ? -(p.stick ?? 0.25) : (p.stick ?? 0.25) }];
  let stick = 0, trim = 0, stance = p.stance; for (const k of list) if (t >= k.from - 1e-9) { stick = k.stick ?? stick; trim = k.trim ?? trim; stance = k.stance ?? stance; }
  // The stick: + toward the wave is steer -1 for a surfer who rides to -x (`way.ts`, WAY = -1); it goes out within a tenth of a second.
  const ease = Math.min(1, (t + STEP) / 0.1), input = { paddle: false, sprint: false, popUp: false, steer: -stick * ease, ...(stance === 'l2' ? { crouch: 1 } : stance === 'r2' ? { compress: 1 } : {}), ...(trim ? { trim: trim * ease } : {}) };
  const far = r.held ? undefined : reaches.get(session);
  if (far) { const p = board.position, u = water.sampleAt(p.x, p.y, p.z, s), v = board.velocity as Vector3, k = u.outsideDomain ? 0 : 1; far.speeds.push(Math.hypot(v.x - k * u.flowX, v.y - k * u.flowY, v.z - k * u.flowZ)); while (far.speeds.length > 7) far.speeds.shift(); rider.copShift = Math.max(0, trim * ease) * far.more * HAND * Math.max(0, Math.min(1, (7.5 - far.speeds[0]) / 1.5)); }
  if (r.held) board.step(STEP, water); else session.step(STEP, water, input);
  if (r.settling !== undefined) return;
  const c = board.centerOfMass, v = board.velocity as Vector3, f = r.gauge.update(water, c, v, STEP, 55);
  if (!tape.inside(c.x, c.z)) { r.out = true; r.done = true; return; }
  const u = water.sampleAt(board.position.x, board.position.y, board.position.z, s), w = u.outsideDomain ? 0 : 1, q = board.orientation as Quaternion;
  up.set(0, 1, 0).applyQuaternion(q); nose.set(0, 0, 1).applyQuaternion(q); side.set(1, 0, 0).applyQuaternion(q); q1.copy(q).invert(); const wu = new Vector3(u.normalX, u.normalY, u.normalZ).applyQuaternion(q1);
  const h = rider.human?.state, wb = rider.waterBalance, load = r.held ? r.held.push : rider.contact.force, a = !r.held && rider.attached, surf = water.surfaceAt(c.x, c.z);
  r.rows.push([t, c.x - sea.startX, c.y, c.z - sea.startZ, v.x, v.y, v.z, w * u.flowX, w * u.flowY, w * u.flowZ, u.breaking, u.voidFraction ?? 0, Math.hypot(v.x - w * u.flowX, v.y - w * u.flowY, v.z - w * u.flowZ), Math.hypot(v.x, v.z), Math.atan2(nose.z, -nose.x) * DEG, Math.asin(-side.y) * DEG, Math.asin(nose.y) * DEG, Math.atan2(-wu.x, wu.y) * DEG, Math.atan2(wu.z, wu.y) * DEG,
    f.valid ? f.faceFraction : NaN, f.valid ? f.aheadOfCrest : NaN, f.crestSpeed, f.curlDistance * (f.curlSide || 1), f.faceHeight, surf - (board.toWorld({ x: 0, y: deckHeight(board.shape, 0), z: 0 }, new Vector3()) as Vector3).y, board.wettedArea, Math.hypot(load.x, load.y, load.z) / (rider.mass * 9.81),
    a ? rider.bank.angle * DEG : NaN, a ? rider.standingBody.angle * DEG : NaN, a ? rider.balanceReserve : 0, a ? h.across : NaN, a ? h.along : NaN, a ? h.pointAcross : NaN, a ? h.speedAcross : NaN, a ? h.tiltAcross * DEG : NaN, r.held ? r.held.at.x : rider.contact.centreOfPressure.x, r.held ? r.held.at.z : rider.contact.centreOfPressure.z, a ? (rider.flightTime ?? 0) : r.held ? r.held.draw : NaN, wb ? wb.sent[0] * DEG : NaN, a ? rider.leanProbe.ask * DEG : NaN, a ? rider.leanProbe.want * DEG : NaN, a ? rider.swing.angle * DEG : NaN, r.held ? r.held.extension : rider.leg.extension,
    board.angularVelocity.x, board.angularVelocity.y, board.angularVelocity.z, load.x, load.y, load.z, a ? rider.frictionUsed : NaN, surf, ...(a && watches.has(session) ? watches.get(session)!.now : new Array(11).fill(Number.NaN)),
    Math.atan2((v.x - w * u.flowX) * side.x + (v.z - w * u.flowZ) * side.z, (v.x - w * u.flowX) * nose.x + (v.z - w * u.flowZ) * nose.z) * DEG, (board.angularVelocity as Vector3).dot(up) * DEG]);
  if (!r.held && !rider.attached && r.fell === undefined) { r.fell = t; r.cause = session.separation ?? '?'; r.test = rider.fallTest ?? '?'; r.info.toward = h?.toward; r.info.limits = undefined; }
  if (r.fell !== undefined && (r.after += 1) > 2) r.done = true;
  if (t >= LAST - 1e-9) r.done = true;
}
const rides: Ride[] = [], due = plans.flatMap((p) => Object.keys(arms).filter((arm) => !p.arms || p.arms.includes(arm)).map((arm) => ({ p, arm, o: starts.get(`${p.t}|${p.side}`) }))).sort((a, b) => a.o.i - b.o.i);
const began = Date.now(), r3 = (x: Any): Any => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : Array.isArray(x) ? x.map(r3) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, r3(v)])) : x);
for (let i = due[0].o.i; i < head.frames.length; i += 1) {
  tape.apply(i);
  const over = physical.withSurfaceNodeCache(() => {
    for (const r of rides) if (!r.done) { if (r.settling !== undefined && (i - r.t0) * STEP >= r.settling - 1e-9) { r.settling = undefined; r.t0 = i; if (!r.plan.hold) { r.held = undefined; stand(r.session, r.plan, r.plan.stance === 'r2' ? 0.3 : r.plan.stance === 'l2' ? 0.2 : 0); } } go(r, (i - r.t0) * STEP); }
    for (const d of due) if (d.o.i === i) { const r = put(d.p, d.arm, d.o); r.t0 = i + 1; rides.push(r); }
    return due[due.length - 1].o.i <= i && rides.every((r) => r.done);
  });
  if (over) break;
}
for (const r of rides) {
  const flat = new Float32Array(r.rows.length * COLUMNS.length); r.rows.forEach((row, k) => { if (row.length !== COLUMNS.length) throw new Error(`${row.length} numbers, ${COLUMNS.length} names`); flat.set(row, k * COLUMNS.length); });
  const bytes = new Uint8Array(flat.buffer); let left = bytes.length, at = 0; while (left > 0) { const k = writeSync(file, bytes, at, left); at += k; left -= k; }
  appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: n, arm: r.arm, plan: r.plan, ...r3(r.info), fell: r.fell === undefined ? null : r3(r.fell), cause: r.cause ?? null, test: r.test ?? null, ...(r.out ? { out: true } : {}), at: written, count: r.rows.length })}\n`);
  written += r.rows.length;
}
closeSync(file); tape.close();
if (fitted) writeFileSync(`${OUT}.fit`, new Uint8Array(new Float32Array(fitted.flat()).buffer));
appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'done', rides: rides.length, seconds: (Date.now() - began) / 1000 })}\n`);
