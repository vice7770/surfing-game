import { DataTexture, EquirectangularReflectionMapping, Matrix3, Matrix4, type Scene, RepeatWrapping, TextureLoader, type Texture } from 'three';

export const DRY_SAND_COLOR = '#d6c69c';

// CC0 source maps, packed as centred luminance: Sand 03 (R), Ground 061 (G).
// https://polyhaven.com/a/sand_03 · https://ambientcg.com/view?id=Ground061
const sandDetailUrl = new URL('./textures/canyon-sand-detail.webp', import.meta.url).href;
const neutral = new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
neutral.needsUpdate = true;
const sandDetailMap: { value: Texture } = { value: neutral };
let sandDetailRequested = false;

/** Share one packed scan across Canyon's land and seabed, with neutral detail until it loads. */
export function canyonSandDetailMap(): { value: Texture } {
  if (!sandDetailRequested && typeof document !== 'undefined') {
    sandDetailRequested = true;
    new TextureLoader().load(sandDetailUrl, (texture) => {
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.anisotropy = 4;
      sandDetailMap.value = texture;
    }, undefined, () => { sandDetailRequested = false; });
  }
  return sandDetailMap;
}

/**
 * World-locked sand detail. The same coordinates apply across the waterline and as the render window moves.
 * The sand mask keeps the pattern off rock cover.
 */
export const sandTexturePars = /* glsl */ `
varying float vSeabedSand;
uniform float sandTide;
uniform sampler2D canyonSandDetail;
float sandHash( vec2 p ) {
  p = fract( p * vec2( 123.34, 456.21 ) );
  p += dot( p, p + 45.32 );
  return fract( p.x * p.y );
}
float sandValue( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = smoothstep( vec2( 0.0 ), vec2( 1.0 ), fract( p ) );
  float a = sandHash( i );
  float b = sandHash( i + vec2( 1.0, 0.0 ) );
  float c = sandHash( i + vec2( 0.0, 1.0 ) );
  float d = sandHash( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
}
vec2 sandRotate( vec2 p ) {
  // Keep the world-locked pattern from advertising the render grid's axes.
  return p * mat2( 0.83, -0.56, 0.56, 0.83 );
}
float sandMottle( vec2 p ) {
  // Two soft, incommensurate scales make clustered grains rather than a tiled
  // checker of equal-sized marks. The warp breaks up the square cells without
  // introducing screen-space detail.
  vec2 q = sandRotate( p );
  vec2 warp = vec2(
    sandValue( q * 0.72 + vec2( 11.0, -7.0 ) ),
    sandValue( q * 0.61 + vec2( -19.0, 23.0 ) )
  ) - 0.5;
  return 0.62 * sandValue( q * 1.18 + warp * 0.7 + vec2( 5.0, 17.0 ) )
    + 0.38 * sandValue( q * 3.9 - warp * 0.45 + vec2( -29.0, 13.0 ) );
}
`;

/** The visible equirectangular photo in the same frame as PhotoBackground.
 * The surf camera gets the same sky without a second render of the actor. */
export class SandSky {
  readonly uniforms = {
    beachSky: { value: null as Texture | null },
    beachSkyTurn: { value: new Matrix3() },
    beachSkyGain: { value: 0 },
  };
  private readonly rotation = new Matrix4();

  update(scene: Scene, enabled: boolean) {
    const sky = scene.background as Texture | null;
    const u = this.uniforms;
    u.beachSky.value = enabled && sky?.mapping === EquirectangularReflectionMapping ? sky : null;
    u.beachSkyGain.value = u.beachSky.value ? scene.backgroundIntensity : 0;
    u.beachSkyTurn.value.setFromMatrix4(this.rotation.makeRotationFromEuler(scene.backgroundRotation)).transpose();
  }
}

export const sandSkyPars = /* glsl */ `
uniform sampler2D beachSky;
uniform mat3 beachSkyTurn;
uniform float beachSkyGain;
`;

