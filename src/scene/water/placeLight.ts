import {
  AddEquation, Box3, CustomBlending, MaxEquation, OneFactor, HalfFloatType, LinearFilter, Matrix3, Matrix4, Euler, NormalBlending, SRGBColorSpace, ShaderChunk, Vector3, type Bone, type Color, type Group, type IUniform, type Material, type Mesh,
  type MeshStandardMaterial, type Object3D, type Scene, type Texture, type WebGLRenderer,
} from 'three';
import { DEV_TOOLS } from '../../devTools';
import { BARS, FAR_BARS, FOAM_WHITE, PLACE_CELL, PLACE_CELLS, placePars, riderLight, riderLightUniforms, riderLimbUniforms } from '../character/riderLight';
import type { FoamLive } from '../foamLive/FoamLive';
import { foamPilePars } from '../foamLive/foamFill';
import { FoamPass, foamPasses, foamTarget } from '../foamLive/foamState';
import { withSteepHeights } from '../foamLive/steepHeights';
import { BONES } from '../rig/humanoidBones';
import { waterHeightPars, type WaterSurface } from '../WaterSurface';
import { hourFoamUniforms } from './hourTints';
import { steepLook } from './steepGlsl';
import { waterMood, waterMoodUniforms } from './waterMood';

/**
 * What `?riderLight=sea` lights the surfer and the board with (`riderLight.ts`), worked out on the card once a picture:
 *
 * 1. **the place** from above, 12 m round the surfer in cells of 19 cm and 48 m in cells of 75 cm: how high the sea stands there as it
 *    is drawn (the Canyon's steep wall and the live foam's pile with it), how white it is, and where there is sand;
 * 2. **what comes from each side** at the feet and at the head, 24 x 24 directions each: rays against that picture; the sky's photo where they meet nothing;
 * 3. **nine numbers** of each, which take a fifth of a second to follow, so that no wave of light runs over the skin.
 *
 * The card has all of this at hand; the processor would have to read the sea back, and would know neither the wall nor the foam as drawn.
 */
const SIDES = 24;
/** The rows of light: how high over the feet they are taken, m (the brief's two body heights). */
const ROWS = [0.3, 1.5] as const;
/** How soon the light follows, s: quicker than the eye minds and slower than a wave's ripples. */
const EASE = 0.2;

const FULL = /* glsl */ `
void main() {
  gl_Position = vec4( gl_VertexID == 1 ? 3.0 : - 1.0, gl_VertexID == 2 ? 3.0 : - 1.0, 0.0, 1.0 );
}
`;

/**
 * The foam's whiteness is the bubble layers' that lie over each other: 0.55 (1 - exp(-0.2 N)), N the foam's air over a bubble of 1 mm
 * (`foamAlbedo.ts`), here to the foam's own white. A cubic metre of loose foam is nine tenths air.
 */
const LAYERS = 0.2 * 0.9 / 0.001;

const PLACE = (piled: boolean) => /* glsl */ `
${waterHeightPars}
uniform sampler2D waterBed;
uniform vec4 rlBody;
uniform vec4 rlCorner;
/** The sand past the sea's own map: its height, m, and 1 where there is a beach. */
uniform vec2 rlBeach;
${piled ? foamPilePars : ''}
out vec4 place;
void main() {
  bool coarse = gl_FragCoord.x > ${PLACE_CELLS}.0;
  vec2 xz = coarse ? rlCorner.zw + ( gl_FragCoord.xy - vec2( ${PLACE_CELLS}.0, 0.0 ) ) * ${PLACE_CELL[1]} : rlCorner.xy + gl_FragCoord.xy * ${PLACE_CELL[0]};
  vec2 g = ( xz - waterGrid.xy ) / waterGrid.z;
  bool past = g.y >= waterGridSize.y - 1.0;
  g = clamp( vec2( waterFoldX( g.x ), g.y ), vec2( 0.0 ), waterGridSize - 1.001 );
  ivec2 c = ivec2( g ), e = ivec2( 1, 0 );
  vec2 t = g - vec2( c );
  float foam = mix( mix( texelFetch( waterSurface, c, 0 ).g, texelFetch( waterSurface, c + e.xy, 0 ).g, t.x ), mix( texelFetch( waterSurface, c + e.yx, 0 ).g, texelFetch( waterSurface, c + e.xx, 0 ).g, t.x ), t.y );
  float bed = mix( mix( texelFetch( waterBed, c, 0 ).r, texelFetch( waterBed, c + e.xy, 0 ).r, t.x ), mix( texelFetch( waterBed, c + e.yx, 0 ).r, texelFetch( waterBed, c + e.xx, 0 ).r, t.x ), t.y );
  float high = waterHeightAt( xz ), sand = 0.0;
  if ( rlBeach.y > 0.5 ) {
    if ( past ) { high = rlBeach.x; sand = 1.0; foam = 0.0; } else if ( high < bed + 0.01 ) { high = bed; sand = 1.0; foam = 0.0; }
  }
  // As white as the water's own program has it at this much foam.
  float white = ${FOAM_WHITE} * smoothstep( 0.18, 0.72, foam );
  ${piled ? `float deep = dot( foamPileAt( xz ), vec4( 1.0 ) );
  vec2 cell;
  if ( foamPileLevel( xz, cell ) < 4 ) { high += deep; white = max( white, ${FOAM_WHITE} * ( 1.0 - exp( ${(-LAYERS).toFixed(1)} * deep ) ) ); }` : ''}
  place = vec4( sand > 0.5 ? - 1.0 : white, 0.0, vec2( high - rlBody.z ) );
}
`;

