import { Color, Vector3 } from 'three';
import type { SpotName } from '../wave/Bathymetry';

/**
 * Water optics for physically based shading (plan §2.3, G3). The functions here
 * are the tested reference; the shader chunks mirror them and take their
 * uniforms from them. Channels (R, G, B) stand for 650, 550 and 450 nm.
 */
export type Rgb = readonly [number, number, number];

export const WATER_IOR = 1.333;
/** Normal-incidence Fresnel reflectance of water, ((n − 1)/(n + 1))² ≈ 0.020. */
export const WATER_F0 = ((WATER_IOR - 1) / (WATER_IOR + 1)) ** 2;
/** Pure-water absorption at 650, 550 and 450 nm, m⁻¹ (Pope & Fry 1997). */
export const WATER_ABSORPTION: Rgb = [0.34, 0.0565, 0.00922];
/** Pure-seawater backscattering: half of b_m = 0.0076 (400/λ)^4.32 m⁻¹ (Smith & Baker 1981, after Morel 1974). */
export const WATER_BACKSCATTER: Rgb = [650, 550, 450].map((nm) => 0.5 * 0.0076 * (400 / nm) ** 4.32) as unknown as Rgb;
/** Backscatter fraction of the Petzold average particle phase function (Mobley 1994). */
export const PARTICLE_BACKSCATTER_FRACTION = 0.0183;
/** Single-scattering albedo assumed for suspended sediment, b_p/(a_p + b_p): mostly scattering mineral grains. */
export const PARTICLE_ALBEDO = 0.95;

export interface WaterOptics {
  /** Suspended-particle scattering b_p, m⁻¹, spectrally flat; the particles also absorb b_p (1 − ω)/ω. */
  readonly turbidity: number;
  /** Seabed albedo, linear RGB. */
  readonly bedAlbedo: Rgb;
  /**
   * The albedo of rock standing on that bed, linear RGB, where the bed's cover says rock (`rockBed.ts`: 0 sand, 1 this,
   * past 1 on to darker rock); without it, or where the cover is 0, the bed is `bedAlbedo`.
   */
  readonly rockAlbedo?: Rgb;
  /** Fine pockets in the Rich breaker's front and the foam trailing it. */
  readonly canyonFoam?: boolean;
}

/**
 * Water per spot. Particle beam attenuation runs from about 0.01 m⁻¹ offshore to
 * 0.5–2.5 m⁻¹ and more in turbid coastal water (IOCCG 2019): the beach's surf is
 * sandy, the reef's water clear over bright carbonate sand.
 */
export const SPOT_OPTICS: Record<SpotName, WaterOptics> = {
  beach: { turbidity: 2, bedAlbedo: [0.42, 0.36, 0.24] },
  point: { turbidity: 1, bedAlbedo: [0.36, 0.33, 0.24] },
  reef: { turbidity: 0.15, bedAlbedo: [0.5, 0.47, 0.36] },
  // Its raised break (the arm, its end and its back, `canyonRockCover`) is a grey-brown rock ledge, the owner's choice
  // after the 2026-10-22 playtest, where it read white as sand: weathered basalt, granite or dark sandstone reflect
  // about 0.1–0.3 dry across the visible, warmer toward red where iron oxides weather them (USGS Spectral Library 7,
  // Kokaly et al. 2017), and wetting darkens a rough mineral surface by a third to a half (Twomey, Bohren & Mergenthaler
  // 1986; Lekner & Dorf 1988), to about 0.08–0.2: here 0.14/0.12/0.09, a third of the sand's, its joints, blocks and
  // sand pockets textured in by the cover.
  // Its sand under the water is wet sand (canyon-beach-break, 2026-10-23: the owner wants the shallow bars pale
  // turquoise-green through the water, never white): the dry 0.42/0.36/0.24 of the Beach's sand darkened ×0.60/0.57/0.50
  // as wetting darkens it (Lekner & Dorf 1988, their Eq. 1, the water sending 0.475 of the light back down; Twomey,
  // Bohren & Mergenthaler 1986), so 1 m of water over a bar draws about 0.38/0.68/0.52 in Rich rather than 0.66/1.1/0.84
  // (the water-physics advisor, 2026-10-23; provisional). The beach above the water (`SpotSeabed`) keeps its colour.
  canyon: { canyonFoam: true, turbidity: 1, bedAlbedo: [0.24, 0.2, 0.13], rockAlbedo: [0.14, 0.12, 0.09] },
  // Clear water as the Reef's (nothing measured on the Bukit's west coast), over live coral: about 8 % at
  // 550–650 nm and 2.5 % at 400–500 nm (Hochberg & Atkinson 2003). docs/research/padang-padang-sources.md.
  padang: { turbidity: 0.15, bedAlbedo: [0.08, 0.08, 0.025] },
  // The Wave Pool (the movement-flow spec): filtered water, clearer than any reef's, over a pale painted concrete
  // floor (fresh concrete reflects about 0.4–0.55; a light pool paint more), so the water's own absorption turns it
  // turquoise and the floor shows through.
  pool: { turbidity: 0.05, bedAlbedo: [0.6, 0.66, 0.68] },
};

