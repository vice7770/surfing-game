import { describe, expect, it } from 'vitest';
import { EN, t } from './strings';

describe('strings', () => {
  it('fills named placeholders', () => {
    expect(t('lab.wind.offshore', { speed: '4 m/s' })).toBe('4 m/s offshore');
  });

  it('refuses a missing placeholder value', () => {
    expect(() => t('lab.wind.offshore')).toThrow(/speed/);
  });

  it('has no empty text', () => {
    for (const [key, value] of Object.entries(EN)) expect(value.trim(), key).not.toBe('');
  });
});
