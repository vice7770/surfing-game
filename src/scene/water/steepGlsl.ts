/**
 * The Canyon's steep face in the picture (`?canyonFace=steep`, `src/wave/steepMap.ts`): the GLSL twin of `SteepMap`, and the
 * water's program with the strip in it. The strip (`SteepStripMesh`) is a mesh of its own over the stretch of water that the
 * map moves, drawn with the water's own material: each of its vertices reads the sea at its own place and stands where the
 * map puts it. The sea's grids leave a hole there. The lanes arrive as two uniform arrays (no texture: the Canyon's water
 * has no unit to spare). Programs built without the face are byte for byte what they were.
 */
import type { ShaderMaterial } from 'three';
import { afterLine } from './pocketGlsl';
import {
  HOLLOW_RADIUS, LANE_HEIGHT_CREST, LANE_HEIGHT_FOOT, LANE_HEIGHT_FROM, SHOULDER, SHOULDER_RADIUS, STEEP_AHEAD, STEEP_BACK, STEEP_HEAD, STEEP_LANES,
  STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_LEAST, STEEP_SLOTS, STEEP_SLOT_FLOATS, TARGET_LENGTH,
} from '../../wave/steepMap';

/** Whether this session's sea has the steep face: set when a session starts, read when its programs are built. */
export const steepLook = { on: false };

export const steepProgramKey = (): string => (steepLook.on ? '-steep' : '');

export interface SteepUniforms { steepHead: { value: Float32Array }; steepLane: { value: Float32Array }; steepShown: { value: number } }

/** The lanes as the programs read them: every slot's head, then every lane, two vec4 each; and whether the strip is drawn. */
export function createSteepUniforms(): SteepUniforms {
  return {
    steepHead: { value: new Float32Array(STEEP_SLOTS * STEEP_HEAD) },
    steepLane: { value: new Float32Array(STEEP_SLOTS * STEEP_LANES * STEEP_LANE_STRIDE) },
    steepShown: { value: 0 },
  };
}

/** Copy a snapshot's lanes (`STEEP_FLOATS`, slot after slot) into the two uniform arrays; none clears them. */
export function uploadSteep(uniforms: SteepUniforms, lanes?: Float32Array): void {
  const head = uniforms.steepHead.value, lane = uniforms.steepLane.value;
  if (!lanes || lanes.length === 0) { head.fill(0); return; }
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    const from = slot * STEEP_SLOT_FLOATS;
    head.set(lanes.subarray(from, from + STEEP_HEAD), slot * STEEP_HEAD);
    lane.set(lanes.subarray(from + STEEP_HEAD, from + STEEP_SLOT_FLOATS), slot * STEEP_LANES * STEEP_LANE_STRIDE);
  }
}

const f = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));

/** The strip's shape in stations along shore and rows across it (`SteepStripMesh` builds it, the vertex shader places it). */
export const STRIP = {
  /** Stations every half metre between a wave's second lane and its last but one. */
  apart: 0.5, stations: ((STEEP_LANES - 3) * STEEP_LANE_SPACING) / 0.5 + 1,
  /** Rows behind the crest, on the face (closer together toward the crest) and over the flat water ahead of the foot. */
  back: 14, face: 48, ahead: 20,
  /** The strip runs this far past the hole's edges, so the two overlap, m. */
  lap: 0.5,
} as const;
export const STRIP_ROWS = STRIP.back + STRIP.face + STRIP.ahead + 1;

/** How far ahead of its own crest the water of row `r` is, m, on a face `L` m long: the shader's `steepRow`. */
export function stripRow(r: number, L: number): number {
  if (r < STRIP.back) return -(STEEP_BACK + STRIP.lap) * ((STRIP.back - r) / STRIP.back) ** 1.3;
  if (r <= STRIP.back + STRIP.face) { const t = (r - STRIP.back) / STRIP.face; return L * t * t * (1.35 - 0.35 * t); }
  return L + (STEEP_AHEAD + STRIP.lap) * ((r - STRIP.back - STRIP.face) / STRIP.ahead) ** 1.2;
}

/**
 * `SteepMap` in GLSL. `steepLaneAt` blends a wave's lanes at x into a (crest z, length, half-way, top) and b (foot's level,
 * step forward, share, pace); `steepPlace` is (metres across shore from the crest, share of the height, how far the height
 * is the lane's) for the water u m ahead of it; `steepMove` is what the map does to the water whose own place is xz and
 * height `sea`: how far across shore and how far up it goes; `steepCrestMove` how far across shore the crest goes, for what
 * stands on the crest and hangs over the face (the curl, the spray): moved with the face under it, it would be squashed.
 */
