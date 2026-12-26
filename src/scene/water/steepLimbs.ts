import { ON_STRIP, STEEP_MORE } from './steepGlsl';
import { WATER_MOOD } from './waterMood';

/**
 * The steep face's shadow, and the light on what is seen through its water (`?waterMood=bold`, called from `waterMood.ts`). On the strip only: every line here stands
 * behind `vPatch > ON_STRIP`, and goes by the strip's own share, `vSteepWeight`, and by how far the drawn face, without its ripples, is turned from the sun (`turned`).
 * So the sea beside the strip, the flat water before the wall's foot, and every program without a strip are as they were.
 *
 * The big-wave light has the sun 30 degrees up behind the wave. A face steeper than about that is turned from it, and what lights it came through the wave from behind:
 * nothing in front of the face stands in that light's way. But the sun's line of the program carries the shadow, so the surfer's shadow took the wave's own light and lay
 * on the wall as a black shape, at 0.20 to 0.24 of the lit water's brightness (0.68 on the open face). Here it goes out as the face turns from the sun.
 *
 * And a leg or the deck seen through the water (`seeThrough.ts`) comes with its own light worked out, as a share of what falls on level water. The program lit it again as
 * if it were water, with the light inside the wave: the deck at 3 to 5 instead of 0.5, a green spot, and a leg in the shadow nearly black. Here its share of the colour,
 * under the plume and the foam, has level water's sun and sky; the sky as strong as on the surfer above the water (`WATER_MOOD.riderSky`).
 *
 * `?limbLight=once` (off by default, with the big-wave light only) does the second part everywhere in the sea: a limb seen through the crest's back or through flat water
 * is lit once too. The shadow stays the strip's. With the switch off every program is as it was.
 */
export const STEEP_LIMBS = { turned: [0, 0.25] } as const;

const f = (value: number) => value.toFixed(6);
const PARS = 'vec3 moodSun = vec3( -1.0 );';
const SEEN = 'waterSeeThroughProbe = vec4( seen, cover );';
const FOAM_SUN = /\n {2}moodFoamSun = [^;]*;/;
const SUN = 'reflectedLight.directDiffuse += moodDirect * directLight.color *';
const SKY = 'iblIrradiance *= mix( moodSky, vec3( 1.0 ), waterGlitterCover );';

// The limb's own light, a share of what falls on level water, as the layer brings it; and its share of the colour once the plume and the foam lie over it.
const LIMB = 'steepLimb = cover * through * waterSeeThroughKnobs.x * colour;';
const SHARE = 'clamp( steepLimb * ( 1.0 - waterPlume ) * ( 1.0 - waterGlitterCover ) / max( diffuseColor.rgb, vec3( 1e-4 ) ), 0.0, 1.0 )';
const UNDER_ALL = `steepLimb = faceDirection > 0.0 ? ${SHARE} : vec3( 0.0 );`;
const OPEN = `steepOpen = vSteepWeight * ( 1.0 - smoothstep( ${f(STEEP_LIMBS.turned[0])}, ${f(STEEP_LIMBS.turned[1])}, dot( normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) ), waterSunDirection ) ) );`;
const LEVEL_SUN = 'moodDirect = mix( moodDirect, vec3( waterSunDirection.y ), steepLimb );';
const levelSky = () => `iblIrradiance = mix( iblIrradiance, ${f(WATER_MOOD.riderSky)} * getIBLIrradiance( normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ), steepLimb );`;

function once(program: string, line: string, put: string): string {
  if (program.split(line).length !== 2) throw new Error(`The light on the steep face needs this line of the water's program once: ${line}`);
  return program.replace(line, () => put);
}

const LIT = 'steepLimb.x + steepLimb.y + steepLimb.z > 0.0';
const HAS_STRIP = 'varying float vSteepWeight;';

/**
 * The water's fragment with the big-wave light in it, before what comes after that light. A program without the strip is changed only with `everywhere`
 * (`?limbLight=once`), and only where it looks into the layer under the water.
 */
export function withSteepLimbs(fragment: string, everywhere = false): string {
  const ON = `vPatch > ${ON_STRIP}`;
  const seen = fragment.includes(SEEN), whole = everywhere && seen;
  if (everywhere && !fragment.includes(HAS_STRIP)) return seen ? limbsAlone(fragment) : fragment;
  const foamSun = FOAM_SUN.exec(fragment)?.[0];
  if (!foamSun) throw new Error('The light on the steep face needs the foam\'s sun');
  // What of the colour is a limb seen through the water, and how far the face is turned from the sun: 0 off the strip and on its flat water.
  let out = once(fragment, PARS, `${PARS}\nvec3 steepLimb = vec3( 0.0 );\nfloat steepOpen = 0.0;`);
  if (seen) out = once(out, SEEN, `${SEEN}\n  ${whole ? '' : `if ( ${ON} ) `}${LIMB}`);
  out = once(out, foamSun, whole ? `${foamSun}
  if ( ${ON} && faceDirection > 0.0 ) ${OPEN}
  ${UNDER_ALL}` : `${foamSun}
  if ( ${ON} && faceDirection > 0.0 ) {
    ${OPEN}
    steepLimb = steepOpen * ${SHARE};
  }`);
  out = once(out, SUN, `vec3 steepSun = directLight.color;
  ${whole ? `if ( ${ON} ) steepSun = mix( steepSun, waterSunRadiance, steepOpen );
  if ( ${LIT} ) ${LEVEL_SUN}` : `if ( ${ON} ) {
    ${LEVEL_SUN}
    steepSun = mix( steepSun, waterSunRadiance, steepOpen );
  }`}
  ${SUN.replace('directLight.color', 'steepSun')}`);
  out = once(out, SKY, `${SKY}
  if ( ${whole ? '' : `${ON} && `}${LIT} ) ${levelSky()}`);
  // What the wall's body and foam get beyond their own is not the limb's.
  return once(out, STEEP_MORE, `steepMore *= 1.0 - steepLimb;\n    ${STEEP_MORE}`);
}

/** `?limbLight=once` in a program without the strip: the light on what is seen through the water, and no other line. */
function limbsAlone(fragment: string): string {
  const foamSun = FOAM_SUN.exec(fragment)?.[0];
  if (!foamSun) throw new Error('The light on what is seen through the water needs the foam\'s sun');
  let out = once(fragment, PARS, `${PARS}\nvec3 steepLimb = vec3( 0.0 );`);
  out = once(out, SEEN, `${SEEN}\n  ${LIMB}`);
  out = once(out, foamSun, `${foamSun}\n  ${UNDER_ALL}`);
  out = once(out, SUN, `if ( ${LIT} ) ${LEVEL_SUN}\n  ${SUN}`);
  return once(out, SKY, `${SKY}\n  if ( ${LIT} ) ${levelSky()}`);
}
