import { HalfFloatType, LinearFilter, type IUniform, type WebGLRenderer } from 'three';
import { waterHeightPars } from '../WaterSurface';
import { steepLook } from '../water/steepGlsl';
import { FOAM_PILE_CELLS, FOAM_PILE_LEVELS, foamPilePars, type FoamPile as PileOfMotion } from './foamFill';
import { onFoamSnowChange, withSnowSwells } from './foamSnow';
import { FoamPass, foamPasses, foamTarget } from './foamState';
import { withSteepHeights } from './steepHeights';

/** What the light on the foam needs to know of the look (`PIECES_LOOK`, where each is explained). */
export interface ShadeLook {
  readonly holds: readonly [number, number];
  readonly sunward: readonly number[];
  readonly between: { readonly reach: number; readonly sun: number; readonly sky: number; readonly tops: number };
  readonly wrap: number;
  readonly through: { readonly edge: readonly [number, number, number, number] };
}

const f = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

/** The heights the foam toward the sun is kept at, in layers of the pile: it changes its slope at whole layers, and little lies over the fourth. */
export const SHADE_HEIGHTS = [0, 1, 2, 4] as const;

/**
 * GLSL: the pile as `foamPileAt` reads it, but over the last sixteen cells before a size of cell ends it is read more and
 * more softly, in the end as the next size shows it. Small cells show more shade between the lumps: with a line between two
 * sizes the front would turn darker from foot to crest as it comes near. The next size itself is empty so far inside.
 */
export const PILE_SOFT = /* glsl */ `
vec4 fpPileAt( vec2 xz ) {
  vec2 cell;
  int level = foamPileLevel( xz, cell );
  vec2 within = min( cell, ${FOAM_PILE_CELLS}.0 - cell );
  float apart = level < ${FOAM_PILE_LEVELS - 1} ? 1.5 * ( 1.0 - smoothstep( 2.0, 18.0, min( within.x, within.y ) ) ) : 0.0;
  if ( apart <= 0.0 ) return foamPileAt( xz );
  vec2 at = foamPileTile( level ) + cell;
  vec2 aside = vec2( apart, - apart );
  return 0.25 * ( textureLod( foamPile, ( at + aside.xx ) / ${2 * FOAM_PILE_CELLS}.0, 0.0 ) + textureLod( foamPile, ( at + aside.xy ) / ${2 * FOAM_PILE_CELLS}.0, 0.0 )
    + textureLod( foamPile, ( at + aside.yx ) / ${2 * FOAM_PILE_CELLS}.0, 0.0 ) + textureLod( foamPile, ( at + aside.yy ) / ${2 * FOAM_PILE_CELLS}.0, 0.0 ) );
}
`;

/**
 * GLSL: the light that comes through the pile to a point, of the sun and of the sky (3.4). Needs `fpPileAt`, `foamLayerAt`,
 * `waterHeightAt` and `waterSunDirection`.
 * - `fpLies`: how the foam lies round a flat place whose water stands at `sea`: how far its top falls along x and z over twice
 *   `reach`, m, and how much lower than the foam round it it stands, m.
 * - `fpLight`: the two lights there, with so much foam toward the sun and over the point, m; and how near it is to the edge the eye sees,
 *   1 at the edge itself. `out_`: how far the point stands over the pile's top, m; `ray`: the eye's way to it, by the metre on the ground;
 *   `least`: what the deepest foam still gets, of the sun's light and of the sky's.
 */
