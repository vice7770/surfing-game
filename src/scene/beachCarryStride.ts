import frames from './beachCarryStrideFrames.json';
import type { Side } from './rig/humanoidBones';

export interface CarryStrideFrame {
  advance: number;
  lift: number;
  pitch: number;
  hipSide: number;
  hipHeight: number;
  chestLean: number;
  chestSide: number;
  chestTwist: number;
  freeHandFore: number;
  freeHandLift: number;
}

/** One source sample per decoded frame. Each track starts at opposite-foot contact. */
export function sampleCarryStride(side: Side, phase: number, out: CarryStrideFrame): void {
  const keys = frames[side];
  const index = Math.max(0, Math.min(1, phase)) * (keys.length - 1);
  const a = keys[Math.floor(index)];
  const b = keys[Math.ceil(index)];
  const t = index % 1;
  const sample = (column: number) => a[column] + (b[column] - a[column]) * t;
  out.advance = sample(0);
  out.lift = sample(1);
  out.pitch = sample(2);
  out.hipSide = sample(3);
  out.hipHeight = sample(4);
  out.chestLean = sample(5);
  out.chestSide = sample(6);
  out.chestTwist = sample(7);
  out.freeHandFore = sample(8);
  out.freeHandLift = sample(9);
}
