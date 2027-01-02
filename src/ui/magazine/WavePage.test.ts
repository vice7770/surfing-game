import { describe, expect, it, vi } from 'vitest';
import { POOL_FACES, POOL_RUN_FACES } from '../../wave/poolSizes';
import { poolFace, SWELLS, surfForecastText, type SurfConditions } from '../../game/SurfConditions';
import { PRACTICE_SWELL } from '../../game/physicalSettings';
import { surfModel, type SurfChoice } from '../SurfScreen';
import { formatSurfRange, type SurfWords } from '../surfHeight';
import { t } from '../strings';
import { surfOf } from './WavePage';

const conditions: SurfConditions = { swell: 'big', tide: 'mid', wind: 'offshore', time: 'midday' };
const metric: SurfWords = { units: 'metric', scale: 'face', surferHeight: 1.75 };

describe("the table of sizes on a break's page", () => {
  const breaks: SurfChoice[] = [{ spot: 'canyon', conditions }, { spot: 'pool', conditions }, { spot: 'pool', conditions: { ...conditions, waves: 'peeling' } }];

  it('says of every size what the old form said of the one chosen, in every way of reading surf', () => {
    for (const words of [metric, { ...metric, units: 'imperial' as const }, { ...metric, scale: 'hawaiian' as const }]) {
      for (const choice of breaks) {
        for (const { value } of surfModel(choice).rows.find((row) => row.id === 'swell')!.options) {
          const swell = value as SurfConditions['swell'], { height, name } = surfOf(choice, swell, words);
          const said = surfForecastText({ ...choice, conditions: { ...choice.conditions, swell } }, words);
          // But for a height that is the same twice, and for "Hawaiian", which stands over the column: a narrow one has no room for it.
          expect(height).not.toMatch(/hawaiian/i);
          expect(t('surf.forecast', { surf: `${height} · ${name}` })).toBe(said.replace(/([\d.]+)–\1 /, '$1 ').replace(' Hawaiian', ''));
        }
      }
    }
  });

  it("gives the Canyon's swells their seconds, and one height where both round to the same", () => {
    expect((['practice', 'small', 'medium', 'big'] as const).map((size) => surfOf(breaks[0], size, metric).seconds)).toEqual([PRACTICE_SWELL.peakPeriod, SWELLS.small.peakPeriod, SWELLS.medium.peakPeriod, SWELLS.big.peakPeriod]);
    expect(surfOf(breaks[0], 'practice', metric).height).toMatch(/^[\d.]+ m$/);
    expect(surfOf(breaks[1], 'big', metric).seconds).toBeUndefined();
  });
});

it('poolRun shows the new faces only on the solo practice page', () => {
  const choice: SurfChoice = { spot: 'pool', conditions };
  try {
    for (const size of ['small', 'medium', 'big'] as const) {
      vi.stubGlobal('location', { search: '' });
      const old = surfOf(choice, size, metric);
      expect(poolFace(size)).toBe(POOL_FACES[size]);
      vi.stubGlobal('location', { search: '?poolRun=on' });
      const face = POOL_RUN_FACES[size];
      expect(poolFace(size)).toBe(face);
      expect(surfOf(choice, size, metric).height).toBe(formatSurfRange(face, face, 'metric', 'face'));
      expect(surfOf(choice, size, metric, true)).toEqual(old);
      const label = (online: boolean) => surfModel(choice, { online }).rows.find(row => row.id === 'swell')!.options.find(o => o.value === size)!.label;
      expect(label(false)).toBe(`cond.swell.${size}`);
      expect(label(true)).toBe(`cond.swell.pool.${size}`);
    }
    expect(poolFace('big', 'peeling')).toBe(1.8);
  } finally { vi.unstubAllGlobals(); }
});
