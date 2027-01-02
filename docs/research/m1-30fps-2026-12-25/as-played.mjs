// A ride as a player comes into it (dev only): the page's own switches, the new menus, nothing warmed up, and every second by itself from the first picture after "Paddle out".
//   WAVE=7232 node docs/research/m1-30fps-2026-12-25/as-played.mjs <dist> <low|medium|high> <out.json> [--waves=big] [--limit=30] [--seconds=100] [--stand=45] [--window=1440x810] [--add='&pictureGuard=off'] [--shots=<prefix>] [--port=9478]
// `--hand=<file>:surf-r2,surf-l2`: from the first picture on a hand paddles in, stands up at the game's sign and rides, again after every fall (the pool's: tools/page-hand.ts in docs/research/pool-wave-2027-01-01, bundled).
// `--stand=45`: from the 45th second on a surfer is put standing on a wave, again a second after each fall (stand.mjs). Before that the surfer lies in the line-up, as after the menu.
// A picture counts when the page has really drawn it: the renderer's count of drawings moved and the page did not leave the picture out (`pictureHold.ts`).
// A sea that stops, and what the page says in red, stand in the file (`stopped`, `errors`) and in lines of their own; `--hang=10` stops it on purpose at that second, to see that.
// `--spot=pool --kind=training --time=sunset`: another place, its waves and its hour (else the Canyon at midday). `--price=5`: when the ride is counted, that many moments 3 s of sea apart are held, and each draws its own
// picture 60 times at full width, waiting for the card every time: the middle of them, ms a picture. `--last=<file.jpg>`: a picture of the end.
// `--pace=3`: and that many moments in which the held picture is drawn back to back and at 30 (and 60) a second, at full and at half the width, and timed as the picture guard's own clock does it
// (a fence, looked at between the page's tasks): does the time of a paced picture say what the picture costs?
// `--widths=1,0.85,0.72,0.61,0.5 --block=3`: the width isn't the guards' but changes every 3 s, in a new order each round: what a width does to the same waves. The picture guard still gives its breaths.
// `--fence`: a fence behind every picture, looked at between the page's tasks: when the card is through with it, ms after the page's last command (column 1), and when that was (column 10).
// `--try='{"free":true}'`: `window.TRY` for a trial build that reads it.
// `--screen=100`: the page is called as on a screen of that many pictures a second, by a clock of its own (the browser can't slow it down then, as it does where the card is far behind). For the loop's sake, not for speeds.
// `--beside`: no measurement but a search for a fault: beside whatever else works, without the machine's turn.
// Real FPS of a second = pictures drawn in it times the sea's speed (at most 1). It is slow under 85 % of the limit. `seconds.mjs` reads the file it writes.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { CHANCE, HEADLESS, WAVE, holdRides, serve, settingsOf, takeTurn } from './lib.mjs';
import { STAND } from './stand.mjs';

/** Who else works on the machine: everything over a quarter of a core that is not this browser. */
const busy = () => execFileSync('ps', ['-Ao', '%cpu=,command='], { encoding: 'utf8' }).split('\n').filter((l) => parseFloat(l) > 25 && !/Google Chrome|^ *[\d.]+ ps /.test(l)).map((l) => `${parseFloat(l).toFixed(0)} % ${l.trim().replace(/^[\d.]+ +/, '').split(' ').slice(0, 3).map((w) => w.replace(/.*\//, '')).join(' ')}`).join(', ') || 'nobody';

