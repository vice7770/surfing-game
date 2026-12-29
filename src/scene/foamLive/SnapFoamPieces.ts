import { AdditiveBlending, CustomBlending, HalfFloatType, InstancedBufferGeometry, LinearFilter, Mesh, MeshStandardMaterial, type Object3D, OneFactor, Uint16BufferAttribute, Vector3, Vector4, ZeroFactor, type IUniform, type WebGLRenderer } from 'three';
import { SPLASH, SPLASH_KIND, SPLASH_LIES } from '../../wave/boardSplash';
import { SNAP_FOAM, SNAP_THREAD_WATER, SPLASH_STEEP, SPLASH_WALL, type SnapFoam } from '../../wave/snapFoam';
import { SNAP_SHEET } from '../../wave/snapSheet';
import { waterHeightPars } from '../WaterSurface';
import { BONES } from '../rig/humanoidBones';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, VIEW_TOWARD, withHazeLand } from '../water/hazeLand';
import { horizonHazeUniforms } from '../water/horizonHaze';
import { hourFoamSky, hourFoamSun } from '../water/hourTints';
import { keepCompiledUniforms } from '../water/keptUniforms';
import { steepLook, steepProgramKey } from '../water/steepGlsl';
import { EARLY_DEPTH, earlyDepth } from './earlyDepth';
import type { FoamBoard } from './foamBoard';
import { type FoamSky, pieceCells, pieceColor, pieceFragmentPars, pieceLight, pieceMeans, PIECES_LOOK } from './FoamPieces';
import { FoamPass, foamPasses, foamTarget } from './foamState';
import { PIECE_KIND, type PiecesAsset, type PiecesInfo } from './piecesAsset';
import { withSteepHeights } from './steepHeights';

/**
 * Draws the wall of a turning board out of the breaking wave's own foam (`?snapSplash=foam`, `SnapFoam`): the same forms, the same pixel program with the same numbers
 * (`PIECES_LOOK`), opaque and with their own depth, so that the two are one stuff where they meet in the picture. A piece is as many times its counted size as on the wave, comes up,
 * lies along its way and turns as there, and one that stands alone or has torn is the wave's own spray, a handful of flecks.
 *
 * One thing the wave has and a wall in the air has not: the pile, by which its pieces are lit. So the wall has a room of its own (`SNAP_ROOM`): the loose foam its pieces stand for is
 * counted into cells round it once a picture, and the light is the pile's by the pile's own numbers: how much foam lies toward the sun and toward the sky, which way it falls away, and
 * how much of it the eye looks into.
 *
 * What comes down stays on the water, goes with it and sinks (`SNAP_FOAM.sinks`), while the foam it leaves there comes up under it (`BoardPieces`, as for every splash).
 */
export const SNAP_ROOM = { cells: 64, high: 24, across: 6, cell: 0.14, under: 0.5 } as const;
const { cells: N, high: H, across: ACROSS, cell: CELL } = SNAP_ROOM, DOWN = H / ACROSS;
/** What the wall has beside the wave's own look. */
export const SNAP_LOOK_FOAM = {
  /** It comes up to its size in so many s, from so much of it: at the board the wall is there at once, and as rough as farther up. */
  comes: 0.05, first: 0.5,
  /** So much loose foam is in a cubic metre at most, m³. */
  full: 0.6,
  /** Before it tears it is smaller and smaller for so long, s. */
  tears: 0.12,
  /** The drops it tears into: the handful's radius at first, how much it opens a second, and at most, m; so many side by side, least and most; and so much longer than wide along their way. */
  drops: { from: 0.045, opens: 0.2, most: 0.14, times: [12, 20] as const, long: [1.8, 3.2] as const },
  /** It is drawn out along its way by up to so much, the wave's own number; one of the threads over the body by so much, and so many of those are strands. */
  long: PIECES_LOOK.long, threads: { long: [1.3, 3] as const, strands: 0.6 },
  /**
   * A sharp snap's water covers by its weight: m kg in drops d m wide hide 1.5 m / (1000 d) square metres. The drops are `drop[0]` m wide as they leave, and wider by `drop[1]` times their age
   * squared, for the fine ones are lost first: fitted once to the owner's clip 49, whose dome is 0.95, 0.84 and 0.65 closed at 26.20, 26.40 and 26.55 s. With
   * less water round it than the last of `lone` a patch covers less, and with the second, kg in a cubic metre, only so much as the first says: the body has 5 to 30, the few pieces that a turn
   * throws ahead of it 0.5 to 2.6, and as closed as the body they hung in the air as tufts.
   *
   * Whole foam the water is only at the board: the air tears each piece after a time of its own between the two of `after`, s. Then a few carry the water of all as patches of the wave's foam, each
   * at least `patch` kg; the others are the wave's own spray round them. A patch lies along its way, up to `leans` off it, rad, `long` times as long as wide, and grows from its piece's size to a radius of `from` m, by
   * `opens` a second and to `most`. It shows the middle of a clump of the sheet (`middle` of its cell) through a mask of streaks along its way, `streaks` m long and wide with edges as soft as
   * `soft`, which keeps the share the law asks, but no more than `closed`: alone a patch has holes and no outline, and several over each other close.
   *
   * A thin streak is darker than a thick one (`shade`), and each patch has a light of its own (`light`): 1 is the wave's own white, 0 the colour `dark` of it, which is bluer, as shaded water is.
   */
  cover: { drop: [0.0015, 0.055] as const, lone: [0.2, 0.5, 3] as const, after: [0.05, 0.14] as const, patch: 0.05, from: 0.08, opens: 0.5, most: 0.2, closed: 0.7, long: 2.2, leans: 0.2, middle: 0.35, streaks: [[0.11, 0.022], [0.045, 0.011], [0.02, 0.007]] as const, soft: 0.35, shade: [0.05, 1.1] as const, light: [0.6, 1.02] as const, dark: [0.3, 0.4, 0.52] as const },
  /** Half as thick as this are the thigh with its shorts (and the hips), the shin and the foot, m: what of the wall stands over them, no farther before them than so many m, gives way. */
  legs: { thick: [0.12, 0.07, 0.06] as const, before: [1, 1.3] as const },
  /** Half as thick is an arm, m; and so far beyond the wrist the hand reaches. Nothing of a sharp snap's touches one: the back arm reaches into that water, and its patches cut through the sleeve. */
  arms: { thick: 0.06, hand: 0.17 },
  /** Thinner than this it has no lit and no shaded side, m of loose foam: it is as light as the second says, of foam full in the sun; and so much of the wave's own glow goes through it. */
  thin: 0.03, veil: 0.8, glow: 0.55,
  /** No piece comes nearer to the line of the surfer or of the board than this over its radius, m. */
  clear: 0.02,
} as const;

