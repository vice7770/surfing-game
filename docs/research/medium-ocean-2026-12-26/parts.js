// The light's parts taken out one by one in the running page (dev only): run by the M1's `moments.mjs --script=parts.js`, whose arms and tests are `arms-parts.json`.
// `H.water(name, edit)`: one change of the text of every program that carries the big-wave light (tank, wall, calm tiles, edge band, far sea); undone by the function it gives back.
if (!H.water) {
  const seen = new Set(), lit = new Set();
  let change, label = '';
  const adopt = () => H.scene.traverse((o) => {
    for (const m of [o.material].flat()) {
      if (!m || seen.has(m) || !m.onBeforeCompile) continue;
      seen.add(m);
      const compile = m.onBeforeCompile, key = m.customProgramCacheKey;
      m.onBeforeCompile = function (shader, renderer) {
        compile.call(this, shader, renderer);
        if (!shader.fragmentShader.includes('moodSun')) return;
        lit.add(this);
        if (!change) return;
        const was = shader.fragmentShader + shader.vertexShader;
        change(shader);
        if (shader.fragmentShader + shader.vertexShader !== was) H.changed = (H.changed ?? 0) + 1;
      };
      m.customProgramCacheKey = function () { return key.call(this) + label; };
      m.needsUpdate = true;
    }
  });
  adopt();
  D.renderView(H.camera);
  const again = () => { for (const m of lit) m.needsUpdate = true; };
  H.water = (name, edit) => { change = edit; label = `#${name}`; H.changed = 0; again(); return () => { change = undefined; label = ''; again(); }; };
  const text = (from, to, part = 'fragmentShader') => (s) => { s[part] = s[part].split(from).join(to); };
  // How finely the ripple map is read along a flat view: a value of the map itself, so no program changes.
  let map;
  { const change_ = change; change = (shader) => { map ??= shader.uniforms.moodRippleTile?.value; }; label = '#map'; again(); D.renderView(H.camera); change = change_; label = ''; again(); D.renderView(H.camera); }
  H.sharp = (n) => { const was = map.anisotropy; map.anisotropy = n; map.needsUpdate = true; return () => { map.anisotropy = was; map.needsUpdate = true; }; };
  H.parts_ = {
    'one phase of the ripples': () => H.water('phase', (s) => { s.fragmentShader = s.fragmentShader.replace(/vec4 y = textureGrad\([^;]*;/, 'vec4 y = x;'); }),
    'two ripple layers': () => H.water('two', text('for ( int k = 0; k < 3; k ++ )', 'for ( int k = 0; k < 2; k ++ )')),
    'no ripple layer': () => H.water('none', text('for ( int k = 0; k < 3; k ++ )', 'for ( int k = 0; k < 0; k ++ )')),
    'no wind chop': () => H.water('chop', text('if ( moodNear > 0.0 ) waterChopStats', 'if ( false ) waterChopStats')),
    'no mirror of the wave': () => H.water('mirror', (s) => { s.fragmentShader = s.fragmentShader.replace(/if \( face > 0\.0 \) moodMirror = /, 'if ( false ) moodMirror = '); }),
    'no light at the corners': () => H.water('corners', text('if ( moodSeen.w > -', 'if ( false && moodSeen.w > -', 'vertexShader')),
    'one light at the corners, not three': () => H.water('corner1', (s) => {
      s.vertexShader = s.vertexShader.replace(/moodCorner\( moodInto\( moodSlope \+ [^;]*;/, 'vMoodSunTilt = vMoodSun; vMoodBackTilt = vMoodBack;').replace('if ( moodPast < 0.0 )', 'if ( false )'); }),
  };
}
// How many programs each part's change reached (0: it did nothing), and what the picture differs by at the most and in the mean, of 255.
const whole = H.pixels(), reach = {};
for (const [name, test] of [...Object.entries(H.parts_), ['anisotropy 2', () => H.sharp(2)]]) {
  H.changed = 0;
  const undo = test(), { most, mean } = H.differ(whole, H.pixels());
  reach[name] = { programs: H.changed, most, mean };
  undo();
}
reach['all as before'] = H.differ(whole, H.pixels()).any;
reach.broken = R.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).length;
return reach;
