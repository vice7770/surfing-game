import { CustomBlending, DataTexture, FloatType, InstancedBufferGeometry, Mesh, MeshStandardMaterial, NearestFilter, OneFactor, RGBAFormat, Uint16BufferAttribute, Vector4, ZeroFactor, type Texture, type WebGLRenderer } from 'three';
import { waterHeightPars } from '../WaterSurface';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, VIEW_TOWARD, withHazeLand } from '../water/hazeLand';
import { horizonHazeUniforms } from '../water/horizonHaze';
import { keepCompiledUniforms } from '../water/keptUniforms';
import { EARLY_DEPTH, earlyDepth } from './earlyDepth';
import { foamPilePars } from './foamFill';
import type { FoamMotion } from './foamMotion';
import { FoamShade, foamLightOnce, foamLightPars, foamShadePars, PILE_SOFT } from './foamShade';
import { FOAM_FAR_PLACES, FOAM_LIVE_WIDTH, FOAM_STEP, foamPiecePars } from './foamState';
import { kindCells, PIECE_KIND, type PiecesAsset, type PiecesInfo } from './piecesAsset';

/**
 * Draws the engine's single pieces of foam (docs/superpowers/handoffs/2026-12-23-foam-engine-part-5-live-particles.md,
 * "Look"). There is no body, no skin and no mesh behind them: what reads as one torn white mass is these pieces alone.
 *
 * **How to use it**, all there is to it:
 *
 *     const pieces = FoamPieces.of(await loadPieces(), water.materialUniforms, motion); // once
 *     scene.add(pieces.mesh);
 *     pieces.follow(motion, renderer); // before every picture, after the last `motion.step`: it takes the two textures the swap left in front
 *
 * It needs nothing else: the pile comes from `motion.pile.uniforms` (`foamPile`, `foamMap`, `foamHeap`), the water's height and
 * the sun from the water's own uniforms, the forms from `assets/foam-engine` (`pieces-a.png`, `pieces-b.png`, `pieces.json`).
 * With the light on the pile and the sky that is eleven of the sixteen textures a program may read. Pieces are drawn where the sea is drawn: step the
 * motion after the water has taken its new state, in the same picture. Between two pieces one sees the water, and it has
 * to be white there: that is `foamUnder.ts`.
 *
 * Nothing is remembered from picture to picture, so all that changes in a piece has to follow from its place, its speed and its
 * age without a step: how it lies, how torn it is, how large.
 *
 * It reads the two textures of 3.3 and keeps nothing: `foamPlace` (x, y, z, age; below 0 an empty place) and `foamMove`
 * (velocity; whole part the kind, fraction radius ÷ 0.5 m).
 *
 * Three things make a mass of them (docs/research/foam-engine/LAWS.md, "How it reads as one white mass"):
 * - They are opaque, write depth and carry a relief, so neighbours cut into each other and nothing is sorted or blended. They
 *   lie dozens deep, so where the card can, it throws the hidden ones away unworked (`earlyDepth.ts`).
 * - The light is the pile's, not the piece's: its slope, how much foam lies over a point, how much toward the sun (3.4). It is
 *   worked out once a picture for the pile's cells (`foamShade.ts`) and read at a piece's corners, where they are in the
 *   world, so two pieces that touch are lit alike there. Lit each by itself, the same pieces are gravel.
 * - They lie along their own way through the pile, so the mass looks combed by the water and not heaped.
 */
