import { t } from '../ui/strings';
import { describeSurf, type SurfWords } from '../ui/surfHeight';
import type { SpotName } from '../wave/Bathymetry';
import { PRACTICE_SURF, SWELL_SURF, forecastSurf, type SurfForecast } from '../wave/surfForecast';
import { DEFAULT_PHYSICAL_SETTINGS, PADANG_SPREADING, REFRACTED_SPREADING, type PhysicalSettings } from './PhysicalMode';
import { solverStage } from '../wave/SurfZoneSimulation';
import { POOL, POOL_STRAIGHT_EDGE_HEIGHT, POOL_BARREL_FACES, POOL_EDGE_HEIGHT, POOL_FACES, regularSignificantHeight, type PoolBarrelSize, type PoolSize, type PoolWaves } from '../wave/pool';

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
 * The Wave Pool's waves. The game offers only `OFFERED_POOL_WAVES`: Training and the Peeling tube, which is the pool's one tube
 * (the owner, 2026-12-23: "remove the other tubes actually from usage they should not be in game"). The older Barrel and the
 * Thrown lip are left for the tools and the tests. All three share the straight floor and the face sizes.
 */
export type PoolWavesChoice = PoolWaves | 'thrown' | 'peeling';

/** The Waves row on the Surf screen, in its order. */
export const OFFERED_POOL_WAVES: readonly PoolWavesChoice[] = ['training', 'peeling'];

/** What the game runs for a choice of the pool's waves: the Peeling tube for every tube, and Training in an online room, which has none. */
export function offeredPoolWaves(waves?: PoolWavesChoice, online = false): PoolWavesChoice {
  return poolBarrelChoice(waves) && !online ? 'peeling' : 'training';
}

/** Both curling sheets are solo-only: an online room's sea can't be handed over with them. */
export function soloPoolWave(waves?: string): waves is 'thrown' | 'peeling' {
  return waves === 'thrown' || waves === 'peeling';
}

/** Whether a Waves choice uses the Barrel's floor and sizes. */
export function poolBarrelChoice(waves?: PoolWavesChoice): boolean {
  return waves === 'barrel' || soloPoolWave(waves);
}

/** The Wave Pool's face height, in metres. */
export function poolFace(swell: SwellSize, waves?: PoolWavesChoice): number {
  return poolBarrelChoice(waves) ? POOL_BARREL_FACES[poolBarrelSize(swell)] : POOL_FACES[poolSize(swell)];
}

/**
 * Training keeps its practice aids at every machine size. A surf session on a
 * tube follows the same HUD and pocket reflex settings as the ocean.
 */
