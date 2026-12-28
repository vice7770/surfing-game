import { hazeLandKey, hazeLandRoute, VIEW_TOWARD, withHazeLand } from './water/hazeLand';
import { horizonHazeUniforms } from './water/horizonHaze';
import { keepCompiledUniforms } from './water/keptUniforms';
import { PIECES_LOOK } from './foamLive/FoamPieces';
import { SKIN } from './snapSkin';
import type { MeshStandardMaterial } from 'three';

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`), v3 = (v: readonly number[]) => `vec3( ${v.map(f).join(', ')} )`;

/**
 * The look of a turn's wall of water (`SnapSheetMesh`), after the owner's clip 46: below a closed body with the skin of the wave's own foam (`snapSkin.ts`), above a net of long
 * holes and threads through which the sea shows, at every outline lumps of the same foam, at the rim splinters. How far it is torn follows from the water's age and from how thin
 * the film is there, and that from the kilos and from how far they have flown apart: faster water is seen through sooner.
 */
export const SNAP_LOOK = {
  /** The film is whole while it is thicker than this, kg/m2 (mm of water): in the lower part of the wall and at its rim, going over between these shares of the top's speed. */
  whole: [6, 62] as const,
  upper: [0.35, 0.95] as const,
  /** Torn is from this share of `1 / thickness` on (0) to the second (1: threads alone). */
  tears: [0.45, 1.7] as const,
  /** The net begins so far up the wall, share of its height, in young water and in old; it is all threads so much higher; it is there from the first age on, s, and whole from the second. */
  net: { from: [0.52, 0.26] as const, wide: 0.75, ages: [0.07, 0.28] as const, old: [0.25, 0.8] as const },
  /** Here it tears sooner, there later, by so much, in patches so wide and long, m. */
  patches: [0.95, 0.16, 0.3] as const,
  /** Its threads part between these ages, s. */
  parts: [0.4, 0.95] as const,
  /** The oldest part tears from its foot up: from this age on, s, its top so much later, each within the third. */
  foot: [0.45, 0.5, 0.3] as const,
  /** Toward the first and the last water of a wall it tears over so many metres. */
  ends: 0.4,
  /** In a hole stands a thin skin for a while: it covers so much. */
  skin: 0.1,
  /** The skin's lumps are drawn out along the flight from this much to twice as much. */
  long: 1,
  /** How much of the light and dark of the lumps' own faces is seen, of the sun's and of the sky's; how dark it is between them, by how many metres. */
  own: [0.42, 0.3] as const,
  between: 0.14,
  /** White water is a little blue; with all of the light it burnt out beside the wave's own foam. */
  white: [0.8, 0.845, 0.87] as const,
  /** Of the sun behind it so much comes through a thick wall and through a thin film; so round is its light (0 a wall's, 1 from all sides alike). */
  through: [0.24, 0.6] as const,
  wrap: 0.5,
} as const;
const L = SNAP_LOOK, P = PIECES_LOOK, mean = 'vec2( 0.5 ), 12.0';

/** What the three have in common: the sun and the sky on white water. `snOwn` is how light the place itself is: of the sun's light, of the sky's. */
const LIGHT = /* glsl */ `
{
  const vec3 snWeigh = vec3( 0.2126, 0.7152, 0.0722 );
  vec3 snSun = ( viewMatrix * vec4( waterSunDirection, 0.0 ) ).xyz, snUp = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz, snSky = vec3( 0.0 ), snOpen = vec3( 0.0 );
#ifdef USE_ENVMAP
  snSky = getIBLIrradiance( normalize( normal * snFace + 0.7 * snUp ) );
  snOpen = getIBLIrradiance( snUp );
#endif
  float snFront = dot( normal, snSun ) * snFace;
  vec3 snOn = ${f(P.sun)} * waterSunRadiance * ( snOwn.x * max( 0.0, ( snFront + ${f(L.wrap)} ) / ${f(1 + L.wrap)} ) + mix( ${f(L.through[0])}, ${f(L.through[1])}, snThin ) * max( 0.0, 0.25 - snFront ) * mix( 1.0, snOwn.x, 0.5 ) );
  vec3 snCame = snOn + snOwn.y * snSky;
  float snAll = max( dot( ${f(P.sun)} * waterSunRadiance * max( 0.1, waterSunDirection.y ) + snOpen, snWeigh ), 1e-3 ), snHere = max( dot( snCame, snWeigh ), 1e-3 );
  float snAhead = dot( normalize( - vViewPosition ), snSun ), snGlow = max( 0.0, ${f(+(1 - P.through.ahead ** 2).toFixed(4))} / pow( ${f(+(1 + P.through.ahead ** 2).toFixed(4))} - ${f(2 * P.through.ahead)} * snAhead, 1.5 ) - 1.0 );
#ifdef SNAP_DROPS
  // A drop hands on what comes from all sides.
  snCame = ${f(P.sun)} * waterSunRadiance * ( 0.55 + 0.1 * max( 0.0, snFront ) ) + 1.2 * snOpen;
  snHere = max( dot( snCame, snWeigh ), 1e-3 );
#endif
  vec3 snLit = snCame * mix( ${v3(P.shade)}, ${v3(P.lit)}, clamp( snHere / snAll, 0.0, 1.1 ) );
  outgoingLight = diffuseColor.rgb * RECIPROCAL_PI * ( snLit + 0.35 * snThin * min( snGlow, 3.0 ) * waterSunRadiance );
}
#include <opaque_fragment>`;

