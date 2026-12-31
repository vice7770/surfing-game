import { RGFormat, type IUniform, type WebGLRenderTarget } from 'three';
import { FOAM_LIVE_HEIGHT, FOAM_LIVE_WIDTH, FoamPass, foamPiecePars, foamTarget } from './foamState';

/**
 * `?foamNear=on`: the pieces of a picture listed from the nearest to the farthest, and not as they lie in the ring. Every piece is solid and says how far each
 * of its pixels is, so the order changes nothing in the picture; but what lies behind a piece that is there already is thrown away before anything is worked
 * out for it. In the ring's order a pixel of the foam is worked out about three times, near to far little more than once.
 *
 * The order is a coarse one: `SHELLS` shells round the eye, each the same share deeper than the one before, over the distances at which most of the foam that
 * one sees stands. In one shell the ring's order stays. It is counted as the list is: which places of a block are drawn, for each shell, how many there are in
 * the blocks, the rows and the shells before; so the piece number `n` is found in some twenty reads.
 */

/** Four in a texel. */
export const SHELLS = 64;
/** How far the shells reach from the middle of the distances, in their spread (both of the logarithm, weighed by how much of the picture a piece takes). */
const REACH = 2.2;
/** Places in a block: one number says which of them are drawn. */
const BLOCK = 16;
const BLOCKS = FOAM_LIVE_WIDTH / BLOCK, GROUPS = SHELLS / 4;

/** x: how far a piece is, as a logarithm. y: how much of the picture it takes, 0 for one that isn't drawn. */
const EYES = (seen: string) => /* glsl */ `
uniform sampler2D foamPlace;
uniform sampler2D foamMove;
uniform mat4 eyeView;
uniform mat4 eyeProjection;
${foamPiecePars}
${seen}
out vec4 eye;
void main() {
  ivec2 slot = ivec2( gl_FragCoord.xy );
  vec4 place = texelFetch( foamPlace, slot, 0 );
  eye = vec4( 0.0 );
  if ( place.w < 0.0 ) return;
  vec4 eyes = eyeView * vec4( place.xyz, 1.0 );
  float whole, lived, radius = fpRadius( place, texelFetch( foamMove, slot, 0 ), eyes, eyeProjection, whole, lived );
  if ( radius <= 0.0 ) return;
  float size = radius / - eyes.z;
  eye = vec4( log( - eyes.z ), max( 1e-12, size * size ), 0.0, 0.0 );
}
`;

/** A row's sums: how much of the picture its pieces take, and that times their distance and its square. */
const SUMS = /* glsl */ `
uniform sampler2D foamEyes;
out vec4 sums;
void main() {
  sums = vec4( 0.0 );
  for ( int k = 0; k < ${FOAM_LIVE_WIDTH}; k ++ ) {
    vec4 eye = texelFetch( foamEyes, ivec2( k, int( gl_FragCoord.y ) ), 0 );
    sums += eye.y * vec4( 1.0, eye.x, eye.x * eye.x, 0.0 );
  }
}
`;

/** Where the shells begin, and how many there are to one of the logarithm. */
const BITS_VERTEX = /* glsl */ `
uniform sampler2D foamSums;
flat out vec2 fit;
void main() {
  vec4 sums = vec4( 0.0 );
  for ( int k = 0; k < ${FOAM_LIVE_HEIGHT}; k ++ ) sums += texelFetch( foamSums, ivec2( 0, k ), 0 );
  // Held between a tenth of a metre and a kilometre: one broken number among the pieces may spoil the order of a picture, but it never loses a piece.
  float mean = clamp( sums.y / max( 1e-12, sums.x ), -2.0, 7.0 ), wide = clamp( ${REACH.toFixed(1)} * sqrt( max( 0.0, sums.z / max( 1e-12, sums.x ) - mean * mean ) ), 0.02, 9.0 );
  fit = vec2( mean - wide, ${(SHELLS / 2).toFixed(1)} / wide );
  gl_Position = vec4( gl_VertexID == 1 ? 3.0 : - 1.0, gl_VertexID == 2 ? 3.0 : - 1.0, 0.0, 1.0 );
}
`;

