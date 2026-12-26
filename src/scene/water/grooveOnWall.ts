import { Vector4 } from 'three';
import { GROOVE_SLICES, GROOVE_STRIDE, GROOVE_TILT } from '../../wave/boardGroove';
import { STEEP_AHEAD, STEEP_BACK, STEEP_SLOTS as SLOTS, SteepMap, SteepStack, smooth, type SteepLane } from '../../wave/steepMap';

/**
 * The board's groove (`?boardGroove=on`) on the Canyon's steep face (`?canyonFace=steep`). The strip draws the wall from the sea's own places
 * (`steepGlsl.ts`), and so does the fine patch that carries the groove: it is laid out on the sea's own places, each of its points is put where the map puts
 * that water, and the strip gives way under it as the sea's grids do. Before, no groove was drawn wherever a strip lay, and since a strip's edge goes on in
 * steps of 2 m, the whole groove came and went from one picture to the next.
 *
 * The cut hangs on the sea's own places too, with the foam and the ripples of the wall. Its measures are the wall's (`GrooveTilt`): along the section a metre
 * is a metre of the wall, and the cut goes in square to it.
 */

/** What the page knows of the wall: the snapshot's lanes (`STEEP_FLOATS`) and the height of the sea under the wall's shape at its own places, m. */
export interface GrooveWall { lanes: Float32Array; seaAt: (x: number, z: number) => number }

/** A slice's place and way on the sea's own water, and what a metre there is on the wall. */
export class GrooveOnWall {
  /** As `BoardGrooveView.slices`, each slice at the sea's own z. */
  readonly slices = new Float32Array(GROOVE_SLICES * GROOVE_STRIDE);
  /** By slice: the path's way over the sea's own places (x, z, unit); how wide a metre across the groove lies there; the wall's metres in one of the sea's own along z. */
  readonly ways = new Float32Array(GROOVE_SLICES * 4);
  /** The board: the sea's own place it is at, and its nose along the wall (x, z, unit). */
  readonly board = new Vector4(0, 0, 0, 1);
  private seaAt: (x: number, z: number) => number = () => 0;
  private map?: SteepMap;
  private readonly stack = new SteepStack();
  private readonly spot = { own: 0, metre: 1, turned: 1 };

  /** For this picture's lanes. */
  begin({ lanes, seaAt }: GrooveWall): void {
    this.seaAt = seaAt;
    if (this.map?.data !== lanes) this.map = new SteepMap(lanes);
  }

  /** The sea's own place of the water drawn at (x, z); `metre`: the wall's metres in one of the sea's own; `turned`: in one of the level's. */
  private find(x: number, z: number): { own: number; metre: number; turned: number } {
    const { spot, stack, map } = this;
    spot.own = z;
    spot.metre = spot.turned = 1;
    if (!map || stack.at(map, x) === 0) return spot;
    const own = spot.own = stack.own(z), share = wallShare(stack, own);
    if (share <= 0) return spot;
    const by = 0.05, { z: up, y: high } = stack.put(own - by, this.seaAt(x, own - by), point), { z: down, y: low } = stack.put(own + by, this.seaAt(x, own + by), beside);
    if (!(down > up)) return spot;
    spot.metre = 1 + share * (Math.hypot(down - up, low - high) / (2 * by) - 1);
    spot.turned = (spot.metre * 2 * by) / (down - up);
    return spot;
  }

  /** The drawn board at (x, z) with its nose along (noseX, noseZ) (level). */
  at(x: number, z: number, noseX: number, noseZ: number): void {
    const { own, turned } = this.find(x, z), way = noseZ * turned, size = Math.hypot(noseX, way) || 1;
    this.board.set(x, own, noseX / size, way / size);
  }

  /** Slice `n` as `from` holds it, at the drawn place. */
  put(n: number, from: Float32Array): void {
    const o = n * GROOVE_STRIDE, { slices, ways } = this;
    for (let k = 0; k < GROOVE_STRIDE; k += 1) slices[o + k] = from[o + k];
    const { own, metre } = this.find(from[o], from[o + 1]);
    slices[o + 1] = own;
    const x = from[o + 2], z = from[o + 3] / metre, size = Math.hypot(x, z) || 1;
    ways[n * 4] = x / size;
    ways[n * 4 + 1] = z / size;
    ways[n * 4 + 2] = 1 / (metre * size);
    ways[n * 4 + 3] = metre;
  }

