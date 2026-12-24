import { STEEP_LIGHT, STEEP_MORE } from '../water/steepGlsl';

/**
 * The live foam's flat white (`foamLace.ts`) on the Canyon's steep face (`?canyonFace=steep`), in the light of the pieces that hang beside it. By the sea's
 * light it was brown and violet between them, each for its own reason:
 *
 * - Brown: the wall's face is in its own shade, and what shades a pile makes it bluer (`PIECES_LOOK.shade`); the flat white had the sun's warm light there.
 * - Violet: `?waterMood=bold` tells foam from water, colour by colour, by the foam's plain white, and lights the water from behind. The lace's hollows are
 *   bluer than that white, so a part of their blue was lit as the water in the wave is, with the sun behind it.
 */

/** The pieces' light law (`PIECES_LOOK`, `fpLight`); a test holds the two together. */
export const LACE_LIGHT = { sun: 1.146, wrap: 0.6, shade: [0.2, 0.31, 0.46], lit: [1.163, 1.21, 1.16] } as const;
/** From the calm slope on, where the sea's own light ends, to this one (61 degrees) it comes in (P); the flat water ahead keeps the light of the sea round it. */
const STEEP = 1.8;

const SHARE = 'clamp( moodFoam / max( material.diffuseContribution, vec3( 1e-4 ) ), 0.0, 1.0 )';
const f = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));
const v3 = (value: readonly number[]): string => `vec3( ${value.map(f).join(', ')} )`;
const ON_WALL = `smoothstep( ${f(STEEP_LIGHT.calm)}, ${f(STEEP)}, steepLean.z )`;

const light = (L: typeof LACE_LIGHT) => /* glsl */ `#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
    {
      // As a piece that lies on the wall with nothing over it: the sun and the sky by the wall's slope, and bluer the less there is of them.
      vec3 laceUp = normalize( vec3( - steepLean.x * steepLean.z, 1.0, - steepLean.y * steepLean.z ) );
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
  if (fragment.includes('vec3 moodDirect = ') && fragment.split(SHARE).length !== 2) throw new Error('The flat foam needs the big-wave light\'s share of foam once');
  // The hollows' tint leaves green nearly alone, so green tells the foam's share.
  return fragment.replace(SHARE, () => `mix( ${SHARE}, vec3( clamp( moodFoam.g / max( material.diffuseContribution.g, 1e-4 ), 0.0, 1.0 ) ), ${ON_WALL} )`)
    .replace(STEEP_MORE, () => light(LACE_LIGHT));
}