export const PIECES_LOOK = {
  /**
   * A piece is drawn so many times its counted size: a torn patch holds less foam than the ball it is counted as (LAWS: 1.75
   * for one that fills its square to 0.36). Blender's clumps fill 0.23 to 0.36 of theirs, 0.27 in the mean, his strands 0.12.
   */
  drawn: 2.4,
  /**
   * A piece is drawn no larger, in radius, than so many times the foam round it is deep, and this, m: a single bit is a
   * crumb. On the water anything larger alone is flat foam, not a piece, and in the air it is spray (P).
   */
  most: [0.8, 0.014] as const,
  /**
   * Alone at its own height it flies: then it is a crumb or a drop, no larger in radius than the last, m. Alone is where
   * foam fills less than the first share of the room beside it, and not alone from the second (P).
   */
  alone: [0.03, 0.16, 0.02] as const,
  /**
   * In the air, so far over the foam under it, m, one that is alone is no scrap but spray: a handful of flecks that opens, its
   * radius in m at first, by so much a second, and at most. The sheet's crumbs stand in it so many times side by side, least and
   * most, so a fleck is one or two centimetres and mostly alone, and toward its rim they thin out: at 3 to 5 side by side, and three
   * in four of them there, they hung together as confetti. They are solid: the gaps let the sky through.
   * A lump that is thrown is never alone, so what stands clear over the pile's top is spray too, however many go together: each from
   * a height of its own, the first at the least and the last so much higher, m, and over the third it shrinks as a clump and opens as
   * flecks (P). Deep foam stands in lumps, and keeps them: all three grow with each metre it is deep, to the last, m (P). A thin lip
   * carries no plates, and on deep foam, where lumps go fast and high, none turns within a picture or two.
   * Each fleck has its own turn and size, share of its room, least and most, and so many of them are missing (P).
   */
  spray: { over: 0.12, flies: [0.02, 0.08, 0.16], deep: [0.35, 0.2, 0.3, 0.8], alone: [0.3, 0.4], from: 0.04, opens: 0.2, most: 0.12, times: [8, 14], sizes: [0.4, 1], misses: 0.85 },
  /** A single drop is no larger, in radius, m, whatever it weighs in the air; well over the foam it is spray too (P). */
  drop: 0.012,
  /** Near the eye no piece is larger, in radius, than this share of its distance: the sheet's grain is then as fine as the picture's, and none is a boulder (P). */
  spans: 0.065,
  /** How far a piece in the pile may stand out over its top, share of its radius: long ones lie, they don't stick up (P). */
  stands: 0.45,
  /** Of the clumps and crumbs, the share drawn as torn strands: what reads as torn water, not as popcorn (P). */
  torn: 0.45,
  /** It comes up to its size in so many s, tears on from the first share of its life, and is gone from the second (P). */
  life: [0.12, 0.45, 0.8] as const,
  /** How far it is drawn out along its way, least and most (P; the forms themselves are half as long again as wide). */
  long: [1, 1.7] as const,
  /** Pieces lie along their own way through the pile, but for a way of their own that counts as so many m/s (P): so they turn as the eddies turn them, and never at once. */
  combed: 0.7,
  /** How far a piece's relief stands out, share of its radius (P). */
  relief: 0.4,
  /**
   * Its own light and dark, share of what the sheet has of it. LAWS says a fifth of all light; in Blender's sheet a piece's
   * light goes up and down by about all of its mean. An eighth of that is grain; at a quarter pieces near the eye read as torn paper (P).
   */
  own: 0.12,
  /** Loose foam that takes the light down by e: toward the sun, out to the sky, m (LAWS: 10 to 15 cm). This soft shade is what gives the lobes their depth (P). */
  holds: [0.13, 0.15] as const,
  /** Where foam toward the sun is looked for, m along its way (P). */
  sunward: [0.1, 0.3, 0.6] as const,
  /**
   * Between lumps it is dark and on top of them light: where the foam stands so many m lower than round it, `reach` m away, it gets
   * less by e, of the sun and of the sky, and as much more where it stands higher, but no more than `tops`. At 2 cm in place of these
   * every scrap in a landing has a tone of its own, with a hard step to the next (P).
   */
  between: { reach: 0.3, sun: 0.12, sky: 0.07, tops: 1.3 },
  /**
   * What the deepest foam still gets from the foam round it: of the sun's light, of the sky's (P). White foam hands the light on. At
   * 0.05 and 0.12 a torn landing close to the eye was flat blue sheets, torn paper; at 0.5 and 0.6 an ordinary crest lost its shape.
   * Only near the eye: see `afar`.
   */
  least: [0.28, 0.36] as const,
  /**
   * From far away an even wall reads as one grey blanket: there the shade between the lumps is what shows its shape. So `least` and the
   * glow (`through.most`) hold up to the first distance from the eye, m, and go over into these by the second (P).
   */
  afar: { from: 4, to: 14, least: [0.05, 0.12] as const, most: 4.5 },
  /** How round the pile's slope is lit: 0 as a wall, 1 from all sides alike (P). */
  wrap: 0.6,
  /** A pile stands up to the sun: of what falls on level water, so much on open foam (P; with the sky beside it, 0.62 of its light at midday). */
  sun: 1.146,
  /**
   * With the sun behind it a thin edge glows: foam sends light on far more than back. So much of the sun's light at most, in this
   * colour; how far ahead it goes, 0 to all sides alike, 1 straight on (P). What goes to all sides is in the light above already, so
   * with the sun beside or behind the eye there is none of this.
   * `edge`: a piece is at the edge where the eye's way goes on over the pile behind it: how far the pile falls away from the eye over the
   * third, m, and the last's share of how far the piece stands over the pile's top, or two that touch glow unlike. None at the first, all
   * from the second (P).
   * `over`: what lies on the water sends the light into it: none at the first height over it, m, all from the second (P).
   */
  through: { most: 3.5, tint: [0.93, 1, 0.95], ahead: 0.6, edge: [-0.35, 0.35, 0.45, 0.2], over: [0.1, 0.5] },
  /** The shaded and the lit side, share of the light on open foam: in the owner's clip 51, under a grey sky, the deepest shade is 0.32, 0.5 and 0.75 of the lit foam. The first is for no light at all, which no piece has (P). */
  shade: [0.2, 0.31, 0.46] as const,
  lit: [1.163, 1.21, 1.16] as const,
  /**
   * A scrap that lies on the water is lit as the flat foam round it, which no wall shades: where loose foam is no deeper than the first,
   * m, and the scrap no higher over the water than the first, m. From the second of either it is the pile's own light. How much of the
   * light on open foam that is (P).
   */
  laid: { deep: [0.03, 0.12], over: [0.08, 0.25], light: 0.8 },
  /** Where less loose foam than this lies on the water, m, pieces are torn, and with next to none they are lace (P). */
  thin: 0.13,
  /**
   * The water would cut a piece along a straight line, so its foot tears away before: nothing is left of it at the water, all from so
   * high on, m, or from this share of its radius where that is less (P).
   */
  foot: [0.06, 0.8] as const,
  /** The cover at which a pixel begins to be foam and is foam whole: a torn rim is soft, or the cut rounds it (P). */
  rim: [0.12, 0.7] as const,
  /**
   * The sheet is read so many levels finer than its size in the picture. None: at 1.2 the mass glitters as the camera moves.
   * With the camera turned by half a pixel, 0.32 of the grain is another in the middle and 0.73 in the worst tenth; at true
   * size 0.26 and 0.53. The water alone has 0.13 and 0.18.
   */
  crisp: 0,
  /** Pieces nearer to the eye than the first are gone, from the second whole, m. */
  near: [0.35, 1.1] as const,
} as const;
type Loose<T> = T extends number ? number : { readonly [K in keyof T]: Loose<T[K]> };
/** The same with other numbers, for pictures side by side. */
export type PiecesLook = Loose<typeof PIECES_LOOK>;

