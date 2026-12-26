import { AdditiveBlending, HalfFloatType, LinearFilter, Vector2, Vector4, type IUniform, type Texture, type WebGLRenderTarget, type WebGLRenderer } from 'three';
import { waterFoldPars } from '../water/waterFold';
import { longCount } from './foamLong';
import { FOAM_FAR_PLACES, FOAM_LIVE_HEIGHT, FOAM_LIVE_PLACES, FOAM_LIVE_WIDTH, FOAM_STEP, FoamPass, foamPiecePars, foamTarget, type FoamState } from './foamState';
import { steepLook } from '../water/steepGlsl';

/**
 * The pile (contract 3.4): how much loose foam lies in each small place over the water, in four layers of height. Four
 * things are worked out for it on the card each step:
 *
 * - **the face**: how each row's mass lies along the wave's own face, from the crest down;
 * - **the map**: every row of `foamFront` (3.2) drawn as a strip across its front, so that a place knows how far ahead of
 *   the crest it lies, how long and deep the mass there should be, its pace and its eddies;
 * - **the rows**: the pieces counted into eight rows of height a cell, with their speed; and from that the push out of what is too full;
 * - **the pile**: the eight rows summed into four layers, for the births and for the look.
 *
 * All stand on one flat grid that follows the eye in four sizes of cell, 25 cm within 16 m of its middle, then 50 cm, 1 m and
 * 2 m out to 128 m. Whoever reads it doesn't see that: `foamPileAt( xz )` takes the finest that holds the place.
 */
export const FOAM_PILE_CELLS = 128;
export const FOAM_PILE_LEVELS = 4;
/** The side of the smallest cell, m. */
export const FOAM_PILE_CELL = 0.25;
/** A layer's thickness over the mean depth of the mass there, and the least it is, m; away from every front it is `FOAM_LAYER_ELSEWHERE`. */
export const FOAM_LAYER_SHARE = 0.6;
export const FOAM_LAYER_LEAST = 0.03;
export const FOAM_LAYER_ELSEWHERE = 0.08;
/** The rows of the motion's own grid: two to each of the first two layers, one to the next two, and two tall ones above. */
const ROWS = 8;
/** The heights of the rows' middles and their thickness, in layers. */
const ROW_MIDDLE = [0.25, 0.75, 1.25, 1.75, 2.5, 3.5, 5.25, 7.75];
const ROW_TALL = [0.5, 0.5, 0.5, 0.5, 1, 1, 2.5, 2.5];

/**
 * The balls round the pieces of a cubic metre of loose foam add up to this many cubic metres. Balls alone would be packed at
 * 0.6; the pieces are torn patches with holes that lie into each other, and it takes this many to cover the mass about five deep
 * (the advisor's strip: 0.42 of the width cubed is what a piece stands for).
 */
export const FOAM_PACKED = 1.25;

/** Rows of `foamFront` the card can take, four texels each. */
export const FOAM_FRONT_ROWS = 4096;

/** What the pieces read of the water: `WaterSurface.materialUniforms`, or a made-up sea in the same form. */
export interface FoamWaterUniforms {
  waterSurface: IUniform<Texture | null>;
  waterFlow: IUniform<Texture | null>;
  /** The sand's height, m. A sea without it is deep. */
  waterBed?: IUniform<Texture | null>;
  waterGrid: IUniform<Vector4>;
  waterGridSize: IUniform<Vector2>;
  /** The Peeling tube's: its wave itself, in place of the map's heights (`foamLanes.ts`). */
  foamLanes?: IUniform<Texture>;
  foamLanesFrom?: IUniform<Vector4>;
  /** The Canyon's steep face (`SteepUniforms`), which stands in the picture alone; read only while it is on (`steepLook`). */
  steepHead?: IUniform<Float32Array>;
  steepLane?: IUniform<Float32Array>;
  steepShown?: IUniform<number>;
  steepTop?: IUniform<Vector2>;
}

/** What the wave asks for (3.2): a float texture four texels wide, a row a place on the breaking line, and how many rows count. */
export interface FoamFrontUniforms {
  foamFront: IUniform<Texture | null>;
  foamFrontRows: IUniform<number>;
}

/**
 * GLSL: the water under a place. `foamWater` holds, a node of the sea's grid, height, how fast it rises, and its flow along x
 * and z. The height is the smooth surface the Rich water draws (`waterCubic`), so that foam lies on what is seen; and it is
 * the water of the pieces' own moment, `foamWaterLag` seconds before the sea's last state.
 */
export const foamWaterPars = /* glsl */ `
uniform sampler2D foamWater;
uniform float foamWaterLag;
uniform vec4 waterGrid;
uniform vec2 waterGridSize;
${waterFoldPars}
vec4 foamWaterAt( vec2 xz, out vec2 slope ) {
  vec2 g = ( xz - waterGrid.xy ) / waterGrid.z;
  g.y = clamp( g.y, 0.0, waterGridSize.y - 1.001 );
  ivec2 c = ivec2( floor( g ) );
  vec2 t = g - vec2( c ), t2 = t * t, t3 = t2 * t;
  vec4 wx = 0.5 * vec4( - t3.x + 2.0 * t2.x - t.x, 3.0 * t3.x - 5.0 * t2.x + 2.0, - 3.0 * t3.x + 4.0 * t2.x + t.x, t3.x - t2.x );
  vec4 wz = 0.5 * vec4( - t3.y + 2.0 * t2.y - t.y, 3.0 * t3.y - 5.0 * t2.y + 2.0, - 3.0 * t3.y + 4.0 * t2.y + t.y, t3.y - t2.y );
  vec4 dx = 0.5 * vec4( - 3.0 * t2.x + 4.0 * t.x - 1.0, 9.0 * t2.x - 10.0 * t.x, - 9.0 * t2.x + 8.0 * t.x + 1.0, 3.0 * t2.x - 2.0 * t.x );
  vec4 dz = 0.5 * vec4( - 3.0 * t2.y + 4.0 * t.y - 1.0, 9.0 * t2.y - 10.0 * t.y, - 9.0 * t2.y + 8.0 * t.y + 1.0, 3.0 * t2.y - 2.0 * t.y );
  vec4 w = vec4( 0.0 );
  slope = vec2( 0.0 );
  for ( int j = 0; j < 4; j ++ ) for ( int i = 0; i < 4; i ++ ) {
    // Mirrored past the sides, held at its ends across the shore, as the drawn water is.
    float column = float( c.x + i - 1 );
    vec4 node = texelFetch( foamWater, clamp( ivec2( int( waterFoldX( column ) + 0.5 ), c.y + j - 1 ), ivec2( 0 ), ivec2( waterGridSize ) - 1 ), 0 );
    float high = node.x - foamWaterLag * node.y;
    w.x += wx[ i ] * wz[ j ] * high;
    slope += vec2( dx[ i ] * wz[ j ], wx[ i ] * dz[ j ] ) * high;
    if ( i == 1 || i == 2 ) if ( j == 1 || j == 2 ) w.yzw += ( i == 1 ? 1.0 - t.x : t.x ) * ( j == 1 ? 1.0 - t.y : t.y ) * vec3( node.y, waterFoldSign( column ) * node.z, node.w );
  }
  slope /= waterGrid.z;
  return w;
}
`;

