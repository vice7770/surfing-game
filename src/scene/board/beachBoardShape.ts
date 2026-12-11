import { buildBoardShape, monotoneCurve } from '../../physics/boardShape';
import type { BoardVisualShape } from '../BoardMesh';

const reference = buildBoardShape();
// Full widths in metres, from the round pin through the rear hip to the narrow nose.
const width = monotoneCurve([
  [0, 0], [0.006, 0.052], [0.022, 0.112], [0.055, 0.194], [0.10, 0.268],
  [0.17, 0.349], [0.28, 0.434], [0.43, 0.4859], [0.53, 0.474],
  [0.64, reference.curves.width(0.64)], [0.76, 0.322], [0.83, 0.260],
  [0.92, 0.159], [0.975, 0.064], [0.993, 0.024], [1, 0],
]);
const foil = monotoneCurve([
  [0, 0.74], [0.21, 0.87], [0.45, 0.0635 / reference.curves.thickness(0.45)],
  [0.64, 0.88], [0.73, 0.86], [1, 0.65],
]);
const rockerAdjust = monotoneCurve([
  [0, -0.004], [0.17, -0.001], [0.23, 0], [0.68, 0], [0.76, 0.001],
  [0.9, 0.009], [1, 0.018],
]);

/** A 5'10" round-pin performance shortboard for the beach carry. */
export const BEACH_BOARD_SHAPE: BoardVisualShape = {
  length: reference.length,
  centerOfMass: reference.centerOfMass,
  taper: reference.taper,
  curves: {
    width,
    rocker: (s) => reference.curves.rocker(s) + rockerAdjust(s),
    thickness: (s) => reference.curves.thickness(s) * foil(s),
  },
};
