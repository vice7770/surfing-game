import {
  BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh, MeshStandardMaterial,
  MeshBasicMaterial, type PerspectiveCamera, type Texture,
} from 'three';
import { FOAM_HEAD, FOAM_TONE, HEAD_PIECE_STRIDE, SectionRows, headTakes, layHeadPieces, toneAt, writtenHeadHeight } from '../wave/foamEngine/headPieces';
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
  shade: [0.4, 0.5, 0.59] as const,
  lit: [0.99, 1.0, 1.0] as const,
  /** Foam scatters what falls on it from all round: its light is taken with the normal bent this far to the sky (P). */
  soften: 0.5,
  /** Its skin's round lumps: four sizes, m across, how far each stands out, m (the first moves the mesh itself, the last are bubbles seen only close up), and how fast they pass over it beside its run (P). */
  lumps: [0.42, 0.17, 0.07, 0.027] as const,
  stand: [0.11, 0.05, 0.022, 0.009] as const,
  creep: 0.3,
  /** Its outline frays into bubbles (P). */
  fray: 0.12,
  /** The thin foam it pushes ahead of its foot, m, least and most, and how much more at a landing (P). */
  spread: [0.3, 1.5, 0.7] as const,
  /** Its tongues: how wide the three sizes are, m, and how many times longer down the face than wide (P). */
  tongues: [0.62, 0.2, 0.07] as const,
  drawn: 4,
  /** Its back thins out over the wake over this many m from the crest, and takes the wake's colour over the next (it comes up out of the wake some 2 m ahead of the crest); its shade takes that much of it (P). */
  back: 0.6,
  wake: [0.8, 3] as const,
  tint: 0.75,
} as const;

