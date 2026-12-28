import type { SurfChoice } from '../ui/SurfScreen';
import { DEFAULT_CONDITIONS, DEFAULT_SPOT, OFFERED_POOL_WAVES, SURF_SPOTS, SWELLS, TIDES, TIMES, WINDS, type SurfConditions } from './SurfConditions';

export const CHOICE_KEY = 'breakline.surf.v1';

const record = (value: unknown): Record<string, unknown> => (value && typeof value === 'object' ? value as Record<string, unknown> : {});
const oneOf = <T>(value: unknown, known: readonly T[], fallback: T): T => (known.includes(value as T) ? value as T : fallback);

/** The break and conditions chosen last, kept across visits: their sea is made first, behind the menu. Anything unknown is the default. */
export function lastChoice(storage?: Pick<Storage, 'getItem'>): SurfChoice {
  let raw: unknown;
  try {
    raw = JSON.parse(storage?.getItem(CHOICE_KEY) ?? 'null');
  } catch {
    raw = null;
  }
  const said = record(raw), given = record(said.conditions), waves = oneOf(given.waves, [undefined, ...OFFERED_POOL_WAVES], undefined);
  const conditions: SurfConditions = {
    swell: oneOf(given.swell, ['practice', ...Object.keys(SWELLS)] as SurfConditions['swell'][], DEFAULT_CONDITIONS.swell),
    tide: oneOf(given.tide, Object.keys(TIDES) as SurfConditions['tide'][], DEFAULT_CONDITIONS.tide),
    wind: oneOf(given.wind, Object.keys(WINDS) as SurfConditions['wind'][], DEFAULT_CONDITIONS.wind),
    time: oneOf(given.time, Object.keys(TIMES) as SurfConditions['time'][], DEFAULT_CONDITIONS.time),
    ...(waves ? { waves } : {}),
  };
  return { spot: oneOf(said.spot, SURF_SPOTS, DEFAULT_SPOT), conditions };
}

export function keepChoice(choice: SurfChoice, storage?: Pick<Storage, 'setItem'>): void {
  try {
    storage?.setItem(CHOICE_KEY, JSON.stringify(choice));
  } catch {
    // Kept for this visit only.
  }
}