/**
 * What the board throws (`FoamBoard`) has no weight in the pile: laid over the fine picture of the place piece by piece, 5 m round the surfer. What lies on the sea makes
 * it white; what flies covers it, and the highest is how high it flies. A piece is drawn 2.4 times as wide as it is counted, and fills 0.27 of that (`PIECES_LOOK.drawn`).
 */
const THROWN_VERTEX = /* glsl */ `
uniform sampler2D splashPlace, splashMove, splashIs;
uniform vec4 rlBody;
uniform vec4 rlCorner;
flat out vec4 piece;
void main() {
  int k = gl_VertexID, wide = textureSize( splashIs, 0 ).x;
  ivec2 at = ivec2( k % wide, k / wide );
  vec4 is = texelFetch( splashIs, at, 0 ), place = texelFetch( splashPlace, at, 0 ), move = texelFetch( splashMove, at, 0 );
  const float side = ${PLACE_CELL[0]};
  vec2 cell = ( place.xz - rlCorner.xy ) / side;
  gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
  gl_PointSize = 1.0;
  // Mist is no foam; one that waits is not there yet.
  if ( is.x < 0.5 || is.x > 3.5 || place.w < 0.0 || any( lessThan( cell, vec2( 2.0 ) ) ) || any( greaterThan( cell, vec2( ${PLACE_CELLS - 2}.0 ) ) ) ) return;
  float covers = ${(Math.PI * 2.4 ** 2 * 0.27).toFixed(4)} * move.w * move.w / ( side * side ), many = max( 1.0, floor( 2.0 * move.w / side + 0.5 ) );
  piece = covers / ( many * many ) * ( is.x > 2.5 ? vec4( ${FOAM_WHITE}, 0.0, 0.0, 0.0 ) : vec4( 0.0, 1.0, 0.0, 0.0 ) );
  piece.w = is.x > 2.5 ? - 1000.0 : place.y + move.w - rlBody.z;
  gl_PointSize = many;
  gl_Position = vec4( cell / vec2( ${PLACE_CELLS}.0, ${PLACE_CELLS / 2}.0 ) - 1.0, 0.0, 1.0 );
}
`;
const THROWN = /* glsl */ `
flat in vec4 piece;
out vec4 place;
void main() { place = piece; }
`;

const SKY = (height: number) => {
  const most = Math.log2(height) - 2;
  return /* glsl */ `
#define ENVMAP_TYPE_CUBE_UV
#define CUBEUV_TEXEL_WIDTH ${1 / (3 * Math.max(2 ** most, 7 * 16))}
#define CUBEUV_TEXEL_HEIGHT ${1 / height}
#define CUBEUV_MAX_MIP ${most.toFixed(1)}
#define texture2D texture
uniform sampler2D envMap;
uniform mat3 rlTurn;
/** The photo's own light, and over it the surfer's sky. */
uniform vec2 rlSky;
${ShaderChunk.cube_uv_reflection_fragment}
`;
};

