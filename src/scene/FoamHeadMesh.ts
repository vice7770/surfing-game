import {
  BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, LessDepth, Mesh, MeshStandardMaterial,
  MeshBasicMaterial, Points, Vector4, type PerspectiveCamera, type Texture,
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
  feet: [0.9, 1.02, 5.3, 9] as const,
  drift: 0.23,
  /**
   * Foam is lit from inside: the darkest it gets and its lit side, in shares of the light that falls on open foam. On the
   * screen, after the tone curve, the shade is about 70 % of the lit side and a little blue (P).
   */
  shade: [0.46, 0.55, 0.62] as const,
  /** Between its large lumps it is this much less open to the light, softly (P). */
  low: 0.08,
  /** Deep in a fold the shade goes on down to this share of itself (P). */
  deep: 0.66,
  lit: [1.13, 1.15, 1.15] as const,
  /** Foam scatters what falls on it from all round: its light is taken with the normal bent this far to the sky (P). */
  soften: 0.8,
  /**
   * Its skin's round lumps: three sizes, m across, and how far each stands out, m (P). They run into each other softly, so
   * no line marks where two meet; the first moves the mesh itself. The two small ones are rough in some places and all but
   * gone in others (`rough`: over how many m that changes, and the least share left).
   */
  lumps: [0.46, 0.21, 0.075] as const,
  stand: [0.12, 0.11, 0.04] as const,
  rough: [1.1, 0.3] as const,
  /** How much of the lumps' slope the light sees: real whitewater shows little form and much grain (order 2c). */
  form: 0.33,
  /**
   * Its grain, from the baked noise in space (slice/grain.mjs): how wide one of its three layers is, m, and the fine one's seen close by; how much light and
   * dark the first two add, share of light a standard deviation; how much a dark speck takes and a glint adds (P).
   */
  grain: [0.48, 1.37, 0.71, 0.19] as const,
  stains: [0.075, 0.045] as const,
  specks: 0.5,
  /** A dark speck shows the water's own hue (P). */
  hue: [0.8, 1.03, 1.08] as const,
  /** Within this many m of the eye its torn edges are drawn by themselves, over what lies behind them. */
  edges: 22,
  /**
   * Its grain is carried by the skin: two copies, half a life apart (`FOAM_SECTIONS.life`) and faded so that each starts again
   * unseen. How far the water falls ahead of the crest, m a m,
   * for the place the grain is read at (P): the shape's own upright, or a steep face draws every speck out.
   */
  carried: 0.4,
  /** Where the skin is drawn out to this many times a copy's own length and more, the grain that stands in the crest's frame takes over: whole at the second. */
  drawnOut: [1.7, 3.2] as const,
  /** From the first distance to the second, m, it takes over everywhere: one copy to read, and from there one grain is all the picture's points can show (P). */
  oneCopy: [22, 28] as const,
  /** How fast that one, the tears and the wet patches pass over the skin beside its run (P): more, and they boil. */
  creep: 0.04,
  /**
   * Its foot (order 3a): below this share of its height the front runs out over the face instead of dropping to it, from under the lip to
   * the toe and past it in tongues: least and most, m, how wide, m, and over how many m of run each grows and goes (P).
   */
  apron: 0.42,
  runs: [0.02, 0.75, 1.25, 2.6] as const,
  /** The thin foam it pushes ahead of its foot, m, least and most, and how much more at a landing (P): a hem, no carpet (order 2c). */
  spread: [0.05, 0.25, 0.1] as const,
  /** Its front ends in torn foam this high over the water, m, and so far its grain tears it (P). */
  hem: [0.14, 2.8] as const,
  /** On the walls of its hollows: wet patches this wide, m, this many times longer down the wall, and how much light one takes (P). */
  wet: [0.3, 1.7, 0.36] as const,
  /**
   * Water through thin places (order 2c, change 5): how wide a patch is, m, from what share of thinness, chance, height and open end it
   * shows (more, and there are fewer), how softly it begins, and its brightness beside the lit white (P). They ride on the skin as its grain does.
   */
  glass: [0.34, 0.62, 0.26, 0.4] as const,
  /** Its tongues: how wide the three sizes are, m, and how many times longer down the face than wide (P). */
  tongues: [0.74, 0.25, 0.08] as const,
  drawn: 1.3,
  /** The torn foam it leaves behind it on its own wake, from where it comes up out of it, m, least and most (P). */
  trail: [0.9, 2.3] as const,
  /** Over how many m from there it goes from the wake's colour to its own, and how much of the sea's foam colour its white and its shade keep (P). */
  wake: 1.7,
  white: 0.05,
  tint: 0.85,
} as const;

/** The textures the head's program reads, for the test that counts them: its own and, in the page, three's own (sky light, shadow). */
export const FOAM_HEAD_SAMPLERS = ['waterSurface', 'fhPlace', 'fhLight', 'fhGrainMap'] as const;

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
const v3 = (c: readonly number[]) => `vec3( ${c.map(f).join(', ')} )`;
const L = FOAM_HEAD_LOOK;
/** Smooth seeded curves along the beach, 0 … 1, and round lumps in space (their slope, their height 0 … 1): placed so, no way a skin faces can draw them out into streaks. */
export const headNoise = /* glsl */ `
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
varying vec3 vFhToe; // how far toward its foot, 0 … 1 and over; how fast its height falls away along the crest, m a m; how thin it is, 0 … 1
varying vec4 vFhCopyA; // where a copy of its grain is read (3), how much of it shows
varying vec4 vFhCopyB;
varying vec4 vFhLit;  // open, how far ahead of where it comes up out of the wake (m), over the water (m); 0 the head, 1 … 2 the thin foam ahead of it, 3 … 4 the torn foam behind
vec4 fhControl( int n ) { return n <= 0 ? fhC0 : n == 1 ? fhC1 : n == 2 ? fhC2 : n == 3 ? fhC3 : fhC4; }
// How long the step round the section to the next point of the form is there, m, near enough.
float fhStep( vec2 uv, float foot, float tall ) {
  vec2 next = vec2( 1.0 / fhForm.y, 0.0 );
  vec2 off = texture( fhPlace, uv + next ).yz - texture( fhPlace, uv - next ).yz;
  return length( off * vec2( foot, tall ) );
}
vec4 fhCopy( vec4 held, float run, vec2 uv0, vec2 uv1, float between, float x, float aside, float now ) {
  float age = fract( held.w );
  float then = held.x;
  float tall = held.z * mix( ${f(L.heights[0])}, ${f(L.heights[1])}, fhSmooth( vec2( x / ${f(L.heights[2])}, then / ${f(L.heights[3])} + 23.5 ) ) );
  float foot = held.y * mix( ${f(L.feet[0])}, ${f(L.feet[1])}, fhSmooth( vec2( x / ${f(L.feet[2])}, then / ${f(L.feet[3])} + 41.5 ) ) );
  vec2 back = vec2( 0.0, ( then - run ) / ( fhForm.w * fhForm.z ) );
  vec3 at = mix( texture( fhPlace, uv0 + back ), texture( fhPlace, uv1 + back ), between ).xyz;
  float ahead = at.y * foot + ${f(L.lean)} * at.z * tall * smoothstep( 0.2, 0.9, at.y );
  float other = floor( held.w );
  float drawn = now / max( 0.004, fhStep( uv0 + back, foot, tall ) );
  return vec4( x + aside + 3.7 * other, then + ahead + 1.9 * other, ${f(L.carried)} * ahead - at.z * tall, sin( 3.14159265 * age ) * ( 1.0 - smoothstep( ${f(L.drawnOut[0])}, ${f(L.drawnOut[1])}, drawn ) ) );
}
`;

/**
 * A point of the head from its place on it (`fhPos`: across the piece, round the section, which sheet), as its crest stands
 * now. The coat's bits leave from the same points, `fhAgo` m of run before, and between two points round the section.
 */
