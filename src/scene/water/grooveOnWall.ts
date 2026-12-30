import { Vector4 } from 'three';
import { GROOVE_SLICES, GROOVE_STRIDE, GROOVE_TILT } from '../../wave/boardGroove';
import { GROOVE_FOAM } from './grooveFoam';
import { GROOVE_WALL } from './grooveWall';
import { STEEP_AHEAD, STEEP_BACK, STEEP_SLOTS as SLOTS, SteepMap, SteepStack, smooth, type SteepLane } from '../../wave/steepMap';

/**
 * The board's groove (`?boardGroove=on`) on the Canyon's steep face (`?canyonFace=steep`). The strip draws the wall from the sea's own places
 * (`steepGlsl.ts`), and so does the fine patch that carries the groove: it is laid out on the sea's own places, each of its points is put where the map puts
 * that water, and the strip gives way under it as the sea's grids do. Before, no groove was drawn wherever a strip lay, and since a strip's edge goes on in
 * steps of 2 m, the whole groove came and went from one picture to the next.
 *
 * The groove's measures are the wall's, as at the cut itself (`GrooveTilt`): the way from a slice to a place is the one in space, turned level with the wall
 * between them, and the cut goes in square to it. Beside the wall that is today's level way. (Counted in the sea's own metres and times what one of them is on
 * the wall, the way stood still where the wall draws the sea together: an old groove, 2 m wide by then, hung there in upright curtains with a saw for an edge.)
 */

/** What the page knows of the wall: the snapshot's lanes (`STEEP_FLOATS`) and the height of the sea under the wall's shape at its own places, m. */
export interface GrooveWall { lanes: Float32Array; seaAt: (x: number, z: number) => number }

/** A way in space turned level with water whose normal is `up`: the level part of what is left. */
export function unrolled(x: number, y: number, z: number, upX: number, upY: number, upZ: number, out: { x: number; z: number }): { x: number; z: number } {
  const by = (x * upX + z * upZ) / (1 + upY) + y;
  out.x = x - upX * by;
  out.z = z - upZ * by;
  return out;
}

/** What the wall, seen face on, asks of the groove beside its measures. */
const ON_WALL = {
  /**
   * From this steep to this (tangent) the edge of the groove's foam goes in and out by `swing` m and no more, and ends, in half widths, at `ends`.
   * It goes in and out by a share of the groove's width (`GROOVE_FOAM.wanders`): along the water nobody sees how far, on the wall an old groove
   * had a row of spikes up to a metre high. The pale air under the foam only shows where this much of the foam lies (`air`), or it stood beside it as a smooth band.
   */
  foam: { steep: [0.25, 0.7], swing: 0.1, ends: 1.15, air: [0.3, 0.8] },
  /**
   * The cut goes in square to the section as it runs over so many of the sea's own metres to each side. The crest's round shoulder is tighter
   * than a groove is deep: square to the water itself, the cut's sides crossed there and the triangles lay in a fan.
   */
  over: 0.8,
} as const;

/** The slices on the sea's own water, for laying the patch, and the wall at each. */
export class GrooveOnWall {
  /** As `BoardGrooveView.slices`, each slice at the sea's own z. */
  readonly slices = new Float32Array(GROOVE_SLICES * GROOVE_STRIDE);
  /** By slice, over the sea's own places: the path's way (x, z, unit); how wide a metre across the groove lies there; the wall's metres in one of the sea's own along z. */
  readonly ways = new Float32Array(GROOVE_SLICES * 4);
  /** By slice: the drawn water's normal as `GrooveTilt` turns the cut by it, and its height, m. Upright off the wall. */
  readonly ups = new Float32Array(GROOVE_SLICES * 4);
  /** The sea's own place, z, that the board is at. */
  own = 0;
  private seaAt: (x: number, z: number) => number = () => 0;
  private map?: SteepMap;
  private readonly stack = new SteepStack();
  private readonly spot = { own: 0, metre: 1, share: 0, x: 0, y: 1, z: 0, high: 0 };
  private readonly shares = new Float32Array(GROOVE_SLICES);

  /** For this picture's lanes. */
  begin({ lanes, seaAt }: GrooveWall): void {
    this.seaAt = seaAt;
    if (this.map?.data !== lanes) this.map = new SteepMap(lanes);
  }

