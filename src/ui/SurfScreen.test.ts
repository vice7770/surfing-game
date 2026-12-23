import { describe, expect, it } from 'vitest';
import { DEFAULT_CONDITIONS } from '../game/SurfConditions';
import { surfModel } from './SurfScreen';

describe('surfModel', () => {
  it('offers the Wave Pool first, then Beach, Point, Reef, Canyon and Padang Padang, marking the chosen spot', () => {
    const model = surfModel({ spot: 'point', conditions: DEFAULT_CONDITIONS });
    expect(model.spots.map((spot) => spot.id)).toEqual(['pool', 'beach', 'point', 'reef', 'canyon', 'padang']);
    expect(model.spots.filter((spot) => spot.selected).map((spot) => spot.id)).toEqual(['point']);
  });

  it('lists swell, tide, wind and time of day, each with the chosen option marked', () => {
    const model = surfModel({ spot: 'beach', conditions: { swell: 'big', tide: 'low', wind: 'offshore', time: 'sunset' } });
    expect(model.rows.map((row) => row.id)).toEqual(['swell', 'tide', 'wind', 'time']);
    expect(model.rows.map((row) => row.options.find((option) => option.selected)?.value)).toEqual(['big', 'low', 'offshore', 'sunset']);
    expect(model.rows[0].options.map((option) => option.value)).toEqual(['practice', 'small', 'medium', 'big']);
  });

  // `?waterMood=bold`: the Canyon has one sun then, and the player is told where the time of day is chosen.
  it('says under the time of day that the Canyon uses its big-wave light, there alone and never online', () => {
    const notes = (spot: 'canyon' | 'reef' | 'pool', options: object) => surfModel({ spot, conditions: DEFAULT_CONDITIONS }, options).rows.filter((row) => row.note).map((row) => [row.id, row.note]);
    expect(notes('canyon', { bigWaveLight: true })).toEqual([['time', 'cond.time.bigWaveLight']]);
    expect(notes('canyon', {})).toEqual([]);
    expect(notes('canyon', { bigWaveLight: true, online: true })).toEqual([]);
    for (const spot of ['reef', 'pool'] as const) expect(notes(spot, { bigWaveLight: true })).toEqual([]);
  });

  // The movement-flow spec: the pool's three sizes in place of the swell, no tide or wind; Practice rides Medium.
  it('gives the Wave Pool its waves, sizes and time of day only', () => {
    const model = surfModel({ spot: 'pool', conditions: DEFAULT_CONDITIONS });
    expect(model.rows.map((row) => row.id)).toEqual(['waves', 'swell', 'time']);
    expect(model.rows[0].label).toBe('cond.waves');
    expect(model.rows[0].options.map((option) => option.value)).toEqual(['training', 'peeling']);
    expect(model.rows[0].options.find((option) => option.selected)?.value).toBe('training');
    expect(model.rows[1].label).toBe('cond.size');
    expect(model.rows[1].options.map((option) => option.value)).toEqual(['small', 'medium', 'big']);
    expect(model.rows[1].options.find((option) => option.selected)?.value).toBe('medium');
  });

  it('offers the peeling tube at both face heights only in solo play', () => {
    const choice = { spot: 'pool', conditions: { ...DEFAULT_CONDITIONS, waves: 'peeling', swell: 'big' } } as const;
    expect(surfModel(choice).rows[0].options.find(option => option.selected)?.label).toBe('cond.waves.peeling');
    expect(surfModel(choice).rows[1].options.map(option => option.value)).toEqual(['small', 'big']);
    expect(surfModel(choice, { online: true }).rows.map(row => row.id)).toEqual(['swell', 'time']);
  });

  // The owner, 2026-12-23: "the wave pool is the last one that was worked on, remove the other tubes actually from usage they should not be in game".
  it("has one tube in the Wave Pool, and runs it for a choice of the older ones, at their sizes", () => {
    for (const waves of ['barrel', 'thrown', 'peeling'] as const) {
      const model = surfModel({ spot: 'pool', conditions: { ...DEFAULT_CONDITIONS, waves } });
      expect(model.rows.map((row) => row.id)).toEqual(['waves', 'swell', 'time']);
      expect(model.rows[0].options.map((option) => option.value)).toEqual(['training', 'peeling']);
      expect(model.rows[0].options.find((option) => option.selected)?.value).toBe('peeling');
      expect(model.rows[1].options.map((option) => [option.value, option.label])).toEqual([['small', 'cond.swell.barrel.small'], ['big', 'cond.swell.barrel.big']]);
      expect(model.rows[1].options.find((option) => option.selected)?.value).toBe('small');
      const big = surfModel({ spot: 'pool', conditions: { ...DEFAULT_CONDITIONS, swell: 'big', waves } });
      expect(big.rows[1].options.find((option) => option.selected)?.value).toBe('big');
      // The sea spots never show the pool's Waves row, whatever the conditions carry.
      expect(surfModel({ spot: 'reef', conditions: { ...DEFAULT_CONDITIONS, waves } }).rows.map((row) => row.id)).toEqual(['swell', 'tide', 'wind', 'time']);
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