/** So long after the last throw some of it may still fly or sink, s. */
const LASTS = SPLASH.longest + SNAP_FOAM.sinks;
const BATCH = 64;
const LEGS = (['left', 'right'] as const).flatMap((side) => [BONES.upLeg[side], BONES.leg[side], BONES.foot[side], BONES.toe[side]]);
/** Shoulder, elbow and wrist of each arm. */
const ARMS = (['left', 'right'] as const).flatMap((side) => [BONES.arm[side], BONES.foreArm[side], BONES.hand[side]]);
const within = (part: Object3D, whole: Object3D) => { for (let up: Object3D | null = part; up; up = up.parent) if (up === whole) return true; return false; };
const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
const put = (program: string, line: string, by: string): string => {
  if (program.split(line).length !== 2) throw new Error(`The wall's foam needs this line once: ${line.trim()}`);
  return program.replace(line, () => by);
};
const WALL = f(SPLASH_WALL);
/** So much of its square a patch covers with a share of one: its rim opens first. */
const S_OUTLINE = 0.7;

/** `foamBoard.ts`'s flight with the wall's pieces in it: they go exactly the way `SnapSheet.place` says, and one that comes down lies there with its own size kept, whether it leaves foam or not. */
export function withSnapFoam(motion: string): string {
  const goes = '    vec3 at = place.xyz + v * dt;\n', gone = 'if ( is.x < 1.5 || is.x > 3.5 ) { is.x = 0.0; return; }', lies = `is.xy = vec2( ${f(SPLASH_KIND.lies)}, 0.0 );`;
  let p = put(motion, goes, `${goes}    if ( is.w >= ${WALL} ) {
      vec3 ends = vec3( splashWind.x, ${f(+(-9.81 * SNAP_SHEET.drag).toFixed(4))}, splashWind.y );
      float keeps = exp( - dt / ${f(SNAP_SHEET.drag)} );
      at = place.xyz + ends * dt + ( move.xyz - ends ) * ${f(SNAP_SHEET.drag)} * ( 1.0 - keeps );
      v = ends + ( move.xyz - ends ) * keeps;
    }\n`);
  p = put(p, gone, `if ( is.w < ${WALL} && ( is.x < 1.5 || is.x > 3.5 ) ) { is.x = 0.0; return; }`);
  return put(p, lies, `is.xy = vec2( ${f(SPLASH_KIND.lies)} + ( is.w >= ${WALL} ? min( 0.45, move.w ) : 0.0 ), 0.0 );`);
}

/** `BoardPieces`' corners without the wall's pieces, but for the foam they leave on the water. */
export const besideSnapFoam = (project: string): string =>
  put(project, 'if ( spIs.x > 0.5 ) {', `if ( spIs.x > 0.5 && ( spIs.w < ${WALL} || ( spIs.x > 2.5 && mod( floor( spIs.w / ${f(SPLASH_LIES)} ), 8.0 ) > 0.5 ) ) ) {`);

/** What a piece of the wall is now. `size`: its counted radius, m; `torn`: 0 whole, 1 all drops; `under`: how far it has sunk, 0 to 1. */
const PIECE = /* glsl */ `
uniform highp sampler2D splashPlace, splashMove, splashIs;
uniform float splashLag;
bool snapPiece( int n, out vec3 at, out vec4 move, out float age, out float size, out float torn, out float under, out float own ) {
  ivec2 slot = ivec2( n % textureSize( splashIs, 0 ).x, n / textureSize( splashIs, 0 ).x );
  if ( slot.y >= textureSize( splashIs, 0 ).y ) return false;
  vec4 is = texelFetch( splashIs, slot, 0 );
  if ( is.x < 0.5 || is.w < ${WALL} ) return false;
  vec4 place = texelFetch( splashPlace, slot, 0 );
  move = texelFetch( splashMove, slot, 0 );
  age = place.w + splashLag;
  bool lies = is.x > 2.5;
  own = fract( is.w );
  under = lies ? clamp( age / ${f(SNAP_FOAM.sinks)}, 0.0, 1.0 ) : 0.0;
  if ( age < 0.0 || under >= 1.0 ) return false;
  at = place.xyz + move.xyz * splashLag * ( lies ? vec3( 1.0, 0.0, 1.0 ) : vec3( 1.0 ) );
  size = lies ? fract( is.x ) : move.w;
  float holds = lies ? 1e3 : ( is.x - floor( is.x + 0.01 ) ) * ${f(+(SNAP_FOAM.tears.most / 0.45).toFixed(4))};
  torn = holds > ${f(0.97 * SNAP_FOAM.tears.most)} ? 0.0 : clamp( ( age - holds ) / ${f(SNAP_LOOK_FOAM.tears)} + 1.0, 0.0, 1.0 );
  return true;
}
/** The water a sharp snap's piece of this counted radius stands for in the air, kg; none for any other. */
float snapWater( int n, float size ) {
  vec4 is = texelFetch( splashIs, ivec2( n % textureSize( splashIs, 0 ).x, n / textureSize( splashIs, 0 ).x ), 0 );
  if ( is.x > 2.5 || mod( floor( is.w / ${f(SPLASH_STEEP)} ), 2.0 ) < 0.5 ) return 0.0;
  return size < ${f(+((SNAP_FOAM.net.wide[1] / 2) + 0.0005).toFixed(4))} ? ${f(+SNAP_THREAD_WATER.toFixed(5))} : ${f(+((4.18879 / 1.25) * SNAP_FOAM.water * 1025).toFixed(3))} * size * size * size;
}
`;

