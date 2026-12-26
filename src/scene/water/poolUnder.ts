import { POOL_LEVEL } from './poolLight';
import { WATER_MOOD } from './waterMood';

/**
 * What the eye sees of the surfer and the board through the wall of the Wave Pool's Peeling tube, with the big-wave light there
 * (`?poolSea=light|new`): the Canyon's two cures, on the pool's own wave.
 *
 * - **Where it is seen** (`withPoolLayer`): the Canyon's steep face has it as `withSteepLayer` in `steepGlsl.ts` (branch claude/canyon-steep-next,
 *   b42ac491e). `poolLeaves` and `poolLift` are its `steepLeaves` and `steepLift`; their twin for the tests, `bendBehindFace` in `seeThrough.ts`, is
 *   the same text on both branches. Only what they ask for the drawn water is the pool's: the machine's cross-section (`PoolLanes`).
 * - **How it is lit** (`withPoolLimbs`): the Canyon's `limbsAlone` in `steepLimbs.ts` (branch claude/steep-limbs, 26fb2966e, `?limbLight=once`),
 *   line for line and with its names. Once both are in one build, `withSteepLimbs( fragment, true )` takes its place.
 */
const f = (value: number) => value.toFixed(6);

function once(program: string, line: string, put: string): string {
  if (program.split(line).length !== 2) throw new Error(`The parts under the pool's water need this line of the program once: ${line}`);
  return program.replace(line, () => put);
}

/** How the layer looks for the place where a line of sight leaves the wall (`FACE_SEARCH`, `seeThrough.ts`), and the least cosine its lift takes. */
export interface FaceSearch { leastCosine: number; by: number; grows: number; steps: number; closer: number }

const LAYER_LINE = 'vec3 surface = waterCubic( world.xz );';
const LAYER_LIFTED = 'vLayerPath = depth / seeRefractedCosine( c );\n  }';
/** The drawn water's nodes, m (`poolPatch.ts`): its slopes are differences over one of them to either side. */
const NODE = 0.125;

/**
 * The layer of the surfer's and the board's parts under the water: the water they are under is the wave the pool draws and they ride. By the sea's
 * metre-wide map, up to 20 cm lower at the crest and rounded off at the wall, a tail in the wall was bent out of its shape. And its place in the
 * picture comes from the face the eye looks through, not from the water straight above it (`withSteepLayer`).
 */
export function withPoolLayer(vertex: string, { leastCosine, by, grows, steps, closer }: FaceSearch): string {
  const least = leastCosine.toFixed(3);
  const own = once(once(vertex, 'void main() {', `${POOL_LEVEL}
/** The height of the water that is drawn at xz: the machine's cross-section, else the map's. */
float poolHigh( vec2 xz ) {
  vec4 a, b;
  return poolLane( xz, a, b ) ? poolLevel( xz.y - a.x, a, b ) : waterCubic( xz ).x;
}
/** \`waterCubic\` of the drawn water: its height and slopes. */
vec3 poolCubic( vec2 xz ) {
  const vec2 o = vec2( ${NODE.toFixed(3)}, 0.0 );
  return vec3( poolHigh( xz ), vec2( poolHigh( xz + o.xy ) - poolHigh( xz - o.xy ), poolHigh( xz + o.yx ) - poolHigh( xz - o.yx ) ) / ${(2 * NODE).toFixed(3)} );
}
/** How far from a point under the water the straight line to the eye leaves it: steps outward that grow from \`by\`, then closer between the last two. 0 where it does not. */
float poolLeaves( vec3 from, vec3 ray, float by ) {
  float under = poolHigh( from.xz ) - from.y, over = 1.0, near = 0.0, to = 0.0;
  if ( under <= 0.0 ) return 0.0;
  for ( int i = 0; i < ${steps}; i ++ ) {
    to = near + by;
    over = poolHigh( from.xz + ray.xz * to ) - from.y - ray.y * to;
    if ( over <= 0.0 ) break;
    near = to;
    under = over;
    by *= ${f(grows)};
  }
  if ( over > 0.0 ) return 0.0;
  for ( int i = 0; i < ${closer}; i ++ ) {
    float middle = mix( near, to, clamp( under / ( under - over ), 0.1, 0.9 ) ), left = poolHigh( from.xz + ray.xz * middle ) - from.y - ray.y * middle;
    if ( left > 0.0 ) { near = middle; under = left; over *= 0.5; } else { to = middle; over = left; under *= 0.5; }
  }
  return mix( near, to, under / max( 1e-6, under - over ) );
}
/** The layer's lift, square to the face at \`at\`; w: the way in the water. */
vec4 poolLift( vec3 point, vec3 at ) {
  vec3 surface = poolCubic( at.xz ), up = normalize( vec3( -surface.y, 1.0, -surface.z ) );
  float depth = max( 0.0, dot( at - point, up ) ), c = clamp( dot( up, normalize( cameraPosition - point ) ), ${least}, 1.0 );
  vec3 bent = point + up * ( depth - seeApparent( depth, c ) );
  c = clamp( dot( up, normalize( cameraPosition - bent ) ), ${least}, 1.0 );
  return vec4( point + up * ( depth - seeApparent( depth, c ) ), depth / seeRefractedCosine( c ) );
}
void main() {`), LAYER_LINE, `vec3 poolUnder = world.xyz;\n  ${LAYER_LINE.replace('waterCubic', 'poolCubic')}`);
  return once(own, LAYER_LIFTED, `${LAYER_LIFTED}
  if ( depth > 0.0 ) {
    vec3 ray = normalize( cameraPosition - poolUnder );
    float far = poolLeaves( poolUnder, ray, ${f(by)} );
    if ( far > 0.0 ) {
      vec4 seen = poolLift( poolUnder, poolUnder + ray * far );
      ray = normalize( cameraPosition - seen.xyz );
      far = poolLeaves( seen.xyz, ray, max( ${f(by)}, 1.05 * ( far - distance( seen.xyz, poolUnder ) ) ) );
      if ( far > 0.0 ) seen = poolLift( poolUnder, seen.xyz + ray * far );
      world.xyz = seen.xyz;
      vLayerPath = seen.w;
    }
  }`);
}

