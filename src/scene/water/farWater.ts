import { Vector2 } from 'three';
import { DEV_TOOLS, devParam } from '../../devTools';

/**
 * Round G13b (docs/research/water-look-g13): the far tank water drawn the edge band's way, `?farWater=band`, off by
 * default. Round G13's B1 found the tank's Rich program the frame's largest cost (4.7 ms of 8.0 on the ride camera and
 * 6.3 of 11.1 at the owner's pulled-back camera, High, on a held sea), and named the band's own level of detail
 * (`BAND_DETAIL` in `EdgeBand.ts`) as its cheaper version; the owner picked it (2026-12-12, "Far water, band's way").
 *
 * The band's rule, by distance from the camera instead of from the side edge:
 * - within `FAR_WATER.near` m of the camera the water is drawn as now: the Catmull-Rom surface per pixel, and the
 *   march toward the sun (the crest light, or with `?waterGlow=on` the face glow that replaces it);
 * - from `near + blend` m out it takes its vertices' slopes (the same Catmull-Rom surface, sampled at the mesh's
 *   vertices: 1 m on the coarse water, 0.5 m on the dense patch) and no march;
 * - between, the two mix, and the march's light fades with them.
 * `near` 48 m keeps every pixel within 30 m of the rider unchanged from every ride view (the side view stands 14 m from
 * the rider, `SpectatorCamera`). The edge band takes the rule as well: its own (by distance from the edge) and the
 * camera's multiply.
 *
 * Drawn only: it travels in the sea's config (`SurfZoneConfig.farWater`), as `?mapEdge` does, and online rooms pin it
 * absent (`src/main.ts`). Rich only. With it off, every program and its cache key are today's, byte for byte.
 */
export type FarWaterMode = 'off' | 'band';

/** Where the far water's rule hands over, m from the camera: per pixel within `near`, the vertices' from `near + blend`. */
export const FAR_WATER = { near: 48, blend: 16 } as const;

/** `?farWater=band`; anything else: off. */
export function farWaterSwitch(search?: string): FarWaterMode {
  return devParam('farWater', search)?.trim().toLowerCase() === 'band' ? 'band' : 'off';
}

/** The switch as a sea's config spreads it (`SurfZoneConfig.farWater`): absent when off. */
export function farWaterConfig(search?: string): { farWater?: 'band' } {
  return farWaterSwitch(search) === 'band' ? { farWater: 'band' } : {};
}

/** What the programs compile with now: off until a sea's config says otherwise (`applyFarWaterConfig`). */
export const farWaterMode: { value: FarWaterMode } = { value: 'off' };
const listeners = new Set<() => void>();

/** Called whenever the switch changes: the tank's Rich program (and the band's, which follows it) compiles again. */
export function onFarWaterChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch as a sea's config says (absent: off). */
export function applyFarWaterConfig(config: { farWater?: 'band' } | undefined): void {
  setFarWater(config?.farWater ?? 'off');
}

/** The switch's value. */
export function setFarWater(mode: FarWaterMode): void {
  if (farWaterMode.value === mode) return;
  farWaterMode.value = mode;
  for (const listener of listeners) listener();
}

/** Whether the switch is on. */
export function farWaterOn(): boolean {
  return farWaterMode.value === 'band';
}

/** A Rich program's cache-key part: empty with the switch off. */
export function farWaterProgramKey(mode: FarWaterMode = farWaterMode.value): string {
  return mode === 'off' ? '' : `-far-water-${mode}`;
}

/** The hand-over's distances (x `near`, y `blend`), one object every water program shares; a uniform, so probes can move it. */
export const farWaterUniforms = { waterFarWater: { value: new Vector2(FAR_WATER.near, FAR_WATER.blend) } };

/** The per-pixel share at a fragment: 1 within `near` of the camera, easing to 0 over `blend` beyond. */
export const farWaterPars = /* glsl */ `
uniform vec2 waterFarWater;
float waterFarDetail( vec3 world ) {
  return 1.0 - smoothstep( waterFarWater.x, waterFarWater.x + waterFarWater.y, distance( world, cameraPosition ) );
}
`;