const perChannel = (value: (channel: number) => number): Rgb => [value(0), value(1), value(2)];

export function schlickFresnel(cosine: number, f0 = WATER_F0): number {
  const c = Math.min(1, Math.max(0, cosine));
  return f0 + (1 - f0) * (1 - c) ** 5;
}

/** Cosine from the normal of the ray refracted under water, for an air-side cosine. */
export function refractedCosine(cosine: number): number {
  const c = Math.min(1, Math.max(0, cosine));
  return Math.sqrt(1 - (1 - c * c) / (WATER_IOR * WATER_IOR));
}

const particleAbsorption = (optics: WaterOptics) => (optics.turbidity * (1 - PARTICLE_ALBEDO)) / PARTICLE_ALBEDO;
const backscattering = (optics: WaterOptics, i: number) => WATER_BACKSCATTER[i] + PARTICLE_BACKSCATTER_FRACTION * optics.turbidity;

/** Beam attenuation c = a + b_p, m⁻¹: what a direct ray loses (pure-water scattering is negligible here). */
export function beamAttenuation(optics: WaterOptics): Rgb {
  return perChannel((i) => WATER_ABSORPTION[i] + particleAbsorption(optics) + optics.turbidity);
}

/** Diffuse attenuation K ≈ a + b_b, m⁻¹ per unit path (Gordon 1989), for light that may scatter forward on its way. */
export function diffuseAttenuation(optics: WaterOptics): Rgb {
  return perChannel((i) => WATER_ABSORPTION[i] + particleAbsorption(optics) + backscattering(optics, i));
}

/** Share of a direct ray left after `path` metres of water, e^{−c·path} (Beer–Lambert). */
export function transmittance(optics: WaterOptics, path: number): Rgb {
  const attenuation = beamAttenuation(optics);
  return perChannel((i) => Math.exp(-attenuation[i] * path));
}

/** Reflectance of bottomless water just below the surface, R∞ = 0.33 b_b/(a + b_b) (Morel & Prieur 1977). */
export function deepReflectance(optics: WaterOptics): Rgb {
  return perChannel((i) => {
    const backscatter = backscattering(optics, i);
    return (0.33 * backscatter) / (WATER_ABSORPTION[i] + particleAbsorption(optics) + backscatter);
  });
}

/**
 * Reflectance of water `depth` metres deep over the seabed, R = R∞ + (A − R∞)·e^{−K·path}
 * (Maritorena, Morel & Gentili 1994, whose 2KH becomes K along the refracted
 * sun path down and view path up).
 */
export function shallowReflectance(optics: WaterOptics, depth: number, viewCosine: number, sunCosine: number): Rgb {
  const path = Math.max(0, depth) * (1 / refractedCosine(viewCosine) + 1 / refractedCosine(sunCosine));
  const deep = deepReflectance(optics);
  const attenuation = diffuseAttenuation(optics);
  return perChannel((i) => deep[i] + (optics.bedAlbedo[i] - deep[i]) * Math.exp(-attenuation[i] * path));
}

export interface Point3 { x: number; y: number; z: number }

/** Distances along the ray where the shader samples the surface, m (plan §2.3: 2–4 lookups). */
export const CREST_SAMPLES = [0.25, 1, 2.5, 6] as const;
/**
 * Brightness applied to the water body's reflectance for readability (plan §2.8:
 * readability wins). Physically it is 1; the scene's lights and fixed exposure
 * were tuned for brighter, painted water, and at 1 the bed is barely visible.
 */
export const WATER_BODY_GAIN = 3;

/**
 * Share of the sunlight crossing a crest that scatters toward the viewer: a
 * rendering constant (the single-scattering phase integral is not modelled).
 */