/** GLSL: the sand under a place, m. Needs `foamWaterPars`. */
export const foamBedPars = /* glsl */ `
uniform sampler2D waterBed;
float foamBedAt( vec2 xz ) {
  if ( textureSize( waterBed, 0 ).x < 2 ) return - 1000.0;
  vec2 g = ( xz - waterGrid.xy ) / waterGrid.z;
  g = clamp( vec2( waterFoldX( g.x ), g.y ), vec2( 0.0 ), waterGridSize - 1.0 );
  ivec2 c = min( ivec2( floor( g ) ), ivec2( waterGridSize ) - 2 );
  vec2 t = g - vec2( c );
  return mix( mix( texelFetch( waterBed, c, 0 ).r, texelFetch( waterBed, c + ivec2( 1, 0 ), 0 ).r, t.x ),
    mix( texelFetch( waterBed, c + ivec2( 0, 1 ), 0 ).r, texelFetch( waterBed, c + ivec2( 1, 1 ), 0 ).r, t.x ), t.y );
}
`;

const N = `${FOAM_PILE_CELLS}.0`;
/** GLSL: which size of cell holds a place, and where that is in a sheet of 2 x 2 sizes. */
const LEVELS = /* glsl */ `
/** The four sizes of cell: the first cell's corner (x, z) and a cell's side. */
uniform vec4 foamPileFrom[ ${FOAM_PILE_LEVELS} ];
/** The finest size that holds a place with two cells to spare, and the place in its cells; ${FOAM_PILE_LEVELS} when none does. */
int foamPileLevel( vec2 xz, out vec2 cell ) {
  for ( int level = 0; level < ${FOAM_PILE_LEVELS}; level ++ ) {
    cell = ( xz - foamPileFrom[ level ].xy ) / foamPileFrom[ level ].z;
    if ( all( greaterThan( cell, vec2( 2.0 ) ) ) && all( lessThan( cell, vec2( ${N} - 2.0 ) ) ) ) return level;
  }
  return ${FOAM_PILE_LEVELS};
}
vec2 foamPileTile( int level ) { return vec2( float( level & 1 ), float( level >> 1 ) ) * ${N}; }
`;

/**
 * GLSL for whoever reads the pile, the look too. Uniforms: `FoamPile.uniforms`.
 * - \`vec4 foamPileAt( vec2 xz )\`: the loose foam in each of the four layers, lowest first, m3 on a square metre (so: metres).
 *   Their sum is how high the foam stands over the water; the fourth also holds all that lies higher.
 * - \`float foamLayerAt( vec2 xz )\`: how thick a layer is there, m.
 * - \`vec3 foamSpeedAt( vec2 xz )\`: the foam's mean speed there, m/s over the ground (x, up, z); 0 where there is none.
 * - \`float foamPileUnder( vec4 pile, float layer, float over )\`: how much of it lies below a height over the water.
 */
export const foamPilePars = /* glsl */ `
uniform sampler2D foamPile;
uniform sampler2D foamMap;
uniform sampler2D foamHeap;
${LEVELS}
vec4 foamPileAt( vec2 xz ) {
  vec2 cell;
  int level = foamPileLevel( xz, cell );
  // Beyond the grid nothing is counted, and there are only the far fronts' pieces: they lie in foam.
  return level == ${FOAM_PILE_LEVELS} ? vec4( ${FOAM_LAYER_ELSEWHERE} ) : textureLod( foamPile, ( foamPileTile( level ) + cell ) / ( 2.0 * ${N} ), 0.0 );
}
float foamLayerOf( vec4 map ) {
  return map.w < 1e-4 ? ${FOAM_LAYER_ELSEWHERE} : mix( ${FOAM_LAYER_ELSEWHERE}, max( ${FOAM_LAYER_LEAST}, ${FOAM_LAYER_SHARE} * map.y / map.w ), smoothstep( 0.0, 0.15, map.w ) );
}
float foamLayerAt( vec2 xz ) {
  vec2 cell;
  int level = foamPileLevel( xz, cell );
  return level == ${FOAM_PILE_LEVELS} ? ${FOAM_LAYER_ELSEWHERE} : foamLayerOf( textureLod( foamMap, ( foamPileTile( level ) + cell ) / ( 2.0 * ${N} ), 0.0 ) );
}
vec3 foamSpeedAt( vec2 xz ) {
  vec2 cell;
  int level = foamPileLevel( xz, cell );
  if ( level == ${FOAM_PILE_LEVELS} ) return vec3( 0.0 );
  vec4 heap = textureLod( foamHeap, ( foamPileTile( level ) + cell ) / ( 2.0 * ${N} ), 0.0 );
  return heap.xyz / max( heap.w, 1e-3 );
}
float foamPileUnder( vec4 pile, float layer, float over ) {
  return dot( pile, clamp( vec4( over / layer ) - vec4( 0.0, 1.0, 2.0, 3.0 ), 0.0, 1.0 ) );
}
`;

/** GLSL: the eight rows of height, in layers. */
const ROW_PARS = /* glsl */ `
const float ROW_TALL[ ${ROWS} ] = float[ ${ROWS} ]( ${ROW_TALL.map((v) => v.toFixed(2)).join(', ')} );
const float ROW_MIDDLE[ ${ROWS} ] = float[ ${ROWS} ]( ${ROW_MIDDLE.map((v) => v.toFixed(2)).join(', ')} );
/** A height in layers counted in rows. */
float foamRow( float u ) { return u < 2.0 ? 2.0 * u : u < 4.0 ? 2.0 + u : 6.0 + ( u - 4.0 ) / 2.5; }
/** A size of cell and a row: where their sheet lies in the picture of all rows. */
vec2 foamRowTile( int level, float row ) { return vec2( float( level ), row ) * ${N}; }
const vec2 ROW_SHEET = vec2( ${FOAM_PILE_LEVELS}.0, ${ROWS}.0 ) * ${N};
`;

/** GLSL for the motion: the rows' two pictures, read at a place in cells and rows. */
export const foamRowsPars = /* glsl */ `
uniform sampler2D foamRows;
uniform sampler2D foamPush;
${ROW_PARS}
vec4 foamRowsRead( sampler2D sheet, int level, vec2 cell, float row ) {
  float y = clamp( row - 0.5, 0.0, ${ROWS - 1}.0 );
  float low = min( floor( y ), ${ROWS - 2}.0 );
  vec4 a = textureLod( sheet, ( foamRowTile( level, low ) + cell ) / ROW_SHEET, 0.0 );
  vec4 b = textureLod( sheet, ( foamRowTile( level, low + 1.0 ) + cell ) / ROW_SHEET, 0.0 );
  return mix( a, b, y - low );
}
`;

/**
 * How deep a front's foam lies, over its depth at the crest (LAWS.md, "Lens"): `u` is 1 at the crest and 0 at the toe. From the balance of its
 * own push, its weight and the water's drag: blunt at the toe, nearly even behind it. `FOAM_LENS`: its mean over the front's length, with what lies behind the crest.
 */
