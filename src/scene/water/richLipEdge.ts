import { BufferAttribute, type BufferGeometry, type WebGLProgramParametersWithUniforms } from 'three';
import { POOL_CURL_ROWS, POOL_CURL_SPEED } from '../../wave/pool/PoolCurtain';
import { foamAlbedoColour, onFoamAlbedoChange } from './foamAlbedo';
import { buildLipSlabBody } from './richLip';
import { rippleTexture } from './rippleTexture';
import { WATER_ABSORPTION } from '../waterOptics';
import { STREAK_STRETCH } from './streaks';
import { waterSpecularPars } from './specular';

// A two-metre tile stretched along the advancing sheet.
const FACE_STREAK_TILE = 2;
export const LIP_TILE_LENGTH = FACE_STREAK_TILE * STREAK_STRETCH;

// The pool trough is about 0.4 m below still water. Fade the plunging
// lip into the landing foam and turn its spray upward as it reaches it.
export const IMPACT_DEPTH = 0.36;
// The foam stays about as broad as the falling jet as the water supply thins.
export const CHURN_WIDTH = 0.105;

/**
 * PoolCurtain writes one strip per station, from its free rim back to the crest.
 * X and Z measure arclength from the tip and crest respectively. The crest
 * is always wet, even when the last parcels thin and drop. Y is the rolling
 * texture phase in the moving crest frame, wrapped once per tile for precision.
 */
export function shadeLipEdge(geometry: BufferGeometry, seaTime: number, speed = POOL_CURL_SPEED): void {
  const pos = geometry.getAttribute('position');
  const edge = new Float32Array(pos.count * 3);
  const tile = LIP_TILE_LENGTH;
  const phase = ((seaTime * speed) / tile) % 1;
  for (let start = 0; start < pos.count; start += POOL_CURL_ROWS) {
    const end = Math.min(start + POOL_CURL_ROWS, pos.count);
    const root = pos.getZ(end - 1);
    for (let i = start; i < end; i++) {
      if (i > start) edge[3 * i] = edge[3 * (i - 1)] + Math.hypot(pos.getY(i) - pos.getY(i - 1), pos.getZ(i) - pos.getZ(i - 1));
      edge[3 * i + 1] = (pos.getZ(i) - root) / tile - phase;
    }
    const back = edge[3 * (end - 1)];
    for (let i = start; i < end; i++) edge[3 * i + 2] = back - edge[3 * i];
  }
  geometry.setAttribute('lipEdge', new BufferAttribute(edge, 3));
}

const freshFoam = { value: foamAlbedoColour() };
onFoamAlbedoChange(() => freshFoam.value.copy(foamAlbedoColour()));
export const lipEdgeUniforms = { waterRippleMap: { get value() { return rippleTexture(); } }, lipFreshFoam: freshFoam };

/**
 * Aerated fingers stretch back from the tip. Their width and reach follow the
 * moving water. The shorter scales travel with the rim, so fast falling water
 * doesn't strobe as grain passes a pixel. Every tap is mip-filtered. The edge
 * stays on the contact mesh. Tiny gaps open within its last 3 cm.
 */
