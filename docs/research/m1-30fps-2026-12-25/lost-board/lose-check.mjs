// WAVE=7232 node lose-check.mjs <dist> <out prefix> [seconds]: the game in a browser without a window whose sea loses the board's spin every ten seconds (README.md). Counts pictures whose surfer, board or camera is no number, the rides, and whether the sea goes on.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, sleep } from '../../../../scripts/browser/cdp.mjs';
import { CHANCE, HEADLESS, serve, settingsOf } from '../lib.mjs';
import { STAND } from '../stand.mjs';
const [DIST, OUT, SECONDS = '75'] = process.argv.slice(2);
const HOOK = `(() => { const L = window.__lose = { pictures: 0, bad: 0, camera: 0, first: null, errors: [], seas: [], resets: [], phases: {} }, raf = window.requestAnimationFrame.bind(window), red = console.error.bind(console);
  const heard = (...said) => { if (L.errors.length < 20) L.errors.push(said.map(String).join(' ').slice(0, 500)); };
  console.error = (...said) => { heard(...said); red(...said); }; window.addEventListener('error', (event) => heard(event.message, event.filename, event.lineno));
  window.requestAnimationFrame = (callback) => raf((time) => { callback(time);
    const D = window.breaklineDiagnostics, mode = window.breaklinePhysical, s = mode?.host?.snapshot; if (!L.on || !s?.status) return; L.pictures += 1;
    const camera = [mode.camera, ...Object.values(mode.camera ?? {})].find((v) => v?.isPerspectiveCamera), sound = (list) => { for (const v of list ?? []) if (!Number.isFinite(v)) return false; return true; };
    const phase0 = s.status.ride?.phase; let drawn = true; for (const [name, list] of [['drawnRider', mode.drawnRider], ['drawnBoard', mode.drawnBoard], ['rider', s.rider], ['board', s.board]]) for (let i = 0; i < (list?.length ?? 0); i += 1) if (!Number.isFinite(list[i])) { const key = name + ':' + i, when = s.status.seaTime < 220 ? 'before' : 'after'; ((L.nan ??= {})[key] ??= { before: 0, after: 0 })[when] += 1; if (!L.usual?.has(key)) { if (s.status.seaTime < 220) (L.usual ??= new Set()).add(key); else drawn = false; } }
    const seen = camera ? sound(camera.matrixWorld.elements) : true;
    if (!drawn) L.bad += 1; if (!seen) L.camera += 1; if ((!drawn || !seen) && L.first === null) L.first = s.status.seaTime;
    const phase = s.status.ride?.phase; L.phases[phase] = (L.phases[phase] ?? 0) + 1; const resets = s.status.ride?.resets; if (L.resets.at(-1)?.[1] !== resets) L.resets.push([+s.status.seaTime.toFixed(2), resets, phase]);
    L.seas.push(+s.status.seaTime.toFixed(2)); L.had = Boolean(camera); if (L.standing) window.__stand.stand(s.status);
  }); })();`;
const server = await serve(resolve(DIST)), page = await launch({ url: `${server.origin}build.json`, width: 1280, height: 720, port: 9479, args: ['--mute-audio', ...HEADLESS] });
const screen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000), press = (what) => page.eval(`(() => { const b = ${what}; b.click(); return true; })()`), words = (text) => `[...document.querySelectorAll('#ui button')].find((b) => b.textContent.includes(${JSON.stringify(text)}))`;
const shoot = async (name) => { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(`${OUT}-${name}.jpg`, Buffer.from(data, 'base64')); };
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `${CHANCE}\n${HOOK}` });
  await page.eval(`localStorage.clear(); localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settingsOf({ preset: 'medium', graphics: { frameLimit: 30 } })))}); location.href = ${JSON.stringify(`${server.origin}?diagnostics`)}; true`).catch(() => {});
  await sleep(800); await screen('menu'); await page.waitFor(`!document.getElementById('game-line')`, 120000);
  await press(`document.querySelector('[data-tile="surf"]')`); await screen('surf'); await sleep(500);
  if (await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== 'canyon') { await press(words('Next:')); await sleep(300); }
  await press(`document.querySelector('[data-focus-key="swell:big"]')`); await sleep(500);
  for (const x of [400, 420, 440]) { await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y: 300 }); await sleep(60); }
  await press(words('Paddle out')); await screen('ride');
  await page.waitFor(`document.getElementById('loading').classList.contains('is-hidden') && window.breaklinePhysical?.host?.snapshot.status.ride`, 120000);
  await page.eval(`window.__lose.on = true`); await sleep(14000); await page.eval(`${STAND} window.__lose.standing = true`); await sleep((Number(SECONDS) - 14) * 1000);
  await shoot('end'); const L = await page.eval('(() => { const L = window.__lose; L.on = false; delete L.usual; return L; })()'), words2 = await page.eval(`document.body.innerText.slice(0, 400)`);
  const seas = L.seas, still = seas.length - seas.findIndex((v) => v === seas.at(-1));
  console.log(JSON.stringify({ pictures: L.pictures, camera: L.had, withoutNumber: L.bad, cameraLost: L.camera, first: L.first, sea: [seas[0], seas.at(-1)], standsStillFor: still, phases: L.phases, resets: L.resets.length, errors: L.errors.length }));
  console.log('fields without a number, pictures before the first loss and after it:', JSON.stringify(L.nan ?? {}));
  console.log(L.resets.slice(0, 40).map((r) => r.join('/')).join('  ')); for (const e of L.errors.slice(0, 4)) console.log('SAID IN RED', e.slice(0, 260)); if (/sea stopped/i.test(words2)) console.log('THE PAGE SAYS: The sea stopped.');
} catch (error) { console.log('STOPPED', error.message); process.exitCode = 1; } finally { await page.close(); server.close?.(); }
process.exit();
