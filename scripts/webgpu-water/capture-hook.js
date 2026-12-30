// Runs before the game's own scripts (Page.addScriptToEvaluateOnNewDocument). WebGL 2 cannot be asked for a texture's size and format, so every allocation is written down;
// nothing else happens until `waterCapture.take()` is called in a held picture. Dev only; the game is not changed.
(() => {
  const P = WebGL2RenderingContext.prototype, G = WebGL2RenderingContext, own = {};
  const bindingOf = { [G.TEXTURE_2D]: G.TEXTURE_BINDING_2D, [G.TEXTURE_3D]: G.TEXTURE_BINDING_3D, [G.TEXTURE_2D_ARRAY]: G.TEXTURE_BINDING_2D_ARRAY, [G.TEXTURE_CUBE_MAP]: G.TEXTURE_BINDING_CUBE_MAP };
  const kindOf = (t) => (t >= G.TEXTURE_CUBE_MAP_POSITIVE_X && t <= G.TEXTURE_CUBE_MAP_NEGATIVE_Z ? G.TEXTURE_CUBE_MAP : t);
  const tell = (gl, t, fill) => { const kind = kindOf(t), tex = gl.getParameter(bindingOf[kind]); if (tex) { tex.__made ??= { kind, levels: [] }; fill(tex.__made); } };
  const wrap = (name, before) => { own[name] = P[name]; P[name] = function (...a) { before(this, a); return own[name].apply(this, a); }; };
  wrap('texStorage2D', (gl, [t, n, f, w, h]) => tell(gl, t, (m) => { m.format = f; m.levels = Array.from({ length: n }, (_, i) => [Math.max(1, w >> i), Math.max(1, h >> i), 1]); }));
  wrap('texStorage3D', (gl, [t, n, f, w, h, d]) => tell(gl, t, (m) => { m.format = f; m.levels = Array.from({ length: n }, (_, i) => [Math.max(1, w >> i), Math.max(1, h >> i), t === G.TEXTURE_3D ? Math.max(1, d >> i) : d]); }));
  wrap('texImage2D', (gl, a) => tell(gl, a[0], (m) => { m.format = a[2]; const s = a.length > 6 ? [a[3], a[4]] : [a[5]?.videoWidth ?? a[5]?.naturalWidth ?? a[5]?.width, a[5]?.videoHeight ?? a[5]?.naturalHeight ?? a[5]?.height]; m.levels[a[1]] = [...s, 1]; m.asked = a.length > 6 ? [a[6], a[7]] : [a[3], a[4]]; }));
  wrap('texImage3D', (gl, a) => tell(gl, a[0], (m) => { m.format = a[2]; m.levels[a[1]] = [a[3], a[4], a[5]]; m.asked = [a[7], a[8]]; }));
  wrap('generateMipmap', (gl, [t]) => tell(gl, t, (m) => { const [w, h, d] = m.levels[0] ?? [1, 1, 1]; for (let i = 1; Math.max(w, h) >> i; i += 1) m.levels[i] ??= [Math.max(1, w >> i), Math.max(1, h >> i), m.kind === G.TEXTURE_3D ? Math.max(1, d >> i) : d]; }));
  for (const name of ['compressedTexImage2D', 'compressedTexSubImage2D', 'compressedTexImage3D', 'compressedTexSubImage3D']) wrap(name, (gl, [t]) => tell(gl, t, (m) => { m.compressed = true; }));
})();
