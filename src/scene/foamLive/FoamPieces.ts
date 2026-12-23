import { DataTexture, FloatType, InstancedBufferGeometry, Mesh, MeshStandardMaterial, NearestFilter, RGBAFormat, Uint16BufferAttribute, Vector4, type Texture } from 'three';
import { waterHeightPars } from '../WaterSurface';
import { hazeLandKey, hazeLandRoute, onHazeLandChange, VIEW_TOWARD, withHazeLand } from '../water/hazeLand';
import { horizonHazeUniforms } from '../water/horizonHaze';
import { keepCompiledUniforms } from '../water/keptUniforms';
import { kindCells, PIECE_KIND, type PiecesAsset, type PiecesInfo } from './piecesAsset';

/**
 * Draws the engine's single pieces of foam (docs/superpowers/handoffs/2026-12-23-foam-engine-part-5-live-particles.md,
 * "Look"). There is no body, no skin and no mesh behind them: what reads as one torn white mass is these pieces alone.
 *
 * It reads the two textures of 3.3 and keeps nothing: `foamPlace` (x, y, z, age; below 0 an empty place) and `foamMove`
 * (velocity; whole part the kind, fraction radius ÷ 0.5 m).
 *
 * Three things make a mass of them (docs/research/foam-engine/LAWS.md, "How it reads as one white mass"):
 * - They are opaque, write depth and carry a relief, so neighbours cut into each other and nothing is sorted or blended.
 * - The light is the pile's, not the piece's: its slope, how much foam lies over a point, how much toward the sun (3.4). It is
 *   worked out at a piece's corners, where they are in the world, so two pieces that touch are lit alike there. Lit each by
 *   itself, the same pieces are gravel.
 * - They lie along their own way through the pile, so the mass looks combed by the water and not heaped.
 */