export const CREST_SCATTER = 0.35;
/** Thickness reported when no crest lies across the ray: it never enters water, or is still under water after the last sample. */
export const OPAQUE = 1e4;
/**
 * How steep the water above the ray must stand, its rise over its thickness, for the sun to shine through it as a
 * crest: none at the first, all from the second. Calm water marched toward a low sun finds "crests" a few millimetres
 * proud of the ray over metres (slopes of a per cent or less); lit in full, they made pale regions with hard,
 * grid-aligned edges where the first step toward the sun changed sign (the patch seam, playtest 2026-10-21).
 */
export const CREST_STEEPNESS = [0.01, 0.05] as const;

/** What the march finds: the water crossed before the ray leaves the crest (OPAQUE for none) and its rise above the ray. */
export interface CrestMarch {
  thickness: number;
  rise: number;
}

/**
 * Water a ray from a surface point at `origin` crosses before it leaves the
 * back of a crest, interpolating the surface crossing between samples, and the
 * crest's height above the ray at the samples before it leaves.
 * The ray starts on `heightAt`'s own surface under the origin: the drawn
 * surface can sit a millimetre or so off the marched one (a mesh's triangles
 * across the bilinear field, the Rich look's Catmull-Rom), and a level ray
 * from just below it along a trough read as a thin crest (pale stripes).
 */
export function crestMarch(heightAt: (x: number, z: number) => number, origin: Point3, direction: Point3): CrestMarch {
  const base = heightAt(origin.x, origin.z);
  let previous = 0;
  let previousGap = 0;
  let rise = 0;
  for (const distance of CREST_SAMPLES) {
    const gap = heightAt(origin.x + direction.x * distance, origin.z + direction.z * distance) - (base + direction.y * distance);
    if (gap <= 0) return { thickness: previousGap > 0 ? previous + ((distance - previous) * previousGap) / (previousGap - gap) : OPAQUE, rise };
    previous = distance;
    previousGap = gap;
    rise = Math.max(rise, gap);
  }
  return { thickness: OPAQUE, rise };
}

/** The march's thickness alone. */
export function crestThickness(heightAt: (x: number, z: number) => number, origin: Point3, direction: Point3): number {
  return crestMarch(heightAt, origin, direction).thickness;
}

/**
 * The share of the crest light a march lets through, by the crest's steepness (`CREST_STEEPNESS`): it fades in from
 * nothing where the first step leaves the water, so the light has no edge there.
 */
export function crestShare(march: CrestMarch): number {
  if (march.thickness >= OPAQUE) return 0;
  const t = Math.min(1, Math.max(0, (march.rise / march.thickness - CREST_STEEPNESS[0]) / (CREST_STEEPNESS[1] - CREST_STEEPNESS[0])));
  return t * t * (3 - 2 * t);
}

/** CPU mirror of the crest light's march term for one channel: its share times e^(−c·thickness). */
export function crestLight(heightAt: (x: number, z: number) => number, origin: Point3, direction: Point3, attenuation: number): number {
  const march = crestMarch(heightAt, origin, direction);
  return crestShare(march) * Math.exp(-attenuation * march.thickness);
}

const glsl = (value: number) => value.toFixed(6);

/** Uniforms and functions shared by both water meshes; `waterBodyReflectance` mirrors `shallowReflectance`. */
export const waterOpticsPars = /* glsl */ `
uniform vec3 waterAttenuation;
uniform vec3 waterDiffuseAttenuation;
uniform vec3 waterDeepReflectance;
uniform vec3 waterBedAlbedo;
uniform vec3 waterSunDirection;
uniform vec3 waterSunRadiance;
uniform float waterBodyGain;

float waterFresnel( float c ) {
  return ${glsl(WATER_F0)} + ( 1.0 - ${glsl(WATER_F0)} ) * pow( 1.0 - clamp( c, 0.0, 1.0 ), 5.0 );
}

float waterRefractedCosine( float c ) {
  c = clamp( c, 0.0, 1.0 );
  return sqrt( 1.0 - ( 1.0 - c * c ) / ( ${WATER_IOR} * ${WATER_IOR} ) );
}

vec3 waterBodyReflectance( float depth, float viewCosine, float sunCosine ) {
  float path = max( depth, 0.0 ) * ( 1.0 / waterRefractedCosine( viewCosine ) + 1.0 / waterRefractedCosine( sunCosine ) );
  return waterDeepReflectance + ( waterBedAlbedo - waterDeepReflectance ) * exp( -waterDiffuseAttenuation * path );
}

// As waterBodyReflectance, with the light reaching the bed scaled by \`bedLight\` (caustics, 1 under flat water):
// R∞ (1 − e) + A · bedLight · e.
vec3 waterBodyReflectanceLit( float depth, float viewCosine, float sunCosine, float bedLight ) {
  float path = max( depth, 0.0 ) * ( 1.0 / waterRefractedCosine( viewCosine ) + 1.0 / waterRefractedCosine( sunCosine ) );
  vec3 reach = exp( -waterDiffuseAttenuation * path );
  return waterDeepReflectance * ( 1.0 - reach ) + waterBedAlbedo * bedLight * reach;
}
`;