const headVertex = (coat: boolean) => /* glsl */ `
// Its place across the piece and round the section; the crest there, and how it bends.
float fhG = 1.0 + 2.0 * fhPos.x;
float fhX = fhPiece.x + ( fhPos.x - 0.5 ) * fhPiece.y;
int fhI = min( int( fhG ), 2 );
vec4 fhP = fhControl( fhI );
vec4 fhQ = fhControl( fhI + 1 );
vec4 fhHere = mix( fhP, fhQ, fhG - float( fhI ) );
float fhThen = fhHere.x - fhAgo;
float fhBend = mix( fhQ.x - fhControl( fhI - 1 ).x, fhControl( fhI + 2 ).x - fhP.x, fhG - float( fhI ) ) / fhPiece.y;
// Which of the form's columns stands here (its slice joins itself), and the frame the crest's own way has turned it to.
vec2 fhWarp = vec2( fhSmooth( vec2( fhX / ${f(L.widths[1])}, 3.5 ) ), fhSmooth( vec2( ( fhX + 0.05 ) / ${f(L.widths[1])}, 3.5 ) ) );
float fhDraw = 1.0 + ( fhWarp.y - fhWarp.x ) * ${f(L.widths[0] * 20)};
float fhColumns = fhForm.x;
// By when the crest came here and not by the clock: while it rolls its form keeps its place, and the next wave shows another stretch.
float fhShift = ${f(L.drift)} * ( waterTime - fhHere.x / 6.35 );
float fhU = mod( ( fhX + ${f(L.widths[0])} * fhWarp.x + fhShift ) * fhColumns / fhSize.w, fhColumns );
float fhU0 = floor( fhU );
float fhTurned = ( fhThen + ${f(L.turns[0])} * ( fhSmooth( vec2( fhX / ${f(L.turns[1])}, 11.5 ) ) + 0.5 * fhSmooth( vec2( fhX / ${f(L.turns[1] / 2.3)}, 17.5 ) ) ) ) / fhForm.w;
float fhRow = ( fhTurned + 0.5 ) / fhForm.z;
vec2 fhUv0 = vec2( ( fhPos.y * fhColumns + fhU0 + 0.5 ) / ( fhColumns * fhForm.y ), fhRow );
vec2 fhUv1 = vec2( ( fhPos.y * fhColumns + mod( fhU0 + 1.0, fhColumns ) + 0.5 ) / ( fhColumns * fhForm.y ), fhRow );
vec4 fhAt = mix( texture( fhPlace, fhUv0 ), texture( fhPlace, fhUv1 ), fhU - fhU0 );
vec4 fhNorm = mix( texture( fhLight, fhUv0 ), texture( fhLight, fhUv1 ), fhU - fhU0 );${coat ? `
{
  vec2 fhNext = vec2( 1.0 / fhForm.y, 0.0 );
  fhAt = mix( fhAt, mix( texture( fhPlace, fhUv0 + fhNext ), texture( fhPlace, fhUv1 + fhNext ), fhU - fhU0 ), fhBetween );
  fhNorm = mix( fhNorm, mix( texture( fhLight, fhUv0 + fhNext ), texture( fhLight, fhUv1 + fhNext ), fhU - fhU0 ), fhBetween );
}` : ''}
// Its height is the foam's own, and it stands taller here and further forward there as it goes.
float fhTall = fhHere.z * mix( ${f(L.heights[0])}, ${f(L.heights[1])}, fhSmooth( vec2( fhX / ${f(L.heights[2])}, fhThen / ${f(L.heights[3])} + 23.5 ) ) );
float fhFoot = fhHere.y * mix( ${f(L.feet[0])}, ${f(L.feet[1])}, fhSmooth( vec2( fhX / ${f(L.feet[2])}, fhThen / ${f(L.feet[3])} + 41.5 ) ) );
float fhLive = smoothstep( 0.0, ${f(2 * FOAM_HEAD.least)}, fhHere.z );
// A tip thrown far over the head is held back a little, or it stands there as a fin.
float fhHigh = fhAt.z > 0.8 ? 0.8 + 0.35 * ( 1.0 - exp( ( 0.8 - fhAt.z ) / 0.35 ) ) : fhAt.z;
float fhUp = fhHigh * fhTall - 0.16 * ( 1.0 - fhLive );
// How far its tongues run out past the toe here; none on a low head.
float fhRuns = smoothstep( 0.15, 0.7, fhTall ) * mix( ${f(L.runs[0])}, ${f(L.runs[1])}, smoothstep( 0.27, 0.62, 0.5 * fhSmooth( vec2( fhX / ${f(L.runs[2])} + 3.1, fhHere.x / ${f(L.runs[3])} + 67.5 ) ) + 0.08 * fhSmooth( vec2( fhX / ${f(+(L.runs[2] * 0.37).toFixed(3))}, fhHere.x / ${f(L.runs[3])} + 13.5 ) ) + 0.42 * fhSmooth( vec2( fhX / ${f(+(L.runs[2] * 3.1).toFixed(3))}, fhHere.x / ${f(+(L.runs[3] * 1.7).toFixed(3))} + 91.5 ) ) ) );
float fhLean = ${f(L.lean)} * max( 0.0, fhHigh ) * smoothstep( 0.2, 0.9, fhAt.y );
// A lip may hang past the toe, but not far, and on a low head less, or it lies there as a slab.
float fhOut = fhAt.y > 1.0 ? 1.0 + 0.3 * ( 1.0 - exp( ( 1.0 - fhAt.y ) / 0.3 ) ) : fhAt.y;
if ( fhOut > 0.8 ) fhOut = 0.8 + ( fhOut - 0.8 ) * mix( 0.3, 1.0, smoothstep( 0.1, 0.8, fhTall ) );
float fhZ = fhHere.x + fhOut * fhFoot + fhLean * fhTall;
// Its foot: what stood as a wall under the lip lies out over the face, a hand high under it and nothing at its end.
float fhLow_ = smoothstep( 0.6, 0.85, fhAt.y ) * clamp( 1.0 - fhHigh / ${f(L.apron)}, 0.0, 1.0 );
fhLow_ *= step( ${f(0.55)}, fhPos.y / ( fhForm.y - 1.0 ) );
float fhLies = fhLow_ * fhLow_ * fhLow_;
fhZ = mix( fhZ, max( fhZ, fhHere.x + fhFoot + fhRuns ), fhLies );
vec3 fhFlat = vec3( 0.0 );
float fhUpAt = fhHere.x + fhAt.x * fhFoot; // where it comes up out of its wake
if ( fhPos.z > 2.5 ) {
  // The torn foam it leaves on the wake, from under its back out behind it.
  float fhS = fhPos.z - 3.0;
  float fhBack = smoothstep( 0.1, 0.7, fhTall ) * mix( ${f(L.trail[0])}, ${f(L.trail[1])}, fhSmooth( vec2( fhX / 1.7, fhHere.x / 4.0 + 77.5 ) ) );
  fhLive = smoothstep( 0.08, 0.5, fhTall );
  fhZ = fhUpAt + 0.25 - fhS * ( fhBack + 0.25 );
  fhUp = 0.03;
  fhFlat = vec3( 1.0, max( 1.0 - fhLive, fhS ), 2.0 );
} else if ( fhPos.z > 0.5 ) {
  // The thin foam it pushes ahead of it, lying on the water from under its front to a torn edge.
  float fhS = fhPos.z - 1.0;
  float fhReach = smoothstep( 0.1, 0.6, fhTall ) * ( mix( ${f(L.spread[0])}, ${f(L.spread[1])}, fhSmooth( vec2( fhX / 1.3, fhHere.x / 3.0 + 57.5 ) ) ) + ${f(L.spread[2])} * fhHere.w ) * fhLive;
  // From within the torn foam's root behind, or a tear in the head shows a strip of bare water between the two.
  float fhFrom = min( 0.5 * fhFoot, fhUpAt - fhHere.x + 0.1 );
  fhLive = smoothstep( 0.08, 0.6, fhTall );
  float fhAhead = mix( fhFrom, fhFoot + fhRuns + fhReach, fhS );
  fhZ = fhHere.x + fhAhead;
  fhUp = 0.035;
  fhFlat = vec3( 1.0, max( 1.0 - fhLive, clamp( ( fhAhead - 0.85 * fhFoot ) / ( 0.15 * fhFoot + fhRuns + fhReach + 0.05 ), 0.0, 1.0 ) ), 0.0 );
}
vec3 fhWater = waterCubic( vec2( fhX, fhZ ) );
vec3 fhPosition = vec3( fhX, fhWater.x + fhUp, fhZ );
// Its skin's lumps pass forward over it as it turns (\`creep\` of its run); the thin foam lies still on the water it is on.
float fhPassed = ${f(L.creep)} * fhHere.x;
// The normal through the same steps: stretched to the crest and foot, sheared by the lean, the crest's line and the water.
vec3 fhN = fhNorm.xyz * 2.0 - 1.0;
fhN = vec3( fhN.x * fhDraw, fhN.y * fhSize.y / max( 0.15, fhTall ), fhN.z * fhSize.x / fhFoot );
fhN.y -= fhN.z * ${f(L.lean)} * smoothstep( 0.2, 0.9, fhAt.y );
fhN = mix( normalize( fhN ), vec3( 0.0, 1.0, 0.35 ), smoothstep( 0.05, 0.7, fhLow_ ) );
if ( fhFlat.x > 0.0 ) fhN = vec3( 0.0, 1.0, 0.0 );
fhN.x -= fhN.z * fhBend;
fhN.x -= fhN.y * ( fhWater.y );
fhN.z -= fhN.y * fhWater.z;
vec3 objectNormal = normalize( fhN );
vFhFace = fhFlat.x > 0.0 ? vec4( fhX, fhZ, 0.0, fhTall ) : vec4( fhX, fhZ - fhHere.x - fhPassed, - fhUp - fhWater.x - fhPassed, fhTall );
${coat ? '' : `
{
  // Each copy is read where this point of the skin stands half way through the copy's life, so it is stretched least.
  float fhNow = fhStep( fhUv0, fhFoot, fhTall );
  vFhCopyA = fhCopy( mix( fhI < 2 ? fhA1 : fhA2, fhI < 2 ? fhA2 : fhA3, fhG - float( fhI ) ), fhThen, fhUv0, fhUv1, fhU - fhU0, fhX, 0.0, fhNow );
  vFhCopyB = fhCopy( mix( fhI < 2 ? fhB1 : fhB2, fhI < 2 ? fhB2 : fhB3, fhG - float( fhI ) ), fhThen, fhUv0, fhUv1, fhU - fhU0, fhX, 5.3, fhNow );
  // The thin foam lies on the water, and so does the foot: its grain is the one that stands in the crest's frame.
  float fhOwn_ = fhFlat.x > 0.0 ? 0.0 : 1.0 - smoothstep( 0.1, 0.5, fhLow_ );
  vFhCopyA.w *= fhOwn_;
  vFhCopyB.w *= fhOwn_;
}`}
if ( fhFlat.x == 0.0 ) {
  // The largest lumps of its skin stand out of the mesh.
  fhPosition += objectNormal * ( ${coat ? `fhDomes( vFhFace.xyz / ${f(L.lumps[0])} ).w` : `( vFhCopyA.w * vFhCopyA.w * fhDomes( vFhCopyA.xyz / ${f(L.lumps[0])} ).w + vFhCopyB.w * vFhCopyB.w * fhDomes( vFhCopyB.xyz / ${f(L.lumps[0])} ).w )`} - 0.55 ) * ${f(L.stand[0])} * smoothstep( 0.05, 0.6, fhTall ) * ( 1.0 - 0.85 * fhLow_ );
}
vFhWorld = fhPosition;
vFhToe = vec3( fhOut, abs( fhQ.z - fhP.z ) * 2.0 / fhPiece.y, 1.0 - smoothstep( 0.4, 0.95, fhAt.w ) );
vFhLit = vec4( mix( fhNorm.w, 0.95, smoothstep( 0.1, 0.7, fhLow_ ) ), fhZ - fhUpAt, fhUp, fhFlat.x + fhFlat.y + fhFlat.z );
`;

