// Makes the films behind the menus from the game itself: one for each break and hour, and its still.
//   node docs/style/tools/menu-films.mjs <folder of a built game> [names] [--out=public/films] [--sheets=<folder>] [--keep=<folder>] [--port=9500]
// Names: canyon-dawn canyon-midday canyon-sunset pool-dawn pool-midday pool-sunset. None: all six. `node_modules` is needed, and Chrome.
// It serves the folder itself, plays the game in one hidden Chrome and leaves nothing behind. The page's settings, the sea's number, the place and the camera are
// written below, so the same command makes the same films on another day.
// The game's clock stands still. For each picture the sea takes one step of 1/60 s, and the picture waits until that step has come, however slow the machine is.
// 30 pictures a second make that exactly half speed, and even. (With 24 the sea would go 1, 1, 1, 2 steps from picture to picture.)
//   --find[=120]  makes no film: it lets the sea run for so many seconds and tells where waves break. For when the waves have changed: write the best line into WAVES.
//   --sheets      a sheet for each film: 12 pictures out of the finished film, and its last and first picture side by side.
//   --keep        keeps the single pictures there.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { serveDist } from '../../../scripts/browser/dist-server.mjs';
import { writeLoop } from './film-loop.mjs';

const WIDTH = 1920, HEIGHT = 1080, RATE = 30, STEP = 1 / 60, FADE = 30, LARGEST = 4.5e6, LARGEST_STILL = 150e3;
/** The game draws larger than the film, so that fine lines on the water don't flicker. */
const FINER = 1.5;
/** Seconds of the sea that are drawn before the first picture, so that the foam has come. */
const BEFORE = 10;

/** The waves: `from`, the sea's time at the first picture, s; `x` and `z`, where the breaking point is then, m, how fast it goes and how that changes. */
const WAVES = {
  canyon: { from: 240.74, x: [35, -7.27, 0], z: [-124, 6.67, 0] },
  pool: { from: 0, x: [0, 0, 0], z: [0, 0, 0] },
};
/** Where --find begins to look for a wave, m, and which way it breaks, m/s. */
const PLACES = { canyon: { at: [43, -132], go: [-6.9, 6.25] }, pool: { at: [31, -158], go: [-5.1, 4.1] } };
/** The cameras: beside the breaking point p, low over the water, and going with it. The horizon is always at the same height of the picture. */
const CAMERAS = {
  near: (p) => level([p.x - 15, 1.35, p.z + 14], [p.x + 4, p.z - 2], 36),
  far: (p) => level([p.x - 20, 1.3, p.z + 11], [p.x + 5, p.z - 2], 30),
  lip: (p) => level([p.x - 11, 1, p.z + 7], [p.x + 5, p.z], 30),
  tube: (p) => level([p.x - 9.5, 2, p.z + 11], [p.x + 7, p.z - 1], 46),
};
/** What is pressed in the menus, the light, the camera and the seconds of film. */
const canyon = (hour, camera) => ({ spot: 'canyon', press: ['Big', 'Mid', 'Offshore', hour], bigWaveLight: hour === 'Midday', camera, seconds: 12 });
const pool = (hour) => ({ spot: 'pool', press: ['Peeling tube', '1.8 m', hour], bigWaveLight: true, camera: 'tube', seconds: 12 });
const FILMS = {
  'canyon-dawn': canyon('Dawn', 'lip'), 'canyon-midday': canyon('Midday', 'near'), 'canyon-sunset': canyon('Sunset', 'far'),
  'pool-dawn': pool('Dawn'), 'pool-midday': pool('Midday'), 'pool-sunset': pool('Sunset'),
};
const CARDS = { canyon: 'Canyon', pool: 'Wave Pool' };

/** A camera at `eye` that looks towards x, z, with the horizon at 58 % of the picture's height, counted from the top. */
function level(eye, [x, z], fov) {
  const far = Math.hypot(x - eye[0], z - eye[2]);
  return { eye, at: [x, eye[1] + far * 0.17 * Math.tan(fov * Math.PI / 360), z], fov };
}
const along = ([a, b, c], t) => a + b * t + c * t * t;

