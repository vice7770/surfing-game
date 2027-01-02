// Walks the real menus in the look of the magazine (menuLook=magazine) in a browser without a window, and says what holds. Dev only.
//   node scripts/browser/magazine-check.mjs <dist> [--only=<shapes|song|name|note|keys|views|marks|reach|pad|rest|film>, several with | between] [--sizes=1440x810,390x844] [--scale=1,1.5] [--pages=home,pool] [--pictures=<folder>] [--query=<more words of the address, as sound>] [--port=9486]
// shapes: every page in windows of twelve shapes, with the normal and the largest type, which is that much larger: nothing covered, cut off, on the film or on other words.
// song: the same page with a song and without one: everything else is at the same place, and the song's line covers nothing.
// name: with the sound on, the title and the maker of every song can be read whole on the main menu when it begins, in every window; nothing else moves, and the caption comes back.
// note: no other hour moves anything. Since dawn and sunset have a big-wave light of their own (moodHours=on, in the page's list) no page says that the hour changes nothing, nor keeps a place for it;
// without that switch the note shows on the Canyon's page and with the Peeling tube, at dawn and sunset alone, and Training keeps its place free.
// keys: on Settings, Controls every key and button of the list is in the drawing or named beside it, with every kind of pad, with changed keys too; nothing touches; what is held turns dark; closed, it reads no pad.
// views: one drawing at a time there, and beside it a film of 120 px at least, or none. What is plugged in opens first; a pad that comes or goes takes the drawing along; the arrows by mouse, key and pad, and their choice stays; nothing cut or touching in five windows and beside a paused ride.
// marks: exactly one yellow mark at every step, by keys, by mouse, and before any script has come. reach: every part of every page by the arrows alone.
// pad: from the menu into the water with a pad alone. rest: left alone, the film has the window; a key, a click, a pad or the mouse only brings the page back.
// film: one frame, and its film runs on from page to page; behind "Your surfer" stands its empty third. After the style keeper's shapes.mjs and one-mark.mjs (branch claude/style, docs/style/tools).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { launch, sleep } from './cdp.mjs';
import { serveDist } from './dist-server.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const SIZES = (flags.sizes ?? '1280x720,844x390,1440x810,1920x1080,2560x1080,1024x768,900x600,800x800,944x1163,768x1024,390x844,360x640').split(',').map((size) => size.split('x').map(Number)), SCALES = (flags.scale ?? '1,1.5').split(',').map(Number);
let hold;
const { origin, close } = await serveDist(argv.find((a) => !a.startsWith('--')), { hold: (path) => hold?.(path) });
const page = await launch({ url: `${origin}build.json`, width: 1440, height: 810, port: Number(flags.port ?? 9486), args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
const errors = [];
page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(e.exception?.description ?? e.text));
page.on('Runtime.consoleAPICalled', ({ type, args }) => { if (type === 'error') errors.push(args.map((a) => a.value ?? a.description).join(' ')); });
// A level is kept already, so the test of the graphics does not come between. window.pad is a pad to press.
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol === 'http:' && !sessionStorage.begun) { sessionStorage.begun = 1; localStorage.clear(); localStorage.setItem('breakline.settings.v1', '{"graphics":{"preset":"medium"}}'); }
  window.pad = undefined; const pads = navigator.getGamepads.bind(navigator); navigator.getGamepads = () => (window.pad ? [window.pad] : pads());` });

// A Steam Controller comes by WebHID: a stand-in sends its reports (src/game/steam/tritonProtocol.ts), whatever window.steam says is held; undefined, and it is switched off. `sessionStorage.steam` turns it on: 1, or 'later' for one that is allowed and still off.
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `if (sessionStorage.steam) { let tell; const device = { vendorId: 0x28de, productId: 0x1302, opened: true, collections: [{ usagePage: 0xff00, usage: 1 }], open: async () => {}, sendFeatureReport: async () => {}, addEventListener: (_, listener) => { tell = listener; } };
  Object.defineProperty(navigator, 'hid', { configurable: true, value: { getDevices: async () => [device], requestDevice: async () => [device], addEventListener() {} } });
  window.steam = sessionStorage.steam === '1' ? 0 : undefined; setInterval(() => { if (window.steam === undefined) return; const data = new DataView(new ArrayBuffer(45)); data.setUint32(1, window.steam, true); tell?.({ reportId: 0x42, data }); }, 50); }` });

const size = (width, height) => page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
const open = async (query = '') => { await page.eval('sessionStorage.clear()'); await page.send('Page.navigate', { url: `${origin}?menuLook=magazine${query}${flags.query ? `&${flags.query}` : ''}` }); await page.waitFor(`document.readyState === 'complete' && document.getElementById('app').dataset.screen`, 30000); };
const ready = () => page.waitFor(`!document.getElementById('game-line')`, 90000), filmRuns = () => page.waitFor(`document.querySelector('#frame video.is-on:not([data-off])')`, 120000);
const on = (id) => page.waitFor(`document.getElementById('app').dataset.blPage === '${id}' && document.querySelector('.bl-view')`, 5000).then(() => sleep(120));
const picture = async (name) => { if (!flags.pictures) return; mkdirSync(flags.pictures, { recursive: true }); const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); writeFileSync(join(flags.pictures, `${name}.jpg`), Buffer.from(data, 'base64')); };
const small = (words) => page.click('.bl-small', words), choice = (words) => page.click('.bl-choice', words);
/** A page over the menus, or a paper beside the game. */
const PARTS = '.bl-view [data-nav]:not([disabled]), .bl-sheet [data-nav]:not([disabled])';
/** Whether a song plays or not, its line is on every page of the menus; here it is shown, or hidden without words, by hand. */
const song = (words) => page.eval(`(() => { const line = document.querySelector('.bl-song'); if (!line) return; line.hidden = ${words === undefined}; line.querySelector('span').innerHTML = ${JSON.stringify(words ?? '')}; })()`);
const screen = (id) => page.waitFor(`document.getElementById('app').dataset.screen === '${id}' && document.getElementById('loading').classList.contains('is-hidden')`, 60000);
/** Out of the game, by its pause. */
const ashore = async () => {
  const at = () => page.eval(`document.getElementById('app').dataset.base === 'menu' ? 'menu' : document.querySelector('.bl-pause') ? 'pause' : ''`);
  // From a paper of a lesson the first Escape leads to the wave or to the list, the next one from the wave to the pause.
  for (let n = 0; n < 3 && !(await at()); n += 1) { await page.press('Escape', 20); await sleep(500); }
  if (await at() === 'menu') return;
  await small('Quit to menu'); await screen('menu'); await sleep(300);
};
/** From any page to the main menu. */
const home = async () => { await ashore(); for (let i = 0; i < 4 && await page.eval(`document.getElementById('app').dataset.blPage`) !== 'menu'; i += 1) { await page.press('Escape', 20); await sleep(120); } await on('menu'); };
const wave = async (spot) => { await home(); await page.click('[data-tile]', 'Surf'); await on('surf'); if (await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== spot) await small('Next:'); };
const tab = async (name) => { await home(); await small('Settings'); await on('settings'); await page.click('.bl-tabs .bl-choice', name); };
const logbook = async () => { await home(); await page.click('[data-tile="logbook"]'); await on('logbook'); };
const withRides = async () => {
  // App reads the book once, at startup. Reload without clearing this visit's storage.
  await page.eval(`(() => {
    const best = { distance: 134, topSpeed: 12, seconds: 18.2 };
    const recent = Array.from({ length: 10 }, (_, n) => ({
      ...best, spot: n % 2 ? 'pool' : 'canyon', at: Date.now() - 180000 * n, seed: n, online: n === 0,
      conditions: { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' },
      outcome: 'wipeout', reason: 'ride.reason.balance', fall: { limit: 'posture', across: true, speed: 9, steer: -1 },
    }));
    // One turned to the left, one went straight, one did not end in a fall.
    recent[1].fall.steer = .6; recent[2].fall.steer = .05; Object.assign(recent[3], { outcome: 'complete', reason: 'ride.reason.kickedOut', fall: undefined, distance: 60, topSpeed: 8, seconds: 9 });
    localStorage.setItem('breakline.logbook.v1', JSON.stringify({ recent, bests: { canyon: best, pool: best } }));
    window.beforeRides = true;
  })()`);
  await page.send('Page.reload');
  await page.waitFor(`!window.beforeRides && document.getElementById('app')?.dataset.screen === 'menu'`);
  await ready(); await logbook();
  await page.waitFor(`document.querySelectorAll('.bl-rides li').length === 10 && document.querySelector('.bl-rides').textContent.includes('turn asked 100 % right')`, 5000);
  const said = await page.eval(`[...document.querySelectorAll('.bl-ride')].slice(0, 4).map((ride) => [ride.children[2].textContent, ride.ariaExpanded, ride.textContent.includes('Personal best')].join())`);
  const should = ['Lost balance turning right.,false,true', 'Lost balance turning left.,false,true', 'Lost balance going straight.,false,true', 'Kicked out.,,false'];
  if (said.join('|') !== should.join('|')) throw new Error(`the rides say ${said.join(' | ')}`);
  // Its whole line, the longest text of the page, has to hold in every window too.
  await page.click('.bl-ride', 'turning left'); if (!await page.eval(`document.querySelectorAll('.bl-rides .bl-ending')[1].getClientRects().length`)) throw new Error('a press does not open the whole line');
  // The mark is a ring round the ride: it must leave its whole line alone.
  const over = await page.eval(`(() => { const ride = document.querySelectorAll('.bl-ride')[1], line = document.createRange(), ring = parseFloat(getComputedStyle(ride).boxShadow.split('0px 0px 0px ').pop()); line.selectNodeContents(ride.parentElement.querySelector('.bl-ending')); return ride.getBoundingClientRect().bottom + ring - line.getBoundingClientRect().top; })()`);
  if (!(over <= 0)) throw new Error(`the ring stands ${over} px over the whole line`);
};
const multiplayer = async () => {
  await home();
  // Headless Chrome can lack an adapter. Only the menu's availability check needs one here.
  await page.eval(`Object.defineProperty(navigator, 'gpu', { configurable: true, value: { requestAdapter: async () => ({}) } }), 0`);
  try { await page.click('[data-tile="multiplayer"]'); await on('multiplayer'); }
  finally { await page.eval('delete navigator.gpu'); }
  await page.eval(`for (const [key, value] of [['name', 'Ana'], ['code', 'K7PX-3MQA']]) {
    const field = document.querySelector('[data-focus-key="' + key + '"]');
    field.value = value; field.dispatchEvent(new Event('input', { bubbles: true }));
  }`);
  await page.waitFor(`document.querySelectorAll('.bl-online .bl-word:enabled').length === 2`, 5000);
};
const school = async () => { await home(); await page.click('[data-tile]', 'Surf School'); await on('school'); };
const lesson = async () => { await school(); await page.click('.bl-lesson'); await screen('lesson'); await sleep(400); };
/** The first lesson, as a player passes it: a lean to one side and then to the other. */
const pass = async () => {
  await page.press('Enter'); await page.waitFor(`!document.querySelector('.bl-sheet')`, 5000);
  for (let n = 0; n < 12 && !(await page.eval(`!!document.querySelector('.bl-band')`)); n += 1) { const key = n % 2 ? 'ArrowRight' : 'ArrowLeft'; await page.keyDown(key); await page.waitFor(`!!document.querySelector('.bl-band')`, 1500).catch(() => {}); await page.keyUp(key); }
  await page.waitFor(`!!document.querySelector('.bl-band')`, 3000); await sleep(300);
};
const PAUSE = async () => { await wave('canyon'); await page.click('.bl-foot .bl-word'); await screen('ride'); await sleep(1500); await page.press('Escape', 20); await screen('pause'); await sleep(400); };
const PAGES = {
  home, canyon: async () => { await wave('canyon'); await choice('Midday'); }, 'canyon-dawn': async () => { await wave('canyon'); await choice('Dawn'); },
  pool: async () => { await wave('pool'); await choice('Midday'); await choice('Training'); }, tube: async () => { await wave('pool'); await choice('Peeling'); await choice('Midday'); }, 'tube-dawn': async () => { await wave('pool'); await choice('Peeling'); await choice('Dawn'); },
  surfer: async () => { await wave('canyon'); await small('Your surfer'); await on('surfer'); },
  ...Object.fromEntries(['Gameplay', 'Graphics', 'Controls', 'Audio', 'Accessibility', 'Credits'].map((name) => [`settings-${name.toLowerCase()}`, () => tab(name)])),
  // From here on the heights are Hawaiian ones.
  hawaiian: async () => { await tab('Gameplay'); await choice('Hawaiian'); await wave('canyon'); await choice('Midday'); },
  'logbook-empty': logbook, logbook: withRides, multiplayer,
  room: async () => { await multiplayer(); await page.click('.bl-word', 'Make a room'); await on('room'); },
  'room-canyon': async () => { await PAGES.room(); await small('Next:'); },
  // Beside the game.
  pause: () => PAUSE(),
  school: async () => { await school(); },
  'lesson-card': async () => { await lesson(); },
  'lesson-passed': async () => { await lesson(); await pass(); },
  'how-to': async () => { await school(); await page.click('.bl-starts .bl-word'); await screen('lesson'); await sleep(700); await page.press('Escape', 20); await screen('pause'); await sleep(400); await page.click('.bl-pause button', 'How to'); await page.waitFor(`!!document.querySelector('.bl-card .bl-choices')`, 5000); await sleep(300); },
  'pause-lesson': async () => { await lesson(); await page.press('Enter'); await sleep(700); await page.press('Escape', 20); await screen('pause'); await sleep(400); },
  // The settings, opened from the pause.
  ...Object.fromEntries(['Gameplay', 'Graphics', 'Controls', 'Credits'].map((name) => [`pause-${name.toLowerCase()}`, async () => { await PAUSE(); await small('Settings'); await screen('settings'); await page.click('.bl-tabs .bl-choice', name); await sleep(200); }])),
};

if (flags.pages) for (const name of Object.keys(PAGES)) if (!flags.pages.split(',').includes(name)) delete PAGES[name];

/** Runs in the page: what can't be seen or reached there. */
const faultsOf = () => {
  const app = document.getElementById('app'), view = document.querySelector('.bl-view, .bl-sheet'), beside = view.matches('.bl-sheet'), paper = view.getBoundingClientRect(), bottom = app.getBoundingClientRect().bottom, faults = [];
  // Beside the game its own picture is the film: what the paper leaves free.
  const film = !beside ? document.getElementById('frame').getBoundingClientRect() : paper.width >= innerWidth - 1 ? new DOMRect(0, 0, innerWidth, paper.top) : new DOMRect(paper.right, 0, innerWidth - paper.right, innerHeight);
  const name = (e) => (e.textContent || e.ariaLabel || e.className).replace(/\s+/g, ' ').trim().slice(0, 24), foot = view.querySelector('.bl-foot');
  const drawn = (e) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; };
  const lines = (e) => { const range = document.createRange(); range.selectNodeContents(e); return [...range.getClientRects()].filter((r) => r.width > 1); };
  const words = [], walker = document.createTreeWalker(view, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const e = walker.currentNode.parentElement; if (!walker.currentNode.textContent.trim() || !e.offsetParent || !drawn(e)) continue;
    const px = parseFloat(getComputedStyle(e).fontSize);
    const cutAt = e.closest('.bl-song > span')?.getBoundingClientRect().right ?? Infinity;
    for (const r of lines(walker.currentNode)) { if (r.left >= cutAt) continue; const cut = Math.max(0, (r.height - px * .8) / 2); words.push({ e, px, l: r.left, r: Math.min(r.right, cutAt), t: r.top + cut, b: r.bottom - cut, foot: foot?.contains(e) === true }); }
  }
  const meet = (a, b, x, y) => Math.min(a.r ?? a.right, b.r ?? b.right) - Math.max(a.l ?? a.left, b.l ?? b.left) > x && Math.min(a.b ?? a.bottom, b.b ?? b.bottom) - Math.max(a.t ?? a.top, b.t ?? b.top) > y;
  const go = foot?.querySelector('.bl-word');
  if (go) { const r = go.getBoundingClientRect(); if (r.top < 0 || r.bottom > bottom + 1 || r.left < 0 || r.right > innerWidth + 1) faults.push(`not in sight at once: ${name(go)}`); }
  if (!beside && ['menu', 'surf'].includes(app.dataset.blPage) && (film.height < bottom * .15 || film.width < innerWidth * .3)) faults.push(`the film is only ${Math.round(film.width)}x${Math.round(film.height)}`);
  const least = Math.min(...words.map((w) => w.px)); if (least < 14) faults.push(`type of ${least} px`);
  for (const w of words) { if (w.r > innerWidth + 2 || w.l < -2) faults.push(`out at the side: ${name(w.e)}`); if (meet(w, film, 2, 2)) faults.push(`on the film: ${name(w.e)}`); }
  words.forEach((a, i) => { for (const b of words.slice(i + 1)) if (a.e !== b.e && a.foot === b.foot && meet(a, b, 1, 1)) faults.push(`touch: ${name(a.e)} and ${name(b.e)}`); });
  // Beside the game the picture reaches out at the side, and is cut off there.
  const wide = beside ? view : app;
  if (wide.scrollWidth > wide.clientWidth + 1) {
    const edge = wide.getBoundingClientRect().left + wide.clientWidth, out = [...wide.querySelectorAll('*')].map((e) => [Math.round(e.getBoundingClientRect().right - edge), e]).filter(([by, e]) => by > 1 && !e.closest('.bl-film')).sort(([a], [b]) => b - a);
    faults.push(`the page is ${wide.scrollWidth - wide.clientWidth} px wider than its place${out.slice(0, 2).map(([by, e]) => `, ${name(e)} (${e.tagName.toLowerCase()}.${e.classList[0] ?? ''}) by ${by}`).join('')}`);
  }
  // The mark of these is a ring outside them: at the edge of a part that scrolls, or under the page's foot, it would be cut.
  const probe = view.appendChild(document.createElement('i')); probe.style.cssText = 'position:absolute;width:var(--bl-ringed)'; const ring = probe.getBoundingClientRect().width; probe.remove();
  for (const e of view.querySelectorAll('.bl-choice, .bl-size, .bl-switch, .bl-slider, .bl-bests, .bl-ride')) {
    let part = e.parentElement; for (let style; part !== view && ((style = getComputedStyle(part)).overflowY === 'visible' || style.display === 'contents'); ) part = part.parentElement;
    if (!e.getClientRects().length) continue;
    const foot = view.querySelector('.bl-foot'), r = e.getBoundingClientRect();
    // The foot sticks to the window's edge; its own place is the end of the page.
    if (part === view) { const v = view.getBoundingClientRect(), end = view.scrollHeight > view.clientHeight ? v.top - view.scrollTop + view.scrollHeight : v.bottom, room = foot ? end - foot.getBoundingClientRect().height - r.bottom : ring; if (room < ring - 1) faults.push(`${(ring - room).toFixed(1)} px of its ring are under the foot: ${name(e)}`); continue; }
    const b = part.getBoundingClientRect(), top = r.top - b.top + part.scrollTop, left = r.left - b.left + part.scrollLeft;
    const room = Math.min(top, left, part.scrollHeight - top - r.height, part.scrollWidth - left - r.width);
    if (room < ring - 1) faults.push(`its ring is cut by ${(ring - room).toFixed(1)} px: ${name(e)}`);
  }
  const parts = [...view.querySelectorAll('button, input, a[data-nav], h1, h2, h3, p, output, th, .bl-ride > span, .bl-ending, .bl-figure, .bl-strip li')].filter((e) => e.offsetParent && drawn(e) && e.getClientRects().length && e.getBoundingClientRect().height > 1);
  for (const e of parts) {
    e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect();
    const seen = [.15, .5, .85].every((f) => { const y = r.top + r.height / 2, top = document.elementFromPoint(r.left + r.width * f, y); return top && y < bottom && (e.contains(top) || (top.contains(e) && !top.matches('.bl-foot'))); });
    if (!seen) faults.push(`covered or out of sight: ${name(e)}`);
  }
  app.scrollTop = view.scrollTop = 0; for (const body of view.querySelectorAll('.bl-body')) body.scrollTop = 0;
  return { parts: parts.length, film: `${Math.round(film.width)}x${Math.round(film.height)}`, scrolls: app.scrollHeight - app.clientHeight, faults: [...new Set(faults)] };
};

/** Runs in the page: how many yellow marks are seen, and on what. */
const paintedMarks = async () => {
  // The incoming page starts transparent, even when its first word already has focus.
  const entrance = document.querySelector('.bl-view, .bl-sheet')?.getAnimations() ?? [];
  await Promise.allSettled(entrance.filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished));

  const yellow = 'rgb(255, 214, 10)';
  const marked = element => {
    const style = getComputedStyle(element);
    if (style.backgroundColor === yellow) return true;
    if (style.borderBottomColor === yellow && parseFloat(style.borderBottomWidth) > 0) return true;
    if (style.outlineColor === yellow && parseFloat(style.outlineWidth) > 0) return true;
    // A choice has two shadows. The inner one spreads yellow on all four sides.
    return style.boxShadow.split(/, (?=rgb)/).some(shadow => {
      if (!shadow.includes(yellow)) return false;
      const [x, y, , spread] = shadow.replace(yellow, '').trim().split(' ').map(parseFloat);
      return spread > Math.max(Math.abs(x), Math.abs(y));
    });
  };
  const visible = (element, control) => {
    if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const { left, top, right, bottom, width, height } = element.getBoundingClientRect();
    if (!width || !height || left < 0 || top < 0 || right > innerWidth || bottom > innerHeight) return false;
    const middle = document.elementFromPoint(left + width / 2, top + height / 2);
    return control.contains(middle);
  };
  const marks = [];
  for (const control of document.querySelectorAll('#ui [data-nav]')) {
    const parts = [control, ...control.querySelectorAll('span')];
    if (parts.some(part => marked(part) && visible(part, control))) marks.push(control.dataset.focusKey ?? control.textContent.trim());
  }
  return marks;
};
const oneMark = async (step) => {
  const marks = await page.eval(`(${paintedMarks})()`);
  if (marks.length !== 1) throw new Error(`${step}: ${marks.length} marks (${marks.join(' | ')})`);
  return marks[0];
};
const pressPad = async (button, ms = 60) => { await page.eval(`window.pad = { connected: true, mapping: 'standard', id: 'a pad', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, n) => ({ pressed: n === ${button}, value: n === ${button} ? 1 : 0 })) }, 0`); await sleep(ms); await page.eval(`for (const button of window.pad.buttons) { button.pressed = false; button.value = 0; }`); await sleep(ms); };
const A = 0, B = 1, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;

/** Where everything on the page stands, but the song's line and its name. */
// The caption's words change with the scenes of the film; its row and all else stay.
const PLACES = `[document.getElementById('frame'), ...document.querySelectorAll('.bl-view *')].filter((e) => !e.closest('[data-song], .bl-now, [data-caption]') && e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.focusKey ?? (e.className || e.tagName), Math.round(r.x * 10), Math.round(r.y * 10), Math.round(r.width * 10), Math.round(r.height * 10)].join(' '); })`;

const IDS = { standard: 'Xbox Wireless Controller', dualsense: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)' };
/** Runs in the page: what is cut, touches or is too small in the drawing of the keys, or null where only the list stands. */
const crowded = () => {
  const drawn = document.querySelector('.bl-drawn'), head = document.querySelector('.bl-picture-head'); if (!drawn.getClientRects().length) return head.getClientRects().length ? ['arrows that lead nowhere'] : null;
  const faults = [], room = document.querySelector('.bl-picture').getBoundingClientRect(), svg = drawn.querySelector('svg'), out = (e, r, box, what) => { if (r.left < box.left - .6 || r.right > box.right + .6 || r.top < box.top - .6 || r.bottom > box.bottom + .6) faults.push(what + ': ' + (e.textContent || e.ariaLabel || e.dataset.input)); };
  const words = (e) => { const range = document.createRange(); range.selectNodeContents(e); return range.getBoundingClientRect(); };
  // The film beside the page: gone, or wide enough to look meant.
  const film = document.querySelector('.bl-app .bl-film')?.getBoundingClientRect().width ?? 0; if (film > 0 && film < 119.9) faults.push(`a strip of film, ${film.toFixed(0)} px`);
  const boxes = [...drawn.querySelectorAll('.bl-cap')]; for (const cap of boxes) for (const part of cap.children) out(cap, words(part), cap.getBoundingClientRect(), 'over its key');
  for (const cap of boxes) { const [b, ...names] = [...cap.children].map(words); for (const name of names) if (name.top < b.bottom - b.height * .25) faults.push('on the letter: ' + cap.textContent); }
  const said = [...drawn.querySelectorAll('.bl-said')], pad = [...drawn.querySelectorAll('.bl-padded .bl-part :is(rect, circle, path), .bl-body-line')].map((e) => e.getBoundingClientRect());
  const meet = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3;
  const apart = (all) => all.forEach((one, n) => { const r = one.getBoundingClientRect(); out(one, r, room, 'beyond the page'); for (const other of all.slice(n + 1)) if (meet(r, other.getBoundingClientRect())) faults.push('touch: ' + (one.textContent || one.ariaLabel) + ' and ' + (other.textContent || other.ariaLabel)); });
  apart([...said, ...document.querySelectorAll('.bl-connect button')]); apart([...head.querySelectorAll('button, b')]);
  for (const one of head.querySelectorAll('small')) for (const part of [...said.map((e) => e.getBoundingClientRect()), ...pad]) if (meet(one.getBoundingClientRect(), part)) { faults.push('on the drawing: ' + one.textContent); break; }
  for (const one of said) if (one.closest('.bl-names')) for (const part of pad) if (meet(one.getBoundingClientRect(), part)) { faults.push('on the pad: ' + one.textContent); break; }
  // A name on a button stays inside it.
  for (const text of svg?.querySelectorAll('.bl-part text') ?? []) out(text, text.getBoundingClientRect(), text.previousElementSibling.getBoundingClientRect(), 'over its button');
  for (const text of svg?.querySelectorAll('text') ?? []) { const px = parseFloat(getComputedStyle(text).fontSize) * text.getScreenCTM().a; if (px < 13.99) faults.push('type of ' + px.toFixed(1) + ' px on the pad'); }
  const all = document.createTreeWalker(document.querySelector('.bl-picture'), NodeFilter.SHOW_TEXT); while (all.nextNode()) { const e = all.currentNode.parentElement; if (!e.closest('svg') && parseFloat(getComputedStyle(e).fontSize) < 14) faults.push('type of ' + getComputedStyle(e).fontSize + ': ' + e.textContent); }
  return [...new Set(faults)];
};
const shownView = () => page.eval(`document.querySelector('.bl-views b')?.textContent`);
const turnTo = async (view) => { for (let n = 0; n < 3 && await shownView() !== view; n += 1) { await page.eval(`document.querySelector('[data-focus-key="view:after"]').click()`); await sleep(60); } if (await shownView() !== view) throw new Error(`the arrows don't lead to ${view}`); };

