import type { SurfZoneStatus } from '../wave/SurfZoneRunner';
import { t } from './strings';

/** The key (or button) labels the prompts name. */
export interface PromptKeys {
  popUp: string;
  retry: string;
}

/**
 * The one line the ride HUD says (plan P8): when to pop up, getting up, and what
 * to do after a fall; nothing while riding. While the surfer lies on the board no
 * text names a key (the owner, 2026-12-29).
 */
export function ridePrompt(ride: SurfZoneStatus['ride'] | undefined, keys: PromptKeys): string {
  if (!ride) return '';
  switch (ride.phase) {
    case 'prone':
      return ride.cue ? t('hud.prompt.popUp') : '';
    case 'push':
    case 'landing':
      return t('hud.prompt.rising');
    case 'fallen':
      // The wipeout spec: pull the leash in, climb on once in reach, or swim after a board whose leash snapped.
      if (ride.leash?.snapped) return t('hud.prompt.leashSnapped', { popUp: keys.popUp, retry: keys.retry });
      if (ride.boardInReach) return t('hud.prompt.inReach', { popUp: keys.popUp });
      return t('hud.prompt.fallen', { popUp: keys.popUp, retry: keys.retry });
    default:
      return '';
  }
}
