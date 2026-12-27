// Two rows of pictures one above the other as one film, 60 pictures a second (dev only): first as fast as the sea, then slower.
//   node two-films.mjs <out.mp4> <upper folder/prefix> <upper words> <lower folder/prefix> <lower words> [--from=0] [--count=150] [--slow=30x8] [--cut=0x140x1440x540] [--size=1440x1080]
// `--each=2`: pictures of a game that draws 30 a second, each shown twice.
// `--rates=2x1`: the upper row's pictures are each shown twice (30 a second), the lower row's once (60); `--count` then counts sixtieths of a second.
// `--slow=30x8`: the last 30 pictures again, each shown 8 times as long. Pictures: <prefix>-000.jpg and on.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { launch } from '../../../scripts/browser/cdp.mjs';
import { HEADLESS } from './lib.mjs';

const argv = process.argv.slice(2), flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const [OUT, UP, UPPER, LOW, LOWER] = argv.filter((a) => !a.startsWith('--'));
const muxer = process.env.MUXER ?? 'node_modules/mp4-muxer/build/mp4-muxer.mjs';
let film; const over = {}; over.done = new Promise((r) => { over.go = r; });
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST') { const parts = []; req.on('data', (c) => parts.push(c)); req.on('end', () => { film = Buffer.concat(parts); res.end('ok'); over.go(); }); return; }
  if (url.pathname === '/') { res.setHeader('content-type', 'text/html'); res.end('<!doctype html><title>two films</title>'); return; }
  if (url.pathname === '/muxer.mjs') { res.setHeader('content-type', 'text/javascript'); res.end(readFileSync(muxer)); return; }
  const m = url.pathname.match(/^\/(up|low)\/(\d+)$/); if (!m) { res.statusCode = 404; res.end(); return; }
  try { res.setHeader('content-type', 'image/jpeg'); res.end(readFileSync(`${m[1] === 'up' ? UP : LOW}-${m[2].padStart(3, '0')}.jpg`)); } catch { res.statusCode = 404; res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const origin = `http://127.0.0.1:${server.address().port}`;
const page = await launch({ url: origin, width: 800, height: 600, port: 9479, args: ['--mute-audio', ...HEADLESS] });
const [w, h] = (flags.size ?? '1440x1080').split('x').map(Number), cut = (flags.cut ?? '0x140x1440x540').split('x').map(Number), from = Number(flags.from ?? 0), count = Number(flags.count ?? 150), [slow, times] = (flags.slow ?? '30x8').split('x').map(Number);
const told = await page.eval(`(async () => {
  const { Muxer, ArrayBufferTarget } = await import('/muxer.mjs'), W = ${w}, H = ${h}, FPS = 60;
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' });
  let failed = ''; const encoder = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => { failed = e.message; } });
  encoder.configure({ codec: 'avc1.64002A', width: W, height: H, bitrate: ${Number(flags.bitrate ?? 14)} * 1e6, framerate: FPS });
  const canvas = new OffscreenCanvas(W, H), c = canvas.getContext('2d'); let n = 0;
  const words = (text, top) => { c.font = '700 30px system-ui'; const wide = c.measureText(text).width; c.fillStyle = 'rgba(5,24,34,0.74)'; c.fillRect(20, top + 16, wide + 34, 50); c.fillStyle = '#fff'; c.fillText(text, 37, top + 51); };
  const each = { up: ${Number((flags.rates ?? '1x1').split('x')[0])}, low: ${Number((flags.rates ?? '1x1').split('x')[1])} }, load = async (side, k) => createImageBitmap(await (await fetch('/' + side + '/' + Math.floor(k / each[side]))).blob());
  const show = async (k, repeat, note) => { const [a, b] = await Promise.all([load('up', k), load('low', k)]), sx = a.width / 1440, sy = a.height / 810, half = H / 2;
    c.drawImage(a, ${cut[0]} * sx, ${cut[1]} * sy, ${cut[2]} * sx, ${cut[3]} * sy, 0, 0, W, half - 2); c.drawImage(b, ${cut[0]} * sx, ${cut[1]} * sy, ${cut[2]} * sx, ${cut[3]} * sy, 0, half + 2, W, half - 2);
    c.fillStyle = '#fff'; c.fillRect(0, half - 2, W, 4); words(${JSON.stringify(UPPER)} + note, 0); words(${JSON.stringify(LOWER)} + note, half + 2); a.close(); b.close();
    for (let r = 0; r < repeat; r += 1) { const frame = new VideoFrame(canvas, { timestamp: Math.round(n * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); encoder.encode(frame, { keyFrame: n % 60 === 0 }); frame.close(); n += 1; while (encoder.encodeQueueSize > 6) await new Promise((d) => setTimeout(d, 0)); } };
  for (let round = 0; round < 2; round += 1) for (let k = 0; k < ${count}; k += 1) await show(${from} + k, ${Number(flags.each ?? 1)}, '');
  for (let k = ${count - slow}; k < ${count}; k += 1) await show(${from} + k, ${times}, ', ${times} times slower');
  await encoder.flush(); muxer.finalize(); await fetch('/film', { method: 'POST', body: muxer.target.buffer }); return failed || n + ' pictures';
})()`);
await over.done; writeFileSync(OUT, film); console.log(told, `${(film.length / 1e6).toFixed(1)} MB`, OUT); await page.close(); server.close(); process.exit(0);