export const foamLightPars = (L: ShadeLook) => /* glsl */ `
float fpTop( vec2 at ) { return waterHeightAt( at ) + dot( fpPileAt( at ), vec4( 1.0 ) ); }
/** Foam over a point so many layers up: its share of its own layer and all the layers higher. */
float fpOver( vec4 pile, float layers ) { return dot( pile, clamp( vec4( 1.0, 2.0, 3.0, 4.0 ) - layers, 0.0, 1.0 ) ); }
vec3 fpLies( vec2 at, float sea, vec4 pile ) {
  vec2 reach = vec2( ${f(L.between.reach)}, 0.0 );
  vec4 round_ = vec4( fpTop( at - reach ), fpTop( at + reach ), fpTop( at - reach.yx ), fpTop( at + reach.yx ) );
  // The foam's own top here, not the piece, or its depth would count twice.
  return vec3( round_.x - round_.y, round_.z - round_.w, 0.25 * dot( round_, vec4( 1.0 ) ) - sea - dot( pile, vec4( 1.0 ) ) );
}
vec3 fpLight( vec3 lies, float sunless, float over, float out_, vec3 ray, vec2 least ) {
  vec3 slope = normalize( vec3( lies.x, ${f(+(2 * L.between.reach).toFixed(3))}, lies.y ) );
  float faces = ( dot( slope, waterSunDirection ) + ${f(L.wrap)} ) / ( max( 0.2, waterSunDirection.y ) + ${f(L.wrap)} );
  faces = 0.5 * ( faces + sqrt( faces * faces + 0.04 ) ); // to nothing without a corner
  // Lower than the foam round it it gets less, higher more.
  vec2 stands = min( vec2( ${f(L.between.tops)} ), exp( - lies.z * vec2( ${f(1 / L.between.sun)}, ${f(1 / L.between.sky)} ) ) );
  // The nearest way out: on the front that is forward, not up.
  float skyless = over * slope.y;
  return vec3( min( 1.25, faces ) * mix( least.x, 1.0, exp( ${f(-1 / L.holds[0])} * sunless ) * stands.x ),
    ( 0.65 + 0.35 * slope.y ) * mix( least.y, 1.0, exp( ${f(-1 / L.holds[1])} * skyless ) * stands.y ),
    // The eye's way goes on behind it: over the pile there, or into it.
    smoothstep( ${f(L.through.edge[0])}, ${f(L.through.edge[1])}, ${f(L.through.edge[3])} * out_ + ${f(L.through.edge[2])} * ( ray.y + dot( lies.xy, ray.xz ) * ${f(+(1 / (2 * L.between.reach)).toFixed(4))} ) ) );
}
`;

/** The same worked out for one point by itself: where the pile has no cells, or without a motion. */
export const foamLightOnce = (L: ShadeLook) => /* glsl */ `
vec3 fpLightOnce( vec3 world, float sea, float up, vec3 ray, vec2 least ) {
  vec4 pile = fpPileAt( world.xz );
  float sunless = 0.0;
  ${L.sunward.map((far) => `{ vec3 there = world + ${f(far)} * waterSunDirection; sunless += ${f(1 / L.sunward.length)} * fpOver( fpPileAt( there.xz ), max( 0.0, there.y - waterHeightAt( there.xz ) ) / max( 1e-3, foamLayerAt( there.xz ) ) ); }`).join('\n  ')}
  return fpLight( fpLies( world.xz, sea, pile ), sunless, fpOver( pile, up / max( 1e-3, foamLayerAt( world.xz ) ) ), up - dot( pile, vec4( 1.0 ) ), ray, least );
}
`;

/**
 * GLSL: the light from what `FoamShade` left, for a point `up` m over the water; false where it has no cells, or no foam lies near. Needs
 * `foamPilePars`, `fpPileAt` and `foamLightPars`. What is kept is how the foam lies, not the light: that has a sharp shade in
 * every hollow, and half way between two cells the mean of two lights would wash it out.
 */
export const foamShadePars = /* glsl */ `
uniform sampler2D foamShadeLies;
uniform sampler2D foamShadeSun;
bool fpShadeAt( vec2 xz, float up, vec3 ray, vec2 least, out vec3 light ) {
  vec2 cell;
  int level = foamPileLevel( xz, cell );
  light = vec3( 1.0 );
  if ( level == ${FOAM_PILE_LEVELS} ) return false;
  vec2 at = ( foamPileTile( level ) + cell ) / ${2 * FOAM_PILE_CELLS}.0;
  vec4 lies = textureLod( foamShadeLies, at, 0.0 );
  // A piece by itself, over water without foam: it works its own light out.
  if ( lies.w < 0.999 ) return false;
  vec4 sun = textureLod( foamShadeSun, at, 0.0 );
  float layers = up / foamLayerOf( textureLod( foamMap, at, 0.0 ) );
  float sunless = layers < 1.0 ? mix( sun.x, sun.y, layers ) : layers < 2.0 ? mix( sun.y, sun.z, layers - 1.0 ) : mix( sun.z, sun.w, min( 1.0, 0.5 * layers - 1.0 ) );
  vec4 pile = fpPileAt( xz );
  light = fpLight( lies.xyz, sunless, fpOver( pile, layers ), up - dot( pile, vec4( 1.0 ) ), ray, least );
  return true;
}
`;