/** What `foamMove.w`'s fraction stands for, m (3.3). */
export const PIECE_WIDE = 0.5;
/** Pieces a draw takes at once. */
const BATCH = 64;
const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
const v3 = (v: readonly number[]): string => `vec3( ${v.map(f).join(', ')} )`;

/**
 * The pile (3.4) as the drawing takes it: shader text and its uniforms. All by the flat place (x, z), m:
 * `vec4 fpPileAt( vec2 )`, loose foam in each of four layers of height, m³ on a square metre; `float foamLayerAt( vec2 )`,
 * how thick a layer is, m; `vec3 foamSpeedAt( vec2 )`, the foam's mean speed there, m/s.
 */
export interface FoamPile {
  glsl: string;
  uniforms: Record<string, { value: unknown }>;
  key: string;
  /** `uniforms` as the count before the last one left them. */
  before?: Record<string, { value: unknown }>;
  /** The light on it, kept by cells; without it every corner works its own out. */
  shade?: FoamShade;
}
/** The sky as a material has it; the water's. */
export type FoamSky = Pick<MeshStandardMaterial, 'envMap' | 'envMapIntensity' | 'envMapRotation'>;
/** Without one, every piece lies open. */
const NO_PILE: FoamPile = { glsl: 'vec4 fpPileAt( vec2 place ) { return vec4( 0.0 ); } float foamLayerAt( vec2 place ) { return 1.0; } vec3 foamSpeedAt( vec2 place ) { return vec3( 0.0 ); }', uniforms: {}, key: 'open' };

const cellsOf = (info: PiecesInfo, kind: number) => { const { from, count, ages } = kindCells(info, kind); return `vec3( ${f(from)}, ${f(count)}, ${f(ages)} )`; };

/** Each cell's mean light under the six, right, above, eye and left, below, behind. */
const means = ({ pieces }: PiecesInfo) => {
  const by = [...pieces].sort((p, q) => p.cell - q.cell).flatMap(({ light }) => [light.slice(0, 3), light.slice(3)]);
  return `const vec3 fpMeans[ ${by.length} ] = vec3[ ${by.length} ]( ${by.map((v) => v3(v.map((share) => Math.max(0.02, share)))).join(', ')} );`;
};

const vertexPars = (info: PiecesInfo, pile: FoamPile, L: PiecesLook) => /* glsl */ `
uniform highp sampler2D foamPlace;
uniform highp sampler2D foamMove;
uniform float fpCarry; // seconds the state drawn is behind
vec2 fpBack = vec2( 0.0 );
uniform int fpUsed; // places drawn before those of the far fronts
uniform vec4 fpScreen;
uniform vec3 waterSunDirection;
${waterHeightPars}
${pile.glsl}
${foamPiecePars}
varying vec2 vFpIn; // in the piece, -1 to 1: along it, up from it
flat varying vec4 vFpCell; // the middle of its cell in the sheet, its level, its relief in m
flat varying vec3 vFpNext; // how far it has gone over into the more torn form, a row down in the sheet; how whole it covers; how many times its cell stands in it, side by side
flat varying vec3 vFpSunA; // how much of each of the six lights the sun is, for this piece as it lies
flat varying vec3 vFpSunB;
flat varying vec3 vFpSkyA;
flat varying vec3 vFpSkyB;
flat varying vec2 vFpDepth;
varying float vFpThrough; // the sun's light that comes through a thin edge
varying float vFpFoot; // how far out of the water, 1 from where its foot is whole
varying vec3 vFpLight; // of the sun and of the sky, what comes through to here; distance along the eye's axis
${foamLightPars(L)}
${foamLightOnce(L)}
${pile.shade ? foamShadePars : 'bool fpShadeAt( vec2 xz, float up, vec3 ray, vec2 least, out vec3 light ) { return false; }'}
${means(info)}
float fpHash( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
vec3 fpCells( float kind ) { return kind < 0.5 ? ${cellsOf(info, PIECE_KIND.clump)} : kind < 1.5 ? ${cellsOf(info, PIECE_KIND.crumb)} : kind < 2.5 ? ${cellsOf(info, PIECE_KIND.strand)} : ${cellsOf(info, PIECE_KIND.drop)}; }
`;

