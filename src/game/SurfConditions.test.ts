import { afterEach, describe, expect, it, vi } from 'vitest';
import { gameSearch } from '../devTools';
import { THROWN_LIP_CHOICE, TANK_SWELL_LIMITS, surfZoneConfigFor, swellFor, thrownSheetSwitch } from './PhysicalMode';
import { sweptBarrelOn, thrownLipOn, tubeFaceWith } from '../wave/SurfZoneSimulation';
import skyManifest from '../../public/assets/skies/skies.json';
import { nearestSky, sunElevationFromSlider, type SkyEntry } from '../scene/PhotoSky';
import {
  DEFAULT_CONDITIONS, DEFAULT_SPOT, SURF_SPOTS, SWELLS, TIDES, TIMES, WINDS, backdropSettings,
  offeredPoolWaves, physicalSettingsFor, poolBarrelSize, rideSwell, ridesAsPractice, spotNamed, surfForecastFor, surfForecastText, swellChoice, tideFor, windFor,
} from './SurfConditions';
import { POOL_STRAIGHT_EDGE_HEIGHT } from '../wave/pool';
import { readFileSync, readdirSync } from 'node:fs';
import type { SizeRun } from '../wave/sizeReport';
import { PRACTICE_SURF, SWELL_SURF, forecastSurf } from '../wave/surfForecast';
import { surfName as describeName } from '../ui/surfHeight';

const water = { stage: 2 as const, compute: 'auto' as const };

