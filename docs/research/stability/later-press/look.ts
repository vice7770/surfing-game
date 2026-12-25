/** What board, body and water do at one moment of a ride, for `press.ts`. It only reads. The first 30 columns are those of `first-turn-new-waves/look.ts` (`claude/stand-depth`) without the height the balance is told; `over` is its `high`, `know` its `share`. */
import { Quaternion, Vector3 } from 'three';
import type { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../src/physics/takeOffCue';
import type { WaveFrame } from '../../../../src/physics/waveFrame';

const DEG = 180 / Math.PI, mine = createWaterSample(), through = createWaterSample();
const r = (v: number | undefined | null, n = 2) => (v === undefined || v === null || !Number.isFinite(v) ? null : Number(v.toFixed(n)));

/** The front of the surfer's own wave where they are: its steepest metre, degrees; how far ahead of the crest that is, m; how high the crest stands over the lowest water in front of it, m; and how high up it the board's water is (0 that low water, 1 the crest). */
export interface Front { steep: number; at: number; height: number; high: number }

/**
 * What a `p` row holds. In every sideways number + is the way the wave breaks (`way`: toward -x on the Canyon), which is the way the turn goes. Degrees, m, m/s, millimetres (`feet`, `feetWanted`, `capture`), shares of the weight (`load`).
 * `over`: the board's middle over the water. `ahead`: how far the board is ahead of the crest. `slope`: the tilt of the water under the board. `gap`: how far behind the surfer along the wave the nearest white of this crest is, m (none within 60 m: empty). `steep` to `high`: `Front`'s. `spin..`: how fast the deck turns about its own side, upright and long axes, degrees a second.
 */
export const COLS = ['tS', 'v', 'throughWater', 'nose', 'travel', 'roll', 'pitch', 'lean', 'feet', 'feetWanted', 'load', 'capture', 'margin', 'reserve', 'slopeSide', 'slopeBeach', 'ahead', 'crestSpeed', 'over', 'white', 'flowSide', 'flowBeach', 'flowUp', 'up', 'depth', 'stick', 'limit', 'tall', 'know', 'asked',
  'x', 'z', 'along', 'beach', 'slope', 'gap', 'steep', 'steepAt', 'height', 'high', 'spinPitch', 'spinYaw', 'spinRoll', 'r2', 'l2'];
export const LIMITS = ['margin', 'grip', 'knee', 'posture', 'flight'];
const turn = new Quaternion(), spin = new Vector3();
/** One row of `COLS`, read after the step; nothing here is written back. */
export function look(session: RideSession, water: SurfWater, tS: number, f: Pick<WaveFrame, 'valid' | 'aheadOfCrest' | 'crestSpeed'>, input: { steer?: number; compress?: number; crouch?: number }, front: Front | undefined, gap: number | null = null, way: 1 | -1 = -1): (number | null)[] {
  const board = session.board, rider = session.rider as any, p = board.centerOfMass, v = board.velocity, o = board.orientation;
  const w = water.sampleAt(p.x, p.y, p.z, mine), state = rider.human.state, limits = rider.balanceLimits;
  const nose = Math.atan2(2 * (o.x * o.z + o.w * o.y), 1 - 2 * (o.x ** 2 + o.y ** 2)) * DEG;
  const sideUp = 2 * (o.x * o.y + o.w * o.z), noseUp = 2 * (o.y * o.z - o.w * o.x);
  turn.copy(o).conjugate(); spin.copy(board.angularVelocity).applyQuaternion(turn);
  const flat = Math.min(1, Math.max(-1, w.normalY));
  return [r(tS, 3), r(Math.hypot(v.x, v.z)), r(speedThroughWater(board, water, through)), r(way * nose, 1), r(way * Math.atan2(v.x, v.z) * DEG, 1), r(-way * Math.asin(Math.max(-1, Math.min(1, sideUp))) * DEG, 1), r(Math.asin(Math.max(-1, Math.min(1, noseUp))) * DEG, 1),
    r(way * rider.bank.angle * DEG, 1), r(way * rider.contact.centreOfPressure.x * 1000, 0), r(way * rider.desiredCop.x * 1000, 0), r(rider.feetLoad / (rider.mass * 9.81)), r(way * state.across * 1000, 0), r(state.margin), r(rider.balanceReserve),
    r(-way * Math.atan(w.slopeX) * DEG, 1), r(Math.atan(-w.slopeZ) * DEG, 1), r(f.valid ? f.aheadOfCrest : NaN), r(f.valid ? f.crestSpeed : NaN), r(p.y - w.surfaceY), r(w.breaking), r(way * w.flowX), r(w.flowZ), r(w.flowY), r(v.y), r(rider.stanceDepth, 3), r(way * (input.steer ?? 0)), LIMITS.indexOf(limits.limit),
    r(rider.legLength, 3), r(rider.waterBalance?.share), r(way * rider.leanAsked * DEG, 1),
    r(p.x), r(p.z), r(way * v.x), r(v.z), r(Math.acos(flat) * DEG, 1), r(gap, 0), r(front?.steep, 1), r(front?.at, 1), r(front?.height), r(front?.high),
    r(spin.x * DEG, 0), r(way * spin.y * DEG, 0), r(-way * spin.z * DEG, 0), r(input.compress ?? 0), r(input.crouch ?? 0)];
}

/**
 * The way up, from the press of the button to the stand or the fall: `COLS`, with `tS` the seconds after the press, and beside them: `noseOver`, `tailOver`: the board's two tips over the water, m; `off`: how far the body is pushed from where its posture has it, m (the game's test that ends a pop-up);
 * `air`: s without a hold on the deck; `part`: the place in `PARTS`. It only reads.
 */
export const PARTS = ['prone', 'push', 'landing', 'standing', 'recover'];
export const UPCOLS = [...COLS, 'noseOver', 'tailOver', 'off', 'air', 'part'];
const tip = new Vector3();
export function lookUp(session: RideSession, water: SurfWater, tS: number, f: Pick<WaveFrame, 'valid' | 'aheadOfCrest' | 'crestSpeed'>, input: { steer?: number; compress?: number; crouch?: number }, front: Front | undefined, gap: number | null = null): (number | null)[] {
  const { board } = session, rider = session.rider as any, { shape } = board;
  const over = (end: 0 | 1) => { board.toWorld({ x: 0, y: shape.curves.rocker(end), z: (end - 0.5) * shape.length }, tip); return tip.y - water.surfaceAt(tip.x, tip.z); };
  return [...look(session, water, tS, f, input, front, gap), r(over(1)), r(over(0)), r(rider.postureError, 3), r(rider.flightTime, 3), PARTS.indexOf(rider.phase)];
}
