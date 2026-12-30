// Draws a capture (capture-take.js) again in plain WebGL 2, without three.js and without the game. Dev only.
const NAMES = WebGL2RenderingContext, FORMAT = { r8unorm: ['R8', 'RED', 'UNSIGNED_BYTE', Uint8Array], rg8unorm: ['RG8', 'RG', 'UNSIGNED_BYTE', Uint8Array], rgba8unorm: ['RGBA8', 'RGBA', 'UNSIGNED_BYTE', Uint8Array], 'rgba8unorm-srgb': ['SRGB8_ALPHA8', 'RGBA', 'UNSIGNED_BYTE', Uint8Array], r16float: ['R16F', 'RED', 'HALF_FLOAT', Uint16Array], rg16float: ['RG16F', 'RG', 'HALF_FLOAT', Uint16Array], rgba16float: ['RGBA16F', 'RGBA', 'HALF_FLOAT', Uint16Array],
  r32float: ['R32F', 'RED', 'FLOAT', Float32Array], rg32float: ['RG32F', 'RG', 'FLOAT', Float32Array], rgba32float: ['RGBA32F', 'RGBA', 'FLOAT', Float32Array], depth32float: ['DEPTH_COMPONENT32F', 'DEPTH_COMPONENT', 'FLOAT', Float32Array] };
const FULL = '#version 300 es\nvoid main() { gl_Position = vec4( gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0 ); }';

export function programOf(gl, vs, fs) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh); } gl.linkProgram(p);
  return p;
}
export function linked(gl, p) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`${gl.getProgramInfoLog(p)} ${gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(' ')}`.slice(0, 1500)); return p; }

