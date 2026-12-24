import type { DataTexture, Mesh, Points, WebGLRenderer } from 'three';
import type { FoamBitsMesh } from '../scene/FoamBitsMesh';
import type { FoamHeadMesh } from '../scene/FoamHeadMesh';
import { BIT_STRIP_STRIDE } from '../scene/water/foamBitStrips';

/**
 * Does a particle that sits on the baked body sit on the drawn one? (`"sits": true` in a foamFilm shot.) The body's own
 * points are played as particles for one picture, and what the two vertex programs made of them is read back off the card:
 * each particle against the drawn skin's same point at the same place along the beach.
 */
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

/** The program now bound, once more with the value `name` read back for each of `count` points and `pieces` instances. */
function readBack(gl: WebGL2RenderingContext, name: string, size: number, count: number, pieces: number, change: (source: string) => string): Float32Array {
  const drawn = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram;
  const program = gl.createProgram();
  for (const shader of gl.getAttachedShaders(drawn) ?? []) {
    let source = gl.getShaderSource(shader) ?? '';
    const vertex = gl.getShaderParameter(shader, gl.SHADER_TYPE) === gl.VERTEX_SHADER;
    if (vertex) {
      source = change(source).replace('void main() {', `out vec${size} readBackHere;\nvoid main() {`);
      const end = source.lastIndexOf('}');
      source = `${source.slice(0, end)}\nreadBackHere = ${name};\n}`;
    }
    const made = gl.createShader(vertex ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER)!;
    gl.shaderSource(made, source);
    gl.compileShader(made);
    if (!gl.getShaderParameter(made, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(made) ?? 'no shader');
    gl.attachShader(program, made);
  }
  for (let n = 0; n < gl.getProgramParameter(drawn, gl.ACTIVE_ATTRIBUTES); n += 1) {
    const at = gl.getActiveAttrib(drawn, n)!;
    const where = gl.getAttribLocation(drawn, at.name);
    if (where >= 0) gl.bindAttribLocation(program, where, at.name);
  }
  gl.transformFeedbackVaryings(program, ['readBackHere'], gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'no program');
  gl.useProgram(program);
  const setters: Record<number, (at: WebGLUniformLocation, v: Any) => void> = {
    [gl.FLOAT]: (at, v) => gl.uniform1f(at, v), [gl.FLOAT_VEC2]: (at, v) => gl.uniform2fv(at, v), [gl.FLOAT_VEC3]: (at, v) => gl.uniform3fv(at, v), [gl.FLOAT_VEC4]: (at, v) => gl.uniform4fv(at, v),
    [gl.FLOAT_MAT3]: (at, v) => gl.uniformMatrix3fv(at, false, v), [gl.FLOAT_MAT4]: (at, v) => gl.uniformMatrix4fv(at, false, v), [gl.BOOL]: (at, v) => gl.uniform1i(at, v ? 1 : 0),
  };
  for (let n = 0; n < gl.getProgramParameter(drawn, gl.ACTIVE_UNIFORMS); n += 1) {
    const { name: called, size: many, type } = gl.getActiveUniform(drawn, n)!;
    for (let k = 0; k < many; k += 1) {
      const one = many > 1 ? called.replace('[0]', `[${k}]`) : called;
      const from = gl.getUniformLocation(drawn, one);
      const to = gl.getUniformLocation(program, one);
      if (from && to) (setters[type] ?? ((at, v) => gl.uniform1i(at, v)))(to, gl.getUniform(drawn, from));
    }
  }
  const buffer = gl.createBuffer();
  const back = gl.createTransformFeedback();
  const out = new Float32Array(count * pieces * size);
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, back);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, buffer);
  gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, out.byteLength, gl.STREAM_READ);
  gl.enable(gl.RASTERIZER_DISCARD);
  gl.beginTransformFeedback(gl.POINTS);
  gl.drawArraysInstanced(gl.POINTS, 0, count, pieces);
  gl.endTransformFeedback();
  gl.disable(gl.RASTERIZER_DISCARD);
  gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, out);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
  gl.useProgram(drawn);
  gl.deleteProgram(program);
  gl.deleteBuffer(buffer);
  gl.deleteTransformFeedback(back);
  return out;
}

/** How many slots show in each strip now, by the strip and the crest it stands on (for steps one after the other). */
export function stripsNow(bits: FoamBitsMesh): { key: number; z: number; shows: number }[] {
  const { strips, drawn } = bits;
  return Array.from({ length: drawn.strips }, (_, n) => ({ key: Math.round(strips[n * BIT_STRIP_STRIDE + 24] * 1000), z: strips[n * BIT_STRIP_STRIDE + 8], shows: strips[n * BIT_STRIP_STRIDE + 26] }));
}

const middleOf = (sorted: number[], share: number) => +(100 * sorted[Math.floor(share * (sorted.length - 1))]).toFixed(1);