  /** How far it is along the wall from slice `a` to slice `b`, m. */
  far(a: number, b: number): number {
    const { slices, ways } = this, metre = (ways[a * 4 + 3] + ways[b * 4 + 3]) / 2;
    return Math.hypot(slices[a * GROOVE_STRIDE] - slices[b * GROOVE_STRIDE], metre * (slices[a * GROOVE_STRIDE + 1] - slices[b * GROOVE_STRIDE + 1]));
  }
}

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

/** The programs' own: the groove's slices on the sea's own places, and the board there. */
export const grooveOnWallUniforms = {
  grooveWallSlices: { value: Array.from({ length: GROOVE_SLICES * 3 }, () => new Vector4()) },
  grooveBoardOwn: { value: new Vector4(0, 0, 0, 1) },
};

/** The slices for the next picture. */
export function uploadGrooveOnWall(wall: Readonly<GrooveOnWall>, count: number): void {
  for (let k = 0; k < count * 3; k += 1) grooveOnWallUniforms.grooveWallSlices.value[k].fromArray(wall.slices, k * 4);
  grooveOnWallUniforms.grooveBoardOwn.value.copy(wall.board);
}

function put(program: string, line: string, instead: string): string {
  if (program.split(line).length !== 2) throw new Error(`The groove on the steep face needs this line once: ${line}`);
  return program.replace(line, () => instead);
}

/** `groovePars` with its ways measured along the wall: a way in z is `grooveMetre` times as long. `board`: the board's place and nose as they are asked there. */
export function withWallMeasure(pars: string, board: 'own' | 'drawn'): string {
  let p = put(pars, 'float grooveAt( vec2 xz, ivec2 near, out vec4 trim ) {', `/** The wall's metres in one along z, here. */
float grooveMetre = 1.0;
${board === 'own' ? 'uniform vec4 grooveBoardOwn;\n' : ''}float grooveAt( vec2 xz, ivec2 near, out vec4 trim ) {
  vec2 grooveWay = vec2( 1.0, grooveMetre );`);
  p = board === 'own' ? put(p, 'dot( xz - grooveBoardAt.xz, grooveNose ) / max( 0.1, length( grooveNose ) )', 'dot( ( xz - grooveBoardOwn.xy ) * grooveWay, grooveBoardOwn.zw )')
    : put(p, 'dot( xz - grooveBoardAt.xz, grooveNose ) / max( 0.1, length( grooveNose ) )', 'dot( ( xz - grooveBoardAt.xz ) * grooveWay, grooveNose * grooveWay ) / max( 0.1, length( grooveNose * grooveWay ) )');
  p = put(p, 'vec2 o = xz - older.xy;', 'vec2 o = ( xz - older.xy ) * grooveWay;');
  p = put(p, 'vec2 w = xz - newer.xy;', 'vec2 w = ( xz - newer.xy ) * grooveWay;');
  return put(p, 'vec2 d = xz - grooveSlices[ 3 * i ].xy;', 'vec2 d = ( xz - grooveSlices[ 3 * i ].xy ) * vec2( 1.0, grooveMetre );');
}

/**
 * The fine patch's points on the wall, once its own height is there (`groovePatchHeight`): where the map puts this water, the wall's normal, and what a metre
 * of the sea's own is there. Toward a strip's edges, and off it, all of it is the sea's own again.
 */