/** The builders' programs that do not run through `quiet.mjs`: asleep while a ride is counted, the ones that begin meanwhile too. */
const asleep = new Set();
const lull = () => {
  const all = execFileSync('ps', ['-Ao', 'pid=,ppid=,command='], { encoding: 'utf8' }).split('\n').map((l) => l.match(/^ *(\d+) +(\d+) (.*)$/)).filter(Boolean).map(([, pid, parent, command]) => ({ pid: Number(pid), parent: Number(parent), command })), by = new Map(all.map((p) => [p.pid, p]));
  const guarded = (p) => p !== undefined && (/\/quiet\.mjs /.test(p.command) || guarded(by.get(p.parent)));
  for (const p of all) if (/^[^ ]*node .*(scratchpad\/(step-cure|wall-cure)\/|\/tsc( |$)|\/vitest\/)/.test(p.command) && !guarded(p) && !asleep.has(p.pid)) try { process.kill(p.pid, 'SIGSTOP'); asleep.add(p.pid); } catch { /* it has ended */ }
};
const wake = () => { for (const pid of asleep) try { process.kill(pid, 'SIGCONT'); } catch { /* it has ended */ } asleep.clear(); };
process.on('exit', wake); for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(event, () => { wake(); process.exit(1); });

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [DIST, PRESET, OUT] = argv.filter((a) => !a.startsWith('--')), [width, height] = (flags.window ?? '1440x810').split('x').map(Number), total = Number(flags.seconds ?? 100), limit = Number(flags.limit ?? (PRESET === 'medium' ? 30 : 60)), port = Number(flags.port ?? 9478);
const HOOK = `(() => { const L = window.__played = { rows: [], begun: 0, errors: [] }, raf = window.requestAnimationFrame.bind(window), red = console.error.bind(console);
  const heard = (...said) => { if (L.begun && L.errors.length < 20) L.errors.push(((performance.now() - L.begun) / 1000).toFixed(1) + ' s: ' + said.map(String).join(' ').slice(0, 700)); };
  console.error = (...said) => { heard(...said); red(...said); }; window.addEventListener('error', (event) => heard(event.message, event.filename, event.lineno, event.colno));
  const stand = () => { const s = window.breaklineDiagnostics?.mode?.host?.snapshot?.status; if (L.standing && s) window.__stand.stand(s); return s; };
  // Another width every few seconds (\`--widths\`): the guards run on, but what they say of the size is not heard.
  L.vary = (widths, ms) => {
    let last = 1, want = 1, round = -1, order = []; const G = window.breaklinePictureGuard, S = window.breaklineSeaGuard, real = G.frame; S.frame = () => false; L.full = window.breaklineDiagnostics.renderer.domElement.width;
    const now = () => { const k = Math.floor(Math.max(0, performance.now() - L.begun) / ms), r = Math.floor(k / widths.length); if (r !== round) { round = r; order = [...widths].map((w, i) => [Math.sin(1e4 * (r * 7.13 + i * 3.77 + 1)) % 1, w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); } return order[k % widths.length]; };
    // (Where the guard stands aside its drawScale counts, not its scale; and it would hand its size to the guard of the sea.)
    for (const size of ['scale', 'drawScale']) Object.defineProperty(G, size, { get: () => want, set() {} }); S.goOnFrom = () => false;
    G.frame = function (sample) { real.call(this, sample); want = L.begun ? now() : 1; if (want === last) return false; last = want; return true; };
  };
  // A fence behind every picture (\`--fence\`).
  let gl, waiting = []; const channel = new MessageChannel(), look = () => { const t = performance.now(); while (waiting.length && gl.getSyncParameter(waiting[0].sync, gl.SYNC_STATUS) === gl.SIGNALED) { const f = waiting.shift(); gl.deleteSync(f.sync); f.row[1] = +(t - f.from).toFixed(1); f.row[10] = +t.toFixed(1); } if (waiting.length) channel.port2.postMessage(0); };
  channel.port1.onmessage = look;
  const fence = (row) => { gl ??= window.breaklineDiagnostics.renderer.getContext(); const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); waiting.push({ sync, from: performance.now(), row }); if (waiting.length === 1) channel.port2.postMessage(0); };
  window.requestAnimationFrame = (callback) => raf((time) => {
    const info = window.breaklineDiagnostics?.renderer?.info?.render, frame = info?.frame, left = window.breaklinePictureHold?.leftOut ?? 0, from = performance.now(); callback(time);
    if (!info || !L.begun) return; const second = Math.floor((time - L.begun) / 1000); if (second >= 0) (L.calls ??= [])[second] = (L.calls[second] ?? 0) + 1; const s = stand(), out = window.breaklinePictureHold?.leftOut ?? 0; if (!s) return;
    if (out > left || info.frame === frame) { L.left = (L.left ?? 0) + (out > left ? 1 : 0); return; }
    const R = window.breaklineDiagnostics.renderer;
    L.rows.push([Math.round(time), 0, +(performance.now() - from).toFixed(1), Math.round(info.triangles / 1000), info.calls, +s.seaTime.toFixed(3), +(s.pipelineMs?.total ?? 0).toFixed(1), +(s.pipelineMs?.deviceMap ?? 0).toFixed(1), Math.round(100 * R.domElement.width / (L.full ??= R.domElement.width)), s.ride?.phase === 'standing' ? 1 : 0]);
    if (L.fence) fence(L.rows.at(-1));
  }); })();`;
