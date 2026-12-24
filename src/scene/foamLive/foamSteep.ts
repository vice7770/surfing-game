import { STEEP_AHEAD, STEEP_BACK, STEEP_SLOTS, SteepMap, emptyLane, smooth, steepHeight, steepOwn, steepPlace, type SteepPoint } from '../../wave/steepMap';
import { steepPars } from '../water/steepGlsl';

/**
 * The live foam on the Canyon's steep face (`?canyonFace=steep`). The wall stands in the picture alone, the sea's grid knows nothing of it: a piece that
 * asked the grid lay a metre behind the wall or under its foot. With this the pieces ask for the water as it is drawn. The map moves the water across shore
 * by how far ahead of its crest it is, and never one point past another, so the water that stands at a place is found by halving; its height,
 * its slope and its speed are then the drawn wall's.
 */

/** Halvings of the 27 m or so the map moves, down to 3 cm; from there a straight line between the two ends. */
export const HALVINGS = 10;
/** The water never runs slower along the wall than this share of the wave's pace (`STEEP_CONTACT.least`). */
const LEAST = 0.1;

const ASKS = 'vec4 foamWaterAt( vec2 xz, out vec2 slope ) {';
const ENDS = '  slope /= waterGrid.z;\n  return w;\n}\n';
const n = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));

const steepWater = /* glsl */ `
float foamSteepHigh( vec4 a, vec4 b, vec3 at, float sea ) { return sea + at.z * ( b.x + ( a.w - b.x ) * at.y - sea ); }
vec4 foamWaterAt( vec2 xz, out vec2 slope ) {
  if ( steepShown > 0.5 ) for ( int slot = 0; slot < ${STEEP_SLOTS}; slot ++ ) {
    vec4 head = steepHead[ 2 * slot ];
    if ( head.y < 0.5 || xz.y < head.z || xz.y > head.w ) continue;
    vec4 a, b;
    if ( ! steepLaneAt( slot, xz.x, a, b ) || b.z <= 0.0 ) continue;
    float out_ = xz.y - a.x, near = - ${n(STEEP_BACK)}, far = a.y + ${n(STEEP_AHEAD)};
    if ( out_ <= near || out_ >= far ) continue;
    // The water that stands here: how far ahead of its own crest it is.
    float nearAt = near, farAt = far;
    for ( int i = 0; i < ${HALVINGS}; i ++ ) {
      float half_ = 0.5 * ( near + far ), at = steepPlace( a, b, half_ ).x;
      if ( at < out_ ) { near = half_; nearAt = at; } else { far = half_; farAt = at; }
    }
    float u = mix( near, far, clamp( ( out_ - nearAt ) / max( 1e-4, farAt - nearAt ), 0.0, 1.0 ) );
    vec2 lean;
    vec4 w = foamSeaAt( vec2( xz.x, a.x + u ), lean );
    // The drawn surface: up and down the section, and along the shore at the same u, as the strip's own normals.
    float du = u > 0.0 && u < a.y ? min( 0.04, 0.5 * u + 0.002 ) : 0.2;
    vec3 at = steepPlace( a, b, u ), up = steepPlace( a, b, u - du ), down = steepPlace( a, b, u + du );
    float high = foamSteepHigh( a, b, at, w.x );
    slope.y = ( foamSteepHigh( a, b, down, w.x + lean.y * du ) - foamSteepHigh( a, b, up, w.x - lean.y * du ) ) / max( 0.002, down.x - up.x );
    slope.x = lean.x;
    vec4 a1, b1;
    if ( steepLaneAt( slot, xz.x + 0.25, a1, b1 ) ) {
      vec3 east = steepPlace( a1, b1, u );
      slope.x = ( foamSteepHigh( a1, b1, east, w.x + 0.25 * lean.x + ( a1.x - a.x ) * lean.y ) - high - slope.y * ( a1.x + east.x - a.x - at.x ) ) * 4.0;
    }
    // Seen from the wave its water keeps its speed along the surface, less what the height takes: slower the higher it is lifted.
    float pace = b.w, by = pace - w.w;
    if ( by > 0.0 ) {
      float left = by * by * ( 1.0 + lean.y * lean.y ) - 19.62 * ( high - w.x );
      w.w = pace - sqrt( max( left, ${n(LEAST ** 2)} * pace * pace ) / ( 1.0 + slope.y * slope.y ) );
    }
    // How fast the surface rises at this place: the drawn wall comes on with the wave.
    w.y += pace * ( lean.y - slope.y );
    w.x = high;
    return w;
  }
  return foamSeaAt( xz, slope );
}
`;

