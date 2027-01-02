import type { WebGLProgramParametersWithUniforms } from 'three';
import { poolWakeFor, wakePars, wakeVertex } from './poolWake';
import { RICH_REFLECTION } from './richWaterGlsl';
import type { PoolWave } from '../../wave/pool/PoolWave';

// In metre bins around take-off (the moving patch for tubeRun), retain the furthest-thrown
// point and its height, the root and the mean thickness. A negative
// thickness means open sky. The lip and water share one frame of data.
const BINS = 64;
type Wave = Pick<PoolWave, 'closureAt'> & Partial<Pick<PoolWave, 'focus' | 'tube'>>;
const shades = new WeakMap<Wave, Float32Array>();
// Lip snapshots may arrive before the patch is placed, or be reused by a second camera.
const sheets = new WeakMap<Wave, { points: Float32Array; count: number; stride: number; center: number }>();
const counts = new Uint16Array(BINS);
function tipsFor(wave: Wave): Float32Array {
  let tips = shades.get(wave);
  if (!tips) {
    tips = new Float32Array(4 * BINS).fill(-1);
    shades.set(wave, tips);
  }
  return tips;
}

// Three uses the last compile's uniform objects when returning to a cached
// program. Keep them on the water material even while drawing another spot.
// Their names are the pool's alone: every compile is handed them, and under a
// name of `tubeShade.ts` this empty list would take its place in the program.
export class PoolShade {
  readonly uniforms = {
    poolShadeTips: { value: new Float32Array(0) as Float32Array },
    poolShadeCenter: { value: 0 },
    poolRail: { value: new Float32Array(0) as Float32Array },
    poolRailTime: { value: 0 },
  };

  centerOn(wave: PoolWave, x: number): void {
    if (!wave.tube) return;
    const center = this.uniforms.poolShadeCenter.value = Math.round(x);
    const sheet = sheets.get(wave);
    if (!sheet) {
      sheets.set(wave, { center, points: new Float32Array(0), count: 0, stride: 4 });
      return;
    }
    if (sheet.center === center) return;
    sheet.center = center;
    binTips(wave, sheet.points, sheet.count, sheet.stride, center);
  }

  bind(wave: PoolWave): void {
    this.uniforms.poolShadeTips.value = tipsFor(wave);
    this.uniforms.poolShadeCenter.value = sheets.get(wave)?.center ?? wave.focus.x;
    this.uniforms.poolRail.value = poolWakeFor(wave).knots;
  }
}

export function updatePoolShade(wave: Wave, points: Float32Array, count: number, stride: number): void {
  const center = sheets.get(wave)?.center ?? wave.focus?.x ?? 0;
  if (wave.tube) sheets.set(wave, { points, count, stride, center });
  binTips(wave, points, count, stride, center);
}

function binTips(wave: Wave, points: Float32Array, count: number, stride: number, center: number): void {
  const tips = tipsFor(wave);
  tips.fill(-1);
  counts.fill(0);
  for (let k = 0; k < count; k += 1) {
    const o = k * stride;
    const across = center - points[o];
    const bin = Math.floor(across + BINS / 2);
    if (bin < 0 || bin >= BINS) continue;
    const ahead = points[o + 2];
    const b = 4 * bin;
    if (counts[bin] === 0) {
      tips[b] = ahead;
      tips[b + 1] = points[o + 1];
      tips[b + 2] = ahead;
      tips[b + 3] = 0;
    } else {
      if (ahead > tips[b]) {
        tips[b] = ahead;
        tips[b + 1] = points[o + 1];
      }
      tips[b + 2] = Math.min(tips[b + 2], ahead);
    }
    tips[b + 3] += points[o + 3];
    counts[bin] += 1;
  }
  for (let bin = 0; bin < BINS; bin += 1) if (counts[bin] > 0) tips[4 * bin + 3] /= counts[bin];
}

/** Vertex pars: needs the world position written to `vWaterWorld` first (`tubeShadeVertex`). */
const tubeShadeVertexPars = /* glsl */ `
uniform vec4 poolShadeTips[ ${BINS} ];
uniform float poolShadeCenter;
${wakePars}
varying vec4 vTubeShade;
varying vec2 vTubeMouth;
`;

