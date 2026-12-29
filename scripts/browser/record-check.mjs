// The recording of a ride, on a built game in a hidden browser: the switch, the button, the key, and above all the files. They land in a folder of the check's own, and are played.
//   node scripts/browser/record-check.mjs <dist> [--only=<off|film|again|card|early|late|plain|none|beach>, several with | between] [--films=<folder that keeps the files>] [--port=9645]
// The whole check takes about five minutes on the M1.
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, sleep } from './cdp.mjs';
import { serveDist } from './dist-server.mjs';

const args = process.argv.slice(2), flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const only = flag('only')?.split('|'), kept = flag('films'), folder = kept ?? mkdtempSync(join(tmpdir(), 'breakline-films-'));
if (kept) mkdirSync(kept, { recursive: true });
let page, failed = 0;
const check = async (name, run) => {
  try { const said = await run(); console.log(`held   ${name}${said ? ` (${said})` : ''}`); } catch (error) { failed += 1; console.log(`FAILED ${name}: ${error.message.split('\n')[0]}`); }
};
const expect = (ok, why) => { if (!ok) throw new Error(why); };

/** In the page before anything else: what a recording makes, counted; and the files, kept to be played. */
const WATCH = `(() => {
  const made = window.made = { recorders: 0, sounds: 0, tracks: 0, buffers: 0 }, films = window.films = [];
  const count = (name, key) => { const Own = window[name]; if (Own) window[name] = new Proxy(Own, { construct: (Of, given) => { made[key] += 1; return new Of(...given); } }); };
  count('MediaRecorder', 'recorders'); count('MediaStreamTrackGenerator', 'tracks');
  const { captureStream } = HTMLCanvasElement.prototype; HTMLCanvasElement.prototype.captureStream = function (...given) { made.tracks += 1; return captureStream.apply(this, given); };
  const { createMediaStreamDestination } = AudioContext.prototype; AudioContext.prototype.createMediaStreamDestination = function () { made.sounds += 1; return createMediaStreamDestination.call(this); };
  const gl = WebGL2RenderingContext.prototype, own = new Set(), { bufferData, deleteBuffer, bindBuffer } = gl; let bound;
  gl.bindBuffer = function (to, buffer) { if (to === this.PIXEL_PACK_BUFFER) bound = buffer; return bindBuffer.call(this, to, buffer); };
  gl.bufferData = function (to, ...rest) { if (to === this.PIXEL_PACK_BUFFER) { own.add(bound); made.buffers = own.size; } return bufferData.call(this, to, ...rest); };
  gl.deleteBuffer = function (buffer) { own.delete(buffer); made.buffers = own.size; return deleteBuffer.call(this, buffer); };
  const createObjectURL = window.address = URL.createObjectURL.bind(URL); URL.createObjectURL = (what) => { if (/^video/.test(what.type)) films.push(what); return createObjectURL(what); };
})();`;