const headFragmentPars = /* glsl */ `
${headNoise}
uniform float fhEdges; // 1 draws the torn edges alone
uniform vec3 waterFoamColor;
uniform vec3 waterSunDirection;
uniform vec3 waterSunRadiance;
varying vec3 vFhWorld;
varying vec4 vFhFace;
varying vec3 vFhToe;
varying vec4 vFhCopyA;
varying vec4 vFhCopyB;
varying vec4 vFhLit;
uniform highp sampler3D fhGrainMap;
// The round lumps of its skin: how their height falls away, as far as the light sees it (m a m), and its grain: light and
// dark at every size, specks of the water's own hue, glints. One too small for the picture's own points gives way to its mean.
float fhLow = 1.0;
float fhSpeck = 0.0;
float fhGlint = 0.0;
float fhEven = 0.0; // the grain by itself, round 0
// The same grain where it stands in the crest's frame: for what is drawn out, and for the tears of the front.
vec4 fhGrainStill( vec3 p, float dot_, float one ) {
  vec3 q = FH_TURN * p;
  vec3 lod = max( vec3( 0.0 ), log2( dot_ * 64.0 / vec3( ${L.grain.slice(0, 3).map(f).join(', ')} ) ) - 0.6 + 0.25 * one );
  vec2 fine = textureLod( fhGrainMap, p / ${f(L.grain[0])}, lod.x ).rg;
  float wide = textureLod( fhGrainMap, q / ${f(L.grain[1])} + 0.37, lod.y ).r;
  float spots = textureLod( fhGrainMap, ( FH_TURN * q ) / ${f(L.grain[2])} + 0.71, lod.z ).g;
  return vec4( fine.r - 0.5, wide - 0.5, 0.7 * ( 2.0 * spots - 1.0 ) + 0.55 * ( 2.0 * fine.g - 1.0 ), 0.0 );
}
vec4 fhGrainAt( vec3 p, float dot_ ) {
  vec3 q = FH_TURN * p;
  vec2 fine = texture( fhGrainMap, p / ${f(L.grain[0])}, -0.6 ).rg;
  float wide = texture( fhGrainMap, q / ${f(L.grain[1])} + 0.37, -0.6 ).r;
  float spots = texture( fhGrainMap, ( FH_TURN * q ) / ${f(L.grain[2])} + 0.71, -0.6 ).g;
  // Close by a finer layer, or the specks stand there blurred.
  float close = 1.0 - smoothstep( 0.006, 0.014, dot_ );
  float crumbs = close > 0.0 ? close * ( textureLod( fhGrainMap, q / ${f(L.grain[3])} + 0.13, max( 0.0, log2( dot_ * ${f(+(64 / L.grain[3]).toFixed(1))} ) ) ).g * 2.0 - 1.0 ) : 0.0;
  return vec4( fine.r - 0.5, wide - 0.5, 0.7 * ( 2.0 * spots - 1.0 ) + 0.55 * ( 2.0 * fine.g - 1.0 ) + 0.5 * crumbs, 0.0 );
}
// Its lumps by both copies: only those that show are worked out.
vec4 fhDomesAt( vec3 p, float size, float other, float partA, float one ) {
  vec4 held = vec4( 0.0 );
  if ( one < 1.0 ) {
    if ( partA < 1.0 ) held += ( 1.0 - partA ) * fhDomes( vFhCopyB.xyz / size + other );
    if ( partA > 0.0 ) held += partA * fhDomes( vFhCopyA.xyz / size + other );
  }
  // Two of them mixed are softer than one: so is the one.
  return one > 0.0 ? mix( held, vec4( 0.0, 0.0, 0.0, 0.08 ) + 0.87 * fhDomes( p / size + other ), one ) : held;
}
// Its grain, and how much light that leaves.
float fhGrains( vec3 p, float dot_, float rough, float one ) {
  // Copies that share no pattern: weighed so, together they are as rough as one, whatever their ages.
  float still = sqrt( max( 0.0, 1.0 - vFhCopyA.w * vFhCopyA.w - vFhCopyB.w * vFhCopyB.w ) );
  still *= smoothstep( 0.2, 0.45, still );
  still = sqrt( mix( still * still, 1.0, one ) );
  vec2 held = vec2( vFhCopyA.w, vFhCopyB.w ) * sqrt( 1.0 - one );
  float hem = smoothstep( 0.45, 0.6, vFhToe.x );
  float both = 1.0 / sqrt( dot( held, held ) + still * still );
  vec4 plain = still > 0.0 || hem > 0.0 ? fhGrainStill( p, dot_, one ) : vec4( 0.0 );
  // Fine, wide, its specks and the close ones; round 0. (Where a copy's reads begin or end it weighs nothing, so what the picture's next point read does not matter.)
  vec4 grain = still * plain;
  if ( held.x > 0.0 ) grain += held.x * fhGrainAt( vFhCopyA.xyz, dot_ );
  if ( held.y > 0.0 ) grain += held.y * fhGrainAt( vFhCopyB.xyz, dot_ );
  grain *= both;
  fhEven = mix( 0.6 * grain.x + 0.55 * grain.y, 0.6 * plain.x + 0.55 * plain.y, hem );
  float broken = mix( 0.6, 1.25, rough );
  float spots = grain.z * broken;
  fhSpeck = clamp( - spots, 0.0, 1.0 );
  fhGlint = clamp( 1.6 * spots - 0.4, 0.0, 1.0 );
  // (The noise is a little darker than its middle, and two copies are so more than one.)
  return ( 1.0 - 0.05 * one ) * max( 0.0, 1.0 + 6.4 * ( ${f(L.stains[0])} * grain.x + ${f(L.stains[1])} * grain.y ) + ${f(L.specks)} * clamp( spots, -1.0, 1.0 ) );
}
vec3 fhLumps( vec3 p, float dot_, float rough, float one ) {
  vec2 seen = 1.0 - smoothstep( vec2( 0.14 ), vec2( 0.45 ), dot_ / vec2( ${L.lumps.slice(0, 2).map(f).join(', ')} ) );
  // Its lumps are carried as its grain is.
  float partA = vFhCopyA.w * vFhCopyA.w / max( 0.01, vFhCopyA.w * vFhCopyA.w + vFhCopyB.w * vFhCopyB.w );
  vec4 a = seen.x > 0.0 ? fhDomesAt( p, ${f(L.lumps[0])}, 0.0, partA, one ) : vec4( 0.0, 0.0, 0.0, 0.6 );
  vec4 b = seen.y > 0.0 ? fhDomesAt( p, ${f(L.lumps[1])}, 31.7, partA, one ) : vec4( 0.0, 0.0, 0.0, 0.6 );
  // Between the large lumps it is a little darker, softly.
  fhLow = 1.0 - ${f(L.low)} * ( seen.x * smoothstep( 0.75, 0.2, a.w ) + seen.y * rough * smoothstep( 0.75, 0.15, b.w ) );
  return ${f(L.form)} * ( seen.x * ${f(+(L.stand[0] / L.lumps[0]).toFixed(4))} * a.xyz + seen.y * rough * ${f(+(L.stand[1] / L.lumps[1]).toFixed(4))} * b.xyz );
}
// Torn, not cut: tongues drawn out down the face at three widths, holes and crumbs in them; 0 … 1, a half on the whole.
float fhTorn( vec2 p, float drawn ) {
  p.x += 0.10 * ( fhSmooth( p / 0.31 ) - 0.5 );
  vec2 q = vec2( p.x, p.y / drawn );
  return 0.5 * fhSmooth( q / ${f(L.tongues[0])} + 5.3 ) + 0.32 * fhSmooth( q / ${f(L.tongues[1])} + 19.1 ) + 0.18 * fhSmooth( q / ${f(L.tongues[2])} + 43.7 );
}
`;