const COUNT_VERTEX = /* glsl */ `
uniform vec3 snapRoomFrom;
${PIECE}
flat out vec2 foam;
void main() {
  gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
  gl_PointSize = 1.0;
  foam = vec2( 0.0 );
  vec3 at;
  vec4 move;
  float age, size, torn, under, own;
  if ( ! snapPiece( gl_VertexID / 8, at, move, age, size, torn, under, own ) ) return;
  ivec3 k = ivec3( gl_VertexID, gl_VertexID >> 1, gl_VertexID >> 2 ) & 1;
  vec3 cell = ( at - snapRoomFrom ) / ${f(CELL)} - 0.5, low = floor( cell ), on = cell - low;
  ivec3 to = ivec3( low ) + k;
  if ( any( lessThan( to, ivec3( 1 ) ) ) || any( greaterThan( to, ivec3( ${N - 2}, ${H - 2}, ${N - 2} ) ) ) ) return;
  vec3 share = mix( 1.0 - on, on, vec3( k ) );
  float part = share.x * share.y * share.z * smoothstep( 0.0, ${f(SNAP_LOOK_FOAM.comes)}, age + 0.02 );
  foam = part * vec2( ${f(+((4.18879 / 1.25 / CELL ** 3)).toFixed(4))} * size * size * size * ( 1.0 - torn ) * ( 1.0 - under ), ${f(+(1 / CELL ** 3).toFixed(3))} * snapWater( gl_VertexID / 8, size ) );
  vec2 texel = vec2( float( to.y % ${ACROSS} ), float( to.y / ${ACROSS} ) ) * ${f(N)} + vec2( to.xz ) + 0.5;
  gl_Position = vec4( texel / vec2( ${f(N * ACROSS)}, ${f(N * DOWN)} ) * 2.0 - 1.0, 0.0, 1.0 );
}
`;
const COUNT_FRAGMENT = /* glsl */ `
flat in vec2 foam;
out vec4 sum;
void main() { sum = vec4( foam, 0.0, 1.0 ); }
`;

/** GLSL: the light at a place of the wall by the foam counted round it, as `fpLight` (`foamShade.ts`) has it for the pile: of the sun, of the sky, and how near the edge the eye sees it is. `ray`: the eye's way to it. */
const LIGHT = (L: typeof PIECES_LOOK) => /* glsl */ `
uniform sampler2D snapRoom;
uniform vec3 snapRoomFrom;
/** What is in a cubic metre there: loose foam, m³, no more than fits; and a sharp snap's water, whole or torn, kg. */
vec2 snapRoomAt( vec3 at ) {
  vec3 cell = ( at - snapRoomFrom ) / ${f(CELL)};
  if ( any( lessThan( cell, vec3( 1.0 ) ) ) || any( greaterThan( cell, vec3( ${f(N - 1)}, ${f(H - 1)}, ${f(N - 1)} ) ) ) ) return vec2( 0.0 );
  float up = cell.y - 0.5, low = floor( up );
  vec2 size = vec2( ${f(N * ACROSS)}, ${f(N * DOWN)} );
  vec2 a = vec2( mod( low, ${f(ACROSS)} ), floor( low / ${f(ACROSS)} ) ), b = vec2( mod( low + 1.0, ${f(ACROSS)} ), floor( ( low + 1.0 ) / ${f(ACROSS)} ) );
  // No more than fits: at the edge a whole step's water leaves from one place, and counted in full it stood in its own deep shade there, a smooth blue wedge.
  return min( vec2( ${f(SNAP_LOOK_FOAM.full)}, 1e3 ), mix( textureLod( snapRoom, ( a * ${f(N)} + cell.xz ) / size, 0.0 ).rg, textureLod( snapRoom, ( b * ${f(N)} + cell.xz ) / size, 0.0 ).rg, up - low ) );
}
float snapFoamAt( vec3 at ) { return snapRoomAt( at ).x; }
/** A sharp snap's water round there, kg in a cubic metre: a step to each side, so that a piece doesn't count itself. */
float snapWaterRound( vec3 at ) {
  vec2 e = vec2( ${f(CELL)}, 0.0 );
  return ( snapRoomAt( at + e.xyy ).y + snapRoomAt( at - e.xyy ).y + snapRoomAt( at + e.yxy ).y + snapRoomAt( at - e.yxy ).y + snapRoomAt( at + e.yyx ).y + snapRoomAt( at - e.yyx ).y ) / 6.0;
}
/** The foam on a way from there, m. */
float snapAlong( vec3 at, vec3 way ) {
  return 0.14 * snapFoamAt( at + 0.09 * way ) + 0.16 * snapFoamAt( at + 0.23 * way ) + 0.24 * snapFoamAt( at + 0.42 * way ) + 0.36 * snapFoamAt( at + 0.72 * way );
}
vec3 snapLight( vec3 at, vec3 ray, vec2 least ) {
  vec2 e = vec2( ${f(+(1.3 * CELL).toFixed(4))}, 0.0 );
  vec3 falls = vec3( snapFoamAt( at - e.xyy ) - snapFoamAt( at + e.xyy ), snapFoamAt( at - e.yxy ) - snapFoamAt( at + e.yxy ), snapFoamAt( at - e.yyx ) - snapFoamAt( at + e.yyx ) );
  vec3 slope = normalize( falls + vec3( 0.0, 0.03, 0.0 ) );
  // A thin veil is lit through and through: it has no dark side.
  float stands = snapAlong( at, - slope ), solid = stands / ( stands + ${f(SNAP_LOOK_FOAM.thin)} );
  float faces = ( dot( slope, waterSunDirection ) + ${f(L.wrap)} ) / ( max( 0.2, waterSunDirection.y ) + ${f(L.wrap)} );
  faces = mix( ${f(SNAP_LOOK_FOAM.veil)}, 0.5 * ( faces + sqrt( faces * faces + 0.04 ) ), solid );
  float sunless = snapAlong( at, waterSunDirection ), skyless = min( snapAlong( at, vec3( 0.0, 1.0, 0.0 ) ), snapAlong( at, normalize( slope + vec3( 0.0, 0.7, 0.0 ) ) ) );
  return vec3( min( 1.25, faces ) * mix( least.x, 1.0, exp( ${f(-1 / L.holds[0])} * sunless ) ),
    mix( 1.0, 0.65 + 0.35 * slope.y, solid ) * mix( least.y, 1.0, exp( ${f(-1 / L.holds[1])} * skyless ) ),
    exp( ${f(-1 / L.holds[0])} * snapAlong( at, ray ) ) );
}
`;

