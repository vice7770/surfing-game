import {
  BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, MeshStandardMaterial,
  MeshBasicMaterial, type PerspectiveCamera, type Texture,
} from 'three';
import { FOAM_HEAD, FOAM_TONE, HEAD_PIECE_STRIDE, SectionRows, headTakes, layHeadPieces, shoreShare, toneAt, writtenHeadHeight } from '../wave/foamEngine/headPieces';
import { FOAM_SECTION_FIELD as F, FOAM_SECTION_STRIDE, FOAM_STAGE } from '../wave/foamEngine/foamSections';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from '../wave/SpillingRoller';
import { waterHeightPars, type SurfaceGrid } from './WaterSurface';
import { waterCubicPars } from './water/cubicSurface';
import type { FoamHeadAsset } from './water/foamHeadAsset';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, VIEW_TOWARD, withHazeLand } from './water/hazeLand';
import { horizonHazeUniforms } from './water/horizonHaze';
import { keepCompiledUniforms } from './water/keptUniforms';
import { pocketLook, pocketPars, pocketProgramKey } from './water/pocketGlsl';

/**
 * The Canyon foam engine's rolling heads (`?foamEngine=on`, part 2; how they are laid: `src/wave/foamEngine/headPieces.ts`,
 * what they play: `water/foamHeadAsset.ts`, how they were made and judged: docs/research/foam-engine/README.md).
 *
 * One program draws every piece: its vertex shader looks its point up in the baked motion at the turn its foam has run to,
 * stands it on the water as drawn between the crest and the foot, and lets each end of the piece and of the crest sink into
 * its neighbour. It has its own texture units, so the water's full set is not touched. Look only: it reads the sections and
 * the water's heights, and writes nothing.
 */
export const FOAM_HEAD_LOOK = {
  /** The most pieces drawn at once, and how far from the eye, m: whole to `near`, then coarse to `far` (P). */
  capacity: 420,
  near: 55,
  far: 150,
  /** How far the head leans over its own foot, m a metre of its height (P): the undercut the slice has, a little more. */
  lean: 0.35,
  /**
   * What makes one metre of the crest unlike the next (all P), each a smooth seeded curve along the beach: how far the form's
   * columns are drawn apart or together (m, over how many m), how far one stretch turns ahead of another (m of run, m), how
   * tall and how far forward it stands (least and most share; over m along the crest and m of run), and how fast the form
   * drifts along the crest (m/s), so the next wave shows another stretch of it.
   */
  widths: [1.7, 5.3] as const,
  turns: [5, 4.1] as const,
  heights: [0.62, 1.22, 3.7, 8] as const,
  feet: [0.76, 1.1, 2.9, 6] as const,
  drift: 0.23,
  /**
   * Foam is lit from inside: the darkest it gets and its lit side, in shares of the light that falls on open foam. On the
   * screen, after the tone curve, the shade is about 70 % of the lit side and a little blue (P).
   */
  shade: [0.46, 0.55, 0.62] as const,
  /** Between its large lumps it is this much less open to the light, softly (P). */
  low: 0.25,
  /** Deep in a fold the shade goes on down to this share of itself (P). */
  deep: 0.66,
  lit: [1.13, 1.15, 1.15] as const,
  /** Foam scatters what falls on it from all round: its light is taken with the normal bent this far to the sky (P). */
  soften: 0.35,
  /**
   * Its skin's round lumps: three sizes, m across, and how far each stands out, m (P). They run into each other softly, so
   * no line marks where two meet; the first moves the mesh itself. The two small ones are rough in some places and all but
   * gone in others (`rough`: over how many m that changes, and the least share left).
   */
  lumps: [0.46, 0.21, 0.075] as const,
  stand: [0.12, 0.11, 0.04] as const,
  rough: [1.1, 0.3] as const,
  /** The finest of it is light, not shade: bubbles and drops that catch the sun, m across (two sizes), and how much they add (P). */
  grain: [0.031, 0.012] as const,
  glint: [0.3, 0.36] as const,
  /** How fast its lumps pass over it beside its run (P). */
  creep: 0.3,
  /** The thin foam it pushes ahead of its foot, m, least and most, and how much more at a landing (P). */
  spread: [0.3, 1.5, 0.3] as const,
  /** Its tongues: how wide the three sizes are, m, and how many times longer down the face than wide (P). */
  tongues: [0.74, 0.25, 0.08] as const,
  drawn: 2.4,
  /** The torn foam it leaves behind it on its own wake, from where it comes up out of it, m, least and most (P). */
  trail: [0.9, 2.3] as const,
  /** Over how many m from there it goes from the wake's colour to its own, and how much of the sea's foam colour its white and its shade keep (P). */
  wake: 1.7,
  white: 0.6,
  tint: 0.85,
} as const;

