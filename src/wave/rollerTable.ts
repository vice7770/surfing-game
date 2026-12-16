/** The roller's table (`SpillingRoller`): its size and where each value sits. */

/**
 * Lenses per column, and the table's slots. The plan's §2 gave two, one per wave in a row (the slot its id mod 2), but
 * the Canyon at Medium holds up to three broken crests' lenses in a column (measured 2026-10-09 with room for eight,
 * seed 1: three in 10 % of columns and four in 0.08 % on the 24-component sea; with four on the 64-component sea, seeds
 * 1–2: three in 0.8–3.6 %, four in under 0.3 %), and its front numbers a wave per onset, several per crest, so even two
 * crests often share a parity. With two, a wave breaking further out took the slot of a live lens inshore, under a
 * rider it was carrying (the owner's playtest of 2026-10-09): released at the bore's speed high on its face, the board
 * slid down it to 1.37 c. Four leaves room over the measured need (provisional).
 */
export const ROLLER_SLOTS = 4;
/** Values per slot and column in the table: two RGBA texels. */
export const ROLLER_STRIDE = 8;
/** Where each value sits in a table entry. An entry with no scale (0) is empty. */
export const ROLLER_FIELD = {
  /** The crest across shore, z_c, m. */
  crest: 0,
  /** The lens's extent across shore from its crest to its toe, L_eff / n̂_z, m. */
  length: 1,
  /** Its drawn-and-felt scale g_eff, 0–1. */
  scale: 2,
  /** Its thickness at the crest at full scale, t_c, m. */
  thickness: 3,
  /** Its water's velocity, c·n̂, m/s. */
  flowX: 4,
  flowZ: 5,
  /** The trough's depth ahead of it, h₁, m, and its toe's roughness d′max, m (the look's, §4). */
  troughDepth: 6,
  roughness: 7,
} as const;
