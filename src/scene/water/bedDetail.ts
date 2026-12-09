import { Vector2 } from 'three';
import type { SpotName } from '../../wave/Bathymetry';
import { SPOT_OPTICS, WATER_IOR, type WaterOptics } from '../waterOptics';

/**
 * A seabed with detail in the shallows (`?bedDetail=on`, round G3; docs/research/water-look-g3). The bed seen through
 * the tank's water has one albedo per cover (the spot's sand, the Canyon's rock by `rockBed.ts`'s cover per render
 * node) and no detail finer than those nodes. This draws, procedurally (no texture, image or asset), a pattern fixed to
 * the world on the bed point seen through the water, as a factor on the light the bed returns (beside the caustics):
 * - **sand: wave ripples.** Crests across the waves' travel (+z), so along x, meandering over a few metres, forking
 *   and ending where two trains meet, on two wavelengths (`BED_RIPPLES`): short ones in the shallows, longer ones from about a metre and a half down. Their
 *   profile is asymmetric (a gentle stoss slope, a steeper lee), about 0.15 of a wavelength high, as wave-formed sand
 *   ripples stand [I: the usual ripple steepness 0.1–0.2]. Each slope turns the sun's refracted light toward or away from
 *   it (Lambert on the ripple's normal, the direct share only), and the troughs are a shade darker (shell grit and dark
 *   grains gather there) [I, by eye].
 * - **rock, and coral where a spot has it: broken texture.** Tones a shade darker or paler on three scales (2 m, half a
 *   metre, a quarter), meandering dark cracks in patches (on bare rock and a bed wholly of coral only: on the Reef's
 *   sand and rubble they read as veins), and a fine speckle, all value noise over a warped domain [I, by eye]. (Cellular cells were tried first: they read as paving, and as the caustics' own network.)
 * Which pattern a spot's bed takes is `BED_DETAIL`; on the Canyon the rock cover (`vWaterRock`) turns the sand to rock.
 * The bed point is found along the view refracted through the macro surface (the height field's slope, not the
 * ripples'), so the pattern is not scrambled by the glitter's ripples; it moves with the swell as the bed seen through
 * it does. Each layer fades out as the pixel's footprint on the bed grows past a fraction of its size (`BED_FADE`), so
 * it never aliases into shimmer. Rich only, the tank's water only, drawing only.
 */

/**
 * The sand ripples' wavelengths, m: [the shallows', from the deeper bed], the depths they hand over between, m, their
 * height over their wavelength, their troughs' darkening, and their crests' meander: its swing, m, over its scale, m, each growing by the last two × the wavelength.
 */
export const BED_RIPPLES = { wavelengths: [0.16, 0.45], handover: [0.8, 2.2], height: 0.15, trough: 0.08, bend: [1.2, 3.5, 2.5, 6] } as const;
/**
 * The rock's (or coral's) texture: its middle tone's scale, m, the tones' swing, its cracks' scale, m, and darkening, and
 * the speckle's scale, m, and tone.
 */
export const BED_BROKEN = { cell: 0.5, tone: 0.2, crack: 0.7, joint: 0.45, speckle: 0.12, speckleTone: 0.12 } as const;
/**
 * Round G5: the cracks broken up, so they no longer close into thin rings (a value noise's level set loops around each
 * peak). A second warp of `warp` m over 1.1 m bends them; a gate of value noise over `gate` m, open between `open`'s two
 * levels, cuts each loop into arcs; their width swings by ±`width` of itself over 0.6 m, and their darkness falls to
 * 1 − `dark` of itself over 1.3 m [I, by eye, at Padang's lineup].
 */
export const BED_CRACKS = { warp: 0.5, gate: 0.9, open: [0.42, 0.62], width: 0.5, dark: 0.6 } as const;
/** A layer fades from full to none as the footprint on the bed grows from the first to the second share of its size. */
export const BED_FADE = [0.12, 0.3] as const;
/** The share of the bed's light that is direct sun, which a ripple's slope turns (`SpotSeabed`'s for the caustics). */
export const BED_DIRECT_SHARE = 0.6;
/** Deeper than this, m, the bed's own light is mostly lost in the water: no detail. */
export const BED_DEEPEST = 10;