export const PIECES_LOOK = {
  /** A piece is drawn so many times its counted size: a torn patch holds less foam than the ball it is counted as (LAWS). */
  drawn: 2.1,
  /** Unless it flies, a piece is drawn no larger than so many times the foam there is deep, and this, m: none stands alone on thin foam (P). */
  most: [0.8, 0.06] as const,
  /** How far it is drawn out along its way, least and most (P; the forms themselves are half as long again as wide). */
  long: [1, 1.7] as const,
  /** Pieces lie along their own way through the pile, give or take so many radians, from this pace, m/s (P). */
  combed: [0.45, 0.4] as const,
  /** How far a piece's relief stands out, share of its radius (P). */
  relief: 0.4,
  /** Its own light and dark, share of what the sheet has of it (P). LAWS says a fifth of all: the stand-in's own contrast is small, so this is more. */
  own: 0.6,
  /** Loose foam that takes the light down by e: toward the sun, up to the sky, m (LAWS: 10 to 15 cm). */
  holds: [0.2, 0.2] as const,
  /** Where foam toward the sun is looked for, m along its way (P). */
  sunward: [0.1, 0.3, 0.6] as const,
  /** Between lumps it is dark: a point so many m under the foam round it, `reach` m away, gets less by e; of the sun and of the sky (P). */
  between: { reach: 0.35, sun: 0.17, sky: 0.09 },
  /** What the deepest foam still gets from the foam round it: of the sun's light, of the sky's (P). */
  least: [0.16, 0.3] as const,
  /** How round the pile's slope is lit: 0 as a wall, 1 from all sides alike (P). */
  wrap: 0.6,
  /** The shaded and the lit side, share of the light on open foam (as the scene's other foam, P). */
  shade: [0.2, 0.3, 0.37] as const,
  lit: [1.15, 1.16, 1.15] as const,
  /** Foam lying this close over the water, m, takes its colour, and is this much of its own light at the water itself (P). */
  water: { over: 0.16, tint: [0.5, 0.72, 0.8] },
  /** Where less loose foam than this lies on the water, m, pieces are torn, and with next to none they are lace (P). */
  thin: 0.13,
  /** The cover at which a pixel begins to be foam and is foam whole: a torn rim is soft, or the cut rounds it (P). */
  rim: [0.12, 0.7] as const,
  /** The sheet is read this many levels finer than its size in the picture: torn, not soft (P). */
  crisp: 1.2,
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
 * `vec4 foamPileAt( vec2 )`, loose foam in each of four layers of height, m³ on a square metre; `float foamLayerAt( vec2 )`,
 * how thick a layer is, m; `vec3 foamSpeedAt( vec2 )`, the foam's mean speed there, m/s.
 */
export interface FoamPile { glsl: string; uniforms: Record<string, { value: unknown }>; key: string }
/** Without one, every piece lies open. */
const NO_PILE: FoamPile = { glsl: 'vec4 foamPileAt( vec2 place ) { return vec4( 0.0 ); } float foamLayerAt( vec2 place ) { return 1.0; } vec3 foamSpeedAt( vec2 place ) { return vec3( 0.0 ); }', uniforms: {}, key: 'open' };

const cellsOf = (info: PiecesInfo, kind: number) => { const { from, count, ages } = kindCells(info, kind); return `vec3( ${f(from)}, ${f(count)}, ${f(ages)} )`; };

/** Each cell's mean light under the six, right, above, eye and left, below, behind. */
const means = ({ pieces }: PiecesInfo) => {
  const by = [...pieces].sort((p, q) => p.cell - q.cell).flatMap(({ light }) => [light.slice(0, 3), light.slice(3)]);
  return `const vec3 fpMeans[ ${by.length} ] = vec3[ ${by.length} ]( ${by.map((v) => v3(v.map((share) => Math.max(0.02, share)))).join(', ')} );`;
};

const vertexPars = (info: PiecesInfo, pile: FoamPile) => /* glsl */ `
uniform highp sampler2D foamPlace;
uniform highp sampler2D foamMove;
uniform vec4 fpScreen;
uniform vec3 waterSunDirection;
${waterHeightPars}
${pile.glsl}
varying vec2 vFpIn; // in the piece, -1 to 1: along it, up from it
flat varying vec4 vFpCell; // the middle of its cell in the sheet, its level, its relief in m
flat varying vec3 vFpSunA; // how much of each of the six lights the sun is, for this piece as it lies
flat varying vec3 vFpSunB;
flat varying vec3 vFpSkyA;
flat varying vec3 vFpSkyB;
flat varying vec2 vFpDepth;
varying float vFpDry; // how far out of the water's colour
varying vec3 vFpLight; // of the sun and of the sky, what comes through to here; distance along the eye's axis
// Loose foam over a point up m over the water, m: its share of its own layer and all the layers higher.
float fpOver( vec2 at, float up ) {
  float layer = up / max( 1e-3, foamLayerAt( at ) );
  return dot( foamPileAt( at ), clamp( vec4( 1.0, 2.0, 3.0, 4.0 ) - layer, 0.0, 1.0 ) );
}
float fpTop( vec2 at ) { return waterHeightAt( at ) + dot( foamPileAt( at ), vec4( 1.0 ) ); }
${means(info)}
float fpHash( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
vec3 fpCells( float kind ) { return kind < 0.5 ? ${cellsOf(info, PIECE_KIND.clump)} : kind < 1.5 ? ${cellsOf(info, PIECE_KIND.crumb)} : kind < 2.5 ? ${cellsOf(info, PIECE_KIND.strand)} : ${cellsOf(info, PIECE_KIND.drop)}; }
`;

const vertex = /* glsl */ `
int fpPiece = gl_InstanceID * ${BATCH} + gl_VertexID / 4;
ivec2 fpAt = ivec2( fpPiece % textureSize( foamPlace, 0 ).x, fpPiece / textureSize( foamPlace, 0 ).x );
vec4 fpPlace = fpAt.y < textureSize( foamPlace, 0 ).y ? texelFetch( foamPlace, fpAt, 0 ) : vec4( 0.0, 0.0, 0.0, -1.0 );
vec4 fpMove = vec4( 0.0 );
vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );
`;

const project = (info: PiecesInfo, L: PiecesLook) => /* glsl */ `
vec4 mvPosition = viewMatrix * vec4( fpPlace.xyz, 1.0 );
gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
float fpAway = - mvPosition.z;
if ( fpPlace.w >= 0.0 && fpAway > ${f(L.near[0])} ) {
  fpMove = texelFetch( foamMove, fpAt, 0 );
  float kind = floor( fpMove.w );
  float radius = fract( fpMove.w ) * ${f(PIECE_WIDE)} * ( kind < 2.5 ? ${f(L.drawn)} : 1.0 ) * smoothstep( ${f(L.near[0])}, ${f(L.near[1])}, fpAway );
  if ( kind < 3.5 && radius > 0.0 ) {
    // How deep the foam is here: a large piece by itself is a heap for its own cell, but not for the next.
    float deep = dot( foamPileAt( fpPlace.xz ), vec4( 1.0 ) );
    vec2 beside = vec2( 0.45, 0.2 );
    deep = min( deep, 0.5 * dot( foamPileAt( fpPlace.xz + beside ) + foamPileAt( fpPlace.xz - beside ), vec4( 1.0 ) ) );
    float flies = max( 0.0, fpPlace.y - waterHeightAt( fpPlace.xz ) - deep - 0.2 );
    if ( kind < 2.5 ) radius = min( radius, ${f(L.most[0])} * deep + ${f(L.most[1])} + flies );
    float own = fpHash( float( fpPiece ) + 0.5 );
    vec3 cells = fpCells( kind );
    // Thin foam is torn foam: at the toe, in the wake, between gusts. So the mass goes over into the water's own flat foam.
    float ragged = clamp( 1.0 - deep / ${f(L.thin)}, 0.0, 1.0 ) * cells.z;
    float cell = cells.x + min( cells.y - 1.0, floor( own * cells.y ) ) + ${f(info.cells[0])} * min( cells.z - 1.0, floor( ragged + 0.6 * ( fract( own * 37.0 ) - 0.5 ) + 0.1 ) * step( 0.1, ragged ) );
    // Foam is drawn out along its way: pieces that go together lie together, and the mass looks combed, not heaped.
    float turn = fract( own * 57.0 ) - 0.5;
    vec3 through = fpMove.xyz - foamSpeedAt( fpPlace.xz );
    vec2 way = ( viewMatrix * vec4( through, 0.0 ) ).xy;
    float goes = length( way );
    turn = goes > ${f(L.combed[1])} ? atan( way.y, way.x ) + 2.0 * ${f(L.combed[0])} * turn : 6.2831853 * turn;
    vec2 along = vec2( cos( turn ), sin( turn ) );
    vec2 corner = vec2( gl_VertexID % 4 == 0 || gl_VertexID % 4 == 3 ? -1.0 : 1.0, gl_VertexID % 4 < 2 ? -1.0 : 1.0 );
    vFpIn = corner;
    // Seen from the other side it is another piece.
    float flip = fract( own * 23.0 ) < 0.5 ? -1.0 : 1.0;
    float out_ = sqrt( mix( ${f(L.long[0])}, ${f(L.long[1])}, smoothstep( 0.5, 3.0, goes ) * fract( own * 91.0 ) ) );
    vec2 off = radius * ( corner.x * out_ * along + corner.y / out_ * vec2( - along.y, along.x ) );
    float pixels = radius * projectionMatrix[ 1 ][ 1 ] / fpAway * 0.5 * fpScreen.w;
    float level = clamp( log2( ${f(info.pixels / 2)} / max( pixels, 0.5 ) ) - ${f(L.crisp)}, 0.0, 4.0 );
    vFpCell = vec4( ( vec2( mod( cell, ${f(info.cells[0])} ), floor( cell / ${f(info.cells[0])} ) ) + 0.5 ) / vec2( ${f(info.cells[0])}, ${f(info.cells[1])} ), level, radius * ${f(L.relief)} );
    vFpIn.x *= flip;
    vec3 world = fpPlace.xyz + ( vec4( off, 0.0, 0.0 ) * viewMatrix ).xyz;
    // The pile's light where this corner is: how it slopes there, and the foam over it and toward the sun.
    vec2 at = world.xz;
    float up = max( 0.0, world.y - waterHeightAt( at ) );
    vFpDry = smoothstep( 0.0, ${f(L.water.over)}, up );
    vec2 reach = vec2( ${f(L.between.reach)}, 0.0 );
    vec4 round_ = vec4( fpTop( at - reach ), fpTop( at + reach ), fpTop( at - reach.yx ), fpTop( at + reach.yx ) );
    vec3 slope = normalize( vec3( round_.x - round_.y, ${f(+(2 * L.between.reach).toFixed(3))}, round_.z - round_.w ) );
    float sunk = max( 0.0, 0.25 * dot( round_, vec4( 1.0 ) ) - world.y );
    float sunless = 0.0;
    ${L.sunward.map((far) => `{ vec3 there = world + ${f(far)} * waterSunDirection; sunless += ${f(1 / L.sunward.length)} * fpOver( there.xz, max( 0.0, there.y - waterHeightAt( there.xz ) ) ); }`).join(' ')}
    float skyless = fpOver( at, up );
    float faces = ( dot( slope, waterSunDirection ) + ${f(L.wrap)} ) / ( max( 0.2, waterSunDirection.y ) + ${f(L.wrap)} );
    faces = 0.5 * ( faces + sqrt( faces * faces + 0.04 ) ); // to nothing without a corner
    vFpLight = vec3( min( 1.25, faces ) * mix( ${f(L.least[0])}, 1.0, exp( ${f(-1 / L.holds[0])} * sunless - ${f(1 / L.between.sun)} * sunk ) ), ( 0.65 + 0.35 * slope.y ) * mix( ${f(L.least[1])}, 1.0, exp( ${f(-1 / L.holds[1])} * skyless - ${f(1 / L.between.sky)} * sunk ) ), mvPosition.z );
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
  }
}
`;

const fragmentPars = /* glsl */ `
uniform vec3 waterFoamColor;
uniform vec3 waterSunRadiance;
uniform sampler2D fpSheetA;
uniform sampler2D fpSheetB;
varying vec2 vFpIn;
flat varying vec4 vFpCell;
flat varying vec3 vFpSunA;
flat varying vec3 vFpSunB;
flat varying vec3 vFpSkyA;
flat varying vec3 vFpSkyB;
flat varying vec2 vFpDepth;
varying vec3 vFpLight;
varying float vFpDry;
`;

const color = (info: PiecesInfo, L: PiecesLook) => /* glsl */ `
vec2 fpUv = vFpCell.xy + vec2( 0.5, -0.5 ) * vFpIn / vec2( ${f(info.cells[0])}, ${f(info.cells[1])} );
vec4 fpA = textureLod( fpSheetA, fpUv, vFpCell.z );
// Small in the picture its torn rim is averaged away: give it back, or far pieces are smaller than near ones.
float fpCover = smoothstep( ${f(L.rim[0])}, ${f(L.rim[1])}, fpA.a * ( 1.0 + 0.15 * vFpCell.z ) );
if ( fpCover < 0.05 ) discard;
vec4 fpB = textureLod( fpSheetB, fpUv, vFpCell.z );
float fpZ = vFpLight.z + ( 2.0 * fpB.a - 1.0 ) * vFpCell.w;
gl_FragDepth = clamp( 0.5 - 0.5 * ( vFpDepth.x + vFpDepth.y / fpZ ), 0.0, 1.0 );
diffuseColor = vec4( vec3( max( waterFoamColor.r, max( waterFoamColor.g, waterFoamColor.b ) ) ), fpCover );
`;

/** Its light: the mass's, with the piece's own on top. In place of three's lights, which it doesn't need. */
const light = (L: PiecesLook) => /* glsl */ `
{
  const vec3 fpWeigh = vec3( 0.2126, 0.7152, 0.0722 );
  vec3 fpWhite = diffuseColor.rgb * RECIPROCAL_PI * 0.85 * mix( vec3( dot( waterSunRadiance, fpWeigh ) ), waterSunRadiance, 0.12 );
#ifdef USE_ENVMAP
  fpWhite += diffuseColor.rgb * RECIPROCAL_PI * dot( getIBLIrradiance( normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ), fpWeigh );
#endif
  float fpPile = 0.62 * vFpLight.x + 0.38 * vFpLight.y;
  float fpOwn = ( 0.62 * vFpLight.x * ( dot( fpA.rgb, vFpSunA ) + dot( fpB.rgb, vFpSunB ) ) + 0.38 * vFpLight.y * ( dot( fpA.rgb, vFpSkyA ) + dot( fpB.rgb, vFpSkyB ) ) ) / max( fpPile, 1e-3 );
  float fpBright = clamp( fpPile, 0.0, 1.1 );
  outgoingLight = fpWhite * mix( ${v3(L.shade)}, ${v3(L.lit)}, fpBright ) * mix( ${v3(L.water.tint)}, vec3( 1.0 ), vFpDry ) * mix( 1.0, fpOwn, ${f(L.own)} );
}
#include <opaque_fragment>`;

export class FoamPieces {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  private readonly inputs: { foamPlace: { value: Texture }; foamMove: { value: Texture } };

  /** `uniforms` are the water's own (its sun, its foam's colour). */
  constructor(readonly asset: PiecesAsset, uniforms: Record<string, { value: unknown }>, pile: FoamPile = NO_PILE, look: PiecesLook = PIECES_LOOK) {
    const { info } = asset;
    const none = new DataTexture(new Float32Array([0, 0, 0, -1]), 1, 1, RGBAFormat, FloatType);
    none.magFilter = none.minFilter = NearestFilter;
    none.needsUpdate = true;
    this.inputs = { foamPlace: { value: none }, foamMove: { value: none } };
    // A square a piece. Its corners come from their number alone, so there is nothing to send but the order they are joined in.
    const geometry = new InstancedBufferGeometry();
    geometry.setIndex(new Uint16BufferAttribute(Array.from({ length: BATCH }, (_, n) => [0, 1, 2, 0, 2, 3].map((k) => 4 * n + k)).flat(), 1));
    geometry.instanceCount = 0;
    const screen = new Vector4(0, 0, 1280, 720);
    const material = new MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, alphaToCoverage: true });
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, pile.uniforms, this.inputs, { fpSheetA: { value: asset.a }, fpSheetB: { value: asset.b }, fpScreen: { value: screen } });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${vertexPars(info, pile)}`)
        .replace('#include <beginnormal_vertex>', vertex)
        .replace('#include <begin_vertex>', 'vec3 transformed = fpPlace.xyz;')
        .replace('#include <project_vertex>', project(info, look));
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${fragmentPars}`)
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
    material.customProgramCacheKey = () => `breakline-foam3-pieces-${pile.key}${look === PIECES_LOOK ? '' : JSON.stringify(look)}${hazeLandKey(hazeLandRoute('front', 'rich'))}`;
    onHazeLandChange(() => { material.needsUpdate = true; });
    this.mesh = new Mesh(geometry, material);
    this.mesh.onBeforeRender = (renderer) => { renderer.getCurrentViewport(screen); };
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -0.35;
    this.mesh.name = 'foam-pieces';
  }

  /** What to draw from now on: the two textures of 3.3 as the last step left them. Every place is looked at; an empty one costs a read. */
  show(place: Texture | undefined, move?: Texture): void {
    if (!place || !move) { this.mesh.geometry.instanceCount = 0; this.mesh.visible = false; return; }
    this.inputs.foamPlace.value = place;
    this.inputs.foamMove.value = move;
    const { width, height } = place.image as { width: number; height: number };
    this.mesh.geometry.instanceCount = Math.ceil((width * height) / BATCH);
    this.mesh.visible = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.asset.a.dispose();
    this.asset.b.dispose();
  }
}
