import { STREAK_ANCHOR, STREAK_STRETCH } from './streaks';
import { LOOK_GAINS } from './lookSwitches';
import { withGains } from './waterGlow';

/**
 * Streaks on clean water (`?faceStreaks=on`, round G1; docs/research/water-look-g1): one more ripple layer, the ripple
 * map (`rippleTexture.ts`) read in a frame stretched along the water's run, so its ridges lie as lines up a steep face
 * and along the lip, in the surface's relief rather than in foam (the foam's own streaks are `streaks.ts`).
 * - **The tank's water:** stretched along the surface current, about the same tiled anchors as the foam's streaks
 *   (`STREAK_ANCHOR`: a turn of the current moves the lines by its angle times a few metres), carried by it in the
 *   ripples' two flow-map phases, on steep faces only (surface slope 0.10 → 0.25, `LOOK_STEEPNESS.streaks`: at the foam's own 0.25 → 0.5 the Canyon's
 *   steepening faces drew none) and where the
 *   current runs (0.1 → 0.5 m/s: a slack current has no direction to draw), fading out under foam (0.05 → 0.3).
 * - **The swept barrel:** stretched along each profile (the slice's plane: up the face, over the lip), its slope across
 *   the crest only, the loft's own tangent there, fading out under foam.
 * Each tap's unresolved variance, by the stretch (along the lines ÷ S²), joins the ripples' (`waterRippleVariance`,
 * `waterRippleCov`), so the specular, the sky's blur and the glitter widen where a pixel cannot resolve the lines: they
 * do not alias. Rendering constants [provisional, by eye]: the gain (1.5; live as `waterLookGains.z`), the slope band (live
 * as `waterLookSteep.zw`), the tile and the stretch. Drawing only, Rich only.
 *
 * Round G2 (docs/research/water-look-g2):
 * - **No navy specks.** The layer never tips the shading normal past the eye (`FACE_STREAK_FACING`): where its tilt
 *   would carry the normal's cosine to the eye below the floor, the tilt is cut back to meet it. Such a normal fell
 *   back to the deep-water navy in `waterBodyFragment` (the specks G1 saw on the pool's face, from the swept barrel's
 *   layer seen along the face). A normal tipped already by the ripples is left as today's (`?tubeLook=merge` guards it).
 * - **The strength follows the view and the face** rather than one gain:
 *   - both: faded as the view grazes the macro surface (its cosine 0 → `FACE_STREAK_VIEW`), as the facets' masking
 *     does on a real face: the relief tipped away hides behind its neighbours;
 *   - the swept barrel: times its face's cosine (the geometric normal's y), as the tank's level slope tilts a face of
 *     angle θ by about cos θ times; so the two meshes draw the same relief on the same face.
 * - **Each tap's filter width from the pixel's footprint** (`textureGrad`), taken before any branch: about the anchors'
 *   cell edges, where one pixel quad straddles two anchors, the implicit width would jump to the coarsest level.
 *
 * Round G8 (docs/research/look-fixes): the tank's two flow-map phases are summed at constant contrast
 * (`faceStreakPhaseKeep`), so the sun's glint on a breaking face no longer pulses between solid and striped each second.
 */
export const FACE_STREAK_STRETCH = STREAK_STRETCH;
/** The ripple map's repeat across the lines, m: ridges 0.07–0.7 m apart, 0.5–5 m long. */
export const FACE_STREAK_TILE = 2;
/** The layer's slope gain on clean water (the ripple map's rms slope is 0.1 at 1). */
export const FACE_STREAK_GAIN = LOOK_GAINS.streaks;
/** The view's cosine to the macro surface at which the lines reach full strength, faded from 0 (round G2) [provisional, by eye]. */
export const FACE_STREAK_VIEW = 0.8;
/** The least cosine to the eye the layer leaves a shading normal (round G2): `GUARD_VIEW_COS`'s floor. */
export const FACE_STREAK_FACING = 0.03;

/**
 * Round G8 (docs/research/look-fixes): the factor on the two flow-map phases' summed slopes, w·A + (1 − w)·B, that keeps
 * their contrast constant through the cycle. A and B are the same ripple map at two unrelated offsets, so the sum's rms
 * is √(w² + (1 − w)²) of one phase's: 0.71 at mid-cycle (w = ½), 1 at its ends. Linear, the lines faded to two thirds
 * of their contrast and back every half period (1 s), and the sun's glint on a breaking face, which those lines cut
 * into bands, pulsed between one solid patch and broken stripes: "the wave foam disappears and appears" (the owner,
 * 2026-12-10). 1 at w = 0 and 1, so a phase alone is drawn as before.
 */
export function faceStreakPhaseKeep(w: number): number {
  return 1 / Math.sqrt(w * w + (1 - w) * (1 - w));
}

const f = (value: number) => value.toFixed(3);

