// A long stretch of the real game, two seconds a line (dev only): the sea's speed, each picture's time on the card, its corners and draws.
//   node docs/research/m1-30fps-2026-12-25/long.mjs <arms.json> <arm> <ride|walk> <out.json> [--seconds=95] [--as=1.4x1.25] [--dir=dist]
// `--as=processor x card` plays it as a weaker computer: 1.4x1.25 is a processor 1.4 times slower and a card 1.25 times weaker, about a common
// Windows laptop beside an M1. Chrome slows the page (`Emulation.setCPUThrottlingRate`); that does not reach a worker, so the sea's worker waits after
// each stretch of its own work. The card gets work of its own with every picture and every water step: (card - 1) times what they cost here in the first
// three seconds, so a dearer picture later in the ride gets no more. Left out: a slower memory, a browser without WebGPU, a card that
// lowers its speed when it is hot, another system's drivers.
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { CHANCE, HEADLESS, holdRides, settingsOf, takeTurn } from './lib.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [ARMS, NAME, PLACE, OUT] = argv.filter((a) => !a.startsWith('--'));
const arm = JSON.parse(readFileSync(ARMS, 'utf8')).find((a) => a.name === NAME);
const dir = resolve(flags.dir ?? arm.dir ?? 'dist');
const [processor, card] = (flags.as ?? '1x1').split('x').map(Number);
const total = Number(flags.seconds ?? 95);
/** What a water step costs the card alone, ms (docs/research/sea-step-2026-12-24; its wait and copy not counted). */
const WATER_MS = 3;
/** What the time of a picture holds besides the picture itself: the water step that comes in between, ms. */
const BETWEEN_MS = 4.5;

const IN_WORKER = `(() => {
  let slow = 1, loops = 0, mark = performance.now(), device, own = false, kit;
  new BroadcastChannel('weaker').onmessage = (e) => { slow = e.data.slow; loops = e.data.loops; };
  const spin = () => { if (slow > 1) { const until = performance.now() + (slow - 1) * (performance.now() - mark); while (performance.now() < until); } mark = performance.now(); };
  if (self.GPUQueue) {
    const ask = GPUAdapter.prototype.requestDevice, submit = GPUQueue.prototype.submit, map = GPUBuffer.prototype.mapAsync;
    GPUAdapter.prototype.requestDevice = async function (...a) { device = await ask.apply(this, a); return device; };
    const extra = (queue) => {
      own = true;
      kit ??= (() => {
        const module = device.createShaderModule({ code: '@group(0) @binding(0) var<storage, read_write> o: array<f32>; @group(0) @binding(1) var<uniform> n: vec4<u32>; @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3<u32>) { var x = f32(id.x) * 0.001; for (var i = 0u; i < n.x; i++) { x = sin(x) * 1.7 + 0.31; } o[id.x] = x; }' });
        const pipeline = device.createComputePipeline({ layout: 'auto', compute: { module, entryPoint: 'main' } });
        const out = device.createBuffer({ size: 262144, usage: GPUBufferUsage.STORAGE }), count = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
        return { pipeline, count, group: device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: out } }, { binding: 1, resource: { buffer: count } }] }) };
      })();
      queue.writeBuffer(kit.count, 0, new Uint32Array([loops, 0, 0, 0]));
      const encoder = device.createCommandEncoder(), pass = encoder.beginComputePass();
      pass.setPipeline(kit.pipeline); pass.setBindGroup(0, kit.group); pass.dispatchWorkgroups(1024); pass.end();
      submit.call(queue, [encoder.finish()]);
      own = false;
    };
    GPUQueue.prototype.submit = function (...a) { if (own) return submit.apply(this, a); spin(); if (loops > 0) extra(this); const r = submit.apply(this, a); mark = performance.now(); return r; };
    GPUBuffer.prototype.mapAsync = function (...a) { return map.apply(this, a).then((v) => { mark = performance.now(); return v; }); };
  }
  const post = self.postMessage.bind(self);
  self.postMessage = (m, ...r) => { if (m?.type === 'snapshot') spin(); return post(m, ...r); };
  self.addEventListener('message', (e) => { if (e.data?.type === 'advance') mark = performance.now(); });
})();\n`;

