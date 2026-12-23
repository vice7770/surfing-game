import { devParam } from '../../devTools';
import { FOAM_STARTS, type FoamStart } from '../../wave/foamEngine/foamStart';

/**
 * The Canyon foam engine (docs/superpowers/handoffs/2026-12-21-canyon-foam-engine.md), `?foamEngine=on`, off by default:
 * the spilling waves' whitewater followed stretch by stretch from the power the breaking takes out of the wave
 * (`src/wave/foamEngine`), and single pieces of foam moved by it on the graphics card (`FoamLive`). `?foamEngine=graph` draws
 * the rolling heads before them (`FoamHeadMesh`), with the plain graph of the power and the stages over them (`FoamEngineMesh`). It reads the sea and changes nothing in it.
 *
 * It travels in the sea's config (`SurfZoneConfig.foamEngine`), as `?foamBody` does, so the worker reads it. Only a
 * Canyon with its spilling lip has anything to follow; online rooms pin it absent (`src/main.ts`).
 */
export function foamEngineSwitch(search?: string): boolean {
  return ['on', 'graph'].includes(devParam('foamEngine', search)?.trim().toLowerCase() ?? '');
}

/** `?foamEngine=on`: the whitewater is single pieces, worked out live on the graphics card (part 5, `FoamLive`). `graph` still draws the heads before them. */
export function foamEngineLive(search?: string): boolean {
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

/** Whether the plain graph is drawn too. */
export function foamEngineGraph(search?: string): boolean {
  return devParam('foamEngine', search)?.trim().toLowerCase() === 'graph';
}

/** The simulated roller the Canyon plays: its body (`<name>.bin`) and its particles (`<name>-bits.bin`) always come from this one name. */
export const FOAM_SHAPE = 'slice';

/** Where its files are; `?foamHead=<name>` (public/assets/foam-engine) tries another against it. */
export function foamHeadUrl(search?: string): string {
  const name = devParam('foamHead', search)?.trim().toLowerCase();
  return `assets/foam-engine/${name && /^[a-z0-9-]+$/.test(name) ? name : FOAM_SHAPE}`;
}

/**
 * The simulated roller's own particles on the heads, `?foamBits=blender` (docs/superpowers/handoffs/2026-12-23-canyon-foam-from-blender.md),
 * off by default: they take the place of the heads' made-up spray, and with `?foamBits=only` of the coat of torn bits too.
 */
export function foamBitsSwitch(search?: string): 'blender' | 'only' | undefined {
  const said = devParam('foamBits', search)?.trim().toLowerCase();
  return foamEngineSwitch(search) && (said === 'blender' || said === 'only') ? said : undefined;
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
