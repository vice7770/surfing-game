// Makes the films behind the menus from the game itself: one for each break and hour, its still, and sheets to judge it by. Step by step: ../films/README.md.
//   node docs/style/tools/menu-films.mjs <folder of a built game> --scout [names]  makes no film: looks for good waves, and makes small pictures of each to choose from
//   node docs/style/tools/menu-films.mjs <folder of a built game> [names]          makes these films, or all six, one after the other, into recordings/menu-films
//   node docs/style/tools/menu-films.mjs --accept <names>                          puts the films that were judged good into public/films
// Names: canyon-dawn canyon-midday canyon-sunset pool-dawn pool-midday pool-sunset. It needs Node, `npm ci` and Google Chrome (or CHROME=<its path>), and nothing else.
//   --graphics=ultra  the game's level: low, medium, high, ultra           --draw=2       the game draws so many times larger than the film, each way, and is made smaller
//   --rate=30         pictures a second: 30 or 60                          --seconds=12   how long the film is; the sea moves on by half of it
//   --largest=4.5     the largest film, MB                                 --size=1920x1080
//   --wave=2          the wave with this number of the last --scout, in place of the one written below
//   --scout=120       how many seconds of the sea --scout looks at         --out=<folder>  --port=9500  --keep (keeps the single pictures)
//
// How the sea and the pictures go together. The game's own clock stands still. The sea can only go on in steps of 1/60 s, and a picture waits until its step has
// come, however slow the machine is: there is no time limit that lets a picture pass with less sea in it.
//   30 pictures a second: one step for each picture. That is half speed exactly, and every picture is a true moment of the sea. This is the standard.
//   60 pictures a second: half speed is half a step for each picture, which the sea does not have. So every second picture is made of the step before and the step
//   after, each seen from the camera's place in the middle and laid over each other. The camera moves evenly. Spray and the lip can look double: judge them at full size.
//   24 or 25 would make the sea go 1, 1, 1, 2 steps, which one sees. So they are not offered.
//
// How it gets to the water. An address can't say the break and the conditions. So the choice is written where the page keeps the player's last one, and two buttons are
// pressed, "Surf" and "Paddle out", in whichever look the menus have. No button is found by its words.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from '../../../scripts/browser/cdp.mjs';
import { serveDist } from '../../../scripts/browser/dist-server.mjs';
import { writeLoop } from './film-loop.mjs';

/** One step of the sea, s, and how much slower than life the films run. */
const STEP = 1 / 60, SLOW = 2;
/** What the menus take, bytes: a larger still holds the first page back, and a larger film the player's line (src/ui/page/page.test.ts asks for both). */
const STILL = { width: 1600, height: 900, largest: 78e3 }, LARGEST_IN_MENUS = 7e6;
/** Seconds of the sea that are drawn before the first picture, so that the foam has come. */
const BEFORE = 10;

/**
 * The waves: `from`, the sea's time at the first picture, s; `x` and `z`, where the breaking point is then, m, how fast it goes and how that changes. They are waves of
 * the rich sea (High and Ultra), as one graphics card made it: another card may make another sea of the same number. `unseen`: nobody has looked at it yet, and the
 * tool will not film it. Look for waves with --scout, choose one, write its line here and leave `unseen` out.
 */
