import { Matrix4, type IUniform, type PerspectiveCamera, type Texture, type WebGLRenderer, type WebGLRenderTarget } from 'three';
import { waterHeightPars } from '../WaterSurface';
import { steepLook } from '../water/steepGlsl';
import { foamPilePars, type FoamPile } from './foamFill';
import { COUNT_WORDS, foamNearWords, nearPasses } from './foamNear';
import { PILE_SOFT } from './foamShade';
import { FOAM_LIVE_HEIGHT, FOAM_LIVE_WIDTH, FoamPass, foamPasses, foamPiecePars, foamTarget } from './foamState';
import { withSteepHeights } from './steepHeights';

/** What `foamSeenWords` needs of `PIECES_LOOK`. */
export interface SeenLook {
  readonly drawn: number;
  readonly life: readonly [number, number, number];
  readonly near: readonly [number, number];
  readonly spray: { readonly most: number };
}
const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

/**
 * GLSL: a piece's radius, m, as it is drawn before the foam round it has a say; 0 for one that isn't drawn: gone, not yet there, too near the eye, mist, or out
 * of the picture. `eyes`: its place seen from the eye. `whole`: how much of itself it is, `lived`: the share of its life that is over. Needs `foamPiecePars`.
 */
export const foamSeenWords = (L: SeenLook) => /* glsl */ `
float fpRadius( vec4 place, vec4 move, vec4 eyes, mat4 projection, out float whole, out float lived ) {
  float away = - eyes.z, kind = foamKind( move );
  whole = lived = 0.0;
  // Mist (4) is not drawn yet; splash (5) is a drop until it has a row of its own in the sheet.
  if ( place.w < 0.0 || away <= ${f(L.near[0])} || ( kind >= 3.5 && kind <= 4.5 ) ) return 0.0;
  lived = place.w / max( 1e-3, foamLife( move ) );
  // Born small and gone small: nothing pops up and nothing blinks out.
  whole = smoothstep( ${f(L.near[0])}, ${f(L.near[1])}, away ) * mix( 0.25, 1.0, smoothstep( 0.0, ${f(L.life[0])}, place.w ) ) * ( 1.0 - smoothstep( ${f(L.life[2])}, 1.0, lived ) );
  float radius = foamRadius( move ) * ( kind < 2.5 ? ${f(L.drawn)} : 1.0 ) * whole;
  // Out of the picture, however it lies, opens or sinks: nothing is looked up for it.
  float room = 4.0 * radius + ${f(+(0.3 + 2.4 * L.spray.most).toFixed(3))};
  vec4 clip = projection * eyes;
  bool seen = all( lessThan( abs( clip.xy ), clip.ww + room * ( 1.0 + vec2( projection[ 0 ][ 0 ], projection[ 1 ][ 1 ] ) ) ) );
  return seen ? radius : 0.0;
}
`;

/**
 * GLSL: what a piece finds where its middle is, whichever way it is looked at. Needs `fpPileAt`, `foamLayerAt`, `foamSpeedAt` and `waterHeightAt`.
 * - `foam`: how deep the foam is there and how deep round it as well, m; how much of the room beside it at its own height foam fills; the water's height, m.
 * - `runs`: the foam's mean speed there, m/s; the last is left alone.
 */
export const foamStandWords = /* glsl */ `
void fpStand( vec3 at, out vec4 foam, out vec4 runs ) {
  // How deep the foam is here: a large piece by itself is a heap for its own cell, but not for the next.
  float deep = dot( fpPileAt( at.xz ), vec4( 1.0 ) );
  vec2 beside = vec2( 0.55, 0.25 ); // farther than its own foam is counted: two of the finest cells
  vec4 aside = 0.5 * ( fpPileAt( at.xz + beside ) + fpPileAt( at.xz - beside ) );
  float thick = min( deep, dot( aside, vec4( 1.0 ) ) );
  // Not FoamState's own height: that is over the next step's water, and a front rises by decimetres until then.
  float sea = waterHeightAt( at.xz ), over = at.y - sea;
  float layer = max( 1e-3, foamLayerAt( at.xz ) );
  float full = dot( aside, max( vec4( 0.0 ), 1.0 - abs( clamp( over / layer - 0.5, 0.0, 3.0 ) - vec4( 0.0, 1.0, 2.0, 3.0 ) ) ) ) / layer;
  foam = vec4( deep, thick, full, sea );
  runs = vec4( foamSpeedAt( at.xz ), 0.0 );
}
`;

/** GLSL for the drawing: the same as the pass left it for the pieces that are drawn, one behind the other; `foamStandRuns`' last number is the piece's place in the ring + 1, 0 after the last. */
export const foamStandPars = /* glsl */ `
uniform highp sampler2D foamStandFoam;
uniform highp sampler2D foamStandRuns;
`;

/** Places in a block: one number says which of them are drawn. */
const BLOCK = 16;
const BLOCKS = FOAM_LIVE_WIDTH / BLOCK;