  /** The sea's own place of the water drawn at (x, z), and the wall there. */
  private find(x: number, z: number): typeof this.spot {
    const { spot, stack, map } = this;
    spot.own = z;
    spot.metre = spot.y = 1;
    spot.share = spot.x = spot.z = 0;
    spot.high = this.seaAt(x, z);
    if (!map || stack.at(map, x) === 0) return spot;
    const own = spot.own = stack.own(z), share = wallShare(stack, own);
    spot.high = stack.put(own, this.seaAt(x, own), point).y;
    if (share <= 0) return spot;
    const by = 0.05, { z: up, y: high } = stack.put(own - by, this.seaAt(x, own - by), point), { z: down, y: low } = stack.put(own + by, this.seaAt(x, own + by), beside);
    if (!(down > up)) return spot;
    spot.share = share;
    spot.metre = 1 + share * (Math.hypot(down - up, low - high) / (2 * by) - 1);
    // Down the section and along shore, on the same water: the normal is square to both.
    stack.at(map, x - 0.1);
    const { z: westZ, y: westY } = stack.put(own, this.seaAt(x - 0.1, own), point);
    stack.at(map, x + 0.1);
    const { z: eastZ, y: eastY } = stack.put(own, this.seaAt(x + 0.1, own), beside);
    const slopeZ = (low - high) / (down - up), slopeX = (eastY - westY - slopeZ * (eastZ - westZ)) / 0.2, long = Math.hypot(slopeX, 1, slopeZ);
    const nx = (-slopeX / long) * share, ny = 1 + share * (1 / long - 1), nz = (-slopeZ / long) * share, level = Math.hypot(nx, nz);
    const angle = Math.atan2(level, ny) * smooth((level / ny - GROOVE_TILT.from) / (GROOVE_TILT.to - GROOVE_TILT.from));
    if (level > 1e-6) { spot.x = (nx / level) * Math.sin(angle); spot.z = (nz / level) * Math.sin(angle); }
    spot.y = Math.cos(angle);
    return spot;
  }

  /** The drawn board at (x, z). */
  at(x: number, z: number): void { this.own = this.find(x, z).own; }

  /** Slice `n` as `from` holds it, at the drawn place. */
  put(n: number, from: Float32Array): void {
    const o = n * GROOVE_STRIDE, { slices, ways, ups } = this;
    for (let k = 0; k < GROOVE_STRIDE; k += 1) slices[o + k] = from[o + k];
    const { own, metre, share, x, y, z, high } = this.find(from[o], from[o + 1]);
    slices[o + 1] = own;
    ways[n * 4 + 3] = metre;
    ups[n * 4] = x;
    ups[n * 4 + 1] = y;
    ups[n * 4 + 2] = z;
    ups[n * 4 + 3] = high;
    this.shares[n] = share;
    this.turn(n, from[o + 2], from[o + 3]);
  }

  /** Slice `n`'s way along the wall (x, z, unit), and as it lies over the sea's own places. */
  private turn(n: number, alongX: number, alongZ: number): void {
    const { ways } = this, metre = ways[n * 4 + 3], z = alongZ / metre, size = Math.hypot(alongX, z) || 1;
    ways[n * 4] = alongX / size;
    ways[n * 4 + 1] = z / size;
    ways[n * 4 + 2] = 1 / (metre * size);
    this.slices[n * GROOVE_STRIDE + 2] = alongX;
    this.slices[n * GROOVE_STRIDE + 3] = alongZ;
  }

  /** The way along the wall from slice `b` to slice `a` as they are drawn (`from`), m. */
  private way(from: Float32Array, a: number, b: number): { x: number; z: number } {
    const { ups } = this, x = ups[a * 4] + ups[b * 4], y = ups[a * 4 + 1] + ups[b * 4 + 1], z = ups[a * 4 + 2] + ups[b * 4 + 2], long = Math.hypot(x, y, z), m = a * GROOVE_STRIDE, o = b * GROOVE_STRIDE;
    return unrolled(from[m] - from[o], ups[a * 4 + 3] - ups[b * 4 + 3], from[m + 1] - from[o + 1], x / long, y / long, z / long, way);
  }

