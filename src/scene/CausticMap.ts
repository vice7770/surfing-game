import {
  AdditiveBlending, Camera, Color, DoubleSide, HalfFloatType, Mesh, NoToneMapping, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, Vector3, Vector4,
  WebGLRenderTarget, type Texture, type WebGLRenderer,
} from 'three';
import { chopFieldUniforms, waterChopCascadePars, waterChopPars } from './waterChop';
import { WATER_IOR } from './waterOptics';
import { waterFoldPars } from './water/waterFold';
import { fresnelTransmission } from './causticMath';
import { lookSwitchState, onLookSwitchChange } from './water/lookSwitches';

/**
 * The map covers a square of CAUSTIC_WINDOW metres around the view, refracted through
 * VERTICES × VERTICES rays into TARGET × TARGET pixels: fine enough (about
 * 0.13 m) to resolve the wind chop's shortest ripples, which make most of the
 * visible caustics; the solver's own waves are too long to focus in the surf
 * zone's few metres of water. Its light fades out over the outer EDGE share.
 */
export const CAUSTIC_WINDOW = 48;
const VERTICES = 384;
const TARGET = 512;
const EDGE = 0.2;
/** The brightest a fold of rays may paint the bed, relative to flat water. */
export const CAUSTIC_PEAK = 16;

/** Surface uniforms the pass reads: the same objects the water mesh renders from. */
export interface CausticSource {
  waterTime: { value: number };
  waterChop: { value: number };
  waterSurface: { value: Texture };
  waterBed: { value: Texture };
  waterGrid: { value: Vector4 };
  waterGridSize: { value: { x: number; y: number } };
  waterSunDirection: { value: { x: number; y: number; z: number } };
}

/**
 * What a material needs to light its bed with the map: the texture, its world rectangle (x, z, width, length) and
 * strength (0 off); with `?causticSun=on` (round G4), the direct sun's share of the bed's light per channel.
 */
export interface CausticUniforms {
  causticMap: { value: Texture | null };
  causticDomain: { value: Vector4 };
  causticStrength: { value: number };
  causticSunShare: { value: Vector3 };
}

export function createCausticUniforms(): CausticUniforms {
  return { causticMap: { value: null }, causticDomain: { value: new Vector4(0, 0, 1, 1) }, causticStrength: { value: 0 }, causticSunShare: { value: new Vector3(1, 1, 1) } };
}

/** The share of a uniform sky's light that crosses a level water surface (the water-physics advisor's §2, computed). */
export const SKY_TRANSMISSION = 0.934;

/**
 * `?causticSun=on` (round G4, the water-physics advisor's §3B): the direct sun's share of the light reaching the bed per
 * channel, s = D / (D + 0.934·S), where D = E_sun · sin h · T(sin h) is the sun's light through the level surface and S
 * the sky's horizontal light. `sun` is the sun's irradiance normal to it, `sky` the sky's on the level, in one unit
 * (a photo's `skies.json` values, or the painted sky's lights); `sine` the water's own sun height, sin h.
 */
export function causticSunShare(sun: readonly number[], sky: readonly number[], sine: number, out = new Vector3()): Vector3 {
  const through = Math.max(0, sine) * fresnelTransmission(Math.max(0, sine));
  const share = (c: number) => {
    const direct = Math.max(0, sun[c]) * through;
    const total = direct + SKY_TRANSMISSION * Math.max(0, sky[c]);
    return total > 0 ? direct / total : 0;
  };
  return out.set(share(0), share(1), share(2));
}

/** GLSL: relative sunlight on the bed at world `xz` from the caustic map (1 where there is no map). */
export const causticLookupPars = /* glsl */ `
uniform sampler2D causticMap;
uniform vec4 causticDomain;
uniform float causticStrength;

float causticLightAt( vec2 xz ) {
  if ( causticStrength <= 0.0 ) return 1.0;
  vec2 uv = ( xz - causticDomain.xy ) / causticDomain.zw;
  if ( uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0 ) return 1.0;
  vec2 edge = min( uv, 1.0 - uv ) / ${EDGE.toFixed(2)};
  float fade = smoothstep( 0.0, 1.0, min( edge.x, edge.y ) );
  return mix( 1.0, min( texture( causticMap, uv ).r, ${CAUSTIC_PEAK.toFixed(1)} ), causticStrength * fade );
}
`;

