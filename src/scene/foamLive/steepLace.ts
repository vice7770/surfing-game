import { ON_STRIP, STEEP_MORE } from '../water/steepGlsl';

/**
 * The live foam's flat white (`foamLace.ts`) on the Canyon's steep face (`?canyonFace=steep`), in the light of the pieces that hang beside it. By the sea's
 * light it was brown and violet between them, each for its own reason:
 *
 * - Brown: the wall's face is in its own shade, and what shades a pile makes it bluer (`PIECES_LOOK.shade`); the flat white had the sun's warm light there.
 * - Violet: `withMoodLace` has cured that for the whole sea.
 *
 * And old foam near the eye (`FOAM_LACE.near`) asks how far off it is and how its ripples lie to the sun: on the strip, where it is drawn and not where its
 * water is from, and by the ripples' own slope and not the wall's, which would darken all of it.
 */

/** The pieces' light law (`PIECES_LOOK`, `fpLight`); a test holds the two together. */
export const LACE_LIGHT = { sun: 1.146, wrap: 0.6, shade: [0.2, 0.31, 0.46], lit: [1.163, 1.21, 1.16] } as const;
/**
 * Between these slopes it comes in, 14 and 31 degrees (P). The flat water ahead keeps the light of the sea round it: by this one its thin foam was beige.
 * Coming in only from 31 degrees on it left a dark grey rim right under the crest.
 */
const SLOPES = [0.25, 0.6] as const;

/** The lace's words for old foam near the eye, and the strip's. */
const NEAR = [
  ['LACE_EYE.y, distance( vWaterWorld, cameraPosition )', `LACE_EYE.y, distance( vPatch > ${ON_STRIP} ? vSteepAt : vWaterWorld, cameraPosition )`],
  ['LACE_RIPPLES * laceNear * clamp( dot( waterN, waterSunDirection )', `LACE_RIPPLES * laceNear * clamp( dot( vPatch > ${ON_STRIP} ? steepLit : waterN, waterSunDirection )`],
] as const;
const f = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));
const v3 = (value: readonly number[]): string => `vec3( ${value.map(f).join(', ')} )`;
/** How much of it, from the strip's rim inward and by its slope. */
const ON_WALL = `( vPatch > ${ON_STRIP} ? vSteepWeight * smoothstep( ${f(SLOPES[0])}, ${f(SLOPES[1])}, length( waterSurfaceSlope ) ) : 0.0 )`;

const light = (L: typeof LACE_LIGHT) => /* glsl */ `#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
    {
      // As a piece that lies on the wall with nothing over it: the sun and the sky by the wall's slope, and bluer the less there is of them.
      vec3 laceUp = normalize( vec3( - waterSurfaceSlope.x, 1.0, - waterSurfaceSlope.y ) );
      float laceFaces = ( dot( laceUp, waterSunDirection ) + ${f(L.wrap)} ) / ( max( 0.2, waterSunDirection.y ) + ${f(L.wrap)} );
      laceFaces = min( 1.25, 0.5 * ( laceFaces + sqrt( laceFaces * laceFaces + 0.04 ) ) );
      const vec3 laceWeigh = vec3( 0.2126, 0.7152, 0.0722 );
      vec3 laceSun = ${f(L.sun)} * max( 0.1, waterSunDirection.y ) * waterSunRadiance;
      vec3 laceSky = getIBLIrradiance( normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) );
      vec3 laceCame = laceSun * laceFaces + laceSky * ( 0.65 + 0.35 * laceUp.y );
      float laceAll = max( dot( laceSun + laceSky, laceWeigh ), 1e-3 ), laceHere = max( dot( laceCame, laceWeigh ), 1e-3 );
      vec3 laceLit = laceAll * laceCame / laceHere * mix( ${v3(L.shade)}, ${v3(L.lit)}, clamp( laceHere / laceAll, 0.0, 1.1 ) );
      // In place of what the wall has by itself, not on top of it.
      laceLit -= waterSunRadiance * max( 0.0, dot( steepWall, waterSunDirection ) ) + getIBLIrradiance( normal );
      steepMore = mix( max( vec3( 0.0 ), steepMore ), laceLit, waterGlitterCover * ${ON_WALL} );
      reflectedLight.indirectDiffuse = max( vec3( 0.0 ), reflectedLight.indirectDiffuse + steepMore * BRDF_Lambert( material.diffuseContribution ) );
    }
    #else
    ${STEEP_MORE}
    #endif`;

/** The strip's fragment with the lace in it, after the mood's rewrite. Throws where the strip's light is not there once. */
export function withSteepLace(fragment: string): string {
  if (fragment.split(STEEP_MORE).length !== 2) throw new Error('The flat foam needs the steep face\'s light once');
  let lit = fragment.replace(STEEP_MORE, () => light(LACE_LIGHT));
  for (const [sea, wall] of NEAR) {
    if (lit.split(sea).length !== 2) throw new Error(`The flat foam on the steep face: expected once: ${sea}`);
    lit = lit.replace(sea, () => wall);
  }
  return lit;
}