const FRAGMENT_PARS = /* glsl */ `
uniform vec3 waterSunRadiance;
uniform vec3 waterSunDirection;
vec2 snOwn = vec2( 1.0 );
float snThin = 0.0, snFace = 1.0;
vec2 snDice( vec2 p ) {
  vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  q += dot( q, q.yzx + 33.33 );
  return fract( ( q.xx + q.yz ) * q.zy );
}
float snNoise( vec2 p ) {
  vec2 i = floor( p ), t = fract( p );
  t *= t * ( 3.0 - 2.0 * t );
  return mix( mix( snDice( i ).x, snDice( i + vec2( 1.0, 0.0 ) ).x, t.x ), mix( snDice( i + vec2( 0.0, 1.0 ) ).x, snDice( i + vec2( 1.0 ) ).x, t.x ), t.y );
}
// The pieces' six lights: what comes from the side \`s\` (right, up, to the eye) of what they send out.
vec3 snSix( vec3 s ) { return pow( max( s, 0.0 ), vec3( 1.5 ) ); }
`;

/** The wall: `snapAt` is the place in its own water (m along the wall and along the flight), the age, s, and the share of the top's speed; `snapFilm` the film's thickness, kg/m2, how far up the wall (0 to 1), how far from its ends, m, and the sheet's own number (over 5: across the wall). */
export const WALL = {
  vertex: { pars: /* glsl */ `
attribute vec4 snapAt;
attribute vec4 snapFilm;
varying vec4 vSnapAt;
varying vec4 vSnapFilm;
`, body: 'vSnapAt = snapAt;\nvSnapFilm = snapFilm;\n' },
  pars: /* glsl */ `
varying vec4 vSnapAt;
varying vec4 vSnapFilm;
uniform sampler2D snapSkinA;
uniform sampler2D snapSkinB;
uniform sampler2D snapNet;
${FRAGMENT_PARS}
vec4 snSkinA, snSkinB;
float snDeep = 0.0;
// What is left of the film at the tearing \`t\` in a net of holes: whole where a hole hasn't opened, else its threads, which draw out and part.
float snLeft( vec2 net, float t, float wide ) {
  float own = clamp( 1.5 * t - 0.75 * net.y, 0.0, 1.0 ), thread = mix( 0.62, 0.05, pow( own, 0.6 ) );
  return own <= 0.0 ? 1.0 : mix( 1.0 - smoothstep( thread, thread + 0.06 + wide, net.x ), 1.0 - own, smoothstep( 0.4, 1.0, wide ) );
}
`,
  color: /* glsl */ `
{
  vec2 raw = vSnapAt.xy, dx = dFdx( raw ), dy = dFdy( raw );
  float up = vSnapFilm.y, age = vSnapAt.z, across = step( 5.0, vSnapFilm.w );
  // The skin is drawn out with the water, but never more than twice: then the next one, half as long, takes over.
  float drawn = log2( clamp( age, 0.03, 1.5 ) / 0.35 ) + 1.0, k = floor( drawn ), over = smoothstep( 0.6, 1.0, drawn - k );
  vec2 off = vec2( 0.37, 0.71 ) * vSnapFilm.w, one = vec2( 1.0, exp2( k ) / ${f(2 * L.long)} ) / ${f(SKIN.side)}, two = one * vec2( 1.0, 2.0 );
  // Its lumps lie a little askew, each patch in its own way.
  vec2 bend = 0.05 * vec2( snNoise( raw * vec2( 4.0, 3.0 ) + 40.0 * vSnapFilm.w ), snNoise( raw * vec2( 4.0, 3.0 ) + 71.0 ) );
  snSkinA = textureGrad( snapSkinA, ( raw + bend ) * one + off, dx * one, dy * one );
  snSkinB = textureGrad( snapSkinB, ( raw + bend ) * one + off, dx * one, dy * one );
  if ( over > 0.0 ) {
    snSkinA = mix( snSkinA, textureGrad( snapSkinA, ( raw + bend ) * two + off + 0.43, dx * two, dy * two ), over );
    snSkinB = mix( snSkinB, textureGrad( snapSkinB, ( raw + bend ) * two + off + 0.43, dx * two, dy * two ), over );
  }
  float lumps = snSkinA.a - textureLod( snapSkinA, ${mean} ).a;
  snDeep = lumps * ${f(SKIN.relief[1] - SKIN.relief[0])};
  // Where it tears, all its sheets tear, nearly at one place: else one would close the other's holes.
  vec2 at = raw + 0.012 * vSnapFilm.w;
  at.x += 0.05 * ( snNoise( at * vec2( 9.0, 4.0 ) ) - 0.5 );
  float patchy = 0.6 * snNoise( at / vec2( ${f(L.patches[1])}, ${f(L.patches[2])} ) + 21.0 ) + 0.4 * snNoise( at / vec2( ${f(L.patches[1] / 2.3)}, ${f(L.patches[2] / 2.3)} ) + 28.0 ) - 0.5;
  float upper = smoothstep( ${f(L.upper[0])}, ${f(L.upper[1])}, vSnapAt.w ), whole = mix( ${f(L.whole[0])}, ${f(L.whole[1])}, upper * upper );
  float torn = ( whole / max( vSnapFilm.x, 0.2 ) - ${f(L.tears[0])} ) / ${f(L.tears[1] - L.tears[0])};
  // Its threads hold long after it is thin.
  if ( torn > 0.0 ) torn = 0.82 * ( 1.0 - exp( - 1.4 * torn ) );
  float from = mix( ${f(L.net.from[0])}, ${f(L.net.from[1])}, smoothstep( ${f(L.net.old[0])}, ${f(L.net.old[1])}, age ) );
  float high = ( up - from ) / ${f(L.net.wide)} * smoothstep( ${f(L.net.ages[0])}, ${f(L.net.ages[1])}, age );
  torn = max( torn, high ) + 0.45 * upper * smoothstep( ${f(L.parts[0])}, ${f(L.parts[1])}, age );
  torn = max( torn, 1.15 * smoothstep( 0.0, ${f(L.foot[2])}, age - ${f(L.foot[0])} - ${f(L.foot[1])} * up ) );
  // The rim is no line: tongues of different length.
  float tongue = 0.55 * snNoise( vec2( at.x / 0.14, 3.0 ) ) + 0.45 * snNoise( vec2( at.x / 0.05, 9.0 ) );
  float edge = 1.1 * smoothstep( 0.0, 0.25, up - 0.62 - 0.38 * tongue );
  // Nor are its two ends: they go out in spray.
  edge = max( edge, 1.35 * ( 1.0 - smoothstep( 0.0, ${f(L.ends)}, vSnapFilm.z - 0.2 * snNoise( vec2( at.y / 0.09, 5.0 + vSnapFilm.w ) ) ) ) );
  // However thick the water is behind an edge, the edge itself is torn.
  torn = mix( torn, max( torn, 0.0 ), smoothstep( 0.0, 0.1, edge ) ) + edge;
  torn += ( ${f(L.patches[0])} * patchy - 1.2 * snDeep ) * smoothstep( -0.15, 0.4, torn );
  // The sheets across the wall only close it below.
  torn += across * 0.8 * smoothstep( 0.25, 0.55, up );
  float left = 1.0;
  if ( torn > 0.0 ) {
    vec2 most = vec2( ${SKIN.large.map(f).join(', ')} ), few = vec2( ${SKIN.small.map(f).join(', ')} ), tile = 1.0 / vec2( ${SKIN.net.map(f).join(', ')} );
    vec2 net = at * tile + 0.05 * vec2( snNoise( at * vec2( 13.0, 5.0 ) + 5.0 ), snNoise( at * vec2( 9.0, 3.0 ) + 31.0 ) );
    vec4 holes = texture( snapNet, net );
    vec2 wide = fwidth( at * tile );
    left = snLeft( holes.xy, torn, length( wide * most ) ) * snLeft( holes.zw, 0.95 * torn - 0.3, length( wide * few ) );
    left *= 1.0 - smoothstep( 0.95, 1.35, torn );
  }
  snThin = max( exp( - max( 0.0, vSnapFilm.x ) / 14.0 ), 0.5 * smoothstep( 0.2, 0.9, torn ) );
  float covers = max( left * ( 1.0 - exp( - vSnapFilm.x / 3.0 ) ), ${f(L.skin)} * ( 0.5 + lumps ) * ( 1.0 - smoothstep( 0.5, 1.05, torn ) ) );
  if ( covers < 0.01 ) discard;
  diffuseColor = vec4( ${v3(L.white)}, covers );
}
`,
  /** Which side of the wall is seen goes over softly, or a sheet seen along it would change its light in a line. Then the light of its skin, which lies along the wall and its flight. */
  normal: /* glsl */ `
normal = normalize( vNormal );
snFace = clamp( dot( normal, normalize( vViewPosition ) ) / 0.4, -1.0, 1.0 );
{
  vec3 px = dFdx( - vViewPosition ), py = dFdy( - vViewPosition ), eye = normal * ( snFace < 0.0 ? -1.0 : 1.0 );
  vec2 ux = dFdx( vSnapAt.xy ), uy = dFdy( vSnapAt.xy );
  float turned = ux.x * uy.y - uy.x * ux.y < 0.0 ? -1.0 : 1.0;
  vec3 right = turned * ( px * uy.y - py * ux.y ), above = turned * ( py * ux.x - px * uy.x );
  right = normalize( right - eye * dot( right, eye ) + 1e-6 ); above = normalize( above - eye * dot( above, eye ) - right * dot( above, right ) + 1e-6 );
  vec3 sun = ( viewMatrix * vec4( waterSunDirection, 0.0 ) ).xyz, top = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
  vec3 s = vec3( dot( sun, right ), dot( sun, above ), max( 0.25, dot( sun, eye ) ) ), t = vec3( dot( top, right ), dot( top, above ), max( 0.5, dot( top, eye ) ) );
  vec3 meanA = textureLod( snapSkinA, ${mean} ).rgb, meanB = textureLod( snapSkinB, ${mean} ).rgb;
  vec2 light = vec2( dot( snSkinA.rgb, snSix( s ) ) + dot( snSkinB.rgb, snSix( - s ) ), dot( snSkinA.rgb, snSix( t ) ) + dot( snSkinB.rgb, snSix( - t ) ) );
  vec2 even = max( vec2( 0.02 ), vec2( dot( meanA, snSix( s ) ) + dot( meanB, snSix( - s ) ), dot( meanA, snSix( t ) ) + dot( meanB, snSix( - t ) ) ) );
  snOwn = mix( vec2( 1.0 ), light / even, vec2( ${L.own.map(f).join(', ')} ) ) * clamp( exp( snDeep / ${f(L.between)} ), 0.62, 1.2 );
  // Just off the board it is a soft cloud.
  snOwn = mix( vec2( 1.0 ), snOwn, mix( 0.35, 1.0, smoothstep( 0.05, 0.22, vSnapAt.z ) ) );
}
`,
} as const;

