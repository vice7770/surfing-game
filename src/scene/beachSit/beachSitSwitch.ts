import { devParam } from '../../devTools';

/**
 * `?beachSit=on`: on the beach the button that stands the surfer up on the board lays the board on the sand and sits the surfer down beside it; again, or the
 * stick, and they get up with it. Off by default: the press does nothing on the beach. Read like the walk's other switches (`beachWalkSwitch.ts`).
 */
export function beachSitOn(search?: string, enabled?: boolean): boolean {
  return devParam('beachSit', search, enabled)?.trim().toLowerCase() === 'on';
}
