// The harness and the two `src` functions the controls read directly.
import { continuousPlant } from '../../../../../src/physics/predictiveBalance';
import type { TwistPlant, YawPlant } from '../../../../../src/physics/rollModel';

export * from './lib';
export const continuousPlantOf = (y: YawPlant, t: TwistPlant) => continuousPlant(y, t).a;
