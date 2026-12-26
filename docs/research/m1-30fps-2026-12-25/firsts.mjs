// Which picture programs the game builds while one plays, when, and how long the picture stands still for them (dev only).
//   node docs/research/m1-30fps-2026-12-25/firsts.mjs <arms.json> <arm> <out.json> [--places=walk,ride] [--seconds=14] [--dir=dist]
// Every picture that took over 60 ms is listed with the sea's second and the programs three.js made for it (their keys), the
// time the page waited in the calls that ask a program whether it is ready, and what the FIRST drawing with a program cost
// (the card's own form of it is built then): a wait for the card's process before and after it. The night rides sleep meanwhile.
// `--fresh`: as on a first visit. macOS keeps every program it has once built, for all browser profiles, so a second run is not a
// new player's: this puts a number of its own into every program, and the machine has never seen one of them.
// `--keepRides`: only the names and the order are wanted, so nothing is put to sleep.
// `--like=bench`: five seconds standing, then 2.5 s in each direction, as bench.mjs walks.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { CHANCE, HEADLESS, holdRides, serve, settingsOf } from './lib.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [ARMS, ARM, OUT] = argv.filter((a) => !a.startsWith('--'));
const arm = JSON.parse(readFileSync(ARMS, 'utf8')).find((a) => a.name === ARM);
if (!arm) throw new Error(`no arm ${ARM}`);
const PLACES = (flags.places ?? 'walk,ride').split(','), SECONDS = Number(flags.seconds ?? 14);

const INSTRUMENT = `${CHANCE}
window.__fresh = ${flags.fresh ? 1000 + Math.floor(Math.random() * 9e6) : 0};
(() => {
  if (window.__firsts) return;
  const F = window.__firsts = { place: 'menu', events: [], waits: [], draws: [], errors: [], sea: null };
  const NativeWorker = window.Worker;
  window.Worker = class extends NativeWorker { constructor(...args) { super(...args); this.addEventListener('message', ({ data }) => { const s = data?.snapshot?.status; if (s) F.sea = s.seaTime; }); } };
  addEventListener('error', (e) => F.errors.push(String(e.message)));
  const names = new WeakMap(), sources = new WeakMap(), proto = WebGL2RenderingContext.prototype;
  const old = {}; for (const k of ['shaderSource', 'attachShader', 'getProgramParameter', 'getProgramInfoLog', 'getUniformLocation', 'getActiveUniform', 'getAttribLocation', 'getShaderInfoLog', 'getShaderParameter']) old[k] = proto[k];
  const salt = window.__fresh ?? 0;
  proto.shaderSource = function (shader, text) {
    if (salt) text = text.replace(/void main\\(\\s*(void)?\\s*\\)\\s*\\{/, 'uniform highp float freshVisit; void main() { if ( freshVisit > ' + salt + '.0 ) return;');
    sources.set(shader, (/#define SHADER_NAME (\\S+)/.exec(text) ?? [])[1] ?? '?'); return old.shaderSource.call(this, shader, text);
  };
  proto.attachShader = function (program, shader) { names.set(program, sources.get(shader)); return old.attachShader.call(this, program, shader); };
  for (const k of ['getProgramParameter', 'getProgramInfoLog', 'getUniformLocation', 'getActiveUniform', 'getAttribLocation']) proto[k] = function (program, ...rest) {
    const from = performance.now(), value = old[k].call(this, program, ...rest), took = performance.now() - from;
    if (took > 8) F.waits.push([performance.now(), program, k, Math.round(took)]);
    return value;
  };
  // The first drawing with a program on one kind of target with one kind of blending: the card builds its own form of it then.
  const state = { program: null, target: null, blend: false }, drawn = new WeakMap(), targets = new WeakMap(); let targetIds = 0;
  const useProgram = proto.useProgram, bindFramebuffer = proto.bindFramebuffer, enable = proto.enable, disable = proto.disable, getError = proto.getError;
  proto.useProgram = function (p) { state.program = p; return useProgram.call(this, p); };
  proto.bindFramebuffer = function (t, f) { if (t !== this.READ_FRAMEBUFFER) state.target = f; return bindFramebuffer.call(this, t, f); };
  proto.enable = function (c) { if (c === this.BLEND) state.blend = true; return enable.call(this, c); };
  proto.disable = function (c) { if (c === this.BLEND) state.blend = false; return disable.call(this, c); };
  for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) {
    const draw = proto[k];
    proto[k] = function (...args) {
      const p = state.program; if (!p) return draw.apply(this, args);
      if (state.target && !targets.has(state.target)) targets.set(state.target, ++targetIds);
      const how = (state.target ? 'to ' + targets.get(state.target) : 'screen') + (state.blend ? ' blended' : '');
      let seen = drawn.get(p); if (!seen) drawn.set(p, seen = new Set());
      if (seen.has(how)) return draw.apply(this, args);
      seen.add(how);
      const a = performance.now(); getError.call(this); const b = performance.now();
      draw.apply(this, args); getError.call(this); const c = performance.now();
      if (b - a > 8 || c - b > 8) F.draws.push([c, p, how, Math.round(b - a), Math.round(c - b), k, args[1]]);
    };
  }
  const short = (key) => key.split(',').filter((part) => /[a-z]-|[A-Z][a-z]+[A-Z]|breakline/.test(part)).join(' ').replace(/breakline-water-surface-rich.*?-rock-bed/, 'WATER').slice(0, 160);
  // What a program is called: its three.js key, or the first words of its text.
  F.title = (program) => { const own = window.breaklineDiagnostics?.renderer?.info?.programs?.find((q) => q.program === program); return (names.get(program) ?? '?') + ' ' + (own ? '[' + short(own.cacheKey) + ' #' + own.id + ']' : ''); };
  const known = new Set(); let last = null, tally = 0;
  const raf = window.requestAnimationFrame.bind(window);
  const loop = (time) => {
    const D = window.breaklineDiagnostics, programs = D?.renderer?.info?.programs;
    const fresh = [];
    if (programs && programs.length !== tally || programs?.some((p) => !known.has(p.id))) { for (const p of programs) if (!known.has(p.id)) { known.add(p.id); fresh.push([p.name, short(p.cacheKey), p.cacheKey.length]); } tally = programs.length; }
    const gap = last === null ? 0 : time - last; last = time;
    if (gap > 60 || fresh.length) F.events.push({ place: F.place, at: Math.round(time), sea: F.sea, gap: Math.round(gap), fresh });
    raf(loop);
  };
  raf(loop);
})();`;

