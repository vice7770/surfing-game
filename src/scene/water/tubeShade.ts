import { Vector4, type WebGLProgramParametersWithUniforms } from 'three';
import { LOFT_SAMPLES, type LoftResult } from '../../wave/barrel/sweptLoft';

/**
 * The tube's dark throat and bright mouth under the thrown lip (`?tubeShade=on`, round G1; docs/research/water-look-g1;
 * docs/research/water-physics/graphics.md, item 3).
 *
 * The swept barrel already darkens its own inside (`RICH_THROAT`: the view factors of its own lip, per vertex). On the
 * Wave Pool's Thrown lip that lip is cut at its root (`cutJet`) and the thrown rows' sheet is the lip, so the face and
 * the water under the sheet saw the whole sky: a tube lit as open water. This switch gives them the sheet's shade:
 * - **The sheet's tips** (CPU, `updateTubeShade`, each page frame from the thrown sheet's points): in 1 m bins along the
 *   crest, the furthest-thrown point (along the slices' ray) and its height, the root (the nearest point) and the mean
 *   thickness, as one uniform array shared by the tank's water and the swept barrel.
 * - **Per vertex** (both meshes): the tip relative to the vertex in the slice's plane (along the ray, up), the cover (a
 *   sheet in the bin, eased in past its root) and how far the cover runs each way along the crest: the tube's mouths.
 * - **Per pixel** (after the image-based light, as `RICH_THROAT`): the sky's diffuse light × the share of the sky seen
 *   through the opening (the 2D view factor from the horizon ahead up to the tip, exact for an extruded tube, as
 *   `tubeSkyView`), the rest lit through the lip at half its view, e^{−ct}; the sky's reflection kept only where the
 *   mirrored ray leaves the tube through the opening or out of a mouth along the crest (eased over a few degrees, so
 *   ripples do not speckle it); the sun's direct light, where its direction does not leave, through the lip on the slant
 *   path, and no glint. A point clear of the sheet (seaward of its root, above its tip, or with no sheet over it) is as
 *   before.
 * Drawing only, Rich only. The half view of the lip and the eases are rendering choices [inferred]; the extruded tube is
 * the swept barrel's own assumption.
 */
export const TUBE_SHADE = {
  /** Bins along the crest, centred on the focus. */
  bins: 64,
  /** Each bin's width along the crest, m. */
  binWidth: 1,
  /** The cover eases in over this far past the sheet's root, m. */
  rootEase: 0.75,
} as const;

/** Shared by every program that draws it: per bin (tip ahead, tip height, root ahead, thickness; thickness < 0 none). */
export const tubeShadeUniforms = {
  tubeShadeTips: { value: new Float32Array(4 * TUBE_SHADE.bins).fill(-1) },
  /** (focus across, focus ahead, ray x, ray z): the bins' frame. */
  tubeShadeFrame: { value: new Vector4(0, 0, 0, 1) },
};

/** No sheet: every bin empty. */
export function clearTubeShade(): void {
  tubeShadeUniforms.tubeShadeTips.value.fill(-1);
}

/** Whether a sheet shades any water now. */
export function tubeShadeHangs(): boolean {
  const tips = tubeShadeUniforms.tubeShadeTips.value;
  for (let k = 3; k < tips.length; k += 4) if (tips[k] >= 0) return true;
  return false;
}

/**
 * The bins from the thrown sheet's points (x, y, z, thickness, `stride` floats a point), about `focus` (x, z), with the
 * slices' ray (x, z), unit: the direction the lip is thrown.
 */
