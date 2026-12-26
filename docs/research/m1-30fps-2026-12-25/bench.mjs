// The game's frame rate on this machine, arm by arm (dev only): a production build served from a folder, Chrome driven
// through the game's own menus to the Canyon's beach walk and its line-up.
//   node docs/research/m1-30fps-2026-12-25/bench.mjs <arms.json> <out.json> [--dir=dist] [--only=name,name] [--places=walk,ride] [--seconds=10] [--visible]
// An arm: { name, address, preset, graphics?, extra?, size?, dir?, sweep?: [{ name, js }] }; `graphics` overrides the preset's values
// (the preset becomes Custom), `extra` is added to the address. Night rides (breakline-night) are held still meanwhile (SIGSTOP)
// and always let go again. Every sample: the drawn frames' gaps, the graphics card's time per picture (a timer query round
// the frame callback), the page's own work, the sea's speed (sea seconds per wall second) and its worker's step by part.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { join, resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { BUSY_SUM, CHANCE, FIXED_SUM, HEADLESS, holdRides, serve, settingsOf } from './lib.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [ARMS, OUT] = argv.filter((a) => !a.startsWith('--'));
const DIR = resolve(flags.dir ?? 'dist');
const SECONDS = Number(flags.seconds ?? 10);
const PLACES = (flags.places ?? 'walk,ride').split(',');
const only = flags.only?.split(',');
const arms = JSON.parse(readFileSync(ARMS, 'utf8')).filter((arm) => !only || only.includes(arm.name));

const rides = flags.keepRides ? { count: 0, release() {}, awake: () => 0 } : holdRides(Number(flags.holdMinutes ?? 25));
if (rides.count) console.log(`${rides.count} night rides held still`);
const server = await serve(DIR), ORIGIN = server.origin;