/** A screen of another rate (`--screen`): the page's callbacks at even times of it, in place of the browser's own. */
const screenOf = (hz) => `(() => { const P = 1000 / ${hz}, channel = new MessageChannel(); let waiting = [], next = 0, id = 0, asked = false;
  const later = () => { if (asked) return; asked = true; const left = next - performance.now(); if (left > 3) setTimeout(() => channel.port2.postMessage(0), left - 2.5); else channel.port2.postMessage(0); };
  channel.port1.onmessage = () => { asked = false; const now = performance.now(); if (now < next) { later(); return; } const at = next + P * Math.floor((now - next) / P); next = at + P; const list = waiting; waiting = []; for (const w of list) if (!w.off) w.callback(at); if (waiting.length) later(); };
  window.requestAnimationFrame = (callback) => { if (!next) next = performance.now() + P; waiting.push({ id: ++id, callback }); later(); return id; };
  window.cancelAnimationFrame = (n) => { for (const w of waiting) if (w.id === n) w.off = true; };
})();`;
/** `--hang=10`: the workers put into an endless loop at that second, to see that a sea that stops is told (never a measurement). */
async function hang(page) {
  page.on('Target.attachedToTarget', ({ sessionId }) => page.socket.send(JSON.stringify({ id: ++page.id, method: 'Runtime.evaluate', params: { expression: 'setTimeout(function stuck() { for (;;) {} })' }, sessionId })));
  await page.send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true }); await sleep(300);
  await page.send('Target.setAutoAttach', { autoAttach: false, waitForDebuggerOnStart: false, flatten: true });
}
const PRICE = String.raw`(() => {
  const D = window.breaklineDiagnostics, R = D.renderer, gl = R.getContext(), px = new Uint8Array(4), wait = (ms) => new Promise((done) => setTimeout(done, ms)), raf = window.requestAnimationFrame, mid = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)]; let held = false, parked;
  window.requestAnimationFrame = (f) => { if (held) { parked = f; return 0; } return raf(f); };
  const picture = () => { const t = performance.now(); D.render(0); const work = performance.now() - t; R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [work, performance.now() - t]; };
  window.__price = async (sea) => {
    while (D.mode.host.snapshot.status.seaTime < sea) await wait(4);
    held = true; for (let k = 0; k < 40 && !parked; k += 1) await wait(25); await wait(300);
    const ratio = R.getPixelRatio(), v = []; R.setPixelRatio(1); for (let k = 0; k < 70; k += 1) { const p = picture(); if (k > 9) v.push(p); }
    const out = { sea: +D.mode.host.snapshot.status.seaTime.toFixed(2), ratio: +ratio.toFixed(2), wide: gl.drawingBufferWidth, work: +mid(v.map((p) => p[0])).toFixed(2), whole: +mid(v.map((p) => p[1])).toFixed(2) };
    R.setPixelRatio(ratio); held = false; const f = parked; parked = undefined; if (f) raf(f); return out;
  };
})();`;
const PACE = String.raw`(() => {
  const D = window.breaklineDiagnostics, R = D.renderer, gl = R.getContext(), wait = (ms) => new Promise((done) => setTimeout(done, ms)), raf = window.requestAnimationFrame, mid = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)]; let held = false, parked, look;
  window.requestAnimationFrame = (f) => { if (held) { parked = f; return 0; } return raf(f); };
  const channel = new MessageChannel(); channel.port1.onmessage = () => look?.(); const frame = () => new Promise((done) => raf(done));
  const timed = () => new Promise((done) => {
    D.render(0); const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); const from = performance.now();
    look = () => { if (gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) { gl.deleteSync(sync); look = undefined; done(performance.now() - from); } else channel.port2.postMessage(0); }; channel.port2.postMessage(0);
  });
  // every: 0 one after the other, 2 every second picture of a screen of 60 (30 a second), 1 every one
  const block = async (size, every) => {
    R.setPixelRatio(size); const v = [], came = []; let last = -Infinity;
    for (let k = 0; k < 45; k += 1) { if (every) { let t; do t = await frame(); while (t - last < (every - 0.5) * 1000 / 60); last = t; } came.push(performance.now()); v.push(await timed()); }
    return { ms: mid(v.slice(12)), gap: (came.at(-1) - came[12]) / (came.length - 13) };
  };
  window.__pace = async (sea) => {
    while (D.mode.host.snapshot.status.seaTime < sea) await wait(4);
    held = true; for (let k = 0; k < 40 && !parked; k += 1) await wait(25); await wait(300);
    const ratio = R.getPixelRatio(), kinds = [[1, 0], [1, 2], [0.5, 0], [0.5, 2], [0.5, 1]], all = {};
    for (const [size, every] of [...kinds, ...[...kinds].reverse()]) (all[size + (every ? ' at ' + 60 / every : ' back to back')] ??= []).push(await block(size, every));
    const out = { sea: +D.mode.host.snapshot.status.seaTime.toFixed(2) }; for (const [name, v] of Object.entries(all)) out[name] = v.map((b) => +b.ms.toFixed(1) + ' (every ' + b.gap.toFixed(1) + ')');
    R.setPixelRatio(ratio); held = false; const f = parked; parked = undefined; if (f) raf(f); return out;
  };
})();`;
const give = flags.beside ? () => {} : takeTurn('as played'), server = await serve(resolve(DIST)); let rides = { release: give };
const page = await launch({ url: `${server.origin}build.json`, width, height, port, args: ['--mute-audio', ...HEADLESS] });
const screen = (name) => page.waitFor(`document.querySelector('#app')?.dataset.screen === ${JSON.stringify(name)}`, 120000), press = (what) => page.eval(`(() => { const b = ${what}; b.click(); return true; })()`);
const words = (text) => `[...document.querySelectorAll('#ui button')].find((b) => b.textContent.includes(${JSON.stringify(text)}))`;
try {
  if (flags.screen) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: screenOf(Number(flags.screen)) });
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `${CHANCE}\n${HOOK}` });
  if (flags.try) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.TRY = ${flags.try};` });
  const saved = settingsOf({ preset: PRESET, graphics: { frameLimit: limit } });
  await page.eval(`localStorage.clear(); localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(saved))}); location.href = ${JSON.stringify(`${server.origin}?diagnostics${flags.add ?? ''}`)}; true`).catch(() => {});
  await sleep(800); await screen('menu'); await page.waitFor(`!document.getElementById('game-line')`, 120000);
  await press(`document.querySelector('[data-tile="surf"]')`); await screen('surf'); await sleep(500);
  if (await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== (flags.spot ?? 'canyon')) { await press(words('Next:')); await sleep(300); }
  for (const key of [flags.kind && `waves:${flags.kind}`, `swell:${flags.waves ?? 'big'}`, flags.time && `time:${flags.time}`]) if (key && await page.eval(`!!document.querySelector('[data-focus-key="${key}"]')`)) { await press(`document.querySelector('[data-focus-key="${key}"]')`); await sleep(500); }
  if (!flags.beside) { rides = holdRides(Math.ceil(total / 60) + 1, give); lull(); } await sleep(1500);
  // About one fresh browser in six without a window calls the page 30 times a second until a real mouse move comes (the other computer, 31 December).
  for (const x of [400, 420, 440]) { await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y: 300 }); await sleep(60); }
  await press(words('Paddle out')); await screen('ride');
  await page.waitFor(`document.getElementById('loading').classList.contains('is-hidden') && window.breaklinePhysical?.host?.snapshot.status.ride`, 120000);
  if (flags.widths) await page.eval(`window.__played.vary([${flags.widths}], ${1000 * Number(flags.block ?? 3)}); true`);
  if (flags.fence) await page.eval('window.__played.fence = true');
  await page.eval('window.__played.begun = performance.now(); true'); if (flags.hand) { const [file, names] = flags.hand.split(':'); await page.eval(`${readFileSync(file, 'utf8')}; window.__hand.begin(${JSON.stringify(names.split(','))}, ${Number(flags.way ?? (flags.spot === 'pool' ? 1 : -1))}); true`); } const start = Date.now(); let standing = false, shot = 0, looked = 0, hung = false; const loads = [];
  const { config } = await page.eval(`(() => { const c = window.breaklinePhysical.host.config; return { config: { spot: c.spot, seed: c.seed, foamEngine: c.foamEngine } }; })()`);
  while (Date.now() - start < total * 1000) {
    if (!standing && flags.stand && Date.now() - start > 1000 * Number(flags.stand)) { await page.eval(`${STAND} window.__played.standing = true`); standing = true; }
    if (flags.shots && [3, 12, 25, 40, 60, 80][shot] * 1000 < Date.now() - start) { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(`${flags.shots}-${shot}.jpg`, Buffer.from(data, 'base64')); shot += 1; }
    if (!flags.beside && Date.now() - looked > 5000) { looked = Date.now(); lull(); }
    if (flags.hang && !hung && Date.now() - start > 1000 * Number(flags.hang)) { hung = true; await hang(page); }
    if (loads.length < (Date.now() - start) / 15000 && Date.now() - start > 8000) loads.push(busy());
    await sleep(250);
  }
  const played = await page.eval('(() => { const L = window.__played; L.begun = 0; return { rows: L.rows, left: L.left ?? 0, full: L.full, calls: L.calls, errors: L.errors, guard: globalThis.breaklinePictureGuard?.history ?? null, seaGuard: globalThis.breaklineSeaGuard?.level ?? null }; })()'), prices = []; const ends = played.rows.at(-1)[5];
  if (flags.price) { await page.eval(PRICE); for (let k = 1; k <= Number(flags.price); k += 1) prices.push(await page.eval(`window.__price(${ends + 3 * k})`)); }
  const paces = []; if (flags.pace) { await page.eval(PACE); const from = await page.eval('window.breaklineDiagnostics.mode.host.snapshot.status.seaTime'); for (let k = 1; k <= Number(flags.pace); k += 1) { paces.push(await page.eval(`window.__pace(${from + 4 * k})`)); console.log(`held at two paces, ms a picture: ${JSON.stringify(paces.at(-1))}`); } }
  if (flags.last) { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); writeFileSync(flags.last, Buffer.from(data, 'base64')); }
  rides.release(); wake();
  const last = played.rows.at(-1), since = played.rows.find((r) => r[5] === last[5]), stopped = last[0] - since[0] > 3000 ? { second: +((since[0] - played.rows[0][0]) / 1000).toFixed(1), sea: last[5], broke: await page.eval('String(window.breaklineDiagnostics.mode.host.broke?.message ?? "")'), ride: await page.eval('(() => { const { ride, board } = window.breaklineDiagnostics.mode.host.snapshot.status; return JSON.stringify({ ride, board }, (key, value) => typeof value === "number" ? +value.toPrecision(6) : ArrayBuffer.isView(value) || (Array.isArray(value) && value.length > 12) ? undefined : value).slice(0, 4000); })()') } : undefined;
  writeFileSync(OUT, `${JSON.stringify({ arm: PRESET, wave: WAVE, waves: flags.waves ?? 'big', limit, add: flags.add ?? '', try: flags.try, window: [width, height], stand: flags.stand, config, full: played.full, leftOut: played.left, calls: played.calls, guard: played.guard, seaGuard: played.seaGuard, loads, errors: played.errors, stopped, spot: flags.spot, kind: flags.kind, time: flags.time, prices, paces, rows: played.rows })}\n`);
  const { rows } = played, span = (rows.at(-1)[0] - rows[0][0]) / 1000;
  console.log(`${PRESET}, ${JSON.stringify(config)}, ${span.toFixed(0)} s, ${(rows.length / span).toFixed(1)} pictures a second, ${played.left} left out, the page called ${played.calls.slice(0, 3).join(', ')} times in the first seconds, the full picture ${played.full} wide; beside it: ${loads.join(' / ').slice(0, 200)}`);
  if (prices.length) console.log(`a held picture, ${prices[0].wide} wide: ${prices.map((p) => `${p.whole} ms (the page ${p.work}) at sea second ${p.sea}`).join('; ')}`);
  if (stopped) console.log(`THE SEA STOOD STILL from second ${stopped.second} on, at sea second ${stopped.sea}: ${stopped.broke || 'no word of an error'}`);
  for (const said of played.errors) console.log(`SAID IN RED at ${said}`);
} catch (error) { console.log('STOPPED', error.message); process.exitCode = 1; } finally { await page.close(); server.close?.(); rides.release(); wake(); }
process.exit();
