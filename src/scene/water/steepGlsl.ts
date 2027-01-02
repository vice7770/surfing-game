/**
 * The Canyon's steep face in the picture (`?canyonFace=steep`, `src/wave/steepMap.ts`): the GLSL twin of `SteepMap`, and the
 * water's program with the strip in it. The strip (`SteepStripMesh`) is a mesh of its own over the stretch of water that the
 * map moves, drawn with the water's own material: each of its vertices reads the sea at its own place and stands where the
 * map puts it. The sea's grids leave a hole there. The lanes arrive as two uniform arrays (no texture: the Canyon's water
 * has no unit to spare). Programs built without the face are byte for byte what they were.
 */
import { Vector2, type ShaderMaterial } from 'three';
import { afterLine } from './pocketGlsl';
import { withGrooveOnWall } from './grooveOnWall';
import { groovePatchDiscard, groovePatchHeight } from './groovePatch';
import { PATCH_SPACING, richPatchDiscard } from './richPatch';
import { MOOD_TILT } from './waterMood';
import {
  LANE_HEIGHT_AHEAD, LANE_HEIGHT_BEHIND, LANE_HEIGHT_FROM, SHOULDER, STEEP_AHEAD, STEEP_BACK, STEEP_HEAD, STEEP_LANES,
  STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_LEAST, STEEP_SLOTS, STEEP_SLOT_FLOATS, STEEP_TOP_HEIGHTS, steepTop,
} from '../../wave/steepMap';

/** Whether this session's sea has the steep face: set when a session starts, read when its programs are built. */
export const steepLook = { on: false };

export const steepProgramKey = (): string => (steepLook.on ? '-steep' : '');

export interface SteepUniforms { steepHead: { value: Float32Array }; steepLane: { value: Float32Array }; steepShown: { value: number }; steepOver: { value: number }; steepTop: { value: Vector2 } }

/** The lanes as the programs read them: every slot's head, then every lane, two vec4 each; whether the strip is drawn; and whether the eye is over the water (`UNDERSIDE`). */
export function createSteepUniforms(): SteepUniforms {
  return {
    steepHead: { value: new Float32Array(STEEP_SLOTS * STEEP_HEAD) },
    steepLane: { value: new Float32Array(STEEP_SLOTS * STEEP_LANES * STEEP_LANE_STRIDE) },
    steepShown: { value: 0 },
    steepOver: { value: 0 },
    steepTop: { value: new Vector2(steepTop.low, steepTop.high).multiplyScalar(Math.PI / 180) },
  };
}

/** Copy a snapshot's lanes (`STEEP_FLOATS`, slot after slot) into the two uniform arrays; none clears them. */
export function uploadSteep(uniforms: SteepUniforms, lanes?: Float32Array): void {
  const head = uniforms.steepHead.value, lane = uniforms.steepLane.value;
  uniforms.steepTop.value.set(steepTop.low, steepTop.high).multiplyScalar(Math.PI / 180);
  if (!lanes || lanes.length === 0) { head.fill(0); return; }
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    const from = slot * STEEP_SLOT_FLOATS;
    head.set(lanes.subarray(from, from + STEEP_HEAD), slot * STEEP_HEAD);
    lane.set(lanes.subarray(from + STEEP_HEAD, from + STEEP_SLOT_FLOATS), slot * STEEP_LANES * STEEP_LANE_STRIDE);
  }
}

const f = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));
/** One shape moves the water by less than this, m: a wave further off than that from the place asked about has nothing to say there. */
export const MOVED_MOST = 12;
/** What `onPatch` says on the strip of slot 0, and one more for each slot on: over the 96 m patch's 1, the pool's 2 and the groove's 3 (`GROOVE_PATCH.flag`). */
export const STRIP_FLAG = 4;
/** Over this it is a strip's. */
export const ON_STRIP = f(STRIP_FLAG - 0.5);
/** Two strips whose faces are this equally near (`steepNear`) both draw the water: half a metre of it and more, for an eye that skims it. */
const BOTH_DRAW = 0.05;