const vertex = /* glsl */ `
int fpPiece = gl_InstanceID * ${BATCH} + gl_VertexID / 4;
if ( fpPiece >= fpUsed ) fpPiece += textureSize( foamPlace, 0 ).x * textureSize( foamPlace, 0 ).y - ${FOAM_FAR_PLACES} - fpUsed;
ivec2 fpAt = ivec2( fpPiece % textureSize( foamPlace, 0 ).x, fpPiece / textureSize( foamPlace, 0 ).x );
vec4 fpPlace = fpAt.y < textureSize( foamPlace, 0 ).y ? texelFetch( foamPlace, fpAt, 0 ) : vec4( 0.0, 0.0, 0.0, -1.0 );
vec4 fpMove = vec4( 0.0 );
if ( fpCarry > 0.0 && fpPlace.w >= 0.0 ) {
  // From the state before the last step, carried on by its own speed; what it looks up in the pile lies where it was then.
  fpMove = texelFetch( foamMove, fpAt, 0 );
  fpPlace += vec4( fpMove.xyz, 1.0 ) * fpCarry;
  fpBack = fpMove.xz * fpCarry;
}
vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );
`;

const project = (info: PiecesInfo, L: PiecesLook, early: boolean) => /* glsl */ `
vec4 mvPosition = viewMatrix * vec4( fpPlace.xyz, 1.0 );
gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
float fpAway = - mvPosition.z;
if ( fpPlace.w >= 0.0 && fpAway > ${f(L.near[0])} ) {
  fpMove = texelFetch( foamMove, fpAt, 0 );
  float kind = foamKind( fpMove );
  float lived = fpPlace.w / max( 1e-3, foamLife( fpMove ) );
  // Born small and gone small: nothing pops up and nothing blinks out.
  float whole = smoothstep( ${f(L.near[0])}, ${f(L.near[1])}, fpAway ) * mix( 0.25, 1.0, smoothstep( 0.0, ${f(L.life[0])}, fpPlace.w ) ) * ( 1.0 - smoothstep( ${f(L.life[2])}, 1.0, lived ) );
  float radius = foamRadius( fpMove ) * ( kind < 2.5 ? ${f(L.drawn)} : 1.0 ) * whole;
  // Out of the picture, however it lies, opens or sinks: nothing is looked up for it.
  float room = 4.0 * radius + ${f(+(0.3 + 2.4 * L.spray.most).toFixed(3))};
  vec4 clip = projectionMatrix * mvPosition;
  bool seen = all( lessThan( abs( clip.xy ), clip.ww + room * ( 1.0 + vec2( projectionMatrix[ 0 ][ 0 ], projectionMatrix[ 1 ][ 1 ] ) ) ) );
  // Mist (4) is not drawn yet; splash (5) is a drop until it has a row of its own in the sheet.
  if ( seen && ( kind < 3.5 || kind > 4.5 ) && radius > 0.0 ) {
    // How deep the foam is here: a large piece by itself is a heap for its own cell, but not for the next.
    float deep = dot( fpPileAt( fpPlace.xz ), vec4( 1.0 ) );
    vec2 beside = vec2( 0.55, 0.25 ); // farther than its own foam is counted: two of the finest cells
    vec4 aside = 0.5 * ( fpPileAt( fpPlace.xz + beside ) + fpPileAt( fpPlace.xz - beside ) );
    float thick = min( deep, dot( aside, vec4( 1.0 ) ) );
    // Not FoamState's own height: that is over the next step's water, and a front rises by decimetres until then.
    float over = fpPlace.y - waterHeightAt( fpPlace.xz );
    float layer = max( 1e-3, foamLayerAt( fpPlace.xz ) );
    float full = dot( aside, max( vec4( 0.0 ), 1.0 - abs( clamp( over / layer - 0.5, 0.0, 3.0 ) - vec4( 0.0, 1.0, 2.0, 3.0 ) ) ) ) / layer;
    float alone = 1.0 - smoothstep( ${f(L.alone[0])}, ${f(L.alone[1])}, full );
    radius = min( radius, mix( ${f(L.most[0])} * thick + ${f(L.most[1])}, ${f(L.alone[2])}, alone ) );
    radius = min( radius, ${f(L.spans)} * fpAway );
    // Its own number, the same all its life.
    float own = fract( fpHash( float( fpPiece ) + 0.5 ) + foamChance( fpMove ) );
    // A lump thrown out by itself breaks up: flecks, no scrap of paper in the sky. Each goes over at its own moment.
    bool drop = kind > 2.5;
    float first = fract( own * 47.0 ), clear_ = over - deep, lumps = min( deep, ${f(L.spray.deep[3])} );
    float loose = max( min( ( alone - ${f(L.spray.alone[0])} - ${f(L.spray.alone[1])} * first ) / 0.15, ( clear_ - ${f(L.spray.over)} ) / 0.05 ) + 0.5, ( clear_ - ${f(L.spray.flies[0])} - ${f(L.spray.deep[0])} * lumps - first * ( ${f(L.spray.flies[1])} + ${f(L.spray.deep[1])} * lumps ) ) / ( ${f(L.spray.flies[2])} + ${f(L.spray.deep[2])} * lumps ) );
    bool spray = drop || loose > 0.5;
    if ( ! drop ) radius *= 1.0 - 0.75 * smoothstep( 0.0, 0.5, loose );
    if ( drop ) radius = min( radius, ${f(L.drop)} );
    float times = spray ? floor( mix( ${f(L.spray.times[0])}, ${f(L.spray.times[1])} + 0.99, fract( own * 29.0 ) ) ) : 1.0;
    if ( spray ) radius = ( drop ? 1.0 : mix( 0.25, 1.0, smoothstep( 0.5, 1.5, loose ) ) ) * whole * ( 0.6 + 0.8 * fract( own * 61.0 ) ) * min( ${f(L.spray.from)} + ${f(L.spray.opens)} * fpPlace.w, ${f(L.spray.most)} );
    bool torn = kind < 1.5 && fract( own * 71.0 ) < ${f(L.torn)};
    vec3 cells = fpCells( spray ? ${f(PIECE_KIND.crumb)} : torn ? ${f(PIECE_KIND.strand)} : kind );
    // Thin foam is torn foam: at the toe, in the wake, between gusts. So the mass goes over into the water's own flat foam. Old foam is torn too.
    float ragged = max( clamp( 1.0 - thick / ${f(L.thin)}, 0.0, 1.0 ), smoothstep( ${f(L.life[1])}, 1.0, lived ) );
    ragged = clamp( ragged * cells.z - 0.5 + 0.5 * ( fract( own * 37.0 ) - 0.5 ), 0.0, cells.z - 1.0 );
    float row = min( floor( ragged ), max( 0.0, cells.z - 2.0 ) );
    float cell = cells.x + min( cells.y - 1.0, floor( own * cells.y ) ) + ${f(info.cells[0])} * row;
    vFpNext = vec3( cells.z < 1.5 ? 0.0 : smoothstep( 0.3, 0.7, ragged - row ), kind < 2.5 || spray ? 1.0 : 0.7, spray ? times + 0.98 * own : 1.0 );
    // Foam is drawn out along its way: pieces that go together lie together, and the mass looks combed, not heaped.
    float turn = 6.2831853 * fract( own * 57.0 ) + ( fract( own * 83.0 ) - 0.5 ) * 2.0 * fpPlace.w;
    vec2 way = ( viewMatrix * vec4( fpMove.xyz - foamSpeedAt( fpPlace.xz ), 0.0 ) ).xy;
    float goes = length( way );
    vec2 along = normalize( way + ${f(L.combed)} * vec2( cos( turn ), sin( turn ) ) + 1e-4 );
    vec2 corner = vec2( gl_VertexID % 4 == 0 || gl_VertexID % 4 == 3 ? -1.0 : 1.0, gl_VertexID % 4 < 2 ? -1.0 : 1.0 );
    vFpIn = corner;
    // Seen from the other side it is another piece.
    float flip = fract( own * 23.0 ) < 0.5 ? -1.0 : 1.0;
    float out_ = sqrt( mix( ${f(L.long[0])}, ${f(L.long[1])}, smoothstep( 0.5, 3.0, goes ) * fract( own * 91.0 ) ) );
    vec2 off = radius * ( corner.x * out_ * along + corner.y / out_ * vec2( - along.y, along.x ) );
    float pixels = radius * projectionMatrix[ 1 ][ 1 ] / fpAway * 0.5 * fpScreen.w;
    float level = clamp( log2( ${f(info.pixels / 2)} / max( pixels / times, 0.5 ) ) - ${f(L.crisp)}, 0.0, 4.0 );
    vFpCell = vec4( ( vec2( mod( cell, ${f(info.cells[0])} ), floor( cell / ${f(info.cells[0])} ) ) + 0.5 ) / vec2( ${f(info.cells[0])}, ${f(info.cells[1])} ), level, radius * ${f(L.relief)} );
    vFpIn.x *= flip;
    // A long one that would stick up out of the pile lies deeper in it; what flies is free.
    float reaches = over + radius * ( abs( along.y ) * out_ + abs( along.x ) / out_ ) * viewMatrix[ 1 ][ 1 ] - deep - ${f(L.stands)} * radius;
    float sinks = max( 0.0, reaches ) * ( 1.0 - smoothstep( 0.1, 0.3, over - deep ) ) * step( kind, 2.5 );
    mvPosition.xyz -= sinks * viewMatrix[ 1 ].xyz;
    vec3 world = fpPlace.xyz - vec3( 0.0, sinks, 0.0 ) + ( vec4( off, 0.0, 0.0 ) * viewMatrix ).xyz;
    // The pile's light where this corner is: how it slopes there, and the foam over it and toward the sun.
    vec2 at = world.xz;
    float sea = waterHeightAt( at );
    vFpFoot = ( world.y - sea ) / max( 1e-3, min( ${f(L.foot[0])}, ${f(L.foot[1])} * radius ) );
    float up = max( 0.0, world.y - sea );
    vec3 lit, ray = world - cameraPosition;
    float ahead = dot( normalize( ray ), waterSunDirection );
    ray /= max( 0.1, length( ray.xz ) );
    // One distance for the whole piece, and not the depth: that changes as the eye turns.
    float fpFar = smoothstep( ${f(L.afar.from)}, ${f(L.afar.to)}, distance( fpPlace.xyz, cameraPosition ) );
    vec2 fpLeast = mix( vec2( ${f(L.least[0])}, ${f(L.least[1])} ), vec2( ${f(L.afar.least[0])}, ${f(L.afar.least[1])} ), fpFar );
    if ( ! fpShadeAt( at, up, ray, fpLeast, lit ) ) lit = fpLightOnce( world, sea, up, ray, fpLeast );
    float piled = max( smoothstep( ${f(L.laid.deep[0])}, ${f(L.laid.deep[1])}, thick ), smoothstep( ${f(L.laid.over[0])}, ${f(L.laid.over[1])}, up ) );
    vFpLight = vec3( mix( vec2( ${f(L.laid.light)} ), lit.xy, piled ), mvPosition.z );
    float glow = max( 0.0, ${f(+(1 - L.through.ahead ** 2).toFixed(4))} / pow( ${f(+(1 + L.through.ahead ** 2).toFixed(4))} - ${f(2 * L.through.ahead)} * ahead, 1.5 ) - 1.0 );
    float fpMost = mix( ${f(L.through.most)}, ${f(L.afar.most)}, fpFar );
    vFpThrough = fpMost * lit.z * smoothstep( ${f(L.through.over[0])}, ${f(L.through.over[1])}, up ) * glow / ( 1.0 + glow );
    // The sun and the sky as the piece sees them, lying as it lies.
    mat3 lies = mat3( flip * along.x, - along.y, 0.0, flip * along.y, along.x, 0.0, 0.0, 0.0, 1.0 );
    vec3 sun = lies * ( viewMatrix * vec4( waterSunDirection, 0.0 ) ).xyz;
    vec3 sky = lies * ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
    // Each held against the mean the sheet has under that light: a piece adds light and dark, never more or less light.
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
${early ? `    // The square stands where its relief comes nearest to the eye: what the shader writes then lies behind it (\`earlyDepth.ts\`).
    gl_Position.z = - ( projectionMatrix[ 2 ][ 2 ] + projectionMatrix[ 3 ][ 2 ] / ( mvPosition.z + 1.01 * vFpCell.w ) ) * gl_Position.w;` : ''}
  }
}
`;

