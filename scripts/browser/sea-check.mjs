// What the player gets when the sea's worker breaks down, in the real game in a browser without a window. Dev only.
//   node scripts/browser/sea-check.mjs <dist> [--only=<ride|twice|away|card|beach|lesson|practice|lab|video|live|test>, several with | between] [--pictures=<folder>] [--port=9560]
// The worker is broken by this check's own server, which puts a few lines after the worker's file: told to, they throw in place of the next step but so many. Nothing in the game knows of it.
// ride: one line over the picture and nothing else, its button in focus; no key of the ride that is still down presses it; Enter begins the same sea again, seen by the same camera; the ride is in the Logbook; the console has the words, once. The error comes late, out of a promise, as the game's own do.
// twice: the fresh sea breaks too: the line again, and one sea at work, no more; with the mouse and with a pad (one made up). away: Escape opens the pause, "Resume" leads back to the line, and from the pause to the menu.
// card: the graphics card is taken away from the worker: that is no break, the sea goes on on the processor and no line comes.
// beach, lesson, practice, lab: each through its own start. video: it waits with the sea and goes on in the same file, which plays whole.
// live: the waves behind the old menus, quietly, once a minute at most, and the menu can be used all the while. test: the test of the graphics behind the magazine.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { launch, sleep } from './cdp.mjs';
import { serveDist } from './dist-server.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const only = flags.only?.split('|');

/** After the worker's own lines. `left`: so many steps from now on it breaks; whichever sea is stepped, and only that one. */
const BREAKS = `;(() => {
  const own = self.onmessage, talk = new BroadcastChannel('sea-check'), id = Math.random().toString(36).slice(2, 7); let left = Infinity, how, steps = 0, device;
  if (self.GPUAdapter) { const ask = GPUAdapter.prototype.requestDevice; GPUAdapter.prototype.requestDevice = async function (...given) { return device = await ask.apply(this, given); }; }
  talk.onmessage = ({ data }) => { if (data.left !== undefined) ({ left, how } = data); };
  self.onmessage = (event) => {
    if (event.data.type === 'advance') {
      steps += 1;
      if ((left -= 1) <= 0) {
        const words = 'Broken on purpose at step ' + steps;
        left = Infinity; talk.postMessage({ left }); talk.postMessage({ broke: id, steps });
        if (how === 'card' && device) device.destroy();
        else if (how === 'late') { setTimeout(() => { throw new Error(words); }); return; } else throw new Error(words);
      }
    } else if (event.data.type === 'start') talk.postMessage({ start: id, config: JSON.stringify(event.data.config) });
    return own.call(self, event);
  };
})();`;
const { origin, close } = await serveDist(argv.find((a) => !a.startsWith('--')), { more: (path) => (/surfZoneWorker/.test(path) ? BREAKS : undefined) });
const page = await launch({ url: `${origin}build.json`, width: 1440, height: 900, port: Number(flags.port ?? 9560), args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
let errors = [];
page.on('Runtime.consoleAPICalled', ({ type, args }) => { if (type === 'error') errors.push(args.map((a) => a.value ?? a.description).join(' ')); });
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `if (location.protocol === 'http:') {
  if (!sessionStorage.begun) { sessionStorage.begun = 1; localStorage.clear(); const kept = new URLSearchParams(location.hash.slice(1)).get('settings'); if (kept) localStorage.setItem('breakline.settings.v1', kept); }
  const talk = window.seaTalk = new BroadcastChannel('sea-check'), told = window.seas = { started: [], broke: [] }, films = window.films = [];
  talk.onmessage = ({ data }) => { if (data.start) told.started.push({ id: data.start, config: data.config }); if (data.broke) told.broke.push({ id: data.broke, steps: data.steps, at: performance.now() }); };
  const atWork = window.atWork = new Set(); window.Worker = class extends Worker { constructor(url, how) { super(url, how); if (/surfZoneWorker/.test(url)) atWork.add(this); } terminate() { atWork.delete(this); super.terminate(); } };
  const pad = window.pad = { id: 'Standard', index: 0, connected: false, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => pad.connected ? [pad] : [];
  window.address = URL.createObjectURL.bind(URL); URL.createObjectURL = (what) => { if (/^video/.test(what.type)) films.push(what); return window.address(what); };
}` });