/** Low on its back the head is the wake's own foam. */
const ownWake = `0.8 * ( 1.0 - smoothstep( 0.0, ${f(L.wake)}, vFhLit.y ) ) * mix( 1.0, 0.25, smoothstep( 0.15, 0.7, vFhLit.z ) )`;
const headColor = /* glsl */ `
float fhFar = smoothstep( 40.0, 140.0, length( vViewPosition ) );
float fhDot = length( fwidth( vFhWorld ) ) * 0.6;
float fhOne = vFhLit.w > 0.5 ? 0.0 : smoothstep( ${L.oneCopy.map(f).join(', ')}, length( vViewPosition ) );
float fhRoughHere = fhRough( vFhFace.xyz );
vec4 fhGrain = vec4( 0.0, 0.0, 0.0, fhGrains( vFhFace.xyz, fhDot, fhRoughHere, fhOne ) );
// How open it lies to the sky: the folds' own, from the slice. Its lumps make no dark lines of their own.
float fhOpen = mix( 0.12, 1.0, smoothstep( 0.3, 0.95, vFhLit.x ) );
// Fresh foam is white (the band's own rule in rollerGlsl.ts): the sea's tint belongs to old foam.
diffuseColor.rgb = vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) );
// Through a tear one sees the shell's inside: it lies in the shade.
if ( ! gl_FrontFacing ) fhOpen *= 0.45;
float fhThin = 0.0;
bool fhLeft = true;
float fhGlass = 0.0;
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
  float fhHoles = abs( fhSmooth( vFhFace.xy / 0.24 + 3.1 ) + 0.5 * fhSmooth( mat2( 0.8, 0.6, -0.6, 0.8 ) * vFhFace.xy / 0.1 + 61.7 ) - 0.75 );
  float fhStays = fhTorn( vFhFace.xy, ${f(L.drawn)} ) + 0.3 * fhGone * fhCrumb - 0.9 * fhGone * smoothstep( 0.1, 0.5, fhHoles ) - mix( 0.0, 0.72, pow( fhGone, 0.7 ) );
  fhOpen = 0.95;
  fhThin = fhGone;
  float fhEdge = fwidth( fhStays );
  diffuseColor.a = smoothstep( - fhEdge, 0.05 + 0.12 * fhGone + fhEdge, fhStays ) * mix( 1.0, 0.45, fhGone ) * ( 1.0 - smoothstep( 0.9, 1.0, fhGone ) );
} else {
  // It comes up out of its wake torn, over the foam it leaves there; a mass that leans back stays whole.
  // So does the crest's end, where the head runs out to nothing, and a metre that has landed alone.
  // The open end breaks off at every height somewhere else: one line from top to bottom reads as a wall.
  float fhEnd = smoothstep( 0.25, 0.8, vFhToe.y ) * ( 0.65 * fhSmooth( mat2( 0.8, 0.6, -0.6, 0.8 ) * vFhFace.yz / 0.42 + 31.9 ) + 0.35 * fhSmooth( mat2( 0.6, -0.8, 0.8, 0.6 ) * vFhFace.yz / 0.17 + 87.3 ) );
  float fhWhole = smoothstep( 0.0, 0.45, min( max( vFhLit.y / 0.9, 2.2 * vFhLit.z ), 0.65 * vFhFace.w - 0.07 - 1.1 * fhEnd ) );
  float fhFine = 0.5 + 1.4 * fhEven;
  float fhTear = 0.32 * fhSmooth( vFhFace.xy / 1.1 + 8.9 ) + 0.33 * fhSmooth( vFhFace.xy / 0.45 + 5.3 ) + 0.35 * fhFine;
  // Where its height has run out nothing of it is left, whatever the tears say, or the mesh's own end shows as a straight cut.
  float fhStays = fhTear - 0.6 + 1.1 * fhWhole - 0.6 * ( 1.0 - smoothstep( 0.02, 0.35, vFhFace.w ) );
  // Its front ends torn a hand over the water, never in the mesh's own straight edge.
  float fhHem = smoothstep( 0.55, 0.85, vFhToe.x ) * ( 1.0 - vFhLit.z / ${f(L.hem[0])} );
  // (By the grain in space: a pattern laid on the skin was drawn out there into a row of teeth.)
  fhStays = min( fhStays, 0.8 * ( 1.0 - fhHem ) - 0.14 + ${f(L.hem[1])} * fhEven );
  float fhEdge = fwidth( fhStays );
  diffuseColor.a = smoothstep( - 0.02 - fhEdge, 0.06 + fhEdge, fhStays );
  // Near the eye its solid part is drawn first and its torn edges after it, without depth ('edges'): or an edge one can see through hides the foam behind it and shows the dark water instead.
  float fhWay = length( vViewPosition );
  if ( fhEdges > 0.5 ? diffuseColor.a >= 0.5 || fhWay >= ${f(L.edges)} : fhWay < ${f(L.edges)} && diffuseColor.a < 0.5 ) { fhLeft = false; discard; }
  if ( fhWay < ${f(L.edges)} ) diffuseColor.a = min( 1.0, 2.0 * diffuseColor.a );
  // Low on its back it is the wake's own foam; its crown and its front are fresh.
  fhThin = ${ownWake};
  // Water runs down the hollows' walls: dark patches a hand or two wide, with glints in them.
  float fhHeld = vFhCopyA.w * vFhCopyA.w + vFhCopyB.w * vFhCopyB.w;
  float fhFront = smoothstep( 0.4, 0.6, vFhToe.x ) * smoothstep( 0.25, 0.5, vFhFace.w ) * smoothstep( 0.1, 0.3, vFhLit.z / max( 0.1, vFhFace.w ) ) * smoothstep( 0.3, 0.7, fhHeld );
  if ( fhFront > 0.0 ) {
    // In thin places the water shows through, mostly high on the front and at the open end.
    vec2 fhPa = mat2( 0.8, 0.6, -0.6, 0.8 ) * vec2( vFhCopyA.x, vFhCopyA.y + vFhCopyA.z );
    vec2 fhPb = mat2( 0.8, 0.6, -0.6, 0.8 ) * vec2( vFhCopyB.x, vFhCopyB.y + vFhCopyB.z );
    float fhSome = vFhCopyA.w * vFhCopyA.w * ( 0.76 * fhSmooth( fhPa / ${f(L.glass[0])} + 71.3 ) + 0.24 * fhSmooth( fhPa / ${f(+(L.glass[0] * 0.37).toFixed(3))} + 19.7 ) )
      + vFhCopyB.w * vFhCopyB.w * ( 0.76 * fhSmooth( fhPb / ${f(L.glass[0])} + 71.3 ) + 0.24 * fhSmooth( fhPb / ${f(+(L.glass[0] * 0.37).toFixed(3))} + 19.7 ) );
    fhSome = fhSome / fhHeld + min( 0.24, 0.26 * vFhToe.z + 0.1 * smoothstep( 0.35, 0.75, vFhLit.z / vFhFace.w ) + 0.2 * smoothstep( 0.25, 0.8, vFhToe.y ) + 0.1 * fhEven );
    fhGlass = fhFront * smoothstep( ${f(L.glass[1])}, ${f(+(L.glass[1] + L.glass[2]).toFixed(3))}, fhSome );
    fhGrain.w = mix( fhGrain.w, 1.0, 0.3 * fhGlass );
  }
  float fhWall = ( 1.0 - smoothstep( 0.35, 0.85, vFhLit.x ) ) * smoothstep( 0.1, 0.4, vFhFace.w );
  if ( fhWall > 0.0 ) {
    vec2 fhDown = vec2( vFhFace.x + 0.35 * vFhFace.y, vFhFace.z / ${f(L.wet[1])} ) / ${f(L.wet[0])};
    float fhPatch = fhWall * smoothstep( 0.42, 0.68, 0.7 * fhSmooth( fhDown + 13.1 ) + 0.3 * fhSmooth( 2.7 * fhDown + 37.9 ) );
    fhGrain.w *= 1.0 - ${f(L.wet[2])} * fhPatch * ( 1.0 - 1.6 * fhGlint );
    fhSpeck = max( fhSpeck, 0.8 * fhPatch * ( 1.0 - fhGlint ) );
  }
}
if ( diffuseColor.a < 0.02 ) { fhLeft = false; discard; }
// Its lumps last, and only where it is drawn: they are most of the work.
if ( fhLeft ) {
  fhGrain.xyz = fhLumps( vFhFace.xyz, fhDot, fhRoughHere, fhOne );
  if ( vFhLit.w <= 0.5 ) fhOpen *= fhLow;
}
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
export const HEAD_WHITE = /* glsl */ `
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
  outgoingLight = fhWhite * mix( ${v3(L.shade)} * mix( ${f(L.deep)}, 1.0, smoothstep( 0.1, 0.6, fhOpen ) ), ${v3(L.lit)}, fhBright ) * fhGrain.w * mix( vec3( 1.0 ), ${v3(L.hue)}, fhSpeck );
  // Where it thins, and in its shade, it takes the colour of the foam it lies among.
  // (On the water the sky's blue is in that colour too.)
  vec3 fhSea = waterFoamColor / max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) );
  fhSea.b = mix( fhSea.b, 1.0, 0.8 );
  outgoingLight *= mix( vec3( 1.0 ), fhSea, clamp( ${f(L.white)} + ${f(L.tint - L.white)} * ( 1.0 - fhBright ) + fhThin, 0.0, 1.0 ) ) * ( 1.0 - 0.14 * fhThin );
  outgoingLight = mix( outgoingLight, fhWhite * vec3( 0.5, 1.13, 1.12 ) * ${f(L.glass[3])} * fhGrain.w, 0.85 * fhGlass );
}
#include <opaque_fragment>`;

