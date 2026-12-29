// filmcheck.mjs <worktree> <film.mp4> <out.jpg> <s,s,s>: opens a finished film as a browser does and keeps a few of its pictures
import { readFileSync, writeFileSync } from 'node:fs'; import { createServer } from 'node:http';
const [, , W, film, out, at] = process.argv, { launch } = await import(`${W}/scripts/browser/cdp.mjs`);
const server = createServer((q, a) => { if (q.url === '/') { a.setHeader('content-type', 'text/html'); a.end('<!doctype html>'); return; } const d = readFileSync(film); a.setHeader('content-type', 'video/mp4'); a.end(d); }); await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const page = await launch({ url: `http://127.0.0.1:${server.address().port}/`, width: 800, height: 450, port: 9479, args: ['--mute-audio', '--headless=new'] });
try {
  const said = await page.eval(`(async () => { const blob = await (await fetch('/film.mp4')).blob(), v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(blob); await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('no film')); });
    const ts = [${at}], c = document.createElement('canvas'); c.width = v.videoWidth / 2 * ts.length; c.height = v.videoHeight / 2; const x = c.getContext('2d');
    for (const [k, t] of ts.entries()) { v.currentTime = t; await new Promise((ok) => { v.onseeked = ok; }); await new Promise((ok) => setTimeout(ok, 120)); x.drawImage(v, k * v.videoWidth / 2, 0, v.videoWidth / 2, v.videoHeight / 2); }
    return JSON.stringify([v.duration, v.videoWidth, v.videoHeight, c.toDataURL('image/jpeg', 0.9).split(',')[1]]); })()`);
  const [d, w, h, jpg] = JSON.parse(said); writeFileSync(out, Buffer.from(jpg, 'base64')); console.log(film.split('/').pop(), d, 's', w, h);
} catch (e) { console.log('FAILED', e.message); } finally { await page.close(); server.close(); } process.exit(0);
