// For moments.mjs --script=: what the water's programs hand on from the corners of their meshes to the points (the "varyings"), what a number more costs, and what is saved when a point
// works out by itself what follows from its place in the world. The arm's tests call `await H.hand('<name>')`.
// The numbers are read from the text the browser gives the card (WEBGL_debug_shaders), so without what is switched off.
if (!H.hand) {
  const S = { edit: undefined, name: '', hits: new Set(), seen: new Set() }, wait = (ms) => new Promise((done) => setTimeout(done, ms)), V = 'vertexShader', F = 'fragmentShader';
  H.scene.traverse((o) => { for (const m of [o.material].flat()) if (m?.customProgramCacheKey && !S.seen.has(m)) {
    const compile = m.onBeforeCompile, key = m.customProgramCacheKey; S.seen.add(m);
    m.onBeforeCompile = function (shader, renderer) { compile.call(this, shader, renderer); if (S.edit && shader[V].includes('vWaterWorld') && !shader[V].includes('// handed')) { shader[V] = `// handed\n${shader[V]}`; S.edit(shader); S.hits.add(m); } };
    m.customProgramCacheKey = function () { return key.call(this) + S.name; };
  } });
  const swap = (shader, part, from, to) => { shader[part] = shader[part].split(from).join(to); };
  const begin = (shader, text) => { shader[F] = shader[F].replace('void main() {', () => `void main() {\n${text}`); };
  // A shader part of three.js whose varyings become plain variables, in both programs.
  const plainChunk = (shader, name) => { for (const [part, io, tail] of [[V, 'out', 'vertex'], [F, 'in', 'fragment']]) swap(shader, part, `#include <${name}_${tail}>`, `#undef varying\n#define varying\n#include <${name}_${tail}>\n#undef varying\n#define varying ${io}`); };
  const plain = (shader, type, name) => { for (const part of [V, F]) swap(shader, part, `varying ${type} ${name};`, `${type} ${name};`); };
  // The eye's place and the fog's depth follow from the world's place; not on the wall and the band at the map's edge, which are drawn at another place than the water they show.
  const eye = (shader) => { if (shader[V].includes('vSteepAt') || shader[V].includes('vWaterBandSkirt')) return; plain(shader, 'vec3', 'vViewPosition'); plainChunk(shader, 'fog_pars'); begin(shader, 'vViewPosition = -( viewMatrix * vec4( vWaterWorld, 1.0 ) ).xyz;\n#ifdef USE_FOG\nvFogDepth = vViewPosition.z;\n#endif'); };
  const tube = (shader) => { swap(shader, V, 'varying vec4 vTubeShade;', 'vec4 vTubeShade;'); swap(shader, V, 'varying vec2 vTubeMouth;', 'vec2 vTubeMouth;'); swap(shader, F, 'varying vec4 vTubeShade;', 'const vec4 vTubeShade = vec4( 0.0 );'); swap(shader, F, 'varying vec2 vTubeMouth;', 'const vec2 vTubeMouth = vec2( 0.0 );'); };
  const more = (n) => (shader) => {
    const names = Array.from({ length: n / 4 }, (_, i) => `vSpare${i}`), declared = names.map((v) => `varying vec4 ${v};\n`).join('');
    const WORLD = 'vWaterWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;', END = '#include <dithering_fragment>';
    if (!shader[V].includes(WORLD) || !shader[F].includes(END)) return;
    shader[V] = declared + shader[V].replace(WORLD, () => `${WORLD}\n${names.map((v, i) => `${v} = sin( vWaterWorld.xyzx * ${(0.31 + 0.07 * i).toFixed(2)} + ${i}.0 );`).join('\n')}`);
    shader[F] = declared + shader[F].replace(END, () => `${END}\ngl_FragColor.rgb += 1e-9 * ( ${names.map((v) => `${v}.xyz * ${v}.w`).join(' + ')} );`);
  };
  const cuts = {
    'eye and fog from the world (4 fewer)': eye, 'no shade in the tube (6 fewer)': tube, 'both (10 fewer)': (s) => { eye(s); tube(s); },
    '8 more': more(8), '16 more': more(16), '24 more': more(24),
  };
  const put = async (name) => { S.edit = cuts[name]; S.name = name ? `#${name}` : ''; S.hits.clear(); for (const m of S.seen) m.needsUpdate = true; for (let i = 0; i < 2; i += 1) { D.renderView(H.camera); await wait(60); } };
  H.hand = async (name) => { await put(name); return () => { S.edit = undefined; S.name = ''; for (const m of S.seen) m.needsUpdate = true; D.renderView(H.camera); }; };
  H.hands = Object.keys(cuts); H.hits = S.hits;
}
const gl = R.getContext(), size = { float: 1, float2: 2, float3: 3, float4: 4, half: 1, half2: 2, half3: 3, half4: 4 }, out = {}, debug = gl.getExtension('WEBGL_debug_shaders');
const translated = (type, source) => { const one = gl.createShader(type); gl.shaderSource(one, source); gl.compileShader(one); const text = debug.getTranslatedShaderSource(one) ?? ''; gl.deleteShader(one); return text; };
const names = new Map();
const handed = (p) => {
  if (names.has(p)) return names.get(p);
  // In the card's language: the structure that the corner's program fills, and the one the point's program is given.
  const read = (type, source) => { const all = [...translated(type, source).matchAll(/struct\s+\w+\s*\{([^}]*)\}/g)].map((x) => x[1]).filter((body) => /vWaterWorld/.test(body) && /\[\[/.test(body));
    return new Map([...(all.at(-1) ?? '').matchAll(/(?:metal::)?(float|half)([234]?)\s+(\w+)\s*(?:\[(\d+)\])?/g)].map((x) => [x[3].replace(/^_u?/, ''), Number(x[2] || 1) * Number(x[4] ?? 1)])); };
  const from = read(gl.VERTEX_SHADER, gl.getShaderSource(p.vertexShader)), to = read(gl.FRAGMENT_SHADER, gl.getShaderSource(p.fragmentShader));
  const told = { numbers: [...from.values()].reduce((a, n) => a + n, 0), handed: [...from].map(([name, n]) => `${name}:${n}`).join(' '), notRead: [...from.keys()].filter((name) => !to.has(name)).join(' ') };
  names.set(p, told); return told;
};
const survey = () => { const told = new Map(); H.scene.traverse((o) => { for (const m of [o.material].flat()) { const p = m && R.properties.get(m).currentProgram; if (o.visible && p && !told.has(p) && gl.getShaderSource(p.vertexShader)?.includes('vWaterWorld')) told.set(p, { mesh: o.name || o.type, ...handed(p) }); } }); return [...told.values()]; };
const dead = () => R.info.programs.filter((p) => !gl.getProgramParameter(p.program, gl.LINK_STATUS)).map((p) => `${String(p.cacheKey).match(/#[^,]*/)?.[0] ?? p.name}: ${(gl.getShaderInfoLog(p.fragmentShader) || gl.getShaderInfoLog(p.vertexShader) || gl.getProgramInfoLog(p.program) || '').slice(0, 260)}`);
H.pixels(); survey().slice(0, 12).forEach((t, i) => { out[`${i + 1}. ${t.mesh}`] = t; });
const whole = H.pixels();
for (const name of options.list ? [] : options.hands ? options.hands.split(';') : H.hands) { const undo = await H.hand(name); H.pixels(); const d = H.differ(whole, H.pixels()); out[name] = `${R.info.programs.filter((p) => String(p.cacheKey).includes(`#${name}`)).length} programs; off by more than 2 at ${(100 * d.over2 / d.points).toFixed(3)} %, most ${d.most}, mean ${d.mean}; do not run: ${dead().slice(0, 2).join(' | ') || 0}`; undo(); }
H.pixels(); out['as before again'] = H.differ(whole, H.pixels()).any;
return out;
