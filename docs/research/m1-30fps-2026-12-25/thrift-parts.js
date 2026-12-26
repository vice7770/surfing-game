// For moments.mjs --script=, with an arm that has `mediumLight=on&lightThrift=all` (claude/medium-ocean): what is left of the light's price, part by part. The arm's tests call `await H.cut('<name>')`.
// Each cut is a change of the program's own text, so it says so when the text is not there any more, and when a program does not run.
if (!H.cut) {
  const S = { edit: undefined, name: '', hits: 0, seen: new Set() }, V = 'vertexShader', F = 'fragmentShader', wait = (ms) => new Promise((done) => setTimeout(done, ms));
  H.scene.traverse((o) => { for (const m of [o.material].flat()) if (m?.customProgramCacheKey && !S.seen.has(m)) {
    const compile = m.onBeforeCompile, key = m.customProgramCacheKey; if (!key.call(m).includes('-mood')) continue;
    S.seen.add(m);
    m.onBeforeCompile = function (shader, renderer) { compile.call(this, shader, renderer); S.edit?.(shader); };
    m.customProgramCacheKey = function () { return key.call(this) + S.name; };
  } });
  const swap = (part, from, to) => (shader) => { if (shader[part].includes(from)) { S.hits += 1; shader[part] = shader[part].split(from).join(to); } };
  const all = (...edits) => (shader) => { for (const edit of edits) edit(shader); };
  const read = (name) => swap(F, `vec4 ${name} = textureGrad( moodRippleTile,`, `vec4 ${name} = vec4( 0.0 ); if ( false ) ${name} = textureGrad( moodRippleTile,`);
  const varyings = [['vec4', 'vMoodH', '0.0'], ['vec2', 'vMoodDip', '1.0'], ['vec3', 'vMoodSun', '1.0'], ['vec3', 'vMoodSky', '1.0'], ['vec3', 'vMoodBack', '0.0'], ['vec3', 'vMoodSunTilt', '1.0'], ['vec3', 'vMoodBackTilt', '0.0'], ['float', 'vMoodHid', '0.0']];
  const plain = (names) => all(...varyings.filter(([, name]) => names.includes(name)).flatMap(([type, name, value]) => [V, F].map((part) => swap(part, `varying ${type} ${name};`, `${type} ${name} = ${type}( ${value} );`))));
  const cuts = {
    'no ripples': all(read('x'), read('y'), swap(F, 'if ( moodFar > 32.0 ) {', 'if ( false ) {')),
    'no far ripples': swap(F, 'if ( moodFar > 32.0 ) {', 'if ( false ) {'),
    'one reading for two': swap(F, 'vec4 y = textureGrad( moodRippleTile,', 'vec4 y = x; if ( false ) y = textureGrad( moodRippleTile,'),
    'no sums at the corners': swap(V, 'if ( moodSeen.w > -', 'if ( false && moodSeen.w > -'),
    'nothing handed on from the corners': plain(varyings.map(([, name]) => name)),
    'no second slope at the corners': all(swap(V, 'moodCorner( moodInto( moodSlope + 0.2 * moodDip, moodV ), vMoodSunTilt, moodSpare, vMoodBackTilt );', 'vMoodSunTilt = vMoodSun; vMoodBackTilt = vMoodBack;'), plain(['vMoodSunTilt', 'vMoodBackTilt'])),
    'no wind chop near': swap(F, 'if ( moodNear > 0.0 ) waterChopStats(', 'if ( false ) waterChopStats('),
  };
  const put = async (name) => { S.edit = cuts[name]; S.name = name ? `#${name}` : ''; S.hits = 0; for (const m of S.seen) m.needsUpdate = true; D.water.update?.(); for (let i = 0; i < 2; i += 1) { D.renderView(H.camera); await wait(60); } };
  H.found = {};
  H.cut = async (name) => { await put(name); H.found[name] ??= S.hits; return () => { S.edit = undefined; S.name = ''; for (const m of S.seen) m.needsUpdate = true; D.renderView(H.camera); }; };
  H.cuts = Object.keys(cuts); H.materials = S.seen.size;
}
const out = { materials: H.materials }, whole = (H.pixels(), H.pixels());
for (const name of H.cuts) { const undo = await H.cut(name); H.pixels(); const d = H.differ(whole, H.pixels()); out[name] = `changed in ${H.found[name]} programs; off by more than 2 at ${(100 * d.over2 / d.points).toFixed(1)} %, mean ${d.mean}`; undo(); }
H.pixels(); out['as before again'] = H.differ(whole, H.pixels()).any;
const gl = R.getContext(); out['programs that do not run'] = R.info.programs.filter((p) => !gl.getProgramParameter(p.program, gl.LINK_STATUS)).map((p) => String(p.cacheKey).match(/#[^-]*/)?.[0] ?? p.name).slice(0, 4);
return out;