const pars = (info: PiecesInfo) => /* glsl */ `
uniform vec4 fpScreen;
uniform vec4 foamBody[ 4 ];
uniform vec3 waterSunDirection;
${waterHeightPars}
${PIECE}
${LIGHT(PIECES_LOOK)}
varying vec2 vFpIn;
flat varying vec4 vFpCell;
flat varying vec3 vFpNext;
flat varying vec3 vFpSunA;
flat varying vec3 vFpSunB;
flat varying vec3 vFpSkyA;
flat varying vec3 vFpSkyB;
flat varying vec2 vFpDepth;
varying float vFpThrough;
varying float vFpFoot;
varying vec3 vFpLight;
${pieceMeans(info)}
vec3 fpCells( float kind ) { return kind < 0.5 ? ${pieceCells(info, PIECE_KIND.clump)} : kind < 1.5 ? ${pieceCells(info, PIECE_KIND.crumb)} : ${pieceCells(info, PIECE_KIND.strand)}; }
/** How far a place is from the surfer's line and from the board's, less their thickness, m. */
float snapClear( vec3 at ) {
  float far = 1e3;
  for ( int k = 0; k < 4; k += 2 ) {
    if ( foamBody[ k ].w <= 0.0 ) continue;
    vec3 line = foamBody[ k + 1 ].xyz - foamBody[ k ].xyz, d = at - foamBody[ k ].xyz;
    far = min( far, length( d - line * clamp( dot( d, line ) / max( 1e-4, dot( line, line ) ), 0.0, 1.0 ) ) - ( k == 0 ? foamBody[ 0 ].w : 0.0 ) );
  }
  return far;
}
uniform float snapLegsOn;
uniform vec3 snapArms[ 6 ];
/** How far a place is from the surfer's arms, less their thickness, m. */
float snapOffArms( vec3 at ) {
  if ( snapLegsOn < 0.5 ) return 1e3;
  float far = 1e3;
  for ( int k = 0; k < 5; k += 1 ) {
    if ( k == 2 ) continue;
    vec3 line = snapArms[ k + 1 ] - snapArms[ k ], d = at - snapArms[ k ];
    far = min( far, length( d - line * clamp( dot( d, line ) / max( 1e-4, dot( line, line ) ), 0.0, 1.0 ) ) );
  }
  return max( 0.0, far - ${f(SNAP_LOOK_FOAM.arms.thick)} );
}
uniform vec3 snapLegs[ 8 ];
/** How much room a piece has that the eye sees over a leg, or that is in it, m: beside it there is all, over it none. */
float snapOverLegs( vec3 at ) {
  if ( snapLegsOn < 0.5 ) return 1e3;
  vec3 ray = normalize( at - cameraPosition );
  float room = 1e3;
  // Hip to knee to ankle to toes, of each leg; the last joins the hips.
  for ( int k = 0; k < 8; k += 1 ) {
    if ( k == 3 ) continue;
    vec3 a = snapLegs[ k == 7 ? 0 : k ] - at, b = snapLegs[ k == 7 ? 4 : k + 1 ] - at;
    vec3 flatA = a - ray * dot( a, ray ), line = b - ray * dot( b, ray ) - flatA;
    float t = clamp( - dot( flatA, line ) / max( 1e-5, dot( line, line ) ), 0.0, 1.0 ), behind = dot( mix( a, b, t ), ray );
    if ( behind < -0.12 || behind > ${f(SNAP_LOOK_FOAM.legs.before[1])} ) continue;
    float thick = k % 4 == 0 || k == 7 ? ${f(SNAP_LOOK_FOAM.legs.thick[0])} : k % 4 == 1 ? ${f(SNAP_LOOK_FOAM.legs.thick[1])} : ${f(SNAP_LOOK_FOAM.legs.thick[2])};
    room = min( room, max( 0.0, length( flatA + line * t ) - thick ) + smoothstep( ${f(SNAP_LOOK_FOAM.legs.before[0])}, ${f(SNAP_LOOK_FOAM.legs.before[1])}, behind ) + smoothstep( -0.04, -0.12, behind ) );
  }
  return room;
}
`;