/** Pars for either program: needs `waterRippleMap`, `waterTime` and `RIPPLE_PERIOD` (`waterRipplePars`). */
const COMMON = /* glsl */ `
const float FACE_STREAK_STRETCH = ${f(FACE_STREAK_STRETCH)};
const float FACE_STREAK_TILE = ${f(FACE_STREAK_TILE)};
const float FACE_STREAK_VIEW = ${f(FACE_STREAK_VIEW)};
const float FACE_STREAK_FACING = ${f(FACE_STREAK_FACING)};
#define FACE_STREAK_GAIN waterLookGains.z
// One tap in the frame across (u) and along (v ÷ stretch) the lines about \`anchor\`: its slopes in that frame, xy, and
// its unresolved variance across and along, zw; filtered over the footprint \`dqx\`, \`dqy\` of \`q\` across the pixel.
vec4 faceStreakTap( vec2 q, vec2 anchor, vec2 along, vec2 offset, vec2 dqx, vec2 dqy ) {
  vec2 local = q - anchor;
  vec2 across = vec2( -along.y, along.x );
  vec2 frame = vec2( dot( local, across ), dot( local, along ) / FACE_STREAK_STRETCH ) + anchor + offset;
  vec2 gx = vec2( dot( dqx, across ), dot( dqx, along ) / FACE_STREAK_STRETCH ) / FACE_STREAK_TILE;
  vec2 gy = vec2( dot( dqy, across ), dot( dqy, along ) / FACE_STREAK_STRETCH ) / FACE_STREAK_TILE;
  vec4 t = textureGrad( waterRippleMap, frame / FACE_STREAK_TILE, gx, gy );
  return vec4( t.xy, max( t.zw - t.xy * t.xy, 0.0 ) );
}
`;

/** The tank's water: `faceStreakSlope` adds to the slope and to the ripples' variance. Needs `waterStreakPars`. */
export const faceStreakWaterPars = /* glsl */ `${COMMON}
vec2 faceStreakSlope( vec3 world, vec2 flowHere, vec2 surfaceSlope, float foam, vec2 shadedSlope, float face ) {
  vec2 p = world.xz;
  float a = fract( waterTime / RIPPLE_PERIOD );
  float b = fract( a + 0.5 );
  float w = 1.0 - abs( 2.0 * a - 1.0 );
  // Round G8: the two phases' slopes summed at constant contrast (faceStreakPhaseKeep), so the lines do not wash out
  // at mid-cycle and sharpen at its ends: the sun's glint on the face no longer pulses between solid and striped.
  float keep = inversesqrt( w * w + ( 1.0 - w ) * ( 1.0 - w ) );
  vec2 pa = p - flowHere * a * RIPPLE_PERIOD;
  vec2 pb = p - flowHere * b * RIPPLE_PERIOD;
  vec2 dax = dFdx( pa );
  vec2 day = dFdy( pa );
  vec2 dbx = dFdx( pb );
  vec2 dby = dFdy( pb );
  float steepness = length( surfaceSlope );
  float mask = smoothstep( waterLookSteep.z, waterLookSteep.w, steepness ) * ( 1.0 - smoothstep( 0.05, 0.3, foam ) );
  vec3 V = normalize( cameraPosition - world );
  mask *= smoothstep( 0.0, FACE_STREAK_VIEW, abs( dot( normalize( vec3( -surfaceSlope.x, 1.0, -surfaceSlope.y ) ), V ) ) );
  if ( mask <= 0.0 ) return vec2( 0.0 );
  vec2 cell = p / ${f(STREAK_ANCHOR)} - 0.5;
  vec2 base = floor( cell );
  vec2 s = smoothstep( 0.0, 1.0, cell - base );
  vec2 slope = vec2( 0.0 );
  vec3 cov = vec3( 0.0 );
  for ( int k = 0; k < 4; k ++ ) {
    vec2 corner = vec2( float( k & 1 ), float( k >> 1 ) );
    vec2 anchor = ( base + corner + 0.5 ) * ${f(STREAK_ANCHOR)};
    vec2 weights = mix( 1.0 - s, s, corner );
    ivec2 c = clamp( ivec2( floor( ( anchor - waterGrid.xy ) / waterGrid.z + 0.5 ) ), ivec2( 0 ), ivec2( waterGridSize ) - 1 );
    vec2 flow = texelFetch( waterFlow, c, 0 ).rg;
    float speed = length( flow );
    vec2 along = speed > 1e-3 ? flow / speed : vec2( 0.0, 1.0 );
    vec2 across = vec2( -along.y, along.x );
    float g = weights.x * weights.y * smoothstep( 0.1, 0.5, speed );
    vec4 ta = faceStreakTap( pa, anchor, along, vec2( 0.0 ), dax, day );
    vec4 tb = faceStreakTap( pb, anchor, along, vec2( 0.71, 0.37 ), dbx, dby );
    vec4 t = vec4( keep * ( w * ta.xy + ( 1.0 - w ) * tb.xy ), w * ta.zw + ( 1.0 - w ) * tb.zw );
    slope += g * ( t.x * across + t.y / FACE_STREAK_STRETCH * along );
    float alongVariance = t.w / ( FACE_STREAK_STRETCH * FACE_STREAK_STRETCH );
    cov += g * vec3( t.z * across * across + alongVariance * along * along, t.z * across.x * across.y + alongVariance * along.x * along.y );
  }
  float gain = FACE_STREAK_GAIN * mask;
  // The shading normal ∝ face · ( −slope, 1 ): its (unnormalised) cosine to the eye before the lines, less the floor, and
  // what the lines take from it.
  float room = face * ( V.y - dot( shadedSlope, V.xz ) ) - FACE_STREAK_FACING * length( vec3( shadedSlope, 1.0 ) );
  float lost = face * dot( gain * slope, V.xz );
  gain *= lost > 0.0 ? clamp( room / lost, 0.0, 1.0 ) : 1.0;
  waterRippleVariance += gain * gain * ( cov.x + cov.y );
  waterRippleCov += gain * gain * cov;
  return gain * slope;
}
`;

