/**
 * The Canyon's steep pocket in the picture (`?canyonPocket=on`, `src/wave/pocketMap.ts`): the GLSL twin of `PocketMap`.
 * The water's vertices are moved across shore by the map's shift, so they gather on the steep face, and each pixel's
 * normal is the sea's own slope carried through the map. The lanes arrive as two uniform arrays (no texture: the Canyon's
 * water has no unit to spare). Programs built without the pocket are byte for byte what they were.
 */
import type { ShaderMaterial } from 'three';
import {
  AHEAD, BACK, EDGE_DOWN, EDGE_UP, POCKET_HEAD, POCKET_LANES, POCKET_LANE_SPACING, POCKET_LANE_STRIDE, POCKET_SLOTS, POCKET_SLOT_FLOATS,
  SMOOTH_FADE, SMOOTH_FROM, SMOOTH_HALF,
} from '../../wave/pocketMap';

/** Whether this session's sea has the pocket: set when a session starts, read when its programs are built. */
export const pocketLook = { on: false };

export const pocketProgramKey = (): string => (pocketLook.on ? '-pocket' : '');

/** The lanes as the programs read them: every slot's head, then every lane (one vec4 each). */
export function createPocketUniforms(): { pocketHead: { value: Float32Array }; pocketLane: { value: Float32Array } } {
  return {
    pocketHead: { value: new Float32Array(POCKET_SLOTS * 4) },
    pocketLane: { value: new Float32Array(POCKET_SLOTS * POCKET_LANES * POCKET_LANE_STRIDE) },
  };
}

/** Copy a snapshot's lanes (`POCKET_FLOATS`, slot after slot) into the two uniform arrays; none clears them. */
export function uploadPocket(uniforms: { pocketHead: { value: Float32Array }; pocketLane: { value: Float32Array } }, lanes?: Float32Array): void {
  const head = uniforms.pocketHead.value, lane = uniforms.pocketLane.value;
  if (!lanes || lanes.length === 0) { head.fill(0); return; }
  for (let slot = 0; slot < POCKET_SLOTS; slot += 1) {
    const from = slot * POCKET_SLOT_FLOATS;
    for (let n = 0; n < POCKET_HEAD; n += 1) head[slot * 4 + n] = lanes[from + n];
    lane.set(lanes.subarray(from + POCKET_HEAD, from + POCKET_SLOT_FLOATS), slot * POCKET_LANES * POCKET_LANE_STRIDE);
  }
}

const f = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));

/** `PocketMap.shiftAt` in GLSL: `pocketShift( xz )` is (s, ∂s/∂x, ∂s/∂z, the smoothing's share) for the water whose own place is xz. */
export const pocketPars = /* glsl */ `
uniform vec4 pocketHead[ ${POCKET_SLOTS} ];
uniform vec4 pocketLane[ ${POCKET_SLOTS * POCKET_LANES} ];
float pocketSmooth( float t ) { t = clamp( t, 0.0, 1.0 ); return t * t * ( 3.0 - 2.0 * t ); }
float pocketSmoothSlope( float t ) { return t <= 0.0 || t >= 1.0 ? 0.0 : 6.0 * t * ( 1.0 - t ); }
float pocketRamp( float t ) { return t <= 0.0 ? 0.0 : ( t >= 1.0 ? t - 0.5 : t * t * t * ( 1.0 - 0.5 * t ) ); }
vec3 pocketLaneShift( float u, float k, float up, float down ) {
  float a = ( down - u ) / ${f(EDGE_DOWN)} + 0.5;
  float b = ( u + up ) / ${f(EDGE_UP)} + 0.5;
  float held = down - ${f(EDGE_DOWN)} * pocketRamp( a ) - up + ${f(EDGE_UP)} * pocketRamp( b ) - u;
  float window = pocketSmooth( a ) + pocketSmooth( b ) - 1.0;
  float behind = - up - u;
  float back = pocketSmooth( behind / ${f(BACK)} );
  float backSlope = - pocketSmoothSlope( behind / ${f(BACK)} ) / ${f(BACK)};
  float front = pocketSmooth( ( u - down ) / ${f(AHEAD)} );
  float frontSlope = pocketSmoothSlope( ( u - down ) / ${f(AHEAD)} ) / ${f(AHEAD)};
  float share = min( 1.0, k / ${f(SMOOTH_FROM)} ) * pocketSmooth( ( u + up + 1.0 + ${f(SMOOTH_FADE)} ) / ${f(SMOOTH_FADE)} ) * pocketSmooth( ( down + 2.0 + ${f(SMOOTH_FADE)} - u ) / ${f(SMOOTH_FADE)} );
  return vec3( - k * ( held + up * back - down * front ), - k * ( window + up * backSlope - down * frontSlope ), share );
}
vec4 pocketShift( vec2 xz ) {
  vec4 total = vec4( 0.0 );
  for ( int slot = 0; slot < ${POCKET_SLOTS}; slot ++ ) {
    vec4 head = pocketHead[ slot ];
    if ( head.y < 0.5 || xz.y < head.z || xz.y > head.w ) continue;
    float g = ( xz.x - head.x ) / ${f(POCKET_LANE_SPACING)};
    if ( g <= -2.0 || g >= head.y + 1.0 ) continue;
    float i = floor( g );
    float t = g - i;
    float t2 = t * t;
    float t3 = t2 * t;
    vec4 w = vec4( 1.0 - 3.0 * t + 3.0 * t2 - t3, 4.0 - 6.0 * t2 + 3.0 * t3, 1.0 + 3.0 * t + 3.0 * t2 - 3.0 * t3, t3 ) / 6.0;
    vec4 dw = vec4( -1.0 + 2.0 * t - t2, -4.0 * t + 3.0 * t2, 1.0 + 2.0 * t - 3.0 * t2, t2 ) / ${f(2 * POCKET_LANE_SPACING)};
    for ( int n = 0; n < 4; n ++ ) {
      float lane = i - 1.0 + float( n );
      if ( lane < 0.0 || lane > head.y - 0.5 ) continue;
      vec4 p = pocketLane[ slot * ${POCKET_LANES} + int( lane ) ];
      if ( p.y <= 0.0 ) continue;
      vec3 s = pocketLaneShift( xz.y - p.x, p.y, p.z, p.w );
      total += vec4( w[ n ] * s.x, dw[ n ] * s.x, w[ n ] * s.y, w[ n ] * s.z );
    }
  }
  total.w = min( 1.0, total.w );
  return total;
}
/** The sea's own slope (∂η/∂x, ∂η/∂z) carried through the map p (a pocketShift): as it is where that water is drawn. */
vec2 pocketSlope( vec4 p, vec2 slope ) {
  float across = slope.y / ( 1.0 + p.z );
  return vec2( slope.x - across * p.y, across );
}
`;