export function updateTubeShade(points: Float32Array, count: number, stride: number, focus: { x: number; z: number }, ray: { x: number; z: number }): Float32Array {
  const tips = tubeShadeUniforms.tubeShadeTips.value;
  tips.fill(-1);
  const { bins, binWidth } = TUBE_SHADE;
  const acrossX = -ray.z;
  const acrossZ = ray.x;
  const focusAcross = focus.x * acrossX + focus.z * acrossZ;
  const focusAhead = focus.x * ray.x + focus.z * ray.z;
  tubeShadeUniforms.tubeShadeFrame.value.set(focusAcross, focusAhead, ray.x, ray.z);
  const counts = new Uint16Array(bins);
  for (let k = 0; k < count; k += 1) {
    const o = k * stride;
    const across = points[o] * acrossX + points[o + 2] * acrossZ - focusAcross;
    const bin = Math.floor(across / binWidth + bins / 2);
    if (bin < 0 || bin >= bins) continue;
    const ahead = points[o] * ray.x + points[o + 2] * ray.z - focusAhead;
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
  for (let bin = 0; bin < bins; bin += 1) if (counts[bin] > 0) tips[4 * bin + 3] /= counts[bin];
  return tips;
}

/** CPU mirror of the pixel's sky share: the 2D view factor from the horizon ahead up to the tip (`arcView` from (1, 0)). */
export function openingView(nx: number, ny: number, tipX: number, tipY: number): number {
  if (!(tipY > 0)) return 1;
  const length = Math.hypot(tipX, tipY);
  // The arc from (1, 0) counter-clockwise to the tip, clipped to the half-plane the normal faces: ½(sin θ2 − sin θ1).
  const c1 = nx;
  const s1 = -ny;
  const c2 = (nx * tipX + ny * tipY) / length;
  const s2 = (nx * tipY - ny * tipX) / length;
  const from = c1 >= 0 ? s1 : c2 >= 0 ? -1 : Number.NaN;
  const to = c2 >= 0 ? s2 : c1 >= 0 ? 1 : Number.NaN;
  if (from !== from || to !== to) return 0;
  return to > from ? (to - from) / 2 : 0;
}

/** Vertex pars: needs the world position written to `vWaterWorld` first (`tubeShadeVertex`). */
export const tubeShadeVertexPars = /* glsl */ `
uniform vec4 tubeShadeTips[ ${TUBE_SHADE.bins} ];
uniform vec4 tubeShadeFrame;
varying vec4 vTubeShade;
varying vec2 vTubeMouth;
`;

/** After `vWaterWorld` is set: the tip relative to the vertex, the cover, and the mouths each way along the crest. */
export const tubeShadeVertex = /* glsl */ `
{
  vec2 tubeRay = tubeShadeFrame.zw;
  vec2 tubeAcrossDir = vec2( -tubeRay.y, tubeRay.x );
  float tubeAcross = dot( vWaterWorld.xz, tubeAcrossDir ) - tubeShadeFrame.x;
  float tubeAhead = dot( vWaterWorld.xz, tubeRay ) - tubeShadeFrame.y;
  float tubeBinAt = tubeAcross / ${TUBE_SHADE.binWidth.toFixed(3)} + ${(TUBE_SHADE.bins / 2).toFixed(1)} - 0.5;
  int tubeI0 = int( floor( tubeBinAt ) );
  float tubeT = tubeBinAt - float( tubeI0 );
  vec4 tubeTip = vec4( 0.0 );
  float tubeWeight = 0.0;
  for ( int k = 0; k < 2; k ++ ) {
    int i = tubeI0 + k;
    if ( i < 0 || i >= ${TUBE_SHADE.bins} ) continue;
    vec4 bin = tubeShadeTips[ i ];
    if ( bin.w < 0.0 ) continue;
    float w = k == 0 ? 1.0 - tubeT : tubeT;
    tubeTip += w * bin;
    tubeWeight += w;
  }
  vTubeShade = vec4( 0.0 );
  vTubeMouth = vec2( 0.0 );
  if ( tubeWeight > 0.0 ) {
    tubeTip /= tubeWeight;
    float tubeUnder = smoothstep( tubeTip.z, tubeTip.z + ${TUBE_SHADE.rootEase.toFixed(3)}, tubeAhead );
    vTubeShade = vec4( tubeTip.x - tubeAhead, tubeTip.y - vWaterWorld.y, tubeTip.w, tubeWeight * tubeUnder );
    // The cover's run each way along the crest from here, m: where the mirrored ray leaves out of a mouth.
    int tubeHere = int( floor( tubeBinAt + 0.5 ) );
    float tubeMinus = 0.0;
    float tubePlus = 0.0;
    bool tubeOpenMinus = false;
    bool tubeOpenPlus = false;
    for ( int k = 1; k < ${TUBE_SHADE.bins}; k ++ ) {
      int m = tubeHere - k;
      int p = tubeHere + k;
      if ( !tubeOpenMinus ) { if ( m < 0 || tubeShadeTips[ m ].w < 0.0 ) tubeOpenMinus = true; else tubeMinus = float( k ); }
      if ( !tubeOpenPlus ) { if ( p >= ${TUBE_SHADE.bins} || tubeShadeTips[ p ].w < 0.0 ) tubeOpenPlus = true; else tubePlus = float( k ); }
      if ( tubeOpenMinus && tubeOpenPlus ) break;
    }
    vTubeMouth = ( vec2( tubeMinus, tubePlus ) + 0.5 ) * ${TUBE_SHADE.binWidth.toFixed(3)};
  }
}
`;

/** Fragment pars. */
export const tubeShadeFragmentPars = /* glsl */ `
uniform vec4 tubeShadeFrame;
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
  vec2 ray = tubeShadeFrame.zw;
  vec2 across = vec2( dot( direction.xz, ray ), direction.y );
  float along = dot( direction.xz, vec2( -ray.y, ray.x ) );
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
export const TUBE_SHADE_LIGHT = /* glsl */ `
#if defined( RE_IndirectSpecular ) && defined( RE_IndirectDiffuse )
if ( vTubeShade.w > 0.0 && vTubeShade.y > 0.0 ) {
  vec2 tubeRayDir = tubeShadeFrame.zw;
  vec3 tubeN = normalize( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz );
  vec2 tubeNormal = vec2( dot( tubeN.xz, tubeRayDir ), tubeN.y );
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
    vec2 tubeSunPlane = vec2( dot( waterSunDirection.xz, tubeRayDir ), waterSunDirection.y );
    vec3 tubeSlant = exp( -waterAttenuation * max( vTubeShade.z, 0.0 ) / max( 0.2, abs( tubeSunPlane.y ) ) );
    float tubeShut = vTubeShade.w * ( 1.0 - tubeSun );
    reflectedLight.directDiffuse *= mix( vec3( 1.0 ), tubeSlant, tubeShut );
    reflectedLight.directSpecular *= 1.0 - tubeShut;
  }
}
#endif`;