const wallPoint = /* glsl */ `
vec2 wallAt = waterXZ;
vec3 wallUp = vec3( 0.0, 1.0, 0.0 );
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
      steepLanesAt( waterXZ.x - 0.25, waterXZ.y, a, b, order );
      vec2 west = steepPoint( waterXZ.x - 0.25, waterXZ.y, steepPut( a, b, order, waterXZ.y ) );
      steepLanesAt( waterXZ.x + 0.25, waterXZ.y, a, b, order );
      vec2 east = steepPoint( waterXZ.x + 0.25, waterXZ.y, steepPut( a, b, order, waterXZ.y ) );
      vSteepNormal = normalize( cross( vec3( 0.0, low.y - high.y, low.x - high.x ), vec3( 0.5, east.y - west.y, east.x - west.x ) ) );
      vSteepWeight = by.y;
      wallUp = normalize( mix( wallUp, vSteepNormal, by.y ) );
      grooveMetre = mix( 1.0, length( low - high ) / ( 2.0 * by.x ), by.y );
    }
  }
}
vGrooveMetre = grooveMetre;
`;
/** After the cut's depth, which is square to the wall: where the point stands. */
const wallCut = /* glsl */ `
float wallCut = waterHeight - grooveBeside;
waterHeight = grooveBeside + wallUp.y * wallCut;
wallAt += wallUp.xz * wallCut;
`;
/** Once the point's own place is told (\`vWaterWorld\`): it is drawn on the wall, and its pixels take the strip's light. */
const wallMove = /* glsl */ `
if ( steepShown > 0.5 ) {
  vec2 by = wallAt - waterXZ;
  transformed.xz += vec2( by.x * groovePatchFrame.z - by.y * groovePatchFrame.w, by.x * groovePatchFrame.w + by.y * groovePatchFrame.z ) / ( 2.0 * groovePatchHalf );
  steepAt = vSteepAt = vec3( wallAt.x, transformed.y, wallAt.y );
  onSteep = true;
  vPatch = STRIP;
}
`;

/** The slices at the sea's own places, under a name of their own: the splash's pieces go by the drawn ones. */
const ownSlices = (program: string): string => program.split('grooveSlices').join('grooveWallSlices');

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
  v = put(v, 'vec2 grooveHullAt = grooveBottom( waterXZ );', 'vec2 grooveHullAt = grooveBottom( wallAt );');
  v = put(v, 'float grooveDeep = grooveWas - grooveHullAt.x + 0.01;', 'float grooveDeep = ( grooveWas - grooveHullAt.x + 0.01 ) * wallUp.y;');
  v = put(v, 'vec3 transformed = vec3( position );', `${wallCut}vec3 transformed = vec3( position );`);
  v = put(v, lines.moved, `${lines.moved}${wallMove.replace('STRIP', lines.flag.toFixed(1))}`);
  v = put(v, 'varying float vGrooveKept;', 'varying float vGrooveKept;\nvarying float vGrooveMetre;');
  shader.vertexShader = ownSlices(withWallMeasure(v, 'own'));
  let f = put(shader.fragmentShader, lines.hole, '');
  f = put(f, lines.other, '');
  f = put(f, 'varying float vGrooveKept;', 'varying float vGrooveKept;\nvarying float vGrooveMetre;');
  f = put(f, 'vec2 at = vWaterWorld.xz;', 'vec2 at = vWaterWorld.xz;\n  grooveMetre = vGrooveMetre;');
  f = put(f, 'max( grooveWide.x, grooveWide.y )', 'max( grooveWide.x, grooveWide.y * grooveMetre )');
  for (const at of ['at + vec2( 0.0, e )', 'at - vec2( 0.0, e )']) f = put(f, at, at.replace('e )', 'e / grooveMetre )'));
  shader.fragmentShader = ownSlices(withWallMeasure(f, 'own'));
}

/**
 * The splash's pieces in the groove (`foamBoard.ts`), which know the drawn places alone: the same measure from the drawn water's slope, as `GrooveTilt` turns
 * the cut, and how far the cut takes the water straight down there.
 */
export function withWallPieces(motion: string): string {
  const measure = `  grooveMetre = mix( 1.0, sqrt( 1.0 + slope.y * slope.y ), smoothstep( ${GROOVE_TILT.from.toFixed(2)}, ${GROOVE_TILT.to.toFixed(2)}, length( slope ) ) );\n`;
  let p = withWallMeasure(motion, 'drawn');
  for (const line of ['  vec4 water = foamWaterAt( place.xz, slope );\n', '    water = foamWaterAt( place.xz, slope );\n']) p = put(p, line, line + measure);
  return put(p, 'return grooveAt( xz, ivec2( 1, grooveCount ), trim );', 'return grooveMetre * grooveAt( xz, ivec2( 1, grooveCount ), trim );');
}
