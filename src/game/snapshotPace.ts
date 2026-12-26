import { devParam } from '../devTools';
import { SURF_ZONE_STEP } from '../wave/SurfZoneRunner';

/**
 * `?snapshotPace=picture` (docs/research/m1-30fps-2026-12-25/SEA-STEP.md): at the 30 pictures limit the sea takes two
 * steps for each picture, and only the second is shown. The worker then takes them in one go and makes one snapshot.
 * Anything else: a snapshot for every step.
 */
export function snapshotPaceSwitch(search?: string): boolean {
  return devParam('snapshotPace', search)?.trim().toLowerCase() === 'picture';
}

/** The steps of the sea in one picture under a limit of `interval` ms: two at 30 pictures a second, one at any other. */
export function stepsPerPicture(interval: number): number {
  return Math.abs(interval - 2000 * SURF_ZONE_STEP) < 1 ? 2 : 1;
}
