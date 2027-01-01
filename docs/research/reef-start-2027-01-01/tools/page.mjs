// What a player meets at a start: the built game in a browser without a window, through the menus, with real keys. Dev only.
//   SIZE=Medium WAIT=180 RIDES=3 WORD=without=reef node docs/research/reef-start-2027-01-01/tools/page.mjs <address of the built game> <folder for pictures>
// First nobody touches anything for WAIT seconds: where the surfer is, twice a second, and whether they are still on the board. Then R, and RIDES waves of a set: Space while the wave comes, Enter at the game's cue,
// Shift and the left arrow for 1.4 s (HAND=none: nothing), all let go. Pictures: waiting, at the biggest wave that passed, at every change of what the surfer does, 1 s and 3 s after the stand.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, sleep } from '../../../../scripts/browser/cdp.mjs';

const [origin, out] = process.argv.slice(2), E = process.env, SIZE = E.SIZE ?? 'Medium', WAIT = Number(E.WAIT ?? 180), RIDES = Number(E.RIDES ?? 3), LEAST = SIZE === 'Big' ? 1.3 : SIZE === 'Medium' ? 0.8 : 0.4, began = Date.now(); mkdirSync(out, { recursive: true });
const say = (line) => console.log(`${((Date.now() - began) / 1000).toFixed(1).padStart(6)} s  ${line}`), errors = [];
const page = await launch({ url: `${origin}?${E.WORD ?? 'without=reef'}&graphics=${E.LEVEL ?? 'high'}&menuLook=magazine`, width: 1440, height: 810, port: Number(E.PORT ?? 9491), args: ['--mute-audio', '--headless=new', '--hide-scrollbars', '--use-angle=metal'] });
const end = async (code) => { await page.close(); process.exit(code); }; setTimeout(() => { say('time is up'); void end(3); }, Number(E.LIMIT ?? 900) * 1000);
page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(String(e.exception?.description ?? e.text).slice(0, 200))); page.on('Runtime.consoleAPICalled', ({ type, args }) => { if (type === 'error') errors.push(args.map((a) => a.value ?? a.description).join(' ').slice(0, 200)); });
const shot = async (name) => { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); writeFileSync(join(out, `${SIZE}-${name}.jpg`), Buffer.from(data, 'base64')); };
const CODES = { Space: [' ', 32], Enter: ['Enter', 13], ShiftLeft: ['Shift', 16], ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39], KeyR: ['r', 82] }, held = new Set();
const key = async (code, down) => { if (down === held.has(code)) return; if (down) held.add(code); else held.delete(code); const [name, n] = CODES[code]; await page.send('Input.dispatchKeyEvent', { type: down ? 'rawKeyDown' : 'keyUp', code, key: name, windowsVirtualKeyCode: n, nativeVirtualKeyCode: n }); };
const tap = async (code) => { await key(code, true); await sleep(90); await key(code, false); }, loose = async () => { for (const code of [...held]) await key(code, false); };
try {
  await page.click('[data-tile]', 'Surf'); await page.waitFor(`document.querySelector('.bl-title')?.dataset.spot`, 20000); await sleep(500);
  if (await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== 'canyon') { await page.click('.bl-small', 'Next:'); await sleep(900); }
  await page.click('.bl-size', SIZE); await sleep(300); await page.click('button', E.HOUR ?? 'Midday'); await sleep(300); await page.click('.bl-foot .bl-word', 'Paddle out');
  await page.waitFor(`document.getElementById('app').dataset.screen === 'ride' && document.getElementById('loading').classList.contains('is-hidden') && window.breaklinePhysical?.host?.snapshot.status.ride`, 120000);
  // The state, as the sea goes: [sea time, x, y, z, what the surfer does, speed, m in front of the crest, the crest's speed, the wave's height, the cue, the balance, why they fell].
  await page.eval(`(() => { const rows = window.__rows = []; let seen = -1; window.__state = () => { const s = breaklinePhysical.host.snapshot, b = s.board, r = s.status.ride, w = r.wave; return [s.status.seaTime, b[0], b[1], b[2], r.phase, r.speed, w.valid ? w.aheadOfCrest : null, w.valid ? w.crestSpeed : null, w.valid ? w.faceHeight : null, r.cue, r.balance ?? null, r.separation ?? null]; };
    const look = () => { requestAnimationFrame(look); const s = window.__state(); if (s[0] !== seen) { seen = s[0]; rows.push(s); } }; look(); })()`);
  const state = () => page.eval('window.__state()'), config = await page.eval(`(() => { const c = breaklinePhysical.host.config; return { start: c.canyonStart ?? null, height: c.significantHeight, sets: c.seaSets ?? null, line: c.canyonLine ?? null, snap: [c.snapMove ?? null, c.snapLine ?? null] }; })()`);
  const first = await state(); say(`${SIZE}: ${JSON.stringify(config)}; the surfer lies at x ${first[1].toFixed(1)}, z ${first[3].toFixed(1)}, ${first[4]}`); await shot('wait-0');
  let was = first[4], most = 0, next = 30; const t0 = Date.now(), from = first[0];
  while (Date.now() - t0 < WAIT * 1000) {
    const s = await state(), at = (s[0] - from).toFixed(1);
    if (s[4] !== was) { say(`waiting ${at} s: ${was} -> ${s[4]} at x ${s[1].toFixed(1)}, z ${s[3].toFixed(1)}, ${s[11] ?? ''}`); was = s[4]; await shot(`wait-${at}s-${s[4]}`); }
    if (s[6] !== null && Math.abs(s[6]) < 1.2 && s[8] > most + 0.1) { most = s[8]; await shot('wait-biggest'); say(`waiting ${at} s: the biggest wave so far is under the surfer, ${s[8].toFixed(2)} m, at x ${s[1].toFixed(1)}, z ${s[3].toFixed(1)}, height ${s[2].toFixed(1)}`); }
    if (Date.now() - t0 > next * 1000) { say(`waiting ${at} s: ${s[4]}, ${(s[1] - first[1]).toFixed(1)} m along x and ${(s[3] - first[3]).toFixed(1)} m toward the beach from the start`); next += 30; }
    await sleep(60);
  }
  await shot('wait-end'); const rows = await page.eval('window.__rows.splice(0)'); writeFileSync(join(out, `${SIZE}-wait.json`), JSON.stringify(rows));
  const off = rows.filter((r) => r[4] !== 'prone').length / rows.length, far = Math.max(...rows.map((r) => Math.hypot(r[1] - first[1], r[3] - first[3]))); say(`waited ${(rows.at(-1)[0] - rows[0][0]).toFixed(0)} s of the sea in ${WAIT} s; not lying on the board ${(100 * off).toFixed(0)} % of it; at most ${far.toFixed(1)} m from the start; at the end x ${(rows.at(-1)[1] - first[1]).toFixed(1)}, z ${(rows.at(-1)[3] - first[3]).toFixed(1)}`);
  await tap('KeyR'); await sleep(1500); const back = await state(); say(`after R: ${back[4]} at x ${back[1].toFixed(1)}, z ${back[3].toFixed(1)}`);
  for (let n = 1; n <= RIDES; n += 1) {
    let stood = null, mode = 'wait', since = Date.now(), shots = [1, 3], done = false; const tried = Date.now();
    while (!done && Date.now() - tried < 120000) {
      const s = await state(), [t, x, , z, phase, speed, ahead, pace, high, cue] = s;
      if (phase === 'standing') {
        if (stood === null) { stood = t; await key('Space', false); say(`ride ${n}: stands at x ${x.toFixed(1)}, z ${z.toFixed(1)}, ${speed.toFixed(1)} m/s`); }
        const u = t - stood; if (E.HAND !== 'none') { await key('ShiftLeft', u < 1.4); await key('ArrowLeft', u < 1.4); }
        if (shots.length && u >= shots[0]) { const k = shots.shift(); await shot(`ride${n}-${k}s`); say(`ride ${n}: picture ${u.toFixed(2)} s after the stand, balance ${s[10] === null ? '?' : Number(s[10]).toFixed(2)}`); }
        if (u > 9) { say(`ride ${n}: still up after 9 s`); done = true; }
      } else if (stood !== null) { say(`ride ${n}: ${phase} ${(t - stood).toFixed(2)} s after the stand, ${s[11] ?? ''}, x ${x.toFixed(1)}, z ${z.toFixed(1)}`); await shot(`ride${n}-end`); done = true; }
      else if (phase === 'prone') {
        if (mode === 'wait' && ahead !== null && ahead > 3 && ahead < 22 && pace >= 4 && high >= LEAST) { mode = 'go'; since = Date.now(); await key('Space', true); say(`ride ${n}: paddles, the crest ${ahead.toFixed(1)} m behind at ${pace.toFixed(1)} m/s, ${high.toFixed(2)} m high`); }
        if (mode === 'go' && cue) { await tap('Enter'); mode = 'up'; since = Date.now(); say(`ride ${n}: Enter at the cue, ${speed.toFixed(1)} m/s`); }
        else if (mode !== 'wait' && Date.now() - since > 9000) { await loose(); say(`ride ${n}: the wave went by`); await tap('KeyR'); await sleep(1500); mode = 'wait'; }
      } else if (mode !== 'wait' && phase !== 'push' && phase !== 'landing') { say(`ride ${n}: ${phase} before standing, ${s[11] ?? ''}`); await shot(`ride${n}-nostand`); done = true; }
      await sleep(25);
    }
    await loose(); if (!done) say(`ride ${n}: no wave in 120 s`); await sleep(1500); await tap('KeyR'); await sleep(1500);
  }
  writeFileSync(join(out, `${SIZE}-rides.json`), JSON.stringify(await page.eval('window.__rows')));
} catch (error) { say(`stopped: ${String(error.stack ?? error).slice(0, 400)}`); await shot('stopped').catch(() => {}); }
say(`the page said: ${[...new Set(errors)].join(' | ') || 'no errors'}`); await end(0);
