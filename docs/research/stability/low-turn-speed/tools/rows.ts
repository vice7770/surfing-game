/** What `ride.ts` (recorded seas) and `live.ts` (the running sea) write down of every step: the time map's columns, and more behind them. */
import { Vector3 } from 'three';
import { DEG } from '../../../../../scripts/timing-moments';
import { COLUMNS as BASE, MORE } from '../../../../../scripts/timing-stored';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { createWaterSample, type SurfWater } from '../../../../../src/physics/SurfWater';
import { RIDER_PHASES } from '../../../../../src/wave/SurfZoneRunner';
import type { Any } from './sea';

/** Behind the time map's columns: the hand's other fingers, the lines of body and board across the board (+ its left, deg), where the feet press (m), what is used of each limit, the turn about the deck's upright (deg/s), what the balance was asked, and how the water slopes under the board. */
export const EXTRA = ['snap', 'trim', 'back', 'bank', 'roll', 'rail', 'copx', 'copz', 'fx', 'fy', 'fz', 'margin', 'grip', 'knee', 'ext', 'rest', 'legRate', 'spin', 'twist', 'swing', 'slip', 'wetted', 'ask', 'want', 'cap', 'bx', 'by', 'bz', 'wx', 'wy', 'wz', 'flowx', 'flowy', 'flowz', 'tilt', 'past', 'rawTwist', 'sentTwist', 'rawAnkle', 'sentAnkle', 'slopeX', 'slopeZ'] as const;
/**
 * With LEDGER=1: who turns the board about its deck's upright, N·m, + turning the nose to the board's left: the roll account of `BoardBody` read about another axis, which `spinbench.py` sets in the bundled bench (the game's own file stays as it is).
 * `sRider` is what is left over: all that comes through the feet, the surfer's own inertia with it; `sTwist` the torque of the twist alone; `sTotal` what the board took.
 */