/** The Rich normal's per-pixel surface line (`richNormalFragment`), which the switch replaces. */
export const FAR_WATER_SURFACE_LINE = 'vec3 waterSurfaceSample = waterCarvedCubic( vWaterWorld.xz );';
/** The switch's per-pixel share line, which the edge band multiplies by its own (`bandShaders`). */
export const FAR_WATER_FINE_LINE = 'float waterFarFine = waterFarDetail( vWaterWorld );';
/** The far surface the switch starts from: the vertices' slopes (`richBeginVertexNormal`'s varying). */
export const FAR_WATER_VERTEX_SURFACE = 'vec3 waterSurfaceSample = vec3( 0.0, vWaterSurfaceSlope );';
/** Where the per-pixel surface comes in, near the camera. */
export const FAR_WATER_FINE_MIX = 'if ( waterFarFine > 0.0 ) waterSurfaceSample = mix( waterSurfaceSample, waterCarvedCubic( vWaterWorld.xz ), waterFarFine );';

/** The crest light's line (`waterBodyFragment`): the switch fades its march after it, leaving the line for the band. */
const CREST_BEHIND_LINE = 'float waterBehind = pow( max( 0.0, dot( -waterV, waterSunDirection ) ), 4.0 );';
/** The face glow's opening (`waterGlow.ts`, `?waterGlow=on`, which replaces the crest light) and its strength. */
const GLOW_OPEN = 'if ( faceDirection > 0.0 && dot( waterSurfaceSlope, waterSurfaceSlope ) > ';
const GLOW_ENTER = 'float glowEnter = waterLookGains.x * ';

function once(source: string, target: string, replacement: string): string {
  if (source.split(target).length !== 2) throw new Error(`farWater: the program needs ${target} once`);
  return source.replace(target, () => replacement);
}

/**
 * The switch on the tank's Rich fragment program (built with `richBeginVertexNormal`'s slope varying): the surface per
 * pixel only near the camera, and the march toward the sun (the crest light's, or the face glow's) faded with it. Off,
 * the program is returned as it is.
 */
export function withFarWater(fragment: string, mode: FarWaterMode = farWaterMode.value): string {
  if (mode === 'off') return fragment;
  let f = once(fragment, 'void main() {', `${farWaterPars}\nvoid main() {`);
  f = once(f, FAR_WATER_SURFACE_LINE, `// ?farWater=band (round G13b): per pixel near the camera only, the vertices' slopes beyond.
  ${FAR_WATER_FINE_LINE}
  ${FAR_WATER_VERTEX_SURFACE}
  ${FAR_WATER_FINE_MIX}`);
  if (f.includes(CREST_BEHIND_LINE)) {
    f = once(f, CREST_BEHIND_LINE, `${CREST_BEHIND_LINE}\n    waterBehind *= waterFarDetail( vWaterWorld );`);
  } else {
    // `?waterGlow=on`: its two marches, near the camera only.
    f = once(f, GLOW_OPEN, `float glowFar = waterFarDetail( vWaterWorld );\n    if ( glowFar > 0.0 && faceDirection > 0.0 && dot( waterSurfaceSlope, waterSurfaceSlope ) > `);
    f = once(f, GLOW_ENTER, `float glowEnter = glowFar * waterLookGains.x * `);
  }
  return f;
}

/**
 * The switch's surface in the edge band's program (`bandShaders`): the band's own detail by the edge and the camera's
 * multiply, its far surface is its vertices' blended slopes, and its near one the band's blend of the mirror and the far
 * sea. The band's crest-light line is left for the band (its own `waterBandDetail` multiplies it).
 */
export function bandFarWater(fragment: string): string {
  let f = once(fragment, FAR_WATER_FINE_LINE, 'float waterFarFine = waterFarDetail( vWaterWorld ) * waterBandDetail( vWaterWorld.xz );');
  f = once(f, FAR_WATER_VERTEX_SURFACE, 'vec3 waterSurfaceSample = vec3( 0.0, vWaterBandSlope );');
  f = once(f, FAR_WATER_FINE_MIX, 'if ( waterFarFine > 0.0 ) waterSurfaceSample = mix( waterSurfaceSample, waterBandSurface( waterCarvedCubic( vWaterWorld.xz ), vWaterWorld.xz ), waterFarFine );');
  return f;
}

if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { breaklineFarWater: setFarWater, breaklineFarWaterUniforms: farWaterUniforms });
