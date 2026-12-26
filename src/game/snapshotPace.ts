import { devParam } from '../devTools';
import { SURF_ZONE_STEP } from '../wave/SurfZoneRunner';

/**
 * `?snapshotPace=picture` (docs/research/m1-30fps-2026-12-25/SEA-STEP.md): at the 30 pictures limit the sea takes two
 * steps for each picture, and only the second is shown. The worker then takes them in one go and makes one snapshot.
 * `?snapshotPace=once` (docs/research/drawn-once-2026-12-26): that, and what only the picture reads is worked out once for the two
 * (`drawnOnceSwitch`). Anything else: a snapshot for every step.
 */
export function snapshotPaceSwitch(search?: string): boolean {
  return paceAt(search) === 'picture' || drawnOnceSwitch(search);
}

/** `?snapshotPace=once`: the foam, its pieces' sections, the bubbles, the spray and the groove once for a picture's two steps; the lip's columns for each. */
export function drawnOnceSwitch(search?: string): boolean {
  return paceAt(search) === 'once';
}

const paceAt = (search?: string): string | undefined => devParam('snapshotPace', search)?.trim().toLowerCase();

/**
 * `?seaStep=long` (docs/research/m1-30fps-2026-12-25/LONG-STEP.md; the Canyon): at the 30 pictures limit the water takes one step for a picture
 * and the board and the surfer their two (`SurfZoneConfig.seaStep`). It brings the one snapshot for two steps along.
 */
export function seaStepSwitch(search?: string): { seaStep?: 'long' } {
  return devParam('seaStep', search)?.trim().toLowerCase() === 'long' ? { seaStep: 'long' } : {};
}

/** The steps of the sea in one picture under a limit of `interval` ms: two at 30 pictures a second, one at any other. */
export function stepsPerPicture(interval: number): number {
  return Math.abs(interval - 2000 * SURF_ZONE_STEP) < 1 ? 2 : 1;
}
