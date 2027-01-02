import {
  Color, DepthTexture, DoubleSide, FrontSide, GLSL3, Group, HalfFloatType, Matrix4, Mesh, NearestFilter, PlaneGeometry, RGBAFormat, ShaderMaterial,
  UnsignedIntType, Vector2, Vector4, WebGLRenderTarget, type Camera, type Material, type Object3D, type PerspectiveCamera, type SkinnedMesh, type Texture,
  type WebGLRenderer,
} from 'three';
import { DEV_TOOLS } from '../../devTools';
import { WATER_F0, WATER_IOR, refractedCosine, type Point3, type Rgb } from '../waterOptics';
import { waterCubicPars } from './cubicSurface';
import { waterFoldPars } from './waterFold';
import { PLUME_DENSITY } from './richWaterGlsl';
import { seeThroughSmooth } from './lookSwitches';
import { STEEP_AHEAD, STEEP_BACK, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS } from '../../wave/steepMap';
import { withPoolLayer } from './poolUnder';
import { steepLook, withSteepLayer } from './steepGlsl';
import { seeThroughBox, targetBox } from './seeThroughBox';

/**
 * Round G6 (`?seeThrough=on`, docs/research/water-look-g6): the rider's and the board's parts under the water drawn
 * through it, faded with depth. Drawing only, off by default, pinned off online.
 *
 * Each frame a small layer (half the canvas's width and height) draws only the rider and the board: every vertex under
 * the local surface is raised to where refraction shows it (`apparentDepth`, one recompute), and the layer keeps its
 * colour (its albedo times the light that reaches it under the water, as a share of the light the water's surface
 * gets) and its path in the water s = d / cos θₜ (`submergedPath`). The water's program (Rich and Classic) reads the
 * layer where it mixes its body colour, before the plume, the foam and the sky's reflection go on:
 *   body → mix( body, T·k·L_obj + (1 − T)·R∞·gain, cover ),  T = e^(−c·s)
 * so foam, plume, glitter and the Fresnel stay on top (`seeThroughComposite`). The water-physics advisor's consult is
 * in the round's brief.
 */

/** Water-to-air radiance factor t/n² for a ray leaving the water near normal (the n-squared law): 0.98 / 1.777. */
export const RADIANCE_FACTOR = (1 - WATER_F0) / (WATER_IOR * WATER_IOR);
/** The slower image attenuation the advisor's note 1 allows (Lee et al. 2015's Secchi disk): 1.5 K on the way up. */
export const SLOW_ATTENUATION = 1.5;
/**
 * The two owner decisions, provisional, the physical value the default (no URL switch: a dev page sets them for a
 * contact sheet): x the radiance factor (t/n² ≈ 0.55, or 1), y the image's attenuation on the way up (0: c, the beam
 * attenuation; 1: 1.5·K, the slower one).
 */
export const SEE_THROUGH_KNOBS = { radiance: RADIANCE_FACTOR, slow: 0 } as const;
/** The layer's size against the canvas, per side (a quarter of the pixels). */
export const LAYER_SCALE = 0.5;
/**
 * Round G10 (`?seeThrough=smooth`, docs/research/water-look-g10): the samples a layer texel takes for its outline.
 *
 * With `on`, a layer texel is covered or not, and the water reads the four nearest texels bilinearly, so the outline is
 * drawn on the half-size grid: a stair-step one texel (2 px) wide where a thin part's edge runs at a slant (G6). No
 * full-size picture of the submerged outline exists to guide an edge-aware upsample: in the frame the water hides it,
 * and the frame's own depth holds the water's surface. So `smooth` puts the outline's position inside each texel into
 * the layer: the same half-size layer drawn with this many samples a texel, into two targets, (colour, 1) and (path, the
 * eye's distance, 0, 1), averaged over the samples. Each texel then holds the share of it covered, and the covered
 * part's colour, path and distance times that share; the water weighs the four texels by their bilinear weight and their
 * share (`seeThroughSmoothFragmentPars`). Interior texels read as before (share 1).
 */
export const SMOOTH_SAMPLES = 4;
/**
 * How far in front of the water's pixel the layer's point may stand and still be read, m: a half-size layer texel
 * near the waterline. Past it the layer's point is not under this water; behind the pixel by more than its own path
 * allows, the water in view is a nearer surface (a crest in front), and its path is the longer one, n × the distance.
 */
export const DEPTH_SLACK = 0.3;
/** The dev ladder's depths below the local surface, m (the brief's depth ladder). */
export const LADDER_DEPTHS = [0.1, 0.3, 0.6, 1, 2] as const;
/** The ladder's albedo: a grey card, linear. */
export const LADDER_ALBEDO = 0.5;

const n2 = WATER_IOR * WATER_IOR;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** The ray's path in the water to a point `depth` below the surface, seen at air-side cosine `cosine`: d / cos θₜ. */
export function submergedPath(depth: number, cosine: number): number {
  return Math.max(0, depth) / refractedCosine(cosine);
}

/**
 * Where refraction shows a point `depth` below a flat surface, seen at air-side cosine `cosine` (parallel rays):
 * d′ = d · cos θᵢ / √(n² − sin² θᵢ). 1/n looking straight down; to 0 at grazing.
 */
export function apparentDepth(depth: number, cosine: number): number {
  const c = clamp01(cosine);
  return (Math.max(0, depth) * c) / Math.sqrt(n2 - (1 - c * c));
}

/** The smallest air-side cosine the bend and the path take (a ray 1° above the surface). */
export const MIN_COSINE = 0.02;

/**
 * The bend for one vertex (mirrored in the layer's vertex shader): raised along the surface's normal from `depth`
 * (along the normal) to its apparent depth, with θᵢ from the camera to the true point, then once more from the camera
 * to the raised one. Returns the raised point, its apparent depth, the cosine used and the path s = d / cos θₜ.
 */
