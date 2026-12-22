/** Dev only: joins filmed frames (JPEGs from the receiver, `<ride><view>.NNN.jpg`) into one captioned MP4. The cut comes as `/frame/cut.json`. */
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
type Any = any;
const params = new URLSearchParams(location.search), receiver = params.get('receiver')!;
const post = (path: string, body: BodyInit) => fetch(receiver + path, { method: 'POST', body }).catch(() => undefined);
const FPS = 30, W = 1280, H = 720;
const wait = () => new Promise((r) => setTimeout(r, 0));
try {
  const cut = await (await fetch(`${receiver}/frame/cut.json`)).json() as Any;
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H }, fastStart: 'in-memory' });
  const encoder = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => void post('/log', `encoder error ${e.message}`) });
  encoder.configure({ codec: 'avc1.640028', width: W, height: H, bitrate: cut.bitrate ?? 7_000_000, framerate: FPS });
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  let written = 0;
  const put = async (repeat: number) => {
    for (let n = 0; n < repeat; n += 1) {
      const frame = new VideoFrame(canvas, { timestamp: Math.round((written * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      encoder.encode(frame, { keyFrame: written % (2 * FPS) === 0 }); frame.close(); written += 1;
      while (encoder.encodeQueueSize > 8) await wait();
    }
  };
  const caption = (lines: string[], small?: string, from = 0) => {
    ctx.textAlign = 'left';
    ctx.font = '700 25px system-ui'; let w = Math.max(...lines.map((l) => ctx.measureText(l).width));
    ctx.font = '500 18px system-ui'; if (small) w = Math.max(w, ctx.measureText(small).width);
    const h = 20 + 33 * lines.length + (small ? 26 : 0);
    ctx.fillStyle = 'rgba(5,24,34,0.72)'; ctx.fillRect(from + 16, H - h - 16, w + 36, h);
    ctx.fillStyle = 'white'; ctx.font = '700 25px system-ui';
    lines.forEach((l, i) => ctx.fillText(l, from + 34, H - h - 16 + 35 + 33 * i));
    if (small) { ctx.fillStyle = '#b6f9e9'; ctx.font = '500 18px system-ui'; ctx.fillText(small, from + 34, H - 16 - 14); }
  };
  for (const part of cut.parts as Any[]) {
    for (let k = part.from; k <= part.to; k += 1) {
      const response = await fetch(`${part.receiver ?? receiver}/frame/${part.frames}.${String(Math.min(k, part.last ?? k)).padStart(3, '0')}.jpg`);
      if (!response.ok) { await post('/log', `missing ${part.frames} ${k}`); continue; }
      const bitmap = await createImageBitmap(await response.blob());
      if (part.under) {
        // Two films of one moment, one above the other: the same strip of each (part.crop: its top, px of 720), each with its own speed box beside its name. A film that has ended (`last`) holds its last frame, darkened, with `ended` over it.
        bitmap.close();
        const half = H / 2 - 2, strips = [{ ...part }, { crop: part.crop, ...part.under }] as Any[];
        for (let n = 0; n < 2; n += 1) {
          const strip = strips[n], at = Math.min(k, strip.last ?? part.to), top = n * (half + 4);
          const answer = await fetch(`${strip.receiver ?? receiver}/frame/${strip.frames}.${String(at).padStart(3, '0')}.jpg`);
          if (!answer.ok) { await post('/log', `missing ${strip.frames} ${at}`); continue; }
          const shot = await createImageBitmap(await answer.blob());
          ctx.drawImage(shot, 0, strip.crop, W, half, 0, top, W, half);
          if (k > at) { ctx.fillStyle = 'rgba(5,24,34,0.45)'; ctx.fillRect(0, top, W, half); }
          ctx.font = '700 25px system-ui'; ctx.textAlign = 'left';
          const wide = ctx.measureText(strip.name).width + 32;
          ctx.fillStyle = 'rgba(5,24,34,0.72)'; ctx.fillRect(16, top + 14, wide, 42);
          ctx.fillStyle = 'white'; ctx.fillText(strip.name, 32, top + 44);
          if (part.box) ctx.drawImage(shot, 16, 16, 330, 34, 16 + wide + 8, top + 18, 330, 34);
          if (k > at && strip.ended) { ctx.textAlign = 'center'; ctx.font = '700 34px system-ui'; ctx.fillStyle = 'white'; ctx.fillText(strip.ended, W / 2, top + half / 2); ctx.textAlign = 'left'; }
          shot.close();
        }
        ctx.fillStyle = 'white'; ctx.fillRect(0, half, W, 4);
      } else if (part.beside) {
        // Two films of one moment, side by side: a half-width strip of each (`left`: its left edge, px of 1280). A film that has ended (`last`) holds its last frame, darkened, with `ended` over it.
        const half = W / 2 - 2, sides = [{ ...part, left: part.left }, { ...part.beside }] as Any[];
        bitmap.close();
        for (let n = 0; n < 2; n += 1) {
          const side = sides[n], at = Math.min(k, side.last ?? part.to), x0 = n * (half + 4);
          const answer = await fetch(`${receiver}/frame/${side.frames}.${String(at).padStart(3, '0')}.jpg`);
          if (!answer.ok) { await post('/log', `missing ${side.frames} ${at}`); continue; }
          const shot = await createImageBitmap(await answer.blob());
          ctx.drawImage(shot, side.left ?? 240, 0, half, H, x0, 0, half, H);
          // The film's own speed box, cut through by the strip's edge: sky from just below it goes over the piece, and the whole box is drawn again under the name.
          ctx.drawImage(shot, side.left ?? 240, 58, 120, 40, x0, 14, 120, 40);
          if (k > at) { ctx.fillStyle = 'rgba(5,24,34,0.45)'; ctx.fillRect(x0, 0, half, H); }
          ctx.drawImage(shot, 16, 16, 330, 34, x0 + 16, 64, 330, 34);
          shot.close();
          ctx.font = '700 25px system-ui'; ctx.textAlign = 'left';
          ctx.fillStyle = 'rgba(5,24,34,0.72)'; ctx.fillRect(x0 + 16, 14, ctx.measureText(side.name).width + 32, 42);
          ctx.fillStyle = 'white'; ctx.fillText(side.name, x0 + 32, 44);
          if (k > at && side.ended) { ctx.textAlign = 'center'; ctx.font = '700 34px system-ui'; ctx.fillText(side.ended, x0 + half / 2, H / 2 - 90); ctx.textAlign = 'left'; }
        }
        ctx.fillStyle = 'white'; ctx.fillRect(half, 0, 4, H);
      } else { ctx.drawImage(bitmap, 0, 0, W, H); bitmap.close(); }
      const at = (k - part.from) / FPS;
      const line = (part.captions as Any[]).filter((c) => at >= c.from).pop();
      if (line) caption(line.lines, line.small, line.right ? W / 2 : 0);
      await put(part.repeat ?? 1);
    }
  }
  await encoder.flush(); muxer.finalize();
  await post(`/upload?name=${cut.name}.mp4`, muxer.target.buffer);
  await post('/log', JSON.stringify({ finished: true, name: cut.name, frames: written }));
} catch (error) { await post('/log', JSON.stringify({ failed: String(error), stack: (error as Error)?.stack })); }