/**
 * The coat: small torn bits all over the skin, each thrown a few centimetres off it and back (order 2c). At 5 to 15 m
 * whitewater is a cloud of these, not a surface. A bit leaves from a point of the baked skin as it stood then, most in
 * clumps that last a moment, flies on its own path in the crest's frame, and is lit as the skin it left. Like the spray it
 * keeps nothing from frame to frame. Three sets by distance: whole, a third as many but larger, and low torn tufts.
 */
export const FOAM_COAT = {
  /** Bits a piece (two metres of crest, about 11 m² of skin); full from the first distance to the second, m, gone 3 m outside them. */
  sets: [
    { bits: 3000, tufts: 0.4, from: -9, to: 12, wide: 1, opacity: 0.9 },
    { bits: 1000, tufts: 0.5, from: 12, to: 25, wide: 1.7, opacity: 0.9 },
    { bits: 90, tufts: 1, from: 25, to: 50, wide: 2.6, opacity: 0.5 },
  ],
  /** How wide they are, m: least and most, the small ones commonest (P). */
  size: [0.008, 0.02] as const,
  /** A tuft is a handful of such bits on one sprite, cut out of the baked grain: how wide, m, least and most (P). */
  tuft: [0.09, 0.2] as const,
  /** How high they are thrown falls by e every so many m, and at most so many times that (P). */
  stand: 0.085,
  most: 4,
  /** A tuft lasts this many times longer than a single bit (P): about 0.45 s. */
  last: 1.5,
  /** On its face a tuft and a single bit go with the skin, thrown only so much of their way (P); at the crown, the foot and the crest's open end they fly free. */
  heavy: [0.15, 0.35] as const,
  /** Bits a clump, the share in clumps, a clump's half width, least and most, m, and how long it lasts, s (P). */
  clump: [18, 0.7, 0.05, 0.2, 0.6] as const,
} as const;

