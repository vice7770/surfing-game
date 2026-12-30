// Writes down the water of the built game at held moments of a stored ride, as the game hands it to the card. Dev only.
//   node scripts/webgpu-water/capture.mjs <built game> <ride.json> <capture folder> --holds=260,400 [--size=2646x1718] [--level=high] [--port=5441] [--debug=9690] [--minutes=15] [--view=x,y,z,to x,to y,to z,angle] [--shore]
// The ride: one of scripts/surf-film/scout.ts with its sea file beside it. A hold is counted in steps (1/60 s) after the stand. The page is the built game's own, with its own list of switches;
// src/dev/surfMovie.ts rides the stored hand and stands still at each hold. Each moment gives moment-<hold>.json, its files (*.bin, named by their contents) and picture-<hold>.png. `--view`: a camera of its own in place of the ride's.
// `--shore`: the water of the running game. The film page never turns the Canyon's shoreline on, so without this the sea is drawn as one whole sheet with its full program, which the game does not do.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from '../browser/cdp.mjs';
import { serveDist } from '../browser/dist-server.mjs';
const here = dirname(fileURLToPath(import.meta.url)), [dist, rideFile, outDir, ...flags] = process.argv.slice(2), flag = (n, d) => flags.find((f) => f.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const out = resolve(outDir), ride = JSON.parse(readFileSync(rideFile, 'utf8')), level = flag('level', 'high'), size = flag('size', '2646x1718').split('x').map(Number), stand = Math.round(ride.stand * 60), holds = flag('holds', '').split(',').filter(Boolean).map(Number), PORT = +flag('port', 5441);
mkdirSync(out, { recursive: true });
const movie = { name: 'm', views: { play: flag('view') ? [flag('view').split(',').map(Number)] : 'play' }, from: stand + holds[0], to: stand + holds.at(-1) + 1, every: 1, size, scale: 1, warm: 6, time: 'midday', bigWaveLight: true, holds: holds.map((h) => stand + h) };
const served = { 'ride.json': readFileSync(rideFile), 'movie.json': JSON.stringify(movie), 'sea.json': readFileSync(join(dirname(resolve(rideFile)), ride.sea)) };
const receiver = createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', '*'); if (req.method === 'OPTIONS') return res.end();
  const url = new URL(req.url, 'http://x'); if (req.method === 'GET') return res.end(served[url.pathname.replace('/frame/', '')] ?? '');
  const parts = []; req.on('data', (c) => parts.push(c)); req.on('end', () => { const body = Buffer.concat(parts); if (url.pathname === '/upload') writeFileSync(join(out, url.searchParams.get('name').replace(/[^\w.-]/g, '_')), body); else if (/"ready"|"failed"/.test(body.toString())) console.log(body.toString().slice(0, 900)); res.end('ok'); });
}).listen(PORT, '127.0.0.1');
const server = await serveDist(dist, {}), origin = server.origin.replace(/\/$/, '');
const page = await launch({ url: `${origin}/build.json`, width: 960, height: 600, port: +flag('debug', 9690), args: ['--headless=new', '--mute-audio', '--hide-scrollbars', '--force-device-scale-factor=1', '--use-angle=metal'] });
const close = async (n) => { try { await page.close(); } catch { /* gone */ } receiver.close(); server.close(); process.exit(n); };
setTimeout(() => { console.log('time is up'); void close(1); }, +flag('minutes', 15) * 60000);
try {
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: readFileSync(join(here, 'capture-hook.js'), 'utf8') }); await page.send('Page.navigate', { url: `${origin}/build.json` }); await sleep(500);
  const own = (await (await fetch(`${origin}/index.html`)).text()).match(/name="breakline-switches"\s+content="([^"]*)"/)?.[1].trim().split(/\s+/).join('&') ?? '';
  const kept = { graphics: { preset: level, bigWaveLight: true }, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: 'x' }, seen: { rideHints: true, lowPerformanceNotice: true } };
  await page.eval(`localStorage.clear(); localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(kept))}); true`);
  await page.send('Page.navigate', { url: `${origin}/?inpage&record&diagnostics&spot=${ride.spot ?? 'canyon'}&graphics=${level}&surfMovie=1&receiver=http://127.0.0.1:${PORT}&${own}` });
  for (const h of holds) {
    await page.waitFor(`globalThis.movieHold?.step === ${stand + h}`, 600000, 300);
    if (flags.includes('--shore')) console.log('shore', await page.eval(`(() => { const D = breaklineDiagnostics; D.water.setBeachShoreline('surf'); D.renderView(movieHold.camera); D.renderView(movieHold.camera); const w = D.water; return JSON.stringify({ deep: Boolean(w.deep), rows: w.deep?.coarse.mesh.visible, groups: w.deep?.coarse.mesh.geometry.groups.length, calm: w.calm !== undefined, wall: w.strip?.isCut }); })()`));
    await page.eval(`${readFileSync(join(here, 'capture-take.js'), 'utf8')}; true`);
    const said = JSON.parse(await page.eval(readFileSync(join(here, 'capture-game.js'), 'utf8').replaceAll('$HOLD', String(h)).replaceAll('$REC', String(PORT)))); writeFileSync(join(out, `said-${h}.json`), JSON.stringify(said, null, 1));
    console.log(`moment ${h}: ${said.size.join(' x ')}, ${said.samples} samples, ${said.seconds} s, the picture stands still: ${said.steady}, draws ${said.rows.map((r) => r.draws.length).join(' + ')}, error ${said.glError}`); await page.eval('movieHold.go()');
  }
  await close(0);
} catch (error) { console.log(String(error?.stack ?? error).slice(0, 800)); await close(1); }