/** Which places of a block are drawn, a bit each, for four shells; the next four are `BLOCKS` further on. */
const BITS = /* glsl */ `
uniform sampler2D foamEyes;
flat in vec2 fit;
out vec4 bits;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  int group = at.x / ${BLOCKS}, block = at.x - ${BLOCKS} * group;
  bits = vec4( 0.0 );
  for ( int k = 0; k < ${BLOCK}; k ++ ) {
    vec4 eye = texelFetch( foamEyes, ivec2( ${BLOCK} * block + k, at.y ), 0 );
    if ( eye.y <= 0.0 ) continue;
    float shell = floor( clamp( ( eye.x - fit.x ) * fit.y, 0.0, ${(SHELLS - 1).toFixed(1)} ) ) - 4.0 * float( group );
    bits += float( 1 << k ) * max( vec4( 0.0 ), 1.0 - abs( vec4( shell ) - vec4( 0.0, 1.0, 2.0, 3.0 ) ) );
  }
}
`;

/** GLSL: how many of 16 bits are set. */
export const COUNT_WORDS = /* glsl */ `
int foamOnes( int v ) {
  v = v - ( ( v >> 1 ) & 0x5555 );
  v = ( v & 0x3333 ) + ( ( v >> 2 ) & 0x3333 );
  v = ( v + ( v >> 4 ) ) & 0x0f0f;
  return ( v + ( v >> 8 ) ) & 31;
}
`;
const FOUR_WORDS = /* glsl */ `
vec4 foamFour( vec4 v ) { return vec4( float( foamOnes( int( v.x ) ) ), float( foamOnes( int( v.y ) ) ), float( foamOnes( int( v.z ) ) ), float( foamOnes( int( v.w ) ) ) ); }
`;

/** How many of a shell are drawn in the row before each block. */
const BLOCKS_BEFORE = /* glsl */ `
uniform sampler2D foamBits;
${COUNT_WORDS}${FOUR_WORDS}
out vec4 before;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  int first = at.x - at.x % ${BLOCKS};
  before = vec4( 0.0 );
  for ( int k = first; k < at.x; k ++ ) before += foamFour( texelFetch( foamBits, ivec2( k, at.y ), 0 ) );
}
`;

/** How many of a shell are drawn in all the rows before each, and one more for all. */
const ROWS_BEFORE = /* glsl */ `
uniform sampler2D foamBits;
uniform sampler2D foamBlocks;
${COUNT_WORDS}${FOUR_WORDS}
out vec4 before;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  before = vec4( 0.0 );
  for ( int k = 0; k < at.x; k ++ ) {
    ivec2 last = ivec2( ${BLOCKS} * at.y + ${BLOCKS - 1}, k );
    before += texelFetch( foamBlocks, last, 0 ) + foamFour( texelFetch( foamBits, last, 0 ) );
  }
}
`;

/** How many are drawn in all the shells before each, and one more for all. */
const SHELLS_BEFORE = /* glsl */ `
uniform sampler2D foamRows;
out vec4 before;
void main() {
  float shell = floor( gl_FragCoord.x );
  float sum = 0.0;
  for ( int k = 0; k < ${GROUPS}; k ++ ) sum += dot( texelFetch( foamRows, ivec2( ${FOAM_LIVE_HEIGHT}, k ), 0 ), clamp( vec4( shell - 4.0 * float( k ) ) - vec4( 0.0, 1.0, 2.0, 3.0 ), 0.0, 1.0 ) );
  before = vec4( sum );
}
`;