const DIRECTION = /* glsl */ `
vec3 rlSide( vec2 at ) {
  vec2 f = at / ${SIDES / 2}.0 - 1.0;
  vec3 d = vec3( f.x, 1.0 - abs( f.x ) - abs( f.y ), f.y );
  float under = max( - d.y, 0.0 );
  d.x += d.x >= 0.0 ? - under : under;
  d.z += d.z >= 0.0 ? - under : under;
  return d;
}
`;

const AROUND = (height: number) => /* glsl */ `
${SKY(height)}
${placePars}
${DIRECTION}
out vec4 around;
void main() {
  bool head = gl_FragCoord.x > ${SIDES}.0;
  vec3 way = normalize( rlSide( gl_FragCoord.xy - vec2( head ? ${SIDES}.0 : 0.0, 0.0 ) ) );
  vec3 from = vec3( rlBody.x, head ? ${ROWS[1]} : ${ROWS[0]}, rlBody.y ), at;
  float place;
  // A foot in the foam is still lit: from over it.
  from.y = max( from.y, rlPlaceAt( from.xz, 0.0 ).z + 0.15 );
  const float spread = 0.08;
  float met = rlTrace( from, way, spread, 7, at, place );
  vec3 sky = textureCubeUV( envMap, rlTurn * way, 0.3 ).rgb * rlSky.x * rlSky.y;
  if ( met > 0.0 ) {
    float wide = spread * length( at - from );
    vec3 up = rlUp( at, wide ), level = ${Math.PI} * textureCubeUV( envMap, rlTurn * vec3( 0.0, 1.0, 0.0 ), 1.0 ).rgb * rlSky.x;
    sky = mix( sky, rlSends( place, up, way, level, textureCubeUV( envMap, rlTurn * reflect( way, up ), 0.4 ).rgb * rlSky.x * rlSky.y ), met );
  }
  around = vec4( sky, 1.0 );
}
`;

const NINE = (height: number) => /* glsl */ `
${SKY(height)}
${DIRECTION}
uniform sampler2D rlAround;
uniform float rlEase;
out vec4 light;
void main() {
  int k = int( gl_FragCoord.x ), first = gl_FragCoord.y > 1.0 ? ${SIDES} : 0;
  vec3 sum = vec3( 0.0 );
  if ( k > 8 ) sum = ${Math.PI} * textureCubeUV( envMap, rlTurn * vec3( 0.0, 1.0, 0.0 ), 1.0 ).rgb * rlSky.x;
  else {
    float all_ = 0.0;
    // Four directions with one read, at the corner they share.
    for ( int j = 1; j < ${SIDES}; j += 2 ) for ( int i = 1; i < ${SIDES}; i += 2 ) {
      vec3 d = rlSide( vec2( i, j ) );
      float l = inversesqrt( dot( d, d ) ), w = l * l * l;
      d *= l;
      // Each of the nine squared over its length, and what a matt surface keeps of it: pi, two thirds of pi, a quarter of pi.
      float y = k == 0 ? ${(Math.PI * 0.282095 ** 2).toFixed(6)} : k < 4 ? ${((2 * Math.PI) / 3 * 0.488603 ** 2).toFixed(6)} * ( k == 1 ? d.y : k == 2 ? d.z : d.x )
        : k == 6 ? ${((Math.PI / 4) * 0.315392 ** 2).toFixed(6)} * ( 3.0 * d.z * d.z - 1.0 ) : k == 8 ? ${((Math.PI / 4) * 0.546274 ** 2).toFixed(6)} * ( d.x * d.x - d.y * d.y )
        : ${((Math.PI / 4) * 1.092548 ** 2).toFixed(6)} * ( k == 4 ? d.x * d.y : k == 5 ? d.y * d.z : d.x * d.z );
      sum += w * y * textureLod( rlAround, vec2( first + i, j ) / vec2( ${2 * SIDES}.0, ${SIDES}.0 ), 0.0 ).rgb;
      all_ += w;
    }
    sum *= ${(4 * Math.PI).toFixed(6)} / all_;
  }
  light = vec4( sum * rlEase, rlEase );
}
`;

/** The sun's share of the pieces of foam, and the light on them (`PIECES_LOOK.sun`, `.lit`). */
const FOAM_SUN = 1.146, FOAM_LIT = 1.18;
/** Dry sand of the beach, a share of the light on it: 0.4 as quartz sand (`SAND_BACK`, `sandLight.ts`), in the drawn sand's colour (`DRY_SAND_COLOR`). */
const SAND = [0.47, 0.396, 0.233] as const;