/** Where water that has left the wall is, `t` s after it left the board, and its speed there. */
const FLIES = /* glsl */ `
uniform float snapNow;
uniform vec2 snapWind;
uniform float snapDrag;
uniform vec4 snapScreen;
vec3 snFlown( vec3 from, vec3 over, vec3 water, vec3 own, float t, float free, out vec3 pace ) {
  float left = exp( - t / snapDrag ), far = snapDrag * ( 1.0 - left );
  vec3 wind = vec3( snapWind.x, 0.0, snapWind.y );
  pace = wind + ( water + over - wind ) * left + own;
  pace.y -= 9.81 * far;
  vec3 at = from + wind * t + ( water + over - wind ) * far + own * free;
  at.y -= 9.81 * snapDrag * ( t - far );
  return at;
}
`;

/** The splinters, each flying by itself from the wall on: where and when its water left, that water's speed over the sea's and the sea's own, when it leaves the wall, how thick it is, and its own way out. */
export const DROPS = {
  vertex: { pars: /* glsl */ `
attribute vec4 dropAt;
attribute vec4 dropOver;
attribute vec4 dropWater;
attribute vec3 dropOwn;
${FLIES}
varying vec2 vDropIn;
flat varying vec4 vDropCovers;
`, project: /* glsl */ `
vec4 mvPosition = vec4( 0.0, 0.0, 0.0, 1.0 );
vDropIn = position.xy;
vDropCovers = vec4( 0.0 );
gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 );
{
  float t = snapNow - dropAt.w, free = t - dropOver.w;
  if ( dropWater.w > 0.0 && free > 0.0 && t < 2.2 ) {
    vec3 pace, at = snFlown( dropAt.xyz, dropOver.xyz, dropWater.xyz, dropOwn, t, free, pace );
    mvPosition = viewMatrix * vec4( at, 1.0 );
    float near = projectionMatrix[ 1 ][ 1 ] / max( 0.05, - mvPosition.z ) * 0.5 * snapScreen.w, pixels = dropWater.w * near, wide = max( pixels, 0.6 );
    vec3 own = fract( dropOwn * vec3( 91.7, 53.3, 77.1 ) );
    // One to four times as long as wide, along its way over the sea; with its age it draws together.
    vec2 way = ( viewMatrix * vec4( pace - dropWater.xyz, 0.0 ) ).xy;
    float swift = length( way ), long_ = 1.0 + 3.0 * own.x * own.x * smoothstep( 0.3, 2.5, swift ) * ( 1.0 - 0.6 * smoothstep( 0.2, 0.9, free ) );
    way = swift > 1e-3 ? way / swift : vec2( 0.0, 1.0 );
    // What is thinner than a pixel keeps a pixel's width and covers less.
    vDropCovers = vec4( min( 1.0, pixels / wide ) * smoothstep( 0.0, 0.03, free ) * 0.95, 0.72 + 0.6 * own.z * own.z, own.xy );
    if ( mvPosition.z < -0.15 && vDropCovers.x > 0.01 ) {
      vec2 quad = position.xy * vec2( wide / near, long_ * max( pixels, 0.7 ) / near );
      mvPosition.xy += vec2( way.y, - way.x ) * quad.x + way * quad.y;
      gl_Position = projectionMatrix * mvPosition;
    }
  }
}
` },
  pars: /* glsl */ `
varying vec2 vDropIn;
flat varying vec4 vDropCovers;
#define SNAP_DROPS
${FRAGMENT_PARS}
`,
  color: /* glsl */ `
{
  // No two alike: bent, thicker at one end.
  vec2 in_ = vDropIn;
  in_.x += 0.35 * ( vDropCovers.z - 0.5 ) * ( 1.0 - in_.y * in_.y );
  in_.x *= 1.0 + 0.5 * ( vDropCovers.w - 0.2 ) * in_.y;
  float out_ = dot( in_, in_ );
  if ( out_ >= 1.0 ) discard;
  snThin = 0.75;
  diffuseColor = vec4( ${v3(L.white)} * vDropCovers.y, vDropCovers.x * ( 1.0 - smoothstep( 0.45, 1.0, out_ ) ) );
}
`,
  normal: 'normal = normalize( vec3( 0.7 * vDropIn, 0.7 ) );\n',
} as const;

