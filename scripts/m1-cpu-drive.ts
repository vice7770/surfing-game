/**
 * What `m1-cpu-bench.ts` and `m1-cpu-ab.ts` share: the config an address builds, and the rider's input.
 *
 * `--address <switches or a file>`: the sea and surfer of that game address (`?canyonWaves=true&…`). The switches are read
 * while the config is built, as the page does, and gone while the sea steps, as in the page's worker, whose own address
 * has none.
 *
 * `--drive stand`: the rider catches each wave it can, pops up on the cue, rides in Compress with a slow left and right
 * steer, and starts again a second after a fall or a missed wave. Without it, the study's first input: idle, then paddling.
 */
import './stability-location';
import { existsSync, readFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor, type SwellSize } from '../src/game/SurfConditions';
import type { RideRequest, SurfZoneStatus } from '../src/wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../src/wave/SurfZoneSimulation';

/** The config the page builds at `address` ('' or undefined: no switches). */
export function configAt(address: string | undefined, spot: SurfZoneConfig['spot'], size: SwellSize, stage: 1 | 2, seed: number): SurfZoneConfig {
  const text = address && existsSync(address) ? readFileSync(address, 'utf8').trim() : address ?? '';
  const place = globalThis.location as unknown as { search: string };
  place.search = text.slice(text.indexOf('?') + 1).replace(/^(?=.)/, '?');
  try {
    return surfZoneConfigFor(physicalSettingsFor(spot, { swell: size, tide: 'mid', wind: 'calm', time: 'midday' }, { stage, compute: 'auto' }), seed, true);
  } finally {
    place.search = '';
  }
}

/** The input for each frame, from the last step's status; `frames` is the whole run's length. */
export function driver(kind: string | undefined, frames: number): (frame: number, status: SurfZoneStatus | undefined) => RideRequest {
  if (kind !== 'stand') {
    return (frame) => {
      const paddle = frame >= frames / 3;
      return { paddle, popUp: false, steer: paddle ? 0.3 * Math.sin(frame / 20) : 0, retry: false };
    };
  }
  // The take-off is the stability report's (`stability-ride.ts`): paddle as a crest closes in, sprint in its last 2 s, up on the
  // cue, forward for the first moments and Compress from 0.2 s after the stand.
  let since = 0;
  let upright = 0;
  let missed = 0;
  return (_frame, status) => {
    const ride = status?.ride;
    const phase = ride?.phase ?? 'prone';
    const wave = ride?.wave;
    const prone = phase === 'prone';
    since = phase === 'fallen' ? since + 1 : 0;
    upright = phase === 'standing' ? upright + 1 : 0;
    const closing = wave?.valid ? wave.crestSpeed - wave.speedShoreward : 0;
    const toCrest = wave?.valid && wave.aheadOfCrest > 0 && closing > 0.5 ? wave.aheadOfCrest / closing : Number.POSITIVE_INFINITY;
    // Paddled off the back of a wave: back to the lineup for the next one.
    missed = prone && wave?.valid && wave.aheadOfCrest < -3 && wave.speedShoreward > 0.5 ? missed + 1 : 0;
    const retry = since >= 60 || missed >= 60;
    if (retry) { since = 0; missed = 0; }
    return {
      retry, paddle: prone && toCrest < 5, sprint: prone && toCrest < 2, popUp: prone && ride?.cue === true,
      steer: upright > 60 ? 0.5 * Math.sin((upright - 60) / 40) : 0, trim: upright > 0 && upright < 24 ? 1 : 0, compress: upright > 12 ? 1 : 0,
    };
  };
}