const edge = /* glsl */ `
  float lipDistance = vLipEdge.x;
  vec2 lipUV = vec2( vLipWorld.x, vLipEdge.x );
  vec2 lipFold = texture( waterRippleMap, vec2( 0.15 * lipUV.x, 0.23 * lipUV.y + vLipEdge.y ) ).xy;
  vec2 lipRoll = texture( waterRippleMap, vec2( 0.36 * lipUV.x, 0.19 * lipUV.y - vLipEdge.y ) + 0.19 * lipFold ).xy;
  vec2 lipTear = texture( waterRippleMap, lipUV * vec2( 1.17, 0.74 ) + 0.32 * lipRoll + 0.15 * lipFold ).xy;
  vec2 lipGrain = texture( waterRippleMap, lipUV * vec2( 3.9, 3.1 ) + 0.18 * lipTear ).xy;
  // The tip plunges first. As the pocket closes, air fills the full
  // sheet. No second torn rim appears at the junction with the crest.
  // Stagger the blue-to-foam transition across the moving folds. The
  // modulation vanishes at both ends, keeping clear water and the seam intact.
  float lipSwirl = clamp( 0.83 * lipFold.y + 0.46 * lipRoll.x, -0.5, 0.5 );
  float lipBlend = vLipFoam + lipSwirl * vLipFoam * ( 1.0 - vLipFoam );
  float lipClosure = mix( lipBlend, smoothstep( 0.0, 1.0, lipBlend ), 0.38 );
  float lipImpact = ( 1.0 - smoothstep( 0.0, 0.90, vLipEdge.x ) ) * smoothstep( 0.0, ${IMPACT_DEPTH}, -vLipWorld.y );
  float lipChurn = max( lipClosure, lipImpact );
  float lipCut = clamp( 0.016 + 0.09 * lipRoll.x + 0.17 * lipTear.y + 0.21 * lipGrain.y, 0.0, 0.03 );
  float lipAA = clamp( 0.55 * fwidth( lipDistance ), 0.004, 0.025 );
  float lipCoverage = smoothstep( lipCut - lipAA, lipCut + lipAA, lipDistance );
  lipCoverage *= mix( smoothstep( -0.29, 0.26, 1.8 * lipGrain.x + lipTear.x ), 1.0, smoothstep( 0.0, 0.032, lipDistance ) );
  float lipReachUp = clamp( 0.24 + 0.83 * lipFold.x + 0.67 * lipRoll.x, 0.055, 0.58 );
  float lipFoamWidth = max( ${CHURN_WIDTH} * lipChurn, vLipThickness );
  lipReachUp += lipChurn * clamp( 2.8 * lipFoamWidth + 1.7 * lipRoll.y, 0.0, 0.62 );
  float lipRim = 1.0 - smoothstep( 0.01, lipReachUp, lipDistance - lipCut );
  float lipLace = 0.94 * lipFold.y + 1.23 * lipRoll.y + 1.26 * lipTear.x + 0.98 * lipGrain.x;
  float lipFroth = smoothstep( 0.22, 0.93, lipLace + 0.81 * lipRim + 0.14 );
  lipFroth *= clamp( 0.9 + 1.31 * lipGrain.y + 0.60 * lipTear.y, 0.21, 1.0 );
  float lipBubbles = clamp( 0.92 + 0.32 * lipLace + 0.75 * lipRoll.y, 0.42, 1.0 );
  // Hold a fine broken rim on a translucent curtain, then let entrained
  // bubbles spread up from the landing as the lip is caught by the bore.
  lipFroth *= mix( 0.29, 1.0, lipRim );
  lipFroth = mix( lipFroth, lipBubbles, max( lipClosure, 0.86 * lipImpact ) );
  // Keep the landing continuous. Fade into the wet face over a narrow
  // band at the crest, then across the sheet as the last gap disappears.
  lipCoverage = mix( lipCoverage, 1.0, lipChurn );
  // Both surfaces share a crest. Ease from the water's reflection to the
  // freely falling sheet over its first few thicknesses, following the folds.
  // From below the curl is silhouetted against the sky. A long crossfade
  // there would show the far side of the pool through the root.
  float lipAbove = smoothstep( -0.02, 0.20, normalize( cameraPosition - vLipWorld ).y );
  float lipJoin = mix( 0.085, max( 0.38, 4.5 * vLipThickness ), lipAbove );
  float lipRoot = smoothstep( 0.0, lipJoin + 0.18 * lipClosure,
    vLipEdge.z * ( 1.0 + 0.4 * lipSwirl ) );
  lipCoverage *= lipRoot;
  lipCoverage *= 1.0 - smoothstep( 0.48, 0.995, lipBlend );
`;

// Turn the ripples down the sheet. Long streaks contribute unresolved
// blur only. Keep the shading normal on the eye's side as the lip curls.
const ripples = /* glsl */ `
  vec4 lipRipple = texture( waterRippleMap, vec2( vLipEdge.y * 4.0, -lipUV.x * 0.31 ) + 0.13 * lipRoll );
  vec2 lipSlope = vec2( -lipRipple.y, lipRipple.x );
  float lipSpread = max( 0.0, lipRipple.z + lipRipple.w - dot( lipSlope, lipSlope ) );
  vec4 lipLine = texture( waterRippleMap, vec2( lipUV.x / ${FACE_STREAK_TILE.toFixed(3)}, vLipEdge.y ) );
  lipSpread += 1.5 * 1.5 * max( 0.0, lipLine.z - lipLine.x * lipLine.x );
  vec3 lipEye = normalize( vViewPosition );
  float lipFacing = dot( normal, lipEye );
  vec3 lipAcross = viewMatrix[ 0 ].xyz;
  vec3 lipTilt = lipAcross * lipSlope.x + cross( normal, lipAcross ) * lipSlope.y;
  float lipGain = 0.65 * ( 1.0 - 0.8 * lipFroth )
    * smoothstep( 0.0, 0.38, lipFacing );
  float lipLoss = dot( lipTilt, lipEye );
  if ( lipLoss > 0.0 ) lipGain = min( lipGain, max( 0.0, lipFacing - 0.03 ) / lipLoss );
  normal = normalize( normal - lipGain * lipTilt );
  float lipVariance = lipGain * lipGain * lipSpread;
  roughnessFactor = richRoughness( roughnessFactor, lipVariance );
`;

