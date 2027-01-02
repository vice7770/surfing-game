import { t } from '../ui/strings';
import { describeSurf, type SurfWords } from '../ui/surfHeight';
import type { SpotName } from '../wave/Bathymetry';
import { PRACTICE_SURF, SWELL_SURF, forecastSurf, type SurfForecast } from '../wave/surfForecast';
import { DEFAULT_PHYSICAL_SETTINGS, REFRACTED_SPREADING, type PhysicalSettings } from './physicalSettings';
import { solverStage } from '../wave/solverStage';
import { POOL, POOL_STRAIGHT_EDGE_HEIGHT, POOL_BARREL_FACES, POOL_EDGE_HEIGHT, POOL_FACES, POOL_TUBE_FACE, regularSignificantHeight, type PoolBarrelSize, type PoolSize, type PoolWaves } from '../wave/poolSizes';

/**
 * The game's two places (the owner, 2026-12-26: "keep only the pool and canyon"; the Beach, the Point, the Reef and Padang
 * Padang left it that day), wherever it offers or shows one: the Surf screen (plan P8), an online room, the Logbook, the
 * Wave Lab and the sea behind the menu. The Wave Pool first, where the riding is learned.
 */
export const SURF_SPOTS: readonly SpotName[] = ['pool', 'canyon'];
/**
 * Where a new player paddles out: the Wave Pool (the movement-flow spec), whose
 * machine sends the same A-frame every ten seconds to practise on. Before it the
 * Canyon was the default: its old bed gathered the swell so its waves peeled (median
 * 58°) and caught best, while the Beach, Point and Reef mostly closed out (median
 * 12–15°, measured before their swells came in square). Since 2026-10-07 the Canyon
 * is a wave breaking along an oblique bar, drawn and felt peeling at 55°: spilling until
 * the reef bed (2026-10-22), whose steeper face plunges Big and the sets by the peak.
 */
export const DEFAULT_SPOT: SpotName = 'pool';

/**
 * The place an address or a saved choice names: one of the game's two; the Wave Pool for any other name, such as one of the
 * places that left the game; and `none` where nothing is named.
 */
export function spotNamed(name: unknown, none: SpotName = DEFAULT_SPOT): SpotName {
  if (name === null || name === undefined) return none;
  return SURF_SPOTS.find((spot) => spot === name) ?? DEFAULT_SPOT;
}

/**
 * The Wave Pool's size for a swell choice (the movement-flow spec): Small, Medium and Big are its 1.0, 1.25 and
 * 1.5 m faces; it has no practice groundswell, so Practice rides Medium.
 */
export function poolSize(swell: SwellSize): PoolSize {
  return swell === 'practice' ? 'medium' : swell;
}

/**
 * The Wave Pool's Barrel size for a swell choice (the pool-barrel decisions, 2026-10-31): Big is its 1.8 m face, every
 * other choice its 1.5 m, the smallest a crouched rider fits.
 */
export function poolBarrelSize(swell: SwellSize): PoolBarrelSize {
  return swell === 'big' ? 'big' : 'small';
}

/**
 * The Wave Pool's waves. Alone it runs the Peeling tube and nothing else (the owner, 2027-01-02: "remove training that is old waves. We want the tubes only").
 * Training is what online rooms and Surf School's recorded lessons still run on; the older tubes are left for the tools and the tests.
 */
export type PoolWavesChoice = PoolWaves | 'thrown' | 'peeling';

export const OFFERED_POOL_WAVES = ['peeling'] as const;

/** The menu offers one wave per mode, regardless of the previous choice. */
export function offeredPoolWaves(_waves?: PoolWavesChoice, online = false): PoolWavesChoice {
  return online ? 'training' : OFFERED_POOL_WAVES[0];
}

/** Both curling sheets are solo-only: an online room's sea can't be handed over with them. */
export function soloPoolWave(waves?: string): waves is 'thrown' | 'peeling' {
  return waves === 'thrown' || waves === 'peeling';
}

/** Whether a Waves choice uses the Barrel's floor and sizes. */
export function poolBarrelChoice(waves?: PoolWavesChoice): boolean {
  return waves === 'barrel' || soloPoolWave(waves);
}