export function foamBitsSit(renderer: WebGLRenderer, head: FoamHeadMesh, bits: FoamBitsMesh, draw: () => void): Record<string, unknown> {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const body = head.asset.info;
  const { bins, slots, frames, wide } = bits.asset.info;
  const place = bits.asset.place as DataTexture;
  const own = place.image.data as unknown as Uint16Array;
  const from = head.asset.place.image.data as unknown as Uint16Array;
  const half = (v: number) => { const e = Math.floor(Math.log2(v)); return ((e + 15) << 10) | Math.round((v / 2 ** e - 1) * 1024); };
  // Every other column of the strip, all the way round: 1 cm clumps that are always there.
  const played = new Uint16Array(own.length);
  const each = body.columns / bins;
  const across = Math.ceil(each / 2);
  const around = Math.min(body.around, Math.floor(slots / across));
  const pointOf = (slot: number) => slot % around;
  for (let bin = 0; bin < bins; bin += 1) for (let slot = 0; slot < slots; slot += 1) for (let t = 0; t < frames; t += 1) {
    const u = bin * each + 2 * Math.min(across - 1, Math.floor(slot / around));
    const q = 4 * (t * body.columns * body.around + pointOf(slot) * body.columns + u);
    played.set([half(((u + 0.5) * wide) / body.columns), from[q + 1], from[q + 2], half(1.05)], 4 * ((bin * slots + slot) * frames + t));
  }
  (place.image as Any).data = played;
  place.needsUpdate = true;
  const { power } = bits;
  bits.power = 1e9;
  let skin: Float32Array | undefined;
  let smooth: Float32Array | undefined;
  let sat: Float32Array | undefined;
  let batches: Uint16Array | undefined;
  const corners = head.mesh.geometry.getAttribute('position');
  const headDrawn = (head.mesh as Mesh).onAfterRender;
  const bitsDrawn = (bits.mesh as Points).onAfterRender;
  head.mesh.onAfterRender = () => {
    skin = readBack(gl, 'vec4( fhPosition, fhX )', 4, corners.count, head.mesh.geometry.instanceCount, (s) => s);
    // Once more without the lumps that move the mesh: what the two mappings alone differ by.
    smooth = readBack(gl, 'vec4( fhPosition, fhX )', 4, corners.count, head.mesh.geometry.instanceCount, (s) => s.replace('fhPosition += objectNormal *', 'fhPosition += 0.0 * objectNormal *'));
  };
  bits.mesh.onAfterRender = () => {
    sat = readBack(gl, 'vec4( fbPosition, fbSlot )', 4, bits.mesh.geometry.getAttribute('position').count, bits.mesh.geometry.instanceCount, (s) => s);
    batches = (bits.mesh.geometry.getAttribute('fbBatch').array as Uint16Array).slice(0, 2 * bits.mesh.geometry.instanceCount);
  };
  try { draw(); } finally {
    head.mesh.onAfterRender = headDrawn;
    bits.mesh.onAfterRender = bitsDrawn;
    (place.image as Any).data = own;
    place.needsUpdate = true;
    bits.power = power;
  }
  if (!skin || !smooth || !sat || !batches) return { sits: 'nothing drawn' };
  // The skin's points by the point round the section: x, then (y, z) with and without its lumps.
  const lines = new Map<number, { x: number; a: [number, number]; b: [number, number]; piece: number }[]>();
  for (let piece = 0; piece < head.mesh.geometry.instanceCount; piece += 1) for (let n = 0; n < corners.count; n += 1) {
    if (corners.getZ(n) !== 0) continue;
    const o = 4 * (piece * corners.count + n);
    const key = corners.getY(n);
    if (!lines.has(key)) lines.set(key, []);
    lines.get(key)!.push({ x: skin[o + 3], a: [skin[o + 1], skin[o + 2]], b: [smooth[o + 1], smooth[o + 2]], piece });
  }
  const apart: number[] = [];
  const plain: number[] = [];
  for (let n = 0; n < sat.length / 4; n += 1) {
    const [x, y, z, slot] = sat.subarray(4 * n, 4 * n + 4);
    if (slot >= across * around || (x === 0 && y === 0)) continue;
    const line = lines.get(pointOf(slot))!;
    // The skin between its two mesh columns there, on the crest that is nearest.
    let best = 9;
    let bare = 9;
    for (let k = 0; k + 1 < line.length; k += 1) {
      const p = line[k];
      const q = line[k + 1];
      if (p.piece !== q.piece || !(p.x <= x && x < q.x)) continue;
      const t = (x - p.x) / (q.x - p.x);
      const off = (g: [number, number], h: [number, number]) => Math.hypot(g[0] + t * (h[0] - g[0]) - y, g[1] + t * (h[1] - g[1]) - z);
      best = Math.min(best, off(p.a, q.a));
      bare = Math.min(bare, off(p.b, q.b));
    }
    if (best < 9) { apart.push(best); plain.push(bare); }
  }
  apart.sort((a, b) => a - b);
  plain.sort((a, b) => a - b);
  return { particles: apart.length, cmFromSkin: [0.5, 0.95, 0.99, 1].map((s) => middleOf(apart, s)), cmWithoutLumps: [0.5, 0.95, 0.99, 1].map((s) => middleOf(plain, s)) };
}
