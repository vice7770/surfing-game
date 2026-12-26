// For moments.mjs --script=... --timed --rounds=0: what each draw of a held picture costs the card. Every draw is left out by itself, twice: in the whole picture, and in one cut to
// a single point (the scissor), where only the corners are left. Draws of one mesh with the same material count as one; the sea's parts are told apart by their material's place in
// the mesh's list. Read "corners" as a share: a card that works in tiles sorts the corners before any pixel. Helper pictures are not cut.
const gl = R.getContext(), px = new Uint8Array(4), direct = R.renderBufferDirect, seen = new Map();
let skip, listing = true;
const nameOf = (object, material, group) => {
  const t = R.getRenderTarget(), where = t ? `${t.width}x${t.height}` : 'picture', own = (o) => o.name || (o.geometry?.type !== 'BufferGeometry' && o.geometry?.type) || o.type;
  let up = object, path = own(object); while (!object.name && up.parent && up.parent !== H.scene && up.parent.type !== 'Scene' && path.length < 60) { up = up.parent; path = `${own(up)}>${path}`; }
  const at = Array.isArray(object.material) ? `#${object.material.indexOf(material)}` : '';
  return `${where} | ${path}${at} | ${material.name || material.type}${material.transparent ? ' transparent' : ''}${material.side === 2 ? ' two-sided' : ''} | id ${object.id}`;
};
R.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
  const name = nameOf(object, material, group);
  if (listing) {
    const all = geometry.index ? geometry.index.count : geometry.attributes.position?.count ?? 0, n = Math.min(all, geometry.drawRange.count, group ? group.count : Infinity), many = object.isInstancedMesh ? object.count : geometry.isInstancedBufferGeometry ? geometry.instanceCount : 1;
    const e = seen.get(name) ?? { draws: 0, triangles: 0 }; e.draws += 1; e.triangles += object.isPoints ? 0 : (n * many) / 3; seen.set(name, e);
  }
  if (skip === name) return undefined;
  return direct.call(R, camera, scene, geometry, material, object, group);
};
const done = () => { R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
const time = (n) => { D.renderView(H.camera); D.renderView(H.camera); done(); const from = performance.now(); for (let i = 0; i < n; i += 1) D.renderView(H.camera); done(); return (performance.now() - from) / n; };
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
// The picture is drawn into a target of its own (the glow), and three.js then takes that target's scissor and not the renderer's.
const { width: W, height: HT } = R.domElement, aim = R.setRenderTarget, picture = (t) => t && t.width === W && t.height === HT;
const cut = (on) => {
  R.setScissorTest(on); if (on) R.setScissor(0, 0, 1, 1);
  R.setRenderTarget = (t, ...rest) => { if (picture(t) && t.scissorTest !== on) { t.scissorTest = on; t.scissor.set(0, 0, on ? 1 : t.width, on ? 1 : t.height); } return aim.call(R, t, ...rest); };
};
let out = {};
try {
  D.renderView(H.camera); listing = false;
  const names = [...seen.keys()], rounds = Number(options.draws ?? 3), reads = { false: new Map(), true: new Map() };
  for (const small of [false, true]) {
    cut(small);
    for (let round = 0; round < rounds; round += 1) for (const name of [undefined, ...names, undefined]) { skip = name; const list = reads[small].get(name) ?? []; list.push(time(4)); reads[small].set(name, list); }
    skip = undefined;
  }
  const whole = middle(reads[false].get(undefined)), corners = middle(reads[true].get(undefined));
  const rows = names.map((name) => ({ name, saves: whole - middle(reads[false].get(name)), corners: corners - middle(reads[true].get(name)), ...seen.get(name) })).sort((a, b) => b.saves - a.saves);
  out = { all: `${whole.toFixed(2)} ms; cut to one point ${corners.toFixed(2)} ms; ${names.length} kinds of draws` };
  for (const r of rows) if (Math.max(r.saves, r.corners) >= 0.1) out[r.name] = `saves ${r.saves.toFixed(2)}, corners ${r.corners.toFixed(2)}, ${r.draws} draws, ${(r.triangles / 1000).toFixed(1)}k triangles`;
  out.rest = `${rows.filter((r) => Math.max(r.saves, r.corners) < 0.1).length} kinds under 0.1 ms, together ${rows.filter((r) => Math.max(r.saves, r.corners) < 0.1).reduce((s, r) => s + r.saves, 0).toFixed(2)}`;
} finally { cut(false); skip = undefined; D.renderView(H.camera); R.setRenderTarget = aim; delete R.renderBufferDirect; if (R.renderBufferDirect !== direct) R.renderBufferDirect = direct; }
return out;