  /** Once slices 0 to `count` of `from` lie there: on the wall a mark's way is that of the line of marks it stands in, which the wall has bent since it was cut. */
  bend(from: Float32Array, count: number): void {
    const { slices, shares } = this;
    for (let n = 1; n < count; n += 1) {
      const o = n * GROOVE_STRIDE, share = shares[n];
      if (share === 0 || slices[o + 11] <= 0) continue;
      const newer = slices[o + 6] > 0 ? n - 1 : n, older = n + 1 < count && slices[o + GROOVE_STRIDE + 6] > 0 ? n + 1 : n;
      if (newer === older) continue;
      const { x, z } = this.way(from, newer, older), size = Math.hypot(x, z);
      if (size < 0.02) continue;
      const onX = slices[o + 2] + share * (x / size - slices[o + 2]), onZ = slices[o + 3] + share * (z / size - slices[o + 3]), whole = Math.hypot(onX, onZ);
      if (whole < 0.1) continue;
      from[o + 2] = onX / whole;
      from[o + 3] = onZ / whole;
      this.turn(n, from[o + 2], from[o + 3]);
    }
  }

  /** How much of a wall lies under the sea's own places (x, z): 0 to 1. */
  wallAt(x: number, z: number): number {
    const { map, stack } = this;
    return !map || stack.at(map, x) === 0 ? 0 : wallShare(stack, z);
  }

  /** How far it is along the wall from slice `a` of `from` to slice `b`, m. */
  far(from: Float32Array, a: number, b: number): number {
    const { x, z } = this.way(from, a, b);
    return Math.hypot(x, z);
  }
}

const way = { x: 0, z: 0 };
const point = { z: 0, y: 0 }, beside = { z: 0, y: 0 };
/** How much of the wall's own shape the drawn water has here, none toward a strip's edges: `steepSlopeBy`'s share. */
function wallShare(stack: SteepStack, z: number): number {
  let left = 1;
  for (let k = 0; k < stack.count; k += 1) {
    const lane: SteepLane = stack.lanes[k], u = z - lane.zc;
    if (!(u > -STEEP_BACK) || !(u < lane.L + STEEP_AHEAD)) continue;
    left *= 1 - smooth(lane.g / 0.1) * smooth((u + STEEP_BACK) / 3) * smooth((lane.L + STEEP_AHEAD - u) / 4);
    z = placeOf(lane, u);
  }
  return 1 - left;
}
const alone = new SteepStack();
/** Where one wave's shape puts the water `u` m ahead of its crest. */
function placeOf(lane: SteepLane, u: number): number {
  alone.count = 1;
  alone.lanes[0] = lane;
  return alone.put(lane.zc + u, 0, point).z;
}

/** By slice: the drawn water's normal and its height (`GrooveOnWall.ups`). */
export const grooveOnWallUniforms = { grooveWallUp: { value: Array.from({ length: GROOVE_SLICES }, () => new Vector4(0, 1, 0, 0)) } };

/** The slices' wall for the next picture. */
export function uploadGrooveOnWall(wall: Readonly<GrooveOnWall>, count: number): void {
  for (let n = 0; n < count; n += 1) grooveOnWallUniforms.grooveWallUp.value[n].fromArray(wall.ups, n * 4);
}

function put(program: string, line: string, instead: string): string {
  if (program.split(line).length !== 2) throw new Error(`The groove on the steep face needs this line once: ${line}`);
  return program.replace(line, () => instead);
}

