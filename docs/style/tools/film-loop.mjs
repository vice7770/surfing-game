// Makes a loop without a visible jump from a folder of pictures (0000.jpg, 0001.jpg ...): the last second is blended into the first.
//   node docs/style/tools/film-loop.mjs <folder> <out.mp4> [first=0] [count=192] [fade=24] [fps=24] [megabits=1.7] [size=1280x720]
// It needs count + fade pictures from "first" on, opens one hidden Chrome and closes it again. The first picture of the loop is first + fade: take the still from it.
import { readFileSync, writeFileSync } from 'node:fs';
import { launch } from '../../../scripts/browser/cdp.mjs';
const [dir, out, ...rest] = process.argv.slice(2), o = Object.fromEntries(rest.map((r) => r.split('=')));
const from = +(o.first ?? 0), n = +(o.count ?? 192), fade = +(o.fade ?? 24), fps = +(o.fps ?? 24), rate = +(o.megabits ?? 1.7) * 1e6, [w, h] = (o.size ?? '1280x720').split('x').map(Number);
const picture = (i) => readFileSync(`${dir}/${String(i).padStart(4, '0')}.jpg`).toString('base64');
const page = await launch({ url: new URL('../kit/kit.html', import.meta.url).href, port: 9496, args: ['--headless=new', '--mute-audio'] });
try {
  await page.eval(`${readFileSync(new URL('../../../node_modules/mp4-muxer/build/mp4-muxer.js', import.meta.url), 'utf8')}; window.Mp4Muxer = Mp4Muxer; true`);
  await page.eval(`(() => { const { Muxer, ArrayBufferTarget } = Mp4Muxer, L = window.L = { failed: '' }; L.muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: ${w}, height: ${h} }, fastStart: 'in-memory' });
    L.enc = new VideoEncoder({ output: (c, m) => L.muxer.addVideoChunk(c, m), error: (e) => { L.failed = e.message; } }); L.enc.configure({ codec: 'avc1.640028', width: ${w}, height: ${h}, bitrate: ${rate}, framerate: ${fps}, latencyMode: 'quality', bitrateMode: 'variable' });
    L.x = new OffscreenCanvas(${w}, ${h}).getContext('2d'); L.get = async (s) => createImageBitmap(await (await fetch('data:image/jpeg;base64,' + s)).blob()); return true; })()`);
  for (let i = 0; i < n; i += 1) { const k = i - (n - fade);
    await page.eval(`(async () => { L.x.globalAlpha = 1; L.x.drawImage(await L.get('${picture(from + fade + i)}'), 0, 0, ${w}, ${h}); ${k >= 0 ? `L.x.globalAlpha = ${(k + 1) / fade}; L.x.drawImage(await L.get('${picture(from + k)}'), 0, 0, ${w}, ${h});` : ''}
      const f = new VideoFrame(L.x.canvas, { timestamp: Math.round(${i} * 1e6 / ${fps}), duration: Math.round(1e6 / ${fps}) }); L.enc.encode(f, { keyFrame: ${i} % 96 === 0 }); f.close(); while (L.enc.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 2)); return true; })()`); }
  const [failed, file] = await page.eval(`(async () => { await L.enc.flush(); L.muxer.finalize(); const u = new Uint8Array(L.muxer.target.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return [L.failed, btoa(s)]; })()`);
  if (failed) throw new Error(failed); const b = Buffer.from(file, 'base64'); writeFileSync(out, b); console.log(`${n / fps} s, ${(b.length / 1e6).toFixed(2)} MB`);
} finally { await page.close(); }