const fragmentPars = /* glsl */ `
uniform vec3 waterFoamColor;
uniform vec3 waterSunRadiance;
uniform vec3 waterSunDirection;
uniform sampler2D fpSheetA;
uniform sampler2D fpSheetB;
varying vec2 vFpIn;
flat varying vec4 vFpCell;
flat varying vec3 vFpNext;
flat varying vec3 vFpSunA;
flat varying vec3 vFpSunB;
flat varying vec3 vFpSkyA;
flat varying vec3 vFpSkyB;
flat varying vec2 vFpDepth;
varying vec3 vFpLight;
varying float vFpThrough;
varying float vFpFoot;
vec4 fpDice( vec2 at, float own ) {
  vec4 p = fract( vec4( at.xyx, own ) * vec4( 0.1031, 0.1030, 0.0973, 0.1099 ) + own );
  p += dot( p, p.wzxy + 33.33 );
  return fract( ( p.xxyz + p.yzzw ) * p.zywx );
}
`;

const color = (info: PiecesInfo, L: PiecesLook) => /* glsl */ `
vec2 fpIn = vFpIn;
float fpLevel = vFpCell.z;
if ( vFpNext.z > 1.0 ) {
  // A handful of flecks: no rows and no columns, none like the next, and some are missing.
  float fpOwn_ = fract( vFpNext.z );
  vec2 fpAt = ( 0.5 * fpIn + 0.5 ) * floor( vFpNext.z );
  fpAt.x += fpDice( vec2( 71.0, 17.0 * floor( fpAt.y ) ), fpOwn_ ).x;
  vec4 fpFleck = fpDice( 17.0 * floor( fpAt ), fpOwn_ );
  if ( fpFleck.w < ${f(L.spray.misses)} ) discard;
  float fpSize = mix( ${f(L.spray.sizes[0])}, ${f(L.spray.sizes[1])}, fpFleck.x * fpFleck.x );
  fpIn = 2.0 * ( fract( fpAt ) - 0.5 - ( fpFleck.yz - 0.5 ) * ( 1.0 - fpSize ) ) / fpSize;
  float fpTurn = 6.2831853 * fract( 7.0 * fpFleck.w );
  fpIn = vec2( cos( fpTurn ) * fpIn.x - sin( fpTurn ) * fpIn.y, sin( fpTurn ) * fpIn.x + cos( fpTurn ) * fpIn.y );
  if ( max( abs( fpIn.x ), abs( fpIn.y ) ) > 1.0 ) discard;
  fpLevel = min( 4.0, fpLevel - log2( fpSize ) );
}
vec2 fpUv = vFpCell.xy + vec2( 0.5, -0.5 ) * fpIn / vec2( ${f(info.cells[0])}, ${f(info.cells[1])} );
vec4 fpA = textureLod( fpSheetA, fpUv, fpLevel );
vec4 fpB = textureLod( fpSheetB, fpUv, fpLevel );
if ( vFpNext.x > 0.0 ) {
  // On its way to the more torn form, a row down in the sheet.
  vec2 fpOn = fpUv + vec2( 0.0, ${f(1 / info.cells[1])} );
  fpA = mix( fpA, textureLod( fpSheetA, fpOn, fpLevel ), vFpNext.x );
  fpB = mix( fpB, textureLod( fpSheetB, fpOn, fpLevel ), vFpNext.x );
}
// Small in the picture its torn rim is averaged away: give it back, or far pieces are smaller than near ones.
float fpCover = smoothstep( ${f(L.rim[0])}, ${f(L.rim[1])}, fpA.a * ( 1.0 + 0.15 * fpLevel ) - ( vFpNext.z > 1.0 ? smoothstep( 0.2, 1.0, dot( vFpIn, vFpIn ) ) : 0.0 ) - 1.0 + smoothstep( 0.0, 1.0, vFpFoot ) ) * vFpNext.y;
if ( fpCover < 0.05 ) discard;
float fpZ = vFpLight.z + ( 2.0 * fpB.a - 1.0 ) * vFpCell.w;
gl_FragDepth = clamp( 0.5 - 0.5 * ( vFpDepth.x + vFpDepth.y / fpZ ), 0.0, 1.0 );
diffuseColor = vec4( vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) ), fpCover );
`;

