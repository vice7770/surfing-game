import { devParam } from '../../devTools';

/**
 * The Canyon foam engine (docs/superpowers/handoffs/2026-12-21-canyon-foam-engine.md), `?foamEngine=on`, off by default:
 * the spilling waves' whitewater followed stretch by stretch from the power the breaking takes out of the wave
 * (`src/wave/foamEngine`). Part 1 follows it and draws a plain diagnostic over today's foam (`FoamEngineMesh`); it is not
 * a look yet. It reads the sea and changes nothing in it.
 *
 * It travels in the sea's config (`SurfZoneConfig.foamEngine`), as `?foamBody` does, so the worker reads it. Only a
 * Canyon with its spilling lip has anything to follow; online rooms pin it absent (`src/main.ts`).
 */
export function foamEngineSwitch(search?: string): boolean {
  return devParam('foamEngine', search)?.trim().toLowerCase() === 'on';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.foamEngine`): absent when off. */
export function foamEngineConfig(search?: string): { foamEngine?: 'on' } {
  return foamEngineSwitch(search) ? { foamEngine: 'on' } : {};
}