const WAVES = {
  // Found on an M4 Pro on 28 December 2026, and looked at in small pictures: the breaking point keeps its place and the wave its height, 2.1 m, from first to last.
  canyon: { from: 579.13, x: [28.257, -6.743, -0.118], z: [-118.043, 7.067, -0.012] },
  // The pool makes the same wave every 20 s, on every computer. Looked at on an M4 Pro on 28 December 2026: steady for 5.5 s of the sea, then the tube opens, so film it with --seconds=10.
  pool: { from: 31.17, x: [4.056, -6.115, 0.16], z: [-133.76, 3.607, 0.09] },
};
/** Where --scout begins to look for a wave, m, and which way it breaks, m/s. */
const PLACES = { canyon: { at: [43, -132], go: [-6.9, 6.25] }, pool: { at: [31, -158], go: [-5.1, 4.1] } };
/** The cameras: beside the breaking point p, low over the water, and going with it. The horizon is always at the same height of the picture. */
const CAMERAS = {
  near: (p) => level([p.x - 15, 1.35, p.z + 14], [p.x + 4, p.z - 2], 36),
  far: (p) => level([p.x - 20, 1.3, p.z + 11], [p.x + 5, p.z - 2], 30),
  lip: (p) => level([p.x - 11, 1, p.z + 7], [p.x + 5, p.z], 30),
  tube: (p) => level([p.x - 9.5, 2, p.z + 11], [p.x + 7, p.z - 1], 46),
};
/** The sea of each film as the page keeps a choice, the light and the camera. With the big-wave light every hour looks like midday, at the Canyon and at the pool, so dawn and sunset go without it. */
const canyon = (time, camera) => ({ spot: 'canyon', conditions: { swell: 'big', tide: 'mid', wind: 'offshore', time }, bigWaveLight: time === 'midday', camera });
const pool = (time) => ({ spot: 'pool', conditions: { swell: 'big', tide: 'mid', wind: 'calm', time, waves: 'peeling' }, bigWaveLight: time === 'midday', camera: 'tube' });
const FILMS = {
  'canyon-dawn': canyon('dawn', 'lip'), 'canyon-midday': canyon('midday', 'near'), 'canyon-sunset': canyon('sunset', 'far'),
  'pool-dawn': pool('dawn'), 'pool-midday': pool('midday'), 'pool-sunset': pool('sunset'),
};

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
  // The surfer still sits there and floats, so the splash of the board goes too.
  for (const thing of [mode.surfer.group, mode.board, mode.leash.object, mode.curtains.mesh]) thing.traverse((part) => part.layers.set(31));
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
    /** What the camera sees now, laid on the paper: whole, or half through. */
    lay(share = 1) { game.renderView(camera); ink.globalAlpha = share; ink.drawImage(game.renderer.domElement, 0, 0, width, height); },
    out: () => paper.toDataURL('image/jpeg', 0.95).split(',')[1],
    picture(view) { film.draw(view); film.lay(); return film.out(); },
    /** The same step of the sea once more, from another place. */
    again(view) { look(view); film.lay(); return film.out(); },
    /** Between this step and the next, which it takes. */
    async between(view) { look(view); film.lay(); await film.step(); film.draw(view); film.lay(0.5); return film.out(); },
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
  return { time: film.sea(), parts: host.config.componentCount, card: host.snapshot.status.compute === 'gpu' };
};

const words = process.argv.slice(2), flags = Object.fromEntries(words.filter((word) => word.startsWith('--')).map((word) => { const [key, value = ''] = word.slice(2).split('='); return [key, value]; }));
const plain = words.filter((word) => !word.startsWith('--')), accepting = 'accept' in flags, folder = accepting ? undefined : plain.shift(), names = plain.length ? plain : Object.keys(FILMS);
const stop = (why) => { console.error(why); process.exit(2); };
const KNOWN = ['graphics', 'draw', 'rate', 'seconds', 'largest', 'size', 'wave', 'scout', 'accept', 'out', 'port', 'keep'];
for (const flag of Object.keys(flags)) if (!KNOWN.includes(flag)) stop(`Not an option: --${flag}. There are: ${KNOWN.map((known) => `--${known}`).join(' ')}`);
for (const name of names) if (!FILMS[name]) stop(`Not a film: ${name}. There are: ${Object.keys(FILMS).join(' ')}`);
const repo = fileURLToPath(new URL('../../../', import.meta.url)), menus = join(repo, 'public/films'), out = flags.out || join(repo, 'recordings/menu-films');
const graphics = flags.graphics || 'ultra', draw = +(flags.draw || 2), rate = +(flags.rate || 30), seconds = +(flags.seconds || 12), largest = +(flags.largest || 4.5) * 1e6, [width, height] = (flags.size || '1920x1080').split('x').map(Number);
if (!['low', 'medium', 'high', 'ultra'].includes(graphics)) stop(`Not a level: ${graphics}`);
if (![30, 60].includes(rate)) stop('30 or 60 pictures a second: with another number the sea does not go evenly');
if (!(draw > 0 && seconds >= 1 && largest > 0 && width > 0 && height > 0)) stop('A number is wrong');
const mb = (bytes) => `${(bytes / 1e6).toFixed(2)} MB`, kb = (bytes) => `${Math.round(bytes / 1e3)} KB`, ADDRESS = `?diagnostics&graphics=${graphics}`;

if (accepting) { accept(); process.exit(); }
if (!folder || !existsSync(join(folder, 'index.html'))) stop('Name the folder of a built game first (npm run build makes dist): node docs/style/tools/menu-films.mjs dist');
const searchFor = (name) => `node docs/style/tools/menu-films.mjs ${folder} --scout ${name}`;