/**
 * Its light: the mass's, with the piece's own on top. In place of three's lights, which it doesn't need. The sun by its height and
 * the sky are the flat foam's own, each with its colour: under any light the two are one foam.
 */
const light = (L: PiecesLook) => /* glsl */ `
{
  const vec3 fpWeigh = vec3( 0.2126, 0.7152, 0.0722 );
  vec3 fpSun = ${f(L.sun)} * max( 0.1, waterSunDirection.y ) * waterSunRadiance, fpSky = vec3( 0.0 );
#ifdef USE_ENVMAP
  fpSky = getIBLIrradiance( normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) );
#endif
  float fpAll = dot( fpSun + fpSky, fpWeigh );
  vec3 fpCame = fpSun * vFpLight.x + fpSky * vFpLight.y;
  float fpHere = max( dot( fpCame, fpWeigh ), 1e-3 );
  float fpOwn = ( dot( fpSun, fpWeigh ) * vFpLight.x * ( dot( fpA.rgb, vFpSunA ) + dot( fpB.rgb, vFpSunB ) ) + dot( fpSky, fpWeigh ) * vFpLight.y * ( dot( fpA.rgb, vFpSkyA ) + dot( fpB.rgb, vFpSkyB ) ) ) / fpHere;
  float fpBright = clamp( fpHere / max( fpAll, 1e-3 ), 0.0, 1.1 );
  vec3 fpLit = fpAll * fpCame / fpHere * mix( ${v3(L.shade)}, ${v3(L.lit)}, fpBright ) * mix( 1.0, fpOwn, ${f(L.own)} );
  outgoingLight = diffuseColor.rgb * RECIPROCAL_PI * ( fpLit + vFpThrough * ${v3(L.through.tint)} * waterSunRadiance );
}
#include <opaque_fragment>`;