const C = FOAM_COAT;
const coatVertexPars = /* glsl */ `
uniform vec4 fhCoat; // full from, to (m), how wide, how opaque
uniform float fhTufts; // the share of them that are tufts
uniform vec4 fhScreen; // the picture drawn into: its height, points, is w
varying vec4 vFhBit; // its way on the screen (2), its form, how opaque
varying vec4 vFhTuft; // half its length and its width, m; 1 a tuft, 0 a single bit; how far on its way
// How open the baked skin lay there 'ago' s before, near enough: one point of the form, without the crest's own wander.
float fhOpenAt( vec2 put, float ago ) {
  float u = mod( ( fhPiece.x + ( put.x - 0.5 ) * fhPiece.y + ${f(L.drift)} * ( waterTime - fhControl( 2 ).x / 6.35 ) ) * fhForm.x / fhSize.w, fhForm.x );
  return texture( fhLight, vec2( ( floor( put.y * ( fhForm.y - 1.0 ) ) * fhForm.x + floor( u ) + 0.5 ) / ( fhForm.x * fhForm.y ), ( ( fhControl( 2 ).x - fhState.z * ago ) / fhForm.w + 0.5 ) / fhForm.z ) ).w;
}
`;
const coatVertex = /* glsl */ `
float fhNth = position.z;
float fhSeed = floor( fhState.x * 60000.0 );
vec3 fhA = fhHash3( vec3( fhNth, 7.0, fhSeed ) );
float fhHigh0 = ${f(C.stand)} * min( ${f(C.most)}, - log( max( 0.001, fhA.x ) ) );
float fhIsTuft = step( fract( 53.0 * fhA.z ), fhTufts );
float fhLife = ( 1.7 * sqrt( 2.0 * fhHigh0 / 9.81 ) + 0.07 ) * mix( 1.0, ${f(C.last)}, fhIsTuft );
float fhBeat = waterTime / fhLife + 31.0 * fhA.z;
float fhTurnNo = mod( floor( fhBeat ), 8192.0 );
float fhT = fract( fhBeat ) * fhLife;
vec3 fhB = fhHash3( vec3( fhNth, fhTurnNo, fhSeed + 1.0 ) );
vec3 fhD = fhHash3( vec3( fhNth, fhTurnNo, fhSeed + 2.0 ) );
// Its clump, as that stood when it left.
float fhNo = floor( fhNth / ${f(C.clump[0])} );
vec3 fhK = fhHash3( vec3( fhNo, mod( floor( ( waterTime - fhT ) / ${f(C.clump[4])} + 0.137 * fhNo ), 8192.0 ), fhSeed + 3.0 ) );
float fhWide = mix( ${f(C.clump[2])}, ${f(C.clump[3])}, fract( 7.0 * fhK.z ) );
vec2 fhPut = fhA.y < ${f(C.clump[1])} ? vec2( fract( fhK.x + ( fhB.x + fhD.x - 1.0 ) * fhWide / fhPiece.y ), fhK.y + ( fhB.y + fhD.y - 1.0 ) * fhWide / 5.5 ) : fhB.xy;
// Up to half as many again in the hollows: of two places every other clump takes the one that lies deeper.
if ( fhK.z > 0.5 ) {
  vec2 fhElse = vec2( fract( fhPut.x + 0.37 ), fract( fhPut.y + 0.29 ) );
  if ( fhOpenAt( fhElse, fhT ) < fhOpenAt( fhPut, fhT ) ) fhPut = fhElse;
}
float fhRound = clamp( fhPut.y, 0.0, 0.999 ) * ( fhForm.y - 1.0 );
float fhBetween = fract( fhRound );
vec3 fhPos = vec3( fhPut.x, floor( fhRound ), 0.0 );
float fhAgo = fhState.z * fhT;
`;
/** After the skin's point and normal: the flight. */
const coatFlight = /* glsl */ `
float fhOpenEnd = clamp( abs( fhQ.z - fhP.z ) / ( 0.25 * fhPiece.y ), 0.0, 1.0 ) * ( 1.0 - smoothstep( 0.3, 0.9, fhTall ) );
float fhLoose = max( max( smoothstep( 0.35, 0.65, fhHigh ) * smoothstep( -0.1, 0.3, objectNormal.y ), smoothstep( 0.75, 1.0, fhOut ) ), fhOpenEnd );
float fhHeavy = mix( mix( ${f(C.heavy[1])}, ${f(C.heavy[0])}, fhIsTuft ), 1.0, fhLoose );
float fhForce = fhHeavy * smoothstep( -0.1, 0.6, fhTall ) * mix( 0.6, 1.25, fhK.z ) * ( 1.0 + 0.3 * min( 1.0, fhHere.w ) );
float fhHollow = 1.0 - smoothstep( 0.35, 0.8, fhNorm.w );
// Out of a hollow it falls; low at the front it is thrown ahead of the foot; at the crest's open end out past it.
vec3 fhAim = objectNormal + mix( vec3( 0.0, 0.6, 0.15 ), vec3( 0.0, - 0.9, 0.2 ), fhHollow ) + 1.2 * ( vec3( fhD.y, fhD.z, fhB.z ) - 0.5 );
fhAim.z += 1.3 * smoothstep( 0.7, 1.0, fhOut ) * ( 1.0 - smoothstep( 0.1, 0.5, fhUp ) );
fhAim.x -= 1.4 * clamp( ( fhQ.z - fhP.z ) / ( 0.25 * fhPiece.y ), -1.0, 1.0 ) * ( 1.0 - smoothstep( 0.3, 0.9, fhTall ) );
vec3 fhGo = normalize( fhAim ) * sqrt( 19.62 * fhHigh0 ) * fhForce;
// A tuft is mostly air: it rises as high as a bit and takes longer over it.
float fhSlow = mix( 1.0, ${f(+(1 / C.last).toFixed(3))}, fhIsTuft );
fhGo *= fhSlow;
fhPosition += fhGo * fhT - vec3( 0.0, 4.905 * fhT * fhT * fhSlow * fhSlow * fhHeavy, 0.0 );
fhGo.y -= 9.81 * fhT * fhSlow * fhSlow * fhHeavy;
// Off the skin it comes out of the skin's own shade: a grey bit before lit foam is dirt.
float fhFree = mix( 0.6, 0.25, fhHollow ) * smoothstep( 0.0, 0.1, fhT );
objectNormal = normalize( mix( objectNormal, vec3( 0.0, 1.0, 0.0 ), 0.5 * fhFree ) );
vFhLit.x = mix( vFhLit.x, 0.95, fhFree );
float fhKept = step( fract( 13.0 * fhA.y ), smoothstep( 0.1, 0.4, fhTall ) ) * step( -0.03, fhUp ) * smoothstep( 0.05, 0.35, max( fhZ - fhUpAt, fhUp ) ) * step( fhT, fhState.y );
`;
/**
 * A bit is one of the card's own points, so its place is worked out once and not at four corners. It is drawn out along the
 * way it goes in 1/60 s; no smaller than a pixel, fainter instead. It thins out as it flies: far off the skin only fine bits are left.
 */
