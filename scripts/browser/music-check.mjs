// node scripts/browser/music-check.mjs <dist> [--port=9640]
import { launch, sleep } from './cdp.mjs';
import { serveDist } from './dist-server.mjs';

const args = process.argv.slice(2);
const port = Number(args.find(a => a.startsWith('--port='))?.split('=')[1] ?? 9640);
const sizes = [[1920, 1080], [1440, 810], [1280, 720], [944, 1163], [844, 390], [390, 844]];
let page, server, failed = 0, checking = 'launch';
const timeout = setTimeout(() => {
  failed++;
  console.error(`FAILED ${checking} (time limit)`);
  page?.close();
  server?.close();
  setTimeout(() => process.exit(1), 1500);
}, 86000);
const report = (name, error) => {
  if (error) failed++;
  console.log(error ? `FAILED ${name} — ${error.message.split('\n')[0]}` : `held   ${name}`);
};
const check = async (name, run) => {
  checking = name;
  try { await run(); report(name); } catch (error) { report(name, error); }
};
const expect = (ok, why) => { if (!ok) throw new Error(why); };
const size = (width, height) => page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
const screen = id => page.waitFor(`document.getElementById('app').dataset.screen === '${id}' && document.getElementById('loading').classList.contains('is-hidden')`, 30000);
const music = 'window.breaklineSound.music';
const title = `${music}.nowPlaying?.title`;
const playing = `!window.record.paused && ${title} && document.querySelector('.music-player strong')?.textContent === ${title}`;
const click = async label => {
  const selector = `.music-player button[aria-label="${label}"]`;
  await page.waitFor(`document.querySelector('${selector}')?.offsetWidth > 0`, 2000);
  await page.click(selector);
};

// In the page, give the HUD its longest lines and project the rider as in pause-check.
function layout() {
  const app = document.getElementById('app'), player = document.querySelector('.music-player');
  const box = player.getBoundingClientRect(), pause = document.querySelector('.hud-pause').getBoundingClientRect();
  const faults = new Set();
  const overlaps = r => box.left < r.right && box.right > r.left && box.top < r.bottom && box.bottom > r.top;
  if (!box.width || box.left < 0 || box.top < 0 || box.right >= pause.left || Math.abs(box.top - pause.top) > 1 || Math.abs(box.height - pause.height) > 1) faults.add('outside the pause row');
  const keys = [...player.querySelectorAll('button')];
  if (keys.length !== 3 || keys.some(key => {
    const r = key.getBoundingClientRect();
    return key.tabIndex !== -1 || !r.width || !key.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  })) faults.add('button hidden, covered or in tab order');
  const disc = player.querySelector('.bl-disc');
  if (!disc?.offsetWidth || disc.getBoundingClientRect().right > keys[0].getBoundingClientRect().left) faults.add('missing record before controls');
  else if (disc.getAnimations().some(a => a.playState === 'running')) faults.add('record turning');
  const title = player.querySelector('strong');
  if (!window.breaklineSound.muted && innerWidth === 1440 && (!title.offsetWidth || !player.querySelector('small').offsetWidth)) faults.add('missing credit');
  if (!window.breaklineSound.muted && innerWidth <= 844 && title.offsetWidth) faults.add('expected compact player');
  if (window.breaklineSound.muted && (!title.offsetWidth || title.textContent !== 'Sound off')) faults.add('missing Sound off');
  for (const word of player.querySelectorAll('strong, small')) {
    if (word.offsetWidth && parseFloat(getComputedStyle(word).fontSize) < 14) faults.add('small type');
    if (word.offsetWidth && word.scrollWidth > word.clientWidth + 1) faults.add(`cut off ${word.textContent}`);
  }
  const hud = document.querySelector('.ride-hud').cloneNode(true);
  for (const part of hud.querySelectorAll('[hidden]')) part.removeAttribute('hidden');
  hud.querySelector('.hud-prompt').textContent = 'Wiped out — hold Enter to pull the leash and climb back on, or R to paddle out';
  hud.querySelector('.hud-coach').textContent = 'Hold Shift and lean to compress into a sharp turn. Weight forward at the bottom, back for a cutback.';
  hud.querySelector('.hud-callout').textContent = 'Edge of the break, head back in';
  const touch = app.classList.contains('has-touch');
  document.getElementById('ui').append(hud);
  try {
    for (const on of [false, true]) {
      app.classList.toggle('has-touch', on);
      for (const part of document.querySelectorAll('.hud-prompt, .hud-coach, .hud-notes, .hud-callout, .hud-readout, .hud-sprint, .hud-hints, .rotate-hint, .ride-telemetry, .touch-button, .notice')) {
        const r = part.getBoundingClientRect();
        if (r.width && r.height && overlaps(r)) faults.add(part.className);
      }
    }
  } finally { hud.remove(); app.classList.toggle('has-touch', touch); }
  const mode = window.breaklinePhysical, { camera, view } = mode.camera;
  const { x, y, z } = mode.board.position, scene = document.querySelector('#scene canvas').getBoundingClientRect();
  try {
    for (const side of ['front', 'behind', 'side']) {
      mode.camera.setView(side);
      mode.update(0);
      camera.updateMatrixWorld();
      const points = [-.6, .6].flatMap(a => [-.6, .6].flatMap(b => [0, 1.9].map(h => camera.position.clone().set(x + a, y + h, z + b).project(camera))));
      const xs = points.map(p => scene.left + (1 + p.x) * scene.width / 2), ys = points.map(p => scene.top + (1 - p.y) * scene.height / 2);
      if (overlaps({ left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) })) faults.add(`surfer from ${side}`);
    }
  } finally { mode.camera.setView(view); mode.update(0); }
  return [...faults];
}

