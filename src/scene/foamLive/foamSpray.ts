import { FOAM_LAWS } from '../../wave/foamEngine/foamBirths';

/**
 * Spray: what a rolling front throws up as drops (docs/research/foam-engine/LAWS.md, "Spray in the air"). It comes out of the
 * front's own account: of the water that rolls through the front, `F × 0.45 × gβ / c` m² a second, one part in ten thousand flies.
 * A front without foam has none, so nothing is white before the wave breaks.
 *
 * A piece of spray is no foam: it stands for a handful of drops (`drop`) or a puff of the finest (`mist`), and has no weight in the pile.
 */
export const FOAM_SPRAY = {
  /** The share of the rolled water that flies (A), and how much of that is mist (a guess). */
  share: FOAM_LAWS.drops,
  mist: 0.2,
  /** A front that has just begun to break still holds little of what already rolls through it: its share goes by what rolls, at most so many times what it holds would say. */
  young: 4,
  /** The water in one piece, m³, at the size named, m across: with drops of 1 mm, and 0.2 mm in the mist, it hides about half, and a seventh, of what lies behind. It goes with the size squared, so a coarser one hides as much. */
  drop: { water: 3.3e-7, size: 0.045 },
  puff: { water: 7e-7, size: 0.15 },
  /** Forward and up as it leaves the foam, in paces; few are fast. Measured on bores: most at 1.5 c, 30 to 45 degrees up. */
  forward: [1.05, 1.3],
  /** Seconds a drop is in the air, about: with the rate it gives what hangs over a metre of front. */
  flies: 0.5,
} as const;

const WATER = FOAM_LAWS.water;
const GRAVITY = 9.81;

/** The water that flies off a metre of front, m³/s: from the foam it holds, m², its pace, m/s, the seconds since its landing (negative: to come) and the law's slope. */
export function foamSprayRate(foam: number, pace: number, since: number, slope: number): number {
  const rate = (GRAVITY * slope) / Math.max(0.5, pace);
  const young = since < 0 ? 1 : Math.min(FOAM_SPRAY.young, 1 / (1 - Math.exp(-Math.max(1e-3, since) * rate)));
  return FOAM_SPRAY.share * WATER * foam * rate * young;
}

/** GLSL twin of `foamSprayRate`: whoever draws spray without the pieces can read a front's own from its row. */
export const foamSprayPars = /* glsl */ `
float foamSprayRate( float foam, float pace, float since, float slope ) {
  float rate = ${GRAVITY} * slope / max( 0.5, pace );
  float young = since < 0.0 ? 1.0 : min( ${FOAM_SPRAY.young.toFixed(1)}, 1.0 / ( 1.0 - exp( - max( 1e-3, since ) * rate ) ) );
  return ${(FOAM_SPRAY.share * WATER).toExponential(3)} * foam * rate * young;
}
`;
