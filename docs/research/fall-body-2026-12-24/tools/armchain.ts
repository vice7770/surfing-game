/** The bones from the hips to the hands and the neck, parents first; and the arms' alone (`armrec.ts`, `armplay.ts`). */
import { BONES } from '../../../../src/scene/rig/humanoidBones';

export const HAND_BONES = (['left', 'right'] as const).flatMap((side) => [BONES.arm[side], BONES.foreArm[side], BONES.hand[side]]);
export const CHAIN = [BONES.hips, ...BONES.spine, BONES.neck, BONES.shoulder.left, BONES.shoulder.right, ...HAND_BONES];
