import { devParam } from '../../devTools';
import type { TimeOfDay } from '../PhotoSky';
import { waterMoodConfig } from './waterMood';

/**
 * `?poolSky=low|all` (the page's own list of switches has `low`; beside `?moodHours=on`, the Wave Pool's practice waves on Rich water only): the big-wave light
 * (`waterMood.ts`) with its hours (`moodHours.ts`) on the pool's practice waves, as the Canyon and the Peeling tube have it.
 *
 * Without it their dawn and sunset are the older ones: the hour's photo turned so that its sun stands 110 degrees to the side
 * (`TIMES`, `SurfConditions.ts`), out of the picture, a plain fade over water as bright and blue as at noon. With it the sun stands
 * in the view beside the wave, its haze and glow about it, and the water, the foam, the surfer and the deck are lit from there.
 *
 * `low`: dawn and sunset alone; midday stays the pool's own day, its programs to the letter. `all`: midday too.
 *
 * Drawing only. Surf School's sea (`lessonConfig`) and online rooms (`src/main.ts`) pin it absent; the Peeling tube has a switch of
 * its own (`poolSea.ts`).
 */
export type PoolSkyMode = 'low' | 'all';

/** What `?poolSky` asks for; anything else: nothing. */
export function poolSkySwitch(search?: string): PoolSkyMode | undefined {
  const said = devParam('poolSky', search)?.trim().toLowerCase();
  return said === 'low' || said === 'all' ? said : undefined;
}

/** The switch as the practice waves' config spreads it, with the light it brings: absent when off, and without the hours, which are all it is about. */
export function poolSkyConfig(search?: string): { poolSky?: PoolSkyMode; waterMood?: 'bold'; limbLight?: 'once' } {
  const poolSky = poolSkySwitch(search);
  return poolSky && devParam('moodHours', search)?.trim().toLowerCase() === 'on' ? { poolSky, ...waterMoodConfig('canyon', search) } : {};
}

/** The light a ride at that hour will stand in: none at midday with `low`. */
export function poolSkyFor(time: TimeOfDay, search?: string): ReturnType<typeof poolSkyConfig> {
  const light = poolSkyConfig(search);
  return light.poolSky === 'low' && time === 'midday' ? {} : light;
}
