import { Vector3 } from 'three';
import type { SpotName } from '../../wave/Bathymetry';
import { SPOT_OPTICS, WATER_ABSORPTION, WATER_IOR, diffuseAttenuation, type Rgb, type WaterOptics } from '../waterOptics';
import { lookTunePars } from './lookSwitches';

/**
 * Light through the face and every lip, under any sky (`?waterGlow=on`, round G1; docs/research/water-look-g1).
 *
 * The swept barrel's lip glow (`RICH_LIP_GLOW` in `SweptBarrelMesh.ts`; the spec's item 16, the advisor's rulings of
 * 2026-10-01) is light that enters a thin sheet's far side, scatters through it and leaves toward the viewer
 * diffusely, over a path lengthened k = 8 times its thickness and absorbed by the water alone (Pope & Fry 1997):
 * (1 − F) · E_far · e^{−a k d} / π. Thin water then glows cyan-green rather than as pale glass. Before this round only
 * the swept barrel and the spilling curl drew it, and only for the sun. This switch adds:
 * - **the face** (the tank's Rich water, in place of its crest light since round G3): round G2 rebuilt it from the water-physics advisor's
 *   read (`faceGlow` below): the sky through the crest's window along the refracted view ray, within the critical angle
 *   at its back, and the sun's forward-scattered lobe, both through the spot's own K = a + b_b over the geometric path.
 *   G1's level marches, ×8 pure-water path and rise-over-thickness guard drew a saturated blue band on every swell.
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

/** The face glow's march along a ray, m (round G2): a 0.1 m first sample for the thinnest tips, out to 5 m. */
export const GLOW_SAMPLES = [0.1, 0.25, 0.5, 0.85, 1.3, 2, 3, 5] as const;
/** The Henyey–Greenstein asymmetry for the particles' forward scatter: Petzold's mean cosine (the advisor's §1a). */
export const GLOW_HG_G = 0.924;
/** The lobe's cap, sr⁻¹: the HG peak (26.5) overshoots the measured function at the smallest angles (the advisor's risks). */
export const GLOW_HG_CAP = 5;
/** The macro face's slope over which the face glow fades in, tan 15° → tan 25°: insurance against solver noise on flat water. */
export const GLOW_FACE_SLOPE = [Math.tan((15 * Math.PI) / 180), Math.tan((25 * Math.PI) / 180)] as const;
/**
 * The face glow's diffuse attenuation where the spot's own is not its water's colour, m⁻¹ (R, G, B): the Canyon as
 * Nazaré (the owner's 2026-09-29 decision; chlorophyll 1.7 mg/m³ and a_cdm(443) 0.122 replacing the grey particle
 * absorption, the advisor's §1a table, provisional as the knowledge base's terms are).
 */
export const GLOW_ATTENUATION: Partial<Record<SpotName, Rgb>> = { canyon: [0.401, 0.147, 0.194] };

const glslVec3 = (rgb: readonly number[]) => `vec3( ${rgb.map((c) => c.toFixed(6)).join(', ')} )`;
const ABSORB = `( ${glslVec3(WATER_ABSORPTION)} * ${GLOW_PATH.toFixed(1)} )`;

/**
 * The face's glow (round G2, from the water-physics advisor's read, docs/research/water-look-g2/advisor-glow.md), in
 * place of the crest light in `waterBodyFragment`'s lit branch (round G3); `clear` the share not foam. Light reaches the eye through a clean
 * crest in two ways, and the crest's geometry decides both, so there is no tuned steepness guard:
 * - **the window:** the view ray refracted into the face (about the height field's own normal, never the ripples') is
 *   marched until it leaves the back of the crest; it leaves only within the critical angle of that back's normal
 *   (`cos 48.6° = 0.661`, softened over 0.60 → 0.72), so the sky shows through a thin top ridge or a lip-like slab and
 *   never through a swell, where the ray dives or reflects back. The sky seen is the environment along the ray out,
 *   through the path's diffuse attenuation K = a + b_b (the spot's; the Canyon's Nazaré terms, `GLOW_ATTENUATION`);
 * - **the sun's lobe:** sunlight refracted in through the back (where a ray from the pixel toward the sun leaves the
 *   crest, so the lobe does not jump where the view's march stops finding an exit; only where that back is turned
 *   from the eye: sunlight in through the face in view is already the body's colour), scattered toward the eye by the
 *   spot's particles (b, the spot's `turbidity`) with the Henyey–Greenstein phase function (g = 0.924, Petzold's mean
 *   cosine; capped at 5 sr⁻¹), over the view's path in the crest (≤ 3 m), through K along the sun's path in (its
 *   unrefracted march: an approximation) and half the view's.
 * Early-outs: the macro face under about 15° (`GLOW_FACE_SLOPE`), the underside, rays diving more than about 37° (no
 * view march), and a sun below the horizon. The path is the geometric one: no ×8 on the face.
 */
