import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_CONDITIONS } from '../game/SurfConditions';
import { surfModel } from './SurfScreen';

describe('surfModel', () => {
  it('offers the Wave Pool first, then the Canyon, marking the chosen spot', () => {
    for (const chosen of ['pool', 'canyon'] as const) {
      const model = surfModel({ spot: chosen, conditions: DEFAULT_CONDITIONS });
      expect(model.spots.map((spot) => spot.id)).toEqual(['pool', 'canyon']);
      expect(model.spots.filter((spot) => spot.selected).map((spot) => spot.id)).toEqual([chosen]);
    }
  });

  it('lists swell, tide, wind and time of day, each with the chosen option marked', () => {
    const model = surfModel({ spot: 'canyon', conditions: { swell: 'big', tide: 'low', wind: 'offshore', time: 'sunset' } });
    expect(model.rows.map((row) => row.id)).toEqual(['swell', 'tide', 'wind', 'time']);
    expect(model.rows.map((row) => row.options.find((option) => option.selected)?.value)).toEqual(['big', 'low', 'offshore', 'sunset']);
    expect(model.rows[0].options.map((option) => option.value)).toEqual(['practice', 'small', 'medium', 'big']);
  });

  // `?waterMood=bold`: the Canyon has one sun then, and the player is told where the time of day is chosen.
  it('says under the time of day that the Canyon uses its big-wave light, there alone and never online', () => {
    const notes = (spot: 'canyon' | 'pool', options: object) => surfModel({ spot, conditions: DEFAULT_CONDITIONS }, options).rows.filter((row) => row.note).map((row) => [row.id, row.note]);
    expect(notes('canyon', { bigWaveLight: true })).toEqual([['time', 'cond.time.bigWaveLight']]);
    expect(notes('canyon', {})).toEqual([]);
    expect(notes('canyon', { bigWaveLight: true, online: true })).toEqual([]);
    expect(notes('pool', { bigWaveLight: true })).toEqual([]);
  });

  it('says so of the Peeling tube too, where its light is asked for, even with an old Training choice', () => {
    const notes = (waves: 'training' | 'peeling' | undefined, options: object) => surfModel({ spot: 'pool', conditions: { ...DEFAULT_CONDITIONS, waves } }, options).rows.filter((row) => row.note).map((row) => [row.id, row.note]);
    expect(notes('peeling', { bigWaveLight: true, tubeLight: true })).toEqual([['time', 'cond.time.bigWaveLight.tube']]);
    for (const waves of ['training', undefined] as const) expect(notes(waves, { bigWaveLight: true, tubeLight: true })).toEqual([['time', 'cond.time.bigWaveLight.tube']]);
    expect(notes('peeling', { bigWaveLight: true })).toEqual([]);
    expect(notes('peeling', { tubeLight: true, online: true })).toEqual([]);
    expect(surfModel({ spot: 'canyon', conditions: DEFAULT_CONDITIONS }, { tubeLight: true }).rows.some((row) => row.note)).toBe(false);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('offers only tube size and time of day for every solo pool choice', () => {
    for (const waves of [undefined, 'training', 'barrel', 'thrown', 'peeling'] as const) {
      const model = surfModel({ spot: 'pool', conditions: { ...DEFAULT_CONDITIONS, waves } });
      expect(model.rows.map(row => row.id)).toEqual(['swell', 'time']);
      expect(model.rows[0].label).toBe('cond.size');
      expect(model.rows[0].options.map((option) => [option.value, option.label])).toEqual([['small', 'cond.swell.barrel.small'], ['big', 'cond.swell.barrel.big']]);
      expect(model.rows[0].options.find((option) => option.selected)?.value).toBe('small');
      const big = surfModel({ spot: 'pool', conditions: { ...DEFAULT_CONDITIONS, swell: 'big', waves } });
      expect(big.rows[0].options.find((option) => option.selected)?.value).toBe('big');
      expect(surfModel({ spot: 'canyon', conditions: { ...DEFAULT_CONDITIONS, waves } }).rows.map((row) => row.id)).toEqual(['swell', 'tide', 'wind', 'time']);
    }
  });

  it('offers only the time of day for every solo pool choice on the new tube', () => {
    vi.stubGlobal('location', { search: '?tubeRun=on' });
    for (const waves of [undefined, 'training', 'barrel', 'thrown', 'peeling'] as const) {
      const model = surfModel({ spot: 'pool', conditions: { ...DEFAULT_CONDITIONS, waves } });
      expect(model.rows.map(row => row.id)).toEqual(['time']);
      expect(surfModel({ spot: 'canyon', conditions: { ...DEFAULT_CONDITIONS, waves } }).rows.map((row) => row.id)).toEqual(['swell', 'tide', 'wind', 'time']);
    }
  });

  it('has no tube in an online pool: Training alone, at its sizes, and its card says so', () => {
    for (const waves of [undefined, 'training', 'barrel', 'thrown', 'peeling'] as const) {
      const online = surfModel({ spot: 'pool', conditions: { ...DEFAULT_CONDITIONS, swell: 'big', ...(waves ? { waves } : {}) } }, { online: true });
      expect(online.rows.map((row) => row.id)).toEqual(['swell', 'time']);
      expect(online.rows[0].options.map((option) => option.label)).toEqual(['cond.swell.pool.small', 'cond.swell.pool.medium', 'cond.swell.pool.big']);
      expect(online.rows[0].options.find((option) => option.selected)?.value).toBe('big');
      expect(online.spots.find((spot) => spot.id === 'pool')?.blurb).toBe('spot.pool.blurb.online');
    }
    expect(surfModel({ spot: 'pool', conditions: DEFAULT_CONDITIONS }).spots.find((spot) => spot.id === 'pool')?.blurb).toBe('spot.pool.blurb');
  });
});