const FRAGMENT = (L: ShadeLook) => /* glsl */ `
uniform vec3 waterSunDirection;
${waterHeightPars}
${foamPilePars}
${PILE_SOFT}
${foamLightPars(L)}
layout( location = 0 ) out vec4 lies;
/** Foam toward the sun, m, from the heights \`SHADE_HEIGHTS\`. */
layout( location = 1 ) out vec4 sunless;
/** Whether foam lies in this cell or within three of it. Most of the grid has none, and the water's height there, eight times over, was the dear part of this pass. */
bool foamNear() {
  vec4 any_ = vec4( 0.0 );
  for ( int k = 0; k < 9; k ++ ) any_ += textureLod( foamPile, ( gl_FragCoord.xy + 2.0 * vec2( k % 3, k / 3 ) - 2.5 ) / ${2 * FOAM_PILE_CELLS}.0, 0.0 );
  return dot( any_, vec4( 1.0 ) ) > 0.0;
}
void main() {
  lies = sunless = vec4( 0.0 );
  ivec2 tile = ivec2( gl_FragCoord.xy ) / ${FOAM_PILE_CELLS};
  int level = tile.x + 2 * tile.y;
  vec2 xz = foamPileFrom[ level ].xy + ( gl_FragCoord.xy - vec2( tile * ${FOAM_PILE_CELLS} ) ) * foamPileFrom[ level ].z;
  // Deep inside the next finer size nobody reads this one.
  if ( level > 0 ) {
    vec2 fine = ( xz - foamPileFrom[ level - 1 ].xy ) / foamPileFrom[ level - 1 ].z;
    if ( all( greaterThan( fine, vec2( 8.0 ) ) ) && all( lessThan( fine, vec2( ${FOAM_PILE_CELLS - 8}.0 ) ) ) ) return;
  }
  if ( ! foamNear() ) return;
  float sea = waterHeightAt( xz );
  lies.w = 1.0;
  lies.xyz = fpLies( xz, sea, fpPileAt( xz ) );
  // The four points stand over each other: toward the sun they look into the same piles.
  vec4 ups = sea + vec4( ${SHADE_HEIGHTS.map(f).join(', ')} ) * foamLayerAt( xz );
  ${L.sunward.map((far) => `{
    vec2 there = xz + ${f(far)} * waterSunDirection.xz;
    vec4 pile = fpPileAt( there ), layers = max( vec4( 0.0 ), ups + ${f(far)} * waterSunDirection.y - waterHeightAt( there ) ) / max( 1e-3, foamLayerAt( there ) );
    sunless += ${f(1 / L.sunward.length)} * vec4( fpOver( pile, layers.x ), fpOver( pile, layers.y ), fpOver( pile, layers.z ), fpOver( pile, layers.w ) );
  }`).join('\n  ')}
}
`;

/**
 * What the light on the mass hangs on, once a picture for every cell of the pile, and not at the corners of every piece:
 * 65,536 places in place of half a million corners, and neighbours still take the same light where they touch.
 */
export class FoamShade {
  private readonly target = foamTarget(2 * FOAM_PILE_CELLS, 2 * FOAM_PILE_CELLS, 2, HalfFloatType, LinearFilter);
  private readonly pass: FoamPass;
  readonly uniforms: Record<'foamShadeLies' | 'foamShadeSun', IUniform>;
  private readonly unhear: () => void;

  constructor(water: Record<string, { value: unknown }>, pile: PileOfMotion['uniforms'], look: ShadeLook) {
    const { waterSurface, waterGrid, waterGridSize, waterSunDirection, steepHead, steepLane, steepShown, steepTop, foamLanes, foamLanesFrom } = water;
    const inputs = { waterSurface, waterGrid, waterGridSize, waterSunDirection, ...pile };
    // The tube's wave, or the Canyon's steep face, where a session has one: its foam is lit as it lies there.
    this.pass = foamLanes ? new FoamPass({ ...inputs, foamLanes, foamLanesFrom }, FRAGMENT(look))
      : steepLook.on && steepHead
        ? new FoamPass({ ...inputs, steepHead, steepLane, steepShown, steepTop }, withSteepHeights(FRAGMENT(look)))
        : new FoamPass(inputs, FRAGMENT(look));
    // `?foamLight=snow`: the pile's swells turned to the sun.
    const { material } = this.pass, plain = material.fragmentShader;
    material.fragmentShader = withSnowSwells(plain, look.between.reach);
    this.unhear = onFoamSnowChange(() => {
      material.fragmentShader = withSnowSwells(plain, look.between.reach);
      material.needsUpdate = true;
    });
    this.uniforms = { foamShadeLies: { value: this.target.textures[0] }, foamShadeSun: { value: this.target.textures[1] } };
  }

  /** Once a picture, after the last step and before the pieces are drawn. */
  draw(renderer: WebGLRenderer): void {
    foamPasses(renderer, () => this.pass.draw(renderer, this.target, { clear: true }));
  }

  dispose(): void {
    this.unhear();
    this.target.dispose();
    this.pass.dispose();
  }
}
