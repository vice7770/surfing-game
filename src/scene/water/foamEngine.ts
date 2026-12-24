import { devParam } from '../../devTools';
import { FOAM_STARTS, type FoamStart } from '../../wave/foamEngine/foamStart';

/**
 * The Canyon foam engine (docs/superpowers/handoffs/2026-12-21-canyon-foam-engine.md), `?foamEngine=on`, off by default:
 * the spilling waves' whitewater followed stretch by stretch from the power the breaking takes out of the wave
 * (`src/wave/foamEngine`), and single pieces of foam worked out live from it on the graphics card (`FoamLive`). It reads the
 * sea and changes nothing in it.
 *
 * It travels in the sea's config (`SurfZoneConfig.foamEngine`), as `?foamBody` does, so the worker reads it. Only a
 * Canyon with its spilling lip has anything to follow; online rooms pin it absent (`src/main.ts`).
 */
export function foamEngineSwitch(search?: string): boolean {
  return devParam('foamEngine', search)?.trim().toLowerCase() === 'on';
}

/** `?foamSlope=0.15`: another slope for the fronts to carry their foam on than the laws' own (`FOAM_LAWS.slope`), for pictures side by side. */
export function foamSlopeSwitch(search?: string): number | undefined {
  const said = Number(devParam('foamSlope', search) ?? Number.NaN);
  return said >= 0.05 && said <= 0.6 ? said : undefined;
}

/** `?foamClears=on`: the live foam's pictures are emptied before they are drawn over (`FoamPile.clears`), to time it against today's. */
export function foamClearsSwitch(search?: string): boolean {
  return devParam('foamClears', search)?.trim().toLowerCase() === 'on';
}

/** `?foamStart=landing|steep|crest`: when the foam starts, for trying one against another; anything else is the engine's own (`FOAM_START`). */
export function foamStartSwitch(search?: string): FoamStart | undefined {
  const said = devParam('foamStart', search)?.trim().toLowerCase();
  return FOAM_STARTS.find((start) => start === said);
}

/** The switches as a sea's config spreads them (`SurfZoneConfig.foamEngine`, `foamStart`): absent when off. */
export function foamEngineConfig(search?: string): { foamEngine?: 'on'; foamStart?: FoamStart } {
  if (!foamEngineSwitch(search)) return {};
  const foamStart = foamStartSwitch(search);
  return { foamEngine: 'on', ...(foamStart ? { foamStart } : {}) };
}
