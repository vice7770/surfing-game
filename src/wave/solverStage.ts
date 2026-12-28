import type { SpotName } from './Bathymetry';

/** Spots that always run stage 2: a machine that cannot keep up runs them slower than real time instead. */
export const STAGE_2_ONLY: readonly SpotName[] = ['pool'];

/** The solver stage a spot runs on: the asked one, or 2 where the spot needs it. */
export function solverStage(spot: SpotName, stage: 1 | 2 | undefined): 1 | 2 {
  return STAGE_2_ONLY.includes(spot) ? 2 : stage ?? 2;
}