export function ridesAsPractice(spot: SpotName, swell: SwellSize, waves?: PoolWavesChoice): boolean {
  return swell === 'practice' || (spot === 'pool' && !poolBarrelChoice(waves));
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

/**
 * The Reef's own swells (the Teahupo'o Reef spec, decision 4): long-period groundswells
 * (Teahupo'o's are 2–5 m at 14–20 s, Shand 2024), for faces of 2–3 / 3–4 / 5–6 m. Refracted
 * as the shared swells, square to the beach: the ledge's angle carries the obliquity (they
 * came from the peak's side, 20°, until 2026-10-05). Provisional until the size report calibrates them.
 */
export const REEF_SWELLS: Record<'small' | 'medium' | 'big', SwellChoice> = {
  small: { significantHeight: 1.3, peakPeriod: 15, spread: 0.2, spreading: REFRACTED_SPREADING, directionDegrees: 0 },
  medium: { significantHeight: 1.9, peakPeriod: 16, spread: 0.2, spreading: REFRACTED_SPREADING, directionDegrees: 0 },
  big: { significantHeight: 3, peakPeriod: 17, spread: 0.15, spreading: REFRACTED_SPREADING, directionDegrees: 0 },
};

/**
 * Padang Padang's own swells (the Padang Padang spec, decision 4): long-period SSW–SW groundswells (periods
 * often over 16 s) for faces of 2.5–3.5 / 3.5–4.5 / 4.5–6 m. They arrive square to the tank, already wrapped by
 * the Bukit's terrace; the reef's angle carries the obliquity, so nothing drifts in through the tank's sides (the
 * advisor's ruling, 2026-09-29). Heights calibrated to the faces at the take-off by the size report (Task 8; round 1:
 * Small 1.6 → 1.4 m, Big 3 → 3.8 m, Big then 4.6–4.8 m; round 2: Small → 1.2 m). The faces grow only as about
 * Hs^0.2–0.4 here, since only a small swell's biggest waves break at the take-off; provisional.
 */
export const PADANG_SWELLS: Record<'small' | 'medium' | 'big', SwellChoice> = {
  small: { significantHeight: 1.2, peakPeriod: 16, spread: 0, spreading: PADANG_SPREADING, directionDegrees: 0 },
  medium: { significantHeight: 2.2, peakPeriod: 17, spread: 0, spreading: PADANG_SPREADING, directionDegrees: 0 },
  big: { significantHeight: 3.8, peakPeriod: 18, spread: 0, spreading: PADANG_SPREADING, directionDegrees: 0 },
};

/** Spots with swells of their own; the rest take the shared buoy values. */
const SPOT_SWELLS: Partial<Record<SpotName, Record<'small' | 'medium' | 'big', SwellChoice>>> = { reef: REEF_SWELLS, padang: PADANG_SWELLS };

/** A spot's swell for a Surf screen choice: its own, or the shared buoy values. */
export function swellChoice(spot: SpotName, swell: Exclude<SwellSize, 'practice'>): SwellChoice {
  return SPOT_SWELLS[spot]?.[swell] ?? SWELLS[swell];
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

/**
 * Padang Padang's tides, m (the Padang Padang spec, decision 5): Bali's spring range is about ±1.2 m (the Benoa
 * gauge's highest ranges, 2.3–2.46 m). Low is a normal low, where the best barrels are. Provisional (the advisor's ruling).
 */
export const PADANG_TIDES: Record<TideLevel, number> = { low: -0.8, mid: 0, high: 0.9 };

/** A spot's tide for a level: Padang Padang's own, or the shared ones. */
export function tideFor(spot: SpotName, level: TideLevel): number {
  return (spot === 'padang' ? PADANG_TIDES : TIDES)[level];
}

/**
 * Padang Padang's winds, m/s, positive onshore (decision 6): the dry season's SSE–SE trade by day, about 4.6 m/s at
 * Ngurah Rai (Windfinder) and nearly straight offshore on the Bukit's west coast; the wet season's westerlies, about
 * 2.5–3 m/s (MERRA-2), onshore. Provisional: docs/research/padang-padang-sources.md.
 */
export const PADANG_WINDS: Record<WindKind, number> = { offshore: -5, calm: 0, onshore: 3 };

/** A spot's wind for a kind: Padang Padang's own, or the shared ones. */
export function windFor(spot: SpotName, kind: WindKind): number {
  return (spot === 'padang' ? PADANG_WINDS : WINDS)[kind];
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
/** The light behind the main menu. */
export const BACKDROP_TIME: TimeOfDay = 'sunset';

type WaterTier = { stage: 1 | 2; compute: 'auto' | 'cpu' };

export function physicalSettingsFor(spot: SpotName, conditions: SurfConditions, water: WaterTier): PhysicalSettings {
  // The Wave Pool's machine: one regular wave of the size's height, square to the tank, in still air at a fixed level; onto
  // the Barrel floor at its own sizes when the choice says so.
  if (spot === 'pool') {
    const barrel = poolBarrelChoice(conditions.waves);
    // The Barrel's default floor, its straight reef (`?poolBarrel=aframe`'s A-frame takes its own heights: PhysicalMode).
    const height = barrel ? POOL_STRAIGHT_EDGE_HEIGHT[poolBarrelSize(conditions.swell)] : POOL_EDGE_HEIGHT[poolSize(conditions.swell)];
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

/** The menu's waves: the practice groundswell at mid tide in calm air. */
export function backdropSettings(spot: SpotName, water: WaterTier): PhysicalSettings {
  return physicalSettingsFor(spot, { swell: 'practice', tide: 'mid', wind: 'calm', time: BACKDROP_TIME }, water);
}

/** A spot for the menu's waves, never the one it showed last: with two of them, the other one. */
export function nextBackdropSpot(previous: SpotName | undefined, random: () => number = Math.random): SpotName {
  const choices = SURF_SPOTS.filter((spot) => spot !== previous);
  return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))];
}
