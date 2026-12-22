// film.mjs <set> <debug port> <extra address> [page]: one film page in a headless Chrome of my own until its log says finished
import { spawn } from 'node:child_process'; import { readFileSync, existsSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
const [,, set, port, extra = '', page = ''] = process.argv, here = new URL('.', import.meta.url).pathname, dir = `${here}films/${set}`, prof = `${here}runs/film-${set}.chrome`, t0 = Date.now(), recv = `http://127.0.0.1:8931/${set}`;
mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/log.txt`, '');
const drop = extra.split('&').filter((e) => e.startsWith('-')).map((e) => e.slice(1)), more = extra.split('&').filter((e) => e && !e.startsWith('-')).map((e) => `&${e}`).join('');
const query = readFileSync(`${here}../q/links-1222.txt`, 'utf8').split('\n').find((l) => l.startsWith('SNAP ')).split('?')[1].trim().split('&').filter((e) => !['physical', 'steepRide=12', ...drop].includes(e)).join('&');
const url = page ? `http://localhost:5321/${page}&receiver=${recv}` : `http://localhost:5321/?${query}${more}&inpage&record&surferFilm=1&spot=canyon&source=practice&graphics=high&noMovie=1&frames=1&ride=ride.json&receiver=${recv}`;
const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${prof}`, `--remote-debugging-port=${port}`, '--window-size=1920,1080', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', url], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let shown = 0;
try { for (;;) { await wait(1500); const l = readFileSync(`${dir}/log.txt`, 'utf8').split('\n').filter(Boolean); for (const s of l.slice(shown)) console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${s.slice(0, 700)}`); shown = l.length; if (l.some((s) => s.includes('"finished"') || s.includes('"failed"'))) break; if (Date.now() - t0 > 1500e3) { console.log('gave up'); break; } } }
finally { c.kill(); await wait(400); try { rmSync(prof, { recursive: true, force: true }); } catch { /* busy */ } }
process.exit(0);
