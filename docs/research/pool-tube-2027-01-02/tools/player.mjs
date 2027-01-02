// node player.mjs <built game> <answer.json> [--tries=1,2,4] [--hold=1] [--react=0.3] [--stance=ShiftLeft|Space|none] [--add='&without=newtube'] [--port=9553]: a person at the keyboard in the real page, from "Paddle out" on, who does one simple thing.
// Each try: Space held from so many seconds after the surfer lies there; Enter `react` s after the game's sign; then crouched (Shift held; `--stance=Space` low, `none` upright), the key along the wave (A) for `hold` s, and nothing more. After the ride R, and the next try.
// Real key events through the game's own Controls: what a bench that hands a stick straight to the surfer cannot tell.
import { writeFileSync } from 'node:fs';
import { launch, sleep } from '../../../../scripts/browser/cdp.mjs';
import { serveDist } from '../../../../scripts/browser/dist-server.mjs';

const argv = process.argv.slice(2), [dist, answer] = argv.filter((a) => !a.startsWith('--'));
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const at = a.indexOf('='); return [a.slice(2, at), a.slice(at + 1)]; }));
const tries = (flags.tries ?? '1,2,4').split(',').map(Number), hold = Number(flags.hold ?? 1), react = Number(flags.react ?? 0.3), stance = flags.stance ?? 'ShiftLeft';
const settings = { graphics: { preset: 'medium', frameLimit: 30 }, detected: { preset: 'medium', water: 'accurate', lowPerformance: false, adapter: 'x' }, gameplay: {}, seen: { rideHints: true, lowPerformanceNotice: true } };

const PLAYER = `(() => {
  const all = window.__player = { log: [], done: false }, tries = ${JSON.stringify(tries)}, down = new Set(), two = (v) => +v.toFixed(2);
  const key = (code, on) => { if (on === down.has(code)) return; if (on) down.add(code); else down.delete(code); document.body.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code, bubbles: true, cancelable: true })); };
  const tap = (code) => { key(code, true); setTimeout(() => key(code, false), 90); };
  let now = null, next = 0, rest = 0;
  const end = (why) => { now.why = why; all.log.push(now); now = null; for (const code of [...down]) key(code, false); next += 1; if (next === tries.length) { all.done = true; return; } tap('KeyR'); rest = performance.now() + 500; };
  setInterval(() => {
    const snapshot = window.breaklinePhysical?.host?.snapshot, ride = snapshot?.status.ride; if (!ride || all.done || performance.now() < rest) return;
    const wave = ride.wave, x = snapshot.rider[0], z = snapshot.rider[2];
    if (!now) { if (ride.phase !== 'prone') return; now = { paddlesFrom: tries[next], sea: two(snapshot.status.seaTime), x, z, crestsGoneBy: [] }; }
    const since = snapshot.status.seaTime - now.sea;
    if (ride.phase === 'prone') {
      if (wave?.valid) { if (now.ahead > 0 && wave.aheadOfCrest <= 0) now.crestsGoneBy.push(two(since)); now.ahead = wave.aheadOfCrest; }
      key('Space', since >= now.paddlesFrom && now.enter === undefined);
      if (ride.cue) now.sign ??= two(since);
      if (now.sign !== undefined && now.enter === undefined && since - now.sign >= ${react}) { now.enter = two(since); tap('Enter'); }
      if (since - (now.enter ?? Infinity) > 4) end('did not get up'); else if (since > 42) end('no wave in 42 s');
    } else if (ride.phase === 'standing') {
      const nose = Math.round(-snapshot.rider[24] * 180 / Math.PI); now.stood ??= { at: two(since), along: two(x - now.x), shoreward: two(z - now.z), nose }; now.rode = two(since - now.stood.at); if (now.rode < 3) now.widest = Math.max(now.widest ?? -180, nose);
      ${stance === 'Space' ? '' : "key('Space', false); "}${stance === 'none' ? '' : `key('${stance}', now.rode > 0.05 || ${stance !== 'Space'}); `}key('KeyA', now.rode < ${hold});
      if (now.rode > 25) end('still up');
    } else if (since - (now.fell ??= since) > 1.2) end(now.stood ? 'fell' : 'off the board, never stood');
  }, 16);
  return true;
})()`;

const server = await serveDist(dist), page = await launch({ url: `${server.origin}build.json`, width: 1280, height: 720, port: Number(flags.port ?? 9553), args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
const screen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === '${name}'`, 180000);
const press = (text) => page.eval(`(() => { [...document.querySelectorAll('#ui button')].find((b) => b.textContent.includes('${text}')).click(); return true; })()`);
let code = 0;
try {
  await page.eval(`localStorage.clear(); localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))}); location.href = '${server.origin}?diagnostics&menuLook=magazine${flags.add ?? ''}'; true`).catch(() => {});
  await sleep(800); await screen('menu'); await page.waitFor(`!document.getElementById('game-line')`, 180000);
  await page.eval(`document.querySelector('[data-tile="surf"]').click(); true`); await screen('surf'); await sleep(500);
  for (let k = 0; k < 3 && await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== 'pool'; k += 1) { await press('Next:'); await sleep(300); }
  // The menu rests after a while without a touch, and a script's click on a hidden button is lost.
  for (const x of [400, 420, 440]) { await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y: 300 }); await sleep(60); }
  await press('Paddle out'); await screen('ride');
  await page.waitFor(`document.getElementById('loading').classList.contains('is-hidden') && window.breaklinePhysical?.host?.snapshot.status.ride`, 180000);
  await page.eval(PLAYER); await page.waitFor('window.__player.done', 600000);
  const log = await page.eval('window.__player.log'); writeFileSync(answer, JSON.stringify(log));
  for (const r of log) console.log(`paddles from ${r.paddlesFrom} s: ${r.crestsGoneBy.length} crests went by, sign ${r.sign ?? '-'} s, ${r.stood ? `up at ${r.stood.at} s, rode ${r.rode} s; the nose ${r.stood.nose} degrees along the wave on standing up, at most ${r.widest} in the first 3 s` : 'never stood'}: ${r.why}`);
} catch (error) { console.log('stopped:', error.message); code = 1; } finally { await page.close?.(); server.close(); }
process.exit(code);
