// How long a player waits for the first picture, for the main menu and for the ride, with an empty cache and a given line.
//   node scripts/browser/boot-times.mjs <dist> <Mbit/s> <latency ms> <out.json> [--shots=<folder>] [--place=pool|canyon] [--ride] [--stay=<s>] [--look=magazine]
// The server packs text as a real host does (gzip). Bytes are what goes over the line; what a worker fetches by itself isn't counted.
// The page itself notes each mark in the first picture that shows it, on its own clock: menuSeen, the whole main menu with nothing over
// it; pictureSeen, the still behind it too, if it has one; menuUsable, its Surf button can be pressed; gameReady, the buttons that
// need the game wake (before there was a line for it: at once); wavesBehindMenu, the sea has taken the still's place.
// `--place`: the break this player chose last (without it, nobody has been here before). An older build, which takes the waves behind the
// menu by chance, is given the same place there: the two need very different files and seas, so never set one beside the other.
// `--ride` also presses Surf, the place's card and Paddle out, and times the ride from that press, `--stay` seconds after the menu could
// be used, or as soon as the button wakes (without it: once the waves stand behind the menu).
// `--look=magazine`: the menus are walked in that look, which the build must have; there the still is the first one in the film's frame.
// Without it the menus are today's: cdp.mjs adds `menuLook=today` to an address that names no look.
// Dev only; the dist needs the files of public/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { launch, sleep } from './cdp.mjs';
import { serveDist } from './dist-server.mjs';

const HEADLESS = ['--headless=new', '--force-device-scale-factor=2', '--hide-scrollbars'];

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const PLACES = { pool: { card: 'Wave Pool', chance: 0.2 }, canyon: { card: 'Canyon', chance: 0.8 } }, place = PLACES[flags.place], magazine = flags.look === 'magazine';
const [DIR, MBIT, LATENCY, OUT] = argv.filter((a) => !a.startsWith('--'));
const root = resolve(DIR), server = await serveDist(root), ORIGIN = server.origin;