/** The Wave Pool's face height, in metres: the Peeling tube has one, whatever swell is stored for the Canyon. */
export function poolFace(swell: SwellSize, waves?: PoolWavesChoice): number {
  if (waves === 'peeling') return POOL_TUBE_FACE;
  return poolBarrelChoice(waves) ? POOL_BARREL_FACES[poolBarrelSize(swell)] : POOL_FACES[poolSize(swell)];
}

/**
 * Training keeps its practice aids at every machine size. A tube never has them: its
 * page has no swell to choose, so the one stored for the Canyon says nothing of it.
 */
export function ridesAsPractice(spot: SpotName, swell: SwellSize, waves?: PoolWavesChoice): boolean {
  return spot === 'pool' ? !poolBarrelChoice(waves) : swell === 'practice';
}

/** The swell a ride's practice aids go by: Practice where it has them; a tube is ridden as Big, whose sea it has. */
export function rideSwell(spot: SpotName, { swell, waves }: Pick<SurfConditions, 'swell' | 'waves'>): SwellSize {
  return ridesAsPractice(spot, swell, waves) ? 'practice' : spot === 'pool' ? 'big' : swell;
}

export type SwellSize = 'practice' | 'small' | 'medium' | 'big';
export type TideLevel = 'low' | 'mid' | 'high';
export type WindKind = 'offshore' | 'calm' | 'onshore';
export type TimeOfDay = 'dawn' | 'midday' | 'sunset';

export interface SurfConditions {
  swell: SwellSize;
  tide: TideLevel;
  wind: WindKind;
  time: TimeOfDay;
  /**
   * Missing means Training, as in rooms and logbooks from before the Barrel mode.
   * Every other spot ignores this setting.
   */
  waves?: PoolWavesChoice;
}

export const DEFAULT_CONDITIONS: SurfConditions = { swell: 'practice', tide: 'mid', wind: 'calm', time: 'midday' };

/**
 * Buoy values for the swell sizes, on the Wave Lab's sliders (spread 0 is a clean
 * groundswell). Initial choices, tuned by riding each spot: only this table changes.
 * The spread is the buoy's; the tank's edge takes the swell refracted, square to the
 * beach and narrowed to REFRACTED_SPREADING, so crests stay parallel to the beach
 * through a session (they came from 10° at s = 14–17 until 2026-10-05).
 */
export const SWELLS: Record<'small' | 'medium' | 'big', SwellChoice> = {
  small: { significantHeight: 0.9, peakPeriod: 9, spread: 0.3, spreading: REFRACTED_SPREADING, directionDegrees: 0 },
  medium: { significantHeight: 1.4, peakPeriod: 11, spread: 0.3, spreading: REFRACTED_SPREADING, directionDegrees: 0 },
  big: { significantHeight: 2.4, peakPeriod: 14, spread: 0.2, spreading: REFRACTED_SPREADING, directionDegrees: 0 },
};

/** A swell choice: buoy values, and a direction for spots whose swell comes from one side. */
export interface SwellChoice {
  significantHeight: number;
  peakPeriod: number;
  spread: number;
  directionDegrees?: number;
  /** The cos-2s spreading exponent itself, for a spot whose swell arrives narrower than the spread slider reaches. */
  spreading?: number;
}

/** A spot's swell for a Surf screen choice: the shared buoy values (the Wave Pool's machine has its own, `physicalSettingsFor`). */
export function swellChoice(_spot: SpotName, swell: Exclude<SwellSize, 'practice'>): SwellChoice {
  return SWELLS[swell];
}

/**
 * The surf a swell size makes at a spot (the wave-sizes spec): the practice groundswell as measured, and a spot's own
 * swells as measured where its forecast can't follow them (SWELL_SURF: the Canyon), the others forecast.
 */
export function surfForecastFor(spot: SpotName, swell: SwellSize, waves?: PoolWavesChoice): SurfForecast {
  // The Wave Pool's faces are its sizes: every wave the same.
  if (spot === 'pool') return { typical: poolFace(swell, waves), sets: poolFace(swell, waves) };
  if (swell === 'practice') return { ...PRACTICE_SURF[spot] };
  const measured = SWELL_SURF[spot]?.[swell];
  if (measured) return { ...measured };
  const { significantHeight, peakPeriod } = swellChoice(spot, swell);
  return forecastSurf(spot, significantHeight, peakPeriod);
}

/** The Surf screen's line for a choice: "Surf: 1.8–2.3 m · head high". */
export function surfForecastText(choice: { spot: SpotName; conditions: SurfConditions }, words: SurfWords): string {
  return t('surf.forecast', { surf: describeSurf(surfForecastFor(choice.spot, choice.conditions.swell, choice.conditions.waves), words) });
}