/** GLSL: `foamNth( n )`, the place in the ring of the drawn piece number `n`, from 0, the nearest shell first; `foamAll()`: how many there are. */
export const foamNearWords = /* glsl */ `
uniform sampler2D foamBits;
uniform sampler2D foamBlocks;
uniform sampler2D foamRows;
uniform sampler2D foamShells;
${COUNT_WORDS}
int foamPick( vec4 v, int k ) { return int( k < 2 ? ( k < 1 ? v.x : v.y ) : ( k < 3 ? v.z : v.w ) ); }
int foamAll() { return int( texelFetch( foamShells, ivec2( ${SHELLS}, 0 ), 0 ).x ); }
int foamNth( int n ) {
  int shell = 0, row = 0, block = 0, at = 0;
  for ( int step_ = ${SHELLS / 2}; step_ > 0; step_ >>= 1 ) if ( int( texelFetch( foamShells, ivec2( shell + step_, 0 ), 0 ).x ) <= n ) shell += step_;
  n -= int( texelFetch( foamShells, ivec2( shell, 0 ), 0 ).x );
  int group = shell / 4, own = shell - 4 * group;
  for ( int step_ = ${FOAM_LIVE_HEIGHT / 2}; step_ > 0; step_ >>= 1 ) if ( foamPick( texelFetch( foamRows, ivec2( row + step_, group ), 0 ), own ) <= n ) row += step_;
  n -= foamPick( texelFetch( foamRows, ivec2( row, group ), 0 ), own );
  group *= ${BLOCKS};
  for ( int step_ = ${BLOCKS / 2}; step_ > 0; step_ >>= 1 ) if ( foamPick( texelFetch( foamBlocks, ivec2( group + block + step_, row ), 0 ), own ) <= n ) block += step_;
  n -= foamPick( texelFetch( foamBlocks, ivec2( group + block, row ), 0 ), own );
  int bits = foamPick( texelFetch( foamBits, ivec2( group + block, row ), 0 ), own );
  for ( int step_ = ${BLOCK / 2}; step_ > 0; step_ >>= 1 ) {
    int low = foamOnes( ( bits >> at ) & ( ( 1 << step_ ) - 1 ) );
    if ( low <= n ) { n -= low; at += step_; }
  }
  return ${FOAM_LIVE_WIDTH} * row + ${BLOCK} * block + at;
}
`;

/** The passes that count the pieces shell by shell, and what `foamNearWords` reads. `inputs`: the pieces and the eye (`foamPlace`, `foamMove`, `eyeView`, `eyeProjection`); `seen`: `foamSeenWords`. */
export function nearPasses(inputs: Record<string, IUniform>, seen: string): { passes: [FoamPass, WebGLRenderTarget, number?][]; uniforms: Record<'foamBits' | 'foamBlocks' | 'foamRows' | 'foamShells', IUniform> } {
  const wide = BLOCKS * GROUPS, eyes = foamTarget(FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, 1), sums = foamTarget(1, FOAM_LIVE_HEIGHT, 1), bits = foamTarget(wide, FOAM_LIVE_HEIGHT, 1), blocks = foamTarget(wide, FOAM_LIVE_HEIGHT, 1), rows = foamTarget(FOAM_LIVE_HEIGHT + 1, GROUPS, 1), shells = foamTarget(SHELLS + 1, 1, 1);
  eyes.texture.format = RGFormat;
  const foamEyes = { value: eyes.texture }, foamBits = { value: bits.texture }, foamBlocks = { value: blocks.texture }, foamRows = { value: rows.texture };
  return {
    passes: [
      [new FoamPass(inputs, EYES(seen)), eyes],
      [new FoamPass({ foamEyes }, SUMS), sums],
      [new FoamPass({ foamEyes, foamSums: { value: sums.texture } }, BITS, { vertex: BITS_VERTEX, triangles: true }), bits, 3],
      [new FoamPass({ foamBits }, BLOCKS_BEFORE), blocks],
      [new FoamPass({ foamBits, foamBlocks }, ROWS_BEFORE), rows],
      [new FoamPass({ foamRows }, SHELLS_BEFORE), shells],
    ],
    uniforms: { foamBits, foamBlocks, foamRows, foamShells: { value: shells.texture } },
  };
}
