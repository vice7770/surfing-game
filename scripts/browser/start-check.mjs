// Walks every way into the game in a browser without a window, and says which held. Dev only; the dist needs the files of public/.
//   node scripts/browser/start-check.mjs <dist> [--look=today|magazine] [--only=<words of a check, or of several with | between>] [--shots=<folder>] [--phone] [--port=9482]
// `--look`: which menus are walked (`menuLook`; the magazine without it).
// Each check opens the page anew. An error in the browser's console counts as a failure too, but where the check itself takes something away.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { launch, sleep } from './cdp.mjs';
import { serveDist } from './dist-server.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
/** What the host does to a check: files gone, no answer at all, files held back. */
const calm = { gone: () => false, down: () => false, hold: () => undefined };
let host = { ...calm };
const { origin, close } = await serveDist(argv.find((a) => !a.startsWith('--')), { gone: (path) => host.gone(path), down: () => host.down(), hold: (path) => host.hold(path) });
const ENGINE = /\/main-[^/]*\.js$/, FIRST = /\/index-[^/]*\.js$/;
const page = await launch({ url: `${origin}build.json`, width: flags.phone ? 390 : 1440, height: flags.phone ? 844 : 810, port: Number(flags.port ?? 9482), args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
let errors = [];
page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(e.exception?.description ?? e.text));
page.on('Runtime.consoleAPICalled', ({ type, args }) => { if (type === 'error') errors.push(args.map((a) => a.value ?? a.description).join(' ')); });
await page.send('Network.enable');

const hidden = `document.getElementById('loading').classList.contains('is-hidden')`, screen = (id) => `document.getElementById('app').dataset.screen === '${id}'`;
const shot = async (name) => { if (!flags.shots) return; mkdirSync(flags.shots, { recursive: true }); const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); writeFileSync(join(flags.shots, `${name}.jpg`), Buffer.from(data, 'base64')); };
/** The menus in either look: what a player presses for the same thing. */
const look = flags.look ?? 'magazine', magazine = look === 'magazine', GO = magazine ? '.bl-foot .bl-word' : '.button-primary', WALK = magazine ? '.bl-foot .bl-small' : '.button-secondary', STILL = magazine ? 'frame' : 'still', QUIT = magazine ? '.bl-pause .bl-small' : '.pause-item';
const roomCode = magazine ? '.bl-online [data-focus-key="code"]' : '.text-field-code';
const chosen = magazine ? `document.querySelector('.bl-title').dataset.spot` : `(document.querySelector('.spot-card[aria-pressed="true"]').textContent.includes('Pool') ? 'pool' : 'canyon')`;
const another = async () => { if (magazine) await page.click('.bl-small', 'Next:'); else await page.eval(`document.querySelector('.spot-card[aria-pressed="false"]').click()`); };
const choose = async (spot) => { await page.waitFor(screen('surf'), 5000); if (await page.eval(chosen) !== spot) await another(); };
const FILM = magazine ? `[...document.querySelectorAll('#frame video')].some((film) => film.classList.contains('is-on') && !film.paused)` : `document.getElementById('film').dataset.plays === '' && !document.getElementById('film').paused`;
// Behind the magazine the game's own waves never stand: there the menu is whole once the game is ready.
const waves = magazine ? `!document.getElementById('game-line')` : `!document.querySelector('.is-scene-pending')`, rides = `${screen('ride')} && ${hidden} && window.breaklinePhysical?.host?.snapshot.status.ride`;

const line = async (words) => { await page.waitFor(`document.querySelector('#game-line span')?.textContent.startsWith(${JSON.stringify(words)})`, 30000); };
const again = async () => { await page.click('#game-line button'); };
const ready = `!document.getElementById('game-line')`;
const button = (words) => `[...document.querySelectorAll('#ui button')].find((b) => b.textContent.includes(${JSON.stringify(words)}))`;
/** Holds the game's own code back until let go, and its surfer for a second and a half after it. */
const heldBack = () => { let go; const held = new Promise((done) => { go = done; }); host.hold = (path) => (ENGINE.test(path) ? held : path.endsWith('.glb') ? sleep(1500) : undefined); return go; };

