// HAND=<page-hand.ts, bundled> node ride.mjs <dist> <out prefix> <small|medium|big> <add or ''> --hands=surf-r2,surf-l2 --rides=6 [--shots=1,3,6] [--most=420] [--time=midday] [--preset=medium] [--size=1440x810]: the bench's surfer rides the pool in the real page (page-hand.ts: paddles in, stands up at the
// game's own sign, steers by the wave), with pictures of the page as the player sees it and from beside, so many seconds after the feet are on the board. Writes <out prefix>.json with every ride.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
// LIB: the speed tools' lib.mjs, in docs/research/m1-30fps-2026-12-25 on claude/m1-30fps.
const { launch, sleep } = await import(new URL('../../../../scripts/browser/cdp.mjs', import.meta.url).href), { HEADLESS, settingsOf, serve } = await import(new URL(process.env.LIB ?? '../../m1-30fps-2026-12-25/lib.mjs', import.meta.url).href);
const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [DIST, OUT, SWELL, ADD] = argv.filter((a) => !a.startsWith('--')), [width, height] = (flags.size ?? '1440x810').split('x').map(Number), preset = flags.preset ?? 'medium';
const HANDS = (flags.hands ?? 'surf-r2').split(','), RIDES = Number(flags.rides ?? 4), SHOTS = (flags.shots ?? '').split(',').filter(Boolean).map(Number), MOST = Number(flags.most ?? 420);
const HOOK = `(() => {
  let a = 7232; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const own = window.requestAnimationFrame.bind(window); let kept = []; window.__hold = false; window.__when = null; window.__errors = [];
  const red = console.error.bind(console); console.error = (...said) => { window.__errors.push(said.map(String).join(' ').slice(0, 400)); red(...said); }; window.addEventListener('error', (event) => window.__errors.push(event.message));
  window.requestAnimationFrame = (f) => own((t) => { if (!window.__hold && window.__when?.()) { window.__when = null; window.__hold = true; } if (window.__hold) { kept.push(f); return; } f(t); });
  window.__go = () => { window.__hold = false; const k = kept; kept = []; for (const f of k) window.requestAnimationFrame(f); return true; };
})();`;
const server = await serve(resolve(DIST)), page = await launch({ url: `${server.origin}build.json`, width, height, port: Number(flags.port ?? 9552), args: ['--mute-audio', ...HEADLESS] });
const screen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 180000), press = (what) => page.eval(`(() => { const b = ${what}; b.click(); return true; })()`);
const words = (text) => `[...document.querySelectorAll('#ui button')].find((b) => b.textContent.includes(${JSON.stringify(text)}))`;
const shot = async (file) => { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); writeFileSync(file, Buffer.from(data, 'base64')); };
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: HOOK });
  const saved = settingsOf({ preset, graphics: { frameLimit: 30 } });
  await page.eval(`localStorage.clear(); localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(saved))}); location.href = ${JSON.stringify(`${server.origin}?diagnostics${ADD}`)}; true`).catch(() => {});
  await sleep(800); await screen('menu'); await page.waitFor(`!document.getElementById('game-line')`, 180000);
  await press(`document.querySelector('[data-tile="surf"]')`); await screen('surf'); await sleep(500);
  const spot = flags.spot ?? 'pool'; for (let k = 0; k < 3 && await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== spot; k++) { await press(words('Next:')); await sleep(300); }
  for (const k of [...(spot === 'pool' ? ['waves:training'] : []), `swell:${SWELL}`, `time:${flags.time ?? 'midday'}`]) { await press(`document.querySelector('[data-focus-key="${k}"]')`); await sleep(500); }
  await shot(`${OUT}-menu.jpg`);
  for (const x of [400, 420, 440]) { await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y: 300 }); await sleep(60); }
  await press(words('Paddle out')); await screen('ride');
  await page.waitFor(`document.getElementById('loading').classList.contains('is-hidden') && window.breaklinePhysical?.host?.snapshot.status.ride`, 180000);
  console.log('the sea:', JSON.stringify(await page.eval(`(() => { const h = window.breaklinePhysical.host, k = h.config, s = h.snapshot; return { spot: k.spot, poolRun: k.poolRun, hs: k.significantHeight, compute: s.status.compute, sea: s.status.seaTime, nose: +(s.rider[24] * 180 / Math.PI).toFixed(1), at: [s.rider[0], s.rider[2]].map((v) => +v.toFixed(1)) }; })()`)));
  await page.eval(readFileSync(process.env.HAND, 'utf8') + '; true'); await page.eval(`window.__hand.begin(${JSON.stringify(HANDS)}, ${spot === 'pool' ? 1 : -1}); true`);
  const began = Date.now(), from = await page.eval('window.breaklinePhysical.host.snapshot.status.seaTime'); let taken = 0;
  for (const since of SHOTS) {
    await page.eval(`(() => { const n = window.__hand.now; window.__when = () => { const N = window.__hand.now, s = window.breaklinePhysical.host.snapshot.status; return s.seaTime > ${from} + ${MOST} || window.__hand.rides.length >= ${RIDES} || (N?.stand !== undefined && !N.over && s.seaTime - N.stand >= ${since}); }; return true; })()`);
    await page.waitFor('window.__hold', 900000); const st = await page.eval(`(() => { const N = window.__hand.now, s = window.breaklinePhysical.host.snapshot, r = s.status.ride; return { n: window.__hand.rides.length + 1, hand: N?.hand, since: N?.stand === undefined ? null : +(s.status.seaTime - N.stand).toFixed(2), phase: r.phase, speed: +r.speed.toFixed(1), x: s.rider[0], z: s.rider[2] }; })()`);
    if (st.phase === 'standing') {
      const name = `${OUT}-${String(since).replace('.', '_')}`;
      await page.eval(`new Promise((done) => { window.breaklineDiagnostics.render(0); setTimeout(() => done(true), 60); })`); await sleep(150); await shot(`${name}-player.jpg`);
      await page.eval(`new Promise((done) => { const d = window.breaklineDiagnostics, cam = d.mode.camera.camera.clone(); cam.position.set(${st.x + 12}, 3.2, ${st.z + 11}); cam.fov = 45; cam.updateProjectionMatrix(); cam.lookAt(${st.x - 3}, 0.9, ${st.z}); cam.updateMatrixWorld(); d.render(0, cam); setTimeout(() => done(true), 60); })`); await sleep(150); await shot(`${name}-beach.jpg`); taken++;
    }
    console.log(`picture at ${since} s:`, JSON.stringify(st)); await page.eval('window.__go()');
  }
  await page.waitFor(`window.__hand.rides.length >= ${RIDES} || window.breaklinePhysical.host.snapshot.status.seaTime > ${from} + ${MOST}`, 1500000);
  const rides = await page.eval('window.__hand.rides'), sea = await page.eval('window.breaklinePhysical.host.snapshot.status.seaTime') - from;
  writeFileSync(`${OUT}.json`, JSON.stringify({ swell: SWELL, add: ADD, hands: HANDS, rides }));
  for (const [i, r] of rides.entries()) { const last = r.rows.at(-1) ?? [], end = r.fell !== undefined ? 'fell' : r.lost !== undefined ? 'left behind' : r.stand === undefined ? 'never stood' : 'still up', span = (at) => { const near = r.rows.find((q) => q[0] >= at); return near ? `${near[5]} m/s over ground, face ${near[3]} m, crest ${near[4]} m/s, white ${near[6]} m, nose ${near[7]}°` : '-'; }; console.log(`ride ${i + 1} ${r.hand}: waited ${r.pop === undefined ? '-' : (r.pop - r.begun).toFixed(1)} s, missed ${r.missed ?? 0}, stood ${r.stand === undefined ? '-' : ((r.fell ?? r.lost ?? r.over) - r.stand).toFixed(1)} s, ${end}; at 2 s ${span(2)}; at 6 s ${span(6)}`); }
  console.log(`${rides.length} rides in ${sea.toFixed(0)} s of sea, ${((Date.now() - began) / 1000).toFixed(0)} s on the clock, ${taken} moments taken`);
  console.log('errors', JSON.stringify(await page.eval('window.__errors ?? []')));
} catch (error) { console.log('STOPPED', error.message); console.log('errors', JSON.stringify(await page.eval('window.__errors ?? []').catch(() => []))); } finally { await page.close(); server.close(); }
process.exit(0);
