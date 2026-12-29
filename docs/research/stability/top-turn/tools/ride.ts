/**
 * Rides for the turn at the top on a recorded sea (`turn-force/tools/record.ts` keeps the seas): the surfer paddles in once per arm (= a list of switches), and at the pop-up every hand goes on from a copy.
 * Each ride is read by the time map's own rules (`timing-moments.ts`, `bottomTops`), as the clips are.
 * Env: SEA (the recorder's folder), OUT (`.jsonl`: a line a ride; `.f32`: its rows, `COLUMNS`), PLANS (json: a list of `hand.ts`'s plans), ARMS (json: name to switches, default today alone), ADDRESS (default the sea's own), WAVES (`4,5`).
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { Vector3 } from 'three';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { DEG, bottomTops, noseNext, noseRound, wrap, trackOf, wayMeasures, type Row } from '../../../../../scripts/timing-moments';
import { COLUMNS as BASE, MORE, rowsOf } from '../../../../../scripts/timing-stored';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { RIDER_PHASES } from '../../../../../src/wave/SurfZoneRunner';
import { recordedWaves } from '../../recorded-sea/seaRecord';
import { Player, type Eyes, type Plan } from './hand';
import { STEP, Player as Tape, optionsOf, seaOf, type Any } from './sea';
import { settle } from './settings';
import { Swimmer } from './swim';

const E = process.env, DIR = E.SEA!, OUT = E.OUT!, WAY = -1, info = JSON.parse(readFileSync(`${DIR}/sea.json`, 'utf8')) as Any, address = E.ADDRESS ? readFileSync(E.ADDRESS, 'utf8').trim() : info.address as string;
const arms = JSON.parse(E.ARMS ?? '{"today":""}') as Record<string, string>, plans = JSON.parse(readFileSync(E.PLANS!, 'utf8')) as Plan[], sample = createWaterSample(), began = Date.now(), p0 = new Vector3(), p2 = new Vector3(), up = new Vector3(), across = new Vector3(), ahead = new Vector3();
const seas = Object.fromEntries(Object.entries(arms).map(([k, extra]) => [k, optionsOf(withExtra(address, extra), info.swell, info.seed)])), sea = seaOf(address, info.swell, info.seed), { sim, water } = sea;
/** Behind the time map's columns: the hand's other fingers, the lines of body and board across the board (+ its left, deg), where the feet press (m), what is used of each limit, the turn about the deck's upright (deg/s), and what the balance was asked. */
export const EXTRA = ['snap', 'trim', 'back', 'bank', 'roll', 'rail', 'copx', 'copz', 'fx', 'fy', 'fz', 'margin', 'grip', 'knee', 'ext', 'rest', 'legRate', 'spin', 'twist', 'swing', 'slip', 'wetted', 'ask', 'want', 'cap', 'bx', 'by', 'bz', 'wx', 'wy', 'wz', 'flowx', 'flowy', 'flowz', 'tilt', 'past', 'rawTwist', 'sentTwist', 'rawAnkle', 'sentAnkle'] as const;
const COLUMNS = [...BASE, ...MORE, ...EXTRA], W = COLUMNS.length;
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell: info.swell, seed: info.seed, address, arms, columns: COLUMNS, way: WAY })}\n`);
const file = openSync(`${OUT}.f32`, 'w'); let written = 0;
interface Ride { plan: Plan; arm: string; session: Any; gauge: Any; hand: Player; seen: number | null; round: number; trimmed: boolean; rows: number[][]; stand?: number; fell?: number; cause?: string; test?: string; after: number; done: boolean; out: boolean; before?: (session: Any, since: number, held: Any) => void }

function go(r: Ride, t: number, pop: boolean, tape: Tape): void {
  const { session } = r, on = session.phase === 'standing', since = r.stand === undefined ? -1 : t - r.stand, { board } = session, f = r.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  let held = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 };
  if (on) {
    const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0];
    r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
    const eyes: Eyes = { seen: r.seen ?? 0, round: r.round, face: f.valid ? f.faceFraction : null };
    held = r.hand.hold(Math.max(0, since), eyes);
    if (r.plan.trims && !r.trimmed) { if (speedThroughWater(board, water, sample) >= 4.4) r.trimmed = true; else held = { ...held, trim: 1 }; }
    r.before?.(session, since, held);
  }
  session.step(STEP, water, { paddle: false, sprint: false, popUp: pop, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) } as Any);
  if (session.phase === 'standing') r.stand ??= t;
  const c = board.centerOfMass;
  if (!tape.inside(c.x, c.z)) { r.out = true; r.done = true; return; }
  if (r.stand !== undefined) r.rows.push(rowOf(session, f, held));
  if (!session.rider.attached && r.fell === undefined) { r.fell = t; r.cause = session.separation ?? '?'; r.test = session.rider.fallTest ?? '?'; }
  if (r.fell !== undefined && (r.after += 1) > 3) r.done = true;
  if ((r.stand !== undefined && t - r.stand >= r.plan.ends - 1e-9) || (r.stand === undefined && t > 26)) r.done = true;
}
function rowOf(session: Any, f: Any, held: Any): number[] {
  const { board, rider: rd } = session, c = board.centerOfMass, q = board.orientation, v = board.velocity, w = board.angularVelocity, hips = session.renderPoint(0, p0), head = session.renderPoint(2, p2), a = rd.attached, n = (x: Any): number => (typeof x === 'number' ? x : Number.NaN);
  const u = water.sampleAt(board.position.x, board.position.y, board.position.z, sample), wet = u.outsideDomain ? 0 : 1, force = rd.contact.force, cop = rd.contact.centreOfPressure;
  across.set(1, 0, 0).applyQuaternion(rd.heading); ahead.set(0, 0, 1).applyQuaternion(rd.heading); up.set(0, 1, 0).applyQuaternion(q);
  const roll = Math.atan2(up.dot(across), up.y), under = rd.waterUp as Vector3 | undefined, tilt = under ? Math.atan2(under.dot(across), under.y) : 0, rx = v.x - wet * u.flowX, rz = v.z - wet * u.flowZ, wb = rd.waterBalance as Any;
  const row = [sim.solver.time, RIDER_PHASES.indexOf(session.phase as Any), c.x, c.y, c.z, q.x, q.y, q.z, q.w, v.x, v.y, v.z, hips.x, hips.y, hips.z, head.x, head.y, head.z, held.stick, held.l2, held.r2,
    f.valid ? f.aheadOfCrest : NaN, f.valid ? f.faceFraction : NaN, a ? rd.balanceReserve ?? 1 : 0, a ? rd.drawnTwist * DEG : NaN, a ? Math.hypot(force.x, force.y, force.z) / (rd.mass * 9.81) : NaN, Math.hypot(rx, v.y - wet * u.flowY, rz), f.valid ? f.faceHeight : NaN, f.valid ? f.crestSpeed : NaN,
    held.snap, held.trim, held.back, rd.bank.angle * DEG, roll * DEG, (roll - tilt) * DEG, cop.x, cop.z, force.x, force.y, force.z, n(rd.human.state.margin), n(rd.frictionUsed), n(rd.kneeUsed), n(rd.leg.extension), n(rd.leg.rest), n(rd.leg.rate), up.dot(w) * DEG, rd.twistBody.angle * DEG, rd.swing.angle * DEG,
    Math.atan2(rx * across.x + rz * across.z, rx * ahead.x + rz * ahead.z) * DEG, board.wettedArea, rd.leanProbe.ask * DEG, rd.leanProbe.want * DEG, rd.leanProbe.cap * DEG, rd.position.x, rd.position.y, rd.position.z, w.x, w.y, w.z, wet * u.flowX, wet * u.flowY, wet * u.flowZ, tilt * DEG, n(rd.human.state.past),
    n(wb ? wb.raw[1] : NaN), n(wb ? wb.sent[1] : NaN), n(wb ? wb.raw[0] * DEG : NaN), n(wb ? wb.sent[0] * DEG : NaN)];
  if (row.length !== W) throw new Error(`a row of ${row.length}, ${W} names`);
  return row;
}
const r3 = (x: unknown): unknown => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, r3(v)])) : x);
const wanted = E.WAVES ? E.WAVES.split(',').map(Number) : recordedWaves(DIR);
for (const n of wanted) {
  const tape = new Tape(sim, DIR, n), { head } = tape, swimmers = Object.entries(seas).map(([arm, options]) => ({ arm, swimmer: new Swimmer(sea, options, false), gone: false })), rides: Ride[] = [];
  for (let i = 0; i < head.frames.length; i += 1) {
    tape.apply(i);
    if (i === 0) for (const s of swimmers) s.swimmer.place();
    const t = sim.solver.time - head.placed;
    for (const r of rides) if (!r.done) go(r, t, false, tape);
    for (const s of swimmers) if (!s.gone) {
      const came = s.swimmer.step(t);
      if (came === 'lost') throw new Error(`wave ${n}, ${s.arm}: the paddler was lost`);
      if (came !== 'pop') continue;
      s.gone = true;
      const shared = [water, sea.physical, sim, sim.solver, sea.config, s.swimmer.session.board.shape] as object[];
      for (const plan of plans) if (!plan.arms || plan.arms.includes(s.arm)) {
        const session = forkOf(s.swimmer.session, shared) as Any, r: Ride = { plan, arm: s.arm, session, gauge: forkOf(s.swimmer.gauge, shared), hand: new Player(plan), seen: null, round: Number.NaN, trimmed: false, rows: [], after: 0, done: false, out: false, before: settle(session, plan.set) };
        rides.push(r); go(r, t, true, tape);
      }
    }
    if (swimmers.every((s) => s.gone) && rides.every((r) => r.done)) break;
  }
  for (const r of rides) {
    const flat = new Float32Array(r.rows.length * W); r.rows.forEach((row, k) => { flat.set(row, k * W); flat[k * W] = row[0] - head.placed - (r.stand ?? 0); });
    const bytes = new Uint8Array(flat.buffer); let left = bytes.length, at = 0; while (left > 0) { const k = writeSync(file, bytes, at, left); at += k; left -= k; }
    const zero = head.placed + (r.stand ?? 0), rows = rowsOf({ way: WAY, columns: COLUMNS, rows: r.rows.map((x) => [x[0] - zero, ...x.slice(1)]) });
    const tops = rows.length > 5 ? bottomTops(rows, WAY).map((m) => r3({ moments: m.moments, why: m.why, measures: { ...wayMeasures(trackOf(rows), m.moments), ...m.measures } })) : [];
    appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: n, arm: r.arm, name: r.plan.name, plan: { ...r.plan, name: undefined }, placed: head.placed, stand: r.stand ?? null, begins: r.hand.begins, ...(r.hand.gaveUp ? { gaveUp: true } : {}), fell: r.fell === undefined || r.stand === undefined ? null : r3(r.fell - r.stand), cause: r.cause ?? null, test: r.test ?? null, ...(r.out ? { out: true } : {}), at: written, count: r.rows.length, tops })}\n`);
    written += r.rows.length;
  }
  tape.close();
}
closeSync(file);
appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000 })}\n`);
