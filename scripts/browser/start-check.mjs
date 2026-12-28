// Walks every way into the game in a browser without a window, and says which held. Dev only; the dist needs the files of public/.
//   node scripts/browser/start-check.mjs <dist> [--only=<words of a check>] [--shots=<folder>] [--port=9482]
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
const page = await launch({ url: `${origin}build.json`, width: 1440, height: 810, port: Number(flags.port ?? 9482), args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
let errors = [];
page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(e.exception?.description ?? e.text));
page.on('Runtime.consoleAPICalled', ({ type, args }) => { if (type === 'error') errors.push(args.map((a) => a.value ?? a.description).join(' ')); });
await page.send('Network.enable');

const hidden = `document.getElementById('loading').classList.contains('is-hidden')`, screen = (id) => `document.getElementById('app').dataset.screen === '${id}'`;
const shot = async (name) => { if (!flags.shots) return; mkdirSync(flags.shots, { recursive: true }); const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); writeFileSync(join(flags.shots, `${name}.jpg`), Buffer.from(data, 'base64')); };
const waves = `!document.querySelector('.is-scene-pending')`, rides = `${screen('ride')} && ${hidden} && window.breaklinePhysical?.host?.snapshot.status.ride`;

const line = async (words) => { await page.waitFor(`document.querySelector('#game-line span')?.textContent.startsWith(${JSON.stringify(words)})`, 30000); };
const again = async () => { await page.click('#game-line button'); };
const ready = `!document.getElementById('game-line')`;
const button = (words) => `[...document.querySelectorAll('#ui button')].find((b) => b.textContent.includes(${JSON.stringify(words)}))`;
/** Holds the game's own code back until let go, and its surfer for a second and a half after it. */
const heldBack = () => { let go; const held = new Promise((done) => { go = done; }); host.hold = (path) => (ENGINE.test(path) ? held : path.endsWith('.glb') ? sleep(1500) : undefined); return go; };

const checks = {
  'the menu, then a ride at the Wave Pool, then back to the menu': async () => {
    await page.waitFor(`${screen('menu')} && ${waves}`, 60000);
    await page.click('.tile', 'Surf'); await page.click('.spot-card', 'Wave Pool'); await page.click('.button-primary', 'Paddle out');
    await page.waitFor(rides, 60000); await page.press('Escape'); await page.waitFor(screen('pause'), 5000);
    await page.click('.pause-item', 'Quit'); await page.waitFor(`${screen('menu')} && ${waves}`, 60000);
  },
  'the menu, then the beach walk': async () => {
    await page.click('.tile', 'Surf'); await page.click('.spot-card', 'Canyon'); await page.click('.button-secondary', 'Walk');
    await page.waitFor(`${screen('beach')} && ${hidden}`, 90000);
  },
  'a lesson': async () => {
    await page.click('.tile', 'Surf School'); await page.click('.lesson-row'); await page.waitFor(`${screen('lesson')} && ${hidden}`, 60000);
  },
  'the Wave Lab': async () => {
    await page.click('.tile', 'Wave Lab'); await page.waitFor(`${screen('wavelab')} && ${hidden}`, 60000);
  },
  'the menus while the game is on its way: what needs it sleeps, wakes where it stands, and is pressed once': async () => {
    await line('Getting the game ready');
    const asleep = await page.eval(`[...document.querySelectorAll('.tile')].filter((tile) => tile.disabled).map((tile) => tile.dataset.tile).join()`);
    if (asleep !== 'waveLab') throw new Error(`asleep on the main menu: ${asleep}`);
    if (await page.eval(`document.activeElement.dataset.tile`) !== 'surf') throw new Error('the focus is not on Surf');
    await page.press('Enter');
    await page.waitFor(`${screen('surf')} && ${button('Paddle out')}.disabled`, 2000);
    if (!(await page.eval(`document.activeElement.className`)).includes('spot-card')) throw new Error('the focus is not on the break chosen');
    // By the keyboard to another surfer, before the game is there: it is told.
    await page.click('.surfer-card button', 'Man');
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
    if (await page.eval(`document.querySelectorAll('.tile:not(:disabled)').length`) !== 5) throw new Error('the menus do not work');
    host = { ...calm }; await again(); await page.waitFor(`${screen('menu')} && ${ready}`, 60000);
  },
  'the menus’ own code gone: the page says so itself': async () => {
    await line('No connection.'); host.gone = () => false; await again(); await page.waitFor(`${screen('menu')} && ${ready}`, 60000);
  },
  'a surfer’s file gone: the simple surfer rides': async () => { await page.waitFor(ready, 60000); },
  'a browser without WebGL 2': async () => { await line('The game needs WebGL 2'); await shot('no-webgl'); },
  'an address that starts a ride (?physical)': async () => { await page.waitFor(rides, 60000); },
  'a room’s link (?room=)': async () => {
    await page.waitFor(`${screen('multiplayer')} && document.querySelector('.text-field-code').value === 'KQW7ABCD'`, 10000);
    if (await page.eval(`document.querySelector('.screen-menu')?.getClientRects().length ?? 0`)) throw new Error('the main menu stands there too');
  },
  'a dev tool on the bare stage (?inpage&lookStills)': async () => {
    await page.waitFor(`${screen('stage')} && ${hidden} && !!window.breaklineStills && !!window.breaklinePhysical`, 60000);
  },
};
const address = { 'an address that starts a ride (?physical)': '?physical&canyonWaves=true&rider=new', 'a room’s link (?room=)': '?room=KQW7ABCD', 'a dev tool on the bare stage (?inpage&lookStills)': '?inpage&lookStills' };

let letGo = () => {};
const before = {
  'the menus while': () => { letGo = heldBack(); },
  'a piece of the game gone': () => { host.gone = (path) => ENGINE.test(path); },
  'no line': () => { letGo = heldBack(); },
  'the menus’ own code gone': () => { host.gone = (path) => FIRST.test(path); },
  'a surfer’s file gone': () => { host.gone = (path) => path.endsWith('.glb'); },
};
const NO_WEBGL = `{ const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : real.call(this, kind, ...rest); }; }`;

let failed = 0;
for (const [name, check] of Object.entries(checks)) {
  if (flags.only && !name.includes(flags.only)) continue;
  errors = []; host = { ...calm };
  const breaks = Object.keys(before).find((words) => name.startsWith(words));
  if (breaks) before[breaks]();
  const from = Date.now();
  await page.send('Page.navigate', { url: 'about:blank' }); await sleep(200);
  await page.send('Network.setCacheDisabled', { cacheDisabled: breaks !== undefined });
  const blind = name.includes('WebGL') ? (await page.send('Page.addScriptToEvaluateOnNewDocument', { source: NO_WEBGL })).identifier : undefined;
  await page.eval('0');
  try {
    await page.send('Page.navigate', { url: origin + (address[name] ?? '') }); await sleep(100);
    await check();
    if (errors.length && (!breaks || breaks.includes('while')) && !blind) throw new Error(`the console says: ${errors[0].slice(0, 300)}`);
    console.log(`held   ${name} (${((Date.now() - from) / 1000).toFixed(1)} s)`);
  } catch (error) { failed += 1; console.log(`FAILED ${name}: ${error.message.slice(0, 400)}`); }
  if (blind) await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: blind });
  await shot(name.replace(/[^a-z]+/gi, '-').toLowerCase());
}
await page.close(); close();
process.exit(failed ? 1 : 0);