export const FOAM_LENS = 0.87;
export const foamLawPars = /* glsl */ `
float foamLaw( float u ) { return u <= 0.0 ? 0.0 : ( sqrt( u ) - 0.4 * u ) / 0.6; }
`;

/** Places along the face a row's profile is worked out at, from the crest to `FACE_REACH` lengths of its mass. */
const FACE_STEPS = 16;
const FACE_REACH = 1.6;
/** Each front has a block of 4 x 4 texels, so many blocks side by side. */
const FACE_WIDE = 64;

/**
 * GLSL: how the mass lies along the wave's own face (docs/research/foam-engine/START.md, 4): a place \`s\` metres from the crest down
 * the face lies less far ahead of it on the ground. x: how far ahead that is, m. y: how much deeper than in the mean the foam is
 * there, straight up. z: the cosine of the face's angle. w: the mass's length along the face. \`long_\`: the row's own length.
 */
export const foamFacePars = /* glsl */ `
uniform sampler2D foamFace;
vec4 foamFaceStep( int row, int k ) { return texelFetch( foamFace, ivec2( row % ${FACE_WIDE}, row / ${FACE_WIDE} ) * 4 + ivec2( k & 3, k >> 2 ), 0 ); }
vec4 foamFaceAt( int row, float s, float long_ ) {
  float u = s / ( ${FACE_REACH} * long_ ) * ${FACE_STEPS - 1}.0;
  if ( u <= 0.0 ) return vec4( s, foamFaceStep( row, 0 ).yzw );
  int k = min( int( u ), ${FACE_STEPS - 2} );
  vec4 a = foamFaceStep( row, k ), b = foamFaceStep( row, k + 1 );
  return vec4( b.x + max( 0.0, s - ${FACE_REACH} * long_ ), b.yzw ) + min( 0.0, u - float( k + 1 ) ) * ( b - a );
}
/** The way down the face to a place that lies \`ahead\` m before the crest on the ground. */
float foamFaceAlong( int row, float ahead, float long_ ) {
  if ( ahead <= 0.0 ) return ahead;
  float one = ${FACE_REACH} * long_ / ${FACE_STEPS - 1}.0, from = 0.0, to = foamFaceStep( row, ${FACE_STEPS - 1} ).x;
  if ( ahead >= to ) return ${FACE_REACH} * long_ + ahead - to;
  int low = 0, high = ${FACE_STEPS - 1};
  for ( int n = 0; n < 4 && high - low > 1; n ++ ) {
    int k = ( low + high ) >> 1;
    float there = foamFaceStep( row, k ).x;
    if ( ahead < there ) { high = k; to = there; } else { low = k; from = there; }
  }
  return ( float( low ) + ( ahead - from ) / max( 1e-4, to - from ) ) * one;
}
`;

/** One point a front, that works out its whole profile once; the fragments only write it down. */
const FACE_VERTEX = /* glsl */ `
${foamLawPars}
uniform sampler2D foamFront;
/** 1: along the face. 0: laid level ahead of the crest. */
uniform float along;
${foamWaterPars}
flat out vec4 aheads[ 4 ];
flat out vec4 thicks[ 4 ];
flat out vec4 cosines[ 4 ];
flat out float reaches;
void main() {
  int row = gl_VertexID;
  gl_Position = vec4( ( vec2( float( row % ${FACE_WIDE} ), float( row / ${FACE_WIDE} ) ) + 0.5 ) / ${FACE_WIDE}.0 * 2.0 - 1.0, 0.0, 1.0 );
  gl_PointSize = 4.0;
  for ( int k = 0; k < 4; k ++ ) aheads[ k ] = thicks[ k ] = cosines[ k ] = vec4( 0.0 );
  reaches = 0.0;
  vec4 crest = texelFetch( foamFront, ivec2( 0, row ), 0 );
  float high = texelFetch( foamFront, ivec2( 1, row ), 0 ).z;
  float long_ = texelFetch( foamFront, ivec2( 2, row ), 0 ).y;
  float since = texelFetch( foamFront, ivec2( 3, row ), 0 ).y;
  if ( long_ <= 0.0 ) return;
  float one = ${FACE_REACH} * long_ / ${FACE_STEPS - 1}.0;
  float ahead[ ${FACE_STEPS} ], steep[ ${FACE_STEPS} ], drops[ ${FACE_STEPS} ];
  float x = 0.0, top_ = 0.0, steepest = 0.0, reach = long_;
  for ( int k = 0; k < ${FACE_STEPS}; k ++ ) {
    vec2 slope;
    float y = foamWaterAt( crest.xy + crest.zw * x, slope ).x;
    float falls = max( 0.0, - dot( slope, crest.zw ) ) * along;
    if ( k == 0 ) top_ = y;
    drops[ k ] = k == 0 ? 0.0 : max( drops[ k - 1 ], top_ - y );
    steepest = max( steepest, falls );
    ahead[ k ] = x;
    steep[ k ] = falls;
    // Half a step with this slope, the other half with the one found there.
    float half_ = 0.5 * one / sqrt( 1.0 + falls * falls );
    foamWaterAt( crest.xy + crest.zw * ( x + half_ ), slope );
    falls = max( 0.0, - dot( slope, crest.zw ) ) * along;
    x += one / sqrt( 1.0 + falls * falls );
  }
  // Foam that starts at the crest can't be further down than it can have fallen since the crest broke. \`since\` counts from the
  // landing and is negative before it: a lip lands 0.6 of the root of the height after the crest breaks, a thin one on a very steep face after 0.36.
  if ( along > 0.5 ) {
    float broke = max( 0.0, since + mix( 0.6, 0.36, smoothstep( 1.0, 1.7, steepest ) ) * sqrt( high ) );
    float deepest = 0.2 * high + 4.905 * broke * broke;
    for ( int k = 1; k < ${FACE_STEPS}; k ++ ) if ( drops[ k ] > deepest ) {
      reach = min( reach, max( 0.3, ( float( k ) - ( drops[ k ] - deepest ) / max( 1e-4, drops[ k ] - drops[ k - 1 ] ) ) * one ) );
      break;
    }
  }
  // Thin where the face is steep, thick where it is flat, the same foam in all.
  float even = 0.0, leans = 0.0;
  for ( int k = 0; k < ${FACE_STEPS}; k ++ ) {
    float s = float( k ) * one / reach;
    float lens = foamLaw( 1.0 - s );
    float thick = along > 0.5 ? 1.0 / max( 0.3, steep[ k ] / sqrt( 1.0 + steep[ k ] * steep[ k ] ) ) : 1.0;
    if ( k == 0 ) lens *= 0.5;
    even += lens;
    leans += lens * thick;
    float cosine = 1.0 / sqrt( 1.0 + steep[ k ] * steep[ k ] );
    aheads[ k >> 2 ][ k & 3 ] = ahead[ k ];
    thicks[ k >> 2 ][ k & 3 ] = thick / cosine;
    cosines[ k >> 2 ][ k & 3 ] = cosine;
  }
  for ( int k = 0; k < 4; k ++ ) thicks[ k ] *= even / leans;
  reaches = reach;
}
`;
const FACE_FRAGMENT = /* glsl */ `
flat in vec4 aheads[ 4 ];
flat in vec4 thicks[ 4 ];
flat in vec4 cosines[ 4 ];
flat in float reaches;
out vec4 face;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy ) & 3;
  face = vec4( aheads[ at.y ][ at.x ], thicks[ at.y ][ at.x ], cosines[ at.y ][ at.x ], reaches );
}
`;

