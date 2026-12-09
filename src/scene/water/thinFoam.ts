/**
 * `?thinFoam=on` (round G5, docs/research/water-look-g5): aged foam drawn as a thin layer over the water, not as white
 * paint. Rich only, drawn only, off by default (`lookSwitches.ts`).
 *
 * The white web over shallow water at a high sun is the tank's foam lace (`foamPattern.ts`, `foamFreshness.ts`): the
 * foam field's aged cover (no air left under it) drawn in `waterFoamColor`, whose linear luminance is 0.84
 * (`FOAM_COLOUR_LUMINANCE`), mixed over the water as if it were opaque. Measured whitewater is not that white: 0.50 at an
 * active whitecap, 0.18 for thin foam and the residual plume, 0.10 for one bubble layer, 0.03–0.10 after ten seconds
 * (`FOAM_REFLECTANCE`, sourced in `foamAlbedo.ts`). Over bright shallow water, a 0.84 lace stands out as a web; a thin
 * layer barely does, because the water under it still sends its light up through the bubbles.
 *
 * With the switch, the share of the cover that is aged (1 − the foam's youth, the drawing's own clock, `foamYouth`) is
 * a thin non-absorbing layer of reflectance R = `FOAM_REFLECTANCE.aged` (0.18) and transmission T = 1 − R over the water's
 * own albedo U, added as two layers are (the adding method, one bounce series):
 *
 *   R_total = R + T² · U / (1 − R · U)
 *
 * per channel, the layer's colour the foam colour's hue at luminance R. Its surface terms (the rough foam's gloss and the
 * glitter's foam spread) count only as far as the layer stops light (1 − T²); the rest of that pixel keeps the water's
 * gloss. Young foam (air under it, or a cover near saturation) and the spilling roller's band are drawn as before.
 *
 * Nothing new is read, carried or felt: the foam field, its youth and the physics are untouched. Off, every program is
 * today's, byte for byte.
 */
import { FOAM_REFLECTANCE } from './foamAlbedo';
import { YOUTH_AIR, YOUTH_COVER } from './foamFreshness';

/** The aged layer's reflectance (`FOAM_REFLECTANCE.aged`, thin foam and the residual plume [S, via `foamAlbedo.ts`]). */
export const THIN_FOAM_REFLECTANCE = FOAM_REFLECTANCE.aged;
/** How much light the layer stops on the way down and back up, 1 − T²: the share of the foam's surface terms it keeps. */
export const THIN_FOAM_SURFACE = 1 - (1 - THIN_FOAM_REFLECTANCE) ** 2;

/** CPU mirror of the layer over the water, one channel: R + T²·U / (1 − R·U), T = 1 − R; U held below 1. */
export function thinFoamOver(water: number, reflectance = THIN_FOAM_REFLECTANCE): number {
  const u = Math.min(0.99, Math.max(0, water));
  const t = 1 - reflectance;
  return reflectance + (t * t * u) / (1 - reflectance * u);
}

/** The aged share of the cover: 1 − the foam's youth (`foamYouth`), times the share that is not the roller's band. */
export function thinFoamShare(youth: number, bandShare = 0): number {
  return (1 - youth) * (1 - bandShare);
}

const f = (value: number) => value.toFixed(6);
const DRAWN = /diffuseColor\.rgb = mix\( waterUnder, (.*), waterCover \);/;
const ROUGH = 'roughnessFactor = mix( roughnessFactor, 0.7, waterCover );';
const GLITTER_COVER = 'waterGlitterCover = waterCover;';
const GLITTER_SPREAD = 'waterCover * GLITTER_FOAM';

/**
 * The tank's Rich fragment with the thin aged layer: after every other foam rewrite (the dense churn, the foam light, the
 * foam albedo), which all keep its one drawn line. Throws if the line or the foam's gloss is not there once.
 */
export function withThinFoam(fragment: string): string {
  const drawn = fragment.match(new RegExp(DRAWN.source, 'g'));
  if (drawn?.length !== 1) throw new Error('thinFoam: the Rich foam\'s drawn line is needed once');
  if (fragment.split(ROUGH).length !== 2) throw new Error('thinFoam: the Rich foam\'s gloss is needed once');
  const band = fragment.includes('float waterBandShare') ? ' * ( 1.0 - waterBandShare )' : '';
  return fragment
    .replace(DRAWN, (_line, opaque: string) => `// ?thinFoam=on (round G5): aged foam as a thin layer over the water.
  vec3 waterThinOpaque = ${opaque};
  float waterThinShare = ( 1.0 - max( smoothstep( ${f(YOUTH_AIR[0])}, ${f(YOUTH_AIR[1])}, vWaterAir ), smoothstep( ${f(YOUTH_COVER[0])}, ${f(YOUTH_COVER[1])}, vWaterFoam ) ) )${band};
  vec3 waterThinLayer = waterFoamColor * ( ${f(THIN_FOAM_REFLECTANCE)} / max( 1e-4, dot( waterFoamColor, vec3( 0.2126, 0.7152, 0.0722 ) ) ) );
  vec3 waterThinUnder = clamp( waterUnder, 0.0, 0.99 );
  vec3 waterThinOver = waterThinLayer + ( 1.0 - waterThinLayer ) * ( 1.0 - waterThinLayer ) * waterThinUnder / ( 1.0 - waterThinLayer * waterThinUnder );
  float waterThinSurface = waterCover * mix( 1.0, ${f(THIN_FOAM_SURFACE)}, waterThinShare );
  diffuseColor.rgb = mix( waterUnder, mix( waterThinOpaque, waterThinOver, waterThinShare ), waterCover );`)
    .replace(ROUGH, 'roughnessFactor = mix( roughnessFactor, 0.7, waterThinSurface );')
    .replace(GLITTER_COVER, 'waterGlitterCover = waterThinSurface;')
    .split(GLITTER_SPREAD).join('waterThinSurface * GLITTER_FOAM');
}
