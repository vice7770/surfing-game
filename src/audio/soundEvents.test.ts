import { expect, it } from 'vitest';
import * as sea from '../wave/SurfZoneRunner';
import * as sound from './soundEvents';

it('reads the sounds of a snapshot by the numbers the sea writes them with', () => {
  const { SOUND_EVENT_CAPACITY, LIP_HIT_STRIDE, STROKE_HIT_STRIDE, ROAR_SECTORS } = sea;
  expect({ ...sound }).toEqual({ SOUND_EVENT_CAPACITY, LIP_HIT_STRIDE, STROKE_HIT_STRIDE, ROAR_SECTORS });
});
