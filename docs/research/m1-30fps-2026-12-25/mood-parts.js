// For moments.mjs --script=... --timed --rounds=0 --shots=<folder>: what each part of the High ocean's light costs one picture on Medium, in a held moment of one and the same sea.
// `today`: Medium as it is. `whole`: the same with `?glitter=on`, which brings the big-wave light (`?waterMood=bold`) with it. The rest: `whole` without one part, by a change of its program's text.
// A part whose text is not there any more is told as "not found", and one whose program does not run as such: a sea that is not drawn costs nothing and would look like the best saving of all.
const wait = (ms) => new Promise((done) => setTimeout(done, ms)), middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], out = {};
const glitter = window.waterGlitter;
if (!glitter) return { stopped: 'no window.waterGlitter in this build' };
const settle = async (n = 3) => { for (let i = 0; i < n; i += 1) { D.renderView(H.camera); await wait(120); } };
glitter({ on: true }); await settle();
// Every material that draws this light: the sea's meshes, the steep wall's, the far sea.
const S = window.__mood ??= { edit: undefined, name: '', hits: 0, uniforms: new Set(), seen: new Set(), found: {}, broken: {}, known: new Set() };
const hook = () => { let n = 0; H.scene.traverse((o) => { for (const m of [o.material].flat()) if (m?.customProgramCacheKey && !S.seen.has(m)) {
  const compile = m.onBeforeCompile, key = m.customProgramCacheKey; if (!key.call(m).includes('-mood')) continue;
  S.seen.add(m); n += 1;
  m.onBeforeCompile = function (shader, renderer) { compile.call(this, shader, renderer); if (shader.uniforms.moodRippleTile) S.uniforms.add(shader.uniforms); if (S.edit) S.edit(shader); };
  m.customProgramCacheKey = function () { return key.call(this) + S.name; }; } }); return n; };
hook();
const again = () => { for (const m of S.seen) m.needsUpdate = true; D.water.update?.(); };
S.name = '#whole'; again(); await settle();
const swap = (part, from, to) => (shader) => { const text = shader[part]; if (text.includes(from)) { S.hits += 1; shader[part] = text.split(from).join(to); } };
const V = 'vertexShader', F = 'fragmentShader';
const tile = () => S.tile ??= [...S.uniforms].map((u) => u.moodRippleTile.value).find(Boolean);
const filter = (n) => () => { const t = tile(); if (!t) return; S.hits += 1; if (t.anisotropy !== n) { t.anisotropy = n; t.needsUpdate = true; } };
// Several changes at once.
const all = (...edits) => (shader) => { for (const edit of edits) edit(shader); };
// Level water gives 1, 1 and 0 for every ray, so where the slope here and the three down the profile are all small nothing is summed.
const level = (steep) => swap(V, '  moodThrough( ray, waterMoodLight.x', `  if ( all( lessThan( abs( moodM ), vec4( ${steep} ) ) ) ) { fromSun = fromSky = vec3( 1.0 ); fromBack = vec3( 0.0 ); return; }\n  moodThrough( ray, waterMoodLight.x`);
// Whether the mirror's ray meets the wave: asked at the corners, for it hangs on the wave's own slope and not on the ripples.
const mirror = (shader) => {
  const own = /float moodHidden\( vec3 ray, float eyeDistance \) \{[\s\S]*?\n\}/.exec(shader[F])?.[0], ask = 'moodHidden( moodAway, distance( vWaterWorld, cameraPosition ) )', end = '  vMoodSunTilt = 2.0 * vMoodSun - vMoodSunTilt;';
  if (!own || !shader[F].includes(ask) || !shader[V].includes('  vMoodH = moodH;')) return;
  S.hits += 1;
  shader[F] = 'varying float vMoodHid;\n' + shader[F].replace(ask, 'vMoodHid'); // at the top: it is asked in a function before main
  shader[V] = shader[V].replace('void main() {', `varying float vMoodHid;\n${own}\nvoid main() {\nvMoodHid = 0.0;`)
    .replace('  vMoodH = moodH;', '  vMoodH = moodH;\n  { vec3 moodUp = normalize( vec3( -moodSlope.x, 1.0, -moodSlope.y ) ); moodUp = normalize( moodUp + moodV * max( 0.0, 0.06 - dot( moodUp, moodV ) ) ); vMoodHid = moodHidden( reflect( -moodV, moodUp ), distance( vWaterWorld, cameraPosition ) ); }');
};
// The ripple picture in whole numbers of 8 bits: slopes of -0.5 to 0.5, their squares up to 0.25.
const bytes = (shader) => { if (!shader[F].includes('textureGrad( moodRippleTile,') || shader[F].includes('vec4 moodTap(')) return; S.hits += 1; small();
  const own = 'uniform sampler2D moodRippleTile;'; // the streaks on the face read it too, so the function stands right behind it
  shader[F] = shader[F].split('textureGrad( moodRippleTile,').join('moodTap(').replace(own, `${own}\nvec4 moodTap( vec2 at, vec2 gx, vec2 gy ) { vec4 t = textureGrad( moodRippleTile, at, gx, gy ); return vec4( t.xy - 0.5, 0.25 * t.zw ); }`);
  shader.uniforms.moodRippleTile = { value: S.small }; }; // the same sampler: these programs have none to spare