export const steepPars = /* glsl */ `
uniform vec4 steepHead[ ${STEEP_SLOTS * 2} ];
uniform vec4 steepLane[ ${STEEP_SLOTS * STEEP_LANES * 2} ];
uniform float steepShown;
float steepSmooth( float t ) { t = clamp( t, 0.0, 1.0 ); return t * t * ( 3.0 - 2.0 * t ); }
float steepTarget( float p, float H ) {
  if ( p <= ${f(SHOULDER)} ) return H * sqrt( max( 1e-12, p * ( ${f(2 * SHOULDER_RADIUS)} - p ) ) );
  float q = max( 0.0, 1.0 - p );
  return H * ( ${f(TARGET_LENGTH)} - sqrt( q * ( ${f(2 * HOLLOW_RADIUS)} - q ) ) );
}
bool steepLaneAt( int slot, float x, out vec4 a, out vec4 b ) {
  a = vec4( 0.0 );
  b = vec4( 0.0 );
  vec4 head = steepHead[ 2 * slot ];
  float s = ( x - head.x ) / ${f(STEEP_LANE_SPACING)};
  float i = min( floor( s ), head.y - 3.0 );
  float t = s - i;
  if ( head.y < 3.5 || i < 0.5 || t > 1.001 ) return false;
  float t2 = t * t;
  float t3 = t2 * t;
  vec4 w = vec4( 1.0 - 3.0 * t + 3.0 * t2 - t3, 4.0 - 6.0 * t2 + 3.0 * t3, 1.0 + 3.0 * t + 3.0 * t2 - 3.0 * t3, t3 ) / 6.0;
  int o = 2 * ( slot * ${STEEP_LANES} + int( i ) - 1 );
  a = w.x * steepLane[ o ] + w.y * steepLane[ o + 2 ] + w.z * steepLane[ o + 4 ] + w.w * steepLane[ o + 6 ];
  b = w.x * steepLane[ o + 1 ] + w.y * steepLane[ o + 3 ] + w.z * steepLane[ o + 5 ] + w.w * steepLane[ o + 7 ];
  return true;
}
vec3 steepPlace( vec4 a, vec4 b, float u ) {
  float L = a.y, H = a.w - b.x, d = b.y, g = b.z;
  if ( g <= 0.0 || H <= ${f(STEEP_LEAST)} ) return vec3( u, 0.0, 0.0 );
  if ( u <= 0.0 ) return vec3( u + d * steepSmooth( 1.0 + u / ${f(STEEP_BACK)} ), 1.0, 0.0 );
  if ( u >= L ) return vec3( u + ( d + pow( steepTarget( 1.0, H ), g ) * pow( L, 1.0 - g ) - L ) * ( 1.0 - steepSmooth( ( u - L ) / ${f(STEEP_AHEAD)} ) ), 0.0, 0.0 );
  float p = steepSmooth( pow( u / L, log( 0.5 ) / log( a.z / L ) ) );
  float w = steepSmooth( g / ${f(LANE_HEIGHT_FROM)} ) * steepSmooth( u / ( ${f(LANE_HEIGHT_CREST)} * L ) ) * steepSmooth( ( L - u ) / ( ${f(LANE_HEIGHT_FOOT)} * L ) );
  return vec3( d + pow( steepTarget( p, H ), g ) * pow( u, 1.0 - g ), 1.0 - p, w );
}
vec2 steepMove( vec2 xz, float sea ) {
  for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) {
    vec4 head = steepHead[ 2 * slot ];
    if ( head.y < 0.5 || xz.y < head.z || xz.y > head.w ) continue;
    vec4 a, b;
    if ( ! steepLaneAt( slot, xz.x, a, b ) || b.z <= 0.0 ) continue;
    float u = xz.y - a.x;
    if ( u < -${f(STEEP_BACK)} || u > a.y + ${f(STEEP_AHEAD)} ) continue;
    vec3 at = steepPlace( a, b, u );
    return vec2( at.x - u, at.z * ( b.x + ( a.w - b.x ) * at.y - sea ) );
  }
  return vec2( 0.0 );
}
float steepCrestMove( vec2 xz ) {
  for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) {
    vec4 head = steepHead[ 2 * slot ];
    if ( head.y < 0.5 || xz.y < head.z || xz.y > head.w ) continue;
    vec4 a, b;
    if ( ! steepLaneAt( slot, xz.x, a, b ) || b.z <= 0.0 ) continue;
    float u = xz.y - a.x;
    if ( u < -${f(STEEP_BACK)} || u > a.y ) continue;
    return b.y * steepSmooth( 1.0 + min( u, 0.0 ) / ${f(STEEP_BACK)} );
  }
  return 0.0;
}
`;

