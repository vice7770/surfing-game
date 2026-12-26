import { DEVICE_NOTE, type SurfZoneStatus } from '../wave/SurfZoneRunner';

/** Why the player is told that the sea runs slowly (`?autoThirty=on`): the browser cannot step it on the card, or the card did not answer this time. */
export type SeaNotice = 'browser' | 'restart';

/**
 * What to tell for the menu's sea: nothing while it steps on the card, or steps on the processor by the player's own choice.
 * `webGpu`: whether the browser has a card for it (`webGpuAvailable`); undefined until it has answered.
 */
export function seaNotice(status: Pick<SurfZoneStatus, 'compute' | 'deviceNote'> | undefined, webGpu: boolean | undefined): SeaNotice | undefined {
  if (!status || status.compute === 'gpu' || webGpu === undefined) return undefined;
  if (!webGpu) return 'browser';
  if (status.deviceNote === DEVICE_NOTE.late || status.deviceNote === DEVICE_NOTE.failed) return 'restart';
  return status.deviceNote === DEVICE_NOTE.none ? 'browser' : undefined;
}