const half = (h) => { const e = (h >> 10) & 31, m = h & 1023, v = e === 0 ? m / 1024 * 2 ** -14 : (1 + m / 1024) * 2 ** (e - 15); return h & 32768 ? -v : v; };
const small = () => S.small ??= (() => { const t = tile(), from = t.image.data, to = new Uint8Array(from.length); for (let i = 0; i < from.length; i += 1) to[i] = Math.round(255 * Math.min(1, Math.max(0, i % 4 < 2 ? half(from[i]) + 0.5 : half(from[i]) * 4)));
  const b = t.clone(); b.source = new t.source.constructor({ data: to, width: t.image.width, height: t.image.height }); b.type = 1009; b.internalFormat = null; b.needsUpdate = true; return b; })();
const fewer = (n) => () => { const t = S.small; if (t && t.anisotropy !== n) { t.anisotropy = n; t.needsUpdate = true; } };
const parts = {
  'today': { glitter: { on: false } },
  'whole': {},
  'whole again': {},
  'no light sums at the corners': { edit: swap(V, 'if ( moodSeen.w > -', 'if ( false && moodSeen.w > -') },
  'corners: no second side': { edit: swap(V, 'if ( moodPast < 0.0 ) {', 'if ( false ) {') },
  'ripples: filter 4 for 8': { set: filter(4) },
  'ripples: filter 2 for 8': { set: filter(2) },
  'ripples: filter 1 for 8': { set: filter(1) },
  'ripples: one reading for two': { edit: swap(F, 'vec4 y = textureGrad( moodRippleTile,', 'vec4 y = x; if ( false ) y = textureGrad( moodRippleTile,') },
  'ripples: one reading where the water runs below 0.1 m/s': { edit: swap(F, 'vec4 y = textureGrad( moodRippleTile,', 'vec4 y = x; if ( dot( flow, flow ) > 0.01 ) y = textureGrad( moodRippleTile,') },
  'ripples: two layers for three': { edit: swap(F, 'for ( int k = 0; k < 3; k ++ ) {\n    int layer = k == 2', 'for ( int k = 0; k < 2; k ++ ) {\n    int layer = k == 2') },
  'no ripples': { edit: swap(F, 'for ( int k = 0; k < 3; k ++ ) {\n    int layer = k == 2', 'for ( int k = 0; k < 0; k ++ ) {\n    int layer = k == 2') },
  'no wind chop near': { edit: swap(F, 'if ( moodNear > 0.0 ) waterChopStats(', 'if ( false ) waterChopStats(') },
  'no wave in the mirror': { edit: swap(F, 'if ( face > 0.0 ) moodMirror = mix(', 'if ( false ) moodMirror = mix(') },
  'glitter: no screen part': { glitter: { on: true, screen: false } },
    'corners: level water below 0.05 asks nothing': { edit: level('0.05') },
  'corners: level water below 0.1 asks nothing': { edit: level('0.1') },
  'corners: past 80 m asks nothing': { edit: swap(V, 'if ( moodSeen.w > -', 'if ( moodSeen.w < 80.0 && moodSeen.w > -') },
  'corners: three steps for five': { edit: all(swap(V, 'const float steps[ 5 ] = float[ 5 ]( 0.35, 0.95, 2.0, 3.9, 7.0 );', 'const float steps[ 3 ] = float[ 3 ]( 0.6, 2.0, 7.0 );'), swap(V, 'for ( int i = 0; i < 5; i ++ ) {', 'for ( int i = 0; i < 3; i ++ ) {')) },
  'corners: one ray for two': { edit: swap(V, 'moodCorner( moodInto( moodSlope + 0.2 * moodDip, moodV ), vMoodSunTilt, moodSpare, vMoodBackTilt );', 'vMoodSunTilt = vMoodSun; vMoodBackTilt = vMoodBack;') },
  'corners: the heights only': { edit: swap(V, '  moodThrough( ray, waterMoodLight.x', '  fromSun = fromSky = vec3( 1.0 ); fromBack = vec3( 0.0 ); if ( false ) moodThrough( ray, waterMoodLight.x') },
  'mirror asked at the corners': { edit: mirror },
  'ripples in 8 bits': { edit: bytes },
  'ripples in 8 bits, filter 2': { edit: bytes, name: 'ripples in 8 bits', set: fewer(2) },
  'together: 8 bits, filter 2, level 0.1, mirror at the corners': { edit: all(bytes, level('0.1'), mirror), set: fewer(2) },
  'together, and one reading for two': { edit: all(swap(F, 'vec4 y = textureGrad( moodRippleTile,', 'vec4 y = x; if ( false ) y = textureGrad( moodRippleTile,'), bytes, level('0.1'), mirror), set: fewer(2) },
};
const only = options.parts2 ? options.parts2.split(',') : undefined;
const names = Object.keys(parts).filter((name) => !only || name === 'whole' || only.some((o) => name.includes(o)));
const put = async (name) => { const p = parts[name]; S.edit = p.edit; S.name = '#' + (p.edit ? p.name ?? name : 'whole'); filter(8)(); fewer(8)(); S.hits = 0; p.set?.(); glitter({ on: true, screen: true, ripples: true, chop: true, ...p.glitter }); again(); await settle(2); };
const reads = Object.fromEntries(names.map((name) => [name, []])), found = S.found; // a program is made once, so a part is counted at the first moment only
for (let round = 0; round < Number(options.turns ?? 3); round += 1) for (const name of names.map((n) => [round ? Math.random() : 0, n]).sort((a, b) => a[0] - b[0]).map((e) => e[1])) {
  await put(name);
  // Asked of the card itself: three's own report was not there for programs the game makes beside the picture.
  const gl = R.getContext(), failed = R.info.programs.filter((q) => !S.known.has(q) && !gl.getProgramParameter(q.program, gl.LINK_STATUS));
  for (const q of failed) S.known.add(q);
  if (failed.length) { const q = failed[0]; S.broken[name] = `${failed.length} programs, ${String(gl.getShaderInfoLog(q.fragmentShader) || gl.getShaderInfoLog(q.vertexShader) || gl.getProgramInfoLog(q.program)).trim().slice(0, 200)}`; }
  if (S.broken[parts[name].name]) S.broken[name] = S.broken[parts[name].name];
  if (!round) { found[name] = Math.max(found[name] ?? 0, S.hits, found[parts[name].name] ?? 0); if (options.shots) out[`${name.replace(/[^a-z0-9]+/gi, '-')}.jpg`] = H.shot(H.camera, .92); }
  reads[name].push(H.time(6));
}
const whole = middle([...reads.whole, ...(reads['whole again'] ?? [])].map((r) => r[0]));
for (const name of names) { const p = parts[name], ms = middle(reads[name].map((r) => r[0]));
  out[name] = S.broken[name] ? `DOES NOT RUN: ${S.broken[name]}` : (p.edit || p.set) && !found[name] ? 'NOT FOUND in the program' : `${ms.toFixed(2)} ms, saves ${(whole - ms).toFixed(2)} (page ${middle(reads[name].map((r) => r[1])).toFixed(2)}); all ${reads[name].map((r) => r[0].toFixed(1)).join(' ')}${found[name] ? `; in ${found[name]} programs` : ''}`; }
out.materials = S.seen.size;
S.edit = undefined; S.name = ''; filter(8)(); glitter({ on: false, screen: true, ripples: true, chop: true }); again(); await settle(1);
return out;
