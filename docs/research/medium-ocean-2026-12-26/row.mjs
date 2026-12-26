// The way a player goes, on Medium with the light's switch (dev only): the row "Big-wave light" off and on by hand in the menu and on a ride, the Canyon, another beach and back; what is drawn each time.
//   node docs/research/medium-ocean-2026-12-26/row.mjs <build> <folder> --address=<file> [--add=&mediumLight=on] [--preset=medium] [--graphics={…}] [--port=9790]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { sleep } from '../../../scripts/browser/cdp.mjs';
import { complaints, go, inPage, openMenu, serve } from './page.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [DIR, FOLDER] = argv.filter((a) => !a.startsWith('--'));
mkdirSync(resolve(FOLDER), { recursive: true });
const server = await serve(DIR);
const page = await openMenu(server, { preset: flags.preset ?? 'medium', graphics: JSON.parse(flags.graphics ?? '{}'), address: readFileSync(flags.address, 'utf8').trim() + (flags.add ?? '&mediumLight=on') }, { port: Number(flags.port ?? 9790) });
const told = [];
/** What the drawn programs are now: how many carry the light, and one number for all their texts. */
const say = async (where, picture) => {
  await sleep(2500);
  const texts = await inPage(page, 'return H.drawn();');
  const water = texts.filter((text) => /waterSunDirection/.test(text)).sort(), row = { where, screen: await page.eval("document.querySelector('#app').dataset.screen"), light: texts.filter((text) => /moodSun/.test(text)).length, water: createHash('sha256').update(water.join('\n')).digest('hex').slice(0, 10), waterTexts: water.length };
  told.push(row); console.log(JSON.stringify(row));
  if (picture) { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(join(resolve(FOLDER), `${picture}.jpg`), Buffer.from(data, 'base64')); }
};
const ROW = `[...document.querySelectorAll('.setting-row')].find((r) => r.textContent.includes('Big-wave light'))`;
const openGraphics = async () => { await page.click('.settings-tab', 'Graphics'); await sleep(300); };
const turn = async () => { await page.eval(`${ROW}.querySelector('button, input').scrollIntoView({ block: 'center' })`); await page.eval(`${ROW}.querySelector('button, input').click(); true`, true); await sleep(500); return page.eval(`${ROW}?.querySelector('[aria-pressed]')?.getAttribute('aria-pressed') ?? 'no word'`); };
const back = async () => { await page.click('.icon-back'); await sleep(500); };
const screen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 60000);
const pause = async () => { await page.press('Escape', 60); await screen('pause'); await sleep(400); };
const quit = async () => { await pause(); await page.click('.screen-pause button', 'Quit'); await screen('menu'); await page.waitFor("!document.querySelector('.is-scene-pending')", 180000); };
try {
  await say('menu', 'menu');
  await page.click('.tile', 'Settings'); await openGraphics();
  console.log('the row is there:', await page.eval(`Boolean(${ROW})`)); await say('settings, before', 'settings');
  if (await page.eval(`Boolean(${ROW})`)) {
    console.log('turned, now', await turn()); await say('menu, row off'); console.log('turned, now', await turn()); await say('menu, row on again');
  }
  await back(); await screen('menu');
  await go(page, 'ride'); await say('Canyon ride');
  if (told.some((t) => t.where === 'menu, row off')) {
    await pause(); await page.click('.screen-pause button', 'Settings'); await openGraphics();
    console.log('turned, now', await turn()); await back(); await page.press('Escape', 60); await screen('ride'); await say('Canyon ride, row off', 'ride-off');
    await pause(); await page.click('.screen-pause button', 'Settings'); await openGraphics();
    console.log('turned, now', await turn()); await back(); await page.press('Escape', 60); await screen('ride'); await say('Canyon ride, row on again', 'ride-on');
  }
  await quit(); await say('menu after the ride');
  await go(page, 'ride', { spot: 'Reef' }); await say('Reef ride', 'reef');
  await quit(); await say('menu after the Reef', 'menu-after');
  await go(page, 'walk'); await say('Canyon walk', 'walk');
} catch (error) { console.log('STOPPED', error.message); } finally { console.log('said', JSON.stringify(await complaints(page).catch(() => ['page gone'])).slice(0, 900)); await page.close(); server.close(); writeFileSync(join(resolve(FOLDER), 'row.json'), `${JSON.stringify(told, null, 1)}\n`); }
process.exit(0);