/** In the page: a film, played to its end; its dots at some moments; what is to be heard in it. */
const LOOK = `window.look = async (film, moments, marks = []) => {
  const video = document.createElement('video'), happens = (name) => new Promise((done, not) => { video.addEventListener(name, done, { once: true }); video.addEventListener('error', () => not(new Error('it does not play: ' + video.error?.message)), { once: true }); setTimeout(() => not(new Error('no ' + name)), 30000); });
  video.muted = true; video.src = address(film); await happens('loadeddata');
  const { videoWidth: width, videoHeight: height } = video, c = document.createElement('canvas'), pen = c.getContext('2d', { willReadFrequently: true }); c.width = 320; c.height = 180;
  const dots = () => { pen.drawImage(video, 0, 0, 320, 180); return pen.getImageData(0, 0, 320, 180).data; };
  const at = async (time) => { video.currentTime = time; await happens('seeked'); return dots(); };
  const mean = (list) => list.reduce((sum, v) => sum + v, 0) / list.length;
  // How far two pictures lie apart, 0 to 255: all of it, and the lower left corner, where a song's name stands.
  const apart = (a, b, inside = () => true) => { let sum = 0, n = 0; for (let i = 0; i < a.length; i += 1) if (i % 4 < 3 && inside((i >> 2) % 320, Math.floor(i / 1280))) { sum += Math.abs(a[i] - b[i]); n += 1; } return sum / n; };
  const seen = []; for (const { time, pictures } of moments) {
    let best = { apart: 999 }; for (let t = Math.max(0, time - .25); t <= time + .25; t += 1 / 60) { const now = await at(t); for (const own of pictures) { const far = apart(now, own, (x, y) => !(x < 130 && y > 145)); if (far < best.apart) best = { apart: far, off: t - time, shift: [0, 1, 2].map((c) => mean([...now].map((v, i) => v - own[i]).filter((_, i) => i % 4 === c && !((i >> 2) % 320 < 130 && i > 1280 * 145)))), corner: apart(now, own, (x, y) => x > 10 && x < 16 && y > 160 && y < 170) }; } }
    seen.push(best);
  }
  const first = await at(0), light = mean([...first].filter((_, i) => i % 4 < 3)); video.currentTime = 0; await happens('seeked');
  const times = new Set(), each = (_, { mediaTime }) => { times.add(mediaTime); video.requestVideoFrameCallback(each); }; video.requestVideoFrameCallback(each);
  const end = happens('ended'); await video.play(); await end; const seconds = video.currentTime, shown = times.size, last = dots(), row = (x) => mean([...Array(180).keys()].map((y) => last[(y * 320 + x) * 4] + last[(y * 320 + x) * 4 + 1] + last[(y * 320 + x) * 4 + 2]));
  let loud = 0, sound = []; try { sound = (await new OfflineAudioContext(1, 1, 48000).decodeAudioData(await film.arrayBuffer())).getChannelData(0); const end = sound.slice(-48000); loud = Math.sqrt(end.reduce((sum, v) => sum + v * v, 0) / end.length); } catch { /* None. */ }
  // Where the white pictures and the clicks of mark() stand in the file, s.
  const met = []; for (const time of marks) {
    let picture, click; for (let t = Math.max(0, time - .3); t < time + .3 && picture === undefined; t += 1 / 120) if (mean([...await at(t)].filter((_, i) => i % 4 < 3)) > 245) picture = t;
    const [from, to] = [time - .3, time + .3].map((t) => Math.round(Math.max(0, t) * 48000)), top = Math.max(...sound.slice(from, to).map(Math.abs));
    for (let i = from; i < to && click === undefined; i += 1) if (Math.abs(sound[i]) > top / 3) click = i / 48000; met.push({ picture, click });
  }
  return { width, height, seconds, shown, light, seen, met, loud, edges: [row(1), row(160)], type: film.type, size: film.size };
};
/** At these moments of the film one picture of the game is white, and there is a click. */
window.mark = (times) => { const { video } = breaklineVideo, own = video.picture, gl = document.querySelector('#scene canvas').getContext('webgl2'), { context, master } = breaklineSound.audioEngine, click = context.createBuffer(1, 480, 48000), done = window.marks = []; click.getChannelData(0).fill(.9);
  // Two, as the film takes every second picture of a game that draws 60.
  let more = false; const white = () => { const was = gl.getParameter(gl.COLOR_CLEAR_VALUE); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.clearColor(...was); more = !more; };
  video.picture = function () { if (more) white(); else if (done.length < times.length && this.seconds >= times[done.length]) { white(); const source = new AudioBufferSourceNode(context, { buffer: click }); source.connect(master); source.start(); done.push(this.seconds); } own.call(this); };
}; 0;
/** The game's own pictures as they were drawn, to lay beside the film: two at each moment, for of a game that draws 60 a second only one of two is in it. */
window.keep = (times) => { const { video } = breaklineVideo, own = video.picture, c = document.createElement('canvas'), pen = c.getContext('2d', { willReadFrequently: true }), kept = window.moments = []; c.width = 320; c.height = 180;
  video.picture = function () { const last = kept.at(-1), fresh = kept.length < times.length && this.seconds >= times[kept.length]; if (fresh || last?.pictures.length === 1) { pen.drawImage(document.querySelector('#scene canvas'), 0, 0, 320, 180); const { data } = pen.getImageData(0, 0, 320, 180); if (fresh) kept.push({ time: this.seconds, pictures: [data] }); else last.pictures.push(data); } own.call(this); };
}; 0`;