const MAP_VERTEX = /* glsl */ `
uniform sampler2D foamFront;
${LEVELS}
/** The same at all corners, and so all over; \`flat\` would make the card's driver sort the corners first. */
out vec4 mass;
out vec4 runs;
out vec2 tile;
out float line;
out vec2 at;
out vec2 strip;
void main() {
  // A strip of two triangles for each row and each size of cell.
  int quad = gl_VertexID / 6;
  int corner = gl_VertexID - 6 * quad;
  int level = quad & ${FOAM_PILE_LEVELS - 1};
  int row = quad / ${FOAM_PILE_LEVELS};
  line = float( row );
  vec4 crest = texelFetch( foamFront, ivec2( 0, row ), 0 );
  vec4 wave = texelFetch( foamFront, ivec2( 1, row ), 0 );
  mass = texelFetch( foamFront, ivec2( 2, row ), 0 );
  vec4 own = texelFetch( foamFront, ivec2( 3, row ), 0 );
  gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
  runs = vec4( crest.zw * wave.y, mass.w, own.z );
  at = strip = tile = vec2( 0.0 );
  if ( wave.x <= 0.0 || mass.x < 1e-4 || mass.y <= 0.0 ) return;
  vec2 side = vec2( corner == 1 || corner == 2 || corner == 4 ? 1.0 : - 1.0, corner == 2 || corner == 4 || corner == 5 ? 1.0 : 0.0 );
  float cellSide = foamPileFrom[ level ].z;
  float wide = max( wave.x, cellSide );
  float back = mass.y + 1.0 + cellSide, ahead = 1.6 * mass.y + 1.0 + cellSide;
  strip = vec2( side.x, mix( - back, ahead, side.y ) );
  vec2 place = crest.xy + crest.zw * strip.y + vec2( crest.w, - crest.z ) * strip.x * wide;
  at = ( place - foamPileFrom[ level ].xy ) / cellSide;
  tile = foamPileTile( level );
  gl_Position = vec4( ( tile + at ) / ${N} - 1.0, 0.0, 1.0 );
}
`;

const MAP_FRAGMENT = /* glsl */ `
in vec4 mass;
in vec4 runs;
in vec2 tile;
in float line;
in vec2 at;
in vec2 strip;
layout( location = 0 ) out vec4 place;
layout( location = 1 ) out vec4 going;
${foamFacePars}
void main() {
  if ( any( lessThan( at, vec2( 0.0 ) ) ) || any( greaterThan( at, vec2( ${N} ) ) ) ) discard;
  // Neighbouring rows share a place between them; of two fronts the nearer one counts more.
  float s = strip.y / mass.y;
  float w = max( 0.0, 1.0 - abs( strip.x ) ) / ( 1.0 + s * s );
  w *= clamp( strip.y + mass.y + 1.0, 0.0, 1.0 ) * clamp( 1.6 * mass.y + 1.0 - strip.y, 0.0, 1.0 );
  int row = int( line + 0.5 );
  float down = foamFaceAlong( row, strip.y, mass.y );
  vec4 lies = foamFaceAt( row, down, mass.y );
  place = vec4( down, mass.z * mass.y / max( 0.1, lies.w ) * lies.y, lies.w, 1.0 ) * w;
  going = runs * w;
}
`;

const COUNT_VERTEX = /* glsl */ `
uniform sampler2D foamPlace;
uniform sampler2D foamMove;
uniform sampler2D foamOver;
uniform sampler2D foamMap;
${foamPiecePars}
${foamWaterPars}
${LEVELS}
${ROW_PARS}
float foamLayerOf( vec4 map );
flat out vec4 carried;
flat out vec2 share;
flat out vec2 corner;
flat out vec2 part;
flat out vec4 tiles;
void main() {
  // A piece lies between two rows and fills both with one point: they are two pictures. A second point where two sizes of cell meet: there it counts in both.
  int slot = gl_VertexID >> 1;
  ivec2 at = ivec2( slot % ${FOAM_LIVE_WIDTH}, slot / ${FOAM_LIVE_WIDTH} );
  // The moving pass has left how high it is over the water: that costs one look, not the sixteen of the smooth water.
  float over = at.y >= ${FOAM_LIVE_HEIGHT - FOAM_FAR_PLACES / FOAM_LIVE_WIDTH} ? - 1000.0 : texelFetch( foamOver, at, 0 ).x;
  gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
  gl_PointSize = 2.0;
  carried = vec4( 0.0 );
  corner = part = share = vec2( 0.0 );
  tiles = vec4( 0.0 );
  // Empty; and the pieces of the far fronts are a picture: they have no weight.
  if ( over < - 900.0 ) return;
  vec4 place = texelFetch( foamPlace, at, 0 );
  // Nor has spray: it is drops, no foam.
  if ( foamKind( texelFetch( foamMove, at, 0 ) ) > 2.5 ) return;
  vec2 cell;
  int level = foamPileLevel( place.xz, cell );
  if ( level == ${FOAM_PILE_LEVELS} ) return;
  if ( ( gl_VertexID & 1 ) != 0 ) {
    // Whoever reads or smooths just inside one size also reads a few cells beyond its border: they have to be whole.
    float edge = min( min( cell.x, cell.y ), ${N} - max( cell.x, cell.y ) );
    if ( edge < 7.0 && level < ${FOAM_PILE_LEVELS - 1} ) level += 1;
    else if ( level > 0 ) {
      vec2 fine = ( place.xz - foamPileFrom[ level - 1 ].xy ) / foamPileFrom[ level - 1 ].z;
      if ( any( lessThan( fine, vec2( - 1.0 ) ) ) || any( greaterThan( fine, vec2( ${N} + 1.0 ) ) ) ) return;
      level -= 1;
    } else return;
    cell = ( place.xz - foamPileFrom[ level ].xy ) / foamPileFrom[ level ].z;
  }
  float layer = foamLayerOf( textureLod( foamMap, ( foamPileTile( level ) + clamp( cell, 0.5, ${N} - 0.5 ) ) / ( 2.0 * ${N} ), 0.0 ) );
  vec2 slope;
  if ( over < - 400.0 ) over = place.y - foamWaterAt( place.xz, slope ).x;
  float y = max( foamRow( over / layer ) - 0.5, 0.0 );
  if ( y > ${ROWS}.0 ) return;
  y = min( y, ${ROWS - 1}.0 );
  float k = floor( y );
  share = vec2( ( 1.0 - y + k ) / ROW_TALL[ int( k ) ], ( y - k ) / ROW_TALL[ min( int( k ) + 1, ${ROWS - 1} ) ] );
  vec4 move = texelFetch( foamMove, at, 0 );
  float radius = foamRadius( move );
  float cellSide = foamPileFrom[ level ].z;
  float fill = ${(4.18879 / FOAM_PACKED).toFixed(5)} * radius * radius * radius / ( cellSide * cellSide );
  tiles = vec4( foamRowTile( level, k ), foamPileTile( level ) );
  carried = vec4( move.xyz * fill, fill );
  vec2 low = floor( cell - 0.5 );
  part = cell - 0.5 - low;
  corner = foamRowTile( level, k ) + low;
  gl_Position = vec4( ( corner + 1.0 ) / ROW_SHEET * 2.0 - 1.0, 0.0, 1.0 );
}
`;

