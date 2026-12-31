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
 * `?foamPile=two`: the pieces are counted into the pile in one step of the foam and smoothed and pushed in the next. Off by default.
 * Only the live foam reads it, so an online room, whose engine is pinned absent (`src/main.ts`), never has it.
 */
export function foamPileSwitch(search?: string): boolean {
  return devParam('foamPile', search)?.trim().toLowerCase() === 'two';
}

/** The order in which a picture's pieces are drawn; the picture itself is the same in any. */
export interface FoamOrder {
  /** `?foamFirst=on`: before the solid water, so that no water is worked out under the foam (`FoamLive.drawFirst`). */
  readonly first: boolean;
  /** `?foamNear=on`: the nearest piece first, so that hardly any foam is worked out under foam (`foamNear.ts`). */
  readonly near: boolean;
}

/** Both off by default. Only the live foam reads them, so an online room, whose engine is pinned absent (`src/main.ts`), never has them. */
export function foamOrderSwitches(search?: string): FoamOrder {
  const on = (key: string) => devParam(key, search)?.trim().toLowerCase() === 'on';
  return { first: on('foamFirst'), near: on('foamNear') };
}

/** `?foamStart=landing|steep|crest`: when the foam starts, for trying one against another; anything else is the engine's own (`FOAM_START`). */
export function foamStartSwitch(search?: string): FoamStart | undefined {
  const said = devParam('foamStart', search)?.trim().toLowerCase();
  return FOAM_STARTS.find((start) => start === said);
}

/**
 * `?foamWake=lies`: the white behind a front stays on the water where its crest left it, and opens there by its own clock (`foamLies.ts`).
 * Without it, it is laid straight back from the crest anew for each picture. Off by default.
 */
export function foamWakeSwitch(search?: string): 'lies' | undefined {
  return devParam('foamWake', search)?.trim().toLowerCase() === 'lies' ? 'lies' : undefined;
}

/**
 * `?foamGlow=own`: the water under the foam is no brighter than the sea's own where a node's foam has only begun, either (`FoamUnder.glow`).
 * Without it the light under the edge of the white stands up for one picture here and there. Off by default.
 */
export function foamGlowSwitch(search?: string): 'own' | undefined {
  return devParam('foamGlow', search)?.trim().toLowerCase() === 'own' ? 'own' : undefined;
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

/** The switches as a sea's config spreads them (`SurfZoneConfig.foamEngine`, `foamStart`, `foamWake`, `foamGlow`): absent when off, or when the row says off. */
export function foamEngineConfig(search?: string): { foamEngine?: 'on'; foamStart?: FoamStart; foamWake?: 'lies'; foamGlow?: 'own' } {
  if (!wanted || !foamEngineSwitch(search)) return {};
  const foamStart = foamStartSwitch(search), foamWake = foamWakeSwitch(search), foamGlow = foamGlowSwitch(search);
  return { foamEngine: 'on', ...(foamStart ? { foamStart } : {}), ...(foamWake ? { foamWake } : {}), ...(foamGlow ? { foamGlow } : {}) };
}