/** The textures the head's program reads, for the test that counts them: its own and, in the page, three's own (sky light, shadow). */
export const FOAM_HEAD_SAMPLERS = ['waterSurface', 'fhPlace', 'fhLight'] as const;

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
const v3 = (c: readonly number[]) => `vec3( ${c.map(f).join(', ')} )`;
const L = FOAM_HEAD_LOOK;
/** Smooth seeded curves along the beach, 0 … 1, and round domes in space (their slope, their height 0 … 1): placed so, no way a skin faces can draw them out into streaks. */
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
vec4 fhDomes( vec3 at ) {
  vec3 p = FH_TURN * at;
  p += 0.22 * sin( 1.7 * p.yzx + 0.9 * p.zxy );
  vec3 cell = floor( p - 0.5 );
  vec3 off = vec3( 0.0 );
  float near = 8.0;
  for ( int n = 0; n < 8; n += 1 ) {
    vec3 c = cell + vec3( n & 1, ( n >> 1 ) & 1, n >> 2 );
    vec3 d = p - c - 0.5 - 0.9 * ( fhHash3( c ) - 0.5 );
    float a = dot( d, d );
    if ( a < near ) { near = a; off = d; }
  }
  float h = max( 0.0, 1.0 - near / 0.64 );
  return vec4( h > 0.0 ? ( off * FH_TURN ) * ( - 2.0 / 0.64 ) : vec3( 0.0 ), h );
}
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
varying vec4 vFhLit;  // open, how far ahead of the crest (m), over the water (m); 0 the head, 1 … 2 the thin foam ahead of it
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
float fhUp = fhAt.z * fhTall - 0.16 * ( 1.0 - fhLive );
float fhLean = ${f(L.lean)} * max( 0.0, fhAt.z ) * smoothstep( 0.2, 0.9, fhAt.y );
// A lip thrown past the toe is drawn in to it, or it lies there as a slab.
float fhOut = fhAt.y > 0.88 ? 0.88 + 0.16 * ( 1.0 - exp( ( 0.88 - fhAt.y ) / 0.16 ) ) : fhAt.y;
float fhZ = fhHere.x + fhOut * fhFoot + fhLean * fhTall;
vec3 fhFlat = vec3( 0.0 );
if ( position.z > 0.5 ) {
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
vFhLit = vec4( fhNorm.w, fhZ - fhHere.x, fhUp, fhFlat.x + fhFlat.y );
`;

const headFragmentPars = /* glsl */ `
${headNoise}
uniform vec3 waterFoamColor;
uniform vec3 waterSunDirection;
uniform vec3 waterSunRadiance;
varying vec3 vFhWorld;
varying vec4 vFhFace;
varying vec4 vFhLit;
// The round lumps of its skin, three sizes: how their height falls away (m a m), and how high the point lies among them (0 … 1).
// One too small for the picture's own points gives way to its mean.
vec4 fhLumps( vec3 p, float dot_ ) {
  vec4 seen = 1.0 - smoothstep( vec4( 0.12 ), vec4( 0.4 ), dot_ / vec4( ${L.lumps.map(f).join(', ')} ) );
  vec4 a = seen.x > 0.0 ? fhDomes( p / ${f(L.lumps[0])} ) : vec4( 0.0 );
  vec4 b = seen.y > 0.0 ? fhDomes( p / ${f(L.lumps[1])} + 31.7 ) : vec4( 0.0 );
  vec4 c = seen.z > 0.0 ? fhDomes( p / ${f(L.lumps[2])} + 71.3 ) : vec4( 0.0 );
  vec4 d = seen.w > 0.0 ? fhDomes( p / ${f(L.lumps[3])} + 11.9 ) : vec4( 0.0 );
  vec4 high = mix( vec4( 0.6 ), vec4( a.w, b.w, c.w, d.w ), seen );
  return vec4( seen.x * a.xyz * ${f(+(L.stand[0] / L.lumps[0]).toFixed(4))} + seen.y * b.xyz * ${f(+(L.stand[1] / L.lumps[1]).toFixed(4))} + seen.z * c.xyz * ${f(+(L.stand[2] / L.lumps[2]).toFixed(4))} + seen.w * d.xyz * ${f(+(L.stand[3] / L.lumps[3]).toFixed(4))}, dot( high, vec4( 0.22, 0.34, 0.28, 0.16 ) ) );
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
// How open it lies to the sky: the fold's own (from the slice), and between its lumps.
float fhOpen = clamp( 0.3 + 0.95 * vFhLit.x, 0.0, 1.0 ) * ( 0.35 + 0.65 * smoothstep( 0.2, 0.75, fhGrain.w ) );
// Fresh foam is white (the band's own rule in rollerGlsl.ts): the sea's tint belongs to old foam.
diffuseColor.rgb = vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) );
// Through a tear one sees the shell's inside: it lies in the shade.
if ( ! gl_FrontFacing ) fhOpen *= 0.35;
float fhThin = 0.0;
if ( vFhLit.w > 0.5 ) {
  // Ahead of its foot: whole at the root, then tongues, more see-through toward their tips, and crumbs at the very end.
  float fhGone = clamp( vFhLit.w - 1.0, 0.0, 1.0 );
  float fhCrumb = fhSmooth( vFhFace.xy / 0.045 ) - 0.5;
  // Holes open in it from the root on, and drawn threads are left between them.
  float fhHoles = abs( fhSmooth( vec2( vFhFace.x / 0.16, vFhFace.y / 0.42 ) + 3.1 ) + 0.5 * fhSmooth( vec2( vFhFace.x / 0.07, vFhFace.y / 0.2 ) + 61.7 ) - 0.75 );
  float fhStays = fhTorn( vFhFace.xy, ${f(L.drawn)} ) + 0.3 * fhGone * fhCrumb - 0.9 * fhGone * smoothstep( 0.1, 0.5, fhHoles ) - mix( 0.0, 0.72, pow( fhGone, 0.7 ) );
  fhOpen = 0.8 + 0.2 * fhGrain.w;
  fhThin = fhGone;
  diffuseColor.a = smoothstep( 0.0, 0.05 + 0.12 * fhGone, fhStays ) * mix( 1.0, 0.45, fhGone ) * ( 1.0 - smoothstep( 0.9, 1.0, fhGone ) );
} else {
  // It thins into the water and into its own wake at its edges, torn, never as a line.
  // Its back frays at the crest as its foot does on the water, but only where it lies low: a mass that leans back stays whole.
  float fhIn = max( vFhLit.y, 2.0 * vFhLit.z );
  float fhCut = 1.0 - smoothstep( -0.02, 0.18, min( vFhLit.z, ${f(+(0.18 / L.back).toFixed(3))} * fhIn ) );
  diffuseColor.a = mix( 1.0, smoothstep( fhCut - 0.15, fhCut + 0.15, 0.3 * fhGrain.w - 0.35 + 1.4 * fhTorn( vFhFace.xy, 2.0 ) ), smoothstep( 0.02, 0.2, fhCut ) );
  // Low on its back it is the wake's own foam; its crown and its front are fresh.
  fhThin = ( 1.0 - smoothstep( ${f(L.wake[0])}, ${f(L.wake[1])}, vFhLit.y ) ) * mix( 1.0, 0.45, smoothstep( 0.2, 0.9, vFhLit.z ) );
  diffuseColor.a *= smoothstep( - 0.05, ${f(+(1.5 * L.back).toFixed(3))}, fhIn );
  // Seen along its skin, it is bubbles and drops, not an edge.
  float fhGraze = 1.0 - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) );
  if ( 1.4 * fhGrain.w - 0.35 < ${f(L.fray)} * smoothstep( 0.72, 1.0, fhGraze ) * ( 1.0 - fhFar ) ) discard;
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
  outgoingLight = fhWhite * mix( ${v3(L.shade)}, ${v3(L.lit)}, fhBright );
  // Where it thins, and in its shade, it takes the colour of the foam it lies among.
  vec3 fhSea = waterFoamColor / max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) );
  outgoingLight *= mix( vec3( 1.0 ), fhSea, clamp( ${f(L.tint)} * ( 1.0 - fhBright ) + fhThin, 0.0, 1.0 ) ) * ( 1.0 - 0.14 * fhThin );
}
#include <opaque_fragment>`;

