// Walks every way into the game in a browser without a window, and says which held. Dev only; the dist needs the files of public/.
//   node scripts/browser/start-check.mjs <dist> [--only=<words of a check>] [--shots=<folder>] [--port=9482]
// Each check opens the page anew. A line of the browser's console that says error counts as a failure too.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { launch, sleep } from './cdp.mjs';
import { serveDist } from './dist-server.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
let gone = () => false;
const { origin, close } = await serveDist(argv.find((a) => !a.startsWith('--')), { gone: (path) => gone(path) });
const page = await launch({ url: `${origin}build.json`, width: 1440, height: 810, port: Number(flags.port ?? 9482), args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
let errors = [];
page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(e.exception?.description ?? e.text));
page.on('Runtime.consoleAPICalled', ({ type, args }) => { if (type === 'error') errors.push(args.map((a) => a.value ?? a.description).join(' ')); });
await page.send('Network.enable');

const hidden = `document.getElementById('loading').classList.contains('is-hidden')`, screen = (id) => `document.getElementById('app').dataset.screen === '${id}'`;
const shot = async (name) => { if (!flags.shots) return; mkdirSync(flags.shots, { recursive: true }); const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); writeFileSync(join(flags.shots, `${name}.jpg`), Buffer.from(data, 'base64')); };
const waves = `!document.querySelector('.is-scene-pending')`, rides = `${screen('ride')} && ${hidden} && window.breaklinePhysical?.host?.snapshot.status.ride`;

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

let failed = 0;
for (const [name, check] of Object.entries(checks)) {
  if (flags.only && !name.includes(flags.only)) continue;
  errors = []; gone = () => false;
  const from = Date.now();
  await page.send('Page.navigate', { url: 'about:blank' }); await sleep(200);
  try {
    await page.send('Page.navigate', { url: origin + (address[name] ?? '') }); await sleep(100);
    await check();
    if (errors.length) throw new Error(`the console says: ${errors[0].slice(0, 300)}`);
    console.log(`held   ${name} (${((Date.now() - from) / 1000).toFixed(1)} s)`);
  } catch (error) { failed += 1; console.log(`FAILED ${name}: ${error.message.slice(0, 400)}`); }
  await shot(name.replace(/[^a-z]+/gi, '-').toLowerCase());
}
await page.close(); close();
process.exit(failed ? 1 : 0);