/**
 * The tube's shade on a program (its light block already in, `TUBE_SHADE_LIGHT`): the shared uniforms, the vertex's
 * tip and cover after its world position, and the fragment's pars. Needs `vWaterWorld` in both stages.
 */
export function withTubeShade(shader: WebGLProgramParametersWithUniforms): void {
  if (shader.vertexShader.split('#include <project_vertex>').length !== 2 || shader.fragmentShader.split('void main() {').length !== 2) {
    throw new Error('The tube shade needs the vertex projection and the fragment main once');
  }
  Object.assign(shader.uniforms, tubeShadeUniforms);
  shader.vertexShader = shader.vertexShader
    .replace('void main() {', () => `${tubeShadeVertexPars}\nvoid main() {`)
    .replace('#include <project_vertex>', () => `${tubeShadeVertex}\n#include <project_vertex>`);
  shader.fragmentShader = shader.fragmentShader.replace('void main() {', () => `${tubeShadeFragmentPars}\nvoid main() {`);
}

/** The drawn slices' mean ray (x, z), unit: the direction the lip is thrown; undefined with no loft. */
export function loftMeanRay(loft: LoftResult | undefined): { x: number; z: number } | undefined {
  if (!loft) return undefined;
  let x = 0;
  let z = 0;
  const slices = Math.floor(loft.vertexCount / LOFT_SAMPLES);
  for (let s = 0; s < slices; s += 1) {
    x += loft.sliceRayX[s];
    z += loft.sliceRayZ[s];
  }
  const size = Math.hypot(x, z);
  return size > 1e-6 ? { x: x / size, z: z / size } : undefined;
}
