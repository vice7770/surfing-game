import { CustomBlending, DoubleSide, InstancedBufferGeometry, Mesh, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, SrcAlphaFactor, Uint16BufferAttribute, Vector4, ZeroFactor, type WebGLRenderer } from 'three';
import { waterHeightPars } from '../WaterSurface';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, VIEW_TOWARD, withHazeLand } from '../water/hazeLand';
import { horizonHazeUniforms } from '../water/horizonHaze';
import { keepCompiledUniforms } from '../water/keptUniforms';
import type { FoamBoard } from './foamBoard';
import { type FoamSky, pieceFragmentPars, pieceCells, pieceColor, pieceLight, pieceMeans, PIECES_LOOK } from './FoamPieces';
import { PIECE_KIND, type PiecesAsset, type PiecesInfo } from './piecesAsset';

/**
 * Draws the board's splash (`FoamBoard`) with the foam engine's own pieces: the same sheet of forms, the same light and the same pixel program
 * as `FoamPieces`, so both are one foam. Only how a piece stands is its own: what flies faces the eye, drawn out along its way past the
 * board at the foot of the wall, soft, and open into drops higher up; what lies on the water lies flat on it and is eaten away into lace.
 *
 * They are blended and write no depth. The big foam's pieces are opaque and lie dozens deep, so their edges need nothing more; a splash is thin,
 * and with the two samples a pixel has under the glow at High an opaque piece has three steps of edge: it read as cut paper. All are nearly the
 * same white, so nothing is sorted. They are drawn after the water, which covers what is under it.
 */