const checks = {
  'the menu, then a ride at the Wave Pool, then back to the menu': async () => {
    await page.waitFor(`${screen('menu')} && ${waves}`, 60000);
    await page.click('[data-tile]', 'Surf'); await choose('pool'); await page.click(GO, 'Paddle out');
    await page.waitFor(rides, 60000); await page.press('Escape'); await page.waitFor(screen('pause'), 5000);
    await page.click(QUIT, 'Quit'); await page.waitFor(`${screen('menu')} && ${waves}`, 60000);
  },
  'the menu, then the beach walk': async () => {
    await page.click('[data-tile]', 'Surf'); await choose('canyon'); await page.click(WALK, 'Walk');
    await page.waitFor(`${screen('beach')} && ${hidden}`, 90000);
  },
  'a lesson': async () => {
    await page.click('[data-tile]', 'Surf School'); await page.click(magazine ? '.bl-lesson' : '.lesson-row'); await page.waitFor(`${screen('lesson')} && ${hidden}`, 60000);
  },
  'the Wave Lab': async () => {
    await page.click('[data-tile]', 'Wave Lab'); await page.waitFor(`${screen('wavelab')} && ${hidden}`, 60000);
  },
  'the menus while the game is on its way: what needs it sleeps, wakes where it stands, and is pressed once': async () => {
    await line('Getting the game ready');
    const asleep = await page.eval(`[...document.querySelectorAll('[data-tile]')].filter((tile) => tile.disabled).map((tile) => tile.dataset.tile).join()`);
    if (asleep !== 'waveLab') throw new Error(`asleep on the main menu: ${asleep}`);
    if (await page.eval(`document.activeElement.dataset.tile`) !== 'surf') throw new Error('the focus is not on Surf');
    await page.press('Enter');
    await page.waitFor(`${screen('surf')} && ${button('Paddle out')}.disabled`, 2000);
    if (!(await page.eval(`document.activeElement.matches('.spot-card, .bl-size[aria-pressed="true"], .bl-choice[aria-pressed="true"]')`))) throw new Error('the focus is not on what is chosen');
    // By the keyboard to another surfer, before the game is there: it is told.
    if (magazine) await page.click('.bl-foot .bl-small', 'Your surfer');
    await page.click(magazine ? '.bl-surfer .bl-choice' : '.surfer-card button', 'Man');
    const before = await page.eval(`JSON.stringify([${button('Paddle out')}.getBoundingClientRect(), document.activeElement.textContent])`);
    await shot('waiting');
    letGo();
    await line('Getting the sea ready, ');
    await page.waitFor(`!${button('Paddle out')}.disabled && ${ready}`, 60000);
    const after = await page.eval(`JSON.stringify([${button('Paddle out')}.getBoundingClientRect(), document.activeElement.textContent])`);
    if (after !== before) throw new Error(`something moved: ${before} ${after}`);
    const body = await page.eval(`JSON.parse(localStorage.getItem('breakline.settings.v1')).surfer.body + ' ' + window.breaklinePhysical.surferBody`);
    if (body.split(' ')[0] !== body.split(' ')[1] || body.startsWith('surfer1 ')) throw new Error(`the surfer chosen, and the game's: ${body}`);
    await page.eval(`(${button('Paddle out')}.click(), ${button('Paddle out')}.click())`);
    await page.waitFor(rides, 60000);
    const seas = await page.eval('window.breaklinePhysical.host.config.spot');
    if (!seas) throw new Error('no sea');
  },
  'a piece of the game gone, as after a new version: the line says so, and Try again brings it': async () => {
    await line('There is a newer version'); await shot('gone');
    host.gone = () => false; await again(); await page.waitFor(`${screen('menu')} && ${ready}`, 60000);
  },
  'no line: the menu stays, Try again asks first, and brings the game once there is one': async () => {
    await page.waitFor(`document.activeElement?.dataset.tile === 'surf'`, 10000);
    host.down = () => true; letGo();
    await line('No connection.'); await again(); await line('Still no connection.'); await shot('no-line');
    if (await page.eval(`document.querySelectorAll('[data-tile]:not(:disabled)').length`) !== 5) throw new Error('the menus do not work');
    host = { ...calm }; await again(); await page.waitFor(`${screen('menu')} && ${ready}`, 60000);
  },
  'the menus’ own code gone: the page says so itself': async () => {
    await line('No connection.'); host.gone = () => false; await again(); await page.waitFor(`${screen('menu')} && ${ready}`, 60000);
  },
  'a surfer’s file gone: the simple surfer rides': async () => { await page.waitFor(ready, 60000); },
  'a browser without WebGL 2': async () => { await line('The game needs WebGL 2'); await shot('no-webgl'); },
  'an address that starts a ride (?physical)': async () => { await page.waitFor(rides, 60000); },
  'a room’s link (?room=)': async () => {
    await page.waitFor(`${screen('multiplayer')} && document.querySelector('${roomCode}')?.value === 'KQW7ABCD'`, 10000);
    if (await page.eval(`document.querySelector('.screen-menu')?.getClientRects().length ?? 0`)) throw new Error('the main menu stands there too');
  },
  'a dev tool on the bare stage (?inpage&lookStills)': async () => {
    await page.waitFor(`${screen('stage')} && ${hidden} && !!window.breaklineStills && !!window.breaklinePhysical`, 60000);
  },
  'the browser loses its graphics in a ride: back to the menu, which says so, and Try again brings the game': async () => {
    await page.waitFor(rides, 60000);
    await page.eval(`document.querySelector('#scene canvas, canvas#scene').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()`);
    await page.waitFor(`${screen('menu')} && ${hidden}`, 5000); await line('The browser lost'); await sleep(1300); await shot('lost');
    if (!(await page.eval(stands))) throw new Error('the picture does not stand behind the menu');
    await again(); await page.waitFor(`${rides} || (${screen('menu')} && ${ready})`, 60000);
  },
  'the sea’s own code gone: the card goes, the page says so, and a second press rides once it is back': async () => {
    await page.waitFor(ready, 60000); await page.click('[data-tile]', 'Surf'); await page.click(GO, 'Paddle out');
    await page.waitFor(`${screen('surf')} && ${hidden} && document.querySelector('.notice h2')?.textContent.startsWith('The sea')`, 30000); await shot('no-sea');
    host.gone = () => false; await page.click(GO, 'Paddle out'); await page.waitFor(rides, 60000);
    if (await page.eval(`document.querySelector('.notice') !== null`)) throw new Error('the notice stands over the ride');
  },
  'keys under the loading card do nothing': async () => {
    await page.waitFor(`${ready} && ${waves}`, 60000); await page.click('[data-tile]', 'Surf'); await page.waitFor(screen('surf'), 5000);
    // A break chosen just now has no sea yet, so the card stands for a while.
    await another(); const spot = await page.eval(chosen); await page.click(GO, 'Paddle out');
    await page.waitFor(`!${hidden}`, 3000);
    for (const key of ['ArrowDown', 'Escape', 'ArrowLeft', 'Enter', 'Escape']) { await page.press(key); await sleep(60); }
    if (await page.eval(hidden)) throw new Error('the card was gone before the keys were pressed');
    if (!(await page.eval(screen('surf')))) throw new Error('a key reached the page under the card');
    await page.waitFor(rides, 60000);
    const ridden = await page.eval('window.breaklinePhysical.host.config.spot'); if (ridden !== spot) throw new Error(`chosen ${spot}, ridden ${ridden}`);
    await page.press('Escape'); await page.waitFor(screen('pause'), 5000);
  },
  'another break chosen while the first sea is being made: the menu’s waves and its sounds still come': async () => {
    await page.waitFor('!!window.breaklinePhysical', 60000); await page.click('[data-tile]', 'Surf'); await page.waitFor(screen('surf'), 5000); await another();
    await page.waitFor(`${ready} && ${waves} && performance.getEntriesByType('resource').some(({ name }) => /\\/assets\\/audio\\/.*\\.(m4a|mp3|ogg|wav)/.test(name))`, 60000);
  },
  'Escape in the Wave Lab pauses it, and once more goes back to it': async () => {
    await page.click('[data-tile]', 'Wave Lab'); await page.waitFor(`${screen('wavelab')} && ${hidden}`, 60000);
    await page.press('Escape'); await page.waitFor(screen('pause'), 5000); await sleep(300);
    await page.press('Escape'); await page.waitFor(screen('wavelab'), 5000); await sleep(500);
    if (!(await page.eval(screen('wavelab')))) throw new Error('it paused again by itself');
  },
  'a download that stands still: after a minute the page says so, and Try again brings it': async () => {
    await line('Getting the sea ready, '); await page.waitFor(`document.querySelector('#game-line span')?.textContent.startsWith('The download stopped')`, 90000); await sleep(500); await shot('stalled');
    if (await page.eval(`document.getElementById('app').classList.contains('is-resting')`)) throw new Error('the film stands over what the page says');
    host = { ...calm }; await again(); await page.waitFor(`${screen('menu')} && ${ready}`, 60000);
  },
};
const ONLY_STILL = 'a still behind the menus (?behind=still): the game makes the ride ready, then draws nothing, and the film plays', TESTED = 'the test of the graphics behind a still: unseen, and then nothing is drawn', FIRST_VISIT = 'another break chosen during the test of the graphics: its ride comes at once, and the test comes back in the menu';
/** The game has drawn, and then for a second and a half nothing. */
const rests = async () => {
  for (let from = Date.now(), before = -1; ; await sleep(1500)) {
    const { drawn, still } = JSON.parse(await page.eval(`JSON.stringify({ drawn: window.drawn, still: ${stands} })`));
    if (!still) throw new Error('something else than the still is behind the menu');
    if (drawn > 0 && drawn === before) return;
    before = drawn;
    if (Date.now() - from > 90000) throw new Error(`the game goes on drawing: ${drawn}`);
  }
};
const stands = `document.querySelector('.is-scene-pending') !== null && getComputedStyle(document.getElementById('scene')).opacity === '0' && getComputedStyle(document.getElementById('${STILL}')).visibility === 'visible'`;
checks[ONLY_STILL] = async () => {
  // The page names no film yet: one of a second is made here, before the game is ready.
  if (!magazine) await page.waitFor(`document.getElementById('film')`, 5000);
  if (!magazine) await page.eval(`(async () => { const canvas = document.createElement('canvas'), ink = canvas.getContext('2d'), film = new MediaRecorder(canvas.captureStream(20)), parts = []; canvas.width = 320; canvas.height = 180;
    film.ondataavailable = ({ data }) => parts.push(data); film.start(); for (let i = 0; i < 20; i += 1) { ink.fillStyle = 'hsl(' + i * 9 + ' 60% 50%)'; ink.fillRect(0, 0, 320, 180); await new Promise((next) => setTimeout(next, 50)); }
    await new Promise((done) => { film.onstop = done; film.stop(); }); document.getElementById('film').dataset.src = URL.createObjectURL(new Blob(parts, { type: 'video/webm' })); })()`);
  await rests();
  const plays = FILM;
  await page.waitFor(plays, 10000); await sleep(1300); await shot('film');
  await page.click('[data-tile]', 'Surf'); await page.click(GO, 'Paddle out'); const from = Date.now();
  await page.waitFor(rides, 60000);
  if (Date.now() - from > 3000) throw new Error(`the ride took ${Date.now() - from} ms`);
  if (await page.eval(plays)) throw new Error('the film plays on behind the ride');
  await sleep(500);
  if (await page.eval(`getComputedStyle(document.getElementById('scene')).opacity`) !== '1') throw new Error('half a second later the ride is not wholly seen');
  await sleep(1300); await page.press('Escape'); await page.waitFor(screen('pause'), 5000); await page.click(QUIT, 'Quit'); await page.waitFor(`${screen('menu')} && ${plays}`, 5000);
  await sleep(1300); await rests();
};
const detected = `JSON.parse(localStorage.getItem('breakline.settings.v1') ?? '{}').detected?.preset`;
checks[TESTED] = async () => {
  await page.waitFor(`${ready} && ${stands}`, 60000);
  // Only the magazine's page names a film: it doesn't wait for the test.
  if (magazine) { await page.waitFor(FILM, 30000); if (await page.eval(`${detected} !== undefined`)) throw new Error('the film waited for the test'); }
  await page.waitFor(`${detected} !== undefined`, 90000);
  await rests();
};
checks[FIRST_VISIT] = async () => {
  await page.waitFor(ready, 60000);
  // The test has begun once the game draws for two seconds on end.
  for (let runs = 0, last = 0; runs < 4; await sleep(500)) { const now = await page.eval('window.drawn'); runs = now > last ? runs + 1 : 0; last = now; }
  await page.click('[data-tile]', 'Surf'); await page.waitFor(screen('surf'), 5000); await another(); await sleep(900); const spot = await page.eval(chosen);
  // The Canyon's sea takes an M1 six to seven seconds, its picture programs two.
  await sleep(15000);
  if (await page.eval(`${detected} !== undefined`)) throw new Error('the test did not wait for the ride');
  await page.click(GO, 'Paddle out'); const from = Date.now(); await page.waitFor(rides, 60000);
  if (Date.now() - from > 3000) throw new Error(`the ride took ${Date.now() - from} ms`);
  if (await page.eval('window.breaklinePhysical.host.config.spot') !== spot) throw new Error('the ride is at another break');
  await page.press('Escape'); await page.waitFor(screen('pause'), 5000); await page.click(QUIT, 'Quit');
  await page.waitFor(`${screen('menu')} && ${detected} !== undefined`, 90000);
};
const address = { 'the browser loses its graphics in a ride: back to the menu, which says so, and Try again brings the game': '?physical&canyonWaves=true&rider=new', 'an address that starts a ride (?physical)': '?physical&canyonWaves=true&rider=new', 'a room’s link (?room=)': '?room=KQW7ABCD', 'a dev tool on the bare stage (?inpage&lookStills)': '?inpage&lookStills', [ONLY_STILL]: '?behind=still', [TESTED]: '?behind=still' };

