// The pool's few values the menus show and choose by, apart from its floors (`pool.ts`, which exports them on): they are part of the page's first script.

/**
 * The Wave Pool (the movement-flow spec): a training pool whose machine sends the same wave every POOL.period
 * seconds onto an A-frame reef, a finger that breaks first at its tip and peels both ways, a right and a left each
 * wave, for faces of 1.0, 1.25 and 1.5 m. The same solver rides it as every spot. The layout is the water-physics
 * advisor's (2026-10-01 consult, docs/research/water-physics/consult-log.md), provisional until the sweep:
 * - the machine's floor `feedDepth` deep under the relaxation zone, where a regular wave of the pool's height is
 *   near linear (Ursell about 8; at 4.5 m it was 41 and a linear input would shed free harmonics);
 * - a ramp square to the crests (so it turns nothing) at `rampSlope`, at least half a wavelength long so it
 *   reflects little, up to a terrace `terraceDepth` deep: shallow, so little depth is left to refract over (at
 *   2.5 m still 1.7 times the biggest breaking depth, so nothing breaks on it);
 * - the reef on the terrace: a finger pointing seaward, its tip at z = `apexZ` (x = 0, on the grid's symmetry
 *   line), its two arms at `armAngle` to the incoming crests, rounded over a half-width `tipRounding` at the tip (a
 *   hyperbola: the width over which the focus spreads, 0.5–1 wavelength on the terrace), easing to
 *   `outerArmAngle` past |x| = `bendX` over `bendWidth` m (a curve, not a kink, which would refract like a small
 *   tip), so the arms' longer outer run stays in the tank with its peel still about 46°. Refraction turns the
 *   crests toward the arms, so arms at 71° break at a peel angle of about 47–50° along them (measured): Scarfe's
 *   46–55° for intermediates' standard manoeuvres, about 6–6.5 m/s at 1.1–1.25 m faces;
 * - seaward of the terrace's edge the finger's faces run on at their gradient instead of stopping at the terrace:
 *   in front of the finger (|x| under about 90 m) two ridges aligned with the approach, their crests dipping seaward
 *   at about 1:43 along the path and their sides at 1:18 normal, down to 4–8 m at the zone's inner edge, where the
 *   tank blends them into the feed over 10 m (a step reflecting at most about 3 % of the energy into the zone). This
 *   is Mead's "focus" (Mead 2000, table 3.3: contour-normal gradients 1:10–1:80, alignments 40–90°), which gathers the
 *   waves onto the finger and eases the take-off. Found after the sweep and kept on the advisor's ruling
 *   (2026-10-01): every measurement was made on it. If the zone or the feed ever moves, recheck the step; if a size
 *   ever breaks on the arms before the tip, look at the axis first (deeper than the ridges, so it draws less);
 * - its face climbs at `gradient` square to the crest line, about 1:18: Mead & Black's orthogonal gradient of about
 *   1:28 along the ray at breaking, which crosses the arms at about 50° (their intensity about 2.6–2.8, a face that
 *   throws without a tube; set along +z it made the arms about 1:9 and tubed), to its crest: `crestDepth` deep at
 *   the tip, shallowing along each arm to `crestEndDepth` at its end (a ramped reef: a deeper tip focuses less, so
 *   it breaks over a small peak rather than closing out across the finger and starving the flanks, and the
 *   shallowing crest keeps the arms' refracted waves breaking in order; the advisor, 2026-10-01);
 * - behind the crest a reef top `flatWidth` wide, then the lagoon inside the finger, `lagoonDepth` deep;
 * - past |x| = `armLength` each arm tapers over `taperWidth` into the terrace, its crest deepening to the terrace's,
 *   so the break fades into a shoulder to kick out on, and the lagoon's return flow leaves through the channels
 *   beside it, level across the window's open side edges;
 * - a beach face at `shoreSlope` up to the waterline at z = 0, and on up to the deck, `deck` m above the water.
 * Mutable for the probes.
 */
export const POOL = {
  period: 10,
  feedDepth: 9,
  rampSlope: 1 / 9,
  terraceDepth: 2.5,
  apexZ: -210,
  armAngle: 71,
  outerArmAngle: 65,
  bendX: 40,
  bendWidth: 14,
  tipRounding: 15,
  gradient: 1 / 18,
  crestDepth: 1,
  crestEndDepth: 0.5,
  flatWidth: 6,
  lagoonDepth: 1.8,
  armLength: 82,
  taperWidth: 25,
  /**
   * Where riders wait, x, m: on the right arm just past the tip's fast section, where the break line settles to its
   * steady peel (about 6 m/s along the arm from |x| 27 out; the break-line probe, 2026-10-01).
   */
  takeOffX: 27,
  /** How far seaward of the tip's face the terrace reaches before the ramp, m: short, so the ramp's free harmonics don't reorder the crest. */
  terraceLead: 20,
  shoreSlope: 1 / 8,
  deck: 0.6,
  alongShore: 280,
};

/** The pool's three sizes, as faces at the break, m (the movement-flow spec): the Surf screen's Small, Medium and Big. */
export const POOL_FACES = { small: 1.0, medium: 1.25, big: 1.5 } as const;
/** The new wave's three sizes (`poolRun`), crest over the water between the waves at the machine, m. Beside the white they stand about 5 to 9 cm lower. */
export const POOL_RUN_FACES = { small: 1.6, medium: 1.9, big: 2.2 } as const;
export type PoolSize = keyof typeof POOL_FACES;

/**
 * The wave height the machine makes at the tank's edge for each size, m: set so the game's surf meter (each wave's
 * biggest breaking face within 10 m of the take-off, H1/3) reads the size's face. Measured on the pool (the size
 * probe, 2026-10-01): H 0.85 → 1.29 m, 1.05 → 1.46 m, 1.3 → 1.77 m, about 0.38 + 1.07 H.
 */
export const POOL_EDGE_HEIGHT: Record<PoolSize, number> = { small: 0.58, medium: 0.81, big: 1.05 };

/** A regular wave's Hs, 4√m0, for its height H: m0 = a²/2 = H²/8, so Hs = √2 H. */
export function regularSignificantHeight(height: number): number {
  return Math.SQRT2 * height;
}

/**
 * The Wave Pool's two kinds of wave (the pool-barrel decisions, 2026-10-31): 'training', the A-frame above (faces 1.0,
 * 1.25 and 1.5 m, unchanged), and 'barrel', a mirrored A-frame whose arms plunge a tube a crouched rider fits
 * (`POOL_BARREL`, faces 1.5 and 1.8 m). The same machine sends the same regular wave onto either.
 */
export type PoolWaves = 'training' | 'barrel';

/** The Barrel mode's two sizes, as faces at the break, m (decision Q6): a crouched rider fits from 1.5 m, the smallest. */
export const POOL_BARREL_FACES = { small: 1.5, big: 1.8 } as const;
export type PoolBarrelSize = keyof typeof POOL_BARREL_FACES;

/** The machine's wave height at the tank's edge for each Barrel size on the straight floor, m (the size probe). */
export const POOL_STRAIGHT_EDGE_HEIGHT: Record<PoolBarrelSize, number> = { small: 1.05, big: 1.32 };