export const BOARD_LOOK = {
  /**
   * The wall's core is soft pieces: a puff is drawn so many times its radius, as long to wide as this, and covers so much in its middle; three to five lie
   * over each other, so no single one shows (clip 55: a smooth white body, uneven only in broad ropes). Between the ropes they cover less, by the fourth. Of them so many are the sheet's torn strands.
   */
  core: { drawn: 1.6, long: 2, cover: 0.74, between: 0.36, strands: 0 },
  /**
   * Each opens into a handful of drops between these times after it left, s, the fastest first, so the wall's upper edge tears at once and its foot last;
   * it takes so long, the handful's radius is so many times the piece's at first and opens by so much a second, m (each for the fastest and the slowest), up to the last. Drops are between these wide, m,
   * half of them about 1 cm (clip 55); so many stand side by side in the handful, least and most, and so many of them are missing. One narrower in the picture
   * than so many pixels keeps that width and covers less by its share, so that thousands far away are a haze and not white dots. A haze stays between them.
   */
  drops: { from: [0.03, 0.32] as const, over: [0.07, 0.22] as const, starts: [2.4, 1.75] as const, opens: [0.45, 0.24] as const, most: 0.17, wide: [0.007, 0.023] as const, times: [9, 13] as const, misses: 0.45, pixels: 1.5, haze: 0.1 },
  /**
   * So that the body is in focus from near: of the soft pieces in a rope up to so many carry finer, sharper flecks on their lit side, so many side by side,
   * of these widths, m (never longer than 3 cm), so many missing; each lighter by so much at its top and darker by the last at its foot.
   */
  flecks: { share: 0.15, rope: 0.35, times: 7, wide: [0.009, 0.02] as const, misses: 0.4, light: [1.1, 0.72] as const },
  /** The haze over a hard turn: its radius at first and so much more a second, m; how much it covers in its middle; it shows between these ages, s. */
  mist: { from: 0.16, opens: 0.3, cover: 0.14, shows: [0.05, 0.35] as const },
  /** The foot of the wall stands in the shade of what is over it: so much light there, all of it so many s after it left; and between the ropes it is darker by up to the last. */
  shade: { foot: 0.68, until: 0.24, ropes: 0.4 },
  /**
   * What lies: from the first so far eaten away, to the second within the third, s (0 whole, 1 nothing left), each piece a little sooner or later, and toward its rim by the fourth more;
   * whole and soft at its edge until the first of `tears`, torn from the second; so much torn from the start (`starts`). It grows by a share within so many s; over the last share of its life the rest of it goes.
   * So whole it covers the water at first and when it is old.
   */
  lies: { eaten: [0.28, 0.66, 2] as const, own: 0.2, rim: 0.4, tears: [0.35, 1.1] as const, starts: 0.25, grows: 0.9, within: 1.6, gone: 0.5, cover: [0.95, 0.7] as const, light: 0.86, up: 0.012, near: 0.05, wall: 0.07 },
  /**
   * The band in the groove is a film, no form of the sheet in it: eaten away from the first to the second between these shares of its life and gone from the third;
   * it covers this much, first and last, and grows by a share. Its net has meshes so wide, m.
   */
  film: { eaten: [-0.2, 0.62] as const, tears: [0.3, 0.8] as const, gone: 0.6, cover: [0.9, 0.7] as const, grows: 0.35, mesh: 0.03 },
  /** How soft the cut of what is eaten is, and how wide the lace's own meshes are, m. */
  eats: 0.14,
  mesh: 0.045,
  /** Of a piece's own light and dark in the sheet so much shows (no pile shades it), and the sheet is read so many levels coarser: its forms are cut hard. */
  own: 0.9,
  soft: 0.8,
  /** Against the sun it glows: this share of the big foam's glow in the dense wall, and where it has opened. */
  glows: [0.55, 1] as const,
} as const;

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
/** The big foam's own pixel program, but for a piece by itself: its own light and dark, no depth of its own, and what it is here. */
const ALONE = { ...PIECES_LOOK, own: BOARD_LOOK.own, rim: [0.06, 0.85] as const };
const color = (info: PiecesInfo) => {
  const whole = pieceColor(info, ALONE).replace('if ( fpCover < 0.05 ) discard;', ''), depth = /^float fpZ = .*\n^gl_FragDepth = .*\n/m, { lies, drops } = BOARD_LOOK;
  if (!depth.test(whole)) throw new Error('The foam pieces changed: their depth is not where the board\'s splash takes it out');
  return whole.replace(depth, '').replace(/diffuseColor = [^;]*;/, (set) => `float spOut = dot( vFpIn, vFpIn ), spSoft = spOut < 1.0 ? ( 1.0 - spOut ) * ( 1.0 - spOut ) : 0.0, spFleck = 0.0, spLit = 1.0;
if ( vSpForm.x > 1.5 ) {
  // A soft puff of the core, that opens into drops; or mist, which never does. Nothing of the sheet is in it.
  fpA.rgb = vec3( 1.0 );
  fpCover = vSpForm.y * spSoft * ( 0.75 + 0.5 * spThread( 2.2 * vFpIn + 40.0 * vSpForm.w ) );
  if ( vSpDrops.x > 0.0 ) {
    vec2 spAt = ( 0.5 * vFpIn + 0.5 ) * vSpDrops.y;
    vec4 spDie = fpDice( 17.0 * floor( spAt ), vSpForm.w );
    float spRoom = 2.0 * vSpForm.z / vSpDrops.y, spDrop = 0.0;
    if ( spDie.w > ${f(drops.misses)} ) {
      float spWide = mix( ${f(drops.wide[0])}, ${f(drops.wide[1])}, spDie.x * spDie.x * spDie.x ), spDrawn = min( spRoom, max( spWide, ${f(drops.pixels)} * vSpDrops.z ) );
      float spFar = length( fract( spAt ) - 0.5 - ( spDie.yz - 0.5 ) * ( 1.0 - spDrawn / spRoom ) ) * spRoom * 2.0 / spDrawn;
      spDrop = ( 1.0 - smoothstep( 0.35, 1.0, spFar ) ) * ( 0.45 + 0.55 * fract( 37.0 * spDie.w ) ) * min( 1.0, spWide * spWide / ( spDrawn * spDrawn ) ) * ( 1.0 - smoothstep( 0.55, 1.0, spOut ) );
    }
    fpCover = 1.0 - ( 1.0 - min( 1.0, fpCover ) ) * ( 1.0 - vSpDrops.x * spDrop );
  }
  if ( vSpDrops.x < 0.0 ) {
    vec2 spAt = ( 0.5 * vFpIn + 0.5 ) * ${f(BOARD_LOOK.flecks.times)};
    vec4 spDie = fpDice( 17.0 * floor( spAt ), vSpForm.w );
    if ( spDie.w > ${f(BOARD_LOOK.flecks.misses)} ) {
      float spRoom = 2.0 * vSpForm.z / ${f(BOARD_LOOK.flecks.times)}, spDrawn = min( spRoom, max( mix( ${f(BOARD_LOOK.flecks.wide[0])}, ${f(BOARD_LOOK.flecks.wide[1])}, spDie.x ), 1.5 * vSpDrops.z ) );
      vec2 spOff = ( fract( spAt ) - 0.5 - ( spDie.yz - 0.5 ) * ( 1.0 - spDrawn / spRoom ) ) * spRoom * 2.0 / spDrawn;
      // No round one: its outline wanders.
      float spFar = length( spOff ) + 0.7 * ( spThread( 1.3 * spOff + 50.0 * spDie.w ) - 0.5 );
      spFleck = - vSpDrops.x * ( 1.0 - smoothstep( 0.6, 0.85, spFar ) ) * ( 1.0 - smoothstep( 0.5, 0.95, spOut ) );
      spLit = mix( ${f(BOARD_LOOK.flecks.light[1])}, ${f(BOARD_LOOK.flecks.light[0])}, smoothstep( -0.8, 0.5, spOff.y ) );
      fpCover = 1.0 - ( 1.0 - min( 1.0, fpCover ) ) * ( 1.0 - spFleck );
    }
  }
  fpCover *= clamp( vFpFoot, 0.0, 1.0 ) * vFpNext.y;
} else if ( vSpForm.x > 0.5 ) {
  // It lies: whole and soft at first, then holes open and grow until only the threads between them are left, a net.
  // Its edge wanders, so that no round one shows.
  float spEdge = 1.0 - spOut + 0.9 * ( spThread( 1.7 * vFpIn + 60.0 * vSpForm.w ) - 0.75 );
  fpCover = mix( smoothstep( 0.0, 0.4, spEdge ) * ( 1.0 - smoothstep( 0.8, 1.0, spOut ) ) * vFpNext.y, fpCover, vSpDrops.x );
  if ( vSpForm.x < 0.9 ) { fpA.rgb = vec3( 1.0 ); fpCover = smoothstep( 0.0, 0.5, spEdge ) * ( 1.0 - smoothstep( 0.8, 1.0, spOut ) ) * vFpNext.y; }
  vec2 spAt = vFpIn * vSpForm.z * ( vSpForm.x < 0.9 ? ${f(+(1 / BOARD_LOOK.film.mesh).toFixed(3))} : ${f(+(1 / BOARD_LOOK.mesh).toFixed(3))} ) + 40.0 * vSpForm.w;
  float spNet = 0.62 * spThread( spAt ) + 0.38 * spThread( 2.3 * spAt + 11.0 ), spEaten = vSpForm.y + ${f(lies.rim)} * spOut;
  fpCover *= smoothstep( spEaten - ${f(BOARD_LOOK.eats)}, spEaten + ${f(BOARD_LOOK.eats)}, spNet );
}
if ( fpCover < 0.006 ) discard;
${set}
diffuseColor.rgb *= mix( 1.0, spLit, spFleck );`);
};
/** The net's threads: 1 on one, 0 in the middle of a hole. */
const pixelPars = /* glsl */ `
flat varying vec4 vSpForm; // 0 a strand of the sheet, 0.8 a film that lies, 1 it lies, 2 it is soft; how far eaten away, or how much it covers; its radius, m; its own number
flat varying vec3 vSpDrops; // how far it has opened into drops, under 0 its flecks (lying: how torn its form is); how many side by side; how wide a pixel is there, m
float spThread( vec2 at ) {
  vec2 on = floor( at ), in_ = fract( at );
  in_ = in_ * in_ * ( 3.0 - 2.0 * in_ );
  vec4 a = vec4( fpDice( 17.0 * on, 0.31 ).x, fpDice( 17.0 * ( on + vec2( 1.0, 0.0 ) ), 0.31 ).x, fpDice( 17.0 * ( on + vec2( 0.0, 1.0 ) ), 0.31 ).x, fpDice( 17.0 * ( on + 1.0 ), 0.31 ).x );
  return 1.0 - 2.0 * abs( mix( mix( a.x, a.y, in_.x ), mix( a.z, a.w, in_.x ), in_.y ) - 0.5 );
}`;
const BATCH = 64;

