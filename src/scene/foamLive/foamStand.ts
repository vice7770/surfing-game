import { type IUniform, type Texture, type WebGLRenderer } from 'three';
import { waterHeightPars } from '../WaterSurface';
import { steepLook } from '../water/steepGlsl';
import { foamPilePars, type FoamPile } from './foamFill';
import { PILE_SOFT } from './foamShade';
import { FOAM_FAR_PLACES, FOAM_LIVE_HEIGHT, FOAM_LIVE_WIDTH, FoamPass, foamPasses, foamTarget } from './foamState';
import { withSteepHeights } from './steepHeights';

/**
 * GLSL: what a piece finds where its middle is, whichever way it is looked at. Needs `fpPileAt`, `foamLayerAt`, `foamSpeedAt` and `waterHeightAt`.
 * - `foam`: how deep the foam is there and how deep round it as well, m; how much of the room beside it at its own height foam fills; the water's height, m.
 * - `runs`: the foam's mean speed there, m/s.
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

/** GLSL for the drawing: the same as the pass left it for the piece in this place of the ring. */
export const foamStandPars = /* glsl */ `
uniform highp sampler2D foamStandFoam;
uniform highp sampler2D foamStandRuns;
`;

const VERTEX = /* glsl */ `
uniform int rows;
void main() {
  // Two strips: the rows in use, and those of the far fronts at the ring's end.
  int strip = gl_VertexID / 6, corner = gl_VertexID - 6 * strip;
  vec2 side = vec2( corner == 1 || corner == 2 || corner == 4 ? 1.0 : 0.0, corner == 2 || corner == 4 || corner == 5 ? 1.0 : 0.0 );
  vec2 from = strip == 0 ? vec2( 0.0, float( rows ) ) : vec2( ${FOAM_LIVE_HEIGHT - FOAM_FAR_PLACES / FOAM_LIVE_WIDTH}.0, ${FOAM_LIVE_HEIGHT}.0 );
  gl_Position = vec4( side.x * 2.0 - 1.0, mix( from.x, from.y, side.y ) / ${FOAM_LIVE_HEIGHT}.0 * 2.0 - 1.0, 0.0, 1.0 );
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D foamPlace;
${waterHeightPars}
${foamPilePars}
${PILE_SOFT}
${foamStandWords}
layout( location = 0 ) out vec4 foam;
layout( location = 1 ) out vec4 runs;
void main() {
  vec4 place = texelFetch( foamPlace, ivec2( gl_FragCoord.xy ), 0 );
  foam = runs = vec4( 0.0 );
  if ( place.w >= 0.0 ) fpStand( place.xyz, foam, runs );
}
`;

/**
 * What a piece finds round itself, worked out once a picture for every place of the ring in use. Each of a piece's four corners did it for itself:
 * on the Canyon's steep face the question which water stands at a place was more than half of the pieces' price.
 */
export class FoamStand {
  private readonly target = foamTarget(FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, 2);
  private readonly pass: FoamPass;
  private readonly inputs: { foamPlace: IUniform<Texture | null>; rows: IUniform<number> } = { foamPlace: { value: null }, rows: { value: 0 } };
  readonly uniforms: Record<'foamStandFoam' | 'foamStandRuns', IUniform>;

  constructor(water: Record<string, { value: unknown }>, pile: FoamPile['uniforms']) {
    const { waterSurface, waterGrid, waterGridSize, steepHead, steepLane, steepShown, steepTop } = water, steep = steepLook.on && steepHead !== undefined;
    const inputs = { waterSurface, waterGrid, waterGridSize, ...pile, ...this.inputs };
    this.pass = steep
      ? new FoamPass({ ...inputs, steepHead, steepLane, steepShown, steepTop }, withSteepHeights(FRAGMENT), { vertex: VERTEX, triangles: true })
      : new FoamPass(inputs, FRAGMENT, { vertex: VERTEX, triangles: true });
    this.uniforms = { foamStandFoam: { value: this.target.textures[0] }, foamStandRuns: { value: this.target.textures[1] } };
  }

  /** Once a picture, after the last step and before the pieces are drawn: for the first `used` places of `place` and those of the far fronts. */
  draw(renderer: WebGLRenderer, place: Texture, used: number): void {
    this.inputs.foamPlace.value = place;
    this.inputs.rows.value = Math.min(FOAM_LIVE_HEIGHT, Math.ceil(used / FOAM_LIVE_WIDTH));
    foamPasses(renderer, () => this.pass.draw(renderer, this.target, { points: 12, clear: true }));
  }

  dispose(): void {
    this.target.dispose();
    this.pass.dispose();
  }
}