/** The wave's own corners (`FoamPieces`), for a piece of the wall. */
const project = (info: PiecesInfo, early: boolean, L = PIECES_LOOK, S = SNAP_LOOK_FOAM) => /* glsl */ `
vec4 mvPosition = vec4( 0.0, 0.0, 0.0, 1.0 );
gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
vec3 fpPlace;
vec4 fpMove;
float fpAge, fpSize, fpTorn, fpUnder, own;
if ( snapPiece( gl_InstanceID * ${BATCH} + gl_VertexID / 4, fpPlace, fpMove, fpAge, fpSize, fpTorn, fpUnder, own ) ) {
  float sea = waterHeightAt( fpPlace.xz );
  // One that has come down lies in the water and goes under.
  if ( fpUnder > 0.0 ) fpPlace.y = sea + fpPlace.y;
  mvPosition = viewMatrix * vec4( fpPlace, 1.0 );
  float fpAway = - mvPosition.z;
  vec4 clip = projectionMatrix * mvPosition;
  float whole = smoothstep( ${f(L.near[0])}, ${f(L.near[1])}, fpAway ) * mix( ${f(S.first)}, 1.0, smoothstep( 0.0, ${f(S.comes)}, fpAge + ( fpUnder > 0.0 ? 1.0 : 0.0 ) ) ) * ( 1.0 - fpUnder * fpUnder );
  float radius = ${f(L.drawn)} * fpSize * whole;
  bool spray = fpTorn > 0.5;
  radius *= 1.0 - 0.75 * smoothstep( 0.0, 0.5, fpTorn );
  // A sharp snap's: its water covers by its weight, whole or torn.
  float water = fpUnder > 0.0 ? 0.0 : snapWater( gl_InstanceID * ${BATCH} + gl_VertexID / 4, fpSize );
  bool thin = fpSize < ${f(+((SNAP_FOAM.net.wide[1] / 2) + 0.0005).toFixed(4))};
  float fills = 1.0;
  bool patch_ = false;
  if ( water > 0.0 ) {
    float tears = mix( ${f(S.cover.after[0])}, ${f(S.cover.after[1])}, fract( own * 43.0 ) ), since = fpAge - tears;
    // It does not shrink before it tears: the patch covers what the piece did.
    radius = ${f(L.drawn)} * fpSize * whole;
    spray = false;
    if ( since > 0.0 ) {
      // Few carry the water of all, each by its weight.
      patch_ = fract( own * 19.0 ) < water / ${f(S.cover.patch)};
      spray = ! patch_;
      if ( spray ) fpTorn = 1.0;
    }
    if ( patch_ ) {
      radius = whole * mix( ${f(L.drawn)} * fpSize, ( 0.8 + 0.4 * fract( own * 61.0 ) ) * min( ${f(S.cover.from)} + ${f(S.cover.opens)} * since, ${f(S.cover.most)} ), smoothstep( 0.0, 0.06, since ) );
      fills = clamp( 0.0015 * max( water, ${f(S.cover.patch)} ) / ( ${f(S.cover.drop[0])} + ${f(S.cover.drop[1])} * fpAge * fpAge ) / ( ${f(4 * S_OUTLINE)} * radius * radius + 1e-5 ), 0.0, ${f(S.cover.closed)} ) * mix( ${f(S.cover.lone[0])}, 1.0, smoothstep( ${f(S.cover.lone[1])}, ${f(S.cover.lone[2])}, snapWaterRound( fpPlace ) ) );
    }
  }
  float times = spray ? floor( mix( ${f(S.drops.times[0])}, ${f(S.drops.times[1])} + 0.99, fract( own * 29.0 ) ) ) : 1.0;
  if ( spray ) radius = mix( 0.25, 1.0, smoothstep( 0.5, 1.0, fpTorn ) ) * whole * ( 0.6 + 0.8 * fract( own * 61.0 ) ) * min( ${f(S.drops.from)} + ${f(S.drops.opens)} * fpAge, ${f(S.drops.most)} );
  bool thread = thin && ! spray && ! patch_;
  radius = min( min( radius, ${f(L.spans)} * fpAway ), min( snapClear( fpPlace ) - ${f(S.clear)}, snapOverLegs( fpPlace ) ) );
  // A patch reaches farther than its radius along its way.
  if ( water > 0.0 ) radius = min( radius, snapOffArms( fpPlace ) / ( patch_ ? ${f(+Math.sqrt(S.cover.long).toFixed(4))} : 1.0 ) );
  if ( fpAway > ${f(L.near[0])} && radius > 0.002 && all( lessThan( abs( clip.xy ), clip.ww + 2.0 * radius * ( 1.0 + vec2( projectionMatrix[ 0 ][ 0 ], projectionMatrix[ 1 ][ 1 ] ) ) ) ) ) {
    float kind = patch_ ? 0.0 : fract( own * 101.0 ) < ( thread ? ${f(S.threads.strands)} : 0.07 ) ? 2.0 : fpSize < ${f(+(0.7 * SNAP_FOAM.wide[0]).toFixed(4))} ? 1.0 : 0.0;
    bool torn = ! patch_ && kind < 1.5 && fract( own * 71.0 ) < ${f(L.torn)};
    vec3 cells = fpCells( spray ? ${f(PIECE_KIND.crumb)} : torn ? ${f(PIECE_KIND.strand)} : kind );
    // Torn water at its rim and as it goes under, as the wave's thin and old foam is.
    float ragged = max( max( fpTorn, fpUnder ), 0.6 * smoothstep( 0.3, 0.9, fpAge ) );
    ragged = clamp( ragged * cells.z - 0.5 + 0.5 * ( fract( own * 37.0 ) - 0.5 ), 0.0, cells.z - 1.0 );
    if ( patch_ ) ragged = 0.0;
    float row = min( floor( ragged ), max( 0.0, cells.z - 2.0 ) );
    float cell = cells.x + min( cells.y - 1.0, floor( own * cells.y ) ) + ${f(info.cells[0])} * row;
    vFpNext = vec3( cells.z < 1.5 ? 0.0 : smoothstep( 0.3, 0.7, ragged - row ), fills, spray ? times + 0.98 * own : patch_ ? - 1.0 - own : 1.0 );
    float turn = 6.2831853 * fract( own * 57.0 ) + ( fract( own * 83.0 ) - 0.5 ) * 2.0 * fpAge;
    // Along its throw: what the board gave it, whatever has pulled it down since.
    vec2 way = ( viewMatrix * vec4( fpUnder > 0.0 ? vec3( 0.0 ) : fpMove.xyz + vec3( 0.0, 9.81 * fpAge, 0.0 ), 0.0 ) ).xy;
    float goes = length( way );
    vec2 along = normalize( way + ( spray || thread ? 0.55 : 1.0 ) * ${f(L.combed)} * vec2( cos( turn ), sin( turn ) ) + 1e-4 );
    if ( patch_ ) { float leans = atan( way.y, way.x ) + ${f(S.cover.leans)} * ( 2.0 * fract( own * 83.0 ) - 1.0 ); along = vec2( cos( leans ), sin( leans ) ); }
    vec2 corner = vec2( gl_VertexID % 4 == 0 || gl_VertexID % 4 == 3 ? -1.0 : 1.0, gl_VertexID % 4 < 2 ? -1.0 : 1.0 );
    vFpIn = corner;
    float flip = fract( own * 23.0 ) < 0.5 ? -1.0 : 1.0;
    vec2 longer = spray ? vec2( ${f(S.drops.long[0])}, ${f(S.drops.long[1])} ) : thread ? vec2( ${f(S.threads.long[0])}, ${f(S.threads.long[1])} ) : vec2( ${f(S.long[0])}, ${f(S.long[1])} );
    float out_ = patch_ ? ${f(+Math.sqrt(S.cover.long).toFixed(4))} : sqrt( mix( longer.x, longer.y, smoothstep( 0.5, 3.0, goes ) * fract( own * 91.0 ) ) );
    vec2 off = radius * ( corner.x * out_ * along + corner.y / out_ * vec2( - along.y, along.x ) );
    float pixels = radius * projectionMatrix[ 1 ][ 1 ] / fpAway * 0.5 * fpScreen.w;
    float level = clamp( log2( ${f(info.pixels / 2)} / max( pixels / times, 0.5 ) ) - ${f(L.crisp)}, 0.0, 4.0 );
    vFpCell = vec4( ( vec2( mod( cell, ${f(info.cells[0])} ), floor( cell / ${f(info.cells[0])} ) ) + 0.5 ) / vec2( ${f(info.cells[0])}, ${f(info.cells[1])} ), level, radius * ${f(L.relief)} );
    vFpIn.x *= flip;
    vec3 world = fpPlace + ( vec4( off, 0.0, 0.0 ) * viewMatrix ).xyz;
    // The water cuts what is under it; at the board, where it lies lower than the sea's own height says, the piece goes down to it.
    vFpFoot = ( world.y - sea + ${f(SNAP_SHEET.sinks)} * ( 1.0 - fpUnder ) ) / max( 1e-3, min( ${f(L.foot[0])}, ${f(L.foot[1])} * radius ) );
    vec3 ray = normalize( world - cameraPosition );
    float ahead = dot( ray, waterSunDirection );
    float fpFar = smoothstep( ${f(L.afar.from)}, ${f(L.afar.to)}, distance( fpPlace, cameraPosition ) );
    vec3 lit = snapLight( world, ray, mix( vec2( ${f(L.least[0])}, ${f(L.least[1])} ), vec2( ${f(L.afar.least[0])}, ${f(L.afar.least[1])} ), fpFar ) );
    // What lies on the water is lit as the flat foam round it.
    vFpLight = vec3( mix( lit.xy, vec2( ${f(L.laid.light)} ), smoothstep( 0.0, 0.6, fpUnder ) ), mvPosition.z );
    float glow = max( 0.0, ${f(+(1 - L.through.ahead ** 2).toFixed(4))} / pow( ${f(+(1 + L.through.ahead ** 2).toFixed(4))} - ${f(2 * L.through.ahead)} * ahead, 1.5 ) - 1.0 );
    vFpThrough = ${f(S.glow)} * mix( ${f(L.through.most)}, ${f(L.afar.most)}, fpFar ) * lit.z * smoothstep( ${f(L.through.over[0])}, ${f(L.through.over[1])}, world.y - sea ) * glow / ( 1.0 + glow );
    mat3 lies = mat3( flip * along.x, - along.y, 0.0, flip * along.y, along.x, 0.0, 0.0, 0.0, 1.0 );
    vec3 sun = lies * ( viewMatrix * vec4( waterSunDirection, 0.0 ) ).xyz;
    vec3 sky = lies * ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
    vec3 meanA = fpMeans[ 2 * int( cell ) ];
    vec3 meanB = fpMeans[ 2 * int( cell ) + 1 ];
    vFpSunA = pow( max( sun, 0.0 ), vec3( 1.5 ) );
    vFpSunB = pow( max( - sun, 0.0 ), vec3( 1.5 ) );
    float mean = dot( meanA, vFpSunA ) + dot( meanB, vFpSunB );
    vFpSunA /= mean;
    vFpSunB /= mean;
    vFpSkyA = 0.2 + 0.8 * pow( max( sky, 0.0 ), vec3( 1.5 ) );
    vFpSkyB = 0.2 + 0.8 * pow( max( - sky, 0.0 ), vec3( 1.5 ) );
    mean = dot( meanA, vFpSkyA ) + dot( meanB, vFpSkyB );
    vFpSkyA /= mean;
    vFpSkyB /= mean;
    vFpDepth = vec2( projectionMatrix[ 2 ][ 2 ], projectionMatrix[ 3 ][ 2 ] );
    mvPosition.xy += off;
    gl_Position = projectionMatrix * mvPosition;
${early ? '    gl_Position.z = - ( projectionMatrix[ 2 ][ 2 ] + projectionMatrix[ 3 ][ 2 ] / ( mvPosition.z + 1.01 * vFpCell.w ) ) * gl_Position.w;' : ''}
  }
}
`;