// ---- what the page records of itself
const INSTRUMENT = `${CHANCE}
(() => {
  if (window.__m1) return;
  const P = window.__m1 = { on: false, frames: [], gpu: [], sea: [], errors: [], draws: 0, tris: 0, work: 0, sizes: {}, picture: {} };
  P.start = () => { P.frames = []; P.gpu = []; P.gpuAt = []; P.sea = []; P.on = true; };
  P.stop = () => { P.on = false; };
  addEventListener('error', (e) => P.errors.push(String(e.message)));
  addEventListener('unhandledrejection', (e) => P.errors.push(String(e.reason)));
  const NativeWorker = window.Worker;
  window.Worker = class extends NativeWorker {
    constructor(...args) { super(...args); this.addEventListener('message', ({ data }) => { const s = data?.snapshot?.status; if (s && P.on) P.sea.push([performance.now(), s.seaTime, s.pipelineMs, s.stepMs]); }); }
  };
  let game = null, ext = null; const pending = [];
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) { const gl = get.call(this, type, ...rest); if (gl && type === 'webgl2' && !game) { game = gl; ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); } return gl; };
  const proto = WebGL2RenderingContext.prototype;
  const wrap = (name, fn) => { const old = proto[name]; proto[name] = function (...args) { if (this === game) fn(args); return old.apply(this, args); }; };
  const count = (mode, n, i = 1) => { P.draws += 1; if (mode === 4) P.tris += (n / 3) * i; const k = mode + ':' + Math.round(n * i); P.sizes[k] = (P.sizes[k] ?? 0) + 1; };
  wrap('drawArrays', ([m, , n]) => count(m, n)); wrap('drawElements', ([m, n]) => count(m, n));
  wrap('drawArraysInstanced', ([m, , n, i]) => count(m, n, i)); wrap('drawElementsInstanced', ([m, n, , , i]) => count(m, n, i));
  wrap('drawRangeElements', ([m, , , n]) => count(m, n));
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => raf((time) => {
    const from = performance.now(); const before = P.draws; let query = null;
    if (P.on && ext && !game.isContextLost() && window.__m1gpu !== false) { query = game.createQuery(); game.beginQuery(ext.TIME_ELAPSED_EXT, query); }
    try { callback(time); } finally { if (query) { game.endQuery(ext.TIME_ELAPSED_EXT); if (P.draws > before) pending.push(query); else game.deleteQuery(query); } P.work += performance.now() - from; }
  });
  const loop = (time) => {
    while (pending.length && game.getQueryParameter(pending[0], game.QUERY_RESULT_AVAILABLE)) { const q = pending.shift(); const ns = game.getQueryParameter(q, game.QUERY_RESULT); game.deleteQuery(q); if (P.on && !game.getParameter(ext.GPU_DISJOINT_EXT)) { P.gpu.push(ns / 1e6); P.gpuAt.push(performance.now()); } }
    if (P.on) P.frames.push([time, P.draws, P.tris, P.work]);
    if (P.draws) P.picture = P.sizes; P.sizes = {}; P.draws = 0; P.tris = 0; P.work = 0; raf(loop);
  };
  raf(loop);
})();`;
const SUMMARY = `(() => {
  const P = window.__m1, q = (v, p) => { const s = [...v].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null; };
  const r = (v, d = 2) => (v === null || v === undefined || !Number.isFinite(v) ? null : +v.toFixed(d));
  const drawn = P.frames.filter((f) => f[1] > 0), t = drawn.map((f) => f[0]), gaps = t.slice(1).map((x, i) => x - t[i]);
  const span = t.length > 1 ? (t.at(-1) - t[0]) / 1000 : 0, sea = P.sea, pipe = {};
  for (const key of Object.keys(sea.find((s) => s[2])?.[2] ?? {})) pipe[key] = r(q(sea.map((s) => s[2]?.[key]).filter(Number.isFinite), 0.5));
  const slowest = [...gaps].sort((x, y) => y - x), one = slowest.slice(0, Math.max(1, Math.round(gaps.length / 100)));
  const c = document.querySelector('canvas'), g = window.breaklineSeaGuard;
  // What each second of the sea was drawn with: two samples are alike only where they show the same sea.
  const bySea = {}; let at = 0; for (const f of drawn) { while (at + 1 < sea.length && sea[at + 1][0] <= f[0]) at += 1; if (sea[at]) (bySea[Math.floor(sea[at][1])] ??= []).push(f[2] / 1000); }
  // The run in stretches of 10 s: one middle hides a machine that grows hot, or a dear stretch of the wave.
  const stretches = []; for (let from = t[0]; from + 9000 < t.at(-1); from += 10000) { const within = (at) => at >= from && at < from + 10000, f = drawn.filter((d) => within(d[0])), g = f.slice(1).map((d, i) => d[0] - f[i][0]), w = sea.filter((d) => within(d[0]));
    stretches.push({ sea: w.length > 1 ? r((w.at(-1)[1] - w[0][1]) / ((w.at(-1)[0] - w[0][0]) / 1000)) : null, card: r(q(P.gpu.filter((_, i) => within(P.gpuAt[i])), 0.5), 1), page: r(q(f.map((d) => d[3]), 0.5), 1), late: g.filter((x) => x > 34.5).length, ktris: Math.round((q(f.map((d) => d[2]), 0.5) ?? 0) / 1000), step: r(q(w.map((d) => d[3]).filter(Number.isFinite), 0.5), 1) }); }
  return { stretches, trisBySeaSecond: Object.entries(bySea).map(([k, v]) => k + ':' + Math.round(q(v, 0.5))).join(' '), fps: r(span ? (t.length - 1) / span : 0, 1), low1: r(one.length ? 1000 / (one.reduce((s, x) => s + x, 0) / one.length) : 0, 1), gapP50: r(q(gaps, 0.5)), gapP95: r(q(gaps, 0.95)), gapMax: r(q(gaps, 1), 1),
    under30: r(100 * gaps.filter((x) => x > 34.5).length / Math.max(1, gaps.length), 1), gpuP50: r(q(P.gpu, 0.5)), gpuP95: r(q(P.gpu, 0.95)), workP50: r(q(drawn.map((f) => f[3]), 0.5)), workP95: r(q(drawn.map((f) => f[3]), 0.95)),
    draws: q(drawn.map((f) => f[1]), 0.5), ktris: Math.round((q(drawn.map((f) => f[2]), 0.5) ?? 0) / 1000),
    seaRate: sea.length > 1 ? r((sea.at(-1)[1] - sea[0][1]) / ((sea.at(-1)[0] - sea[0][0]) / 1000), 3) : null, stepMs: r(q(sea.map((s) => s[3]).filter(Number.isFinite), 0.5)), pipe,
    canvas: c ? c.width + 'x' + c.height : null, guard: g ? r(g.level.scale) : null, screen: document.querySelector('#app')?.dataset.screen, seaTime: r(sea.at(-1)?.[1], 0), wave: window.breaklineDiagnostics?.mode?.config?.seed ?? null, errors: P.errors.slice(0, 3), hidden: document.hidden };
})()`;

