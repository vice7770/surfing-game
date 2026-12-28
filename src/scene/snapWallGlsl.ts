import { hazeLandKey, hazeLandRoute, VIEW_TOWARD, withHazeLand } from './water/hazeLand';
import { horizonHazeUniforms } from './water/horizonHaze';
import { keepCompiledUniforms } from './water/keptUniforms';
import { PIECES_LOOK } from './foamLive/FoamPieces';
import type { MeshStandardMaterial } from 'three';

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`), v3 = (v: readonly number[]) => `vec3( ${v.map(f).join(', ')} )`;

/**
 * The look of a turn's wall of water (`SnapSheetMesh`), after the owner's clip 46: closed white water with streaks along its flight, a net of holes and threads in its upper third,
 * single drops at its rim. How far it is torn follows from how thin the film is there, and that from the kilos and from how far they have flown apart: faster water is seen through sooner.
 */
export const SNAP_LOOK = {
  /** The film is whole while it is thicker than this, kg/m2 (mm of water): in the lower part of the wall and at its rim, going over between these shares of the top's speed. */
  whole: [6, 62] as const,
  upper: [0.35, 0.95] as const,
  /** Torn is from this share of `1 / thickness` on (0) to the second (1: threads alone); here sooner and there later by so much, in patches so wide and long, m. */
  tears: [0.45, 1.7] as const,
  patches: [0.75, 0.19, 0.3] as const,
  /** Its threads part between these ages, s. */
  parts: [0.45, 1] as const,
  /** The oldest part tears from its foot up: from this age on, s, its top so much later, each within the third. */
  foot: [0.4, 0.5, 0.3] as const,
  /** Toward the first and the last water of a wall it tears over so many metres. */
  ends: 0.45,
  /** The net's holes: how wide and how long along the flight, m, the large ones and the small. */
  net: [0.085, 0.15, 0.034, 0.055] as const,
  /** In a hole stands a thin skin for a while: it covers so much. */
  skin: 0.2,
  /** Streaks along the flight, two sizes and a grain: how wide and long, m; how far they wander, m; how much lighter and darker they are in the closed wall and where it tears, and how bright the few flecks are there that catch the light. */
  streaks: [0.045, 0.42, 0.016, 0.15, 0.008, 0.035] as const,
  wanders: 0.09,
  tone: [0.26, 0.4] as const,
  flecks: 0.5,
  /** White water is a little blue; with all of the light it burnt out beside the wave's own foam. */
  white: [0.77, 0.815, 0.84] as const,
  /** Of the sun behind it so much comes through a thick wall and through a thin film; so round is its light (0 a wall's, 1 from all sides alike). */
  through: [0.3, 0.65] as const,
  wrap: 0.6,
} as const;
const L = SNAP_LOOK;

/** Noise of its own: no picture to load. */
const NOISE = /* glsl */ `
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
// How far from the threads between the holes (0 on one, about half a hole at most), and the hole's own number.
vec2 snNet( vec2 p ) {
  vec2 i = floor( p ), t = fract( p ), near = vec2( 0.0 ), own = vec2( 0.0 );
  float least = 9.0;
  for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) {
    vec2 g = vec2( float( x ), float( y ) ), r = g + 0.15 + 0.7 * snDice( i + g ) - t;
    float d = dot( r, r );
    if ( d < least ) { least = d; near = r; own = i + g; }
  }
  float edge = 9.0;
  for ( int y = -2; y <= 2; y ++ ) for ( int x = -2; x <= 2; x ++ ) {
    vec2 g = vec2( float( x ), float( y ) ), r = g + 0.15 + 0.7 * snDice( i + g ) - t, to = r - near;
    if ( dot( to, to ) > 1e-4 ) edge = min( edge, dot( 0.5 * ( near + r ), normalize( to ) ) );
  }
  return vec2( edge, snDice( own + 7.0 ).x );
}
float snPuffs( vec2 p ) { return 0.6 * snNoise( p ) + 0.4 * snNoise( 2.3 * p + 7.0 ); }
// What is left of the film at the tearing \`t\` in a net of holes: whole where a hole hasn't opened, else its threads, which draw out and part.
float snLeft( vec2 net, float t, float wide ) {
  float own = clamp( 1.3 * t + 0.45 * ( net.y - 0.5 ), 0.0, 1.0 ), thread = mix( 0.75, 0.045, sqrt( own ) );
  return own <= 0.0 ? 1.0 : mix( 1.0 - smoothstep( thread, thread + 0.05 + wide, net.x ), 1.0 - own, smoothstep( 0.35, 0.9, wide ) );
}
`;

/** The light of the foam's pieces (`FoamPieces`: the same sun, sky and tints) on a wall that faces \`normal\`: a bright and a shaded side, and the sun through it where it is thin. */
const LIGHT = /* glsl */ `
{
  const vec3 snWeigh = vec3( 0.2126, 0.7152, 0.0722 );
  vec3 snSun = ( viewMatrix * vec4( waterSunDirection, 0.0 ) ).xyz, snUp = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz, snSky = vec3( 0.0 ), snOpen = vec3( 0.0 );
#ifdef USE_ENVMAP
  snSky = getIBLIrradiance( normalize( normal * snFace + 0.7 * snUp ) );
  snOpen = getIBLIrradiance( snUp );
#endif
  float snFront = dot( normal, snSun ) * snFace;
  vec3 snOn = ${f(PIECES_LOOK.sun)} * waterSunRadiance * ( max( 0.0, ( snFront + ${f(L.wrap)} ) / ${f(1 + L.wrap)} ) + mix( ${f(L.through[0])}, ${f(L.through[1])}, snThin ) * max( 0.0, 0.25 - snFront ) );
  vec3 snCame = snOn + snSky;
  float snAll = max( dot( ${f(PIECES_LOOK.sun)} * waterSunRadiance * max( 0.1, waterSunDirection.y ) + snOpen, snWeigh ), 1e-3 ), snHere = max( dot( snCame, snWeigh ), 1e-3 );
  float snAhead = dot( normalize( - vViewPosition ), snSun ), snGlow = max( 0.0, ${f(+(1 - PIECES_LOOK.through.ahead ** 2).toFixed(4))} / pow( ${f(+(1 + PIECES_LOOK.through.ahead ** 2).toFixed(4))} - ${f(2 * PIECES_LOOK.through.ahead)} * snAhead, 1.5 ) - 1.0 );
#ifdef SNAP_DROPS
  // A drop hands on what comes from all sides.
  snCame = ${f(PIECES_LOOK.sun)} * waterSunRadiance * ( 0.55 + 0.1 * max( 0.0, snFront ) ) + 1.2 * snOpen;
  snHere = max( dot( snCame, snWeigh ), 1e-3 );
#endif
  vec3 snLit = snCame * mix( ${v3(PIECES_LOOK.shade)}, ${v3(PIECES_LOOK.lit)}, clamp( snHere / snAll, 0.0, 1.1 ) );
  outgoingLight = diffuseColor.rgb * RECIPROCAL_PI * ( snLit + 0.35 * snThin * min( snGlow, 3.0 ) * waterSunRadiance );
}
#include <opaque_fragment>`;

