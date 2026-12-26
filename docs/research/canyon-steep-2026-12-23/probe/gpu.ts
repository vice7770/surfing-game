/**
 * The waves' joined shape as the graphics card works it out (`steepGlsl.ts`, `foamSteep.ts`) beside the one in TypeScript (`SteepStack`): every vertex of three
 * waves' strips as `steepPoint` puts it (before the rim is set against the sea's grid), what goes along with the water and with a crest, which water stands
 * at a place, and what the live foam finds there. Six seas: the waves 14, 9 and 5 m apart, aslant to each other, with crests that cross, and all alone. For a page of its own: the result is the page's text.
 */
import { withSteepFoam } from '../../../../src/scene/foamLive/foamSteep';
import { STRIP, STRIP_ROWS, createSteepUniforms, steepOwnPars, steepPars, stripRow, stripVertexPars, uploadSteep } from '../../../../src/scene/water/steepGlsl';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, SteepStack, emptyLane, steepForward, steepReach, writeLane } from '../../../../src/wave/steepMap';
import { SteepOrder } from '../../../../src/wave/steepOrder';

const seaAt = (x: number, z: number) => 0.4 * Math.sin(0.31 * z + 0.05 * x) + 0.2 * Math.cos(0.17 * x);
/** Three waves, each `apart` m ahead of the last at x 0 and `cross` m a metre along the shore nearer to it, their lanes `along` m further on. */
function sea(apart: number, cross: number, along: number): Float32Array {
  const lanes = new Float32Array(STEEP_FLOATS);
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
    const head = slot * STEEP_SLOT_FLOATS, x0 = -40 + along * slot, H = [1.1, 1.8, 2.9][slot];
    let zMin = Infinity, zMax = -Infinity;
    for (let n = 0; n < STEEP_LANES; n += 1) {
      const x = x0 + 2 * n, lane = { ...emptyLane(), zc: -90 + apart * slot - (0.3 + cross * slot) * x + 0.3 * Math.sin(n), L: [5, 8, 13][slot] + 0.1 * n, top: H + 0.02 * n, low: -0.3, c: 5.5, g: n < 2 || n > STEEP_LANES - 3 ? 0 : steepReach(2 * n - 14) };
      lane.m = 0.45 * lane.L; lane.d = steepForward(lane, 0.5);
      writeLane(lanes, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
      if (lane.g > 0) { zMin = Math.min(zMin, lane.zc - 10); zMax = Math.max(zMax, lane.zc + lane.L + 12); }
    }
    lanes.set([x0, STEEP_LANES, zMin, zMax, x0 + 16, -1, slot + 1, 0], head);
  }
  new SteepOrder().rank(lanes);
  return lanes;
}
const uniforms = createSteepUniforms();
const gl = document.createElement('canvas').getContext('webgl2')!;
const run = (main: string, input: number[], size: number, more = ''): Float32Array => {
  const shader = (type: number, text: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)!); return s; };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, `#version 300 es
#define varying out
precision highp float;
in vec3 position; out vec4 told;
uniform vec4 waterGrid;
vec3 waterCarvedCubic( vec2 p ) { return vec3( 0.4 * sin( 0.31 * p.y + 0.05 * p.x ) + 0.2 * cos( 0.17 * p.x ), 0.0, 0.0 ); }
${more || `${steepPars}${steepOwnPars}${stripVertexPars}`}
void main() { ${main} gl_Position = vec4( 0.0 ); }`));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; out vec4 c; void main() { c = vec4( 1.0 ); }'));
  gl.transformFeedbackVaryings(program, ['told'], gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program)!);
  gl.useProgram(program);
  gl.uniform4fv(gl.getUniformLocation(program, 'steepHead'), uniforms.steepHead.value);
  gl.uniform4fv(gl.getUniformLocation(program, 'steepLane'), uniforms.steepLane.value);
  gl.uniform1f(gl.getUniformLocation(program, 'steepShown'), 1);
  gl.uniform2f(gl.getUniformLocation(program, 'steepTop'), uniforms.steepTop.value.x, uniforms.steepTop.value.y);
  const count = input.length / size, from = gl.createBuffer(), to = gl.createBuffer(), at = gl.getAttribLocation(program, 'position');
  gl.bindBuffer(gl.ARRAY_BUFFER, from); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(input), gl.STATIC_DRAW); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, to); gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, 16 * count, gl.STATIC_READ);
  gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.enable(gl.RASTERIZER_DISCARD); gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, count); gl.endTransformFeedback();
  const out = new Float32Array(4 * count); gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, out);
  return out;
};
/** The foam's look at the water over the same sea, which moves by nothing. */
const foam = withSteepFoam(`vec4 foamWaterAt( vec2 xz, out vec2 slope ) {
  vec4 w = vec4( waterCarvedCubic( xz ).x, 0.0, 0.0, 0.0 );
  slope = vec2( 0.02 * cos( 0.31 * xz.y + 0.05 * xz.x ) - 0.034 * sin( 0.17 * xz.x ), 0.124 * cos( 0.31 * xz.y + 0.05 * xz.x ) ) * waterGrid.z;
  slope /= waterGrid.z;
  return w;
}
`).replaceAll('waterGrid.z', '1.0');
const said: string[] = [], LANES = `vec4 a[ ${STEEP_SLOTS} ], b[ ${STEEP_SLOTS} ]; ivec3 order; `;
try {
  const strip: number[] = [], grid: number[] = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) for (let r = 0; r < STRIP_ROWS; r += 1) for (let s = 0; s < STRIP.stations; s += 1) strip.push(s, r, slot);
  for (let x = -44; x < 90; x += 0.67) for (let z = -125; z < -30; z += 0.41) grid.push(x, z, 0);
  for (const [name, apart, cross, along] of [['14 m apart', 14, 0, 8], ['9 m apart', 9, 0, 6], ['5 m apart', 5, 0, 4], ['crossing', 12, 0.35, 4], ['one crest through the other', -5, 0.3, 2], ['alone', 14, 0, 44]] as const) {
    const lanes = sea(apart, cross, along), map = new SteepMap(lanes), stack = new SteepStack(), at = { z: 0, y: 0 }, other = { z: 0, y: 0 }, lane = emptyLane();
    uploadSteep(uniforms, lanes);
    const got = run(`int slot = int( position.z + 0.5 ); float x = steepHead[ 2 * slot ].x + ${STEEP_LANE_SPACING.toFixed(1)} + ${STRIP.apart.toFixed(2)} * position.x; vec4 one, two; bool on = steepLaneAt( slot, x, one, two ); float z = one.x + steepRow( position.y, one.y );
      ${LANES}steepLanesAt( x, z, a, b, order ); vec3 put = steepPut( a, b, order, z ); told = vec4( steepPoint( x, z, put ), steepOwnAt( a, b, order, put.x ) - z, on ? 1.0 : 0.0 );`, strip, 3);
    let worst = 0, own = 0, two = 0, missing = 0;
    for (let i = 0; i < strip.length / 3; i += 1) {
      const [s, r, slot] = strip.slice(3 * i, 3 * i + 3), x = lanes[slot * STEEP_SLOT_FLOATS] + STEEP_LANE_SPACING + STRIP.apart * s;
      if (!map.laneAt(slot, x, lane) || got[4 * i + 3] < 0.5) { missing += 1; continue; }
      const z = lane.zc + stripRow(r, lane.L);
      if (stack.at(map, x) > 1 && stack.lanes.slice(0, stack.count).filter((l) => z > l.zc - 10 && z < l.zc + l.L + 12).length > 1) two += 1;
      stack.put(z, seaAt(x, z), at);
      worst = Math.max(worst, Math.hypot(got[4 * i] - at.z, got[4 * i + 1] - at.y));
      stack.put(z + got[4 * i + 2], seaAt(x, z + got[4 * i + 2]), other);
      own = Math.max(own, Math.hypot(other.z - at.z, other.y - at.y));
    }
    const moved = run('told = vec4( steepMove( position.xy, waterCarvedCubic( position.xy ).x ), steepCrestMove( position.xy ), 0.0 );', grid, 3);
    const felt = run('vec2 slope; vec4 w = foamWaterAt( position.xy, slope ); told = vec4( w.x, slope, 0.0 );', grid, 3, foam);
    let off = 0, crest = 0, high = 0, lean = 0, some = 0;
    const heightAt = (x: number, z: number) => { stack.at(map, x); const from = stack.own(z); return stack.put(from, seaAt(x, from), other).y; };
    for (let i = 0; i < grid.length / 3; i += 1) {
      const x = grid[3 * i], z = grid[3 * i + 1];
      stack.at(map, x); stack.put(z, seaAt(x, z), at);
      if (at.z !== z) some += 1;
      off = Math.max(off, Math.hypot(moved[4 * i] - (at.z - z), moved[4 * i + 1] - (at.y - seaAt(x, z))));
      crest = Math.max(crest, Math.abs(moved[4 * i + 2] - stack.crestMove(z)));
      const angle = Math.atan((heightAt(x, z + 0.02) - heightAt(x, z - 0.02)) / 0.04), up = heightAt(x, z);
      // On a wall as far off as the line is, not straight up.
      high = Math.max(high, Math.abs(felt[4 * i] - up) * Math.cos(angle));
      if (Math.abs(Math.atan(felt[4 * i + 2]) - angle) > 0.09) lean += 1;
    }
    said.push(`${name}: strips ${strip.length / 3 - missing} points, ${two} of them where two shapes overlap, card against map at most ${(1000 * worst).toFixed(2)} mm apart, found backwards ${(1000 * own).toFixed(1)} mm; ${missing} without a lane; `
      + `moved water ${grid.length / 3} places, ${some} moved, ${(1000 * off).toFixed(2)} mm, crests ${(1000 * crest).toFixed(2)} mm; foam's water ${(1000 * high).toFixed(1)} mm off, its slope over 5 degrees off in ${((100 * lean) / (grid.length / 3)).toFixed(2)} %`);
  }
} catch (error) { said.push(String(error)); }
document.body.textContent = said.join('\n');
