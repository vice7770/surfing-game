// The light's parts taken out one by one in the running page (dev only): run by the M1's `moments.mjs --script=parts.js`, whose arm then names the tests of `arms-parts.mjs`.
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
  // The programs' texts, as they are and with the change: how many of them it reached.
  H.reach = (test) => { const undo = test(); D.renderView(H.camera); const n = H.changed; undo(); D.renderView(H.camera); return n; };
  const text = (from, to, part = 'fragmentShader') => (s) => { s[part] = s[part].split(from).join(to); };
  const both = (...edits) => (s) => { for (const e of edits) e(s); };
  const map = () => { for (const m of lit) { const u = R.properties?.get?.(m)?.uniforms; if (u?.moodRippleTile) return u.moodRippleTile.value; } return undefined; };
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
return Object.fromEntries(Object.entries(H.parts_).map(([name, test]) => [name, H.reach(test)]));
