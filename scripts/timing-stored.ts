/**
 * **Rides stored in a file** for the time map (`docs/research/timing/README.md`): what `src/dev/surfHand.ts` on `claude/turn-film` writes for a film
 * (`film.ride.json`: `way`, `rows`), and the same rows with more columns behind them, named in `columns`.
 */
import { readFileSync } from 'node:fs';
import type { Row } from './timing-moments';
import type { OurWater } from './timing-water-ours';

/** The columns of a stored ride's row, in their order. */
export const COLUMNS = ['t', 'phase', 'x', 'y', 'z', 'qx', 'qy', 'qz', 'qw', 'vx', 'vy', 'vz', 'hx', 'hy', 'hz', 'ex', 'ey', 'ez', 'stick', 'l2', 'r2', 'ahead', 'face', 'reserve'] as const;
/** What a row may carry on top: the shoulders against the board (deg, + its left), the feet's push (body weights), the speed through the water (m/s), the face's height (m), the crest's pace (m/s). */
export const MORE = ['shoulders', 'load', 'through', 'faceHeight', 'crest'] as const;
/** `RIDER_PHASES` (`src/wave/SurfZoneRunner.ts`), whose places the rows hold; `timing-stored.test.ts` holds it against the game's. */
export const PHASES = ['prone', 'push', 'landing', 'standing', 'recover', 'fallen'] as const;
export interface StoredRide { way: number; rows: (number | null)[][]; columns?: readonly string[]; fell?: number | null; name?: string; water?: OurWater[] }

const number = (x: number | null | undefined): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null);
export function rowsOf(ride: StoredRide): Row[] {
  const names = ride.columns ?? COLUMNS, at = Object.fromEntries(names.map((name, i) => [name, i])) as Record<string, number>;
  for (const name of COLUMNS) if (!(name in at)) throw new Error(`the stored ride has no column ${name}`);
  return ride.rows.map((r) => {
    const n = (name: string): number => r[at[name]] as number, more = (name: string): number | null => (name in at ? number(r[at[name]]) : null);
    return {
      t: n('t'), phase: PHASES[n('phase')] ?? 'fallen', board: [n('x'), n('y'), n('z')], lie: [n('qx'), n('qy'), n('qz'), n('qw')], speed: [n('vx'), n('vy'), n('vz')],
      hips: [n('hx'), n('hy'), n('hz')], head: [n('ex'), n('ey'), n('ez')], stick: n('stick'), l2: n('l2'), r2: n('r2'), face: number(r[at.face]),
      shoulders: more('shoulders'), load: more('load'), through: more('through'), faceHeight: more('faceHeight'), ahead: number(r[at.ahead]), crest: more('crest'),
    };
  });
}
export function readStored(file: string): { ride: StoredRide; rows: Row[] } {
  const ride = JSON.parse(readFileSync(file, 'utf8')) as StoredRide;
  if (!Array.isArray(ride.rows) || (ride.way !== 1 && ride.way !== -1)) throw new Error(`${file}: not a stored ride (it needs "way", 1 or -1, and "rows")`);
  return { ride, rows: rowsOf(ride) };
}
