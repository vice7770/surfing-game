import { devParam } from '../devTools';
import type { SpotName } from '../wave/Bathymetry';
import { POOL, POOL_EDGE_HEIGHT, regularSignificantHeight, type PoolWaves } from '../wave/poolSizes';
import { stormSwell, type StormSwell } from '../wave/StormSwell';

/*
 * What a sea is asked for: its settings, and the swell they stand for. Of `PhysicalMode.ts`, which builds and draws that sea, but without
 * three.js, so that the menus can offer the choices before the game has come (docs/app-shell).
 */

/** Wave Lab inputs for the view-only physical surf zone (buoy values or a storm, plan Q2, Q22 and Q31). */
export interface PhysicalSettings {
  spot: SpotName;
  /** Solver stage: 2 Boussinesq (dispersive, breaking by eddy viscosity), 1 shallow water (cheaper; waves break early as bores). */
  stage: 1 | 2;
  /** Stage 2 water on the GPU when WebGPU allows ('auto'), or always on the CPU. */
  compute: 'auto' | 'cpu';
  /** Buoy values taken directly, derived from a storm, or the practice groundswell. */
  source: 'buoy' | 'storm' | 'practice';
  significantHeight: number;
  peakPeriod: number;
  directionDegrees: number;
  /** 0 = narrow groundswell … 1 = broad windswell. */
  spread: number;
  /** The cos-2s spreading exponent itself, when a spot's own swell sets it (a refracted groundswell); otherwise `spread` gives it. */
  spreading?: number;
  /**
   * The Wave Lab's sea: its buoy and storm swells arrive as the game's own do, refracted at the tank's edge and square
   * to the beach, and no higher than the spot's Big (swellFor). Unset everywhere else.
   */
  lab?: boolean;
  tide: number;
  /** Local wind, m/s: positive onshore, negative offshore. */
  windSpeed: number;
  /** The Wave Pool's floor and sizes when its Barrel waves are chosen (`SurfZoneConfig.poolWaves`); unset is its Training. */
  poolWaves?: PoolWaves;
  /**
   * Solo variants on the Barrel floor. Thrown lip follows the recorded face.
   * Peeling tube uses an independent machine pulse and its own falling sheet.
   */
  poolLip?: 'thrown' | 'peeling';
  /** Storm mode: wind over the fetch, m/s. */
  stormWindSpeed: number;
  stormFetchKm: number;
  stormDurationHours: number;
  stormDistanceKm: number;
}

/** The swell the tank is built from. */
export interface SwellInput {
  significantHeight: number;
  peakPeriod: number;
  spreading: number;
  bandwidth?: number;
  /** Set when the swell fixes its own direction (practice). */
  directionDegrees?: number;
  /** The storm it came from, in storm mode. */
  storm?: StormSwell;
}

/**
 * Directional spreading of a swell refracted into a surf zone's 5–10 m edge, the cos-2s exponent s: refraction
 * turns every direction toward the depth contours, narrowing a groundswell past s = 100 by h/L0 ≈ 0.025 (Goda,
 * Takayama & Suzuki 1978, eq. 17 and fig. 5; docs/research/water-physics/breaking.md). The tank's edge is that
 * shallow, so its swell arrives this narrow and square to the beach. At the buoy's s = 14–17 (the spread slider's
 * 0.2–0.3) from 10–20°, crests after the session's opening set ran across the beach
 * (docs/research/crest-angle-2026-10-05.md). Provisional.
 */
export const REFRACTED_SPREADING = 150;

/**
 * Practice mode (plan P4f): a narrow-band, narrow-spread groundswell that keeps
 * catchable faces coming. Only the incoming water changes; the solver and every
 * force law are the natural mode's.
 * Its height gives the Canyon chest-to-head-high faces (1–1.5 m; the riding-the-wave
 * spec's reference wave): at Hs 2 m the faces were 2.2–2.8 m and riders reached
 * 11–12 m/s off the bottom (docs/research/reference-wave.md). Refracted, it arrives
 * square to the beach (REFRACTED_SPREADING); it came from 10° at s = 40 until 2026-10-05.
 */
export const PRACTICE_SWELL: Readonly<SwellInput> = {
  significantHeight: 1.4, peakPeriod: 12, spreading: REFRACTED_SPREADING, bandwidth: 0.08, directionDegrees: 0,
};

/** The Wave Pool's practice: its machine's Medium wave (the movement-flow spec), one regular component square to the tank. */
export const POOL_PRACTICE_SWELL: Readonly<SwellInput> = {
  significantHeight: regularSignificantHeight(POOL_EDGE_HEIGHT.medium), peakPeriod: POOL.period, spreading: 1000, directionDegrees: 0,
};

/** A spot's practice groundswell: the Wave Pool's own, or the shared one. */
export function practiceSwell(spot: SpotName): Readonly<SwellInput> {
  return spot === 'pool' ? POOL_PRACTICE_SWELL : PRACTICE_SWELL;
}

/** The GPU tier's sea (plan P6): more components, so sets repeat less often. */
export const GPU_TIER_COMPONENTS = 64;

/** Whether this page can step the water on the GPU: a WebGPU adapter answers. */
export async function webGpuAvailable(): Promise<boolean> {
  try {
    return Boolean(await globalThis.navigator?.gpu?.requestAdapter());
  } catch {
    return false;
  }
}

