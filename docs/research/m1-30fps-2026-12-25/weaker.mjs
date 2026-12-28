// A weaker computer played on this one (dev only), for long.mjs and menu.mjs: the game's files served with a slowing in the sea's worker, and the
// same for the page and the card. What it does and leaves out is told at the head of long.mjs.
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { CHANCE, TYPES } from './lib.mjs';

/** What a water step costs the card alone, ms (docs/research/sea-step-2026-12-24; its wait and copy not counted). */
export const WATER_MS = 3;
/** What the time of a picture holds besides the picture itself: the water step that comes in between, ms. */
export const BETWEEN_MS = 4.5;

const IN_WORKER = `(() => {
  let slow = 1, loops = 0, mark = performance.now(), device, own = false, kit, tell = false, sent = 0, diary = [], open = false;
  // The diary, [what, when, how many steps]: 0 a hand-over has come in, 1 a water step is with the card, 2 its water is back, 3 the answer is out.
  const talk = new BroadcastChannel('weaker'), note = (what, steps = 0) => { if (diary.length < 60000) diary.push(what, +(performance.timeOrigin + performance.now()).toFixed(2), steps); };
  talk.onmessage = ({ data: d }) => { if (d.slow !== undefined) { slow = d.slow; loops = d.loops; } if (d.tell !== undefined) tell = d.tell; if (d.fresh) diary = []; if (d.give) talk.postMessage({ diary }); };
  const spin = () => { if (slow > 1) { const until = performance.now() + (slow - 1) * (performance.now() - mark); while (performance.now() < until); } mark = performance.now(); };
  const end = new MessageChannel(), close = () => { if (open) { open = false; spin(); } }; end.port1.onmessage = close;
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
    GPUQueue.prototype.submit = function (...a) { if (own) return submit.apply(this, a); spin(); if (loops > 0) extra(this); const r = submit.apply(this, a); mark = performance.now(); open = true; end.port2.postMessage(0); note(1); sent += 1; if (tell) post({ type: 'with the card', sent }); return r; };
    GPUBuffer.prototype.mapAsync = function (...a) { const n = sent; return map.apply(this, a).then((v) => { note(2, n); close(); mark = performance.now(); if (tell) post({ type: 'back', sent: n }); return v; }); };
  }
  const post = self.postMessage.bind(self);
  self.postMessage = (m, ...r) => { if (m?.type === 'snapshot') { open = false; spin(); note(3); } return post(m, ...r); };
  self.addEventListener('message', (e) => { if (e.data?.type === 'advance') { mark = performance.now(); sent = 0; note(0, e.data.steps); } });
})();\n`;

export const IN_PAGE = `${CHANCE}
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
  const look = () => { while (fences.length && gl.getSyncParameter(fences[0].s, gl.SYNC_STATUS) === gl.SIGNALED) { const f = fences.shift(); gl.deleteSync(f.s); if (K.on) { K.cards.push(performance.now() - f.t); f.p[1] = +(performance.now() - f.t).toFixed(1); f.p[13] = +(performance.now()).toFixed(1); } } if (fences.length) soon(look); };
  K.fence = (p) => { fences.push({ s: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t: performance.now(), p }); if (fences.length === 1) soon(look); };
  window.requestAnimationFrame = (callback) => raf((time) => {
    const info = window.breaklineDiagnostics?.renderer?.info?.render, before = info?.frame, began = performance.now(); corners = 0; draws = 0; K.began = began; K.big = undefined;
    callback(time); const work = performance.now() - began;
    if (!gl || !info || info.frame === before) return;
    if (!K.hooked) { K.hooked = true; const R = window.breaklineDiagnostics.renderer, was = R.render.bind(R); R.render = (scene, camera) => { if (scene.children.length > (K.scene?.children.length ?? 3)) K.scene = scene; const from = performance.now(); was(scene, camera); if (scene === K.scene) K.big = [from, performance.now()]; }; }
    if (K.loops > 0) extra(K.loops);
    if (K.standing) window.__stand.stand(window.breaklineDiagnostics.mode.host.snapshot.status);
    if (!K.on) { last = 0; return; }
    if (last) K.gaps.push(time - last);
    last = time;
    const status = window.breaklineDiagnostics.mode.host.snapshot.status, p = [Math.round(time), 0, +work.toFixed(1), Math.round(corners / 3000), draws, +status.seaTime.toFixed(3), +(status.pipelineMs?.total ?? 0).toFixed(1), +(status.pipelineMs?.deviceMap ?? 0).toFixed(1), Math.round(100 * (globalThis.breaklineSeaGuard?.level.scale ?? 1)), status.ride?.phase === 'standing' ? 1 : 0, +began.toFixed(1), ...(K.big ?? [NaN, NaN]).map((t) => +t.toFixed(1)), 0]; K.pictures.push(p);
    fences.push({ s: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t: performance.now(), p });
    if (K.pictures.length % 15 === 0) K.marks.push([Math.round(time), K.look()]);
    if (fences.length === 1) soon(look);
  });
})();`;

/** Serves a built game with the slowing put in front of the sea's worker. */
export async function serveWeaker(dir) {
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
    const file = join(dir, path === '/' ? 'index.html' : path);
    if (!existsSync(file) || !statSync(file).isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    if (/surfZoneWorker/.test(path)) response.end(IN_WORKER + readFileSync(file, 'utf8'));
    else createReadStream(file).pipe(response);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { origin: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

export const at = (v, f) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(f * s.length))] : NaN; };
/** Other programs that were busy in this case: they make a sample worse. */
/** macOS's own word for the heat: 0 cool, then 1 to 4. A Mac without a fan lowers its clock before it says 1: the fixed sum is 11.2 ms at the full 3.2 GHz, 15.8 at 2.3 and 20 at 1.8. */
const heat = () => { try { return Number(execFileSync('notifyutil', ['-g', 'com.apple.system.thermalpressurelevel'], { encoding: 'utf8' }).trim().split(/\s+/).pop()) || 0; } catch { return 0; } };
export const busy = () => [heat() ? `heat ${heat()}` : '', ...execFileSync('ps', ['-Ao', '%cpu=,comm='], { encoding: 'utf8' }).split('\n').filter((l) => parseFloat(l) > 25 && !/Google Chrome|node|ps$/.test(l)).map((l) => l.trim().replace(/\/.*\//, ''))].filter(Boolean).join(', ');

/** What one picture costs this card by itself, ms, seen for `ms`; and the card's time for one loop of the extra work. */
export async function ownPicture(page, sleep, ms = 3000) {
  const perLoop = await page.eval('window.__weak.calibrate()');
  await page.eval('(() => { const K = window.__weak; K.cards = []; K.pictures = []; K.on = true; return true; })()'); await sleep(ms);
  const cards = await page.eval('(() => { const K = window.__weak; K.on = false; const v = K.cards; K.cards = []; K.pictures = []; K.marks = []; K.gaps = []; return v; })()');
  return { perLoop, own: Math.max(4, at(cards, 0.5) - BETWEEN_MS) };
}
/** From here on the page, its worker and its card are those of the weaker computer. */
export async function weaken(page, processor, card, { perLoop, own }) {
  await page.send('Emulation.setCPUThrottlingRate', { rate: processor });
  await page.eval(`(() => { const K = window.__weak; K.loops = ${Math.round(((card - 1) * own) / perLoop)}; K.tell({ slow: ${processor}, loops: ${Math.round(((card - 1) * WATER_MS) / perLoop)} }); return true; })()`);
}
