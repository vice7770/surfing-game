// What the new menus (menuLook=magazine) do with a player's habits, where only a real browser can say it. Dev only.
//   node scripts/browser/menu-habits-check.mjs <dist> [--only=<words of a check, several with | between>] [--port=9487]
// The browser here lets a page sound only after a key or a press, as a player's does. A picture is not looked at: that is magazine-check.mjs.
import { launch, sleep } from './cdp.mjs';
import { serveDist } from './dist-server.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
let hold;
const { origin, close } = await serveDist(argv.find((a) => !a.startsWith('--')), { hold: (path) => hold?.(path) });
const page = await launch({ url: `${origin}build.json`, width: 1440, height: 810, port: Number(flags.port ?? 9487), args: ['--mute-audio', '--headless=new', '--hide-scrollbars', '--autoplay-policy=document-user-activation-required'] });
const errors = []; page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(e.exception?.description ?? e.text));
await page.send('Network.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol === 'http:' && !sessionStorage.begun) { sessionStorage.begun = 1; localStorage.clear(); localStorage.setItem('breakline.settings.v1', '{"graphics":{"preset":"low"}}'); }
  window.pad = undefined; const pads = navigator.getGamepads.bind(navigator); navigator.getGamepads = () => (window.pad ? [window.pad] : pads());` });

const load = async () => { await page.eval('sessionStorage.clear()'); await page.send('Page.navigate', { url: `${origin}?menuLook=magazine` }); await page.waitFor(`document.querySelector('.bl-home')`, 10000); await sleep(300); };
const open = async () => { await load(); await page.waitFor(`document.getElementById('app').dataset.screen && !document.getElementById('game-line')`, 90000); await sleep(200); };
/** The page stands and its script has not come; what this gives back lets it come. */
const early = async () => {
  let go; const held = new Promise((done) => { go = done; }); hold = (path) => (/\/index-[^/]*\.js$/.test(path) ? held : undefined);
  await page.send('Network.setCacheDisabled', { cacheDisabled: true }); await load();
  return async () => { hold = undefined; go(); await page.waitFor(`document.getElementById('app').dataset.screen`, 30000); await sleep(700); await page.send('Network.setCacheDisabled', { cacheDisabled: false }); };
};
const PART = (selector, words) => `[...document.querySelectorAll(${JSON.stringify(selector)})].find((e) => e.getClientRects().length && e.textContent.includes(${JSON.stringify(words)}))`;
/** A press of the mouse itself: a click made by a script does not count as the player's. */
const mouse = async (selector, words = '') => {
  const [x, y] = await page.eval(`(() => { const r = ${PART(selector, words)}.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await page.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
};
const pad = async (button, down = 70) => { await page.eval(`window.pad = { connected: true, mapping: 'standard', id: 'a pad', index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, n) => ({ pressed: n === ${button}, value: 0 })) }, 0`); await sleep(down); await page.eval(`for (const b of window.pad.buttons) b.pressed = false; 0`); await sleep(70); };
const A = 0, B = 1, SOUND = '[data-sound-toggle]', FILM = `[...document.querySelectorAll('#frame video')].some((film) => film.classList.contains('is-on') && !film.paused)`, RESTS = `document.getElementById('app').classList.contains('is-resting')`;
const sound = () => page.eval(`(() => { const b = ${PART(SOUND, '')}; return b.textContent.trim() + ', ' + b.getAttribute('aria-pressed'); })()`), screen = () => page.eval(`document.getElementById('app').dataset.screen`);
const same = (what, is, should) => { if (is !== should) throw new Error(`${what}: ${JSON.stringify(is)}, not ${JSON.stringify(should)}`); };
const tab = async (name) => { await page.click('[data-tile]', 'Settings'); await sleep(400); await page.click('.bl-tabs .bl-choice', name); await sleep(200); };

const checks = {
  'a key’s change that is left': async () => {
    await open(); await tab('Controls'); const keys = () => page.eval(`JSON.stringify(JSON.parse(localStorage.getItem('breakline.settings.v1')).controls ?? null)`), before = await keys();
    await page.click('.bl-key'); await page.click('.bl-small', 'Back'); await sleep(300); await page.press('KeyM'); await sleep(200); same('the keys', await keys(), before);
    await tab('Controls'); await page.click('.bl-key'); await sleep(150); await pad(B, 700); same('B', `${await screen()}, ${await page.eval(`!!document.querySelector('.is-capturing')`)}`, 'settings, false');
  },
  'the sound’s word': async () => {
    await open(); same('at first', await sound(), 'Sound off, false');
    await page.eval(`(() => { const b = ${PART(SOUND, '')}; window.seen = []; const from = performance.now(), look = () => { const words = b.textContent.trim(); if (window.seen.at(-1) !== words) window.seen.push(words); if (performance.now() - from < 1200) requestAnimationFrame(look); }; look(); return 0; })()`);
    await mouse(SOUND); await sleep(1400); same('picture by picture', (await page.eval('window.seen')).join(', '), 'Sound off, Sound on');
    await page.click('[data-tile]', 'Surf'); await sleep(500); same('on the next page', await sound(), 'Sound on, true'); await page.click(SOUND, 'Sound'); await sleep(200); same('turned off there', await sound(), 'Sound off, false');
  },
  'the sound turned on with a pad alone': async () => {
    await open(); await page.eval(`${PART(SOUND, '')}.focus()`); await pad(A); await sleep(400); same('before any key', await sound(), 'Sound: press a key, false'); await page.press('ArrowLeft'); await sleep(500); same('after one', await sound(), 'Sound on, true');
  },
  'what is pressed before the script has come': async () => {
    const go = await early(); await mouse('[data-tile]', 'Settings'); await mouse(SOUND);
    same('asleep', await page.eval(`[...document.querySelectorAll('.bl-home :disabled')].map((b) => b.textContent.trim()).join(', ')`), 'Wave Lab, Fullscreen, Connect Steam Controller'); await go();
    same('the page', await screen(), 'settings'); await page.click('.bl-small', 'Back'); await sleep(400); same('the sound', await sound(), 'Sound on, true');
    await page.waitFor(`!document.querySelector('.bl-home :disabled')`, 90000);
  },
  'less motion while a film runs': async () => {
    await open(); await page.waitFor(FILM, 60000); await tab('Accessibility'); await page.click('.bl-switch'); await sleep(400); same('it runs', await page.eval(FILM), false); await page.click('.bl-switch'); await sleep(900); same('it runs again', await page.eval(FILM), true);
  },
  'a film that stands still': async () => { await open(); await page.waitFor(FILM, 60000); await page.eval(`document.querySelector('#frame video.is-on').pause()`); await sleep(22500); same('the page is gone', await page.eval(RESTS), false); },
  'the wheel wakes the page, and a pad goes on': async () => {
    await open(); await page.waitFor(FILM, 60000); await page.waitFor(RESTS, 30000); await page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 400, deltaX: 0, deltaY: 120 }); await sleep(900); same('it is gone', await page.eval(RESTS), false); await pad(A); await sleep(600); same('after A', await screen(), 'surf');
  },
  'another window chose another break meanwhile': async () => {
    const go = await early(); await page.eval(`localStorage.setItem('breakline.surf.v1', JSON.stringify({ spot: 'canyon', conditions: { swell: 'big', tide: 'mid', wind: 'calm', time: 'sunset' } }))`); await go();
    same('film, words, paper', await page.eval(`[document.getElementById('frame').dataset.shows, document.querySelector('[data-caption]').textContent.split('.')[0], document.getElementById('app').dataset.blLight].join(', ')`), 'canyon-sunset, Canyon, sunset');
  },
};

let failed = 0;
for (const [name, check] of Object.entries(checks)) {
  if (flags.only && !flags.only.split('|').some((words) => name.includes(words))) continue;
  errors.length = 0; const from = Date.now();
  try { await check(); if (errors.length) throw new Error(errors.join(' | ')); console.log(`held   ${name} (${((Date.now() - from) / 1000).toFixed(1)} s)`); }
  catch (error) { failed += 1; hold = undefined; console.log(`FAILED ${name}: ${error.message}`); }
}
await page.close(); await close(); process.exit(failed ? 1 : 0);
