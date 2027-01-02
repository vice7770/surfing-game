import { afterEach, describe, expect, it, vi } from 'vitest';
import { SWELLS, surfForecastText, type SurfConditions } from '../../game/SurfConditions';
import { PRACTICE_SWELL } from '../../game/physicalSettings';
import { surfModel, type SurfChoice } from '../SurfScreen';
import type { SurfWords } from '../surfHeight';
import { t } from '../strings';
import { all, buttons, Part, press } from './testPart';
import { createWavePage, surfOf } from './WavePage';

const conditions: SurfConditions = { swell: 'big', tide: 'mid', wind: 'offshore', time: 'midday' };
const metric: SurfWords = { units: 'metric', scale: 'face', surferHeight: 1.75 };

describe("the table of sizes on a break's page", () => {
  const breaks: SurfChoice[] = [{ spot: 'canyon', conditions }, { spot: 'pool', conditions }];

  it('says of every size what the old form said of the one chosen, in every way of reading surf', () => {
    for (const words of [metric, { ...metric, units: 'imperial' as const }, { ...metric, scale: 'hawaiian' as const }]) {
      for (const choice of breaks) {
        for (const { value } of surfModel(choice, { online: choice.spot === 'pool' }).rows.find((row) => row.id === 'swell')!.options) {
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

describe("the pool's page, alone", () => {
  afterEach(() => vi.unstubAllGlobals());

  const open = (words: SurfWords, change = vi.fn<(choice: SurfChoice) => void>(), spot: SurfChoice['spot'] = 'pool') => {
    vi.stubGlobal('document', { createElement: (tag: string) => new Part(tag) });
    const nothing = () => {};
    return createWavePage({ spot, conditions: { ...conditions, swell: 'practice' } }, { change, sound: nothing, back: nothing, paddleOut: nothing, walkBeach: nothing, surfer: nothing }, () => words, { muted: false, needsGesture: false }, new Part('span') as unknown as HTMLElement);
  };
  const lines = (root: HTMLElement) => all(root).filter(({ className }) => className === 'bl-size');

  it('offers the old sizes again without the switch', () => {
    vi.stubGlobal('location', { search: '?without=newtube' });
    const change = vi.fn<(choice: SurfChoice) => void>(), { root } = open(metric, change);
    expect(lines(root).map(({ attrs }) => attrs['aria-pressed'])).toEqual(['true', 'false']);
    press(root, '1.8 m');
    expect(change.mock.lastCall![0].conditions.swell).toBe('big');
    press(root, '1.5 m');
    expect(change.mock.lastCall![0].conditions.swell).toBe('small');
  });

  it('says what the one wave is, in every way of reading surf, with nothing to press or stop at', () => {
    vi.stubGlobal('location', { search: '?tubeRun=on' });
    for (const [words, said] of [
      [metric, ['Height', '2.0 m', 'head high']], [{ ...metric, units: 'imperial', surferHeight: 1.6 }, ['Height', '7 ft', 'overhead']], [{ ...metric, scale: 'hawaiian' }, ['Hawaiian height', '3 ft', 'head high']],
    ] as const) {
      const { root } = open(words), [line, ...more] = lines(root);
      expect(more).toEqual([]);
      expect(line.children.map(({ textContent }) => textContent)).toEqual(said);
      expect(line.all().some(({ tag, dataset, attrs }) => tag === 'button' || 'nav' in dataset || 'tabindex' in attrs)).toBe(false);
      expect(buttons(root).filter(({ dataset }) => dataset.focusKey?.includes(':')).map(({ dataset }) => dataset.focusKey)).toEqual(['time:dawn', 'time:midday', 'time:sunset']);
    }
  });

  it("leaves the Canyon's swell as it was, and its table stands there", () => {
    vi.stubGlobal('location', { search: '?tubeRun=on' });
    const change = vi.fn<(choice: SurfChoice) => void>(), { root, turn } = open(metric, change, 'canyon');
    press(root, 'Medium');
    turn();
    press(root, 'Dawn');
    expect(change).toHaveBeenLastCalledWith({ spot: 'pool', conditions: { ...conditions, swell: 'medium', time: 'dawn', waves: 'peeling' } });
    turn();
    expect(lines(root).map(({ attrs }) => attrs['aria-pressed'])).toEqual(['false', 'false', 'true', 'false']);
  });
});