/** Runs in the page before its own scripts: looks at every picture the page is about to draw. */
function watch() {
  const marks = window.bootMarks = {}, note = (name, seen) => { if (seen && !marks[name]) marks[name] = performance.now(); };
  const look = () => {
    const app = document.getElementById('app'), menu = document.querySelector('.screen-menu'), still = document.querySelector('#still, #frame img'), surf = menu?.querySelector('[data-nav-default]');
    const clear = document.getElementById('loading')?.classList.contains('is-hidden');
    note('menuSeen', clear && performance.getEntriesByName('first-paint').length && menu?.getClientRects().length);
    note('pictureSeen', marks.menuSeen && (!still || still.complete));
    note('menuUsable', marks.menuSeen && surf && !surf.disabled);
    note('gameReady', marks.menuUsable && !document.getElementById('game-line'));
    note('wavesBehindMenu', marks.menuUsable && menu && !app.classList.contains('is-scene-pending'));
    if (marks.wavesBehindMenu) marks.place ??= window.breaklinePhysical?.config?.spot;
    if (marks.ride === 0) note('ride', app.dataset.screen === 'ride' && clear);
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
  addEventListener('click', (event) => { if (event.target.closest?.('.button-primary, .bl-foot .bl-word')) marks.press = performance.now(); }, true);
}

const page = await launch({ url: `${ORIGIN}build.json`, width: 1440, height: 810, port: 9481, args: ['--mute-audio', ...HEADLESS] });
const files = new Map(); let t0 = 0;
try {
  await page.send('Network.enable');
  await page.send('Network.emulateNetworkConditions', { offline: false, latency: Number(LATENCY), downloadThroughput: Number(MBIT) * 125000, uploadThroughput: Number(MBIT) * 31250 });
  page.on('Network.requestWillBeSent', (e) => { t0 ||= e.timestamp; files.set(e.requestId, { url: e.request.url.replace(ORIGIN, '/'), at: e.timestamp - t0 }); });
  page.on('Network.loadingFinished', (e) => { const f = files.get(e.requestId); if (f) { f.done = e.timestamp - t0; f.bytes = e.encodedDataLength; } });
  const shot = async (name) => { if (!flags.shots) return; mkdirSync(flags.shots, { recursive: true }); const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); writeFileSync(join(flags.shots, `${name}.jpg`), Buffer.from(data, 'base64')); };
  const over = (until = Infinity) => { const l = [...files.values()].filter((f) => f.done <= until && f.url.startsWith('/')); return { files: l.length, MB: +(l.reduce((s, f) => s + f.bytes, 0) / 1e6).toFixed(2) }; };
  const clock = () => page.eval('performance.now()'), marks = {};
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${watch})()` });
  /** A mark the page notes by itself, and what had come over the line by then. */
  const mark = async (name, ms = 60000) => { const at = (await page.waitFor(`window.bootMarks?.${name}`, ms)) / 1000; marks[name] = { s: +at.toFixed(2), ...over(at) }; };
  if (place) {
    const kept = JSON.stringify({ spot: flags.place, conditions: { swell: 'practice', tide: 'mid', wind: 'calm', time: 'midday' } });
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `Math.random = () => ${place.chance}; localStorage.setItem('breakline.surf.v1', ${JSON.stringify(kept)});` });
  }
  await page.send('Page.navigate', { url: magazine ? `${ORIGIN}?menuLook=magazine` : ORIGIN });
  await sleep(300);
  await page.waitFor(`performance.getEntriesByName('first-contentful-paint').length > 0`, 15000);
  const first = (await page.eval(`performance.getEntriesByName('first-contentful-paint')[0].startTime`)) / 1000;
  marks.firstPaint = { s: +first.toFixed(2), ...over(first) };
  await shot('0-first');
  await mark('menuSeen'); await mark('pictureSeen'); await shot('1-menu-seen');
  await mark('menuUsable'); await shot('2-menu-usable');
  // A film plays in the magazine's frame, and no waves of the game ever come behind it: there the start is over when the buttons wake.
  if (!flags.stay) { await mark('gameReady'); if (!magazine) await mark('wavesBehindMenu'); await sleep(1500); await shot('3-menu'); }
  if (flags.ride) {
    if (flags.stay) await sleep(Math.max(0, marks.menuUsable.s * 1000 + Number(flags.stay) * 1000 - await clock()));
    await page.click('[data-tile]', 'Surf'); await page.waitFor(`document.querySelector('#app')?.dataset.screen === 'surf'`, 60000); await sleep(900); await shot('4-surf');
    const spot = (place ?? PLACES.canyon).card;
    if (!magazine) await page.click('.spot-card', spot);
    else if (!(await page.eval(`document.querySelector('.bl-title').textContent`)).includes(spot)) await page.click('.bl-small', 'Next:');
    await sleep(300);
    await page.eval('window.bootMarks.ride = 0');
    // As a player's: a button that still waits is not pressed.
    await page.click(magazine ? '.bl-foot .bl-word' : '.button-primary', 'Paddle out');
    const from = await page.waitFor('window.bootMarks.press', 15000), before = over(from / 1000), until = await page.waitFor('window.bootMarks.ride', 90000), now = over(until / 1000);
    marks.rideAfterClick = { s: +((until - from) / 1000).toFixed(2), spot, pressedAt: +(from / 1000).toFixed(2), files: now.files - before.files, MB: +(now.MB - before.MB).toFixed(2) }; await sleep(1500); await shot('5-ride');
  }
  const waves = await page.eval('window.bootMarks.wavesBehindMenu ?? 0');
  if (waves) marks.wavesBehindMenu ??= { s: +(waves / 1000).toFixed(2), ...over(waves / 1000) };
  const behind = PLACES[await page.eval('window.bootMarks.place ?? null')]?.card ?? 'nothing yet';
  const list = [...files.values()].filter((f) => f.bytes && f.url.startsWith('/')).sort((a, b) => b.bytes - a.bytes);
  writeFileSync(OUT, JSON.stringify({ dir: root, line: `${MBIT} Mbit/s, ${LATENCY} ms`, behindTheMenu: behind, marks, files: list }, null, 1));
  console.log(`${MBIT} Mbit/s, ${LATENCY} ms, ${behind} behind the menu:`, Object.entries(marks).map(([k, m]) => `${k} ${m.s} s (${m.files} files, ${m.MB} MB)`).join(' | '));
} finally { await page.close?.(); server.close(); setTimeout(() => process.exit(0), 500); }