/** Which places of a block are drawn, a bit each. */
const BITS_FRAGMENT = (L: SeenLook) => /* glsl */ `
uniform sampler2D foamPlace;
uniform sampler2D foamMove;
uniform mat4 eyeView;
uniform mat4 eyeProjection;
${foamPiecePars}
${foamSeenWords(L)}
out vec4 bits;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  int drawn = 0;
  for ( int k = 0; k < ${BLOCK}; k ++ ) {
    ivec2 slot = ivec2( ${BLOCK} * at.x + k, at.y );
    vec4 place = texelFetch( foamPlace, slot, 0 );
    if ( place.w < 0.0 ) continue;
    float whole, lived;
    if ( fpRadius( place, texelFetch( foamMove, slot, 0 ), eyeView * vec4( place.xyz, 1.0 ), eyeProjection, whole, lived ) <= 0.0 ) continue;
    drawn |= 1 << k;
  }
  bits = vec4( float( drawn ), 0.0, 0.0, 0.0 );
}
`;

/** x: a block's bits. y: how many are drawn in its row before it. z: how many in the whole row. */
const ROW_FRAGMENT = /* glsl */ `
uniform sampler2D foamBits;
${COUNT_WORDS}
out vec4 block;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  int before = 0, all_ = 0;
  for ( int k = 0; k < ${BLOCKS}; k ++ ) {
    if ( k == at.x ) before = all_;
    all_ += foamOnes( int( texelFetch( foamBits, ivec2( k, at.y ), 0 ).x ) );
  }
  block = vec4( texelFetch( foamBits, at, 0 ).x, float( before ), float( all_ ), 0.0 );
}
`;

/** How many are drawn in all the rows before each, and one more for all. */
const RING_FRAGMENT = /* glsl */ `
uniform sampler2D foamBlocks;
out vec4 ring;
void main() {
  int row = int( gl_FragCoord.x );
  float sum = 0.0;
  for ( int k = 0; k < row; k ++ ) sum += texelFetch( foamBlocks, ivec2( 0, k ), 0 ).z;
  ring = vec4( sum );
}
`;

const VERTEX = /* glsl */ `
uniform float rows;
void main() {
  vec2 side = vec2( gl_VertexID == 1 || gl_VertexID == 2 || gl_VertexID == 4 ? 1.0 : 0.0, gl_VertexID == 2 || gl_VertexID == 4 || gl_VertexID == 5 ? 1.0 : 0.0 );
  gl_Position = vec4( side.x * 2.0 - 1.0, side.y * rows / ${FOAM_LIVE_HEIGHT}.0 * 2.0 - 1.0, 0.0, 1.0 );
}
`;

/** `foamNth( n )`: the place in the ring of the drawn piece number `n`, from 0, there are more than `n`; `foamAll()`: how many there are. `foamNear.ts` has the same for the nearest first. */
const NTH_WORDS = /* glsl */ `
uniform sampler2D foamBlocks;
uniform sampler2D foamRing;
${COUNT_WORDS}
int foamAll() { return int( texelFetch( foamRing, ivec2( ${FOAM_LIVE_HEIGHT}, 0 ), 0 ).x ); }
int foamNth( int n ) {
  int row = 0, block = 0, at = 0;
  for ( int step_ = ${FOAM_LIVE_HEIGHT / 2}; step_ > 0; step_ >>= 1 ) if ( int( texelFetch( foamRing, ivec2( row + step_, 0 ), 0 ).x ) <= n ) row += step_;
  n -= int( texelFetch( foamRing, ivec2( row, 0 ), 0 ).x );
  for ( int step_ = ${BLOCKS / 2}; step_ > 0; step_ >>= 1 ) if ( int( texelFetch( foamBlocks, ivec2( block + step_, row ), 0 ).y ) <= n ) block += step_;
  vec4 own = texelFetch( foamBlocks, ivec2( block, row ), 0 );
  n -= int( own.y );
  int bits = int( own.x );
  for ( int step_ = ${BLOCK / 2}; step_ > 0; step_ >>= 1 ) {
    int low = foamOnes( ( bits >> at ) & ( ( 1 << step_ ) - 1 ) );
    if ( low <= n ) { n -= low; at += step_; }
  }
  return ${FOAM_LIVE_WIDTH} * row + ${BLOCK} * block + at;
}
`;

const FRAGMENT = (nth: string) => /* glsl */ `
uniform sampler2D foamPlace;
${waterHeightPars}
${foamPilePars}
${PILE_SOFT}
${foamStandWords}
${nth}
layout( location = 0 ) out vec4 foam;
layout( location = 1 ) out vec4 runs;
void main() {
  int n = ${FOAM_LIVE_WIDTH} * int( gl_FragCoord.y ) + int( gl_FragCoord.x );
  foam = runs = vec4( 0.0 );
  if ( n >= foamAll() ) return;
  int slot = foamNth( n );
  fpStand( texelFetch( foamPlace, ivec2( slot % ${FOAM_LIVE_WIDTH}, slot / ${FOAM_LIVE_WIDTH} ), 0 ).xyz, foam, runs );
  runs.w = float( slot + 1 );
}
`;