/** `groovePars` with its ways measured along the wall. A place asked for is so far, level with the wall, from `grooveOn`, where the drawn water's normal is `grooveUp`. */
export function withWallMeasure(pars: string): string {
  let p = put(pars, 'float grooveAt( vec2 xz, ivec2 near, out vec4 trim ) {', `uniform vec4 grooveWallUp[ ${GROOVE_SLICES} ];
vec3 grooveOn = vec3( 0.0 );
vec3 grooveUp = vec3( 0.0, 1.0, 0.0 );
/** \`unrolled\`: a way in space, turned level with water whose normal is \`up\`. */
vec2 grooveUnrolled( vec3 way, vec3 up ) { return way.xz - up.xz * ( dot( way.xz, up.xz ) / ( 1.0 + up.y ) + way.y ); }
/** The way along the wall from slice i to \`grooveOn\`. */
vec2 grooveFrom( int i ) {
  vec4 up = grooveWallUp[ i ];
  return grooveUnrolled( grooveOn - vec3( grooveSlices[ 3 * i ].x, up.w, grooveSlices[ 3 * i ].y ), normalize( grooveUp + up.xyz ) );
}
/** The drawn water's normal as \`GrooveTilt\` turns the cut by it: none of it on the sea's own slopes. */
vec3 grooveLean( vec3 up ) {
  float level = length( up.xz ), angle = atan( level, up.y ) * smoothstep( ${GROOVE_TILT.from.toFixed(2)}, ${GROOVE_TILT.to.toFixed(2)}, level / max( 0.001, up.y ) );
  return level > 0.000001 ? vec3( up.x / level * sin( angle ), cos( angle ), up.z / level * sin( angle ) ) : vec3( 0.0, 1.0, 0.0 );
}
/** How steep the wall is: none of it where the cut stands upright. */
float grooveFace() { return 1.0 - smoothstep( 0.75, 1.0, grooveUp.y ); }
float grooveAt( vec2 xz, ivec2 near, out vec4 trim ) {`);
  // The edges wander for a low camera (`grooveWall.ts`), which sees a trail on the water edge on. On the wall it sees it face on, and they stood there as teeth.
  p = p.replace(WANDER, (line) => `${line}( 1.0 - grooveFace() ) * `);
  p = put(p, '  vec2 grooveNose = grooveBoardAxes[ 2 ].xz;', '  vec2 grooveNose = grooveUnrolled( grooveBoardAxes[ 2 ], grooveUp );');
  p = put(p, 'xz - grooveBoardAt.xz, grooveNose )', 'xz + grooveUnrolled( grooveOn - grooveBoardAt, grooveUp ), grooveNose )');
  p = put(p, 'vec2 o = xz - older.xy;', 'vec2 o = xz + grooveFrom( i );');
  p = put(p, 'vec2 w = xz - newer.xy;', 'vec2 w = xz + grooveFrom( i - 1 );');
  return put(p, 'vec2 d = xz - grooveSlices[ 3 * i ].xy;', 'vec2 d = xz + grooveFrom( i );');
}

/**
 * The fine patch's points on the wall, once its own height is there (`groovePatchHeight`): where the map puts this water, the wall's normal.
 * Toward a strip's edges, and off it, all of it is the sea's own again.
 */
const wallPoint = /* glsl */ `
vec2 wallAt = waterXZ;
float wallLift = waterHeight;
vec3 wallUp = vec3( 0.0, 1.0, 0.0 );
vec3 wallIn = wallUp;
if ( steepShown > 0.5 ) {
  vec4 a[ ${SLOTS} ], b[ ${SLOTS} ];
  ivec3 order;
  steepLanesAt( waterXZ.x, waterXZ.y, a, b, order );
  if ( b[ 0 ].z + b[ 1 ].z + b[ 2 ].z > 0.0 ) {
    vec2 by = steepSlopeBy( a, b, order, waterXZ.y );
    vec3 here = steepPut( a, b, order, waterXZ.y );
    waterHeight = here.y * mix( waterHeight, waterCarvedCubic( waterXZ ).x, by.y ) + here.z;
    wallAt.y = here.x;
    if ( by.y > 0.0 ) {
      float up = waterXZ.y - by.x, down = waterXZ.y + by.x;
      vec2 high = steepPoint( waterXZ.x, up, steepPut( a, b, order, up ) ), low = steepPoint( waterXZ.x, down, steepPut( a, b, order, down ) );
      float upFar = waterXZ.y - ${ON_WALL.over}, downFar = waterXZ.y + ${ON_WALL.over};
      vec2 highFar = steepPoint( waterXZ.x, upFar, steepPut( a, b, order, upFar ) ), lowFar = steepPoint( waterXZ.x, downFar, steepPut( a, b, order, downFar ) );
      steepLanesAt( waterXZ.x - 0.25, waterXZ.y, a, b, order );
      vec2 west = steepPoint( waterXZ.x - 0.25, waterXZ.y, steepPut( a, b, order, waterXZ.y ) );
      steepLanesAt( waterXZ.x + 0.25, waterXZ.y, a, b, order );
      vec2 east = steepPoint( waterXZ.x + 0.25, waterXZ.y, steepPut( a, b, order, waterXZ.y ) );
      vec3 shore = vec3( 0.5, east.y - west.y, east.x - west.x );
      vSteepNormal = normalize( cross( vec3( 0.0, low.y - high.y, low.x - high.x ), shore ) );
      wallIn = grooveLean( normalize( mix( wallUp, normalize( cross( vec3( 0.0, lowFar.y - highFar.y, lowFar.x - highFar.x ), shore ) ), by.y ) ) );
      vSteepWeight = by.y;
      wallUp = grooveLean( normalize( mix( wallUp, vSteepNormal, by.y ) ) );
    }
  }
}
wallLift = waterHeight - wallLift;
vGrooveOn = grooveOn = vec3( wallAt.x, waterHeight, wallAt.y );
vGrooveUp = grooveUp = wallUp;
`;
/** After the cut's depth, which is square to the wall: where the point stands. */
const wallCut = /* glsl */ `
float wallCut = waterHeight - grooveBeside;
wallCut /= max( 0.7, dot( wallUp, wallIn ) );
waterHeight = grooveBeside + wallIn.y * wallCut;
wallAt += wallIn.xz * wallCut;
`;
/**
 * What the strip tells of its points, told the same way and before the point's place is, since the light in the wave is worked out right after that (`waterMood.ts`):
 * the water's own place at the sea's own height, its depth there, and where it stands. With the wall's height in its place the patch was a tone darker than the strip, and its rim a stepped edge on the wall.
 */