/** The films that were judged good go into the menus: only whole ones, and only what the menus' own tests take. */
function accept() {
  if (!plain.length) stop('Name the films that are good: --accept canyon-dawn pool-midday');
  for (const name of names) {
    const [film, still, facts] = ['mp4', 'webp', 'json'].map((kind) => join(out, `${name}.${kind}`));
    if (![film, still, facts].every(existsSync)) stop(`${name}: not made yet, in ${out}`);
    const { seconds, width, graphics } = JSON.parse(readFileSync(facts, 'utf8'));
    if (width < 1920 || seconds < 8) stop(`${name}: this is a trial, ${width} wide and ${seconds} s long`);
    if (statSync(film).size > LARGEST_IN_MENUS || statSync(still).size > STILL.largest) stop(`${name}: too large for the menus`);
    copyFileSync(film, join(menus, `${name}.mp4`)); copyFileSync(still, join(menus, `${name}.webp`));
    console.log(`${name}: in public/films now (${mb(statSync(film).size)}, still ${kb(statSync(still).size)}, ${graphics})`);
  }
  console.log('Build again: the build names the films that are there. Then the checks in docs/style/films/README.md.');
}

/** The switches the page brings along, which make it the owner's game. An address with a word that isn't one of `beside` (index.html) drops them all: that must not be. */
const html = readFileSync(join(folder, 'index.html'), 'utf8'), beside = html.match(/beside = '([^']*)'/)?.[1].split(' ') ?? [], switches = html.match(/name="breakline-switches"\s+content="([^"]*)"/)?.[1].trim().split(/\s+/) ?? [];
for (const word of [...new URLSearchParams(ADDRESS).keys(), 'menuLook']) if (!beside.includes(word)) stop(`"${word}" in the address drops the game's own switches: this would not be the owner's game`);
if (!switches.length) stop('This page brings no switches: it is not the owner\'s game');

mkdirSync(out, { recursive: true });
const server = await serveDist(folder), work = mkdtempSync(join(tmpdir(), 'breakline-films-')), build = JSON.parse(readFileSync(join(folder, 'build.json'), 'utf8')).build;
let page;
const port = +(flags.port || 9500);
/** Ends the browser this tool started, and no other: also one that no longer answers. */
const endOwn = () => spawnSync('pkill', ['-KILL', '-P', String(process.pid)]);
const leave = async () => { await page?.close(); endOwn(); server.close(); rmSync(work, { recursive: true, force: true }); };
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => leave().finally(() => process.exit(1)));
console.log(`Build ${build}, ${graphics}, with the page's own ${switches.length} switches: ${switches.join(' ')}\n`);

/** On a busy machine a browser can stand still while it starts: then once more. */
async function open() {
  for (let tries = 0; tries < 2; tries += 1) {
    const started = launch({ url: `${server.origin}build.json`, width: 960, height: 540, port, args: ['--headless=new', '--mute-audio', '--hide-scrollbars'] }).catch(() => undefined);
    const browser = await Promise.race([started, sleep(60000)]);
    if (browser) return browser;
    endOwn(); await sleep(3000);
  }
  throw new Error('Chrome does not start: tried twice');
}

/** Each film has a browser of its own: one that dies, or doesn't answer for three minutes, takes only its own film with it. */
async function withBrowser(job) {
  page = await open();
  const { socket, pending } = page;
  let deaf = 0;
  const listens = setInterval(async () => { deaf = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(20000) }).then(() => 0, () => deaf + 1); if (deaf > 5) endOwn(); }, 30000);
  socket.addEventListener('close', () => { for (const { reject } of pending.values()) reject(new Error('The browser has gone')); });
  try { await page.send('Page.addScriptToEvaluateOnNewDocument', { source: BEFORE_THE_GAME }); return await job(); }
  finally { clearInterval(listens); await page.close(); endOwn(); page = undefined; await sleep(1500); }
}

