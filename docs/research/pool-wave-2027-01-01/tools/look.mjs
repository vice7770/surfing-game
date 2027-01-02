// node look.mjs <dist> <out prefix> <small|medium|big> <add or ''> <shots.json> [--time=midday] [--preset=medium] [--size=1440x810]: the Wave Pool's ordinary wave in the real page, held still at moments of its sea and drawn from any place.
// shots.json: [{ "at": <seconds of sea after the start>, "put": {x, z, way}?, "cams": [["name", [x, y, z], [look x, y, z], fov?], …, ["player"]] }, …]; `player` is the page's own picture.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
// LIB: the speed tools' lib.mjs, in docs/research/m1-30fps-2026-12-25 on claude/m1-30fps.
const { launch, sleep } = await import(new URL('../../../../scripts/browser/cdp.mjs', import.meta.url).href), { HEADLESS, settingsOf, serve } = await import(new URL(process.env.LIB ?? '../../m1-30fps-2026-12-25/lib.mjs', import.meta.url).href);
const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [DIST, OUT, SWELL, ADD, SHOTS] = argv.filter((a) => !a.startsWith('--')), shots = JSON.parse(readFileSync(SHOTS, 'utf8')), [width, height] = (flags.size ?? '1440x810').split('x').map(Number), preset = flags.preset ?? 'medium';
const HOOK = `(() => {
  let a = 7232; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const own = window.requestAnimationFrame.bind(window); let kept = []; window.__hold = false; window.__until = Infinity; window.__errors = [];
  const red = console.error.bind(console); console.error = (...said) => { window.__errors.push(said.map(String).join(' ').slice(0, 400)); red(...said); }; window.addEventListener('error', (event) => window.__errors.push(event.message));
  window.requestAnimationFrame = (f) => own((t) => {
    const s = window.breaklineDiagnostics?.mode?.host?.snapshot?.status;
    if (s && s.seaTime >= window.__until) { window.__until = Infinity; window.__hold = true; window.__heldAt = s.seaTime; }
    if (window.__hold) { kept.push(f); return; } f(t);
  });
  window.__go = (until) => { window.__until = until ?? Infinity; window.__hold = false; const k = kept; kept = []; for (const f of k) window.requestAnimationFrame(f); return true; };
})();`;
// The longest stretch of white along a crest and its end on the surfer's side: the highest clean crest beside white water.
const FIND = `(() => {
  const h = window.breaklineDiagnostics.mode.host, { xMin, zMin, spacing: d, nx, nz } = h.init.grid, s = h.snapshot.surface, eta = (c, r) => s[2 * (r * nx + c)], white = (c, r) => s[2 * (r * nx + c) + 1];
  let best, most = 0; const m = (v) => Math.round(v / d);
  for (let c = m(24); c < nx - m(24); c += m(1)) for (let r = m(8); r < nz - m(8); r += 1) {
    const x = xMin + c * d, z = zMin + r * d; if (z < -235 || z > -60 || Math.abs(x) > 110) continue;
    const top = eta(c, r); if (!(top > eta(c, r - 1) && top >= eta(c, r + 1)) || top < 0.5) continue;
    for (const way of [1, -1]) {
      let on = 0, off = 0; for (let k = 2; k <= 12; k += 1) { let w = 0, q = 0; for (let j = -m(2); j <= m(4); j += 1) { w = Math.max(w, white(c - way * m(k), r + j)); q = Math.max(q, white(c + way * m(k), r + j)); } on += w > 0.5 ? 1 : 0; off += q < 0.15 ? 1 : 0; }
      if (on < 9 || off < 9) continue; const score = top * (on + off); if (score > most) { most = score; best = { x: +x.toFixed(1), z: +z.toFixed(1), way, top: +top.toFixed(2) }; }
    }
  }
  return best ?? null;
})()`;
const server = await serve(resolve(DIST)), page = await launch({ url: `${server.origin}build.json`, width, height, port: Number(flags.port ?? 9552), args: ['--mute-audio', ...HEADLESS] });
const screen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 180000), press = (what) => page.eval(`(() => { const b = ${what}; b.click(); return true; })()`);
const words = (text) => `[...document.querySelectorAll('#ui button')].find((b) => b.textContent.includes(${JSON.stringify(text)}))`;
const shot = async (file) => { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); writeFileSync(file, Buffer.from(data, 'base64')); };
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: HOOK });
  const saved = settingsOf({ preset, graphics: { frameLimit: 30 } });
  await page.eval(`localStorage.clear(); localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(saved))}); location.href = ${JSON.stringify(`${server.origin}?diagnostics${ADD}`)}; true`).catch(() => {});
  await sleep(800); await screen('menu'); await page.waitFor(`!document.getElementById('game-line')`, 180000);
  await press(`document.querySelector('[data-tile="surf"]')`); await screen('surf'); await sleep(500);
  if (await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== (flags.spot ?? 'pool')) { await press(words('Next:')); await sleep(300); }
  for (const k of [...((flags.spot ?? 'pool') === 'pool' ? ['waves:training'] : []), `swell:${SWELL}`, `time:${flags.time ?? 'midday'}`]) { await press(`document.querySelector('[data-focus-key="${k}"]')`); await sleep(500); }
  await shot(`${OUT}-menu.jpg`);
  for (const x of [400, 420, 440]) { await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y: 300 }); await sleep(60); }
  await press(words('Paddle out')); await screen('ride');
  await page.waitFor(`document.getElementById('loading').classList.contains('is-hidden') && window.breaklinePhysical?.host?.snapshot.status.ride`, 180000);
  const c = await page.eval(`(() => { const h = window.breaklinePhysical.host, k = h.config, g = h.init.grid, s = h.snapshot.status; return { spot: k.spot, poolRun: k.poolRun, hs: k.significantHeight, foamEngine: k.foamEngine, foamLayer: k.foamLayer, rollerToe: k.rollerToe, boardGroove: k.boardGroove, grid: [g.xMin, g.zMin, g.spacing, g.nx, g.nz], sea: s.seaTime, tier: s.tier ?? s.compute ?? null, board: s.board?.position ?? null, start: h.init.takeOff ?? null }; })()`);
  console.log('the sea:', JSON.stringify(c)); const begin = c.sea;
  for (const s of shots) {
    await page.eval(`window.__go(${begin + s.at})`); await page.waitFor('window.__hold', 240000); await sleep(250); const said = [];
    if (s.put) { await page.eval(`window.breaklineDiagnostics.mode.place({ x: ${s.put.x}, z: ${s.put.z}, heading: ${(s.put.way ?? 1) * 60} * Math.PI / 180, speed: ${s.put.speed ?? 6.5}, phase: 'standing', followSurface: true, posture: 'plumb' }); true`); continue; }
    for (const [name, at, look, fov] of s.cams) {
      if (s.find && !s.found) { s.found = await page.eval(FIND); console.log('the white ends at', JSON.stringify(s.found)); }
      const on = ([x, y, z]) => s.found ? [s.found.x + s.found.way * x, y, s.found.z + z] : [x, y, z];
      if (name === 'player') await page.eval(`new Promise((done) => { window.breaklineDiagnostics.render(0); setTimeout(() => done(true), 60); })`);
      else await page.eval(`new Promise((done) => { const d = window.breaklineDiagnostics, cam = d.mode.camera.camera.clone(); cam.position.set(${on(at).join(',')}); cam.fov = ${fov ?? 50}; cam.updateProjectionMatrix(); cam.lookAt(${on(look).join(',')}); cam.updateMatrixWorld(true); d.render(0, cam); setTimeout(() => done(true), 60); })`);
      await sleep(150); await shot(`${OUT}-${String(s.at).replace('.', '_')}-${name}.jpg`); said.push(name);
    }
    const st = await page.eval(`(() => { const s = window.breaklinePhysical.host.snapshot.status, b = s.board; return { sea: +s.seaTime.toFixed(2), phase: s.ride?.phase, at: b?.position ? [b.position.x, b.position.y, b.position.z].map((v) => +v.toFixed(1)) : null, ms: +(s.pipelineMs?.total ?? 0).toFixed(1) }; })()`);
    console.log(`at ${s.at} s (${said.join(', ')}):`, JSON.stringify(st));
  }
  console.log('errors', JSON.stringify(await page.eval('window.__errors ?? []')), 'programs', await page.eval('window.breaklineDiagnostics.renderer.info.programs.length'));
} catch (error) { console.log('STOPPED', error.message); console.log('errors', JSON.stringify(await page.eval('window.__errors ?? []').catch(() => []))); } finally { await page.close(); server.close(); }
process.exit(0);
