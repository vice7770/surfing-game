import { DEV_TOOLS, devParam } from '../../devTools';

/**
 * Round G13b (docs/research/water-look-g13): the bars' straight colour edges drawn soft, `?barEdge=soft`, off by default.
 * His pick, 2026-12-12 13:07 UTC ("A2 soft edges"), from G13's option A2 redrawn on the shifted middle. From his pulled-back
 * camera the Canyon's bars end in straight pale/dark lines across the shore (each bar fades into the 5 m floor over 12 m
 * along a straight cross-shore line, `barTaper`; the shifted middle adds one at its −x end, x 18–30); the sand seen
 * through 1–3 m of clear water draws them.
 *
 * With the switch on, the depth the water's colour reads (`vWaterDepth`) is taken from a bed blurred over `BAR_EDGE.blur`
 * m (a five-point cross, the centre weighed twice) at a point moved by up to `BAR_EDGE.warp` × 1.6 m (about 7 m) by three
 * slow sines at odd angles, 60–120 m long; so the straight walls draw as soft, wandering edges. It applies only where
 * the water is deeper than 1 m, fully from 2.5 m (by the lesser of the raw and the soft depth), so the shoreline keeps
 * its colour. The values are G13's probe's (`a2-options-probe.js.txt`), the pictures he picked from.
 *
 * Drawn only: the solver's bed, the water's heights and everything the rider meets are untouched. It is the tank's Rich
 * program's vertex stage alone (`WaterSurface`), which the edge band's program and the barrel-hole fallback's are built
 * from, so they follow it. It travels in the sea's config (`SurfZoneConfig.barEdge`), as `?mapEdge` does, and online
 * rooms pin it absent (`src/main.ts`). With it off, every program and its cache key are today's, byte for byte.
 */
export type BarEdgeMode = 'off' | 'soft';

/** G13 A2's values: the sample point's wander (each of two sine pairs' amplitude, m), the blur's reach, and the depths it fades in over. */
export const BAR_EDGE = { warp: 4.5, blur: 5, from: 1, full: 2.5 } as const;

/** `?barEdge=soft`; anything else: off. */
export function barEdgeSwitch(search?: string): BarEdgeMode {
  return devParam('barEdge', search)?.trim().toLowerCase() === 'soft' ? 'soft' : 'off';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.barEdge`): absent when off. */
export function barEdgeConfig(search?: string): { barEdge?: 'soft' } {
  return barEdgeSwitch(search) === 'soft' ? { barEdge: 'soft' } : {};
}

/** What the programs compile with now: off until a sea's config says otherwise (`applyBarEdgeConfig`). */
export const barEdgeMode: { value: BarEdgeMode } = { value: 'off' };
const listeners = new Set<() => void>();

/** Called whenever the switch changes: the tank's Rich program (and those built from it) compiles again. */
export function onBarEdgeChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch as a sea's config says (absent: off). */
export function applyBarEdgeConfig(config: { barEdge?: 'soft' } | undefined): void {
  setBarEdge(config?.barEdge ?? 'off');
}

/** The switch's value. */
export function setBarEdge(mode: BarEdgeMode): void {
  if (barEdgeMode.value === mode) return;
  barEdgeMode.value = mode;
  for (const listener of listeners) listener();
}

/** Whether the switch is on. */
export function barEdgeSoft(): boolean {
  return barEdgeMode.value === 'soft';
}

/** A Rich program's cache-key part: empty with the switch off. */
export function barEdgeProgramKey(mode: BarEdgeMode = barEdgeMode.value): string {
  return mode === 'off' ? '' : `-bar-edge-${mode}`;
}

/** The Rich vertex stage's depth line (`richBeginNormal`), and the rock floor's in its place (`withRockBed`). */
export const BAR_EDGE_DEPTH_LINE = 'vWaterDepth = max( 0.0, waterHeight - waterBedAt( waterXZ ) );';
export const BAR_EDGE_ROCK_LINE = 'vWaterDepth = max( 0.0, waterHeight - waterBedRock.x );';

/** The blurred, wandering bed (G13 A2's `g13SoftBed`), before `main`; needs `waterBedAt`. */
export const barEdgePars = /* glsl */ `
float waterSoftBed( vec2 xz ) {
  vec2 w = vec2( sin( dot( xz, vec2( 0.071, 0.043 ) ) + 1.3 ) + 0.6 * sin( dot( xz, vec2( -0.037, 0.089 ) ) + 4.1 ),
                 sin( dot( xz, vec2( 0.052, -0.066 ) ) + 2.7 ) + 0.6 * sin( dot( xz, vec2( 0.093, 0.029 ) ) + 0.4 ) ) * ${BAR_EDGE.warp.toFixed(2)};
  vec2 p = xz + w;
  const float r = ${BAR_EDGE.blur.toFixed(2)};
  return ( 2.0 * waterBedAt( p ) + waterBedAt( p + vec2( r, 0.0 ) ) + waterBedAt( p - vec2( r, 0.0 ) )
    + waterBedAt( p + vec2( 0.0, r ) ) + waterBedAt( p - vec2( 0.0, r ) ) ) / 6.0;
}
`;

/** The depth line made soft: `bed` is the raw bed the line reads (the sand's, or the rock floor's). */
function softDepth(bed: string): string {
  return `// ?barEdge=soft (round G13b): the colour's depth from the blurred, wandering bed where the water is deeper than ${BAR_EDGE.from} m.
{ float waterRawDepth = waterHeight - ${bed}; float waterSoftDepth = waterHeight - ( ${bed} + waterSoftBed( waterXZ ) - waterBedAt( waterXZ ) );
  vWaterDepth = max( 0.0, mix( waterRawDepth, waterSoftDepth, smoothstep( ${BAR_EDGE.from.toFixed(1)}, ${BAR_EDGE.full.toFixed(1)}, min( waterRawDepth, waterSoftDepth ) ) ) ); }`;
}

/** The switch on the tank's Rich vertex program (its depth line once, the sand's or the rock floor's); off, as it is. */
export function withSoftBarEdges(vertex: string, mode: BarEdgeMode = barEdgeMode.value): string {
  if (mode === 'off') return vertex;
  const sand = vertex.split(BAR_EDGE_DEPTH_LINE).length - 1;
  const rock = vertex.split(BAR_EDGE_ROCK_LINE).length - 1;
  let v: string;
  if (sand === 1 && rock === 0) v = vertex.replace(BAR_EDGE_DEPTH_LINE, () => softDepth('waterBedAt( waterXZ )'));
  else if (rock === 1 && sand === 0) v = vertex.replace(BAR_EDGE_ROCK_LINE, () => softDepth('waterBedRock.x'));
  else throw new Error(`barEdge: the program needs one depth line, found ${sand} and ${rock}`);
  if (v.split('void main() {').length !== 2) throw new Error('barEdge: the program needs its main once');
  return v.replace('void main() {', () => `${barEdgePars}\nvoid main() {`);
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { breaklineBarEdge: setBarEdge });