/** From the page's first moment to the water, through the menus. `drawn`: how many times larger than w by h the game draws. */
async function paddleOut({ spot, conditions, bigWaveLight }, w, h, drawn) {
  const kept = {
    'breakline.settings.v1': { graphics: { preset: graphics, bigWaveLight }, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: 'x' }, seen: { rideHints: true, lowPerformanceNotice: true } },
    'breakline.surf.v1': { spot, conditions },
  };
  await page.send('Page.navigate', { url: `${server.origin}build.json` }); await sleep(800);
  await page.eval(`localStorage.clear(); for (const [key, value] of Object.entries(${JSON.stringify(kept)})) localStorage.setItem(key, JSON.stringify(value)); true`);
  // The level stands in the address too: a saved level alone leaves the values nobody chose at Medium's, among them the sea's detail.
  await page.send('Page.navigate', { url: `${server.origin}${ADDRESS}` });
  await page.click('[data-tile="surf"]'); await page.click('.button-primary, .bl-foot .bl-word');
  await page.waitFor(`document.querySelector('#app')?.dataset.screen === 'ride' && document.getElementById('loading').classList.contains('is-hidden') && window.breaklineDiagnostics?.mode.host?.snapshot`, 600000);
  // What the page doesn't know it changes back to its standard.
  const chosen = await page.eval(`({ ...JSON.parse(localStorage.getItem('breakline.surf.v1')), bigWaveLight: JSON.parse(localStorage.getItem('breakline.settings.v1')).graphics.bigWaveLight })`), asked = { spot, ...conditions, bigWaveLight }, has = { spot: chosen.spot, ...chosen.conditions, bigWaveLight: chosen.bigWaveLight };
  const lost = Object.keys(asked).filter((key) => asked[key] !== has[key]); if (lost.length) throw new Error(`The game did not take: ${lost.map((key) => `${key} ${asked[key]}`).join(', ')}`);
  const sea = await page.eval(`(${ON_THE_WATER})(${w}, ${h}, ${drawn})`);
  // The rich sea has 64 wave parts and is stepped on the graphics card; the Wave Pool's is stepped on the processor on every computer (`useDevice` in src/wave/SurfZoneRunner.ts).
  if (['high', 'ultra'].includes(graphics) && !((sea.card || spot === 'pool') && sea.parts === 64)) throw new Error(`This is not the rich sea: ${sea.parts} wave parts, ${sea.card ? 'on the graphics card' : 'not on the graphics card (does this Chrome have WebGPU?)'}`);
  return sea;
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
  return { off, line: { from: +t0.toFixed(2), x, z }, words: `{ from: ${t0.toFixed(2)}, x: [${x.join(', ')}], z: [${z.join(', ')}] }`, height: wave.reduce((sum, w) => sum + w[3], 0) / wave.length };
}

const span = () => (seconds + 1) / SLOW, scouted = (spot) => join(out, 'scout', `${spot}.json`);
/** The camera, `t` seconds of the sea after the film's first picture. */
const viewOf = (film, wave) => (t) => JSON.stringify(CAMERAS[film.camera]({ x: along(wave.x, t), z: along(wave.z, t) }));

/** Lets the sea run to `from`; its last seconds are drawn, so that the foam has come. */
async function runTo(from, view) {
  const steps = Math.round((from - await page.eval('film.sea()')) / STEP), drawn = Math.min(steps, Math.round(BEFORE / STEP));
  if (steps < 0) throw new Error(`The sea is past ${from} s already`);
  await page.eval(`film.run(${steps - drawn})`);
  for (let i = 0; i < drawn; i += 1) await page.eval(`(async () => { await film.step(); film.draw(${view(0)}); })()`);
}