/**
 * `?causticSun=on`'s blur at a low sun (round G5b): the rms slope of the wind chop the map's sun channel is spread by,
 * the advisor's σ (about 0.5 m at 3 m of water and a 6° sun). The map is drawn through the chop it resolves; this
 * stands for the smear of the refracted sun's own direction by the slopes it does not.
 */
export const CAUSTIC_SUN_CHOP_SLOPE = 0.08;
/** The map's texel (m): a blur narrower than half of one is skipped. */
export const CAUSTIC_TEXEL = CAUSTIC_WINDOW / TARGET;

/**
 * The blur's radius (m) on a bed `depth` under the water, the sun `sunCosine` over the horizon's normal (its sine of
 * elevation): σ·depth·(1 − cos i / (n cos t))·sec² t, t the refracted sun's angle from the vertical. The GLSL
 * `causticSunRadius` is this.
 */
export function causticSunBlurRadius(sunCosine: number, depth: number, slope = CAUSTIC_SUN_CHOP_SLOPE): number {
  const ci = Math.min(1, Math.max(0, sunCosine));
  const st = Math.sqrt(1 - ci * ci) / WATER_IOR;
  const ct = Math.sqrt(1 - st * st);
  return slope * depth * (1 - ci / (WATER_IOR * ct)) / (ct * ct);
}

/**
 * GLSL, `?causticSun=on`'s blur at a low sun (round G5b), after `causticSunPars`; the caller passes the depth and the
 * sun's height (`waterSunDirection.y`), so it reads no uniform of the water's: the sun channel averaged over a nine-tap disc of `causticSunRadius`, the chop's smear of the
 * refracted sun on a bed that deep. At a high sun or in shallow water the radius falls under half a texel and the map
 * is read once, as G4 read it.
 */
export const causticSunBlurPars = /* glsl */ `
// ?causticSun=on (round G5b): the sun channel blurred by the chop's smear of a low sun.
float causticSunRadius( float depth, float sunCosine ) {
  float ci = clamp( sunCosine, 0.0, 1.0 );
  float st = sqrt( 1.0 - ci * ci ) / ${WATER_IOR.toFixed(6)};
  float ct = sqrt( 1.0 - st * st );
  return ${CAUSTIC_SUN_CHOP_SLOPE.toFixed(4)} * depth * ( 1.0 - ci / ( ${WATER_IOR.toFixed(6)} * ct ) ) / ( ct * ct );
}
float causticSunBlurAt( vec2 uv, float radius ) {
  float c = min( texture( causticMap, uv ).g, ${CAUSTIC_PEAK.toFixed(1)} );
  if ( radius < ${(0.5 * CAUSTIC_TEXEL).toFixed(6)} ) return c;
  vec2 r = radius / causticDomain.zw;
  float sum = c;
  for ( int k = 0; k < 8; k ++ ) {
    float a = 2.39996 * float( k );
    float d = sqrt( ( float( k ) + 0.5 ) / 8.0 );
    sum += min( texture( causticMap, uv + r * d * vec2( cos( a ), sin( a ) ) ).g, ${CAUSTIC_PEAK.toFixed(1)} );
  }
  return sum / 9.0;
}
float causticSunMapAt( vec2 xz, float depth, float sunCosine ) {
  if ( causticStrength <= 0.0 ) return 1.0;
  vec2 uv = ( xz - causticDomain.xy ) / causticDomain.zw;
  if ( uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0 ) return 1.0;
  vec2 edge = min( uv, 1.0 - uv ) / ${EDGE.toFixed(2)};
  float fade = smoothstep( 0.0, 1.0, min( edge.x, edge.y ) );
  return mix( 1.0, causticSunBlurAt( uv, causticSunRadius( depth, sunCosine ) ), causticStrength * fade );
}
vec3 causticSunLightAt( vec2 xz, float depth, float sunCosine ) {
  return 1.0 + causticSunShare * ( causticSunMapAt( xz, depth, sunCosine ) - 1.0 );
}
`;

