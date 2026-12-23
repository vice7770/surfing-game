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
  const caption = (lines: string[], small?: string) => {
    ctx.textAlign = 'left';
    ctx.font = '700 25px system-ui'; let w = Math.max(...lines.map((l) => ctx.measureText(l).width));
    ctx.font = '500 18px system-ui'; if (small) w = Math.max(w, ctx.measureText(small).width);
    const h = 20 + 33 * lines.length + (small ? 26 : 0);
    ctx.fillStyle = 'rgba(5,24,34,0.72)'; ctx.fillRect(16, H - h - 16, w + 36, h);
    ctx.fillStyle = 'white'; ctx.font = '700 25px system-ui';
    lines.forEach((l, i) => ctx.fillText(l, 34, H - h - 16 + 35 + 33 * i));
    if (small) { ctx.fillStyle = '#b6f9e9'; ctx.font = '500 18px system-ui'; ctx.fillText(small, 34, H - 16 - 14); }
  };
  for (const part of cut.parts as Any[]) {
    for (let k = part.from; k <= part.to; k += 1) {
      const response = await fetch(`${part.receiver ?? receiver}/frame/${part.frames}.${String(k).padStart(3, '0')}.jpg`);
      if (!response.ok) { await post('/log', `missing ${part.frames} ${k}`); continue; }
      const bitmap = await createImageBitmap(await response.blob());
      if (part.under) {
        // Two films of one moment, one above the other: the same strip of each (part.crop: its top, px of 720).
        const other = await fetch(`${part.under.receiver ?? receiver}/frame/${part.under.frames}.${String(k).padStart(3, '0')}.jpg`);
        if (!other.ok) { await post('/log', `missing ${part.under.frames} ${k}`); continue; }
        const second = await createImageBitmap(await other.blob());
        ctx.drawImage(bitmap, 0, part.crop, W, H / 2 - 2, 0, 0, W, H / 2 - 2);
        ctx.drawImage(second, 0, part.crop, W, H / 2 - 2, 0, H / 2 + 2, W, H / 2 - 2);
        ctx.fillStyle = 'white'; ctx.fillRect(0, H / 2 - 2, W, 4);
        bitmap.close(); second.close();
        for (const [text, top] of [[part.name, 0], [part.under.name, H / 2 + 2]] as [string, number][]) {
          ctx.font = '700 25px system-ui'; ctx.textAlign = 'left';
          ctx.fillStyle = 'rgba(5,24,34,0.72)'; ctx.fillRect(16, top + 14, ctx.measureText(text).width + 32, 42);
          ctx.fillStyle = 'white'; ctx.fillText(text, 32, top + 44);
        }
      } else {
        ctx.drawImage(bitmap, 0, 0, W, H); bitmap.close();
        // A second view of the same moment in a corner: part.inset = { frames, crop: [x, y, w, h], at: [x, y, w, h], name }.
        if (part.inset) {
          const other = await fetch(`${part.receiver ?? receiver}/frame/${part.inset.frames}.${String(k).padStart(3, '0')}.jpg`);
          if (other.ok) {
            const second = await createImageBitmap(await other.blob()), [cx, cy, cw, ch] = part.inset.crop as number[], [ax, ay, aw, ah] = part.inset.at as number[];
            ctx.fillStyle = 'white'; ctx.fillRect(ax - 3, ay - 3, aw + 6, ah + 6); ctx.drawImage(second, cx, cy, cw, ch, ax, ay, aw, ah); second.close();
            ctx.font = '600 16px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(5,24,34,0.72)'; ctx.fillRect(ax + 8, ay + 8, ctx.measureText(part.inset.name).width + 20, 26);
            ctx.fillStyle = 'white'; ctx.fillText(part.inset.name, ax + 18, ay + 26);
          } else await post('/log', `missing ${part.inset.frames} ${k}`);
        }
      }
      const at = (k - part.from) / FPS;
      const line = (part.captions as Any[]).filter((c) => at >= c.from).pop();
      if (line) caption(line.lines, line.small);
      await put(part.repeat ?? 1);
    }
  }
  await encoder.flush(); muxer.finalize();
  await post(`/upload?name=${cut.name}.mp4`, muxer.target.buffer);
  await post('/log', JSON.stringify({ finished: true, name: cut.name, frames: written }));
} catch (error) { await post('/log', JSON.stringify({ failed: String(error), stack: (error as Error)?.stack })); }