/** In the page, before the game: chance is the same each time and gives sea 7232; and the game's clock can be stopped. */
const BEFORE_THE_GAME = `(() => {
  let a = 0x5eed, names = 0, menu = true;
  for (const kind of ['pointerdown', 'click']) addEventListener(kind, () => { menu = false; }, { capture: true, once: true });
  Math.random = () => {
    if (menu) return (7232 - 1 + 0.1) / 9999 + (names++ % 300000) / 4294967296;
    a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const next = requestAnimationFrame.bind(window); window.stopped = false;
  window.requestAnimationFrame = (draw) => next((time) => { if (!window.stopped) draw(time); });
})();`;

/** In the page, on the water: stops the clock, takes the surfer out of the picture, and makes `film`. */
const ON_THE_WATER = async (width, height, finer) => {
  window.stopped = true;
  const game = window.breaklineDiagnostics, { mode } = game, { host } = mode;
  for (const thing of [mode.surfer.group, mode.board, mode.leash.object]) thing.traverse((part) => part.layers.set(31));
  game.resize(width * finer, height * finer);
  const camera = mode.camera.camera.clone(), paper = document.createElement('canvas'), ink = paper.getContext('2d');
  paper.width = width; paper.height = height; ink.imageSmoothingQuality = 'high'; camera.layers.set(0);
  const look = ({ eye, at, fov }) => { camera.position.set(...eye); camera.up.set(0, 1, 0); camera.fov = fov; camera.aspect = width / height; camera.near = 0.1; camera.updateProjectionMatrix(); camera.lookAt(...at); camera.updateMatrixWorld(true); };
  /** Until every step that was asked for is here. A sea that has stopped stops the tool, and never lets a picture pass. */
  const arrive = async () => { const begun = Date.now(); while (host.outstandingSteps > 0) { if (Date.now() - begun > 180000) throw new Error('The sea has not moved for 3 minutes'); await new Promise((done) => setTimeout(done, 1)); } };
  const film = window.film = {
    sea: () => host.snapshot.status.seaTime,
    /** One step of the sea. */
    async step() {
      const wanted = film.sea() + 1 / 60; mode.advance(1); await arrive();
      if (Math.abs(film.sea() - wanted) > 1e-3) throw new Error(`The sea is at ${film.sea()} s and should be at ${wanted} s`);
    },
    async run(steps) { for (let i = 0; i < steps; i += 1) await film.step(); return film.sea(); },
    draw(view) { look(view); game.render(1 / 60, camera); },
    picture(view) {
      film.draw(view); game.renderView(camera);
      ink.drawImage(game.renderer.domElement, 0, 0, width, height); return paper.toDataURL('image/jpeg', 0.95).split(',')[1];
    },
    /** The steepest clean face with white water beside it, not farther than `reach` from x, z: the breaking point. */
    breaking(cx, cz, reach) {
      const { xMin, zMin, spacing, nx } = host.init.grid, s = host.snapshot.surface, cell = (x, z) => 2 * (Math.round((z - zMin) / spacing) * nx + Math.round((x - xMin) / spacing));
      const height = (x, z) => s[cell(x, z)], white = (x, z) => s[cell(x, z) + 1]; let best = null, most = 0; cx = Math.round(cx); cz = Math.round(cz);
      for (let x = cx - reach; x <= cx + reach; x += 1) for (let z = cz - reach; z <= cz + reach; z += 1) {
        const slope = (height(x, z - 1) - height(x, z + 1)) / 2; if (white(x, z) > 0.12 || !(slope > 0.3)) continue;
        let top = -9, low = 9, beside = 0; for (let k = -6; k <= 6; k += 1) { const y = height(x, z + k); top = Math.max(top, y); low = Math.min(low, y); }
        for (let m = 3; m <= 9; m += 1) for (const k of [-3, 0, 3]) beside = Math.max(beside, white(x + m, z + k));
        const good = (top - low) * slope * (1 - Math.abs((height(x, z) - low) / (top - low) - 0.5)); if (top - low < 1.3 || beside < 0.5 || good < most) continue;
        most = good; best = { x, z, height: top - low };
      }
      return best;
    },
    /** Lets the sea run and follows each wave that breaks near `at`: [time, x, z, height] ten times a second. */
    async find(seconds, at, go) {
      const waves = []; let wave, point, missed = 0;
      for (let i = 0; i < seconds * 10; i += 1) {
        await film.run(6);
        if (!wave) { const f = film.breaking(...at, 5); if (f) { point = [f.x, f.z]; waves.push(wave = [[film.sea(), f.x, f.z, f.height]]); missed = 0; } continue; }
        point = point.map((p, k) => p + go[k] / 10); const f = film.breaking(...point, 7);
        if (f) { missed = 0; point = [point[0] + 0.3 * (f.x - point[0]), point[1] + 0.3 * (f.z - point[1])]; wave.push([film.sea(), f.x, f.z, f.height]); }
        else if ((missed += 1) > 8) wave = undefined;
      }
      return waves;
    },
  };
  // The steps that were on their way when the clock was stopped.
  await arrive();
  return film.sea();
};