export class FoamPieces {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  private readonly inputs: { foamPlace: { value: Texture }; foamMove: { value: Texture }; fpUsed: { value: number }; fpCarry: { value: number } };
  /** Whether the pile and its shade are read as they were before their last count and draw. */
  private readonly late = { pile: false, shade: false };

  /** `uniforms` are the water's own (its sun, its foam's colour). */
  constructor(readonly asset: PiecesAsset, uniforms: Record<string, { value: unknown }>, private readonly pile: FoamPile = NO_PILE, look: PiecesLook = PIECES_LOOK, private readonly sky?: FoamSky) {
    const { info } = asset;
    const none = new DataTexture(new Float32Array([0, 0, 0, -1]), 1, 1, RGBAFormat, FloatType);
    none.magFilter = none.minFilter = NearestFilter;
    none.needsUpdate = true;
    this.inputs = { foamPlace: { value: none }, foamMove: { value: none }, fpUsed: { value: 0 }, fpCarry: { value: 0 } };
    const { late } = this;
    const either = (now: Record<string, { value: unknown }>, before: Record<string, { value: unknown }> | undefined, part: 'pile' | 'shade') => Object.fromEntries(Object.entries(now).map(([name, uniform]) => [name, before ? { get value() { return late[part] ? before[name].value : uniform.value; } } : uniform]));
    const lit = { ...either(pile.uniforms, pile.before, 'pile'), ...(pile.shade ? either(pile.shade.uniforms, pile.shade.before, 'shade') : {}) };
    // A square a piece. Its corners come from their number alone, so there is nothing to send but the order they are joined in.
    const geometry = new InstancedBufferGeometry();
    geometry.setIndex(new Uint16BufferAttribute(Array.from({ length: BATCH }, (_, n) => [0, 1, 2, 0, 2, 3].map((k) => 4 * n + k)).flat(), 1));
    geometry.instanceCount = 0;
    const screen = new Vector4(0, 0, 1280, 720);
    // Its alpha is how much of a pixel a piece covers. The picture keeps its own, or the page behind the canvas would shine
    // through every torn edge (a picture saved from the canvas doesn't show that).
    const material = new MeshStandardMaterial({
      color: '#ffffff', roughness: 1, metalness: 0, alphaToCoverage: true,
      blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    });
    material.onBeforeCompile = (shader, renderer) => {
      const early = earlyDepth(renderer?.getContext());
      Object.assign(shader.uniforms, uniforms, lit, this.inputs, { fpSheetA: { value: asset.a }, fpSheetB: { value: asset.b }, fpScreen: { value: screen } });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${vertexPars(info, pile, look)}`)
        .replace('#include <beginnormal_vertex>', vertex)
        .replace('#include <begin_vertex>', 'vec3 transformed = fpPlace.xyz;')
        .replace('#include <project_vertex>', project(info, look, early));
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `${early ? `${EARLY_DEPTH}\n` : ''}#include <common>\n${fragmentPars}`)
        .replace('#include <color_fragment>', color(info, look))
        .replace(/#include <lights_(physical_fragment|fragment_begin|fragment_maps|fragment_end)>/g, '')
        .replace('#include <opaque_fragment>', light(look));
      const haze = hazeLandRoute('front', 'rich');
      if (haze) {
        Object.assign(shader.uniforms, horizonHazeUniforms);
        withHazeLand(shader, { route: haze, pixelToward: VIEW_TOWARD });
      }
    };
    keepCompiledUniforms(material);
    material.customProgramCacheKey = () => `breakline-foam5-pieces-${pile.key}${look === PIECES_LOOK ? '' : JSON.stringify(look)}${hazeLandKey(hazeLandRoute('front', 'rich'))}`;
    onHazeLandChange(() => { material.needsUpdate = true; });
    this.mesh = new Mesh(geometry, material);
    this.mesh.onBeforeRender = (renderer) => { renderer.getCurrentViewport(screen); };
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -0.35;
    this.mesh.name = 'foam-pieces';
  }

  /** The drawing of a motion's pieces, lit by its pile and under `sky`: the water's, or they are another foam than the flat one. The scene's is the surfer's. */
  static of(asset: PiecesAsset, water: Record<string, { value: unknown }>, motion: FoamMotion, look: PiecesLook = PIECES_LOOK, sky?: FoamSky): FoamPieces {
    return new FoamPieces(asset, water, {
      glsl: foamPilePars.replace('int foamPileLevel( vec2 xz, out vec2 cell ) {', (line) => `${line}\n  xz -= fpBack;`) + PILE_SOFT,
      uniforms: motion.pile.uniforms as unknown as FoamPile['uniforms'], before: motion.pile.before as unknown as FoamPile['uniforms'], key: 'live', shade: new FoamShade(water, motion.pile.uniforms, look),
    }, look, sky);
  }

  /**
   * Draw the motion's pieces as its last step left them. Once a picture, before it is drawn. `behind`: from what earlier pictures
   * left, so that the card can work out the corners while it still paints. 'still': the sea made no step since; 'step': one, and
   * the pieces are drawn from the state before it, carried on by their speed.
   */
  follow(motion: FoamMotion, renderer: WebGLRenderer, behind?: 'still' | 'step'): void {
    if (motion.idle) { this.show(undefined); return; }
    const { state: { uniforms, target }, rows } = motion;
    const [place, move] = behind === 'step' ? target.textures : [uniforms.foamPlace.value, uniforms.foamMove.value];
    this.inputs.fpCarry.value = behind === 'step' ? FOAM_STEP : 0;
    this.late.pile = behind === 'step';
    this.late.shade = behind !== undefined;
    this.show(place, move, rows.filled * FOAM_LIVE_WIDTH);
    this.light(renderer);
    const { sky, mesh: { material } } = this;
    if (!sky) return;
    material.envMap = sky.envMap;
    material.envMapIntensity = sky.envMapIntensity;
    material.envMapRotation.copy(sky.envMapRotation);
  }

  /** The light on the pile as it is now; `follow` does it. */
  light(renderer: WebGLRenderer): void {
    this.pile.shade?.draw(renderer);
  }

  /**
   * What to draw from now on: the two textures of 3.3 as the last step left them. Every place is looked at, an empty one costs
   * a read; with `used`, only so many of the first and those of the far fronts at the end.
   */
  show(place: Texture | undefined, move?: Texture, used = Infinity): void {
    if (!place || !move) { this.mesh.geometry.instanceCount = 0; this.mesh.visible = false; return; }
    const { inputs } = this;
    const { width, height } = place.image as { width: number; height: number };
    const all = width * height, some = used + FOAM_FAR_PLACES < all;
    inputs.foamPlace.value = place;
    inputs.foamMove.value = move;
    inputs.fpUsed.value = some ? used : all;
    this.mesh.geometry.instanceCount = Math.ceil((some ? used + FOAM_FAR_PLACES : all) / BATCH);
    this.mesh.visible = true;
  }

  dispose(): void {
    this.pile.shade?.dispose();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.asset.a.dispose();
    this.asset.b.dispose();
  }
}
