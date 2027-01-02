/** What `ride.ts` (recorded seas) and `live.ts` (the running sea) write down of every step: the time map's columns, and more behind them. */
import { Vector3 } from 'three';
import { DEG } from '../../../../../scripts/timing-moments';
import { COLUMNS as BASE, MORE } from '../../../../../scripts/timing-stored';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { createWaterSample, type SurfWater } from '../../../../../src/physics/SurfWater';
import { RIDER_PHASES } from '../../../../../src/wave/SurfZoneRunner';
import type { Any } from '../../top-turn/tools/sea';

/** Behind the time map's columns: the hand's other fingers, the lines of body and board across the board (+ its left, deg), where the feet press (m), what is used of each limit, the turn about the deck's upright (deg/s), what the balance was asked, and how the water slopes under the board. */
export const EXTRA = ['snap', 'trim', 'back', 'bank', 'roll', 'rail', 'copx', 'copz', 'fx', 'fy', 'fz', 'margin', 'grip', 'knee', 'ext', 'rest', 'legRate', 'spin', 'twist', 'swing', 'slip', 'wetted', 'ask', 'want', 'cap', 'bx', 'by', 'bz', 'wx', 'wy', 'wz', 'flowx', 'flowy', 'flowz', 'tilt', 'past', 'rawTwist', 'sentTwist', 'rawAnkle', 'sentAnkle', 'slopeX', 'slopeZ'] as const;
/**
 * The ledger of the board's pitch (`BoardBody.pitch`, N m about the board's own cross axis through its centre of mass, + lifts the nose) and where along the board each load stands (`pitchCentres`, m from the tail; the board is 1.778 m long,
 * the feet at 0.30 and 0.93 m); the board's mean forces over the step, N; the pitch ankle and what it is asked (`StandingBody`, rad, N m). Last the lean of the balance's own plan, deg, and the share of its way it goes on a step (`PlannedWaterBalance.go`).
 */
const PITCH = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'bed', 'fins', 'rails', 'froth', 'gyro', 'rider', 'total', 'feet', 'hip', 'couples'] as const;
const CENTRE = ['lift', 'liftAt', 'buoy', 'buoyAt', 'feet', 'feetAt', 'shear', 'body', 'base', 'line', 'wetArea', 'wetLength', 'wetAft', 'wetFore', 'attack', 'apart'] as const;
const HULL = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'froth'] as const, XYZ = ['x', 'y', 'z'] as const;
const BODY = ['pAngle', 'pRef', 'pRest', 'pTorque', 'pHip', 'pDeck', 'pFelt', 'tailUnder', 'noseUnder', 'deckDry', 'hollow', 'bvx', 'bvy', 'bvz', 'plan', 'go'] as const;
BoardBody.pitchLedger = true;
export const COLUMNS = [...BASE, ...MORE, ...EXTRA, ...PITCH.map((k) => `m.${k}`), ...CENTRE.map((k) => `c.${k}`), ...HULL.flatMap((k) => XYZ.map((a) => `F.${k}.${a}`)), ...BODY];
const HALF = 0.889, end = new Vector3();
const sample = createWaterSample(), p0 = new Vector3(), p2 = new Vector3(), up = new Vector3(), across = new Vector3(), ahead = new Vector3();
/** How far a place along the bottom's middle line lies under the water's surface straight above it, m (`z` from mid-length, + the nose). */
function depthAt(board: Any, water: SurfWater, z: number): number { end.set(0, 0, z).applyQuaternion(board.orientation).add(board.position); return water.surfaceAt(end.x, end.z) - end.y; }
/** The dry share of the deck where the bottom under it is wet, by area (1: an open hollow all along). */
function dry(board: Any): number {
  const { samples, alongBoard, area, normal, thickness, point } = board; let all = 0, open = 0;
  for (let k = 0; k < board.count; k += 1) {
    const u = samples[k]; if (!u.wet || u.outsideDomain) continue;
    const deep = u.surfaceY - (point[3 * k + 1] - normal[3 * k + 1] * thickness[k]); if (u.surfaceY - point[3 * k + 1] <= 0) continue;
    all += area[k]; open += area[k] * (deep <= 0 ? 1 : board.hollowOpen ? 1 - board.hollowWetAt(alongBoard[k], deep, u) : 0);
  }
  return all > 0 ? open / all : NaN;
}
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
    ...PITCH.map((k) => board.pitch[k]), ...CENTRE.map((k) => board.pitchCentres[k]), ...HULL.flatMap((k) => XYZ.map((d) => board.forces[k][d])),
    rd.standingBody.pitch.angle, rd.standingBody.reference, rd.standingBody.rest, rd.standingBody.torque, rd.standingBody.hip.torque, rd.standingBody.deckPitch, n(rd.standingBody.felt),
    depthAt(board, water, -HALF), depthAt(board, water, HALF), dry(board), board.hollowOpen ? 1 : 0, rd.velocity.x, rd.velocity.y, rd.velocity.z, wb?.planner?.at ? -wb.planner.at[2] * DEG : NaN, n(wb?.planner?.go)];
  if (row.length !== COLUMNS.length) throw new Error(`a row of ${row.length}, ${COLUMNS.length} names`);
  return row;
}