let failed = 0;
const check = async (name, run) => { try { const said = await run(); console.log(`held   ${name}${said ? ` (${said})` : ''}`); } catch (error) { failed += 1; console.log(`FAILED ${name}: ${error.message.split('\n')[0]}`); } };
const expect = (ok, why) => { if (!ok) throw new Error(why); };
const size = (width, height) => page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
const shot = async (name) => { mkdirSync(flags.pictures, { recursive: true }); const { data } = await page.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(flags.pictures, `${name}.png`), Buffer.from(data, 'base64')); };
/** In both sizes of window, one right after the other. */
const pictures = async (name) => { if (!flags.pictures) return; for (const [w, h] of [[1440, 900], [1280, 720]]) { await size(w, h); await sleep(400); await shot(`${name}-${w}x${h}`); } await size(1440, 900); };
const screen = (id) => `document.getElementById('app').dataset.screen === '${id}'`, open = `document.getElementById('loading').classList.contains('is-hidden')`;
const stands = (id) => page.waitFor(`${screen(id)} && ${open}`, 90000);
const sea = () => page.eval(`(() => { const { host, camera, board } = window.breaklinePhysical, { status } = host.snapshot; return { time: status.seaTime, phase: status.ride?.phase, view: camera.view, config: JSON.stringify(host.config), compute: status.compute, board: [...host.snapshot.board.slice(0, 3)] }; })()`);
const seas = () => page.eval('window.seas');