const PARS = 'vec3 moodSun = vec3( -1.0 );';
const SEEN = 'waterSeeThroughProbe = vec4( seen, cover );';
const FOAM_SUN = /\n {2}moodFoamSun = [^;]*;/;
const SUN = 'reflectedLight.directDiffuse += moodDirect * directLight.color *';
const SKY = 'iblIrradiance *= mix( moodSky, vec3( 1.0 ), waterGlitterCover );';
// The limb's own light, a share of what falls on level water, as the layer brings it; and its share of the colour once the plume and the foam lie over it.
const LIMB = 'steepLimb = cover * through * waterSeeThroughKnobs.x * colour;';
const UNDER_ALL = 'steepLimb = faceDirection > 0.0 ? clamp( steepLimb * ( 1.0 - waterPlume ) * ( 1.0 - waterGlitterCover ) / max( diffuseColor.rgb, vec3( 1e-4 ) ), 0.0, 1.0 ) : vec3( 0.0 );';
const LIT = 'steepLimb.x + steepLimb.y + steepLimb.z > 0.0';
const LEVEL_SUN = 'moodDirect = mix( moodDirect, vec3( waterSunDirection.y ), steepLimb );';
const levelSky = () => `iblIrradiance = mix( iblIrradiance, ${f(WATER_MOOD.riderSky)} * getIBLIrradiance( normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ), steepLimb );`;

/**
 * A leg or the deck seen through the water comes with its light worked out already, as a share of what falls on level water. The program lit it again as if
 * it were water, with the light inside the wave: a green tail. Here its share of the colour has level water's sun and sky. A program without the layer, or
 * one that does this already, stays as it is.
 */
export function withPoolLimbs(fragment: string): string {
  if (!fragment.includes(SEEN) || fragment.includes(LIMB)) return fragment;
  const foamSun = FOAM_SUN.exec(fragment)?.[0];
  if (!foamSun) throw new Error('The light on what is seen through the pool\'s water needs the foam\'s sun');
  let out = once(fragment, PARS, `${PARS}\nvec3 steepLimb = vec3( 0.0 );`);
  out = once(out, SEEN, `${SEEN}\n  ${LIMB}`);
  out = once(out, foamSun, `${foamSun}\n  ${UNDER_ALL}`);
  out = once(out, SUN, `if ( ${LIT} ) ${LEVEL_SUN}\n  ${SUN}`);
  return once(out, SKY, `${SKY}\n  if ( ${LIT} ) ${levelSky()}`);
}
