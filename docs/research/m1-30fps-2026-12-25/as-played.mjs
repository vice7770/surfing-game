// A ride as a player comes into it (dev only): the page's own switches, the new menus, nothing warmed up, and every second by itself from the first picture after "Paddle out".
//   WAVE=7232 node docs/research/m1-30fps-2026-12-25/as-played.mjs <dist> <low|medium|high> <out.json> [--waves=big] [--limit=30] [--seconds=100] [--stand=45] [--window=1440x810] [--add='&pictureGuard=off'] [--shots=<prefix>] [--port=9478]
// `--stand=45`: from the 45th second on a surfer is put standing on a wave, again a second after each fall (stand.mjs). Before that the surfer lies in the line-up, as after the menu.
// A picture counts when the page has really drawn it: the renderer's count of drawings moved and the page did not leave the picture out (`pictureHold.ts`).
// Real FPS of a second = pictures drawn in it times the sea's speed (at most 1). It is slow under 85 % of the limit. `seconds.mjs` reads the file it writes.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { CHANCE, HEADLESS, WAVE, holdRides, serve, settingsOf, takeTurn } from './lib.mjs';
import { STAND } from './stand.mjs';

/** Who else works on the machine: everything over a quarter of a core that is not this browser. */
const busy = () => execFileSync('ps', ['-Ao', '%cpu=,command='], { encoding: 'utf8' }).split('\n').filter((l) => parseFloat(l) > 25 && !/Google Chrome|^ *[\d.]+ ps /.test(l)).map((l) => `${parseFloat(l).toFixed(0)} % ${l.trim().replace(/^[\d.]+ +/, '').split(' ').slice(0, 3).map((w) => w.replace(/.*\//, '')).join(' ')}`).join(', ') || 'nobody';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [DIST, PRESET, OUT] = argv.filter((a) => !a.startsWith('--')), [width, height] = (flags.window ?? '1440x810').split('x').map(Number), total = Number(flags.seconds ?? 100), limit = Number(flags.limit ?? (PRESET === 'medium' ? 30 : 60)), port = Number(flags.port ?? 9478);
const HOOK = `(() => { const L = window.__played = { rows: [], begun: 0 }, raf = window.requestAnimationFrame.bind(window);
  const stand = () => { const s = window.breaklineDiagnostics?.mode?.host?.snapshot?.status; if (L.standing && s) window.__stand.stand(s); return s; };
  window.requestAnimationFrame = (callback) => raf((time) => {
    const info = window.breaklineDiagnostics?.renderer?.info?.render, frame = info?.frame, left = window.breaklinePictureHold?.leftOut ?? 0, from = performance.now(); callback(time);
    if (!info || !L.begun) return; const s = stand(), out = window.breaklinePictureHold?.leftOut ?? 0; if (!s) return;
    if (out > left || info.frame === frame) { L.left = (L.left ?? 0) + (out > left ? 1 : 0); return; }
    const R = window.breaklineDiagnostics.renderer;
    L.rows.push([Math.round(time), 0, +(performance.now() - from).toFixed(1), Math.round(info.triangles / 1000), info.calls, +s.seaTime.toFixed(3), +(s.pipelineMs?.total ?? 0).toFixed(1), +(s.pipelineMs?.deviceMap ?? 0).toFixed(1), Math.round(100 * R.domElement.width / (L.full ??= R.domElement.width)), s.ride?.phase === 'standing' ? 1 : 0]);
  }); })();`;
const give = takeTurn('as played'), server = await serve(resolve(DIST)); let rides = { release: give };
const page = await launch({ url: `${server.origin}build.json`, width, height, port, args: ['--mute-audio', ...HEADLESS] });
const screen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000), press = (what) => page.eval(`(() => { const b = ${what}; b.click(); return true; })()`);
const words = (text) => `[...document.querySelectorAll('#ui button')].find((b) => b.textContent.includes(${JSON.stringify(text)}))`;
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `${CHANCE}\n${HOOK}` });
  const saved = settingsOf({ preset: PRESET, graphics: { frameLimit: limit } });
  await page.eval(`localStorage.clear(); localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(saved))}); location.href = ${JSON.stringify(`${server.origin}?diagnostics${flags.add ?? ''}`)}; true`).catch(() => {});
  await sleep(800); await screen('menu'); await page.waitFor(`!document.getElementById('game-line')`, 120000);
  await press(`document.querySelector('[data-tile="surf"]')`); await screen('surf'); await sleep(500);
  if (await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== 'canyon') { await press(words('Next:')); await sleep(300); }
  await press(`document.querySelector('[data-focus-key="swell:${flags.waves ?? 'big'}"]')`); await sleep(500);
  rides = holdRides(Math.ceil(total / 60) + 1, give); await sleep(1500);
  await press(words('Paddle out')); await screen('ride');
  await page.waitFor(`document.getElementById('loading').classList.contains('is-hidden') && window.breaklinePhysical?.host?.snapshot.status.ride`, 120000);
  await page.eval('window.__played.begun = performance.now(); true'); const start = Date.now(); let standing = false, shot = 0; const loads = [];
  const { config } = await page.eval(`(() => { const c = window.breaklinePhysical.host.config; return { config: { spot: c.spot, seed: c.seed, foamEngine: c.foamEngine } }; })()`);
  while (Date.now() - start < total * 1000) {
    if (!standing && flags.stand && Date.now() - start > 1000 * Number(flags.stand)) { await page.eval(`${STAND} window.__played.standing = true`); standing = true; }
    if (flags.shots && [3, 12, 25, 40, 60, 80][shot] * 1000 < Date.now() - start) { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(`${flags.shots}-${shot}.jpg`, Buffer.from(data, 'base64')); shot += 1; }
    if (loads.length < (Date.now() - start) / 15000) loads.push(busy());
    await sleep(250);
  }
  const played = await page.eval('(() => { const L = window.__played; L.begun = 0; return { rows: L.rows, left: L.left ?? 0, full: L.full }; })()'); rides.release();
  writeFileSync(OUT, `${JSON.stringify({ arm: PRESET, wave: WAVE, waves: flags.waves ?? 'big', limit, add: flags.add ?? '', window: [width, height], stand: flags.stand, config, full: played.full, leftOut: played.left, loads, rows: played.rows })}\n`);
  const { rows } = played, span = (rows.at(-1)[0] - rows[0][0]) / 1000;
  console.log(`${PRESET}, ${JSON.stringify(config)}, ${span.toFixed(0)} s, ${(rows.length / span).toFixed(1)} pictures a second, ${played.left} left out, the full picture ${played.full} wide; beside it: ${loads.join(' / ').slice(0, 200)}`);
} catch (error) { console.log('STOPPED', error.message); process.exitCode = 1; } finally { await page.close(); server.close?.(); rides.release(); }
process.exit();