/** The lumps at the wall's outlines, where it comes off the board, at its foot and at its rim: single pieces of the wave's foam that fly with it. `puffAt`, `puffOver`, `puffWater` as the splinters' (the size, half its side, in the last); `puffOwn` its own way out, and in one number when it is first seen, hundredths of a second (whole), and its own number (fraction). */
export const PUFFS = (cells: readonly [number, number], count: number, ages: number) => ({
  vertex: { pars: /* glsl */ `
attribute vec4 puffAt;
attribute vec4 puffOver;
attribute vec4 puffWater;
attribute vec4 puffOwn;
attribute vec3 puffFaces;
${FLIES}
varying vec2 vPuffIn;
flat varying vec4 vPuffOf;
flat varying vec4 vPuffTurn;
flat varying vec3 vPuffFaces;
`, project: /* glsl */ `
vec4 mvPosition = vec4( 0.0, 0.0, 0.0, 1.0 );
vPuffIn = position.xy;
vPuffOf = vec4( 0.0 );
gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 );
{
  float t = snapNow - puffAt.w, begins = 0.01 * floor( puffOwn.w ), lasts = puffOver.w;
  if ( puffWater.w > 0.0 && t >= begins && t < lasts ) {
    vec3 pace, at = snFlown( puffAt.xyz, puffOver.xyz, puffWater.xyz, puffOwn.xyz, t, t, pace );
    mvPosition = viewMatrix * vec4( at, 1.0 );
    vec4 own = fract( fract( puffOwn.w ) * vec4( 1.0, 17.31, 53.77, 97.13 ) );
    // It swells as it comes off the board, then tears and is gone.
    float old = ( t - begins ) / ( lasts - begins ), size = puffWater.w * mix( 0.4, 1.0, smoothstep( 0.0, 0.16, t - begins ) ) * ( 1.0 + 0.5 * t );
    vec2 way = ( viewMatrix * vec4( pace - puffWater.xyz, 0.0 ) ).xy;
    float swift = length( way ), turn = 6.2831853 * own.x;
    way = swift > 1e-3 ? way / swift : vec2( 0.0, 1.0 );
    float row = min( ${f(ages - 1)}, floor( ${f(ages)} * old * 0.999 + 0.35 * own.z ) );
    vPuffOf = vec4( floor( own.y * ${f(count)} ), row, old, 1.0 + 0.3 * own.w );
    vec2 q = mat2( cos( turn ), sin( turn ), - sin( turn ), cos( turn ) ) * position.xy * size;
    // Drawn out along its way, at most by half.
    q += way * dot( way, q ) * 0.5 * smoothstep( 0.5, 3.0, swift );
    vPuffTurn = vec4( cos( turn ), sin( turn ), begins > 0.0 ? 0.0 : 1.0, 0.0 );
    // It has the wall's light: its face there, on the side that is seen.
    vec3 faces = ( viewMatrix * vec4( puffFaces, 0.0 ) ).xyz;
    vPuffFaces = faces;
    vPuffTurn.w = clamp( - dot( faces, normalize( mvPosition.xyz ) ) / 0.4, -1.0, 1.0 );
    if ( mvPosition.z < -0.15 ) { mvPosition.xy += q; gl_Position = projectionMatrix * mvPosition; }
  }
}
` },
  pars: /* glsl */ `
varying vec2 vPuffIn;
flat varying vec4 vPuffOf;
flat varying vec4 vPuffTurn;
flat varying vec3 vPuffFaces;
uniform sampler2D snapPiecesA;
uniform sampler2D snapPiecesB;
${FRAGMENT_PARS}
vec4 snPieceA, snPieceB;
`,
  color: /* glsl */ `
{
  vec2 at = ( vPuffOf.xy + 0.5 + vec2( 0.48, -0.48 ) * vPuffIn ) / vec2( ${f(cells[0])}, ${f(cells[1])} );
  // Just off the board they are a soft cloud.
  float soft = vPuffTurn.z * ( 1.0 - smoothstep( 0.3, 0.9, vPuffOf.z ) ), out_ = dot( vPuffIn, vPuffIn );
  snPieceA = texture( snapPiecesA, at, 2.0 * soft ); snPieceB = texture( snapPiecesB, at, 2.0 * soft );
  float covers = ( 1.0 - smoothstep( 0.3, 1.0, out_ ) ) * mix( 0.9, 0.7, soft ) * smoothstep( 0.1, 0.95, snPieceA.a - smoothstep( 0.45, 1.0, vPuffOf.z ) * ( 0.4 + 1.2 * snNoise( 7.0 * vPuffIn + 13.0 * vPuffOf.w ) ) );
  if ( covers < 0.03 ) discard;
  snThin = 0.35 + 0.4 * vPuffOf.z;
  diffuseColor = vec4( ${v3(L.white)}, covers );
}
`,
  normal: /* glsl */ `
{
  vec3 sun = ( viewMatrix * vec4( waterSunDirection, 0.0 ) ).xyz, top = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
  mat2 back = mat2( vPuffTurn.x, - vPuffTurn.y, vPuffTurn.y, vPuffTurn.x );
  vec3 s = vec3( back * sun.xy, sun.z ), t = vec3( back * top.xy, top.z );
  vec2 light = vec2( dot( snPieceA.rgb, snSix( s ) ) + dot( snPieceB.rgb, snSix( - s ) ), dot( snPieceA.rgb, snSix( t ) ) + dot( snPieceB.rgb, snSix( - t ) ) );
  // Its own light round its middle, held against a white wall's of the same place.
  snOwn = mix( vec2( 1.0 ), 1.9 * light, vec2( ${L.own.map((v) => f(+(v * 0.8).toFixed(3))).join(', ')} ) );
  snOwn = mix( snOwn, vec2( 1.0 ), 0.6 * vPuffTurn.z );
  normal = normalize( vPuffFaces );
  snFace = vPuffTurn.w;
}
`,
});

export interface SnapPart { vertex: { pars: string; body?: string; project?: string }; pars: string; color: string; normal: string }

/** The program of the wall, of its lumps and of its splinters, from three's own: the place, the cover, the normal, and the foam's light in place of the scene's lamps. */
export function snapProgram<T extends MeshStandardMaterial>(material: T, name: string, part: SnapPart, uniforms: Record<string, { value: unknown }>): T {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${part.vertex.pars}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${part.vertex.body ?? ''}`);
    if (part.vertex.project) shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', part.vertex.project);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${part.pars}`)
      .replace('#include <color_fragment>', part.color)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${part.normal}`)
      .replace(/#include <lights_(physical_fragment|fragment_begin|fragment_maps|fragment_end)>/g, '')
      .replace('#include <opaque_fragment>', LIGHT);
    const haze = hazeLandRoute('front', 'rich');
    if (haze) {
      Object.assign(shader.uniforms, horizonHazeUniforms);
      withHazeLand(shader, { route: haze, pixelToward: VIEW_TOWARD });
    }
  };
  keepCompiledUniforms(material);
  material.customProgramCacheKey = () => `breakline-snap-${name}${hazeLandKey(hazeLandRoute('front', 'rich'))}`;
  return material;
}