/** Each bar: from a bone to a bone, how thick it is, m, and how far in from its ends it stops, in thicknesses: the joints' own skin is no shade. */
const BAR: readonly (readonly [string, string, number, number, number])[] = [
  [BONES.hips, BONES.neck, 0.12, 0.2, 0.6],
  ...(['left', 'right'] as const).flatMap((side) => [
    [BONES.upLeg[side], BONES.leg[side], 0.075, 1, 0.5], [BONES.leg[side], BONES.foot[side], 0.048, 0.8, 0.2],
  ] as [string, string, number, number, number][]),
  [BONES.neck, BONES.head, 0.09, 1, -1],
  ...(['left', 'right'] as const).flatMap((side) => [
    [BONES.arm[side], BONES.foreArm[side], 0.045, 1.2, 0.5], [BONES.foreArm[side], BONES.hand[side], 0.035, 0.7, -1.5],
    [BONES.foot[side], BONES.toe[side], 0.04, 0.2, -0.6],
  ] as [string, string, number, number, number][]),
];
/** From here on the head's, the arms' and the feet's bars grow thin, and there they are gone, m from the camera: a hand's breadth is a dozen pixels then. */
const FAR = [6, 8] as const;
if (BAR.length !== BARS) throw new Error('riderLight: a bar too many or too few');

/** The cosine a ray has in the water that meets it at `cosine`. */
const inWater = (cosine: number) => Math.sqrt(1 - (1 - Math.min(1, Math.max(0, cosine)) ** 2) / 1.33 ** 2);

export interface PlaceInput {
  renderer: WebGLRenderer; scene: Scene;
  /** The photo's own light, without the hour's `riderSky`. */
  skyLight: number;
  water: WaterSurface;
  foam?: FoamLive;
  body?: Object3D;
  board?: Group;
  /** How wet they are, 0 to 1. */
  wet?: number;
  /** Where the camera stands. */
  eye: Vector3;
  /** The sand under the walker, m; nobody walks: absent. */
  beach?: number;
  /** The sea's time, s. */
  time: number;
}

/** How much of the photo's light the surfer's sky has (`riderSky` without the switch: 3 at midday, 1.8 at dawn, 1.4 at sunset). */
export const RIDER_SKY = { value: 1, hour: true };

export class PlaceLight {
  readonly place = foamTarget(2 * PLACE_CELLS, PLACE_CELLS, 1, HalfFloatType, LinearFilter);
  readonly around = foamTarget(2 * SIDES, SIDES, 1, HalfFloatType, LinearFilter);
  readonly nine = foamTarget(10, 2, 1, HalfFloatType, LinearFilter);
  private readonly inputs = { rlTurn: { value: new Matrix3() }, rlSky: { value: { x: 1, y: 1 } }, envMap: { value: null as Texture | null }, rlEase: { value: 1 }, rlBeach: { value: { x: 0, y: 0 } }, rlAround: { value: this.around.texture } };
  private passes?: [FoamPass, FoamPass, FoamPass];
  private thrown?: FoamPass;
  private made = '';
  private readonly turn = new Matrix4();
  private readonly euler = new Euler();
  private hour?: Texture;
  /** The sea's time of the last picture; not a number: the next one starts anew. */
  last = Number.NaN;
  /** The next picture brings the place anew, the one after it the light from it. */
  private placeNext = true;
  private litAt = Number.NaN;