let letGo = () => {};
const before = {
  'the menus while': () => { letGo = heldBack(); },
  'a piece of the game gone': () => { host.gone = (path) => ENGINE.test(path); },
  'no line': () => { letGo = heldBack(); },
  'the menus’ own code gone': () => { host.gone = (path) => FIRST.test(path); },
  'a surfer’s file gone': () => { host.gone = (path) => path.endsWith('.glb'); },
  'the sea’s own code gone': () => { host.gone = (path) => /\/surfZoneWorker-/.test(path); },
  'a download that stands still': () => { host.hold = (path) => (path.endsWith('.glb') ? new Promise(() => {}) : undefined); },
};
const NO_WEBGL = `{ const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : real.call(this, kind, ...rest); }; }`;

/** Counts what is drawn by WebGL on the page; the graphics level given goes before what an earlier check left. */
const counted = (settings) => `{ window.drawn = 0; const gl = WebGL2RenderingContext.prototype; for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) { const own = gl[name]; gl[name] = function (...given) { window.drawn += 1; return own.apply(this, given); }; }
  if (location.protocol === 'http:') { localStorage.clear(); localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))}); } }`;
const scripts = { 'a browser without WebGL 2': NO_WEBGL, [ONLY_STILL]: counted({ graphics: { preset: 'medium' } }), [TESTED]: counted({}), [FIRST_VISIT]: counted({}) };

