/**
 * **Step 3.9q phase 22 (`DesignWeights.picture: 'face'` and `'faceRighting'`, the `?facePicture=on|righting` dev
 * switch): the board on the face in the balance's picture** (`docs/research/stability/held-line/README.md`, phases 6
 * and 22; `REGISTRATION.md` amendment AE).
 *
 * Phase 6 read the hull's own roll moment and side force on the face (the ledger, in the ride's closed loop, 9–13 m/s,
 * 36 203 ticks in 145 rides) against today's picture. Two numbers were robust there:
 * - **the righting** (the roll moment per roll, K per roll about the deck): near flat (rail under 12°) the face rights
 *   the board at 0.79–0.87 of today's picture; on the rail (12–20°) at 0.69–0.93 of it, 0.1–0.45 of the way from today's
 *   picture toward phase 4's flat-water rows at 10–12 m/s;
 * - **the grip** (the side force per slip): about half of today's picture near flat (0.50–0.61), matching 3.6e's yaw
 *   moment per slip at 53–54 %.
 *
 * P1 (`'faceRighting'`) carries the righting; P2 (`'face'`) carries the righting and the grip. They are physical scales
 * on the water's twelve derivatives, passed through `plantAt`'s own `scales` (the route `multipliedPlantAt` passes 3.6m's
 * and 3.6t's water multipliers by), on every other option of the shipped call unchanged:
 * - **the speed**: the full scale at 9 m/s and above (held above 12 m/s, the schedule's own last knot), 1 at 8.5 m/s and
 *   below, linear between, so on the schedule's 0.5 m/s knots every knot from 9 m/s carries it and none below does;
 * - **the righting** (`rollK`): ×0.85 at rails up to 10°; at 15° and above, the 15° row of phase 6's rule "a third of the
 *   way from today's 9 m/s rail rows to phase 4's flat rows" (`FACE_RIGHTING_15`, from
 *   `held-line/tools/p22scales.py`); linear between 10° and 15°. Above 15° the 15° value is held: at 20° today's
 *   righting passes through zero near 10 m/s, so a ratio there is not a scale. Under the schedule's 12° rail cap no
 *   design reads a knot above 15°;
 * - **the grip** (P2 only): the side force per slip (`slipY`) ×0.55 and the yaw moment per slip (`slipN`) ×0.535, at
 *   every rail (on the rail the grip was not compared, so the one scale is carried);
 * - **everything else ×1**: the roll moment per slip (not read on the face), the roll's side force and yaw moment, the
 *   yaw-rate and roll-rate rows, the inertias and the twist; and every stance alike (the water's rows have no stance).
 */
import { MEASURED_WATER } from './measuredPicture';

export type FaceKind = 'face' | 'faceRighting';
/** The righting near flat, at rails up to `FACE_FLAT_RAIL` (phase 6: 0.79–0.87 of today's under 12°). */
export const FACE_RIGHTING_FLAT = 0.85;
/** The schedule's speed knots the rail table is given at, m/s. */
export const FACE_SPEEDS = [9, 9.5, 10, 10.5, 11, 11.5, 12] as const;
/**
 * The righting at the 15° knot: (today + (flat − today) / 3) / today of K per roll, today's being `PLANT_SPEEDS` plus
 * `RAIL_PLANT`'s 9 m/s rail delta and the flat rows phase 4's cells (`held-line/tools/p22scales.py`, `out/p22-scales.md`).
 */
export const FACE_RIGHTING_15 = [0.8892, 0.8709, 0.9077, 0.7729, 0.7422, 0.7219, 0.7025] as const;
/** The grip: the side force per slip (phase 6: 0.50–0.61 of today's near flat). */
export const FACE_GRIP = 0.55;
/** The yaw moment per slip (3.6e: 53–54 % above 8.7 m/s). */
export const FACE_SLIP_YAW = 0.535;
const DEG = Math.PI / 180;
/** Up to this rail the righting is the flat one, rad (the schedule's 10° knot). */
export const FACE_FLAT_RAIL = 10 * DEG;
/** From this rail the righting is the 15° row's, rad (the schedule's 15° knot). */
export const FACE_RAIL_RAIL = 15 * DEG;
/** Below this speed no scale acts, m/s; from `FACE_SPEEDS[0]` the full one. */
export const FACE_FROM = 8.5;

/** How much of the scale acts at a speed: 0 at 8.5 m/s and below, 1 from 9 m/s. */
export function faceShare(speed: number): number {
  return Math.max(0, Math.min(1, (speed - FACE_FROM) / (FACE_SPEEDS[0] - FACE_FROM)));
}

/** The righting's full scale (before the speed's share) at a speed (m/s) and rail (rad). */
export function faceRighting(speed: number, rail: number): number {
  const v = Math.max(FACE_SPEEDS[0], Math.min(FACE_SPEEDS[FACE_SPEEDS.length - 1], speed));
  let i = 0;
  while (i < FACE_SPEEDS.length - 2 && v > FACE_SPEEDS[i + 1]) i += 1;
  const f = (v - FACE_SPEEDS[i]) / (FACE_SPEEDS[i + 1] - FACE_SPEEDS[i]);
  const onRail = FACE_RIGHTING_15[i] + f * (FACE_RIGHTING_15[i + 1] - FACE_RIGHTING_15[i]);
  const a = Math.abs(rail);
  const g = Math.max(0, Math.min(1, (a - FACE_FLAT_RAIL) / (FACE_RAIL_RAIL - FACE_FLAT_RAIL)));
  return FACE_RIGHTING_FLAT + g * (onRail - FACE_RIGHTING_FLAT);
}

/**
 * The water's twelve scales (`MEASURED_WATER`'s order, `plantAt`'s `scales`) for the face picture at a speed and rail,
 * or `undefined` where every scale would be 1 (below 8.5 m/s), so the caller makes the shipped call there.
 */
export function facePictureScales(speed: number, rail: number, kind: FaceKind): number[] | undefined {
  const s = faceShare(speed);
  if (!(s > 0)) return undefined;
  const at = (m: number) => 1 + s * (m - 1);
  const out = new Array<number>(MEASURED_WATER.length).fill(1);
  out[MEASURED_WATER.indexOf('rollK')] = at(faceRighting(speed, rail));
  if (kind === 'face') {
    out[MEASURED_WATER.indexOf('slipY')] = at(FACE_GRIP);
    out[MEASURED_WATER.indexOf('slipN')] = at(FACE_SLIP_YAW);
  }
  return out;
}
