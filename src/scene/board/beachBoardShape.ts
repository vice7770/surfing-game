import { buildBoardShape, monotoneCurve } from '../../physics/boardShape';
import type { BoardVisualShape } from '../BoardMesh';

const reference = buildBoardShape();
const tail = monotoneCurve([[0, 0.22], [0.025, 0.69], [0.075, 0.94], [0.16, 1]]);
const nose = monotoneCurve([[0.68, 1], [0.76, 0.96], [0.88, 0.86], [0.97, 0.80], [1, 0.80]]);
const foil = monotoneCurve([[0, 0.74], [0.21, 0.87], [0.52, 0.90], [0.73, 0.86], [1, 0.65]]);
const noseLift = monotoneCurve([[0.68, 0], [0.76, 0.001], [0.9, 0.009], [1, 0.018]]);

/** A 5'10" performance shortboard prop with a rounded tail and pointed nose. */
export const BEACH_BOARD_SHAPE: BoardVisualShape = {
  length: reference.length,
  centerOfMass: reference.centerOfMass,
  taper: reference.taper,
  curves: {
    width: (s) => reference.curves.width(s) * (s < 0.16 ? tail(s) : nose(s)),
    rocker: (s) => reference.curves.rocker(s) + noseLift(s),
    thickness: (s) => reference.curves.thickness(s) * foil(s),
  },
};