const FRAGMENT_PARS = /* glsl */ `
uniform vec3 waterSunRadiance;
uniform vec3 waterSunDirection;
${NOISE}`;

/** The wall: `snapAt` is the place in its own water (m along the wall and along the flight), the age, s, and the share of the top's speed; `snapFilm` the film's thickness, kg/m2, how far up the wall (0 to 1), how far from its ends, m, and the sheet's own number. */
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
${FRAGMENT_PARS}
float snTone, snThin, snFace;
`,
  color: /* glsl */ `
{
  vec2 at = vSnapAt.xy;
  // Streaks run along the flight, but wander and meet.
  at.x += ${f(L.wanders)} * ( snNoise( at * vec2( 5.0, 4.0 ) ) - 0.5 ) + ${f(L.wanders / 3)} * ( snNoise( at * vec2( 14.0, 11.0 ) + 9.0 ) - 0.5 );
  // Where it tears, all its sheets tear, nearly at one place: else one would close the other's holes.
  vec2 one = at + 0.02 * vSnapFilm.w;
  at.x += 13.7 * vSnapFilm.w;
  float patchy = snPuffs( one / vec2( ${f(L.patches[1])}, ${f(L.patches[2])} ) + 21.0 ) - 0.5;
  float upper = smoothstep( ${f(L.upper[0])}, ${f(L.upper[1])}, vSnapAt.w ), whole = mix( ${f(L.whole[0])}, ${f(L.whole[1])}, upper * upper );
  float torn = ( whole / max( vSnapFilm.x, 0.2 ) - ${f(L.tears[0])} ) / ${f(L.tears[1] - L.tears[0])};
  // Its threads hold long after it is thin; only with its age they part.
  if ( torn > 0.0 ) torn = 0.82 * ( 1.0 - exp( - 1.4 * torn ) ) + 0.5 * upper * smoothstep( ${f(L.parts[0])}, ${f(L.parts[1])}, vSnapAt.z );
  torn = max( torn, 1.15 * smoothstep( 0.0, ${f(L.foot[2])}, vSnapAt.z - ${f(L.foot[0])} - ${f(L.foot[1])} * vSnapFilm.y ) );
  // The rim is no line: tongues of different length.
  float tongue = 0.65 * snNoise( vec2( one.x / 0.16, 3.0 ) ) + 0.35 * snNoise( vec2( at.x / 0.05, 9.0 ) );
  float edge = 1.1 * smoothstep( 0.0, 0.25, vSnapFilm.y - 0.7 - 0.3 * tongue );
  // Nor are its two ends: they go out in spray, the higher the sooner.
  edge = max( edge, 1.35 * ( 1.0 - smoothstep( 0.0, ${f(L.ends)}, vSnapFilm.z - 0.12 * snNoise( vec2( at.y / 0.07, 5.0 + vSnapFilm.w ) ) ) ) );
  // However thick the water is behind an edge, the edge itself is torn.
  torn = mix( torn, max( torn, 0.0 ), smoothstep( 0.0, 0.1, edge ) ) + edge;
  torn += ${f(L.patches[0])} * patchy * smoothstep( -0.1, 0.5, torn );
  vec2 large = one / vec2( ${f(L.net[0])}, ${f(L.net[1])} ), small = at / vec2( ${f(L.net[2])}, ${f(L.net[3])} );
  // Threads wander: no net stands in rows.
  large += 0.6 * ( vec2( snNoise( 1.3 * large + 5.0 ), snNoise( 1.3 * large + 31.0 ) ) - 0.5 );
  float left = 1.0, largeWide = length( fwidth( large ) ), smallWide = length( fwidth( small ) ), acrossWide = fwidth( at.x );
  if ( torn > -0.2 ) {
    left = snLeft( snNet( large ), torn, largeWide ) * snLeft( snNet( small + 11.0 ), 0.9 * torn - 0.2, smallWide );
    left *= 1.0 - smoothstep( 0.9, 1.3, torn );
  }
  vec2 a1 = at / vec2( ${f(L.streaks[0])}, ${f(L.streaks[1])} ) + 3.0, a2 = at / vec2( ${f(L.streaks[2])}, ${f(L.streaks[3])} ) + 17.0, a3 = at / vec2( ${f(L.streaks[4])}, ${f(L.streaks[5])} ) + 29.0;
  float seen2 = 1.0 - smoothstep( 0.5, 1.3, acrossWide / ${f(L.streaks[2])} ), seen3 = 1.0 - smoothstep( 0.5, 1.3, acrossWide / ${f(L.streaks[4])} );
  float n1 = snNoise( a1 ), n2 = mix( 0.5, snNoise( a2 ), seen2 ), n3 = mix( 0.5, snNoise( a3 ), seen3 ), streak = 0.42 * n1 + 0.33 * n2 + 0.25 * n3;
  // Each streak has a side to the light: how the water stands a little further on, against here.
  float lean = 0.5 * ( snNoise( a1 + vec2( 0.45, 0.1 ) ) - n1 ) + 0.5 * seen2 * ( snNoise( a2 + vec2( 0.45, 0.1 ) ) - n2 );
  float skin = ${f(L.skin)} * ( 0.4 + 1.2 * streak ) * ( 1.0 - smoothstep( 0.5, 1.05, torn ) );
  snThin = exp( - max( 0.0, vSnapFilm.x ) / 14.0 );
  float covers = max( left * ( 1.0 - exp( - vSnapFilm.x / 3.0 ) ), skin );
  if ( covers < 0.01 ) discard;
  float open_ = smoothstep( 0.0, 0.6, torn ), tone = mix( ${f(L.tone[0])}, ${f(L.tone[1])}, open_ );
  snTone = 1.0 + tone * ( smoothstep( 0.2, 0.75, streak ) - 0.75 ) + 1.2 * tone * lean + ${f(L.flecks)} * open_ * smoothstep( 0.72, 0.9, n3 ) * smoothstep( 0.45, 0.65, n2 );
  diffuseColor = vec4( ${v3(L.white)} * snTone, covers );
}
`,
  /** Which side of the wall is seen goes over softly, or a sheet seen along it would change its light in a line. */
  normal: 'normal = normalize( vNormal );\nsnFace = clamp( dot( normal, normalize( vViewPosition ) ) / 0.4, -1.0, 1.0 );\n',
} as const;

/** The drops, each flying by itself from the wall on: where and when its water left, that water's speed over the sea's and the sea's own, when it leaves the wall, how large it is, and its own way out. */
export const DROPS = {
  vertex: { pars: /* glsl */ `