/**
 * How a piece lies on the wall. On the sea's own faces (under some 45 degrees) nothing of this acts; the wall comes on at the wave's pace with 70 degrees, and
 * there a piece that only goes along at half of it, level, was a decimetre inside the wall after a tenth of a second: 54 of 100 pieces of a young front were.
 */
const CONTACT: readonly (readonly [line: string, wall: string])[] = [
  // How deep it is in: square to the face, not straight up.
  ['  float sunk = clamp( ( radius - over ) / ( 2.0 * radius ), 0.0, 1.0 );\n', `  float onWall = smoothstep( 1.0, 1.8, length( slope ) );
  float sunk = clamp( ( radius - over * mix( 1.0, up.y, onWall ) ) / ( 2.0 * radius ), 0.0, 1.0 );\n`],
  // The front holds its foam on the wall: the water that runs up through it takes less of it along.
  ['  float grip = min( 60.0, 2.0 * drag * sunk / ( waterTime * radius / 0.05 ) );\n', `  float grip = min( 60.0, 2.0 * drag * sunk / ( waterTime * radius / 0.05 ) ) * ( 1.0 - 0.8 * onWall * drives );\n`],
  // What goes along with its neighbours goes along the wall, never into it.
  ['  rates += close;\n', `  mean -= up * onWall * min( 0.0, dot( mean - vec3( 0.0, water.y, 0.0 ), up ) );\n  rates += close;\n`],
  // The water runs up the wall, and what it takes along would shoot off the top: 2 m over the crest it stood. A front's foam climbs no faster than this, m/s.
  ['  float into = dot( v - vec3( 0.0, water.y, 0.0 ), up );\n', '  if ( kind < 2.5 ) v.y = min( v.y, mix( 25.0, 1.0, onWall ) );\n  float into = dot( v - vec3( 0.0, water.y, 0.0 ), up );\n'],
  ['v -= up * into * min( 1.0, 2.0 * sunk ) * ( 1.0 - exp( - step_ * 25.0 ) );\n', 'v -= up * into * min( 1.0, 2.0 * sunk ) * mix( 1.0 - exp( - step_ * 25.0 ), 1.0, onWall );\n'],
  // What is inside comes out, at 6 m/s at most.
  ['  nextPlace = vec4( place.xyz + step_ * v, age );\n', '  nextPlace = vec4( place.xyz + step_ * v + up * onWall * clamp( - over * up.y - 0.3 * radius, 0.0, 6.0 * step_ ), age );\n'],
];

/** One of the foam's programs with the drawn wall in what it asks of the water; a program that asks nothing of it stays as it is. */
export function withSteepFoam(program: string): string {
  if (!program.includes(ASKS)) return program;
  if (program.split(ASKS).length !== 2 || program.split(ENDS).length !== 2) throw new Error('The steep face needs the foam\'s look at the water once');
  let drawn = program.replace(ASKS, () => `${steepPars}\n${ASKS.replace('foamWaterAt', 'foamSeaAt')}`).replace(ENDS, () => ENDS + steepWater);
  // The program that moves the pieces, and no other.
  if (program.includes(CONTACT[0][0])) for (const [line, wall] of CONTACT) {
    if (drawn.split(line).length !== 2) throw new Error(`The steep face needs this line of the foam's motion once: ${line.trim()}`);
    drawn = drawn.replace(line, () => wall);
  }
  return drawn;
}