/**
 * Mirrors `crestMarch`; needs `waterHeightAt( vec2 )` declared first. The looks and the edge band change the one
 * `float gap = … - p.y;` line, so the march and its base read the same surface.
 */
export const waterCrestPars = /* glsl */ `
float waterCrestGap( vec3 p ) {
  float gap = waterHeightAt( p.xz ) - p.y;
  return gap;
}
float waterCrestThickness( vec3 origin, vec3 direction, out float rise ) {
  const float samples[${CREST_SAMPLES.length}] = float[${CREST_SAMPLES.length}]( ${CREST_SAMPLES.map((d) => d.toFixed(2)).join(', ')} );
  // Marched from the surface it marches, under the origin (see crestThickness).
  origin.y += waterCrestGap( origin );
  float previous = 0.0;
  float previousGap = 0.0;
  rise = 0.0;
  for ( int i = 0; i < ${CREST_SAMPLES.length}; i ++ ) {
    vec3 p = origin + direction * samples[ i ];
    float gap = waterCrestGap( p );
    if ( gap <= 0.0 ) return previousGap > 0.0 ? previous + ( samples[ i ] - previous ) * previousGap / ( previousGap - gap ) : ${OPAQUE.toFixed(1)};
    previous = samples[ i ];
    previousGap = gap;
    rise = max( rise, gap );
  }
  return ${OPAQUE.toFixed(1)};
}
`;

/** The Classic foam composition in `waterBodyFragment`: the lace (or a plain tint) over the body, matte where it covers. */
export const CLASSIC_FOAM = /* glsl */ `  vec2 waterFootprint = fwidth( vWaterWorld.xz );
  float waterCover = mix( vWaterFoam, waterFoamCover( vWaterWorld.xz, vWaterFlow, vWaterFoam, waterTime, max( waterFootprint.x, waterFootprint.y ) ), waterFoamPattern );
  diffuseColor.rgb = mix( waterBody * waterBodyGain, waterFoamColor, waterCover );
  roughnessFactor = mix( roughnessFactor, 0.9, waterCover );`;

/**
 * Fragment block run after the normal is final (it replaces
 * `<emissivemap_fragment>`): the water body's colour from the depth under the
 * fragment, foam over it, and with `crestLight` the sunlight that crosses thin
 * crests when the sun is behind them. Needs `vWaterWorld`, `vWaterDepth`,
 * `vWaterFoam`, `vWaterFlow`, `waterFoamColor`, `waterTime` and `foamPatternPars`.
 * With `sheet`, GLSL run after the column's body in its lit branch: the swept barrel's lip, shaded as a thin sheet as
 * far as its weight says (its mix weighs the column, caustics and all, by 1 − the weight).
 */
