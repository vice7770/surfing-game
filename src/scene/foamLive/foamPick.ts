import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../../wave/foamEngine/foamBirths';

/** Entries of the table: many more than the fronts near the eye. */
export const FOAM_PICKS = 2048;

/**
 * Which front an empty place of the ring looks at. Picked evenly, one place in five hundred would look at the metre before the
 * eye, where a hundred times more pieces are needed than far away, as they are smaller there: the births could not keep up.
 * So each front is picked by the pieces it needs, its foam over the cube of its smallest piece.
 *
 * `into` gets two numbers an entry: a front's row, and how likely that row is picked by one look at an even entry. `shift`, 0
 * to 1 and another each step, moves the entries over the fronts, so one that needs less than an entry has its turn too.
 * Returns whether there is any front with foam.
 */
export function pickFronts(front: ArrayLike<number>, rows: number, eye: { x: number; y: number; z: number }, grain: (far: number) => number, into: Float32Array, shift = 0.5): boolean {
  const needs = (n: number): number => {
    const o = n * FOAM_FRONT_STRIDE;
    const foam = front[o + R.foam] * front[o + R.width];
    return foam > 0 && front[o + R.length] > 0 ? foam / grain(Math.hypot(front[o + R.x] - eye.x, eye.y, front[o + R.z] - eye.z)) ** 3 : 0;
  };
  let all = 0;
  for (let n = 0; n < rows; n += 1) all += needs(n);
  into.fill(0);
  if (!(all > 0)) return false;
  const entries = into.length / 2;
  let entry = 0;
  let before = 0;
  for (let n = 0; n < rows && entry < entries; n += 1) {
    const own = needs(n);
    before += own;
    while (entry < entries && ((entry + shift) / entries) * all < before) { into[2 * entry] = n; into[2 * entry + 1] = own / all; entry += 1; }
  }
  return true;
}