const checks = {
  shapes: async () => {
    await open(); await ready(); const bad = [], type = {};
    for (const [name, go] of Object.entries(PAGES)) {
      await size(1440, 810); await go();
      for (const scale of SCALES) for (const [width, height] of SIZES) {
        // A hand on the keys, or the page would rest meanwhile.
        await page.eval(`window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift', code: 'ShiftLeft' })), 0`);
        await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', ${scale}), 0`); await size(width, height); await sleep(60);
        // The words grow as much as the player asked, in every window.
        const at = type[`${width}x${height}`] ??= {}; at[scale] ??= await page.eval(`parseFloat(getComputedStyle(document.querySelector('.bl-small')).fontSize)`);
        if (scale > 1 && at[1] && !at.told && at[scale] / at[1] < scale - .01) { at.told = true; bad.push(`type ${scale} at ${width}x${height}: small words are ${at[scale]} px, ${at[1]} px at type 1`); }
        await page.waitFor(`document.getAnimations().every((one) => one.playState !== 'running' || one.effect?.getTiming().iterations === Infinity)`, 3000).catch(() => {});
        await picture(`${name}-${width}x${height}${scale === 1 ? '' : `-type-${scale}`}`);
        const { film, faults, scrolls } = await page.eval(`(${faultsOf})()`);
        // The main menu's words say something more once they are marked.
        if (name === 'home') for (const word of ['school', 'multiplayer', 'logbook', 'surf']) { await page.eval(`document.querySelector('[data-tile="${word}"]').focus()`); await sleep(150); faults.push(...(await page.eval(`(${faultsOf})()`)).faults.filter((one) => !faults.includes(one))); }
        // On a computer's screen the main menu stands whole, with the largest type too.
        if (name === 'home' && width >= 1280 && scrolls > 0) faults.push(`${scrolls} px of the page lie below the window`);
        if (faults.length) bad.push(`${name} at ${width}x${height}, type ${scale} (film ${film}): ${faults.slice(0, 4).join('; ')}`);
      }
      await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', 1), 0`);
    }
    await size(1440, 810);
    if (bad.length) throw new Error(`${bad.length} with faults\n  ${bad.join('\n  ')}`);
    return `${Object.keys(PAGES).length} pages, ${SIZES.length} shapes, type ${SCALES.join(' and ')}`;
  },
  song: async () => {
    await open(); await ready(); const bad = []; let pages = 0;
    const places = () => page.eval(PLACES);
    for (const [name, go] of Object.entries(PAGES)) {
      await size(1440, 810); await go(); if (!(await page.eval(`!!document.querySelector('.bl-song')`))) continue; pages += 1;
      for (const scale of SCALES) for (const [width, height] of SIZES) {
        await song(); await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', ${scale}), 0`); await size(width, height); await sleep(60);
        await page.waitFor(`document.getAnimations().every((one) => one.playState !== 'running' || one.effect?.getTiming().iterations === Infinity)`, 3000).catch(() => {});
        const without = await places(), where = `${name} at ${width}x${height}, type ${scale}`;
        for (const words of ['Low tone, <em>Test</em>', 'A rather long name for a song by the sea, <em>Somebody And The Others</em>']) {
          await song(words); const now = await places(), moved = now.filter((place, n) => place !== without[n]);
          if (moved.length || now.length !== without.length) bad.push(`${where}: moves ${moved[0]}`);
        }
        await picture(`song-${name}-${width}x${height}${scale === 1 ? '' : `-type-${scale}`}`);
        const { faults } = await page.eval(`(${faultsOf})()`); if (faults.length) bad.push(`${where}: ${faults.slice(0, 3).join('; ')}`);
      }
      await song(); await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', 1), 0`);
    }
    await size(1440, 810);
    if (bad.length) throw new Error(`${bad.length} with faults\n  ${bad.join('\n  ')}`);
    return `${pages} pages, ${SIZES.length} shapes, type ${SCALES.join(' and ')}, a short name and a long one`;
  },
  name: async () => {
    await open('&sound'); await ready(); await size(1440, 810); await page.press('ArrowDown'); await page.press('ArrowUp'); const music = 'window.breaklineSound.music';
    await page.waitFor(`${music}.nowPlaying`, 60000); const bad = [], places = async () => { await page.eval(`document.getElementById('app').scrollTop = 0`); return page.eval(PLACES); };
    /** Where the song's whole name can be read now. */
    const read = () => page.eval(`(() => {
      const { title, maker } = ${music}.nowPlaying, disc = document.querySelector('.bl-song .bl-disc')?.getBoundingClientRect();
      for (const one of document.querySelectorAll('.bl-home .bl-now, .bl-home .bl-song > span')) {
        if (one.textContent !== title + ', ' + maker || !one.checkVisibility({ opacityProperty: true })) continue;
        const r = one.getBoundingClientRect(), line = document.createRange(); line.selectNodeContents(one); const all = line.getBoundingClientRect();
        if (r.width < 2 || all.right > r.right + 1 || one.scrollWidth > one.clientWidth + 1) continue;
        if (one.matches('.bl-now') && disc?.width && r.right > disc.left && r.left < disc.right && r.bottom > disc.top && r.top < disc.bottom) return 'on the record';
        const top = document.elementFromPoint(r.left + 4, r.top + r.height / 2); return top && (one.contains(top) || top.contains(one)) ? one.className || 'its line' : 'covered';
      }
      return 'nowhere';
    })()`), whole = (at) => ['bl-now', 'its line'].includes(at);
    // The first song, as a player hears it begin.
    await sleep(500); const first = await read(), title = await page.eval(`${music}.nowPlaying.title`); if (!whole(first)) throw new Error(`"${title}" begins, and its name is ${first}`); await picture('name-1440x810');
    const caption = `(() => { const c = document.querySelector('.bl-home [data-caption]'); return !document.querySelector('.bl-now') && c.checkVisibility({ opacityProperty: true }); })()`;
    await page.waitFor(caption, 7000); const songs = JSON.parse(readFileSync(new URL('../../public/music/songs.json', import.meta.url))).songs, at = {};
    for (const scale of SCALES) for (const [width, height] of [[1440, 900], ...SIZES]) {
      await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', ${scale}), 0`);
      // A key now and then, or the page would rest.
      await page.press('ArrowDown', 20); await page.eval(`document.querySelector('.bl-home [data-nav-default]').focus()`); await size(width, height); let was = await places();
      for (let before; before !== String(was);) { before = String(was); await sleep(200); was = await places(); }
      for (const { title, maker } of songs) {
        await page.eval(`${music}.tell(${JSON.stringify({ title, maker })})`); await sleep(350); let now = await read(); for (let tries = 0; !whole(now) && tries < 5; tries += 1) { await sleep(200); now = await read(); } const where = `"${title}" at ${width}x${height}, type ${scale}`; at[now] = (at[now] ?? 0) + 1;
        if (!whole(now)) bad.push(`${where}: its name is ${now}`); const moved = (await places()).filter((place) => !was.includes(place)); if (moved.length) bad.push(`${where}: moves ${moved[0]}`);
        if (now === 'bl-now') { const { faults } = await page.eval(`(${faultsOf})()`); if (faults.length) bad.push(`${where}: ${faults.slice(0, 3).join('; ')}`); }
      }
      await picture(`name-${width}x${height}${scale === 1 ? '' : `-type-${scale}`}`);
    }
    await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', 1), 0`); await size(1440, 810); await page.press('ArrowDown', 20); await page.waitFor(caption, 7000);
    if (bad.length) throw new Error(`${bad.length} with faults\n  ${bad.join('\n  ')}`);
    return `${songs.length} songs in ${SIZES.length + 1} shapes, type ${SCALES.join(' and ')}: ${at['its line'] ?? 0} in their own line, ${at['bl-now'] ?? 0} in place of the caption, which comes back`;
  },
  note: async () => {
    await open(); await ready(); const bad = []; let hours = 0;
    // An address that names the light itself is played without the page's list.
    const lit = await page.eval(`(() => { const asked = new URLSearchParams(location.search); return asked.has('moodHours') ? asked.get('moodHours') === 'on' : !asked.has('waterMood') && document.querySelector('meta[name="breakline-switches"]').content.split(/\\s+/).includes('moodHours=on'); })()`);
    for (const [spot, kind] of [['canyon'], ['pool', 'Training'], ['pool', 'Peeling']]) for (const [width, height] of [[1440, 810], [1024, 768], [844, 390], [390, 844]]) {
      await size(1440, 810); await wave(spot); if (kind) await choice(kind); await choice('Midday'); await size(width, height); await sleep(150);
      const where = `${kind ?? 'Canyon'} at ${width}x${height}`, said = () => page.eval(`(() => { const note = document.querySelector('.bl-wave .bl-note'); return note ? { shown: note.checkVisibility({ visibilityProperty: true }), text: note.textContent } : undefined; })()`);
      // Once the page and its film stand.
      const places = async () => { await page.eval(`document.getElementById('app').scrollTop = 0`); let was = await page.eval(PLACES); for (let before; before !== String(was);) { before = String(was); await sleep(250); was = await page.eval(PLACES); } return was; }, midday = await places();
      if (lit ? await said() : !(await said()) || (await said()).shown) bad.push(`${where}, Midday: ${(await said()) ? (lit ? 'the note is still there' : 'the note shows') : 'no place is kept for the note'}`);
      for (const hour of ['Dawn', 'Sunset']) {
        await choice(hour); const now = await places(), moved = now.filter((one, n) => one !== midday[n]), note = await said(); hours += 1;
        if (moved.length || now.length !== midday.length) bad.push(`${where}, ${hour}: moves ${moved[0]}`);
        if (Boolean(note?.shown) !== (!lit && kind !== 'Training')) bad.push(`${where}, ${hour}: the note ${note?.shown ? 'shows' : 'does not show'}`);
        if (note?.shown && !note.text.startsWith(kind ? 'The Peeling tube' : 'The Canyon')) bad.push(`${where}, ${hour}: it says "${note.text}"`);
      }
      // From Peeling to Training the table loses or gets a size; what stands over it and beside it stays.
      if (kind === 'Peeling') {
        const still = () => page.eval(`['.bl-title', '.bl-title + p', '.bl-wave .bl-note', '.bl-sizes'].map((name) => { const r = document.querySelector(name)?.getBoundingClientRect(), top = document.querySelector('.bl-title').getBoundingClientRect().top; return r ? [name, Math.round(r.x), Math.round(r.y - top)].join(' ') : name + ' is not there'; })`);
        const before = await still(); await choice('Training'); await places(); const after = await still(); for (const [n, one] of after.entries()) if (one !== before[n]) bad.push(`${where}: with Training ${one}, before ${before[n]}`);
      }
    }
    await size(1440, 810); if (bad.length) throw new Error(`${bad.length} with faults\n  ${bad.join('\n  ')}`);
    return `${hours} changes of the hour on 3 pages in 4 shapes, and from Peeling to Training`;
  },
  keys: async () => {
    // What the player changed, by the page itself; F7 and the number pad are not in the drawing.
    const press = (code) => page.eval(`(() => { for (const type of ['keydown', 'keyup']) (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent(type, { code: '${code}', key: '${code}', bubbles: true, cancelable: true })); })()`);
    const change = async (id, code) => { await page.eval(`document.querySelector('[data-focus-key="${id}"]').click()`); await press(code); await sleep(40); };
    const CHANGES = [['bind:keyboard:snap:0', 'KeyP'], ['bind:keyboard:hand:0', 'F7'], ['bind:keyboard:compress:0', 'KeyG'], ['bind:keyboard:duckDive:1', 'Numpad5'], ['bind:keyboard:camera:0', 'NumpadEnter'], ['bind:keyboard:paddle:1', 'MediaPlayPause'], ['bind:keyboard:trimForward:0', 'KeyT']];
    const NAMED = `[...document.querySelectorAll('.bl-picture [data-does]')].flatMap((e) => [e.dataset.input, e.dataset.second].filter(Boolean).map((input) => input + ' ' + e.dataset.does))`;
    const missing = (kind, named) => `(() => {
      const named = ${JSON.stringify(named)}, kind = '${kind}';
      return [...document.querySelectorAll('.bl-key[data-input]')].filter((key) => key.querySelector('.bl-in').dataset.shape !== 'none').map((key) => [key.dataset.focusKey.split(':'), key.dataset.input]).filter(([[, device, action, slot], input]) => {
        // An ordinary pad has no buttons at its back: they are left out where the move has another.
        if (kind === 'standard' && Number(input) > 16 && document.querySelector('[data-focus-key="bind:gamepad:' + action + ':' + (1 - slot) + '"]')?.dataset.input < 17) return false;
        return !named.some((one) => one.split(' ')[0] === input && one.split(' ').slice(1).includes(action));
      }).map(([[, , action], input]) => action + ' on ' + input);
    })()`;
    const bad = [], seen = [], without = new Set(); let named = 0;
    for (const kind of ['standard', 'dualsense', 'steam']) {
      await open(); await page.eval(kind === 'steam' ? 'sessionStorage.steam = 1' : 'delete sessionStorage.steam'); await page.send('Page.reload'); await sleep(300); await page.waitFor(`document.querySelector('.bl-home') && document.getElementById('app').dataset.screen === 'menu'`, 20000); await ready();
      // For each picture, not for each second: beside other work there are fewer pictures.
      const calls = async () => { await page.eval(`window.asked = window.drawn = 0, window.pads ??= navigator.getGamepads, navigator.getGamepads = () => { window.asked += 1; return window.pads(); }, window.counting ??= (function count() { window.drawn += 1; return requestAnimationFrame(count); })(), 0`); await sleep(600); return page.eval('window.asked / window.drawn'); };
      await size(1440, 810); await tab('Audio'); const quiet = await calls(); await page.click('.bl-tabs .bl-choice', 'Controls'); await sleep(200);
      const hold = (button, on) => page.eval(kind === 'steam' ? `window.steam = ${on ? [1, 2, 4, 8, 0x80000, 0x200][button] : 0}, 0` : `window.pad ??= { connected: true, mapping: 'standard', id: ${JSON.stringify(IDS[kind])}, index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) }, window.pad.buttons[${button}] = { pressed: ${on}, value: ${on ? 1 : 0} }, 0`);
      // What is held is dark, in the drawing of the pad and at its name.
      const dark = (input) => page.eval(`[...document.querySelectorAll('.bl-picture [data-input="${input}"]')].map((e) => e.classList.contains('is-held') && getComputedStyle(e.matches('g') ? e.firstElementChild : e.matches('.bl-said') ? e.firstElementChild : e)[e.matches('g') ? 'fill' : 'backgroundColor'] === 'rgb(16, 24, 32)').join()`);
      await hold(5, true); await sleep(250); if (await dark(5) !== 'true' && await dark(5) !== 'true,true') bad.push(`${kind}: RB held is ${await dark(5)}`); await hold(5, false); await sleep(250); if ((await dark(5)).includes('true')) bad.push(`${kind}: RB let go is ${await dark(5)}`);
      const legend = await page.eval(`document.querySelector('[data-focus-key="bind:gamepad:snap:0"] .bl-in').textContent`); if (legend !== (kind === 'dualsense' ? 'R1' : 'RB')) bad.push(`${kind}: Snap is on ${legend}`);
      if (kind !== 'steam') { await page.eval('window.pad.axes[0] = 1, 0'); await sleep(200); const moved = await page.eval(`document.querySelector('[data-stick="left"]').getAttribute('transform')`); if (moved !== 'translate(6.0 0.0)') bad.push(`${kind}: the stick stands at ${moved}`); await page.eval('window.pad.axes[0] = 0, 0'); await sleep(200); }
      for (const [round, change_] of [['as they come', []], ['changed', CHANGES]]) {
        await size(1440, 810); for (const [id, code] of change_) await change(id, code);
        const lost = []; for (const moment of ['Lying down', 'Standing']) {
          await page.click('.bl-picture .bl-choice', moment); await sleep(60); const names = [];
          // The keyboard is the same beside every pad: once through all windows is enough.
          for (const view of ['Keyboard', kind === 'steam' ? 'Steam Controller' : 'Gamepad']) {
            await turnTo(view); names.push(...await page.eval(NAMED));
            if (view === 'Keyboard' && kind !== 'standard') continue;
            for (const scale of SCALES) for (const [width, height] of SIZES) {
              await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', ${scale}), 0`); await size(width, height); await sleep(50); const faults = await page.eval(`(${crowded})()`), at = `${width}x${height}${scale === 1 ? '' : `, type ${scale}`}`;
              if (!faults) without.add(at); else { seen.push(at); if (faults.length) bad.push(`${view}, ${kind}, ${round}, ${moment}, ${at}: ${faults.slice(0, 3).join('; ')}`); }
              if (scale === 1) await picture(`keys-${view === 'Keyboard' ? 'keyboard' : kind}-${round.split(' ')[0]}-${moment.split(' ')[0].toLowerCase()}-${width}x${height}`);
            }
            await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', 1), 0`); await size(1440, 810);
          }
          named += names.length; lost.push(await page.eval(missing(kind, names)));
        }
        // A move that is done only lying down, or only standing, is in one of the two.
        const nowhere = lost[0].filter((one) => lost[1].includes(one)); if (nowhere.length) bad.push(`${kind}, ${round}: not in the drawing and not beside it: ${nowhere.join(', ')}`);
      }
      if (kind === 'standard') {
        // A key too, and none of it changes what the keys do in the menu. The window has just grown back from a size without the drawing, and the drawing listens again one picture later.
        await turnTo('Keyboard'); await sleep(100); await page.eval(`dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP', key: 'p' })), 0`); await sleep(100); if (await dark('KeyP') !== 'true') bad.push(`P held is ${await dark('KeyP')}`); await page.eval(`dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyP', key: 'p' })), 0`); await sleep(100); if (await dark('KeyP') !== 'false') bad.push('P stays dark');
        await page.eval(`document.querySelector('[data-focus-key="moment:lying"]').focus()`); await page.press('ArrowRight', 20); if (await page.eval('document.activeElement.dataset.focusKey') !== 'moment:standing') bad.push('the arrows no longer walk the page');
        // "Change keys and buttons" leads from the drawing to the first key of the list, with the head of the list in sight.
        await page.click('.bl-picture .bl-small', 'Change keys and buttons'); await sleep(200); const led = await page.eval(`(() => { const now = document.activeElement, r = now.getBoundingClientRect(), head = document.querySelector('.bl-row--sides').getBoundingClientRect(); return now.dataset.focusKey + ' ' + (head.top >= -1 && r.top > head.bottom - 1 && r.bottom < innerHeight); })()`);
        if (led !== 'bind:keyboard:paddle:0 true') bad.push(`"Change keys and buttons" leads to ${led}`);
      }
      await page.click('.bl-tabs .bl-choice', 'Audio'); const after = await calls(); if (after > quiet + .3) bad.push(`closed, the pads are read ${after.toFixed(1)} times for each picture, before ${quiet.toFixed(1)}`);
      await page.eval('window.pad = undefined, 0');
    }
    await page.eval('delete sessionStorage.steam'); if (bad.length) throw new Error(`${bad.length} with faults\n  ${bad.join('\n  ')}`);
    return `${named} names with 3 kinds of pad, as they come and changed; drawn in ${new Set(seen).size} windows, only the list in ${[...without].join(' | ')}`;
  },
  views: async () => {
    const WINDOWS = [[1440, 810], [1280, 720], [1024, 768], [844, 390], [390, 844]], bad = [], seen = new Set(), listed = new Set(); let steps = 0;
    /** Opens the page of the controls with something plugged in: a kind of pad, a Steam Controller, or one that is still off. */
    const fresh = async (plugged) => { await page.eval(`sessionStorage.clear(), ${plugged === 'steam' ? 'sessionStorage.steam = 1' : plugged === 'steam-off' ? `sessionStorage.steam = 'later'` : 0}`); await page.send('Page.navigate', { url: `${origin}?menuLook=magazine` }); await page.waitFor(`document.readyState === 'complete' && document.getElementById('app')?.dataset.screen && window.breaklinePads === undefined`, 30000); await ready(); if (IDS[plugged]) await plug(plugged); };
    const plug = (kind) => page.eval(kind ? `window.pad = { connected: true, mapping: 'standard', id: ${JSON.stringify(IDS[kind])}, index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) }, 0` : 'window.pad = undefined, 0');
    const openPage = async () => { await home(); await small('Settings'); await on('settings'); await page.click('.bl-tabs .bl-choice', 'Controls'); await sleep(200); };
    /** The drawing, the name of the list's button for Mute, and the word that one is connected, or that connects one. */
    const should = async (what, view, mute, word) => { steps += 1; const now = await page.eval(`[document.querySelector('.bl-views b')?.textContent, document.querySelector('[data-focus-key="bind:gamepad:mute:0"] .bl-in').textContent, document.querySelector('.bl-views small, .bl-connect button')?.textContent ?? '']`); if (now[0] !== view || (mute && now[1] !== mute) || (word !== undefined && now[2] !== word)) bad.push(`${what}: ${now.join(', ')}, and not ${[view, mute, word].filter(Boolean).join(', ')}`); };
    // What is plugged in opens first, and the list has its names.
    for (const [plugged, view, mute] of [[undefined, 'Keyboard'], ['steam', 'Steam Controller', 'View'], ['dualsense', 'Gamepad', 'Create'], ['standard', 'Gamepad', 'Back']]) {
      await size(1440, 810); await fresh(plugged); await openPage(); await should(`${plugged ?? 'nothing'} plugged in`, view, mute, plugged ? 'Connected' : '');
      const drawn = await page.eval(`[document.querySelectorAll('.bl-body-line').length, !!document.querySelector('.bl-board'), !!document.querySelector('svg [data-input="17"]'), !!document.querySelector('svg [data-input="20"]')].join()`), due = { Keyboard: '0,true,false,false', 'Steam Controller': '2,false,true,true', Gamepad: `1,false,${plugged === 'dualsense'},false` }[view];
      if (drawn !== due) bad.push(`${view}: drawn is ${drawn}, and not ${due}`);
    }
    // One that comes while the page is open, one that goes, and a choice that stays.
    await fresh('steam-off'); await openPage(); await should('a Steam Controller that is off', 'Keyboard');
    await plug('standard'); await sleep(150); await should('a pad comes', 'Gamepad', 'Back'); await page.eval('window.steam = 0'); await sleep(250); await should('a Steam Controller comes beside it', 'Steam Controller', 'View');
    await page.eval('window.steam = undefined, 0'); await sleep(1500); await should('it goes again', 'Gamepad', 'Back'); await plug(); await sleep(150); await should('the pad goes too', 'Keyboard');
    await plug('dualsense'); await sleep(150); await should('a DualSense comes', 'Gamepad', 'Create'); await page.click('[data-focus-key="view:after"]'); await should('an arrow', 'Keyboard', 'Create', '');
    await page.click('[data-focus-key="view:after"]'); await should('the next arrow', 'Steam Controller', 'View', 'Connect Steam Controller'); await page.eval('window.steam = 0'); await sleep(250); await should('a Steam Controller comes to its drawing', 'Steam Controller', 'View', 'Connected'); await page.eval('window.steam = undefined, 0'); await sleep(1500); await page.click('[data-focus-key="view:before"]');
    await page.eval('window.steam = 0'); await sleep(250); await should('a pad comes after the arrow', 'Keyboard', 'View'); const again = async () => { await page.click('.bl-tabs .bl-choice', 'Audio'); await page.click('.bl-tabs .bl-choice', 'Controls'); await sleep(200); };
    // Opened again, the arrow is forgotten. Of two, it is the one the game goes by: nobody has touched the Steam Controller yet.
    await again(); await should('opened again with two', 'Gamepad', 'Create', 'Connected'); await page.click('[data-focus-key="view:after"]'); await plug(); await sleep(150); await should('one goes after the arrow', 'Keyboard', 'View'); await again(); await should('opened again with one', 'Steam Controller', 'View', 'Connected');
    // The arrows: by mouse, round and round and always at the same place; by the keys; by a pad alone.
    await fresh(); await openPage(); const place = () => page.eval(`['before', 'after'].map((one) => { const r = document.querySelector('[data-focus-key="view:' + one + '"]').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(' '); }).join(' | ')`), first = await place();
    const round = async (by, press, order) => { for (const view of order) { await press(); await sleep(150); await should(by, view); if (await place() !== first) bad.push(`${by}, ${view}: the arrows move`); } };
    await round('the mouse on the right arrow', () => page.click('[data-focus-key="view:after"]'), ['Steam Controller', 'Gamepad', 'Keyboard']); await round('the mouse on the left arrow', () => page.click('[data-focus-key="view:before"]'), ['Gamepad', 'Steam Controller', 'Keyboard']);
    const walk = async (by, right) => { await page.eval(`document.querySelector('[data-focus-key="tab:controls"]').focus()`); await sleep(150); for (let n = 0; n < 6 && await oneMark(by) !== 'view:after'; n += 1) { await right(); await sleep(150); } if (await oneMark(by) !== 'view:after') bad.push(`${by}: the arrow can't be reached`); };
    await walk('keys', () => page.press('ArrowRight', 30)); await round('Enter on the arrow', () => page.press('Enter', 30), ['Steam Controller', 'Gamepad', 'Keyboard']); if (await oneMark('Enter on the arrow') !== 'view:after') bad.push('the mark leaves the arrow');
    await fresh(); await openPage(); await walk('a pad', () => pressPad(RIGHT)); await should('a pad that walks', 'Gamepad'); await round('A on the arrow', () => pressPad(A), ['Keyboard', 'Steam Controller', 'Gamepad']);
    // In every window: each drawing, lying down and standing, whole and readable, or the list alone and no arrows.
    const look = async (where, windows) => {
      for (const view of ['Keyboard', 'Steam Controller', 'Gamepad']) for (const moment of ['Lying down', 'Standing']) {
        await size(1440, 810); await sleep(150); await turnTo(view); await page.click('.bl-picture .bl-choice', moment);
        for (const [width, height] of windows) {
          await size(width, height); await sleep(120); const at = `${where}${width}x${height}`, faults = await page.eval(`(${crowded})()`); (faults ? seen : listed).add(at); if (faults?.length) bad.push(`${view}, ${moment}, ${at}: ${faults.slice(0, 3).join('; ')}`);
          // Front and back at once, and so every other drawing too.
          if (faults && width >= 1280) { const under = await page.eval(`(() => { document.querySelector('.bl-body').scrollTop = 0; return document.querySelector('.bl-board, .bl-padded').getBoundingClientRect().bottom - innerHeight; })()`); if (under > 0) bad.push(`${view}, ${at}: ${Math.round(under)} px of it lie below the window`); }
          await picture(`views-${where.trim().replace(/ /g, '-')}${where ? '-' : ''}${view.split(' ')[0].toLowerCase()}-${moment.split(' ')[0].toLowerCase()}-${width}x${height}`);
        }
      }
      await size(1440, 810);
    };
    await fresh('steam'); await openPage(); await look('', WINDOWS);
    await PAGES['pause-controls'](); await should('beside a paused ride', 'Steam Controller', 'View'); await look('beside a ride ', WINDOWS);
    for (const at of ['1440x810', '1280x720', '1024x768', 'beside a ride 1440x810', 'beside a ride 1280x720']) if (!seen.has(at)) bad.push(`${at}: no drawing`);
    if (bad.length) throw new Error(`${bad.length} with faults\n  ${bad.join('\n  ')}`);
    return `${steps} times the right drawing; whole in ${[...seen].join(' | ')}, only the list in ${[...listed].join(' | ')}`;
  },
  marks: async () => {
    let let_go; const held = new Promise((done) => { let_go = done; });
    hold = (path) => (/\/index-[^/]*\.js$/.test(path) ? held : undefined);
    await page.send('Network.enable'); await page.send('Network.setCacheDisabled', { cacheDisabled: true });
    await page.eval('sessionStorage.clear()'); await page.send('Page.navigate', { url: `${origin}?menuLook=magazine` }); await page.waitFor(`document.querySelector('.bl-home')`, 10000); await sleep(400);
    let first;
    try { first = await oneMark('before any script'); }
    finally { hold = undefined; let_go(); await page.send('Network.setCacheDisabled', { cacheDisabled: false }); }
    if (!first.startsWith('Surf')) throw new Error(`it begins on ${first}`);
    await page.waitFor(`document.getElementById('app').dataset.screen`, 30000); await oneMark('with the scripts'); await ready(); await oneMark('ready');
    let steps = 3;
    const step = async (name) => { await sleep(150); await oneMark(name); steps += 1; };
    // A window without the keyboard shows no :focus; the class stands all the same.
    await page.send('Emulation.setFocusEmulationEnabled', { enabled: false }); await step('no keyboard'); await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowUp', 'Enter', 'ArrowUp', 'ArrowLeft', 'ArrowUp', 'Enter', 'Escape']) { await page.press(key, 30); await step(key); }
    for (const [name, go] of Object.entries(PAGES)) {
      await go(); await step(name);
      if (name === 'logbook') {
        await page.eval(`document.querySelector('.bl-bests').focus()`);
        for (let n = 0; n < 10; n += 1) {
          await pressPad(DOWN); await step(`ride ${n + 1}`);
          if (!await page.eval(`document.activeElement === document.querySelectorAll('.bl-ride')[${n}]`)) throw new Error(`skipped ride ${n + 1}`);
        }
        await pressPad(A); await step('press the last ride');
        if (!await page.eval(`document.activeElement.matches('.bl-rides li:last-child .bl-ride[aria-expanded="true"]')`)) throw new Error('pressing a ride moved the mark, or did not open it');
        await pressPad(A); if (!await page.eval(`document.activeElement.matches('.bl-ride[aria-expanded="false"]')`)) throw new Error('the next press does not close it');
      }
      if (name === 'multiplayer') {
        for (const key of ['ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'ArrowDown']) { await page.press(key, 30); await step(key); }
        if (await oneMark(name) !== 'Make a room') throw new Error('could not walk from the name to Make a room');
      }
      if (name === 'room') {
        const spot = () => page.eval(`document.querySelector('.bl-title').dataset.spot`), first = await spot();
        await pressPad(LEFT); await step('previous room break');
        if (await spot() === first) throw new Error('the room stayed at the same break');
        await pressPad(RIGHT); await step('next room break');
        if (await spot() !== first) throw new Error('the room did not return to the first break');
        await pressPad(B); await on('multiplayer'); await step('B from Make a room');
      }
    }
    // A fresh page only learns from the first move where the mouse is.
    await home(); await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 4, y: 4 }); await sleep(60);
    for (const words of ['Settings', 'Fullscreen', 'Sound']) { const at = await page.eval(`(() => { const r = [...document.querySelectorAll('.bl-small')].find((e) => e.textContent.includes('${words}')).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at[0], y: at[1] }); await step(`mouse over ${words}`); if (!(await oneMark('')).includes(words)) throw new Error(`the mark did not go along to ${words}`); }
    // A press beside the words.
    for (const type of ['mousePressed', 'mouseReleased']) await page.send('Input.dispatchMouseEvent', { type, x: 1100, y: 200, button: 'left', clickCount: 1 }); await step('a press on the film');
    return `${steps} steps`;
  },
  reach: async () => {
    await open(); await ready(); let all = 0;
    // Surf School has another order of its parts in a low window.
    for (const [name, go, low] of Object.entries(PAGES).flatMap((page) => (page[0] === 'school' ? [page, [...page, true]] : [page]))) {
      await size(...(low ? [844, 390] : [1440, 810])); await go(); await song('Low tone, <em>Test</em>'); const spot = await page.eval(`document.querySelector('.bl-title')?.dataset.spot`);
      await page.eval(`(() => { window.parts = () => [...document.querySelectorAll('${PARTS}')].filter((e) => e.getClientRects().length); const first = document.querySelector('[data-nav-default]:enabled'); first.focus(); })()`);
      // Free Practice is in sight at once, beside the lessons: left leads there from the last of them, and right leads back.
      if (name === 'school' && !low) {
        const seen = await page.eval(`[...document.querySelectorAll('.bl-starts .bl-word')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.top >= 0 && r.bottom <= innerHeight; }).length`);
        if (seen !== 2) throw new Error(`of Free Practice's two starts ${seen} are in sight at 1440x810`);
        const at = `document.activeElement.closest('.bl-starts') ? 'start' : document.activeElement.closest('.bl-lesson') ? 'lesson' : document.activeElement.textContent`;
        await page.eval(`[...document.querySelectorAll('.bl-lesson')].at(-1).focus()`); await page.press('ArrowLeft', 20); const left = await page.eval(at); await page.press('ArrowRight', 20); const back = await page.eval(at);
        if (left !== 'start' || back !== 'lesson') throw new Error(`from the last lesson left leads to ${left}, and right from there to ${back}`);
        await page.eval(`document.querySelector('[data-nav-default]:enabled').focus()`);
      }
      const parts = await page.eval('window.parts().length'), found = new Set([await page.eval('window.parts().indexOf(document.activeElement)')]);
      for (const from of found) for (const key of ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft']) {
        // A slider keeps left and right for itself, and what is on its left stays reachable another way.
        if (key.match(/Left|Right/) && await page.eval(`window.parts()[${from}].type === 'range'`)) continue;
        await page.eval(`(() => { for (const text of document.querySelectorAll('.bl-card .bl-body')) text.scrollTop = 0; window.parts()[${from}].focus(); })()`); await page.press(key, 5);
        // One step to the side of the last word is the other break: back again.
        if (spot && await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== spot) { await small('Next:'); await sleep(50); continue; }
        const at = await page.eval('window.parts().indexOf(document.activeElement)'); if (at >= 0) found.add(at);
      }
      if (found.size !== parts) { const lost = await page.eval(`window.parts().filter((_, n) => !${JSON.stringify([...found])}.includes(n)).map((e) => e.dataset.focusKey ?? e.textContent)`); throw new Error(`${name}: ${parts - found.size} of ${parts} can't be reached: ${lost.join(', ')}`); }
      all += parts;
      // Its words are longer than a low paper: up and down read on, and the mark stays.
      if (name === 'lesson-card') {
        await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', 1.5), 0`); await size(844, 390); await sleep(400);
        const text = () => page.eval(`(() => { const text = document.querySelector('.bl-card .bl-body'); return { hides: text.scrollHeight - text.clientHeight, at: Math.round(text.scrollTop) }; })()`), { hides } = await text();
        await page.eval(`document.querySelector('[data-nav-default]').focus()`); for (let n = 0; n < 9; n += 1) await page.press('ArrowDown', 5);
        const down = await text(), mark = await oneMark('the end of the explanation'); for (let n = 0; n < 9; n += 1) await page.press('ArrowUp', 5);
        if (hides < 20 || Math.abs(down.at - hides) > 1 || (await text()).at !== 0 || mark !== 'Start') throw new Error(`the explanation hides ${hides} px, down it stands at ${down.at}, then up at ${(await text()).at}, the mark on ${mark}`);
        await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', 1), 0`); await size(1440, 810);
      }
    }
    await size(1440, 810); return `${all} parts on ${Object.keys(PAGES).length} pages`;
  },
  pad: async () => {
    await open(); await ready();
    await pressPad(A); await on('surf'); const spot = () => page.eval(`document.querySelector('.bl-title').dataset.spot`), first = await spot();
    if (await oneMark('the break') !== 'Paddle out') throw new Error('the mark is not on Paddle out');
    await pressPad(RIGHT); if (await spot() === first) throw new Error('one step to the right is not the other break');
    if (await spot() !== 'canyon') await pressPad(LEFT);
    await pressPad(UP); for (let i = 0; i < 12 && !(await oneMark('to the left')).startsWith('swell:'); i += 1) await pressPad(LEFT);
    const size = await oneMark('a size'); await pressPad(A); if (!(await page.eval(`document.querySelector('.bl-size[aria-pressed="true"]').dataset.focusKey === '${size}'`))) throw new Error(`${size} was not chosen`);
    // A slider, too: it can't be moved by a pad in the old look.
    await tab('Audio'); await pressPad(RIGHT); const value = `document.activeElement.value`, before = await page.eval(value); await pressPad(LEFT); await pressPad(LEFT); const after = await page.eval(value);
    if (!(after < before)) throw new Error(`the slider stays at ${after}`);
    await wave('canyon'); await pressPad(UP); await pressPad(DOWN); if (await oneMark('down') !== 'Paddle out') throw new Error('down does not lead back to Paddle out');
    await pressPad(A); await page.waitFor(`document.getElementById('app').dataset.screen === 'ride' && document.getElementById('loading').classList.contains('is-hidden')`, 60000);
    return `${size} chosen, a slider from ${before} to ${after}, and in the water`;
  },
  rest: async () => {
    await open(); await ready(); await filmRuns();
    const rests = `document.getElementById('app').classList.contains('is-resting')`, state = () => page.eval(`document.getElementById('app').dataset.blPage + ' ' + document.activeElement.textContent`), times = [];
    const mouse = (type, x, y) => page.send('Input.dispatchMouseEvent', { type, x, y, ...(type === 'mouseMoved' ? {} : { button: 'left', clickCount: 1 }) });
    // The first move only says where the mouse is: a page that turned under a mouse at rest counts as no move.
    const wakers = { 'a mouse that had not moved yet': async () => { await mouse('mouseMoved', 1000, 300); await mouse('mouseMoved', 1010, 300); }, Enter: () => page.press('Enter', 700), Escape: () => page.press('Escape'), 'a click on a word': async () => { await mouse('mousePressed', 200, 270); await sleep(60); await mouse('mouseReleased', 200, 270); }, 'a pad button': () => pressPad(A, 500), 'the mouse': () => mouse('mouseMoved', 1000, 300) };
    for (const [name, wake] of Object.entries(wakers)) {
      const from = Date.now(), before = await state(); await page.waitFor(rests, 45000); times.push(Math.round((Date.now() - from) / 1000));
      if (times.length === 1) { await sleep(1200); await picture('rest'); const { width, height } = await page.eval(`document.getElementById('frame').getBoundingClientRect().toJSON()`); if (width !== 1440 || height !== 810) throw new Error(`the film is ${width}x${height}`); }
      await wake(); await sleep(300);
      if (await page.eval(rests)) throw new Error(`${name} does not bring the page back`);
      if (await state() !== before) throw new Error(`${name} did something else too: ${before}, then ${await state()}`);
      await oneMark(name);
    }
    // Awake, the same key does its work again.
    await page.eval(`document.querySelector('[data-nav-default]').focus()`); await page.press('Enter'); await on('surf');
    // The settings are read: there it never rests.
    await tab('Audio'); await sleep(24000); if (await page.eval(rests)) throw new Error('the settings went away');
    return `after ${times.join(', ')} s`;
  },
  film: async () => {
    await open(); await ready(); await filmRuns(); await page.eval(`window.frameWas = document.getElementById('frame'), window.filmWas = document.querySelector('#frame video.is-on'), 0`);
    const at = () => page.eval(`(() => { const film = document.querySelector('#frame video.is-on'); return document.getElementById('frame') === window.frameWas && film === window.filmWas && !film.paused ? film.currentTime : -1; })()`), spot = await page.eval(`document.getElementById('frame').dataset.shows.split('-')[0]`);
    let before = await at(), pages = 0;
    for (const go of [() => wave(spot), async () => { await small('Your surfer'); await on('surfer'); }, () => tab('Audio'), home]) { await go(); await sleep(350); const now = await at(); if (now < 0 || (now <= before && before < 3)) throw new Error(`the film was at ${before}, now ${now}`); before = now; pages += 1; }
    // Behind the player's own surfer: only the third of the film where nobody is, the right one of an hour's first film, the left one of its second.
    const third = () => page.eval(`(() => { const film = document.querySelector('#frame video.is-on'), box = film.getBoundingClientRect(), frame = document.getElementById('frame').getBoundingClientRect(), wide = Math.max(box.width, box.height * 16 / 9), left = box.left + (box.width - wide) * parseFloat(getComputedStyle(film).objectPosition) / 100; return [film.dataset.film, (frame.left - left) / wide, (frame.right - left) / wide]; })()`);
    const shown = `document.querySelector('#frame video.is-on')`;
    const films = (await page.eval(`document.getElementById('frame').dataset.films`)).split(' ').filter((name) => name.startsWith('canyon-')).sort(), wrong = [];
    for (const name of films) {
      const second = name.endsWith('-2'), hour = name.split('-')[1], surfer = async () => { await small('Your surfer'); await on('surfer'); };
      if (!second) { await wave('canyon'); await choice(hour[0].toUpperCase() + hour.slice(1)); await surfer(); }
      // A second film comes when the first has ended. The server here sends whole files only, so the first can't be moved to its end: it runs fast. The one to be measured hardly moves, or it would end meanwhile.
      else await page.eval(`(() => { if (${shown}.dataset.film !== '${name}') ${shown}.playbackRate = 8; })()`);
      // At 2.5 s a second film has its surfer in the third that must not be seen.
      await page.waitFor(`${shown}?.dataset.film === '${name}'${second ? ` && ${shown}.currentTime > 2.5` : ''}`, 60000); await page.eval(`${shown}.playbackRate = .1`); await sleep(1200);
      for (const [width, height] of SIZES) {
        await size(width, height); await sleep(60); const [on, from, to] = await third();
        if (on !== name) throw new Error(`${on} came while ${name} was measured`);
        if (second ? to > .365 || from < -.005 : from < .635 || to > 1.005) wrong.push(`${name} at ${width}x${height}: from ${Math.round(100 * from)} to ${Math.round(100 * to)} % of its width`);
      }
      await size(1440, 810); await sleep(100); await picture(`surfer-${name}`);
      if (flags.pictures) { await tab('Audio'); await sleep(900); await picture(`audio-${name}`); await wave('canyon'); await surfer(); }
    }
    if (wrong.length) throw new Error(`behind your surfer ${wrong.slice(0, 4).join('; ')}${wrong.length > 4 ? ` and ${wrong.length - 4} more` : ''}`);
    return `${pages} changes of page, film at ${before.toFixed(1)} s; behind your surfer the empty third of ${films.length} films in ${SIZES.length} windows`;
  },
};

let failed = 0;
for (const [name, check] of Object.entries(checks)) {
  if (flags.only && !flags.only.split('|').includes(name)) continue;
  errors.length = 0; await size(1440, 810);
  try {
    const said = await check();
    if (errors.length) throw new Error(`the console says: ${errors[0].slice(0, 300)}`);
    console.log(`held   ${name}: ${said}`);
  } catch (error) { failed += 1; console.log(`FAILED ${name}: ${error.message}`); await picture(`failed-${name}`); }
}
await page.close(); close();
process.exit(failed ? 1 : 0);
