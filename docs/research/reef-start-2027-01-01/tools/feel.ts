/** What the surfer feels of the wave, as `top-bound/tools/skill.ts` and `top.ts` (`claude/top-bound`) tell it: how far the crest is behind the body and how fast it comes, and how steep the water stands. */
import { DEG } from '../../../../scripts/timing-moments';
import type { SurfWater, WaterSample } from '../../../../src/physics/SurfWater';
import type { WaveFrame } from '../../../../src/physics/waveFrame';

const STEP = 1 / 60, WINDOW = 16;
export interface Felt { /** The crest behind the body, m. */ behind: number; /** The steepest water from the crest to 4.8 m in front of it, deg. */ wall: number }
/** The crest comes once it has been over `far` s away and is nearer now; `half`: half a tick more, so that a moment is met to the nearest one. */
export const AWAY = { far: 0.85, half: 0.012 } as const;
/** The crest behind the body at tick `i`, m, and how fast it comes, m/s: a straight line through the last 16 ticks, for the gauge finds the crest in stairs of about 0.3 m. */
export function crest(felt: readonly Felt[], i: number): [number, number] {
  let n = 0, x = 0, y = 0, xx = 0, xy = 0;
  for (let k = Math.max(0, i - WINDOW + 1); k <= i; k += 1) { const v = felt[k]?.behind, t = k - i; if (v === undefined || !Number.isFinite(v)) continue; n += 1; x += t; y += v; xx += t * t; xy += t * v; }
  const d = n * xx - x * x, c = d > 0 ? (n * xy - x * y) / d : 0;
  return n ? [(y - c * x) / n, -c / STEP] : [0, 0];
}
/** The steepest the water stands across the wave, deg, from `from` to `to` m along the wave's way from `c`. */
export function steepest(water: SurfWater, f: WaveFrame, c: { x: number; z: number }, from: number, to: number, spot: WaterSample): number {
  const n = Math.max(1, Math.round((to - from) / 0.4)); let most = -90;
  for (let k = 0; k <= n; k += 1) { const m = from + ((to - from) * k) / n, x = c.x + f.directionX * m, z = c.z + f.directionZ * m, w = water.sampleAt(x, water.surfaceAt(x, z), z, spot); most = Math.max(most, Math.atan2(w.normalX * f.directionX + w.normalZ * f.directionZ, w.normalY) * DEG); }
  return most;
}