function faceGlow(clear: string): string {
  return /* glsl */ `
    // ?waterGlow=on (round G2): the sky through the crest's window, and the sun's forward-scattered lobe.
    if ( faceDirection > 0.0 && dot( waterSurfaceSlope, waterSurfaceSlope ) > ${(GLOW_FACE_SLOPE[0] ** 2).toFixed(4)} ) {
      vec3 glowNgeo = normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) );
      float glowEnter = waterLookGains.x * ${clear} * ( 1.0 - waterFresnel( dot( glowNgeo, waterV ) ) )
        * smoothstep( ${GLOW_FACE_SLOPE[0].toFixed(3)}, ${GLOW_FACE_SLOPE[1].toFixed(3)}, length( waterSurfaceSlope ) );
      vec3 glowR = refract( -waterV, glowNgeo, ${(1 / WATER_IOR).toFixed(6)} );
      // Nothing is marched where the foam covers the glow whole: its share is 0 there, whatever the march finds.
      // The view's path in the crest, and the window where it leaves the back within the critical angle.
      float glowS = -1.0;
      if ( glowEnter > 0.0 && glowR.y > -0.6 ) {
        vec3 glowExit;
        glowS = glowMarch( vWaterWorld, glowR, glowExit );
        if ( glowS > 0.0 ) {
          vec3 glowBack = glowHeightNormal( glowExit );
          float glowCosOut = dot( glowR, glowBack );
          float glowOpen = smoothstep( 0.60, 0.72, glowCosOut ) * ( 1.0 - smoothstep( 3.0, 5.0, glowS ) );
          if ( glowOpen > 0.0 ) {
            vec3 glowOut = refract( glowR, -glowBack, ${WATER_IOR.toFixed(3)} );
            vec3 glowSky = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
            #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
              if ( dot( glowOut, glowOut ) > 0.5 ) glowSky = textureCubeUV( envMap, envMapRotation * normalize( glowOut ), 0.35 ).rgb * envMapIntensity;
            #endif
            totalEmissiveRadiance += glowEnter * glowOpen * ( 1.0 - waterFresnel( dot( glowOut, glowBack ) ) ) * exp( -waterGlowAttenuation * glowS ) * glowSky;
          }
        }
      }
      // The sun's lobe: in through the back where a ray toward the sun leaves the crest, refracted there, scattered
      // toward the eye (−glowR) over the view's path in the crest (3 m where it never leaves).
      vec3 glowEntry;
      float glowSunS = glowEnter > 0.0 && waterSunDirection.y > 0.0 ? glowMarch( vWaterWorld, waterSunDirection, glowEntry ) : -1.0;
      if ( glowSunS > 0.0 ) {
        vec3 glowSunBack = glowHeightNormal( glowEntry );
        float glowSunIn = dot( waterSunDirection, glowSunBack );
        // Only through a back turned from the eye: sunlight in through the face in view is the body's own colour.
        float glowTurned = 1.0 - smoothstep( -0.05, 0.05, dot( glowSunBack, waterV ) );
        if ( glowSunIn > 0.0 && glowTurned > 0.0 ) {
          vec3 glowL = refract( -waterSunDirection, glowSunBack, ${(1 / WATER_IOR).toFixed(6)} );
          float glowHg = min( ${GLOW_HG_CAP.toFixed(1)}, ${((1 - GLOW_HG_G ** 2) / (4 * Math.PI)).toFixed(6)} / pow( ${(1 + GLOW_HG_G ** 2).toFixed(6)} - ${(2 * GLOW_HG_G).toFixed(6)} * dot( glowL, -glowR ), 1.5 ) );
          float glowView = glowS > 0.0 ? min( glowS, 3.0 ) : 3.0;
          totalEmissiveRadiance += glowEnter * glowTurned * ( 1.0 - waterFresnel( glowSunIn ) ) * waterSunRadiance
            * exp( -waterGlowAttenuation * ( glowSunS + 0.5 * glowView ) ) * glowHg * ( 1.0 - exp( -waterGlowScatter * glowView ) );
        }
      }
    }`;
}

/**
 * The glow's march and the height field's normal (round G2), before `main`: a 3D ray from the surface under `origin`, the water it
 * crosses before it leaves (−1 if it never does within 5 m, or sinks 2 m under), and the point where it leaves. Its first
 * sample is 0.1 m in, and a ray out by then crossed 0.1 m (the thinnest tips glow; G1's march called them opaque).
 */