/** Finds the waves of a break, and makes 12 small pictures of each: of the part that runs the most evenly, as long as a film. */
async function scout(name) {
  const film = FILMS[name], { at, go } = PLACES[film.spot], long = Math.ceil(span() * 10) + 1, waves = [], short = [];
  const sea = await paddleOut(film, 480, 270, 1);
  for (const wave of await page.eval(`film.find(${+(flags.scout || 120)}, ${JSON.stringify(at)}, ${JSON.stringify(go)})`)) {
    const parts = Array.from({ length: Math.max(0, wave.length - long + 1) }, (_, i) => through(wave.slice(i, i + long))).sort((a, b) => a.off - b.off);
    if (parts.length) waves.push(parts[0]); else short.push(`${wave[0][0].toFixed(0)} s (${((wave.length - 1) / 10).toFixed(1)} s long)`);
  }
  mkdirSync(join(out, 'scout'), { recursive: true }); writeFileSync(scouted(film.spot), JSON.stringify(waves.map(({ line }) => line), null, 1));
  console.log(`${film.spot}: the sea begins at ${sea.time.toFixed(1)} s, ${waves.length} waves are long enough${short.length ? `; too short: at ${short.join(', ')}` : ''}`);
  // The same sea from its beginning, now with pictures.
  await paddleOut(film, 480, 270, 2);
  for (const [i, { line, words, height, off }] of waves.entries()) {
    const view = viewOf(film, line), shots = [], gap = Math.floor(span() / STEP / 11);
    if (await page.eval('film.sea()') > line.from) { console.log(`  ${i + 1}  ${words}  begins before the one above ends: no pictures`); continue; }
    await runTo(line.from, view);
    for (let k = 0; k <= 11 * gap; k += 1) { if (k) await page.eval(`(async () => { await film.step(); film.draw(${view(k * STEP)}); })()`); if (k % gap === 0) shots.push(await page.eval(`film.again(${view(k * STEP)})`)); }
    const file = join(out, 'scout', `${film.spot}-${i + 1}.jpg`); writeFileSync(file, await tiles(shots));
    console.log(`  ${i + 1}  ${words}  ${height.toFixed(1)} m high, ${off.toFixed(1)} m beside its line   ${file}`);
  }
}

async function make(name) {
  const film = FILMS[name], begun = Date.now(), between = rate / 30, count = (seconds + 1) * rate, fade = rate;
  let wave = WAVES[film.spot];
  if (flags.wave) { wave = existsSync(scouted(film.spot)) && JSON.parse(readFileSync(scouted(film.spot), 'utf8'))[+flags.wave - 1]; if (!wave) throw new Error(`There is no wave ${flags.wave}. Search first: ${searchFor(name)}`); }
  if (wave.unseen) throw new Error(`Nobody has looked at this wave yet. Search first: ${searchFor(name)}`);
  const view = viewOf(film, wave), sea = await paddleOut(film, width, height, draw);
  const dir = join(flags.keep === undefined ? work : out, `${name}-pictures`); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const file = (i) => join(dir, `${String(i).padStart(4, '0')}.jpg`), read = (i) => readFileSync(file(i)).toString('base64');
  await runTo(wave.from, view);
  let off = 0, seen = 0, looks = 0;
  for (let i = 0; i < count; i += 1) {
    const t = i / rate / SLOW, step = i % between === 0;
    if (i && between === 1) await page.eval('film.step()');
    writeFileSync(file(i), Buffer.from(await page.eval(`film.${!step ? 'between' : i && between > 1 ? 'again' : 'picture'}(${view(t)})`), 'base64'));
    if (i % (10 * between) === 0) { const p = { x: along(wave.x, t), z: along(wave.z, t) }, b = await page.eval(`film.breaking(${p.x}, ${p.z}, 7)`); looks += 1; if (b) { seen += 1; off += Math.hypot(b.x - p.x, b.z - p.z); } }
  }
  const end = await page.eval('film.sea()');
  if (seen < looks * 0.7) throw new Error(`The wave is not where the list says (seen ${seen} times of ${looks}): this is another sea. Search first: ${searchFor(name)}`);
  // The game goes before the film is written: both at once would want too much memory.
  await page.send('Page.navigate', { url: `${server.origin}build.json` }); await sleep(800);
  let bits = 0.97 * largest * 8 / seconds, loop;
  for (;;) { loop = await writeLoop(page, read, { n: seconds * rate, fade, fps: rate, rate: bits, w: width, h: height }); if (loop.length <= largest) break; bits *= 0.97 * largest / loop.length; }
  const still = Buffer.from(await page.eval(`(async () => { const i = await createImageBitmap(await (await fetch('data:image/jpeg;base64,${read(fade)}')).blob()), k = new OffscreenCanvas(${STILL.width}, ${STILL.height}), x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, k.width, k.height);
    let b; for (let q = 0.92; q > 0.1; q -= 0.02) { b = await k.convertToBlob({ type: 'image/webp', quality: q }); if (b.size <= ${STILL.largest}) break; } const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); })()`), 'base64');
  const took = Math.round((Date.now() - begun) / 1000);
  const facts = { name, ...film, graphics, draw, rate, seconds, width, height, wave, seaTo: +end.toFixed(2), partsOfTheSea: sea.parts, besideItsLine: +(off / seen).toFixed(1), bytes: loop.length, still: still.length, took, machine: cpus()[0].model, build, switches: switches.join(' ') };
  writeFileSync(join(out, `${name}.mp4`), loop); writeFileSync(join(out, `${name}.webp`), still); writeFileSync(join(out, `${name}.json`), JSON.stringify(facts, null, 1));
  await sheets(name, loop); if (flags.keep === undefined) rmSync(dir, { recursive: true, force: true });
  return `${seconds} s, ${rate} pictures a second, ${mb(loop.length)}, still ${kb(still.length)}; the sea from ${wave.from} to ${end.toFixed(2)} s, the breaking point ${(off / seen).toFixed(1)} m beside its line; made in ${took} s`;
}