const { origin, close } = await serveDist(args.find((a) => !a.startsWith('--')), {});
page = await launch({ url: `${origin}build.json`, width: 1440, height: 810, port: Number(flag('port') ?? 9645), args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
const limit = setTimeout(() => { console.log('FAILED (time limit)'); page.close(); setTimeout(() => process.exit(1), 1000); }, 540000);
await page.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: folder });
const errors = [], scripts = []; page.on('Runtime.exceptionThrown', ({ exceptionDetails: e }) => errors.push(e.exception?.description ?? e.text));
const files = () => readdirSync(folder).filter((name) => !/crdownload|^\./.test(name));
const screen = (id) => page.waitFor(`document.getElementById('app').dataset.screen === '${id}' && document.getElementById('loading').classList.contains('is-hidden')`, 90000);
const size = (width, height) => page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
const KEY = '.ride-row .ride-record', running = () => page.eval(`document.querySelector('${KEY}')?.dataset.running === 'true'`), ridden = (s) => page.waitFor(`breaklineVideo.video.seconds >= ${s}`, 90000);
/** A game opened anew. `before`: a script that takes something away from the browser. */
const open = async (record, { before, time = 'midday' } = {}) => {
  for (const one of scripts.splice(0)) await page.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: one });
  for (const source of [WATCH, before]) if (source) scripts.push((await page.send('Page.addScriptToEvaluateOnNewDocument', { source })).identifier);
  await size(1440, 810); await page.send('Page.navigate', { url: `${origin}build.json` }); await sleep(300);
  await page.eval(`localStorage.setItem('breakline.settings.v1', JSON.stringify({ graphics: { preset: 'medium' }, gameplay: { recordRides: ${record} } })); localStorage.setItem('breakline.surf.v1', JSON.stringify({ spot: 'canyon', conditions: { time: '${time}' } })); 0`);
  await page.send('Page.navigate', { url: `${origin}?menuLook=magazine&sound` });
  await page.waitFor(`document.getElementById('app')?.dataset.screen === 'menu' && !document.getElementById('game-line')`, 60000); await page.eval(LOOK);
};
const ride = async (beach = false) => {
  await page.click('[data-tile="surf"]'); await sleep(300);
  await page.click(beach ? '.bl-foot .bl-small' : '.bl-foot .bl-word', beach ? 'Walk' : ''); await screen(beach ? 'beach' : 'ride'); await sleep(500);
};
/** No colour of the film may lie visibly beside the game's own, in the light of any hour. */
const colours = ({ apart, shift }) => { expect(apart < 5 && shift.every((c) => Math.abs(c) < 3), `the film lies ${apart} from the game's picture, red, green and blue by ${shift}`); return `${apart.toFixed(1)} of 255 from the game's own picture, red, green and blue by ${shift.map((c) => c.toFixed(1)).join(', ')}`; };
/** The next film's file, once it has come. */
const saved = async (n) => {
  await page.waitFor(`films.length >= ${n}`, 15000); const bytes = await page.eval(`films[${n - 1}].size`);
  for (let i = 0; i < 100; i += 1) { const name = files().find((one) => statSync(join(folder, one)).size === bytes); if (name) return name; await sleep(100); }
  throw new Error(`no file of ${bytes} bytes came: ${files()}`);
};
const about = ({ seconds, shown, size: bytes, width, height }) => `${width}x${height}, ${seconds.toFixed(1)} s, ${(shown / seconds).toFixed(0)} pictures a second, ${(bytes / 1e6).toFixed(1)} MB`;