/** The strip's vertices: where row r's water is, and the varyings its pixels take their slope from. */
export const stripVertexPars = /* glsl */ `
varying vec3 vSteepNormal;
varying float vSteepWeight;
float steepRow( float r, float L ) {
  if ( r < ${f(STRIP.back)} ) return - ${f(STEEP_BACK + STRIP.lap)} * pow( ( ${f(STRIP.back)} - r ) / ${f(STRIP.back)}, 1.3 );
  if ( r <= ${f(STRIP.back + STRIP.face)} ) { float t = ( r - ${f(STRIP.back)} ) / ${f(STRIP.face)}; return L * t * t * ( 1.35 - 0.35 * t ); }
  return L + ${f(STEEP_AHEAD + STRIP.lap)} * pow( ( r - ${f(STRIP.back + STRIP.face)} ) / ${f(STRIP.ahead)}, 1.2 );
}
/** The drawn surface at x and u m ahead of the crest: (metres across shore, height). */
vec2 steepPoint( float x, vec4 a, vec4 b, float u ) {
  vec3 at = steepPlace( a, b, u );
  float sea = at.z < 1.0 ? waterCarvedCubic( vec2( x, a.x + u ) ).x : 0.0;
  return vec2( a.x + at.x, sea + at.z * ( b.x + ( a.w - b.x ) * at.y - sea ) );
}
`;

/** Where the sea's grids leave the strip its place: inside its edges by `STRIP.lap`, so the two overlap. */
const holePars = /* glsl */ `
varying vec3 vSteepNormal;
varying float vSteepWeight;
bool steepHole( vec2 xz ) {
  for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) {
    vec4 head = steepHead[ 2 * slot ];
    if ( head.y < 0.5 || xz.y < head.z || xz.y > head.w ) continue;
    if ( xz.x < head.x + ${f(STEEP_LANE_SPACING + STRIP.lap)} || xz.x > head.x + ${f(STEEP_LANE_SPACING)} * ( head.y - 2.0 ) - ${f(STRIP.lap)} ) continue;
    vec4 a, b;
    if ( ! steepLaneAt( slot, xz.x, a, b ) ) continue;
    float u = xz.y - a.x;
    if ( u > -${f(STEEP_BACK)} && u < a.y + ${f(STEEP_AHEAD)} ) return true;
  }
  return false;
}
`;

const PLACE_LINE = 'vec2 waterXZ = ( modelMatrix * vec4( position, 1.0 ) ).xz;';
const BEGIN_LINE = 'vec3 transformed = vec3( position );';
const SKIRT_LINE = 'vWaterSkirt = skirt;';
const DISCARD_LINE = 'if ( vWaterSkirt > 0.001 && !gl_FrontFacing ) discard;';
const SLOPE_LINE = 'waterSurfaceSlope = waterSurfaceSample.yz;';
const NORMAL_LINE = 'vec3 waterWorldNormal = normalize( vec3( -waterSlope.x, 1.0, -waterSlope.y ) ) * faceDirection;';

function once(program: string, line: string, put: string): string {
  if (program.split(line).length !== 2) throw new Error(`The steep face needs this line of the water's program once: ${line}`);
  return program.replace(line, () => put);
}

/**
 * The Rich water's program with the strip. A strip vertex carries `onPatch` 3 and, as its position, (station, row, slot).
 * `vWaterWorld` stays the water's own place, as with the pocket, so its foam, its flow, its depth and its patterns are read
 * where they belong; the vertex itself stands where the map puts it. Its normal is taken from the mesh's own points and handed to
 * the pixels where the map moves the water; toward the strip's edges they take the sea's own again, so the two meet.
 */
