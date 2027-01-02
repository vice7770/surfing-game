// Watches the main menu as a visitor's browser shows it: which picture or film comes on and when, how it looks at each change, and what has come over the line.
//   node --experimental-strip-types scripts/surf-film/lobby.mjs <dist> <out folder> [--seconds=40] [--line=20 (Mbit/s; 0: free)] [--window=1512x982] [--scale=2] [--shots: pictures round every change] [--film: what was seen, as jpgs, 30 a second]
//     [--ride=<second>: Surf and Paddle out are pressed then; what came over the line afterwards, and the pictures a second of the ride]
//     [--spot=canyon --time=dawn (the sea chosen last)] [--twice: a second visit with the same browser] [--do=<seconds>:<js>, several with |] [--block=<part of a file's name>: it can't be had]
// The game is served by its own server's code (server/staticFiles.ts), so parts of files and the browser's keeping work as on the real host.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { serveStatic } from '../../server/staticFiles.ts';
import { launch, sleep } from '../browser/cdp.mjs';

const words = process.argv.slice(2), flags = Object.fromEntries(words.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
const [dist, folder] = words.filter((a) => !a.startsWith('--')).map((a) => resolve(a)), seconds = +(flags.seconds ?? 40), line = +(flags.line ?? 0), [width, height] = (flags.window ?? '1512x982').split('x').map(Number);
mkdirSync(folder, { recursive: true });
const server = createServer((request, response) => void serveStatic(dist, request, response));
await new Promise((done) => server.listen(+(process.env.PORT ?? 0), '127.0.0.1', done));
const origin = `http://localhost:${server.address().port}/`;

/** In the page before its own scripts: notes each scene in the first picture that shows it, and every picture that took long. */
function watch() {
  const log = window.lobby = { scenes: [], long: [], pictures: 0, films: {}, each: [] }; let last = '', before = 0;
  const look = (now) => {
    log.pictures += 1;
    log.each[Math.floor(now / 1000)] = (log.each[Math.floor(now / 1000)] ?? 0) + 1;
    if (before && now - before > 50) log.long.push([Math.round(now), Math.round(now - before)]);
    before = now;
    const frame = document.getElementById('frame'), on = [...(frame?.children ?? [])].filter((one) => one.classList.contains('is-on'));
    for (const one of on) if (one.tagName === 'VIDEO') { const { totalVideoFrames, droppedVideoFrames } = one.getVideoPlaybackQuality(); log.films[one.dataset.film] = [totalVideoFrames, droppedVideoFrames]; }
    const said = on.map((one) => `${one.tagName === 'VIDEO' ? 'film' : 'picture'} ${one.dataset.film} ${one.videoWidth || one.naturalWidth || 0}`).join(' + ') || 'nothing';
    if (said !== last) { log.scenes.push([+(now / 1000).toFixed(2), said, document.querySelector('.bl-home [data-caption]')?.textContent.slice(0, 20) ?? '']); last = said; window.lobbySaid?.(said); }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}

const page = await launch({ url: `${origin}build.json`, width, height, port: +(process.env.DEBUG_PORT ?? 9986), args: ['--headless=new', '--mute-audio', '--hide-scrollbars', `--force-device-scale-factor=${flags.scale ?? 2}`] });
try {
  const files = new Map(); let visit = 0;
  await page.send('Network.enable');
  if (flags.block) await page.send('Network.setBlockedURLs', { urls: [`*${flags.block}*`] });
  if (line) await page.send('Network.emulateNetworkConditions', { offline: false, latency: 20, downloadThroughput: line * 125000, uploadThroughput: line * 31250 });
  page.on('Network.requestWillBeSent', ({ requestId, request }) => files.set(requestId, { url: request.url.replace(origin, '/'), visit, bytes: 0 }));
  page.on('Network.dataReceived', ({ requestId, encodedDataLength }) => { const file = files.get(requestId); if (file) file.bytes += encodedDataLength; });
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${watch})();${flags.spot ? `localStorage.setItem('breakline.surf.v1', ${JSON.stringify(JSON.stringify({ spot: flags.spot, conditions: { swell: 'big', tide: 'mid', wind: 'calm', time: flags.time ?? 'midday' } }))});` : ''}` });
  const came = () => { const mine = [...files.values()].filter((file) => file.visit === visit), sum = (of) => +(mine.filter(of).reduce((all, { bytes }) => all + bytes, 0) / 1e6).toFixed(1); return { films: sum(({ url }) => url.endsWith('.mp4')), pictures: sum(({ url }) => /^\/films\/.*(webp|avif)$/.test(url)), rest: sum(({ url }) => !url.startsWith('/films/')) }; };
  const shot = async (name) => { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 }); writeFileSync(join(folder, `${name}.jpg`), Buffer.from(data, 'base64')); };
  for (visit = 1; visit <= (flags.twice ? 2 : 1); visit += 1) {
    const seen = []; let first;
    if (flags.film) {
      rmSync(join(folder, 'film'), { recursive: true, force: true }); mkdirSync(join(folder, 'film'), { recursive: true });
      page.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { void page.send('Page.screencastFrameAck', { sessionId }); first ??= metadata.timestamp; const name = join(folder, 'film', `seen-${String(seen.length).padStart(5, '0')}.jpg`); writeFileSync(name, Buffer.from(data, 'base64')); seen.push([metadata.timestamp - first, name]); });
      await page.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: width, maxHeight: height });
    }
    const from = Date.now(), at = () => (Date.now() - from) / 1000, marks = {};
    await page.send('Page.navigate', { url: `${origin}?menuLook=magazine` });
    const todo = String(flags.do ?? '').split('|').filter(Boolean).map((one) => { const i = one.indexOf(':'); return [+one.slice(0, i), one.slice(i + 1)]; });
    let scenes = 0, n = 0, ridden;
    while (at() < seconds) {
      const now = await page.eval(`window.lobby?.scenes.length ?? 0`).catch(() => 0);
      if (flags.shots && now > scenes) { for (let i = 0; i < 6; i += 1) { await shot(`${visit}-${String(now).padStart(2, '0')}-${i}`); await sleep(60); } }
      scenes = now;
      while (todo.length && at() > todo[0][0]) await page.eval(todo.shift()[1], true);
      if (flags.ride && !ridden && at() >= +flags.ride) {
        ridden = {}; await page.click('[data-tile]', 'Surf'); await sleep(900); await page.click('.bl-foot .bl-word', 'Paddle out');
        ridden.pressed = came(); await sleep(300); ridden.after = came();
        await page.waitFor(`document.getElementById('app').dataset.screen === 'ride' && document.getElementById('loading')?.classList.contains('is-hidden') !== false`, 60000); ridden.from = Math.ceil(await page.eval('performance.now() / 1000'));
      }
      for (const mark of [20, 60]) if (!marks[mark] && at() >= mark) marks[mark] = came();
      await sleep(n++ < 40 ? 50 : 100);
    }
    marks.end = came();
    if (ridden) { const each = (await page.eval('window.lobby.each')).slice(ridden.from + 1, -1); console.log(`ride: films ${ridden.pressed.films} MB at the press, ${ridden.after.films} a moment later, ${marks.end.films} at the end; pictures a second ${each.join(' ')}`); }
    const log = await page.eval(`({ ...window.lobby, sharp: document.getElementById('frame').dataset.sharp, ready: !document.getElementById('game-line') })`);
    writeFileSync(join(folder, `visit-${visit}.json`), JSON.stringify({ line, window: [width, height], marks, ...log, files: [...files.values()].filter((file) => file.visit === visit && file.url.startsWith('/films/')) }, null, 1));
    console.log(`visit ${visit}: ${JSON.stringify(marks)}; ${(log.pictures / seconds).toFixed(1)} pictures a second, ${log.long.length} over 50 ms; pictures of the films, and those left out: ${JSON.stringify(log.films)}`);
    console.log(`what this browser now says of the sharp films: ${await page.eval(`navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="hvc1.1.6.L150.B0"', width: 3840, height: 2160, bitrate: 10000000, framerate: 30 } }).then(({ supported, smooth, powerEfficient }) => JSON.stringify({ supported, smooth, powerEfficient }))`, true)}`);
    for (const [s, said, caption] of log.scenes) console.log(`${String(s).padStart(7)}  ${said}   "${caption}"`);
    if (flags.film) {
      await page.send('Page.stopScreencast');
      // What was seen, thirty times a second, for pack-film.
      const even = join(folder, 'film', 'even'); mkdirSync(even);
      for (let i = 0, k = 0; i < seconds * 30; i += 1) { while (k + 1 < seen.length && seen[k + 1][0] <= i / 30) k += 1; copyFileSync(seen[k][1], join(even, `${String(i).padStart(5, '0')}.jpg`)); }
      console.log(`${seen.length} pictures of the screen`);
    }
  }
} finally { await page.close(); server.close(); }
process.exit(0);