const settings = (more = {}) => ({ graphics: { preset: 'medium' }, ...more });
/** The menus afresh. `kept`: the player's settings; none at a first visit. */
const menu = async ({ kept = settings(), look = 'magazine' } = {}) => {
  await size(1440, 900); await page.eval('sessionStorage.clear()').catch(() => {}); await page.send('Page.navigate', { url: 'about:blank' });
  await page.send('Page.navigate', { url: `${origin}?menuLook=${look}#${kept ? `settings=${encodeURIComponent(JSON.stringify(kept))}` : ''}` });
  await page.waitFor(`document.readyState === 'complete' && document.getElementById('app')?.dataset.screen && !document.getElementById('game-line') && window.breaklinePhysical?.host`, 120000);
  errors = [];
};
/** From the menus into the game, by the presses of a player. */
const begin = async (kind, how) => {
  await menu(how);
  if (kind === 'lab') { await page.click('[data-tile]', 'Wave Lab'); await stands('wavelab'); return; }
  if (kind === 'lesson' || kind === 'practice') {
    await page.click('[data-tile]', 'Surf School'); await sleep(300);
    await page.click(kind === 'lesson' ? '.bl-lesson' : '#ui button', kind === 'lesson' ? '' : 'Standing in the pocket'); await stands('lesson'); await sleep(500);
    if (kind === 'lesson') { await page.press('Enter'); await sleep(500); }
    return;
  }
  await page.click('[data-tile]', 'Surf'); await sleep(300);
  if (await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== 'canyon') { await page.click('.bl-small', 'Next:'); await sleep(700); }
  await page.click(kind === 'beach' ? '.bl-foot .bl-small' : '.bl-foot .bl-word', kind === 'beach' ? 'Walk' : ''); await stands(kind === 'beach' ? 'beach' : 'ride');
};
/** The running sea breaks in the `left`th step from now on. Resolves once it has. */
const breaks = async (how = 'late', left = 20) => {
  const before = (await seas()).broke.length;
  await page.eval(`window.seaTalk.postMessage({ left: ${left}, how: '${how}' }), 0`);
  await page.waitFor(`window.seas.broke.length > ${before}`, 30000);
};
const LINE = ['The sea stopped.', 'Start again'];
const same = (is, was) => JSON.stringify(is) === JSON.stringify(was);
/** What lies over the picture: the words of every part that can be seen. */
const over = () => page.eval(`[...document.querySelectorAll('#ui *, .touch-controls *')].filter((part) => !part.children.length && part.textContent.trim() && part.getClientRects().length && getComputedStyle(part).visibility === 'visible').map((part) => part.textContent.trim())`);
const line = `!!document.querySelector('.notice-line')`, focus = `document.activeElement?.textContent`, still = `window.breaklinePhysical.host.snapshot.status.seaTime`;
/** After a breakdown: the line, alone, in focus; the console has it once; the picture stands. */
const says = async (times = 1) => {
  await page.waitFor(line, 5000, 30).catch(() => { throw new Error('nothing is said within 5 s'); });
  await sleep(300);
  const words = await over();
  expect(same(words, LINE), `over the picture: ${JSON.stringify(words)}`);
  expect(await page.eval(focus) === LINE[1], `the focus is on ${await page.eval(focus)}`);
  expect(errors.length === times && /Broken on purpose|sea stopped/i.test(errors.at(-1)), `the console has ${errors.length}: ${errors.join(' | ')}`);
  expect(await page.eval('window.atWork.size') === 0, `${await page.eval('window.atWork.size')} seas at work under the line`);
};
/** What a press on it brings: the card, and then a fresh sea that moves. How long the player waited, s. */
const comesBack = async (id, before, press = () => page.press('Enter')) => {
  const from = Date.now();
  await press();
  await page.waitFor(`!(${open})`, 5000, 30).catch(() => { throw new Error('the press does nothing: no loading card within 5 s'); });
  await stands(id);
  const waited = (Date.now() - from) / 1000, now = await sea();
  expect(!(await page.eval(line)), 'the line still stands');
  expect(now.config === before.config, 'another sea than before');
  expect(await page.eval('window.atWork.size') === 1, `${await page.eval('window.atWork.size')} seas at work`);
  expect(await page.eval(`document.activeElement.tagName === 'CANVAS'`), 'the keyboard is not on the game');
  await page.waitFor(`${still} > ${now.time + .5}`, 10000).catch(() => { throw new Error(`the sea stands at ${now.time}`); });
  return waited;
};
const padPress = async (button) => { await page.eval(`(window.pad.connected = true, window.pad.buttons[${button}] = { pressed: true, value: 1 }, 0)`); await sleep(200); await page.eval(`(window.pad.buttons[${button}] = { pressed: false, value: 0 }, 0)`); await sleep(200); };
/** The break, the line and the way back, for a scene that has nothing more to it. */
const round = async (name, id, more = () => {}) => {
  const before = await sea(); await breaks(); await says(); await pictures(`${name}-line`);
  const waited = await comesBack(id, before); await pictures(`${name}-started-again`); await more(before);
  return `the card stood ${waited.toFixed(1)} s`;
};