/** The map's layer thickness, for programs that don't take the whole of `foamPilePars`. */
const LAYER_OF = /* glsl */ `
float foamLayerOf( vec4 map ) {
  return map.w < 1e-4 ? ${FOAM_LAYER_ELSEWHERE} : mix( ${FOAM_LAYER_ELSEWHERE}, max( ${FOAM_LAYER_LEAST}, ${FOAM_LAYER_SHARE} * map.y / map.w ), smoothstep( 0.0, 0.15, map.w ) );
}
`;

const COUNT_POINTS = COUNT_VERTEX.replace('float foamLayerOf( vec4 map );', LAYER_OF);

const COUNT_FRAGMENT = /* glsl */ `
uniform sampler2D foamMap;
flat in vec4 carried;
flat in vec2 share;
flat in vec2 corner;
flat in vec2 part;
flat in vec4 tiles;
/** What lies in a row, and what the same pieces have in the row above it. */
layout( location = 0 ) out vec4 sum;
layout( location = 1 ) out vec4 above;
${LAYER_OF}
void main() {
  vec2 cell = floor( gl_FragCoord.xy - tiles.xy );
  if ( any( lessThan( cell, vec2( 0.0 ) ) ) || any( greaterThan( cell, vec2( ${N} - 1.0 ) ) ) ) discard;
  vec2 w = mix( 1.0 - part, part, floor( gl_FragCoord.xy - corner ) );
  // By the layers of the cell it falls into, not by its own: whoever sums the rows multiplies with the cell's, and beside the front they are thinner.
  vec4 all = carried * w.x * w.y / foamLayerOf( texelFetch( foamMap, ivec2( tiles.zw + cell ), 0 ) );
  sum = all * share.x;
  above = all * share.y;
}
`;

/** GLSL: does the next finer size of cell count what lies in this one? */
const COVERED = /* glsl */ `
bool covered( int level, ivec2 cell ) {
  if ( level == 0 ) return false;
  vec2 middle = foamPileFrom[ level ].xy + ( vec2( cell ) + 0.5 ) * foamPileFrom[ level ].z;
  vec2 fine = ( middle - foamPileFrom[ level - 1 ].xy ) / foamPileFrom[ level - 1 ].z;
  return all( greaterThan( fine, vec2( 2.0 ) ) ) && all( lessThan( fine, vec2( ${N} - 2.0 ) ) );
}
`;

const PILE_FRAGMENT = /* glsl */ `
uniform sampler2D counted;
uniform sampler2D countedAbove;
uniform sampler2D foamMap;
${LEVELS}
${ROW_PARS}
${LAYER_OF}
layout( location = 0 ) out vec4 pile;
/** All the foam in the cell (w, m) and what it carries along: its speed times w. */
layout( location = 1 ) out vec4 heap;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  ivec2 tile = at / ${FOAM_PILE_CELLS};
  ivec2 cell = at - tile * ${FOAM_PILE_CELLS};
  int level = tile.x + 2 * tile.y;
  float layer = foamLayerOf( texelFetch( foamMap, at, 0 ) );
  float row[ ${ROWS} ];
  heap = vec4( 0.0 );
  vec4 below = vec4( 0.0 );
  for ( int k = 0; k < ${ROWS}; k ++ ) {
    ivec2 from = ivec2( level, k ) * ${FOAM_PILE_CELLS} + cell;
    vec4 there = layer * ROW_TALL[ k ] * ( texelFetch( counted, from, 0 ) + below );
    below = texelFetch( countedAbove, from, 0 );
    row[ k ] = there.w;
    heap += there;
  }
  pile = vec4( row[ 0 ] + row[ 1 ], row[ 2 ] + row[ 3 ], row[ 4 ], row[ 5 ] + row[ 6 ] + row[ 7 ] );
}
`;

const SMOOTH_FRAGMENT = /* glsl */ `
uniform sampler2D raw;
uniform sampler2D rawHeap;
${LEVELS}
${COVERED}
layout( location = 0 ) out vec4 pile;
layout( location = 1 ) out vec4 heap;
vec4 at( sampler2D raw, int level, ivec2 cell ) {
  cell = clamp( cell, ivec2( 0 ), ivec2( ${FOAM_PILE_CELLS - 1} ) );
  if ( ! covered( level, cell ) ) return texelFetch( raw, ivec2( level & 1, level >> 1 ) * ${FOAM_PILE_CELLS} + cell, 0 );
  // The four finer cells that lie in this one, which hold its pieces.
  vec2 fine = ( foamPileFrom[ level ].xy + vec2( cell ) * foamPileFrom[ level ].z - foamPileFrom[ level - 1 ].xy ) / foamPileFrom[ level - 1 ].z;
  ivec2 c = ivec2( ( level - 1 ) & 1, ( level - 1 ) >> 1 ) * ${FOAM_PILE_CELLS} + ivec2( floor( fine + 0.5 ) );
  return 0.25 * ( texelFetch( raw, c, 0 ) + texelFetch( raw, c + ivec2( 1, 0 ), 0 ) + texelFetch( raw, c + ivec2( 0, 1 ), 0 ) + texelFetch( raw, c + ivec2( 1, 1 ), 0 ) );
}
void main() {
  ivec2 here = ivec2( gl_FragCoord.xy );
  ivec2 tile = here / ${FOAM_PILE_CELLS};
  ivec2 cell = here - tile * ${FOAM_PILE_CELLS};
  int level = tile.x + 2 * tile.y;
  pile = heap = vec4( 0.0 );
  for ( int i = - 1; i <= 1; i ++ ) for ( int j = - 1; j <= 1; j ++ ) {
    float w = float( ( 2 - abs( i ) ) * ( 2 - abs( j ) ) ) / 16.0;
    pile += w * at( raw, level, cell + ivec2( i, j ) );
    heap += w * at( rawHeap, level, cell + ivec2( i, j ) );
  }
}
`;