/** The textures the head's program reads, for the test that counts them: its own and, in the page, three's own (sky light, shadow). */
export const FOAM_HEAD_SAMPLERS = ['waterSurface', 'fhPlace', 'fhLight'] as const;

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
const v3 = (c: readonly number[]) => `vec3( ${c.map(f).join(', ')} )`;
const L = FOAM_HEAD_LOOK;
/** Smooth seeded curves along the beach, 0 … 1, and round lumps in space (their slope, their height 0 … 1): placed so, no way a skin faces can draw them out into streaks. */
const headNoise = /* glsl */ `
float fhHash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float fhSmooth( vec2 p ) {
  vec2 i = floor( p );
  vec2 t = p - i;
  t = t * t * ( 3.0 - 2.0 * t );
  return mix( mix( fhHash( i ), fhHash( i + vec2( 1.0, 0.0 ) ), t.x ), mix( fhHash( i + vec2( 0.0, 1.0 ) ), fhHash( i + 1.0 ), t.x ), t.y );
}
vec3 fhHash3( vec3 p ) {
  uvec3 v = uvec3( ivec3( p ) ) * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return vec3( v & 0xffffu ) / 65535.0;
}
// Turned off the beach's own axes, or the domes' rows show from above.
const mat3 FH_TURN = mat3( 0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6 );
// Lumps of uneven weight that run into each other: each fades out before the next cell but one, so nowhere is there an edge.
vec4 fhDomes( vec3 at ) {
  vec3 p = FH_TURN * at;
  p += 0.22 * sin( 1.7 * p.yzx + 0.9 * p.zxy );
  vec3 cell = floor( p - 0.5 );
  vec3 slope = vec3( 0.0 );
  float sum = 0.0;
  for ( int n = 0; n < 8; n += 1 ) {
    vec3 c = cell + vec3( n & 1, ( n >> 1 ) & 1, n >> 2 );
    vec3 r = fhHash3( c );
    vec3 d = p - c - 0.5 - 0.56 * ( r - 0.5 );
    float a = 1.0 - dot( d, d ) / 0.518;
    if ( a > 0.0 ) {
      float w = 0.35 + 1.3 * fract( 7.31 * ( r.x + r.y + r.z ) );
      sum += w * a * a;
      slope += w * a * d;
    }
  }
  float left = exp( - 1.2 * sum );
  return vec4( ( slope * FH_TURN ) * ( - 4.0 / 0.518 * 1.2 * left ), 1.0 - left );
}
// Where its skin is rough, 0 … 1, over a metre or so.
float fhRough( vec3 p ) { return mix( ${f(L.rough[1])}, 1.0, smoothstep( 0.35, 0.7, 0.65 * fhSmooth( vec2( p.x + 0.3 * p.z, p.y - 0.8 * p.z ) / ${f(L.rough[0])} + 7.7 ) + 0.35 * fhSmooth( vec2( p.x - 0.4 * p.z, p.y + 0.6 * p.z ) / ${f(L.rough[0]*0.41)} + 27.1 ) ) ); }
`;

const headVertexPars = /* glsl */ `
${waterHeightPars}
${waterCubicPars}
${headNoise}
uniform float waterTime;
uniform highp sampler2D fhPlace;
uniform sampler2D fhLight;
// The form: columns, points around, frames, metres of run a frame; its reach and height, m.
uniform vec4 fhForm;
uniform vec4 fhSize;
attribute vec4 fhC0;
attribute vec4 fhC1;
attribute vec4 fhC2;
attribute vec4 fhC3;
attribute vec4 fhC4;
attribute vec4 fhPiece;
attribute vec4 fhState;
varying vec3 vFhWorld;
varying vec4 vFhFace; // along, ahead of the crest and over the water, less what its skin has passed on (m), height (m)
varying vec4 vFhLit;  // open, how far ahead of where it comes up out of the wake (m), over the water (m); 0 the head, 1 … 2 the thin foam ahead of it, 3 … 4 the torn foam behind
vec4 fhControl( int n ) { return n <= 0 ? fhC0 : n == 1 ? fhC1 : n == 2 ? fhC2 : n == 3 ? fhC3 : fhC4; }
`;