/** Small pictures, four in a row, each with its number. */
const tiles = async (pictures) => Buffer.from(await page.eval(`(async () => { const s = ${JSON.stringify(pictures)}, k = document.createElement('canvas'); k.width = 1920; k.height = Math.ceil(s.length / 4) * 270; const x = k.getContext('2d'); x.font = '15px Menlo'; let i = 0;
  for (const one of s) { const X = i % 4 * 480, Y = Math.floor(i / 4) * 270; x.drawImage(await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + one)).blob()), X, Y, 480, 270); x.fillStyle = '#000'; x.fillRect(X, Y, 30, 20); x.fillStyle = '#fff'; x.fillText(i += 1, X + 5, Y + 15); } return k.toDataURL('image/jpeg', 0.85).split(',')[1]; })()`), 'base64');

/** Out of the finished film: <name>-sheet.jpg, 12 pictures with their seconds and below them its last and first picture; and <name>-full.jpg, one picture in full size. */
async function sheets(name, loop) {
  const times = [...Array.from({ length: 12 }, (_, i) => i * seconds / 12), seconds - 0.5 / rate, 0.5 / rate, seconds * 0.4];
  const [sheet, full] = await page.eval(`(async () => { const v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(await (await fetch('data:video/mp4;base64,${loop.toString('base64')}')).blob()); await new Promise((done, no) => { v.onloadeddata = done; v.onerror = () => no(new Error('The film does not play')); });
    const k = document.createElement('canvas'); k.width = 1920; k.height = 3 * 270 + 540; const x = k.getContext('2d'), f = document.createElement('canvas'); f.width = v.videoWidth; f.height = v.videoHeight; x.font = '15px Menlo'; let i = 0;
    for (const t of ${JSON.stringify(times)}) { await new Promise((done) => { v.onseeked = done; v.currentTime = t + 0.001; }); if (i === 14) { f.getContext('2d').drawImage(v, 0, 0); break; }
      const large = i > 11, w = large ? 960 : 480, X = large ? (i - 12) * 960 : (i % 4) * 480, Y = large ? 810 : Math.floor(i / 4) * 270; x.drawImage(v, X, Y, w, w * 9 / 16); x.fillStyle = '#000'; x.fillRect(X, Y, 90, 20); x.fillStyle = '#fff'; x.fillText(large ? ['last', 'first'][i - 12] : t.toFixed(1) + ' s', X + 5, Y + 15); i += 1; }
    return [k.toDataURL('image/jpeg', 0.85), f.toDataURL('image/jpeg', 0.95)].map((url) => url.split(',')[1]); })()`);
  writeFileSync(join(out, `${name}-sheet.jpg`), Buffer.from(sheet, 'base64')); writeFileSync(join(out, `${name}-full.jpg`), Buffer.from(full, 'base64'));
}

const list = [], scouting = 'scout' in flags, begun = Date.now();
// A break's sea is the same at every hour: --scout goes there once.
const wanted = scouting ? names.filter((name, i) => names.findIndex((other) => FILMS[other].spot === FILMS[name].spot) === i) : names;
try {
  for (const name of wanted) {
    if (!scouting) console.log(`${name} ...`);
    try { list.push([name, true, await withBrowser(() => (scouting ? scout(name) : make(name)))]); } catch (error) { list.push([name, false, error.message]); }
    if (scouting && !list.at(-1)[1]) console.log(`FAILED ${name}: ${list.at(-1)[2]}`);
  }
} finally { await leave(); }
if (!scouting) { console.log(`\nAfter ${((Date.now() - begun) / 60000).toFixed(1)} min, in ${out}:`); for (const [name, well, words] of list) console.log(`${well ? 'made  ' : 'FAILED'} ${name}: ${words}`); }
process.exit(list.some(([, well]) => !well) ? 1 : 0);
