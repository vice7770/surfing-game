// The game in a browser without a window, brought to a place and held there (dev only), for this folder's tools. Built on the other computer's
// lib.mjs, held.mjs and stand.mjs (docs/research/m1-30fps-2026-12-25 on claude/m1-30fps): the same wave (7232), the same way in.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';

const VALUES = {
  low: { beachDetail: 'low', renderScale: 0.75, nativePixelDensity: false, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'standard', caustics: false, sprayMist: false, oceanView: 'near', foam: 'simple', waterLook: 'classic', particles: 'low' },
  medium: { beachDetail: 'medium', renderScale: 1, nativePixelDensity: false, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'standard', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'medium' },
  high: { beachDetail: 'high', renderScale: 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high' },
  ultra: { beachDetail: 'ultra', renderScale: 1.25, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high' },
};
export function settingsOf({ preset = 'medium', graphics = {} }) {
  return { graphics: { ...VALUES[preset], ...graphics, preset: Object.keys(graphics).length ? 'custom' : preset, glow: false, glowAntialias: 2 }, detected: { preset, water: 'accurate', lowPerformance: false, adapter: 'x' },
    gameplay: { showTelemetry: false }, seen: { rideHints: true, lowPerformanceNotice: true } };
}

// Chance the same each time and wave 7232 (the menu draws its number from chance); the pictures' clock held or given by hand; every program's text kept.
const BEFORE = `(() => {
  let a = 0x5eed, names = 0, menu = true;
  for (const event of ['pointerdown', 'click']) addEventListener(event, () => { menu = false; }, { capture: true, once: true });
  Math.random = () => {
    if (menu) return (7232 - 1 + 0.1) / 9999 + (names++ % 300000) / 4294967296;
    a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const H = window.__hold = { on: false, waiting: [], texts: new Set() };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => (H.on ? (H.waiting.push(callback), 0) : raf((time) => { if (H.on) H.waiting.push(callback); else callback(time); }));
  // The programs a run of pictures draws with: three.js keeps a material's older ones too, so "alive" is not "drawn".
  const use = WebGL2RenderingContext.prototype.useProgram;
  WebGL2RenderingContext.prototype.useProgram = function (program) { if (program) H.used?.add(program); return use.call(this, program); };
  const source = WebGL2RenderingContext.prototype.shaderSource;
  WebGL2RenderingContext.prototype.shaderSource = function (shader, text) { H.texts.add(text); return source.call(this, shader, text); };
})();`;

/** In the page: \`__hold.step()\` goes one sea step and one picture on, as on a computer that draws 60 a second; \`__hold.face()\` finds a clean face beside white water and \`put\` stands the surfer on it. */
const IN_PAGE = String.raw`(() => {
  const H = window.__hold, D = window.breaklineDiagnostics, mode = D.mode, R = D.renderer;
  const render = R.render.bind(R); H.log = null;
  R.render = (scene, camera) => { H.log?.push({ scene, camera }); render(scene, camera); };
  let clock = performance.now();
  const rest = () => new Promise((done) => setTimeout(done, 0));
  H.at = () => Math.round((mode.host?.snapshot.status.seaTime ?? 0) * 60);
  H.picture = () => { clock += 1000 / 60; for (const f of H.waiting.splice(0)) f(clock); };
  H.step = async () => { const host = mode.host, shown = host.snapshot, from = performance.now(); do { H.picture(); while ((host.inFlight || host.pending > 0) && performance.now() - from < 5000) await rest(); } while (host.snapshot === shown && performance.now() - from < 5000); };
  H.until = async (second) => { while (H.at() < Math.round(second * 60)) await H.step(); return H.at() / 60; };
  // The texts of what is drawn in the next pictures, once each.
  H.drawn = async (ms = 1500) => { H.used = new Set(); await new Promise((done) => setTimeout(done, ms)); const used = H.used, gl = R.getContext(); H.used = undefined; return [...new Set([...used].flatMap((p) => (gl.isProgram(p) ? gl.getAttachedShaders(p).map((s) => gl.getShaderSource(s)) : [])))]; };
  // The camera the game draws with: the last picture's of the scene with the most in it.
  H.camera = () => { H.log = []; H.picture(); const last = [...H.log].reverse().find((p) => p.scene.children.length > 3); H.log = null; return last?.camera; };
  H.shot = (camera, type = 'image/png', quality) => { D.renderView(camera); return R.domElement.toDataURL(type, quality); };
  H.pixels = (camera) => { D.renderView(camera); const gl = R.getContext(); R.setRenderTarget(null); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  H.differ = (a, b) => { let any = 0, two = 0, eight = 0, most = 0, sum = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); sum += d; if (d) any += 1; if (d > 2) two += 1; if (d > 8) eight += 1; if (d > most) most = d; } return { points: a.length / 4, any, over2: two, over8: eight, most, mean: +(4 * sum / a.length).toFixed(3) }; };
  // The end of the white water on the nearest steep face, the clean side it goes to, and a camera 13 m along the clean face that looks at it (every-step.js's).
  H.face = () => {
    const host = mode.host, { xMin, zMin, spacing, nx, nz } = host.init.grid, s = host.snapshot.surface;
    const reach = (m) => Math.max(1, Math.round(m / spacing)), one = reach(1), six = reach(6), eta = (c, r) => s[2 * (r * nx + c)], white = (c, r) => s[2 * (r * nx + c) + 1];
    let best, most = 0;
    for (let c = reach(16); c < nx - reach(16); c += one) for (let r = six + one; r < nz - six - one; r += 1) {
      const x = xMin + c * spacing, z = zMin + r * spacing;
      if (Math.abs(x) > 110 || z < -170 || z > -35 || white(c, r) > 0.12) continue;
      const slope = (eta(c, r - one) - eta(c, r + one)) / (2 * one * spacing);
      if (!(slope > 0.36 && slope < 0.85)) continue;
      let top = -9, low = 9; for (let k = -six; k <= six; k += 1) { const h = eta(c, r + k); if (h > top) top = h; if (h < low) low = h; }
      if (!(top - low > 1)) continue;
      for (const way of [1, -1]) {
        let beside = 0; for (let m = 5; m <= 14; m += 1) for (const k of [-3, 0, 3]) beside = Math.max(beside, white(c - way * reach(m), r + Math.round(k / spacing)));
        const ahead = white(c + way * reach(10), r), score = (top - low) * slope * (beside > 0.5 ? 2 : 0.4) * (ahead < 0.2 ? 1 : 0.2) * (1 - Math.abs((eta(c, r) - low) / (top - low) - 0.5));
        if (score > most) { most = score; best = { x, z, way, height: +(top - low).toFixed(2), slope: +slope.toFixed(2), beside: +beside.toFixed(2) }; }
      }
    }
    return best;
  };
  H.put = (f) => mode.place({ x: f.x, z: f.z, heading: f.way * 60 * Math.PI / 180, speed: 6.9, phase: 'standing', followSurface: true, posture: 'plumb' });
  H.crest = (f, camera) => {
    const host = mode.host, { xMin, zMin, spacing, nx, nz } = host.init.grid, s = host.snapshot.surface; let found;
    for (let m = 14; m >= -24 && !found; m -= 1) {
      const c = Math.round((f.x + f.way * m - xMin) / spacing); if (c < 1 || c > nx - 2) continue;
      let top = -9, row = 0; for (let r = Math.max(1, Math.round((f.z - 8 - zMin) / spacing)); r <= Math.min(nz - 2, Math.round((f.z + 14 - zMin) / spacing)); r += 1) { const h = s[2 * (r * nx + c)]; if (h > top) { top = h; row = r; } }
      let white = 0; for (let r = row - 1; r <= row + 2; r += 1) white = Math.max(white, s[2 * (r * nx + c) + 1]);
      if (white > 0.5) found = { x: xMin + c * spacing, z: zMin + row * spacing, y: top };
    }
    if (!found) return undefined;
    const view = camera.clone(); view.position.set(found.x + 13 * f.way, found.y + 1.3, found.z + 11); view.up.set(0, 1, 0); view.lookAt(found.x + 10 * f.way, found.y - 0.7, found.z); view.updateMatrixWorld(true);
    return view;
  };
  // The light as its row in the settings says it; its sky is in when this comes back.
  H.light = async (on) => { if (!D.setBigWaveLight) return; await D.setBigWaveLight(on); await new Promise((done) => setTimeout(done, 50)); };
  return true;
})()`;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' };
/** A built game's folder on a free port. */
export async function serve(dir) {
  const root = resolve(dir);
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, ''), file = join(root, path === '/' ? 'index.html' : path);
    if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-length': statSync(file).size, 'cache-control': 'no-store' });
    createReadStream(file).pipe(response);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { origin: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

/** The page at its menu, with an arm's settings and address ({ preset, graphics, address }). */
export async function openMenu(server, arm, { port = 9790, width = 1440, height = 810, sameSea = false, before = '' } = {}) {
  const page = await launch({ url: `${server.origin}build.json`, width, height, port, args: ['--mute-audio', '--headless=new', '--force-device-scale-factor=2', '--hide-scrollbars'] });
  // A tool that is stopped takes its own browser with it, or that would go on playing beside everybody's measurements.
  for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(event, () => { void page.close().finally(() => process.exit(1)); });
  // Its folder may still be busy when the browser is gone: not this tool's end.
  const close = page.close;
  page.close = async () => { try { await close(); } catch (error) { console.log(`(the browser's folder stays: ${error.code})`); } };
  page.said = [];
  page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => page.said.push(`exception: ${e.exception?.description ?? e.text}`.slice(0, 300)));
  page.on('Runtime.consoleAPICalled', ({ type, args }) => { if (type === 'error' || type === 'warning') page.said.push(`${type}: ${args.map((a) => a.value ?? a.description ?? '').join(' ')}`.slice(0, 300)); });
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: BEFORE });
  if (before) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `{ ${before} }` });
  // High and Ultra make a sea of 64 waves where the page sees WebGPU, another sea than Medium's 24. `sameSea`: as on a browser without it, so both draw one sea.
  if (sameSea) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(Navigator.prototype, 'gpu', { get: () => undefined, configurable: true });" });
  await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settingsOf(arm)))}); location.href = ${JSON.stringify(`${server.origin}?diagnostics&${arm.address.replace(/^\?/, '')}`)}; true`).catch(() => {});
  await sleep(1200);
  await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 180000);
  await page.eval(IN_PAGE);
  page.arm = arm;
  return page;
}

const onScreen = (page, name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
/** From the menu to a spot: 'ride' (in the line-up) or 'walk'. */
export async function go(page, place = 'ride', { spot = 'Canyon', waves = 'Medium' } = {}) {
  await page.click('.tile', 'Surf'); await onScreen(page, 'surf'); await sleep(400);
  await page.click('.spot-card', spot); await sleep(200);
  if (spot !== 'Wave Pool') { await page.click('.segmented button', waves); await sleep(200); } // the pool has one size
  if (place === 'walk') { await page.click('button', 'Walk the beach'); await onScreen(page, 'beach'); } else { await page.click('.button-primary', 'Paddle out'); await onScreen(page, 'ride'); }
  await page.waitFor(`!document.querySelector('.is-scene-pending')`, 180000);
}
/** Holds the pictures' clock: from now on \`__hold.step()\` gives them one by one. */
export async function hold(page) { await page.eval('window.__hold.on = true'); await sleep(200); }
export const letGo = (page) => page.eval('(() => { const H = window.__hold; H.on = false; for (const f of H.waiting.splice(0)) requestAnimationFrame(f); return true; })()');
export const inPage = (page, body) => page.eval(`(async () => { const H = window.__hold, D = window.breaklineDiagnostics; ${body} })()`);
/** What the page has complained about, and the programs that do not run. */
export async function complaints(page) {
  const broken = await inPage(page, 'return D.renderer.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).map((p) => p.name);');
  return [...page.said, ...broken.map((name) => `PROGRAM THAT DOES NOT RUN: ${name}`)];
}