const IN_PAGE = `${CHANCE}
(() => {
  const K = window.__weak = { loops: 0, gaps: [], cards: [], on: false }, talk = new BroadcastChannel('weaker');
  K.tell = (m) => talk.postMessage(m);
  let gl, kit; K.pictures = []; K.marks = []; let corners = 0, draws = 0;
  const wrap = () => { for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) { const was = gl[name].bind(gl); const n = name === 'drawElements' ? (a) => a[1] : name === 'drawArrays' ? (a) => a[2] : name === 'drawElementsInstanced' ? (a) => a[1] * a[4] : name === 'drawArraysInstanced' ? (a) => a[2] * a[3] : (a) => a[3]; gl[name] = (...a) => { corners += n(a); draws += 1; return was(...a); }; } };
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) { const c = get.call(this, type, ...rest); if (c && type === 'webgl2' && !gl) { gl = c; wrap(); } return c; };
  const extra = (n) => {
    const was = [gl.getParameter(gl.FRAMEBUFFER_BINDING), gl.getParameter(gl.CURRENT_PROGRAM), gl.getParameter(gl.VERTEX_ARRAY_BINDING), gl.getParameter(gl.VIEWPORT), gl.getParameter(gl.TEXTURE_BINDING_2D)];
    kit ??= (() => {
      const make = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); return s; };
      const program = gl.createProgram();
      gl.attachShader(program, make(gl.VERTEX_SHADER, '#version 300 es\\nvoid main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }'));
      gl.attachShader(program, make(gl.FRAGMENT_SHADER, '#version 300 es\\nprecision highp float; uniform int n; out vec4 c; void main() { float x = gl_FragCoord.x * 0.001; for (int i = 0; i < n; i++) x = sin(x) * 1.7 + 0.31; c = vec4(x); }'));
      gl.linkProgram(program);
      const texture = gl.createTexture(), target = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      return { program, target, where: gl.getUniformLocation(program, 'n'), empty: gl.createVertexArray() };
    })();
    const on = [gl.DEPTH_TEST, gl.BLEND, gl.CULL_FACE, gl.SCISSOR_TEST].filter((c) => gl.isEnabled(c));
    on.forEach((c) => gl.disable(c));
    gl.bindFramebuffer(gl.FRAMEBUFFER, kit.target); gl.viewport(0, 0, 256, 256); gl.useProgram(kit.program); gl.uniform1i(kit.where, n); gl.bindVertexArray(kit.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    on.forEach((c) => gl.enable(c));
    gl.bindTexture(gl.TEXTURE_2D, was[4]); gl.bindFramebuffer(gl.FRAMEBUFFER, was[0]); gl.useProgram(was[1]); gl.bindVertexArray(was[2]); gl.viewport(...was[3]);
  };
  const tick = new MessageChannel(); let then;
  tick.port1.onmessage = () => { const f = then; then = undefined; f?.(); };
  const soon = (f) => { then = f; tick.port2.postMessage(0); };
  /** ms of the card for one loop of the extra work. */
  K.calibrate = async () => {
    const time = async (n) => { const v = []; for (let k = 0; k < 7; k += 1) { const t = performance.now(); extra(n); const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise(soon); v.push(performance.now() - t); } return v.sort((a, b) => a - b)[3]; };
    await time(4000);
    return (await time(16000) - await time(4000)) / 12000;
  };
  K.look = () => { const D = window.breaklineDiagnostics, out = {}; const scene = K.scene; scene?.traverseVisible?.((o) => { if (!o.isMesh && !o.isPoints && !o.isLine) return; const g = o.geometry; if (!g) return; const n = Math.min(g.drawRange?.count ?? Infinity, g.index?.count ?? g.attributes.position?.count ?? 0) * (g.isInstancedBufferGeometry ? Math.min(g.instanceCount, 1e7) : o.isInstancedMesh ? o.count : 1); const name = o.name || o.material?.name || o.material?.type || o.type; if (n > 300) out[name] = (out[name] ?? 0) + Math.round(n / 3); });
    const live = D.mode.liveFoam?.motion; return { meshes: out, foam: D.mode.liveFoam ? { needs: Math.round(live?.needs ?? 0) } : undefined }; };
  K.fixed = async () => { let card = Infinity, cpu = Infinity; for (let k = 0; k < 14; k += 1) { const t = performance.now(); extra(2000); const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise((d) => { const c = new MessageChannel(); c.port1.onmessage = d; c.port2.postMessage(0); }); card = Math.min(card, performance.now() - t); await new Promise((d) => setTimeout(d, 7)); }
    for (let k = 0; k < 8; k += 1) { const t = performance.now(); let x = 1; for (let i = 0; i < 1500000; i += 1) x = (x * 1103515245 + 12345) & 0x7fffffff; K.sink = x; cpu = Math.min(cpu, performance.now() - t); await new Promise((d) => setTimeout(d, 5)); } return [+card.toFixed(2), +cpu.toFixed(2)]; };
  const raf = window.requestAnimationFrame.bind(window), fences = []; let last = 0;
  const look = () => { while (fences.length && gl.getSyncParameter(fences[0].s, gl.SYNC_STATUS) === gl.SIGNALED) { const f = fences.shift(); gl.deleteSync(f.s); if (K.on) { K.cards.push(performance.now() - f.t); f.p[1] = +(performance.now() - f.t).toFixed(1); } } if (fences.length) soon(look); };
  window.requestAnimationFrame = (callback) => raf((time) => {
    const info = window.breaklineDiagnostics?.renderer?.info?.render, before = info?.frame, began = performance.now(); corners = 0; draws = 0;
    callback(time); const work = performance.now() - began;
    if (!gl || !info || info.frame === before) return;
    if (!K.hooked) { K.hooked = true; const R = window.breaklineDiagnostics.renderer, was = R.render.bind(R); R.render = (scene, camera) => { if (scene.children.length > (K.scene?.children.length ?? 3)) K.scene = scene; was(scene, camera); }; }
    if (K.loops > 0) extra(K.loops);
    if (!K.on) { last = 0; return; }
    if (last) K.gaps.push(time - last);
    last = time;
    const status = window.breaklineDiagnostics.mode.host.snapshot.status, p = [Math.round(time), 0, +work.toFixed(1), Math.round(corners / 3000), draws, +status.seaTime.toFixed(3), +(status.pipelineMs?.total ?? 0).toFixed(1), +(status.pipelineMs?.deviceMap ?? 0).toFixed(1), Math.round(100 * (globalThis.breaklineSeaGuard?.level.scale ?? 1))]; K.pictures.push(p);
    fences.push({ s: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t: performance.now(), p });
    if (K.pictures.length % 15 === 0) K.marks.push([Math.round(time), K.look()]);
    if (fences.length === 1) soon(look);
  });
})();`;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
  const file = join(dir, path === '/' ? 'index.html' : path);
  if (!existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  if (/surfZoneWorker/.test(path)) response.end(IN_WORKER + readFileSync(file, 'utf8'));
  else createReadStream(file).pipe(response);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const ORIGIN = `http://127.0.0.1:${server.address().port}/`;
const at = (v, f) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(f * s.length))] : NaN; };
/** Other programs that were busy in this case: they make a sample worse. */
const busy = () => execFileSync('ps', ['-Ao', '%cpu=,comm='], { encoding: 'utf8' }).split('\n').filter((l) => parseFloat(l) > 25 && !/Google Chrome|node|ps$/.test(l)).map((l) => l.trim().replace(/\/.*\//, '')).join(', ');

const give = takeTurn('long');
let rides = { release: give };
const page = await launch({ url: `${ORIGIN}build.json`, width: 1440, height: 810, port: 9476, args: ['--mute-audio', ...HEADLESS] });
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: IN_PAGE });
  await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settingsOf(arm)))}); location.href = ${JSON.stringify(`${ORIGIN}?diagnostics&${arm.address.replace(/^\?/, '')}`)}; true`).catch(() => {});
  await sleep(1200);
  await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 120000);
  await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(400);
  await page.click('.spot-card', 'Canyon'); await sleep(200); await page.click('.segmented button', 'Medium'); await sleep(200);
  if (PLACE === 'walk') { await page.click('button', 'Walk the beach'); await onScreen('beach'); } else { await page.click('.button-primary', 'Paddle out'); await onScreen('ride'); }
  await page.waitFor(`!document.querySelector('.is-scene-pending')`, 120000); await sleep(6000);
  rides = holdRides(Math.ceil(total / 60) + 1, give);
  if (processor > 1 || card > 1) {
    const perLoop = await page.eval('window.__weak.calibrate()');
    await page.eval('(() => { const K = window.__weak; K.cards = []; K.pictures = []; K.on = true; return true; })()'); await sleep(3000);
    const own = Math.max(4, at(await page.eval('(() => { const K = window.__weak; K.on = false; const v = K.cards; K.cards = []; K.pictures = []; K.marks = []; K.gaps = []; return v; })()'), 0.5) - BETWEEN_MS);
    await page.send('Emulation.setCPUThrottlingRate', { rate: processor });
    await page.eval(`(() => { const K = window.__weak; K.loops = ${Math.round(((card - 1) * own) / perLoop)}; K.tell({ slow: ${processor}, loops: ${Math.round(((card - 1) * WATER_MS) / perLoop)} }); return true; })()`);
    console.log(`as a computer with a processor ${processor} times slower and a card ${card} times weaker: ${((card - 1) * own).toFixed(1)} ms more a picture, ${((card - 1) * WATER_MS).toFixed(1)} ms more a water step`); await sleep(2000);
  }
  // The walk goes round a square, 2.5 s a side.
  const KEYS = [['ArrowUp', 38], ['ArrowRight', 39], ['ArrowDown', 40], ['ArrowLeft', 37]];
  let side = 0, walking = PLACE === 'walk';
  const key = (type, [code, n]) => page.send('Input.dispatchKeyEvent', { type, code, key: code, windowsVirtualKeyCode: n });
  const square = (async () => { while (walking) { await key('keyDown', KEYS[side]); await sleep(2500); await key('keyUp', KEYS[side]); side = (side + 1) % 4; } })();
  await page.eval('(() => { const K = window.__weak; K.on = true; return true; })()');
  const speed = [], start = Date.now(); while (Date.now() - start < total * 1000) { speed.push([Math.round((Date.now() - start) / 1000), ...(await page.eval('window.__weak.fixed()')), busy()]); await sleep(9000); } speed.push([Math.round((Date.now() - start) / 1000), ...(await page.eval('window.__weak.fixed()')), busy()]);
  console.log('the same fixed work, ms (card, processor):'); for (const [t, card, cpu, others] of speed) console.log(`  ${String(t).padStart(3)} s  card ${card}  processor ${cpu}  ${others}`);
  const r = await page.eval('(() => { const K = window.__weak; K.on = false; return { pictures: K.pictures, marks: K.marks }; })()');
  const rows = r.pictures;
  walking = false; await square; rides.release();
  writeFileSync(OUT, `${JSON.stringify({ arm: NAME, place: PLACE, as: `${processor}x${card}`, address: arm.address, preset: arm.preset, graphics: arm.graphics, speed, marks: r.marks, rows })}\n`);
  // Two seconds a line.
  const by = new Map(); for (const p of rows) { const k = Math.floor((p[0] - rows[0][0]) / 2000); (by.get(k) ?? by.set(k, []).get(k)).push(p); }
  for (const [k, ps] of by) { const col = (i, f = 0.5) => at(ps.map((p) => p[i]), f); const sea = (ps.at(-1)[5] - ps[0][5]) / ((ps.at(-1)[0] - ps[0][0]) / 1000); console.log(`${String(k * 2).padStart(3)} s  sea second ${ps[0][5].toFixed(0).padStart(3)}  sea ${sea.toFixed(2)}  picture ${String(col(1)).padStart(5)} (${col(1, 0.9)})  page ${col(2)}  corners ${col(3)}k  draws ${col(4)}  step ${col(6)} wait ${col(7)}  pictures ${ps.length}  size ${col(8)} %`); }
  const first = rows[0], last = rows.at(-1); const wall = (last[0] - first[0]) / 1000; const gaps = rows.slice(1).map((p, i) => p[0] - rows[i][0]).sort((a, b) => b - a), worst = gaps.slice(0, Math.max(1, Math.round(gaps.length / 100)));
  const sizes = {}; for (const p of rows) sizes[p[8]] = (sizes[p[8]] ?? 0) + 1;
  console.log(`whole run: ${wall.toFixed(0)} s, sea ${((last[5] - first[5]) / wall).toFixed(3)}, pictures a second ${((rows.length - 1) / wall).toFixed(1)} (slowest 1 %: ${((1000 * worst.length) / worst.reduce((a, b) => a + b, 0)).toFixed(1)}), picture ${at(rows.map((p) => p[1]), 0.5)} (${at(rows.map((p) => p[1]), 0.95)}) ms, sizes ${Object.entries(sizes).map(([k, n]) => `${k} %: ${(100 * n / rows.length).toFixed(0)} % of the time`).join(', ')}`);
} catch (error) { console.log('STOPPED', error.message); } finally { await page.close(); server.close(); rides.release(); }
process.exit(0);