/**
 * Each spot's bed: the weight of the sand's ripples and of the broken texture (a weight of each, 0–1). The Reef's bed
 * is white coral sand with rubble; Padang's is live coral; the pool's painted concrete takes none.
 */
export const BED_DETAIL: Record<SpotName, { sand: number; broken: number }> = {
  beach: { sand: 1, broken: 0 },
  point: { sand: 0.7, broken: 0.3 },
  reef: { sand: 0.6, broken: 0.4 },
  canyon: { sand: 1, broken: 0 },
  padang: { sand: 0, broken: 1 },
  pool: { sand: 0, broken: 0 },
};

/** The spot's weights (x sand, y broken), shared by the water programs that draw the switch. */
export const bedDetailUniforms = { waterBedDetail: { value: new Vector2(BED_DETAIL.beach.sand, BED_DETAIL.beach.broken) } };

/** The spot's bed, by its optics' identity in `SPOT_OPTICS` (a pool's or an unknown bed: none). */
export function applyBedDetail(optics: WaterOptics): void {
  const spot = (Object.keys(SPOT_OPTICS) as SpotName[]).find((name) => SPOT_OPTICS[name] === optics);
  const detail = spot ? BED_DETAIL[spot] : { sand: 0, broken: 0 };
  bedDetailUniforms.waterBedDetail.value.set(detail.sand, detail.broken);
}

const f = (x: number) => x.toFixed(4);
/** A layer of size `size`, m: 1 → 0 as the footprint `foot` grows past `BED_FADE`'s shares of it. */
const fadeOf = (size: number) => `( 1.0 - smoothstep( ${f(BED_FADE[0] * size)}, ${f(BED_FADE[1] * size)}, foot ) )`;

