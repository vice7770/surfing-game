/**
 * The strip's vertices as the graphics card works them out (`steepGlsl.ts`) beside the map in TypeScript (`steepMap.ts`): every vertex of
 * three waves (as `steepPoint` puts it, before the rim is set against the sea's grid), and `steepMove` on a grid of the water. For a page of its own: the result is the page's text.
 */
import { STRIP, STRIP_ROWS, createSteepUniforms, steepPars, stripRow, stripVertexPars, uploadSteep } from '../../../../src/scene/water/steepGlsl';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, emptyLane, steepForward, steepHeight, steepPlace, steepReach, writeLane } from '../../../../src/wave/steepMap';

const seaAt = (x: number, z: number) => 0.4 * Math.sin(0.31 * z + 0.05 * x) + 0.2 * Math.cos(0.17 * x);
const lanes = new Float32Array(STEEP_FLOATS);
for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
  const head = slot * STEEP_SLOT_FLOATS, x0 = -40 + 44 * slot, H = [1.1, 1.8, 2.9][slot];
  let zMin = Infinity, zMax = -Infinity;
  for (let n = 0; n < STEEP_LANES; n += 1) {
    const lane = { ...emptyLane(), zc: -90 + 14 * slot - 0.6 * n + 0.3 * Math.sin(n), L: [5, 8, 13][slot] + 0.1 * n, top: H + 0.02 * n, low: -0.3, c: 5.5, g: n < 2 || n > STEEP_LANES - 3 ? 0 : steepReach(2 * n - 14) };
    lane.m = 0.45 * lane.L; lane.d = steepForward(lane, 0.5);
    writeLane(lanes, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
    zMin = Math.min(zMin, lane.zc - 11); zMax = Math.max(zMax, lane.zc + lane.L + 13);
  }
  lanes.set([x0, STEEP_LANES, zMin, zMax, x0 + 16, -1, slot + 1, 0], head);
}
const map = new SteepMap(lanes), uniforms = createSteepUniforms();
uploadSteep(uniforms, lanes);
const gl = document.createElement('canvas').getContext('webgl2')!;
const run = (main: string, input: number[], size: number): Float32Array => {
  const shader = (type: number, text: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)!); return s; };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, `#version 300 es
#define varying out
precision highp float;
in vec3 position; out vec4 told;
uniform vec4 waterGrid;
vec3 waterCarvedCubic( vec2 p ) { return vec3( 0.4 * sin( 0.31 * p.y + 0.05 * p.x ) + 0.2 * cos( 0.17 * p.x ), 0.0, 0.0 ); }
${steepPars}${stripVertexPars}
void main() { ${main} gl_Position = vec4( 0.0 ); }`));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; out vec4 c; void main() { c = vec4( 1.0 ); }'));
  gl.transformFeedbackVaryings(program, ['told'], gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program)!);
  gl.useProgram(program);
  gl.uniform4fv(gl.getUniformLocation(program, 'steepHead'), uniforms.steepHead.value);
  gl.uniform4fv(gl.getUniformLocation(program, 'steepLane'), uniforms.steepLane.value);
  gl.uniform2f(gl.getUniformLocation(program, 'steepTop'), uniforms.steepTop.value.x, uniforms.steepTop.value.y);
  const count = input.length / size, from = gl.createBuffer(), to = gl.createBuffer(), at = gl.getAttribLocation(program, 'position');
  gl.bindBuffer(gl.ARRAY_BUFFER, from); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(input), gl.STATIC_DRAW); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, to); gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, 16 * count, gl.STATIC_READ);
  gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.enable(gl.RASTERIZER_DISCARD); gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, count); gl.endTransformFeedback();
  const out = new Float32Array(4 * count); gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, out);
  return out;
};
const said: string[] = [];
try {
  const lane = emptyLane(), point = { z: 0, q: 0, w: 0 };
  const strip: number[] = [];
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) for (let r = 0; r < STRIP_ROWS; r += 1) for (let s = 0; s < STRIP.stations; s += 1) strip.push(s, r, slot);
  const got = run(`int slot = int( position.z + 0.5 ); float x = steepHead[ 2 * slot ].x + ${STEEP_LANE_SPACING.toFixed(1)} + ${STRIP.apart.toFixed(2)} * position.x; vec4 a, b; bool on = steepLaneAt( slot, x, a, b ); float u = steepRow( position.y, a.y ); told = vec4( steepPoint( x, a, b, u ), u, on ? 1.0 : 0.0 );`, strip, 3);
  let worst = 0, missing = 0;
  for (let i = 0; i < strip.length / 3; i += 1) {
    const [s, r, slot] = strip.slice(3 * i, 3 * i + 3), x = map.from(slot) + 0 * s, at = lanes[slot * STEEP_SLOT_FLOATS] + STEEP_LANE_SPACING + STRIP.apart * s;
    if (!map.laneAt(slot, at, lane) || !(x === x)) { missing += got[4 * i + 3] > 0.5 ? 1 : 0; continue; }
    if (got[4 * i + 3] < 0.5) { missing += 1; continue; }
    const u = stripRow(r, lane.L);
    steepPlace(lane, u, point);
    const apart = Math.hypot(got[4 * i] - point.z, got[4 * i + 1] - steepHeight(lane, point, seaAt(at, lane.zc + u)));
    if (apart > 0.005 && said.length < 6) said.push(`slot ${slot} station ${s} row ${r}: card ${[...got.slice(4 * i, 4 * i + 4)].map((v) => v.toFixed(3))}, map ${point.z.toFixed(3)} ${steepHeight(lane, point, seaAt(at, lane.zc + u)).toFixed(3)} at u ${u.toFixed(3)} g ${lane.g.toFixed(3)}`);
    worst = Math.max(worst, apart);
  }
  said.push(`strip: ${strip.length / 3} vertices, card against map at most ${(1000 * worst).toFixed(3)} mm apart, ${missing} on one side only`);
  const grid: number[] = [];
  for (let x = -44; x < 90; x += 0.37) for (let z = -115; z < -40; z += 0.41) grid.push(x, z, 0);
  const moved = run('told = vec4( steepMove( position.xy, waterCarvedCubic( position.xy ).x ), steepCrestMove( position.xy ), 0.0 );', grid, 3);
  let off = 0, some = 0;
  for (let i = 0; i < grid.length / 3; i += 1) {
    const x = grid[3 * i], z = grid[3 * i + 1]; let dz = 0, dy = 0;
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const head = slot * STEEP_SLOT_FLOATS;
      if (z < lanes[head + 2] || z > lanes[head + 3] || !map.laneAt(slot, x, lane) || lane.g <= 0) continue;
      const u = z - lane.zc; if (u < -10 || u > lane.L + 12) continue;
      steepPlace(lane, u, point); dz = point.z - z; dy = steepHeight(lane, point, seaAt(x, z)) - seaAt(x, z); some += 1; break;
    }
    off = Math.max(off, Math.hypot(moved[4 * i] - dz, moved[4 * i + 1] - dy));
  }
  said.push(`moved water: ${grid.length / 3} places, ${some} of them moved, at most ${(1000 * off).toFixed(3)} mm apart`);
} catch (error) { said.push(String(error)); }
document.body.textContent = said.join('\n');
