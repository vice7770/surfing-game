import { OPAQUE, WATER_ABSORPTION } from '../waterOptics';
import { LOOK_STEEPNESS, lookTunePars } from './lookSwitches';

/**
 * Light through the face and every lip, under any sky (`?waterGlow=on`, round G1; docs/research/water-look-g1).
 *
 * The swept barrel's lip glow (`RICH_LIP_GLOW` in `SweptBarrelMesh.ts`; the spec's item 16, the advisor's rulings of
 * 2026-10-01) is light that enters a thin sheet's far side, scatters through it and leaves toward the viewer
 * diffusely, over a path lengthened k = 8 times its thickness and absorbed by the water alone (Pope & Fry 1997):
 * (1 − F) · E_far · e^{−a k d} / π. Thin water then glows cyan-green rather than as pale glass. Before this round only
 * the swept barrel and the spilling curl drew it, and only for the sun. This switch adds:
 * - **the face** (the tank's Rich water, after its crest light): the sun's glow through the crest toward the sun, where the
 *   face turns from it (−n·L > 0), over the crest's marched thickness; and the sky's, through the crest along the view,
 *   lit by the sky the crest's far side faces (45° up, away from the eye). Both take a steepness guard (`GLOW_STEEPNESS`,
 *   steeper than the crest light's `CREST_STEEPNESS`): calm water's millimetre "crests" and unbroken swells stay dark, so
 *   no stripes from marching troughs or along every swell's top.
 * - **the Rich lip strips** (`richLipBody`, `richLipSlabBody`): the sun's glow through the sheet's thickness, only while
 *   the sun is behind the lip as seen (dot(−V, L) > 0, eased in over 0.25), so a high sun never lights the curl's front;
 *   and the sky's, on the far side's sky irradiance, only where sky lies behind the lip along the view (as the lip's own
 *   sky term).
 * - **the swept barrel's and the spilling curl's lip**: the sky's glow beside the sun's they already have, on the far
 *   side's view of the sky through the tube's opening (`sheetAcross`; the underside's far side, the top, sees it all).
 * Rendering constants, not measured: k = 8 is the swept barrel's [provisional there too]; the sky's far side at 45° up is
 * inferred. Drawing only, Rich only.
 */
export const GLOW_PATH = 8;
/** How far the sun must stand behind a lip strip, dot(−V, L), for its glow to reach full: eased in from 0. */
export const GLOW_BEHIND = 0.25;

const glslVec3 = (rgb: readonly number[]) => `vec3( ${rgb.map((c) => c.toFixed(6)).join(', ')} )`;
const ABSORB = `( ${glslVec3(WATER_ABSORPTION)} * ${GLOW_PATH.toFixed(1)} )`;
/**
 * How steep a crest must stand, its rise over its thickness along the march, for light to glow through it: an unbroken
 * swell's top (a few per cent to about 0.1) stays dark, a breaking face's crest (0.3 and up: 17° and steeper) glows in
 * full [inferred, by eye: with the crest light's own guard, `CREST_STEEPNESS`, every swell's crest drew a blue stripe].
 */
export const GLOW_STEEPNESS = LOOK_STEEPNESS.glow;
const steep = (rise: string, thickness: string) => `smoothstep( waterLookSteep.x, waterLookSteep.y, ${rise} / ${thickness} )`;

/** The face's glow, after the crest light in `waterBodyFragment`'s lit branch; `clear` the share not foam. */
function faceGlow(clear: string): string {
  return /* glsl */ `
    // ?waterGlow=on (round G1): the lengthened glow through the crest, from the sun and from the sky behind it.
    {
      float glowClear = waterLookGains.x * ${clear} * ( 1.0 - waterFresnel( waterViewCos ) );
      float glowSunIn = max( 0.0, -dot( waterN, waterSunDirection ) );
      if ( glowSunIn > 0.0 && dot( waterSunDirection.xz, waterSunDirection.xz ) > 1e-6 ) {
        vec2 glowToSun = normalize( waterSunDirection.xz );
        float glowSunRise;
        float glowSunD = waterCrestThickness( vWaterWorld, vec3( glowToSun.x, 0.0, glowToSun.y ), glowSunRise );
        if ( glowSunD < ${OPAQUE.toFixed(1)} ) totalEmissiveRadiance += glowClear * glowSunIn * ${steep('glowSunRise', 'glowSunD')}
          * waterSunRadiance * exp( -${ABSORB} * glowSunD ) * RECIPROCAL_PI;
      }
      vec2 glowAway = -waterV.xz;
      if ( dot( glowAway, glowAway ) > 1e-6 ) {
        glowAway = normalize( glowAway );
        float glowSkyRise;
        float glowSkyD = waterCrestThickness( vWaterWorld, vec3( glowAway.x, 0.0, glowAway.y ), glowSkyRise );
        if ( glowSkyD < ${OPAQUE.toFixed(1)} ) {
          vec3 glowSky = getAmbientLightIrradiance( ambientLightColor );
          #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
            glowSky += getIBLIrradiance( ( viewMatrix * vec4( normalize( vec3( glowAway.x, 1.0, glowAway.y ) ), 0.0 ) ).xyz );
          #endif
          totalEmissiveRadiance += glowClear * ${steep('glowSkyRise', 'glowSkyD')} * glowSky * exp( -${ABSORB} * glowSkyD ) * RECIPROCAL_PI;
        }
      }
    }`;
}