const rides = flags.keepRides ? { release() {} } : holdRides(6), server = await serve(resolve(arm.dir ?? flags.dir ?? 'dist'));
const page = await launch({ url: `${server.origin}build.json`, width: 1440, height: 810, port: 9473, args: ['--mute-audio', ...HEADLESS] });
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 180000);
const key = (type, code, keyCode) => page.send('Input.dispatchKeyEvent', { type, code, key: code, windowsVirtualKeyCode: keyCode });
const out = { date: new Date().toISOString(), arm: arm.name, places: {} };
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: INSTRUMENT });
  await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settingsOf(arm)))}); location.href = ${JSON.stringify(`${server.origin}?diagnostics&${arm.address.replace(/^\?/, '')}${arm.extra ?? ''}`)}; true`).catch(() => {});
  await sleep(1200);
  await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 180000);
  for (const place of PLACES) {
    await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(500);
    await page.click('.spot-card', 'Canyon'); await sleep(250);
    await page.click('.segmented button', arm.size ?? 'Medium'); await sleep(250);
    await page.click(place === 'walk' ? 'button' : '.button-primary', place === 'walk' ? 'Walk the beach' : 'Paddle out'); await onScreen(place === 'walk' ? 'beach' : 'ride');
    await page.waitFor(`!document.querySelector('.is-scene-pending')`, 180000);
    await page.eval(`window.__firsts.place = ${JSON.stringify(place)}; true`);
    const from = await page.eval('performance.now()');
    if (place === 'walk' && flags.like === 'bench') {
      await sleep(5000); const ways = [['ArrowUp', 38], ['ArrowLeft', 37], ['ArrowDown', 40], ['ArrowRight', 39]]; let at = 0;
      await key('keyDown', ...ways[0]); await sleep(1500);
      for (let s = 0; s < SECONDS - 6.5; s += 2.5) { await sleep(2500); await key('keyUp', ...ways[at]); at = (at + 1) % 4; await key('keyDown', ...ways[at]); }
      await key('keyUp', ...ways[at]);
    } else if (place === 'walk') for (const [code, n] of [['ArrowUp', 38], ['ArrowLeft', 37], ['ArrowDown', 40], ['ArrowRight', 39]]) { await key('keyDown', code, n); await sleep(SECONDS * 250); await key('keyUp', code, n); }
    else await sleep(SECONDS * 1000);
    await sleep(400); await page.eval('new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true))))');
    const { events, waits, draws, errors } = await page.eval(`(() => { const F = window.__firsts; const say = (v) => v.map((w) => [w[0], F.title(w[1]), ...w.slice(2)]); const all = { events: F.events, waits: say(F.waits), draws: say(F.draws), errors: F.errors }; F.events = []; F.waits = []; F.draws = []; return all; })()`);
    out.places[place] = { from, events, waits, draws, errors };
    console.log(`== ${arm.name}, ${place}: ${events.filter((e) => e.at >= from && e.gap > 60).length} long pictures in ${SECONDS} s${errors.length ? `; ERRORS ${errors.slice(0, 2)}` : ''}`);
    for (const e of events.filter((v) => v.at >= from - 200)) console.log(`  ${((e.at - from) / 1000).toFixed(1).padStart(5)} s  sea ${e.sea === null ? '?' : (+e.sea).toFixed(1)}  picture ${String(e.gap).padStart(5)} ms  ${e.fresh.map((f) => `NEW ${f[0]} [${f[1]}]`).join('\n                                         ')}`);
    const slow = waits.filter((w) => w[0] >= from - 200); if (slow.length) console.log(`  waits: ${slow.map((w) => `${((w[0] - from) / 1000).toFixed(1)} s ${w[1]} ${w[2]} ${w[3]} ms`).join(' | ')}`);
    const first = draws.filter((w) => w[0] >= from - 200); if (first.length) console.log(`  first drawings: ${first.map((w) => `${((w[0] - from) / 1000).toFixed(1)} s ${w[1]} ${w[2]} waited ${w[3]} drew ${w[4]} ms`).join(' | ')}`);
    console.log(`  behind the loading picture: ${waits.filter((w) => w[0] < from - 200).reduce((v, w) => v + w[3], 0)} ms of waiting for programs, ${draws.filter((w) => w[0] < from - 200).reduce((v, w) => v + w[4], 0)} ms of first drawings`);
    await page.press('Escape'); await onScreen('pause'); await page.click('button', 'Quit to menu'); await onScreen('menu'); await sleep(400);
  }
} catch (error) { console.log(`STOPPED: ${error.message}`); out.error = error.message; }
finally { writeFileSync(OUT, `${JSON.stringify(out)}\n`); await page.close(); server.close(); rides.release(); }
process.exit(0);
