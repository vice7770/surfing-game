// Pauses the real game in the look of the magazine in a browser without a window, and says what holds. Dev only.
//   node scripts/browser/pause-check.mjs <dist> [--only=<beside|settings|again|lessons|calm|words|lab>, several with | between] [--kinds=canyon,pool,beach,lesson,lab,card,passed] [--sizes=1280x720,390x844] [--pictures=<folder>] [--port=9487]
// beside: the paper takes no more than its part, the picture has made room by half of it, nothing lies on the picture, and the surfer is in sight, in five shapes of window.
// settings: from the pause and back nothing moves, the mark comes back to the word that led there, the figures come and go with their switch, and a change of the graphics is seen on the wave.
// again: ten pauses in one ride. The sea stands: of the steps already asked for at most 0.15 s of sea still come, and in the last 200 ms of the pause none. It moves only once the picture is back at its place, and goes on from the same moment; a key held before the pause and let go in it does not stick.
// lessons: beside the card of every lesson the camera stands at the surfer, from the first picture on, and Start sets off no leap; "Next lesson" and "Again" cut to the start once; free practice begins at the surfer.
// calm: with less motion the paper and the picture are there, and gone, at once.
// words: over the ride no text and no button is larger than in the old look, none comes nearer to the middle and none goes further than 20 px; the letters are the kit's, the grounds plain.
//        Every line that comes and goes stands dark on white paper, and none covers the surfer, lying or standing, in any of the three views.
// lab: the Wave Lab's bar, panel, card and hint are where they were and no larger, their words are 14 px or more and fit.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { launch, sleep } from './cdp.mjs';
import { serveDist } from './dist-server.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const at = a.indexOf('='); return at < 0 ? [a.slice(2), true] : [a.slice(2, at), a.slice(at + 1)]; }));
const SIZES = (flags.sizes ?? '1280x720,1920x1080,944x1163,844x390,390x844').split(',').map((size) => size.split('x').map(Number)), KINDS = (flags.kinds ?? 'canyon,pool,beach,lesson,lab,card,passed').split(',');
const { origin, close } = await serveDist(argv.find((a) => !a.startsWith('--')), {});
const page = await launch({ url: `${origin}build.json`, width: 1440, height: 810, port: Number(flags.port ?? 9487), args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
const errors = [];
page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(e.exception?.description ?? e.text));
page.on('Runtime.consoleAPICalled', ({ type, args }) => { if (type === 'error') errors.push(args.map((a) => a.value ?? a.description).join(' ')); });
const settings = (more = {}) => JSON.stringify({ graphics: { preset: 'medium' }, gameplay: { showTelemetry: true }, ...more });
let kept = settings();
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol === 'http:' && !sessionStorage.begun) { sessionStorage.begun = 1; localStorage.clear(); localStorage.setItem('breakline.settings.v1', new URLSearchParams(location.hash.slice(1)).get('settings')); }` });

const size = (width, height) => page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
const picture = async (name) => { if (!flags.pictures) return; mkdirSync(flags.pictures, { recursive: true }); const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); writeFileSync(join(flags.pictures, `${name}.jpg`), Buffer.from(data, 'base64')); };
const screen = (id) => page.waitFor(`document.getElementById('app').dataset.screen === '${id}' && document.getElementById('loading').classList.contains('is-hidden')`, 90000);
/** The menus afresh. */
const menu = async () => {
  await size(1440, 810); await page.eval('sessionStorage.clear()'); await page.send('Page.navigate', { url: 'about:blank' });
  await page.send('Page.navigate', { url: `${origin}?menuLook=magazine#settings=${encodeURIComponent(kept)}` });
  await page.waitFor(`document.readyState === 'complete' && document.getElementById('app')?.dataset.screen && !document.getElementById('game-line')`, 90000);
};
const toSchool = async () => { await menu(); await page.click('[data-tile]', 'Surf School'); await page.waitFor(`document.querySelectorAll('.lesson-row, .bl-lesson').length`, 5000); await sleep(200); };
/** From the menus into the game. */
const begin = async (kind) => {
  await menu();
  if (['card', 'passed'].includes(kind)) {
    await page.click('[data-tile]', 'Surf School'); await page.click('.lesson-row, .bl-lesson'); await screen('lesson'); await sleep(600);
    if (kind === 'card') return 'lesson';
    await page.press('Enter'); await sleep(700);
    for (let n = 0; n < 12 && !(await page.eval(`!!document.querySelector('.bl-band, .lesson-pass')`)); n += 1) { const key = n % 2 ? 'ArrowRight' : 'ArrowLeft'; await page.keyDown(key); await page.waitFor(`!!document.querySelector('.bl-band, .lesson-pass')`, 1500).catch(() => {}); await page.keyUp(key); }
    await sleep(400); return 'lesson';
  }
  if (kind === 'lab') { await page.click('[data-tile]', 'Wave Lab'); await screen('wavelab'); return 'wavelab'; }
  if (kind === 'lesson') { await page.click('[data-tile]', 'Surf School'); await page.click('.lesson-row, .bl-lesson'); await screen('lesson'); await sleep(400); await page.press('Enter'); await sleep(700); return 'lesson'; }
  await page.click('[data-tile]', 'Surf'); await sleep(300);
  if (await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== (kind === 'pool' ? 'pool' : 'canyon')) { await page.click('.bl-small', 'Next:'); await sleep(200); }
  await page.click(kind === 'beach' ? '.bl-foot .bl-small' : '.bl-foot .bl-word', kind === 'beach' ? 'Walk' : ''); await screen(kind === 'beach' ? 'beach' : 'ride'); return kind === 'beach' ? 'beach' : 'ride';
};