const [folder, ...rest] = process.argv.slice(2), names = rest.filter((word) => !word.startsWith('--'));
const flags = Object.fromEntries(rest.filter((word) => word.startsWith('--')).map((word) => { const [key, value = ''] = word.slice(2).split('='); return [key, value]; }));
const wrong = names.filter((name) => !FILMS[name]);
if (!folder || wrong.length) { console.error(`${wrong.length ? `Not a film: ${wrong.join(', ')}. ` : ''}node docs/style/tools/menu-films.mjs <folder of a built game> [${Object.keys(FILMS).join(' ')}]`); process.exit(2); }
const out = flags.out || 'public/films', wanted = names.length ? names : Object.keys(FILMS), mb = (bytes) => `${(bytes / 1e6).toFixed(2)} MB`;

const server = await serveDist(folder), work = mkdtempSync(join(tmpdir(), 'breakline-films-'));
const page = await launch({ url: `${server.origin}build.json`, width: 960, height: 540, port: +(flags.port || 9500), args: ['--headless=new', '--mute-audio', '--hide-scrollbars'] });
const leave = async () => { await page.close(); server.close(); rmSync(work, { recursive: true, force: true }); };
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => leave().finally(() => process.exit(1)));
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: BEFORE_THE_GAME });

/** From the page's first moment to the water, through the menus as a player goes. */
async function paddleOut({ spot, press, bigWaveLight }) {
  const settings = { graphics: { preset: 'high', bigWaveLight }, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: 'x' }, seen: { rideHints: true, lowPerformanceNotice: true } };
  await page.send('Page.navigate', { url: `${server.origin}build.json` }); await sleep(800);
  await page.eval(`localStorage.clear(); localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))}); true`);
  await page.send('Page.navigate', { url: `${server.origin}?diagnostics&menuLook=today` });
  await page.click('.tile', 'Surf'); await page.waitFor(`document.querySelector('#app')?.dataset.screen === 'surf'`); await sleep(500);
  await page.click('.spot-card', CARDS[spot]); await sleep(300);
  for (const word of press) { await page.click('.segmented button', word); await sleep(150); }
  const chosen = await page.eval(`[...document.querySelectorAll('.segmented [aria-pressed=true], .segmented [aria-checked=true], .segmented .is-selected')].map((b) => b.textContent)`);
  const lost = press.filter((word) => !chosen.includes(word)); if (lost.length) throw new Error(`Not chosen in the menu: ${lost.join(', ')}`);
  await page.click('.button-primary', 'Paddle out');
  await page.waitFor(`document.querySelector('#app')?.dataset.screen === 'ride' && document.getElementById('loading').classList.contains('is-hidden') && window.breaklineDiagnostics?.mode.host?.snapshot`, 600000);
  const graphics = await page.eval(`JSON.parse(localStorage.getItem('breakline.settings.v1')).graphics`);
  if (graphics.preset !== 'high' || graphics.bigWaveLight !== bigWaveLight) throw new Error('The game did not take the settings');
  return { sea: await page.eval(`(${ON_THE_WATER})(${WIDTH}, ${HEIGHT}, ${FINER})`) };
}