/** Tide, m, on the Wave Lab's −1…1 m slider. */
export const TIDES: Record<TideLevel, number> = { low: -0.6, mid: 0, high: 0.6 };
/** Local wind, m/s, positive onshore. */
export const WINDS: Record<WindKind, number> = { offshore: -5, calm: 0, onshore: 6 };

/** A spot's tide for a level. */
export function tideFor(_spot: SpotName, level: TideLevel): number {
  return TIDES[level];
}

/** A spot's wind for a kind. */
export function windFor(_spot: SpotName, kind: WindKind): number {
  return WINDS[kind];
}
/**
 * The sun for each time of day: height 0–1 and direction, degrees, as on the
 * Wave Lab's sliders. Heights match the photographed skies' measured suns
 * (G7: 2.1°, 47.9° and 6.1° over the slider's 0–60°), so each time snaps to its
 * own photo. Low suns stand to the side of the seaward cameras: looking into a
 * photographed sunset's haze washes the frame out.
 */
export const TIMES: Record<TimeOfDay, { sunHeight: number; sunDirection: number }> = {
  dawn: { sunHeight: 0.035, sunDirection: -110 },
  midday: { sunHeight: 0.8, sunDirection: -15 },
  sunset: { sunHeight: 0.1, sunDirection: 110 },
};

type WaterTier = { stage: 1 | 2; compute: 'auto' | 'cpu' };

export function physicalSettingsFor(spot: SpotName, conditions: SurfConditions, water: WaterTier): PhysicalSettings {
  // The Wave Pool's machine: one regular wave of the size's height, square to the tank, in still air at a fixed level; onto
  // the Barrel floor at its own sizes when the choice says so.
  if (spot === 'pool') {
    const barrel = poolBarrelChoice(conditions.waves);
    // The Barrel's default floor, its straight reef (`?poolBarrel=aframe`'s A-frame takes its own heights: PhysicalMode).
    // The Peeling tube is one wave, so its sea is one too: Big's.
    const height = barrel ? POOL_STRAIGHT_EDGE_HEIGHT[conditions.waves === 'peeling' ? 'big' : poolBarrelSize(conditions.swell)] : POOL_EDGE_HEIGHT[poolSize(conditions.swell)];
    return {
      ...DEFAULT_PHYSICAL_SETTINGS, spot, ...raisedWater(spot, water), source: 'buoy',
      significantHeight: regularSignificantHeight(height), peakPeriod: POOL.period,
      directionDegrees: 0, spread: 0, tide: 0, windSpeed: 0, ...(barrel ? { poolWaves: 'barrel' as const } : {}),
      // Only solo variants select an alternative to the default Barrel model.
      ...(soloPoolWave(conditions.waves) ? { poolLip: conditions.waves } : {}),
    };
  }
  const swell = conditions.swell === 'practice' ? undefined : swellChoice(spot, conditions.swell);
  return {
    ...DEFAULT_PHYSICAL_SETTINGS,
    spot,
    ...raisedWater(spot, water),
    source: swell ? 'buoy' : 'practice',
    ...(swell ? { significantHeight: swell.significantHeight, peakPeriod: swell.peakPeriod, spread: swell.spread } : {}),
    ...(swell?.directionDegrees !== undefined ? { directionDegrees: swell.directionDegrees } : {}),
    ...(swell?.spreading !== undefined ? { spreading: swell.spreading } : {}),
    tide: tideFor(spot, conditions.tide),
    windSpeed: windFor(spot, conditions.wind),
  };
}

/**
 * The water tier for a spot: a spot that needs stage 2 raises the tier's stage, and then
 * asks for the GPU (the Fast tier steps stage 1 on the CPU only because stage 1 has none).
 */
function raisedWater(spot: SpotName, water: WaterTier): WaterTier {
  const stage = solverStage(spot, water.stage);
  return { stage, compute: stage !== water.stage ? 'auto' : water.compute };
}

/** The menu's waves: the practice groundswell at mid tide in calm air, in the light of `time`. */
export function backdropSettings(spot: SpotName, water: WaterTier, time: TimeOfDay): PhysicalSettings {
  return physicalSettingsFor(spot, { swell: 'practice', tide: 'mid', wind: 'calm', time }, water);
}
