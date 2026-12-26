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

/** `?snapshotPace=once`: the foam, its pieces' sections, the bubbles, the spray and the groove once for a picture's two steps; the lip's columns and the board's splash for each. */
export function drawnOnceSwitch(search?: string): boolean {
  return paceAt(search) === 'once';
}

const paceAt = (search?: string): string | undefined => devParam('snapshotPace', search)?.trim().toLowerCase();

/** `?seaOrders=two` (docs/research/sea-orders-2026-12-26): the next order to the sea's worker may go before the last one is answered (`WorkerSurfZone.orderAhead`). */
export function seaOrdersSwitch(search?: string): boolean {
  return devParam('seaOrders', search)?.trim().toLowerCase() === 'two';
}

/** `?foamPace=picture` (`foamLong.ts`): at the 30 pictures limit the live foam takes one step for a picture. Anything else: steps of 1/60 s, as without it. */
export function foamPaceSwitch(search?: string): boolean {
  return devParam('foamPace', search)?.trim().toLowerCase() === 'picture';
}

/** The steps of the sea in one picture under a limit of `interval` ms: two at 30 pictures a second, one at any other. */
export function stepsPerPicture(interval: number): 1 | 2 {
  return Math.abs(interval - 2000 * SURF_ZONE_STEP) < 1 ? 2 : 1;
}

/** Whether an order goes ahead under a limit of `interval` ms (`?seaOrders=two`): at 30 pictures a second only; at 60 the sea keeps its pace without it. */
export function ordersAhead(interval: number): boolean {
  return stepsPerPicture(interval) === 2;
}