attribute vec4 dropAt;
attribute vec4 dropOver;
attribute vec4 dropWater;
attribute vec3 dropOwn;
uniform float snapNow;
uniform vec2 snapWind;
uniform float snapDrag;
uniform vec4 snapScreen;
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
    float far = snapDrag * ( 1.0 - exp( - t / snapDrag ) );
    vec3 wind = vec3( snapWind.x, 0.0, snapWind.y );
    vec3 at = dropAt.xyz + wind * t + ( dropWater.xyz + dropOver.xyz - wind ) * far + dropOwn * free;
    at.y -= 9.81 * snapDrag * ( t - far );
    mvPosition = viewMatrix * vec4( at, 1.0 );
    // Fine where it leaves; what is left later are the larger ones.
    float pixels = dropWater.w * mix( 0.45, 1.0, smoothstep( 0.0, 0.3, free ) ) * projectionMatrix[ 1 ][ 1 ] / max( 0.05, - mvPosition.z ) * 0.5 * snapScreen.w, drawn = max( pixels, 0.75 );
    // What is smaller than a pixel keeps a pixel's size and covers less.
    // No two are alike: each its own way round, longer or rounder, brighter or duller.
    vec3 own = fract( dropOwn * vec3( 91.7, 53.3, 77.1 ) );
    float turn = 6.2831853 * own.x, long_ = 1.0 + 0.4 * own.y * own.y;
    vec2 quad = vec2( position.x * long_, position.y / long_ );
    vDropCovers = vec4( min( 1.0, pixels * pixels / ( drawn * drawn ) ) * smoothstep( 0.0, 0.05, free ) * 0.95, 0.8 + 0.6 * own.z * own.z * own.z, own.xy );
    if ( mvPosition.z < -0.15 && vDropCovers.x > 0.01 ) {
      mvPosition.xy += mat2( cos( turn ), sin( turn ), - sin( turn ), cos( turn ) ) * quad * dropWater.w * mix( 0.45, 1.0, smoothstep( 0.0, 0.3, free ) ) * drawn / pixels;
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
float snThin, snFace = 1.0;
`,
  color: /* glsl */ `
{
  vec2 bulges = vDropIn + 0.13 * sin( 3.0 * vDropIn.yx + 6.2831853 * vDropCovers.zw );
  float out_ = max( dot( bulges, bulges ), dot( vDropIn, vDropIn ) );
  if ( out_ >= 1.0 ) discard;
  snThin = 0.75;
  diffuseColor = vec4( ${v3(L.white)} * vDropCovers.y, vDropCovers.x * ( 1.0 - smoothstep( 0.4, 1.0, out_ ) ) );
}
`,
  normal: 'normal = normalize( vec3( 0.7 * vDropIn, 0.7 ) );\n',
} as const;

/** The wall's and the drops' program, from three's own: its place, its cover, its normal, and the foam's light in place of the scene's lamps. */
export function snapProgram<T extends MeshStandardMaterial>(material: T, name: string, part: { vertex: { pars: string; body?: string; project?: string }; pars: string; color: string; normal: string }, uniforms: Record<string, { value: unknown }>): T {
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