const pars = (info: PiecesInfo) => /* glsl */ `
uniform highp sampler2D splashPlace, splashMove, splashIs;
uniform vec4 fpScreen;
uniform float splashLag;
uniform vec3 splashPace;
uniform vec3 waterSunDirection;
${waterHeightPars}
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
flat varying vec4 vSpForm;
flat varying vec3 vSpDrops;
${pieceMeans(info)}
vec3 fpCells( float kind ) { return kind < 0.5 ? ${pieceCells(info, PIECE_KIND.clump)} : kind < 1.5 ? ${pieceCells(info, PIECE_KIND.crumb)} : ${pieceCells(info, PIECE_KIND.strand)}; }
`;

const project = (info: PiecesInfo) => /* glsl */ `
int fpPiece = gl_InstanceID * ${BATCH} + gl_VertexID / 4;
ivec2 fpAt = ivec2( fpPiece % textureSize( splashIs, 0 ).x, fpPiece / textureSize( splashIs, 0 ).x );
vec4 spIs = fpAt.y < textureSize( splashIs, 0 ).y ? texelFetch( splashIs, fpAt, 0 ) : vec4( 0.0 );
vec4 mvPosition = vec4( 0.0, 0.0, 0.0, 1.0 );
gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
if ( spIs.x > 0.5 ) {
  vec4 place = texelFetch( splashPlace, fpAt, 0 );
  vec4 move = texelFetch( splashMove, fpAt, 0 );
  // The picture stands a little before or after the last step.
  float age = place.w + splashLag;
  bool lies = spIs.x > 2.5 && spIs.x < 3.5, mist = spIs.x > 3.5;
  vec3 at = place.xyz + move.xyz * splashLag;
  float sea = waterHeightAt( at.xz );
  if ( lies ) at.y = sea + place.y + ${f(BOARD_LOOK.lies.up)};
  mvPosition = viewMatrix * vec4( at, 1.0 );
  float away = - mvPosition.z;
  vec4 clip = projectionMatrix * mvPosition;
  bool seen = age >= 0.0 && away > ${f(PIECES_LOOK.near[0])} && all( lessThan( abs( clip.xy ), clip.ww + 0.8 * ( 1.0 + vec2( projectionMatrix[ 0 ][ 0 ], projectionMatrix[ 1 ][ 1 ] ) ) ) );
  if ( seen ) {
    float own = spIs.w, second = fract( own * 47.0 ), third = fract( own * 131.0 );
    float whole = smoothstep( ${f(PIECES_LOOK.near[0])}, ${f(PIECES_LOOK.near[1])}, away );
    vec2 corner = vec2( gl_VertexID % 4 == 0 || gl_VertexID % 4 == 3 ? -1.0 : 1.0, gl_VertexID % 4 < 2 ? -1.0 : 1.0 );
    vFpIn = corner;
    float flip = fract( own * 23.0 ) < 0.5 ? -1.0 : 1.0;
    float radius, times = 1.0, ragged, kind, relief = 0.0, out_ = 1.0;
    // The piece's own right, up and toward the eye, in the eye's space.
    vec3 right, up, face;
    vec2 light;
    vFpThrough = 0.0;
    vSpForm = vec4( 0.0, 0.0, 1.0, own );
    vSpDrops = vec3( 0.0, 1.0, 2.0 * away / ( projectionMatrix[ 1 ][ 1 ] * fpScreen.w ) );
    float covers = 1.0;
    if ( lies ) {
      vec2 e = vec2( 0.3, 0.0 );
      vec3 normal_ = normalize( vec3( waterHeightAt( at.xz - e ) - waterHeightAt( at.xz + e ), 0.6, waterHeightAt( at.xz - e.yx ) - waterHeightAt( at.xz + e.yx ) ) - 0.6 * vec3( move.y, 0.0, spIs.y ) );
      // Seen from under the water it is not there.
      seen = dot( normal_, cameraPosition - at ) > 0.0;
      float turn = 6.2831853 * fract( own * 57.0 );
      vec3 along_ = normalize( vec3( cos( turn ), 0.0, sin( turn ) ) );
      along_ = normalize( along_ - normal_ * dot( along_, normal_ ) );
      right = ( viewMatrix * vec4( along_, 0.0 ) ).xyz;
      up = ( viewMatrix * vec4( cross( normal_, along_ ), 0.0 ) ).xyz;
      face = ( viewMatrix * vec4( normal_, 0.0 ) ).xyz;
      radius = move.w * ( 1.0 + ${f(BOARD_LOOK.lies.grows)} * ( 1.0 - exp( - age / ${f(BOARD_LOOK.lies.within)} ) ) ) * mix( 0.75, 1.0, smoothstep( 0.0, 0.1, age ) ) * whole;
      kind = third < 0.35 ? ${f(PIECE_KIND.strand)} : ${f(PIECE_KIND.clump)};
      if ( third < 0.35 ) out_ = 1.25;
      ragged = 2.0 * smoothstep( 0.0, ${f(BOARD_LOOK.lies.eaten[2])}, age );
      vFpFoot = 1.0;
      float old = smoothstep( 0.0, ${f(BOARD_LOOK.lies.eaten[2])}, age ), ends = smoothstep( ${f(1 - BOARD_LOOK.lies.gone)}, 1.0, age / max( 0.1, spIs.z ) );
      float tears = mix( ${f(BOARD_LOOK.lies.starts)}, 1.0, smoothstep( ${f(BOARD_LOOK.lies.tears[0])}, ${f(BOARD_LOOK.lies.tears[1])}, age ) );
      vSpForm.x = 1.0;
      vSpForm.y = mix( mix( ${f(BOARD_LOOK.lies.eaten[0])}, ${f(BOARD_LOOK.lies.eaten[1])}, old ) + ${f(BOARD_LOOK.lies.own)} * ( second - 0.5 ), 1.1, ends ) - 0.55 * ( 1.0 - tears );
      vSpDrops.x = tears;
      covers = mix( ${f(BOARD_LOOK.lies.cover[0])}, ${f(BOARD_LOOK.lies.cover[1])}, old ) * ( 1.0 - ends * ends );
      if ( spIs.x < 3.1 ) {
        float gone_ = age / max( 0.1, spIs.z );
        old = smoothstep( ${f(BOARD_LOOK.film.tears[0])}, ${f(BOARD_LOOK.film.tears[1])}, gone_ );
        ends = smoothstep( ${f(BOARD_LOOK.film.gone)}, 1.0, gone_ );
        radius = move.w * ( 1.0 + ${f(BOARD_LOOK.film.grows)} * gone_ ) * whole;
        out_ = 1.0;
        vSpForm.xy = vec2( 0.8, mix( mix( ${f(BOARD_LOOK.film.eaten[0])}, ${f(BOARD_LOOK.film.eaten[1])}, old ) + ${f(BOARD_LOOK.lies.own)} * ( second - 0.5 ), 1.1, ends ) );
        covers = mix( ${f(BOARD_LOOK.film.cover[0])}, ${f(BOARD_LOOK.film.cover[1])}, old ) * ( 1.0 - ends * ends );
      }
      light = vec2( ${f(BOARD_LOOK.lies.light)} ) * vec2( clamp( dot( normal_, waterSunDirection ) / max( 0.2, waterSunDirection.y ), 0.35, 1.25 ), 0.8 + 0.2 * normal_.y );
    } else {
      // The fastest open first: its own number carries its speed (splashBirths).
      float opens = mix( ${f(BOARD_LOOK.drops.from[0])}, ${f(BOARD_LOOK.drops.from[1])}, smoothstep( 0.1, 1.0, second ) );
      float open_ = mist ? 0.0 : smoothstep( opens, opens + mix( ${f(BOARD_LOOK.drops.over[0])}, ${f(BOARD_LOOK.drops.over[1])}, second ), age );
      float lived = age / max( 0.05, spIs.y ), gone = 1.0 - smoothstep( 0.86, 1.0, lived );
      float rope = smoothstep( 0.28, 0.72, ( spIs.x - floor( spIs.x + 0.01 ) ) / 0.45 );
      vec2 way = ( viewMatrix * vec4( move.xyz - splashPace * ( 1.0 - open_ ), 0.0 ) ).xy;
      float goes = length( way );
      vec2 along = goes > 0.05 ? way / goes : vec2( 1.0, 0.0 );
      kind = ${f(PIECE_KIND.strand)};
      ragged = 0.0;
      if ( mist ) {
        radius = whole * ( ${f(BOARD_LOOK.mist.from)} + ${f(BOARD_LOOK.mist.opens)} * age ) * ( 0.7 + 0.6 * second );
        vSpForm.xy = vec2( 2.0, ${f(BOARD_LOOK.mist.cover)} * smoothstep( ${f(BOARD_LOOK.mist.shows[0])}, ${f(BOARD_LOOK.mist.shows[1])}, age ) * ( 1.0 - smoothstep( 0.5, 1.0, lived ) ) );
      } else if ( third < ${f(BOARD_LOOK.core.strands)} && open_ < 0.02 ) {
        radius = min( 0.05, 1.2 * move.w ) * whole;
        out_ = 1.5;
      } else {
        float begins = ${f(BOARD_LOOK.core.drawn)} * move.w;
        radius = mix( begins, min( ${f(BOARD_LOOK.drops.most)}, mix( ${f(BOARD_LOOK.drops.starts[0])}, ${f(BOARD_LOOK.drops.starts[1])}, second ) * move.w + mix( ${f(BOARD_LOOK.drops.opens[0])}, ${f(BOARD_LOOK.drops.opens[1])}, second ) * max( 0.0, age - opens ) ), open_ ) * whole * mix( 0.7, 1.0, smoothstep( 0.0, 0.04, age ) );
        out_ = sqrt( mix( ${f(BOARD_LOOK.core.long)}, 1.0, open_ ) );
        vSpForm.xy = vec2( 2.0, mix( ${f(BOARD_LOOK.core.between)}, ${f(BOARD_LOOK.core.cover)}, rope ) * mix( 1.0, ${f(BOARD_LOOK.drops.haze)}, open_ ) * gone );
        vSpDrops.x = open_ * gone;
        // Its flecks, only where a rope is lit and while it has not opened.
        if ( third < ${f(BOARD_LOOK.flecks.share)} ) vSpDrops.x = open_ > 0.0 ? vSpDrops.x : - smoothstep( ${f(BOARD_LOOK.flecks.rope)}, 0.8, rope ) * smoothstep( 0.02, 0.08, age );
        vSpDrops.y = floor( mix( ${f(BOARD_LOOK.drops.times[0])}, ${f(BOARD_LOOK.drops.times[1])} + 0.99, fract( own * 29.0 ) ) );
      }
      right = vec3( along, 0.0 );
      // Its own up is up in the picture, where the light comes from.
      up = vec3( - along.y, along.x, 0.0 ) * ( along.x < 0.0 ? -1.0 : 1.0 );
      face = vec3( 0.0, 0.0, 1.0 );
      relief = 0.0;
      // Falling back it goes into the water without a straight cut; at the edge it starts at the water.
      vFpFoot = mix( 1.0, ( at.y - sea ) / 0.03, mist ? 1.0 : smoothstep( 0.06, 0.2, age ) * step( move.y, 0.0 ) );
      if ( mist ) covers = smoothstep( 0.0, 0.25, at.y - sea );
      float stands = mix( ${f(BOARD_LOOK.shade.foot)}, 1.0, smoothstep( 0.0, ${f(BOARD_LOOK.shade.until)}, age ) ) * ( 1.0 - ${f(BOARD_LOOK.shade.ropes)} * ( 1.0 - rope ) * ( 1.0 - 0.6 * open_ ) );
      light = vec2( stands * stands, stands );
      float ahead = dot( normalize( at - cameraPosition ), waterSunDirection );
      float glow = max( 0.0, ${f(+(1 - PIECES_LOOK.through.ahead ** 2).toFixed(4))} / pow( ${f(+(1 + PIECES_LOOK.through.ahead ** 2).toFixed(4))} - ${f(2 * PIECES_LOOK.through.ahead)} * ahead, 1.5 ) - 1.0 );
      vFpThrough = ${f(PIECES_LOOK.through.most)} * mix( ${f(BOARD_LOOK.glows[0])}, ${f(BOARD_LOOK.glows[1])}, open_ ) * glow / ( 1.0 + glow );
    }
    if ( seen && radius > 0.0 ) {
      vec3 cells = fpCells( kind );
      ragged = clamp( ragged + 0.4 * ( fract( own * 37.0 ) - 0.5 ), 0.0, cells.z - 1.0 );
      float row = min( floor( ragged ), max( 0.0, cells.z - 2.0 ) );
      float cell = cells.x + min( cells.y - 1.0, floor( fract( own * 7.0 ) * cells.y ) ) + ${f(info.cells[0])} * row;
      vFpNext = vec3( cells.z < 1.5 ? 0.0 : smoothstep( 0.2, 0.8, ragged - row ), covers, times > 1.0 ? times + 0.98 * own : 1.0 );
      float pixels = radius * projectionMatrix[ 1 ][ 1 ] / away * 0.5 * fpScreen.w;
      float level = clamp( log2( ${f(info.pixels / 2)} / max( pixels / times, 0.5 ) ) + ${f(BOARD_LOOK.soft)} * smoothstep( 5.0, 18.0, pixels / times ), 0.0, 4.0 );
      vSpForm.z = radius;
      vFpCell = vec4( ( vec2( mod( cell, ${f(info.cells[0])} ), floor( cell / ${f(info.cells[0])} ) ) + 0.5 ) / vec2( ${f(info.cells[0])}, ${f(info.cells[1])} ), level, relief );
      vFpIn.x *= flip;
      mat3 lying = mat3( flip * right, up, face );
      vec3 sun = ( viewMatrix * vec4( waterSunDirection, 0.0 ) ).xyz * lying;
      vec3 sky = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz * lying;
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
      // What is soft has no light of its own: the mean everywhere.
      if ( vSpForm.x > 1.5 || spIs.x > 2.9 && spIs.x < 3.1 ) { vFpSunA = vFpSkyA = vec3( 1.0, 0.0, 0.0 ); vFpSunB = vFpSkyB = vec3( 0.0 ); }
      mvPosition.xyz += radius * ( corner.x * out_ * right + corner.y / out_ * up );
      // Flat on the water, a little nearer to the eye than it, on the same line of sight: the two are never at odds.
      if ( lies ) mvPosition.xyz *= 1.0 - min( 0.2, ( ${f(BOARD_LOOK.lies.near)} + min( ${f(BOARD_LOOK.lies.wall)}, 0.3 * abs( place.y ) ) + 0.004 * away ) / max( 0.1, away ) );
      vFpLight = vec3( light, mvPosition.z );
      vFpDepth = vec2( projectionMatrix[ 2 ][ 2 ], projectionMatrix[ 3 ][ 2 ] );
      gl_Position = projectionMatrix * mvPosition;
    }
  }
}
`;