type Counted = { passes: [FoamPass, WebGLRenderTarget, number?][]; uniforms: Record<string, IUniform> };
/** The passes that count the pieces in the ring's order, and what `NTH_WORDS` reads. */
function ringPasses(eye: Record<string, IUniform>, look: SeenLook): Counted {
  const [bits, blocks, ring] = [foamTarget(BLOCKS, FOAM_LIVE_HEIGHT, 1), foamTarget(BLOCKS, FOAM_LIVE_HEIGHT, 1), foamTarget(FOAM_LIVE_HEIGHT + 1, 1, 1)], foamBlocks = { value: blocks.texture };
  return {
    passes: [[new FoamPass(eye, BITS_FRAGMENT(look)), bits], [new FoamPass({ foamBits: { value: bits.texture } }, ROW_FRAGMENT), blocks], [new FoamPass({ foamBlocks }, RING_FRAGMENT), ring]],
    uniforms: { foamBlocks, foamRing: { value: ring.texture } },
  };
}

/**
 * The pieces that a picture draws, one behind the other in the ring's order, each with what it finds round itself. Two things made their drawing dear:
 * each of a piece's four corners worked out for itself what is the same for all four, and on the Canyon's steep face the question which water stands at a
 * place was more than half of the pieces' price; and of the places drawn 40 to 93 in a hundred were empty, others out of the picture. The card runs its
 * corners 32 at a time, eight pieces next to each other, and one that is drawn among them costs as much as eight.
 *
 * Which places are drawn is written down a bit each, and counted along the rows and over the rows; so the piece number `n` is found in some fifteen reads.
 * With `near` (`?foamNear=on`) the nearest are drawn first instead (`foamNear.ts`).
 */
export class FoamStand {
  private readonly target = foamTarget(FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, 2);
  private readonly passes: [FoamPass, WebGLRenderTarget, number?][];
  private readonly inputs: { foamPlace: IUniform<Texture | null>; foamMove: IUniform<Texture | null>; rows: IUniform<number> } = { foamPlace: { value: null }, foamMove: { value: null }, rows: { value: 0 } };
  private readonly view = new Matrix4();
  private readonly projection = new Matrix4();
  readonly uniforms: Record<'foamStandFoam' | 'foamStandRuns', IUniform>;

  constructor(water: Record<string, { value: unknown }>, pile: FoamPile['uniforms'], look: SeenLook, near = false) {
    const { waterSurface, waterGrid, waterGridSize, steepHead, steepLane, steepShown, steepTop, foamLanes, foamLanesFrom } = water, steep = steepLook.on && steepHead !== undefined && !foamLanes;
    const { foamPlace, foamMove, rows } = this.inputs, eye = { foamPlace, foamMove, eyeView: { value: this.view }, eyeProjection: { value: this.projection } };
    const counted = near ? nearPasses(eye, foamSeenWords(look)) : ringPasses(eye, look), fragment = FRAGMENT(near ? foamNearWords : NTH_WORDS);
    const inputs = { waterSurface, waterGrid, waterGridSize, ...pile, foamPlace, ...counted.uniforms, rows, ...(foamLanes ? { foamLanes, foamLanesFrom } : {}) };
    this.passes = [
      ...counted.passes,
      [steep
        ? new FoamPass({ ...inputs, steepHead, steepLane, steepShown, steepTop }, withSteepHeights(fragment), { vertex: VERTEX, triangles: true })
        : new FoamPass(inputs, fragment, { vertex: VERTEX, triangles: true }), this.target, 6],
    ];
    this.uniforms = { foamStandFoam: { value: this.target.textures[0] }, foamStandRuns: { value: this.target.textures[1] } };
  }

  /**
   * Once a picture, after the last step and before the pieces are drawn, for the one camera `eye` as it stands then. At most `most` places of the ring hold a piece.
   */
  draw(renderer: WebGLRenderer, place: Texture, move: Texture, most: number, eye: PerspectiveCamera): void {
    const { inputs } = this;
    inputs.foamPlace.value = place;
    inputs.foamMove.value = move;
    inputs.rows.value = Math.min(FOAM_LIVE_HEIGHT, Math.ceil(most / FOAM_LIVE_WIDTH));
    eye.updateWorldMatrix(true, false);
    this.view.copy(eye.matrixWorldInverse);
    this.projection.copy(eye.projectionMatrix);
    foamPasses(renderer, () => { for (const [pass, target, points] of this.passes) pass.draw(renderer, target, { points, clear: true }); });
  }

  /** The target with the list, for whoever reads it back. */
  get targets(): { stand: WebGLRenderTarget } { return { stand: this.target }; }

  dispose(): void {
    for (const [pass, target] of this.passes) { pass.dispose(); target.dispose(); }
  }
}