  constructor() {
    riderLightUniforms.rlPlace.value = this.place.texture;
    riderLightUniforms.rlLight.value = this.nine.texture;
    if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { riderPlace: this, riderSky: RIDER_SKY });
  }

  /** Before each picture that shows a surfer. */
  draw({ renderer, scene, skyLight, water, foam, body, board, wet = 0, eye, beach, time }: PlaceInput): void {
    const { rlOn, rlBody, rlCorner, rlSun, rlSunFoam, rlSunSea, rlSea, rlSand } = riderLightUniforms, sky = scene.environment;
    const height = (sky?.image as { height?: number } | undefined)?.height ?? 0;
    rlOn.value.x = riderLight.on && body && height > 0 && scene.environmentIntensity > 0 ? 1 : 0;
    if (!rlOn.value.x || !body || !sky) return;
    const own = water.materialUniforms, value = <T>(name: string) => own[name].value as T;
    // One half of the work a picture, the place or the light from it; another hour, another sea, or one that jumped: both at once.
    const gone = time - this.last, anew = this.hour !== sky || !(gone >= 0 && gone < 0.5), place = anew || this.placeNext, light = anew || !this.placeNext;
    if (!standsIn(body, place, eye)) { rlOn.value.x = 0; return; }
    if (board) layDeck(board, wet, value<Vector3>('waterSunDirection')); else riderLightUniforms.rlDeck.value[0].set(0, -1e4, 0, 0.01);
    if (place) for (const [n, cell] of PLACE_CELL.entries()) {
      // Whole cells: a sea that stands still stays the same picture while the surfer goes over it.
      const from = [rlBody.value.x, rlBody.value.y].map((v) => (Math.round(v / cell) - PLACE_CELLS / 2) * cell);
      if (n === 0) rlCorner.value.set(from[0], from[1], rlCorner.value.z, rlCorner.value.w); else { rlCorner.value.z = from[0]; rlCorner.value.w = from[1]; }
    }
    rlSun.value.copy(value<Vector3>('waterSunDirection'));
    const sun = value<Color>('waterSunRadiance'), hour = hourFoamUniforms.hourFoam.value, up = Math.max(0.1, rlSun.value.y);
    rlSunFoam.value.set(sun.r, sun.g, sun.b, 0).multiplyScalar(FOAM_SUN * FOAM_LIT * up * hour.x).setW(FOAM_LIT * hour.y);
    rlSunSea.value.set(sun.r, sun.g, sun.b);
    // Over a bed the sea sends back more: the water's own formula (`waterBodyReflectance`) at the depth under the surfer, for light that comes up from all sides.
    if (place) {
      const deep = value<Vector3>('waterDeepReflectance'), bed = value<Vector3>('waterBedAlbedo'), loss = value<Vector3>('waterDiffuseAttenuation');
      const path = Math.max(0, water.beachDepthAt(rlBody.value.x, rlBody.value.y)) * (1 / inWater(rlSun.value.y) + 1 / inWater(2 / 3));
      for (const c of ['x', 'y', 'z'] as const) rlSea.value[c] = deep[c] + (bed[c] - deep[c]) * Math.exp(-loss[c] * path);
    }
    rlSand.value.set(...SAND, scene.environmentIntensity / skyLight);
    // One sun and one sky for the surfer and for what is beside them: the white water's, whatever the hour makes of them (`MOOD_HOURS`), and on the beach the drawn sand's.
    const ashore = beach !== undefined, share = ashore ? scene.environmentIntensity / skyLight : RIDER_SKY.value * (RIDER_SKY.hour ? hour.y : 1);
    rlOn.value.y = (share * skyLight) / scene.environmentIntensity;
    rlOn.value.z = RIDER_SKY.hour && !ashore ? hour.x : 1;
    // What the sea's glints have over their lobe's own light, the sun in the film of water has; not under Classic water, and not on the beach.
    riderLightUniforms.rlGlint.value = waterMood.on && !ashore ? waterMoodUniforms.waterMoodGlint.value.x : 1;
    // The same sun and sky on what of them is seen through the water.
    riderLimbUniforms.riderLimb.value.set(rlOn.value.z, share);
    const { inputs } = this;
    inputs.rlSky.value = { x: skyLight, y: share };
    inputs.envMap.value = sky;
    inputs.rlTurn.value.setFromMatrix4(this.turn.makeRotationFromEuler(this.euler.copy(scene.environmentRotation))).transpose();
    inputs.rlBeach.value = { x: beach ?? 0, y: beach === undefined ? 0 : 1 };
    if (light) {
      inputs.rlEase.value = anew ? 1 : 1 - Math.exp(-Math.max(0, time - this.litAt) / EASE);
      this.litAt = time;
    }
    this.hour = sky;
    this.last = time;
    this.placeNext = !place || anew;
    this.make(own, foam, height);
    foamPasses(renderer, () => {
      const [from, around, nine] = this.passes!, many = foam?.board?.places.places.used ?? 0;
      if (place) {
        from.draw(renderer, this.place, { clear: true });
        if (many > 0) this.thrown?.draw(renderer, this.place, { points: many });
      }
      if (light) {
        around.draw(renderer, this.around, { clear: true });
        nine.draw(renderer, this.nine, { points: 3 });
      }
    });
  }

  /** The programs for this sea: with the steep wall or the pool's wave in its heights, and with the live foam's pile. */
  private make(own: Record<string, { value: unknown }>, foam: FoamLive | undefined, height: number): void {
    const water = { ...own, ...foam?.lanesOfWave } as Record<string, IUniform>, { foamLanes, foamLanesFrom } = water, steep = steepLook.on && own.steepHead !== undefined && !foamLanes;
    const key = [steep, foam?.motion.pile.uniforms.foamPile.value.uuid, (foamLanes?.value as Texture | undefined)?.uuid, height, riderLight.version, foam?.board !== undefined].join();
    if (key === this.made) return;
    this.made = key;
    this.passes?.forEach((pass) => pass.dispose());
    this.thrown?.dispose();
    this.thrown = foam?.board && new FoamPass({ ...foam.board.places.uniforms, rlBody: riderLightUniforms.rlBody, rlCorner: riderLightUniforms.rlCorner }, THROWN, { vertex: THROWN_VERTEX, blending: CustomBlending });
    if (this.thrown) Object.assign(this.thrown.material, { blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendEquationAlpha: MaxEquation, blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor });
    const { rlBody, rlCorner } = riderLightUniforms, { waterSurface, waterGrid, waterGridSize, waterBed, steepHead, steepLane, steepShown, steepTop } = water;
    const place = PLACE(foam !== undefined), shared = { ...riderLightUniforms, ...this.inputs } as unknown as Record<string, IUniform>;
    this.passes = [
      new FoamPass({ waterSurface, waterGrid, waterGridSize, waterBed, rlBody, rlCorner, rlBeach: this.inputs.rlBeach as unknown as IUniform, ...foam?.motion.pile.uniforms, ...(foamLanes ? { foamLanes, foamLanesFrom } : {}), ...(steep ? { steepHead, steepLane, steepShown, steepTop } : {}) },
        steep ? withSteepHeights(place) : place),
      new FoamPass(shared, AROUND(height)),
      new FoamPass(shared, NINE(height), { vertex: FULL, triangles: true, blending: NormalBlending }),
    ];
  }

  dispose(): void {
    this.passes?.forEach((pass) => pass.dispose());
    this.thrown?.dispose();
    for (const target of [this.place, this.around, this.nine]) target.dispose();
  }
}

