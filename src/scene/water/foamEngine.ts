import { devParam } from '../../devTools';
import { TUBE_POWER } from '../../wave/foamEngine/tubePower';
import type { SurfZoneConfig } from '../../wave/SurfZoneSimulation';

/**
 * The Canyon foam engine (docs/superpowers/handoffs/2026-12-21-canyon-foam-engine.md), `?foamEngine=on`, off by default:
 * the spilling waves' whitewater followed stretch by stretch from the power the breaking takes out of the wave
 * (`src/wave/foamEngine`), and rolling heads laid on it (`FoamHeadMesh`). `?foamEngine=graph` also draws the plain
 * graph of the power and the stages over them (`FoamEngineMesh`). It reads the sea and changes nothing in it.
 *
 * It travels in the sea's config (`SurfZoneConfig.foamEngine`), as `?foamBody` does, so the worker reads it. Only a
 * Canyon with its spilling lip and the Wave Pool's peeling tube (part 4, `tubePower.ts`) have anything to follow; online
 * rooms pin it absent (`src/main.ts`).
 */
export function foamEngineSwitch(search?: string): boolean {
  return ['on', 'graph'].includes(devParam('foamEngine', search)?.trim().toLowerCase() ?? '');
}

/** Whether the plain graph is drawn too. */
export function foamEngineGraph(search?: string): boolean {
  return devParam('foamEngine', search)?.trim().toLowerCase() === 'graph';
}

/** Which baked head the page plays, `?foamHead=<name>` (public/assets/foam-engine), for trying one against another. */
export function foamHeadUrl(search?: string): string {
  const name = devParam('foamHead', search)?.trim().toLowerCase();
  return `assets/foam-engine/${name && /^[a-z0-9-]+$/.test(name) ? name : 'slice'}`;
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.foamEngine`): absent when off. */
export function foamEngineConfig(search?: string): { foamEngine?: 'on' } {
  return foamEngineSwitch(search) ? { foamEngine: 'on' } : {};
}

/** How wide a column of a sea's sections is, m: the solver's own, or at the Wave Pool's tube the tube's. */
export function foamColumnWidth(config?: Pick<SurfZoneConfig, 'spot' | 'dx'>): number {
  return config?.spot === 'pool' ? TUBE_POWER.dx : config?.dx ?? 1;
}