/** GLSL: `sample` (a cubic's height and slopes at `xz`, read by `cubic`) smoothed by the map `p`'s share, as `PhysicalSurfWater` smooths it. */
const smoothed = (sample: string, cubic: string, xz: string, p: string): string =>
  `if ( ${p}.w > 0.0 ) ${sample} = mix( ${sample}, 0.5 * ( ${cubic}( ${xz} - vec2( 0.0, ${f(SMOOTH_HALF)} ) ) + ${cubic}( ${xz} + vec2( 0.0, ${f(SMOOTH_HALF)} ) ) ), ${p}.w );`;

const SKIRT_LINE = 'vWaterSkirt = skirt;';
const CLASSIC_WORLD_LINE = 'vWaterWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;';
const SLOPE_LINE = 'waterSurfaceSlope = waterSurfaceSample.yz;';
const HEIGHT_LINE = 'float waterHeight = waterCubicSample.x;';

/**
 * The water's own programs with the pocket. `vWaterWorld` stays the water's own place, so its foam, its flow, its band
 * and its height are read where they belong; the vertex itself moves across shore by `vPocketShift`.
 */
export function withPocketWater(shader: { vertexShader: string; fragmentShader: string }): void {
  const vertexLine = shader.vertexShader.includes(SKIRT_LINE) ? SKIRT_LINE : CLASSIC_WORLD_LINE;
  if (!shader.vertexShader.includes(vertexLine)) throw new Error('The water needs its vertex line for the pocket');
  const rich = shader.vertexShader.includes(HEIGHT_LINE);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${pocketPars}\nvarying float vPocketShift;`)
    .replace(vertexLine, `${vertexLine}\nvPocketShift = ${rich ? 'pocketAt.x' : 'pocketShift( vWaterWorld.xz ).x'};\ntransformed.z += vPocketShift;`);
  // Rich: the height the vertex is lifted to is the smoothed one, as the board's is.
  if (rich) {
    shader.vertexShader = shader.vertexShader.replace(HEIGHT_LINE,
      `vec4 pocketAt = pocketShift( waterXZ );\n${smoothed('waterCubicSample', 'waterCarvedCubic', 'waterXZ', 'pocketAt')}\n${HEIGHT_LINE}`);
  }
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${pocketPars}\nvarying float vPocketShift;`)
    .split(SLOPE_LINE).join(`vec4 pocketAt = pocketShift( vWaterWorld.xz );\n  ${smoothed('waterSurfaceSample', 'waterCarvedCubic', 'vWaterWorld.xz', 'pocketAt')}\n  waterSurfaceSample.yz = pocketSlope( pocketAt, waterSurfaceSample.yz );\n  ${SLOPE_LINE}`);
}

/** A mesh placed on the water (the curl): its vertex moved with the water whose place is `xz`. */
export function pocketVertexShift(xz: string): string {
  return `transformed.z += pocketShift( ${xz} ).x;`;
}

/** `added` put in after `line` of a program; none to be found is a fault here, not a mesh left undrawn in the browser. */
export function afterLine(program: string, line: string, added: string): string {
  if (!program.includes(line)) throw new Error(`The steep pocket needs this line of the program: ${line}`);
  return program.replace(line, () => `${line}\n${added}`);
}

/**
 * Sprites that ride on the water with a program wholly their own (the foam's clumps, the lip's mist): after `line`, which
 * places one at `point`, it is moved across shore with the water whose place is `xz`.
 */
export function movePocketSprites(material: ShaderMaterial, name: string, { line, point, xz }: { line: string; point: string; xz: string }): void {
  material.onBeforeCompile = (shader) => {
    if (!pocketLook.on) return;
    shader.vertexShader = afterLine(shader.vertexShader, line, `  ${point}.z += pocketShift( ${xz} ).x;`).replace('void main() {', () => `${pocketPars}\nvoid main() {`);
  };
  material.customProgramCacheKey = () => `breakline-${name}${pocketProgramKey()}`;
}
