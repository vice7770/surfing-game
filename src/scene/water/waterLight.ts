import { devParam } from '../../devTools';
import { poolRefOn } from '../../wave/pool';
import { GLOW } from '../glowMath';
import { RICH_WATER } from './richWaterGlsl';
import type { WaterLook } from './waterLook';

/**
 * The "water light" (ruling 25e, 2026-11-12, `docs/research/pool-look-reference-2026-11-11/ruling-25.md` and
 * `foam-light/README.md`): the Rich water's body gain 4 → 1 and the display exposure 1.05 → 1.6, as one change.
 *
 * Why: over the pool's pale floor the body reflectance is (0.18, 0.55, 0.66); × 4 the water's albedo is above 1, so
 * it sends back more light than falls on it and out-shines its own foam. Gain 1 is the reflectance just under the
 * surface. The exposure then lifts the whole frame, as a camera exposing for the darker water, so the foam reaches
 * white. The sky photo is not tone mapped and does not change.
 *
 * Reach: on in the 2 m pool (`?poolSize=ref`, `poolRefOn`) with no parameter of its own; `?waterLight=on` turns it on
 * at any other spot (`?waterLight=half`: half-way, `WATER_LIGHT_HALF`), `?waterLight=off` off in the pool (A/Bs). Every other sea draws exactly as before. Online rooms
 * pin the switch absent (and `poolSize` too), so a room draws the default. Drawing only: nothing the solver, the rider
 * or the foam field reads changes.
 *
 * Rich only (the advisor, step 17 review): in the Classic look (the Low preset's) neither the gain nor the exposure
 * changes, so Classic draws exactly as before. Under the glow (AgX grade, its own exposure) the grade's exposure is
 * scaled by the same ratio, 1.6 / 1.05, so the water at gain 1 is not left dark there (`WaterLightState`).
 */
export const WATER_LIGHT = { bodyGain: 1, exposure: 1.6 } as const;

/**
 * `?waterLight=half` (round G10, his pick from sheets 8 and 10, 2026-12-11): half-way between today and the water light,
 * gain 2 and exposure 1.3 (about the geometric mean of 1.05 and 1.6). The same path as `on`: Rich alone, the grade's
 * exposure scaled by the same ratio, 1.3 / 1.05. Off by default; online rooms pin it absent.
 */
export const WATER_LIGHT_HALF = { bodyGain: 2, exposure: 1.3 } as const;

// Midway between ordinary water and the 2 m reference pool, as in the
// approved Peeling tube replay. Only the solo peeling wave uses this pair.
export const PEELING_LIGHT = { bodyGain: 2, exposure: 1.3 } as const;

/** The display exposure without the water light (`src/main.ts`, NeutralToneMapping). */
export const DISPLAY_EXPOSURE = 1.05;

export type WaterLightSwitch = 'on' | 'off' | 'half';

/** How much of the water light a sea wants: none, all of it (`WATER_LIGHT`) or half-way (`WATER_LIGHT_HALF`). */
export type WaterLightLevel = 'off' | 'on' | 'half';

/** The `?waterLight=on|off|half` dev switch (`SurfZoneConfig.waterLight`); anything else: absent (the spot's default). */
export function waterLightSwitch(search?: string): { waterLight?: WaterLightSwitch } {
  const value = devParam('waterLight', search)?.trim().toLowerCase();
  return value === 'on' || value === 'off' || value === 'half' ? { waterLight: value } : {};
}

/** How much water light a sea draws with: the switch if given, else on in the 2 m pool alone. */
export function waterLightLevel(config: (Parameters<typeof poolRefOn>[0] & { waterLight?: WaterLightSwitch }) | undefined): WaterLightLevel {
  if (!config) return 'off';
  if (config.waterLight !== undefined) return config.waterLight;
  return poolRefOn(config) ? 'on' : 'off';
}

/** Whether a sea draws with the water light, full or half-way (`waterLightLevel`). */
export function waterLightOn(config: (Parameters<typeof poolRefOn>[0] & { waterLight?: WaterLightSwitch }) | undefined): boolean {
  return waterLightLevel(config) !== 'off';
}

/**
 * The Rich body gain as one shared uniform: the lip and spray sheets bind this object itself, so one write reaches
 * every sheet already drawn. The sea and the far field copy it into their own (shared with Classic) on a look change
 * and on `refreshBodyGain`.
 */
export const richBodyGain: { value: number } = { value: RICH_WATER.bodyGain };

/** What the frame draws with: the Rich body gain, the canvas's exposure and the glow's (AgX) exposure. */
export interface WaterLightState {
  /** The light in effect: wanted by the sea's config and the Rich look drawn. */
  on: boolean;
  gain: number;
  exposure: number;
  glowExposure: number;
}

/**
 * The light in effect for a sea that wants it (`waterLightLevel`; `true` is 'on'; the solo Peeling tube's own, 'peeling')
 * and the look drawn: Rich alone.
 */
export function waterLightState(wanted: boolean | WaterLightLevel | 'peeling', look: WaterLook | undefined): WaterLightState {
  const level = wanted === true ? 'on' : wanted === false ? 'off' : wanted;
  const light = level === 'peeling' ? PEELING_LIGHT : level === 'half' ? WATER_LIGHT_HALF : WATER_LIGHT;
  const on = level !== 'off' && look === 'rich';
  return {
    on,
    gain: on ? light.bodyGain : RICH_WATER.bodyGain,
    exposure: on ? light.exposure : DISPLAY_EXPOSURE,
    glowExposure: on ? GLOW.exposure * (light.exposure / DISPLAY_EXPOSURE) : GLOW.exposure,
  };
}

/** Set the water light's gain, `gain` while on (`WATER_LIGHT`'s by default; the caller sets the exposure: `waterLightExposure`). */
export function setWaterLight(on: boolean, gain: number = WATER_LIGHT.bodyGain): void {
  richBodyGain.value = on ? gain : RICH_WATER.bodyGain;
}

/** The display exposure with the water light on or off. */
export function waterLightExposure(on: boolean): number {
  return on ? WATER_LIGHT.exposure : DISPLAY_EXPOSURE;
}
