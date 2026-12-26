import { describe, expect, it } from 'vitest';
import { defaultSettings, SettingsStore } from '../game/Settings';
import { DEVICE_NOTE } from '../wave/SurfZoneRunner';
import { seaNotice } from './seaNotice';

describe('the notice of a slow sea (`?autoThirty=on`)', () => {
  it('tells a browser without WebGPU, once it is known', () => {
    expect(seaNotice({ compute: 'cpu' }, false)).toBe('browser');
    expect(seaNotice({ compute: 'cpu', deviceNote: DEVICE_NOTE.none }, true)).toBe('browser');
    expect(seaNotice({ compute: 'cpu', deviceNote: DEVICE_NOTE.none }, undefined)).toBeUndefined();
  });

  it('asks for a new start when the card answered too late or failed', () => {
    expect(seaNotice({ compute: 'cpu', deviceNote: DEVICE_NOTE.late }, true)).toBe('restart');
    expect(seaNotice({ compute: 'cpu', deviceNote: DEVICE_NOTE.failed }, true)).toBe('restart');
  });

  it('says nothing of a sea on the card, nor of one the player or its own shape keeps on the processor', () => {
    expect(seaNotice({ compute: 'gpu' }, true)).toBeUndefined();
    expect(seaNotice({ compute: 'cpu' }, true)).toBeUndefined();
    expect(seaNotice({ compute: 'cpu', deviceNote: 'periodic along shore' }, true)).toBeUndefined();
    expect(seaNotice(undefined, false)).toBeUndefined();
  });

  it('is remembered once dismissed, and adds nothing to a save that never saw it', () => {
    const store = new SettingsStore(undefined, defaultSettings());
    expect('slowSeaNotice' in store.value.seen).toBe(false);
    store.markSeen('slowSeaNotice');
    expect(store.value.seen.slowSeaNotice).toBe(true);
  });
});
