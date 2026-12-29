// film.mjs <worktree> <out.mp4> <cut.json>: pictures of page.mjs's film mode joined into one MP4 (H.264), two rides of one moment one above the other or beside each other.
// cut: { panels: [{ frames: '<folder>', label: 'today' }, …], crop: [x, y, width, height], beside: false, from: 1, to: 500, fps: 60, slow: 1, hold: 0, bitrate, width }
// slow: each picture shown so many times; hold: the last one this long, s.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
const [, , W, out, file] = process.argv, cut = JSON.parse(readFileSync(file, 'utf8')), { launch } = await import(`${W}/scripts/browser/cdp.mjs`);
let film;
const server = createServer((q, a) => {
  const url = new URL(q.url, 'http://localhost'), name = url.pathname.slice(1);
  if (q.method === 'POST') { const parts = []; q.on('data', (c) => parts.push(c)); q.on('end', () => { film = Buffer.concat(parts); a.end('ok'); }); return; }
  if (name === '') { a.setHeader('content-type', 'text/html'); a.end('<!doctype html><title>film</title>'); return; }
  if (name === 'muxer.mjs') { a.setHeader('content-type', 'text/javascript'); a.end(readFileSync(`${W}/node_modules/mp4-muxer/build/mp4-muxer.mjs`)); return; }
  const [panel, n] = name.split('/').map(Number), path = cut.panels[panel] && `${cut.panels[panel].frames}/${String(n).padStart(4, '0')}.jpg`;
  if (!path || !existsSync(path)) { a.statusCode = 404; a.end(); return; }
  a.setHeader('content-type', 'image/jpeg'); a.end(readFileSync(path));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const join = async (cut) => {
  const { ArrayBufferTarget, Muxer } = await import('/muxer.mjs'), [cx, cy, cw, ch] = cut.crop, count = cut.panels.length, gap = 6;
  const even = (v) => 2 * Math.round(v / 2), scale = (cut.width ?? 1440) / (cut.beside ? count * cw + (count - 1) * gap : cw), w = even(scale * cw), h = even(scale * ch);
  const canvas = document.createElement('canvas'); canvas.width = even(cut.beside ? count * w + (count - 1) * gap : w); canvas.height = even(cut.beside ? h : count * h + (count - 1) * gap);
  const ctx = canvas.getContext('2d'), fps = cut.fps ?? 60; ctx.imageSmoothingQuality = 'high'; ctx.fillStyle = 'white'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: canvas.width, height: canvas.height }, fastStart: 'in-memory' }); let wrong;
  const encoder = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => { wrong = e.message; } });
  encoder.configure({ codec: 'avc1.64002a', width: canvas.width, height: canvas.height, bitrate: cut.bitrate ?? 14_000_000, framerate: fps });
  let written = 0;
  const put = async (times) => { for (let k = 0; k < times; k += 1) {
    const frame = new VideoFrame(canvas, { timestamp: Math.round((written * 1e6) / fps), duration: Math.round(1e6 / fps) }); encoder.encode(frame, { keyFrame: written % 60 === 0 }); frame.close(); written += 1;
    while (encoder.encodeQueueSize > 8) await new Promise((ok) => setTimeout(ok, 2));
  } };
  for (let n = cut.from; n <= cut.to; n += 1) {
    const got = await Promise.all(cut.panels.map((_, p) => fetch(`/${p}/${n}`).then((r) => (r.ok ? r.blob().then((b) => createImageBitmap(b)) : undefined)))); if (got.some((g) => !g)) break;
    got.forEach((picture, p) => {
      const x = cut.beside ? p * (w + gap) : 0, y = cut.beside ? 0 : p * (h + gap); ctx.drawImage(picture, cx, cy, cw, ch, x, y, w, h); picture.close();
      const { label } = cut.panels[p]; if (!label) return;
      ctx.font = '600 24px system-ui'; const wide = ctx.measureText(label).width; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillRect(x + 14, y + 14, wide + 24, 38); ctx.fillStyle = '#10252f'; ctx.fillText(label, x + 26, y + 41);
    });
    await put(cut.slow ?? 1);
  }
  await put(Math.round((cut.hold ?? 0) * fps)); await encoder.flush(); muxer.finalize(); if (wrong) throw new Error(wrong);
  await fetch('/film', { method: 'POST', body: muxer.target.buffer }); return JSON.stringify({ pictures: written, seconds: written / fps, size: [canvas.width, canvas.height] });
};
const page = await launch({ url: `http://127.0.0.1:${server.address().port}/`, width: 800, height: 450, port: 9478, args: ['--mute-audio', '--headless=new'] });
try { const said = await page.eval(`(${join.toString()})(${JSON.stringify(cut)})`); writeFileSync(out, film); console.log(out, said, `${(film.length / 1e6).toFixed(1)} MB`); } catch (error) { console.log(`${out}: FAILED ${error.message}`); } finally { await page.close(); server.close(); }
process.exit(0);
