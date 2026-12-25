/** What board, body, water and wall do at one moment of a ride, for `rides.ts`. It only reads. The first 30 columns are those of `first-turn-new-waves/look.ts` (`claude/stand-depth` 050c8d731) without the height the balance is told. */
import { Quaternion, Vector3 } from 'three';
import type { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { speedThroughWater } from '../../../../src/physics/takeOffCue';
import type { WaveFrame } from '../../../../src/physics/waveFrame';
import type { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, emptyLane, steepFoot } from '../../../../src/wave/steepMap';

const DEG = 180 / Math.PI, mine = createWaterSample(), through = createWaterSample();
const r = (v: number | undefined | null, n = 2) => (v === undefined || v === null || !Number.isFinite(v) ? null : Number(v.toFixed(n)));

/** Where the wall stands at one place along the shore: its share and height; its crest and its foot, z; how far ahead of the white's end the place is; how far the point `z` lies ahead of the wall's crest and of its foot (under 0: on the wall's side of it), m; the wave's pace there, m/s. */
export interface Wall { slot: number; share: number; height: number; low: number; crestZ: number; footZ: number; ahead: number; toCrest: number; toFoot: number; pace: number }
const lane = emptyLane();
/** The wall at x: that of the wave in `slot`, or of the one whose crest is the nearest to z (none if it is more than 40 m away). */
export function wallAt(steep: SteepFaceTracker | undefined, x: number, z: number | null, slot?: number): Wall | undefined {
  if (!steep?.live) return undefined;
  let best: Wall | undefined;
  for (let k = slot ?? 0; k < (slot === undefined ? STEEP_SLOTS : slot + 1); k += 1) {
    const head = k * STEEP_SLOT_FLOATS;
    if (!(steep.lanes[head + 1] > 0) || !steep.map.laneAt(k, x, lane)) continue;
    const crestZ = lane.zc + lane.d, footZ = crestZ + steepFoot(lane), toCrest = z === null ? 0 : z - crestZ;
    if (Math.abs(toCrest) > 40 || (best && Math.abs(best.toCrest) <= Math.abs(toCrest))) continue;
    best = { slot: k, share: lane.g, height: lane.top - lane.low, low: lane.low, crestZ, footZ, ahead: (x - steep.lanes[head + 4]) * steep.lanes[head + 5], toCrest, toFoot: z === null ? 0 : z - footZ, pace: lane.c };
  }
  return best;
}

/**
 * What a `p` row holds. In every sideways number + is the way the wave breaks (`way`: toward -x on the Canyon), which is the way the turn goes. Degrees, m, m/s, millimetres (`feet`, `feetWanted`, `capture`), shares of the weight (`load`).
 * `over`: the board's middle over the water. `slope`: the steepest tilt of the water under the board. `share` to `pace`: `Wall`'s. `high`: the place on the wall, 0 at its foot, 1 at its crest, by the water's height. `body..`: the body's middle over the board's, in the deck's own directions, and how fast it moves against the board; `spin..`: how fast the deck turns about its own side, upright and long axes, degrees a second.
 * `by..`: the board's way through the water in the deck's own directions. `gap`: how far behind the surfer along the wave the nearest white of this crest is, m (none within 60 m: empty).
 */
export const COLS = ['tS', 'v', 'throughWater', 'nose', 'travel', 'roll', 'pitch', 'lean', 'feet', 'feetWanted', 'load', 'capture', 'margin', 'reserve', 'slopeSide', 'slopeBeach', 'ahead', 'crestSpeed', 'over', 'white', 'flowSide', 'flowBeach', 'flowUp', 'up', 'depth', 'stick', 'limit', 'tall', 'know', 'asked',
  'x', 'z', 'along', 'beach', 'slope', 'share', 'height', 'whiteTo', 'toCrest', 'toFoot', 'pace', 'high', 'bodySide', 'bodyUp', 'bodyOn', 'bodySideV', 'bodyUpV', 'bodyOnV', 'spinPitch', 'spinYaw', 'spinRoll', 'bySide', 'byUp', 'byOn', 'r2', 'gap'];
export const LIMITS = ['margin', 'grip', 'knee', 'posture', 'flight'];
const turn = new Quaternion(), at = new Vector3(), rel = new Vector3(), spin = new Vector3(), by = new Vector3();
/** One row of `COLS`, read after the step; nothing here is written back. */
export function look(session: RideSession, water: SurfWater, tS: number, f: Pick<WaveFrame, 'valid' | 'aheadOfCrest' | 'crestSpeed'>, input: { steer?: number; compress?: number }, wall: Wall | undefined, gap: number | null = null, way: 1 | -1 = -1): (number | null)[] {
  const board = session.board, rider = session.rider as any, p = board.centerOfMass, v = board.velocity, o = board.orientation;
  const w = water.sampleAt(p.x, p.y, p.z, mine), state = rider.human.state, limits = rider.balanceLimits;
  const nose = Math.atan2(2 * (o.x * o.z + o.w * o.y), 1 - 2 * (o.x ** 2 + o.y ** 2)) * DEG;
  const sideUp = 2 * (o.x * o.y + o.w * o.z), noseUp = 2 * (o.y * o.z - o.w * o.x);
  turn.copy(o).conjugate();
  at.copy(rider.position).sub(board.position).applyQuaternion(turn); rel.copy(rider.velocity).sub(v).applyQuaternion(turn);
  spin.copy(board.angularVelocity).applyQuaternion(turn); by.set(v.x - w.flowX, v.y - w.flowY, v.z - w.flowZ).applyQuaternion(turn);
  const flat = Math.min(1, Math.max(-1, w.normalY));
  return [r(tS, 3), r(Math.hypot(v.x, v.z)), r(speedThroughWater(board, water, through)), r(way * nose, 1), r(way * Math.atan2(v.x, v.z) * DEG, 1), r(-way * Math.asin(Math.max(-1, Math.min(1, sideUp))) * DEG, 1), r(Math.asin(Math.max(-1, Math.min(1, noseUp))) * DEG, 1),
    r(way * rider.bank.angle * DEG, 1), r(way * rider.contact.centreOfPressure.x * 1000, 0), r(way * rider.desiredCop.x * 1000, 0), r(rider.feetLoad / (rider.mass * 9.81)), r(way * state.across * 1000, 0), r(state.margin), r(rider.balanceReserve),
    r(-way * Math.atan(w.slopeX) * DEG, 1), r(Math.atan(-w.slopeZ) * DEG, 1), r(f.valid ? f.aheadOfCrest : NaN), r(f.valid ? f.crestSpeed : NaN), r(p.y - w.surfaceY), r(w.breaking), r(way * w.flowX), r(w.flowZ), r(w.flowY), r(v.y), r(rider.stanceDepth, 3), r(way * (input.steer ?? 0)), LIMITS.indexOf(limits.limit),
    r(rider.legLength, 3), r(rider.waterBalance?.share), r(way * rider.leanAsked * DEG, 1),
    r(p.x), r(p.z), r(way * v.x), r(v.z), r(Math.acos(flat) * DEG, 1), r(wall?.share), r(wall?.height), r(wall?.ahead, 1), r(wall?.toCrest), r(wall?.toFoot), r(wall?.pace), r(wall ? (w.surfaceY - wall.low) / wall.height : undefined),
    r(way * at.x, 3), r(at.y, 3), r(at.z, 3), r(way * rel.x), r(rel.y), r(rel.z), r(spin.x * DEG, 0), r(way * spin.y * DEG, 0), r(-way * spin.z * DEG, 0), r(way * by.x), r(by.y), r(by.z), r(input.compress ?? 0), r(gap, 0)];
}

/**
 * The way up, from the press of the button to the stand or the fall: `COLS`, with `tS` the seconds after the press, and beside them: `noseOver`, `tailOver`: the board's two tips over the water, m; `off`: how far the body is pushed from where its posture has it, m (the game's test that ends a pop-up);
 * `air`: s without a hold on the deck; `part`: the place in `PARTS`. It only reads.
 */
export const PARTS = ['prone', 'push', 'landing', 'standing', 'recover'];
export const UPCOLS = [...COLS, 'noseOver', 'tailOver', 'off', 'air', 'part'];
const tip = new Vector3();
export function lookUp(session: RideSession, water: SurfWater, tS: number, f: Pick<WaveFrame, 'valid' | 'aheadOfCrest' | 'crestSpeed'>, input: { steer?: number; compress?: number }, wall: Wall | undefined, gap: number | null = null): (number | null)[] {
  const { board } = session, rider = session.rider as any, { shape } = board;
  const over = (end: 0 | 1) => { board.toWorld({ x: 0, y: shape.curves.rocker(end), z: (end - 0.5) * shape.length }, tip); return tip.y - water.surfaceAt(tip.x, tip.z); };
  return [...look(session, water, tS, f, input, wall, gap), r(over(1)), r(over(0)), r(rider.postureError, 3), r(rider.flightTime, 3), PARTS.indexOf(rider.phase)];
}
