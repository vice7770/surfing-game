import { STEEP_AHEAD, STEEP_BACK, STEEP_SLOTS, SteepMap, SteepStack, emptyLane, smooth, type SteepLane, type SteepSpot } from '../../wave/steepMap';
import { emptyNote, noteAt } from '../../wave/tube/tubeLip';
import { steepOwnPars, steepPars } from '../water/steepGlsl';

/**
 * The live foam on the Canyon's steep face (`?canyonFace=steep`). The wall stands in the picture alone, the sea's grid knows nothing of it: a piece that
 * asked the grid lay a metre behind the wall or under its foot. With this the pieces ask for the water as it is drawn. The map moves the water across shore
 * by how far ahead of its crest it is, and never one point past another, so the water that stands at a place is found by halving; its height,
 * its slope and its speed are then the drawn wall's.
 */

/** The water never runs slower along the wall than this share of the wave's pace (`STEEP_CONTACT.least`). */
const LEAST = 0.1;

const ASKS = 'vec4 foamWaterAt( vec2 xz, out vec2 slope ) {';
const ENDS = '  slope /= waterGrid.z;\n  return w;\n}\n';
const n = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));

const steepWater = /* glsl */ `
vec4 foamWaterAt( vec2 xz, out vec2 slope ) {
  if ( steepShown > 0.5 ) {
    vec4 a[ ${STEEP_SLOTS} ], b[ ${STEEP_SLOTS} ];
    ivec3 order;
    steepLanesAt( xz.x, xz.y, a, b, order );
    // The water that stands here; and of the waves that move it the one whose face it is nearest: its slot, and how far to look up and down for the slope.
    float z = steepOwnAt( a, b, order, xz.y ), most = 0.0, du = 0.2;
    float stands = z;
    int wave = -1;
    for ( int k = 0; k < ${STEEP_SLOTS}; k ++ ) {
      vec4 one = a[ order[ k ] ], two = b[ order[ k ] ];
      float u = stands - one.x, near = steepNear( one, two, u );
      if ( ! steepReaches( one, two, u ) ) continue;
      if ( near > most ) { most = near; wave = order[ k ]; }
      if ( u > 0.0 && u < one.y ) du = min( du, min( 0.04, 0.5 * u + 0.002 ) );
      stands = one.x + steepPlace( one, two, u ).x;
    }
    if ( wave < 0 ) return foamSeaAt( xz, slope );
    vec2 lean;
    vec4 w = foamSeaAt( vec2( xz.x, z ), lean );
    // The drawn surface: up and down the section, and along the shore with the wave's crest, as the strip's own normals.
    vec3 at = steepPut( a, b, order, z ), up = steepPut( a, b, order, z - du ), down = steepPut( a, b, order, z + du );
    float high = at.y * w.x + at.z;
    slope.y = ( down.y * ( w.x + lean.y * du ) + down.z - up.y * ( w.x - lean.y * du ) - up.z ) / max( 0.002, down.x - up.x );
    slope.x = lean.x;
    vec4 a1[ ${STEEP_SLOTS} ], b1[ ${STEEP_SLOTS} ];
    ivec3 order1;
    steepLanesAt( xz.x + 0.25, xz.y, a1, b1, order1 );
    if ( a1[ wave ].y > 0.0 ) {
      float on = a1[ wave ].x - a[ wave ].x;
      vec3 east = steepPut( a1, b1, order1, z + on );
      slope.x = ( east.y * ( w.x + 0.25 * lean.x + on * lean.y ) + east.z - high - slope.y * ( east.x - at.x ) ) * 4.0;
    }
    // Seen from the wave its water keeps its speed along the surface, less what the height takes: slower the higher it is lifted.
    float pace = b[ wave ].w, by = pace - w.w;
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
  let drawn = program.replace(ASKS, () => `${steepPars}${steepOwnPars}\n${ASKS.replace('foamWaterAt', 'foamSeaAt')}`).replace(ENDS, () => ENDS + steepWater);
  // The program that moves the pieces, and no other.
  if (program.includes(CONTACT[0][0])) for (const [line, wall] of CONTACT) {
    if (drawn.split(line).length !== 2) throw new Error(`The steep face needs this line of the foam's motion once: ${line.trim()}`);
    drawn = drawn.replace(line, () => wall);
  }
  return drawn;
}

/** A lip on the wall lands this far ahead of its crest, in heights (0.7 m at 2 m), and after so much of the root of the height, s (STEEP.md: a thin lip on a very steep face). */
export const STEEP_LIP = { ahead: 0.35, falls: 0.36 } as const;
/** Under a lip that has not landed the water holds no more white than this, and what the sea has there comes back over so many s from its landing. */
const UNDER_LIP = { most: 0.2, comes: 0.4 } as const;
/** The drawn wall for the page's side of the foam: `lanes` are the snapshot's, read again for each. */
export class SteepWall {
  private map?: SteepMap;
  private lips?: Float32Array;
  private readonly stack = new SteepStack();
  private readonly spot: SteepSpot = { z: 0, y: 0 };
  /** Of the waves at the place asked about last the one whose face is nearest, and how far ahead of its crest that water is, m. */
  lane: SteepLane = emptyLane();
  ahead = 0;

