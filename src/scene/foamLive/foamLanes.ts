import { DataTexture, FloatType, NearestFilter, RGBAFormat, Vector4, type IUniform, type Texture } from 'three';
import { POOL_PROFILE, TUBE_PROFILE } from '../water/poolLight';

/**
 * The live foam's water on the Wave Pool's tube. The pieces read the sea's height from its metre-wide map, which misses the
 * crest of the pool's wave by up to 20 cm and rounds its wall off. That wave is written, so here they read the wave itself: a
 * cross-section every half metre along the crest (`TubeLine.lanes`), by the same arithmetic the water is drawn with. Past the
 * wave's own stretch, and for the current, it is the map as everywhere.
 *
 * A program takes it by its uniforms: with `foamLanes` among them its two readers of the water's height are exchanged
 * (`withFoamLanes`); without, it stays as it is, to the letter.
 */
export interface FoamLaneUniforms { foamLanes: IUniform<Texture> & { shape?: Float32Array }; foamLanesFrom: IUniform<Vector4> }

const LANES = /* glsl */ `
uniform sampler2D foamLanes;
/** The first lane's x, the metres between two, how many there are less one. */
uniform vec4 foamLanesFrom;
${POOL_PROFILE}
/** The wave's cross-section at a place and how far that is ahead of its crest, m; \`b.w\` is how the crest runs along the pool. */
bool foamLaneAt( vec2 xz, out float ahead, out vec4 a, out vec4 b ) {
  float at = ( xz.x - foamLanesFrom.x ) / foamLanesFrom.y;
  a = b = vec4( 0.0 );
  ahead = 0.0;
  if ( at < 0.0 || at >= foamLanesFrom.z ) return false;
  int i = int( at );
  float t = at - float( i );
  vec4 from = texelFetch( foamLanes, ivec2( 0, i ), 0 ), to = texelFetch( foamLanes, ivec2( 0, i + 1 ), 0 );
  // Between the wave that breaks and the one before it there is none.
  if ( abs( to.x - from.x ) > 2.0 ) return false;
  a = mix( from, to, t );
  ahead = xz.y - a.x;
  if ( abs( ahead ) >= 19.0 ) return false;
  b = mix( texelFetch( foamLanes, ivec2( 1, i ), 0 ), texelFetch( foamLanes, ivec2( 1, i + 1 ), 0 ), t );
  b.w = ( to.x - from.x ) / foamLanesFrom.y;
  return true;
}
`;

const DRAWN = 'float waterHeightAt( vec2 xz ) {';
const DRAWN_LANES = /* glsl */ `${LANES}
float waterMapHeightAt( vec2 xz );
float waterHeightAt( vec2 xz ) {
  float ahead;
  vec4 a, b;
  return foamLaneAt( xz, ahead, a, b ) ? poolLevel( ahead, a, b ) : waterMapHeightAt( xz );
}
float waterMapHeightAt( vec2 xz ) {`;

const MOVED = 'vec4 foamWaterAt( vec2 xz, out vec2 slope ) {';
const MOVED_LANES = /* glsl */ `${LANES}
vec4 foamMapWaterAt( vec2 xz, out vec2 slope );
vec4 foamWaterAt( vec2 xz, out vec2 slope ) {
  float ahead;
  vec4 a, b;
  if ( ! foamLaneAt( xz, ahead, a, b ) ) return foamMapWaterAt( xz, slope );
  float down = ( poolLevel( ahead + 0.02, a, b ) - poolLevel( ahead - 0.02, a, b ) ) / 0.04;
  slope = vec2( - b.w * down, down );
  vec2 g = clamp( ( xz - waterGrid.xy ) / waterGrid.z, vec2( 0.0 ), waterGridSize - 1.001 );
  ivec2 c = ivec2( g );
  g -= vec2( c );
  vec2 flow = mix( mix( texelFetch( foamWater, c, 0 ).zw, texelFetch( foamWater, c + ivec2( 1, 0 ), 0 ).zw, g.x ),
    mix( texelFetch( foamWater, c + ivec2( 0, 1 ), 0 ).zw, texelFetch( foamWater, c + ivec2( 1, 1 ), 0 ).zw, g.x ), g.y );
  // The wave keeps its shape from one moment to the next, so the water rises as fast as its slope comes by.
  return vec4( poolLevel( ahead, a, b ), - b.z * down, flow );
}
vec4 foamMapWaterAt( vec2 xz, out vec2 slope ) {`;

/** A program that reads the water's height, reading the tube's lanes. */
export function withFoamLanes(source: string, run = false): string {
  let to = source;
  for (const [reader, lanes] of [[DRAWN, DRAWN_LANES], [MOVED, MOVED_LANES]]) {
    const found = source.split(reader).length - 1;
    if (found > 1) throw new Error(`Foam lanes: expected once at most: ${reader}`);
    if (found === 1) to = to.replace(reader, () => run ? lanes
      .replace(POOL_PROFILE, TUBE_PROFILE)
      .replace('abs( ahead ) >= 19.0', '! tubeOwn( ahead )')
      .replace('  b.w = ( to.x - from.x ) / foamLanesFrom.y;', '  tubeLump = mix( texelFetch( foamLanes, ivec2( 2, i ), 0 ), texelFetch( foamLanes, ivec2( 2, i + 1 ), 0 ), t );\n  tubeAt = xz;')
      .replace('- b.w * down', '- tubeShape[2].w * down')
      .replace('- b.z * down', '- tubeShape[2].z * down') : lanes);
  }
  return to;
}

/** Whether these uniforms hold a tube's lanes, and the change to a program's text that goes with them. */
export function foamShape(uniforms: object): Float32Array | undefined {
  return (uniforms as Partial<FoamLaneUniforms>).foamLanes?.shape;
}

export const foamLanesOf = (uniforms: object): ((source: string) => string) =>
  'foamLanes' in uniforms ? (source) => withFoamLanes(source, !!foamShape(uniforms)) : (source) => source;

/** The lanes on the card. */
export class FoamLanes {
  readonly uniforms: FoamLaneUniforms;
  private readonly texture: DataTexture;

  constructor(lanes: Float32Array, columns: { from: number; dx: number; count: number; shape?: Float32Array }) {
    this.texture = new DataTexture(lanes, lanes.length / (4 * columns.count), columns.count, RGBAFormat, FloatType);
    this.texture.minFilter = this.texture.magFilter = NearestFilter;
    this.texture.needsUpdate = true;
    // Every pass carries this same sampler. Keep the shape with it even while
    // the water material is already being rebound to the next sea.
    this.uniforms = { foamLanes: { value: this.texture, shape: columns.shape }, foamLanesFrom: { value: new Vector4(columns.from, columns.dx, columns.count - 1, 0) } };
  }

  /** The lanes have changed. */
  send(): void { this.texture.needsUpdate = true; }
  dispose(): void { this.texture.dispose(); }
}