export function waterBodyFragment(crestLight: boolean, caustics = false, foam = CLASSIC_FOAM, sheet = ''): string {
  // The bed seen through the fragment lies along the refracted view ray; light it with the caustic map there.
  const body = (caustics
    ? /* glsl */ `
    vec3 waterDown = refract( -waterV, waterN, ${glsl(1 / WATER_IOR)} );
    vec2 waterBedXZ = vWaterWorld.xz + waterDown.xz * ( vWaterDepth / max( 0.05, -waterDown.y ) );
    waterBody = waterBodyReflectanceLit( vWaterDepth, waterViewCos, max( 0.0, dot( waterN, waterSunDirection ) ), causticLightAt( waterBedXZ ) );`
    : /* glsl */ `
    waterBody = waterBodyReflectance( vWaterDepth, waterViewCos, max( 0.0, dot( waterN, waterSunDirection ) ) );`) + sheet;
  // Sunlight crosses the crest from its sunlit back toward the face in view, so
  // march horizontally toward the sun; a height-field crest seldom lets the
  // refracted view ray out through its back. Only a crest steep enough lets it
  // through (`crestShare`): calm water's millimetre "crests" stay dark.
  const crest = /* glsl */ `
    float waterBehind = pow( max( 0.0, dot( -waterV, waterSunDirection ) ), 4.0 );
    vec2 waterSunward = waterSunDirection.xz;
    if ( waterBehind > 0.001 && dot( waterSunward, waterSunward ) > 1e-6 ) {
      vec2 waterToSun = normalize( waterSunward );
      float waterCrestRise;
      float waterThickness = waterCrestThickness( vWaterWorld, vec3( waterToSun.x, 0.0, waterToSun.y ), waterCrestRise );
      totalEmissiveRadiance += ${glsl(CREST_SCATTER)} * ( 1.0 - vWaterFoam ) * waterBehind * ( 1.0 - waterFresnel( waterViewCos ) )
        * waterSunRadiance * exp( -waterAttenuation * waterThickness )
        * smoothstep( ${glsl(CREST_STEEPNESS[0])}, ${glsl(CREST_STEEPNESS[1])}, waterCrestRise / waterThickness );
    }`;
  return /* glsl */ `
#include <emissivemap_fragment>
{
  vec3 waterN = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
  vec3 waterV = normalize( cameraPosition - vWaterWorld );
  float waterViewCos = dot( waterN, waterV );
  vec3 waterBody = waterDeepReflectance;
  if ( waterViewCos > 0.0 ) {${body}${crestLight ? crest : ''}
  }
  // Foam is a matte network over the water (plan §2.4) that drifts with the current.
${foam}
}
`;
}

const VIEW_COS = 'float waterViewCos = dot( waterN, waterV );';
/** The view's cosine a normal tipped past the eye is turned back to: as good as grazing, and on the side where the water's body is worked out. */
export const TIPPED_VIEW_COS = 0.001;

/**
 * The Classic water's body (`waterBodyFragment`) where its normal is tipped past the eye. The upper side of the water is in view there all the same: along a
 * crest the normal between a triangle's corners, and the chop on it, lean a little further than the water that is drawn. The body's colour is not worked out
 * for such a normal and fell back to the deep water's navy: dark dashes a point high along the crest. It is leaned back just to the eye; every other point is
 * as it was. (The Rich water has its own, `waterMood.ts`; with `?tubeLook=merge` the line is that switch's.)
 */
export function withFacingNormal(fragment: string): string {
  return fragment.replace(VIEW_COS, `${VIEW_COS}
  if ( faceDirection > 0.0 && waterViewCos <= 0.0 ) {
    waterN = normalize( waterN + ( ${TIPPED_VIEW_COS} - waterViewCos ) * waterV );
    waterViewCos = ${TIPPED_VIEW_COS};
  }`);
}

export type OpticsUniforms = Record<string, { value: unknown }>;

export function createOpticsUniforms(): OpticsUniforms {
  const uniforms: OpticsUniforms = {
    waterAttenuation: { value: new Vector3() },
    waterDiffuseAttenuation: { value: new Vector3() },
    waterDeepReflectance: { value: new Vector3() },
    waterBedAlbedo: { value: new Vector3() },
    waterRockAlbedo: { value: new Vector3() },
    waterSunDirection: { value: new Vector3(0, 1, 0) },
    waterSunRadiance: { value: new Color(1, 1, 1) },
    waterBodyGain: { value: WATER_BODY_GAIN },
  };
  applyOptics(uniforms, SPOT_OPTICS.beach);
  return uniforms;
}

export function applyOptics(uniforms: OpticsUniforms, optics: WaterOptics): void {
  (uniforms.waterAttenuation.value as Vector3).fromArray(beamAttenuation(optics));
  (uniforms.waterDiffuseAttenuation.value as Vector3).fromArray(diffuseAttenuation(optics));
  (uniforms.waterDeepReflectance.value as Vector3).fromArray(deepReflectance(optics));
  (uniforms.waterBedAlbedo.value as Vector3).fromArray(optics.bedAlbedo);
  (uniforms.waterRockAlbedo.value as Vector3).fromArray(optics.rockAlbedo ?? optics.bedAlbedo);
}

/** `direction` points toward the sun (world); `radiance` is the sun light's colour × intensity. */
export function applySun(uniforms: OpticsUniforms, direction: Vector3, radiance: Color): void {
  (uniforms.waterSunDirection.value as Vector3).copy(direction).normalize();
  (uniforms.waterSunRadiance.value as Color).copy(radiance);
}
