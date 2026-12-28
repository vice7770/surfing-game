/*
 * The sea's sounds as a snapshot brings them (S1), in the numbers the sound engine reads them by. `wave/SurfZoneRunner.ts` writes them
 * and has the same numbers; they stand here a second time so that the menus' sound needs no sea (docs/app-shell).
 * `soundEvents.test.ts` holds the two equal.
 */

/** Sounds kept between two snapshots, at most this many of each. */
export const SOUND_EVENT_CAPACITY = 64;
/** A lip landing: x, z, volume (m³), impact speed (m/s), spare. */
export const LIP_HIT_STRIDE = 5;
/** A paddle stroke: x, z, the work the hand did (J), spare. */
export const STROKE_HIT_STRIDE = 4;
/** The breaking roar's sectors along the shore: power, x, z each. */
export const ROAR_SECTORS = 8;
