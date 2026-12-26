// The game brought to a place and held there (dev only), shared by price.mjs and look.mjs.
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { HEADLESS, settingsOf } from './lib.mjs';

const HOLD = `(() => {
  const H = window.__hold = { on: false, waiting: [], passes: [], recording: false };
  let a = 0x5eed; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => (H.on ? (H.waiting.push(callback), 0) : raf((time) => { if (H.on) H.waiting.push(callback); else callback(time); }));
})();`;
// In the page: the scene and the camera of the main picture, the parts, and the timing loop.
const PAGE = `(() => {
  const D = window.breaklineDiagnostics, R = D.renderer, H = window.__hold, gl = R.getContext();
  const render = R.render.bind(R);
  H.skip = new Set(); H.log = null;
  R.render = (scene, camera) => { const name = (scene.name || scene.type) + ':' + (scene.children[0]?.name || scene.children[0]?.type || '') + ':' + scene.uuid.slice(0, 4);
    if (H.log) { const t = R.getRenderTarget(), info = R.info.render, before = info.triangles; H.log.push({ name, main: scene === H.scene, target: t ? t.width + 'x' + t.height : 'screen', samples: t?.samples ?? 0, scene, camera }); }
    if (H.skip.has(name)) return; render(scene, camera); };
  H.find = () => { H.log = []; };
  H.main = () => { const last = [...H.log].reverse().find((p) => p.scene.children.length > 3); H.scene = last.scene; H.camera = last.camera; H.passes = H.log.map(({ name, target, samples }) => ({ name, target, samples })); H.log = null; };
  const px = new Uint8Array(4);
  const done = () => { R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  H.time = (n) => { for (let i = 0; i < 2; i += 1) D.renderView(H.camera); done(); const from = performance.now(); let cpu = 0; for (let i = 0; i < n; i += 1) { const c = performance.now(); D.renderView(H.camera); cpu += performance.now() - c; } done(); return [(performance.now() - from) / n, cpu / n]; };
  const tris = (o) => { const g = o.geometry; if (!g) return 0; let n = g.index ? g.index.count : g.attributes.position?.count ?? 0; if (Number.isFinite(g.drawRange?.count)) n = Math.min(n, g.drawRange.count); const inst = o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e7) : 1; return o.isPoints ? n : (n / 3) * inst; };
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  H.parts = () => H.scene.children.map((child, i) => { let t = 0, n = 0, names = []; child.traverse((o) => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && shown(o)) { t += tris(o); n += 1; if (names.length < 6) names.push((o.name || o.type) + '/' + ((Array.isArray(o.material) ? o.material[0] : o.material)?.name || (Array.isArray(o.material) ? o.material[0] : o.material)?.type || '') + ':' + Math.round(tris(o))); } }); return { i, name: child.name || child.type, visible: child.visible, objects: n, tris: Math.round(t), names }; }).filter((p) => p.objects);
  H.hide = (child) => { const was = []; child.traverse((o) => { was.push([o, o.layers.mask]); o.layers.mask = 0; }); return () => { for (const [o, m] of was) o.layers.mask = m; }; };
  // The water's grids with every n-th line, at the draw call itself: rows of cells keep their place, n x n cells become one.
  const own = gl.drawElements.bind(gl), kinds = [];
  const kind = (geometry, cols) => { const index = geometry.index, cells = index.count / 6; const rows = cells / cols; kinds.push({ cols, rows, index, buffers: {} }); };
  const W = D.water; const g = W.source?.grid ?? D.mode.host.init.grid; kind(W.mesh.geometry, g.nx - 1);
  if (W.patch) { const n = Math.round(Math.sqrt(W.patch.geometry.index.count / 6)); const p = W.patch.geometry.parameters; kind(W.patch.geometry, p?.widthSegments ?? n); }
  const thinned = (k, step) => k.buffers[step] ??= (() => { const { cols, rows, index } = k, a = index.array, out = []; const cw = Math.ceil(cols / step), quad = (r, c) => 6 * (r * cols + c);
    for (let r = 0; r < rows; r += step) for (let c = 0; c < cols; c += step) { const r1 = Math.min(rows, r + step) - 1, c1 = Math.min(cols, c + step) - 1; const A = a[quad(r, c)], B = a[quad(r1, c) + 1], C = a[quad(r1, c1) + 4], E = a[quad(r, c1) + 5]; out.push(A, B, E, B, C, E); }
    const buffer = gl.createBuffer(), was = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(out), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, was); return { buffer, per: 6 * cw }; })();
  H.thin = (steps) => { for (let i = 0; i < kinds.length; i += 1) if (steps[i] > 1) { gl.bindVertexArray(null); thinned(kinds[i], steps[i]); }
    gl.drawElements = (mode, count, type, offset) => { if (type === gl.UNSIGNED_INT) for (let i = 0; i < kinds.length; i += 1) { const k = kinds[i], row = 6 * k.cols, step = steps[i]; const start = offset / 4;
        if (step > 1 && count >= row && count % row === 0 && start % row === 0 && (start + count) / row <= k.rows && gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING) === H.bufferOf(k)) { const t = thinned(k, step), was = H.bufferOf(k); const r0 = Math.floor(start / row / step), r1 = Math.ceil((start + count) / row / step);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.buffer); own(mode, (r1 - r0) * t.per, type, r0 * t.per * 4); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, was); H.thinDraws = (H.thinDraws ?? 0) + 1; return; } }
      own(mode, count, type, offset); };
    return () => { delete gl.drawElements; }; };
  // Which GL buffer holds a grid's index: learnt by size.
  const sizes = new Map(); H.bufferOf = (k) => k.gl ??= (() => { const was = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); const size = gl.getBufferParameter(gl.ELEMENT_ARRAY_BUFFER, gl.BUFFER_SIZE); return size === k.index.array.byteLength ? was : undefined; })();
  H.look = (look) => { const was = W.look; D.setWaterLook(look); return () => D.setWaterLook(was); };
  return { cols: kinds.map((k) => k.cols), rows: kinds.map((k) => k.rows), spacing: g.spacing };
})()`;
// What look.mjs and the arms' own tests need besides: the water's program changed in the running page, and pictures held against each other.
const MORE = `(() => {
  const D = window.breaklineDiagnostics, R = D.renderer, H = window.__hold, gl = R.getContext(), M = D.water.mesh.material;
  // One change of the water's program (coarse, fine, deep and steep meshes share it): \`edit(shader)\`; undone by the returned function.
  H.edit = undefined; H.editName = '';
  const compile = M.onBeforeCompile, key = M.customProgramCacheKey;
  M.onBeforeCompile = function (shader, renderer) { compile.call(this, shader, renderer); H.edit?.(shader); };
  M.customProgramCacheKey = () => key.call(M) + H.editName;
  H.program = (name, edit) => { H.edit = edit; H.editName = '#' + name; M.needsUpdate = true; D.water.update(); return () => { H.edit = undefined; H.editName = ''; M.needsUpdate = true; D.water.update(); }; };
  H.pixels = (camera) => { D.renderView(camera ?? H.camera); R.setRenderTarget(null); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  H.differ = (a, b) => { let any = 0, two = 0, eight = 0, most = 0, sum = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); sum += d; if (d) { any += 1; if (d > 2) two += 1; if (d > 8) eight += 1; if (d > most) most = d; } } return { points: a.length / 4, any, over2: two, over8: eight, most, mean: +(4 * sum / a.length).toFixed(3) }; };
  H.shot = (camera, quality) => { D.renderView(camera ?? H.camera); return R.domElement.toDataURL(quality ? 'image/jpeg' : 'image/png', quality); };
})()`;

