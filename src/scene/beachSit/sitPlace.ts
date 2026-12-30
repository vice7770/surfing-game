import type { BeachWalkerTerrain } from '../BeachWalker';
import { SIT } from './sitPlan';

/** The sea on the sand at a place: how deep it stands, m (0 or less: none), and how wet it has left the sand, 0 to 1. */
export interface WashAt {
  depth(x: number, z: number): number;
  wet(x: number, z: number): number;
}

/** The steepest sand sat on, rise over run (some 9 degrees; the walked beach has 2 to 6, the dunes' sides over 20): a choice. */
const STEEP = 0.16;
/** How far a place under them may stand off one plane, m: a choice. */
const UNEVEN = 0.05;
/** How far the bar's walls, its tables and its planters stay clear of all of it, m: a choice; its paved ground reaches no further. */
const CLEAR = 1.2;
/** Damp sand is sat on, sand a wave has only just left is not: the wetness falls under this some 3 s after the water has gone (a choice). */
const JUST_WET = 0.95;

/** The places that carry something: the feet, the seat, the hand beside it, and the board from its tail to its nose; m, to the left and ahead of the feet. */
const { ahead, beside } = SIT.board;
const PLACES: readonly (readonly [number, number])[] = [
  [0, 0], [0, 0.25], [0, -0.6], [0.4, -0.5],
  ...[-0.9, -0.45, 0, 0.45, 0.9].flatMap((s): [number, number][] => [[beside - 0.25, ahead + s], [beside + 0.2, ahead + s]]),
];
/** A wave's wash on its way: how far toward the sea it is looked for, m, and how deep it stands there, m. A deep one runs far up the sand, so it is seen from further off. */
const COMING: readonly (readonly [far: number, deep: number])[] = [[1.4, 0.012], [3.5, 0.05]];

/** Whether a surfer who stands at a place facing `heading` can lay the board down beside them and sit: open, even sand out of the water, with room for all of it. */
export function canSitAt(terrain: BeachWalkerTerrain, x: number, z: number, heading: number, wash?: WashAt): boolean {
  const [n, c] = [Math.sin(heading), Math.cos(heading)];
  const at = (left: number, front: number): [number, number] => [x + left * c + front * n, z - left * n + front * c];
  const height = (left: number, front: number) => terrain.heightAt(...at(left, front));
  const middle = height(0, 0);
  const along = height(0, 0.6) - height(0, -0.6);
  const across = height(0.6, 0) - height(-0.6, 0);
  if (Math.hypot(along, across) / 1.2 > STEEP) return false;
  for (const [left, front] of PLACES) {
    const [px, pz] = at(left, front);
    if (!terrain.canWalk(px, pz) || (wash && (wash.depth(px, pz) > 0.002 || wash.wet(px, pz) > JUST_WET))) return false;
    if (Math.abs(height(left, front) - middle - (left * across + front * along) / 1.2) > UNEVEN) return false;
  }
  for (let i = 0; i < 12; i += 1) {
    const turn = (i * Math.PI) / 6;
    if (terrain.obstacleAt?.(...at(beside / 2 + Math.sin(turn) * (0.6 + CLEAR), Math.cos(turn) * (0.9 + CLEAR)))) return false;
  }
  return true;
}

/** Whether a wave's wash is at the feet, the seat or the board of one who sits there, or about to be. */
export function washComes(x: number, z: number, heading: number, sea: number, wash?: WashAt): boolean {
  if (!wash) return false;
  const [n, c] = [Math.sin(heading), Math.cos(heading)];
  return [[0, 0.2], [0, -0.5], [beside, 1], [beside, 0]].some(([left, front]) => wash.depth(x + left * c + front * n, z - left * n + front * c) > 0.004)
    || COMING.some(([far, deep]) => wash.depth(x + Math.sin(sea) * far, z + Math.cos(sea) * far) > deep);
}