/** Runs in the page: the paper, the picture, the surfer in it, and what lies over the picture. */
const beside = () => {
  const app = document.getElementById('app'), paper = document.querySelector('.bl-sheet')?.getBoundingClientRect(), scene = document.querySelector('#scene canvas').getBoundingClientRect(), mode = window.breaklinePhysical, faults = [];
  if (!paper) return { faults: ['no paper'] };
  const tall = paper.width >= innerWidth - 1, share = tall ? paper.height / innerHeight : paper.width / innerWidth, half = tall ? -paper.height / 2 : paper.width / 2, moved = tall ? scene.top : scene.left;
  if (share > (tall ? .45 : .4) + .001) faults.push(`the paper takes ${(share * 100).toFixed(1)} %`);
  if (Math.abs(moved - half) > 1 || (tall ? scene.left : scene.top) !== 0) faults.push(`the picture stands at ${scene.left}, ${scene.top}, half of the paper is ${half}`);
  const free = tall ? { l: 0, t: 0, r: innerWidth, b: paper.top } : { l: paper.right, t: 0, r: innerWidth, b: innerHeight }, over = new Set();
  for (let x = 1; x < 24; x += 1) for (let y = 1; y < 16; y += 1) for (const e of document.elementsFromPoint(free.l + (free.r - free.l) * x / 24, free.t + (free.b - free.t) * y / 16)) {
    if (e.matches('canvas') || !app.contains(e) || e === app) break;
    if (!e.closest('.ride-telemetry, .name-tags') && e.id !== 'ui') over.add(e.className || e.id || e.tagName);
  }
  if (over.size) faults.push(`over the picture: ${[...over].join(', ')}`);
  if (getComputedStyle(app, '::after').content !== 'none') faults.push('the veil lies over the picture');
  for (const e of [app, document.getElementById('scene'), document.querySelector('#scene canvas')]) { const { opacity, filter } = getComputedStyle(e); if (opacity !== '1' || filter !== 'none') faults.push(`the picture is dimmed: opacity ${opacity}, filter ${filter}`); }
  const figures = document.querySelector('.ride-telemetry')?.getBoundingClientRect();
  if (figures && !(figures.left >= free.l && figures.right <= free.r && figures.top >= 0 && figures.bottom <= free.b)) faults.push('the telemetry is not in the free part');
  if (['ride', 'beach'].includes(app.dataset.base) && !figures) faults.push('the telemetry the player switched on is gone');
  const board = mode.host?.snapshot.board; let surfer;
  if (board?.[7] > 0) {
    const { camera } = mode.camera, at = camera.position.clone().set(board[0], board[1] + .5, board[2]).project(camera), x = (at.x + 1) / 2, y = (1 - at.y) / 2;
    surfer = { x: Math.round(scene.left + x * scene.width), y: Math.round(scene.top + y * scene.height), was: [+x.toFixed(2), +y.toFixed(2)] };
    // Somebody the ride itself does not show is nobody the paper hides.
    if (x > 0 && x < 1 && y > 0 && y < 1 && !(surfer.x > free.l && surfer.x < free.r && surfer.y > free.t && surfer.y < free.b)) faults.push(`the surfer, at ${surfer.x}, ${surfer.y}, is not in the free part`);
  }
  return { share: +(share * 100).toFixed(1), surfer, faults };
};

