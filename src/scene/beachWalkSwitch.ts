import { devParam } from '../devTools';

/**
 * Codex's walk (the default), walk-map round 1's whole-body mapping from the two walking videos, or beach run round
 * 2's walk-to-run gait driven by the stick's tilt.
 */
export type BeachWalkMode = 'codex' | 'full' | 'run';

/**
 * `?beachWalk=full` turns the video-mapped walk on, `?beachWalk=run` the walk-to-run gait. Read like the base's other
 * URL switches (dev tools on).
 */
export function beachWalkMode(search?: string, enabled?: boolean): BeachWalkMode {
  const value = devParam('beachWalk', search, enabled)?.trim().toLowerCase();
  return value === 'full' ? 'full' : value === 'run' ? 'run' : 'codex';
}