const headVertex = /* glsl */ `
// Its place across the piece and round the section; the crest there, and how it bends.
float fhG = 1.0 + 2.0 * position.x;
float fhX = fhPiece.x + ( position.x - 0.5 ) * fhPiece.y;
int fhI = min( int( fhG ), 2 );
vec4 fhP = fhControl( fhI );
vec4 fhQ = fhControl( fhI + 1 );
vec4 fhHere = mix( fhP, fhQ, fhG - float( fhI ) );
float fhBend = mix( fhQ.x - fhControl( fhI - 1 ).x, fhControl( fhI + 2 ).x - fhP.x, fhG - float( fhI ) ) / fhPiece.y;
// Which of the form's columns stands here (its slice joins itself), and the frame the crest's own way has turned it to.
vec2 fhWarp = vec2( fhSmooth( vec2( fhX / ${f(L.widths[1])}, 3.5 ) ), fhSmooth( vec2( ( fhX + 0.05 ) / ${f(L.widths[1])}, 3.5 ) ) );
float fhDraw = 1.0 + ( fhWarp.y - fhWarp.x ) * ${f(L.widths[0] * 20)};
float fhColumns = fhForm.x;
float fhU = mod( ( fhX + ${f(L.widths[0])} * fhWarp.x + ${f(L.drift)} * waterTime ) * fhColumns / fhSize.w, fhColumns );
float fhU0 = floor( fhU );
float fhTurned = ( fhHere.x + ${f(L.turns[0])} * ( fhSmooth( vec2( fhX / ${f(L.turns[1])}, 11.5 ) ) + 0.5 * fhSmooth( vec2( fhX / ${f(L.turns[1] / 2.3)}, 17.5 ) ) ) ) / fhForm.w;
float fhRow = ( fhTurned + 0.5 ) / fhForm.z;
vec2 fhUv0 = vec2( ( position.y * fhColumns + fhU0 + 0.5 ) / ( fhColumns * fhForm.y ), fhRow );
vec2 fhUv1 = vec2( ( position.y * fhColumns + mod( fhU0 + 1.0, fhColumns ) + 0.5 ) / ( fhColumns * fhForm.y ), fhRow );
vec4 fhAt = mix( texture( fhPlace, fhUv0 ), texture( fhPlace, fhUv1 ), fhU - fhU0 );
vec4 fhNorm = mix( texture( fhLight, fhUv0 ), texture( fhLight, fhUv1 ), fhU - fhU0 );
// Its height is the foam's own, and it stands taller here and further forward there as it goes.
float fhTall = fhHere.z * mix( ${f(L.heights[0])}, ${f(L.heights[1])}, fhSmooth( vec2( fhX / ${f(L.heights[2])}, fhHere.x / ${f(L.heights[3])} + 23.5 ) ) );
float fhFoot = fhHere.y * mix( ${f(L.feet[0])}, ${f(L.feet[1])}, fhSmooth( vec2( fhX / ${f(L.feet[2])}, fhHere.x / ${f(L.feet[3])} + 41.5 ) ) );
float fhLive = smoothstep( 0.0, ${f(2 * FOAM_HEAD.least)}, fhHere.z );
// A tip thrown far over the head is held back a little, or it stands there as a fin.
float fhHigh = fhAt.z > 0.8 ? 0.8 + 0.35 * ( 1.0 - exp( ( 0.8 - fhAt.z ) / 0.35 ) ) : fhAt.z;
float fhUp = fhHigh * fhTall - 0.16 * ( 1.0 - fhLive );
float fhLean = ${f(L.lean)} * max( 0.0, fhHigh ) * smoothstep( 0.2, 0.9, fhAt.y );
// A lip may hang past the toe, but not far, and on a low head less, or it lies there as a slab.
float fhOut = fhAt.y > 1.0 ? 1.0 + 0.3 * ( 1.0 - exp( ( 1.0 - fhAt.y ) / 0.3 ) ) : fhAt.y;
if ( fhOut > 0.8 ) fhOut = 0.8 + ( fhOut - 0.8 ) * mix( 0.3, 1.0, smoothstep( 0.1, 0.8, fhTall ) );
float fhZ = fhHere.x + fhOut * fhFoot + fhLean * fhTall;
vec3 fhFlat = vec3( 0.0 );
float fhUpAt = fhHere.x + fhAt.x * fhFoot; // where it comes up out of its wake
if ( position.z > 2.5 ) {
  // The torn foam it leaves on the wake, from under its back out behind it.
  float fhS = position.z - 3.0;
  float fhBack = smoothstep( 0.1, 0.7, fhTall ) * mix( ${f(L.trail[0])}, ${f(L.trail[1])}, fhSmooth( vec2( fhX / 1.7, fhHere.x / 4.0 + 77.5 ) ) );
  fhLive = smoothstep( 0.08, 0.5, fhTall );
  fhZ = fhUpAt + 0.25 - fhS * ( fhBack + 0.25 );
  fhUp = 0.03;
  fhFlat = vec3( 1.0, max( 1.0 - fhLive, fhS ), 2.0 );
} else if ( position.z > 0.5 ) {
  // The thin foam it pushes ahead of it, lying on the water from under its front to a torn edge.
  float fhS = position.z - 1.0;
  float fhReach = smoothstep( 0.1, 0.6, fhTall ) * ( mix( ${f(L.spread[0])}, ${f(L.spread[1])}, fhSmooth( vec2( fhX / 1.3, fhHere.x / 3.0 + 57.5 ) ) ) + ${f(L.spread[2])} * fhHere.w ) * fhLive;
  float fhFrom = 0.5 * fhFoot;
  fhLive = smoothstep( 0.08, 0.6, fhTall );
  float fhAhead = mix( fhFrom, fhFoot + fhReach, fhS );
  fhZ = fhHere.x + fhAhead;
  fhUp = 0.035;
  fhFlat = vec3( 1.0, max( 1.0 - fhLive, clamp( ( fhAhead - 0.85 * fhFoot ) / ( 0.15 * fhFoot + fhReach + 0.05 ), 0.0, 1.0 ) ), 0.0 );
}
vec3 fhWater = waterCubic( vec2( fhX, fhZ ) );
vec3 fhPosition = vec3( fhX, fhWater.x + fhUp, fhZ );
// Its skin's lumps pass forward over it as it turns (\`creep\` of its run); the thin foam lies still on the water it is on.
float fhPassed = ${f(L.creep)} * fhHere.x;
// The normal through the same steps: stretched to the crest and foot, sheared by the lean, the crest's line and the water.
vec3 fhN = fhNorm.xyz * 2.0 - 1.0;
fhN = vec3( fhN.x * fhDraw, fhN.y * fhSize.y / max( 0.15, fhTall ), fhN.z * fhSize.x / fhFoot );
fhN.y -= fhN.z * ${f(L.lean)} * smoothstep( 0.2, 0.9, fhAt.y );
if ( fhFlat.x > 0.0 ) fhN = vec3( 0.0, 1.0, 0.0 );
fhN.x -= fhN.z * fhBend;
fhN.x -= fhN.y * ( fhWater.y );
fhN.z -= fhN.y * fhWater.z;
vec3 objectNormal = normalize( fhN );
vFhFace = fhFlat.x > 0.0 ? vec4( fhX, fhZ, 0.0, fhTall ) : vec4( fhX, fhZ - fhHere.x - fhPassed, - fhUp - fhPassed, fhTall );
if ( fhFlat.x == 0.0 ) {
  // The largest lumps of its skin stand out of the mesh.
  fhPosition += objectNormal * ( fhDomes( vFhFace.xyz / ${f(L.lumps[0])} ).w - 0.55 ) * ${f(L.stand[0])} * smoothstep( 0.05, 0.6, fhTall );
}
vFhWorld = fhPosition;
vFhLit = vec4( fhNorm.w, fhZ - fhUpAt, fhUp, fhFlat.x + fhFlat.y + fhFlat.z );
`;

const headFragmentPars = /* glsl */ `
${headNoise}
uniform vec3 waterFoamColor;
uniform vec3 waterSunDirection;
uniform vec3 waterSunRadiance;
varying vec3 vFhWorld;
varying vec4 vFhFace;
varying vec4 vFhLit;
// The round lumps of its skin: how their height falls away (m a m), and the light its bubbles add (0 … 1).
// One too small for the picture's own points gives way to its mean.
float fhLow = 1.0;
vec4 fhLumps( vec3 p, float dot_ ) {
  vec3 seen = 1.0 - smoothstep( vec3( 0.14 ), vec3( 0.45 ), dot_ / vec3( ${L.lumps.map(f).join(', ')} ) );
  vec2 fine = 1.0 - smoothstep( vec2( 0.25 ), vec2( 0.8 ), dot_ / vec2( ${L.grain.map(f).join(', ')} ) );
  float rough = fhRough( p );
  vec4 a = seen.x > 0.0 ? fhDomes( p / ${f(L.lumps[0])} ) : vec4( 0.0, 0.0, 0.0, 0.6 );
  vec4 b = seen.y > 0.0 ? fhDomes( p / ${f(L.lumps[1])} + 31.7 ) : vec4( 0.0, 0.0, 0.0, 0.6 );
  vec3 slope = seen.x * ${f(+(L.stand[0] / L.lumps[0]).toFixed(4))} * a.xyz + seen.y * rough * ${f(+(L.stand[1] / L.lumps[1]).toFixed(4))} * b.xyz;
  // Between the large lumps it is a little darker, softly.
  fhLow = 1.0 - ${f(L.low)} * ( seen.x * smoothstep( 0.75, 0.2, a.w ) + seen.y * rough * smoothstep( 0.75, 0.15, b.w ) );
  if ( seen.z > 0.0 ) slope += seen.z * rough * ${f(+(L.stand[2] / L.lumps[2]).toFixed(4))} * fhDomes( p / ${f(L.lumps[2])} + 71.3 ).xyz;
  // Bubbles: the tops of the finest lumps, few where it is smooth.
  float few = mix( 0.5, 0.25, rough );
  float light = fine.x > 0.0 ? fine.x * ${f(L.glint[0])} * smoothstep( few, 0.9, fhDomes( p / ${f(L.grain[0])} + 11.9 ).w ) : 0.0;
  if ( fine.y > 0.0 ) light += fine.y * ${f(L.glint[1])} * smoothstep( few + 0.05, 0.92, fhDomes( p / ${f(L.grain[1])} + 47.3 ).w );
  return vec4( slope, light );
}
// Torn, not cut: tongues drawn out down the face at three widths, holes and crumbs in them; 0 … 1, a half on the whole.
float fhTorn( vec2 p, float drawn ) {
  p.x += 0.10 * ( fhSmooth( p / 0.31 ) - 0.5 );
  vec2 q = vec2( p.x, p.y / drawn );
  return 0.5 * fhSmooth( q / ${f(L.tongues[0])} + 5.3 ) + 0.32 * fhSmooth( q / ${f(L.tongues[1])} + 19.1 ) + 0.18 * fhSmooth( q / ${f(L.tongues[2])} + 43.7 );
}
`;

