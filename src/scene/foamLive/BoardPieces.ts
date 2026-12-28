import { CustomBlending, DoubleSide, InstancedBufferGeometry, Mesh, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, SrcAlphaFactor, Uint16BufferAttribute, Vector4, ZeroFactor, type WebGLRenderer } from 'three';
import { waterHeightPars } from '../WaterSurface';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, VIEW_TOWARD, withHazeLand } from '../water/hazeLand';
import { horizonHazeUniforms } from '../water/horizonHaze';
import { keepCompiledUniforms } from '../water/keptUniforms';
import { steepLook, steepProgramKey } from '../water/steepGlsl';
import { SPLASH, SPLASH_DENSE, SPLASH_FAN, SPLASH_FILM, SPLASH_LIES } from '../../wave/boardSplash';
import type { FoamBoard } from './foamBoard';
import { type FoamSky, pieceFragmentPars, pieceCells, pieceColor, pieceLight, pieceMeans, PIECES_LOOK } from './FoamPieces';
import { PIECE_KIND, type PiecesAsset, type PiecesInfo } from './piecesAsset';
import { besideSnapFoam } from './SnapFoamPieces';
import { withSteepHeights } from './steepHeights';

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
   * The wall's body (clip 56: closed white water with its foot on the wave, 0.6 s long): soft puffs, so many times a piece's radius at first (`drawn`) and as long to wide as
   * `long`, that cover so much in their middle, less between the ropes (`cover`, `between`); from the second to the third of `single`, s, that goes down to its first share, for further out only many behind each other close the wall, and one by itself is a haze and no ball of cotton. With age each reaches so much further along its own throw, a share of its speed's
   * way (`reach`), and `widens` by so much a second, m, up to `most`, for a sheet takes in air; the fastest, at the rim, are smaller, down to `rim`. Streaks so long and wide,
   * m, thin its edge (`comb`, `streaks`) over so much of its cover (`cut`), and are lighter and darker by so much (`tone`). As they grow fewer are needed: of all pieces
   * `share` carry the body from the ages of `few` on, s.
   *
   * A piece is closed until the first of `closed`, s, at the rim, and the second in the lower two thirds (`whole`: from which to which it goes over, 0 the fastest, 1 the
   * slowest); where few kilos stand on a square metre only `spray` of that. Then it goes over into a veil, `veil` of its cover, within `veils` s (rim, foot), and into its own
   * drops: `grain` says how many stand across it, from which share of its closed time on, least and most, and how long after it, s. Its middle tears between the ages of `tears`, in a dense wall the first two, in thin spray the last two. In a dense wall its outline comes to wander by the first of `bulges`, a share of its radius, between the ages of the other two, for an even oval by itself is a ball of cotton.
   * `alone`: where few pieces stand beside each other, at the rim and in spray, one widens by this share of the rest, reaches so many times as far, covers so many times as much and is torn
   * so much from the start; else it reads as a ball of cotton. The rim is the fastest up to the fifth, in a dense wall up to the last. So thin spray is its drops, with a faint haze between them.
   */
  body: { drawn: 1.6, long: 2, cover: 0.85, between: 0.72, single: [0.75, 0.02, 0.12] as const, reach: 0.028, widens: 0.45, most: 0.3, rim: 0.8, share: 0.45, few: [0.02, 0.12] as const, closed: [0.04, 0.72] as const, whole: [0.06, 0.34] as const, veils: [0.1, 0.32] as const, veil: 0.55, tears: [0.03, 0.5, 0.35, 0.9] as const, streaks: 0.95, comb: [0.25, 0.03] as const, bulges: [0.6, 0.05, 0.2] as const, cut: 0.85, tone: 0.28, spray: 0.2, grain: [22, 0.1, 0.75, 0.1] as const, alone: [1, 2, 0.18, 1, 0.35, 0.5] as const },
  /**
   * What a turning board throws (`SPLASH.fan`), after the owner's clip 11: one white sheet, closed at its foot, drawn out into long threads at its rim. So `share` of its pieces carry the body, closed until the
   * times `closed`, s (rim, foot), a veil of `veil` of their cover after it; each reaches so far along its throw (`reach`, for `grows` s), up to `most`, m, but never back behind the place it left; it tears between the ages `tears`, its threads are `comb` long and wide, m,
   * and its drops open only at the times `from`. What stands alone counts so much less so (`alone`), and where its kilos hide less its body stays `spray` of the time.
   * At the rim they are narrower, down to `threads`; everywhere, once they fly, no wider than their length over `slim`, or slow ones that stand by themselves are balls of cotton. So long a piece would be cut straight where it goes into a slope: each corner of it that falls goes out within `foot`, m, over the water under it; what rises out of the water is cut by the water itself, so that nothing parts the two.
   * What has just left the wave is the wave's own water still (`glass`): closed, `cover`, and of the `colour` a wall has with the light behind it, against white, with lighter streaks along it; it has `light` of the light and `glows` of the glow that white drops have, and its lower end goes over into the wave between `ends` of its length, or it hangs down the face like a shard of ice; it turns white as it tears, from so high over the water on to so high (`high`, m) and from so old to so old (`lasts`, s).
   * Its threads are cut crisp, not faded: what lies under the first of `eaten` is gone, under the second where it is torn, the third more at its rim; the cut is `crisp` wide, and by so much wider where a pixel is as wide as a thread.
   * Where it meets the surfer, nearer to the line from foot to head than the second of `body`, m, and wholly from the first, it breaks into single drops: as a sheet it lay over arms and legs like milk.
   * Drops and thin sheets hand the sun on ahead and let the sky through from all sides: they have no shaded foot like a pile of foam, but `light` of the sun and of the sky, and `glows` of the glow against the sun (closed, open), a little toward the sky's blue (`white`), lighter and darker from rope to rope (`ropes`).
   * With the shade of the pile and a fifth of the glow it was darker than the clouds behind it, and beige. Between its threads it is darker by up to `tone`, or it burns out to flat paper. Of the drops those over the first of `glint` flash, brighter by the second.
   */
  fan: { share: 0.7, closed: [0.3, 1.1] as const, veil: 0.45, reach: 0.075, grows: 0.4, most: 0.9, tears: [0.1, 0.9] as const, comb: [0.55, 0.022] as const, eaten: [0.34, 0.8, 0.3] as const, crisp: [0.07, 0.6] as const, from: [0.12, 0.6] as const, alone: 0.35, spray: 0.7, threads: 0.45, slim: 2.6, foot: 0.05, glass: { high: [0.12, 0.5] as const, lasts: [0.2, 0.5] as const, colour: [0.03, 0.36, 0.32] as const, light: 0.3, glows: 0.05, streaks: 0.4, cover: 0.85, ends: [-1, -0.2] as const },
    body: [0.4, 0.7] as const, light: [0.8, 1.55] as const, glows: [0.45, 0.8] as const, white: [0.92, 1, 1.06] as const, ropes: [0.8, 1.06] as const, tone: 0.5, glint: [0.75, 1.5] as const },
  /**
   * Drops at the rim: of the pieces so many (in thin spray that shows its kilos all that carry no body, and sooner by the share `film`: `SPLASH_FILM`) open into a handful, the fastest at the first time after it left, s, the slowest at the last; it takes so long,
   * the handful's radius is so many times the piece's at first and opens by so much a second, m (each for the fastest and the slowest), up to the last. Drops are between
   * these wide, m, most of them small; so many stand side by side in the handful, least and most, and so many of them are missing (`misses`), from this share of its area on (`whole`) more and more, all at its edge, or it hangs there as a dotted ball; its outline wanders by `bulges` of its radius, and it is up to `long` times as long to wide along its way. One narrower in the picture
   * than so many pixels keeps that width and covers less by its share, so that thousands far away are a haze and not white dots. Each has a room at least `room` wide to itself, in pixels and in metres, else they stand in rows. None is wider in the picture than it would be with the last of these over a metre away: close to the lens they are small and soft, not snowflakes. A drop can only stand anywhere in what it leaves free of its room, and in a small handful it fills it: so what stands `alone` (where the throw is thin, and in a strong one the older the sooner and the faster, its outermost, the sooner: between the ages `thins`, s) has rooms wider by the first, or its drops stand in rows and columns; so many are missing (the second) the rest are of less equal brightness, from the third up; one that stands for a few is less bright for it, by the fourth, so that the small ones are dim; and they are drawn out along their way, up to so much longer (the fifth), as what flies past the eye is.
   */
  drops: { share: 0.15, film: 0.75, from: [0.05, 0.75] as const, over: [0.07, 0.2] as const, starts: [2.4, 1.75] as const, opens: [0.45, 0.24] as const, most: 0.2, wide: [0.006, 0.022] as const, times: [15, 22] as const, whole: 0.35, misses: 0.2, bulges: 0.5, long: [1, 2] as const, pixels: [2.3, 2.4] as const, room: [3.4, 0.02] as const, near: 0.0045, alone: [0.5, 0.2, 0.35, 0.4, 1.2] as const, thins: [0.35, 0.95] as const },
  /** The haze over a hard turn: its radius at first and so much more a second, m; how much it covers in its middle; it shows between these ages, s. */
  mist: { from: 0.16, opens: 0.3, cover: 0.14, shows: [0.05, 0.35] as const },
  /** The wall is darkest and bluest at its foot and never pure white: so much light at the foot and at the rim, going over as far down as `until`; and between the ropes it is darker by up to the last. */
  shade: { foot: 0.64, rim: 0.95, until: 0.75, ropes: 0.32 },
  /**
   * What lies: from the first so far eaten away, to the second within the third, s (0 whole, 1 nothing left), each piece a little sooner or later, and toward its rim by the fourth more.
   * It is drawn so many times its radius (`drawn`), for its edge is torn away. Thin foam, where little came down or between the ages of `thins`, is so many times as long to wide (`drawnOut`), covers
   * only so much (`pale`) and has a soft edge; where little came down its pieces are smaller, down to the share `small`. Each lies up to `wanders` radians off the wave's way,
   * so any way: all alike, and as long as they were (1.6), the low camera pressed them into the teeth of a saw.
   * They are laid by the kilos on level water: on a wall, whose own surface is longer, they are larger by its slope (`steep`: with 0.5 they cover as much of it), or they hang there one by one. It grows by a share within so many s; over the last share of its life the rest of it goes.
   * So whole it covers the water at first and when it is old.
   */
  lies: { eaten: [0.28, 0.66, 2] as const, own: 0.2, rim: 0.7, drawn: 1.4, thins: [0.8, 3] as const, wanders: 3.14, drawnOut: 1.2, pale: 0.45, small: 0.45, steep: 0.5, grows: 0.9, within: 1.6, gone: 0.5, cover: [0.95, 0.7] as const, light: 0.86, up: 0.012, near: 0.05, wall: 0.07 },
  /** How soft the cut of what is eaten is, and how wide the lace's own meshes are, m. */
  eats: 0.25,
  mesh: 0.045,
  /** Of a piece's own light and dark in the sheet so much shows: it is flat foam, and with more it read as torn paper on a wall seen face on. The sheet is read so many levels coarser: its forms are cut hard. */
  own: 0.35,
  soft: 0.8,
  /** Against the sun it glows: this share of the big foam's glow in the dense wall, and where it has opened. */
  glows: [0.2, 0.6] as const,
} as const;

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
/** The big foam's own pixel program, but for a piece by itself: its own light and dark, no depth of its own, and what it is here. */
const ALONE = { ...PIECES_LOOK, own: BOARD_LOOK.own, rim: [0.06, 0.85] as const };
const color = (info: PiecesInfo) => {
  const whole = pieceColor(info, ALONE).replace('if ( fpCover < 0.05 ) discard;', ''), depth = /^float fpZ = .*\n^gl_FragDepth = .*\n/m, { lies, drops } = BOARD_LOOK;
  if (!depth.test(whole)) throw new Error('The foam pieces changed: their depth is not where the board\'s splash takes it out');
  // What is soft (a puff of the body, a handful of drops, mist) has nothing of the sheet and one light all over, and lies in many layers: it ends here, well before the
  // end of the whole program. The haze over the land it leaves out: that begins 25 m from the eye.
  const soft = `float spOut = dot( vFpIn, vFpIn );
if ( vSpForm.x > 1.5 ) {
  if ( spOut >= 1.0 ) discard;
  vec4 fpA = vec4( 1.0 ), fpB = vec4( 0.0 );
  vec3 outgoingLight;
  float spTorn = max( 0.0, vSpForm.x - 2.0 ) / 0.9, spTone = 1.0, spGrain = 0.5;
  // The outline of a puff that has flown for a while bulges and gapes, each its own way: an even oval by itself is a ball of cotton.
  vec2 spWanders = vFpIn + vSpWanders.x * sin( 3.0 * vFpIn.yx + vec2( 50.0, 77.0 ) * vSpForm.w );
  float spSoft = 1.0 - min( 1.0, max( spOut, dot( spWanders, spWanders ) ) );
  spSoft *= spSoft;
  float fpCover = vSpForm.y * spSoft;
  if ( vSpDrops.y < 0.0 ) {
    // The body is combed along its throw: streaks of their own length and width in metres eat into each puff from its rim, so its outline is torn and not round.
    vec2 spAt = vFpIn * vSpForm.z * vec2( - vSpDrops.y, - 1.0 / vSpDrops.y );
    vec2 spCombed = mix( vec2( ${f(BOARD_LOOK.body.comb[0])}, ${f(BOARD_LOOK.body.comb[1])} ), vec2( ${f(BOARD_LOOK.fan.comb[0])}, ${f(BOARD_LOOK.fan.comb[1])} ), vSpWanders.z );
    float spComb = 0.6 * spThread( spAt / spCombed + 40.0 * vSpForm.w ) + 0.4 * spThread( spAt / ( spCombed / vec2( 3.0, 2.6 ) ) + 90.0 * vSpForm.w );
    if ( vSpWanders.z > 0.5 ) {
      float spEaten = mix( ${f(BOARD_LOOK.fan.eaten[0])}, ${f(BOARD_LOOK.fan.eaten[1])}, spTorn ) + ${f(BOARD_LOOK.fan.eaten[2])} * ( 1.0 - spSoft ), spCrisp = ${f(BOARD_LOOK.fan.crisp[0])} + ${f(BOARD_LOOK.fan.crisp[1])} * min( 1.0, 0.5 * vSpDrops.z / ${f(BOARD_LOOK.fan.comb[1])} );
      spEaten = mix( spEaten, 0.55 * ( 1.0 - spSoft ) - 0.1, vSpGlass.x );
      fpCover = mix( vSpForm.y, ${f(BOARD_LOOK.fan.glass.cover)} * step( 0.01, vSpForm.y ) * smoothstep( ${f(BOARD_LOOK.fan.glass.ends[0])}, ${f(BOARD_LOOK.fan.glass.ends[1])}, vSpGlass.y ), vSpGlass.x ) * smoothstep( spEaten - spCrisp, spEaten + spCrisp, spComb ) * smoothstep( 0.0, 0.12, spSoft );
    } else fpCover = vSpForm.y * smoothstep( 0.0, ${f(BOARD_LOOK.body.cut)}, spSoft * ( 1.0 - ${f(BOARD_LOOK.body.streaks)} * ( 1.0 - spComb ) * mix( 1.0 - spSoft, 1.0, spTorn ) ) - 0.3 * spTorn );
    spGrain = spComb;
    spTone = 1.0 - mix( ${f(BOARD_LOOK.body.tone)}, ${f(BOARD_LOOK.fan.tone)}, vSpWanders.z ) * ( 1.0 - spComb );
  }
  if ( vSpDrops.x > 0.0 ) {
    // A puff of the body is longer than wide, and its drops stand as close along it as across.
    float spRoom = 2.0 * vSpForm.z / ( vSpDrops.y < 0.0 ? ${f(BOARD_LOOK.body.grain[0])} : floor( vSpDrops.y ) ), spLong = vSpDrops.y < 0.0 ? - vSpDrops.y : 1.0 + fract( vSpDrops.y ), spDrop = 0.0;
    // Each drop has a room to stand in anywhere. Far away, and in a small puff, the rooms were hardly wider than a drop is drawn, and the drops stood in rows: there one stands for a few, and is as large as they together, but hardly wider for it than the least a drop is drawn. And each piece's rooms lie their own way.
    float spFew = exp2( 0.5 * ceil( 2.0 * max( 0.0, log2( max( ${f(drops.room[0])} * vSpDrops.z, ${f(drops.room[1])} * vSpDrops.w ) / spRoom ) ) ) ), spTurn = 6.2831853 * fract( 91.0 * vSpForm.w );
    vec2 spWay = vec2( cos( spTurn ), sin( spTurn ) );
    // What stands by itself has wider rooms, or its drops stand on a grid.
    float spAlone = vSpWanders.y;
    spRoom *= spFew * ( 1.0 + ${f(drops.alone[0])} * spAlone );
    vec2 spAt = vFpIn * vSpForm.z * vec2( spLong, 1.0 / spLong ) / spRoom;
    spAt = vec2( spWay.x * spAt.x - spWay.y * spAt.y, spWay.y * spAt.x + spWay.x * spAt.y ) + 64.0;
    // Row by row the rooms are shifted, like bricks, each by its own share: no columns.
    spAt.x += fract( 0.754877 * floor( spAt.y ) );
    vec4 spDie = fpDice( 17.0 * floor( spAt ), vSpForm.w );
    // What stands by itself is no ball: its edge bulges and gapes, each its own way.
    vec2 spBulges = vFpIn + ${f(drops.bulges)} * sin( 4.0 * vFpIn.yx + vec2( 40.0, 68.0 ) * vSpForm.w );
    float spThins = min( 1.0, max( spOut, dot( spBulges, spBulges ) ) );
    if ( spDie.w > max( mix( ${f(drops.misses)}, ${f(drops.alone[1])}, spAlone ), ( spThins - ${f(drops.whole)} ) / ${f(+(1 - drops.whole).toFixed(2))} ) ) {
      float spWide_ = vSpDrops.w * mix( ${f(drops.wide[0])}, ${f(drops.wide[1])}, spDie.x * spDie.x * spDie.x ), spNear = min( 1.0, ${f(drops.near)} * - vFpLight.z / spWide_ ), spWide = spWide_ * spNear, spDrawn = min( spRoom, max( min( spFew * spWide, max( spWide, ${f(drops.pixels[1])} * vSpDrops.z ) ), ${f(drops.pixels[0])} * vSpDrops.z ) );
      float spStreak = 1.0 + ${f(drops.alone[4])} * spAlone * fract( 53.0 * spDie.y );
      vec2 spOff = fract( spAt ) - 0.5 - ( spDie.yz - 0.5 ) * max( 0.0, 1.0 - spStreak * spDrawn / spRoom );
      spOff = vec2( spWay.x * spOff.x + spWay.y * spOff.y, spWay.x * spOff.y - spWay.y * spOff.x ) * vec2( 1.0 / spStreak, sqrt( spStreak ) );
      float spFar = length( spOff ) * spRoom * 2.0 / spDrawn;
      spDrop = ( 1.0 - smoothstep( 0.35 * spNear, 1.0, spFar ) ) * mix( 0.6, 1.0, spNear ) * mix( mix( 0.6, ${f(drops.alone[2])}, spAlone ), 1.0, fract( 37.0 * spDie.w ) ) * min( 1.0, mix( spFew * spFew, 1.0, ${f(drops.alone[3])} * spAlone ) * spWide * spWide / ( spDrawn * spDrawn ) ) * ( 1.0 - smoothstep( 0.55, 1.0, spOut ) );
    }
    if ( vSpWanders.z > 0.5 && spDie.x > ${f(BOARD_LOOK.fan.glint[0])} ) spTone += ${f(BOARD_LOOK.fan.glint[1])} * spDrop;
    fpCover = 1.0 - ( 1.0 - min( 1.0, fpCover ) ) * ( 1.0 - vSpDrops.x * spDrop );
  }
  fpCover *= clamp( vFpFoot, 0.0, 1.0 ) * vFpNext.y;
  if ( fpCover < 0.006 ) discard;
  diffuseColor = vec4( spTone * max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) * mix( vec3( 1.0 ), vec3( ${BOARD_LOOK.fan.white.map(f).join(', ')} ), vSpWanders.z ), fpCover );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ${BOARD_LOOK.fan.glass.colour.map(f).join(', ')} ) * ( 1.0 + ${f(BOARD_LOOK.fan.glass.streaks)} * ( 2.0 * smoothstep( 0.35, 0.8, spGrain ) - 0.6 ) ), vSpGlass.x );
${pieceLight(ALONE).replace('#include <opaque_fragment>', 'gl_FragColor = vec4( outgoingLight, fpCover );')}
#if defined( TONE_MAPPING )
  gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif
  gl_FragColor = linearToOutputTexel( gl_FragColor );
  return;
}
`;
  return soft + whole.replace(depth, '').replace(/diffuseColor = [^;]*;/, (set) => `if ( vSpForm.x > 0.5 ) {
  // It lies: holes open and grow until only the threads between them are left, a net. Its edge wanders, so that neither a round one shows nor the piece's square.
  float spEdge = 1.0 - spOut + 0.9 * ( spThread( 1.7 * vFpIn + 60.0 * vSpForm.w ) - 0.75 );
  fpCover *= smoothstep( 0.0, 0.3, spEdge ) * ( 1.0 - smoothstep( 0.85, 1.0, spOut ) );
  vec2 spAt = vFpIn * vSpForm.z * ${f(+(1 / BOARD_LOOK.mesh).toFixed(3))} + 40.0 * vSpForm.w;
  float spNet = 0.62 * spThread( spAt ) + 0.38 * spThread( 2.3 * spAt + 11.0 ), spEaten = vSpForm.y + ${f(lies.rim)} * spOut;
  // Thin foam has no hard edge.
  float spSoftly = ${f(BOARD_LOOK.eats)} * ( 1.0 + 1.5 * vSpDrops.x );
  fpCover *= smoothstep( spEaten - spSoftly, spEaten + spSoftly, spNet );
}
if ( fpCover < 0.006 ) discard;
${set}`);
};
/** The net's threads: 1 on one, 0 in the middle of a hole. */
const pixelPars = /* glsl */ `
flat varying vec4 vSpForm; // 0 a strand of the sheet, 1 it lies, 2 it is soft; how far eaten away, or how much it covers; its radius, m; its own number
flat varying vec4 vSpDrops; // how far it has opened into drops; how many side by side, and as its fraction how much longer than wide (the body: minus how long to wide); how wide a pixel is there, m; how large its drops are, 1 a turn's
varying vec2 vSpGlass; // how far it is the wave's own water still, by its height over the water and its age; and where along its throw, -1 to 1, whichever way it is turned over
flat varying vec3 vSpWanders; // how far the outline of a puff wanders, a share of its radius; how much the drops stand alone, 1 where they are few; 1 where a turning board threw it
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
uniform vec4 foamBody[ 4 ];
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
flat varying vec4 vSpDrops;
flat varying vec3 vSpWanders;
varying vec2 vSpGlass;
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
    float own = fract( spIs.w ), dense = mod( floor( spIs.w ), ${f(SPLASH_LIES)} ) / ${f(SPLASH_DENSE)}, second = fract( own * 47.0 ), third = fract( own * 131.0 );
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
    vSpDrops = vec4( 0.0, 1.0, 2.0 * away / ( projectionMatrix[ 1 ][ 1 ] * fpScreen.w ), min( 1.0, 1.5 * move.w / ${f(SPLASH.radius[0])} ) );
    vSpWanders = vec3( 0.0 );
    float covers = 1.0, bends = 0.0, starts = 0.0;
    if ( lies ) {
      vec2 e = vec2( 0.3, 0.0 );
      vec2 falls = vec2( waterHeightAt( at.xz - e ) - waterHeightAt( at.xz + e ), waterHeightAt( at.xz - e.yx ) - waterHeightAt( at.xz + e.yx ) );
      vec3 normal_ = normalize( vec3( falls.x, 0.6, falls.y ) - 0.6 * vec3( move.y, 0.0, spIs.y ) );
      // Seen from under the water it is not there.
      seen = dot( normal_, cameraPosition - at ) > 0.0;
      // Thin where little came down and where most of it is gone: then it is paler and a little drawn out; where little came down it is smaller too.
      float full = mod( floor( spIs.w / ${f(SPLASH_LIES)} ), ${f(SPLASH_FILM / SPLASH_LIES)} ) / ${f(SPLASH_DENSE)};
      float thin = max( 1.0 - full, smoothstep( ${f(BOARD_LOOK.lies.thins[0])}, ${f(BOARD_LOOK.lies.thins[1])}, age ) );
      float turn = ${f(BOARD_LOOK.lies.wanders)} * ( 2.0 * fract( own * 57.0 ) - 1.0 );
      vec3 along_ = vec3( sin( turn ), 0.0, cos( turn ) );
      along_ = normalize( along_ - normal_ * dot( along_, normal_ ) );
      right = ( viewMatrix * vec4( along_, 0.0 ) ).xyz;
      up = ( viewMatrix * vec4( cross( normal_, along_ ), 0.0 ) ).xyz;
      face = ( viewMatrix * vec4( normal_, 0.0 ) ).xyz;
      radius = ${f(BOARD_LOOK.lies.drawn)} * move.w * ( 1.0 + ${f(BOARD_LOOK.lies.grows)} * ( 1.0 - exp( - age / ${f(BOARD_LOOK.lies.within)} ) ) ) * mix( 0.75, 1.0, smoothstep( 0.0, 0.1, age ) ) * mix( ${f(BOARD_LOOK.lies.small)}, 1.0, full ) * pow( max( 0.2, normal_.y ), - ${f(BOARD_LOOK.lies.steep)} ) * whole;
      kind = third < 0.35 ? ${f(PIECE_KIND.strand)} : ${f(PIECE_KIND.clump)};
      out_ = ( third < 0.35 ? 1.25 : 1.0 ) * mix( 1.0, ${f(BOARD_LOOK.lies.drawnOut)}, thin );
      ragged = 2.0 * smoothstep( 0.0, ${f(BOARD_LOOK.lies.eaten[2])}, age );
      vFpFoot = 1.0;
      // Its corners lie on the water too: flat, it would stand out over a crest and go under the water at the foot of a wall.
      vec2 off = radius * ( corner.x * out_ * along_ + corner.y / out_ * cross( normal_, along_ ) ).xz;
      bends = clamp( waterHeightAt( at.xz + off ) - sea + dot( falls, off ) / 0.6, - radius, radius );
      float old = smoothstep( 0.0, ${f(BOARD_LOOK.lies.eaten[2])}, age ), ends = smoothstep( ${f(1 - BOARD_LOOK.lies.gone)}, 1.0, age / max( 0.1, spIs.z ) );
      vSpForm.x = 1.0;
      vSpForm.y = mix( mix( ${f(BOARD_LOOK.lies.eaten[0])}, ${f(BOARD_LOOK.lies.eaten[1])}, max( old, 0.7 * thin ) ) + ${f(BOARD_LOOK.lies.own)} * ( second - 0.5 ), 1.1, ends );
      covers = mix( ${f(BOARD_LOOK.lies.cover[0])}, ${f(BOARD_LOOK.lies.cover[1])}, old ) * mix( 1.0, ${f(BOARD_LOOK.lies.pale)}, thin ) * ( 1.0 - ends * ends );
      vSpDrops.x = thin;
      light = vec2( ${f(BOARD_LOOK.lies.light)} ) * vec2( clamp( dot( normal_, waterSunDirection ) / max( 0.2, waterSunDirection.y ), 0.35, 1.25 ), 0.8 + 0.2 * normal_.y );
    } else {
      // Its own number carries its speed (splashBirths): 0 the fastest, which are the rim, 1 the slowest, the foot.
      // What a turning board throws stands as one sheet, its rim drawn out into threads.
      float fanned = step( ${f(SPLASH_FAN)}, spIs.w ), share = mix( ${f(BOARD_LOOK.body.share)}, ${f(BOARD_LOOK.fan.share)}, fanned ), drop = step( share, third );
      // Spray that shows what its kilos hide: as many pieces fly as the kilos ask for, so where it is thin none is left out; each opens into its drops, and sooner, for a thin film tears at once.
      float met = 0.0;
      if ( fanned > 0.5 && foamBody[ 0 ].w > 0.0 ) {
        // Long as it is, its two ends count too.
        vec3 line_ = foamBody[ 1 ].xyz - foamBody[ 0 ].xyz, goes_ = move.xyz + vec3( 0.0, ${f(9.81)} * age, 0.0 ), end_ = goes_ * ( 0.2 / max( 0.5, length( goes_ ) ) + ${f(BOARD_LOOK.fan.reach)} * min( age, ${f(BOARD_LOOK.fan.grows)} ) );
        for ( int k = -1; k < 2; k += 1 ) {
          vec3 to_ = at + float( k ) * end_ - foamBody[ 0 ].xyz;
          float t_ = clamp( dot( to_, line_ ) / max( 1e-4, dot( line_, line_ ) ), 0.0, 1.0 );
          met = max( met, ( 1.0 - smoothstep( ${f(BOARD_LOOK.fan.body[0])}, ${f(BOARD_LOOK.fan.body[1])}, length( to_ - line_ * t_ ) ) ) * smoothstep( 0.05, 0.25, t_ ) );
        }
      }
      float film = step( ${f(SPLASH_FILM)}, spIs.w ) * ( 1.0 - dense ) * ( 1.0 - fanned );
      float opens = mix( mix( ${f(BOARD_LOOK.drops.from[0])}, ${f(BOARD_LOOK.fan.from[0])}, fanned ), mix( ${f(BOARD_LOOK.drops.from[1])}, ${f(BOARD_LOOK.fan.from[1])}, fanned ), smoothstep( 0.0, 0.5, second ) ) * ( 1.0 - ${f(BOARD_LOOK.drops.film)} * film );
      float open_ = mist ? 0.0 : smoothstep( opens, opens + mix( ${f(BOARD_LOOK.drops.over[0])}, ${f(BOARD_LOOK.drops.over[1])}, second ), age );
      float lived = age / max( 0.05, spIs.y ), gone = 1.0 - smoothstep( 0.86, 1.0, lived );
      float rope = smoothstep( 0.28, 0.72, ( spIs.x - floor( spIs.x + 0.01 ) ) / 0.45 );
      // At the board it lies along the water's way past it, later along its own throw.
      vec3 thrown = move.xyz + vec3( 0.0, ${f(9.81)} * age, 0.0 );
      float old = smoothstep( 0.08, 0.35, age );
      vec2 way = ( viewMatrix * vec4( mix( move.xyz - splashPace, thrown, old ), 0.0 ) ).xy;
      float goes = length( way );
      vec2 along = goes > 0.05 ? way / goes : vec2( 1.0, 0.0 );
      kind = ${f(PIECE_KIND.strand)};
      ragged = 0.0;
      float high = 0.05;
      if ( mist ) {
        radius = whole * ( ${f(BOARD_LOOK.mist.from)} + ${f(BOARD_LOOK.mist.opens)} * age ) * ( 0.7 + 0.6 * second );
        vSpForm.xy = vec2( 2.0, ${f(BOARD_LOOK.mist.cover)} * smoothstep( ${f(BOARD_LOOK.mist.shows[0])}, ${f(BOARD_LOOK.mist.shows[1])}, age ) * ( 1.0 - smoothstep( 0.5, 1.0, lived ) ) );
      } else {
        float begins = ${f(BOARD_LOOK.body.drawn)} * move.w, few = smoothstep( ${f(BOARD_LOOK.body.few[0])}, ${f(BOARD_LOOK.body.few[1])}, age );
        // Of the drops' pieces and the rest only those of the first moment carry the body.
        float stays = 1.0 - drop * few;
        float closed = mix( mix( ${f(BOARD_LOOK.body.closed[0])}, ${f(BOARD_LOOK.fan.closed[0])}, fanned ), mix( ${f(BOARD_LOOK.body.closed[1])}, ${f(BOARD_LOOK.fan.closed[1])}, fanned ), smoothstep( ${f(BOARD_LOOK.body.whole[0])}, ${f(BOARD_LOOK.body.whole[1])}, second ) );
        // A thin film, as a flat board throws it, makes no body: its puffs stay small and are soon gone.
        float full = smoothstep( 0.4, 1.0, move.w / ${f(SPLASH.radius[0])} );
        closed *= mix( 0.15, 1.0, full ) * mix( mix( ${f(BOARD_LOOK.body.spray)}, ${f(BOARD_LOOK.fan.spray)}, fanned ), 1.0, dense );
        float veiled = smoothstep( closed, closed + mix( ${f(BOARD_LOOK.body.veils[0])}, ${f(BOARD_LOOK.body.veils[1])}, smoothstep( 0.0, 0.4, second ) ), age );
        float foreshort = goes / max( 0.05, length( mix( move.xyz - splashPace, thrown, old ) ) );
        // Where few stand beside each other, at the rim and in spray, a puff must not read as a ball: it is drawn out further, covers less and is torn from the start.
        float thin = max( 1.0 - dense, 1.0 - smoothstep( 0.0, mix( ${f(BOARD_LOOK.body.alone[4])}, ${f(BOARD_LOOK.body.alone[5])}, dense ), second ) ) * mix( 1.0, ${f(BOARD_LOOK.fan.alone)}, fanned ), alone = thin * old;
        float half_ = begins * sqrt( ${f(BOARD_LOOK.body.long)} ) + mix( ${f(BOARD_LOOK.body.reach)}, ${f(BOARD_LOOK.fan.reach)}, fanned ) * mix( 1.0, ${f(BOARD_LOOK.body.alone[1])}, alone ) * length( thrown ) * mix( age, min( age, ${f(BOARD_LOOK.fan.grows)} ), fanned ) * foreshort, wide = begins / sqrt( ${f(BOARD_LOOK.body.long)} ) + ${f(BOARD_LOOK.body.widens)} * mix( 1.0, ${f(BOARD_LOOK.body.alone[0])}, alone ) * full * age;
        float small = mix( ${f(BOARD_LOOK.body.rim)}, 1.0, max( 1.0 - few, smoothstep( 0.0, 0.35, second ) ) );
        half_ = small * min( mix( ${f(2 * BOARD_LOOK.body.most)}, ${f(BOARD_LOOK.fan.most)}, fanned ), max( half_, wide ) ); wide = small * min( wide, ${f(BOARD_LOOK.body.most)} );
        if ( fanned > 0.5 ) wide = min( wide, half_ * mix( 1.0, ${f(+(1 / BOARD_LOOK.fan.slim).toFixed(4))}, old ) );
        wide *= mix( 1.0, ${f(BOARD_LOOK.fan.threads)}, fanned * ( 1.0 - smoothstep( 0.0, 0.5, second ) ) * smoothstep( 0.05, 0.3, age ) );
        radius = sqrt( half_ * wide ) * whole * mix( 0.7, 1.0, smoothstep( 0.0, 0.04, age ) );
        out_ = sqrt( half_ / wide );
        starts = fanned * max( 0.0, 0.85 * radius * out_ - length( thrown ) * age * foreshort );
        high = 0.3 * wide;
        vSpDrops.y = - out_;
        // Where the wall opens a puff goes over into its own drops, and what is left of it is the haze between them.
        vSpDrops.x = smoothstep( mix( ${f(BOARD_LOOK.body.grain[1])}, ${f(BOARD_LOOK.body.grain[2])}, dense * smoothstep( 0.1, 0.4, second ) ) * closed, closed + ${f(BOARD_LOOK.body.grain[3])}, age ) * gone * stays;
        vSpWanders.x = ${f(BOARD_LOOK.body.bulges[0])} * dense * smoothstep( ${f(BOARD_LOOK.body.bulges[1])}, ${f(BOARD_LOOK.body.bulges[2])}, age );
        vSpWanders.z = fanned;
        vSpDrops.x = max( vSpDrops.x, met * gone * stays );
        vSpWanders.y = max( max( met, 1.0 - dense ), smoothstep( ${f(BOARD_LOOK.drops.thins[0])}, ${f(BOARD_LOOK.drops.thins[1])}, age * ( 1.5 - second ) ) );
        // The older and the nearer the rim, the more its middle tears too.
        vSpForm.xy = vec2( 1.0, 1.0 - met ) * vec2( 2.0 + 0.9 * max( smoothstep( mix( mix( ${f(BOARD_LOOK.body.tears[2])}, ${f(BOARD_LOOK.body.tears[0])}, dense ), ${f(BOARD_LOOK.fan.tears[0])}, fanned ), mix( mix( ${f(BOARD_LOOK.body.tears[3])}, ${f(BOARD_LOOK.body.tears[1])}, dense ), ${f(BOARD_LOOK.fan.tears[1])}, fanned ), age ), max( 1.0 - smoothstep( 0.0, 0.25, second ), ${f(BOARD_LOOK.body.alone[3])} * thin ) ), mix( ${f(BOARD_LOOK.body.between)}, ${f(BOARD_LOOK.body.cover)}, rope ) * mix( 1.0, ${f(BOARD_LOOK.body.single[0])}, dense * smoothstep( ${f(BOARD_LOOK.body.single[1])}, ${f(BOARD_LOOK.body.single[2])}, age ) ) * mix( 1.0, mix( ${f(BOARD_LOOK.body.veil)}, ${f(BOARD_LOOK.fan.veil)}, fanned ), max( veiled, vSpDrops.x ) ) * mix( 1.0, ${f(BOARD_LOOK.body.alone[2])}, alone ) * gone * stays );
        if ( drop > 0.5 && third < share + mix( ${f(BOARD_LOOK.drops.share)}, 1.0, film ) && open_ > 0.0 ) {
          radius = min( ${f(BOARD_LOOK.drops.most)}, mix( ${f(BOARD_LOOK.drops.starts[0])}, ${f(BOARD_LOOK.drops.starts[1])}, second ) * move.w + mix( ${f(BOARD_LOOK.drops.opens[0])}, ${f(BOARD_LOOK.drops.opens[1])}, second ) * max( 0.0, age - opens ) ) * whole;
          out_ = mix( ${f(BOARD_LOOK.drops.long[0])}, ${f(BOARD_LOOK.drops.long[1])}, fract( own * 71.0 ) );
          high = 0.03;
          vSpForm.y = 0.0;
          vSpDrops.x = open_ * gone;
          vSpDrops.y = floor( mix( ${f(BOARD_LOOK.drops.times[0])}, ${f(BOARD_LOOK.drops.times[1])} + 0.99, fract( own * 29.0 ) ) ) + min( 0.99, out_ - 1.0 );
        } else if ( vSpForm.y < 0.01 && vSpDrops.x < 0.01 ) seen = false;
      }
      right = vec3( along, 0.0 );
      // Its own up is up in the picture, where the light comes from.
      up = vec3( - along.y, along.x, 0.0 ) * ( along.x < 0.0 ? -1.0 : 1.0 );
      face = vec3( 0.0, 0.0, 1.0 );
      relief = 0.0;
      // Falling back it goes into the water without a straight cut; at the edge it starts at the water.
      vFpFoot = mix( 1.0, ( at.y - sea ) / high, mist ? 1.0 : smoothstep( 0.06, 0.2, age ) * step( move.y, 0.0 ) );
      if ( mist ) covers = smoothstep( 0.0, 0.25, at.y - sea );
      float stands = mix( ${f(BOARD_LOOK.shade.foot)}, ${f(BOARD_LOOK.shade.rim)}, mist ? 1.0 : 1.0 - smoothstep( 0.0, ${f(BOARD_LOOK.shade.until)}, second ) ) * ( 1.0 - ${f(BOARD_LOOK.shade.ropes)} * ( 1.0 - rope ) * ( 1.0 - 0.6 * open_ ) );
      light = mix( vec2( stands * stands, stands ), vec2( ${f(BOARD_LOOK.fan.light[0])}, ${f(BOARD_LOOK.fan.light[1])} ) * mix( ${f(BOARD_LOOK.fan.ropes[0])}, ${f(BOARD_LOOK.fan.ropes[1])}, rope ), fanned );
      float ahead = dot( normalize( at - cameraPosition ), waterSunDirection );
      float glow = max( 0.0, ${f(+(1 - PIECES_LOOK.through.ahead ** 2).toFixed(4))} / pow( ${f(+(1 + PIECES_LOOK.through.ahead ** 2).toFixed(4))} - ${f(2 * PIECES_LOOK.through.ahead)} * ahead, 1.5 ) - 1.0 );
      vFpThrough = ${f(PIECES_LOOK.through.most)} * mix( mix( ${f(BOARD_LOOK.glows[0])}, ${f(BOARD_LOOK.glows[1])}, open_ ) * stands, mix( ${f(BOARD_LOOK.fan.glows[0])}, ${f(BOARD_LOOK.fan.glows[1])}, open_ ), fanned ) * glow / ( 1.0 + glow );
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
      if ( vSpForm.x > 1.5 ) { vFpSunA = vFpSkyA = vec3( 1.0, 0.0, 0.0 ); vFpSunB = vFpSkyB = vec3( 0.0 ); }
      vSpGlass = vec2( 0.0, corner.x );
      vec3 off_ = radius * ( corner.x * out_ * right + corner.y / out_ * up ) + starts * right;
      if ( ! lies && ! mist && spIs.w >= ${f(SPLASH_FAN)} ) {
        vec3 to = at + off_ * mat3( viewMatrix );
        float over_ = to.y - waterHeightAt( to.xz );
        vFpFoot = min( vFpFoot, mix( 1.0, over_ / ${f(BOARD_LOOK.fan.foot)}, smoothstep( 0.06, 0.2, age ) * step( move.y, 0.0 ) ) );
        vSpGlass.x = ( 1.0 - smoothstep( ${f(BOARD_LOOK.fan.glass.high[0])}, ${f(BOARD_LOOK.fan.glass.high[1])}, over_ ) ) * ( 1.0 - smoothstep( ${f(BOARD_LOOK.fan.glass.lasts[0])}, ${f(BOARD_LOOK.fan.glass.lasts[1])}, age ) );
      }
      mvPosition.xyz += off_ + bends * viewMatrix[ 1 ].xyz;
      // Flat on the water, a little nearer to the eye than it, on the same line of sight: the two are never at odds.
      if ( lies ) mvPosition.xyz *= 1.0 - min( 0.2, ( ${f(BOARD_LOOK.lies.near)} + min( ${f(BOARD_LOOK.lies.wall)}, 0.3 * abs( place.y ) ) + 0.004 * away ) / max( 0.1, away ) );
      vFpLight = vec3( light * mix( 1.0, ${f(BOARD_LOOK.fan.glass.light)}, vSpGlass.x ), mvPosition.z );
      vFpThrough *= mix( 1.0, ${f(BOARD_LOOK.fan.glass.glows)}, vSpGlass.x );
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
      Object.assign(shader.uniforms, water, board.uniforms, this.inputs, { foamBody: { value: board.body }, fpSheetA: { value: asset.a }, fpSheetB: { value: asset.b }, fpScreen: { value: screen } });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${pars(info)}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3( 0.0 );')
        .replace('#include <project_vertex>', board.wall ? besideSnapFoam(project(info)) : project(info));
      // Beside the Canyon's steep face the foam lies on the wall as it is drawn, not on the sea's own heights.
      if (steepLook.on && water.steepHead) shader.vertexShader = withSteepHeights(shader.vertexShader);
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
    material.customProgramCacheKey = () => `breakline-board-splash${board.wall ? '-foam' : ''}${hazeLandKey(hazeLandRoute('front', 'rich'))}${steepProgramKey()}`;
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
   * Once a picture; `shown` false: nothing; `prepare`: also with nobody there, so that its program is compiled.
   */
  follow(lag: number, pace: { x: number; y: number; z: number }, shown = true, prepare = false): void {
    const { mesh, board } = this;
    mesh.visible = shown && (prepare || !board.idle);
    mesh.geometry.instanceCount = mesh.visible ? Math.max(1, Math.ceil(board.places.used / BATCH)) : 0;
    if (!mesh.visible) return;
    this.inputs.splashLag.value = Math.max(-0.1, Math.min(0.1, lag));
    this.inputs.splashPace.value = [pace.x, pace.y, pace.z];
    this.takeSky();
  }

  /** The water's sky, as it is now; its kind is part of the program. */
  takeSky(): void {
    const { sky, mesh: { material } } = this;
    if (!sky) return;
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