const parts = {
  async ride() {
    const name = 'ride'; await begin('ride'); let before;
    await check(`${name}: one line over the picture, alone, with "Start again" in focus`, async () => {
      for (let i = 0; i < 5 && (await sea()).view !== 'side'; i += 1) { await page.press('KeyC'); await sleep(200); }
      await pictures(`${name}-before`);
      // The surfer on their feet for a while, so that there is a ride to keep and a bar to go; they would soon fall by themselves out there. Not as a swell goes by under them: half a
      // second behind its crest the game itself calls a ride over, and one that short isn't kept. So the next crest is to be 2.5 s off at least.
      await page.waitFor(`(({ valid, aheadOfCrest, crestSpeed, speedShoreward }) => !valid || (aheadOfCrest > 0 && aheadOfCrest > 2.5 * Math.max(.5, crestSpeed - speedShoreward)))(window.breaklinePhysical.host.snapshot.status.ride.wave)`, 40000, 20)
        .catch(() => { throw new Error('no calm water between two swells within 40 s'); });
      const lying = await sea();
      await page.eval(`(() => { const { host } = window.breaklinePhysical, [x, , z] = host.snapshot.board; window.breaklinePhysical.place({ x, z, heading: Math.PI / 2, speed: 6, phase: 'standing' }); })()`);
      await page.waitFor(`${still} > ${lying.time + 1.15}`, 20000, 20);
      before = await sea(); expect(before.view === 'side', `the camera is ${before.view}`);
      // A key of the ride held down, as it is in a crouch or a pop-up, and let go after the line has come.
      await page.keyDown('Space'); const holding = setInterval(() => void page.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Space', key: ' ', windowsVirtualKeyCode: 32, autoRepeat: true, text: ' ' }).catch(() => {}), 60);
      await breaks('late', 2); await says(); await sleep(600); clearInterval(holding); await sleep(100); await page.keyUp('Space'); await sleep(300); await says();
      const { time } = await sea(); await pictures(`${name}-line`); await sleep(1500);
      expect((await sea()).time === time, 'the sea still moves');
      return `at ${time.toFixed(1)} s, ${before.phase}, on the ${before.compute}; the console: ${errors[0]}`;
    });
    await check(`${name}: Enter begins the same sea again, seen by the same camera, and the ride is in the Logbook`, async () => {
      const first = (await seas()).started.at(-1), stood = (await sea()).phase === 'standing', waited = await comesBack('ride', before); await pictures(`${name}-started-again`);
      const now = await sea(), last = (await seas()).started.at(-1);
      expect(last.id !== first.id && last.config === first.config, 'the fresh worker was asked for another sea');
      expect(now.view === 'side', `the camera is ${now.view} now`); expect(errors.length === 1, `the console has ${errors.length}: ${errors.join(' | ')}`);
      const rides = await page.eval(`JSON.parse(localStorage.getItem('breakline.logbook.v1') ?? '{}').recent ?? []`);
      expect(rides.length === 1 && rides[0].outcome === (stood ? 'ended' : 'wipeout'), `the surfer ${stood ? 'stood' : 'had fallen by itself'}, the Logbook has ${JSON.stringify(rides.map(({ outcome, seconds }) => [outcome, seconds]))}`);
      return `the card stood ${waited.toFixed(1)} s; the surfer is ${now.phase}, the sea on the ${now.compute}; the ride kept: ${rides[0].outcome}, ${rides[0].seconds.toFixed(1)} s`;
    });
    await check(`${name}: the keys are the surfer's`, async () => {
      // Asked of the surfer, not of the way over the ground: a swell carries a paddler 3 to 9 m in these 4 s, or holds them where they are.
      const paddles = `window.breaklinePhysical.host.snapshot.status.ride.sprint?.paddling === true`, was = await sea();
      expect(!(await page.eval(paddles)), 'the surfer paddles before a key is down');
      await page.keyDown('Space'); await page.waitFor(`${paddles} || ${still} > ${was.time + 2}`, 60000, 20); const begun = await sea();
      expect(await page.eval(paddles), 'the surfer does not paddle with the key down'); await page.waitFor(`${still} > ${was.time + 4}`, 60000); expect(await page.eval(paddles), 'the surfer has stopped with the key still down');
      const now = await sea(); await page.keyUp('Space'); await page.waitFor(`!(${paddles})`, 10000, 20).catch(() => { throw new Error('the surfer goes on after the key is up'); });
      return `they paddle ${(begun.time - was.time).toFixed(2)} s after the key and rest when it is up; ${Math.hypot(now.board[0] - was.board[0], now.board[2] - was.board[2]).toFixed(1)} m in 4 s of the sea`;
    });
  },
  async card() {
    await begin('ride'); await sleep(1500);
    await check('card: the sea goes on on the processor, and nothing is said', async () => {
      const before = await sea(); if (before.compute !== 'gpu') return `the sea is on the ${before.compute} here: nothing to take away`;
      await breaks('card'); await page.waitFor(`window.breaklinePhysical.host.snapshot.status.compute === 'cpu'`, 30000).catch(() => { throw new Error('the sea has not gone over to the processor'); });
      const { time } = await sea(); await page.waitFor(`${still} > ${time + .5}`, 60000); expect(!(await page.eval(line)) && !errors.length, `a line, or in the console: ${errors.join(' | ')}`);
    });
  },
  async twice() {
    await begin('ride'); await sleep(1500); const before = await sea(), waits = [];
    await check('twice: every break brings the line again; the mouse, a pad and Enter begin again; one sea at work, no more', async () => {
      const ways = [() => page.click('.notice-line button'), () => padPress(0), () => page.press('Enter')];
      for (let n = 0; n < ways.length; n += 1) { await breaks(n % 2 ? 'now' : 'late'); await says(n + 1); waits.push(await comesBack('ride', before, ways[n])); }
      return `the card stood ${waits.map((s) => s.toFixed(1)).join(', ')} s`;
    });
  },
  async away() {
    await begin('ride'); await sleep(1500);
    await check('away: Escape and a pad’s Start open the pause, "Resume" leads back to the line, "Quit" to a whole menu', async () => {
      await breaks(); await says(); await page.press('Escape'); await page.waitFor(screen('pause'), 5000); expect(!(await page.eval(line)), 'the line stands over the pause'); await pictures('pause-over-a-stopped-sea');
      await page.press('Escape'); await page.waitFor(`${screen('ride')} && ${line}`, 5000); await says();
      await padPress(9); await page.waitFor(screen('pause'), 5000); await page.click('.bl-pause .bl-small', 'Quit');
      await page.waitFor(`${screen('menu')} && ${open}`, 5000); await sleep(1000); expect(!(await page.eval(line)), 'the line came along to the menu');
      await page.click('[data-tile]', 'Surf'); await sleep(500); await page.click('.bl-foot .bl-word', ''); await stands('ride'); const { time } = await sea(); await page.waitFor(`${still} > ${time + .5}`, 10000);
      expect(errors.length === 1, `the console has ${errors.length}: ${errors.join(' | ')}`);
    });
  },
  async beach() { await begin('beach'); await sleep(1500); await check('beach: the walk begins again', () => round('beach', 'beach')); },
  async lesson() {
    await begin('lesson');
    await check('lesson: it begins again at once, as with "Restart", seen as before', () => round('lesson', 'lesson', async (before) => { expect(!(await page.eval(`!!document.querySelector('.bl-sheet')`)), 'a paper stands beside the wave'); expect((await sea()).view === before.view, `the camera is ${(await sea()).view}, was ${before.view}`); }));
  },
  async practice() {
    await begin('practice'); await sleep(800);
    await check('practice: the wave begins again, seen as before', () => round('practice', 'lesson', async (before) => { expect((await sea()).view === before.view, `the camera is ${(await sea()).view}, was ${before.view}`); }));
  },
  async lab() {
    await begin('lab'); await sleep(1500);
    await check('lab: its sea is filled again, and its panel is back', () => round('lab', 'wavelab', async () => { expect(await page.eval(`!!document.querySelector('.lab-toolbar')`), 'no panel'); }));
  },
  async video() {
    await begin('ride', { kept: settings({ gameplay: { recordRides: true } }) }); await sleep(1500);
    await check('video: it waits with the sea, goes on in the same file after "Start again", and is saved whole', async () => {
      const seconds = () => page.eval('window.breaklineVideo.video.seconds'), before = await sea();
      await page.press('KeyV'); await page.waitFor(`window.breaklineVideo.video.seconds > 5`, 60000); await breaks(); await says();
      const stood = await seconds(); await sleep(2000); expect(Math.abs(await seconds() - stood) < .2, `the film runs on under the line: ${stood}, ${await seconds()}`); expect(await page.eval('window.films.length') === 0, 'saved already');
      await comesBack('ride', before); await page.waitFor(`window.breaklineVideo.video.seconds > ${stood + 5}`, 60000); const whole = await seconds(); await page.press('KeyV'); await page.waitFor('window.films.length === 1', 20000);
      const film = await page.eval(`(async () => { const video = document.createElement('video'); video.muted = true; video.src = window.address(window.films[0]); await new Promise((done, not) => { video.onended = done; video.onerror = () => not(new Error('it does not play')); setTimeout(() => not(new Error('it does not end')), 60000); video.play().catch(not); }); return { seconds: video.currentTime, width: video.videoWidth, height: video.videoHeight, bytes: window.films[0].size }; })()`);
      expect(Math.abs(film.seconds - whole) < 1.5, `the file is ${film.seconds} s long, the counter said ${whole}`);
      return `${stood.toFixed(1)} s until the break, ${film.seconds.toFixed(1)} s in the file, ${film.width}x${film.height}, ${(film.bytes / 1e6).toFixed(1)} MB`;
    });
    await check('video: the way to the menu saves what there is', async () => {
      await page.press('KeyV'); await page.waitFor(`window.breaklineVideo.video.running && window.breaklineVideo.video.seconds > 3`, 60000); await breaks(); await page.waitFor(line, 5000); await page.press('Escape'); await page.waitFor(screen('pause'), 5000);
      await page.click('.bl-pause .bl-small', 'Quit'); await page.waitFor('window.films.length === 2', 20000); return `${(await page.eval('window.films[1].size') / 1e6).toFixed(1)} MB`;
    });
  },
  async live() {
    await menu({ look: 'today' }); const picture = `!!document.querySelector('.is-scene-pending')`; await page.waitFor(`!(${picture})`, 120000); await sleep(1500);
    const usable = async () => { expect(!(await page.eval(`document.getElementById('ui').inert || !!document.querySelector('.notice') || !(${open})`)), 'something is over the menu'); };
    const moves = async () => { const { time } = await sea(); await page.waitFor(`${still} > ${time + .5}`, 10000).catch(() => { throw new Error(`the sea stands at ${time}`); }); };
    let first;
    await check('live: the waves behind the old menus come back without a word', async () => {
      first = Date.now(); await breaks(); await page.waitFor(picture, 2000, 30).catch(() => { throw new Error('no picture in place of the broken waves'); }); await usable(); await page.waitFor(`!(${picture})`, 60000); await usable(); await moves(); return `the picture stood ${((Date.now() - first) / 1000).toFixed(1)} s`;
    });
    await check('live: broken again within a minute, the picture stays, the menu goes on, and new waves come when the minute is over', async () => {
      await breaks(); await page.waitFor(picture, 2000, 30); await page.click('[data-tile]', 'Settings'); await page.waitFor(screen('settings'), 5000); await page.press('Escape'); await page.waitFor(screen('menu'), 5000);
      await sleep(Math.max(0, 55000 - (Date.now() - first))); expect(await page.eval(picture), 'new waves within the minute'); await usable();
      await page.waitFor(`!(${picture})`, 60000); await usable(); await moves(); return `after ${((Date.now() - first) / 1000).toFixed(0)} s`;
    });
  },
  async test() {
    await menu({ kept: null });
    await check('test: a first visit whose test sea breaks: the menu goes on, and the test comes to its end', async () => {
      await page.waitFor(`window.seas.started.length >= 2 && window.breaklinePhysical.host.snapshot.status.seaTime > 0`, 120000); await sleep(4000); await breaks();
      for (let i = 0; i < 20; i += 1) { expect(!(await page.eval(`document.getElementById('ui').inert || !!document.querySelector('.notice')`)), 'something is over the menu'); await sleep(100); }
      const verdict = await page.waitFor(`JSON.parse(localStorage.getItem('breakline.settings.v1') ?? '{}').detected?.preset`, 180000).catch(() => { throw new Error('the test has not come to an end'); });
      return `${(await seas()).started.length} seas, the verdict ${verdict}; the console: ${errors[0]}`;
    });
  },
};

const limit = setTimeout(() => { console.log('FAILED (time limit)'); page.close(); setTimeout(() => process.exit(1), 1000); }, Number(flags.limit ?? 900) * 1000);
for (const [name, part] of Object.entries(parts)) {
  if (only && !only.includes(name)) continue;
  await part().catch((error) => { failed += 1; console.log(`FAILED ${name}: ${error.message.split('\n')[0]}`); });
}
clearTimeout(limit);
console.log(failed ? `${failed} FAILED` : 'all held');
await page.close(); close(); process.exit(failed ? 1 : 0);