const WORLD = 'vWaterWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;';
const wallTold = /* glsl */ `
if ( steepShown > 0.5 ) {
  steepAt = vSteepAt = vec3( wallAt.x, transformed.y, wallAt.y );
  onSteep = true;
  transformed.y -= wallLift;
  vWaterDepth = max( 0.0, vWaterDepth - wallLift );
}
`;
/** Then the point is drawn on the wall, and its pixels take the strip's light. */
const wallMove = /* glsl */ `
if ( steepShown > 0.5 ) {
  vec2 by = wallAt - waterXZ;
  transformed.y = steepAt.y;
  transformed.xz += vec2( by.x * groovePatchFrame.z - by.y * groovePatchFrame.w, by.x * groovePatchFrame.w + by.y * groovePatchFrame.z ) / ( 2.0 * groovePatchHalf );
  vPatch = STRIP;
}
`;

/** How far out in the groove's foam a pixel lies (`grooveFoamSeen`). */
const FOAM_EDGE = `float away = abs( grooveLies.y ) / grooveLies.z + ${GROOVE_FOAM.wanders}`;

const AIR = `vWaterAir = max( vWaterAir, ${GROOVE_FOAM.air[0]} *`;

/** The light on the groove's edges (`GROOVE_LOOK.edge`). */
const EDGE_LIGHT = 'grooveLight.y * groove.w';

const WANDER = `left += ${GROOVE_WALL.wander} * `;

export interface WallLines {
  /** What the patch's pixels say they are on the wall (`STRIP_FLAG`). */
  flag: number;
  /** The strip's lines in the water's programs that the patch does without or follows (`withSteepWater`). */
  hole: string;
  other: string;
  moved: string;
}

