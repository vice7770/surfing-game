/**
 * What a wave hands the foam engine, whatever wave it is: a list of columns along its crest (`ColumnSections` keeps the foam's
 * life on them and writes the rows the heads are laid on; nothing after this type knows which wave it was). The Wave Pool's
 * peeling tube fills it from its written wave (`TubePower`). A wave whose crest has to be found among breaking cells goes
 * through `FoamSections` instead, as the Canyon's, and comes out in the same rows (`FOAM_SECTION_FIELD`).
 *
 * Columns stand side by side along x and the wave runs toward +z, as everywhere in the game; which way a stretch of it faces
 * follows from where its neighbours stand. A column has one breaking section at a time, and a new `landedAt` is a new one.
 * Only `step` and `reset` may change anything, and neither may touch the water.
 */
import type { SectionGrid } from './foamSections';

export interface FoamColumns {
  /** The columns' places, m, side by side: no wider than the wave's foot may be out along its crest. */
  readonly grid: SectionGrid;
  /** Whether the column's section is breaking (1), and when its water first came down, solver time. */
  readonly breaks: ArrayLike<number>;
  readonly landedAt: ArrayLike<number>;
  /** The last step's power, W for each metre of crest: what the falling lip gave, and what the broken wave behind it lost besides. */
  readonly lip: ArrayLike<number>;
  readonly pulse: ArrayLike<number>;
  /** The crest now: z, m; its height over the trough, m, and at the breaking, m; its pace, m/s. */
  readonly crest: ArrayLike<number>;
  readonly height: ArrayLike<number>;
  readonly broke: ArrayLike<number>;
  readonly speed: ArrayLike<number>;
  /** Where its white stands, m ahead of the crest: from here to its foot. */
  readonly back: ArrayLike<number>;
  readonly foot: ArrayLike<number>;
  /** How closed a wall its splash is, 0 … 1. */
  readonly cover: ArrayLike<number>;
  /** How high its landing stands thrown `since` s after its touchdown, m over the trough. Left out by a wave with no falling lip: its white is its roller alone. */
  splash?(c: number, since: number): number;
  /** How far the water itself stands over the trough at z, m. */
  under(c: number, z: number, time: number): number;
  /** The step of `dt` s that ended at solver time `time`. */
  step(time: number, dt: number): void;
  /** Forget every section: another wave, or its clock set anew. */
  reset(): void;
}
