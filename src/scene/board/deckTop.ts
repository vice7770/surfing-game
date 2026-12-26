import type { BoardShape } from '../../physics/boardShape';

/** The traction pad over the tail (fractions of the length) and its inset from the rails, m. */
export const PAD = { from: 0.008, to: 0.2, inset: 0.012, thickness: 0.006, groove: 0.0025, grooves: 9, kick: 0.018, kickLength: 0.03 };

/** The deck's top at fraction s along and u across (−1 at the right rail, +1 at the left): domed, thinner toward the rails. */
export function deckTop(shape: Pick<BoardShape, 'curves' | 'taper'>, s: number, u: number): number {
  return shape.curves.rocker(s) + shape.curves.thickness(s) * (1 - shape.taper * u * u);
}