/** The book of the low turn: the board's mean forces over the step, N (`BoardBody.forces`), the water on every part of the body and on the two hands, N, the surfer's own velocity, m/s, and the two masses, kg. */
const HULL = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'bed', 'fins', 'rails', 'froth', 'suction'] as const, BODY = ['pelvis', 'torso', 'head', 'armL', 'armR', 'legL', 'legR', 'handL', 'handR'] as const, XYZ = ['x', 'y', 'z'] as const;
const BOOK = [...HULL.flatMap((k) => XYZ.map((a) => `F${k}.${a}`)), ...BODY.flatMap((k) => XYZ.map((a) => `B${k}.${a}`)), 'bvx', 'bvy', 'bvz', 'boardMass', 'bodyMass'];
const SPIN = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'froth', 'gyro', 'rider', 'total'] as const, LEDGER = process.env.LEDGER === '1';
if (LEDGER) BoardBody.rollLedger = true;
/** How far from the tail the bottom is wet, of the board's length (0 the tail, 1 the nose, NaN all dry): anywhere, along the middle, along the rail on the wave's side (-x) and on the other; and where it begins to be wet at the tail's end. Then how far the tail and the nose lie under the water straight above them, m. */
const WET = ['wetFore', 'wetMid', 'wetIn', 'wetOut', 'wetAft', 'tailUnder', 'noseUnder'];
export const COLUMNS = [...BASE, ...MORE, ...EXTRA, ...BOOK, ...(LEDGER ? [...SPIN.map((k) => `s${k[0].toUpperCase()}${k.slice(1)}`), 'sTwist'] : []), ...WET];
function wetsOf(board: Any): number[] {
  const { samples, local, alongBoard, strips, centerOfMass: c, orientation: q } = board, R = [2 * (q.x * q.y + q.w * q.z), 1 - 2 * (q.x * q.x + q.z * q.z), 2 * (q.y * q.z - q.w * q.x)], z0 = -board.shape.length / 2, L = board.shape.length;
  const under = (k: number): number => samples[k].surfaceY - (c.y + R[0] * local[3 * k] + R[1] * local[3 * k + 1] + R[2] * local[3 * k + 2]);
  const lanes = (strips as Int32Array[]).map((strip) => {
    let fore = NaN, aft = NaN;
    for (let i = strip.length - 1; i >= 0; i -= 1) {
      const d = under(strip[i]); if (d <= 0) continue;
      const z = alongBoard[strip[i]], next = i + 1 < strip.length ? strip[i + 1] : -1, dry = next < 0 ? 0 : under(next);
      if (Number.isNaN(fore)) fore = ((next < 0 ? -z0 : z + (alongBoard[next] - z) * d / (d - dry)) - z0) / L;
      const last = i > 0 ? strip[i - 1] : -1; if (last < 0) aft = 0; else { const e = under(last); if (e <= 0) aft = (z - (z - alongBoard[last]) * d / (d - e) - z0) / L; }
    }
    return { x: local[3 * strip[strip.length >> 1]] as number, fore, aft };
  }).sort((p, q) => p.x - q.x);
  const most = (v: number[]): number => v.reduce((m, x) => (Number.isNaN(x) ? m : Number.isNaN(m) ? x : Math.max(m, x)), NaN), mid = [...lanes].sort((p, q) => Math.abs(p.x) - Math.abs(q.x)).slice(0, 2);
  return [most(lanes.map((l) => l.fore)), most(mid.map((l) => l.fore)), lanes[0].fore, lanes[lanes.length - 1].fore, -most(lanes.map((l) => -l.aft))];
}
/** How far a place on the bottom's middle line lies under the water's surface straight above it, m (`z` from mid-length, + the nose). */
function depthAt(board: Any, water: SurfWater, z: number): number { end.set(0, 0, z).applyQuaternion(board.orientation).add(board.position); return water.surfaceAt(end.x, end.z) - end.y; }
const sample = createWaterSample(), end = new Vector3(), p0 = new Vector3(), p2 = new Vector3(), up = new Vector3(), across = new Vector3(), ahead = new Vector3();
/** One step of a ride: the surfer of `session` on `water` at `time`, the wave beside them (`f`), and what the hand holds. */
export function rowOf(session: Any, water: SurfWater, time: number, f: Any, held: Any): number[] {
  const { board, rider: rd } = session, c = board.centerOfMass, q = board.orientation, v = board.velocity, w = board.angularVelocity, hips = session.renderPoint(0, p0), head = session.renderPoint(2, p2), a = rd.attached, n = (x: Any): number => (typeof x === 'number' ? x : Number.NaN);
  const u = water.sampleAt(board.position.x, board.position.y, board.position.z, sample), wet = u.outsideDomain ? 0 : 1, force = rd.contact.force, cop = rd.contact.centreOfPressure;
  across.set(1, 0, 0).applyQuaternion(rd.heading); ahead.set(0, 0, 1).applyQuaternion(rd.heading); up.set(0, 1, 0).applyQuaternion(q);
  const roll = Math.atan2(up.dot(across), up.y), under = rd.waterUp as Vector3 | undefined, tilt = under ? Math.atan2(under.dot(across), under.y) : 0, rx = v.x - wet * u.flowX, rz = v.z - wet * u.flowZ, wb = rd.waterBalance as Any;
  const row = [time, RIDER_PHASES.indexOf(session.phase as Any), c.x, c.y, c.z, q.x, q.y, q.z, q.w, v.x, v.y, v.z, hips.x, hips.y, hips.z, head.x, head.y, head.z, held.stick, held.l2, held.r2,
    f.valid ? f.aheadOfCrest : NaN, f.valid ? f.faceFraction : NaN, a ? rd.balanceReserve ?? 1 : 0, a ? rd.drawnTwist * DEG : NaN, a ? Math.hypot(force.x, force.y, force.z) / (rd.mass * 9.81) : NaN, Math.hypot(rx, v.y - wet * u.flowY, rz), f.valid ? f.faceHeight : NaN, f.valid ? f.crestSpeed : NaN,
    held.snap, held.trim, held.back, rd.bank.angle * DEG, roll * DEG, (roll - tilt) * DEG, cop.x, cop.z, force.x, force.y, force.z, n(rd.human.state.margin), n(rd.frictionUsed), n(rd.kneeUsed), n(rd.leg.extension), n(rd.leg.rest), n(rd.leg.rate), up.dot(w) * DEG, rd.twistBody.angle * DEG, rd.swing.angle * DEG,
    Math.atan2(rx * across.x + rz * across.z, rx * ahead.x + rz * ahead.z) * DEG, board.wettedArea, rd.leanProbe.ask * DEG, rd.leanProbe.want * DEG, rd.leanProbe.cap * DEG, rd.position.x, rd.position.y, rd.position.z, w.x, w.y, w.z, wet * u.flowX, wet * u.flowY, wet * u.flowZ, tilt * DEG, n(rd.human.state.past),
    n(wb ? wb.raw[1] : NaN), n(wb ? wb.sent[1] : NaN), n(wb ? wb.raw[0] * DEG : NaN), n(wb ? wb.sent[0] * DEG : NaN), wet * u.slopeX, wet * u.slopeZ,
    ...HULL.flatMap((k) => XYZ.map((d) => board.forces[k][d])), ...Array.from(rd.reaction as Float64Array, (j) => j * 60), rd.velocity.x, rd.velocity.y, rd.velocity.z, board.mass, rd.mass, ...(LEDGER ? [...SPIN.map((k) => board.roll[k]), n(rd.twistBody.torque)] : []), ...wetsOf(board), depthAt(board, water, -board.shape.length / 2), depthAt(board, water, board.shape.length / 2)];
  if (row.length !== COLUMNS.length) throw new Error(`a row of ${row.length}, ${COLUMNS.length} names`);
  return row;
}