/**
 * What the head throws up: drops and mist off its front, each on its own path from where the head was when it left, up with
 * the landing's burst and down under gravity. Nothing is kept from frame to frame: a drop's whole flight follows from the
 * sea's time and its piece, so a replay throws the same spray and a held moment holds it.
 */
export const FOAM_SPRAY = {
  /** Drops a piece, and the share of them that are mist (P). */
  drops: 80,
  mist: 0.3,
  /** Their size, m (drops, mist), and how high the burst and the plain rolling throw them, m (P). */
  size: [0.006, 0.02] as const,
  mistSize: [0.18, 0.55] as const,
  burst: 1.5,
  roll: 0.3,
  /** How much of them flies: for each metre of head, and with the burst (P). */
  share: 0.55,
} as const;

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
varying vec4 vFhDrop; // across the sprite (2), mist, how much is left
vec4 fhControl( int n ) { return n <= 0 ? fhC0 : n == 1 ? fhC1 : n == 2 ? fhC2 : n == 3 ? fhC3 : fhC4; }
float fhHash( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
`;

const sprayVertex = /* glsl */ `
float fhN = position.z;
float fhMist = step( fhN, ${f(FOAM_SPRAY.drops * FOAM_SPRAY.mist)} );
float fhLife = mix( 0.75, 1.1, fhMist ) * ( 0.7 + 0.6 * fhHash( vec3( fhN, fhState.x * 977.0, 3.0 ) ) );
float fhBeat = waterTime / fhLife + fhHash( vec3( fhN, fhState.x * 977.0, 5.0 ) );
float fhTurn = mod( floor( fhBeat ), 997.0 );
float fhT = fract( fhBeat ) * fhLife;
vec4 fhR = vec4( fhHash( vec3( fhN, fhTurn, 1.0 + fhState.x * 611.0 ) ), fhHash( vec3( fhN, fhTurn, 2.0 + fhState.x * 611.0 ) ),
  fhHash( vec3( fhN, fhTurn, 4.0 + fhState.x * 611.0 ) ), fhHash( vec3( fhN, fhTurn, 8.0 + fhState.x * 611.0 ) ) );
float fhG = 1.0 + 2.0 * fhR.x;
int fhI = min( int( fhG ), 2 );
vec4 fhHere = mix( fhControl( fhI ), fhControl( fhI + 1 ), fhG - float( fhI ) );
float fhX = fhPiece.x + ( fhR.x - 0.5 ) * fhPiece.y;
// Thrown only since the landing, and only as much as the head is worth.
float fhBurst = fhHere.w;
float fhFlies = step( fhR.w, ${f(FOAM_SPRAY.share)} * fhHere.z + fhBurst ) * step( fhT, fhState.y + 0.02 );
float fhThrow = ${f(FOAM_SPRAY.roll)} * fhHere.z + ${f(FOAM_SPRAY.burst)} * fhBurst * fhR.y * fhR.y;
float fhRise = sqrt( 2.0 * 9.81 * max( 0.01, fhThrow ) ) * ( 0.5 + 0.5 * fhR.z ) * mix( 1.0, 0.6, fhMist );
// In the crest's own frame: it left the front at the bore's pace, and the air holds it back.
float fhAhead = fhHere.y * mix( 0.45 + 0.5 * fhR.z, 0.6 + 0.5 * fhR.z, fhMist );
float fhRun = ( 0.9 * ( fhR.y - 0.25 ) - 1.1 * fhT ) * fhT * mix( 1.6, 2.6, fhMist );
vec2 fhXz = vec2( fhX + ( fhR.w - 0.5 ) * 1.4 * fhT, fhHere.x + fhAhead + fhRun );
float fhOver = fhHere.z * mix( 0.3 + 0.3 * fhR.y, 0.02 + 0.45 * fhR.w, fhMist ) + fhRise * fhT - 0.5 * mix( 9.81, 4.5, fhMist ) * fhT * fhT;
float fhSize = mix( mix( ${f(FOAM_SPRAY.size[0])}, ${f(FOAM_SPRAY.size[1])}, fhR.y ), mix( ${f(FOAM_SPRAY.mistSize[0])}, ${f(FOAM_SPRAY.mistSize[1])}, fhR.y ) * ( 0.5 + fhT ), fhMist );
float fhLeft = fhFlies * step( 0.0, fhOver );
vec3 transformed = vec3( fhXz.x, waterCubic( fhXz ).x + fhOver, fhXz.y );
vFhDrop = vec4( position.xy, fhMist, 1.0 - fhT / fhLife );
`;

/** Rows of the thin foam ahead of the foot. */
const SPREAD_ROWS = 10;

/**
 * One piece's mesh: the thin foam ahead of the foot first (rows with z = 1 … 2), then the head over it, every point round the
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
  const flat = Math.ceil(SPREAD_ROWS / step);
  sheet(flat, (k) => [0, 1 + k / flat]);
  const around = Math.floor((info.around - 1) / step);
  sheet(around, (k) => [Math.round((k * (info.around - 1)) / around), 0]);
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(place), 3));
  // Read by nothing (the vertex shader makes the normal), but without one three shades every triangle flat.
  geometry.setAttribute('normal', new BufferAttribute(new Int8Array(place.length), 3, true));
  geometry.setIndex(new BufferAttribute(new Uint16Array(index), 1));
  geometry.instanceCount = 0;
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
  private readonly buffers: InstancedInterleavedBuffer[] = [];
  private rows?: SectionRows;
  private readonly eye = { x: 0, z: 0 };

  constructor(readonly asset: FoamHeadAsset, uniforms: Record<string, { value: unknown }>) {
    const { info } = asset;
    const own = {
      fhPlace: { value: asset.place as Texture }, fhLight: { value: asset.light as Texture },
      fhForm: { value: [info.columns, info.around, info.frames, info.runPerFrame] }, fhSize: { value: [info.reach, info.rise, info.pace, info.wide] },
    };
    const material = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0, side: DoubleSide, transparent: true, forceSinglePass: true });
    material.onBeforeCompile = (shader) => {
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
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-foam-head${hazeLandKey(hazeLandRoute('front', 'rich'))}${pocketProgramKey()}`;
    onHazeLandChange(() => { material.needsUpdate = true; });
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
      return mesh;
    };
    this.mesh = make(1);
    this.distant = make(2);
    this.mesh.name = 'foam-engine-head';
    this.spray = this.makeSpray(uniforms);
    this.mesh.add(this.spray);
    this.mesh.add(this.distant);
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
mvPosition.xy += position.xy * fhSize * fhLeft;
gl_Position = projectionMatrix * mvPosition;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
uniform vec3 waterFoamColor;
uniform vec3 waterSunRadiance;
varying vec4 vFhDrop;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
float fhAway = length( vFhDrop.xy );
if ( fhAway > 1.0 ) discard;
diffuseColor.rgb = vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) ) * waterSunRadiance * RECIPROCAL_PI * vec3( 1.12, 1.16, 1.2 );
diffuseColor.a = mix( 0.9 * smoothstep( 1.0, 0.6, fhAway ), 0.22 * ( 1.0 - fhAway * fhAway ) * ( 1.0 - fhAway * fhAway ) * smoothstep( 0.0, 0.3, vFhDrop.w ), vFhDrop.z );`);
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
      const height = writtenHeadHeight(s, o) * Math.min(1, (L.far - away) / 20);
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
    this.spray.geometry.dispose();
    this.spray.material.dispose();
    this.mesh.material.dispose();
    this.asset.place.dispose();
    this.asset.light.dispose();
  }
}