/** The fine patch's programs (`grooveMaterial`) with the wall in them, after `withBoardGroove`. */
export function withGrooveOnWall(shader: { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string }, height: string, lines: WallLines): void {
  Object.assign(shader.uniforms, grooveOnWallUniforms);
  let v = put(shader.vertexShader, height, `${height}${wallPoint}`);
  // Its lines stand evenly to the rim over the wall (`GroovePatch.lay`).
  v = put(v, 'float groovePatchBend( vec2 at ) {', 'uniform float groovePatchWall;\nfloat groovePatchBend( vec2 at ) {');
  v = put(v, '( 1.0 - even ) * u * u', '( 1.0 - even ) * mix( u * u, 1.0, groovePatchWall )');
  v = put(v, 'vGrooveNear = grooveNearest( waterXZ );', 'vGrooveNear = grooveNearest( vec2( 0.0 ) );');
  v = put(v, 'grooveDrawn( waterXZ, ', 'grooveDrawn( vec2( 0.0 ), ');
  v = put(v, 'vec2 grooveHullAt = grooveBottom( waterXZ );', 'vec2 grooveHullAt = grooveBottom( wallAt );');
  v = put(v, 'float grooveDeep = grooveWas - grooveHullAt.x + 0.01;', 'float grooveDeep = ( grooveWas - grooveHullAt.x + 0.01 ) * wallUp.y;');
  v = put(v, 'vec3 transformed = vec3( position );', `${wallCut}vec3 transformed = vec3( position );`);
  v = put(v, WORLD, `${wallTold}${WORLD}`);
  v = put(v, lines.moved, wallMove.replace('STRIP', lines.flag.toFixed(1)));
  const varyings = 'varying float vGrooveKept;\nvarying vec3 vGrooveOn;\nvarying vec3 vGrooveUp;';
  shader.vertexShader = withWallMeasure(put(v, 'varying float vGrooveKept;', varyings));
  let f = put(shader.fragmentShader, lines.hole, '');
  f = put(f, lines.other, '');
  f = put(f, 'varying float vGrooveKept;', varyings);
  // On level water the light on the edges is a thin line. The wall shows them face on, and they stood there as two pale beams from the board up to the crest.
  f = put(f, EDGE_LIGHT, `${EDGE_LIGHT} * ( 1.0 - grooveFace() )`);
  f = put(f, 'vec2 grooveWide = max( abs( dFdx( vWaterWorld.xz ) ), abs( dFdy( vWaterWorld.xz ) ) );', `grooveOn = vGrooveOn;
grooveUp = normalize( vGrooveUp );
vec2 grooveWide = max( abs( grooveUnrolled( dFdx( vGrooveOn ), grooveUp ) ), abs( grooveUnrolled( dFdy( vGrooveOn ), grooveUp ) ) );`);
  if (f.includes('uniform vec2 grooveFed')) {
    f = put(f, FOAM_EDGE, `float wallFoam = vSteepWeight * smoothstep( ${ON_WALL.foam.steep[0].toFixed(2)}, ${ON_WALL.foam.steep[1].toFixed(2)}, length( vSteepNormal.xz ) / max( 0.001, vSteepNormal.y ) );
    ${FOAM_EDGE.replace(`+ ${GROOVE_FOAM.wanders}`, `+ mix( ${GROOVE_FOAM.wanders}, min( ${GROOVE_FOAM.wanders}, ${ON_WALL.foam.swing} / grooveLies.z ), wallFoam )`)}`);
    f = put(f, `, ${GROOVE_FOAM.across[1]}, away )`, `, mix( ${GROOVE_FOAM.across[1]}, ${ON_WALL.foam.ends}, wallFoam ), away )`);
    f = put(f, AIR, `${AIR} mix( 1.0, smoothstep( ${ON_WALL.foam.air[0]}, ${ON_WALL.foam.air[1]}, lies ), wallFoam ) *`);
  }
  shader.fragmentShader = withWallMeasure(put(f, 'vec2 at = vWaterWorld.xz;', 'vec2 at = vec2( 0.0 );'));
}

/**
 * The splash's pieces in the groove (`foamBoard.ts`): the same measure from the drawn water they are over, and how far the cut takes that straight down.
 */
export function withWallPieces(motion: string): string {
  const over = '  grooveOver( vec3( place.x, water.x, place.z ), slope );\n';
  let p = put(withWallMeasure(motion), 'float splashGroove( vec2 xz ) {', `/** The water a piece is over, and its slope. */
vec3 grooveFoot = vec3( 0.0 );
vec2 grooveRise = vec2( 0.0 );
void grooveOver( vec3 foot, vec2 rise ) {
  grooveFoot = foot;
  grooveRise = rise;
  grooveUp = grooveLean( normalize( vec3( - rise.x, 1.0, - rise.y ) ) );
}
float splashGroove( vec2 xz ) {`);
  for (const line of ['  vec4 water = foamWaterAt( place.xz, slope );\n', '    water = foamWaterAt( place.xz, slope );\n']) p = put(p, line, line + over);
  return put(p, 'return grooveAt( xz, ivec2( 1, grooveCount ), trim );', `vec2 beside = xz - grooveFoot.xz;
  grooveOn = grooveFoot + vec3( beside.x, dot( grooveRise, beside ), beside.y );
  return grooveAt( vec2( 0.0 ), ivec2( 1, grooveCount ), trim ) / max( 0.1, grooveUp.y );`);
}