  read(lanes?: Float32Array, lips?: Float32Array): this {
    this.lips = lips;
    const map = lanes && lanes.length > 0 ? new SteepMap(lanes) : undefined;
    this.map = map?.live ? map : undefined;
    return this;
  }

  /** The water drawn at (x, z): its place in the sea, z, with its wave in `lane` and `ahead`; NaN where no wall stands. */
  own(x: number, z: number): number {
    const { map, stack } = this;
    if (!map || stack.at(map, x) === 0) return Number.NaN;
    z = stack.own(z);
    const wave = stack.nearest(z);
    if (wave < 0) return Number.NaN;
    this.lane = stack.lanes[wave];
    this.ahead = stack.ahead;
    return z;
  }

  /** The drawn height at (x, z), over the sea's own. */
  height(x: number, z: number, sea: (x: number, z: number) => number): number {
    const own = this.own(x, z);
    return own === own ? this.stack.put(own, sea(x, own), this.spot).y : sea(x, z);
  }

  /** How far the map takes a crest at (x, z) in the sea, or what hangs before it, toward the beach, m (`steepCrestMove`'s twin); its wave in `lane`. */
  crestMove(x: number, z: number): number {
    const { map, stack } = this;
    if (!map || stack.at(map, x) === 0) return 0;
    const wave = stack.nearest(z);
    if (wave < 0) return 0;
    this.lane = stack.lanes[wave];
    this.ahead = stack.ahead;
    return stack.crestMove(z);
  }

  /**
   * The wall's water holds bubbles only once its lip has landed: `landed`, 0 to 1 for each line of nodes across the shore. The sea's own rule
   * says the same of its own lip (`SpillingCurl.airShare`), but under the wall that lip comes and goes, and whenever it was gone for some
   * pictures the bubbles of the wave before shone through the face ahead of the white. `air` is told in two numbers a node, its air and how deep it goes: the depth comes down.
   */
  clearGlow(air: Float32Array, grid: { nx: number; nz: number; xMin: number; zMin: number; spacing: number }, landed: Float32Array): void {
    const { map } = this, lane = emptyLane(), { nx, nz, xMin, zMin, spacing } = grid;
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

  /**
   * Where the wall throws a lip (`tubeLip.ts`) the water under it is clean until it has landed. The sea's own white begins at the crest as the white's end passes: in `surface`,
   * height and foam for each node, it stays under `UNDER_LIP.most` until then.
   */
  clearWhite(surface: Float32Array, grid: { nx: number; nz: number; xMin: number; zMin: number; spacing: number }): void {
    const { map, lips } = this, lane = emptyLane(), note = emptyNote(), { nx, nz, xMin, zMin, spacing } = grid;
    if (map && lips) for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      if (!(map.count(slot) > 0)) continue;
      const last = Math.min(nx - 1, Math.floor((map.to(slot) - xMin) / spacing));
      for (let i = Math.max(0, Math.ceil((map.from(slot) - xMin) / spacing)); i <= last; i += 1) {
        const x = xMin + i * spacing;
        if (!noteAt(lips, map, slot, x, note) || !(note.age > 0) || !map.laneAt(slot, x, lane) || !(lane.g > 0)) continue;
        const clean = note.throws * smooth(note.age / 0.15) * (1 - smooth((note.age - note.falls) / UNDER_LIP.comes));
        if (!(clean > 0)) continue;
        const to = Math.min(nz - 1, Math.floor((lane.zc + lane.L + STEEP_AHEAD - zMin) / spacing));
        for (let j = Math.max(0, Math.ceil((lane.zc - STEEP_BACK - zMin) / spacing)); j <= to; j += 1) {
          const u = zMin + j * spacing - lane.zc, n = 2 * (j * nx + i) + 1;
          surface[n] = Math.min(surface[n], 1 - clean * (u < 0 ? smooth(1 + u / STEEP_BACK) : 1 - smooth((u - lane.L) / STEEP_AHEAD)) * (1 - UNDER_LIP.most));
        }
      }
    }
  }

  /** Down the drawn face from the water that `own` found, for `along` metres of it and `deepest` of height at most: how much of the water's own metres that is. */
  down(own: number, along: number, deepest: number): number {
    const { stack, spot, lane } = this, step = 0.05, end = lane.zc + lane.L + STEEP_AHEAD;
    // Over the flat water ahead, as if the sea lay at the foot's level everywhere.
    stack.put(own, lane.low, spot);
    let { z, y } = spot, way = 0, at = own;
    const top = y;
    while (way < along && top - y < deepest && at < end) {
      at += step;
      stack.put(at, lane.low, spot);
      way += Math.hypot(spot.z - z, spot.y - y);
      z = spot.z;
      y = spot.y;
    }
    return at - own;
  }
}