/** After `vWaterWorld` is set: the tip relative to the vertex, the cover, and the mouths each way along the crest. */
const tubeShadeVertex = /* glsl */ `
{
  ${wakeVertex}
  float tubeAcross = poolShadeCenter - vWaterWorld.x;
  float tubeAhead = vWaterWorld.z;
  float tubeBinAt = tubeAcross + ${(BINS / 2).toFixed(1)} - 0.5;
  int tubeI0 = int( floor( tubeBinAt ) );
  float tubeT = tubeBinAt - float( tubeI0 );
  vec4 tubeTip = vec4( 0.0 );
  float tubeWeight = 0.0;
  for ( int k = 0; k < 2; k ++ ) {
    int i = tubeI0 + k;
    if ( i < 0 || i >= ${BINS} ) continue;
    vec4 bin = poolShadeTips[ i ];
    if ( bin.w < 0.0 ) continue;
    float w = k == 0 ? 1.0 - tubeT : tubeT;
    tubeTip += w * bin;
    tubeWeight += w;
  }
  vTubeShade = vec4( 0.0 );
  vTubeMouth = vec2( 0.0 );
  if ( tubeWeight > 0.0 ) {
    tubeTip /= tubeWeight;
    float tubeUnder = smoothstep( tubeTip.z, tubeTip.z + 0.75, tubeAhead );
    vTubeShade = vec4( tubeTip.x - tubeAhead, tubeTip.y - vWaterWorld.y, tubeTip.w, tubeWeight * tubeUnder );
    // The cover's run each way along the crest from here, m: where the mirrored ray leaves out of a mouth.
    int tubeHere = int( floor( tubeBinAt + 0.5 ) );
    float tubeMinus = 0.0;
    float tubePlus = 0.0;
    bool tubeOpenMinus = false;
    bool tubeOpenPlus = false;
    for ( int k = 1; k < ${BINS}; k ++ ) {
      int m = tubeHere - k;
      int p = tubeHere + k;
      if ( !tubeOpenMinus ) { if ( m < 0 || poolShadeTips[ m ].w < 0.0 ) tubeOpenMinus = true; else tubeMinus = float( k ); }
      if ( !tubeOpenPlus ) { if ( p >= ${BINS} || poolShadeTips[ p ].w < 0.0 ) tubeOpenPlus = true; else tubePlus = float( k ); }
      if ( tubeOpenMinus && tubeOpenPlus ) break;
    }
    vTubeMouth = ( vec2( tubeMinus, tubePlus ) + 0.5 );
  }
}
`;

/** Fragment pars. */
const tubeShadeFragmentPars = /* glsl */ `
varying float vPoolWake;
varying vec4 vTubeShade;
varying vec2 vTubeMouth;
// The 2D view factor of the opening, from the horizon ahead (1, 0) up to the tip, on the unit normal n (in the plane).
float tubeOpeningView( vec2 n, vec2 tip ) {
  if ( tip.y <= 0.0 ) return 1.0;
  vec2 t = normalize( tip );
  float c1 = n.x;
  float s1 = -n.y;
  float c2 = dot( n, t );
  float s2 = n.x * t.y - n.y * t.x;
  if ( c1 < 0.0 && c2 < 0.0 ) return 0.0;
  float from = c1 >= 0.0 ? s1 : -1.0;
  float to = c2 >= 0.0 ? s2 : 1.0;
  return max( 0.0, 0.5 * ( to - from ) );
}
// How far a direction (world) leaves the tube: through the opening (above the horizon, below the tip) or out of a mouth
// along the crest before it meets the lip, eased over a few degrees.
float tubeLeaves( vec3 direction, vec2 tip ) {
  vec2 across = direction.zy;
  float along = -direction.x;
  float size = max( length( across ), 1e-4 );
  vec2 t = normalize( tip );
  float opening = smoothstep( -0.05, 0.05, across.y / size ) * smoothstep( -0.05, 0.05, ( across.x * t.y - across.y * t.x ) / size );
  float mouth = along >= 0.0 ? vTubeMouth.y : vTubeMouth.x;
  float out_ = smoothstep( -0.1, 0.1, ( abs( along ) * length( tip ) - mouth * size ) / max( length( tip ), 1.0 ) );
  return max( opening, out_ );
}
`;