function reflectedLight(reflection: string) {
  return /* glsl */ `
  float moisture = sandGloss;
  float pool = 1.0 - smoothstep(0.035, 0.16, sandWaterDepth);
  float coating = moisture * pool * clamp(vSeabedSand, 0.0, 1.0);
  vec3 plane = normalize(cross(dFdx(vSeabedWorld), dFdy(vSeabedWorld)));
  if (coating > 0.001${reflection ? '' : ' && beachSkyGain > 0.0'}) {
    // Smooth where there's standing water. As it drains the scan breaks
    // through in streaks, and the sky fades in the same patches as the body.
    vec3 wave = ${reflection ? 'beachWaveAt(sandWorld, sandWaterDepth)' : 'vec3(0.0)'};
    float still = 1.0 - smoothstep(0.0, 0.035, sandWaterDepth);
    float polish = clamp(moisture + still * (0.95 * sandPatch.y + 0.22 * sandMottled), 0.0, 1.0);
    vec2 grain = vec2(sandGrain * sandGrainFade, sandMottled) * 0.006 + sandScan * 0.046;
    vec2 slope = grain * (1.3 - 0.8 * polish) - wave.xy * 0.34;
    vec3 filmNormal = normalize(plane + vec3(slope.x, 0.0, slope.y));
    float edge = 1.0 - clamp(dot(filmNormal, sandView), 0.0, 1.0);
    float sheen = coating * (0.55 + 0.45 * polish);
    vec3 reflected = reflect(-sandView, filmNormal);
    if (beachSkyGain > 0.0) {
      vec3 ray = beachSkyTurn * reflected;
      vec2 skyUv = equirectUv(normalize(vec3(ray.x, max(0.025, ray.y), ray.z)));
      vec3 sky = textureLod(beachSky, skyUv, 5.2 - 2.4 * polish).rgb * beachSkyGain;
      // The visible photograph is tone mapped and has no HDR sun disc.
      float alignment = clamp(dot(reflected, waterSunDirection), 0.0, 1.0);
      float sun = 0.45 * pow(alignment, 85.0) + 2.5 * pow(alignment, 750.0);
      sky += sun * mix(vec3(1.0, 0.53, 0.21), vec3(1.0, 0.95, 0.85), smoothstep(0.05, 0.7, waterSunDirection.y));
      diffuseColor.rgb = mix(diffuseColor.rgb, sky, sheen * (0.09 + 0.54 * edge * edge));
    }
${reflection}
  }
`;
}