const headColor = /* glsl */ `
float fhFar = smoothstep( 40.0, 140.0, length( vViewPosition ) );
vec4 fhGrain = fhLumps( vFhFace.xyz, length( fwidth( vFhWorld ) ) * 0.6 );
// How open it lies to the sky: the folds' own, from the slice. Its lumps make no dark lines of their own.
float fhOpen = mix( 0.12, 1.0, smoothstep( 0.3, 0.95, vFhLit.x ) ) * fhLow;
// Fresh foam is white (the band's own rule in rollerGlsl.ts): the sea's tint belongs to old foam.
diffuseColor.rgb = vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) );
// Through a tear one sees the shell's inside: it lies in the shade.
if ( ! gl_FrontFacing ) fhOpen *= 0.45;
float fhThin = 0.0;
if ( vFhLit.w > 2.5 ) {
  // Behind it: torn from the root on, thinner and more the wake's own the further back.
  float fhGone = clamp( vFhLit.w - 3.0, 0.0, 1.0 );
  float fhStays = fhTorn( vFhFace.xy, 1.3 ) + 0.16 * ( fhSmooth( vFhFace.xy / 0.05 ) - 0.5 ) - mix( 0.18, 0.74, fhGone );
  fhOpen = 0.92;
  fhThin = smoothstep( 0.0, 0.75, fhGone );
  float fhEdge = fwidth( fhStays ); // an edge finer than the picture's own points is drawn as wide as one, or it shows as stairs
  diffuseColor.a = smoothstep( - fhEdge, 0.1 + 0.2 * fhGone + fhEdge, fhStays ) * mix( 1.0, 0.4, fhGone ) * ( 1.0 - smoothstep( 0.85, 1.0, fhGone ) );
} else if ( vFhLit.w > 0.5 ) {
  // Ahead of its foot: whole at the root, then tongues, more see-through toward their tips, and crumbs at the very end.
  float fhGone = clamp( vFhLit.w - 1.0, 0.0, 1.0 );
  float fhCrumb = fhSmooth( vFhFace.xy / 0.045 ) - 0.5;
  // Holes open in it from the root on, and drawn threads are left between them.
  float fhHoles = abs( fhSmooth( vec2( vFhFace.x / 0.16, vFhFace.y / 0.3 ) + 3.1 ) + 0.5 * fhSmooth( vec2( vFhFace.x / 0.07, vFhFace.y / 0.13 ) + 61.7 ) - 0.75 );
  float fhStays = fhTorn( vFhFace.xy, ${f(L.drawn)} ) + 0.3 * fhGone * fhCrumb - 0.9 * fhGone * smoothstep( 0.1, 0.5, fhHoles ) - mix( 0.0, 0.72, pow( fhGone, 0.7 ) );
  fhOpen = 0.95;
  fhThin = fhGone;
  float fhEdge = fwidth( fhStays );
  diffuseColor.a = smoothstep( - fhEdge, 0.05 + 0.12 * fhGone + fhEdge, fhStays ) * mix( 1.0, 0.45, fhGone ) * ( 1.0 - smoothstep( 0.9, 1.0, fhGone ) );
} else {
  // It comes up out of its wake torn, over the foam it leaves there; a mass that leans back stays whole.
  // So does the crest's end, where the head runs out to nothing, and a metre that has landed alone.
  float fhWhole = smoothstep( 0.0, 0.45, min( max( vFhLit.y / 0.9, 2.2 * vFhLit.z ), 0.8 * vFhFace.w - 0.1 ) );
  float fhTear = 0.4 * fhSmooth( vFhFace.xy / 1.1 + 8.9 ) + 0.35 * fhSmooth( vFhFace.xy / 0.45 + 5.3 ) + 0.25 * fhSmooth( vFhFace.xy / 0.15 + 19.1 );
  // Where its height has run out nothing of it is left, whatever the tears say, or the mesh's own end shows as a straight cut.
  diffuseColor.a = smoothstep( - 0.08, 0.12, fhTear - 0.6 + 1.1 * fhWhole - 0.6 * ( 1.0 - smoothstep( 0.02, 0.35, vFhFace.w ) ) );
  // Low on its back it is the wake's own foam; its crown and its front are fresh.
  fhThin = 0.8 * ( 1.0 - smoothstep( 0.0, ${f(L.wake)}, vFhLit.y ) ) * mix( 1.0, 0.25, smoothstep( 0.15, 0.7, vFhLit.z ) );
}
if ( diffuseColor.a < 0.02 ) discard;
`;