/** A line through the places a wave was seen at, as WAVES wants it, and how far they lie from it, m. */
function through(wave) {
  const t0 = wave[0][0], fit = (k) => {
    const m = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    for (const w of wave) { const t = w[0] - t0; for (let i = 0; i < 3; i += 1) { for (let j = 0; j < 3; j += 1) m[i][j] += t ** (i + j); m[i][3] += w[k] * t ** i; } }
    for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) if (j !== i) { const f = m[j][i] / m[i][i]; for (let c = i; c < 4; c += 1) m[j][c] -= f * m[i][c]; }
    return m.map((row, i) => +(row[3] / row[i]).toFixed(3));
  };
  const x = fit(1), z = fit(2), off = Math.sqrt(wave.reduce((sum, w) => sum + (w[1] - along(x, w[0] - t0)) ** 2 + (w[2] - along(z, w[0] - t0)) ** 2, 0) / wave.length);
  return { off, words: `{ from: ${t0.toFixed(2)}, x: [${x.join(', ')}], z: [${z.join(', ')}] }`, height: wave.reduce((sum, w) => sum + w[3], 0) / wave.length };
}

/** Of each wave the part that runs the most evenly, as long as a film. */
async function find(name) {
  const film = FILMS[name], { sea } = await paddleOut(film), { at, go } = PLACES[film.spot], long = Math.ceil((film.seconds * RATE + FADE) * STEP * 10) + 1;
  console.log(`${name}: the sea begins at ${sea.toFixed(2)} s. Waves, each with its best ${((long - 1) / 10).toFixed(1)} s:`);
  for (const wave of await page.eval(`film.find(${+(flags.find || 120)}, ${JSON.stringify(at)}, ${JSON.stringify(go)})`)) {
    const parts = Array.from({ length: Math.max(0, wave.length - long + 1) }, (_, i) => through(wave.slice(i, i + long))).sort((a, b) => a.off - b.off);
    console.log(parts.length ? `  ${parts[0].words}   ${parts[0].height.toFixed(1)} m high, seen ${parts[0].off.toFixed(1)} m beside this line` : `  at ${wave[0][0].toFixed(1)} s one that is too short: ${((wave.length - 1) / 10).toFixed(1)} s`);
  }
}