/** Apply broad dune-scale variation and anti-aliased grain to `diffuseColor`. */
/** `forms`: `?beachSand=deep`'s light on the sand (`sand/DeepSand.ts`), over the painted ripples it stands for; empty without the switch. */
export function sandTextureFragment(water: boolean, reflection = '', forms = ''): string {
  const shoreline = water
    ? `
  // Use the same height and swash history as the rest of the seabed. The tide band
  // also gives the exposed lower beach some moisture before the first wave reaches it.
  float sandWaterDepth = waterHeightAt( vSeabedWorld.xz ) - vSeabedWorld.y;
  vec2 swashCell = (vSeabedWorld.xz - waterGrid.xy) / waterGrid.z;
  // Small variations in drainage follow the grain, never the active waterline.
  swashCell += vec2(sandBroad, sandMottled) * (0.12 / waterGrid.z);
  swashCell.x = waterFoldX(swashCell.x);
  vec2 swashUV = clamp(swashCell, vec2(0.0), waterGridSize - 1.0);
  ivec2 lo = ivec2(floor(swashUV));
  ivec2 hi = min(lo + 1, ivec2(waterGridSize) - 1);
  vec4 retained = vec4(
    texelFetch(waterWetSand, lo, 0).r, texelFetch(waterWetSand, ivec2(hi.x, lo.y), 0).r,
    texelFetch(waterWetSand, ivec2(lo.x, hi.y), 0).r, texelFetch(waterWetSand, hi, 0).r);
  vec2 blend = fract(swashUV);
  blend = mix(blend, smoothstep(vec2(0.0), vec2(1.0), blend), 0.6);
  vec2 along = vec2(1.0 - blend.x, blend.x);
  vec4 weights = vec4(along * (1.0 - blend.y), along * blend.y);
  // A clamped last texel must not paint an endless wet stripe up the dry beach.
  float inland = vSeabedWorld.z - (waterGrid.y + waterGrid.z * (waterGridSize.y - 1.0));
  weights *= 1.0 - smoothstep(0.0, waterGrid.z, inland);
  float sandSwash = dot(weights, retained);
  // The wetness grid interpolates across the leading edge. Saturate the ground
  // under the thin wash before the beach water becomes opaque at 7.5 cm.
  float sandWash = smoothstep( 0.0, 0.009, sandWaterDepth );
  float sandSurfaceDamp = max( sandSwash, sandWash ) * ( 1.0 - smoothstep( 0.075, 0.14, sandWaterDepth ) );
  float sandWet = max( sandTideDamp, max( sandSwash, sandWash ) );
  float sandExposed = 1.0 - smoothstep( 0.008, 0.075, sandWaterDepth );`
    : '  float sandSurfaceDamp = 0.0;\n  float sandWet = sandTideDamp;\n  float sandExposed = 1.0;';
  return /* glsl */ `
{
  vec2 sandWorld = vSeabedWorld.xz;
  float sandBroad = 2.0 * sandValue( sandWorld / 7.0 + vec2( 17.0, -31.0 ) ) - 1.0;
  // A slower, independent field keeps the Canyon from reading as one flat
  // colour band when the camera is low over the beach.
  float sandLow = 2.0 * sandValue( sandWorld / 15.0 + vec2( -43.0, 29.0 ) ) - 1.0;
  // Sub-metre mottling gives the walking camera a believable bed of gathered
  // grains. It is deliberately smooth so it cannot shimmer into a pixel grid.
  float sandMottled = 2.0 * sandMottle( sandWorld ) - 1.0;
  vec2 sandGrainCoord = sandRotate( sandWorld * 26.0 );
  float sandGrainWidth = max( fwidth( sandGrainCoord.x ), fwidth( sandGrainCoord.y ) );
  float sandGrain = 2.0 * sandValue( sandGrainCoord + vec2( 41.0, -17.0 ) ) - 1.0;
  // Fade detail once the pixel footprint is large relative to its texel scale.
  float sandGrainFade = 1.0 - smoothstep( 0.45, 1.8, sandGrainWidth );
  float sandMottleFade = 1.0 - smoothstep( 3.5, 14.0, sandGrainWidth );
  float sandHeight = vSeabedWorld.y - sandTide + 0.035 * sandBroad + 0.012 * sandMottled;
  float sandTideDamp = 1.0 - smoothstep( -0.09, 0.16, sandHeight );
${shoreline}
  float sandDetail = 0.028 * sandMottled * sandMottleFade + 0.024 * sandGrain * sandGrainFade;
  // Break up the drying margin without shifting the waterline or fully wet sand.
  float sandMargin = sandSurfaceDamp * ( 1.0 - sandSurfaceDamp );
  float sandDamp = max( 0.38 * sandTideDamp, sandSurfaceDamp + 0.72 * sandMargin * sandMottled );
  // The R/G channels are centred luminance from two scans of beach sand.
  // Both repeat on the same metre grid, with a slow warp to soften repetition.
  vec2 sandScanUV = sandRotate( sandWorld ) / 2.0 + 0.10 * vec2( sandBroad, sandLow );
  vec2 sandScan = texture2D( canyonSandDetail, sandScanUV ).rg - 128.0 / 255.0;
  // A second orientation at a larger scale keeps patches visible at walking distance.
  // Stretch the larger deposits along the beach and bend them around small ridges.
  vec2 sandPatchUV = sandWorld * vec2( 0.085, 0.32 ) + 0.13 * vec2( sandLow, sandBroad );
  sandPatchUV.y += 0.024 * sandMottled;
  vec2 sandPatch = texture2D( canyonSandDetail, sandPatchUV ).rg - 128.0 / 255.0;
  float sandScannedDetail = mix( 0.78 * sandScan.x + 0.72 * sandPatch.x,
                                0.43 * sandScan.y + 0.28 * sandPatch.y, sandDamp );
  // Approximate relief from the dry scan's change toward the sun over 1.5 cm.
  // The scan is luminance, so limit the apparent slope at dark mineral flecks.
  vec2 sandSunStep = sandRotate( waterSunDirection.xz ) * 0.0075;
  float sandSunSample = texture2D( canyonSandDetail, sandScanUV + sandSunStep ).r - 128.0 / 255.0;
  float sandRelief = clamp( sandScan.x - sandSunSample, -0.18, 0.18 );
  sandScannedDetail += sandRelief * sandGrainFade * ( 1.0 - sandWet );
  vec3 sandDryTone = vec3( 1.0, 0.985, 0.94 ) + sandLow * vec3( 0.026, 0.020, 0.012 );
  vec3 sandWetTone = vec3( 0.63, 0.56, 0.49 ) + sandLow * vec3( 0.018, 0.014, 0.010 );
  vec3 sandTone = mix( sandDryTone, sandWetTone, sandDamp );
  // Wet sand keeps its broad colour shift but loses the dry granular sparkle.
  sandTone *= 1.0 + 0.065 * sandBroad + sandScannedDetail + sandDetail * mix( 1.0, 0.20, sandWet );
  // Broken, wind-scoured ridges above the wash. Warp the crest spacing
  // with the same metre-scale patches and fade before the ridges alias.
  vec2 drift = sandRotate(sandWorld);
  float phase = drift.y * 24.0 + drift.x * 2.8 + 5.2 * sandMottled + 12.0 * sandBroad;
  float ripples = (sin(phase) + 0.25 * sin(2.0 * phase + 1.3)) * (1.0 - smoothstep(0.4, 2.5, fwidth(phase)));
  float dry = 1.0 - smoothstep(0.02, 0.48, sandWet);
  sandTone *= 1.0 + dry * (${forms ? '0.0' : '0.043'} * ripples * smoothstep(-0.2, 0.50, sandBroad + 0.32 * sandMottled)
    + 0.065 * sandMottled * sandMottleFade);
  // A thin film catches sky light at grazing angles while the swash drains.
  vec3 sandView = normalize( cameraPosition - vSeabedWorld );
  float sandGrazing = 1.0 - clamp( sandView.y, 0.0, 1.0 );
  ${water ? `
  // The moisture field decays exponentially over 40 s. Its eighth power
  // gives the draining mirror film a 5 s lifetime without a second texture.
  // Shallow hollows stay glossy after adjacent ridges have become matte.
  // Decay at the four nodes *before* blending. Applying the power to
  // interpolated coverage makes the wet margin trace square cell edges.
  float hollows = clamp(0.46 * sandMottled - 1.9 * sandPatch.y - 0.58 * sandScan.y, -0.55, 0.55);
  float drained = dot(weights, pow(retained, vec4(8.0)));
  drained += 2.2 * hollows * drained * (1.0 - drained);
  float sandGloss = max(sandWash, clamp(0.13 * sandSwash + 0.87 * drained, 0.0, 1.0));
  if (beachSkyGain <= 0.0) sandTone += vec3(0.16, 0.24, 0.38) * sandExposed * sandGloss * sandGrazing * sandGrazing;` : ''}
  diffuseColor.rgb *= mix( vec3( 1.0 ), sandTone, clamp( vSeabedSand, 0.0, 1.0 ) );${forms}
${water ? reflectedLight(reflection) : ''}
}
`;
}
