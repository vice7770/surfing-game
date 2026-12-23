/**
 * The film's own scripted riders: as `scripts.ts`' riders, but R2 and the stick are pressed and let go as the clip's surfer moves: let go when the clip's surfer comes up (TIMING.md,
 * POSES.md), so the second cause falls with the clip's too. `make-film.mjs` records them with `record-rides.ts`, this file standing in for
 * `scripts.ts`. They keep the names `compress` and `turn-right`, so the sea is stored with them.
 */
import type { Script } from './scripts';

const between = (t: number, a: number, b: number) => t >= a && t < b;

export const SCRIPTS: readonly Script[] = [
  // Clip 43: down at 3.61, up at 4.36, 0.75 s later.
  { name: 'compress', input: (t) => (between(t, 1.5, 2.25) ? { compress: 1 } : {}), moves: [] },
  // Clip 42: into the turn at 13.90, R2 and the stick pressed together (not R2 before, so the going down is seen), out from 14.51.
  { name: 'turn-right', input: (t) => (between(t, 1.5, 2.1) ? { compress: 1, steer: -1 } : {}), moves: [] },
];