export const faceGlowPars = /* glsl */ `
uniform vec3 waterGlowAttenuation;
uniform float waterGlowScatter;
float glowMarch( vec3 origin, vec3 dir, out vec3 exitPoint ) {
  const float samples[${GLOW_SAMPLES.length}] = float[${GLOW_SAMPLES.length}]( ${GLOW_SAMPLES.map((d) => d.toFixed(2)).join(', ')} );
  origin.y += waterCrestGap( origin );
  exitPoint = origin;
  float previous = 0.0;
  float previousGap = 0.0;
  for ( int i = 0; i < ${GLOW_SAMPLES.length}; i ++ ) {
    vec3 p = origin + dir * samples[ i ];
    float gap = waterCrestGap( p );
    if ( gap <= 0.0 ) {
      float s = i == 0 ? samples[ 0 ] : previous + ( samples[ i ] - previous ) * previousGap / ( previousGap - gap );
      exitPoint = origin + dir * s;
      return s;
    }
    if ( gap > 2.0 ) return -1.0;
    previous = samples[ i ];
    previousGap = gap;
  }
  return -1.0;
}
// The height field's normal at p (central differences over 0.15 m on the marched surface: forward ones across a
// crest's top read the far face's slope).
vec3 glowHeightNormal( vec3 p ) {
  float dx = waterCrestGap( vec3( p.x + 0.075, 0.0, p.z ) ) - waterCrestGap( vec3( p.x - 0.075, 0.0, p.z ) );
  float dz = waterCrestGap( vec3( p.x, 0.0, p.z + 0.075 ) ) - waterCrestGap( vec3( p.x, 0.0, p.z - 0.075 ) );
  return normalize( vec3( -dx / 0.15, 1.0, -dz / 0.15 ) );
}
`;

/** Where the face's crest light starts and ends in `waterBodyFragment(true, …)`. */
const CREST_START = `
    float waterBehind = pow(`;
const CREST_END = `waterCrestRise / waterThickness );
    }`;

/** The look's gains (`lookTuneUniforms`) declared once before `main`. */
export function withGains(fragment: string): string {
  return fragment.includes(lookTunePars) ? fragment : fragment.replace('void main() {', () => `${lookTunePars}\nvoid main() {`);
}

/**
 * The face's glow on the tank's Rich water program (built with `waterBodyFragment(true, …)`, rolled or not). Since
 * round G3 it replaces the face's crest light (`CREST_SCATTER` over a level march toward the sun, `CREST_STEEPNESS`'s
 * guard), which drew a cyan band along a face under a low sun behind it (docs/research/water-look-g3), rather than
 * adding to it. The lips' crest light (`richLip.ts`) and their glow stay.
 */
export function withFaceGlow(fragment: string): string {
  const start = fragment.indexOf(CREST_START);
  const end = fragment.indexOf(CREST_END);
  if (fragment.split(CREST_END).length !== 2 || fragment.split(CREST_START).length !== 2 || start < 0 || end < start) {
    throw new Error('The face glow needs the crest light once');
  }
  const clear = fragment.slice(start, end).includes('max( vWaterFoam, waterRollerCover )') ? '( 1.0 - max( vWaterFoam, waterRollerCover ) )' : '( 1.0 - vWaterFoam )';
  const replaced = fragment.slice(0, start) + faceGlow(clear) + fragment.slice(end + CREST_END.length);
  return withGains(replaced).replace('void main() {', () => `${faceGlowPars}\nvoid main() {`);
}

/**
 * The face glow's own optics (round G2), glow-only uniforms the tank's water takes when the switch is on: the spot's
 * diffuse attenuation K = a + b_b (the Canyon's with the Nazaré terms, `GLOW_ATTENUATION`) and its particle scattering
 * b (`turbidity`). Classic and the shared optics are untouched.
 */
export const faceGlowUniforms = {
  waterGlowAttenuation: { value: new Vector3(...diffuseAttenuation(SPOT_OPTICS.canyon)) },
  waterGlowScatter: { value: SPOT_OPTICS.canyon.turbidity },
};