const parts = {
  async off() {
    await open(false); await ride();
    await check('switched off: no button, no key, and nothing is made', async () => {
      await page.press('KeyV'); await sleep(600);
      const now = await page.eval(`({ ...made, button: !!document.querySelector('${KEY}')?.offsetWidth, films: films.length })`);
      expect(!Object.values(now).some(Boolean), JSON.stringify(now));
      expect(await page.eval(`dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV', cancelable: true })) && !dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ', cancelable: true }))`), 'V is kept from the browser');
    });
    await check('the switch in the settings brings the button and the key', async () => {
      await page.press('Escape'); await screen('pause'); await page.click('.bl-pause [data-focus-key="settings"]'); await screen('settings'); await page.click('[data-focus-key="tab:gameplay"]'); await page.click('[data-focus-key="recordRides"]');
      expect(await page.eval(`document.querySelector('[data-focus-key="recordRides"]').ariaChecked === 'true'`), 'the switch stays off');
      await page.press('Escape'); await screen('pause'); await page.press('Escape'); await screen('ride'); await sleep(300);
      expect(await page.eval(`document.querySelector('${KEY}')?.offsetWidth >= 44 && !made.recorders && !made.buffers`), 'no button, or something made before it is pressed');
    });
  },
  async film() {
    await open(true); await page.press('ArrowDown');
    await page.waitFor(`breaklineSound.music.nowPlaying && breaklineSound.music.output.audio.currentTime > .1`, 45000);
    await ride();
    // What lies over the game must not be in the film.
    await page.eval(`{ const cover = document.createElement('div'); cover.style.cssText = 'position:fixed;inset:0;background:#f0f;opacity:.6;pointer-events:none;z-index:999'; document.body.append(cover); keep([1, 5.6]); mark([1.5, 7.2]); } 0`);
    await check('V begins: the button shows it, and the time', async () => {
      await page.press('KeyV'); expect(await running(), 'the button does not show it'); await ridden(2);
      expect(/^0:0[1-4]$/.test(await page.eval(`document.querySelector('${KEY}').textContent`)), await page.eval(`document.querySelector('${KEY}').textContent`));
      expect(await page.eval(`!dispatchEvent(new Event('beforeunload', { cancelable: true }))`), 'the page closes without asking');
    });
    await check('it waits with the pause, and goes on', async () => {
      await page.press('Escape'); await screen('pause'); const then = await page.eval('breaklineVideo.video.seconds'); await sleep(3000);
      expect(await page.eval('breaklineVideo.video.seconds') === then, 'the time runs on'); await page.press('Escape'); await screen('ride'); await ridden(then + 1);
    });
    let name, length, met = [];
    await check('V ends it: a file named by place and time, and a line that says so', async () => {
      // The song's name has gone; from here on the game is muted, and the film has its sound all the same.
      await ridden(6.2); await page.press('KeyM'); expect(await page.eval('breaklineSound.muted'), 'not muted'); await ridden(9); length = await page.eval('breaklineVideo.video.seconds'); await page.press('KeyV'); name = await saved(1);
      expect(/^Breakline Canyon \d{4}-\d\d-\d\d \d\d\.\d\d\.\d\d\.(mp4|webm)$/.test(name), name); expect(!await running(), 'the button still shows it');
      expect(await page.eval(`document.querySelector('.video-note')?.offsetWidth > 0`), 'no line'); await page.waitFor(`!document.querySelector('.video-note')`, 8000);
      expect(await page.eval(`dispatchEvent(new Event('beforeunload', { cancelable: true })) && made.buffers === 0`), 'something is left'); return name;
    });
    await check('it plays: the game’s own pictures without what lies over them, the right length, with sound though the game is muted', async () => {
      const film = await page.eval(`look(films[0], moments, marks)`), [early, late] = film.seen; met = film.met;
      expect(film.width === 1440 && film.height === 810 && film.light > 20, `${film.width}x${film.height}, light ${film.light}`);
      expect(Math.abs(film.seconds - length) < .6, `${film.seconds} s of ${length} s ridden`); expect(film.shown / film.seconds > 15 && film.shown / film.seconds < 32, `${film.shown} pictures in ${film.seconds} s`);
      colours(early); expect(film.loud > 1e-4, `silent, ${film.loud}`);
      expect(early.corner > 40 && late.corner < 12, `the song's name: its corner is ${early.corner} from the game's picture early, ${late.corner} late`);
      return `${about(film)}, ${colours(late)}, song named, loudness when muted ${film.loud.toFixed(3)}`;
    });
    await check('sound and picture run together, near the start and near the end', async () => {
      const late = met.map(({ picture, click }) => Math.round((picture - click) * 1000)); expect(late.length === 2 && late.every((ms) => Math.abs(ms) < 60), `the picture comes ${late.join(' and ')} ms after its sound: ${JSON.stringify(met)}`); return `the picture ${late.join(' and ')} ms after its sound`;
    });
  },
  async again() {
    if (!await page.eval(`document.getElementById('app')?.dataset.screen === 'ride' && !!document.querySelector('${KEY}')?.offsetWidth`)) { await open(true); await ride(); }
    let n = await page.eval('films.length');
    await check('the button records too, a second time, and through two changed sizes', async () => {
      await page.click(KEY); await page.waitFor(`document.querySelector('${KEY}').dataset.running === 'true'`, 3000); await ridden(2); await size(1224, 688); await ridden(4); await size(700, 810); await ridden(6); await page.click(KEY); await saved(n += 1); await size(1440, 810);
      const film = await page.eval(`look(films[${n - 1}], [])`);
      expect(film.width === 1440 && film.height === 810 && film.seconds > 5, about(film)); expect(film.edges[0] < 12 && film.edges[1] > 60, `the narrow window at the end: edge ${film.edges[0]}, middle ${film.edges[1]}`); return about(film);
    });
    await check('it ends by itself when it is full, and says so', async () => {
      await page.eval('breaklineVideo.video.longest = 2; 0'); await page.click(KEY); await saved(n += 1); await page.eval('breaklineVideo.video.longest = 600; 0');
      expect(await page.eval(`/ten minutes/.test(document.querySelector('.video-note')?.textContent)`), await page.eval(`document.querySelector('.video-note')?.textContent`));
    });
    await check('leaving the ride saves it', async () => {
      await page.press('KeyV'); await ridden(1.5); await page.press('Escape'); await screen('pause'); await page.click('.bl-pause button', 'Quit to menu');
      const film = (await saved(n += 1), await page.eval(`look(films[${n - 1}], [])`)); expect(film.seconds > 1, about(film)); await screen('menu'); return about(film);
    });
  },
  async card() {
    await open(true, { time: 'sunset' }); await ride();
    await check('at sunset, and with the graphics card lost: what there is is saved, in the right colours', async () => {
      await page.eval('keep([1.5]); 0'); await page.press('KeyV'); await ridden(3); await page.eval(`document.querySelector('#scene canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(); 0`); await saved(1);
      const film = await page.eval('look(films[0], moments)'); expect(film.seconds > 1.5, about(film)); return `${about(film)}, ${colours(film.seen[0])}`;
    });
  },
  async early() {
    await open(true); await ride();
    // Only what is asked for after a read of the film's own: the game counts its pictures by such signs too.
    const mute = `const gl = WebGL2RenderingContext.prototype, { readPixels, fenceSync, getSyncParameter } = gl, silent = new Set(); let read = false;
      gl.readPixels = function (...given) { read = given.at(-1) === 0; return readPixels.apply(this, given); }; gl.fenceSync = function (...given) { const sync = fenceSync.apply(this, given); if (read) silent.add(sync); read = false; return sync; };
      gl.getSyncParameter = function (sync, what) { return silent.has(sync) ? this.UNSIGNALED : getSyncParameter.call(this, sync, what); }; window.heal = () => Object.assign(gl, { readPixels, fenceSync, getSyncParameter })`;
    for (const [n, name, fault] of [[1, 'the graphics card gives no more signs', mute], [2, 'the browser makes no more pictures of it', `const own = window.VideoFrame; window.VideoFrame = class { constructor() { throw new TypeError('not this kind'); } }; window.heal = () => { window.VideoFrame = own; }`]]) await check(`it ends early when ${name}: what there is is saved, the line says so, and the ride goes on`, async () => {
      await page.press('KeyV'); await ridden(2.5); const from = await page.eval(`{ ${fault}; } breaklineVideo.video.seconds`);
      await page.waitFor(`!breaklineVideo.video.running`, 10000); await saved(n); const film = await page.eval(`look(films[${n - 1}], [])`); expect(film.seconds > from - .5 && film.seconds < from + 3, `${about(film)}, broken at ${from}`);
      await page.waitFor(`/ended early/.test(document.querySelector('.video-note')?.textContent)`, 3000); const drawn = await page.eval('breaklineVideo.pictures()'); await sleep(1000); const more = await page.eval('breaklineVideo.pictures()') - drawn; expect(more > 10, `${more} pictures in the next second`);
      expect(await page.eval(`dispatchEvent(new Event('beforeunload', { cancelable: true })) && made.buffers === 0`), 'something is left'); await page.eval('heal(); 0'); return `${about(film)}, broken at ${from.toFixed(1)} s, ${more} pictures of the ride in a second after it`;
    });
  },
  async late() {
    // The recorder's own file is held back on its way, which the browser may have kept from the parts before.
    const held = []; page.on('Fetch.requestPaused', ({ requestId }) => held.push(requestId)); await page.send('Network.enable'); await page.send('Network.setCacheDisabled', { cacheDisabled: true }); await page.send('Fetch.enable', { patterns: [{ urlPattern: '*rideFilm*' }] });
    await open(true); await ride();
    await check('switched off while the recorder is still on its way, it does not begin; switched on again it does', async () => {
      const turned = async (on) => { await page.press('Escape'); await screen('pause'); await page.click('.bl-pause [data-focus-key="settings"]'); await screen('settings'); await page.click('[data-focus-key="tab:gameplay"]'); await page.click('[data-focus-key="recordRides"]'); expect(await page.eval(`document.querySelector('[data-focus-key="recordRides"]').ariaChecked === '${on}'`), `the switch is not ${on}`); await page.press('Escape'); await screen('pause'); await page.press('Escape'); await screen('ride'); await sleep(300); };
      expect(held.length > 0, 'the recorder was there already'); await page.press('KeyV'); await sleep(300); expect(!await running(), 'it runs without a recorder'); await turned(false);
      for (const requestId of held.splice(0)) await page.send('Fetch.continueRequest', { requestId }); await page.send('Fetch.disable'); await page.send('Network.setCacheDisabled', { cacheDisabled: false }); await sleep(1500);
      expect(await page.eval('!breaklineVideo.video.running && !made.recorders'), 'it records though it is switched off'); await turned(true); await page.press('KeyV'); await ridden(1); await page.press('KeyV'); await saved(1);
    });
  },
  async plain() {
    await open(true, { before: 'delete window.MediaStreamTrackGenerator' }); await ride();
    await check('a browser without the sparing way records the plain way', async () => {
      await page.eval('keep([1]); 0'); await page.press('KeyV'); await ridden(3); await page.press('KeyV'); await saved(1);
      const film = await page.eval('look(films[0], moments)'); expect(await page.eval('made.buffers === 0') && film.width === 1440 && film.seconds > 2, about(film)); return `${about(film)}, ${colours(film.seen[0])}`;
    });
  },
  async none() {
    await open(true, { before: 'delete window.MediaRecorder' });
    await check('a browser that can’t record is offered nothing', async () => {
      await page.click('[data-tile="settings"], .bl-foot button, .bl-line button', 'Settings'); await screen('settings'); await page.click('[data-focus-key="tab:gameplay"]'); await sleep(300);
      expect(await page.eval(`!!document.querySelector('[data-focus-key="showTelemetry"]') && !document.querySelector('[data-focus-key="recordRides"]')`), 'the switch is there');
      await page.press('Escape'); await screen('menu'); await ride(); await page.press('KeyV'); await sleep(300); expect(await page.eval(`!document.querySelector('${KEY}') && !films.length`), 'there is a button');
    });
  },
  async beach() {
    await open(true); await ride(true);
    await check('the walk on the beach is recorded too', async () => {
      expect(await page.eval(`document.querySelector('${KEY}')?.offsetWidth >= 44`), 'no button'); await page.eval('keep([1]); 0'); await page.press('KeyV'); await ridden(3); await page.press('KeyV'); await saved(1);
      const film = await page.eval('look(films[0], moments)'); expect(film.seconds > 2, about(film)); return `${about(film)}, ${colours(film.seen[0])}`;
    });
  },
};
for (const [name, run] of Object.entries(parts)) if (!only || only.includes(name)) await run().catch((error) => { failed += 1; console.log(`FAILED ${name}: ${error.message.split('\n')[0]}`); });
await check('no error in the page', () => expect(!errors.length, errors[0]));
clearTimeout(limit); await page.close(); close(); if (!kept) rmSync(folder, { recursive: true, force: true });
console.log(failed ? `${failed} FAILED` : 'all held'); process.exit(failed ? 1 : 0);