/** The patterns, before `main`. */
export const bedDetailPars = /* glsl */ `
uniform vec2 waterBedDetail;
float bedHash( vec2 c ) {
  return fract( sin( dot( c, vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
}
float bedNoise( vec2 p ) {
  vec2 c = floor( p );
  vec2 t = p - c;
  t = t * t * ( 3.0 - 2.0 * t );
  return mix( mix( bedHash( c ), bedHash( c + vec2( 1.0, 0.0 ) ), t.x ), mix( bedHash( c + vec2( 0.0, 1.0 ) ), bedHash( c + vec2( 1.0, 1.0 ) ), t.x ), t.y );
}
// One ripple train's profile along u (wavelengths): the light's factor from its slope (sunTilt: the refracted sun's
// tilt, z over y) and its trough.
float bedTrain( float u, float sunTilt ) {
  float t = fract( u );
  // A gentle stoss slope over 0.65 of the wavelength rising in +z, a steeper lee over 0.35.
  float s = t < 0.65 ? t / 0.65 : ( 1.0 - t ) / 0.35;
  float h = s * s * ( 3.0 - 2.0 * s );
  float dhds = 6.0 * s * ( 1.0 - s );
  float dhdz = ( t < 0.65 ? dhds / 0.65 : -dhds / 0.35 ) * ${f(BED_RIPPLES.height)};
  return ( 1.0 + ${f(BED_DIRECT_SHARE)} * clamp( -dhdz * sunTilt, -0.9, 0.9 ) ) * ( 1.0 - ${f(BED_RIPPLES.trough)} * ( 1.0 - h ) );
}
// Ripples of wavelength lambda: crests along x bent by a world-fixed warp in metres (so short ripples meander as much as
// long ones), two trains a little apart in wavelength and warp, handing over in patches (where they meet, crests fork
// and end), and stretches where the bed is smoothed out.
float bedRipple( vec2 p, float lambda, float sunTilt ) {
  float swing = ${f(BED_RIPPLES.bend[0])} + ${f(BED_RIPPLES.bend[2])} * lambda;
  float scale = ${f(BED_RIPPLES.bend[1])} + ${f(BED_RIPPLES.bend[3])} * lambda;
  float bend = ( bedNoise( p / scale ) - 0.5 ) * swing + ( bedNoise( p / 1.1 + 17.0 ) - 0.5 ) * 0.25;
  float bendB = ( bedNoise( p / ( 0.83 * scale ) + 33.0 ) - 0.5 ) * swing + ( bedNoise( p / 0.9 + 61.0 ) - 0.5 ) * 0.25;
  float a = bedTrain( ( p.y + bend ) / lambda, sunTilt );
  float b = bedTrain( ( p.y + bendB ) / ( lambda * 1.17 ) + 0.5, sunTilt );
  float lit = mix( a, b, smoothstep( 0.4, 0.6, bedNoise( p / 2.3 + 9.0 ) ) );
  // Fields of ripples and smoothed stretches, and crests that rise and fall along their length.
  float patchy = smoothstep( 0.2, 0.6, bedNoise( p / 3.1 + 5.0 ) ) * ( 0.55 + 0.45 * bedNoise( p / 0.8 + 21.0 ) );
  return mix( 1.0, lit, patchy );
}
// Rock or coral: tones on three scales over a warped domain, meandering cracks in patches, and a speckle; each part fades
// (or, the cracks, widens and pales) as the footprint on the bed grows (foot, m). Cracks only where cracked: bare rock
// or a bed wholly of coral, not a sand-and-rubble bed's tones. Round G5: the cracks bent again, cut into arcs and varied
// in width and darkness (BED_CRACKS), so they do not close into rings.
float bedBroken( vec2 p, float foot, float cracked ) {
  vec2 q = p + ( vec2( bedNoise( p / 1.7 ), bedNoise( p / 1.7 + 7.0 ) ) - 0.5 ) * 0.6;
  float tone = 0.5 * bedNoise( q / 2.0 + 3.0 ) + 0.35 * bedNoise( q / ${f(BED_BROKEN.cell)} ) * ${fadeOf(BED_BROKEN.cell)}
    + 0.15 * bedNoise( q / 0.25 + 5.0 ) * ${fadeOf(0.25)};
  tone = 1.0 + ${f(BED_BROKEN.tone)} * 2.0 * ( tone - 0.5 * ( 0.5 + 0.35 * ${fadeOf(BED_BROKEN.cell)} + 0.15 * ${fadeOf(0.25)} ) );
  vec2 qc = q + ( vec2( bedNoise( p / 1.1 + 71.0 ), bedNoise( p / 1.1 + 79.0 ) ) - 0.5 ) * ${f(BED_CRACKS.warp)};
  float width = max( 0.07, 1.5 * foot / ${f(BED_BROKEN.crack)} );
  float crack = ( 1.0 - smoothstep( 0.0, width * ( 1.0 + ${f(BED_CRACKS.width)} * ( 2.0 * bedNoise( qc / 0.6 + 37.0 ) - 1.0 ) ),
      abs( bedNoise( qc / ${f(BED_BROKEN.crack)} + 11.0 ) - 0.5 ) ) ) * ( 0.07 / width )
    * smoothstep( 0.35, 0.7, bedNoise( p / 2.5 + 13.0 ) ) * cracked
    * smoothstep( ${f(BED_CRACKS.open[0])}, ${f(BED_CRACKS.open[1])}, bedNoise( qc / ${f(BED_CRACKS.gate)} + 29.0 ) )
    * ( 1.0 - ${f(BED_CRACKS.dark)} * ( 1.0 - bedNoise( qc / 1.3 + 43.0 ) ) );
  float speckle = 1.0 + ${f(BED_BROKEN.speckleTone)} * ( 2.0 * bedNoise( p / ${f(BED_BROKEN.speckle)} ) - 1.0 ) * ${fadeOf(BED_BROKEN.speckle)};
  return tone * ( 1.0 - ${f(BED_BROKEN.joint)} * crack ) * speckle;
}
`;

/**
 * The bed's detail factor, computed before the water's lit branch (its footprint's derivatives need every pixel), at
 * the bed point seen through the macro surface. `rock` the rock cover's expression (0 without one).
 */
