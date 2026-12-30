// What a drawn piece adds to one picture, read on held moments of a real ride (dev only):
//   WAVE=7232 node held-price.mjs <arms.json> <arm> <out.json> --switch=<global function of the bench build that turns the piece on (true) and off (false)> [--moments=6] [--waves=Medium] [--width=full|own]
// A surfer is put standing on waves (stand.mjs). A second after they stand the game's loop is held: no step of the sea, no new picture. Then the page draws the same picture again and again, in blocks in the order
// on, off, off, on, and waits for the card after each one (readPixels), so the time is the page's work and the card's together with nothing else in it. Once from the game's own camera, once from a camera 3 m away. Then the ride goes on to the next stand.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { HEADLESS, WAVE, holdRides, settingsOf, takeTurn } from './lib.mjs';
import { STAND } from './stand.mjs';
import { IN_PAGE, busy, serveWeaker } from './weaker.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [ARMS, NAME, OUT] = argv.filter((a) => !a.startsWith('--')), arm = JSON.parse(readFileSync(ARMS, 'utf8')).find((a) => a.name === NAME), moments = Number(flags.moments ?? 6);
const HELD = String.raw`(() => {
  const D = window.breaklineDiagnostics, R = D.renderer, gl = R.getContext(), px = new Uint8Array(4), turn = window.__SWITCH__, wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const raf = window.requestAnimationFrame; let held = false, parked;
  window.requestAnimationFrame = (f) => { if (held) { parked = f; return 0; } return raf(f); };
  const mid = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)], mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  /** One picture: [the page's work, until the card is through], ms. */
  const picture = (camera) => { const t = performance.now(); D.render(0, camera); const work = performance.now() - t; R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [work, performance.now() - t]; };
  const compare = async (camera, groups, count) => {
    for (const on of [true, false]) { turn(on); for (let k = 0; k < 6; k += 1) picture(camera); }
    const d = [], on = [];
    for (let g = 0; g < groups; g += 1) {
      const block = [true, false, false, true].map((state) => { turn(state); picture(camera); picture(camera); const v = []; for (let k = 0; k < count; k += 1) v.push(picture(camera)); return [mean(v.map((p) => p[0])), mean(v.map((p) => p[1]))]; });
      d.push([0, 1].map((i) => (block[0][i] + block[3][i] - block[1][i] - block[2][i]) / 2)); on.push((block[1][1] + block[2][1]) / 2); await wait(0);
    }
    const e = (v) => Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)) / (v.length - 1)), whole = d.map((v) => v[1]), work = d.map((v) => v[0]);
    return { without: +mid(on).toFixed(2), adds: +mid(whole).toFixed(3), error: +e(whole).toFixed(3), work: +mid(work).toFixed(3) };
  };
  window.__held = async (full) => {
    held = true; for (let k = 0; k < 40 && !parked; k += 1) await wait(25); await wait(400);
    if (D.mode.host.snapshot.status.ride?.phase !== 'standing') return null; // fell in the last moment: the next stand
    const S = D.mode.host.snapshot.status, ratio = R.getPixelRatio(), cam = D.mode.camera.camera, f = D.mode.follow, p = f.position, a = [Math.sin(f.heading), Math.cos(f.heading)];
    if (full) R.setPixelRatio(1);
    const near = cam.clone(), x = p.x + 2.6 * a[1] + 0.8 * a[0], z = p.z - 2.6 * a[0] + 0.8 * a[1]; near.position.set(x, Math.max(p.y + 1.4, D.mode.host.heightAt(x, z) + 0.3), z); near.lookAt(p.x, p.y + 0.6, p.z); near.updateMatrixWorld();
    const out = { sea: +S.seaTime.toFixed(2), phase: S.ride?.phase, ratio, buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight], away: +Math.hypot(cam.position.x - p.x, cam.position.y - p.y, cam.position.z - p.z).toFixed(1) };
    out.game = await compare(undefined, 12, 6); out.near = await compare(near, 8, 6);
    if (window.__shoot) { window.__near = near; }
    turn(true); R.setPixelRatio(ratio); return out;
  };
  window.__show = (nearly, state) => { turn(state); for (let k = 0; k < 4; k += 1) picture(nearly ? window.__near : undefined); };
  window.__goOn = () => { held = false; const f = parked; parked = undefined; if (f) raf(f); };
})();`;
const server = await serveWeaker(resolve(arm.dir)), give = takeTurn('held price'); let rides = { release: give };
const page = await launch({ url: `${server.origin}build.json`, width: 1440, height: 810, port: 9476, args: ['--mute-audio', ...HEADLESS] }), found = [];
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: IN_PAGE });
  await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(arm.saved ?? settingsOf(arm)))}); location.href = ${JSON.stringify(`${server.origin}?diagnostics&${arm.address.replace(/^\?/, '')}`)}; true`).catch(() => {});
  await sleep(1200); await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 120000);
  await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(400); await page.click('.spot-card', 'Canyon'); await sleep(200); await page.click('.segmented button', flags.waves ?? 'Medium'); await sleep(200);
  await page.click('.button-primary', 'Paddle out'); await onScreen('ride'); await page.waitFor(`!document.querySelector('.is-scene-pending')`, 120000); await sleep(6000);
  await page.eval(`${STAND} window.__weak.standing = true`); await page.eval(HELD.replace('__SWITCH__', flags.switch)); rides = holdRides(12, give);
  // Both states before the first count: every program is made.
  for (const on of [false, true, false, true]) { await page.eval(`window.${flags.switch}(${on})`); await sleep(1200); }
  let tries = 0;
  for (let n = 0; n < moments; n += 1) {
    const until = Date.now() + 40000; let since = 0;
    while (Date.now() < until) { const phase = await page.eval('window.breaklineDiagnostics.mode.host.snapshot.status.ride?.phase'); if (phase !== 'standing') since = 0; else if (!since) since = Date.now(); else if (Date.now() - since > 700) break; await sleep(60); }
    if (flags.shots && n === 0) await page.eval('window.__shoot = true');
    const row = await page.eval(`window.__held(${(flags.width ?? 'full') === 'full'})`); if (!row) { await page.eval('window.__goOn()'); await sleep(600); if ((tries += 1) < 60) n -= 1; continue; }
    row.busy = busy(); found.push(row);
    console.log(`sea second ${row.sea}, ${row.phase}, drawn ${row.buffer.join(' x ')} (in the ride at ${Math.round(100 * row.ratio)} %): the game's camera, ${row.away} m: ${row.game.without} ms without, ${row.game.adds} ± ${row.game.error} more with (the page's work ${row.game.work}); 3 m away: ${row.near.without} without, ${row.near.adds} ± ${row.near.error} more (${row.near.work}) ${row.busy}`);
    if (flags.shots && n === 0) for (const [name, nearly, state] of [['game-on', false, true], ['game-off', false, false], ['near-on', true, true], ['near-off', true, false]]) { await page.eval(`window.__show(${nearly}, ${state})`); await sleep(300); const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); writeFileSync(`${flags.shots}-${name}.jpg`, Buffer.from(data, 'base64')); }
    await page.eval('window.__goOn()'); await sleep(2500);
  }
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, spread = (v) => Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)) / Math.max(1, v.length - 1)), all = (where, key) => found.map((r) => r[where][key]);
  writeFileSync(OUT, `${JSON.stringify({ arm: NAME, wave: WAVE, address: arm.address, preset: arm.preset, switch: flags.switch, found, broken: await page.eval('window.__broken') })}\n`);
  console.log(`${arm.preset}, sea ${WAVE}, ${found.length} held moments: the game's camera ${mean(all('game', 'without')).toFixed(1)} ms a picture, ${mean(all('game', 'adds')).toFixed(2)} ± ${spread(all('game', 'adds')).toFixed(2)} more (the page's work ${mean(all('game', 'work')).toFixed(2)}); 3 m away ${mean(all('near', 'without')).toFixed(1)}, ${mean(all('near', 'adds')).toFixed(2)} ± ${spread(all('near', 'adds')).toFixed(2)} more (${mean(all('near', 'work')).toFixed(2)})`);
} catch (error) { console.log('STOPPED', error.message); } finally { await page.close(); server.close(); rides.release(); }
process.exit(0);