/**
 * The wave's own pixel program, and over a patch of a sharp snap's (`vFpNext.z` below 0) a mask of streaks along its way, which keeps the share `vFpNext.y` of it: three sizes of noise in metres,
 * made even from 0 to 1 (its own spread, `cdf`), so that a share is a share.
 */
const streaks = (color: string, L = PIECES_LOOK, S = SNAP_LOOK_FOAM.cover, cdf = [0.211, 0.788]) => {
  const own = `( vFpIn * vec2( ${f(+Math.sqrt(S.long).toFixed(4))}, ${f(+Math.sqrt(1 / S.long).toFixed(4))} ) * vFpCell.w / ${f(L.relief)} )`;
  // The mask first: the program leaves out what covers less than 0.05, and a patch's holes needn't be looked up in the sheets for that. A clump covers a third of its square: a patch
  // reads the middle of one, and its outline is the mask's.
  const p = put(color, 'vec2 fpUv = vFpCell.xy', `float fpShade = 1.0, fpKept = 1.0;
if ( vFpNext.z < 0.0 ) {
  float fpFar = dot( vFpIn, vFpIn );
  if ( fpFar >= 1.0 ) discard;
  vec2 fpAt = ${own};
  float fpOf = fract( - vFpNext.z ), fpHigh = ${S.streaks.map(([long, wide], n) => `${[0.5, 0.3, 0.2][n]} * fpStreak( fpAt / vec2( ${f(long)}, ${f(wide)} ) + ${f(40 + 60 * n)} * ( 1.0 + fpOf ), fpOf )`).join(' + ')};
  fpHigh = smoothstep( ${f(cdf[0])}, ${f(cdf[1])}, fpHigh );
  // Its rim opens first, so that no patch has an outline.
  float fpGone = 1.0 - clamp( 2.0 * vFpNext.y * ( 1.0 - fpFar ), 0.0, 1.0 );
  fpKept = fpGone <= 0.0 ? 1.0 : fpGone >= 1.0 ? 0.0 : smoothstep( fpGone - ${f(S.soft)}, fpGone + ${f(S.soft)}, fpHigh );
  if ( fpKept < 0.05 ) discard;
  fpShade = mix( ${f(S.shade[0])}, ${f(S.shade[1])}, fpHigh ) * mix( ${f(S.light[0])}, ${f(S.light[1])}, fract( 113.0 * fpOf ) );
  fpIn *= ${f(S.middle)};
  fpLevel = max( 0.0, fpLevel + ${f(+Math.log2(S.middle).toFixed(3))} );
}
vec2 fpUv = vFpCell.xy`);
  return put(p, ') * vFpNext.y;', ') * fpKept;');
};
const STREAK = /* glsl */ `
float fpStreak( vec2 at, float own ) {
  vec2 low = floor( at ), on = at - low;
  on = on * on * ( 3.0 - 2.0 * on );
  return mix( mix( fpDice( 17.0 * low, own ).x, fpDice( 17.0 * ( low + vec2( 1.0, 0.0 ) ), own ).x, on.x ), mix( fpDice( 17.0 * ( low + vec2( 0.0, 1.0 ) ), own ).x, fpDice( 17.0 * ( low + 1.0 ), own ).x, on.x ), on.y );
}
`;