async function run() {
  server = await serveDist(args.find(a => !a.startsWith('--')), {});
  page = await launch({ url: server.origin + 'build.json', width: 1440, height: 810, port, args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
  const errors = [];
  page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(e.exception?.description ?? e.text));
  checking = 'menu with sound';
  await page.eval(`localStorage.setItem('breakline.settings.v1', '{"graphics":{"preset":"medium"},"gameplay":{"showTelemetry":true}}')`);
  await page.send('Page.navigate', { url: server.origin + '?menuLook=magazine&sound' });
  await page.waitFor(`document.getElementById('app')?.dataset.screen === 'menu' && !document.getElementById('game-line')`, 40000);
  await page.press('ArrowDown');
  // The first song waits for the first ride to be ready: on a busy machine that takes a while.
  await page.waitFor(`${title} && ${music}.output.audio.currentTime > .1`, 45000);
  await check('menu credit and controls closer together than the next item', async () => {
    await sleep(500);
    const gaps = await page.eval(`(() => {
      const row = document.querySelector('.bl-line');
      const credit = row.querySelector('.bl-now') ?? row.querySelector('.bl-song > span');
      const range = document.createRange();
      range.selectNodeContents(credit);
      const parts = [range, row.querySelector('.bl-disc'), ...row.querySelectorAll('.song-key'), row.querySelector('.bl-aside')]
        .map(part => part.getBoundingClientRect()).sort((a, b) => a.left - b.left);
      return parts.slice(1).map((part, i) => part.left - parts[i].right);
    })()`);
    const outside = gaps.pop();
    expect(gaps.every(gap => gap >= -1 && gap < outside), `inside ${gaps}, outside ${outside}`);
  });
  await check('menu buttons and mark when the line goes away', async () => {
    expect(await page.eval(`document.querySelectorAll('.bl-song [data-nav]').length === 3`), 'missing buttons');
    await page.click('.bl-song [aria-label="Stop music"]');
    await page.waitFor(`${music}.stopped && document.activeElement.matches('.bl-song .is-focus')`, 1500);
    await page.press('KeyM');
    await page.waitFor(`document.querySelector('.bl-song').hidden && document.activeElement.matches('[data-sound-toggle].is-focus') && document.querySelectorAll('#ui .is-focus').length === 1`, 1500);
  });
  if (await page.eval('window.breaklineSound.muted')) await page.press('KeyM');
  if (await page.eval(`${music}.stopped`)) await page.click('.bl-song [aria-label="Play music"]');
  checking = 'menu to ride';
  const since = await page.eval(`${music}.output.audio.currentTime`);
  await page.waitFor(`${title} && ${music}.output.audio.currentTime > ${since} + .15`, 3000);
  const first = await page.eval(`(() => {
    const song = window.record = ${music}.output.audio;
    window.breaks = [];
    for (const name of ['loadstart', 'play', 'pause']) song.addEventListener(name, () => window.breaks.push(name));
    return { title: ${title}, time: song.currentTime, file: song.src };
  })()`);
  await page.click('[data-tile="surf"]');
  await page.click('.bl-foot .bl-word', 'Paddle out');
  await screen('ride');
  await check('same title and file, time advances through loading and on the wave', async () => {
    const at = await page.eval('window.record.currentTime');
    await page.waitFor(`${playing} && window.record.currentTime > ${at} + .15`, 3000);
    const now = await page.eval(`({ title: ${title}, file: ${music}.output.audio.src, breaks: window.breaks })`);
    expect(first.title === now.title && first.file === now.file && at > first.time && !now.breaks.length, JSON.stringify({ first, at, now }));
  });
  await check('mouse stops and keeps the title and time', async () => {
    await click('Stop music');
    const then = await page.eval('window.record.currentTime');
    await sleep(250);
    expect(await page.eval(`window.record.paused && window.record.currentTime === ${then} && document.querySelector('.music-player strong').textContent === ${JSON.stringify(first.title)}`), 'changed while stopped');
  });
  await check('mouse resumes in place', async () => {
    const then = await page.eval('window.record.currentTime');
    await click('Play music');
    await page.waitFor(`${playing} && window.record.currentTime > ${then}`, 2000);
  });
  await check('mouse goes to the next song', async () => {
    await click('Next song');
    await page.waitFor(`${playing} && ${title} !== ${JSON.stringify(first.title)}`, 2000);
  });
  await check('mouse goes back to the previous song', async () => {
    await click('Previous song');
    await page.waitFor(`${playing} && ${title} === ${JSON.stringify(first.title)}`, 2000);
  });
  await check('Space after a click paddles and leaves music playing', async () => {
    expect(await page.eval(`document.activeElement.matches('#scene canvas')`), 'canvas lost focus');
    await page.eval(`(() => {
      const mode = window.breaklinePhysical, advance = mode.advance;
      window.paddled = false;
      mode.advance = function(steps, input) {
        if (input?.paddle) { window.paddled = true; this.advance = advance; }
        return advance.call(this, steps, input);
      };
    })()`);
    await page.keyDown('Space');
    try { await page.waitFor('window.paddled', 2000); } finally { await page.keyUp('Space'); }
    expect(await page.eval(playing), 'Space stopped the song');
  });
  await check('Sound off to music in one click', async () => {
    await page.press('KeyM');
    await page.waitFor(`document.querySelector('.music-player strong').textContent === 'Sound off'`, 1500);
    await click('Play music');
    await page.waitFor(`!window.breaklineSound.muted && ${playing}`, 2000);
  });
  for (const scale of [1, 1.5]) {
    await page.eval(`document.getElementById('app').style.setProperty('--ui-scale', '${scale}')`);
    for (const [width, height] of sizes) await check(`player clear at ${width}x${height}, scale ${scale}`, async () => {
      await size(width, height);
      await sleep(200);
      const collisions = await page.eval(`(${layout})()`);
      await page.press('KeyM', 30);
      try {
        const muted = await page.eval(`(${layout})()`);
        collisions.push(...muted.map(part => `muted ${part}`));
      } finally { await page.press('KeyM', 30); }
      expect(!collisions.length, collisions.join(', '));
    });
  }
  await size(1440, 810);
  await page.eval("document.getElementById('app').style.setProperty('--ui-scale', '1')");
  checking = 'pause';
  await page.waitFor(playing, 3000);
  await page.press('Escape');
  await screen('pause');
  await sleep(350);
  await check('arrows reach all three buttons on the pause paper', async () => {
    const onKey = () => page.eval(`document.activeElement.matches('.bl-pause .music-player [data-nav]')`);
    for (let n = 0; n < 7 && !await onKey(); n++) await page.press('ArrowDown', 35);
    expect(await onKey(), 'Down missed the player');
    const index = () => page.eval(`[...document.querySelectorAll('.bl-pause .music-player [data-nav]')].indexOf(document.activeElement)`);
    for (let n = await index(); n > 0; n--) await page.press('ArrowLeft', 35);
    for (let i = 0; i < 3; i++) {
      if (i) await page.press('ArrowRight', 35);
      expect(await index() === i, `missed button ${i + 1}`);
    }
    const before = await page.eval(title);
    await page.press('Enter');
    await page.waitFor(`${playing} && ${title} !== ${JSON.stringify(before)}`, 2500);
  });
  for (const [width, height] of [[390, 844], [844, 390]]) await check(`pause record and targets at ${width}x${height}`, async () => {
    await size(width, height);
    await sleep(350);
    expect(await page.eval(`(() => {
      const player = document.querySelector('.bl-pause .music-player');
      const buttons = [...player.querySelectorAll('button')];
      return player.querySelector('.bl-disc')?.offsetWidth && buttons.length === 3 &&
        buttons.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44);
    })()`), 'missing record or button below 44px');
  });
  await size(1440, 810);
  await sleep(350);
  await check('switching off in Settings fades the music and removes both players', async () => {
    await page.click('.bl-pause [data-focus-key="settings"]');
    await screen('settings');
    await page.click('[data-focus-key="tab:audio"]');
    expect(await page.eval('!window.record.paused'), 'music stopped in settings');
    await page.click('[data-focus-key="musicWhileSurfing"]');
    await page.waitFor(`window.record.paused && document.querySelector('[data-focus-key="musicWhileSurfing"]').ariaChecked === 'false'`, 3000);
    for (const id of ['pause', 'ride']) {
      await page.press('Escape');
      await screen(id);
      expect(await page.eval(`window.record.paused && !document.querySelector('.music-player')?.offsetWidth`), `music or player in ${id}`);
    }
  });
  report('no page exceptions', errors.length ? new Error(errors[0]) : undefined);
}

try { await run(); } catch (error) { report(checking, error); }
finally { await page?.close(); server?.close(); clearTimeout(timeout); }
process.exit(failed ? 1 : 0);