export function bendPoint(camera: Point3, point: Point3, depth: number, normal: Point3 = { x: 0, y: 1, z: 0 }): { point: Point3; apparent: number; cosine: number; path: number } {
  const raise = (cosine: number) => {
    const apparent = apparentDepth(depth, cosine);
    const lift = Math.max(0, depth) - apparent;
    return { apparent, point: { x: point.x + normal.x * lift, y: point.y + normal.y * lift, z: point.z + normal.z * lift } };
  };
  const cosineTo = (p: Point3) => {
    const v = { x: camera.x - p.x, y: camera.y - p.y, z: camera.z - p.z };
    const length = Math.hypot(v.x, v.y, v.z) || 1;
    return Math.max(MIN_COSINE, Math.min(1, (v.x * normal.x + v.y * normal.y + v.z * normal.z) / length));
  };
  const first = raise(cosineTo(point));
  const cosine = cosineTo(first.point);
  const second = raise(cosine);
  return { point: second.point, apparent: second.apparent, cosine, path: submergedPath(depth, cosine) };
}

/**
 * The search for the place where a line of sight leaves the wall: its first step, m, how much each next one grows, the most there are (16 m in all), and how many follow
 * between the last two. Three are as near the bent ray as four on the sharp turn's fins, tail and pad (half of their points within 4 pixels from the low camera); two are up to 36 off at the crest's edge.
 */
export const FACE_SEARCH = { leastCosine: MIN_COSINE, by: 0.12, grows: 2.4, steps: 6, closer: 3 } as const;

/** The drawn water at (x, z): its height and its slopes along x and z. */
export type DrawnWater = (x: number, z: number) => readonly [number, number, number];

/** How far from a point under the drawn water the straight line to the eye leaves it (`steepLeaves` in `withSteepLayer`); 0 where it does not, or where the point is above the water. */
export function leavesWater(from: Point3, ray: Point3, water: DrawnWater, by: number = FACE_SEARCH.by): number {
  const under = (far: number) => water(from.x + ray.x * far, from.z + ray.z * far)[0] - from.y - ray.y * far;
  let inside = under(0), outside = 1, near = 0, to = 0;
  if (inside <= 0) return 0;
  for (let i = 0; i < FACE_SEARCH.steps; i += 1) {
    to = near + by;
    outside = under(to);
    if (outside <= 0) break;
    near = to;
    inside = outside;
    by *= FACE_SEARCH.grows;
  }
  if (outside > 0) return 0;
  for (let i = 0; i < FACE_SEARCH.closer; i += 1) {
    const middle = near + (to - near) * Math.min(0.9, Math.max(0.1, inside / (inside - outside))), left = under(middle);
    if (left > 0) { near = middle; inside = left; outside *= 0.5; } else { to = middle; outside = left; inside *= 0.5; }
  }
  return near + ((to - near) * inside) / Math.max(1e-6, inside - outside);
}

/**
 * The bend behind a steep face (mirrored in the layer's vertex shader on the Canyon's wall, `withSteepLayer`): lifted square to the drawn water where the line of
 * sight leaves it, then once more from where that puts it. Undefined where the line does not leave the water: the layer's own lift stays.
 */
export function bendBehindFace(camera: Point3, point: Point3, water: DrawnWater): { point: Point3; path: number } | undefined {
  const toEye = (from: Point3) => {
    const v = { x: camera.x - from.x, y: camera.y - from.y, z: camera.z - from.z }, length = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / length, y: v.y / length, z: v.z / length };
  };
  const lift = (from: Point3, ray: Point3, far: number) => {
    const at = { x: from.x + ray.x * far, y: from.y + ray.y * far, z: from.z + ray.z * far }, [, dx, dz] = water(at.x, at.z), length = Math.hypot(dx, 1, dz);
    const normal = { x: -dx / length, y: 1 / length, z: -dz / length };
    return bendPoint(camera, point, Math.max(0, (at.x - point.x) * normal.x + (at.y - point.y) * normal.y + (at.z - point.z) * normal.z), normal);
  };
  const ray = toEye(point), far = leavesWater(point, ray, water);
  if (!(far > 0)) return undefined;
  const seen = lift(point, ray, far), moved = Math.hypot(seen.point.x - point.x, seen.point.y - point.y, seen.point.z - point.z);
  const again = toEye(seen.point), next = leavesWater(seen.point, again, water, Math.max(FACE_SEARCH.by, 1.05 * (far - moved)));
  return next > 0 ? lift(seen.point, again, next) : seen;
}

/** Room around a mesh's or a skeleton's own place that holds all of it, m; and how far one wave's shape can move the water another one stands in (`MOVED_MOST`, `steepGlsl.ts`). */
const BODY_ROOM = 3;
const WALL_ROOM = 12;

/** Whether any wave's steep share lies under `roots`: the lanes beside them, from where the shape begins behind the crest to where it ends ahead of the foot. */
export function wallUnder(roots: readonly Object3D[], head: Float32Array, lane: Float32Array): boolean {
  let west = Infinity, east = -Infinity, out = Infinity, inshore = -Infinity;
  for (const root of roots) {
    root.traverseVisible((object) => {
      const mesh = object as SkinnedMesh;
      if (!mesh.isMesh) return;
      const { 12: x, 14: z } = (mesh.skeleton?.bones[0] ?? mesh).matrixWorld.elements;
      west = Math.min(west, x - BODY_ROOM);
      east = Math.max(east, x + BODY_ROOM);
      out = Math.min(out, z - BODY_ROOM);
      inshore = Math.max(inshore, z + BODY_ROOM);
    });
  }
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    const from = head[slot * STEEP_HEAD], lanes = head[slot * STEEP_HEAD + 1];
    // A place reads the four lanes round it.
    const last = Math.min(lanes - 1, Math.floor((east - from) / STEEP_LANE_SPACING) + 2);
    for (let i = Math.max(0, Math.floor((west - from) / STEEP_LANE_SPACING) - 1); i <= last; i += 1) {
      const o = (slot * STEEP_LANES + i) * STEEP_LANE_STRIDE;
      if (lane[o + 6] > 0 && inshore > lane[o] - STEEP_BACK - WALL_ROOM && out < lane[o] + lane[o + 1] + STEEP_AHEAD + WALL_ROOM) return true;
    }
  }
  return false;
}

/**
 * The image's attenuation on the way up, m⁻¹ per channel: the beam attenuation c (or, with `slow` at 1, 1.5·K), and
 * inside the break the plume's `PLUME_DENSITY`·air (the game's whiteness per unit void fraction per metre).
 */
export function seeThroughAttenuation(beam: Rgb, diffuse: Rgb, air = 0, slow = 0): Rgb {
  return [0, 1, 2].map((i) => beam[i] + (SLOW_ATTENUATION * diffuse[i] - beam[i]) * slow + PLUME_DENSITY * Math.max(0, air)) as unknown as Rgb;
}

