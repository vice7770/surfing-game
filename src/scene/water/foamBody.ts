import { devParam } from '../../devTools';

/**
 * Round G11 (docs/research/water-look-g11): foam that matches realism, `?foamBody=`, off by default.
 *
 * Phase 0c, `?foamBody=band`: the roller band drawn by crest (`src/wave/drawnBand.ts`). Phase 0b found the band drawn
 * per wave id, so pieces of a breaking crest were left out of the table's four seats and the face showed square-cut
 * white blocks with clear water between them (the owner, 2026-12-11: "the foam is bugged … is cut in the middle of the
 * wave"). With the switch on, the worker's drawn copy (`SurfZoneSimulation.writeRoller`) is built from every live lens;
 * the felt table, the water and the rider are untouched. With it off, the worker runs today's code.
 *
 * It travels in the sea's config (`SurfZoneConfig.foamBody`), as `?barBreak` does, so the worker reads it. Online rooms
 * pin it absent (`src/main.ts`). Its later values (`shade`, `on`) are not built yet.
 */
export type FoamBodyMode = 'off' | 'band';

/** `?foamBody=band`; anything else: off. */
export function foamBodySwitch(search?: string): FoamBodyMode {
  return devParam('foamBody', search)?.trim().toLowerCase() === 'band' ? 'band' : 'off';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.foamBody`): absent when off. */
export function foamBodyConfig(search?: string): { foamBody?: 'band' } {
  return foamBodySwitch(search) === 'band' ? { foamBody: 'band' } : {};
}

/**
 * Round G14 (docs/research/foam-edge-g14), `?bandReach=lens`, off by default and read only with `?foamBody=band`: the
 * band's memory of a crest's white takes its reach down the face from the crest's own lens while that lens is still
 * drawn, and carries the old reach on only while the crest holds nothing but newer ids (phase 0d's notch). Off, a
 * remembered reach is held while the crest is drawn, though a bore's lens shortens up the swash (the bowl's comb at Big).
 * It changes the band on water, so it is a switch for the owner's eye. Online rooms pin it absent, as `?foamBody`.
 */
export type BandReachMode = 'held' | 'lens';

/** `?bandReach=lens`; anything else: held (as before). */
export function bandReachSwitch(search?: string): BandReachMode {
  return devParam('bandReach', search)?.trim().toLowerCase() === 'lens' ? 'lens' : 'held';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.bandReach`): absent when held or without `?foamBody=band`. */
export function bandReachConfig(search?: string): { bandReach?: 'lens' } {
  return foamBodySwitch(search) === 'band' && bandReachSwitch(search) === 'lens' ? { bandReach: 'lens' } : {};
}
