// A long stretch of the real game, two seconds a line (dev only): the sea's speed, each picture's time on the card, its corners and draws.
//   node docs/research/m1-30fps-2026-12-25/long.mjs <arms.json> <arm> <ride|walk> <out.json> [--seconds=95] [--stand] [--as=1.4x1.25] [--dir=dist]
// `--stand` puts a standing surfer on a wave and again a second after each fall (stand.mjs); without it the surfer lies in the line-up and nobody rides.
// `--waves=Big`: the size of the waves on the spot's card (Medium without it). `WAVE=1000 node …`: another wave than 7232 (the game draws one of 9999 by chance).
// `--page=<file.js>`: run in the page once the ride has begun (hold-one.js); what it returns is printed.
// `--led`, with `walk`: nobody presses the arrows, the page's own script leads the walker (beach-path.js); what it writes into `window.__led` is kept.
// `--as=processor x card` plays it as a weaker computer: 1.4x1.25 is a processor 1.4 times slower and a card 1.25 times weaker, about a common
// Windows laptop beside an M1. Chrome slows the page (`Emulation.setCPUThrottlingRate`); that does not reach a worker, so the sea's worker waits after
// each stretch of its own work. The card gets work of its own with every picture and every water step: (card - 1) times what they cost here in the first
// three seconds, so a dearer picture later in the ride gets no more. Left out: a slower memory, a browser without WebGPU, a card that
// lowers its speed when it is hot, another system's drivers. The slowing itself is in weaker.mjs.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { HEADLESS, WAVE, holdRides, settingsOf, takeTurn } from './lib.mjs';
import { STAND } from './stand.mjs';
import { IN_PAGE, WATER_MS, at, busy, ownPicture, serveWeaker, weaken } from './weaker.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [ARMS, NAME, PLACE, OUT] = argv.filter((a) => !a.startsWith('--'));
const arm = JSON.parse(readFileSync(ARMS, 'utf8')).find((a) => a.name === NAME);
const dir = resolve(flags.dir ?? arm.dir ?? 'dist');
const [processor, card] = (flags.as ?? '1x1').split('x').map(Number);
const total = Number(flags.seconds ?? 95);
const server = await serveWeaker(dir), ORIGIN = server.origin;
const give = takeTurn('long');
let rides = { release: give };
const page = await launch({ url: `${ORIGIN}build.json`, width: 1440, height: 810, port: 9476, args: ['--mute-audio', ...HEADLESS] });
const onScreen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000);
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: IN_PAGE });
  // What a worker says when it breaks: after its start the game itself doesn't pass it on (`WorkerSurfZone`, 30 December 2026: a ride's sea stood still without a word).
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `{ const Own = window.Worker, told = (window.__broken = []), began = performance.now(); window.Worker = class extends Own { constructor(...given) { super(...given); this.addEventListener('error', (e) => told.push([Math.round(performance.now() - began), 'worker', String(e.message), String(e.filename).split('/').pop() + ':' + e.lineno])); } }; addEventListener('error', (e) => told.push([Math.round(performance.now() - began), 'page', String(e.message)])); addEventListener('unhandledrejection', (e) => told.push([Math.round(performance.now() - began), 'promise', String(e.reason)])); }` });
  await page.eval(`localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(arm.saved ?? settingsOf(arm)))}); location.href = ${JSON.stringify(`${ORIGIN}?diagnostics&${arm.address.replace(/^\?/, '')}`)}; true`).catch(() => {});
  await sleep(1200);
  await page.waitFor(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 120000);
  await page.click('.tile', 'Surf'); await onScreen('surf'); await sleep(400);
  await page.click('.spot-card', 'Canyon'); await sleep(200); await page.click('.segmented button', flags.waves ?? 'Medium'); await sleep(200);
  if (PLACE === 'walk') { await page.click('button', 'Walk the beach'); await onScreen('beach'); } else { await page.click('.button-primary', 'Paddle out'); await onScreen('ride'); }
  await page.waitFor(`!document.querySelector('.is-scene-pending')`, 120000); await sleep(6000);
  if ('stand' in flags) await page.eval(`${STAND} window.__weak.standing = true`);
  for (const file of (flags.page ?? '').split(',').filter(Boolean)) console.log('page script:', JSON.stringify(await page.eval(`(async () => { ${readFileSync(file, 'utf8')} })()`)));
  rides = holdRides(Math.ceil(total / 60) + 1, give);
  if (processor > 1 || card > 1) {
    const cost = await ownPicture(page, sleep), { own } = cost;
    await weaken(page, processor, card, cost);
    console.log(`as a computer with a processor ${processor} times slower and a card ${card} times weaker: ${((card - 1) * own).toFixed(1)} ms more a picture, ${((card - 1) * WATER_MS).toFixed(1)} ms more a water step`); await sleep(2000);
  }
  // The walk goes round a square, 2.5 s a side.
  const KEYS = [['ArrowUp', 38], ['ArrowRight', 39], ['ArrowDown', 40], ['ArrowLeft', 37]];
  let side = 0, walking = PLACE === 'walk' && !('led' in flags);
  const key = (type, [code, n]) => page.send('Input.dispatchKeyEvent', { type, code, key: code, windowsVirtualKeyCode: n });
  const square = (async () => { while (walking) { await key('keyDown', KEYS[side]); await sleep(2500); await key('keyUp', KEYS[side]); side = (side + 1) % 4; } })();
  await page.eval('(() => { const K = window.__weak; K.tell({ fresh: true }); K.on = true; return true; })()');
  // `--trace=<sea second>x<seconds>:<file>`: what the browser itself does in that time, thread by thread (Chrome's own trace, read with trace.py).
  const traced = (async () => {
    if (!flags.trace) return;
    const [, from, long, file] = flags.trace.match(/^([\d.]+)x([\d.]+):(.+)$/);
    while (await page.eval('window.breaklineDiagnostics.mode.host.snapshot.status.seaTime') < Number(from)) await sleep(400);
    await page.send('Tracing.start', { transferMode: 'ReturnAsStream', traceConfig: { recordMode: 'recordUntilFull', traceBufferSizeInKb: 300000, includedCategories: ['toplevel', 'gpu', 'gpu.dawn', 'gpu.angle', 'viz', 'cc', 'blink.user_timing', 'devtools.timeline', 'disabled-by-default-gpu.service', 'disabled-by-default-gpu.dawn', 'disabled-by-default-toplevel.flow'].slice(0, flags.fine ? 11 : 8) } });
    const zero = await page.eval('(() => { performance.mark("trace begins"); return performance.now(); })()'); await sleep(1000 * Number(long));
    const done = new Promise((over) => page.on('Tracing.tracingComplete', over)); await page.send('Tracing.end'); const { stream } = await done;
    writeFileSync(file, ''); for (;;) { const part = await page.send('IO.read', { handle: stream, size: 1 << 20 }); appendFileSync(file, part.base64Encoded ? Buffer.from(part.data, 'base64') : part.data); if (part.eof) break; }
    await page.send('IO.close', { handle: stream }); console.log(`traced ${long} s from sea second ${from}, page clock ${zero.toFixed(1)}: ${file}`);
  })();
  // `--worker=<sea second>x<seconds>:<file>`: what the sea's worker does in that time, function by function and with the time of each sample (a build made with
  // `--minify false` has the names; read with worker.py). It costs the worker a few per cent, so the ride itself is not one for the tables.
  const watched = (async () => {
    if (!flags.worker) return;
    const [, from, long, file] = flags.worker.match(/^([\d.]+)x([\d.]+):(.+)$/), found = [];
    page.on('Target.attachedToTarget', ({ sessionId, targetInfo }) => found.push({ sessionId, ...targetInfo }));
    await page.send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
    const ask = (sessionId, method, params = {}) => new Promise((resolve, reject) => { const id = ++page.id; page.pending.set(id, { resolve, reject, method }); page.socket.send(JSON.stringify({ id, method, params, sessionId })); });
    await sleep(500); console.log('workers:', found.map((w) => `${w.type} ${w.url.split('/').pop()}`).join(', '));
    for (const w of found) { await ask(w.sessionId, 'Profiler.enable'); await ask(w.sessionId, 'Profiler.setSamplingInterval', { interval: 200 }); }
    while (await page.eval('window.breaklineDiagnostics.mode.host.snapshot.status.seaTime') < Number(from)) await sleep(200);
    const sea = []; for (const w of found) await ask(w.sessionId, 'Profiler.start');
    for (const until = Date.now() + 1000 * Number(long); Date.now() < until;) { sea.push(await page.eval('[performance.now(), window.breaklineDiagnostics.mode.host.snapshot.status.seaTime]')); await sleep(200); }
    const out = []; for (const w of found) { const at = await page.eval('performance.now()'), { profile } = await ask(w.sessionId, 'Profiler.stop'); out.push({ url: w.url, stopped: at, profile }); }
    writeFileSync(file, JSON.stringify({ sea, workers: out })); console.log(`watched the worker for ${long} s from sea second ${from}: ${file}`);
  })().catch((error) => console.log('the worker was not watched:', error.message));
  const speed = [], start = Date.now(); while (Date.now() - start < total * 1000) { speed.push([Math.round((Date.now() - start) / 1000), ...(await page.eval('window.__weak.fixed()')), busy()]); await sleep(9000); } speed.push([Math.round((Date.now() - start) / 1000), ...(await page.eval('window.__weak.fixed()')), busy()]);
  console.log('the same fixed work, ms (card, processor):'); for (const [t, card, cpu, others] of speed) console.log(`  ${String(t).padStart(3)} s  card ${card}  processor ${cpu}  ${others}`);
  await traced; await watched;
  const r = await page.eval('(() => { const K = window.__weak; K.on = false; K.standing = false; return { pictures: K.pictures, marks: K.marks, placed: window.__stand?.placed, led: window.__led, leftOut: window.breaklinePictureHold?.leftOut, broken: window.__broken }; })()');
  // The worker's diary of the same time, on the page's clock.
  const diary = await page.eval('new Promise((done) => { const c = new BroadcastChannel("weaker"); c.onmessage = (e) => { if (!e.data.diary) return; const d = e.data.diary; for (let i = 1; i < d.length; i += 3) d[i] = +(d[i] - performance.timeOrigin).toFixed(1); done(d); }; c.postMessage({ give: true }); setTimeout(() => done([]), 3000); })');
  const rows = r.pictures;
  walking = false; await square; rides.release();
  writeFileSync(OUT, `${JSON.stringify({ arm: NAME, wave: WAVE, place: PLACE, as: `${processor}x${card}`, address: arm.address, preset: arm.preset, graphics: arm.graphics, stand: 'stand' in flags, placed: r.placed, led: r.led, broken: r.broken, page: flags.page, leftOut: r.leftOut, speed, marks: r.marks, diary, rows })}\n`);
  if (r.broken?.length) console.log('BROKEN', JSON.stringify(r.broken).slice(0, 700));
  // Two seconds a line.
  const by = new Map(); for (const p of rows) { const k = Math.floor((p[0] - rows[0][0]) / 2000); (by.get(k) ?? by.set(k, []).get(k)).push(p); }
  for (const [k, ps] of by) { const col = (i, f = 0.5) => at(ps.map((p) => p[i]), f); const sea = (ps.at(-1)[5] - ps[0][5]) / ((ps.at(-1)[0] - ps[0][0]) / 1000); console.log(`${String(k * 2).padStart(3)} s  sea second ${ps[0][5].toFixed(0).padStart(3)}  sea ${sea.toFixed(2)}  picture ${String(col(1)).padStart(5)} (${col(1, 0.9)})  page ${col(2)}  corners ${col(3)}k  draws ${col(4)}  step ${col(6)} wait ${col(7)}  pictures ${ps.length}  size ${col(8)} %`); }
  const first = rows[0], last = rows.at(-1); const wall = (last[0] - first[0]) / 1000; const gaps = rows.slice(1).map((p, i) => p[0] - rows[i][0]).sort((a, b) => b - a), worst = gaps.slice(0, Math.max(1, Math.round(gaps.length / 100)));
  const sizes = {}; for (const p of rows) sizes[p[8]] = (sizes[p[8]] ?? 0) + 1;
  console.log(`whole run: ${wall.toFixed(0)} s, sea ${((last[5] - first[5]) / wall).toFixed(3)}, pictures a second ${((rows.length - 1) / wall).toFixed(1)} (slowest 1 %: ${((1000 * worst.length) / worst.reduce((a, b) => a + b, 0)).toFixed(1)}), picture ${at(rows.map((p) => p[1]), 0.5)} (${at(rows.map((p) => p[1]), 0.95)}) ms, sizes ${Object.entries(sizes).map(([k, n]) => `${k} %: ${(100 * n / rows.length).toFixed(0)} % of the time`).join(', ')}${'stand' in flags ? `, somebody stands ${(100 * rows.filter((p) => p[9]).length / rows.length).toFixed(0)} % of the time, put on a wave ${r.placed.length} times` : ''}`);
} catch (error) { console.log('STOPPED', error.message); } finally { await page.close(); server.close(); rides.release(); }
process.exit(0);