/**
 * The spray and thin foam on this falling sheet see the full sky even if its
 * smooth normal faces down. Split the light into a direct view through the
 * sheet, diffuse light scattered through turbulent water, and exposed froth.
 * The optical path through broken water and the rim widths are visual
 * estimates. The photographed sky and the pool's optics set their colour.
 */
export const surfLipBody = buildLipSlabBody(/* glsl */ `
  // The face transmits sun and sky only where the view passes through
  // clear water. Foam scatters the daylight arriving from above.
  vec3 lipGlow = ( 1.0 - lipFroth ) * lipFaces * exp( -vec3( ${WATER_ABSORPTION.join(', ')} ) * 8.0 * vLipThickness ) * RECIPROCAL_PI;
  float lipBehindSun = smoothstep( 0.0, 0.25, dot( -lipV, waterSunDirection ) );
  totalEmissiveRadiance += lipGlow * max( 0.0, -dot( lipN, waterSunDirection ) ) * lipBehindSun * waterSunRadiance;
  vec3 lipSky = getAmbientLightIrradiance( ambientLightColor );
  #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
    lipSky += getIBLIrradiance( ( viewMatrix * vec4( -lipN, 0.0 ) ).xyz );
  #endif
  totalEmissiveRadiance += lipGlow * smoothstep( -0.1, 0.2, -lipV.y ) * lipSky;
  vec3 lipDaylight = getAmbientLightIrradiance( ambientLightColor );
  #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
    lipDaylight += getIBLIrradiance( viewMatrix[ 1 ].xyz );
  #endif
  lipDaylight += waterSunRadiance * max( 0.0, waterSunDirection.y );
  vec3 lipWhite = lipFreshFoam * lipDaylight * RECIPROCAL_PI;
  lipWhite *= mix( 1.0, clamp( 0.89 + 0.50 * lipFold.x + 0.36 * lipTear.y, 0.65, 1.04 ), lipClosure );
  // A sky-facing ray leaves through the tumbling surface, so it gets the
  // sky's diffuse light in place of a second sharply focused horizon.
  float lipSkyRay = smoothstep( -0.30, 0.3, -lipV.y );
  float lipOpticalDepth = max( 1.5, 3.4 + 9.0 * lipPath - 4.0 * lipFold.y - 2.0 * lipRoll.x );
  vec3 lipThrough = exp( -waterDiffuseAttenuation * lipOpticalDepth );
  // In the thicker part of the curl the eye sees the shaded pool face.
  // Leave the most transmission and highlights on the stretching rim.
  float lipCore = smoothstep( 0.04, 0.15, vLipThickness ) * ( 1.0 - lipRim );
  lipThrough *= mix( vec3( 1.0 ), vec3( 0.50, 0.69, 0.48 ), lipCore );
  float lipClear = lipKept * clamp( 0.60 - lipLace * 0.28, 0.18, 0.80 ) * ( 1.0 - 0.90 * lipSkyRay );
  float lipLight = clamp( 0.48 + 0.19 * abs( lipN.y ) + 0.43 * lipFold.x + 0.28 * lipTear.y, 0.33, 0.88 );
  vec3 lipScatter = lipWhite * lipThrough * ( 1.0 - lipClear ) * lipLight;
  totalEmissiveRadiance *= 0.28 - 0.13 * lipCore;
  totalEmissiveRadiance += mix( lipScatter, lipWhite, lipFroth );
  diffuseColor.rgb *= 1.0 - lipFroth;
  diffuseColor.a = mix( 1.0 - lipClear, 0.98, lipFroth );
`);

/** Rich slab only. Its ONE blend requires fading the added light and alpha together. */
export function withLipEdge(shader: WebGLProgramParametersWithUniforms): void {
  shader.vertexShader = shader.vertexShader
    .replace('attribute float foam;', 'attribute float foam;\nattribute vec3 lipEdge;\nvarying vec3 vLipEdge;')
    .replace('vLipFoam = foam;', 'vLipFoam = foam;\nvLipEdge = lipEdge;');
  // Replace only the slab's foam input in main. Glow and glitter take the same
  // aerated fraction as the water, while the original varying stays untouched.
  const [pars, main] = shader.fragmentShader.split('void main() {');
  shader.fragmentShader = `${pars}
varying vec3 vLipEdge;
uniform sampler2D waterRippleMap;
uniform vec3 lipFreshFoam;
${waterSpecularPars}
void main() {${main
    .replaceAll('vLipFoam', 'lipFroth')
    .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>${edge}${ripples}`)
    .replace('waterGlitterCover = lipFroth;', 'waterGlitterCover = lipFroth;\n  waterGlitterCov.xy += vec2( 0.5 * lipVariance );')
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor *= lipCoverage;')}`;
}
