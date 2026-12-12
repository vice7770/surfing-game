import { DEV_TOOLS, devParam } from '../../devTools';

/**
 * Round G12 (docs/research/water-look-g12): the colour at the map's limits made natural, `?mapEdge=natural`, off by
 * default. The owner, 2026-12-11, on the Canyon: "i dont like the beach havinmg this change in color because of the map
 * limits, make all natural". The limits and their causes are in the round's README; what the switch changes is listed
 * where each part is drawn (`EdgeBand`, `FarFieldOcean`, `SpotSeabed`, `PhysicalMode.startSea`'s seabed).
 *
 * Drawn only: the solver, its bathymetry and the felt table are untouched. It travels in the sea's config
 * (`SurfZoneConfig.mapEdge`), as `?bedFade` does, and online rooms pin it absent (`src/main.ts`). With it off, every
 * program and mesh is today's, byte for byte.
 */
export type MapEdgeMode = 'off' | 'natural';

/** `?mapEdge=natural`; anything else: off. */
export function mapEdgeSwitch(search?: string): MapEdgeMode {
  return devParam('mapEdge', search)?.trim().toLowerCase() === 'natural' ? 'natural' : 'off';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.mapEdge`): absent when off. */
export function mapEdgeConfig(search?: string): { mapEdge?: 'natural' } {
  return mapEdgeSwitch(search) === 'natural' ? { mapEdge: 'natural' } : {};
}

/** What the programs and meshes are built with now: off until a sea's config says otherwise (`applyMapEdgeConfig`). */
export const mapEdgeMode: { value: MapEdgeMode } = { value: 'off' };
const listeners = new Set<() => void>();

/** Called whenever the switch changes: the programs that read it compile again. */
export function onMapEdgeChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch as a sea's config says (absent: off). */
export function applyMapEdgeConfig(config: { mapEdge?: 'natural' } | undefined): void {
  setMapEdge(config?.mapEdge ?? 'off');
}

/** The switch's value. */
export function setMapEdge(mode: MapEdgeMode): void {
  if (mapEdgeMode.value === mode) return;
  mapEdgeMode.value = mode;
  for (const listener of listeners) listener();
}

/** Whether the switch is on. */
export function mapEdgeNatural(): boolean {
  return mapEdgeMode.value === 'natural';
}

/** A program's cache-key part: empty with the switch off. */
export function mapEdgeProgramKey(mode: MapEdgeMode = mapEdgeMode.value): string {
  return mode === 'off' ? '' : `-map-edge-${mode}`;
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { breaklineMapEdge: setMapEdge });