const PUSH_FRAGMENT = /* glsl */ `
uniform sampler2D counted;
uniform sampler2D countedAbove;
uniform sampler2D foamMap;
/** How hard full boxes push (m2/s2 a fill over full), how hard half full ones hold together, the most either gives, m/s2, and what share of a box loose foam fills when it is full. */
uniform vec4 foamStiff;
${LEVELS}
${ROW_PARS}
${LAYER_OF}
layout( location = 0 ) out vec4 push;
/** The rows as the motion reads them: both counts in one. */
layout( location = 1 ) out vec4 rows;
vec4 rowAt( ivec2 at ) { return texelFetch( counted, at, 0 ) + ( at.y >= ${FOAM_PILE_CELLS} ? texelFetch( countedAbove, at - ivec2( 0, ${FOAM_PILE_CELLS} ), 0 ) : vec4( 0.0 ) ); }
float pressure( float fill ) { fill /= foamStiff.w; return fill > 1.0 ? foamStiff.x * ( fill - 1.0 ) : - 4.0 * foamStiff.y * fill * ( 1.0 - fill ); }
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  ivec2 tile = at / ${FOAM_PILE_CELLS};
  ivec2 cell = at - tile * ${FOAM_PILE_CELLS};
  int level = tile.x, k = tile.y;
  push = rows = vec4( 0.0 );
  // Deep inside the next finer size nobody reads this one.
  if ( level > 0 ) {
    vec2 fine = ( foamPileFrom[ level ].xy + ( vec2( cell ) + 0.5 ) * foamPileFrom[ level ].z - foamPileFrom[ level - 1 ].xy ) / foamPileFrom[ level - 1 ].z;
    if ( all( greaterThan( fine, vec2( 8.0 ) ) ) && all( lessThan( fine, vec2( ${N} - 8.0 ) ) ) ) return;
  }
#define FULL( offset ) rowAt( at + offset ).w
  rows = rowAt( at );
  float mid = rows.w;
  // At the end of the grid nothing pushes.
  float w = cell.x > 0 ? FULL( ivec2( - 1, 0 ) ) : mid;
  float e = cell.x < ${FOAM_PILE_CELLS - 1} ? FULL( ivec2( 1, 0 ) ) : mid;
  float n = cell.y > 0 ? FULL( ivec2( 0, - 1 ) ) : mid;
  float s = cell.y < ${FOAM_PILE_CELLS - 1} ? FULL( ivec2( 0, 1 ) ) : mid;
  float d = k > 0 ? FULL( ivec2( 0, - ${FOAM_PILE_CELLS} ) ) : mid;
  float u = k < ${ROWS - 1} ? FULL( ivec2( 0, ${FOAM_PILE_CELLS} ) ) : 0.0;
  if ( mid + w + e + n + s + d + u < 0.002 ) return;
  float side = 2.0 * foamPileFrom[ level ].z;
  float layer = foamLayerOf( texelFetch( foamMap, ivec2( level & 1, level >> 1 ) * ${FOAM_PILE_CELLS} + cell, 0 ) );
  float tall = ( ( k < ${ROWS - 1} ? ROW_MIDDLE[ k + 1 ] : 10.25 ) - ( k > 0 ? ROW_MIDDLE[ k - 1 ] : - 0.25 ) ) * layer;
  push.xyz = - vec3( ( pressure( e ) - pressure( w ) ) / side, ( pressure( u ) - pressure( d ) ) / tall, ( pressure( s ) - pressure( n ) ) / side );
  // One large piece can fill a thin row more than twice: that must not shoot it off.
  push.xyz *= min( 1.0, foamStiff.z / max( 1e-3, length( push.xyz ) ) );
}
`;

const WATER_FRAGMENT = /* glsl */ `
uniform sampler2D waterSurface;
uniform sampler2D waterFlow;
uniform sampler2D was;
uniform vec4 waterGrid;
/** The grid of \`was\` (its corner), the seconds since, and 1 when it can be used. */
uniform vec4 before;
uniform vec2 waterGridSize;
out vec4 water;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  float height = texelFetch( waterSurface, at, 0 ).r;
  ivec2 old = at + ivec2( floor( ( waterGrid.xy - before.xy ) / waterGrid.z + 0.5 ) );
  bool known = before.w > 0.5 && old.x >= 0 && old.y >= 0 && old.x < int( waterGridSize.x ) && old.y < int( waterGridSize.y );
  float rise = known ? ( height - texelFetch( was, old, 0 ).x ) / before.z : 0.0;
  water = vec4( height, clamp( rise, - 12.0, 12.0 ), texelFetch( waterFlow, at, 0 ).rg );
}
`;

/**
 * The corners of the four sizes of cell round (x, z). Each stands on whole cells of the next larger size, so that the
 * grid never swims under the foam and four small cells always fill a large one.
 */
export function pileCorners(x: number, z: number, into: Vector4[], smallest = FOAM_PILE_CELL): Vector4[] {
  for (let level = 0; level < FOAM_PILE_LEVELS; level += 1) {
    const cell = smallest * 2 ** level;
    const step = 2 * cell;
    const half = (FOAM_PILE_CELLS / 2) * cell;
    into[level].set(Math.round((x - half) / step) * step, Math.round((z - half) / step) * step, cell, 0);
  }
  return into;
}

/** CPU twins of `foamRow` and of the rows' share of a height, for the tests. */
export function foamRow(layers: number): number {
  return layers < 2 ? 2 * layers : layers < 4 ? 2 + layers : 6 + (layers - 4) / 2.5;
}
export const FOAM_ROW_MIDDLE: readonly number[] = ROW_MIDDLE;
export const FOAM_ROW_TALL: readonly number[] = ROW_TALL;

/**
 * GLSL for `?foamPile=two`: the pile stands for the moment its pieces were counted for, `foamPileOlder` seconds before (or, below 0,
 * after) the step that reads it. Whoever reads the rows looks where the foam was then.
 */
const OLDER = 'uniform float foamPileOlder;';
const OVER_AHEAD = 'uniform float foamOverAhead;';

/** `?foamPile=two`: every program of the pile that counts ahead or looks back, made out of today's. */
function overTwoSteps(source: string, changes: [string, string][]): string {
  return changes.reduce((text, [from, to]) => {
    if (text.split(from).length !== 2) throw new Error(`the pile over two steps: not one place for "${from}"`);
    return text.replace(from, () => to);
  }, source);
}
const countAhead = (vertex: string) => overTwoSteps(vertex, [
  ['void main() {', 'uniform float foamCountAhead;\nvoid main() {'],
  // Where it will be at the middle of the steps that read the count. Its height over the water stays.
  ['vec4 place = texelFetch( foamPlace, at, 0 );', 'vec4 place = texelFetch( foamPlace, at, 0 );\n  place.xz += foamCountAhead * texelFetch( foamMove, at, 0 ).xz;'],
]);
/** The tent over three cells leans by `d` cells: its middle moves by just that, for up to half a cell. */
const SMOOTH_OLDER = overTwoSteps(SMOOTH_FRAGMENT, [
  ['void main() {', `${OLDER}\nvoid main() {`],
  ['pile = heap = vec4( 0.0 );', `pile = heap = vec4( 0.0 );
  vec4 runs = at( rawHeap, level, cell );
  vec2 d = clamp( foamPileOlder * runs.xz / max( 1e-3, runs.w ) / foamPileFrom[ level ].z, - 0.45, 0.45 );`],
  ['float w = float( ( 2 - abs( i ) ) * ( 2 - abs( j ) ) ) / 16.0;', `vec2 lean = vec2( i, j ) * d;
    float w = ( float( 2 - abs( i ) ) - 2.0 * lean.x ) * ( float( 2 - abs( j ) ) - 2.0 * lean.y ) / 16.0;`],
]);
/**
 * The same for a piece of the motion: the rows by its own speed. And the height it leaves for the next count is the one at the moment that
 * count is for, by its speed over the water's own rise: else the push up and down, the stiffest of all, answers that much late.
 */
