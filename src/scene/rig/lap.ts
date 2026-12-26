import { Vector3 } from 'three';
import type { Side } from './humanoidBones';

/** How far a thigh with what is worn over it stands off its hip-to-knee line on the front, m, at each of `LAP.at` (`lapOf` measures it on the drawn body). */
export type Lap = Record<Side, number[]>;

/**
 * Sitting, a hand laid on the thigh of a body whose thighs are known (`HumanoidRig.lap`): the wrist `along` of the way from the hip to the knee where the
 * arm reaches it (eased over `ease` where it doesn't), `palm` of the hand's length (the wrist to the middle finger's knuckle) over what the thigh wears
 * (the skin under the bones' line is 0.36 to 0.43 of it over the palm, on all five rebuilt surfers), and the hand on along the
 * thigh, half way from the forearm's way across it. Until the share `there` of the sitting the thigh is taken where it will lie, then more and more where
 * it is drawn. Its height is read at `at`, each time the highest point within `near` along (a share too) and `half` across, m.
 */
export const LAP = { at: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], near: 0.05, half: 0.045, along: 0.6, ease: 0.05, palm: 0.43, there: 0.8 };

/** The thigh's height at `t` of the way along it, m. */
export function lapHeight(heights: readonly number[], t: number): number {
  const { at } = LAP, last = at.length - 1;
  const place = Math.min(last, Math.max(0, (t - at[0]) / (at[1] - at[0])));
  const i = Math.min(last - 1, Math.floor(place));
  return heights[i] + (heights[i + 1] - heights[i]) * (place - i);
}

/** Where the bones' line of a hand lying on the thigh runs, `t` of the way from the hip to the knee: over the thigh along `up` (unit, square to it). */
export function lapPoint(hip: Vector3, knee: Vector3, up: Vector3, heights: readonly number[], t: number, hand: number, out: Vector3): Vector3 {
  return out.copy(hip).lerp(knee, t).addScaledVector(up, lapHeight(heights, t) + LAP.palm * hand);
}

/** How far the thigh comes over the straight line of a hand's length (`hand`, a share of the thigh) from `t` on, m: a fold of the cloth under the palm or the fingers. */
export function lapFold(heights: readonly number[], t: number, hand: number): number {
  const from = lapHeight(heights, t), rise = lapHeight(heights, t + hand) - from;
  let fold = 0;
  for (let i = 1; i <= 6; i += 1) fold = Math.max(fold, lapHeight(heights, t + (i / 4) * hand) - from - (i / 4) * rise);
  return fold;
}