const skeletons = new WeakMap<Object3D, Map<string, Bone>>();
const from = new Vector3(), to = new Vector3(), way = new Vector3();

/** The bars from the pose of this picture, and with a new `place` where it is taken: the feet's height and the hips. False for a body without bones. */
function standsIn(body: Object3D, place: boolean, eye: Vector3): boolean {
  let bones = skeletons.get(body);
  if (!bones) {
    const found = new Map<string, Bone>();
    body.traverse((object) => { if ((object as Bone).isBone) found.set(object.name, object as Bone); });
    bones = found;
    skeletons.set(body, found);
  }
  if (!BAR.every(([a, b]) => bones.has(a) && bones.has(b))) return false;
  body.updateWorldMatrix(true, true);
  const { rlBars, rlBody, rlMany, rlFine } = riderLightUniforms, hips = bones.get(BONES.hips)!.matrixWorld.elements;
  const fine = 1 - Math.min(1, Math.max(0, (Math.hypot(hips[12] - eye.x, hips[13] - eye.y, hips[14] - eye.z) - FAR[0]) / (FAR[1] - FAR[0])));
  rlMany.value = fine > 0 ? BARS : FAR_BARS;
  rlFine.value = fine;
  let low = Infinity;
  BAR.forEach(([a, b, thick, near, far], k) => {
    from.setFromMatrixPosition(bones.get(a)!.matrixWorld);
    to.setFromMatrixPosition(bones.get(b)!.matrixWorld);
    const long = way.copy(to).sub(from).length();
    way.divideScalar(Math.max(1e-4, long));
    from.addScaledVector(way, Math.min(0.45 * long, near * thick));
    to.addScaledVector(way, -Math.min(0.45 * long, far * thick));
    rlBars.value[2 * k].set(from.x, from.y, from.z, k < FAR_BARS ? thick : Math.max(1e-3, fine * thick));
    rlBars.value[2 * k + 1].set(to.x, to.y, to.z, 0);
    low = Math.min(low, from.y, to.y);
  });
  if (place) rlBody.value.set(hips[12], hips[14], low, ROWS[1] - ROWS[0]);
  return true;
}

