// For moments.mjs --script=... --timed --rounds=0: what the four corners of the live foam's pieces cost the card, part by part. The pieces' corner program (`FoamPieces.ts`) is changed in the
// running page, one part a time, and the held picture timed: whole, and cut to one point, where only corners are left. The pictures of most rows are wrong; the times count.
const pieces = D.mode.liveFoam?.pieces; if (!pieces) return { none: true };
const M = pieces.mesh.material, before = M.onBeforeCompile, key = M.customProgramCacheKey, geometry = pieces.mesh.geometry, gl = R.getContext();
let edit = (t) => t, name_ = '';
M.onBeforeCompile = function (shader, renderer) { before.call(this, shader, renderer); shader.vertexShader = edit(shader.vertexShader); };
M.customProgramCacheKey = () => key.call(M) + name_;
const swap = (text, from, to) => { if (!text.includes(from)) throw new Error(`not in the program: ${from.slice(0, 60)}`); return text.replace(from, () => to); };
const water = (t) => swap(t, 'float sea = waterHeightAt( at );', 'float sea = foam.w;');
const light = (t) => swap(t, 'if ( ! fpShadeAt( at, up, ray, fpLeast, lit ) ) lit = fpLightOnce( world, sea, up, ray, fpLeast );', 'lit = vec3( 0.7, 0.7, 0.2 );');
const once = (t) => swap(t, 'if ( ! fpShadeAt( at, up, ray, fpLeast, lit ) ) lit = fpLightOnce( world, sea, up, ray, fpLeast );', 'if ( ! fpShadeAt( at, up, ray, fpLeast, lit ) ) lit = vec3( 0.7, 0.7, 0.2 );');
const ways = {
  today: (t) => t,
  'the water\'s height once a piece': water,
  'no light worked out by a corner itself (only read from the grid)': once,
  'no light at all': light,
  'neither light nor water height': (t) => light(water(t)),
  'only looked up, none drawn': (t) => swap(t, 'if ( radius > 0.0 ) {', 'if ( radius > 1e9 ) {'),
  'no look at all, none drawn': (t) => swap(t, 'if ( fpPlace.w >= 0.0 && fpAway >', 'if ( fpPlace.w >= 1e9 && fpAway >'),
};
const { width: W, height: HT } = R.domElement, aim = R.setRenderTarget, picture = (t) => t && t.width === W && t.height === HT;
const cut = (on) => { R.setScissorTest(on); if (on) R.setScissor(0, 0, 1, 1); R.setRenderTarget = (t, ...rest) => { if (picture(t) && t.scissorTest !== on) { t.scissorTest = on; t.scissor.set(0, 0, on ? 1 : t.width, on ? 1 : t.height); } return aim.call(R, t, ...rest); }; };
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], out = {}, mask = pieces.mesh.layers.mask;
const rows = new Map([...Object.keys(ways), 'every second corner list (one triangle a piece)', 'no pieces'].map((name) => [name, { whole: [], one: [] }]));
const index = geometry.index, half = index.clone(); { const a = half.array; for (let k = 0; k < a.length; k += 6) { a[k + 3] = a[k + 4] = a[k + 5] = a[k]; } half.needsUpdate = true; }
const set = (name) => { pieces.mesh.layers.mask = name === 'no pieces' ? 0 : mask; geometry.setIndex(name.startsWith('every second') ? half : index); edit = ways[name] ?? ways.today; name_ = ways[name] && name !== 'today' ? `#${name}` : ''; M.needsUpdate = true; };
try {
  for (const name of rows.keys()) { set(name); try { H.time(1); } catch (error) { out[name] = String(error); rows.delete(name); } }
  for (const small of [false, true]) { cut(small); for (let round = 0; round < 3; round += 1) for (const [name, r] of rows) { set(name); H.time(1); r[small ? 'one' : 'whole'].push(H.time(6)[0]); } }
} finally { cut(false); R.setScissorTest(false); delete R.setRenderTarget; if (R.setRenderTarget !== aim) R.setRenderTarget = aim; set('today'); M.onBeforeCompile = before; M.customProgramCacheKey = key; M.needsUpdate = true; H.time(1); }
const first = rows.get('today');
for (const [name, r] of rows) out[name] = `${middle(r.whole).toFixed(2)} ms, saves ${(middle(first.whole) - middle(r.whole)).toFixed(2)}; cut to one point ${middle(r.one).toFixed(2)}, saves ${(middle(first.one) - middle(r.one)).toFixed(2)}`;
const bad = R.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).length; if (bad) out.broken = `${bad} programs do not run`;
return out;
