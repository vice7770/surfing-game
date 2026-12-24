/** What the feet, the board and the water do at one moment of a ride, for `turn.ts` and its check on still water (`signs.ts`). It only reads. */
import type { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../src/physics/takeOffCue';
import type { WaveFrame } from '../../../../src/physics/waveFrame';

const DEG = 180 / Math.PI, way = -1, mine = createWaterSample(), through = createWaterSample();
const r = (v: number | undefined, n = 2) => (v === undefined || !Number.isFinite(v) ? null : Number(v.toFixed(n)));
/** What `p` and `last` hold. In every sideways number + is into the turn (toward -x): degrees, millimetres, m/s, body weights. */
export const COLS = ['tS', 'v', 'throughWater', 'nose', 'travel', 'roll', 'pitch', 'lean', 'feet', 'feetWanted', 'load', 'capture', 'margin', 'reserve', 'slopeSide', 'slopeBeach', 'ahead', 'crestSpeed', 'high', 'white', 'flowSide', 'flowBeach', 'flowUp', 'up', 'depth', 'stick', 'limit', 'told', 'tall', 'share', 'asked'];
export const LIMITS = ['margin', 'grip', 'knee', 'posture', 'flight'];
/** One row of `COLS`, read after the step; nothing here is written back. */
export function look(session: RideSession, water: SurfWater, tS: number, f: WaveFrame, stick: number): (number | null)[] {
  const board = session.board, rider = session.rider as any, p = board.centerOfMass, v = board.velocity, o = board.orientation;
  const w = water.sampleAt(p.x, p.y, p.z, mine) as any, state = rider.human.state, limits = rider.balanceLimits;
  const nose = Math.atan2(2 * (o.x * o.z + o.w * o.y), 1 - 2 * (o.x ** 2 + o.y ** 2)) * DEG;
  const sideUp = 2 * (o.x * o.y + o.w * o.z), noseUp = 2 * (o.y * o.z - o.w * o.x);
  return [r(tS, 3), r(Math.hypot(v.x, v.z)), r(speedThroughWater(board, water, through)), r(way * nose, 1), r(way * Math.atan2(v.x, v.z) * DEG, 1), r(-way * Math.asin(Math.max(-1, Math.min(1, sideUp))) * DEG, 1), r(Math.asin(Math.max(-1, Math.min(1, noseUp))) * DEG, 1),
    r(way * rider.bank.angle * DEG, 1), r(way * rider.contact.centreOfPressure.x * 1000, 0), r(way * rider.desiredCop.x * 1000, 0), r(rider.feetLoad / (rider.mass * 9.81)), r(way * state.across * 1000, 0), r(state.margin), r(rider.balanceReserve),
    r(-way * Math.atan(w.slopeX) * DEG, 1), r(Math.atan(-w.slopeZ) * DEG, 1), r(f.valid ? f.aheadOfCrest : NaN), r(f.valid ? f.crestSpeed : NaN), r(p.y - w.surfaceY), r(w.breaking), r(way * w.flowX), r(w.flowZ), r(w.flowY), r(v.y), r(rider.stanceDepth, 3), r(way * stick), LIMITS.indexOf(limits.limit),
    // The depth the balance is told and the body's true height over the feet, m; the share of the balance that knows the water; the lean asked, deg.
    r(rider.toldDepth, 3), r(rider.legLength, 3), r(rider.waterBalance?.share), r(way * rider.leanAsked * DEG, 1)];
}