/** The spot's glow optics: its own K, unless `GLOW_ATTENUATION` names one, and its particle scattering. */
export function applyGlowOptics(optics: WaterOptics): void {
  const spot = (Object.keys(SPOT_OPTICS) as SpotName[]).find((name) => SPOT_OPTICS[name] === optics);
  faceGlowUniforms.waterGlowAttenuation.value.fromArray((spot && GLOW_ATTENUATION[spot]) ?? diffuseAttenuation(optics));
  faceGlowUniforms.waterGlowScatter.value = optics.turbidity;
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

type Vec3 = { x: number; y: number; z: number };
const dot3 = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const scale3 = (a: Vec3, k: number): Vec3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const add3 = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const unit3 = (a: Vec3) => scale3(a, 1 / Math.hypot(a.x, a.y, a.z));
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
/** GLSL's `refract`: the zero vector past the critical angle. */
export function refract3(incident: Vec3, normal: Vec3, eta: number): Vec3 {
  const c = dot3(normal, incident);
  const k = 1 - eta * eta * (1 - c * c);
  return k < 0 ? { x: 0, y: 0, z: 0 } : add3(scale3(incident, eta), scale3(normal, -(eta * c + Math.sqrt(k))));
}

/** The Henyey–Greenstein phase function at the scattering angle's cosine, sr⁻¹, capped as the shader caps it. */
export function glowPhase(cosine: number, g = GLOW_HG_G): number {
  return Math.min(GLOW_HG_CAP, (1 - g * g) / (4 * Math.PI * (1 + g * g - 2 * g * cosine) ** 1.5));
}

/** CPU mirror of `glowMarch`: the water a ray crosses before it leaves the crest (−1 for none), and where. */
export function glowMarchCpu(heightAt: (x: number, z: number) => number, origin: Vec3, direction: Vec3): { s: number; exit: Vec3 } {
  const start = { ...origin, y: heightAt(origin.x, origin.z) };
  let previous = 0;
  let previousGap = 0;
  for (let i = 0; i < GLOW_SAMPLES.length; i += 1) {
    const p = add3(start, scale3(direction, GLOW_SAMPLES[i]));
    const gap = heightAt(p.x, p.z) - p.y;
    if (gap <= 0) {
      const s = i === 0 ? GLOW_SAMPLES[0] : previous + ((GLOW_SAMPLES[i] - previous) * previousGap) / (previousGap - gap);
      return { s, exit: add3(start, scale3(direction, s)) };
    }
    if (gap > 2) return { s: -1, exit: start };
    previous = GLOW_SAMPLES[i];
    previousGap = gap;
  }
  return { s: -1, exit: start };
}

/**
 * CPU mirror of the face glow's geometry for one surface point (`faceGlow`): seen along `toEye` (unit, from the point),
 * with the sun along `toSun` (unit). Returns the window's opening (0–1, its total internal reflection and its fade
 * with path), the view's path s (−1 for none), the lobe's phase (sr⁻¹, 0 where no back turned from the eye faces the
 * sun), the sun's path
 * in, and the face's own fade (`GLOW_FACE_SLOPE`). Colour and radiance are the
 * shader's.
 */
export function faceGlowGeometry(heightAt: (x: number, z: number) => number, point: { x: number; z: number }, toEye: Vec3, toSun: Vec3) {
  const e = 0.075;
  const normalAt = (x: number, z: number) =>
    unit3({ x: -(heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), y: 1, z: -(heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e) });
  // The shader's macro normal is the height field's slope at the pixel (central here, its Catmull-Rom there).
  const slope = { x: (heightAt(point.x + 0.05, point.z) - heightAt(point.x - 0.05, point.z)) / 0.1, z: (heightAt(point.x, point.z + 0.05) - heightAt(point.x, point.z - 0.05)) / 0.1 };
  const face = smooth(GLOW_FACE_SLOPE[0], GLOW_FACE_SLOPE[1], Math.hypot(slope.x, slope.z));
  const ngeo = unit3({ x: -slope.x, y: 1, z: -slope.z });
  const origin = { x: point.x, y: heightAt(point.x, point.z), z: point.z };
  const r = refract3(scale3(toEye, -1), ngeo, 1 / WATER_IOR);
  let s = -1;
  let open = 0;
  if (r.y > -0.6) {
    const march = glowMarchCpu(heightAt, origin, r);
    s = march.s;
    if (s > 0) {
      open = smooth(0.6, 0.72, dot3(r, normalAt(march.exit.x, march.exit.z))) * (1 - smooth(3, 5, s));
    }
  }
  let phase = 0;
  let sunPath = -1;
  if (toSun.y > 0) {
    const sun = glowMarchCpu(heightAt, origin, toSun);
    if (sun.s > 0) {
      const sunBack = normalAt(sun.exit.x, sun.exit.z);
      const away = 1 - smooth(-0.05, 0.05, dot3(sunBack, toEye));
      if (dot3(toSun, sunBack) > 0 && away > 0) {
        sunPath = sun.s;
        phase = away * glowPhase(dot3(refract3(scale3(toSun, -1), sunBack, 1 / WATER_IOR), scale3(r, -1)));
      }
    }
  }
  return { face, open, s, phase, sunPath, viewDip: Math.asin(Math.max(-1, Math.min(1, r.y))) * (180 / Math.PI) };
}