const HEAD_NORMAL = /* glsl */ `#include <normal_fragment_maps>
{
  // The lumps' relief on the normal: their slope, less what of it runs through the skin.
  vec3 fhN = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
  vec3 fhSlope = vec3( fhGrain.x, - fhGrain.z, fhGrain.y ); // the skin's own axes: along, ahead, down
  fhN = normalize( fhN - ( fhSlope - fhN * dot( fhSlope, fhN ) ) );
  normal = normalize( ( viewMatrix * vec4( fhN + vec3( 0.0, ${f(L.soften)}, 0.0 ), 0.0 ) ).xyz );
}`;

/**
 * What light it sends on, held between open foam's white and foam's own shade: what goes in anywhere comes out again all round,
 * so its hollows are pale and a little blue, never grey (three's own light alone took them to a third of the lit side).
 */
const HEAD_WHITE = /* glsl */ `
{
  const vec3 fhWeigh = vec3( 0.2126, 0.7152, 0.0722 );
  vec3 fhWhite = diffuseColor.rgb * RECIPROCAL_PI * 0.85 * mix( vec3( dot( waterSunRadiance, fhWeigh ) ), waterSunRadiance, 0.12 );
#ifdef USE_ENVMAP
  // The sky's light by its strength alone: its colour goes to the shade.
  fhWhite += diffuseColor.rgb * RECIPROCAL_PI * dot( getIBLIrradiance( normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ), fhWeigh );
#endif
  vec3 fhN = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
  float fhSun = dot( fhN, waterSunDirection );
  // What shades it from the sun (another's shadow) shows in three's own sunlight.
  float fhSeen = mix( 1.0, clamp( dot( reflectedLight.directDiffuse, vec3( 1.0 ) ) / max( 1e-4, dot( diffuseColor.rgb * waterSunRadiance, vec3( 1.0 ) ) * RECIPROCAL_PI * max( fhSun, 0.05 ) ), 0.0, 1.0 ), smoothstep( 0.05, 0.3, fhSun ) );
  float fhLight_ = ( 0.62 * max( 0.0, ( fhSun + 0.6 ) / 1.6 ) * fhSeen + 0.38 * ( 0.5 + 0.5 * fhN.y ) ) * fhOpen;
  float fhBright = clamp( 1.25 * fhLight_ - 0.02, 0.0, 1.0 );
  // Bubbles catch the light where any falls: bright specks, never dark ones.
  outgoingLight = fhWhite * mix( ${v3(L.shade)} * mix( ${f(L.deep)}, 1.0, smoothstep( 0.1, 0.6, fhOpen ) ), ${v3(L.lit)}, fhBright ) * ( 1.0 + fhGrain.w * ( 0.35 + 0.65 * fhBright ) );
  // Where it thins, and in its shade, it takes the colour of the foam it lies among.
  // (On the water the sky's blue is in that colour too.)
  vec3 fhSea = waterFoamColor / max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) );
  fhSea.b = mix( fhSea.b, 1.0, 0.8 );
  outgoingLight *= mix( vec3( 1.0 ), fhSea, clamp( ${f(L.white)} + ${f(L.tint - L.white)} * ( 1.0 - fhBright ) + fhThin, 0.0, 1.0 ) ) * ( 1.0 - 0.14 * fhThin );
}
#include <opaque_fragment>`;

/**
 * What the head throws up, each piece on its own path from where the head was when it left: drops, torn bits of foam and
 * mist, clear over the crest at a landing and back down under gravity, then a low fringe along the top and the front while
 * it rolls. Nothing is kept from frame to frame: a drop's whole flight follows from the sea's time and its piece, so a
 * replay throws the same spray and a held moment holds it. How much and how high goes with the power (P).
 */
export const FOAM_SPRAY = {
  /** Sprites a piece, and the shares of them that are mist and torn bits; the rest are drops. */
  drops: 260,
  mist: 0.25,
  bits: 0.25,
  /** Their size, m: least and most. */
  size: [0.007, 0.02] as const,
  bitSize: [0.016, 0.046] as const,
  mistSize: [0.1, 0.42] as const,
  /** How high over the head they are thrown, m: at a landing as hard as the test piece's, and by the rolling, a metre of head. */
  burst: 1.35,
  roll: 0.42,
  /** The head's height the rolling must have to throw anything, m, and how much of the spray flies a metre over it. */
  from: 0.4,
  share: 0.95,
} as const;

const S = FOAM_SPRAY;
const sprayVertexPars = /* glsl */ `
${waterHeightPars}
${waterCubicPars}
uniform float waterTime;
attribute vec4 fhC0;
attribute vec4 fhC1;
attribute vec4 fhC2;
attribute vec4 fhC3;
attribute vec4 fhC4;
attribute vec4 fhPiece;
attribute vec4 fhState;
varying vec4 vFhDrop; // across the sprite (2), 0 a drop, 1 … 2 a torn bit and its form, 3 mist, how much is left
vec4 fhControl( int n ) { return n <= 0 ? fhC0 : n == 1 ? fhC1 : n == 2 ? fhC2 : n == 3 ? fhC3 : fhC4; }
float fhHash( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
`;