async function make(name) {
  const film = FILMS[name], wave = WAVES[film.spot], begun = Date.now(), count = film.seconds * RATE + FADE;
  const { sea } = await paddleOut(film), steps = Math.round((wave.from - sea) / STEP), warm = Math.min(steps, Math.round(BEFORE / STEP));
  if (steps < 0) throw new Error(`${name}: the sea is at ${sea.toFixed(1)} s already, the film begins at ${wave.from} s`);
  const place = (i) => ({ x: along(wave.x, i * STEP), z: along(wave.z, i * STEP) }), view = (i) => JSON.stringify(CAMERAS[film.camera](place(i)));
  const dir = flags.keep ? join(flags.keep, name) : join(work, name); mkdirSync(dir, { recursive: true });
  const file = (i) => join(dir, `${String(i).padStart(4, '0')}.jpg`), read = (i) => readFileSync(file(i)).toString('base64');
  await page.eval(`film.run(${steps - warm})`);
  for (let i = 0; i < warm; i += 1) await page.eval(`(async () => { await film.step(); film.draw(${view(0)}); })()`);
  let off = 0, seen = 0, looks = 0;
  for (let i = 0; i < count; i += 1) {
    if (i) await page.eval('film.step()');
    writeFileSync(file(i), Buffer.from(await page.eval(`film.picture(${view(i)})`), 'base64'));
    if (i % 10 === 0) { const p = place(i), b = await page.eval(`film.breaking(${p.x}, ${p.z}, 7)`); looks += 1; if (b) { seen += 1; off += Math.hypot(b.x - p.x, b.z - p.z); } }
  }
  const end = await page.eval('film.sea()');
  if (seen < looks * 0.7) throw new Error(`${name}: the wave is not where it was (seen ${seen} times of ${looks}). The sea has changed: run with --find and write the new line into WAVES.`);
  // The game goes before the film is written: both at once would want too much memory.
  await page.send('Page.navigate', { url: `${server.origin}build.json` }); await sleep(800);
  let rate = 2.9e6, loop;
  for (;;) { loop = await writeLoop(page, read, { n: film.seconds * RATE, fade: FADE, fps: RATE, rate, w: WIDTH, h: HEIGHT }); if (loop.length <= LARGEST) break; rate *= 0.97 * LARGEST / loop.length; }
  mkdirSync(out, { recursive: true }); writeFileSync(join(out, `${name}.mp4`), loop);
  const still = Buffer.from(await page.eval(`(async () => { const i = await createImageBitmap(await (await fetch('data:image/jpeg;base64,${read(FADE)}')).blob()), k = new OffscreenCanvas(${WIDTH}, ${HEIGHT}); k.getContext('2d').drawImage(i, 0, 0);
    let b; for (let q = 0.9; q > 0.1; q -= 0.04) { b = await k.convertToBlob({ type: 'image/webp', quality: q }); if (b.size <= ${LARGEST_STILL}) break; } const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); })()`), 'base64');
  writeFileSync(join(out, `${name}.webp`), still); if (!flags.keep) rmSync(dir, { recursive: true, force: true });
  if (flags.sheets) await sheet(name, loop, film.seconds);
  console.log(`${name}: ${film.seconds} s, ${mb(loop.length)}, still ${Math.round(still.length / 1e3)} KB; the sea from ${wave.from} to ${end.toFixed(2)} s, the breaking point ${(off / seen).toFixed(1)} m beside its line; made in ${Math.round((Date.now() - begun) / 1000)} s`);
}

/** 12 pictures out of the finished film, each with its second, and below them its last and first picture. */
async function sheet(name, loop, seconds) {
  const times = [...Array.from({ length: 12 }, (_, i) => i * seconds / 12), seconds - 0.5 / RATE, 0.5 / RATE];
  const picture = await page.eval(`(async () => { const v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(await (await fetch('data:video/mp4;base64,${loop.toString('base64')}')).blob()); await new Promise((done, no) => { v.onloadeddata = done; v.onerror = () => no(new Error('The film does not play')); });
    const k = document.createElement('canvas'); k.width = 1920; k.height = 3 * 270 + 540; const x = k.getContext('2d'); x.font = '15px Menlo'; let i = 0;
    for (const t of ${JSON.stringify(times)}) { await new Promise((done) => { v.onseeked = done; v.currentTime = t + 0.001; }); const large = i > 11, w = large ? 960 : 480, X = large ? (i - 12) * 960 : (i % 4) * 480, Y = large ? 810 : Math.floor(i / 4) * 270; x.drawImage(v, X, Y, w, w * 9 / 16);
      x.fillStyle = '#000'; x.fillRect(X, Y, 90, 20); x.fillStyle = '#fff'; x.fillText(large ? ['last', 'first'][i - 12] : t.toFixed(1) + ' s', X + 5, Y + 15); i += 1; }
    return k.toDataURL('image/jpeg', 0.85).split(',')[1]; })()`);
  mkdirSync(flags.sheets, { recursive: true }); writeFileSync(join(flags.sheets, `${name}.jpg`), Buffer.from(picture, 'base64'));
}

let failed = 0;
try {
  for (const name of wanted) { try { await ('find' in flags ? find(name) : make(name)); } catch (error) { failed += 1; console.error(`${name}: ${error.message}`); } }
} finally { await leave(); }
process.exit(failed ? 1 : 0);
