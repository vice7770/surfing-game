// What one picture is made of on this machine (dev only): the game is brought to a place, its clock is held, and the same
// picture is drawn again and again, each time without one part; the difference is that part's price. `--tests=arm`: the arm's own tests only.
//   node docs/research/m1-30fps-2026-12-25/price.mjs <arms.json> <out.json> --only=<arm> [--place=walk|ride] [--rounds=5] [--list]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { HEADLESS, holdRides, serve, settingsOf } from './lib.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [ARMS, OUT] = argv.filter((a) => !a.startsWith('--'));
const arm = JSON.parse(readFileSync(ARMS, 'utf8')).find((entry) => !flags.only || entry.name === flags.only);
const place = flags.place ?? 'ride';
const rides = holdRides(Number(flags.holdMinutes ?? 5));
const server = await serve(flags.dir ?? arm.dir ?? 'dist');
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
const page = await launch({ url: `${server.origin}build.json`, width: Number(flags.width ?? 1440), height: Number(flags.height ?? 810), port: Number(flags.cdp ?? 9472), args: ['--mute-audio', ...HEADLESS] });
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: HOLD });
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
  if (flags.sea) { const alone = await page.eval(`(async () => { const host = window.breaklineDiagnostics.mode.host; const from = host.snapshot.status.seaTime, t = performance.now(); const maps = [], totals = [], waters = []; let last = from;
      while (performance.now() - t < 4000) { host.advance(1); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); const s = host.snapshot.status; if (s.seaTime !== last) { last = s.seaTime; maps.push(s.pipelineMs.deviceMap); totals.push(s.pipelineMs.total); waters.push(s.pipelineMs.water); } }
      const q = (v) => [...v].sort((a, b) => a - b)[v.length >> 1]; return { steps: maps.length, perStep: 4000 / maps.length, total: q(totals), water: q(waters), map: q(maps) }; })()`); console.log('the sea alone, no pictures:', JSON.stringify(alone)); }
  // The guard may have shrunk the picture: the player's own size again.
  const ratio = settingsOf(arm).graphics.renderScale * (settingsOf(arm).graphics.nativePixelDensity ? 1.75 : 1);
  const canvas = await page.eval(`(() => { const R = window.breaklineDiagnostics.renderer; R.setPixelRatio(${ratio}); return R.domElement.width + 'x' + R.domElement.height; })()`);
  const parts = await page.eval('window.__hold.parts()'); const passes = await page.eval('window.__hold.passes');
  const unique = [...new Map(passes.map((p) => [p.name + p.target, p])).values()];
  console.log(`${arm.name} ${place} at ${canvas}`);
  console.log('passes of a picture:', unique.map((p) => `${p.name} -> ${p.target}${p.samples ? ` x${p.samples}` : ''}`).join(' | '));
  if (flags.list) for (const p of parts) console.log(`  [${p.i}] ${p.name} ${p.objects} objects ${p.tris} tris  ${p.names.join(', ')}`);
  const tests = flags.tests === 'arm' ? [{ id: 'all', js: 'null' }, { id: 'all again', js: 'null' }, ...arm.tests] : [{ id: 'all', js: 'null' }, { id: 'all again', js: 'null' }, ...parts.map((p) => ({ id: `without ${p.name} [${p.i}] ${p.names[0]?.split(':')[0]} (${Math.round(p.tris / 1000)}k)`, js: `H.hide(H.scene.children[${p.i}])` })),
    ...unique.filter((p) => p.target !== 'screen').map((p) => ({ id: `without pass ${p.name} ${p.target}`, js: `(H.skip.add(${JSON.stringify(p.name)}), () => H.skip.clear())` })),
    { id: 'half the width and height', js: `(R.setPixelRatio(${ratio / 2}), () => R.setPixelRatio(${ratio}))` },
    { id: 'water: every 2nd line', js: 'H.thin([2, 1])' }, { id: 'water: every 2nd line, patch too', js: 'H.thin([2, 2])' }, { id: 'water: every 4th line, patch 2nd', js: 'H.thin([4, 2])' },
    { id: 'no shadow maps', js: `(() => { const was = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; return () => { R.shadowMap.autoUpdate = was; }; })()` },
    ...(arm.tests ?? [])];
  const reads = Object.fromEntries(tests.map((t) => [t.id, []]));
  const N = Number(flags.pictures ?? 8);
  for (let round = 0; round < Number(flags.rounds ?? 5); round += 1) {
    const order = tests.map((t) => [Math.random(), t]).sort((x, y) => x[0] - y[0]).map(([, t]) => t);
    for (const test of order) reads[test.id].push(await page.eval(`(() => { const H = window.__hold, D = window.breaklineDiagnostics, R = D.renderer; const undo = ${test.js}; try { return H.time(${N}); } finally { undo?.(); } })()`));
  }
  if (!flags.noLook) { reads['Classic look'] = []; reads['Rich look, same turns'] = []; const was = await page.eval('window.breaklineDiagnostics.water.look');
    for (let i = 0; i < 7; i += 1) for (const look of ['classic', 'rich']) { await page.eval(`window.breaklineDiagnostics.setWaterLook('${look}')`); const r = await page.eval(`window.__hold.time(${N})`); if (i) reads[look === 'classic' ? 'Classic look' : 'Rich look, same turns'].push(r); }
    await page.eval(`window.breaklineDiagnostics.setWaterLook(${JSON.stringify(was)})`); tests.push({ id: 'Classic look' }, { id: 'Rich look, same turns' }); }
  console.log('thinned draws', await page.eval('window.__hold.thinDraws ?? 0'));
  const median = (v) => [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)];
  const base = median([...reads.all, ...reads['all again']].map((r) => r[0]));
  const rows = tests.map((t) => ({ id: t.id, ms: +median(reads[t.id].map((r) => r[0])).toFixed(2), cpu: +median(reads[t.id].map((r) => r[1])).toFixed(2), saves: +(base - median(reads[t.id].map((r) => r[0]))).toFixed(2), reads: reads[t.id].map((r) => +r[0].toFixed(1)) }));
  rows.sort((x, y) => y.saves - x.saves);
  for (const row of rows) if (Math.abs(row.saves) >= 0.15 || row.id.startsWith('all')) console.log(`${row.ms.toFixed(2).padStart(6)} ms  saves ${row.saves.toFixed(2).padStart(6)}  (page ${row.cpu.toFixed(1)})  ${row.id}`);
  mkdirSync(join(resolve(OUT), '..'), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify({ arm: arm.name, place, canvas, passes: unique, parts, rows }, null, 1)}\n`);
} catch (error) { console.log(`STOPPED: ${error.message}`); } finally { await page.close(); server.close(); rides.release(); }
process.exit(0);
