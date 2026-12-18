import { devFlag, devParam } from '../devTools';

/** Start a local Big Canyon comparison on the same sea after a reload.
 * Wave and rider switches stay explicit in the address. */
export function steepRide(search?: string) {
  const seed = devParam('steepRide', search);
  if (!seed || !/^[1-9]\d{0,3}$/.test(seed) || !devFlag('physical', search) || devFlag('demo', search)) return;
  return {
    seed: Number(seed),
    spot: 'canyon',
    conditions: { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' },
  } as const;
}