/** Where the face's crest light ends in `waterBodyFragment(true, …)`. */
const CREST_END = `waterCrestRise / waterThickness );
    }`;

/** The look's gains (`lookTuneUniforms`) declared once before `main`. */
export function withGains(fragment: string): string {
  return fragment.includes(lookTunePars) ? fragment : fragment.replace('void main() {', () => `${lookTunePars}\nvoid main() {`);
}

/** The face's glow on the tank's Rich water program (built with `waterBodyFragment(true, …)`, rolled or not). */
export function withFaceGlow(fragment: string): string {
  if (fragment.split(CREST_END).length !== 2) throw new Error('The face glow needs the crest light once');
  const clear = fragment.includes('max( vWaterFoam, waterRollerCover )') ? '( 1.0 - max( vWaterFoam, waterRollerCover ) )' : '( 1.0 - vWaterFoam )';
  return withGains(fragment).replace(CREST_END, () => `${CREST_END}${faceGlow(clear)}`);
}

const LIP_ROUGHNESS = '  roughnessFactor = mix( roughnessFactor, 0.7, vLipFoam );';
const LIP_GLOW = /* glsl */ `
  // ?waterGlow=on (round G1): the swept barrel's lengthened glow through the lip, from the sun behind it and the sky.
  {
    float glowCos = abs( dot( lipN, lipV ) );
    vec3 glowLight = waterLookGains.y * ( 1.0 - vLipFoam ) * ( 1.0 - waterFresnel( glowCos ) ) * exp( -${ABSORB} * vLipThickness ) * RECIPROCAL_PI;
    float glowBehind = smoothstep( 0.0, ${GLOW_BEHIND.toFixed(3)}, dot( -lipV, waterSunDirection ) );
    totalEmissiveRadiance += glowLight * max( 0.0, -dot( lipN, waterSunDirection ) ) * glowBehind * waterSunRadiance;
    vec3 glowSky = getAmbientLightIrradiance( ambientLightColor );
    #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
      glowSky += getIBLIrradiance( ( viewMatrix * vec4( -lipN, 0.0 ) ).xyz );
    #endif
    totalEmissiveRadiance += glowLight * smoothstep( -0.1, 0.2, -lipV.y ) * glowSky;
  }
`;

/** The lip strips' glow, on a fragment built with `richLipBody` or `richLipSlabBody`. */
export function withLipGlow(fragment: string): string {
  if (fragment.split(LIP_ROUGHNESS).length !== 2) throw new Error('The lip glow needs the lip body once');
  return withGains(fragment).replace(LIP_ROUGHNESS, () => `${LIP_GLOW}${LIP_ROUGHNESS}`);
}

/**
 * The sky's glow through a lofted lip (the swept barrel, the spilling curl), after the sun's (`RICH_LIP_GLOW`): the far
 * side's sky irradiance, as much as it sees the sky (`skyShare`), through the lengthened path.
 */
export function sheetSkyGlow(skyShare: string): string {
  return /* glsl */ `
    // ?waterGlow=on (round G1): the sky's lengthened glow through the lip, beside the sun's.
    {
      vec3 glowSky = getAmbientLightIrradiance( ambientLightColor );
      #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
        glowSky += getIBLIrradiance( ( viewMatrix * vec4( -waterN, 0.0 ) ).xyz );
      #endif
      totalEmissiveRadiance += waterLookGains.w * vSweptSheetWeight * ( 1.0 - vWaterFoam ) * ( 1.0 - waterFresnel( waterViewCos ) ) * ( ${skyShare} )
        * glowSky * exp( -${ABSORB} * vSweptSheet ) * RECIPROCAL_PI;
    }`;
}

/** The swept barrel's lip: its far side sees the sky through the opening, the underside's far side (the top) all of it. */
export const SWEPT_SKY_GLOW = sheetSkyGlow('mix( clamp( vSweptSheetBack, 0.0, 1.0 ), 1.0, clamp( vSweptThroat.w, 0.0, 1.0 ) )');
/** The spilling curl's lip: its far side's view of the sky. */
export const CURL_SKY_GLOW = sheetSkyGlow('clamp( vSweptSheetBack, 0.0, 1.0 )');