mkdirSync(join(resolve(OUT), '..'), { recursive: true });
const WIDTH = Number(flags.width ?? 1440), HEIGHT = Number(flags.height ?? 810);
const page = await launch({ url: `${ORIGIN}build.json`, width: WIDTH, height: HEIGHT, port: Number(flags.cdp ?? 9471),
  args: ['--mute-audio', ...(flags.visible ? [] : HEADLESS)] });
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: INSTRUMENT });
const run = { date: new Date().toISOString(), commit: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(), headless: !flags.visible, ridesHeld: rides.count, samples: [] };
const save = () => writeFileSync(OUT, `${JSON.stringify(run, null, 1)}\n`);
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 180000);
const key = (type, code, name, keyCode) => page.send('Input.dispatchKeyEvent', { type, code, key: name, windowsVirtualKeyCode: keyCode });
const ARROWS = [['ArrowUp', 38], ['ArrowLeft', 37], ['ArrowDown', 40], ['ArrowRight', 39]];

/** `--profile`: the page's own work by function, ms a second (build with `--minify false` for the names). */
function profiled({ profile }, name) {
  const by = new Map(), nodes = new Map(profile.nodes.map((n) => [n.id, n]));
  const span = (profile.endTime - profile.startTime) / 1e6, parent = new Map();
  for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  const add = (key, at, ms) => { const e = by.get(key) ?? [0, 0]; e[at] += ms; by.set(key, e); };
  const title = ({ callFrame: c }) => `${c.functionName || '(anonymous)'} ${c.url.split('/').pop()}:${c.lineNumber + 1}`;
  profile.samples.forEach((id, k) => {
    const ms = profile.timeDeltas[k] / 1000 / span, seen = new Set();
    add(title(nodes.get(id)), 0, ms);
    for (let n = id; n !== undefined; n = parent.get(n)) { const t = title(nodes.get(n)); if (!seen.has(t)) { seen.add(t); add(t, 1, ms); } }
  });
  const rows = [...by].map(([k, [self, all]]) => ({ k, self: +self.toFixed(1), all: +all.toFixed(1) }));
  writeFileSync(OUT.replace(/\.json$/, `-profile-${name}.json`), JSON.stringify(rows.filter((r) => r.all > 0.5).sort((a, b) => b.all - a.all), null, 1));
  console.log(`  own work, ms a second: ${rows.sort((a, b) => b.self - a.self).slice(0, 25).map((r) => `${r.k} ${r.self}`).join(' | ')}`);
}

async function sample(arm, place, during) {
  const before = await page.eval(FIXED_SUM); let awake = 0;
  const watch = setInterval(() => { awake = Math.max(awake, rides.awake()); }, 5000);
  await page.eval(`window.__m1gpu = ${flags.noGpuTimer ? 'false' : 'true'}; window.__m1.start()`);
  if (flags.profile) { await page.send('Profiler.enable'); await page.send('Profiler.setSamplingInterval', { interval: 250 }); await page.send('Profiler.start'); }
  if (during) await during(); else await sleep(SECONDS * 1000);
  if (flags.profile) profiled(await page.send('Profiler.stop'), `${arm.name}-${place}`);
  await page.eval('window.__m1.stop()'); clearInterval(watch);
  const sum = [before, await page.eval(FIXED_SUM)], quiet = !awake && Math.max(...sum) < BUSY_SUM;
  const stats = await page.eval(SUMMARY);
  run.samples.push({ arm: arm.name, place, ...stats, sum, awake, quiet, load: loadavg().map((v) => +v.toFixed(1)) });
  save();
  const p = stats.pipe ?? {};
  console.log(`${arm.name.padEnd(26)} ${place.padEnd(5)} fps ${String(stats.fps).padStart(5)} low1 ${String(stats.low1).padStart(5)} under30 ${String(stats.under30).padStart(5)}% | card ${stats.gpuP50}/${stats.gpuP95} ms | page ${stats.workP50}/${stats.workP95} ms | sea ${stats.seaRate} step ${p.total ?? stats.stepMs} ms (water ${p.water ?? '-'}, foam ${p.foam ?? '-'}, board ${p.board ?? '-'}) | ${stats.draws} draws ${stats.ktris}k tris | wave ${stats.wave} from ${stats.trisBySeaSecond.split(':')[0]} s | ${stats.canvas} guard ${stats.guard} | fixed sum ${sum.join(' and ')} ms${quiet ? '' : ` NOT QUIET, throw away (${awake} rides awake)`}${stats.errors.length ? ` ERR ${stats.errors[0]}` : ''}`);
  if (stats.stretches.length > 2) console.log(stats.stretches.map((v, k) => `  ${10 * k} s: sea ${v.sea} card ${v.card} page ${v.page} step ${v.step} late ${v.late} tris ${v.ktris}k`).join('\n'));
  if (flags.tally) console.log(`  thousand triangles by the sea's second: ${stats.trisBySeaSecond}`);
  if (flags.tally) console.log(`  one picture's draws (mode:corners x times): ${JSON.stringify(await page.eval('window.__m1.picture'))}`);
  if (flags.shots) { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 72 }); writeFileSync(OUT.replace(/\.json$/, `-${arm.name}-${place}.jpg`.replace(/[^a-zA-Z0-9.\-/]+/g, '_')), Buffer.from(data, 'base64')); }
}