export class BoardPieces {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  private readonly inputs = { splashLag: { value: 0 }, splashPace: { value: [0, 0, 0] } };

  /** `water`: the water's own uniforms; `sky`: its material, whose sky lights the foam. */
  constructor(private readonly asset: PiecesAsset, water: Record<string, { value: unknown }>, private readonly board: FoamBoard, private readonly sky?: FoamSky) {
    const { info } = asset;
    const geometry = new InstancedBufferGeometry();
    geometry.setIndex(new Uint16BufferAttribute(Array.from({ length: BATCH }, (_, n) => [0, 1, 2, 0, 2, 3].map((k) => 4 * n + k)).flat(), 1));
    geometry.instanceCount = 0;
    const screen = new Vector4(0, 0, 1280, 720);
    const material = new MeshStandardMaterial({
      color: '#ffffff', roughness: 1, metalness: 0, transparent: true, depthWrite: false, side: DoubleSide,
      blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, water, board.uniforms, this.inputs, { fpSheetA: { value: asset.a }, fpSheetB: { value: asset.b }, fpScreen: { value: screen } });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${pars(info)}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3( 0.0 );')
        .replace('#include <project_vertex>', project(info));
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${pieceFragmentPars}\n${pixelPars}`)
        .replace('#include <color_fragment>', color(info))
        .replace(/#include <lights_(physical_fragment|fragment_begin|fragment_maps|fragment_end)>/g, '')
        .replace('#include <opaque_fragment>', pieceLight(ALONE));
      const haze = hazeLandRoute('front', 'rich');
      if (haze) {
        Object.assign(shader.uniforms, horizonHazeUniforms);
        withHazeLand(shader, { route: haze, pixelToward: VIEW_TOWARD });
      }
    };
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-board-splash${hazeLandKey(hazeLandRoute('front', 'rich'))}`;
    onHazeLandChange(() => { material.needsUpdate = true; });
    this.mesh = new Mesh(geometry, material);
    this.mesh.onBeforeRender = (renderer: WebGLRenderer) => { renderer.getCurrentViewport(screen); };
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 0.5;
    this.mesh.name = 'board-splash';
    this.mesh.visible = false;
  }

  /**
   * Draw the pieces as the last step left them, `lag` s after it (under 0: before it), where the drawn board is; `pace` its velocity, m/s.
   * Once a picture; `shown` false: nothing.
   */
  follow(lag: number, pace: { x: number; y: number; z: number }, shown = true): void {
    const { mesh, board, sky } = this;
    mesh.visible = shown && !board.idle;
    mesh.geometry.instanceCount = mesh.visible ? Math.ceil(board.places.used / BATCH) : 0;
    if (!mesh.visible) return;
    this.inputs.splashLag.value = Math.max(-0.1, Math.min(0.1, lag));
    this.inputs.splashPace.value = [pace.x, pace.y, pace.z];
    if (!sky) return;
    const { material } = mesh;
    material.envMap = sky.envMap;
    material.envMapIntensity = sky.envMapIntensity;
    material.envMapRotation.copy(sky.envMapRotation);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    void this.asset;
  }
}