const coatProject = /* glsl */ `#include <project_vertex>
{
  float fhFar_ = - mvPosition.z;
  float fhLeast = fhFar_ * 0.0008;
  float fhGone_ = fhT / fhLife * smoothstep( 0.03, 0.2, fhHigh0 );
  // It grows out of the skin and sinks back into it: none is there, or gone, from one picture to the next.
  float fhOwn = smoothstep( 0.0, 0.05, fhT ) * smoothstep( 0.0, 0.06, fhLife - fhT );
  float fhHalf = 0.5 * fhCoat.z * ( fhIsTuft > 0.5 ? mix( ${f(C.tuft[0])}, ${f(C.tuft[1])}, fhD.x * fhD.x ) * ( 0.5 + 0.5 * fhForce ) * ( 1.0 - 0.6 * fhGone_ ) : mix( ${f(C.size[0])}, ${f(C.size[1])}, fhD.x * fhD.x ) * ( 1.0 - 0.6 * fhGone_ ) );
  vec2 fhWay = ( viewMatrix * vec4( fhGo, 0.0 ) ).xy;
  // A tuft keeps its turn from its birth to its end; a single bit is a streak along its way.
  float fhDrawn_ = 0.5 * min( 0.06, length( fhWay ) / 60.0 ) * ( 1.0 - fhIsTuft );
  vec2 fhAlong = fhIsTuft > 0.5 ? vec2( cos( 6.2832 * fhB.x ), sin( 6.2832 * fhB.x ) ) : fhWay / max( 1e-4, length( fhWay ) );
  float fhIn = smoothstep( fhCoat.x - 1.5, fhCoat.x + 1.5, fhFar_ ) * ( 1.0 - smoothstep( fhCoat.y - 1.5, fhCoat.y + 1.5, fhFar_ ) );
  float fhShow = fhKept * step( fract( 29.0 * fhA.z ), fhIn ) * step( 0.1, fhFar_ );
  float fhR_ = max( fhHalf, fhLeast );
  float fhFull = min( 1.0, fhHalf / fhLeast );
  vFhBit = vec4( fhAlong, fhB.z, fhCoat.w * fhFull * fhFull * fhOwn * ( 1.0 - 0.5 * fhGone_ * ( 1.0 - fhIsTuft ) ) );
  vFhTuft = vec4( fhR_ + fhDrawn_, fhR_, fhIsTuft, fhGone_ );
  gl_Position = fhShow > 0.5 ? projectionMatrix * mvPosition : vec4( 2.0, 2.0, 2.0, 1.0 );
  gl_PointSize = vFhTuft.x * projectionMatrix[ 1 ][ 1 ] / fhFar_ * fhScreen.w;
}`;
const coatFragmentPars = /* glsl */ `
uniform vec3 waterFoamColor;
uniform vec3 waterSunDirection;
uniform vec3 waterSunRadiance;
varying vec4 vFhLit;
varying vec4 vFhBit;
varying vec4 vFhTuft;
uniform highp sampler3D fhGrainMap;
`;
const coatColor = /* glsl */ `
vec2 fhAt = ( gl_PointCoord * 2.0 - 1.0 ) * vec2( 1.0, - 1.0 ); // on the screen, up and right
vec2 fhIn = vec2( dot( fhAt, vFhBit.xy ), dot( fhAt, vec2( - vFhBit.y, vFhBit.x ) ) * vFhTuft.x / vFhTuft.y ); // along its way, across it
float fhAway = length( fhIn );
if ( fhAway >= 1.0 ) discard;
float fhBits = 0.0;
if ( vFhTuft.z > 0.5 ) {
  // Close together in its middle, single at its rim: the baked grain above a bar that rises outward, and further as it flies.
  fhBits = 3.6 * ( texture( fhGrainMap, vec3( fhIn * vFhTuft.xy / 0.36, vFhBit.z * 13.0 ), -0.5 ).r + texture( fhGrainMap, vec3( fhIn.yx * vFhTuft.yx / 0.115, vFhBit.z * 29.0 ), -0.5 ).r - 1.0 );
  float fhSoft = max( 0.45, 0.8 * fwidth( fhBits ) );
  fhAway = 1.0 - 0.6 * smoothstep( - fhSoft, fhSoft, fhBits - mix( -0.7, 2.4, fhAway ) - 1.6 * vFhTuft.w );
} else {
  float fhRoundIt = atan( fhIn.y, fhIn.x ) + 40.0 * vFhBit.z;
  fhAway /= 0.72 + 0.17 * sin( 2.0 * fhRoundIt ) + 0.11 * sin( 5.0 * fhRoundIt + 9.0 * vFhBit.z );
}
if ( fhAway >= 1.0 ) discard;
// Lit from the sun's side: a lump of foam has one, however small.
float fhSide = dot( fhAt, normalize( ( viewMatrix * vec4( waterSunDirection, 0.0 ) ).xy + vec2( 0.0, 0.3 ) ) );
float fhOpen = mix( 0.12, 1.0, smoothstep( 0.3, 0.95, vFhLit.x ) );
float fhThin = ${ownWake};
float fhGlass = 0.0;
float fhSpeck = 0.0;
// As bright as the skin's mean, one a little more, the next a little less.
vec4 fhGrain = vec4( 0.0, 0.0, 0.0, 0.91 + 0.24 * ( fract( 17.0 * vFhBit.z ) - 0.5 ) + 0.18 * fhSide + 0.06 * clamp( fhBits - 0.5, -2.0, 2.0 ) );
diffuseColor = vec4( vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) ), vFhBit.w * smoothstep( 1.0, 0.35, fhAway ) );
`;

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
  size: [0.004, 0.01] as const,
  bitSize: [0.008, 0.022] as const,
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
varying vec4 vFhDrop; // across the sprite (2), 0 … 1 a drop, 1 … 2 a torn bit, and its form, 3 mist, how much is left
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
float fhWet = waterCubic( fhXz ).x;
float fhLeft = fhFlies * step( fhWet, fhY );
vec3 transformed = vec3( fhXz.x, fhY, fhXz.y );
vFhDrop = vec4( position.xy, fhMist > 0.5 ? 3.0 : fhBit > 0.5 ? 1.0 + fhR.w : fhR.w, 1.0 - fhT / fhLife );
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

const PIECE_FIELDS = ['fhC0', 'fhC1', 'fhC2', 'fhC3', 'fhC4', 'fhPiece', 'fhState'];
/** What the skin's grain is fixed to: the bits and the spray have none. */
const HELD_FIELDS = ['fhA1', 'fhA2', 'fhA3', 'fhB1', 'fhB2', 'fhB3'];
/** `count` sprites a piece: a corner's place and, as z, the sprite's number. */
function spriteGeometry(count: number, pieces: InstancedInterleavedBuffer): InstancedBufferGeometry {
  const geometry = new InstancedBufferGeometry();
  const place = new Float32Array(count * 12);
  const index = new Uint16Array(count * 6);
  for (let n = 0; n < count; n += 1) {
    place.set([-1, -1, n, 1, -1, n, 1, 1, n, -1, 1, n], 12 * n);
    index.set([4 * n, 4 * n + 1, 4 * n + 2, 4 * n, 4 * n + 2, 4 * n + 3], 6 * n);
  }
  geometry.setAttribute('position', new BufferAttribute(place, 3));
  geometry.setAttribute('normal', new BufferAttribute(new Int8Array(count * 12), 3, true));
  geometry.setIndex(new BufferAttribute(index, 1));
  PIECE_FIELDS.forEach((name, n) => geometry.setAttribute(name, new InterleavedBufferAttribute(pieces, 4, 4 * n)));
  geometry.instanceCount = 0;
  return geometry;
}

