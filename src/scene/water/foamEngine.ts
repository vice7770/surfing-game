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

/**
 * `?foamGrain=1.3`: the live foam's smallest pieces are so many times larger where their size goes by the distance from the eye, from 9 m on (from
 * nearer with more: 9 m over the number), and so fewer; the same foam in all, and near the eye today's. 1 to 2; anything else is today's.
 */
export function foamGrainSwitch(search?: string): number {
  const said = Number(devParam('foamGrain', search) ?? Number.NaN);
  return said >= 1 && said <= 2 ? said : 1;
}

/** `?foamStart=landing|steep|crest`: when the foam starts, for trying one against another; anything else is the engine's own (`FOAM_START`). */
export function foamStartSwitch(search?: string): FoamStart | undefined {
  const said = devParam('foamStart', search)?.trim().toLowerCase();
  return FOAM_STARTS.find((start) => start === said);
}

/** What the player's row "New foam" says, on Rich water. */
let wanted = true;

/**
 * The player's row, from the next sea on; nothing without the switch. Not at once: with the engine the sea draws its own white
 * later too (`SpillingFront.holdsNext`), and the foam already on the water remembers which way it was made.
 */
export function setFoamEngineWanted(on: boolean): void {
  wanted = on;
}

/**
 * The address asks for the engine and the player's row says off: what belongs to the engine's foam (the shorter push of
 * `?rollerToe=stage`) is then left out of the next sea with it, so no push comes without its picture.
 */
export function foamEngineTurnedOff(search?: string): boolean {
  return !wanted && foamEngineSwitch(search);
}

/** The switches as a sea's config spreads them (`SurfZoneConfig.foamEngine`, `foamStart`): absent when off, or when the row says off. */
export function foamEngineConfig(search?: string): { foamEngine?: 'on'; foamStart?: FoamStart } {
  if (!wanted || !foamEngineSwitch(search)) return {};
  const foamStart = foamStartSwitch(search);
  return { foamEngine: 'on', ...(foamStart ? { foamStart } : {}) };
}