/** The bed's light under `?causticSun=on`, through the low sun's blur (round G5b). */
export const CAUSTIC_SUN_BED_LIGHT = 'causticSunLightAt( waterBedXZ, vWaterDepth, waterSunDirection.y )';

/** Where `causticSunPars` goes in a program that has `causticLookupPars`: before its function, after its uniforms. */
const LOOKUP_START = 'float causticLightAt( vec2 xz ) {';

/**
 * GLSL, `?causticSun=on` (round G4): the map's sun-weighted channel (.g) at world `xz` as `causticLightAt` reads .r, and
 * the bed's light with it focusing only the direct sun's share, 1 + s·(C − 1), per channel (the advisor's §3B).
 */
export const causticSunPars = /* glsl */ `
// ?causticSun=on (round G4): caustics that follow the sun.
uniform vec3 causticSunShare;
float causticSunMapAt( vec2 xz ) {
  if ( causticStrength <= 0.0 ) return 1.0;
  vec2 uv = ( xz - causticDomain.xy ) / causticDomain.zw;
  if ( uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0 ) return 1.0;
  vec2 edge = min( uv, 1.0 - uv ) / ${EDGE.toFixed(2)};
  float fade = smoothstep( 0.0, 1.0, min( edge.x, edge.y ) );
  return mix( 1.0, min( texture( causticMap, uv ).g, ${CAUSTIC_PEAK.toFixed(1)} ), causticStrength * fade );
}
vec3 causticSunLightAt( vec2 xz ) {
  return 1.0 + causticSunShare * ( causticSunMapAt( xz ) - 1.0 );
}
`;

/**
 * The scalar `waterBodyReflectanceLit` (`waterOptics.ts`): its vec3 overload is a copy of it as the program has it, so a
 * rewrite run before (the rock bed's albedo) carries over.
 */
const BODY_LIT = 'vec3 waterBodyReflectanceLit( float depth, float viewCosine, float sunCosine, float bedLight ) {';

/**
 * `?causticSun=on` on a Rich program that lights its bed through the water (`waterBodyFragment(…, true, …)`): the bed's
 * light from the sun-weighted channel, focusing only the direct sun's share. Run after any rewrite that reads the bed's
 * light (`?bedDetail=on`'s factor multiplies the vec3 as it did the float). The bed's light is read through the low
 * sun's blur (round G5b, `causticSunBlurPars`) at the water's depth over the bed (`vWaterDepth`).
 */
export function withCausticSun(fragment: string): string {
  for (const marker of [LOOKUP_START, BODY_LIT, 'causticLightAt( waterBedXZ )', 'vWaterDepth', 'waterSunDirection']) {
    if (!fragment.includes(marker)) throw new Error(`causticSun: no ${marker} in the program`);
  }
  const start = fragment.indexOf(BODY_LIT);
  const end = fragment.indexOf('\n}\n', start) + 3;
  const scalar = fragment.slice(start, end);
  const overload = `// ?causticSun=on (round G4): the bed's light per channel.\n${scalar.replace('float bedLight )', 'vec3 bedLight )')}`;
  return fragment
    .replace(LOOKUP_START, () => `${causticSunPars}${causticSunBlurPars}\n${LOOKUP_START}`)
    .replace(BODY_LIT, () => `${overload}${BODY_LIT}`)
    .split('causticLightAt( waterBedXZ )').join(CAUSTIC_SUN_BED_LIGHT);
}

/**
 * The map's programs. With `sunWeighted` (`?causticSun=on`, round G4, the advisor's §3A) each ray also carries its
 * Fresnel transmission over flat water's, and nothing through a facet turned from the sun, into the green channel; red
 * stays today's, so Classic and every reader without the switch read the same light. Off, today's programs, byte for byte.
 */
