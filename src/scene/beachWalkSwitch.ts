import { devParam } from '../devTools';

/** Codex's walk (the default), or walk-map round 1's whole-body mapping from the two walking videos. */
export type BeachWalkMode = 'codex' | 'full';

/** `?beachWalk=full` turns the video-mapped walk on. Read like the base's other URL switches (dev tools on). */
export function beachWalkMode(search?: string, enabled?: boolean): BeachWalkMode {
  return devParam('beachWalk', search, enabled)?.trim().toLowerCase() === 'full' ? 'full' : 'codex';
}