function bedDetailBlock(rock: string): string {
  const [l0, l1] = BED_RIPPLES.wavelengths;
  const fade = (size: number) => `( 1.0 - smoothstep( ${f(BED_FADE[0] * size)}, ${f(BED_FADE[1] * size)}, bedFoot ) )`;
  return /* glsl */ `
  // ?bedDetail=on (round G3): the seabed's ripples, or its rock's broken texture, fixed to the world.
  float waterBedDetailLight = 1.0;
  {
    vec3 bedN = normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) );
    vec3 bedDown = refract( -waterV, bedN, ${(1 / WATER_IOR).toFixed(6)} );
    vec2 bedXZ = vWaterWorld.xz + bedDown.xz * ( vWaterDepth / max( 0.05, -bedDown.y ) );
    vec2 bedFootXY = fwidth( bedXZ );
    float bedFoot = max( bedFootXY.x, bedFootXY.y );
    float bedRock = clamp( ${rock}, 0.0, 1.0 );
    float bedBrokenW = max( waterBedDetail.y, bedRock * step( 0.001, waterBedDetail.x + waterBedDetail.y ) );
    float bedSandW = waterBedDetail.x * ( 1.0 - bedRock );
    if ( vWaterDepth > 0.0 && vWaterDepth < ${f(BED_DEEPEST)} && bedSandW + bedBrokenW > 0.0 ) {
      // The refracted sun's tilt toward +z over its height (Snell; the sun's own direction, not the ripples').
      vec3 bedSun = refract( -waterSunDirection, vec3( 0.0, 1.0, 0.0 ), ${(1 / WATER_IOR).toFixed(6)} );
      float bedSunTilt = -bedSun.z / max( 0.2, -bedSun.y );
      float bedDeep = smoothstep( ${f(BED_RIPPLES.handover[0])}, ${f(BED_RIPPLES.handover[1])}, vWaterDepth );
      float bedSand = 1.0;
      float bedShort = ( 1.0 - bedDeep ) * ${fade(l0)};
      float bedLong = bedDeep * ${fade(l1)};
      if ( bedShort > 0.0 ) bedSand *= mix( 1.0, bedRipple( bedXZ, ${f(l0)}, bedSunTilt ), bedShort );
      if ( bedLong > 0.0 ) bedSand *= mix( 1.0, bedRipple( bedXZ + 41.0, ${f(l1)}, bedSunTilt ), bedLong );
      float bedRough = bedBrokenW > 0.0 ? bedBroken( bedXZ, bedFoot, max( bedRock, step( 0.999, waterBedDetail.y ) ) ) : 1.0;
      waterBedDetailLight = 1.0 + bedSandW * ( bedSand - 1.0 ) + bedBrokenW * ( bedRough - 1.0 );
    }
  }`;
}

const BODY_START = '\n  vec3 waterBody = waterDeepReflectance;';
const BED_LIGHT = 'causticLightAt( waterBedXZ ) );';

function once(source: string, target: string, replacement: string): string {
  if (source.split(target).length !== 2) throw new Error(`The bed detail needs ${target.trim()} once`);
  return source.replace(target, () => replacement);
}

/**
 * The tank's Rich water program with the bed's detail: after its rock floor (`withRockBed`), whose cover it reads when
 * `rock`. Needs `waterSurfaceSlope` (the Rich normal) and the caustic body (`waterBodyFragment(…, true, …)`).
 */
export function withBedDetail(fragment: string, rock: boolean): string {
  let out = once(fragment, 'void main() {', `${bedDetailPars}\nvoid main() {`);
  out = once(out, BODY_START, `${bedDetailBlock(rock ? 'vWaterRock' : '0.0')}${BODY_START}`);
  return once(out, BED_LIGHT, 'causticLightAt( waterBedXZ ) * waterBedDetailLight );');
}

// CPU mirrors, for the tests.
const fract = (x: number) => x - Math.floor(x);
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/** The ripple's profile with the bend and the patches left out: its height (0–1) and its slope dh/dz along +z, m/m. */
export function rippleProfile(z: number, lambda: number): { h: number; dhdz: number } {
  const t = fract(z / lambda);
  const s = t < 0.65 ? t / 0.65 : (1 - t) / 0.35;
  const h = s * s * (3 - 2 * s);
  const dhds = 6 * s * (1 - s);
  return { h, dhdz: ((t < 0.65 ? dhds / 0.65 : -dhds / 0.35) * BED_RIPPLES.height) };
}

/** A layer's weight for a footprint on the bed, m, and its size, m. */
export function bedFade(footprint: number, size: number): number {
  return 1 - smooth(BED_FADE[0] * size, BED_FADE[1] * size, footprint);
}