const reach = new Vector3();

export class SnapFoamPieces {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  private readonly room = foamTarget(N * ACROSS, N * DOWN, 1, HalfFloatType, LinearFilter);
  private readonly inputs: { splashLag: IUniform<number>; snapRoomFrom: IUniform<Vector3>; snapLegs: IUniform<Vector3[]>; snapArms: IUniform<Vector3[]>; snapLegsOn: IUniform<number> } = {
    splashLag: { value: 0 }, snapRoomFrom: { value: new Vector3() }, snapLegs: { value: Array.from({ length: 8 }, () => new Vector3()) }, snapArms: { value: Array.from({ length: 6 }, () => new Vector3()) }, snapLegsOn: { value: 0 },
  };
  /** The drawn surfer, whose legs the wall never covers, and their joints: hip, knee, ankle and toes, left and right; and those of the arms: shoulder, elbow and wrist. */
  body?: Object3D;
  private legs: Object3D[] = [];
  private arms: Object3D[] = [];
  private readonly count: FoamPass;

  /** `water`: the water's own uniforms; `sky`: its material, whose sky lights the foam; `wall`: whose pieces they are. */
  constructor(asset: PiecesAsset, water: Record<string, { value: unknown }>, private readonly board: FoamBoard, private readonly wall: SnapFoam, private readonly sky?: FoamSky) {
    const { info } = asset, geometry = new InstancedBufferGeometry(), screen = new Vector4(0, 0, 1280, 720);
    geometry.setIndex(new Uint16BufferAttribute(Array.from({ length: BATCH }, (_, n) => [0, 1, 2, 0, 2, 3].map((k) => 4 * n + k)).flat(), 1));
    geometry.instanceCount = 0;
    this.count = new FoamPass({ ...board.uniforms, ...this.inputs }, COUNT_FRAGMENT, { vertex: COUNT_VERTEX, blending: AdditiveBlending });
    // As the wave's pieces: opaque, their alpha is how much of a pixel they cover.
    const material = new MeshStandardMaterial({
      color: '#ffffff', roughness: 1, metalness: 0, alphaToCoverage: true,
      blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    });
    material.onBeforeCompile = (shader, renderer) => {
      const early = earlyDepth(renderer?.getContext());
      Object.assign(shader.uniforms, water, hourFoamSun(water), board.uniforms, this.inputs, { foamBody: { value: board.body }, snapRoom: { value: this.room.texture }, fpSheetA: { value: asset.a }, fpSheetB: { value: asset.b }, fpScreen: { value: screen } });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', () => `#include <common>\n${pars(info)}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3( 0.0 );')
        .replace('#include <project_vertex>', () => project(info, early));
      if (steepLook.on && water.steepHead) shader.vertexShader = withSteepHeights(shader.vertexShader);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', () => `${early ? `${EARLY_DEPTH}\n` : ''}#include <common>\n${pieceFragmentPars}${STREAK}`)
        .replace('#include <color_fragment>', () => streaks(pieceColor(info, PIECES_LOOK)))
        .replace(/#include <lights_(physical_fragment|fragment_begin|fragment_maps|fragment_end)>/g, '')
        .replace('#include <opaque_fragment>', () => put(pieceLight(PIECES_LOOK), 'outgoingLight = diffuseColor.rgb *', `outgoingLight = mix( vec3( ${SNAP_LOOK_FOAM.cover.dark.map(f).join(', ')} ), vec3( 1.0 ), fpShade ) * diffuseColor.rgb *`));
      const haze = hazeLandRoute('front', 'rich');
      if (haze) {
        Object.assign(shader.uniforms, horizonHazeUniforms);
        withHazeLand(shader, { route: haze, pixelToward: VIEW_TOWARD });
      }
    };
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-snap-foam${hazeLandKey(hazeLandRoute('front', 'rich'))}${steepProgramKey()}`;
    onHazeLandChange(() => { material.needsUpdate = true; });
    this.mesh = new Mesh(geometry, material);
    this.mesh.onBeforeRender = (renderer: WebGLRenderer) => { renderer.getCurrentViewport(screen); };
    this.mesh.frustumCulled = false;
    // With the wave's pieces, before the water.
    this.mesh.renderOrder = -0.35;
    this.mesh.name = 'snap-foam';
  }

  /** The pieces as the last step left them, `lag` s after it, at the sea's `time`; once a picture. `prepare`: also with nobody there, so that its programs are compiled. */
  follow(renderer: WebGLRenderer, time: number, lag: number, prepare = false): void {
    const { mesh, board, inputs, wall } = this, { used } = board.places, middle = wall.middle(time);
    mesh.visible = prepare || (!board.idle && time - wall.threw < LASTS);
    mesh.geometry.instanceCount = mesh.visible ? Math.max(1, Math.ceil(used / BATCH)) : 0;
    if (!mesh.visible) return;
    inputs.splashLag.value = Math.max(-0.1, Math.min(0.1, lag));
    // By whole cells, or the light would shimmer as the room goes along.
    if (middle) inputs.snapRoomFrom.value.set(...([middle.x - (N / 2) * CELL, middle.y - SNAP_ROOM.under, middle.z - (N / 2) * CELL].map((v) => Math.floor(v / CELL) * CELL) as [number, number, number]));
    this.takeLegs();
    foamPasses(renderer, () => this.count.draw(renderer, this.room, { points: 8 * Math.max(1, used), clear: true }));
    this.takeSky();
  }

  /** Where the drawn legs and arms are now. */
  private takeLegs(): void {
    const { body, inputs } = this;
    const joints = (names: readonly string[]) => names.map((name) => body?.getObjectByName(name)).filter((bone) => bone !== undefined);
    if (body && (this.legs.length < 8 || !within(this.legs[0], body))) { this.legs = joints(LEGS); this.arms = joints(ARMS); }
    inputs.snapLegsOn.value = body?.visible && this.legs.length === LEGS.length && this.arms.length === ARMS.length ? 1 : 0;
    if (!inputs.snapLegsOn.value) return;
    this.legs.forEach((bone, n) => bone.getWorldPosition(inputs.snapLegs.value[n]));
    const at = inputs.snapArms.value;
    this.arms.forEach((bone, n) => bone.getWorldPosition(at[n]));
    // The hand goes on from the wrist as the lower arm does.
    for (const wrist of [2, 5]) at[wrist].addScaledVector(reach.subVectors(at[wrist], at[wrist - 1]).normalize(), SNAP_LOOK_FOAM.arms.hand);
  }

  /** The water's sky, as it is now; its kind is part of the program. */
  takeSky(): void {
    const { sky, mesh: { material } } = this;
    if (!sky) return;
    material.envMap = sky.envMap;
    material.envMapIntensity = hourFoamSky(sky.envMapIntensity);
    material.envMapRotation.copy(sky.envMapRotation);
  }

  dispose(): void {
    for (const thing of [this.room, this.count, this.mesh.geometry, this.mesh.material]) thing.dispose();
  }
}
