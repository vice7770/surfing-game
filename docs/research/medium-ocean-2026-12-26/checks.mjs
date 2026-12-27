// Is the light from the map right to be on by itself (dev only)? node docs/research/medium-ocean-2026-12-26/checks.mjs <build> --address=<file> [--what=rides,levels,cards] [--add=&mediumLight=on&lightThrift=all] [--port=9791]
// rides: Canyon on Medium and Big waves and the Wave Pool, with a surfer put on the wave, a fall, a dive: what the page complains about, and every program made after the ride has begun.
// levels: on a ride from Medium to High and back in the settings, by hand; the programs drawn must be those of before. cards: a card that can't draw the map, three ways.
import { readFileSync } from 'node:fs';
import { sleep } from '../../../scripts/browser/cdp.mjs';
import { complaints, go, inPage, openMenu, serve } from './page.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [DIR] = argv.filter((a) => !a.startsWith('--')), what = (flags.what ?? 'rides,levels,cards').split(',');
const server = await serve(DIR), address = readFileSync(flags.address, 'utf8').trim() + (flags.add ?? '&mediumLight=on&lightThrift=all'), port = Number(flags.port ?? 9791);
// What a page's texts say of the light: read from the map, handed on by the corners, the map's own program.
const kinds = (page) => page.eval("(async () => { const t = await window.__hold.drawn(1500), n = (f) => t.filter(f).length; return { drawn: t.length, map: n((x) => x.includes('vec2 moodMapRead(')), corners: n((x) => /^ *varying vec3 vMoodSun;/m.test(x) && x.includes('waterMoodGlint')), maker: n((x) => x.includes('moodSheet4 = ')) }; })()");
const ride = async (page, seconds) => { await inPage(page, `const from = performance.now(); while (performance.now() - from < ${1000 * seconds}) { const f = H.face(); if (f && D.mode.host?.snapshot.status.ride.phase !== 'standing') H.put(f); await new Promise((d) => setTimeout(d, 2500)); } return true;`); };
try {
  if (what.includes('rides')) for (const [spot, waves] of [['Canyon', 'Medium'], ['Canyon', 'Big'], ['Wave Pool', '']]) {
    const page = await openMenu(server, { preset: 'medium', address }, { port });
    await go(page, 'ride', { spot, waves }); await sleep(1500);
    await inPage(page, 'H.before = new Set(H.texts); return true;');
    await ride(page, 25); await page.keyDown('KeyS'); await sleep(1500); await page.keyUp('KeyS'); await sleep(1500);
    const late = await inPage(page, "return [...H.texts].filter((t) => !H.before.has(t)).map((t) => (t.match(/#define SHADER_NAME (.*)/)?.[1] ?? '?') + (t.includes('gl_Position') ? ' (corners)' : ''));");
    console.log(`${spot} ${waves}: made during the ride ${late.length} ${JSON.stringify(late.slice(0, 6))}; ${JSON.stringify(await kinds(page))}; complaints ${JSON.stringify(await complaints(page)).slice(0, 500)}`);
    await page.close();
  }
  if (what.includes('levels')) {
    const page = await openMenu(server, { preset: 'medium', address }, { port });
    await go(page, 'ride', { waves: 'Medium' });
    const texts = () => page.eval("(async () => (await window.__hold.drawn(2000)).filter((t) => t.includes('waterSunDirection')).sort())()");
    const screen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 60000);
    const level = async (name) => {
      await page.press('Escape', 60); await screen('pause'); await sleep(400); await page.click('.screen-pause button', 'Settings'); await page.click('.settings-tab', 'Graphics'); await sleep(300);
      await page.click('.segmented button', name); await sleep(1500); await page.click('.icon-back'); await sleep(500); await page.press('Escape', 60); await screen('ride'); await sleep(2500);
      console.log(`${name}: ${JSON.stringify(await kinds(page))}, picture ${await page.eval("(() => { const c = document.querySelector('#scene canvas'); return c.width + ' x ' + c.height; })()")}`);
    };
    await sleep(2500); const first = await texts(); console.log(`Medium, before: ${JSON.stringify(await kinds(page))}`);
    await level('High'); const high = await texts(); await level('Medium'); const again = await texts();
    console.log(`Medium's sea programs before and after High: ${first.length} and ${again.length}, new ${again.filter((t) => !first.includes(t)).length}, gone ${first.filter((t) => !again.includes(t)).length}; High's read the map in ${high.filter((t) => t.includes('moodMapRead(')).length}`);
    console.log(`complaints ${JSON.stringify(await complaints(page)).slice(0, 500)}`);
    await page.close();
  }
  if (what.includes('cards')) for (const [name, source] of [
    ['no half floats to draw to', "const get = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function (n) { return /EXT_color_buffer/.test(n) ? null : get.call(this, n); };"],
    ['four sheets at a time', "const ask = WebGL2RenderingContext.prototype.getParameter; WebGL2RenderingContext.prototype.getParameter = function (n) { const v = ask.call(this, n); return n === this.MAX_DRAW_BUFFERS || n === this.MAX_COLOR_ATTACHMENTS ? Math.min(4, v) : v; };"],
    ['says it can and then refuses', "const all = WebGL2RenderingContext.prototype.drawBuffers, check = WebGL2RenderingContext.prototype.checkFramebufferStatus; let five = false; WebGL2RenderingContext.prototype.drawBuffers = function (b) { five = b.length > 4; return all.call(this, b); }; WebGL2RenderingContext.prototype.checkFramebufferStatus = function (t) { return five ? this.FRAMEBUFFER_UNSUPPORTED : check.call(this, t); };"],
  ]) {
    const page = await openMenu(server, { preset: 'medium', address }, { port, before: source });
    await go(page, 'ride', { waves: 'Medium' }); await ride(page, 6);
    console.log(`a card with ${name}: ${JSON.stringify(await kinds(page))}; complaints ${JSON.stringify(await complaints(page)).slice(0, 500)}`);
    await page.close();
  }
} catch (error) { console.log('STOPPED', error.message); } finally { server.close(); }
process.exit(0);