/** Runs in the page: writes down every picture of the window: where the game's picture stands, the sea's clock, the screen; and what the ride was asked for. */
const record = () => {
  const mode = window.breaklinePhysical, scene = document.getElementById('scene'), app = document.getElementById('app'), list = window.film = [];
  if (!mode.watched) { mode.watched = mode.advance; mode.advance = function advance(steps, input) { window.asked = { steps, input }; return mode.watched.call(this, steps, input); }; }
  window.filming = true;
  const next = () => { if (!window.filming) return; list.push({ at: performance.now(), x: scene.getBoundingClientRect().left, set: getComputedStyle(scene).translate, sea: mode.host.snapshot.status.seaTime, screen: app.dataset.screen, steps: window.asked?.steps }); window.asked = undefined; requestAnimationFrame(next); };
  requestAnimationFrame(next);
};

/** Runs in the page: writes down where the camera stands, looks and how far off the surfer is, picture for picture. */
const watch = () => {
  const mode = window.breaklinePhysical, app = document.getElementById('app'), { camera } = mode.camera, list = window.film = []; window.filming = true;
  const next = () => { if (!window.filming) return; const { x, y, z } = camera.position, look = camera.getWorldDirection(camera.position.clone()); list.push({ x, y, z, look: look.toArray(), off: camera.position.distanceTo(mode.board.position), there: mode.board.visible, view: mode.camera.view, seen: document.getElementById('loading').classList.contains('is-hidden'), paper: !!document.querySelector('.bl-sheet'), screen: app.dataset.screen }); requestAnimationFrame(next); };
  requestAnimationFrame(next);
};
const watched = async () => (await page.eval('(window.filming = false, window.film)')).filter((one) => one.seen);
/** The pictures in which the camera leaps: further than riding ever takes it, or round by more than a few degrees. */
const leaps = (list) => list.filter((one, n) => { const last = list[n - 1]; return last && (Math.hypot(one.x - last.x, one.y - last.y, one.z - last.z) > 1 || one.look.reduce((sum, part, i) => sum + part * last.look[i], 0) < Math.cos(3 * Math.PI / 180)); }).length;
/** As far as the ride views stand off the surfer at rest, m, and a little. */
const NEAR = { front: 12, behind: 8, side: 15.5 };
/** `more`: under way the camera hangs back a little. */
const near = ({ off, view, there }, more = 0) => there && off < NEAR[view] + more;