/**
 * The light that reaches a submerged surface, as a share of the light on the water's own surface (the water's program
 * lights the mixed colour as it lights its body): the refracted sun, dimmed by e^(−K·z / cos θ_sun,water), on the
 * share `sunShare` of the surface's light; and the sky's light from above only, dimmed by e^(−K·z), with the water's
 * own upwelling R∞ from below, on the rest. `normal` and `sun` are unit vectors (the sun toward the sun).
 */
export function submergedLight(normal: Point3, sun: Point3, depth: number, diffuse: Rgb, deep: Rgb, sunShare: number): Rgb {
  const sunCos = clamp01(sun.y);
  const sinAir = Math.sqrt(1 - sunCos * sunCos);
  const sinWater = sinAir / WATER_IOR;
  const cosWater = Math.sqrt(1 - sinWater * sinWater);
  const flat = Math.hypot(sun.x, sun.z) || 1;
  const below = { x: (sun.x / flat) * sinWater, y: cosWater, z: (sun.z / flat) * sinWater };
  const facing = Math.max(0, normal.x * below.x + normal.y * below.y + normal.z * below.z);
  const t = 1 - WATER_F0;
  const up = 0.5 + 0.5 * normal.y;
  const z = Math.max(0, depth);
  return [0, 1, 2].map((i) => {
    const sunPart = sunShare * t * (facing / cosWater) * Math.exp((-diffuse[i] * z) / cosWater);
    const skyPart = (1 - sunShare) * (up + deep[i] * (1 - up)) * Math.exp(-diffuse[i] * z);
    return sunPart + skyPart;
  }) as unknown as Rgb;
}

/**
 * The colour the water's program mixes in where the layer covers (albedo space, before the plume and the foam):
 * T·k·L_obj + (1 − T)·L∞, T = e^(−attenuation·path), L∞ = R∞ × the body gain.
 */
export function seeThroughComposite(object: Rgb, path: number, attenuation: Rgb, deep: Rgb, gain: number, radiance = RADIANCE_FACTOR): Rgb {
  return [0, 1, 2].map((i) => {
    const t = Math.exp(-attenuation[i] * Math.max(0, path));
    return t * radiance * object[i] + (1 - t) * deep[i] * gain;
  }) as unknown as Rgb;
}

/**
 * Skin as the water meets it (the rebuilt surfers', whose pictures are of dry skin). Dry skin's colour is dimmed by its own surface: 2 % of the light turns back
 * outside, and 47.5 % of what comes up from within turns back inside. Water is nearly as dense as skin, so under it that surface is as good as gone, and the
 * colour of the skin itself is seen: R / ((1 − 0.02)(1 − 0.475) + 0.475 R). Without it an arm went brown at the waterline.
 */
const SKIN_OUTSIDE = 0.02, SKIN_WITHIN = 0.475, SKIN_THROUGH = (1 - SKIN_OUTSIDE) * (1 - SKIN_WITHIN);
export function skinInWater(dry: Rgb): Rgb {
  return dry.map((r) => r / (SKIN_THROUGH + SKIN_WITHIN * r)) as unknown as Rgb;
}

/** The layer's own functions, mirroring `apparentDepth` and `submergedPath`. */
const layerFunctions = /* glsl */ `
const float SEE_N2 = ${n2.toFixed(6)};
float seeApparent( float depth, float c ) {
  return max( depth, 0.0 ) * c / sqrt( SEE_N2 - ( 1.0 - c * c ) );
}
float seeRefractedCosine( float c ) {
  return sqrt( 1.0 - ( 1.0 - c * c ) / SEE_N2 );
}
`;