describe('surf conditions', () => {
  afterEach(() => vi.unstubAllGlobals());
  const page = (search: string) => vi.stubGlobal('location', { search: gameSearch(search, 'tubeRun=on&poolSea=new') });
  it.each([undefined, 'training', 'barrel', 'thrown', 'peeling'] as const)('offers the solo tube and online Training for %s', waves => {
    expect(offeredPoolWaves(waves)).toBe('peeling');
    expect(offeredPoolWaves(waves, false)).toBe('peeling');
    expect(offeredPoolWaves(waves, true)).toBe('training');
  });

  it('practises on the practice groundswell', () => {
    expect(physicalSettingsFor('canyon', DEFAULT_CONDITIONS, water)).toMatchObject({ spot: 'canyon', source: 'practice', tide: 0, windSpeed: 0 });
  });

  it('turns a big swell at high tide with onshore wind into buoy values, on the given water tier', () => {
    const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'high', wind: 'onshore', time: 'dawn' }, { stage: 1, compute: 'cpu' });
    expect(settings).toMatchObject({
      spot: 'canyon', source: 'buoy', significantHeight: SWELLS.big.significantHeight, peakPeriod: SWELLS.big.peakPeriod,
      directionDegrees: 0, tide: 0.6, windSpeed: 6, stage: 1, compute: 'cpu',
    });
  });

  it('sends the Canyon its swell refracted: square to the beach and long-crested', () => {
    // The crest-angle report (docs/research/crest-angle-2026-10-05.md): at the buoy's spread and 10–20°, crests ran across the beach.
    for (const swell of ['practice', 'small', 'medium', 'big'] as const) {
      const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' }, water);
      const sea = swellFor(settings);
      expect(sea.directionDegrees ?? settings.directionDegrees).toBe(0);
      expect(sea.spreading).toBeGreaterThanOrEqual(100);
    }
  });

  it('gives the Canyon the shared tides and winds', () => {
    for (const level of ['low', 'mid', 'high'] as const) expect(tideFor('canyon', level)).toBe(TIDES[level]);
    for (const kind of ['offshore', 'calm', 'onshore'] as const) expect(windFor('canyon', kind)).toBe(WINDS[kind]);
  });

  it('keeps the Canyon on the water tier’s stage', () => {
    expect(physicalSettingsFor('canyon', DEFAULT_CONDITIONS, { stage: 1, compute: 'cpu' })).toMatchObject({ stage: 1, compute: 'cpu' });
  });

  // The Fast tier steps stage 1 on the CPU only because stage 1 has no GPU path; raised to stage 2, the pool asks for the GPU.
  it('lets the Wave Pool ask for the GPU when it raises the Fast tier’s stage', () => {
    expect(physicalSettingsFor('pool', DEFAULT_CONDITIONS, { stage: 1, compute: 'cpu' })).toMatchObject({ stage: 2, compute: 'auto' });
    expect(physicalSettingsFor('pool', DEFAULT_CONDITIONS, { stage: 2, compute: 'cpu' })).toMatchObject({ stage: 2, compute: 'cpu' });
  });

  it('keeps every choice within what the tank and the Wave Lab allow', () => {
    for (const swell of Object.values(SWELLS)) {
      expect(swell.significantHeight).toBeGreaterThanOrEqual(TANK_SWELL_LIMITS.height.min);
      expect(swell.significantHeight).toBeLessThanOrEqual(TANK_SWELL_LIMITS.height.max);
      expect(swell.peakPeriod).toBeGreaterThanOrEqual(TANK_SWELL_LIMITS.period.min);
      expect(swell.peakPeriod).toBeLessThanOrEqual(TANK_SWELL_LIMITS.period.max);
    }
    for (const tide of Object.values(TIDES)) expect(Math.abs(tide)).toBeLessThanOrEqual(1);
    for (const wind of Object.values(WINDS)) expect(Math.abs(wind)).toBeLessThanOrEqual(12);
  });

  // The owner, 2026-12-26: "keep only the pool and canyon".
  it('offers two places, the Wave Pool first', () => {
    expect(SURF_SPOTS).toEqual(['pool', 'canyon']);
  });

  it('takes a place from an address or a saved choice: a place that left the game opens the Wave Pool, none the one given', () => {
    for (const spot of SURF_SPOTS) expect(spotNamed(spot, 'canyon')).toBe(spot);
    for (const name of ['beach', 'point', 'reef', 'padang', 'bells', '', 7]) expect(spotNamed(name, 'canyon')).toBe(DEFAULT_SPOT);
    for (const none of [null, undefined]) {
      expect(spotNamed(none)).toBe(DEFAULT_SPOT);
      expect(spotNamed(none, 'canyon')).toBe('canyon');
    }
  });

  it('forecasts each swell size\'s surf at the Canyon, the practice groundswell as measured (wave sizes)', () => {
    for (const spot of ['canyon'] as const) {
      expect(surfForecastFor(spot, 'practice')).toEqual(PRACTICE_SURF[spot]);
      const big = swellChoice(spot, 'big');
      expect(surfForecastFor(spot, 'big')).toEqual(SWELL_SURF[spot]?.big ?? forecastSurf(spot, big.significantHeight, big.peakPeriod));
      expect(surfForecastFor(spot, 'big').typical).toBeGreaterThan(surfForecastFor(spot, 'medium').typical);
      expect(surfForecastFor(spot, 'medium').typical).toBeGreaterThan(surfForecastFor(spot, 'small').typical);
    }
  });

  // The Canyon's planar arm (2026-10-22): its take-off faces grow as about Hs^0.4, which the forecast's Hs^0.8 Tp^0.4
  // can't follow (Small 32 % under, Big 11 % over), so its sizes show the faces the size report measured there.
  it('shows the Canyon\'s own swells as the size report measured them, and its forecast for any other sea', () => {
    const folder = 'docs/research/sizes';
    const runs = readdirSync(folder).filter((name) => name.endsWith('.json'))
      .flatMap((name) => JSON.parse(readFileSync(`${folder}/${name}`, 'utf8')) as SizeRun[]);
    for (const size of ['small', 'medium', 'big'] as const) {
      const run = runs.find((r) => r.spot === 'canyon' && r.size === size)!;
      const swell = swellChoice('canyon', size);
      // Measured on the swell the Surf screen sends: a changed swell needs its faces measured again.
      expect(run).toMatchObject({ significantHeight: swell.significantHeight, period: swell.peakPeriod, heightAt: 'edge' });
      expect(surfForecastFor('canyon', size)).toEqual(SWELL_SURF.canyon![size]);
    }
  });

  it('says what surf the Surf screen\'s choice will make, in the player\'s words (wave sizes)', () => {
    const words = { units: 'metric' as const, scale: 'face' as const, surferHeight: 1.75 };
    const surf = SWELL_SURF.canyon!.big;
    expect(surfForecastText({ spot: 'canyon', conditions: { ...DEFAULT_CONDITIONS, swell: 'big' } }, words))
      .toBe(`Surf: ${surf.typical.toFixed(1)}–${surf.sets.toFixed(1)} m · ${describeName(surf.typical)}`);
  });

  // The movement-flow spec (Q26): the pool is where the riding is learned.
  it('starts a new player at the Wave Pool', () => {
    expect(DEFAULT_SPOT).toBe('pool');
  });

  // Training has three sizes. The tube waves use the selected surf assists.
  it('gives the Wave Pool its three sizes, one regular wave in still air, ridden as practice', () => {
    expect(surfForecastFor('pool', 'small')).toEqual({ typical: 1, sets: 1 });
    expect(surfForecastFor('pool', 'practice')).toEqual({ typical: 1.25, sets: 1.25 });
    expect(surfForecastFor('pool', 'big')).toEqual({ typical: 1.5, sets: 1.5 });
    const settings = physicalSettingsFor('pool', { swell: 'big', tide: 'high', wind: 'onshore', time: 'dawn' }, water);
    expect(settings).toMatchObject({ spot: 'pool', stage: 2, source: 'buoy', directionDegrees: 0, tide: 0, windSpeed: 0 });
    expect(settings.significantHeight).toBeGreaterThan(physicalSettingsFor('pool', { ...DEFAULT_CONDITIONS, swell: 'small' }, water).significantHeight);
    expect(ridesAsPractice('pool', 'big')).toBe(true);
    expect(rideSwell('pool', { swell: 'big' })).toBe('practice');
    for (const swell of ['practice', 'small', 'medium', 'big'] as const) expect(rideSwell('canyon', { swell, waves: 'peeling' })).toBe(swell);
    expect(ridesAsPractice('canyon', 'big')).toBe(false);
    expect(ridesAsPractice('canyon', 'practice')).toBe(true);
  });

  // The pool-barrel decisions (2026-10-31): a Barrel mode on its own floor, at faces of 1.5 and 1.8 m; Training untouched.
  it("gives the Wave Pool's Barrel waves their own floor and sizes, Training as before", () => {
    expect(surfForecastFor('pool', 'small', 'barrel')).toEqual({ typical: 1.5, sets: 1.5 });
    expect(surfForecastFor('pool', 'practice', 'barrel')).toEqual({ typical: 1.5, sets: 1.5 });
    expect(surfForecastFor('pool', 'big', 'barrel')).toEqual({ typical: 1.8, sets: 1.8 });
    expect(surfForecastFor('pool', 'big', 'training')).toEqual({ typical: 1.5, sets: 1.5 });
    expect(poolBarrelSize('medium')).toBe('small');
    expect(poolBarrelSize('big')).toBe('big');
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const training = physicalSettingsFor('pool', conditions, water);
    const barrel = physicalSettingsFor('pool', { ...conditions, waves: 'barrel' }, water);
    expect(training.poolWaves).toBeUndefined();
    expect(physicalSettingsFor('pool', { ...conditions, waves: 'training' }, water)).toEqual(training);
    expect(barrel).toMatchObject({ spot: 'pool', poolWaves: 'barrel', peakPeriod: training.peakPeriod, tide: 0, windSpeed: 0 });
    expect(barrel.significantHeight).toBeCloseTo(Math.SQRT2 * POOL_STRAIGHT_EDGE_HEIGHT.big, 12);
    expect(physicalSettingsFor('pool', { ...conditions, swell: 'small', waves: 'barrel' }, water).significantHeight).toBeLessThan(barrel.significantHeight);
    // Every other spot ignores it.
    expect(physicalSettingsFor('canyon', { ...conditions, waves: 'barrel' }, water)).toEqual(physicalSettingsFor('canyon', conditions, water));
    const words = { units: 'metric' as const, scale: 'face' as const, surferHeight: 1.75 };
    expect(surfForecastText({ spot: 'pool', conditions: { ...conditions, waves: 'barrel' } }, words)).toContain('1.8');
    expect(surfForecastText({ spot: 'pool', conditions }, words)).toContain('1.5');
  });

  it('restores both sizes and the stored Practice aids without the new tube', () => {
    page('?without=newtube');
    for (const swell of ['practice', 'small', 'medium', 'big'] as const) {
      const conditions = { ...DEFAULT_CONDITIONS, swell, waves: 'peeling' as const };
      const config = surfZoneConfigFor(physicalSettingsFor('pool', conditions, water), 1, false);
      expect(config.tubeRun).toBeUndefined();
      expect(config.significantHeight).toBe(Math.SQRT2 * POOL_STRAIGHT_EDGE_HEIGHT[poolBarrelSize(swell)]);
      expect(surfForecastFor('pool', swell, 'peeling')).toEqual(surfForecastFor('pool', swell, 'barrel'));
      expect(ridesAsPractice('pool', swell, 'peeling')).toBe(swell === 'practice');
      expect(rideSwell('pool', conditions)).toBe(swell);
    }
  });

  it('only activates a prescribed pulse on a solo Peeling tube selection', () => {
    page('');
    for (const swell of ['practice', 'small', 'medium', 'big'] as const) {
      const conditions = { ...DEFAULT_CONDITIONS, swell, waves: 'peeling' as const };
      const config = surfZoneConfigFor(physicalSettingsFor('pool', conditions, water), 1, false);
      expect(config).toMatchObject({ spot: 'pool', peelingPool: true, poolWaves: 'barrel', startOut: 13, lipShade: 'slab' });
      expect(sweptBarrelOn(config)).toBe(false);
      expect(thrownLipOn(config)).toBe(false);
      expect(config.wave).toBeUndefined();
      expect(config.tubeRun).toBe('on');
      expect(ridesAsPractice('pool', swell, 'peeling')).toBe(false);
      expect(rideSwell('pool', conditions)).toBe('big');
      expect(rideSwell('pool', { swell, waves: 'training' })).toBe('practice');
      // One wave, 2 m, on the sea of the Barrel's Big, whatever swell is stored for the Canyon.
      expect(surfForecastFor('pool', swell, 'peeling')).toEqual({ typical: 2, sets: 2 });
      expect(config.significantHeight).toBeCloseTo(Math.SQRT2 * POOL_STRAIGHT_EDGE_HEIGHT.big, 12);
      expect(surfZoneConfigFor(physicalSettingsFor('canyon', conditions, water), 1, false).peelingPool).toBeUndefined();
    }
  });

  // The owner, 2026-12-02: the thrown lip experimental, set through the config alone.
  it("gives the Wave Pool's Thrown lip the Barrel's sea with the thrown lip and what it needs, and the Barrel nothing new", () => {
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const barrel = physicalSettingsFor('pool', { ...conditions, waves: 'barrel' }, water);
    const thrown = physicalSettingsFor('pool', { ...conditions, waves: 'thrown' }, water);
    expect(thrown).toEqual({ ...barrel, poolLip: 'thrown' });
    expect(barrel).not.toHaveProperty('poolLip');
    expect(surfForecastFor('pool', 'small', 'thrown')).toEqual(surfForecastFor('pool', 'small', 'barrel'));
    expect(surfForecastFor('pool', 'big', 'thrown')).toEqual(surfForecastFor('pool', 'big', 'barrel'));
    const barrelConfig = surfZoneConfigFor(barrel, 1, false);
    const thrownConfig = surfZoneConfigFor(thrown, 1, false);
    expect(barrelConfig.thrownLip).toBeUndefined();
    expect(thrownConfig).toEqual({ ...barrelConfig, ...THROWN_LIP_CHOICE });
    expect(thrownLipOn(thrownConfig)).toBe(true);
    expect(thrownLipOn(barrelConfig)).toBe(false);
    for (const swell of ['small', 'big'] as const) expect(thrownLipOn(surfZoneConfigFor(physicalSettingsFor('pool', { ...conditions, swell, waves: 'thrown' }, water), 1, false))).toBe(true);
    // The thrown lip is the `big` case's: drawn from another case, the switch alone builds nothing.
    expect(thrownLipOn({ ...barrelConfig, thrownLip: 'on' })).toBe(false);
  });

  // The look round 1 (docs/research/thrown-lip/look): `?thrownSheet=smooth`, off by default, only where the lip is thrown.
  it("reads the Thrown lip's smooth sheet from the URL alone, and gives it to the tube only where the lip is thrown", () => {
    expect(thrownSheetSwitch('?thrownSheet=smooth')).toEqual({ thrownSheet: 'smooth' });
    expect(thrownSheetSwitch('?thrownSheet=SMOOTH')).toEqual({ thrownSheet: 'smooth' });
    expect(thrownSheetSwitch('?thrownSheet=on')).toEqual({});
    expect(thrownSheetSwitch('')).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday', waves: 'thrown' } as const;
    const thrownConfig = surfZoneConfigFor(physicalSettingsFor('pool', conditions, water), 1, false);
    expect(thrownConfig.thrownSheet).toBeUndefined();
    expect(THROWN_LIP_CHOICE).not.toHaveProperty('thrownSheet');
    const face = { anchor: true } as unknown as NonNullable<Parameters<typeof tubeFaceWith>[0]>;
    expect(tubeFaceWith(face, thrownConfig)).toEqual({ ...face, thrown: true });
    expect(tubeFaceWith(face, { ...thrownConfig, thrownSheet: 'smooth' })).toEqual({ ...face, thrown: true, thrownSheet: 'smooth' });
    // Without the thrown lip the switch does nothing.
    const barrelConfig = surfZoneConfigFor(physicalSettingsFor('pool', { ...conditions, waves: 'barrel' }, water), 1, false);
    expect(tubeFaceWith(face, { ...barrelConfig, thrownSheet: 'smooth' })).toEqual(face);
  });

  it('shows the menu calm practice water', () => {
    expect(backdropSettings('canyon', water, 'midday')).toMatchObject({ spot: 'canyon', source: 'practice', windSpeed: 0 });
  });

  it('lights each time of day with its own photographed sky (G7)', () => {
    const skies = skyManifest.skies as unknown as SkyEntry[];
    for (const time of ['dawn', 'midday', 'sunset'] as const) {
      expect(nearestSky(skies, sunElevationFromSlider(TIMES[time].sunHeight)).timeOfDay, time).toBe(time);
    }
  });
});