const sprayVertex = /* glsl */ `
float fhN = position.z;
float fhMist = step( fhN + 0.5, ${f(S.drops * S.mist)} );
float fhBit = step( fhN + 0.5, ${f(S.drops * (S.mist + S.bits))} ) - fhMist;
float fhSeed = fhState.x * 977.0;
float fhLife = mix( 0.95, 1.25, fhMist ) * ( 0.75 + 0.5 * fhHash( vec3( fhN, fhSeed, 3.0 ) ) );
float fhBeat = waterTime / fhLife + fhHash( vec3( fhN, fhSeed, 5.0 ) );
float fhTurn = mod( floor( fhBeat ), 997.0 );
float fhT = fract( fhBeat ) * fhLife;
vec4 fhR = vec4( fhHash( vec3( fhN, fhTurn, 1.0 + fhSeed ) ), fhHash( vec3( fhN, fhTurn, 2.0 + fhSeed ) ), fhHash( vec3( fhN, fhTurn, 4.0 + fhSeed ) ), fhHash( vec3( fhN, fhTurn, 8.0 + fhSeed ) ) );
float fhG = 1.0 + 2.0 * fhR.x;
int fhI = min( int( fhG ), 2 );
vec4 fhHere = mix( fhControl( fhI ), fhControl( fhI + 1 ), fhG - float( fhI ) );
float fhX = fhPiece.x + ( fhR.x - 0.5 ) * fhPiece.y;
// Thrown only since the landing. The burst as it was when this one left; it is over in half a second.
float fhBurst = min( 2.0, fhHere.w * exp( fhT / 0.8 ) ) * ( 1.0 - smoothstep( 0.35, 0.7, fhState.y - fhT ) );
float fhRoll = clamp( ( fhHere.z - ${f(S.from)} ) * ${f(S.share)}, 0.0, 1.0 );
float fhByBurst = step( fhHash( vec3( fhN, fhTurn, 16.0 + fhSeed ) ), fhBurst / ( fhBurst + 0.6 * fhRoll + 0.001 ) );
float fhFlies = step( fhR.w, mix( fhRoll, fhBurst, fhByBurst ) ) * step( fhT, fhState.y + 0.02 );
float fhThrow = mix( ${f(S.roll)} * fhHere.z * ( 0.15 + fhR.y * fhR.y ), ${f(S.burst)} * sqrt( fhBurst ) * ( 0.12 + fhR.y * fhR.y ), fhByBurst ) * mix( 1.0, 0.55, fhMist );
float fhRise = sqrt( 19.62 * max( 0.01, fhThrow ) );
// In the crest's own frame: it left the top or the front at the bore's pace, and the air holds it back.
float fhAhead = fhHere.y * mix( mix( 0.55, 1.02, fhR.z ), mix( 0.5, 0.95, fhR.z ), fhByBurst );
float fhHeld = mix( 0.9, 2.0, fhMist );
float fhRun = ( mix( 0.3, 1.5, fhByBurst ) * ( fhHash( vec3( fhN, fhTurn, 32.0 + fhSeed ) ) - 0.25 ) - fhHeld * fhT ) * fhT;
float fhAside = ( fhHash( vec3( fhN, fhTurn, 64.0 + fhSeed ) ) - 0.5 ) * mix( 0.5, 2.2, fhByBurst ) * fhT;
vec2 fhXz = vec2( fhX + fhAside, fhHere.x + fhAhead + fhRun );
// It leaves from the head's own top there (low at the foot), and is gone when it meets the water again.
float fhTop = fhHere.z * mix( 0.85, 0.1, smoothstep( 0.62, 1.0, fhAhead / max( 0.5, fhHere.y ) ) );
float fhFrom = waterCubic( vec2( fhX, fhHere.x + fhAhead ) ).x + fhTop;
float fhY = fhFrom + fhRise * fhT - 0.5 * mix( 9.81, 5.0, fhMist ) * fhT * fhT;
float fhSize = fhMist > 0.5 ? mix( ${f(S.mistSize[0])}, ${f(S.mistSize[1])}, fhR.y ) * ( 0.45 + 0.9 * fhT ) * mix( 0.6, 1.0, fhByBurst )
  : fhBit > 0.5 ? mix( ${f(S.bitSize[0])}, ${f(S.bitSize[1])}, fhR.z * fhR.z ) : mix( ${f(S.size[0])}, ${f(S.size[1])}, fhR.z * fhR.z );
float fhLeft = fhFlies * step( waterCubic( fhXz ).x, fhY );
vec3 transformed = vec3( fhXz.x, fhY, fhXz.y );
vFhDrop = vec4( position.xy, fhMist > 0.5 ? 3.0 : fhBit > 0.5 ? 1.0 + fhR.w : 0.0, 1.0 - fhT / fhLife );
`;

/** Rows of the thin foam ahead of the foot, and of the torn foam behind. */
const SPREAD_ROWS = 10;
const TRAIL_ROWS = 6;

/**
 * One piece's mesh: the thin foam ahead of the foot first (rows with z = 1 … 2), the torn foam behind (4 … 3), then the head over it, every point round the
 * section or every `step`-th (far pieces). x is the place across the piece, y the point round the section.
 */
function headGeometry(info: { columns: number; around: number; wide: number }, step: number): InstancedBufferGeometry {
  const along = Math.round((FOAM_HEAD.width * info.columns) / info.wide / step);
  const place: number[] = [];
  const index: number[] = [];
  const sheet = (rows: number, at: (k: number) => [number, number]) => {
    const first = place.length / 3;
    for (let i = 0; i <= along; i += 1) for (let k = 0; k <= rows; k += 1) place.push(i / along, ...at(k));
    for (let i = 0; i < along; i += 1) {
      for (let k = 0; k < rows; k += 1) {
        const a = first + i * (rows + 1) + k;
        const b = a + rows + 1;
        index.push(a, b + 1, b, a, a + 1, b + 1);
      }
    }
  };
  const around = Math.floor((info.around - 1) / step);
  sheet(around, (k) => [Math.round((k * (info.around - 1)) / around), 0]);
  const whole = index.length;
  const flat = Math.ceil(SPREAD_ROWS / step);
  sheet(flat, (k) => [0, 1 + k / flat]);
  const trail = Math.ceil(TRAIL_ROWS / step);
  sheet(trail, (k) => [0, 4 - k / trail]);
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(place), 3));
  // Read by nothing (the vertex shader makes the normal), but without one three shades every triangle flat.
  geometry.setAttribute('normal', new BufferAttribute(new Int8Array(place.length), 3, true));
  geometry.setIndex(new BufferAttribute(new Uint16Array(index), 1));
  geometry.setDrawRange(0, whole);
  geometry.instanceCount = 0;
  geometry.userData.thin = [whole, index.length - whole];
  return geometry;
}

/** What the sections' snapshot gives the heads. */
export interface HeadSea { foamSections?: Float32Array; foamSectionCount?: number }

export class FoamHeadMesh {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  readonly distant: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  /** False hides the heads and gives the water its white back (the capture tool's plain pictures). */
  shown = true;
  /** False leaves the water's own white as it is under the heads (the capture tool's comparison). */
  toning = true;
  /** The energy in every section's foam times this: the capture tool's weak and strong pictures of one moment. */
  power = 1;
  /** What it throws up. */
  readonly spray: Mesh<InstancedBufferGeometry, MeshBasicMaterial>;
  /** The torn foam ahead of the heads and behind them, whole and coarse. */
  private readonly thin: Mesh<InstancedBufferGeometry, MeshStandardMaterial>[] = [];
  private readonly buffers: InstancedInterleavedBuffer[] = [];
  private rows?: SectionRows;
  private readonly eye = { x: 0, z: 0 };

