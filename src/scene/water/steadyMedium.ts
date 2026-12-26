import { DEV_TOOLS, devParam } from '../../devTools';
import { FAR_WATER_SURFACE_LINE, FAR_WATER_VERTEX_SURFACE } from './farWater';

/**
 * `?steadyMedium=on`: a cheaper picture on Medium and Low, so that a small machine keeps 30 pictures a second and the sea its own
 * pace (docs/research/m1-30fps-2026-12-25/MEDIUM.md). Drawn only, off by default, and nothing on High and Ultra. What changes what one sees,
 * if only a little, is behind it; the savings that change nothing are in for every level.
 *
 * - The water's slope comes from the corners of its grid (every 0.5 m or 1 m) and is spread between them, instead of 16 looks at the sea's
 *   heights at every point of the picture. The surface itself is the same.
 * - Calm water is drawn with half its lines where that moves no point of it by half a pixel (`thinTile.ts`).
 * - Edges are smoothed with 2 samples a point instead of 4 (`SmoothedPicture.ts`).
 */
export const steadyMedium = { on: false };
/** Samples a point in the picture: the levels for small machines, and the others beside them (the canvas's own 4). */
export const PICTURE_SAMPLES = { steady: 2, whole: 4 } as const;
/** Whether the address asks for it. The canvas is made before the level is known, so then its own smoothing is off for every level. */
export const steadyAsked = devParam('steadyMedium')?.trim().toLowerCase() === 'on';
const listeners = new Set<() => void>();

/** Called whenever it changes: the Rich programs compile again. */
export function onSteadyMediumChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether the graphics level wants it (`ResolvedGraphics.steady`); nothing without `?steadyMedium=on`. */
export function setSteadyMediumWanted(wanted: boolean): void {
  setSteadyMedium(steadyAsked && wanted);
}

export function setSteadyMedium(on: boolean): void {
  if (steadyMedium.on === on) return;
  steadyMedium.on = on;
  for (const listener of listeners) listener();
}

/** The Rich programs' cache-key part: none when off (the default). */
export function steadyMediumProgramKey(): string {
  return steadyMedium.on ? '-steady' : '';
}

/** The water's fragment with its slope from the corners (`richBeginVertexNormal`'s varying). Off, the text itself. */
export function withCornerSlope(fragment: string): string {
  return steadyMedium.on ? fragment.split(FAR_WATER_SURFACE_LINE).join(FAR_WATER_VERTEX_SURFACE) : fragment;
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { waterSteady: setSteadyMedium });