/** Largest swell the tank carries, matching the buoy sliders; the tank deepens with the swell (the wave-sizes spec). */
export const TANK_SWELL_LIMITS = { height: { min: 0.3, max: 4 }, period: { min: 6, max: 18 } };

/** The Canyon keeps its tank and sea as they were (the wave-sizes spec), and so its 3 m cap. */
export function swellHeightLimit(spot: SpotName): number {
  return spot === 'canyon' ? 3 : TANK_SWELL_LIMITS.height.max;
}

/**
 * Each spot's Big, Hs: SurfConditions' swellChoice(spot, 'big'), and the Wave Pool machine's Big wave. Written out
 * here because SurfConditions imports this module; a test keeps them equal.
 */
const BIG_HEIGHTS: Record<SpotName, number> = {
  pool: regularSignificantHeight(POOL_EDGE_HEIGHT.big), canyon: 2.4,
};

/**
 * The Wave Lab's largest swell at a spot: its Big, so the lab never offers a sea the game's own swells don't reach.
 * Above them the 2026-10-21 playtest saw the Canyon break in four or five rows at Hs 3 m.
 */
export function labHeightLimit(spot: SpotName): number {
  return Math.min(swellHeightLimit(spot), BIG_HEIGHTS[spot]);
}

function clamp(value: number, range: { min: number; max: number }): number {
  return Math.min(range.max, Math.max(range.min, value));
}

export const DEFAULT_PHYSICAL_SETTINGS: PhysicalSettings = {
  spot: 'canyon', stage: 2, compute: 'auto', source: 'buoy', significantHeight: 1.4, peakPeriod: 10, directionDegrees: 10, spread: 0.4, tide: 0, windSpeed: 0,
  stormWindSpeed: 18, stormFetchKm: 600, stormDurationHours: 36, stormDistanceKm: 3000,
};

/** Spread slider to the cos-2s exponent: s = 24 (groundswell) falling geometrically to 4 (windswell). */
export function spreadingFor(spread: number): number {
  const t = Math.min(1, Math.max(0, spread));
  return 24 * Math.pow(4 / 24, t);
}

/**
 * The broadest spread a Wave Lab swell reaches the tank's edge with, the cos-2s exponent s: Goda's s_max for swell
 * with a long decay distance, the water-physics advisor's floor for swell at a tank edge.
 */
export const LAB_SPREADING_FLOOR = 75;

/**
 * The Wave Lab's spread slider as the tank's edge takes it: s = 150 (REFRACTED_SPREADING, the game's own swells') for a
 * groundswell, halving to 75 for a windswell (about 106 at Mixed). The tank's 160 m window has open, unfed sides, so a
 * broader sea drains out of them and sheds wake wedges: at the buoy's s = 8 from 10° the Canyon's crests crossed in V's
 * (a bend of 13–18° between a crest's halves, 2–5° at s = 150 from 0°; the 2026-10-21 playtest).
 */
export function labSpreadingFor(spread: number): number {
  const t = Math.min(1, Math.max(0, spread));
  return REFRACTED_SPREADING * Math.pow(LAB_SPREADING_FLOOR / REFRACTED_SPREADING, t);
}

/** `?labRawSea=1` (dev tools only): the Wave Lab's buoy and storm swells with their raw spread and direction, as before 2026-10-21. */
export function labRawSea(search?: string): boolean {
  return devParam('labRawSea', search) === '1';
}

/**
 * Buoy values as set, the practice groundswell, or the swell a storm delivers to the spot, kept within TANK_SWELL_LIMITS.
 * The Wave Lab's arrive as the game's own swells do, whatever the sliders say (waves form straight to the beach, from
 * one side at most): refracted at the tank's edge (labSpreadingFor, a storm's no broader than LAB_SPREADING_FLOOR),
 * square to the beach, and no higher than the spot's Big. `rawSea` (labRawSea) keeps the lab's raw spread and direction.
 */
export function swellFor(settings: PhysicalSettings, rawSea = labRawSea()): SwellInput {
  if (settings.source === 'practice') return { ...practiceSwell(settings.spot) };
  const lab = settings.lab === true;
  const straight = lab && !rawSea;
  const heightLimit = lab ? labHeightLimit(settings.spot) : swellHeightLimit(settings.spot);
  const square = straight ? { directionDegrees: 0 } : {};
  if (settings.source !== 'storm') {
    return {
      significantHeight: Math.min(settings.significantHeight, heightLimit), peakPeriod: settings.peakPeriod,
      spreading: settings.spreading ?? (straight ? labSpreadingFor(settings.spread) : spreadingFor(settings.spread)),
      ...square,
    };
  }
  const storm = stormSwell({
    windSpeed: settings.stormWindSpeed,
    fetchKm: settings.stormFetchKm,
    durationHours: settings.stormDurationHours,
    distanceKm: settings.stormDistanceKm,
  });
  return {
    significantHeight: clamp(storm.significantHeight, { min: TANK_SWELL_LIMITS.height.min, max: heightLimit }),
    peakPeriod: clamp(storm.peakPeriod, TANK_SWELL_LIMITS.period),
    spreading: straight ? Math.max(storm.spreading, LAB_SPREADING_FLOOR) : storm.spreading,
    bandwidth: storm.bandwidth,
    ...square,
    storm,
  };
}