/** `count` points a piece, z the point's number. */
function bitGeometry(count: number, pieces: InstancedInterleavedBuffer): InstancedBufferGeometry {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3).map((_, n) => (n % 3 === 2 ? (n - 2) / 3 : 0)), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Int8Array(count * 3), 3, true));
  PIECE_FIELDS.forEach((name, n) => geometry.setAttribute(name, new InterleavedBufferAttribute(pieces, 4, 4 * n)));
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
  /** False where the baked particles take the place of its spray, or of its coat too (`FoamBitsMesh`). */
  spraying = true;
  coating = true;
  /** The energy in every section's foam times this: the capture tool's weak and strong pictures of one moment. */
  power = 1;
  /** The grain the skin reads, apart from the bits': the capture tool draws the bits over a skin without any. */
  readonly skinGrain: { value: Texture };
  /** The torn bits all over the skin, a set a distance. */
  readonly coat: { mesh: Points<InstancedBufferGeometry, MeshStandardMaterial>; buffer: InstancedInterleavedBuffer; set: (typeof FOAM_COAT.sets)[number] }[];
  /** The torn edges of the pieces near the eye. */
  private readonly edges: { mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>; buffer: InstancedInterleavedBuffer };
  /** What it throws up. */
  readonly spray: Mesh<InstancedBufferGeometry, MeshBasicMaterial>;
  /** The torn foam ahead of the heads and behind them, whole and coarse. */
  private readonly thin: Mesh<InstancedBufferGeometry, MeshStandardMaterial>[] = [];
  private readonly buffers: InstancedInterleavedBuffer[] = [];
  private rows?: SectionRows;
  readonly eye = { x: 0, z: 0 };

  constructor(readonly asset: FoamHeadAsset, uniforms: Record<string, { value: unknown }>) {
    const { info } = asset;
    const own = {
      fhPlace: { value: asset.place as Texture }, fhLight: { value: asset.light as Texture }, fhGrainMap: { value: asset.grain as Texture },
      fhForm: { value: [info.columns, info.around, info.frames, info.runPerFrame] }, fhSize: { value: [info.reach, info.rise, info.pace, info.wide] },
    };
    // One program, two materials: the thin foam is drawn after the heads and leaves no depth, or its see-through edges would
    // hide the head behind them and the water would show there as dark cracks and rims. The coat is lit by the same code.
    type Coat = (typeof FOAM_COAT.sets)[number];
    const screen = new Vector4(0, 0, 1280, 720);
    this.skinGrain = { value: asset.grain };
    const skin = (depthWrite: boolean, coat?: Coat, edges = false) => {
      const made = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0, side: DoubleSide, transparent: true, forceSinglePass: true, depthWrite });
      const set = !coat ? { fhEdges: { value: edges ? 1 : 0 } } : { fhCoat: { value: [coat.from, coat.to, coat.wide, coat.opacity] }, fhTufts: { value: coat.tufts }, fhScreen: { value: screen } };
      const moved = pocketLook.on ? '\ntransformed.z += pocketShift( vec2( fhX, fhZ ) ).x;' : '';
      made.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms, own, coat ? undefined : { fhGrainMap: this.skinGrain }, set);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${headVertexPars}${coat ? coatVertexPars : HELD_FIELDS.map((name) => `attribute vec4 ${name};\n`).join('')}${pocketLook.on ? pocketPars : ''}`)
          .replace('#include <beginnormal_vertex>', coat ? `${coatVertex}${headVertex(true)}` : `vec3 fhPos = position;\nfloat fhAgo = 0.0;\n${headVertex(false)}`)
          .replace('#include <begin_vertex>', `${coat ? coatFlight : ''}vec3 transformed = fhPosition;${moved}`);
        if (coat) shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', coatProject);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>\n${coat ? coatFragmentPars : headFragmentPars}`)
          .replace('#include <color_fragment>', `#include <color_fragment>\n${coat ? coatColor : headColor}`)
          .replace('#include <normal_fragment_maps>', HEAD_NORMAL)
          .replace('#include <opaque_fragment>', HEAD_WHITE);
        const haze = hazeLandRoute('front', 'rich');
        if (haze) {
          Object.assign(shader.uniforms, horizonHazeUniforms);
          withHazeLand(shader, { route: haze, pixelToward: VIEW_TOWARD });
        }
      };
      keepCompiledUniforms(made);
      made.customProgramCacheKey = () => `breakline-foam2-${coat ? 'coat' : 'head'}${hazeLandKey(hazeLandRoute('front', 'rich'))}${pocketProgramKey()}`;
      onHazeLandChange(() => { made.needsUpdate = true; });
      return made;
    };
    const material = skin(true);
    const thinMaterial = skin(false);
    const make = (step: number) => {
      const geometry = headGeometry(info, step);
      const buffer = new InstancedInterleavedBuffer(new Float32Array(FOAM_HEAD_LOOK.capacity * HEAD_PIECE_STRIDE), HEAD_PIECE_STRIDE);
      buffer.setUsage(DynamicDrawUsage);
      [...PIECE_FIELDS, ...HELD_FIELDS].forEach((name, n) => geometry.setAttribute(name, new InterleavedBufferAttribute(buffer, 4, 4 * n)));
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
    this.coat = FOAM_COAT.sets.map((set, n) => {
      // The last set stands on every piece near enough to be drawn whole; the first two on the few beside the eye.
      const pieces = [48, 96, FOAM_HEAD_LOOK.capacity][n];
      const buffer = n === 2 ? this.buffers[0] : new InstancedInterleavedBuffer(new Float32Array(pieces * HEAD_PIECE_STRIDE), HEAD_PIECE_STRIDE);
      buffer.setUsage(DynamicDrawUsage);
      const mesh = new Points(bitGeometry(set.bits, buffer), skin(false, set));
      mesh.onBeforeRender = (renderer) => { renderer.getCurrentViewport(screen); };
      mesh.frustumCulled = false;
      mesh.renderOrder = -0.35;
      mesh.name = 'foam-engine-coat';
      return { mesh, buffer, set };
    });
    const edgeBuffer = new InstancedInterleavedBuffer(new Float32Array(96 * HEAD_PIECE_STRIDE), HEAD_PIECE_STRIDE);
    edgeBuffer.setUsage(DynamicDrawUsage);
    const near = new InstancedBufferGeometry();
    for (const name of ['position', 'normal']) near.setAttribute(name, this.mesh.geometry.getAttribute(name));
    near.setIndex(this.mesh.geometry.index);
    near.setDrawRange(0, this.mesh.geometry.drawRange.count);
    [...PIECE_FIELDS, ...HELD_FIELDS].forEach((name, n) => near.setAttribute(name, new InterleavedBufferAttribute(edgeBuffer, 4, 4 * n)));
    near.instanceCount = 0;
    const torn = skin(false, undefined, true);
    // Where the solid part has just been drawn there is no edge: the depth says so before any of it is worked out.
    torn.depthFunc = LessDepth;
    this.edges = { mesh: new Mesh(near, torn), buffer: edgeBuffer };
    this.edges.mesh.frustumCulled = false;
    this.edges.mesh.renderOrder = -0.38;
    this.edges.mesh.name = 'foam-engine-edges';
    this.spray = this.makeSpray(uniforms);
    this.mesh.add(this.spray);
    this.mesh.add(this.distant, this.edges.mesh, ...this.thin, ...this.coat.map(({ mesh }) => mesh));
    this.mesh.visible = false;
  }

  private makeSpray(uniforms: Record<string, { value: unknown }>): Mesh<InstancedBufferGeometry, MeshBasicMaterial> {
    const geometry = spriteGeometry(FOAM_SPRAY.drops, this.buffers[0]);
    const material = new MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${sprayVertexPars}${pocketLook.on ? pocketPars : ''}`)
        .replace('#include <begin_vertex>', `${sprayVertex}${pocketLook.on ? 'transformed.z += pocketShift( fhXz ).x;' : ''}`)
        // The sprite faces the eye; no smaller than a pixel or so, fainter instead.
        .replace('#include <project_vertex>', `#include <project_vertex>
float fhLeast = - mvPosition.z * 0.0013;
// Right before the lens a drop would be a blot, and a cloud of mist is cut by the water it dips into: both fade.
vFhDrop.w = fhMist < 0.5 ? min( 1.0, fhSize / fhLeast ) * smoothstep( 1.0, 3.0, - mvPosition.z ) : vFhDrop.w * smoothstep( 0.1, 1.0, ( fhY - fhWet ) / fhSize ) * smoothstep( 0.5, 2.5, - mvPosition.z );
mvPosition.xy += position.xy * max( fhSize, fhLeast ) * fhLeft;
gl_Position = projectionMatrix * mvPosition;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
uniform vec3 waterFoamColor;
uniform vec3 waterSunRadiance;
varying vec4 vFhDrop;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
float fhAway = length( vFhDrop.xy );
// Nothing torn has a round edge.
if ( vFhDrop.z < 2.5 ) {
  float fhTurned = atan( vFhDrop.y, vFhDrop.x ) + 40.0 * vFhDrop.z;
  fhAway /= 0.68 + 0.2 * sin( 2.0 * fhTurned ) + 0.12 * sin( 5.0 * fhTurned + 9.0 * vFhDrop.z );
}
if ( fhAway > 1.0 ) discard;
diffuseColor.rgb = vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) ) * waterSunRadiance * RECIPROCAL_PI * vec3( 1.12, 1.16, 1.2 ) * vec3( ${f(1 - 0.22 * L.white)}, 1.0, 1.0 );
diffuseColor.a = vFhDrop.z > 2.5 ? 0.17 * ( 1.0 - fhAway * fhAway ) * ( 1.0 - fhAway * fhAway ) * smoothstep( 0.0, 0.4, vFhDrop.w ) : 0.92 * smoothstep( 1.0, 0.4, fhAway ) * vFhDrop.w;`);
    };
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-foam2-spray${pocketProgramKey()}`;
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
    this.spray.geometry.instanceCount = this.spraying ? this.mesh.geometry.instanceCount : 0;
    if (!this.coating) for (const { mesh } of this.coat) mesh.geometry.instanceCount = 0;
    for (const { mesh, buffer, set } of [...(this.coating ? this.coat : []), { ...this.edges, set: { from: -9, to: L.edges } }]) {
      if (buffer === this.buffers[0]) { mesh.geometry.instanceCount = this.mesh.geometry.instanceCount; continue; }
      const drawn = this.rows ? layHeadPieces(this.rows, buffer.array as Float32Array, (x, z) => off(x, z) > set.from - 4 && off(x, z) < set.to + 4) : 0;
      mesh.geometry.instanceCount = drawn;
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, drawn * HEAD_PIECE_STRIDE);
      buffer.needsUpdate = true;
    }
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
      const j1 = Math.min(nz - 1, Math.floor((z + foot + FOAM_TONE.clear + FOAM_TONE.ahead - grid.zMin) / spacing));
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
    for (const { mesh } of this.coat) { mesh.geometry.dispose(); mesh.material.dispose(); }
    this.edges.mesh.geometry.dispose();
    this.edges.mesh.material.dispose();
    this.asset.grain.dispose();
    this.spray.geometry.dispose();
    this.spray.material.dispose();
    this.mesh.material.dispose();
    this.asset.place.dispose();
    this.asset.light.dispose();
  }
}
