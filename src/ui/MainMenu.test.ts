import { describe, expect, it } from 'vitest';
import { steamStrip } from './MainMenu';

describe('steamStrip (C1)', () => {
  it('offers to connect until a controller has connected once, and says what Safari needs', () => {
    expect(steamStrip('disconnected', false)).toBe('disconnected');
    expect(steamStrip('unsupported', false)).toBe('unsupported');
    expect(steamStrip('connected', false)).toBeUndefined();
    expect(steamStrip('disconnected', true)).toBeUndefined();
  });
});