const RICH_RIPPLE_LINE = 'waterSlope += waterRippleSlopeAt( vWaterWorld.xz, vWaterFlow );';

/** The streaks on the tank's Rich program (built with `richNormalFragment({ ripples: true })` and `waterStreakPars`). */
export function withWaterFaceStreaks(fragment: string): string {
  if (fragment.split(RICH_RIPPLE_LINE).length !== 2 || fragment.split('void main() {').length !== 2) throw new Error('The face streaks need the ripples once');
  return withGains(fragment)
    .replace('void main() {', () => `${faceStreakWaterPars}\nvoid main() {`)
    .replace(RICH_RIPPLE_LINE, () => `${RICH_RIPPLE_LINE}\n  waterSlope += faceStreakSlope( vWaterWorld, vWaterFlow, waterSurfaceSlope, vWaterFoam, waterSlope, faceDirection );`);
}

/**
 * The swept barrel: the lines along each profile (the slice's ray, `vSweptRay.xy`), their slope across the crest.
 * `shaded` is the chop normal so far and `surface` the geometric one, both in the world.
 */
export const faceStreakBarrelPars = /* glsl */ `${COMMON}
vec3 faceStreakBarrel( vec3 p, vec2 ray, float foam, vec3 shaded, vec3 surface ) {
  float gain = FACE_STREAK_GAIN * ( 1.0 - smoothstep( 0.05, 0.3, foam ) );
  vec2 along = dot( ray, ray ) < 1e-6 ? vec2( 0.0, 1.0 ) : normalize( ray );
  vec2 across = vec2( -along.y, along.x );
  // Along the profile: the run across the crest and the height together, so a wall's points spread along it too.
  vec2 q = vec2( dot( p.xz, across ), ( dot( p.xz, along ) + p.y ) / FACE_STREAK_STRETCH ) / FACE_STREAK_TILE;
  vec2 qx = dFdx( q );
  vec2 qy = dFdy( q );
  if ( gain <= 0.0 || dot( ray, ray ) < 1e-6 ) return vec3( 0.0 );
  vec3 V = normalize( cameraPosition - p );
  // The view's masking, and the face's cosine (the tank's level slope tilts a face by about that much).
  gain *= smoothstep( 0.0, FACE_STREAK_VIEW, abs( dot( surface, V ) ) ) * abs( surface.y );
  vec4 t = textureGrad( waterRippleMap, q, qx, qy );
  vec3 tilt = t.x * vec3( across.x, 0.0, across.y );
  // Never past the eye: the shading normal's cosine to it stays above the floor where it was.
  float lost = gain * dot( tilt, V );
  gain *= lost > 0.0 ? clamp( ( dot( shaded, V ) - FACE_STREAK_FACING ) / lost, 0.0, 1.0 ) : 1.0;
  vec2 v = max( t.zw - t.xy * t.xy, 0.0 );
  float variance = gain * gain * ( v.x + v.y / ( FACE_STREAK_STRETCH * FACE_STREAK_STRETCH ) );
  waterRippleVariance += variance;
  waterRippleCov += vec3( gain * gain * v.x * across * across, 0.0 );
  return gain * tilt;
}
`;

const BARREL_RIPPLE_ADD = 'chopNormal = normalize( chopNormal + vec3( -chopSlope.x, 0.0, -chopSlope.y ) );';

/** The streaks on the swept barrel's Rich program (`richFarNormal`, with `richThroatFragmentPars`' `vSweptRay`). */
export function withBarrelFaceStreaks(fragment: string): string {
  if (fragment.split(BARREL_RIPPLE_ADD).length !== 2 || fragment.split('void main() {').length !== 2) throw new Error('The barrel streaks need its ripples once');
  return withGains(fragment)
    .replace('void main() {', () => `${faceStreakBarrelPars}\nvoid main() {`)
    .replace(BARREL_RIPPLE_ADD, () => `${BARREL_RIPPLE_ADD}\n  chopNormal = normalize( chopNormal - faceStreakBarrel( vWaterWorld, vSweptRay.xy, vWaterFoam, chopNormal, normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz ) ) );`);
}
