/** What is kept of a surfer on every step, 32 bits a number. Angles in degrees; across the board + is toward its left (+x of the board), as the stick's own sign; the balance's own states keep its signs (the other way). */
import { Vector3 } from 'three';
import type { RideSession } from '../../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { RIDER_PHASES } from '../../../../../src/wave/SurfZoneRunner';
import type { WaveFrame } from '../../../../../src/physics/waveFrame';
import type { Any, Sea } from './sea';

export const COLUMNS = ['t', 'phase', 'x', 'y', 'z', 'qx', 'qy', 'qz', 'qw', 'vx', 'vy', 'vz', 'wx', 'wy', 'wz', 'bx', 'by', 'bz', 'bvx', 'bvy', 'bvz', 'fx', 'fy', 'fz', 'copx', 'copz', 'px', 'py', 'pz',
  'rest', 'ext', 'bank', 'roll', 'rail', 'ankleRest', 'stick', 'l2', 'r2', 'ask', 'want', 'cap', 'share', 'aimLean', 'aimRoll', 'aimTurn', 'aimSlip', 'aimAnkle', 'aimTwist', 'planLean', 'planRoll', 'rawAnkle', 'sentAnkle', 'rawTwist', 'sentTwist',
  'reserve', 'margin', 'across', 'past', 'grip', 'knee', 'through', 'forward', 'ahead', 'face', 'faceHeight', 'crest', 'twist', 'swing', 'tilt', 'turn', 'quick', 'load', 'nose', 'wetted',
  's0', 's1', 's2', 's3', 's4', 's5', 's6', 'active', 'side', 'e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'depth', 'rawMargin', 'legRate', 'flowx', 'flowz', 'askPull', 'asks', 'needs', 'length', 'back', 'planRate', 'go', 'over'] as const;
const DEG = 180 / Math.PI, across = new Vector3(), ahead = new Vector3(), up = new Vector3(), nose = new Vector3(), sample = createWaterSample();
export function rowOf(sea: Sea, session: RideSession, t: number, f: WaveFrame | undefined, held: { stick: number; l2: number; r2: number }, out: Float32Array, at: number): void {
  const { board } = session, rd = session.rider as Any, c = board.centerOfMass, q = board.orientation, v = board.velocity, w = board.angularVelocity, on = rd.attached && session.phase === 'standing';
  const u = sea.water.sampleAt(board.position.x, board.position.y, board.position.z, sample), wet = u.outsideDomain ? 0 : 1, fx = wet * u.flowX, fz = wet * u.flowZ;
  across.set(1, 0, 0).applyQuaternion(rd.heading); ahead.set(0, 0, 1).applyQuaternion(rd.heading); up.set(0, 1, 0).applyQuaternion(q); nose.set(0, 0, 1).applyQuaternion(q);
  const roll = Math.atan2(up.dot(across), up.y), under = rd.waterUp as Vector3, tilt = under ? Math.atan2(under.dot(across), under.y) : 0;
  const cop = rd.contact.centreOfPressure as Vector3, force = rd.contact.force as Vector3, p = board.toWorld(cop, new Vector3());
  const wb = rd.waterBalance as Any, water = wb?.water as Any, n = (x: Any): number => (typeof x === 'number' ? x : NaN), s = rd.senseScratch as number[], e = water?.estimate as Float64Array | undefined, place = water?.at as Float64Array | undefined, tf = rd.turnForce as Any;
  const rx = v.x - fx, rz = v.z - fz;
  const row = [t, RIDER_PHASES.indexOf(session.phase as Any), c.x, c.y, c.z, q.x, q.y, q.z, q.w, v.x, v.y, v.z, w.x, w.y, w.z, rd.position.x, rd.position.y, rd.position.z, rd.velocity.x, rd.velocity.y, rd.velocity.z, force.x, force.y, force.z, cop.x, cop.z, p.x, p.y, p.z,
    rd.leg.rest, rd.leg.extension, rd.bank.angle * DEG, roll * DEG, (roll - tilt) * DEG, rd.ankleRest * DEG, held.stick, held.l2, held.r2, rd.leanProbe.ask * DEG, rd.leanProbe.want * DEG, rd.leanProbe.cap * DEG, n(wb?.share),
    water ? -water.aim.x[2] * DEG : NaN, water ? -water.aim.x[0] * DEG : NaN, water ? -water.aim.x[4] * DEG : NaN, water ? -water.aim.x[5] * DEG : NaN, water ? -water.aim.u[0] * DEG : NaN, water ? -water.aim.u[1] : NaN, place ? -place[2] * DEG : NaN, place ? -place[0] * DEG : NaN,
    n(wb ? -wb.raw[0] * DEG : NaN), n(wb ? -wb.sent[0] * DEG : NaN), n(wb ? -wb.raw[1] : NaN), n(wb ? -wb.sent[1] : NaN),
    on ? rd.balanceReserve : 0, rd.human.state.margin, rd.human.state.across, rd.human.state.past, rd.frictionUsed, rd.kneeUsed, Math.hypot(rx, v.y - wet * u.flowY, rz), rd.leanProbe.speedThrough,
    f?.valid ? f.aheadOfCrest : NaN, f?.valid ? f.faceFraction : NaN, f?.valid ? f.faceHeight : NaN, f?.valid ? f.crestSpeed : NaN, rd.twistBody.angle * DEG, rd.swing.angle * DEG, tilt * DEG, (rd.up as Vector3).dot(w) * DEG, n(rd.quickLean), rd.legLoad / (rd.mass * 9.81), Math.atan2(nose.x, nose.z) * DEG, board.wettedArea,
    ...(s ? s.slice(0, 7) : new Array(7).fill(NaN)), rd.twistBody.active, rx * across.x + rz * across.z, ...(e ? Array.from(e) : new Array(10).fill(NaN)), Math.max(0, -rd.leg.rest), rd.rawMargin, rd.leg.rate, fx, fz, n(tf?.pull), n(tf?.asks), n(tf?.needs), n(rd.legLength), tf ? Number(tf.back) : NaN, place ? -place[3] * DEG : NaN, n(water?.go), n(rd.acrossTo)];
  if (row.length !== COLUMNS.length) throw new Error(`a row of ${row.length}, ${COLUMNS.length} names`);
  out.set(row, at);
}