/** The strip's shape in stations along shore and rows across it (`SteepStripMesh` builds it, the vertex shader places it). */
export const STRIP = {
  /** Stations every half metre between a wave's second lane and its last but one. */
  apart: 0.5, stations: ((STEEP_LANES - 3) * STEEP_LANE_SPACING) / 0.5 + 1,
  /** Rows behind the crest, on the face (closer together toward the crest) and over the flat water ahead of the foot. */
  back: 14, face: 48, ahead: 20,
  /** The strip runs this far past the hole's edges, so the two overlap, m. */
  lap: 0.5,
  /** Over that lap the strip crosses the grid, from this far under it to this far over it, m: */
  cross: 0.01,
  /**
   * but never further than this part of the picture's height. A centimetre is 6 pixels of a 4K picture for a lens 6 m off: the ripples of the two waters stood that
   * far apart, along two lines over the whole wave at the strip's end.
   */
  crossSeen: 1 / 4000,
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
 * is the lane's) for the water u m ahead of it; `steepLanesAt` and `steepPut` lay all the waves' shapes one on the other (`SteepStack`); `steepMove` is what the map does to the water whose own place is xz and
 * height `sea`: how far across shore and how far up it goes; `steepCrestMove` how far across shore the crest goes, for what
 * stands on the crest and hangs over the face (the curl, the spray): moved with the face under it, it would be squashed.
 */
export const steepPars = /* glsl */ `
uniform vec4 steepHead[ ${STEEP_SLOTS * 2} ];
uniform vec4 steepLane[ ${STEEP_SLOTS * STEEP_LANES * 2} ];
uniform float steepShown;
uniform vec2 steepTop;
float steepSmooth( float t ) { t = clamp( t, 0.0, 1.0 ); return t * t * ( 3.0 - 2.0 * t ); }
float steepTarget( float p, float H ) {
  // \`targetShape\`: the steepest angle by the face's height.
  float angle = mix( steepTop.x, steepTop.y, clamp( ( H - ${f(STEEP_TOP_HEIGHTS[0])} ) / ${f(STEEP_TOP_HEIGHTS[1] - STEEP_TOP_HEIGHTS[0])}, 0.0, 1.0 ) );
  float rise = 1.0 - cos( angle );
  if ( p <= ${f(SHOULDER)} ) return H * sqrt( max( 1e-12, p * ( ${f(2 * SHOULDER)} / rise - p ) ) );
  float q = max( 0.0, 1.0 - p );
  return H * ( sin( angle ) / rise - sqrt( q * ( ${f(2 * (1 - SHOULDER))} / rise - q ) ) );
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
  float w = steepSmooth( g / ${f(LANE_HEIGHT_FROM)} );
  if ( u <= 0.0 ) return vec3( u + d * steepSmooth( 1.0 + u / ${f(STEEP_BACK)} ), 1.0, w * steepSmooth( 1.0 + u / ${f(LANE_HEIGHT_BEHIND)} ) );
  if ( u >= L ) return vec3( u + ( d + pow( steepTarget( 1.0, H ), g ) * pow( L, 1.0 - g ) - L ) * ( 1.0 - steepSmooth( ( u - L ) / ${f(STEEP_AHEAD)} ) ), 0.0, w * ( 1.0 - steepSmooth( ( u - L ) / ${f(LANE_HEIGHT_AHEAD)} ) ) );
  float p = steepSmooth( u / ( u + a.z / ( L - a.z ) * ( L - u ) ) );
  return vec3( d + pow( steepTarget( p, H ), g ) * pow( u, 1.0 - g ), 1.0 - p, w );
}
/** All the waves' lanes at x, by slot, and the slots by their rank, the wave furthest out first (\`SteepMap.rank\`: the head's last number). A wave that has no lane there, or stands nowhere near z, has no share: b.z 0. */
void steepLanesAt( float x, float z, out vec4 a[ ${STEEP_SLOTS} ], out vec4 b[ ${STEEP_SLOTS} ], out ivec3 order ) {
  for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) {
    vec4 head = steepHead[ 2 * slot ], one = vec4( 0.0 ), two = vec4( 0.0 );
    if ( head.y > 0.5 && z > head.z - ${f(MOVED_MOST)} && z < head.w + ${f(MOVED_MOST)} ) steepLaneAt( slot, x, one, two );
    a[ slot ] = one;
    b[ slot ] = two;
  }
  order = ivec3( 0, 1, 2 );
  if ( steepHead[ 1 ].w > steepHead[ 3 ].w ) order = ivec3( 1, 0, 2 );
  if ( steepHead[ 2 * order.y + 1 ].w > steepHead[ 5 ].w ) order = order.xzy;
  if ( steepHead[ 2 * order.x + 1 ].w > steepHead[ 2 * order.y + 1 ].w ) order = order.yxz;
}
bool steepReaches( vec4 a, vec4 b, float u ) { return b.z > 0.0 && u > -${f(STEEP_BACK)} && u < a.y + ${f(STEEP_AHEAD)}; }
/** \`SteepStack.put\`: where the sea's own water at z stands, how much of its height is still the sea's, and what comes on top of that. */
vec3 steepPut( vec4 a[ ${STEEP_SLOTS} ], vec4 b[ ${STEEP_SLOTS} ], ivec3 order, float z ) {
  vec3 at = vec3( z, 1.0, 0.0 );
  for ( int k = 0; k < ${STEEP_SLOTS}; k ++ ) {
    vec4 one = a[ order[ k ] ], two = b[ order[ k ] ];
    float u = at.x - one.x;
    if ( ! steepReaches( one, two, u ) ) continue;
    vec3 by = steepPlace( one, two, u );
    at = vec3( one.x + by.x, at.y * ( 1.0 - by.z ), mix( at.z, two.x + ( one.w - two.x ) * by.y, by.z ) );
  }
  return at;
}
/** How near a wave's face the water u m ahead of its crest is: its share on the face itself, less and less behind the crest and ahead of the foot. */
float steepNear( vec4 a, vec4 b, float u ) { return b.z * ( 1.0 - max( 0.0, max( - u / ${f(STEEP_BACK)}, ( u - a.y ) / ${f(STEEP_AHEAD)} ) ) ); }
vec2 steepMove( vec2 xz, float sea ) {
  vec4 a[ ${STEEP_SLOTS} ], b[ ${STEEP_SLOTS} ];
  ivec3 order;
  steepLanesAt( xz.x, xz.y, a, b, order );
  vec3 at = steepPut( a, b, order, xz.y );
  return vec2( at.x - xz.y, at.z - ( 1.0 - at.y ) * sea );
}
/** How far the water's surface at xz is turned across shore by the map, as (cos, sin), from \`by\` there and \`next\` 0.1 m on; \`rise\` the sea's own rise over that. */
vec2 steepTurn( vec2 by, vec2 next, float rise ) {
  vec2 own = normalize( vec2( 0.1, rise ) );
  vec2 put = normalize( vec2( 0.1 + next.x - by.x, rise + next.y - by.y ) );
  return vec2( dot( own, put ), own.x * put.y - own.y * put.x );
}
float steepCrestMove( vec2 xz ) {
  vec4 a[ ${STEEP_SLOTS} ], b[ ${STEEP_SLOTS} ];
  ivec3 order;
  steepLanesAt( xz.x, xz.y, a, b, order );
  float by = 0.0;
  for ( int k = 0; k < ${STEEP_SLOTS}; k ++ ) {
    vec4 one = a[ order[ k ] ], two = b[ order[ k ] ];
    float u = xz.y + by - one.x;
    if ( two.z > 0.0 && u >= -${f(STEEP_BACK)} && u <= one.y ) by += two.y * steepSmooth( 1.0 + min( u, 0.0 ) / ${f(STEEP_BACK)} );
  }
  return by;
}
`;

/** Halvings of the 27 m or so that one shape moves, down to 3 cm: how the live foam's own test asks for the sea's place. */
export const HALVINGS = 10;
/** Steps with the shape's own slope to the sea's own place (`steepOwnOf`): from its first guesses three come nearer than ten halvings on every shape the sea makes. */
const OWN_STEPS = 3;
/** After `steepPars`, for whoever knows a place in the picture and asks which water stands there (the live foam). */
export const steepOwnPars = /* glsl */ `
/**
 * \`steepPlace\` the other way round, one wave's shape alone. Behind the crest and ahead of the foot the water is moved by a smooth step of its own place; on the face
 * its way is the target's and the sea's own face's, mixed. Each is asked with a few of Newton's steps, the face's in logarithms: there it is nearly straight.
 */
float steepOwnOf( vec4 a, vec4 b, float z ) {
  float L = a.y, H = a.w - b.x, d = b.y, g = b.z, ahead = z - a.x;
  if ( ! steepReaches( a, b, ahead ) || H <= ${f(STEEP_LEAST)} ) return z;
  float angle = mix( steepTop.x, steepTop.y, clamp( ( H - ${f(STEEP_TOP_HEIGHTS[0])} ) / ${f(STEEP_TOP_HEIGHTS[1] - STEEP_TOP_HEIGHTS[0])}, 0.0, 1.0 ) );
  float rise = 1.0 - cos( angle ), highest = sin( angle ) / rise, reach = pow( H * highest, g ) * pow( L, 1.0 - g ), want = ahead - d;
  if ( want <= 0.0 || want >= reach ) {
    bool behind = want <= 0.0;
    float span = behind ? ${f(STEEP_BACK)} : ${f(STEEP_AHEAD)}, more = behind ? d : L - d - reach, way = behind ? ahead + span : want - reach;
    float t = clamp( way / ( span + more ), 0.0, 1.0 );
    for ( int i = 0; i < ${OWN_STEPS}; i ++ ) t = clamp( t - ( span * t + more * t * t * ( 3.0 - 2.0 * t ) - way ) / max( 0.05 * span, span + 6.0 * more * t * ( 1.0 - t ) ), 0.0, 1.0 );
    return a.x + ( behind ? span * t - span : L + span * t );
  }
  // The first guess: the place on the target alone and on the sea's own face alone at the same part of the way to the foot, mixed.
  float k = a.z / ( L - a.z ), bend = ${f(SHOULDER)} / rise, hollow = ${f(1 - SHOULDER)} / rise, part = want / reach, near = highest * min( part, 0.999 ), left = highest - near;
  float p = near <= sqrt( ${f(SHOULDER)} * ( 2.0 * bend - ${f(SHOULDER)} ) ) ? bend - sqrt( max( 0.0, bend * bend - near * near ) ) : 1.0 - hollow + sqrt( max( 0.0, hollow * hollow - left * left ) );
  float s = 0.5 - sin( asin( clamp( 1.0 - 2.0 * p, -1.0, 1.0 ) ) / 3.0 );
  float u = L * clamp( mix( part, k * s / ( 1.0 - s + k * s ), g ), 0.001, 0.999 ), goal = log( want );
  for ( int i = 0; i < ${OWN_STEPS}; i ++ ) {
    float run = u + k * ( L - u );
    s = u / run;
    p = s * s * ( 3.0 - 2.0 * s );
    float q = 1.0 - p;
    bool top = p <= ${f(SHOULDER)};
    float arc = sqrt( max( 1e-12, top ? p * ( 2.0 * bend - p ) : q * ( 2.0 * hollow - q ) ) ), at = top ? arc : highest - arc, turn = ( top ? bend - p : hollow - q ) / arc;
    float slope = g * turn * 6.0 * s * ( 1.0 - s ) * k * L * u / ( run * run * at ) + 1.0 - g;
    u = clamp( u * exp( ( goal - g * log( H * at ) - ( 1.0 - g ) * log( u ) ) / max( 1e-3, slope ) ), 1e-5 * L, 0.99999 * L );
  }
  return a.x + u;
}
/** \`SteepStack.own\`: the sea's own place, z, of the water that is drawn at z. */
float steepOwnAt( vec4 a[ ${STEEP_SLOTS} ], vec4 b[ ${STEEP_SLOTS} ], ivec3 order, float z ) {
  for ( int k = ${STEEP_SLOTS - 1}; k >= 0; k -- ) z = steepOwnOf( a[ order[ k ] ], b[ order[ k ] ], z );
  return z;
}
`;

/** The strip's vertices: where row r's water is, and the varyings its pixels take their slope from. */
export const stripVertexPars = /* glsl */ `
varying vec3 vSteepNormal;
varying vec3 vSteepAt;
varying float vSteepWeight;
centroid varying vec2 vSteepOwn;
float steepRow( float r, float L ) {
  if ( r < ${f(STRIP.back)} ) return - ${f(STEEP_BACK + STRIP.lap)} * pow( ( ${f(STRIP.back)} - r ) / ${f(STRIP.back)}, 1.3 );
  if ( r <= ${f(STRIP.back + STRIP.face)} ) { float t = ( r - ${f(STRIP.back)} ) / ${f(STRIP.face)}; return L * t * t * ( 1.35 - 0.35 * t ); }
  return L + ${f(STEEP_AHEAD + STRIP.lap)} * pow( ( r - ${f(STRIP.back + STRIP.face)} ) / ${f(STRIP.ahead)}, 1.2 );
}
/** How far under or over the sea's grid the strip lies at its rim, m, \`far\` m from an eye whose lens is \`lens\` (the projection's second number: a program of pixels reads this text too and has none). */
float steepCross( float far, float lens ) { return min( ${f(STRIP.cross)}, far * ${f(2 * STRIP.crossSeen)} / lens ); }
/** The dense patch's height at xz: flat between the three corners of its half-metre triangle. */
float steepSeaMesh( vec2 xz ) {
  vec2 g = ( xz - waterGrid.xy ) / ${f(PATCH_SPACING)}, c = floor( g ), t = g - c;
  vec2 o = waterGrid.xy + ${f(PATCH_SPACING)} * c;
  float across = waterCarvedCubic( o + vec2( ${f(PATCH_SPACING)}, 0.0 ) ).x, down = waterCarvedCubic( o + vec2( 0.0, ${f(PATCH_SPACING)} ) ).x;
  if ( t.x + t.y < 1.0 ) { float near = waterCarvedCubic( o ).x; return near + ( across - near ) * t.x + ( down - near ) * t.y; }
  float far = waterCarvedCubic( o + ${f(PATCH_SPACING)} ).x;
  return far + ( down - far ) * ( 1.0 - t.x ) + ( across - far ) * ( 1.0 - t.y );
}
/** The drawn surface at x where the sea's own water at z stands, \`at\` what \`steepPut\` says of it: (z, height). */
vec2 steepPoint( float x, float z, vec3 at ) {
  return vec2( at.x, at.y > 0.0 ? at.y * waterCarvedCubic( vec2( x, z ) ).x + at.z : at.z );
}
/** For the slope at the sea's own water at z: how far to look up and down the section, m, a little on a face and further beside it; and how much of the slope is the strip's own, none toward its edges. */
vec2 steepSlopeBy( vec4 a[ ${STEEP_SLOTS} ], vec4 b[ ${STEEP_SLOTS} ], ivec3 order, float z ) {
  vec2 by = vec2( 0.2, 1.0 );
  for ( int k = 0; k < ${STEEP_SLOTS}; k ++ ) {
    vec4 one = a[ order[ k ] ], two = b[ order[ k ] ];
    float u = z - one.x;
    if ( ! steepReaches( one, two, u ) ) continue;
    if ( u > 0.0 && u < one.y ) by.x = min( by.x, min( 0.04, 0.5 * u + 0.002 ) );
    by.y *= 1.0 - steepSmooth( two.z / 0.1 ) * steepSmooth( ( u + ${f(STEEP_BACK)} ) / 3.0 ) * steepSmooth( ( one.y + ${f(STEEP_AHEAD)} - u ) / 4.0 );
    z = one.x + steepPlace( one, two, u ).x;
  }
  return vec2( by.x, 1.0 - by.y );
}
`;

/** Where the sea's grids leave the strip its place: inside its edges by `STRIP.lap`, so the two overlap. */
const holePars = /* glsl */ `
varying vec3 vSteepNormal;
varying vec3 vSteepAt;
varying float vSteepWeight;
// The water's own place, taken inside the triangle: at a wave's outline, seen from low down, a pixel's middle lies metres past it, and water was left out there that no other mesh draws.
centroid varying vec2 vSteepOwn;
// The normal that the body and the foam are lit by.
vec3 steepLit = vec3( 0.0, 1.0, 0.0 );
// Where the wall is steeper than the calm slope: the way down it, and its slope; else nothing.
vec3 steepLean = vec3( 0.0 );
// Whether the strip of the wave in \`slot\` has the water whose own place is xz, and how near its face that is.
bool steepHas( int slot, vec2 xz, out float near ) {
  vec4 head = steepHead[ 2 * slot ];
  near = 0.0;
  if ( head.y < 0.5 || xz.y < head.z || xz.y > head.w ) return false;
  if ( xz.x < head.x + ${f(STEEP_LANE_SPACING + STRIP.lap)} || xz.x > head.x + ${f(STEEP_LANE_SPACING)} * ( head.y - 2.0 ) - ${f(STRIP.lap)} ) return false;
  vec4 a, b;
  if ( ! steepLaneAt( slot, xz.x, a, b ) ) return false;
  float u = xz.y - a.x;
  near = steepNear( a, b, u );
  return u > -${f(STEEP_BACK)} && u < a.y + ${f(STEEP_AHEAD)};
}
bool steepHole( vec2 xz ) {
  float near;
  for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) if ( steepHas( slot, xz, near ) ) return true;
  return false;
}
// Whether another wave's strip draws this water. Every strip has all the waves' shapes in it, so it is the same surface whichever draws it; the one whose face is
// nearest does, for there its rows stand closest together. Where two are about as near both do: each has its own corners, and a line of sight could slip between them.
bool steepOther( int own, vec2 xz ) {
  float near, other;
  steepHas( own, xz, near );
  for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) if ( slot != own && steepHas( slot, xz, other ) && ( other > near + ${f(BOTH_DRAW)} || ( other == near && slot < own ) ) ) return true;
  return false;
}
`;

/**
 * The face's light. `calm`: the slope (tan 31 degrees) up to which a pixel is lit and rippled as the sea's own face is.
 * Steeper, the ripples, the chop and the streaks are worked out for a face of that slope and turned with the rest; and the
 * water's body and the foam keep the light of that slope: a wave's face is lit through its top and its back, not only
 * through the wall in view, and foam is a heap that the whole sky lights. Only the mirror sees the true wall.
 */
export const STEEP_LIGHT = { calm: 0.6 } as const;
/** The strip's last word on its light, on `steepWall` and `steepMore`: the live foam's flat white puts its own there (`steepLace.ts`). */
export const STEEP_MORE = 'reflectedLight.indirectDiffuse += max( vec3( 0.0 ), steepMore ) * BRDF_Lambert( material.diffuseContribution );';

const PLACE_LINE = 'vec2 waterXZ = ( modelMatrix * vec4( position, 1.0 ) ).xz;';
const BEGIN_LINE = 'vec3 transformed = vec3( position );';
const SKIRT_LINE = 'vWaterSkirt = skirt;';
const SLOPE_LINE = 'waterSurfaceSlope = waterSurfaceSample.yz;';
const LIGHT_LINE = '#include <lights_fragment_end>';
const VIEW_LINES = ['vec3 waterV = normalize( cameraPosition - vWaterWorld );', 'vec3 toEye = cameraPosition - vWaterWorld;', 'vec4 clip = waterSeeThroughView * vec4( vWaterWorld, 1.0 );'];
const NORMAL_LINE = 'vec3 waterWorldNormal = normalize( vec3( -waterSlope.x, 1.0, -waterSlope.y ) ) * faceDirection;';

function once(program: string, line: string, put: string): string {
  if (program.split(line).length !== 2) throw new Error(`The steep face needs this line of the water's program once: ${line}`);
  return program.replace(line, () => put);
}

/** The groove's own fade: in the fine patch's points alone (`boardGrooveGlsl.ts`). */
const GROOVE_LINE = 'vGrooveKept = grooveShare * (';

/**
 * The board's groove (`?boardGroove=on`, after `withBoardGroove`) and the strip: the fine patch round the board is a piece of the wall where it lies on it
 * (`grooveOnWall.ts`), and the strip gives way under it as the sea's grids do, by the water's own place.
 */
export function withSteepGroove(shader: { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string }): void {
  if (shader.fragmentShader.includes(groovePatchDiscard)) {
    shader.fragmentShader = once(shader.fragmentShader, groovePatchDiscard, groovePatchDiscard.replace('vWaterWorld.xz', `vPatch > ${ON_STRIP} ? vSteepOwn : vWaterWorld.xz`));
  }
  if (!shader.vertexShader.includes(GROOVE_LINE)) return;
  withGrooveOnWall(shader, groovePatchHeight, {
    flag: STRIP_FLAG,
    hole: `if ( steepShown > 0.5 && vPatch < ${ON_STRIP} && steepHole( vSteepOwn ) ) discard;`,
    other: `if ( vPatch > ${ON_STRIP} && steepOther( int( vPatch - ${ON_STRIP} ), vSteepOwn ) ) discard;`,
    moved: 'if ( onSteep ) transformed = steepDrawn ? steepAt : vec3( 0.0, -50.0, 0.0 );',
  });
}

/**
 * The Rich water's program with the strip. A strip vertex carries `onPatch` `STRIP_FLAG` and its slot, and, as its position, (station, row, slot).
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
vSteepAt = vec3( 0.0 );
bool onSteep = onPatch > ${ON_STRIP};
bool steepDrawn = false;
vec3 steepAt = vec3( 0.0 );
if ( onSteep ) {
  int slot = int( position.z + 0.5 );
  float x = steepHead[ 2 * slot ].x + ${f(STEEP_LANE_SPACING)} + ${f(STRIP.apart)} * position.x;
  vec4 a, b;
  steepDrawn = steepLaneAt( slot, x, a, b );
  float u = steepRow( position.y, a.y );
  waterXZ = vec2( x, a.x + u );
  vec4 lanesA[ ${STEEP_SLOTS} ], lanesB[ ${STEEP_SLOTS} ];
  ivec3 order;
  steepLanesAt( x, waterXZ.y, lanesA, lanesB, order );
  vec3 put = steepPut( lanesA, lanesB, order, waterXZ.y );
  vec2 at = steepPoint( x, waterXZ.y, put );
  // At its rim the strip takes the dense patch's own height and crosses it, from just under it at the hole's edge to just
  // over it at its own: an eye that skims the water would else see the seabed between the two. Not where another wave's strip has the water: there is no patch.
  bool alone = true;
  for ( int other = 0; other < ${STEEP_SLOTS}; other ++ ) {
    float ahead = waterXZ.y - lanesA[ other ].x;
    if ( other != slot && lanesA[ other ].y > 0.0 && ahead > -${f(STEEP_BACK)} && ahead < lanesA[ other ].y + ${f(STEEP_AHEAD)} ) alone = false;
  }
  float rimX = min( position.x, ${f(STRIP.stations - 1)} - position.x ), rimZ = min( position.y, ${f(STRIP_ROWS - 1)} - position.y );
  // (The outer rows are twice as far apart as the lap is wide.)
  if ( alone && min( rimX, rimZ ) < 1.5 ) {
    at.y = steepSeaMesh( waterXZ );
    at.y += steepCross( distance( cameraPosition, vec3( x, at.y, waterXZ.y ) ), projectionMatrix[ 1 ][ 1 ] ) * ( min( rimX, rimZ ) < 0.5 ? 1.0 : ( rimX < 1.5 ? -1.0 : -3.0 ) );
  }
  steepAt = vec3( x, at.y, at.x );
  vSteepAt = steepAt;
  // Its tangents: a little up and down the section, and along the shore with the crest, at the same u.
  vec2 slopeBy = steepSlopeBy( lanesA, lanesB, order, waterXZ.y );
  float zUp = waterXZ.y - slopeBy.x, zDown = waterXZ.y + slopeBy.x;
  vec2 up = steepPoint( x, zUp, steepPut( lanesA, lanesB, order, zUp ) ), down = steepPoint( x, zDown, steepPut( lanesA, lanesB, order, zDown ) );
  vec4 beside, besideB;
  float x0 = x - 0.25, x1 = x + 0.25;
  if ( ! steepLaneAt( slot, x0, beside, besideB ) ) { x0 = x; beside = a; }
  float z0 = beside.x + u;
  if ( ! steepLaneAt( slot, x1, beside, besideB ) ) { x1 = x; beside = a; }
  float z1 = beside.x + u;
  steepLanesAt( x0, z0, lanesA, lanesB, order );
  vec2 west = steepPoint( x0, z0, steepPut( lanesA, lanesB, order, z0 ) );
  steepLanesAt( x1, z1, lanesA, lanesB, order );
  vec2 east = steepPoint( x1, z1, steepPut( lanesA, lanesB, order, z1 ) );
  vec3 steepNormal = cross( vec3( 0.0, down.y - up.y, down.x - up.x ), vec3( x1 - x0, east.y - west.y, east.x - west.x ) );
  vSteepNormal = normalize( steepNormal );
  vSteepWeight = slopeBy.y;
}
vSteepOwn = waterXZ;`);
  // The strip's mesh stands at the world's origin, so a place in the world is a place in the mesh.
  vertex = once(vertex, BEGIN_LINE, `${BEGIN_LINE}\nif ( onSteep ) transformed = vec3( waterXZ.x, 0.0, waterXZ.y );`);
  // A slot without a wave: all its points in one place, nothing drawn.
  vertex = once(vertex, SKIRT_LINE, `${SKIRT_LINE}\nif ( onSteep ) transformed = steepDrawn ? steepAt : vec3( 0.0, -50.0, 0.0 );`);
  let fragment = once(shader.fragmentShader, '#include <common>', `#include <common>\n${steepPars}\n${holePars}`);
  // After the patch's own early ends, whole as they are: the deep rows leave those out of theirs (`createDeepMaterial`), and keep these.
  fragment = once(fragment, richPatchDiscard, `${richPatchDiscard}if ( steepShown > 0.5 && vPatch < ${ON_STRIP} && steepHole( vSteepOwn ) ) discard;\nif ( vPatch > ${ON_STRIP} && steepOther( int( vPatch - ${ON_STRIP} ), vSteepOwn ) ) discard;\n`);
  if (!fragment.includes(SLOPE_LINE)) throw new Error('The steep face needs the water\'s slope line');
  fragment = fragment.split(SLOPE_LINE).join(`vec2 steepSlope = waterSurfaceSample.yz;
  float steepS = 0.0;
  if ( vPatch > ${ON_STRIP} ) {
    steepSlope = mix( steepSlope, - vSteepNormal.xz / max( 0.05, vSteepNormal.y ), vSteepWeight );
    steepS = length( steepSlope );
    waterSurfaceSample.yz = steepSlope * min( 1.0, ${f(STEEP_LIGHT.calm)} / max( steepS, 1e-4 ) );
  }
  ${SLOPE_LINE}`);
  fragment = once(fragment, NORMAL_LINE, `${NORMAL_LINE}
  steepLit = waterWorldNormal;
  if ( steepS > ${f(STEEP_LIGHT.calm)} ) {
    // Turned on from the calm slope to the face's own, about the level line across the dip.
    vec2 dip = steepSlope / steepS;
    float turn = atan( steepS ) - ${f(Math.atan(STEEP_LIGHT.calm))}, c = cos( turn ), q = sin( turn );
    float along = dot( waterWorldNormal.xz, dip );
    waterWorldNormal.xz += dip * ( along * c - waterWorldNormal.y * q - along );
    waterWorldNormal.y = waterWorldNormal.y * c + along * q;
    waterSurfaceSlope = steepSlope;
    steepLean = vec3( dip, steepS );
    // The glitter counts its spread in level slopes: the calm slope's, grown to the face's.
    float grown = ( 1.0 + steepS * steepS ) / ${f(1 + STEEP_LIGHT.calm ** 2)};
    vec2 across = vec2( - dip.y, dip.x );
    waterRippleCov.xy = dip * dip * dot( dip * dip, waterRippleCov.xy ) * grown * grown + across * across * dot( across * across, waterRippleCov.xy ) * grown;
  }`);
  // Water that leans over is lit from above alone in the glitter's program. On the wall a ripple may lean over: it has no glint, but the light it is in.
  fragment = fragment.replace(LEANS_OVER, (_line, before: string) => `${before}( vPatch > ${ON_STRIP} && faceDirection > 0.0 ? 0.0 : -1.0 );`);
  // The eye sees the strip where it stands, not where its water is from.
  for (const line of VIEW_LINES) if (fragment.includes(line)) fragment = fragment.split(line).join(line.replace('vWaterWorld', `( vPatch > ${ON_STRIP} ? vSteepAt : vWaterWorld )`));
  if (!fragment.includes(LIGHT_LINE)) throw new Error('The steep face needs the lights\' end');
  fragment = once(fragment, LIGHT_LINE, `${LIGHT_LINE}
  if ( vPatch > ${ON_STRIP} ) {
    // What the calm slope's light puts on the body and the foam beyond the wall's own.
    vec3 steepWall = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
    vec3 steepMore = waterSunRadiance * ( max( 0.0, dot( steepLit, waterSunDirection ) ) - max( 0.0, dot( steepWall, waterSunDirection ) ) );
    #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
      steepMore += getIBLIrradiance( normalize( ( viewMatrix * vec4( steepLit, 0.0 ) ).xyz ) ) - getIBLIrradiance( normal );
    #endif
    ${STEEP_MORE}
  }`);
  shader.vertexShader = vertex;
  shader.fragmentShader = fragment;
}

const LEANS_OVER = /(waterGlitterSun = faceDirection > 0\.0 && waterN\.y > 0\.02\s*\?[^;]*?:\s*)-1\.0;/;
const MOOD_BEND = /float moodBend = clamp\([^;]*\);/;
const MOOD_EYE = 'vec3 moodV = normalize( cameraPosition - vWaterWorld );';
const MOOD_WALL = 'moodHidden( moodAway, distance( vWaterWorld, cameraPosition ) )';

/**
 * `?waterMood=bold` on the strip, after its own rewrite (`waterMood.ts`). It bends the light in the wave by how far a pixel's ripple leans off the surface,
 * counted in slope. On a wall at 75 degrees one degree is a slope of 0.3, so every ripple went to the end of the scale and the wall was grainy. Here the
 * lean is an angle, counted at the calm slope the wall's ripples are worked out on (`STEEP_LIGHT.calm`).
 *
 * And the way it looks for the wave the flat water mirrors is the eye's way to where the strip stands, not to where its water is from: that place may lie
 * past the eye, and the band at the wall's foot had square notches where it did.
 *
 * What the water mirrors of the wave itself (`moodHidden`) is told by the sea's own heights, under the wall too, and the drawn face stands elsewhere: that light saw a
 * wall in front of the water where none is drawn. Where the wall runs out a smooth dark stripe lay slantwise over the foot (Big 1, 105.0 to 108.0 s), and at the foot of
 * a whole wall a dark streak of some metres beside the surfer (Big 3, 119.4 to 120.2 s). The strip mirrors the sky alone; toward its edges the wave
 * comes back as the strip's own slope goes out (`vSteepWeight`), and off the strip (0) all is as it was.
 */
export function withSteepMood(shader: { vertexShader: string; fragmentShader: string }): void {
  const line = MOOD_BEND.exec(shader.fragmentShader)?.[0];
  if (!line) return;
  shader.vertexShader = once(shader.vertexShader, MOOD_EYE, MOOD_EYE.replace('vWaterWorld', '( onSteep ? steepAt : vWaterWorld )'));
  shader.fragmentShader = once(shader.fragmentShader, MOOD_WALL, `( 1.0 - vSteepWeight ) * ${MOOD_WALL}`);
  shader.fragmentShader = once(shader.fragmentShader, line, `${line}
      if ( steepLean.z > 0.0 ) {
        float moodTurn = atan( - dot( moodN.xz, steepLean.xy ), moodN.y ) - atan( steepLean.z );
        moodBend = clamp( tan( clamp( moodTurn, -1.0, 1.0 ) ) * ${f(1 + STEEP_LIGHT.calm ** 2)} * dot( steepLean.xy, moodDip ) / ${f(MOOD_TILT)}, -2.0, 2.0 );
      }`);
}

const ON_LINE = `bool onSteep = onPatch > ${ON_STRIP};`;
/** What only the strip's corners say, and what it is everywhere else. */
const STRIP_ONLY = [['vec3', 'vSteepNormal', 'vec3( 0.0, 1.0, 0.0 )'], ['vec3', 'vSteepAt', 'vec3( 0.0 )'], ['float', 'vSteepWeight', '0.0']] as const;
const PATCH_LINE = 'varying float vPatch;', SKIRT_PARS = 'varying float vWaterSkirt;';
/**
 * An eye over the water never sees it from below, but the strip's end lies over the sea's own water: a centimetre by its rim (`STRIP.cross`), and up to another where
 * its rows, further apart than the patch's, cut a hollow short. Skimming the crest one looked in under that edge, and the strip's underside, which has no light, was a
 * black line 2 to 4 pixels thick on the skyline and a dotted one on down the face. For an eye under the water (`SteepStripMesh.place`) it is drawn as ever.
 */
const UNDERSIDE = 'if ( steepOver > 0.5 && ! gl_FrontFacing ) discard;', OTHER_STRIP = `if ( vPatch > ${ON_STRIP} && steepOther(`;

/** A line of the water's program as the wall's has it: the wall is on its strip, and has no skirt. */
const inWall = (line: string): string => line.replace(/\bvPatch\b/g, f(STRIP_FLAG)).replace(/\bvWaterSkirt\b/g, '0.0');
/** Every early end the wall's program has, in its words. */
export const WALL_ENDS: readonly string[] = [
  groovePatchDiscard.replace('vWaterWorld.xz', `vPatch > ${ON_STRIP} ? vSteepOwn : vWaterWorld.xz`), richPatchDiscard,
  `if ( steepShown > 0.5 && vPatch < ${ON_STRIP} && steepHole( vSteepOwn ) ) discard;\n`, `${UNDERSIDE}\n`,
].map(inWall).concat(`if ( ${f(STRIP_FLAG)} > ${ON_STRIP} && steepOther( int( steepWhose - ${ON_STRIP} ), vSteepOwn ) ) discard;\n`);

/**
 * After all the water's rewrites: the program of the strip alone (`wall`), or of all the sea but the strip. Each has what asks which of the two it is answered,
 * so the sea leaves the wall its place and knows no more of it, and the wall works out nothing that only the sea's meshes need. The same picture, for less.
 * The fine patch round the board (`withSteepGroove`) lies on both, and its program stays whole.
 */
export function withSteepPart(shader: { vertexShader: string; fragmentShader: string }, wall: boolean): void {
  if (shader.vertexShader.includes(GROOVE_LINE)) return;
  shader.vertexShader = once(shader.vertexShader, ON_LINE, `const bool onSteep = ${wall};`);
  const { fragmentShader } = shader;
  if (!wall) {
    shader.fragmentShader = fragmentShader.split(`vPatch > ${ON_STRIP}`).join('false').split(`vPatch < ${ON_STRIP}`).join('true');
    // What its corners would only hand on empty.
    for (const [kind, name, empty] of STRIP_ONLY) {
      shader.vertexShader = once(shader.vertexShader, `varying ${kind} ${name};`, `${kind} ${name};`);
      shader.fragmentShader = once(shader.fragmentShader, `varying ${kind} ${name};`, `const ${kind} ${name} = ${empty};`);
    }
    return;
  }
  // Whose strip it is stays a question.
  const own = inWall(once(once(fragmentShader, OTHER_STRIP, `${UNDERSIDE}\n${OTHER_STRIP}`), `int( vPatch - ${ON_STRIP} )`, `int( steepWhose - ${ON_STRIP} )`));
  shader.fragmentShader = once(once(own, PATCH_LINE.replace('vPatch', f(STRIP_FLAG)), `${PATCH_LINE}\n#define steepWhose vPatch\nuniform float steepOver;`), SKIRT_PARS.replace('vWaterSkirt', '0.0'), SKIRT_PARS);
}

const LAYER_LINE = 'vec3 surface = waterCubic( world.xz );';
const LAYER_LIFTED = 'vLayerPath = depth / seeRefractedCosine( c );\n  }';
/** How the layer looks for the place where a line of sight leaves the wall (`FACE_SEARCH`, `seeThrough.ts`), and the least cosine its lift takes. */
export interface FaceSearch { leastCosine: number; by: number; grows: number; steps: number; closer: number }
/**
 * The layer of the rider's and the board's parts under the water (`seeThrough.ts`): the water they are under is the drawn wall's. By the sea's own height, which at
 * the wall's foot is still half way up its face, the whole board was under water there, and a second one lay beside it.
 *
 * Where it is seen comes from the face the eye looks through. The layer's own lift reads the water straight above a point: over a fin a hand's breadth behind the
 * face that is the crest's level top, twice as far off, and the fin was drawn at the crest. Here the line of sight is followed to the place where it leaves
 * the drawn water, the point is lifted square to the face there, and once more along the line to where that puts it. Points without a share of the wall keep the layer's own lift.
 */
export function withSteepLayer(vertex: string, { leastCosine, by, grows, steps, closer }: FaceSearch): string {
  const cured = once(once(vertex, 'void main() {', `${steepPars}${steepOwnPars}
/** \`waterCubic\` with the wall: the height and the slopes of the water that is drawn at xz. */
vec3 steepCubic( vec2 xz ) {
  vec4 a[ ${STEEP_SLOTS} ], b[ ${STEEP_SLOTS} ];
  ivec3 order;
  if ( steepShown > 0.5 ) {
    steepLanesAt( xz.x, xz.y, a, b, order );
    if ( b[ 0 ].z + b[ 1 ].z + b[ 2 ].z > 0.0 ) {
      float z = steepOwnAt( a, b, order, xz.y );
      vec3 sea = waterCubic( vec2( xz.x, z ) ), at = steepPut( a, b, order, z ), next = steepPut( a, b, order, z + 0.1 );
      float high = at.y * sea.x + at.z;
      return vec3( high, at.y * sea.y, ( next.y * ( sea.x + 0.1 * sea.z ) + next.z - high ) / max( 0.01, next.x - at.x ) );
    }
  }
  return waterCubic( xz );
}
/** How much the wall has a say in how a point under it is seen: none at the strip's edges and where a wave only begins to steepen, all of it from a fifth of the shape on. */
float steepSays( vec2 xz ) {
  vec4 a[ ${STEEP_SLOTS} ], b[ ${STEEP_SLOTS} ];
  ivec3 order;
  float near = 0.0;
  if ( steepShown > 0.5 ) {
    steepLanesAt( xz.x, xz.y, a, b, order );
    for ( int k = 0; k < ${STEEP_SLOTS}; k ++ ) near = max( near, steepNear( a[ k ], b[ k ], xz.y - a[ k ].x ) );
  }
  return steepSmooth( near / 0.2 );
}
/** How far from a point under the water the straight line to the eye leaves it: steps outward that grow from \`by\`, then closer between the last two. 0 where it does not. */
float steepLeaves( vec3 from, vec3 ray, float by ) {
  float under = steepCubic( from.xz ).x - from.y, over = 1.0, near = 0.0, to = 0.0;
  if ( under <= 0.0 ) return 0.0;
  for ( int i = 0; i < ${steps}; i ++ ) {
    to = near + by;
    over = steepCubic( from.xz + ray.xz * to ).x - from.y - ray.y * to;
    if ( over <= 0.0 ) break;
    near = to;
    under = over;
    by *= ${f(grows)};
  }
  if ( over > 0.0 ) return 0.0;
  for ( int i = 0; i < ${closer}; i ++ ) {
    float middle = mix( near, to, clamp( under / ( under - over ), 0.1, 0.9 ) ), left = steepCubic( from.xz + ray.xz * middle ).x - from.y - ray.y * middle;
    if ( left > 0.0 ) { near = middle; under = left; over *= 0.5; } else { to = middle; over = left; under *= 0.5; }
  }
  return mix( near, to, under / max( 1e-6, under - over ) );
}
/** The layer's lift, square to the face at \`at\`; w: the way in the water. */
vec4 steepLift( vec3 point, vec3 at ) {
  vec3 surface = steepCubic( at.xz ), up = normalize( vec3( -surface.y, 1.0, -surface.z ) );
  float depth = max( 0.0, dot( at - point, up ) ), c = clamp( dot( up, normalize( cameraPosition - point ) ), ${leastCosine.toFixed(3)}, 1.0 );
  vec3 bent = point + up * ( depth - seeApparent( depth, c ) );
  c = clamp( dot( up, normalize( cameraPosition - bent ) ), ${leastCosine.toFixed(3)}, 1.0 );
  return vec4( point + up * ( depth - seeApparent( depth, c ) ), depth / seeRefractedCosine( c ) );
}
void main() {`), LAYER_LINE, `vec3 steepUnder = world.xyz;\n  ${LAYER_LINE.replace('waterCubic', 'steepCubic')}`);
  return once(cured, LAYER_LIFTED, `${LAYER_LIFTED}
  float steepSay = depth > 0.0 ? steepSays( steepUnder.xz ) : 0.0;
  if ( steepSay > 0.0 ) {
    vec3 ray = normalize( cameraPosition - steepUnder );
    float far = steepLeaves( steepUnder, ray, ${f(by)} );
    if ( far > 0.0 ) {
      vec4 seen = steepLift( steepUnder, steepUnder + ray * far );
      ray = normalize( cameraPosition - seen.xyz );
      far = steepLeaves( seen.xyz, ray, max( ${f(by)}, 1.05 * ( far - distance( seen.xyz, steepUnder ) ) ) );
      if ( far > 0.0 ) seen = steepLift( steepUnder, seen.xyz + ray * far );
      world.xyz = mix( world.xyz, seen.xyz, steepSay );
      vLayerPath = mix( vLayerPath, seen.w, steepSay );
    }
  }`);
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