function vertexShaderFor(sunWeighted: boolean): string {
  return /* glsl */ `
uniform sampler2D waterSurface;
uniform sampler2D waterBed;
uniform vec4 waterGrid;
uniform vec2 waterGridSize;
uniform vec3 waterSunDirection;
uniform vec4 causticDomain;
varying vec2 vFlat;
varying vec2 vLit;
varying float vSunlit;${sunWeighted ? '\nvarying float vWeight;' : ''}
${waterChopPars}
${waterChopCascadePars}

// The water mesh's bilinear lookups (WaterSurface.ts), mirrored past the side edges as the water is drawn there.
${waterFoldPars}${sunWeighted ? TRANSMISSION : ''}
float heightAt( vec2 xz ) {
  vec2 g = ( xz - waterGrid.xy ) / waterGrid.z;
  g.x = waterFoldX( g.x );
  if ( g.y < 0.0 || g.y >= waterGridSize.y - 1.0 ) return 0.0;
  ivec2 c = ivec2( floor( g ) );
  c.x = min( c.x, int( waterGridSize.x ) - 2 );
  vec2 t = g - vec2( c );
  float top = mix( texelFetch( waterSurface, c, 0 ).r, texelFetch( waterSurface, c + ivec2( 1, 0 ), 0 ).r, t.x );
  float bottom = mix( texelFetch( waterSurface, c + ivec2( 0, 1 ), 0 ).r, texelFetch( waterSurface, c + ivec2( 1, 1 ), 0 ).r, t.x );
  return mix( top, bottom, t.y );
}

float bedAt( vec2 xz ) {
  vec2 g = ( xz - waterGrid.xy ) / waterGrid.z;
  g = clamp( vec2( waterFoldX( g.x ), g.y ), vec2( 0.0 ), waterGridSize - 1.0 );
  ivec2 c = min( ivec2( floor( g ) ), ivec2( waterGridSize ) - 2 );
  vec2 t = g - vec2( c );
  float top = mix( texelFetch( waterBed, c, 0 ).r, texelFetch( waterBed, c + ivec2( 1, 0 ), 0 ).r, t.x );
  float bottom = mix( texelFetch( waterBed, c + ivec2( 0, 1 ), 0 ).r, texelFetch( waterBed, c + ivec2( 1, 1 ), 0 ).r, t.x );
  return mix( top, bottom, t.y );
}

void main() {
  vec2 xz = causticDomain.xy + uv * causticDomain.zw;
  float surface = heightAt( xz );
  float depth = surface - bedAt( xz );
  vec2 stepX = vec2( waterGrid.z, 0.0 );
  vec2 stepZ = vec2( 0.0, waterGrid.z );
  float slopeX = ( heightAt( xz + stepX ) - heightAt( xz - stepX ) ) / ( 2.0 * waterGrid.z );
  float slopeZ = ( heightAt( xz + stepZ ) - heightAt( xz - stepZ ) ) / ( 2.0 * waterGrid.z );
  // The drawn surface's normal: the solver's waves and the shading chop together.
  // Rich's two cascades where they run; else the Classic patch or the analytic waves, as before.
  vec2 chop = waterChop * ( waterChopCascades > 0.5 ? waterChopCascadeSlope( xz ) : waterChopSlope( xz, waterTime ) );
  vec3 normal = normalize( vec3( -slopeX - chop.x, 1.0, -slopeZ - chop.y ) );
  vec3 incident = -normalize( waterSunDirection );
  vec3 ray = refract( incident, normal, ${(1 / WATER_IOR).toFixed(6)} );
  vec3 flatRay = refract( incident, vec3( 0.0, 1.0, 0.0 ), ${(1 / WATER_IOR).toFixed(6)} );
  float below = max( depth, 0.0 );
  // causticMath.bedHit: across the water to the bed below the entry point.
  vLit = xz + ray.xz * ( below / max( 1e-3, -ray.y ) );
  vFlat = xz + flatRay.xz * ( below / max( 1e-3, -flatRay.y ) );
  // Dry land and the thinnest water pass the sun straight down, as flat water would (light 1): they once drew no
  // light at all, which blacked the water's edge and dimmed the beach inside the window (the shoreline fix).
  vSunlit = incident.y < 0.0 ? 1.0 : 0.0;${sunWeighted ? SUN_WEIGHT : ''}
  gl_Position = vec4( ( vLit - causticDomain.xy ) / causticDomain.zw * 2.0 - 1.0, 0.0, 1.0 );
}
`;
}

