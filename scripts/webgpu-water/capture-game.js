// Evaluated at a held step of `surfMovie` ($HOLD, $REC filled in by capture.mjs): what the water's programs are called in this game, and one picture of it.
(async () => {
  const D = breaklineDiagnostics, R = D.renderer, gl = R.getContext(), camera = movieHold.camera, own = R.renderBufferDirect; let key = '';
  R.renderBufferDirect = (c, s, g, m, o, group) => { key = String(m.customProgramCacheKey?.() ?? ''); own.call(R, c, s, g, m, o, group); key = ''; };
  const put = async (name, bytes) => { const a = await fetch(`http://127.0.0.1:$REC/upload?name=${name}`, { method: 'POST', body: bytes }); if (!a.ok) throw new Error(`not kept: ${name}`); };
  try {
    const from = performance.now(), m = await waterCapture.take(gl, () => D.renderView(camera), { name: 'moment-$HOLD', put, water: () => /^breakline-(water-surface|far-field-ocean|spilling-curl|lip)/.test(key) });
    D.renderView(camera); const picture = await new Promise((done) => R.domElement.toBlob(done, 'image/png')); await put('picture-$HOLD.png', await picture.arrayBuffer());
    return JSON.stringify({ seconds: Math.round((performance.now() - from) / 1000), size: m.size, samples: m.samples, steady: m.steady, glError: gl.getError(), programs: m.programs.map((p) => [p.vs, p.fs].map((t) => t.split('\n').length)), rows: m.rows.map((r) => ({ off: r.off, draws: r.draws.map((d) => `${d.program}:${d.kind} ${d.mode} ${d.count}x${d.instances} u${d.uniforms.length} t${d.textures.length} a${d.attributes.length} ${JSON.stringify(d.state)}`) })), textures: m.textures.map((t) => `${t.kind.slice(8)} ${t.was} ${t.format} ${t.levels[0].size} ${t.levels.length} levels ${t.sampler.min} ${t.sampler.mag} ${t.sampler.s} ${t.sampler.compare} a${t.sampler.aniso}`), buffers: m.buffers.map((b) => b.bytes) });
  } finally { R.renderBufferDirect = own; }
})()