// `--noAntialias`: the same picture with one sample a point.
const NO_ANTIALIAS = `(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, attributes) { return get.call(this, type, attributes ? { ...attributes, antialias: false } : attributes); }; })();`;

/** Opens the game with the arm's settings and address, goes to `place`, warms up and holds the picture. */
export async function openHeld(server, arm, place, flags) {
  const page = await launch({ url: `${server.origin}build.json`, width: Number(flags.width ?? 1440), height: Number(flags.height ?? 810), port: Number(flags.cdp ?? 9472), args: ['--mute-audio', ...HEADLESS] });
  const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
  try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: (flags.noAntialias ? NO_ANTIALIAS : '') + HOLD });
  await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settingsOf(arm)))}); location.href = ${JSON.stringify(`${server.origin}?diagnostics&${arm.address.replace(/^\?/, '')}${arm.extra ?? ''}`)}; true`).catch(() => {});
  await sleep(1200);
  await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 120000);
  await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(400);
  await page.click('.spot-card', 'Canyon'); await sleep(200);
  await page.click('.segmented button', arm.size ?? 'Medium'); await sleep(200);
  if (place === 'walk') { await page.click('button', 'Walk the beach'); await onScreen('beach'); } else { await page.click('.button-primary', 'Paddle out'); await onScreen('ride'); }
  await page.waitFor(`!document.querySelector('.is-scene-pending')`, 120000);
  await sleep(Number(flags.warm ?? 5) * 1000);
  const grids = await page.eval(PAGE); console.log('water grids', JSON.stringify(grids));
  await page.eval('window.__hold.find()'); await sleep(500);
  await page.eval('window.__hold.on = true'); await sleep(150);
  await page.eval('window.__hold.main()');
  await page.eval(MORE);
  } catch (error) { console.log(`STOPPED on the way: ${error.message}`); await page.close(); process.exit(1); }
  return page;
}