let failed = 0;
for (const [name, check] of Object.entries(checks)) {
  if (flags.only && !flags.only.split('|').some((words) => name.includes(words))) continue;
  errors = []; host = { ...calm };
  const breaks = Object.keys(before).find((words) => name.startsWith(words));
  if (breaks) before[breaks]();
  const from = Date.now();
  await page.send('Page.navigate', { url: 'about:blank' }); await sleep(200);
  await page.send('Network.setCacheDisabled', { cacheDisabled: breaks !== undefined });
  const first = scripts[name], script = first && (await page.send('Page.addScriptToEvaluateOnNewDocument', { source: first })).identifier;
  await page.eval('0');
  try {
    await page.send('Page.navigate', { url: `${origin}${address[name] ?? '?'}${address[name] ? '&' : ''}menuLook=${look}` }); await sleep(100);
    await check();
    if (errors.length && (!breaks || breaks.includes('while')) && first !== NO_WEBGL) throw new Error(`the console says: ${errors[0].slice(0, 300)}`);
    console.log(`held   ${name} (${((Date.now() - from) / 1000).toFixed(1)} s)`);
  } catch (error) { failed += 1; console.log(`FAILED ${name}: ${error.message.slice(0, 400)}`); }
  if (script) await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: script });
  await shot(name.replace(/[^a-z]+/gi, '-').toLowerCase());
}
await page.close(); close();
process.exit(failed ? 1 : 0);
