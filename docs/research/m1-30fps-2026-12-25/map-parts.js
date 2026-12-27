// For moments.mjs --script=, with an arm that has `mediumLight=on&lightThrift=map` or `all`: what the small map of the light costs, its making and its reading apart.
// The arm's tests: `H.unmade()` (the map stays as it is and isn't worked out again) and `await H.reads(3)` (only the first three of the five sheets are read; 0: none).
if (!H.reads) {
  const seen = new Set(), wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let keep = 5;
  H.scene.traverse((o) => { for (const m of [o.material].flat()) {
    if (!m?.onBeforeCompile || seen.has(m)) continue;
    seen.add(m);
    const compile = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = function (shader, renderer) {
      compile.call(this, shader, renderer);
      if (keep < 5) shader.fragmentShader = shader.fragmentShader.replace(/textureLod\( moodMap, vec3\( place, (\d)\.0 \), 0\.0 \)/g, (read, sheet) => { if (+sheet < keep) return read; H.changed += 1; return 'vec4( 0.4 )'; });
    };
    m.customProgramCacheKey = function () { return key.call(this) + (keep < 5 ? `#${keep}` : ''); };
  } });
  const again = () => { for (const m of seen) m.needsUpdate = true; D.renderView(H.camera); };
  H.reads = async (n) => { keep = n; H.changed = 0; again(); await wait(80); D.renderView(H.camera); await wait(80); return () => { keep = 5; again(); }; };
  H.unmade = () => { const render = R.render; H.skipped = 0; R.render = function (scene, camera) { if (scene.children?.[0]?.material?.name === 'mood-map') { H.skipped += 1; return undefined; } return render.call(this, scene, camera); }; return () => { R.render = render; }; };
}
const out = {}, whole = (H.pixels(), H.pixels());
for (const n of [3, 0]) { const undo = await H.reads(n); H.pixels(); const d = H.differ(whole, H.pixels()); out[`${n} sheets read`] = `${H.changed} readings left out; off by more than 2 at ${(100 * d.over2 / d.points).toFixed(1)} %`; undo(); }
{ const undo = H.unmade(); H.pixels(); out['not made again'] = `${H.skipped} makings left out; ${H.differ(whole, H.pixels()).any} points differ`; undo(); }
H.pixels(); out['as before again'] = H.differ(whole, H.pixels()).any;
const gl = R.getContext(); out['programs that do not run'] = R.info.programs.filter((p) => !gl.getProgramParameter(p.program, gl.LINK_STATUS)).length;
return out;