export const motionOlder = (fragment: string): string => overTwoSteps(fragment, [
  ['void main() {', `${OLDER}\n${OVER_AHEAD}\nvoid main() {`],
  ['    if ( row < 8.0 ) {\n', '    if ( row < 8.0 ) {\n      cell -= foamPileOlder * v.xz / foamPileFrom[ level ].z;\n'],
  ['  nextOver = nextPlace.y - floats - step_ * ( water.y + dot( slope, v.xz ) );', '  nextOver = nextPlace.y - floats - step_ * ( water.y + dot( slope, v.xz ) ) + foamOverAhead * ( v.y - water.y - dot( slope, v.xz ) );'],
]);

/** How the pile is worked out over two steps: what a step does, and how old the count is that it reads. */
export type PileStep = 'whole' | 'count' | 'smooth';
/** From this far off the count's own middle the eye has jumped, m: then everything is worked out at once. */
const PILE_JUMP = 4;

export class FoamPile {
  /** `?foamPile=two`: the pieces are counted in one step, summed, smoothed and pushed in the next. The measuring page turns it off and on. */
  two: boolean;
  /** What the last step did; none after a start, a pause or a jump. */
  private last?: PileStep;
  private readonly middle = new Vector2();
  private water?: WebGLRenderTarget;
  private waterWas?: WebGLRenderTarget;
  private readonly passes: Record<'water' | 'face' | 'map' | 'count' | 'pile' | 'smooth' | 'push', FoamPass>;
  /** The count for a long step (`foamLong.ts`), once somebody asked for it. */
  private long?: FoamPass;
  private readonly map = foamTarget(2 * FOAM_PILE_CELLS, 2 * FOAM_PILE_CELLS, 2, HalfFloatType, LinearFilter);
  private readonly face = foamTarget(4 * FACE_WIDE, (4 * FOAM_FRONT_ROWS) / FACE_WIDE, 1);
  /** What the pieces fill: their own row, and in the second picture the row above it. */
  private readonly rows = foamTarget(FOAM_PILE_LEVELS * FOAM_PILE_CELLS, ROWS * FOAM_PILE_CELLS, 2, HalfFloatType);
  /** The push, and the rows with both counts in one. */
  private readonly push = foamTarget(FOAM_PILE_LEVELS * FOAM_PILE_CELLS, ROWS * FOAM_PILE_CELLS, 2, HalfFloatType, LinearFilter);
  private readonly raw = foamTarget(2 * FOAM_PILE_CELLS, 2 * FOAM_PILE_CELLS, 2, HalfFloatType);
  private readonly pile = foamTarget(2 * FOAM_PILE_CELLS, 2 * FOAM_PILE_CELLS, 2, HalfFloatType, LinearFilter);
  private readonly from = Array.from({ length: FOAM_PILE_LEVELS }, () => new Vector4());
  /** Over two steps: the grid and the map the count stands on, until the readers take them over. */
  private readonly countFrom: Vector4[];
  private readonly countMap?: WebGLRenderTarget;
  /** Seconds the count looks ahead, and how much older than its moment it is when it is read. */
  private readonly countAhead: IUniform<number> = { value: 0 };
  readonly older: IUniform<number> = { value: 0 };
  /** And how far the next count will look ahead: this step's pieces leave their height for it. */
  readonly overAhead: IUniform<number> = { value: 0 };
  private readonly mapOfCount: IUniform<Texture | null> = { value: null };
  /** What `foamPilePars` needs. */
  readonly uniforms: { foamPile: IUniform<Texture>; foamMap: IUniform<Texture>; foamHeap: IUniform<Texture>; foamPileFrom: IUniform<Vector4[]> };
  /** What `foamWaterPars` needs. */
  readonly waterUniforms: { foamWater: IUniform<Texture | null>; foamWaterLag: IUniform<number>; waterGrid: IUniform<Vector4>; waterGridSize: IUniform<Vector2> };
  /** The motion's own: the rows with their speeds, the push, and where each place's front runs and how its eddies are. */
  readonly inner: Record<'foamRows' | 'foamPush' | 'foamGoing' | 'foamFace', IUniform<Texture>>;
  /** 1: a front lies along the wave's face, thin where that is steep. 0: laid level. */
  readonly along: IUniform<number> = { value: 1 };
  /** Push and hold, m2/s2, the most they give, m/s2, and what counts as full (see `PUSH_FRAGMENT`). */
  readonly stiff = new Vector4(40, 3, 30, 1);
  /** The side of the smallest cell, m; the grid reaches 512 of them each way. */
  cell = FOAM_PILE_CELL;

  constructor(state: FoamState, private readonly sea: FoamWaterUniforms, private readonly front: FoamFrontUniforms, readonly canTwo = false) {
    this.two = canTwo;
    this.countFrom = canTwo ? this.from.map(() => new Vector4()) : this.from;
    this.countMap = canTwo ? foamTarget(2 * FOAM_PILE_CELLS, 2 * FOAM_PILE_CELLS, 2, HalfFloatType, LinearFilter) : undefined;
    this.uniforms = { foamPile: { value: this.pile.textures[0] }, foamMap: { value: this.map.textures[0] }, foamHeap: { value: this.pile.textures[1] }, foamPileFrom: { value: this.from } };
    const { steepHead, steepLane, steepShown, steepTop } = sea;
    this.waterUniforms = {
      foamWater: { value: null }, foamWaterLag: { value: 0 }, waterGrid: sea.waterGrid, waterGridSize: sea.waterGridSize,
      // The tube's wave, or the Canyon's steep face: no sea has both.
      ...(sea.foamLanes ? { foamLanes: sea.foamLanes, foamLanesFrom: sea.foamLanesFrom } : steepLook.on && steepHead ? { steepHead, steepLane, steepShown, steepTop } : {}),
    };
    this.inner = { foamRows: { value: this.push.textures[1] }, foamPush: { value: this.push.textures[0] }, foamGoing: { value: this.map.textures[1] }, foamFace: { value: this.face.texture } };
    const { foamMap, foamPileFrom } = this.uniforms;
    const { foamFace } = this.inner;
    const on = { foamMap: canTwo ? this.mapOfCount : foamMap, foamPileFrom: canTwo ? { value: this.countFrom } : foamPileFrom };
    const counts = { counted: { value: this.rows.textures[0] }, countedAbove: { value: this.rows.textures[1] } };
    const points = (vertex: string) => ({ vertex, blending: AdditiveBlending });
    this.passes = {
      water: new FoamPass({
        waterSurface: sea.waterSurface, waterFlow: sea.waterFlow, waterGrid: sea.waterGrid, waterGridSize: sea.waterGridSize, was: { value: null }, before: { value: new Vector4() },
      }, WATER_FRAGMENT),
      face: new FoamPass({ ...this.waterUniforms, foamFront: front.foamFront, along: this.along }, FACE_FRAGMENT, { vertex: FACE_VERTEX }),
      map: new FoamPass({ foamFront: front.foamFront, foamPileFrom: canTwo ? { value: this.from } : foamPileFrom, foamFace }, MAP_FRAGMENT, { ...points(MAP_VERTEX), triangles: true }),
      count: new FoamPass({ ...state.uniforms, foamOver: state.over, ...this.waterUniforms, ...on, ...(canTwo ? { foamCountAhead: this.countAhead } : {}) }, COUNT_FRAGMENT, points((canTwo ? countAhead : String)(COUNT_POINTS))),
      pile: new FoamPass({ ...counts, ...on }, PILE_FRAGMENT),
      smooth: new FoamPass({ raw: { value: this.raw.textures[0] }, rawHeap: { value: this.raw.textures[1] }, foamPileFrom, ...(canTwo ? { foamPileOlder: this.older } : {}) }, canTwo ? SMOOTH_OLDER : SMOOTH_FRAGMENT),
      push: new FoamPass({ ...counts, ...on, foamStiff: { value: this.stiff } }, PUSH_FRAGMENT),
    };
  }

