import type { Vector3 } from 'three';
import type { SurfWater, WaterSample } from './SurfWater';

/**
 * White water on its way to a board, as a surfer lying on it sees it coming: how long until it is there, and from which side. Read from the
 * water's own samples along the board's way, `WHITE_WATER.from` to `to` m ahead of it and behind it; changes nothing.
 */
export const WHITE_WATER = {
  /** Looked for so far from the board's middle, m, every `step`. */
  from: 1,
  to: 4,
  step: 0.5,
  /** Water is white from this breaking strength (`WaterSample.breaking`), or with this share of air in it (`voidFraction`): old foam on a wave's back has 0.05 to 0.08. */
  breaking: 0.3,
  air: 0.1,
  /** Read this far under the surface, m: at the surface itself there is no air yet. */
  under: 0.05,
  /** Closing slower than this, m/s, it isn't coming. */
  slowest: 0.5,
};

export interface WhiteWaterNear {
  /** Seconds until it is at the board: 0 on it, Infinity none in sight. */
  time: number;
  /** 1 it comes from ahead of the nose, -1 from behind, 0 none. */
  from: number;
}

const GRAVITY = 9.81;

const isWhite = (sample: WaterSample): boolean => sample.wet && (sample.breaking > WHITE_WATER.breaking || (sample.voidFraction ?? 0) > WHITE_WATER.air);

/**
 * `position`, `velocity` and `nose` are the board's (its nose along the level). `sample` is scratch. White water runs with its water's flow
 * at a bore's pace, the root of gravity times its depth.
 */
export function whiteWaterAhead(water: Pick<SurfWater, 'sampleAt' | 'surfaceAt'>, position: Vector3, velocity: Vector3, nose: Vector3, sample: WaterSample, out: WhiteWaterNear): WhiteWaterNear {
  out.time = Infinity;
  out.from = 0;
  const level = Math.hypot(nose.x, nose.z);
  if (!(level > 1e-6)) return out;
  const nx = nose.x / level;
  const nz = nose.z / level;
  const { from, to, step, under, slowest } = WHITE_WATER;
  const at = (distance: number): boolean => {
    const x = position.x + distance * nx;
    const z = position.z + distance * nz;
    water.sampleAt(x, water.surfaceAt(x, z) - under, z, sample);
    return isWhite(sample);
  };
  const on = at(0);
  for (const side of [1, -1]) {
    for (let distance = from; distance <= to + 1e-9; distance += step) {
      if (!at(side * distance)) continue;
      const flow = Math.hypot(sample.flowX, sample.flowZ);
      const pace = Math.sqrt(GRAVITY * Math.max(0, sample.waterDepth));
      // How fast it nears the board along the board's line, the board's own way taken off.
      const along = flow > 1e-3 ? (pace * (sample.flowX * nx + sample.flowZ * nz)) / flow : 0;
      const closing = -side * (along - (velocity.x * nx + velocity.z * nz));
      if (closing > slowest && distance / closing < out.time) {
        out.time = distance / closing;
        out.from = side;
      }
      break;
    }
  }
  if (on) {
    out.time = 0;
    // On the board already: it came the way its water runs.
    const { flowX, flowZ } = (at(0), sample);
    out.from = flowX * nx + flowZ * nz < 0 ? 1 : -1;
  }
  return out;
}
