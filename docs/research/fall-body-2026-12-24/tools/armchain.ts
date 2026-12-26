/** The bones from the hips to the hands and the neck, parents first; and the arms' alone (`armrec.ts`, `armplay.ts`). */
import { BONES } from '../../../../src/scene/rig/humanoidBones';

export const HAND_BONES = (['left', 'right'] as const).flatMap((side) => [BONES.arm[side], BONES.foreArm[side], BONES.hand[side]]);
export const CHAIN = [BONES.hips, ...BONES.spine, BONES.neck, BONES.shoulder.left, BONES.shoulder.right, ...HAND_BONES];
/** The numbers after a picture's arms: climbing, pull, rail, whose the nose's grip is, the board's place and turn, the physics' chest, the head's bone. */
export const BOARD_ROW = 4 + 7 + 3 + 7;
