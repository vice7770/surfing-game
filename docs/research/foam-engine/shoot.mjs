// The foam, the Canyon's or the Wave Pool's, from fixed cameras (src/dev/foamFilm.ts) in a headless Chrome of its own.
// node shoot.mjs <shot file in shots/> <debug port> <game server> <address query file> <out folder> [extra query, "&foamEngine=on"]
// Needs the film receiver beside it: docs/research/canyon-pocket/surfer-film/receiver.mjs (branch claude/surfer-film).
import { spawn } from 'node:child_process'; import { readFileSync, rmSync, existsSync } from 'node:fs';
const [,, shot, port, server, address, to, extra = ''] = process.argv, here = new URL('.', import.meta.url).pathname, tag = shot.replace('.json', '');
const out = `${to}/${tag}`, dir = `${to}/chrome-${tag}`, rp = Number(port) + 1000;
rmSync(out, { recursive: true, force: true });
let r, over = false; const receive = () => { r = spawn('node', [`${here}receiver.mjs`, out, String(rp), `${here}shots`], { stdio: 'ignore' }); r.on('exit', () => { if (!over) setTimeout(receive, 500); }); }; receive();
const query = readFileSync(address, 'utf8').trim().replace(/^\?/, '').replace(/(^|&)(physical|steepRide=[^&]*)(?=&|$)/g, '').replace(/^&/, '');
const spot = JSON.parse(readFileSync(`${here}shots/${shot}`, 'utf8')).sea.spot ?? 'canyon';
const url = `${server}/?${query}&inpage&record&foamFilm=${shot}&receiver=http://127.0.0.1:${rp}${extra}`.replace(/&spot=[^&]*/g, '').replace('&inpage', `&spot=${spot}&inpage`);
const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--window-size=1280,720', url], { stdio: 'ignore' });
const wait = (ms) => new Promise((q) => setTimeout(q, ms)); const t0 = Date.now(); let said = 0;
for (;;) {
  await wait(1000); const text = existsSync(`${out}/log.txt`) ? readFileSync(`${out}/log.txt`, 'utf8') : '';
  if (text.length > said) { process.stdout.write(text.slice(said)); said = text.length; }
  if (/"finished":true|"failed"/.test(text) || Date.now() - t0 > Number(process.env.LONGEST ?? 15) * 60e3) break;
}
console.log('seconds', ((Date.now() - t0) / 1000).toFixed(0)); over = true; c.kill(); r.kill(); await wait(500); try { rmSync(dir, { recursive: true, force: true }); } catch { /* busy */ }
process.exit(0);
