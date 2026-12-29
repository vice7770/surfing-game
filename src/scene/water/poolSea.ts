import { devParam } from '../../devTools';
import { waterMoodConfig } from './waterMood';

/**
 * `?poolSea=light|foam|new` (a trial, off by default; the Wave Pool's solo Peeling tube on Rich water only): the pool's
 * water with the Canyon's new graphics. `light`: the big-wave light (`waterMood.ts`) with what a tube needs of its own
 * (`poolLight.ts`); `foam`: the live single pieces of foam; `new`: both. A sea of its own to decide about: the Canyon's
 * `?waterMood=bold` and `?foamEngine=on` alone change nothing in the pool.
 *
 * Drawing only: the wave, its falling sheet and the ride are the same to the bit. Online rooms have no Peeling tube, and
 * pin it absent (`src/main.ts`).
 */
export type PoolSeaMode = 'light' | 'foam' | 'new';
const MODES: readonly PoolSeaMode[] = ['light', 'foam', 'new'];

/** What `?poolSea` asks for; anything else: nothing. */
export function poolSeaSwitch(search?: string): PoolSeaMode | undefined {
  const said = devParam('poolSea', search)?.trim().toLowerCase();
  return MODES.find((mode) => mode === said);
}

/** The switch as the Peeling tube's config spreads it: absent when off. Its light travels as the Canyon's does (`waterMood`). */
export function poolSeaConfig(search?: string): { poolSea?: PoolSeaMode; waterMood?: 'bold' } {
  const poolSea = poolSeaSwitch(search);
  return poolSea ? { poolSea, ...(poolSea !== 'foam' ? { waterMood: 'bold' as const } : {}) } : {};
}

/** Whether a sea's foam on the pool is the live single pieces (`PoolTubeFoam`). */
export const poolFoamOf = (config: { poolSea?: PoolSeaMode } | undefined): boolean => config?.poolSea === 'foam' || config?.poolSea === 'new';
/** Whether a sea is drawn with the pool's new light: the tube's, or the mood on any other wave of the pool. */
export const poolLightOf = (config: { poolSea?: PoolSeaMode; spot?: string; waterMood?: 'bold' } | undefined): boolean =>
  config?.poolSea === 'light' || config?.poolSea === 'new' || (config?.spot === 'pool' && config.waterMood === 'bold');

/**
 * What a sea of the pool is drawn with: the Peeling tube as `?poolSea` says. The practice waves and Surf School have the light alone, where both `?poolSea` and
 * `?waterMood` ask for it, as the Canyon has it (the wave read from the map, a level's cheaper ways, what is under water lit once), with the pool's own numbers.
 */
export const poolLightConfig = (tube: boolean, search?: string): ReturnType<typeof poolSeaConfig> & ReturnType<typeof waterMoodConfig> =>
  tube ? poolSeaConfig(search) : poolLightOf(poolSeaConfig(search)) ? waterMoodConfig('canyon', search) : {};