/** A lip on the wall lands this far ahead of its crest, in heights (0.7 m at 2 m), and after so much of the root of the height, s (STEEP.md: a thin lip on a very steep face). */
export const STEEP_LIP = { ahead: 0.35, falls: 0.36 } as const;
/** The drawn wall for the page's side of the foam: `lanes` are the snapshot's, read again for each. */
export class SteepWall {
  private map?: SteepMap;
  readonly lane = emptyLane();
  private readonly point: SteepPoint = { z: 0, q: 0, w: 0 };

  read(lanes?: Float32Array): this {
    const map = lanes && lanes.length > 0 ? new SteepMap(lanes) : undefined;
    this.map = map?.live ? map : undefined;
    return this;
  }

  /** The water drawn at (x, z): how far ahead of its own crest it is, m, its lane in `lane`; NaN where no wall stands. */
  own(x: number, z: number): number {
    const { map, lane } = this;
    if (map) for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!map.laneAt(slot, x, lane) || !(lane.g > 0)) continue;
      const u = steepOwn(lane, z);
      if (u === u) return u;
    }
    return Number.NaN;
  }

  /** The drawn height at (x, z), over the sea's own. */
  height(x: number, z: number, sea: (x: number, z: number) => number): number {
    const u = this.own(x, z);
    return u === u ? steepHeight(this.lane, steepPlace(this.lane, u, this.point), sea(x, this.lane.zc + u)) : sea(x, z);
  }

  /** How far the map takes a crest at (x, z) in the sea, or what hangs before it, toward the beach, m; its lane in `lane` (`steepCrestMove`'s twin). */
  crestMove(x: number, z: number): number {
    const { map, lane } = this;
    if (map) for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!map.laneAt(slot, x, lane) || !(lane.g > 0) || z < lane.zc - STEEP_BACK || z > lane.zc + lane.L) continue;
      return lane.d * smooth(1 + Math.min(0, z - lane.zc) / STEEP_BACK);
    }
    return 0;
  }

  /**
   * The wall's water holds bubbles only once its lip has landed: `landed`, 0 to 1 for each line of nodes across the shore. The sea's own rule
   * says the same of its own lip (`SpillingCurl.airShare`), but under the wall that lip comes and goes, and whenever it was gone for some
   * pictures the bubbles of the wave before shone through the face ahead of the white. `air` is told in two numbers a node, its air and how deep it goes: the depth comes down.
   */
  clearGlow(air: Float32Array, grid: { nx: number; nz: number; xMin: number; zMin: number; spacing: number }, landed: Float32Array): void {
    const { map, lane } = this, { nx, nz, xMin, zMin, spacing } = grid;
    if (map) for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!(map.count(slot) > 0)) continue;
      const last = Math.min(nx - 1, Math.floor((map.to(slot) - xMin) / spacing));
      for (let i = Math.max(0, Math.ceil((map.from(slot) - xMin) / spacing)); i <= last; i += 1) {
        if (!(landed[i] < 1) || !map.laneAt(slot, xMin + i * spacing, lane) || !(lane.g > 0)) continue;
        const to = Math.min(nz - 1, Math.floor((lane.zc + lane.L + STEEP_AHEAD - zMin) / spacing));
        for (let j = Math.max(0, Math.ceil((lane.zc - STEEP_BACK - zMin) / spacing)); j <= to; j += 1) {
          const u = zMin + j * spacing - lane.zc;
          const here = u < 0 ? smooth(1 + u / STEEP_BACK) : 1 - smooth((u - lane.L) / STEEP_AHEAD);
          air[2 * (j * nx + i) + 1] *= 1 - lane.g * here * (1 - landed[i]);
        }
      }
    }
  }

  /** Down the drawn face from `u` for `along` metres of it and `deepest` of height at most: how much of the water's own metres that is. */
  down(u: number, along: number, deepest: number): number {
    const { lane, point } = this, H = lane.top - lane.low, step = 0.05;
    steepPlace(lane, u, point);
    let [z, y, way, at] = [point.z, H * point.q * point.w, 0, u];
    const top = y;
    while (way < along && top - y < deepest && at < lane.L + STEEP_AHEAD) {
      at += step;
      steepPlace(lane, at, point);
      const next = H * point.q * point.w;
      way += Math.hypot(point.z - z, next - y);
      z = point.z;
      y = next;
    }
    return at - u;
  }
}