try {
  const gpu = await page.eval(`(async () => { const gl = document.createElement('canvas').getContext('webgl2'); const e = gl.getExtension('WEBGL_debug_renderer_info'); const adapter = navigator.gpu ? await navigator.gpu.requestAdapter() : null; return { webgl: gl.getParameter(e.UNMASKED_RENDERER_WEBGL), webgpu: adapter ? [adapter.info?.vendor, adapter.info?.architecture].join(' ') : 'none', dpr: devicePixelRatio, view: innerWidth + 'x' + innerHeight }; })()`);
  run.browser = gpu; console.log(JSON.stringify(gpu));
  for (const arm of arms) {
    server.from(arm.dir ?? DIR);
    const settings = settingsOf(arm);
    const address = `${ORIGIN}?diagnostics&${(arm.address ?? '').replace(/^\?/, '')}${arm.extra ?? ''}`;
    await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))}); location.href = ${JSON.stringify(address)}; true`).catch(() => {});
    await sleep(1200);
    const began = Date.now();
    await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 180000);
    const menuS = (Date.now() - began) / 1000;
    for (const place of PLACES) {
      const start = Date.now();
      await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(500);
      await page.click('.spot-card', 'Canyon'); await sleep(250);
      await page.click('.segmented button', arm.size ?? 'Medium'); await sleep(250);
      if (place === 'walk') {
        await page.click('button', 'Walk the beach'); await onScreen('beach');
        await page.waitFor(`!document.querySelector('.is-scene-pending')`, 180000);
        console.log(`  (menu after ${menuS.toFixed(0)} s, beach after ${((Date.now() - start) / 1000).toFixed(0)} s)`);
        await sleep(5000);
        let at = 0; const down = () => key('keyDown', ...ARROWS[at].flatMap((v, i) => (i ? [ARROWS[at][0], v] : [v]))); const up = () => key('keyUp', ...ARROWS[at].flatMap((v, i) => (i ? [ARROWS[at][0], v] : [v])));
        await down(); await sleep(1500);
        await sample(arm, place, async () => { for (let s = 0; s < SECONDS; s += 2.5) { await sleep(2500); await up(); at = (at + 1) % 4; await down(); } });
        await up();
      } else {
        await page.click('.button-primary', 'Paddle out'); await onScreen('ride');
        await page.waitFor(`!document.querySelector('.is-scene-pending')`, 180000);
        console.log(`  (line-up after ${((Date.now() - start) / 1000).toFixed(0)} s)`);
        await sleep(Number(flags.warm ?? 6) * 1000);
        // `--cool=80`: so many seconds in the pause menu before the sample, the sea standing still: is it the wave that is dear, or the heat?
        if (flags.cool) { await page.press('Escape'); await onScreen('pause'); await sleep(Number(flags.cool) * 1000); await page.click('button', 'Resume'); await onScreen('ride'); await sleep(2000); }
        if (!arm.sweep) await sample(arm, place);
        // A sweep: the same ride, one change of the picture after another (`js` runs in the page).
        else for (const step of arm.sweep) { await page.eval(`(() => { const D = window.breaklineDiagnostics, R = D.renderer; ${step.js} })(); true`); await sleep(Number(flags.settle ?? 2.5) * 1000); await sample({ ...arm, name: step.name }, place); }
      }
      await page.press('Escape'); await onScreen('pause'); await page.click('button', 'Quit to menu'); await onScreen('menu'); await sleep(400);
    }
  }
} catch (error) {
  console.log(`STOPPED: ${error.message}`); run.error = error.message; save();
  try { const { data } = await page.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(OUT.replace(/\.json$/, '-error.png'), Buffer.from(data, 'base64')); } catch { /* gone */ }
} finally { save(); await page.close(); server.close(); rides.release(); }
process.exit(0);