/** GLSL: exact unpolarised Fresnel transmission, air to water (`causticMath.fresnelTransmission`). */
const TRANSMISSION = /* glsl */ `
float causticTransmission( float c ) {
  c = clamp( c, 0.0, 1.0 );
  float st = sqrt( 1.0 - c * c ) / ${WATER_IOR.toFixed(6)};
  float ct = sqrt( 1.0 - st * st );
  float rs = ( c - ${WATER_IOR.toFixed(6)} * ct ) / ( c + ${WATER_IOR.toFixed(6)} * ct );
  float rp = ( ${WATER_IOR.toFixed(6)} * c - ct ) / ( ${WATER_IOR.toFixed(6)} * c + ct );
  return 1.0 - 0.5 * ( rs * rs + rp * rp );
}`;

/**
 * The ray's weight (`causticMath.causticWeight`): T(N·L) / T(sin h), 0 where N·L ≤ 0. Dry land and water under 2 cm
 * keep weight 1, as flat water does (the shoreline fix's rule: the waterline is never dark), reaching the full weight
 * by 15 cm [a G4 choice, not the advisor's].
 */
const SUN_WEIGHT = /* glsl */ `
  float sunCos = dot( normal, -incident );
  float sunFlat = causticTransmission( max( -incident.y, 1e-4 ) );
  vWeight = vSunlit * mix( 1.0, sunCos > 0.0 ? causticTransmission( sunCos ) / sunFlat : 0.0, smoothstep( 0.02, 0.15, below ) );`;

function fragmentShaderFor(sunWeighted: boolean): string {
  return /* glsl */ `
varying vec2 vFlat;
varying vec2 vLit;
varying float vSunlit;${sunWeighted ? '\nvarying float vWeight;' : ''}

void main() {
  // A patch's area under flat water over its area now (causticMath.causticProfile), summed by blending.
  vec2 fx = dFdx( vFlat );
  vec2 fy = dFdy( vFlat );
  vec2 lx = dFdx( vLit );
  vec2 ly = dFdy( vLit );
  float flatArea = abs( fx.x * fy.y - fx.y * fy.x );
  float litArea = abs( lx.x * ly.y - lx.y * ly.x );
  ${sunWeighted
    ? `float lit = flatArea / max( litArea, flatArea / ${CAUSTIC_PEAK.toFixed(1)} );
  gl_FragColor = vec4( vSunlit * lit, vWeight * lit, 0.0, 1.0 );`
    : `gl_FragColor = vec4( vSunlit * flatArea / max( litArea, flatArea / ${CAUSTIC_PEAK.toFixed(1)} ), 0.0, 0.0, 1.0 );`}
}
`;
}

/** Light under 1.25 m of water comes in from at most 1.4 m beside a pixel (the refracted eye's slant); and the window's own snap. */
const REACH_ROOM = 2;

/**
 * Caustics from the real surface (plan §2.5, G5): each frame the drawn
 * surface around the view (the solver's heights and the wind chop's normals)
 * refracts a grid of sun rays onto the seabed into a float map, lit by how
 * much the surface's curvature gathers or spreads them. Water and seabed
 * materials read it through `causticLookupPars`; its strength is 0 when no
 * map is drawn.
 */