  /** A new state of the sea, `seconds` after the last one: its heights, how fast they rise, its flow. */
  takeWater(renderer: WebGLRenderer, seconds: number): void {
    const { x: nx, y: nz } = this.sea.waterGridSize.value;
    const { uniforms } = this.passes.water;
    const before = uniforms.before.value as Vector4;
    this.waterUniforms.foamWaterLag.value = 0;
    if (!this.water || this.water.width !== nx || this.water.height !== nz) {
      this.water?.dispose();
      this.waterWas?.dispose();
      this.water = foamTarget(nx, nz, 1);
      this.waterWas = foamTarget(nx, nz, 1);
      before.w = 0;
    }
    [this.water, this.waterWas] = [this.waterWas!, this.water];
    before.z = seconds;
    // A sea that starts again has no last height.
    if (!(seconds > 0)) before.w = 0;
    uniforms.was.value = this.waterWas.texture;
    this.passes.water.draw(renderer, this.water, { clear: true });
    const grid = this.sea.waterGrid.value;
    before.set(grid.x, grid.y, seconds, 1);
    this.waterUniforms.foamWater.value = this.water.texture;
  }

  readyLong(): void {
    this.long ??= new FoamPass({ ...this.passes.count.uniforms, foamHalf: { value: 0 } }, COUNT_FRAGMENT, { vertex: longCount(COUNT_POINTS), blending: AdditiveBlending });
  }

  /** Lay the grid round (x, z), draw the fronts into it and count the first `places` pieces; with `half`, each where it will be after so many seconds. `both`: draw with the other of the two countings once, too. */
  count(renderer: WebGLRenderer, x: number, z: number, places = FOAM_LIVE_PLACES, half = 0, both = false): void {
    if (this.canTwo) { this.countOverTwo(renderer, x, z, places); return; }
    pileCorners(x, z, this.from, this.cell);
    const { passes } = this;
    const fronts = Math.min(FOAM_FRONT_ROWS, this.front.foamFrontRows.value);
    passes.face.draw(renderer, this.face, { points: fronts, clear: true });
    passes.map.draw(renderer, this.map, { points: 6 * FOAM_PILE_LEVELS * fronts, clear: true });
    if (this.long) this.long.uniforms.foamHalf.value = half;
    const count = half > 0 && this.long ? this.long : passes.count, other = count === passes.count ? this.long : passes.count;
    if (both) other?.draw(renderer, this.rows, { points: 2 * places, clear: true });
    count.draw(renderer, this.rows, { points: 2 * places, clear: true });
    passes.pile.draw(renderer, this.raw, { clear: true });
    passes.smooth.draw(renderer, this.pile, { clear: true });
    passes.push.draw(renderer, this.push, { clear: true });
  }

  /** A start, a pause or another sea: the next step works out everything at once. */
  startAnew(): void { this.last = undefined; }

  /**
   * `?foamPile=two`. It goes by the foam's own steps, not by pictures: a picture that is left out or that takes two steps can't
   * lose a count or count twice. The fronts' map is new in every step; the count is for the middle of the steps that read it.
   */
  private countOverTwo(renderer: WebGLRenderer, x: number, z: number, places: number): void {
    const jumped = Math.max(Math.abs(x - this.middle.x), Math.abs(z - this.middle.y)) > PILE_JUMP;
    const now: PileStep = !this.two || this.last === undefined || jumped ? 'whole' : this.last === 'count' ? 'smooth' : 'count';
    const { passes } = this;
    const fronts = Math.min(FOAM_FRONT_ROWS, this.front.foamFrontRows.value);
    const map = (target: WebGLRenderTarget, from: Vector4[]) => {
      passes.map.uniforms.foamPileFrom.value = from;
      passes.map.material.uniformsNeedUpdate = true;
      passes.map.draw(renderer, target, { points: 6 * FOAM_PILE_LEVELS * fronts, clear: true });
    };
    const count = (ahead: number) => {
      this.middle.set(x, z);
      pileCorners(x, z, this.countFrom, this.cell);
      // All at once: the readers' cells and the count's are the same, and one map does, as today.
      if (now === 'whole') { take(); map(this.map, this.from); }
      // Most often the eye still has the same cells, and the readers' map of this step will do: the next step uses it before it is drawn anew.
      const same = now === 'whole' || this.countFrom.every((corner, level) => corner.equals(this.from[level]));
      if (!same) map(this.countMap!, this.countFrom);
      this.mapOfCount.value = (same ? this.map : this.countMap!).textures[0];
      this.countAhead.value = ahead;
      passes.count.draw(renderer, this.rows, { points: 2 * places, clear: true });
    };
    const take = () => this.from.forEach((corner, level) => corner.copy(this.countFrom[level]));
    const push = () => {
      take();
      passes.pile.draw(renderer, this.raw);
      passes.push.draw(renderer, this.push);
    };
    passes.face.draw(renderer, this.face, { points: fronts });
    // Read in this step alone, or in the next one too, while the pieces of that one are counted.
    if (now === 'whole') { count(this.two ? 0.5 * FOAM_STEP : 0); push(); this.older.value = this.two ? -0.5 * FOAM_STEP : 0; }
    // Counted here, read one and two steps from here.
    else if (now === 'smooth') { push(); this.older.value = -0.5 * FOAM_STEP; }
    else this.older.value = 0.5 * FOAM_STEP;
    if (now !== 'whole') map(this.map, this.from);
    // The readers' own, moved on to this step; it needs what the last count left, so it goes before the next one.
    passes.smooth.draw(renderer, this.pile);
    if (now === 'count') count(1.5 * FOAM_STEP);
    // After a count only a jump of the eye counts again in the next step, and then for half a step.
    this.overAhead.value = !this.two ? 0 : now === 'count' ? 0.5 * FOAM_STEP : 1.5 * FOAM_STEP;
    this.last = now;
  }

  /** The passes and their targets by name (the measuring page times them). */
  get parts(): { passes: Record<string, FoamPass>; targets: Record<string, WebGLRenderTarget | undefined> } {
    return { passes: this.long ? { ...this.passes, countLong: this.long } : this.passes, targets: { water: this.water, face: this.face, map: this.map, count: this.rows, pile: this.raw, smooth: this.pile, push: this.push } };
  }

  dispose(): void {
    for (const target of [this.water, this.waterWas, this.face, this.map, this.countMap, this.rows, this.push, this.raw, this.pile]) target?.dispose();
    for (const pass of [...Object.values(this.passes), this.long]) pass?.dispose();
  }
}