/** Runs in the page: a ride's display with something in every one of its parts, once in the old look and once in this one: what grew or went elsewhere. */
const words = () => {
  const app = document.getElementById('app'), ui = document.getElementById('ui'), hud = document.querySelector('.ride-hud').cloneNode(true), look = app.dataset.look, faults = [];
  document.querySelector('.ride-hud').style.visibility = 'hidden';
  const say = (name, text) => { const part = hud.querySelector(name); part.hidden = false; part.textContent = text; return part; };
  say('.hud-prompt', 'Wiped out — hold Enter to pull the leash and climb back on, or R to paddle out'); say('.hud-coach', 'Hold Shift and lean to compress into a sharp turn: weight forward at the bottom, back for a cutback');
  say('.hud-speed strong', '38'); say('.hud-speed small', 'km/h'); say('.hud-callout', 'EDGE OF THE BREAK, HEAD BACK IN').style.cssText = 'animation: none; opacity: 1'; say('.hud-balance-limit', 'Knees off the side — 31 km/h'); say('.hud-stance-level', 'Compress');
  for (const part of hud.querySelectorAll('[hidden]')) part.hidden = false;
  if (!hud.querySelector('.hud-hints .keycap')) hud.querySelector('.hud-hints').innerHTML = [['Space', 'Paddle'], ['Enter', 'Pop up'], ['A D', 'Steer'], ['Esc', 'Pause']].map(([key, does]) => `<span><span class="keycap">${key}</span> ${does}</span>`).join('');
  const beach = document.createElement('section'); beach.className = 'beach-hud'; beach.innerHTML = '<p class="beach-hint">Arrow keys to walk, Shift to run · left stick: tilt further to run · Esc / Start to pause</p><button class="hud-pause">II</button>';
  ui.append(hud, beach);
  const parts = ['.hud-prompt', '.hud-coach', '.hud-speed', '.hud-speed strong', '.hud-speed small', '.hud-callout', '.hud-stance', '.hud-balance-limit', '.hud-balance', '.hud-breath', '.hud-hints', '.hud-hints .keycap', '.hud-pause'].map((name) => [name, hud.querySelector(name)]);
  parts.push(['.beach-hint', beach.querySelector('.beach-hint')], ['the beach’s pause', beach.querySelector('.hud-pause')], ['.ride-telemetry', document.querySelector('.ride-telemetry')], ...[...document.querySelectorAll('.touch-button')].map((button) => [`#${button.id}`, button]));
  const boxes = () => parts.map(([, part]) => { const { left, top, right, bottom } = part.getBoundingClientRect(); return { left, top, right, bottom, shown: right > left }; });
  delete app.dataset.look; const old = boxes(); app.dataset.look = look; const now = boxes();
  const round = ({ left, top, right, bottom }) => [left, top, right, bottom].map((n) => n.toFixed(1)).join(' ');
  now.forEach((box, n) => { const was = old[n]; if (!box.shown) return;
    // Narrower letters bring what stands beside them a little nearer to the edge it hangs on, never to the middle, where the surfer is.
    const inside = box.left > was.left - .6 && box.top > was.top - .6 && box.right < was.right + .6 && box.bottom < was.bottom + .6;
    const nearer = (from, to, middle) => (was[to] <= middle ? box[to] > was[to] + 2 : was[from] >= middle && box[from] < was[from] - 2);
    const grew = box.right - box.left > was.right - was.left + .6 || box.bottom - box.top > was.bottom - was.top + .6, far = (from, to) => Math.min(Math.abs(box[from] - was[from]), Math.abs(box[to] - was[to])) > 20;
    if (grew || (!inside && !parts[n][0].endsWith('keycap') && (nearer('left', 'right', innerWidth / 2) || nearer('top', 'bottom', innerHeight / 2) || far('left', 'right') || far('top', 'bottom')))) faults.push(`${parts[n][0]} is at ${round(box)}, it was at ${round(was)}`); });
  const least = parts.filter((_, n) => now[n].shown).map(([name, part]) => [parseFloat(getComputedStyle(part).fontSize), name]).filter(([px, name]) => px < 14 && !/balance$|breath|limit/.test(name)).map(([px, name]) => `${name} ${px} px`);
  // The letters of the kit, and no pill.
  parts.forEach(([name, part], n) => {
    if (!now[n].shown || /balance$|breath|hud-speed$|telemetry$/.test(name)) return; const { fontFamily, borderRadius, backgroundColor } = getComputedStyle(part);
    if (part.textContent.trim() && !/^"?(Barlow Condensed|Source Serif 4)/.test(fontFamily)) faults.push(`${name} is written in ${fontFamily.slice(0, 24)}`);
    if (backgroundColor !== 'rgba(0, 0, 0, 0)' && (borderRadius !== '0px' || !/^rgb\(/.test(backgroundColor))) faults.push(`${name} stands on ${backgroundColor}, round by ${borderRadius}`);
  });
  // The lines that come and go: dark letters on white paper, and clear of the surfer, 1.9 m tall on the board.
  const lines = ['.hud-prompt', '.hud-coach', '.hud-callout', '.hud-hints', '.beach-hint'].map((name) => [name, parts.findIndex(([part]) => part === name)]).filter(([, n]) => now[n].shown);
  for (const [name, n] of lines) for (const letters of [parts[n][1], ...parts[n][1].querySelectorAll('*')]) {
    const { color, backgroundColor } = getComputedStyle(letters), dark = color.match(/\d+/g).slice(0, 3).every((part) => part < 60), ground = letters === parts[n][1] ? 'rgb(255, 255, 255)' : 'rgba(0, 0, 0, 0)';
    if (!dark || backgroundColor !== ground) { faults.push(`${name} is written in ${color} on ${backgroundColor}`); break; }
  }
  const mode = window.breaklinePhysical, { camera } = mode.camera, { x, y, z } = mode.board.position, scene = document.querySelector('#scene canvas').getBoundingClientRect(), { view } = mode.camera;
  for (const seen of ['front', 'behind', 'side']) {
    mode.camera.setView(seen); mode.update(0); camera.updateMatrixWorld();
    const spots = [-.6, .6].flatMap((a) => [-.6, .6].flatMap((b) => [0, 1.9].map((up) => camera.position.clone().set(x + a, y + up, z + b).project(camera))));
    const across = spots.map((spot) => scene.left + (spot.x + 1) / 2 * scene.width), down = spots.map((spot) => scene.top + (1 - spot.y) / 2 * scene.height);
    const surfer = { left: Math.min(...across), right: Math.max(...across), top: Math.min(...down), bottom: Math.max(...down) };
    for (const [name, n] of lines) if (name !== '.beach-hint' && now[n].left < surfer.right && now[n].right > surfer.left && now[n].top < surfer.bottom && now[n].bottom > surfer.top) faults.push(`${name}, at ${round(now[n])}, covers the surfer, at ${round(surfer)}, seen from ${seen}`);
  }
  mode.camera.setView(view); mode.update(0);
  return { faults, least, shown: now.filter((box) => box.shown).length };
};

/** Runs in the page: the Wave Lab in the old look and in this one. */
const lab = () => {
  const app = document.getElementById('app'), root = document.querySelector('.screen-lab'), look = app.dataset.look, faults = [], names = ['.lab-toolbar', '.lab-panel', '.lab-info', '.lab-hint', '.lab-show'];
  const boxes = () => names.map((name) => { const e = root.querySelector(name), { left, top, right, bottom } = e.getBoundingClientRect(); return { name, left, top, right, bottom, shown: right > left }; });
  delete app.dataset.look; const old = boxes(); app.dataset.look = look; const now = boxes(), round = ({ left, top, right, bottom }) => [left, top, right, bottom].map((n) => n.toFixed(1)).join(' ');
  now.forEach((box, n) => {
    const was = old[n]; if (!box.shown) return;
    if (box.left < 0 || box.right > innerWidth) faults.push(`${box.name} reaches out of the window`);
    // The hint had no ground before; its own reaches above it.
    if (box.left < was.left - .6 || box.top < was.top - (box.name === '.lab-hint' && was.left > 0 ? 14 : was.left > 0 ? .6 : 60) || box.right > was.right + .6 || box.bottom > was.bottom + .6) faults.push(`${box.name} is at ${round(box)}, it was at ${round(was)}`); });
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let words = 0;
  while (walker.nextNode()) {
    const e = walker.currentNode.parentElement; if (!walker.currentNode.textContent.trim() || !e.getClientRects().length) continue;
    words += 1; const px = parseFloat(getComputedStyle(e).fontSize); if (px < 14) faults.push(`${px} px: ${e.textContent.slice(0, 24)}`);
    const button = e.closest('button'); if (button && button.scrollWidth > button.clientWidth + 1) faults.push(`too wide for its button: ${e.textContent.slice(0, 24)}`);
  }
  const panel = root.querySelector('.lab-panel'); if (panel.scrollWidth > panel.clientWidth + 1) faults.push('the panel is wider than its place');
  return { faults, words };
};

const checks = {
  beside: async () => {
    const bad = [], said = [];
    for (const kind of KINDS) {
      // A lesson's card and "Lesson passed" stand there by themselves.
      const base = await begin(kind), alone = ['card', 'passed'].includes(kind); if (!alone) { await sleep(3000); await page.press('Escape'); await screen('pause'); await sleep(400); }
      for (const [width, height] of SIZES) {
        await size(width, height); await sleep(350); const { faults, surfer, share } = await page.eval(`(${beside})()`); await picture(`${kind}-${width}x${height}`);
        said.push(`${kind} ${width}x${height}: ${share} %${surfer ? `, surfer at ${surfer.x}, ${surfer.y}` : ''}`); for (const fault of faults) bad.push(`${kind} at ${width}x${height}: ${fault}`);
      }
      await size(1440, 810); await page.press(alone ? 'Enter' : 'Escape'); if (kind === 'passed') { await sleep(1500); await page.press('Enter'); } await page.waitFor(`!document.querySelector('.bl-sheet')`, 5000); await screen(base); const left = await page.eval(`getComputedStyle(document.getElementById('scene')).translate`); if (left !== 'none') bad.push(`${kind}: the picture stays moved in the game (${left})`);
    }
    if (bad.length) throw new Error(`${bad.length} with faults\n  ${bad.join('\n  ')}`);
    return `${KINDS.length} kinds in ${SIZES.length} shapes\n  ${said.join('\n  ')}`;
  },
  settings: async () => {
    await begin('canyon'); await sleep(2500); await page.press('Escape'); await screen('pause'); await sleep(400);
    const place = () => page.eval(`['#scene canvas', '.bl-sheet', '.ride-telemetry'].map((one) => { const { x, y, width, height } = document.querySelector(one).getBoundingClientRect(); return one + ' ' + [x, y, width, height].map(Math.round).join(' '); }).join(', ')`), same = async (when, was) => { const now = await place(); if (now !== was) throw new Error(`${when}: ${now}; in the pause ${was}`); };
    const tab = (name) => page.click('.bl-tabs .bl-choice', name), marked = () => page.eval(`document.activeElement.textContent + (document.activeElement.classList.contains('is-focus') ? '' : ', without its mark')`);
    for (const [width, height] of SIZES) {
      const at = `at ${width}x${height}`; await size(width, height); await sleep(350); const was = await place();
      await page.eval(`[...document.querySelectorAll('.bl-pause .bl-small')].find((one) => one.textContent === 'Settings').click()`); await screen('settings'); await same(`${at}, in the settings`, was);
      await tab('Graphics'); await sleep(120); const { faults } = await page.eval(`(${beside})()`); if (faults.length) throw new Error(`${at}: ${faults.join('; ')}`); await picture(`settings-${width}x${height}`);
      await page.press('Escape', 30); await screen('pause'); await sleep(60); await same(`${at}, back in the pause`, was); if (await marked() !== 'Settings') throw new Error(`${at}: the mark is on ${await marked()}`);
    }
    await size(1440, 810); await sleep(350); await page.click('.bl-small', 'Settings'); await screen('settings');
    const figures = () => page.eval(`!!document.querySelector('.ride-telemetry')`); for (const should of [false, true]) { await page.click('[data-focus-key="showTelemetry"]'); if (await figures() !== should) throw new Error(`the figures ${should ? 'do not come back' : 'stay'} with their switch`); }
    // The free part of the window, twice as it is, and then with the other water.
    const shot = async () => { await sleep(1200); return (await page.send('Page.captureScreenshot', { format: 'png', clip: { x: 760, y: 300, width: 640, height: 480, scale: 1 } })).data; };
    await tab('Graphics'); const before = await shot(), again = await shot(), other = await page.eval(`(() => { const one = document.querySelector('[data-focus-key^="waterLook:"][aria-pressed="false"]'); one.click(); return one.textContent; })()`), after = await shot();
    if (before !== again) throw new Error('the picture moves in the pause'); if (after === before) throw new Error(`${other} is not seen on the wave`); await picture('settings-other-water');
    await page.press('Escape', 30); await screen('pause'); await page.press('Escape', 30); await screen('ride'); await sleep(300); if (await page.eval(`getComputedStyle(document.getElementById('scene')).translate`) !== 'none') throw new Error('the picture stays moved in the ride');
    return `${SIZES.length} shapes: nothing moves on the way in or out, the mark comes back to "Settings"; the figures go and come; "${other}" is seen on the wave at once`;
  },
  again: async () => {
    await begin('canyon'); await sleep(2500); const jumps = [], glides = [], first = [], late = [];
    for (let n = 0; n < 10; n += 1) {
      await page.eval(`(${record})()`); await sleep(400);
      // Half of the times a key is down when the pause comes, and up again before it goes.
      if (n % 2) await page.keyDown('ArrowLeft'); await sleep(120); await page.press('Escape', 30); await screen('pause'); if (n % 2) await page.keyUp('ArrowLeft');
      await sleep(500); await (n % 3 ? page.press('Escape', 30) : page.press('Enter', 30)); await screen('ride'); await sleep(500);
      const film = await page.eval('(window.filming = false, window.film)'), steer = await page.eval(`new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(window.asked?.input ?? null))))`);
      const stood = film.filter((one) => one.screen === 'pause'), at = film.indexOf(stood[0]), back = film.indexOf(stood.at(-1)) + 1;
      // The steps the worker was on its way with still come, on a busy computer later: the rule goes by the sea's clock, not by ours.
      const more = stood.at(-1).sea - stood[0].sea; late.push(more);
      if (more > .15 || stood.some((one) => one.at > stood.at(-1).at - 200 && one.sea !== stood.at(-1).sea)) throw new Error(`pause ${n + 1}: the sea moved in the pause: ${stood.filter((one, i) => i && one.sea !== stood[i - 1].sea).map((one) => `${(one.at - stood[0].at).toFixed(0)} ms ${one.sea.toFixed(3)}`).join(', ')}; the pause stood ${(stood.at(-1).at - stood[0].at).toFixed(0)} ms`);
      if (film.slice(back).some((one) => one.x !== 0 || one.set !== 'none')) throw new Error(`pause ${n + 1}: the picture was not back when the ride went on`);
      const going = stood.filter((one, i) => i && one.x < stood[i - 1].x), whole = Math.max(...stood.map((one) => one.x));
      if (going.length > 2) glides.push(Math.round(film[back].at - going[0].at)); jumps.push(Math.max(...stood.slice(1).map((one, i) => Math.abs(one.x - stood[i].x))) / whole);
      const seas = film.slice(back).map((one) => one.sea), moved = seas.findIndex((sea) => sea > stood.at(-1).sea); first.push(seas[moved] - stood.at(-1).sea);
      if (steer && (steer.steer || steer.rotate)) throw new Error(`pause ${n + 1}: a key sticks: ${JSON.stringify(steer)}`);
      if (at < 1) throw new Error('nothing was seen before the pause');
    }
    if (Math.max(...glides) > 260) throw new Error(`the way back took ${Math.max(...glides)} ms`);
    return `10 pauses; after each at most ${Math.max(...late).toFixed(3)} s of sea still came; the way back ${Math.min(...glides)} to ${Math.max(...glides)} ms; the sea's first move after it ${first.map((s) => s.toFixed(3)).join(', ')} s; the longest step of the picture ${(Math.max(...jumps) * 100).toFixed(0)} % of the way`;
  },
  words: async () => {
    await begin('canyon'); await sleep(800); const bad = [], small = new Set(); let shown = 0;
    for (const touch of [false, true]) for (const [width, height] of SIZES) {
      await size(width, height); await page.eval(`document.getElementById('app').classList.toggle('has-touch', ${touch}), document.getElementById('app').dataset.phase = 'standing'`); await sleep(200);
      const at = `${width}x${height}${touch ? ', touch' : ''}`, { faults, least, shown: parts } = await page.eval(`(${words})()`); shown += parts; for (const one of least) small.add(one);
      await picture(`words-${width}x${height}${touch ? '-touch' : ''}`); await page.eval(`(() => { const clones = [...document.querySelectorAll('.ride-hud, #ui > .beach-hud')].slice(1); for (const clone of clones) clone.remove(); document.querySelector('.ride-hud').style.visibility = ''; })()`);
      for (const fault of faults) bad.push(`${at}: ${fault}`);
    }
    if (bad.length) throw new Error(`${bad.length} grew or moved\n  ${bad.join('\n  ')}`);
    return `${shown} boxes in ${SIZES.length} shapes, by keys and by touch: none larger, none nearer to the middle, none over the surfer; what comes and goes is dark on white paper${small.size ? `; smaller than 14 px: ${[...small].join(', ')}` : ''}`;
  },
  lab: async () => {
    await begin('lab'); await sleep(1200); const bad = []; let words = 0;
    for (const state of ['closed', 'open', 'hidden']) {
      if (state === 'open') await page.click('.lab-tool'); if (state === 'hidden') { await page.click('.lab-tool'); await page.click('.lab-tool', 'Hide'); }
      for (const [width, height] of SIZES) {
        await size(width, height); await sleep(250); const said = await page.eval(`(${lab})()`); words += said.words; await picture(`lab-${state}-${width}x${height}`);
        for (const fault of said.faults) bad.push(`${state} at ${width}x${height}: ${fault}`);
      }
      await size(1440, 810); await sleep(150);
    }
    if (bad.length) throw new Error(`${bad.length} with faults\n  ${bad.join('\n  ')}`);
    return `${words} words in ${SIZES.length} shapes, with the panel closed and open, and hidden`;
  },
  lessons: async () => {
    const bad = [], lessons = 10; let far = 0;
    for (let n = 0; n <= lessons; n += 1) {
      const name = n < lessons ? `lesson ${n + 1}` : 'free practice';
      await toSchool(); if (n < lessons) await page.eval(`document.querySelectorAll('.bl-lesson')[${n}].click(), 0`); else await page.click('.bl-starts .bl-word');
      await page.waitFor(`document.getElementById('app').dataset.screen === 'lesson' && window.breaklinePhysical.host`, 90000); await page.eval(`(${watch})()`); await screen('lesson'); await sleep(900);
      let list = await watched(); const more = n < lessons ? 0 : 5, off = list.filter((one) => !near(one, more)); far = Math.max(far, off.length);
      // What has to be asked of the sea's worker first may be a picture or two late.
      if (off.length > 3 || !near(list.at(-1), more)) bad.push(`${name}: ${off.length} of ${list.length} pictures from elsewhere, ${off.at(-1).off.toFixed(1)} m off the surfer`);
      if (leaps(list) > 1) bad.push(`${name}: the camera leaps ${leaps(list)} times`);
      if (n === lessons) { await picture('lesson-free'); continue; }
      for (const [width, height] of [[1440, 810], [390, 844]]) { await size(width, height); await sleep(350); const { faults } = await page.eval(`(${beside})()`); await picture(`lesson-${n + 1}-${width}x${height}`); for (const fault of faults) bad.push(`${name} at ${width}x${height}: ${fault}`); }
      await size(1440, 810); await sleep(250); await page.eval(`(${watch})()`); await page.press('Enter'); await sleep(1100); list = await watched();
      if (leaps(list) || !list.every((one) => one.off < 20)) bad.push(`${name}, after Start: the camera leaps ${leaps(list)} times and is up to ${Math.max(...list.map((one) => one.off)).toFixed(0)} m off the surfer`);
    }
    for (const [word, view] of [['Next lesson', 'side'], ['Again', 'behind']]) {
      await begin('passed'); await page.eval(`(${watch})()`); await page.click('.bl-band .bl-word, .bl-band .bl-small, .bl-sheet button', word); await sleep(1500); const list = await watched();
      // Until the sea's worker has set the surfer back the ride goes on for a picture or two; then one cut, and from there on no leap.
      const cut = list.findIndex((one, n) => n && Math.hypot(one.x - list[n - 1].x, one.y - list[n - 1].y, one.z - list[n - 1].z) > 2), after = list.slice(Math.max(0, cut)), [first] = after;
      if (cut < 0 || leaps(after)) bad.push(`${word}: ${cut < 0 ? 'no cut' : `the camera leaps ${leaps(after)} times after the cut`}`);
      if (first.view !== view || !near(first, .5) || !near(after.at(-1), word === 'Again' ? 5 : 0)) bad.push(`${word}: the view is ${first.view}, ${first.off.toFixed(1)} m off the surfer, and in the end ${after.at(-1).off.toFixed(1)} m`);
      await picture(`after-${word.split(' ')[0].toLowerCase()}`);
    }
    if (bad.length) throw new Error(`${bad.length} with faults\n  ${bad.join('\n  ')}`);
    return `${lessons} lessons and free practice; at most ${far} pictures before the surfer is there; no leap after Start; "Next lesson" and "Again" cut once`;
  },
  calm: async () => {
    kept = settings({ accessibility: { reducedMotion: true } }); await begin('canyon'); await sleep(1500); await page.eval(`(${record})()`); await page.press('Escape', 30); await screen('pause'); await sleep(200); await page.press('Escape', 30); await screen('ride'); await sleep(200);
    const places = new Set(await page.eval('(window.filming = false, window.film.map((one) => one.x))')); kept = settings();
    if (places.size !== 2) throw new Error(`the picture stood at ${[...places].join(', ')}`);
    return `the picture stood at ${[...places].join(' and ')} px, nowhere between`;
  },
};

let failed = 0;
for (const [name, check] of Object.entries(checks)) {
  if (flags.only && !flags.only.split('|').includes(name)) continue;
  errors.length = 0;
  try {
    const said = await check(); if (errors.length) throw new Error(`the console says: ${errors[0].slice(0, 300)}`);
    console.log(`held   ${name}: ${said}`);
  } catch (error) { failed += 1; console.log(`FAILED ${name}: ${error.message}`); await picture(`failed-${name}`); }
}
await page.close(); close();
process.exit(failed ? 1 : 0);