const decks = new WeakMap<Object3D, { half: Vector3; middle: Vector3; colour: Vector3 }>();

/** The board as one strip, from the mesh as it is drawn. */
function layDeck(board: Group, wet: number, sun: Vector3): void {
  let deck = decks.get(board);
  if (!deck) {
    board.updateWorldMatrix(true, true);
    const inside = new Matrix4().copy(board.matrixWorld).invert(), box = new Box3(), one = new Box3();
    let colour: Vector3 | undefined;
    board.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh || !Array.isArray(mesh.material)) return;
      mesh.geometry.computeBoundingBox();
      box.union(one.copy(mesh.geometry.boundingBox!).applyMatrix4(new Matrix4().multiplyMatrices(inside, mesh.matrixWorld)));
      colour ??= meanColour((mesh.material as Material[])[0] as MeshStandardMaterial);
    });
    if (box.isEmpty()) return;
    deck = { half: box.getSize(new Vector3()).multiplyScalar(0.5), middle: box.getCenter(new Vector3()), colour: colour ?? new Vector3(0.5, 0.5, 0.5) };
    decks.set(board, deck);
  }
  const { rlDeck: { value: [middle, nose, out, colour] } } = riderLightUniforms, m = board.matrixWorld;
  from.copy(deck.middle).applyMatrix4(m);
  middle.set(from.x, from.y, from.z, 0.94 * deck.half.z);
  from.set(0, 0, 1).transformDirection(m);
  // An outline is no box: a board's area is some four fifths of it.
  nose.set(from.x, from.y, from.z, 0.8 * deck.half.x);
  from.set(0, 1, 0).transformDirection(m);
  out.set(from.x, from.y, from.z, wet);
  colour.set(deck.colour.x, deck.colour.y, deck.colour.z, sunOn(sun));
}

/** How much of the deck round the feet the sun reaches past the body: three by five places against the bars. */
function sunOn(sun: Vector3): number {
  const { rlBars: { value: bars }, rlDeck: { value: [middle, nose, out] } } = riderLightUniforms;
  let free = 0;
  for (let i = -2; i <= 2; i += 1) for (let j = -1; j <= 1; j += 1) {
    // Across the board: out x nose.
    const u = 0.35 * i * middle.w, v = 0.6 * j * nose.w;
    from.set(middle.x + u * nose.x + v * (out.y * nose.z - out.z * nose.y), middle.y + u * nose.y + v * (out.z * nose.x - out.x * nose.z), middle.z + u * nose.z + v * (out.x * nose.y - out.y * nose.x));
    let open = 1;
    for (let k = 0; k < BARS && open > 0; k += 1) {
      const a = bars[2 * k], b = bars[2 * k + 1], ax = b.x - a.x, ay = b.y - a.y, az = b.z - a.z, wx = from.x - a.x, wy = from.y - a.y, wz = from.z - a.z;
      const along = sun.x * ax + sun.y * ay + sun.z * az, c = Math.max(1e-5, ax * ax + ay * ay + az * az), d = sun.x * wx + sun.y * wy + sun.z * wz, e = ax * wx + ay * wy + az * wz;
      const s = Math.min(1, Math.max(0, (e - along * d) / Math.max(1e-5, c - along * along))), t = along * s - d;
      if (t <= 0) continue;
      const gap = Math.hypot(wx + t * sun.x - s * ax, wy + t * sun.y - s * ay, wz + t * sun.z - s * az) - a.w;
      open *= Math.min(1, Math.max(0, 0.5 + gap / 0.06));
    }
    free += open / 15;
  }
  return free;
}

/** The deck's own colour in the mean, linear, from the picture on it. */
function meanColour({ map, color }: MeshStandardMaterial): Vector3 {
  const mean = new Vector3(1, 1, 1), data = (map?.image as { data?: ArrayLike<number> } | undefined)?.data;
  if (data) {
    const linear = (v: number) => (map!.colorSpace === SRGBColorSpace ? (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) : v), step = 4 * Math.max(1, Math.floor(data.length / 4 / 4096));
    mean.set(0, 0, 0);
    let count = 0;
    for (let k = 0; k + 3 < data.length; k += step, count += 1) mean.add(way.set(linear(data[k] / 255), linear(data[k + 1] / 255), linear(data[k + 2] / 255)));
    mean.divideScalar(Math.max(1, count));
  }
  return mean.multiply(way.set(color.r, color.g, color.b));
}

