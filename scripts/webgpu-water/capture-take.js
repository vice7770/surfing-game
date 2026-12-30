// Evaluated in a held picture of the game (after capture-hook.js): draws that picture again and again and writes down every draw of the water's programs.
// `waterCapture.take(gl, draw, options)`: `draw()` draws the held picture; `options.water(row)` says whether a draw is the water's; `options.put(name, bytes)` keeps a file.
globalThis.waterCapture = (() => {
  const G = WebGL2RenderingContext, P = G.prototype, NAMES = {}; for (const k of Object.getOwnPropertyNames(G)) if (typeof G[k] === 'number' && /^[A-Z0-9_]+$/.test(k)) NAMES[k] = G[k];
  const word = (value, start) => Object.keys(NAMES).find((k) => NAMES[k] === value && (!start || k.startsWith(start))) ?? `0x${value.toString(16)}`;
  // format -> [readPixels format, type, numbers a point, bytes a number, how it is kept]
  const F = G, READ = { [F.R8]: [F.RED, F.UNSIGNED_BYTE, 1, 'r8unorm'], [F.RG8]: [F.RG, F.UNSIGNED_BYTE, 2, 'rg8unorm'], [F.RGBA8]: [F.RGBA, F.UNSIGNED_BYTE, 4, 'rgba8unorm'], [F.RGBA]: [F.RGBA, F.UNSIGNED_BYTE, 4, 'rgba8unorm'], [F.RGB8]: [F.RGBA, F.UNSIGNED_BYTE, 4, 'rgba8unorm'], [F.RGB]: [F.RGBA, F.UNSIGNED_BYTE, 4, 'rgba8unorm'], [F.SRGB8_ALPHA8]: [F.RGBA, F.UNSIGNED_BYTE, 4, 'rgba8unorm-srgb'],
    [F.R16F]: [F.RGBA, F.FLOAT, 1, 'r16float'], [F.RG16F]: [F.RGBA, F.FLOAT, 2, 'rg16float'], [F.RGBA16F]: [F.RGBA, F.FLOAT, 4, 'rgba16float'], [F.R11F_G11F_B10F]: [F.RGBA, F.FLOAT, 4, 'rgba16float'], [F.R32F]: [F.RGBA, F.FLOAT, 1, 'r32float'], [F.RG32F]: [F.RGBA, F.FLOAT, 2, 'rg32float'], [F.RGBA32F]: [F.RGBA, F.FLOAT, 4, 'rgba32float'] };
  const COPY = { [F.RGB16F]: 'rgba16float', [F.RGB32F]: 'rgba32float', [F.RGB9_E5]: 'rgba32float', [F.SRGB8]: 'rgba32float', [F.DEPTH_COMPONENT16]: 'depth32float', [F.DEPTH_COMPONENT24]: 'depth32float', [F.DEPTH_COMPONENT32F]: 'depth32float', [F.DEPTH24_STENCIL8]: 'depth32float', [F.DEPTH32F_STENCIL8]: 'depth32float' };
  const half = new Float32Array(1), bits = new Uint32Array(half.buffer);
  const toHalf = (v) => { half[0] = v; const x = bits[0], s = (x >>> 16) & 0x8000, e = (x >>> 23) & 255, m = x & 0x7fffff; if (e === 255) return s | 0x7c00 | (m ? 0x200 : 0); if (e > 142) return s | 0x7c00; if (e < 113) return e < 102 ? s : s | (((m | 0x800000) >> (126 - e)) + (((m | 0x800000) >> (125 - e)) & 1)); return (s | ((e - 112) << 10) | (m >> 13)) + ((m >> 12) & 1); };
  const digest = async (bytes) => [...new Uint8Array(await crypto.subtle.digest('SHA-1', bytes))].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');

  function tools(gl) {
    const call = (name, ...a) => P[name].apply(gl, a);
    const program = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))); return p; };
    const FULL = '#version 300 es\nvoid main() { gl_Position = vec4( gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0 ); }', HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp usampler2D; precision highp sampler3D; precision highp sampler2DArray;\n';
    /** Everything our own passes touch, put back afterwards: three keeps its own list of what is set. */
    const aside = (work) => {
      const caps = [gl.BLEND, gl.DEPTH_TEST, gl.STENCIL_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.SAMPLE_COVERAGE, gl.SAMPLE_ALPHA_TO_COVERAGE, gl.POLYGON_OFFSET_FILL, gl.RASTERIZER_DISCARD], on = caps.map((c) => gl.isEnabled(c)), get = (n) => gl.getParameter(n);
      const kept = { program: get(gl.CURRENT_PROGRAM), vao: get(gl.VERTEX_ARRAY_BINDING), draw: get(gl.DRAW_FRAMEBUFFER_BINDING), read: get(gl.READ_FRAMEBUFFER_BINDING), rb: get(gl.RENDERBUFFER_BINDING), unit: get(gl.ACTIVE_TEXTURE), view: get(gl.VIEWPORT), mask: get(gl.COLOR_WRITEMASK), dmask: get(gl.DEPTH_WRITEMASK), dfunc: get(gl.DEPTH_FUNC), pack: get(gl.PACK_ALIGNMENT), pbo: get(gl.PIXEL_PACK_BUFFER_BINDING), copy: get(gl.COPY_READ_BUFFER_BINDING), upbo: get(gl.PIXEL_UNPACK_BUFFER_BINDING), flip: get(gl.UNPACK_FLIP_Y_WEBGL), pre: get(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL), al: get(gl.UNPACK_ALIGNMENT), rowl: get(gl.UNPACK_ROW_LENGTH) };
      gl.activeTexture(gl.TEXTURE0); const units = [0, 1, 2].map((u) => { gl.activeTexture(gl.TEXTURE0 + u); return [get(gl.TEXTURE_BINDING_2D), get(gl.TEXTURE_BINDING_2D_ARRAY), get(gl.TEXTURE_BINDING_3D), get(gl.TEXTURE_BINDING_CUBE_MAP), get(gl.SAMPLER_BINDING)]; }); for (let u = 0; u < 3; u += 1) gl.bindSampler(u, null);
      for (const c of caps) gl.disable(c); gl.bindVertexArray(null); gl.colorMask(true, true, true, true); gl.pixelStorei(gl.PACK_ALIGNMENT, 1); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
      try { return work(kept); } finally {
        for (let u = 0; u < 3; u += 1) { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, units[u][0]); gl.bindTexture(gl.TEXTURE_2D_ARRAY, units[u][1]); gl.bindTexture(gl.TEXTURE_3D, units[u][2]); gl.bindTexture(gl.TEXTURE_CUBE_MAP, units[u][3]); gl.bindSampler(u, units[u][4]); }
        gl.activeTexture(kept.unit); gl.useProgram(kept.program); gl.bindVertexArray(kept.vao); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, kept.draw); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, kept.read); gl.bindRenderbuffer(gl.RENDERBUFFER, kept.rb); gl.viewport(...kept.view); gl.colorMask(...kept.mask); gl.depthMask(kept.dmask); gl.depthFunc(kept.dfunc);
        gl.pixelStorei(gl.PACK_ALIGNMENT, kept.pack); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, kept.pbo); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, kept.upbo); gl.bindBuffer(gl.COPY_READ_BUFFER, kept.copy); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, kept.flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, kept.pre); gl.pixelStorei(gl.UNPACK_ALIGNMENT, kept.al); gl.pixelStorei(gl.UNPACK_ROW_LENGTH, kept.rowl);
        caps.forEach((c, i) => (on[i] ? gl.enable(c) : gl.disable(c)));
      }
    };
    const texture = (format, w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); call('texStorage2D', gl.TEXTURE_2D, 1, format, w, h); for (const n of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, n, gl.NEAREST); return t; };
    const onto = (t) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };
    const full = () => call('drawArrays', gl.TRIANGLES, 0, 3);
    return { program, FULL, HEAD, aside, texture, onto, full, call };
  }

  function readTexture(gl, T, tex) {
    const made = tex.__made; if (!made?.levels.length || made.compressed) throw new Error(`a texture whose making was not seen: ${JSON.stringify(made)}`);
    let kept, levels = []; const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(made.kind, tex);
    let format = made.format; if (format === gl.RGBA && made.asked?.[1] === gl.FLOAT) format = gl.RGBA32F; if (format === gl.RGBA && made.asked?.[1] === gl.HALF_FLOAT) format = gl.RGBA16F;
    // Only the levels the texture is allowed to use: a target's other levels were never written.
    const least = gl.getTexParameter(made.kind, gl.TEXTURE_MIN_FILTER), mip = least !== gl.NEAREST && least !== gl.LINEAR, count = mip ? Math.min(made.levels.length, gl.getTexParameter(made.kind, gl.TEXTURE_MAX_LEVEL) + 1) : 1;
    for (let l = 0; l < count; l += 1) {
      const [w, h, d] = made.levels[l], layers = made.kind === gl.TEXTURE_CUBE_MAP ? 6 : made.kind === gl.TEXTURE_2D ? 1 : d; let all, per = 0;
      for (let z = 0; z < layers; z += 1) {
        let part;
        if (READ[format]) {
          const [f, type, n, name] = READ[format]; kept = name; gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
          if (made.kind === gl.TEXTURE_2D) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, l); else if (made.kind === gl.TEXTURE_CUBE_MAP) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + z, tex, l); else gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tex, l, z);
          const state = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (state !== gl.FRAMEBUFFER_COMPLETE) throw new Error(`cannot read ${word(format)}: ${word(state)}`);
          if (type === gl.FLOAT) { const four = new Float32Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, four); part = name.includes('16') ? new Uint16Array(w * h * n) : new Float32Array(w * h * n); const as = name.includes('16') ? toHalf : (v) => v; for (let i = 0; i < w * h; i += 1) for (let k = 0; k < n; k += 1) part[i * n + k] = as(four[i * 4 + k]); }
          else { part = new Uint8Array(w * h * n); gl.readPixels(0, 0, w, h, f, type, part); }
        } else if (COPY[format]) {
          kept = COPY[format]; const flat = made.kind === gl.TEXTURE_2D, p = T.program(T.FULL, `${T.HEAD}uniform ${flat ? 'sampler2D' : made.kind === gl.TEXTURE_3D ? 'sampler3D' : 'sampler2DArray'} t; out vec4 c; void main() { c = texelFetch( t, ${flat ? 'ivec2( gl_FragCoord.xy )' : `ivec3( ivec2( gl_FragCoord.xy ), ${z} )`}, ${l} ); }`);
          const compare = gl.getTexParameter(made.kind, gl.TEXTURE_COMPARE_MODE), filter = [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].map((n) => gl.getTexParameter(made.kind, n)); gl.texParameteri(made.kind, gl.TEXTURE_COMPARE_MODE, gl.NONE); if (kept === 'depth32float') { gl.texParameteri(made.kind, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(made.kind, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
          gl.activeTexture(gl.TEXTURE1); const to = T.texture(gl.RGBA32F, w, h), f = T.onto(to); gl.activeTexture(gl.TEXTURE0); gl.useProgram(p); gl.viewport(0, 0, w, h); T.full(); const four = new Float32Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, four);
          gl.texParameteri(made.kind, gl.TEXTURE_COMPARE_MODE, compare); gl.texParameteri(made.kind, gl.TEXTURE_MIN_FILTER, filter[0]); gl.texParameteri(made.kind, gl.TEXTURE_MAG_FILTER, filter[1]); gl.deleteTexture(to); gl.deleteFramebuffer(f); gl.deleteProgram(p);
          if (kept === 'depth32float') part = four.filter((_, i) => i % 4 === 0); else if (kept === 'rgba16float') part = Uint16Array.from(four, toHalf); else part = four;
        } else throw new Error(`no way to read ${word(format)}`);
        const bytes = new Uint8Array(part.buffer); all ??= new Uint8Array(bytes.length * layers); all.set(bytes, bytes.length * z); per = bytes.length;
      }
      levels.push({ size: [w, h, layers], bytes: all, layer: per });
    }
    gl.deleteFramebuffer(fbo); const say = (n) => word(gl.getTexParameter(made.kind, n));
    return { kind: word(made.kind, 'TEXTURE'), was: word(format), format: kept, levels, sampler: { min: say(gl.TEXTURE_MIN_FILTER), mag: say(gl.TEXTURE_MAG_FILTER), s: say(gl.TEXTURE_WRAP_S), t: say(gl.TEXTURE_WRAP_T), r: say(gl.TEXTURE_WRAP_R), compare: gl.getTexParameter(made.kind, gl.TEXTURE_COMPARE_MODE) === gl.NONE ? '' : say(gl.TEXTURE_COMPARE_FUNC), aniso: gl.getTexParameter(made.kind, 0x84FE) ?? 1, lodMin: gl.getTexParameter(made.kind, gl.TEXTURE_MIN_LOD), lodMax: gl.getTexParameter(made.kind, gl.TEXTURE_MAX_LOD) } };
  }

  /** The depth of each of the four samples to the last bit: thirty halvings against the depth test, one sample after the other (the card lets the first 1, 2, 3 or 4 samples through). */
  function sampleDepths(gl, T, W, H, N) {
    return T.aside(({ draw }) => {
      const type = gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE); if (type !== gl.RENDERBUFFER) throw new Error('the depth lies in no renderbuffer');
      const depth = gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME), both = gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, gl.STENCIL_ATTACHMENT, gl.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE) !== gl.NONE;
      const colour = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, colour); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, N, gl.RGBA8, W, H);
      const many = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, many); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colour); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, both ? gl.DEPTH_STENCIL_ATTACHMENT : gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('the depth cannot be read');
      gl.activeTexture(gl.TEXTURE0); const hits = T.texture(gl.RGBA8, W, H), one = T.onto(hits), range = [0, 1].map(() => T.texture(gl.RG32UI, W, H)), into = range.map((t) => T.onto(t)), known = T.texture(gl.RGBA32F, W, H), knownF = T.onto(known);
      const ask = T.program(T.FULL, `${T.HEAD}uniform usampler2D range; out vec4 c; void main() { uvec2 r = texelFetch( range, ivec2( gl_FragCoord.xy ), 0 ).xy; gl_FragDepth = uintBitsToFloat( ( r.x + r.y + 1u ) / 2u ); c = vec4( 1.0 ); }`);
      const halve = T.program(T.FULL, `${T.HEAD}uniform usampler2D range; uniform sampler2D hits; uniform sampler2D known; uniform int s; out uvec2 c; void main() { ivec2 p = ivec2( gl_FragCoord.xy ); uvec2 r = texelFetch( range, p, 0 ).xy; uint m = ( r.x + r.y + 1u ) / 2u; float d = uintBitsToFloat( m ); int n = int( texelFetch( hits, p, 0 ).x * ${N}.0 + 0.5 ); vec4 k = texelFetch( known, p, 0 ); for ( int i = 0; i < s; i ++ ) if ( d <= k[ i ] ) n --; if ( r.x == r.y ) c = r; else if ( n > 0 ) c = uvec2( m, r.y ); else c = uvec2( r.x, m - 1u ); }`);
      const keep = T.program(T.FULL, `${T.HEAD}uniform usampler2D range; out vec4 c; void main() { c = vec4( uintBitsToFloat( texelFetch( range, ivec2( gl_FragCoord.xy ), 0 ).x ) ); }`);
      gl.viewport(0, 0, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, knownF); gl.clearBufferfv(gl.COLOR, 0, [9, 9, 9, 9]);
      for (let s = 0; s < N; s += 1) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, into[0]); gl.clearBufferuiv(gl.COLOR, 0, [0, 0x3f800000, 0, 0]); let now = 0;
        for (let i = 0; i < 31; i += 1) {
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, range[now]);
          gl.bindFramebuffer(gl.FRAMEBUFFER, many); gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.useProgram(ask); gl.uniform1i(gl.getUniformLocation(ask, 'range'), 0); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); if (s < N - 1) { gl.enable(gl.SAMPLE_COVERAGE); gl.sampleCoverage((s + 1) / N, false); } T.full(); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SAMPLE_COVERAGE);
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, many); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, one); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
          gl.bindFramebuffer(gl.FRAMEBUFFER, into[1 - now]); gl.useProgram(halve); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, hits); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, known); for (const [n, u] of [['range', 0], ['hits', 1], ['known', 2], ['s', s]]) gl.uniform1i(gl.getUniformLocation(halve, n), u); T.full(); now = 1 - now;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, knownF); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, range[now]); gl.useProgram(keep); gl.uniform1i(gl.getUniformLocation(keep, 'range'), 0); gl.colorMask(s === 0, s === 1, s === 2, s === 3); T.full(); gl.colorMask(true, true, true, true);
      }
      const four = new Float32Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, knownF); gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, four);
      for (const f of [many, one, ...into, knownF]) gl.deleteFramebuffer(f); for (const t of [hits, ...range, known]) gl.deleteTexture(t); gl.deleteRenderbuffer(colour); for (const p of [ask, halve, keep]) gl.deleteProgram(p); void draw;
      return four;
    });
  }

  /** The colour of one sample, exactly: the others are painted 0, one of them 0 to 3 of 255, and the card's own averages of the four tell the last two bits. The picture is spoiled by it. */
  function sampleColour(gl, T, W, H, N, s) {
    return T.aside(({ draw }) => {
      const flat = T.program(T.FULL, `${T.HEAD}uniform vec4 colour; out vec4 c; void main() { c = colour; }`), at = gl.getUniformLocation(flat, 'colour'); gl.useProgram(flat); gl.viewport(0, 0, W, H);
      const paint = (first, invert, v) => { gl.bindFramebuffer(gl.FRAMEBUFFER, draw); if (first <= 0 && !invert) return; if (first >= N && invert) return; gl.enable(gl.SAMPLE_COVERAGE); gl.sampleCoverage(first / N, invert); gl.uniform4f(at, v, v, v, v); T.full(); gl.disable(gl.SAMPLE_COVERAGE); };
      paint(s, false, 0); paint(s + 1, true, 0); const sum = new Uint16Array(W * H * 4), got = new Uint8Array(W * H * 4); gl.activeTexture(gl.TEXTURE0); const to = T.texture(gl.RGBA8, W, H), one = T.onto(to);
      for (let k = 0; k < N; k += 1) { if (s === N - 1) paint(1, false, k / 255); else paint(N - 1, true, k / 255); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, draw); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, one); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, one); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, got); for (let i = 0; i < sum.length; i += 1) sum[i] += got[i]; }
      gl.deleteFramebuffer(one); gl.deleteTexture(to); gl.deleteProgram(flat); const off = N === 4 ? 2 : 1; return Uint8Array.from(sum, (v) => Math.max(0, Math.min(255, v - off)));
    });
  }
  const smoothed = (gl, T, W, H) => T.aside(({ draw }) => { gl.activeTexture(gl.TEXTURE0); const to = T.texture(gl.RGBA8, W, H), one = T.onto(to); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, draw); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, one); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); const got = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, one); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, got); gl.deleteFramebuffer(one); gl.deleteTexture(to); return got; });

  const SAMPLERS = new Set([G.SAMPLER_2D, G.SAMPLER_3D, G.SAMPLER_CUBE, G.SAMPLER_2D_ARRAY, G.SAMPLER_2D_SHADOW, G.SAMPLER_CUBE_SHADOW, G.SAMPLER_2D_ARRAY_SHADOW, G.INT_SAMPLER_2D, G.UNSIGNED_INT_SAMPLER_2D, G.INT_SAMPLER_3D, G.UNSIGNED_INT_SAMPLER_3D]);
  const kindOfSampler = (t) => ([G.SAMPLER_2D, G.SAMPLER_2D_SHADOW, G.INT_SAMPLER_2D, G.UNSIGNED_INT_SAMPLER_2D].includes(t) ? G.TEXTURE_BINDING_2D : [G.SAMPLER_CUBE, G.SAMPLER_CUBE_SHADOW].includes(t) ? G.TEXTURE_BINDING_CUBE_MAP : [G.SAMPLER_3D, G.INT_SAMPLER_3D, G.UNSIGNED_INT_SAMPLER_3D].includes(t) ? G.TEXTURE_BINDING_3D : G.TEXTURE_BINDING_2D_ARRAY);
  function snapshot(gl, T, kind, a, files) {
    const get = (n) => gl.getParameter(n), p = get(gl.CURRENT_PROGRAM), row = { kind, count: 0, instances: 1 };
    if (kind === 'drawElements') [row.mode, row.count, row.index, row.offset] = [word(a[0]), a[1], a[2] === gl.UNSIGNED_INT ? 'uint32' : 'uint16', a[3]]; else if (kind === 'drawArrays') [row.mode, row.first, row.count] = [word(a[0]), a[1], a[2]]; else if (kind === 'drawElementsInstanced') [row.mode, row.count, row.index, row.offset, row.instances] = [word(a[0]), a[1], a[2] === gl.UNSIGNED_INT ? 'uint32' : 'uint16', a[3], a[4]]; else [row.mode, row.first, row.count, row.instances] = [word(a[0]), a[1], a[2], a[3]];
    if (a[0] === gl.POINTS) row.mode = 'POINTS'; if (a[0] === gl.LINES) row.mode = 'LINES'; if (a[0] === gl.TRIANGLES) row.mode = 'TRIANGLES';
    const func = (n) => { const v = get(n); return v === 0 ? 'ZERO' : v === 1 ? 'ONE' : word(v); };
    row.state = { blend: gl.isEnabled(gl.BLEND) && { rgb: [func(gl.BLEND_SRC_RGB), func(gl.BLEND_DST_RGB), word(get(gl.BLEND_EQUATION_RGB))], a: [func(gl.BLEND_SRC_ALPHA), func(gl.BLEND_DST_ALPHA), word(get(gl.BLEND_EQUATION_ALPHA))] }, depthTest: gl.isEnabled(gl.DEPTH_TEST) && word(get(gl.DEPTH_FUNC)), depthWrite: get(gl.DEPTH_WRITEMASK), cull: gl.isEnabled(gl.CULL_FACE) && word(get(gl.CULL_FACE_MODE)), front: word(get(gl.FRONT_FACE)), mask: get(gl.COLOR_WRITEMASK), stencil: gl.isEnabled(gl.STENCIL_TEST), offset: gl.isEnabled(gl.POLYGON_OFFSET_FILL) && [get(gl.POLYGON_OFFSET_FACTOR), get(gl.POLYGON_OFFSET_UNITS)], alphaToCoverage: gl.isEnabled(gl.SAMPLE_ALPHA_TO_COVERAGE), coverage: gl.isEnabled(gl.SAMPLE_COVERAGE), scissor: gl.isEnabled(gl.SCISSOR_TEST) && [...get(gl.SCISSOR_BOX)], view: [...get(gl.VIEWPORT)], range: [...get(gl.DEPTH_RANGE)], samples: get(gl.SAMPLES) };
    const [vs, fs] = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((t) => gl.getShaderSource(gl.getAttachedShaders(p).find((s) => gl.getShaderParameter(s, gl.SHADER_TYPE) === t))); row.program = files.program(p, vs, fs);
    if (gl.getProgramParameter(p, gl.ACTIVE_UNIFORM_BLOCKS)) throw new Error('uniform blocks are not taken');
    row.uniforms = []; row.textures = [];
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i += 1) {
      const { name, size, type } = gl.getActiveUniform(p, i), base = name.replace(/\[0\]$/, '');
      for (let k = 0; k < size; k += 1) {
        const one = size > 1 || name.endsWith('[0]') ? `${base}[${k}]` : name, v = gl.getUniform(p, gl.getUniformLocation(p, one));
        if (SAMPLERS.has(type)) { const unit = get(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0 + v); const tex = get(kindOfSampler(type)), sampler = get(gl.SAMPLER_BINDING); gl.activeTexture(unit); if (sampler) throw new Error('sampler objects are not taken'); row.textures.push({ name: one, type: word(type), texture: tex ? files.texture(tex) : null, unit: v }); }
        else row.uniforms.push({ name: one, type: word(type), value: ArrayBuffer.isView(v) ? [...v] : Array.isArray(v) ? v : [v] });
      }
    }
    row.attributes = [];
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i += 1) {
      const { name, type } = gl.getActiveAttrib(p, i); if (name.startsWith('gl_')) { row.attributes.push({ name, builtin: true }); continue; }
      const at = gl.getAttribLocation(p, name), va = (n) => gl.getVertexAttrib(at, n), one = { name, type: word(type), location: at };
      if (va(gl.VERTEX_ATTRIB_ARRAY_ENABLED)) Object.assign(one, { buffer: files.buffer(va(gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)), size: va(gl.VERTEX_ATTRIB_ARRAY_SIZE), of: word(va(gl.VERTEX_ATTRIB_ARRAY_TYPE)), normalized: va(gl.VERTEX_ATTRIB_ARRAY_NORMALIZED), stride: va(gl.VERTEX_ATTRIB_ARRAY_STRIDE), offset: gl.getVertexAttribOffset(at, gl.VERTEX_ATTRIB_ARRAY_POINTER), divisor: va(gl.VERTEX_ATTRIB_ARRAY_DIVISOR), integer: va(gl.VERTEX_ATTRIB_ARRAY_INTEGER) }); else one.fixed = [...va(gl.CURRENT_VERTEX_ATTRIB)];
      row.attributes.push(one);
    }
    if (kind.startsWith('drawElements')) row.indices = files.buffer(get(gl.ELEMENT_ARRAY_BUFFER_BINDING), gl.ELEMENT_ARRAY_BUFFER);
    return row;
  }

  async function take(gl, draw, { water, name, put }) {
    const T = tools(gl), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; const kinds = ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'];
    /** One picture; `first(n, a)` is called before the first draw of the nth row of water draws, `each` before every one, `last(n)` after the row's last (at the next other draw to the same target). */
    const watch = ({ first, each, last }) => {
      let rows = 0, open = false, ours = false; const own = (work) => { ours = true; try { work(); } finally { ours = false; } }, shut = () => { if (open) { open = false; own(() => last?.(rows - 1)); } };
      for (const k of kinds) gl[k] = function (...a) { if (!ours) { if (water() && a[k === 'drawArrays' || k === 'drawArraysInstanced' ? 2 : 1] > 0) own(() => { if (!open) { open = true; rows += 1; first?.(rows - 1); } each?.(rows - 1, k, a); }); else shut(); } return P[k].apply(gl, a); };
      for (const k of ['clear', 'blitFramebuffer', 'bindFramebuffer']) gl[k] = function (...a) { if (!ours && open && (k !== 'bindFramebuffer' || a[1] !== gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING))) shut(); return P[k].apply(gl, a); };
      try { draw(); shut(); } finally { for (const k of [...kinds, 'clear', 'blitFramebuffer', 'bindFramebuffer']) delete gl[k]; }
      return rows;
    };
    const kept = { textures: [], buffers: [], programs: [] }, seen = new Map(), written = new Set();
    // A texture is read once a picture: the water's draws lie after every pass that makes one.
    const files = {
      program: (p, vs, fs) => { if (!seen.has(p)) { seen.set(p, kept.programs.length); kept.programs.push({ vs, fs }); } return seen.get(p); },
      texture: (t) => { if (!seen.has(t)) { seen.set(t, kept.textures.length); kept.textures.push(T.aside(() => readTexture(gl, T, t))); } return seen.get(t); },
      buffer: (b, target) => { if (!seen.has(b)) { seen.set(b, kept.buffers.length); const bind = target ?? gl.COPY_READ_BUFFER, was = gl.getParameter(gl.COPY_READ_BUFFER_BINDING); if (!target) gl.bindBuffer(bind, b); const bytes = new Uint8Array(gl.getBufferParameter(bind, gl.BUFFER_SIZE)); gl.getBufferSubData(bind, 0, bytes); if (!target) gl.bindBuffer(bind, was); kept.buffers.push(bytes); } return seen.get(b); },
    };
    const rows = []; let W2 = 0, H2 = 0, samples = 0;
    watch({ first: (n) => { const v = gl.getParameter(gl.VIEWPORT); [W2, H2] = [v[2], v[3]]; samples = gl.getParameter(gl.SAMPLES); rows[n] = { draws: [], before: smoothed(gl, T, W2, H2) }; }, each: (n, k, a) => rows[n].draws.push(snapshot(gl, T, k, a, files)), last: (n) => { rows[n].after = smoothed(gl, T, W2, H2); } });
    const file = async (bytes) => { const id = await digest(bytes); if (!written.has(id)) { written.add(id); await put(`${id}.bin`, bytes); } return id; };
    const same = async (a, b) => (await digest(a)) === (await digest(b)); let steady = true;
    for (const [n, row] of rows.entries()) {
      watch({ first: (m) => { if (m === n) row.depth = sampleDepths(gl, T, W2, H2, samples); }, last: (m) => { if (m === n) row.again = smoothed(gl, T, W2, H2); } }); steady &&= await same(row.again, row.after); delete row.again;
      row.colours = []; for (let s = 0; s < samples; s += 1) watch({ first: (m) => { if (m === n) row.colours.push(sampleColour(gl, T, W2, H2, samples, s)); } });
      // The four samples must add up to the picture the card made of them.
      let off = 0; for (let i = 0; i < row.before.length; i += 1) { let sum = 0; for (const c of row.colours) sum += c[i]; const d = Math.abs(sum / samples - row.before[i]); if (d > off) off = d; } row.off = off;
    }
    draw();
    const manifest = { name, size: [W2, H2], samples, canvas: [W, H], steady, programs: kept.programs, textures: [], buffers: [], rows: [] };
    for (const { levels, ...rest } of kept.textures) manifest.textures.push({ ...rest, levels: await Promise.all(levels.map(async (l) => ({ size: l.size, layer: l.layer, file: await file(l.bytes) }))) });
    for (const b of kept.buffers) manifest.buffers.push({ bytes: b.length, file: await file(b) });
    for (const r of rows) manifest.rows.push({ draws: r.draws, before: await file(r.before), after: await file(r.after), depth: await file(new Uint8Array(r.depth.buffer)), colours: await Promise.all(r.colours.map(file)), off: r.off });
    await put(`${name}.json`, new TextEncoder().encode(JSON.stringify(manifest)));
    return manifest;
  }
  return { take };
})();