export const layerVertex = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
uniform sampler2D waterSurface;
uniform vec4 waterGrid;
uniform vec2 waterGridSize;
${waterFoldPars}
${waterCubicPars}
${layerFunctions}
#ifdef LAYER_LADDER
uniform float ladderDepth;
#endif
#ifdef LAYER_OUTFIT
attribute vec4 outfitCoverage;
varying vec4 vCoverage;
#endif
varying vec2 vLayerUv;
varying vec3 vLayerNormal;
varying float vLayerDepth;
varying float vLayerPath;
void main() {
  #include <skinbase_vertex>
  vec3 objectNormal = vec3( normal );
  #include <skinnormal_vertex>
  vec3 transformed = vec3( position );
  #include <skinning_vertex>
  vec4 world = modelMatrix * vec4( transformed, 1.0 );
  vLayerNormal = normalize( mat3( modelMatrix ) * objectNormal );
  vLayerUv = uv;
#ifdef LAYER_OUTFIT
  vCoverage = outfitCoverage;
#endif
  vec3 surface = waterCubic( world.xz );
#ifdef LAYER_LADDER
  world.y = surface.x - ladderDepth;
#endif
  vec3 up = normalize( vec3( -surface.y, 1.0, -surface.z ) );
  // The depth along the surface's normal; above the water the layer only hides what is behind (no colour).
  float depth = ( surface.x - world.y ) * up.y;
  vLayerDepth = surface.x - world.y;
  vLayerPath = depth;
  if ( depth > 0.0 ) {
    float c = clamp( dot( up, normalize( cameraPosition - world.xyz ) ), ${MIN_COSINE.toFixed(3)}, 1.0 );
    vec3 bent = world.xyz + up * ( depth - seeApparent( depth, c ) );
    c = clamp( dot( up, normalize( cameraPosition - bent ) ), ${MIN_COSINE.toFixed(3)}, 1.0 );
    world.xyz += up * ( depth - seeApparent( depth, c ) );
    vLayerPath = depth / seeRefractedCosine( c );
  }
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const layerFragment = /* glsl */ `
uniform vec3 diffuse;
uniform float layerAlphaTest;
uniform vec3 waterSunDirection;
uniform vec3 waterDiffuseAttenuation;
uniform vec3 waterDeepReflectance;
uniform float seeThroughSunShare;
#ifdef LAYER_MAP
uniform sampler2D layerMap;
#endif
#ifdef LAYER_CLOTH
uniform vec3 uCloth;
#endif
#ifdef LAYER_OUTFIT
uniform vec3 uSuit;
uniform vec3 uAccent;
uniform vec3 uBottoms;
varying vec4 vCoverage;
#endif
varying vec2 vLayerUv;
varying vec3 vLayerNormal;
varying float vLayerDepth;
varying float vLayerPath;
void main() {
  vec4 albedo = vec4( diffuse, 1.0 );
#ifdef LAYER_MAP
  albedo *= texture2D( layerMap, vLayerUv );
#endif
#ifdef LAYER_CLOTH
  albedo.rgb *= mix( vec3( 1.0 ), uCloth, albedo.a );
#endif
  if ( albedo.a < layerAlphaTest ) discard;
#ifdef LAYER_OUTFIT
  float garmentA = smoothstep( -0.004, 0.004, vCoverage.x );
  float garmentB = smoothstep( -0.004, 0.004, vCoverage.y ) * ( 1.0 - garmentA );
  float accent = smoothstep( -0.004, 0.004, vCoverage.z ) * garmentA;
  albedo.rgb = mix( albedo.rgb, mix( uSuit, uAccent, accent ), garmentA );
  albedo.rgb = mix( albedo.rgb, uBottoms, garmentB );
#ifdef LAYER_SKIN
  // skinInWater
  albedo.rgb *= mix( vec3( 1.0 ), 1.0 / ( vec3( ${SKIN_THROUGH.toFixed(4)} ) + ${SKIN_WITHIN.toFixed(3)} * albedo.rgb ), ( 1.0 - garmentA ) * ( 1.0 - garmentB ) );
#endif
#endif
  if ( vLayerPath <= 0.0 ) {
    gl_FragColor = vec4( 0.0 );
    return;
  }
  // submergedLight: the refracted sun on its share, the sky from above (and R∞ from below) on the rest.
  vec3 normal = normalize( vLayerNormal ) * ( gl_FrontFacing ? 1.0 : -1.0 );
  float sunCos = clamp( waterSunDirection.y, 0.0, 1.0 );
  float sinWater = sqrt( 1.0 - sunCos * sunCos ) / ${WATER_IOR.toFixed(3)};
  float cosWater = sqrt( 1.0 - sinWater * sinWater );
  vec2 flat2 = waterSunDirection.xz;
  flat2 = dot( flat2, flat2 ) > 1e-8 ? normalize( flat2 ) : vec2( 0.0 );
  vec3 below = vec3( flat2.x * sinWater, cosWater, flat2.y * sinWater );
  float facing = max( 0.0, dot( normal, below ) );
  float up = 0.5 + 0.5 * normal.y;
  float z = max( 0.0, vLayerDepth );
  vec3 light = seeThroughSunShare * ${(1 - WATER_F0).toFixed(6)} * ( facing / cosWater ) * exp( -waterDiffuseAttenuation * z / cosWater )
    + ( 1.0 - seeThroughSunShare ) * ( up + waterDeepReflectance * ( 1.0 - up ) ) * exp( -waterDiffuseAttenuation * z );
  gl_FragColor = vec4( albedo.rgb * light, 1.0 + vLayerPath );
}
`;

/**
 * Round G10's layer programs (`?seeThrough=smooth`): `layerVertex` and `layerFragment` rewritten, so `on`'s are left
 * exactly as they were. The vertex also hands on the eye's distance to the bent point; the fragment writes two targets
 * (GLSL 3): the colour with a share of 1, and the path and the distance, so the samples' average keeps each apart.
 */
const SMOOTH_VARYINGS = ['varying float vLayerPath;\nvoid main() {', 'varying float vLayerPath;\nvarying float vLayerEye;\nvoid main() {'] as const;
function rewrite(source: string, pairs: readonly (readonly [string, string])[]): string {
  return pairs.reduce((text, [from, to]) => {
    if (text.split(from).length !== 2) throw new Error(`?seeThrough=smooth needs the line ${from} once`);
    return text.replace(from, () => to);
  }, source);
}
export const layerVertexSmooth = rewrite(layerVertex, [
  SMOOTH_VARYINGS,
  ['gl_Position = projectionMatrix * viewMatrix * world;', 'vec4 eye = viewMatrix * world;\n  vLayerEye = -eye.z;\n  gl_Position = projectionMatrix * eye;'],
]);
export const layerFragmentSmooth = rewrite(`layout( location = 0 ) out highp vec4 seeColour;\nlayout( location = 1 ) out highp vec4 seePath;\n${layerFragment}`, [
  SMOOTH_VARYINGS,
  // The waterline drawn smooth too: the share of the texel under the water from the path's own footprint (the samples
  // only smooth the triangles' edges; the waterline is decided per texel).
  ['if ( vLayerPath <= 0.0 ) {\n    gl_FragColor = vec4( 0.0 );\n    return;\n  }',
    'float share = clamp( 0.5 + vLayerPath / max( fwidth( vLayerPath ), 1e-5 ), 0.0, 1.0 );\n  if ( share <= 0.0 ) {\n    seeColour = vec4( 0.0 );\n    seePath = vec4( 0.0 );\n    return;\n  }'],
  ['gl_FragColor = vec4( albedo.rgb * light, 1.0 + vLayerPath );', 'seeColour = vec4( albedo.rgb * light, 1.0 ) * share;\n  seePath = vec4( max( vLayerPath, 0.0 ), vLayerEye, 0.0, 1.0 ) * share;'],
]);

/** The water program's part (with the switch on): the layer read where the body colour is mixed. */
export const seeThroughFragmentPars = /* glsl */ `
uniform sampler2D waterSeeThrough;
uniform sampler2D waterSeeThroughDepth;
uniform mat4 waterSeeThroughView;
uniform vec2 waterSeeThroughClip;
uniform vec2 waterSeeThroughKnobs;
uniform float waterSeeThroughDebug;
vec4 waterSeeThroughProbe = vec4( 0.0 );
float waterSeeThroughDistance( float depth ) {
  float near = waterSeeThroughClip.x;
  float far = waterSeeThroughClip.y;
  return 2.0 * near * far / ( far + near - ( 2.0 * depth - 1.0 ) * ( far - near ) );
}
// T·k·L_obj + (1 − T)·R∞·gain where the layer covers (seeThroughComposite), four texels of the half-size layer weighed as
// a bilinear filter that skips the empty ones; nothing from below the surface (face < 0).
vec3 waterSeeThroughMix( vec3 body, float face, float air ) {
  if ( face < 0.0 ) return body;
  vec4 clip = waterSeeThroughView * vec4( vWaterWorld, 1.0 );
  if ( clip.w <= 0.0 ) return body;
  ivec2 size = textureSize( waterSeeThrough, 0 );
  vec2 g = ( clip.xy / clip.w * 0.5 + 0.5 ) * vec2( size ) - 0.5;
  ivec2 c = ivec2( floor( g ) );
  vec2 f = g - vec2( c );
  // This pixel's distance along the view axis, and per metre of it along the ray.
  float here = vViewPosition.z;
  float along = length( vViewPosition ) / max( 1e-4, vViewPosition.z );
  float cover = 0.0;
  vec3 colour = vec3( 0.0 );
  float path = 0.0;
  for ( int i = 0; i < 4; i ++ ) {
    ivec2 o = ivec2( i & 1, i >> 1 );
    ivec2 at = clamp( c + o, ivec2( 0 ), size - 1 );
    vec4 texel = texelFetch( waterSeeThrough, at, 0 );
    if ( texel.a <= 0.0 ) continue;
    float behind = ( waterSeeThroughDistance( texelFetch( waterSeeThroughDepth, at, 0 ).r ) - here ) * along;
    if ( behind < -${DEPTH_SLACK.toFixed(3)} ) continue;
    float w = ( o.x == 1 ? f.x : 1.0 - f.x ) * ( o.y == 1 ? f.y : 1.0 - f.y );
    cover += w;
    colour += w * texel.rgb;
    path += w * max( texel.a - 1.0, ${WATER_IOR} * behind - ${DEPTH_SLACK.toFixed(3)} );
  }
  if ( cover <= 0.0 ) return body;
  colour /= cover;
  path /= cover;
  vec3 attenuation = mix( waterAttenuation, ${SLOW_ATTENUATION.toFixed(3)} * waterDiffuseAttenuation, waterSeeThroughKnobs.y ) + ${PLUME_DENSITY.toFixed(3)} * max( 0.0, air );
  vec3 through = exp( -attenuation * path );
  vec3 seen = through * waterSeeThroughKnobs.x * colour + ( 1.0 - through ) * waterDeepReflectance * waterBodyGain;
  waterSeeThroughProbe = vec4( seen, cover );
  return mix( body, seen, cover );
}
`;

/**
 * Round G10's water part (`?seeThrough=smooth`): the same mix, `waterSeeThroughMix`, from the smooth layer. Each of the
 * four texels counts by its bilinear weight times its covered share a (`SMOOTH_SAMPLES`); its colour, path and eye
 * distance are its sums over a. The cover is the weighted share, so the outline falls where the samples put it, inside
 * the texel. A texel standing in front of this pixel's water by more than its slack is skipped, and one behind it takes
 * the longer path, as `on` does, from the layer's own distance rather than a depth texture (whose samples would not
 * average).
 */
export const seeThroughSmoothFragmentPars = /* glsl */ `
uniform sampler2D waterSeeThrough;
uniform sampler2D waterSeeThroughPath;
uniform mat4 waterSeeThroughView;
// The layer holds only the rider's part of the picture: its corner in the whole layer, and the whole layer's size (0: nothing).
uniform vec4 waterSeeThroughPlace;
uniform vec2 waterSeeThroughKnobs;
uniform float waterSeeThroughDebug;
vec4 waterSeeThroughProbe = vec4( 0.0 );
// ?seeThrough=smooth (round G10): T·k·L_obj + (1 − T)·R∞·gain where the layer covers, four texels of the half-size
// layer weighed by their bilinear weight and their covered share; nothing from below the surface (face < 0).
vec3 waterSeeThroughMix( vec3 body, float face, float air ) {
  if ( face < 0.0 || waterSeeThroughPlace.z <= 0.0 ) return body;
  vec4 clip = waterSeeThroughView * vec4( vWaterWorld, 1.0 );
  if ( clip.w <= 0.0 ) return body;
  ivec2 size = ivec2( waterSeeThroughPlace.zw );
  vec2 g = ( clip.xy / clip.w * 0.5 + 0.5 ) * vec2( size ) - 0.5;
  ivec2 c = ivec2( floor( g ) );
  ivec2 corner = ivec2( waterSeeThroughPlace.xy );
  ivec2 held = textureSize( waterSeeThrough, 0 );
  if ( any( lessThan( c + 1, corner ) ) || any( greaterThanEqual( c, corner + held ) ) ) return body;
  vec2 f = g - vec2( c );
  float here = vViewPosition.z;
  float along = length( vViewPosition ) / max( 1e-4, vViewPosition.z );
  float cover = 0.0;
  vec3 colour = vec3( 0.0 );
  float path = 0.0;
  for ( int i = 0; i < 4; i ++ ) {
    ivec2 o = ivec2( i & 1, i >> 1 );
    ivec2 at = clamp( c + o, ivec2( 0 ), size - 1 ) - corner;
    if ( any( lessThan( at, ivec2( 0 ) ) ) || any( greaterThanEqual( at, held ) ) ) continue;
    vec4 texel = texelFetch( waterSeeThrough, at, 0 );
    if ( texel.a <= 1e-3 ) continue;
    vec4 kept = texelFetch( waterSeeThroughPath, at, 0 ) / texel.a;
    float behind = ( kept.g - here ) * along;
    if ( behind < -${DEPTH_SLACK.toFixed(3)} ) continue;
    float w = ( o.x == 1 ? f.x : 1.0 - f.x ) * ( o.y == 1 ? f.y : 1.0 - f.y ) * texel.a;
    cover += w;
    colour += w * texel.rgb / texel.a;
    path += w * max( kept.r, ${WATER_IOR} * behind - ${DEPTH_SLACK.toFixed(3)} );
  }
  if ( cover <= 0.0 ) return body;
  colour /= cover;
  path /= cover;
  cover = min( cover, 1.0 );
  vec3 attenuation = mix( waterAttenuation, ${SLOW_ATTENUATION.toFixed(3)} * waterDiffuseAttenuation, waterSeeThroughKnobs.y ) + ${PLUME_DENSITY.toFixed(3)} * max( 0.0, air );
  vec3 through = exp( -attenuation * path );
  vec3 seen = through * waterSeeThroughKnobs.x * colour + ( 1.0 - through ) * waterDeepReflectance * waterBodyGain;
  waterSeeThroughProbe = vec4( seen, cover );
  return mix( body, seen, cover );
}
`;

const BODY_MIX = 'mix( waterBody * waterBodyGain,';

/**
 * The water program with the layer mixed in: every place it mixes its body colour (`waterBody * waterBodyGain`, before
 * the plume and the foam), `air` the plume's void fraction there (Rich `vWaterAir`, Classic none). With the dev probe on
 * (`waterSeeThroughDebug`), the pixel is the mixed colour and its cover, unlit (the depth ladder's measure). `smooth`
 * (round G10) reads the smooth layer (`seeThroughSmoothFragmentPars`); otherwise the text is G6's, unchanged.
 */
export function withSeeThrough(fragment: string, air: string, smooth = false): string {
  if (!fragment.includes(BODY_MIX)) throw new Error(`?seeThrough=on needs the line ${BODY_MIX}`);
  if (fragment.split('void main() {').length !== 2) throw new Error('?seeThrough=on needs one main()');
  if (fragment.split('#include <dithering_fragment>').length !== 2) throw new Error('?seeThrough=on needs <dithering_fragment>');
  return fragment
    .replace('void main() {', () => `${smooth ? seeThroughSmoothFragmentPars : seeThroughFragmentPars}\nvoid main() {`)
    .split(BODY_MIX).join(`mix( waterSeeThroughMix( waterBody * waterBodyGain, faceDirection, ${air} ),`)
    .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  if ( waterSeeThroughDebug > 0.5 ) gl_FragColor = waterSeeThroughProbe;');
}

type UniformMap = Record<string, { value: unknown }>;
/** Runs a drawing with the rider in a simpler form and puts the picture's own back (`SurferView.drawFar`). */
type Simply = (draw: () => void) => void;

/**
 * The sun's share of the light on a level water surface: the photographed sky's measured sun (irradiance per channel,
 * normal to the beam) at height `sunHeight` (sin of its elevation) against its sky's level irradiance (`skies.json`,
 * as `PhotoSky` and round G4 read them); or, before the photo loads, the painted sky's lights.
 */
export function sunShare(sun: readonly number[], sky: number, sunHeight: number): number {
  const direct = (0.2126 * sun[0] + 0.7152 * sun[1] + 0.0722 * sun[2]) * Math.max(0, sunHeight);
  return direct + sky > 0 ? direct / (direct + sky) : 0;
}

/**
 * The layer: a half-size target holding the submerged parts' colour and path, its depth, and the uniforms the water's
 * program reads. `render` draws the given roots into it with the layer's own materials (swapped in for the draw and
 * back), from the camera the frame is drawn with.
 */
export class SeeThroughLayer {
  readonly target: WebGLRenderTarget;
  /** Round G10 (`?seeThrough=smooth`): the multisampled layer, two targets (`SMOOTH_SAMPLES`); made on first use. */
  private smoothTarget?: WebGLRenderTarget;
  /** Dev only (round G10's reference stills): the layer's size against the canvas in place of `LAYER_SCALE`. */
  scaleOverride?: number;
  readonly uniforms: UniformMap;
  /** The dev ladder (`ladder(x, z)`): grey cards at `LADDER_DEPTHS` below the surface, drawn into the layer only. */
  readonly ladder = new Group();
  private readonly layerUniforms: UniformMap;
  private readonly materials = new WeakMap<Material, ShaderMaterial>();
  private readonly smoothMaterials = new WeakMap<Material, ShaderMaterial>();
  /** The same two on the Canyon with its steep face: the layer outlives a change of spot. */
  private readonly steepMaterials = [new WeakMap<Material, ShaderMaterial>(), new WeakMap<Material, ShaderMaterial>()] as const;
  /** And in the Wave Pool's Peeling tube under its new light (`poolUnder.ts`). */
  private readonly poolMaterials = [new WeakMap<Material, ShaderMaterial>(), new WeakMap<Material, ShaderMaterial>()] as const;
  private readonly runMaterials = [new WeakMap<Material, ShaderMaterial>(), new WeakMap<Material, ShaderMaterial>()] as const;
  private get runningTube(): boolean { return !!(this.water.tubeShape?.value as Float32Array | undefined)?.length; }

  private readonly swapped: [Mesh, Material | Material[]][] = [];
  private readonly size = new Vector2();
  private readonly clear = new Color();
  /** The water's uniforms (the dev probe's prediction reads its attenuation and body gain). */
  readonly water: UniformMap;
  /** Every root in one pass, so the samples are put together once. */
  private readonly together = new Group();
  private last?: { renderer: WebGLRenderer; camera: Camera; roots: readonly Object3D[]; simply?: Simply };

  constructor(water: UniformMap) {
    this.water = water;
    this.target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: true });
    this.target.depthTexture = new DepthTexture(1, 1, UnsignedIntType);
    this.target.texture.generateMipmaps = false;
    this.uniforms = {
      waterSeeThrough: { value: this.target.texture },
      waterSeeThroughDepth: { value: this.target.depthTexture },
      waterSeeThroughView: { value: new Matrix4() },
      waterSeeThroughClip: { value: new Vector2(0.1, 1000) },
      waterSeeThroughKnobs: { value: new Vector2(SEE_THROUGH_KNOBS.radiance, SEE_THROUGH_KNOBS.slow) },
      waterSeeThroughDebug: { value: 0 },
      // Round G10: the smooth layer's second target (path and distance), read only with `?seeThrough=smooth`.
      waterSeeThroughPath: { value: null },
      waterSeeThroughPlace: { value: new Vector4() },
    };
    this.layerUniforms = {
      waterSurface: water.waterSurface,
      waterGrid: water.waterGrid,
      waterGridSize: water.waterGridSize,
      waterSunDirection: water.waterSunDirection,
      waterDiffuseAttenuation: water.waterDiffuseAttenuation,
      waterDeepReflectance: water.waterDeepReflectance,
      seeThroughSunShare: { value: 0.5 },
    };
    // `?canyonFace=steep`: the drawn wall, for `withSteepLayer`.
    for (const name of ['steepHead', 'steepLane', 'steepTop']) if (water[name]) this.layerUniforms[name] = water[name];
    // The layer's own: shown where the wall is under the rider or the board (`render`), so that everywhere else its program reads the sea and leaves.
    if (water.steepShown) this.layerUniforms.steepShown = { value: 0 };
    // `?poolSea=light|new`: the wave the Peeling tube draws, for `withPoolLayer`.
    for (const name of ['poolLanes', 'poolLaneFrom', 'tubeShape']) if (water[name]) this.layerUniforms[name] = water[name];
    this.ladder.visible = false;
    this.together.matrixWorldAutoUpdate = false;
    LADDER_DEPTHS.forEach((depth, i) => {
      const card = new Mesh(new PlaneGeometry(0.3, 0.3).rotateX(-Math.PI / 2), this.layerMaterialFor(undefined, false, depth));
      card.position.set(i * 0.6, 0, 0);
      this.ladder.add(card);
    });
    if (DEV_TOOLS && typeof window !== 'undefined') Object.assign(window, { breaklineSeeThrough: this });
  }

  /** The dev ladder at (x, z), along +x; `undefined` hides it. */
  setLadder(x?: number, z?: number): void {
    this.ladder.visible = x !== undefined && z !== undefined;
    if (x !== undefined && z !== undefined) this.ladder.position.set(x, 0, z);
    this.ladder.updateMatrixWorld(true);
  }

  /** The sun's share of the light on the water's surface (`sunShare`). */
  setSunShare(share: number): void {
    this.layerUniforms.seeThroughSunShare.value = Math.min(1, Math.max(0, share));
  }

  /** Whether the water round the surfer is drawn from the machine's cross-sections now (`PoolLanes`). */
  private get inTube(): boolean {
    return !steepLook.on && this.water.poolLanesDrawn?.value === true;
  }

  private layerMaterialFor(source: Material | undefined, skinnedOutfit: boolean, ladderDepth?: number, smooth = false): ShaderMaterial {
    const standard = source as (Material & { color?: Color; map?: Texture | null; alphaTest?: number; side?: number; userData: Record<string, unknown> }) | undefined;
    const outfit = skinnedOutfit ? (standard?.userData.outfit as UniformMap | undefined) : undefined;
    const map = standard?.map ?? null;
    const defines: Record<string, string> = {};
    if (map) defines.LAYER_MAP = '';
    // What the layer cannot read off a material whose shader colours it: its colour under the water, and the player's colour of a cloth.
    const { underWater, cloth, drySkin } = (standard?.userData ?? {}) as { underWater?: Color; cloth?: { value: Color }; drySkin?: boolean };
    if (cloth) defines.LAYER_CLOTH = '';
    if (outfit) defines.LAYER_OUTFIT = '';
    if (outfit && drySkin) defines.LAYER_SKIN = '';
    if (ladderDepth !== undefined) defines.LAYER_LADDER = '';
    const vertex = smooth ? layerVertexSmooth : layerVertex;
    const material = new ShaderMaterial({
      name: 'see-through-layer',
      defines,
      uniforms: {
        ...this.layerUniforms,
        ...(outfit ?? {}),
        ...(cloth ? { uCloth: cloth } : {}),
        diffuse: { value: ladderDepth !== undefined ? new Color(LADDER_ALBEDO, LADDER_ALBEDO, LADDER_ALBEDO) : (underWater ?? standard?.color ?? new Color(1, 1, 1)) },
        layerMap: { value: map },
        layerAlphaTest: { value: standard?.alphaTest ?? 0 },
        ladderDepth: { value: ladderDepth ?? 0 },
      },
      vertexShader: steepLook.on && this.layerUniforms.steepHead ? withSteepLayer(vertex, FACE_SEARCH) : this.inTube ? withPoolLayer(vertex, FACE_SEARCH, this.runningTube) : vertex,
      fragmentShader: smooth ? layerFragmentSmooth : layerFragment,
      ...(smooth ? { glslVersion: GLSL3 } : {}),
      side: ladderDepth !== undefined ? DoubleSide : (standard?.side ?? FrontSide),
    });
    if (this.inTube && this.runningTube) material.customProgramCacheKey = () => 'see-through-layer-run';
    return material;
  }

  private layerMaterial(source: Material, smooth = false): ShaderMaterial {
    const cache = steepLook.on ? this.steepMaterials[smooth ? 1 : 0] : this.inTube ? (this.runningTube ? this.runMaterials : this.poolMaterials)[smooth ? 1 : 0] : smooth ? this.smoothMaterials : this.materials;
    let material = cache.get(source);
    if (!material) {
      material = this.layerMaterialFor(source, Boolean(source.userData.outfit), undefined, smooth);
      cache.set(source, material);
    }
    return material;
  }

  /** The smooth layer (round G10): half-float colour and path, `SMOOTH_SAMPLES` samples a texel, its own depth buffer. */
  private smoothLayer(): WebGLRenderTarget {
    if (!this.smoothTarget) {
      this.smoothTarget = new WebGLRenderTarget(1, 1, {
        type: HalfFloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: true, samples: SMOOTH_SAMPLES, count: 2,
      });
      for (const texture of this.smoothTarget.textures) texture.generateMipmaps = false;
    }
    return this.smoothTarget;
  }

  /**
   * The smooth layer cut to where the rider and the board are under the water, or none where they are not. The picture's
   * places stay the whole layer's (`waterSeeThroughPlace`): the target is a window on it.
   */
  private placeSmooth(camera: Camera, roots: readonly Object3D[], width: number, height: number): WebGLRenderTarget | undefined {
    const place = this.uniforms.waterSeeThroughPlace.value as Vector4;
    // Before the renderer does it: the box is this picture's, not the last one's.
    camera.updateMatrixWorld();
    for (const root of roots) root.updateMatrixWorld();
    const box = this.ladder.visible ? { x: 0, y: 0, width, height }
      : seeThroughBox(roots, { projection: camera.projectionMatrix, view: camera.matrixWorldInverse, width, height, surface: this.highestWater });
    if (box.width === 0) {
      place.set(0, 0, 0, 0);
      return undefined;
    }
    const target = this.smoothLayer();
    const window = targetBox(box, target, width, height);
    if (target.width !== window.width || target.height !== window.height) target.setSize(window.width, window.height);
    target.viewport.set(-window.x, -window.y, width, height);
    place.set(window.x, window.y, width, height);
    return target;
  }

  /** The highest node of the drawn water within two nodes of (x, z), m; on the steep face, whose water stands up to 6 m ahead of its own place, also of the six behind them. */
  private readonly highestWater = (x: number, z: number): number => {
    const { data } = (this.layerUniforms.waterSurface.value as Texture).image as { data: Float32Array };
    const grid = this.layerUniforms.waterGrid.value as Vector4;
    const { x: nx, y: nz } = this.layerUniforms.waterGridSize.value as Vector2;
    const i = Math.round((x - grid.x) / grid.z);
    const j = Math.round((z - grid.y) / grid.z);
    let high = -Infinity;
    const behind = Number(this.water.steepShown?.value ?? 0) > 0.5 ? 8 : 2;
    for (let v = -behind; v <= 2; v += 1) {
      const line = Math.min(nz - 1, Math.max(0, j + v)) * nx;
      for (let u = -2; u <= 2; u += 1) high = Math.max(high, data[2 * (line + Math.min(nx - 1, Math.max(0, i + u)))]);
    }
    // The map misses the tube's crest by up to that much.
    return this.inTube ? high + 0.2 : high;
  };

  /** The ladder's cards in the smooth layer's programs (round G10), made on first use. */
  private smoothCards?: ShaderMaterial[];

  /**
   * Draws `roots` (the rider, the board) into the layer from `camera`; the water reads it this frame. `simply` shows the rider in a simpler form while the
   * layer is drawn: it has half the picture's texels, no light of its own and the water over it.
   */
  render(renderer: WebGLRenderer, camera: Camera, roots: readonly Object3D[], simply: Simply = (draw) => draw()): void {
    // Round G10: `?seeThrough=smooth` draws the multisampled layer, and the water reads its two targets.
    const smooth = seeThroughSmooth.value;
    renderer.getDrawingBufferSize(this.size);
    const scale = this.scaleOverride ?? LAYER_SCALE;
    const width = Math.max(1, Math.round(this.size.x * scale));
    const height = Math.max(1, Math.round(this.size.y * scale));
    const target = smooth ? this.placeSmooth(camera, roots, width, height) : this.target;
    if (!target) {
      // Nothing of them is under the water: nothing to draw, and nothing for the water to read.
      this.last = { renderer, camera, roots, simply };
      return;
    }
    if (!smooth && (target.width !== width || target.height !== height)) target.setSize(width, height);
    const { steepHead, steepLane, steepShown } = this.layerUniforms;
    if (steepShown) steepShown.value = Number(this.water.steepShown.value) > 0.5 && (this.ladder.visible || wallUnder(roots, steepHead.value as Float32Array, steepLane.value as Float32Array)) ? 1 : 0;
    for (const root of roots) {
      root.traverse((object) => {
        const mesh = object as Mesh;
        if (!mesh.isMesh || mesh.parent === this.ladder) return;
        this.swapped.push([mesh, mesh.material]);
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => this.layerMaterial(m, smooth)) : this.layerMaterial(mesh.material, smooth);
      });
    }
    if (smooth && this.ladder.visible) {
      this.smoothCards ??= LADDER_DEPTHS.map((depth) => this.layerMaterialFor(undefined, false, depth, true));
      this.ladder.children.forEach((card, i) => {
        const mesh = card as Mesh;
        this.swapped.push([mesh, mesh.material]);
        mesh.material = this.smoothCards![i];
      });
    }
    const previous = renderer.getRenderTarget();
    const autoClear = renderer.autoClear;
    renderer.getClearColor(this.clear);
    const alpha = renderer.getClearAlpha();
    try {
      renderer.setRenderTarget(target);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, true, false);
      renderer.autoClear = false;
      if (smooth) {
        this.together.children = this.ladder.visible ? [...roots, this.ladder] : [...roots];
        simply(() => renderer.render(this.together, camera));
      } else {
        simply(() => { for (const root of roots) renderer.render(root, camera); });
        if (this.ladder.visible) renderer.render(this.ladder, camera);
      }
    } finally {
      for (const [mesh, material] of this.swapped) mesh.material = material;
      this.swapped.length = 0;
      renderer.autoClear = autoClear;
      renderer.setClearColor(this.clear, alpha);
      renderer.setRenderTarget(previous);
    }
    this.last = { renderer, camera, roots, simply };
    this.uniforms.waterSeeThrough.value = smooth ? target.textures[0] : this.target.texture;
    this.uniforms.waterSeeThroughPath.value = smooth ? target.textures[1] : null;
    const perspective = camera as PerspectiveCamera;
    (this.uniforms.waterSeeThroughView.value as Matrix4).multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    (this.uniforms.waterSeeThroughClip.value as Vector2).set(perspective.near ?? 0.1, perspective.far ?? 1000);
  }

  /** The layer's own uniforms (the sun's share, and the optics it reads), for the dev probe's prediction. */
  get lightUniforms(): UniformMap {
    return this.layerUniforms;
  }

  /**
   * Dev (the depth ladder): the last frame drawn again into a float target with the water's program writing the
   * mixed colour and its cover, unlit (`waterSeeThroughDebug`), read at the given canvas fractions (0–1, from the top
   * left). The scene is the roots' own.
   */
  probe(points: readonly [number, number][]): number[][] {
    if (!this.last) return [];
    const { renderer, camera, roots, simply } = this.last;
    let scene: Object3D = roots[0];
    while (scene.parent) scene = scene.parent;
    this.render(renderer, camera, roots, simply);
    renderer.getDrawingBufferSize(this.size);
    const target = new WebGLRenderTarget(this.size.x, this.size.y, { type: HalfFloatType, format: RGBAFormat });
    const previous = renderer.getRenderTarget();
    const read = new Uint16Array(4);
    const half = (h: number) => {
      const e = (h >> 10) & 31;
      const m = h & 1023;
      const v = e === 0 ? m * 2 ** -24 : (1 + m / 1024) * 2 ** (e - 15);
      return h & 0x8000 ? -v : v;
    };
    this.uniforms.waterSeeThroughDebug.value = 1;
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      return points.map(([u, v]) => {
        renderer.readRenderTargetPixels(target, Math.round(u * (this.size.x - 1)), Math.round((1 - v) * (this.size.y - 1)), 1, 1, read);
        return [...read].map(half);
      });
    } finally {
      this.uniforms.waterSeeThroughDebug.value = 0;
      renderer.setRenderTarget(previous);
      target.dispose();
    }
  }

  dispose(): void {
    this.target.depthTexture?.dispose();
    this.target.dispose();
    this.smoothTarget?.dispose();
    for (const material of this.smoothCards ?? []) material.dispose();
  }
}
