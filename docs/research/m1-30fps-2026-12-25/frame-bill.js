// `moments.mjs --script= --timed`: everything the running game hands the graphics card between two pictures, not only the picture (`renderView`): every drawn scene with its target,
// how often it comes for each picture, what it costs when it is drawn again by itself, and the bytes sent to the card. Dev only.
const gl = R.getContext(), px = new Uint8Array(4), done = () => { R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], log = [], sent = {}, was = R.render, view = D.renderView, undo = [];
const label = (o) => { let name = o.name || o.type; const c = o.children?.[0]; if (c) name += ':' + (c.name || c.type); const m = c?.material ?? o.material; if (m) name += '/' + (m.name || m.type); return name; };
let inView = false, views = 0;
R.render = (scene, camera) => { const t = R.getRenderTarget(); log.push({ scene, camera, t, inView: scene === H.scene, size: t ? `${t.width}x${t.height}${t.samples ? ` x${t.samples}` : ''}` : 'screen', name: label(scene) }); return was(scene, camera); };
for (const call of ['texSubImage2D', 'texImage2D', 'texSubImage3D', 'texImage3D', 'bufferSubData', 'bufferData']) { const own = gl[call].bind(gl); gl[call] = (...a) => { let bytes = 0; for (const x of a) if (ArrayBuffer.isView(x)) { const n = call.startsWith('buffer') && a.length === 5 ? a[4] * x.BYTES_PER_ELEMENT : x.byteLength; bytes = Math.max(bytes, n); } if (bytes) { const s = (sent[call] ??= { n: 0, bytes: 0, sizes: {} }); s.n += 1; s.bytes += bytes; const k = call.startsWith('buffer') ? `${(bytes / 1024).toFixed(0)} KB` : `${a[call.includes('Sub') ? 4 : 3]}x${a[call.includes('Sub') ? 5 : 4]}`; s.sizes[k] = (s.sizes[k] ?? 0) + 1; } return own(...a); }; undo.push(() => { delete gl[call]; }); }
H.on = false; for (const f of H.waiting.splice(0)) requestAnimationFrame(f);
await new Promise((r) => setTimeout(r, 1500)); H.on = true; await new Promise((r) => setTimeout(r, 150));
R.render = was; for (const f of undo) f();
const pictures = log.filter((p) => p.scene === H.scene && !p.t).length || 1;
// The helpers inside a picture are found by drawing one picture.
const inside = new Map(); { const own = []; R.render = (scene, camera) => { own.push([scene, R.getRenderTarget()]); return was(scene, camera); }; D.renderView(H.camera); R.render = was; for (const [s, t] of own) inside.set(`${s.uuid}|${t?.uuid ?? t?.texture?.uuid ?? 'screen'}`, (inside.get(`${s.uuid}|${t?.uuid ?? t?.texture?.uuid ?? 'screen'}`) ?? 0) + 1); }
const kinds = new Map(); for (const p of log) { const k = `${p.scene.uuid}|${p.t?.uuid ?? p.t?.texture?.uuid ?? 'screen'}`; const e = kinds.get(k) ?? { ...p, n: 0, own: inside.has(k) }; e.n += 1; kinds.set(k, e); }
const rows = []; for (const e of kinds.values()) { if (e.scene === H.scene && !e.t) continue; const reads = []; const vp = e.t ? undefined : null; const draw = () => { R.setRenderTarget(e.t); was(e.scene, e.camera); };
  try { draw(); done(); for (let r = 0; r < 3; r += 1) { done(); const from = performance.now(); for (let i = 0; i < 16; i += 1) draw(); done(); reads.push((performance.now() - from) / 16); } } catch (error) { reads.push(NaN); }
  rows.push({ name: `${e.name} ${e.size}`, each: e.n / pictures, ms: middle(reads), own: e.own }); }
const whole = []; for (let r = 0; r < 5; r += 1) whole.push(H.time(4)[0]);
const joined = new Map(); for (const r of rows) { const k = `${r.own ? 'in the picture' : 'OUTSIDE it'}: ${r.name}`; const j = joined.get(k) ?? { each: 0, ms: 0 }; j.each += r.each; j.ms += r.each * r.ms; joined.set(k, j); }
const out = { pictures, 'one picture, held, ms': +middle(whole).toFixed(2), 'outside the picture, ms for each picture': +rows.filter((r) => !r.own).reduce((n, r) => n + r.each * r.ms, 0).toFixed(2) };
[...joined].sort((a, b) => b[1].ms - a[1].ms).slice(0, 26).forEach(([k, j], i) => { out[`${String(i + 1).padStart(2)} ${k}`] = `${j.ms.toFixed(2)} ms a picture, ${j.each.toFixed(2)} times`; });
for (const [k, s] of Object.entries(sent)) out[`sent by ${k}`] = `${(s.bytes / pictures / 1e6).toFixed(2)} MB a picture in ${(s.n / pictures).toFixed(1)} calls: ${Object.entries(s.sizes).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([z, n]) => `${z} x${(n / pictures).toFixed(1)}`).join(', ')}`;
return out;