export class CausticMap {
  private readonly target = new WebGLRenderTarget(TARGET, TARGET, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false });
  private readonly scene = new Scene();
  private readonly camera = new Camera();
  private readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly clearColor = new Color();
  /** The sky's light for `?causticSun=on`'s share: the sun's per channel, normal to it, and the sky's on the level. */
  private sun: readonly number[] = [1, 1, 1];
  private sky: readonly number[] = [0.5, 0.5, 0.5];
  private compiledSun = lookSwitchState.causticSun;
  private readonly stopListening: () => void;

  constructor(private readonly source: CausticSource, readonly uniforms: CausticUniforms = createCausticUniforms()) {
    const material = new ShaderMaterial({
      uniforms: { ...(source as unknown as Record<string, { value: unknown }>), ...chopFieldUniforms, causticDomain: uniforms.causticDomain },
      vertexShader: vertexShaderFor(this.compiledSun),
      fragmentShader: fragmentShaderFor(this.compiledSun),
      blending: AdditiveBlending,
      // Where rays cross, their patches fold over and face the other way: draw both faces.
      side: DoubleSide,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
    this.mesh = new Mesh(new PlaneGeometry(1, 1, VERTICES - 1, VERTICES - 1), material);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
    // `?causticSun=on` (round G4): the map's programs with the sun's weights, and back.
    this.stopListening = onLookSwitchChange(() => {
      if (this.compiledSun === lookSwitchState.causticSun) return;
      this.compiledSun = lookSwitchState.causticSun;
      material.vertexShader = vertexShaderFor(this.compiledSun);
      material.fragmentShader = fragmentShaderFor(this.compiledSun);
      material.needsUpdate = true;
    });
  }

  /**
   * The sky lighting the scene, for `?causticSun=on`'s share (`causticSunShare`): the sun's irradiance normal to it per
   * channel and the sky's horizontal irradiance (one value, grey, or per channel), in one unit.
   */
  setSkyLight(sun: readonly number[], sky: number | readonly number[]): void {
    this.sun = [...sun];
    this.sky = typeof sky === 'number' ? [sky, sky, sky] : [...sky];
  }

  /**
   * The place it would light around (x, z), with room for the light a pixel at its edge takes from the bed beside it.
   * A picture that shows no bed there needs no map: outside it the readers' light is the flat water's, as without one.
   */
  static reach(x: number, z: number): { x0: number; z0: number; x1: number; z1: number } {
    const half = CAUSTIC_WINDOW / 2 + REACH_ROOM;
    return { x0: x - half, z0: z - half, x1: x + half, z1: z + half };
  }

  /** Draw the map around world point (x, z) for the surface as it stands, and light the readers with it. */
  render(renderer: WebGLRenderer, focusX: number, focusZ: number): void {
    // Snap the window to its pixels so the pattern does not swim as the view moves.
    const pixel = CAUSTIC_WINDOW / TARGET;
    const x = Math.round((focusX - CAUSTIC_WINDOW / 2) / pixel) * pixel;
    const z = Math.round((focusZ - CAUSTIC_WINDOW / 2) / pixel) * pixel;
    this.uniforms.causticDomain.value.set(x, z, CAUSTIC_WINDOW, CAUSTIC_WINDOW);
    const previousTarget = renderer.getRenderTarget();
    const previousTone = renderer.toneMapping;
    renderer.getClearColor(this.clearColor);
    const previousAlpha = renderer.getClearAlpha();
    renderer.toneMapping = NoToneMapping;
    renderer.setRenderTarget(this.target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, false, false);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(previousTarget);
    renderer.setClearColor(this.clearColor, previousAlpha);
    renderer.toneMapping = previousTone;
    this.uniforms.causticMap.value = this.target.texture;
    this.uniforms.causticStrength.value = 1;
    // The share follows the water's own sun (a dev page may raise or lower it past the sky's), each frame: a few flops.
    if (this.compiledSun) causticSunShare(this.sun, this.sky, this.source.waterSunDirection.value.y, this.uniforms.causticSunShare.value);
  }

  /** Stop lighting the readers (the map is not drawn this frame). */
  disable(): void {
    this.uniforms.causticStrength.value = 0;
  }

  dispose(): void {
    this.stopListening();
    this.target.dispose();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }

}