/** Everything a capture needs, on the card. `file(name)`: the bytes of a kept file. `numbers`: a picture of full numbers in place of colours (rules.html). */
export async function openWebgl(capture, file, { samples = capture.samples, programs: texts = capture.programs, numbers = false, light = false } = {}) {
  const [W, H] = capture.size, canvas = new OffscreenCanvas(16, 16), gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
  for (const e of ['EXT_color_buffer_float', 'OES_texture_float_linear', 'EXT_texture_filter_anisotropic', 'EXT_conservative_depth', 'EXT_clip_cull_distance']) gl.getExtension(e);
  const from = performance.now(), which = new URLSearchParams(location.search).get('free'), made = texts.map((t, k) => programOf(gl, t.vs, which && (which === 'all' || which.split(',').map(Number).includes(k)) ? t.fs.replace(/\bdiscard;/g, ';') : t.fs)), programs = made.map((p, i) => { try { return linked(gl, p); } catch (e) { throw new Error(`program ${i}: ${e.message} lost ${gl.isContextLost()} error ${gl.getError()}`); } }), compileMs = performance.now() - from;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.PACK_ALIGNMENT, 1);
  const textures = await Promise.all(capture.textures.map(async (t) => ({ t, bytes: await Promise.all(t.levels.map((l) => file(l.file))) }))).then((all) => all.map(({ t, bytes }) => {
    const [inner, format, type, Kind] = FORMAT[t.format], target = gl[t.kind], tex = gl.createTexture(), [w, h, d] = t.levels[0].size, deep = t.kind === 'TEXTURE_2D_ARRAY' || t.kind === 'TEXTURE_3D'; gl.bindTexture(target, tex);
    if (deep) gl.texStorage3D(target, t.levels.length, gl[inner], w, h, d); else gl.texStorage2D(target, t.levels.length, gl[inner], w, h);
    t.levels.forEach((l, i) => { const data = new Kind(bytes[i].buffer, bytes[i].byteOffset, bytes[i].byteLength / Kind.BYTES_PER_ELEMENT); if (deep) gl.texSubImage3D(target, i, 0, 0, 0, ...l.size, gl[format], gl[type], data); else if (t.kind === 'TEXTURE_CUBE_MAP') for (let f = 0; f < 6; f += 1) gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, i, 0, 0, l.size[0], l.size[1], gl[format], gl[type], data.subarray(f * data.length / 6, (f + 1) * data.length / 6)); else gl.texSubImage2D(target, i, 0, 0, l.size[0], l.size[1], gl[format], gl[type], data); });
    const s = t.sampler, set = (n, v) => gl.texParameteri(target, n, v); set(gl.TEXTURE_MIN_FILTER, gl[s.min]); set(gl.TEXTURE_MAG_FILTER, gl[s.mag]); set(gl.TEXTURE_WRAP_S, gl[s.s]); set(gl.TEXTURE_WRAP_T, gl[s.t]); if (deep) set(gl.TEXTURE_WRAP_R, gl[s.r]); if (s.aniso > 1) set(0x84FE, s.aniso);
    if (s.compare) { set(gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); set(gl.TEXTURE_COMPARE_FUNC, gl[s.compare]); } return { tex, target };
  }));
  const buffers = []; for (const b of capture.buffers) buffers.push(await file(b.file));
  const SIZE = { FLOAT_MAT4: [16, 'uniformMatrix4fv'], FLOAT_MAT3: [9, 'uniformMatrix3fv'], FLOAT_MAT2: [4, 'uniformMatrix2fv'], FLOAT: [1, 'uniform1fv'], FLOAT_VEC2: [2, 'uniform2fv'], FLOAT_VEC3: [3, 'uniform3fv'], FLOAT_VEC4: [4, 'uniform4fv'], INT: [1, 'uniform1iv'], INT_VEC2: [2, 'uniform2iv'], INT_VEC3: [3, 'uniform3iv'], INT_VEC4: [4, 'uniform4iv'], BOOL: [1, 'uniform1iv'], BOOL_VEC2: [2, 'uniform2iv'], BOOL_VEC3: [3, 'uniform3iv'], BOOL_VEC4: [4, 'uniform4iv'], UNSIGNED_INT: [1, 'uniform1uiv'], UNSIGNED_INT_VEC2: [2, 'uniform2uiv'] };
  const rows = capture.rows.map((row) => row.draws.map((d) => {
    const program = programs[d.program], vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const put = (target, i) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, buffers[i], gl.STATIC_DRAW); };
    const fixed = []; for (const a of d.attributes) { if (a.builtin) continue; const at = gl.getAttribLocation(program, a.name); if (at < 0) continue; if (a.fixed) { fixed.push([at, a.fixed]); continue; } put(gl.ARRAY_BUFFER, a.buffer); gl.enableVertexAttribArray(at); if (a.integer) gl.vertexAttribIPointer(at, a.size, gl[a.of], a.stride, a.offset); else gl.vertexAttribPointer(at, a.size, gl[a.of], a.normalized, a.stride, a.offset); gl.vertexAttribDivisor(at, a.divisor); }
    if (d.indices !== undefined) put(gl.ELEMENT_ARRAY_BUFFER, d.indices);
    // A list of numbers goes over in one call, as three.js sends it.
    const lists = new Map(); for (const u of d.uniforms) { const list = /^(\w+)\[\d+\]$/.exec(u.name)?.[1], key = list ? `${list}[0]` : u.name; if (!lists.has(key)) lists.set(key, { type: u.type, value: [] }); lists.get(key).value.push(...u.value.map(Number)); }
    const uniforms = [...lists].map(([name, u]) => [gl.getUniformLocation(program, name), SIZE[u.type][1], u.value, u.type.includes('MAT')]).filter((u) => u[0]), samplers = d.textures.map((t, i) => [gl.getUniformLocation(program, t.name), i, textures[t.texture]]).filter((u) => u[0]);
    return { d, program, vao, fixed, uniforms, samplers };
  }));
  gl.bindVertexArray(null);
  const blank = (format) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (samples) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, W, H); else gl.renderbufferStorage(gl.RENDERBUFFER, format, W, H); return r; };
  const many = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, many); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, blank(numbers ? gl.RGBA32F : gl.RGBA8)); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, blank(gl.DEPTH24_STENCIL8));
  const flat = (format, data, f, type) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, format, W, H); if (data) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, f, type, data); for (const n of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, n, gl.NEAREST); return t; };
  const smooth = flat(numbers ? gl.RGBA32F : gl.RGBA8), one = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, one); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, smooth, 0);
  const ground = await Promise.all((light ? [] : capture.rows).map(async (r) => ({ depth: flat(gl.RGBA32F, new Float32Array((await file(r.depth)).buffer), gl.RGBA, gl.FLOAT), colours: await Promise.all(r.colours.map(async (c) => flat(gl.RGBA8, await file(c), gl.RGBA, gl.UNSIGNED_BYTE))) })));
  const lay = linked(gl, programOf(gl, FULL, '#version 300 es\nprecision highp float; precision highp sampler2D; uniform sampler2D depth; uniform sampler2D colour; uniform int s; out vec4 c; void main() { ivec2 p = ivec2( gl_FragCoord.xy ); gl_FragDepth = texelFetch( depth, p, 0 )[ s ]; c = texelFetch( colour, p, 0 ); }')), at = (n) => gl.getUniformLocation(lay, n);
  /** What lay in the picture before the water: every sample its own depth and colour. */
  function before(n) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, many); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.bindVertexArray(null); gl.useProgram(lay); gl.uniform1i(at('depth'), 0); gl.uniform1i(at('colour'), 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ground[n].depth); gl.activeTexture(gl.TEXTURE1);
    const all = capture.samples; for (let s = (samples || 1) - 1; s >= 0; s -= 1) { gl.bindTexture(gl.TEXTURE_2D, ground[n].colours[Math.floor(s * all / (samples || 1))]); gl.uniform1i(at('s'), Math.floor(s * all / (samples || 1))); if (samples && s < samples - 1) { gl.enable(gl.SAMPLE_COVERAGE); gl.sampleCoverage((s + 1) / samples, false); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SAMPLE_COVERAGE); }
  }
  const cap = (c, on) => (on ? gl.enable(c) : gl.disable(c));
  function water(n, only) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, many);
    rows[n].forEach(({ d, program, vao, fixed, uniforms, samplers }, i) => {
      if (only !== undefined && only !== i) return; const s = d.state; gl.useProgram(program); gl.bindVertexArray(vao); for (const [a, v] of fixed) gl.vertexAttrib4fv(a, v); for (const [l, f, v, m] of uniforms) { if (m) gl[f](l, false, v); else gl[f](l, v); }
      for (const [l, u, t] of samplers) { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(t.target, t.tex); gl.uniform1i(l, u); }
      cap(gl.BLEND, s.blend); if (s.blend) { gl.blendFuncSeparate(gl[s.blend.rgb[0]], gl[s.blend.rgb[1]], gl[s.blend.a[0]], gl[s.blend.a[1]]); gl.blendEquationSeparate(gl[s.blend.rgb[2]], gl[s.blend.a[2]]); } cap(gl.DEPTH_TEST, s.depthTest); if (s.depthTest) gl.depthFunc(gl[s.depthTest]); gl.depthMask(s.depthWrite); cap(gl.CULL_FACE, s.cull); if (s.cull) gl.cullFace(gl[s.cull]); gl.frontFace(gl[s.front]); gl.colorMask(...s.mask); gl.viewport(0, 0, W, H);
      if (d.kind === 'drawElements') gl.drawElements(gl[d.mode], d.count, d.index === 'uint32' ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, d.offset); else if (d.kind === 'drawArrays') gl.drawArrays(gl[d.mode], d.first, d.count); else if (d.kind === 'drawElementsInstanced') gl.drawElementsInstanced(gl[d.mode], d.count, d.index === 'uint32' ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, d.offset, d.instances); else gl.drawArraysInstanced(gl[d.mode], d.first, d.count, d.instances);
    });
    gl.bindVertexArray(null); gl.colorMask(true, true, true, true); gl.depthMask(true);
  }
  function resolve() { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, many); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, one); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
  const read = () => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, one); const out = numbers ? new Float32Array(W * H * 4) : new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, numbers ? gl.FLOAT : gl.UNSIGNED_BYTE, out); return out; }, dot = new Uint8Array(4), finished = () => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, one); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); };
  /** The clear that takes the place of `before` where only the price is asked. */
  const clear = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, many); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); };
  return { gl, compileMs, rows: rows.length, before, water, resolve, read, finished, clear, picture: async (n, only) => { before(n); water(n, only); resolve(); return read(); }, error: () => gl.getError() };
}