  constructor(readonly asset: FoamHeadAsset, uniforms: Record<string, { value: unknown }>) {
    const { info } = asset;
    const own = {
      fhPlace: { value: asset.place as Texture }, fhLight: { value: asset.light as Texture },
      fhForm: { value: [info.columns, info.around, info.frames, info.runPerFrame] }, fhSize: { value: [info.reach, info.rise, info.pace, info.wide] },
    };
    // One program, two materials: the thin foam is drawn after the heads and leaves no depth, or its see-through edges would
    // hide the head behind them and the water would show there as dark cracks and rims.
    const skin = (depthWrite: boolean) => {
      const made = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0, side: DoubleSide, transparent: true, forceSinglePass: true, depthWrite });
      made.onBeforeCompile = compile;
      keepCompiledUniforms(made);
      made.customProgramCacheKey = () => `breakline-foam-head${hazeLandKey(hazeLandRoute('front', 'rich'))}${pocketProgramKey()}`;
      onHazeLandChange(() => { made.needsUpdate = true; });
      return made;
    };
    const compile: MeshStandardMaterial['onBeforeCompile'] = (shader) => {
      Object.assign(shader.uniforms, uniforms, own);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${headVertexPars}${pocketLook.on ? pocketPars : ''}`)
        .replace('#include <beginnormal_vertex>', headVertex)
        .replace('#include <begin_vertex>', `vec3 transformed = fhPosition;${pocketLook.on ? '\ntransformed.z += pocketShift( vec2( fhX, fhZ ) ).x;' : ''}`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${headFragmentPars}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n${headColor}`)
        .replace('#include <normal_fragment_maps>', HEAD_NORMAL)
        .replace('#include <opaque_fragment>', HEAD_WHITE);
      const haze = hazeLandRoute('front', 'rich');
      if (haze) {
        Object.assign(shader.uniforms, horizonHazeUniforms);
        withHazeLand(shader, { route: haze, pixelToward: VIEW_TOWARD });
      }
    };
    const material = skin(true);
    const thinMaterial = skin(false);
    const make = (step: number) => {
      const geometry = headGeometry(info, step);
      const buffer = new InstancedInterleavedBuffer(new Float32Array(FOAM_HEAD_LOOK.capacity * HEAD_PIECE_STRIDE), HEAD_PIECE_STRIDE);
      buffer.setUsage(DynamicDrawUsage);
      ['fhC0', 'fhC1', 'fhC2', 'fhC3', 'fhC4', 'fhPiece', 'fhState'].forEach((name, n) => geometry.setAttribute(name, new InterleavedBufferAttribute(buffer, 4, 4 * n)));
      this.buffers.push(buffer);
      const mesh = new Mesh(geometry, material);
      mesh.frustumCulled = false;
      // After the sea and today's raised front, before the lip.
      mesh.renderOrder = -0.4;
      const rest = new InstancedBufferGeometry();
      Object.entries(geometry.attributes).forEach(([name, own_]) => rest.setAttribute(name, own_));
      rest.setIndex(geometry.index);
      const [from, count] = geometry.userData.thin as [number, number];
      rest.setDrawRange(from, count);
      rest.instanceCount = 0;
      const thin = new Mesh(rest, thinMaterial);
      thin.frustumCulled = false;
      thin.renderOrder = -0.39;
      this.thin.push(thin);
      return mesh;
    };
    this.mesh = make(1);
    this.distant = make(2);
    this.mesh.name = 'foam-engine-head';
    this.spray = this.makeSpray(uniforms);
    this.mesh.add(this.spray);
    this.mesh.add(this.distant, ...this.thin);
    this.mesh.visible = false;
  }

  private makeSpray(uniforms: Record<string, { value: unknown }>): Mesh<InstancedBufferGeometry, MeshBasicMaterial> {
    const geometry = new InstancedBufferGeometry();
    const place = new Float32Array(FOAM_SPRAY.drops * 12);
    const index = new Uint16Array(FOAM_SPRAY.drops * 6);
    for (let n = 0; n < FOAM_SPRAY.drops; n += 1) {
      place.set([-1, -1, n, 1, -1, n, 1, 1, n, -1, 1, n], 12 * n);
      index.set([4 * n, 4 * n + 1, 4 * n + 2, 4 * n, 4 * n + 2, 4 * n + 3], 6 * n);
    }
    geometry.setAttribute('position', new BufferAttribute(place, 3));
    geometry.setIndex(new BufferAttribute(index, 1));
    ['fhC0', 'fhC1', 'fhC2', 'fhC3', 'fhC4', 'fhPiece', 'fhState'].forEach((name, n) => geometry.setAttribute(name, new InterleavedBufferAttribute(this.buffers[0], 4, 4 * n)));
    geometry.instanceCount = 0;
    const material = new MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${sprayVertexPars}${pocketLook.on ? pocketPars : ''}`)
        .replace('#include <begin_vertex>', `${sprayVertex}${pocketLook.on ? 'transformed.z += pocketShift( fhXz ).x;' : ''}`)
        // The sprite faces the eye; no smaller than a pixel or so, fainter instead.
        .replace('#include <project_vertex>', `#include <project_vertex>
float fhLeast = - mvPosition.z * 0.0013;
if ( fhMist < 0.5 ) vFhDrop.w = min( 1.0, fhSize / fhLeast );
mvPosition.xy += position.xy * max( fhSize, fhLeast ) * fhLeft;
gl_Position = projectionMatrix * mvPosition;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
uniform vec3 waterFoamColor;
uniform vec3 waterSunRadiance;
varying vec4 vFhDrop;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
float fhAway = length( vFhDrop.xy );
// A torn bit has no round edge.
if ( vFhDrop.z > 0.5 && vFhDrop.z < 2.5 ) {
  float fhTurned = atan( vFhDrop.y, vFhDrop.x ) + 40.0 * vFhDrop.z;
  fhAway /= 0.68 + 0.2 * sin( 2.0 * fhTurned ) + 0.12 * sin( 5.0 * fhTurned + 9.0 * vFhDrop.z );
}
if ( fhAway > 1.0 ) discard;
diffuseColor.rgb = vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) ) * waterSunRadiance * RECIPROCAL_PI * vec3( 1.12, 1.16, 1.2 ) * vec3( ${f(1 - 0.22 * L.white)}, 1.0, 1.0 );
diffuseColor.a = vFhDrop.z > 2.5 ? 0.17 * ( 1.0 - fhAway * fhAway ) * ( 1.0 - fhAway * fhAway ) * smoothstep( 0.0, 0.4, vFhDrop.w ) : 0.92 * smoothstep( 1.0, 0.65, fhAway ) * vFhDrop.w;`);
    };
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-foam-spray${pocketProgramKey()}`;
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = -0.3;
    mesh.name = 'foam-engine-spray';
    return mesh;
  }

  /** Where the view is, for how fine each piece is drawn. */
  setEye(camera: PerspectiveCamera | { position: { x: number; z: number } }): void {
    this.eye.x = camera.position.x;
    this.eye.z = camera.position.z;
  }

  /** The heads of a new snapshot: laid out once for it, whoever asks first (the water's upload, then the draw). */
  update(sea: HeadSea, dx: number): void {
    const count = sea.foamSections ? sea.foamSectionCount ?? 0 : 0;
    let sections = sea.foamSections!;
    if (count > 0 && this.power !== 1) {
      sections = sections.slice();
      for (let o = 0; o < count * FOAM_SECTION_STRIDE; o += FOAM_SECTION_STRIDE) for (const field of [F.body, F.fast, F.burst]) sections[o + field] *= this.power;
    }
    this.rows = count > 0 && this.shown ? new SectionRows(sections, count, dx) : undefined;
    const off = (x: number, z: number) => Math.hypot(x - this.eye.x, z - this.eye.z);
    [this.mesh, this.distant].forEach((mesh, n) => {
      const keep = n === 0 ? (x: number, z: number) => off(x, z) < L.near : (x: number, z: number) => off(x, z) >= L.near && off(x, z) < L.far;
      const drawn = this.rows ? layHeadPieces(this.rows, this.buffers[n].array as Float32Array, keep) : 0;
      mesh.geometry.instanceCount = drawn;
      this.thin[n].geometry.instanceCount = drawn;
      this.buffers[n].clearUpdateRanges();
      this.buffers[n].addUpdateRange(0, drawn * HEAD_PIECE_STRIDE);
      this.buffers[n].needsUpdate = true;
    });
    this.spray.geometry.instanceCount = this.mesh.geometry.instanceCount;
    this.mesh.visible = this.rows !== undefined;
  }

  get pieces(): number { return this.mesh.visible ? this.mesh.geometry.instanceCount + this.distant.geometry.instanceCount : 0; }

  /**
   * The water's own white held back under and round the live heads, in what is about to be drawn only: `surface` (height,
   * foam) and `air` (fresh air, plume) per node of `grid`, and the drawn roller table `roller` (`columns` a slot), whose band is cut to end under the head.
   */
  tone(surface: Float32Array, air: Float32Array, grid: SurfaceGrid, roller: Float32Array, columns: number, column0: number, columnWidth: number): void {
    const { rows } = this;
    if (!rows || !this.toning) return;
    const s = rows.sections;
    const { nx, nz, spacing } = grid;
    for (let row = 0; row < rows.count; row += 1) {
      const o = row * FOAM_SECTION_STRIDE;
      if (s[o + F.stage] === FOAM_STAGE.lace) continue;
      const x = s[o + F.x];
      const z = s[o + F.z];
      const away = Math.hypot(x - this.eye.x, z - this.eye.z);
      if (away >= L.far) continue;
      // Near the sand the water gets its white back before the head is gone, or the foot of a low head stands on bare water.
      const height = writtenHeadHeight(s, o) * shoreShare(s[o + F.height]) ** 2 * Math.min(1, (L.far - away) / 20);
      if (height <= 0) continue;
      const foot = Math.max(1, s[o + F.foot]);
      // The nodes stand between the columns: each column tones the one or two nearest it.
      const from = Math.max(0, Math.ceil((x - 0.5 * rows.dx - grid.xMin) / spacing - 1e-6));
      const to = Math.min(nx - 1, Math.floor((x + 0.5 * rows.dx - grid.xMin) / spacing - 1e-6));
      const j0 = Math.max(0, Math.ceil((z - grid.zMin) / spacing));
      const j1 = Math.min(nz - 1, Math.floor((z + foot + 1 + FOAM_TONE.ahead - grid.zMin) / spacing));
      for (let j = j0; j <= j1; j += 1) {
        const stays = toneAt(grid.zMin + j * spacing - z, foot, height);
        for (let i = from; i <= to; i += 1) {
          surface[2 * (j * nx + i) + 1] *= stays;
          air[2 * (j * nx + i)] *= stays;
        }
      }
      const c = Math.round((x - column0) / columnWidth);
      if (c < 0 || c >= columns) continue;
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
        const q = (slot * columns + c) * ROLLER_STRIDE;
        if (!(roller[q + ROLLER_FIELD.scale] > 0) || Math.abs(roller[q + ROLLER_FIELD.crest] - z) >= 4) continue;
        // The old band (and the raised front laid on it) ends under the head, so it never shows ahead of it.
        const length = roller[q + ROLLER_FIELD.length];
        const under = Math.min(length, Math.max(0.5, z + FOAM_TONE.band * foot - roller[q + ROLLER_FIELD.crest]));
        roller[q + ROLLER_FIELD.length] = length + (under - length) * headTakes(height);
      }
    }
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.distant.geometry.dispose();
    for (const { geometry } of this.thin) geometry.dispose();
    this.thin[0].material.dispose();
    this.spray.geometry.dispose();
    this.spray.material.dispose();
    this.mesh.material.dispose();
    this.asset.place.dispose();
    this.asset.light.dispose();
  }
}
