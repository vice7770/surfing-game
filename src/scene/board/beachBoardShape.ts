import { buildBoardShape, monotoneCurve } from '../../physics/boardShape';
import type { BoardVisualShape } from '../BoardMesh';

const reference = buildBoardShape();
const tail = monotoneCurve([[0, 0.22], [0.025, 0.69], [0.075, 0.94], [0.16, 1]]);
const nose = monotoneCurve([[0.74, 1], [0.84, 1.03], [0.94, 1.18], [0.99, 1.34], [1, 1.34]]);
const noseFoil = monotoneCurve([[0.82, 1], [0.91, 0.89], [1, 0.68]]);

/** Beach prop with a rounded tail and a finer nose tip. The grip section stays on the reference rail. */
export const BEACH_BOARD_SHAPE: BoardVisualShape = {
  length: reference.length,
  centerOfMass: reference.centerOfMass,
  taper: reference.taper,
  curves: {
    width: (s) => reference.curves.width(s) * (s < 0.16 ? tail(s) : nose(s)),
    rocker: reference.curves.rocker,
    thickness: (s) => reference.curves.thickness(s) * noseFoil(s),
  },
};