/**
 * After the image-based light is gathered (`lights_fragment_maps`, behind `RICH_REFLECTION`): the sky light, the sky's
 * reflection and the sun inside the tube, as far as the cover says. Needs `waterAttenuation` and `waterSunDirection`.
 */
const TUBE_SHADE_LIGHT = /* glsl */ `
#if defined( RE_IndirectSpecular ) && defined( RE_IndirectDiffuse )
if ( vTubeShade.w > 0.0 && vTubeShade.y > 0.0 ) {
  vec3 tubeN = normalize( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz );
  vec2 tubeNormal = tubeN.zy;
  tubeNormal = dot( tubeNormal, tubeNormal ) > 1e-6 ? normalize( tubeNormal ) : vec2( 0.0, 1.0 );
  vec2 tubeTip = vTubeShade.xy;
  float tubeSky = tubeOpeningView( tubeNormal, tubeTip );
  // The surface's view of the whole sky, for its normal: what the opening's share is a share of.
  float tubeWhole = tubeOpeningView( tubeNormal, vec2( -1.0, 1e-4 ) );
  float tubeSeen = tubeWhole > 1e-3 ? clamp( tubeSky / tubeWhole, 0.0, 1.0 ) : 1.0;
  vec3 tubeThrough = exp( -waterAttenuation * max( vTubeShade.z, 0.0 ) );
  vec3 tubeDim = vec3( tubeSeen ) + ( 1.0 - tubeSeen ) * 0.5 * tubeThrough;
  vec3 tubeKeep = mix( vec3( 1.0 ), tubeDim, vTubeShade.w );
  irradiance *= tubeKeep;
  iblIrradiance *= tubeKeep;
  vec3 tubeMirror = ( vec4( reflect( -geometryViewDir, geometryNormal ), 0.0 ) * viewMatrix ).xyz;
  radiance *= mix( 1.0, tubeLeaves( tubeMirror, tubeTip ), vTubeShade.w );
  float tubeSun = tubeLeaves( waterSunDirection, tubeTip );
  if ( tubeSun < 1.0 ) {
    vec2 tubeSunPlane = waterSunDirection.zy;
    vec3 tubeSlant = exp( -waterAttenuation * max( vTubeShade.z, 0.0 ) / max( 0.2, abs( tubeSunPlane.y ) ) );
    float tubeShut = vTubeShade.w * ( 1.0 - tubeSun );
    reflectedLight.directDiffuse *= mix( vec3( 1.0 ), tubeSlant, tubeShut );
    reflectedLight.directSpecular *= 1.0 - tubeShut;
  }
}
#endif`;

/** The light block as the pool draws it: the sky returns gradually where the tip meets the surface. */
export const POOL_SHADE_LIGHT = `
float poolShade = vTubeShade.w * smoothstep( 0.0, 0.42, vTubeShade.y );
${TUBE_SHADE_LIGHT.replaceAll('vTubeShade.w', 'poolShade')}`;

/**
 * The tube's shade on a program (its light block already in, `TUBE_SHADE_LIGHT`): the shared uniforms, the vertex's
 * tip and cover after its world position, and the fragment's pars. Needs `vWaterWorld` in both stages.
 */
export function withPoolShade(shader: WebGLProgramParametersWithUniforms): void {
  if (shader.vertexShader.split('#include <project_vertex>').length !== 2 || shader.fragmentShader.split('void main() {').length !== 2) {
    throw new Error('The tube shade needs the vertex projection and the fragment main once');
  }
  shader.vertexShader = shader.vertexShader
    .replace('void main() {', () => `${tubeShadeVertexPars}\nvoid main() {`)
    .replace('#include <project_vertex>', () => `${tubeShadeVertex}\n#include <project_vertex>`);
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', () => `${tubeShadeFragmentPars}\nvoid main() {`)
    .replace(RICH_REFLECTION, RICH_REFLECTION + POOL_SHADE_LIGHT);
}