export function withSteepWater(shader: { vertexShader: string; fragmentShader: string }): void {
  let vertex = once(shader.vertexShader, '#include <common>', `#include <common>\n${steepPars}`);
  // After the water's own functions, which the strip's points read.
  vertex = once(vertex, 'void main() {', `${stripVertexPars}\nvoid main() {`);
  vertex = once(vertex, PLACE_LINE, `${PLACE_LINE}
vSteepNormal = vec3( 0.0, 1.0, 0.0 );
vSteepWeight = 0.0;
bool onSteep = onPatch > 2.5;
bool steepDrawn = false;
vec3 steepAt = vec3( 0.0 );
if ( onSteep ) {
  int slot = int( position.z + 0.5 );
  float x = steepHead[ 2 * slot ].x + ${f(STEEP_LANE_SPACING)} + ${f(STRIP.apart)} * position.x;
  vec4 a, b;
  steepDrawn = steepLaneAt( slot, x, a, b );
  float u = steepRow( position.y, a.y );
  waterXZ = vec2( x, a.x + u );
  vec2 at = steepPoint( x, a, b, u );
  steepAt = vec3( x, at.y, at.x );
  // Its tangents: a little up and down the section, and along the shore at the same u.
  float du = u > 0.0 && u < a.y ? min( 0.04, 0.5 * u + 0.002 ) : 0.2;
  vec2 up = steepPoint( x, a, b, u - du ), down = steepPoint( x, a, b, u + du );
  vec4 a0, b0, a1, b1;
  float x0 = x - 0.25, x1 = x + 0.25;
  if ( ! steepLaneAt( slot, x0, a0, b0 ) ) { a0 = a; b0 = b; x0 = x; }
  if ( ! steepLaneAt( slot, x1, a1, b1 ) ) { a1 = a; b1 = b; x1 = x; }
  vec2 west = steepPoint( x0, a0, b0, u ), east = steepPoint( x1, a1, b1, u );
  vec3 steepNormal = cross( vec3( 0.0, down.y - up.y, down.x - up.x ), vec3( x1 - x0, east.y - west.y, east.x - west.x ) );
  vSteepNormal = normalize( steepNormal );
  vSteepWeight = steepSmooth( b.z / 0.1 ) * steepSmooth( ( u + ${f(STEEP_BACK)} ) / 3.0 ) * steepSmooth( ( a.y + ${f(STEEP_AHEAD)} - u ) / 4.0 );
}`);
  // The strip's mesh stands at the world's origin, so a place in the world is a place in the mesh.
  vertex = once(vertex, BEGIN_LINE, 'vec3 transformed = onSteep ? vec3( waterXZ.x, 0.0, waterXZ.y ) : vec3( position );');
  // A slot without a wave: all its points in one place, nothing drawn.
  vertex = once(vertex, SKIRT_LINE, `${SKIRT_LINE}\nif ( onSteep ) transformed = steepDrawn ? steepAt : vec3( 0.0, -50.0, 0.0 );`);
  let fragment = once(shader.fragmentShader, '#include <common>', `#include <common>\n${steepPars}\n${holePars}`);
  fragment = once(fragment, DISCARD_LINE, `${DISCARD_LINE}\nif ( steepShown > 0.5 && vPatch < 2.5 && steepHole( vWaterWorld.xz ) ) discard;`);
  if (!fragment.includes(SLOPE_LINE)) throw new Error('The steep face needs the water\'s slope line');
  fragment = fragment.split(SLOPE_LINE).join(`if ( vPatch > 2.5 ) waterSurfaceSample.yz = mix( waterSurfaceSample.yz, - vSteepNormal.xz / max( 0.05, vSteepNormal.y ), vSteepWeight );\n  ${SLOPE_LINE}`);
  // The chop and the ripples lie in the face: added to its slope, they would all but vanish where it stands.
  fragment = once(fragment, NORMAL_LINE, `${NORMAL_LINE}
  if ( vPatch > 2.5 && vSteepWeight > 0.0 ) {
    vec3 steepBase = normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) );
    vec2 steepDetail = waterSlope - waterSurfaceSlope;
    vec3 steepDown = normalize( vec3( 0.0, -steepBase.z, steepBase.y ) );
    vec3 steepAlong = cross( steepBase, steepDown );
    vec3 steepNormal = normalize( steepBase - steepDetail.x * steepAlong - steepDetail.y * steepDown ) * faceDirection;
    waterWorldNormal = normalize( mix( waterWorldNormal, steepNormal, vSteepWeight ) );
  }`);
  shader.vertexShader = vertex;
  shader.fragmentShader = fragment;
}

/**
 * Sprites that ride on the water (the foam's clumps, the crest's spray): after `line`, which places one at `point`, it is
 * moved with the water whose place is `xz` and height `sea`; without `sea` it stands on the crest and goes with that.
 * Wraps what the material's program already goes through, and leaves both as they were without the steep face.
 */
export function moveSteepSprites(material: ShaderMaterial, { line, point, xz, sea }: { line: string; point: string; xz: string; sea?: string }): void {
  const before = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer);
    if (!steepLook.on) return;
    const move = sea ? `  { vec2 steepBy = steepMove( ${xz}, ${sea} ); ${point}.z += steepBy.x; ${point}.y += steepBy.y; }` : `  ${point}.z += steepCrestMove( ${xz} );`;
    shader.vertexShader = afterLine(shader.vertexShader, line, move).replace('void main() {', () => `${steepPars}\nvoid main() {`);
  };
  material.customProgramCacheKey = () => `${key()}${steepProgramKey()}`;
}
